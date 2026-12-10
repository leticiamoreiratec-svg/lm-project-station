/* Tabelas da ABNT NBR 5410:2004 usadas no dimensionamento — visualização interativa */
(function(){
const {$,$$,fmt} = LM;
const N = LM.NBR;
const v = x => typeof x==='number'? x.toLocaleString('pt-BR',{maximumFractionDigits:2}) : x;
const v2 = x => typeof x==='number'? x.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}) : x;

const LIST = [
  ['T33','Métodos de instalação'],['T36','Capacidade · PVC · A1–D'],['T37','Capacidade · EPR · A1–D'],['T38','Capacidade · PVC · E–G'],['T39','Capacidade · EPR · E–G'],
  ['T40','Fator de temperatura'],['T41','Resistividade do solo'],['T42','Agrupamento — feixe/camada única'],['T43','Agrupamento — várias camadas'],['T44','Agrupamento — diretamente enterrados'],['T45','Agrupamento — eletrodutos enterrados'],
  ['T46','Condutores carregados'],['T47','Seção mínima'],['T48','Neutro reduzido'],['T58','Condutor de proteção'],['QT','Limites de queda de tensão']
];

LM.register({
  id:'tabelas-nbr5410', category:'eletrica-bt', norm:'NBR 5410:2004',
  title:'Tabelas da NBR 5410', short:'Tabelas NBR 5410',
  titleHtml:'Tabelas da <em>NBR 5410</em>',
  desc:'As tabelas usadas no dimensionamento de condutores — capacidades de condução (36 a 39), fatores de correção (40 a 45), seções mínimas e limites de queda de tensão — com a referência de cada uma.',
  lead:'Consulta interativa das tabelas da ABNT NBR 5410:2004 utilizadas pelas ferramentas do portal. Passe o mouse para cruzar linha e coluna; cada tabela indica item e página de origem na norma.',
  keywords:'tabela 36 37 38 39 40 42 47 ampacidade capacidade de conducao fator agrupamento temperatura norma',
  art:`<svg viewBox="0 0 320 170">${Array.from({length:6},(_,r)=>Array.from({length:8},(_,c)=>`<rect x="${40+c*31}" y="${30+r*20}" width="28" height="17" rx="3" fill="#1B52D7" fill-opacity="${.08+((r+c)%7)*.1}" stroke="#1B52D7" stroke-opacity=".35"/>`).join('')).join('')}<rect x="40" y="90" width="245" height="17" rx="3" fill="none" stroke="#F7F9FC" stroke-width="1.5"/><rect x="164" y="30" width="28" height="117" rx="3" fill="none" stroke="#F7F9FC" stroke-width="1.5" stroke-dasharray="4 3"/></svg>`,
  render(root, arg){
    let cur = LIST.find(x=>x[0]===arg)? arg : 'T36', mat='CB', q='';
    root.innerHTML = LM.toolHeader(this, `<a class="btn btn-ghost" href="#/t/dimensionamento-condutores">${LM.icons.arrow}Ir para o dimensionamento</a>`) + `
      <div class="tables-layout">
        <aside class="panel tbl-nav no-print">${LIST.map(([k,t])=>`<button data-k="${k}"><span class="mono">${N.REF[k].t.replace('Tabela ','T').replace('Item ','§')}</span><b>${t}</b></button>`).join('')}</aside>
        <section id="tView"></section>
      </div>`;
    $$('.tbl-nav button').forEach(b=>b.onclick=()=>{ cur=b.dataset.k; history.replaceState(null,'','#/t/tabelas-nbr5410/'+cur); draw(); });

    function head(k, extra=''){
      const R=N.REF[k];
      return `<div class="nt-head"><div><div class="nt-tag">${N.norma} · ${R.t}</div><h2>${R.titulo}</h2>
        <div class="nt-src">${LM.icons.book}<span>Fonte: <b>${N.norma}</b> — ${R.t.startsWith('Item')?'itens '+R.item:R.t+', item '+R.item}, p. ${R.pag}</span></div></div><div class="row">${extra}</div></div>`;
    }
    const matSeg = () => `<div class="seg" id="tMat"><button data-v="CB" class="${mat==='CB'?'on':''}">Cobre · CB</button><button data-v="AL" class="${mat==='AL'?'on':''}">Alumínio · AL</button></div><div class="input-unit" style="width:150px"><input class="input" id="tQ" placeholder="Seção (mm²)" value="${q}"></div>`;

    function heatTable(groups, cols, rows, opts={}){
      const all = rows.flatMap(r=>r.slice(1)).filter(x=>typeof x==='number'); const mx=Math.max(...all), mn=Math.min(...all);
      const tint = x => typeof x!=='number'||!opts.heat? '' : `background:rgba(27,82,215,${(.06+.42*((x-mn)/(mx-mn||1))).toFixed(3)})`;
      return `<div class="nt-wrap"><table class="nt">
        ${groups?`<thead><tr><th rowspan="${opts.rows2?2:1}" class="stick">${opts.c0||'Seção nominal (mm²)'}</th>${groups.map(g=>`<th colspan="${g[1]}" class="grp">${g[0]}</th>`).join('')}</tr>${opts.rows2?`<tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr>`:''}</thead>`:`<thead><tr><th class="stick">${opts.c0||''}</th>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead>`}
        <tbody>${rows.map(r=>`<tr data-s="${r[0]}">${r.map((c,i)=>i===0?`<th class="stick">${typeof c==='number'?N.fmtSec(c):c}</th>`:`<td data-c="${i}" style="${tint(c)}">${opts.dec2?v2(c):v(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    }

    function draw(){
      $$('.tbl-nav button').forEach(b=>b.classList.toggle('on',b.dataset.k===cur));
      const k=cur; let html='';
      if(['T36','T37'].includes(k)){
        const rows = LM.NBR_AMP[k][mat];
        html = head(k, matSeg()) + `<div class="nt-meta"><span>Isolação: <b>${k==='T36'?'PVC':'EPR ou XLPE'}</b></span><span>Temperatura no condutor: <b>${k==='T36'?'70':'90'} °C</b></span><span>Referência: <b>30 °C (ar) · 20 °C (solo)</b></span><span>Valores: <b>I<sub>Z</sub> em A</b></span></div>` +
          heatTable(N.ORDER_ABCD.map(m=>[`Método ${m}`,2]), N.ORDER_ABCD.flatMap(()=>['2','3']), rows, {heat:true, rows2:true}) +
          `<div class="nt-foot">Cabeçalho inferior: número de condutores carregados. Métodos de referência conforme Tabela 33.</div>`;
      } else if(['T38','T39'].includes(k)){
        const rows = LM.NBR_AMP[k][mat];
        html = head(k, matSeg()) + `<div class="nt-meta"><span>Isolação: <b>${k==='T38'?'PVC':'EPR ou XLPE'}</b></span><span>Temperatura no condutor: <b>${k==='T38'?'70':'90'} °C</b></span><span>Temperatura ambiente de referência: <b>30 °C</b></span></div>` +
          heatTable([['Cabos multipolares — E',2],['Cabos unipolares ¹⁾ — F',3],['Unipolares espaçados — G',2]], ['2 carregados','3 carregados','2 carregados, justapostos','3 carregados, trifólio','3 carregados, mesmo plano (justapostos)','3 carregados, horizontal','3 carregados, vertical'], rows, {heat:true, rows2:true}) +
          `<div class="nt-foot">¹⁾ Ou, ainda, condutores isolados, quando o método de instalação permitir.${k==='T38'&&mat==='AL'?' — Na linha de 630 mm² (alumínio), as colunas F (mesmo plano) e G reproduzem exatamente os valores impressos na norma.':''}</div>`;
      } else if(k==='T40'){
        const temps=[10,15,20,25,30,35,40,45,50,55,60,65,70,75,80];
        const row=(t,o)=>[t, o.PVC[t]??'—', o.EPR[t]??'—'];
        html = head(k) + `<div class="rep-grid"><div><h4 class="sub-h">Ambiente (linhas não subterrâneas)</h4>${heatTable(null,['PVC','EPR ou XLPE'],temps.map(t=>row(t,N.T40.ambiente)),{c0:'Temperatura (°C)',dec2:true})}</div><div><h4 class="sub-h">Do solo (linhas subterrâneas)</h4>${heatTable(null,['PVC','EPR ou XLPE'],temps.map(t=>row(t,N.T40.solo)),{c0:'Temperatura (°C)',dec2:true})}</div></div><div class="nt-foot">As linhas de 30 °C (ambiente) e 20 °C (solo) correspondem às temperaturas de referência das Tabelas 36 a 39 (fator 1,00, implícito na norma).</div>`;
      } else if(k==='T41'){
        html = head(k) + heatTable(null, Object.keys(N.T41).map(x=>x.replace('.',',')), [['Fator de correção',...Object.values(N.T41)]], {c0:'Resistividade térmica (K·m/W)',dec2:true}) + `<div class="nt-foot">Valores médios para as seções das Tabelas 36 e 37; aplicáveis a cabos em eletrodutos enterrados até 0,8 m. A coluna 2,5 K·m/W é a referência (fator 1,00).</div>`;
      } else if(k==='T42'){
        html = head(k) + `<div class="nt-wrap"><table class="nt"><thead><tr><th class="stick">Ref.</th><th style="min-width:220px;text-align:left">Forma de agrupamento</th>${N.T42.colunas.map(c=>`<th>${c}</th>`).join('')}<th>Tabelas / métodos</th></tr></thead><tbody>
          ${N.T42.linhas.map(l=>`<tr><th class="stick">${l.ref}</th><td style="text-align:left">${l.forma}</td>${N.T42.colunas.map((c,i)=>{ const val = l.f.length===9? (i<9?l.f[i]:null) : l.f[i]; const span = l.f.length===9 && i===8; return i>8&&l.f.length===9?'': `<td ${span?'colspan="4"':''}>${val==null?'':v2(val)}${span?' <small class="muted">(9 e mais)</small>':''}</td>`; }).join('')}<td>${l.aplic}</td></tr>`).join('')}
          </tbody></table></div><div class="nt-foot">Colunas: número de circuitos ou de cabos multipolares. Quando a distância horizontal entre cabos adjacentes for superior ao dobro do diâmetro externo, não é necessário aplicar fator de redução (nota 2). Valores médios, dispersão geralmente inferior a 5%.</div>`;
      } else if(k==='T43'){
        html = head(k) + heatTable([['Circuitos trifásicos ou cabos multipolares por camada',5]], N.T43.porCamada, N.T43.f.map((r,i)=>[N.T43.camadas[i]+' camadas',...r]), {c0:'Quantidade de camadas',rows2:true,dec2:true});
      } else if(k==='T44'){
        html = head(k) + heatTable([['Distância entre cabos (a)',5]], N.T44.dist, N.T44.f.map((r,i)=>[N.T44.circuitos[i],...r]), {c0:'Nº de circuitos',rows2:true,dec2:true}) + `<div class="nt-foot">Profundidade de 0,7 m e resistividade térmica do solo de 2,5 K·m/W.</div>`;
      } else if(k==='T45'){
        html = head(k) + `<div class="rep-grid"><div><h4 class="sub-h">Cabos multipolares — um cabo por eletroduto</h4>${heatTable([['Espaçamento entre eletrodutos (a)',4]],N.T45.esp,N.T45.multipolar.map((r,i)=>[N.T45.circuitos[i],...r]),{c0:'Nº de circuitos',rows2:true,dec2:true})}</div><div><h4 class="sub-h">Condutores isolados ou unipolares — um por eletroduto</h4>${heatTable([['Espaçamento entre eletrodutos (a)',4]],N.T45.esp,N.T45.unipolar.map((r,i)=>[N.T45.circuitos[i],...r]),{c0:'Nº de circuitos',rows2:true,dec2:true})}</div></div><div class="nt-foot">Profundidade de 0,7 m e resistividade térmica do solo de 2,5 K·m/W.</div>`;
      } else if(k==='T33'){
        html = head(k) + `<div class="method-grid">${Object.entries(N.METODOS).map(([m,d])=>`<div class="method-card static"><div class="mc-h"><b>${m}</b><span>Tabelas ${d.tab}</span></div><p>${d.desc}</p><p class="muted" style="font-size:11px">${d.ex}</p></div>`).join('')}</div><div class="nt-foot">Resumo dos métodos de referência. A Tabela 33 completa relaciona cada método de instalação numerado (1 a 75) ao seu método de referência e traz os esquemas ilustrativos.</div>`;
      } else if(k==='T46'){
        html = head(k) + heatTable(null,['Nº de condutores carregados'],N.T46,{c0:'Esquema de condutores vivos do circuito'}) + `<div class="nt-foot">¹⁾ Ver 6.2.5.6.1 — neutro carregado quando a taxa de 3ª harmônica e múltiplos for superior a 15% (fator 0,86 sobre a coluna de 3 condutores).</div>`;
      } else if(k==='T47'){
        html = head(k) + `<div class="nt-wrap"><table class="nt"><thead><tr><th class="stick" style="text-align:left">Tipo de linha</th><th style="text-align:left"></th><th style="text-align:left">Utilização do circuito</th><th>Seção mínima (mm²) — material</th></tr></thead><tbody>${N.T47.linhas.map(l=>`<tr><th class="stick" style="text-align:left">${l[0]}</th><td style="text-align:left">${l[1]}</td><td style="text-align:left">${l[2]}</td><td><b>${l[3]}</b></td></tr>`).join('')}</tbody></table></div><div class="nt-foot">${N.T47.notas.join('<br>')}</div>`;
      } else if(k==='T48'){
        html = head(k) + heatTable(null,['Seção reduzida do neutro (mm²)'],N.T48.map(r=>[r[0]===25?'S ≤ 25':r[0],r[1]]),{c0:'Seção dos condutores de fase (mm²)'}) + `<div class="nt-foot">Aplicável a circuito trifásico com neutro, fases > 25 mm², quando atendidas simultaneamente as condições de 6.2.6.2.6 (circuito equilibrado, 3ª harmônica ≤ 15% e neutro protegido contra sobrecorrentes).</div>`;
      } else if(k==='T58'){
        html = head(k) + heatTable(null,['Seção mínima do PE (mm²)'],N.T58,{c0:'Seção dos condutores de fase S (mm²)'}) + `<div class="nt-foot">Válida se o PE for do mesmo metal das fases. PE fora do cabo/conduto da fase: mínimo 2,5 mm² CB (com proteção mecânica) ou 4 mm² CB (sem) — 6.4.3.1.4.</div>`;
      } else if(k==='QT'){
        html = head(k) + heatTable(null,['Limite de ΔV','Referência','Acréscimo L > 100 m'],Object.values(N.QUEDA).map(o=>[o.nome,o.lim+' %',o.ref,o.extra?'+0,005%/m (máx. +0,5%)':'—']),{c0:'Origem'}) + `<div class="nt-foot">Limites dados em relação à tensão nominal da instalação. Em nenhum caso a queda de tensão nos circuitos terminais pode ser superior a 4% (6.2.7.2). ρ adotado: 0,0178 Ω·mm²/m (CB) e 0,0294 Ω·mm²/m (AL).</div>`;
      }
      $('#tView').innerHTML = `<div class="panel step-pane nt-panel">${html}</div>`;
      // interação
      $$('#tMat button').forEach(b=>b.onclick=()=>{ mat=b.dataset.v; draw(); });
      const qi=$('#tQ'); if(qi){ qi.oninput=e=>{ q=e.target.value; mark(); }; mark(); }
      $$('#tView .nt td').forEach(td=>{
        td.onmouseenter=()=>{ const c=td.dataset.c, tb=td.closest('table'); td.parentElement.classList.add('xr'); $$('td[data-c="'+c+'"]',tb).forEach(x=>x.classList.add('xc')); td.classList.add('xx'); };
        td.onmouseleave=()=>{ const tb=td.closest('table'); $$('.xr,.xc,.xx',tb).forEach(x=>x.classList.remove('xr','xc','xx')); };
      });
    }
    function mark(){ const t=String(q).replace(',','.').trim(); $$('#tView tr[data-s]').forEach(tr=>tr.classList.toggle('qhit', t!=='' && tr.dataset.s===String(parseFloat(t)))); const h=$('#tView tr.qhit'); if(h) h.scrollIntoView({block:'nearest',behavior:'smooth'}); }
    draw();
  }
});
})();
