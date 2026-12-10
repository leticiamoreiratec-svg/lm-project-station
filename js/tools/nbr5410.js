/* Dimensionamento de condutores — ABNT NBR 5410:2004 — 7 etapas
   Terminologia: IB (corrente de projeto) · IZ (tabela, sem correção) · IZ' = IZ × f_t × f_a · IN (disjuntor) */
(function(){
const {$,$$,fmt,num} = LM;
const N = LM.NBR;
const IB='I<sub>B</sub>', IZ='I<sub>Z</sub>', IZp="I<sub>Z</sub>'", IN='I<sub>N</sub>', FT='f<sub>t</sub>', FA='f<sub>a</sub>', FR='f<sub>r</sub>';
const f2 = v => fmt(v,2), f1 = v => fmt(v,1);
const sec = v => N.fmtSec(v);
const refLink = (k,label) => `<a class="ref-chip" href="#/t/tabelas-nbr5410/${k}" target="_blank" title="${N.REF[k].titulo}">${LM.icons.book}${label||N.REF[k].t} · p. ${N.REF[k].pag}</a>`;

const DEF = {
  step:0, isol:'PVC', mat:'CB', metodo:'B1', dispF:'trifolio', dispG:'horizontal', tipo:'forca', tensao:'127/220', inst:'mono',
  modo:'S', S:2500, P:'', fp:0.92,
  temp:30, tempSolo:20, rho:2.5, arranjo:'t42-1', n:1,
  origem:'quadro', L:30,
  projeto:'', cliente:'', resp:'', circuito:'Circuito 01 — Tomadas cozinha'
};

/* ---------------- Cálculo completo ---------------- */
function compute(s){
  const r = {erros:[], avisos:[]};
  const mat=s.mat, isol=s.isol==='PVC'?'PVC':'EPR';
  r.tabKey = N.tabelaIZ(s.metodo, s.isol);
  const rows = LM.NBR_AMP[r.tabKey][mat];
  r.carregados = s.inst==='tri'?3:2;
  r.col = N.colunaIZ(s.metodo, r.carregados, s.dispF, s.dispG);
  if(r.col.col==null){ r.erros.push('O método G só possui colunas para 3 condutores carregados (Tabelas 38/39). Use instalação trifásica ou outro método.'); }
  const V = N.TENSOES[s.tensao];
  r.Vref = s.inst==='tri'? V.linha : V.fase;
  // Etapa 2
  let S=num(s.S), P=num(s.P), fp=LM.clamp(num(s.fp)||0.92,0.05,1);
  if(s.modo==='S'){ P=S*fp; } else { S= fp? P/fp : 0; }
  r.S=S; r.P=P; r.fp=fp;
  r.IB = s.inst==='tri'? S/(V.linha*Math.sqrt(3)) : S/V.fase;
  // Seção mínima (Tabela 47)
  r.smin = N.T47.minimo[s.tipo][mat];
  r.rows = rows;
  const startIdx = rows.findIndex(x=>x[0]>=r.smin);
  if(r.col.col==null || !(r.IB>0)){ r.ok=false; return r; }
  const IZof = i => rows[i][r.col.col];

  // Etapa 3 — pré-seleção: primeira seção (≥ mínima) com IZ ≥ IB
  r.pre=[]; let i=startIdx, pi=-1;
  for(; i<rows.length; i++){ const ok=IZof(i)>=r.IB; r.pre.push({i,sec:rows[i][0],IZ:IZof(i),ok}); if(ok){ pi=i; break; } }
  if(pi<0){ r.erros.push('Nenhuma seção da tabela atende IZ ≥ IB. Divida o circuito ou use condutores em paralelo.'); r.ok=false; return r; }
  r.preIdx=pi;

  // Etapa 4 — f_t, f_a, IZ'
  const isD = s.metodo==='D';
  const tabT = isD? N.T40.solo[isol] : N.T40.ambiente[isol];
  const tKey = isD? s.tempSolo : s.temp;
  r.ft = tabT[tKey]; r.tempUsada=tKey; r.ftBase = isD?'solo (ref. 20 °C)':'ambiente (ref. 30 °C)';
  if(r.ft==null){ r.erros.push(`Temperatura de ${tKey} °C fora da Tabela 40 para isolação ${s.isol}.`); r.ok=false; return r; }
  r.fr = isD? (N.T41[s.rho]??1) : 1;
  const fa = faFor(s, r); r.fa=fa.f; r.faDesc=fa.desc; r.faRef=fa.ref;
  if(r.fa==null){ r.erros.push(fa.erro); r.ok=false; return r; }
  const k = r.ft*r.fa*r.fr;
  const IZp = i => IZof(i)*k;
  r.it4=[]; i=pi; let i4=-1;
  for(; i<rows.length; i++){ const ok=IZp(i)>=r.IB; r.it4.push({i,sec:rows[i][0],IZ:IZof(i),IZp:IZp(i),ok}); if(ok){ i4=i; break; } }
  if(i4<0){ r.erros.push("Nenhuma seção atende IZ' ≥ IB após os fatores de correção."); r.ok=false; return r; }

  // Etapa 5 — disjuntor
  r.IN = N.DISJUNTORES.find(x=>x>=r.IB);
  r.it5=[]; i=i4; let i5=-1;
  if(r.IN==null){ r.erros.push('IB acima do maior disjuntor da lista.'); r.ok=false; return r; }
  for(; i<rows.length; i++){ const ok=r.IN<=IZp(i); r.it5.push({i,sec:rows[i][0],IZp:IZp(i),IN:r.IN,ok}); if(ok){ i5=i; break; } }
  if(i5<0){ r.erros.push("Nenhuma seção atende IN ≤ IZ'."); r.ok=false; return r; }

  // Etapa 6 — queda de tensão
  const org = N.QUEDA[s.origem]; const L=num(s.L);
  r.limBase = org.lim; r.limExtra = org.extra && L>100 ? Math.min(0.5,(L-100)*0.005) : 0; r.lim = r.limBase + r.limExtra;
  r.kq = s.inst==='tri'? Math.sqrt(3) : 2; r.rhoV = N.RHO[mat]; r.L=L;
  const dV = sc => r.kq*r.rhoV*L*r.IB/sc;
  r.it6=[]; i=i5; let i6=-1;
  for(; i<rows.length; i++){ const v=dV(rows[i][0]), pc=v/r.Vref*100, ok=pc<=r.lim; r.it6.push({i,sec:rows[i][0],dV:v,pc,ok}); if(ok){ i6=i; break; } }
  if(i6<0){ r.erros.push('Nenhuma seção da tabela atende o limite de queda de tensão. Reduza o comprimento ou revise o circuito.'); r.ok=false; return r; }

  r.idx=i6; r.sec=rows[i6][0]; r.IZ=IZof(i6); r.IZp=IZp(i6); r.dV=dV(r.sec); r.dVpc=r.dV/r.Vref*100;
  r.idx3=pi; r.idx4=i4; r.idx5=i5;
  r.criterio = i6>i5? 'Queda de tensão (etapa 6)' : i5>i4? "Coordenação com o disjuntor IN ≤ IZ' (etapa 5)" : i4>pi? "Fatores de correção — IZ' ≥ IB (etapa 4)" : (rows[pi][0]===r.smin && IZof(startIdx)>=r.IB)? 'Seção mínima — Tabela 47' : 'Capacidade de condução — IZ ≥ IB (etapa 3)';
  // complementares (informativo)
  r.pe = r.sec<=16? r.sec : r.sec<=35? 16 : nextSec(rows, r.sec/2);
  r.neutroRed = (s.inst==='tri' && r.sec>25)? (N.T48.find(x=>x[0]===r.sec)||[])[1] : null;
  r.ok=true; return r;
}
function nextSec(rows,v){ const x=rows.find(r=>r[0]>=v); return x?x[0]:v; }

function faOptions(m){
  if(['A1','A2','B1','B2'].includes(m)) return [['t42-1','Tabela 42 · Ref. 1 — Em feixe / embutidos / conduto fechado']];
  if(m==='C') return [['t42-1','Tabela 42 · Ref. 1 — Em feixe'],['t42-2','Tabela 42 · Ref. 2 — Camada única sobre parede, piso ou bandeja não perfurada'],['t42-3','Tabela 42 · Ref. 3 — Camada única no teto']];
  if(m==='E'||m==='F') return [['t42-1','Tabela 42 · Ref. 1 — Em feixe'],['t42-4','Tabela 42 · Ref. 4 — Camada única em bandeja perfurada'],['t42-5','Tabela 42 · Ref. 5 — Camada única sobre leito, suporte etc.']];
  if(m==='D') return [
    ...N.T45.esp.map((e,i)=>[`t45-m-${i}`,`Tabela 45 · Multipolares em eletrodutos enterrados — espaçamento ${e}`]),
    ...N.T45.esp.map((e,i)=>[`t45-u-${i}`,`Tabela 45 · Unipolares em eletrodutos enterrados — espaçamento ${e}`]),
    ...N.T44.dist.map((e,i)=>[`t44-${i}`,`Tabela 44 · Cabos diretamente enterrados — distância ${e}`])];
  if(m==='G') return [['g','Cabos espaçados — sem fator de agrupamento (Tabela 42, nota 2)']];
  return [];
}
function faFor(s){
  const n = Math.max(1, Math.round(num(s.n)));
  const a = s.arranjo;
  if(a==='g') return {f:1, desc:'Cabos espaçados (método G) — distância entre cabos > 2× diâmetro dispensa redução', ref:'T42'};
  if(a.startsWith('t42-')){
    const L = N.T42.linhas[+a.split('-')[1]-1]; const ci=N.t42col(n,L);
    return {f:L.f[ci], desc:`Tabela 42, Ref. ${L.ref} — ${L.forma} — ${n} circuito(s) → coluna “${L.f.length===9&&ci===8?'9 e mais':N.T42.colunas[ci]}”`, ref:'T42'};
  }
  if(n===1) return {f:1, desc:'Circuito único — sem agrupamento', ref:a.startsWith('t44')?'T44':'T45'};
  if(n>6) return {f:null, erro:'As Tabelas 44 e 45 cobrem de 2 a 6 circuitos. Para mais circuitos, recorra à ABNT NBR 11301.'};
  if(a.startsWith('t45-')){ const [,tp,j]=a.split('-'); const tb=tp==='m'?N.T45.multipolar:N.T45.unipolar; return {f:tb[n-2][+j], desc:`Tabela 45 — ${tp==='m'?'cabos multipolares, um cabo por eletroduto':'condutores isolados/unipolares, um condutor por eletroduto'} — espaçamento ${N.T45.esp[+j]} — ${n} circuitos`, ref:'T45'}; }
  if(a.startsWith('t44-')){ const j=+a.split('-')[1]; return {f:N.T44.f[n-2][j], desc:`Tabela 44 — cabos diretamente enterrados — distância ${N.T44.dist[j]} — ${n} circuitos`, ref:'T44'}; }
  return {f:1, desc:'—', ref:'T42'};
}

/* ---------------- Ilustração dos métodos ---------------- */
function methodSvg(m){
  const cu=(x,y,r=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#c98a4b" stroke="#f1d3ae" stroke-width="1.4"/>`;
  const tri=(x,y)=>cu(x-6,y+3)+cu(x+6,y+3)+cu(x,y-7);
  const multi=(x,y)=>`<circle cx="${x}" cy="${y}" r="15" fill="#20283b" stroke="#5f86ff" stroke-width="1.5"/>`+cu(x-6,y+3,4.5)+cu(x+6,y+3,4.5)+cu(x,y-6,4.5);
  const duto=(x,y)=>`<circle cx="${x}" cy="${y}" r="21" fill="none" stroke="#c0c7d3" stroke-width="2"/>`;
  const wall='<rect width="120" height="80" fill="#2a2f3d"/>';
  const iso='<rect width="120" height="80" fill="#3b3226"/>'+Array.from({length:12},(_,i)=>`<path d="M${i*11} 0 q6 40 0 80" stroke="#5c4b35" fill="none"/>`).join('');
  const soil='<rect width="120" height="80" fill="#3a2b1d"/><rect width="120" height="7" fill="#2e5a40"/>'+Array.from({length:22},(_,i)=>`<circle cx="${(i*37)%120}" cy="${12+(i*23)%66}" r="1.3" fill="#5b4630"/>`).join('');
  const air='<rect width="120" height="80" fill="#151b2b"/>';
  const tray=(y)=>`<rect x="14" y="${y}" width="92" height="5" rx="1" fill="#767888"/>${Array.from({length:8},(_,i)=>`<rect x="${20+i*11}" y="${y+1.5}" width="5" height="2" fill="#151b2b"/>`).join('')}`;
  const map={
    A1:iso+duto(60,40)+tri(60,40), A2:iso+duto(60,40)+multi(60,40),
    B1:wall+duto(60,40)+tri(60,40), B2:wall+duto(60,40)+multi(60,40),
    C:wall.replace('120','28')+air.replace('<rect','<rect x="28"')+multi(46,40)+`<rect x="0" y="0" width="28" height="80" fill="#2a2f3d"/>`,
    D:soil+duto(60,46)+multi(60,46),
    E:air+tray(56)+multi(60,40),
    F:air+tray(56)+cu(48,49,6)+cu(60,49,6)+cu(72,49,6),
    G:air+tray(56)+cu(38,49,6)+cu(60,49,6)+cu(82,49,6)
  };
  return `<svg viewBox="0 0 120 80" style="width:100%;display:block;border-radius:10px">${map[m]}</svg>`;
}

/* ---------------- UI ---------------- */
const STEPS = [['Parâmetros','Instalação'],['Potência','IB'],['Pré-seleção','IZ ≥ IB'],["Fatores · IZ'",'Tab. 40 e 42'],['Disjuntor',"IN ≤ IZ'"],['Queda de tensão','ΔV%'],['Relatório','Memorial']];

LM.register({
  id:'dimensionamento-condutores', category:'eletrica-bt', norm:'NBR 5410:2004',
  title:'Dimensionamento de Condutores', short:'Condutores NBR 5410',
  titleHtml:'Dimensionamento de <em>Condutores</em>',
  desc:'Fluxo completo em 7 etapas conforme a NBR 5410: IB, pré-seleção por IZ, fatores f_t e f_a, IZ\', disjuntor, queda de tensão e memorial em PDF.',
  lead:'Fiel às Tabelas 36 a 48 da ABNT NBR 5410:2004 — cada etapa mostra o passo a passo, as iterações e a tabela de origem de cada valor.',
  keywords:'cabo fio bitola secao disjuntor queda de tensao nbr5410 corrente iz ib fator agrupamento temperatura',
  art:`<svg viewBox="0 0 320 170"><g transform="translate(160 86)">${[64,48].map((r,i)=>`<circle r="${r}" fill="none" stroke="#1B52D7" stroke-opacity="${.3+i*.3}" stroke-width="2"/>`).join('')}<circle r="32" fill="#0f1424" stroke="#c0c7d3" stroke-width="7"/><circle r="22" fill="#c98a4b"/>${Array.from({length:6},(_,i)=>{const a=i/6*Math.PI*2;return `<circle cx="${Math.cos(a)*12}" cy="${Math.sin(a)*12}" r="6" fill="#e0a465" stroke="#8a5528"/>`}).join('')}<circle r="6" fill="#e0a465" stroke="#8a5528"/></g>
   <text x="24" y="40" fill="#F7F9FC" font-family="JetBrains Mono" font-size="19" font-weight="700">IZ' ≥ IB</text><text x="24" y="58" fill="#767888" font-size="11">NBR 5410:2004</text><text x="232" y="150" fill="#5f86ff" font-family="JetBrains Mono" font-size="12">mm²</text></svg>`,
  render(root){
    let s = Object.assign(structuredClone(DEF), LM.store.get('nbr2',{}));
    if(!N.TENSOES[s.tensao]) s.tensao = DEF.tensao;
    const save=()=>LM.store.set('nbr2',s);
    root.innerHTML = LM.toolHeader(this, `<a class="btn btn-ghost" href="#/t/tabelas-nbr5410">${LM.icons.book}Tabelas da norma</a><button class="btn btn-ghost" id="nReset">${LM.icons.reset}Recomeçar</button><button class="btn btn-gold" id="nPdf">${LM.icons.print}Gerar relatório em PDF</button>`) +
      `<nav class="stepper no-print" id="nSteps"></nav>
       <div class="layout-2 nbr-layout"><div id="nPane"></div><aside class="stack sticky no-print" id="nRail"></aside></div>
       <div id="nPrint" class="print-only"></div>`;
    $('#nReset').onclick=()=>{ s=structuredClone(DEF); save(); draw(); LM.toast('Parâmetros restaurados'); };
    $('#nPdf').onclick=()=>{ s.step=6; save(); draw(); setTimeout(()=>window.print(),300); };

    function draw(){
      const fo=faOptions(s.metodo); if(!fo.find(o=>o[0]===s.arranjo)) s.arranjo=fo[0][0];
      const r = compute(s);
      $('#nSteps').innerHTML = STEPS.map((st,i)=>`<button class="step ${i===s.step?'on':''} ${i<s.step?'done':''}" data-i="${i}"><span class="si">${i<s.step?'✓':i+1}</span><span><span class="st">${st[0]}</span><br><span class="ss">${st[1]}</span></span></button>`).join('');
      $$('#nSteps .step').forEach(b=>b.onclick=()=>{ s.step=+b.dataset.i; save(); draw(); });
      $('#nPane').innerHTML = `<div class="step-pane stack">${[p0,p1,p2,p3,p4,p5,p6][s.step](r)}${nav()}</div>`;
      $('#nRail').innerHTML = rail(r);
      $('#nPrint').innerHTML = printDoc(r);
      bind(r); LM.initRanges(root);
    }
    function nav(){ return `<div class="step-nav no-print"><button class="btn btn-ghost" id="prev" ${s.step===0?'disabled':''}>${LM.icons.back}Voltar</button>${s.step<6?`<button class="btn btn-gold" id="next">Próxima etapa: ${STEPS[s.step+1][0]}${LM.icons.arrow}</button>`:`<button class="btn btn-gold" id="pdf2">${LM.icons.print}Gerar relatório em PDF</button>`}</div>`; }
    const errBox = r => r.erros.length? `<div class="note bad">${LM.icons.info}<div>${r.erros.join('<br>')}</div></div>`:'';

    /* ---- Etapa 1 ---- */
    function p0(r){
      return `<div class="panel"><div class="panel-title"><h3><span class="num">01</span>Parâmetros do circuito</h3>${refLink('T46')}</div>
        <div class="fields c3">
          ${LM.select('fIsol','Isolação',[['PVC','PVC — 70 °C'],['EPR','EPR / XLPE — 90 °C']],s.isol)}
          ${LM.select('fMat','Condutor',[['CB','Cobre (CB)'],['AL','Alumínio (AL)']],s.mat)}
          ${LM.select('fTipo','Tipo de circuito',[['iluminacao','Iluminação'],['forca','Força (inclui tomadas)']],s.tipo)}
          ${LM.select('fTensao','Sistema de tensão (fase/linha)',Object.keys(N.TENSOES).map(k=>[k,k+' V']),s.tensao)}
          <div class="field"><label>Instalação</label><div class="seg" id="fInst"><button data-v="mono" class="${s.inst==='mono'?'on':''}">Monofásica · 2 carregados</button><button data-v="tri" class="${s.inst==='tri'?'on':''}">Trifásica · 3 carregados</button></div></div>
        </div></div>
        <div class="panel"><div class="panel-title"><h3>Método de instalação</h3>${refLink('T33')}</div>
          <div class="method-grid">${Object.entries(N.METODOS).map(([k,m])=>`<button class="method-card ${s.metodo===k?'on':''}" data-m="${k}">${methodSvg(k)}<div class="mc-h"><b>${k}</b><span>Tab. ${m.tab}</span></div><p>${m.desc}</p></button>`).join('')}</div>
          ${s.metodo==='F'?`<div class="field mt-s"><label>Disposição (método F)</label><div class="seg" id="fDispF"><button data-v="trifolio" class="${s.dispF==='trifolio'?'on':''}">Trifólio</button><button data-v="plano" class="${s.dispF==='plano'?'on':''}">Justapostos no mesmo plano</button></div>${s.inst==='mono'?'<div class="muted" style="font-size:12px;margin-top:6px">Com 2 condutores carregados a Tabela 38/39 usa a coluna “justapostos”.</div>':''}</div>`:''}
          ${s.metodo==='G'?`<div class="field mt-s"><label>Disposição (método G)</label><div class="seg" id="fDispG"><button data-v="horizontal" class="${s.dispG==='horizontal'?'on':''}">Espaçados — horizontal</button><button data-v="vertical" class="${s.dispG==='vertical'?'on':''}">Espaçados — vertical</button></div></div>`:''}
          <div class="note mt-s">${LM.icons.info}<div><b>${s.metodo}</b> — ${N.METODOS[s.metodo].desc}. <span class="muted">(${N.METODOS[s.metodo].ex}, Tabela 33.)</span><br>Coluna usada: <b>${r.col.rot}</b> em ${refLink(r.tabKey)}</div></div>
          ${errBox(r)}
        </div>`;
    }
    /* ---- Etapa 2 ---- */
    function p1(r){
      const V=N.TENSOES[s.tensao];
      return `<div class="panel"><div class="panel-title"><h3><span class="num">02</span>Potência da carga</h3><div class="seg" id="fModo"><button data-v="S" class="${s.modo==='S'?'on':''}">Aparente (VA)</button><button data-v="P" class="${s.modo==='P'?'on':''}">Ativa (W)</button></div></div>
        <div class="fields c3">${s.modo==='S'?LM.field('fS','Potência aparente S',s.S,'VA','step="10" min="0"'):LM.field('fP','Potência ativa P',s.P,'W','step="10" min="0"')}${LM.field('fFp','Fator de potência',s.fp,'fp','step="0.01" min="0.05" max="1"')}
          <div class="field"><label>${s.modo==='S'?'Potência ativa (calculada)':'Potência aparente (calculada)'}</label><div class="input mono calc">${s.modo==='S'?f1(r.P)+' W':f1(r.S)+' VA'}</div></div></div></div>
        <div class="panel"><div class="panel-title"><h3>Corrente de projeto — ${IB}</h3></div>
          <div class="calc-steps">
            ${s.modo==='S'? `<div class="cs"><span>1</span><div>P = S × fp = ${f1(r.S)} × ${f2(r.fp)}</div><b>${f1(r.P)} W</b></div>` : `<div class="cs"><span>1</span><div>S = P ÷ fp = ${f1(r.P)} ÷ ${f2(r.fp)}</div><b>${f1(r.S)} VA</b></div>`}
            ${s.inst==='tri'? `<div class="cs"><span>2</span><div>${IB} = S ÷ (V<sub>linha</sub> × √3) = ${f1(r.S)} ÷ (${V.linha} × 1,732)</div><b>${f2(r.IB)} A</b></div>` : `<div class="cs"><span>2</span><div>${IB} = S ÷ V<sub>fase</sub> = ${f1(r.S)} ÷ ${V.fase}</div><b>${f2(r.IB)} A</b></div>`}
          </div>
          <div class="big-result"><span>${IB}</span><b>${f2(r.IB)}</b><i>A</i></div></div>`;
    }
    /* ---- Etapa 3 ---- */
    function p2(r){
      if(!r.pre) return errBox(r);
      return `<div class="panel"><div class="panel-title"><h3><span class="num">03</span>Pré-seleção pela capacidade de condução — ${IZ} ≥ ${IB}</h3>${refLink(r.tabKey)}</div>
        <div class="calc-steps">
          <div class="cs"><span>1</span><div>Seção mínima para circuito de <b>${s.tipo==='forca'?'força':'iluminação'}</b> em ${s.mat==='CB'?'cobre':'alumínio'} — ${refLink('T47')}</div><b>${sec(r.smin)} mm²</b></div>
          <div class="cs"><span>2</span><div>Tabela ${r.tabKey.slice(1)} · ${s.mat} · coluna <b>${r.col.rot}</b> — sem correção</div><b>${IB} = ${f2(r.IB)} A</b></div>
        </div>
        ${iterTable(['Seção (mm²)',`${IZ} tabela (A)`,`${IB} (A)`,'Verificação'], r.pre.map(x=>[sec(x.sec), f1(x.IZ), f2(r.IB), x.ok?`<span class="badge ok">✓ ${IZ} ≥ ${IB} — pré-selecionada</span>`:`<span class="badge bad">✗ ${IZ} < ${IB} — sobe para a próxima seção</span>`]), r.pre.length-1)}
        ${r.preIdx!=null?`<div class="big-result"><span>Seção pré-selecionada</span><b>${sec(r.rows[r.preIdx][0])}</b><i>mm² · ${IZ} = ${f1(r.rows[r.preIdx][r.col.col])} A</i></div>`:''}
        ${miniTable(r)}
      </div>${errBox(r)}`;
    }
    /* ---- Etapa 4 ---- */
    function p3(r){
      const isD=s.metodo==='D'; const tT = isD? N.T40.solo[s.isol==='PVC'?'PVC':'EPR'] : N.T40.ambiente[s.isol==='PVC'?'PVC':'EPR'];
      const temps=Object.keys(tT).map(Number);
      const opts=faOptions(s.metodo); if(!opts.find(o=>o[0]===s.arranjo)) { s.arranjo=opts[0][0]; save(); }
      return `<div class="panel"><div class="panel-title"><h3><span class="num">04</span>Fatores de correção</h3><div class="row">${refLink('T40')}${refLink(isD?(s.arranjo.startsWith('t44')?'T44':'T45'):'T42')}</div></div>
        <div class="fields c2">
          ${LM.select('fTemp', isD?'Temperatura do solo (Tabela 40 — do solo)':'Temperatura ambiente (Tabela 40 — ambiente)', temps.map(t=>[t,t+' °C'+(t===(isD?20:30)?' (referência)':'')]), isD?s.tempSolo:s.temp)}
          ${LM.field('fN','Nº de circuitos agrupados',s.n,'circ.','min="1" max="40" step="1"')}
        </div>
        <div class="mt-s">${LM.select('fArr','Forma de agrupamento',opts,s.arranjo)}</div>
        ${isD?`<div class="mt-s">${LM.select('fRho','Resistividade térmica do solo (Tabela 41)',Object.keys(N.T41).map(k=>[k,k.replace('.',',')+' K·m/W'+(k==='2.5'?' (referência)':'')]),s.rho)}</div>`:''}
      </div>
      ${r.ft!=null && r.fa!=null ? `<div class="panel"><div class="panel-title"><h3>Passo a passo</h3></div>
        <div class="calc-steps">
          <div class="cs"><span>1</span><div>${FT} — Tabela 40, temperatura ${r.ftBase}, ${r.tempUsada} °C, isolação ${s.isol}</div><b>${FT} = ${f2(r.ft)}</b></div>
          <div class="cs"><span>2</span><div>${FA} — ${r.faDesc}</div><b>${FA} = ${f2(r.fa)}</b></div>
          ${isD?`<div class="cs"><span>3</span><div>${FR} — Tabela 41, resistividade ${String(s.rho).replace('.',',')} K·m/W</div><b>${FR} = ${f2(r.fr)}</b></div>`:''}
          <div class="cs hl"><span>${isD?4:3}</span><div>${IZp} = ${IZ} × ${FT} × ${FA}${isD?` × ${FR}`:''}</div><b>× ${fmt(r.ft*r.fa*r.fr,3)}</b></div>
        </div>
        <h4 class="sub-h">Tabela de verificação — ${IZp} ≥ ${IB}</h4>
        ${r.it4? iterTable(['Seção (mm²)',`${IZ} tabela (A)`,FT,FA+(isD?' · '+FR:''),`${IZp} (A)`,'Veredito'], r.it4.map(x=>[sec(x.sec),f1(x.IZ),f2(r.ft),f2(r.fa)+(isD?' · '+f2(r.fr):''),`<b>${f2(x.IZp)}</b>`, x.ok?`<span class="badge ok">✓ aprovado — ${IZp} ≥ ${IB} (${f2(r.IB)} A)</span>`:`<span class="badge bad">✗ reprovado, sobe para a próxima seção</span>`]), r.it4.length-1):''}
      </div>`:''}${errBox(r)}`;
    }
    /* ---- Etapa 5 ---- */
    function p4(r){
      if(!r.it5) return errBox(r);
      return `<div class="panel"><div class="panel-title"><h3><span class="num">05</span>Dispositivo de proteção — disjuntor</h3></div>
        <div class="calc-steps">
          <div class="cs"><span>1</span><div>Menor disjuntor comercial com ${IN} ≥ ${IB} (${f2(r.IB)} A)</div><b>${IN} = ${r.IN} A</b></div>
          <div class="cs"><span>2</span><div>Coordenação condutor × proteção: ${IB} ≤ ${IN} ≤ ${IZp}</div><b>${f2(r.IB)} ≤ ${r.IN} ≤ ${IZp}</b></div>
        </div>
        <div class="breaker-row">${N.DISJUNTORES.filter(x=>x<=Math.max(63,r.IN*2)).map(x=>`<span class="bk ${x===r.IN?'on':''} ${x<r.IB?'low':''}">${x}</span>`).join('')}</div>
        <h4 class="sub-h">Tabela de iterações — ${IN} ≤ ${IZp}</h4>
        ${iterTable(['Seção (mm²)',`${IZp} (A)`,`${IN} (A)`,'Veredito'], r.it5.map(x=>[sec(x.sec),f2(x.IZp),x.IN,x.ok?`<span class="badge ok">✓ atende — ${IN} ≤ ${IZp}</span>`:`<span class="badge bad">✗ ${IN} > ${IZp} — sobe a seção</span>`]), r.it5.length-1)}
        <div class="note mt-s">${LM.icons.info}<div>Para disjuntores conforme ABNT NBR NM 60898 / IEC 60947-2, a corrente convencional de atuação I<sub>2</sub> ≤ 1,45 × ${IN}; logo, atendida a condição ${IN} ≤ ${IZp}, fica atendida também I<sub>2</sub> ≤ 1,45 × ${IZp} (5.3.4).</div></div>
      </div>${errBox(r)}`;
    }
    /* ---- Etapa 6 ---- */
    function p5(r){
      return `<div class="panel"><div class="panel-title"><h3><span class="num">06</span>Queda de tensão</h3>${refLink('QT')}</div>
        <div class="fields c2">${LM.select('fOrig','Origem da alimentação',Object.entries(N.QUEDA).map(([k,v])=>[k,`${v.nome} — ${v.lim}%`]),s.origem)}${LM.field('fL','Comprimento do circuito L',s.L,'m','min="0" step="1"')}</div>
        ${r.it6?`<div class="calc-steps mt">
          <div class="cs"><span>1</span><div>Limite — ${N.QUEDA[s.origem].ref}${r.limExtra?` + ${fmt(r.limExtra,3)}% (L > 100 m: 0,005%/m, máx. 0,5%)`:''}</div><b>${fmt(r.lim,2)} %</b></div>
          <div class="cs"><span>2</span><div>ΔV = k × ρ × L × ${IB} ÷ S — k = ${s.inst==='tri'?'√3':'2'}, ρ = ${String(r.rhoV).replace('.',',')} Ω·mm²/m (${s.mat==='CB'?'cobre':'alumínio'}), L = ${f1(r.L)} m</div><b></b></div>
          <div class="cs"><span>3</span><div>ΔV% = ΔV ÷ V<sub>ref</sub> × 100 — V<sub>ref</sub> = ${r.Vref} V (${s.inst==='tri'?'tensão de linha':'tensão de fase'})</div><b></b></div>
        </div>
        <h4 class="sub-h">Tabela de iterações — ΔV% ≤ ${fmt(r.lim,2)}%</h4>
        ${iterTable(['Seção (mm²)','ΔV (V)','ΔV (%)','Limite (%)','Veredito'], r.it6.map(x=>[sec(x.sec),f2(x.dV),`<b>${f2(x.pc)}</b>`,fmt(r.lim,2),x.ok?'<span class="badge ok">✓ atende</span>':'<span class="badge bad">✗ excede — sobe a seção</span>']), r.it6.length-1)}
        <div class="note warn mt-s">${LM.icons.info}<div>Cálculo simplificado: considera apenas a componente resistiva do condutor (sem reatância).</div></div>`:''}
      </div>${errBox(r)}`;
    }
    /* ---- Etapa 7 ---- */
    function p6(r){
      return `<div class="panel"><div class="panel-title"><h3><span class="num">07</span>Relatório</h3><small>Campos opcionais</small></div>
        <div class="fields c2">${txt('fCirc','Identificação do circuito',s.circuito)}${txt('fProj','Projeto',s.projeto)}${txt('fCli','Cliente',s.cliente)}${txt('fResp','Responsável técnico',s.resp)}</div></div>
        ${r.ok? `<div class="panel report-screen">${reportBody(r)}</div>` : errBox(r)}`;
    }
    const txt=(id,l,v)=>`<div class="field"><label for="${id}">${l}</label><input class="input" id="${id}" value="${String(v||'').replace(/"/g,'&quot;')}"></div>`;

    function iterTable(h, rows, hl){
      return `<div class="iter-wrap"><table class="tbl iter"><thead><tr>${h.map((x,i)=>`<th class="${i&&i<h.length-1?'num':''}">${x}</th>`).join('')}</tr></thead><tbody>${rows.map((r,i)=>`<tr class="${i===hl?'hl':''}" style="animation-delay:${i*80}ms">${r.map((c,j)=>`<td class="${j&&j<r.length-1?'num':''}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    }
    function miniTable(r){
      const rows=r.rows.filter(x=>x[0]>=Math.min(r.smin,r.rows[r.preIdx][0]) ).slice(0,10);
      return `<h4 class="sub-h">Trecho da ${N.REF[r.tabKey].t} — ${s.mat} — coluna ${r.col.rot}</h4><div class="strip">${rows.map(x=>`<div class="strip-c ${x[0]===r.rows[r.preIdx][0]?'on':''} ${x[r.col.col]<r.IB?'low':''}"><span>${sec(x[0])}</span><b>${f1(x[r.col.col])}</b></div>`).join('')}</div><div class="muted" style="font-size:11.5px;margin-top:6px">Linha superior: seção (mm²) · inferior: ${IZ} (A). Fonte: ${N.cite(r.tabKey)}.</div>`;
    }

    function rail(r){
      const chk=(ok,t,v)=>`<div class="rail-chk ${ok==null?'':ok?'ok':'bad'}"><i>${ok==null?'•':ok?'✓':'✗'}</i><span>${t}</span><b>${v}</b></div>`;
      return `<div class="kpi hero-kpi" style="padding:22px"><div class="lbl">Seção final</div>
          <div class="row" style="align-items:flex-end;gap:12px"><div class="val" style="font-size:58px;line-height:1">${r.ok?sec(r.sec):'—'}</div><div style="padding-bottom:8px;color:var(--text-2)">mm² <span class="muted">${s.mat} · ${s.isol}</span></div></div>
          <div class="sub" style="margin-top:8px">${r.ok?`Determinada por: <b style="color:var(--accent-2)">${r.criterio}</b>`:'Complete os parâmetros'}</div></div>
        <div class="panel" style="padding:18px"><div class="list-kv rail">
          ${chk(null,`${IB}`,r.IB>0?f2(r.IB)+' A':'—')}
          ${chk(r.preIdx!=null?true:null,`${IZ} (tabela)`,r.ok?f1(r.IZ)+' A':'—')}
          ${chk(r.ok?r.IZp>=r.IB:null,`${IZp} = ${IZ}×${FT}×${FA}`,r.ok?f2(r.IZp)+' A':'—')}
          ${chk(r.ok?true:null,`${IN} disjuntor`,r.ok?r.IN+' A':'—')}
          ${chk(r.ok?r.dVpc<=r.lim:null,'ΔV%',r.ok?`${f2(r.dVpc)} / ${fmt(r.lim,1)}%`:'—')}
        </div></div>
        ${r.ok?`<div class="panel" style="padding:18px"><div class="muted" style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;margin-bottom:10px">Carregamento do condutor</div><div class="loadbar"><div style="width:${Math.min(100,r.IB/r.IZp*100)}%"></div><i style="left:${Math.min(100,r.IN/r.IZp*100)}%" title="IN"></i></div><div class="row between mono" style="font-size:11px;color:var(--text-3);margin-top:8px"><span>IB ${f1(r.IB)}</span><span>IN ${r.IN}</span><span>IZ' ${f1(r.IZp)}</span></div></div>`:''}
        <div class="muted" style="font-size:11.5px;line-height:1.5">Fonte: ${N.norma}. Tabelas 33, 36–42, 44–48 e item 6.2.7.</div>`;
    }

    function reportRows(r){
      const V=N.TENSOES[s.tensao];
      return [
        ['Isolação', s.isol==='PVC'?'PVC (70 °C)':'EPR/XLPE (90 °C)'], ['Condutor', s.mat==='CB'?'Cobre (CB)':'Alumínio (AL)'],
        ['Método de instalação', `${s.metodo} — ${N.METODOS[s.metodo].desc}`+(s.metodo==='F'?` · ${s.dispF==='plano'?'justapostos no mesmo plano':'trifólio'}`:'')+(s.metodo==='G'?` · ${s.dispG}`:'')],
        ['Tipo de circuito', s.tipo==='forca'?'Força':'Iluminação'], ['Sistema de tensão', s.tensao+' V'], ['Instalação', s.inst==='tri'?`Trifásica — 3 condutores carregados — V<sub>linha</sub> = ${V.linha} V`:`Monofásica — 2 condutores carregados — V<sub>fase</sub> = ${V.fase} V`],
        ['Potência aparente S', f1(r.S)+' VA'], ['Potência ativa P', f1(r.P)+' W'], ['Fator de potência', f2(r.fp)]
      ];
    }
    function reportBody(r){
      const res = [
        [IB, f2(r.IB)+' A',''],
        ['Seção mínima (Tabela 47)', sec(r.smin)+' mm²',''],
        ['Seção pré-selecionada (etapa 3)', sec(r.rows[r.idx3][0])+' mm²',''],
        [`${IZ} — ${N.REF[r.tabKey].t}`, f1(r.IZ)+' A',''],
        [`${FT} — Tabela 40 (${r.tempUsada} °C)`, f2(r.ft),''],
        [`${FA} — ${N.REF[r.faRef].t}`, f2(r.fa),''],
        ...(s.metodo==='D'?[[`${FR} — Tabela 41`, f2(r.fr),'']]:[]),
        [IZp, f2(r.IZp)+' A', r.IZp>=r.IB],
        [`${IN} — disjuntor`, r.IN+' A', r.IN>=r.IB && r.IN<=r.IZp],
        ['ΔV% / limite', `${f2(r.dVpc)}% / ${fmt(r.lim,2)}% (L = ${f1(r.L)} m)`, r.dVpc<=r.lim],
        ['Seção final do condutor de fase', `<b>${sec(r.sec)} mm² ${s.mat}</b>`, true],
        ['Condutor de proteção PE (Tabela 58) — informativo', sec(r.pe)+' mm²',''],
        ['Condutor neutro — informativo', s.inst==='tri'? (r.neutroRed? `${sec(r.sec)} mm² (pode ser reduzido a ${r.neutroRed==='S'?sec(r.sec):sec(r.neutroRed)} mm² — Tabela 48, se atendidas as condições de 6.2.6.2.6)`:`${sec(r.sec)} mm² (igual à fase)`) : `${sec(r.sec)} mm² (igual à fase)`,'']
      ];
      const ok = r.IZp>=r.IB && r.IN<=r.IZp && r.dVpc<=r.lim;
      return `<div class="rep-head"><div><div class="muted" style="font-size:11px;letter-spacing:.14em;text-transform:uppercase">Memorial de cálculo</div><h2>${s.circuito||'Circuito'}</h2></div><span class="badge ${ok?'ok':'bad'}" style="font-size:13px;padding:8px 14px">${ok?'✓ APROVADO':'✗ REPROVADO'}</span></div>
        <div class="rep-grid"><div><h4 class="sub-h">Parâmetros</h4><table class="tbl">${reportRows(r).map(x=>`<tr><td>${x[0]}</td><td style="color:var(--text)">${x[1]}</td></tr>`).join('')}</table></div>
        <div><h4 class="sub-h">Resultados</h4><table class="tbl">${res.map(x=>`<tr><td>${x[0]}</td><td class="num">${x[1]}</td><td style="width:28px">${x[2]===''?'':x[2]?'<span style="color:var(--green)">✓</span>':'<span style="color:var(--red)">✗</span>'}</td></tr>`).join('')}</table></div></div>
        <h4 class="sub-h">Iterações</h4>
        <div class="rep-grid">
          <div>${iterTable(['Seção',IZ,IZp,'Etapa 4'], r.it4.map(x=>[sec(x.sec),f1(x.IZ),f2(x.IZp),x.ok?'✓':'✗']), r.it4.length-1)}</div>
          <div>${iterTable(['Seção',IZp,IN,'Etapa 5'], r.it5.map(x=>[sec(x.sec),f2(x.IZp),x.IN,x.ok?'✓':'✗']), r.it5.length-1)}</div>
          <div>${iterTable(['Seção','ΔV%','Lim.','Etapa 6'], r.it6.map(x=>[sec(x.sec),f2(x.pc),fmt(r.lim,2),x.ok?'✓':'✗']), r.it6.length-1)}</div>
        </div>
        <h4 class="sub-h">Referências normativas</h4>
        <ul class="refs">${['T33',r.tabKey,'T40',r.faRef,...(s.metodo==='D'?['T41']:[]),'T47','QT','T48','T58'].filter((v,i,a)=>a.indexOf(v)===i).map(k=>`<li><b>${N.REF[k].t}</b> — ${N.REF[k].titulo} <span class="muted">(${N.norma}, item ${N.REF[k].item}, p. ${N.REF[k].pag})</span></li>`).join('')}</ul>
        <div class="muted" style="font-size:11.5px;margin-top:10px">Queda de tensão calculada de forma simplificada (componente resistiva). Verificações de curto-circuito (5.3.5), seccionamento automático (5.1.2.2.4) e DR não fazem parte deste memorial.</div>`;
    }
    function printDoc(r){
      if(!r.ok) return '';
      const d=new Date().toLocaleDateString('pt-BR');
      return `<section class="cover">
          <div class="cover-top">${LM.logo.full('#021C8B','#13111F')}</div>
          <div class="cover-mid"><div class="cover-tag">MEMORIAL DE CÁLCULO</div><h1>Dimensionamento de Condutores Elétricos</h1><p>Conforme ${N.norma} — Instalações elétricas de baixa tensão</p></div>
          <table class="cover-tbl"><tr><td>Circuito</td><td>${s.circuito||'—'}</td></tr><tr><td>Projeto</td><td>${s.projeto||'—'}</td></tr><tr><td>Cliente</td><td>${s.cliente||'—'}</td></tr><tr><td>Responsável técnico</td><td>${s.resp||'—'}</td></tr><tr><td>Data</td><td>${d}</td></tr></table>
          <div class="cover-foot"><span>LM Project Station</span><span>lmtoolstation.com</span></div>
        </section>
        <section class="print-body">${reportBody(r)}<div class="print-sign"><div>${s.resp||'Responsável técnico'}</div></div></section>`;
    }

    function bind(r){
      const p=$('#prev'), n=$('#next'), pdf=$('#pdf2');
      if(p) p.onclick=()=>{ s.step--; save(); draw(); scrollTo({top:0,behavior:'smooth'}); };
      if(n) n.onclick=()=>{ s.step++; save(); draw(); scrollTo({top:0,behavior:'smooth'}); };
      if(pdf) pdf.onclick=()=>window.print();
      const sel=(id,k,redraw=true)=>{ const e=$('#'+id); if(e) e.onchange=ev=>{ s[k]=ev.target.value; save(); if(redraw) draw(); }; };
      const inp=(id,k)=>{ const e=$('#'+id); if(e) e.oninput=ev=>{ s[k]=ev.target.value; save(); soft(); }; };
      const seg=(id,k)=>$$('#'+id+' button').forEach(b=>b.onclick=()=>{ s[k]=b.dataset.v; save(); draw(); });
      sel('fIsol','isol'); sel('fMat','mat'); sel('fTipo','tipo'); sel('fTensao','tensao'); seg('fInst','inst'); seg('fDispF','dispF'); seg('fDispG','dispG'); seg('fModo','modo');
      $$('.method-card').forEach(b=>b.onclick=()=>{ s.metodo=b.dataset.m; s.arranjo=faOptions(s.metodo)[0][0]; save(); draw(); });
      inp('fS','S'); inp('fP','P'); inp('fFp','fp'); inp('fN','n'); inp('fL','L');
      sel('fTemp', s.metodo==='D'?'tempSolo':'temp'); sel('fArr','arranjo'); sel('fRho','rho'); sel('fOrig','origem');
      ['fCirc:circuito','fProj:projeto','fCli:cliente','fResp:resp'].forEach(x=>{ const [id,k]=x.split(':'); const e=$('#'+id); if(e) e.oninput=ev=>{ s[k]=ev.target.value; save(); $('#nPrint').innerHTML=printDoc(compute(s)); const h=$('.rep-head h2'); if(h&&k==='circuito') h.textContent=s.circuito||'Circuito'; }; });
    }
    // atualização "suave" ao digitar (mantém o foco)
    let t; function soft(){ clearTimeout(t); t=setTimeout(()=>{ const a=document.activeElement, id=a&&a.id, pos=a&&a.selectionStart; draw(); if(id){ const e=document.getElementById(id); if(e){ e.focus(); try{ e.setSelectionRange(pos,pos); }catch(_){} } } },350); }
    draw();
  }
});
})();
