/* Dimensionamento Fotovoltaico — 5 etapas (Eq. 1–9) */
(function(){
const {$,$$,fmt,num,MONTHS,DAYS} = LM;

const HSP_PRESETS = {
  'Rio Largo/AL':[5.86,5.86,5.69,4.98,4.45,4.07,4.17,4.81,5.38,5.88,6.06,6.03],
  'Maceió/AL':[5.92,5.90,5.71,5.00,4.49,4.11,4.22,4.86,5.44,5.94,6.11,6.08],
  'Recife/PE':[6.02,6.05,5.83,5.17,4.63,4.27,4.37,5.05,5.62,6.05,6.24,6.13],
  'Fortaleza/CE':[5.66,5.76,5.31,4.98,5.21,5.12,5.37,6.01,6.31,6.28,6.21,5.95],
  'Brasília/DF':[5.07,5.47,5.07,5.11,4.95,4.84,5.08,5.94,5.63,5.42,4.85,5.04],
  'São Paulo/SP':[5.19,5.50,4.83,4.37,3.67,3.43,3.55,4.53,4.54,4.94,5.19,5.52]
};
const MODULES = {
  'TSUN TS560 (560 Wp)':{p:560,c:2.256,l:1.134,eta:21.7,kg:29},
  'Genérico 550 Wp PERC':{p:550,c:2.279,l:1.134,eta:21.3,kg:27.5},
  'Genérico 610 Wp TOPCon':{p:610,c:2.382,l:1.134,eta:22.6,kg:32}
};
const LOSSES = [
  ['temp','Temperatura dos módulos',7],['mismatch','Mismatch',1.5],['sujeira','Sujeira',3],
  ['cc','Cabos CC',1],['ca','Cabos CA',1],['inv','Eficiência do inversor',1.5],
  ['orient','Orientação',8],['incl','Inclinação',3],['sombra','Sombreamento',5]
];
const LOSS_COLORS = ['#ffb547','#f59e7a','#e7c27d','#6f9bff','#4fd1c5','#a98bff','#ff8fab','#9fb4d8','#7d8597'];

const DEF = {
  step:0, cons:[620,500,700,800,750,750,750,750,750,750,750,750], ajuste:0,
  city:'Rio Largo/AL', hsp:HSP_PRESETS['Rio Largo/AL'].slice(), basis:'media', dias:30,
  mod:'TSUN TS560 (560 Wp)', p:560, c:2.256, l:1.134, eta:21.7, kg:29,
  losses:Object.fromEntries(LOSSES.map(l=>[l[0],l[2]])), project:'Residência — Rio Largo/AL'
};

function calc(s){
  const Mc = s.cons.reduce((a,b)=>a+num(b),0)/12;
  const Mf = Mc*(1+num(s.ajuste)/100);
  const hspMed = s.hsp.reduce((a,b)=>a+num(b),0)/12;
  const hspMin = Math.min(...s.hsp.map(num));
  const HSP = s.basis==='min'? hspMin : hspMed;
  const lossSum = Object.values(s.losses).reduce((a,b)=>a+num(b),0);
  const TD = Math.max(0,100-lossSum)/100;
  const A = num(s.c)*num(s.l);
  const eta = num(s.eta)/100;
  const Ed = HSP*A*eta*TD;               // kWh/dia (irradiância 1 kW/m²)
  const Em = Ed*num(s.dias);
  const NmRaw = Em>0? Mf/Em : 0;
  const Nm = Math.ceil(NmRaw-1e-9);
  const P = Nm*num(s.p)/1000, At = Nm*A, kg = Nm*num(s.kg);
  const genM = s.hsp.map((h,i)=>Nm*num(h)*A*eta*TD*DAYS[i]);
  const genY = genM.reduce((a,b)=>a+b,0);
  const consY = Mf*12;
  const etaP = A>0? num(s.p)/(A*1000)*100 : 0;
  return {Mc,Mf,hspMed,hspMin,HSP,lossSum,TD,A,eta,Ed,Em,NmRaw,Nm,P,At,kg,genM,genY,consY,cover:consY?genY/consY*100:0,etaP};
}

const STEPS = [['Consumo','Histórico 12 meses'],['Irradiação','HSP local'],['Módulos','Equipamento'],['Perdas','Taxa de desempenho'],['Resultados','Relatório final']];

LM.register({
  id:'dimensionamento-fotovoltaico', category:'energia-solar', norm:'Eq. 1–9',
  title:'Dimensionamento Fotovoltaico', short:'Dimensionamento FV',
  titleHtml:'Dimensionamento <em style="font-style:italic;color:var(--gold-2)">Fotovoltaico</em>',
  desc:'Fluxo completo em 5 etapas: consumo, irradiação (HSP), módulos, balanço de perdas e relatório com número de módulos, potência, área e peso.',
  lead:'Metodologia em 5 etapas — consumo médio (Mc), consumo de projeto (Mf), HSP, taxa de desempenho (TD), energia por módulo (Ed, Em) e número de módulos (Nm).',
  keywords:'solar fv painel modulo hsp pr consumo kwp gerador',
  art:`<svg viewBox="0 0 320 170"><defs><linearGradient id="fvA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb547"/><stop offset="1" stop-color="#ffb547" stop-opacity=".2"/></linearGradient></defs>
    <circle cx="250" cy="48" r="20" fill="#ffb547" opacity=".9"><animate attributeName="r" values="20;23;20" dur="4s" repeatCount="indefinite"/></circle><circle cx="250" cy="48" r="34" fill="#ffb547" opacity=".12"/>
    <g transform="translate(40 70) skewX(-18)">${Array.from({length:12},(_,i)=>`<rect x="${(i%4)*36}" y="${Math.floor(i/4)*24}" width="33" height="21" rx="2" fill="#1b2a4a" stroke="#6f9bff" stroke-opacity=".5"/>`).join('')}</g>
    ${[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>`<rect x="${192+i*9}" y="${150-(18+Math.sin(i/1.9)*14+i)}" width="6" height="${18+Math.sin(i/1.9)*14+i}" rx="2" fill="url(#fvA)"/>`).join('')}</svg>`,
  render(root){
    let s = Object.assign(structuredClone(DEF), LM.store.get('fvdim',{}));
    const save=()=>LM.store.set('fvdim',s);
    root.innerHTML = LM.toolHeader(this, `<button class="btn btn-ghost" id="fvReset">${LM.icons.reset}Restaurar exemplo</button><button class="btn" id="fvPrint">${LM.icons.print}Relatório PDF</button>`) +
      `<nav class="stepper no-print" id="fvSteps"></nav><div id="fvPane"></div>`;
    $('#fvReset').onclick=()=>{ s=structuredClone(DEF); save(); draw(); LM.toast('Exemplo restaurado'); };
    $('#fvPrint').onclick=()=>{ s.step=4; draw(); setTimeout(()=>window.print(),400); };

    function stepper(){
      $('#fvSteps').innerHTML = STEPS.map((st,i)=>`<button class="step ${i===s.step?'on':''} ${i<s.step?'done':''}" data-i="${i}"><span class="si">${i<s.step?'✓':i+1}</span><span><span class="st">${st[0]}</span><br><span class="ss">${st[1]}</span></span></button>`).join('');
      $$('#fvSteps .step').forEach(b=>b.onclick=()=>{ s.step=+b.dataset.i; save(); draw(); });
    }
    function nav(){
      return `<div class="step-nav no-print"><button class="btn btn-ghost" id="prev" ${s.step===0?'disabled':''}>${LM.icons.back}Voltar</button>${s.step<4?`<button class="btn btn-gold" id="next">Avançar: ${STEPS[s.step+1][0]}${LM.icons.arrow}</button>`:`<button class="btn btn-gold" id="printB">${LM.icons.print}Gerar relatório</button>`}</div>`;
    }
    function bindNav(){
      const p=$('#prev'), n=$('#next'), pr=$('#printB');
      if(p) p.onclick=()=>{ s.step--; save(); draw(); window.scrollTo({top:0,behavior:'smooth'}); };
      if(n) n.onclick=()=>{ s.step++; save(); draw(); window.scrollTo({top:0,behavior:'smooth'}); };
      if(pr) pr.onclick=()=>window.print();
    }
    function draw(){ stepper(); [step0,step1,step2,step3,step4][s.step](); LM.initRanges(root); bindNav(); }

    /* ---- STEP 1: consumo ---- */
    function step0(){
      $('#fvPane').innerHTML = `<div class="step-pane stack">
        <div class="panel"><div class="panel-title"><h3><span class="num">01</span>Histórico de consumo</h3><small>Faturas dos últimos 12 meses (kWh)</small></div>
          <div class="fields c6">${MONTHS.map((m,i)=>LM.field('c'+i,m,s.cons[i],'kWh','min="0" step="1"')).join('')}</div>
          <div class="row mt-s"><button class="btn btn-ghost" id="fillAll" style="padding:8px 12px;font-size:12px">Repetir Jan em todos os meses</button></div>
        </div>
        <div class="kpis">
          <div class="kpi"><div class="lbl">Média mensal (Mc)</div><div class="val"><span id="kMc"></span><small>kWh</small></div><div class="sub">Eq. 1 — Σ(Jan:Dez)/12</div></div>
          <div class="kpi" style="--k:var(--blue)"><div class="lbl">Ajuste / crescimento</div>
            <div class="row" style="margin-top:8px"><div class="input-unit grow"><input class="input" id="aj" type="number" step="1" value="${s.ajuste}"><span>%</span></div></div>
            <div class="sub">Ar-condicionado, VE, novas cargas…</div></div>
          <div class="kpi hero-kpi"><div class="lbl">Consumo de projeto (Mf)</div><div class="val"><span id="kMf"></span><small>kWh/mês</small></div><div class="sub">Eq. 2 — Mf = Mc × (1 + ajuste)</div></div>
        </div>
        <div class="panel"><div class="panel-title"><h3>Perfil anual de consumo</h3><div class="legend"><span><i style="background:#6f9bff"></i>Consumo</span><span><i class="line" style="background:var(--gold)"></i>Média (Mc)</span></div></div><div id="ch1"></div></div>
        ${nav()}</div>`;
      const ch = LM.liveChart($('#ch1'),()=>{ const r=calc(s); return {labels:MONTHS, unit:'kWh', dec:0, series:[{name:'Consumo',type:'bar',color:'#6f9bff',values:s.cons.map(num)},{name:'Média',type:'hline',color:'#3B6BEA',value:r.Mc}]}; });
      const upd=()=>{ const r=calc(s); LM.animateNum($('#kMc'),r.Mc,1); LM.animateNum($('#kMf'),r.Mf,1); };
      MONTHS.forEach((m,i)=>$('#c'+i).addEventListener('input',e=>{ s.cons[i]=num(e.target.value); save(); upd(); ch(); }));
      $('#aj').addEventListener('input',e=>{ s.ajuste=num(e.target.value); save(); upd(); });
      $('#fillAll').onclick=()=>{ s.cons=s.cons.map(()=>s.cons[0]); save(); draw(); };
      upd();
    }

    /* ---- STEP 2: irradiação ---- */
    function step1(){
      const cities = Object.keys(HSP_PRESETS);
      $('#fvPane').innerHTML = `<div class="step-pane stack">
        <div class="panel"><div class="panel-title"><h3><span class="num">02</span>Irradiação média mensal (HSP)</h3><small>h/dia · kWh/m²·dia</small></div>
          <div class="row" style="align-items:flex-end;gap:16px;margin-bottom:18px">
            <div style="min-width:220px">${LM.select('city','Localidade de referência',[...cities,'Personalizado'],cities.includes(s.city)?s.city:'Personalizado')}</div>
            <div class="field"><label>Base de dimensionamento</label><div class="seg" id="basis"><button data-v="media" class="${s.basis==='media'?'on':''}">Média anual</button><button data-v="min" class="${s.basis==='min'?'on':''}">Mês crítico (menor HSP)</button></div></div>
            <div style="width:140px">${LM.field('dias','Nº de dias/mês',s.dias,'dias','min="1" max="31"')}</div>
          </div>
          <div class="fields c6">${MONTHS.map((m,i)=>LM.field('h'+i,m,s.hsp[i],'h','step="0.01" min="0"')).join('')}</div>
          <div class="note mt">${LM.icons.info}<div>Valores de referência aproximados. Para o projeto, consulte o <b>CRESESB SunData</b> com as coordenadas exatas do local (plano inclinado com a inclinação do telhado). <span class="formula" style="display:inline-block;margin-top:8px">HSP = Irradiação local (kWh/m²) ÷ 1 kW/m²  (Eq. 3)</span></div></div>
        </div>
        <div class="kpis">
          <div class="kpi hero-kpi"><div class="lbl">HSP adotado</div><div class="val"><span id="kH"></span><small>h/dia</small></div><div class="sub" id="kHs"></div></div>
          <div class="kpi" style="--k:var(--amber)"><div class="lbl">Média anual</div><div class="val"><span id="kHm"></span><small>h</small></div></div>
          <div class="kpi" style="--k:var(--blue)"><div class="lbl">Mês crítico</div><div class="val"><span id="kHn"></span><small>h</small></div></div>
        </div>
        <div class="panel"><div class="panel-title"><h3>Curva de irradiação</h3><div class="legend"><span><i class="line" style="background:#ffb547"></i>HSP mensal</span><span><i class="line" style="background:#6f9bff"></i>Adotado</span></div></div><div id="ch2"></div></div>
        ${nav()}</div>`;
      const ch = LM.liveChart($('#ch2'),()=>{ const r=calc(s); return {labels:MONTHS,unit:'h',dec:2,series:[{name:'HSP',type:'area',color:'#ffb547',values:s.hsp.map(num),markers:true},{name:'Adotado',type:'hline',color:'#6f9bff',value:r.HSP}]}; });
      const upd=()=>{ const r=calc(s); LM.animateNum($('#kH'),r.HSP,2); LM.animateNum($('#kHm'),r.hspMed,2); LM.animateNum($('#kHn'),r.hspMin,2); $('#kHs').textContent = s.basis==='min'?'Dimensionado pelo pior mês (conservador)':'Dimensionado pela média anual'; };
      $('#city').onchange=e=>{ s.city=e.target.value; if(HSP_PRESETS[s.city]) s.hsp=HSP_PRESETS[s.city].slice(); save(); draw(); };
      $$('#basis button').forEach(b=>b.onclick=()=>{ s.basis=b.dataset.v; save(); $$('#basis button').forEach(x=>x.classList.toggle('on',x===b)); upd(); ch(); });
      $('#dias').oninput=e=>{ s.dias=num(e.target.value); save(); };
      MONTHS.forEach((m,i)=>$('#h'+i).addEventListener('input',e=>{ s.hsp[i]=num(e.target.value); s.city='Personalizado'; $('#city').value='Personalizado'; save(); upd(); ch(); }));
      upd();
    }

    /* ---- STEP 3: módulos ---- */
    function step2(){
      const mods = Object.keys(MODULES);
      $('#fvPane').innerHTML = `<div class="step-pane layout-2">
        <div class="panel"><div class="panel-title"><h3><span class="num">03</span>Características do módulo</h3><small>Datasheet — STC</small></div>
          ${LM.select('mod','Modelo de referência',[...mods,'Personalizado'],mods.includes(s.mod)?s.mod:'Personalizado')}
          <div class="fields c2 mt-s">
            ${LM.field('p','Potência nominal',s.p,'Wp','step="5"')}
            ${LM.field('eta','Eficiência (η)',s.eta,'%','step="0.1"')}
            ${LM.field('mc','Comprimento',s.c,'m','step="0.001"')}
            ${LM.field('ml','Largura',s.l,'m','step="0.001"')}
            ${LM.field('kg','Peso',s.kg,'kg','step="0.1"')}
            <div class="field"><label>Área do módulo</label><div class="input mono" id="area" style="background:rgba(59,107,234,.06);border-color:rgba(59,107,234,.25)"></div></div>
          </div>
          <div class="note mt" id="etaNote">${LM.icons.info}<div></div></div>
        </div>
        <div class="panel" style="display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:380px">
          <div id="modViz" style="width:100%"></div>
          <div class="kpis mt" style="width:100%"><div class="kpi"><div class="lbl">Energia/dia por módulo (Ed)</div><div class="val"><span id="kEd"></span><small>kWh</small></div><div class="sub">Eq. 4 — HSP × A × η × TD</div></div>
          <div class="kpi" style="--k:var(--amber)"><div class="lbl">Energia/mês (Em)</div><div class="val"><span id="kEm"></span><small>kWh</small></div><div class="sub">Eq. 5 — Ed × nº dias</div></div></div>
        </div></div>${nav()}`;
      const upd=()=>{
        const r=calc(s);
        $('#area').textContent = fmt(r.A,3)+' m²';
        LM.animateNum($('#kEd'),r.Ed,3); LM.animateNum($('#kEm'),r.Em,2);
        const diff=Math.abs(r.etaP-num(s.eta));
        $('#etaNote').className='note mt'+(diff>0.6?' warn':'');
        $('#etaNote div').innerHTML = `Eficiência implícita pela potência e área: <b class="mono">${fmt(r.etaP,2)}%</b> (P ÷ (A × 1000 W/m²)). ${diff>0.6?'Diferença acima de 0,6 p.p. — confira o datasheet.':'Coerente com a eficiência informada.'}`;
        const w=num(s.l), hgt=num(s.c), sc=200/Math.max(hgt,0.1), cols=6, rows=12;
        const pw=w*sc, ph=hgt*sc;
        $('#modViz').innerHTML = `<svg viewBox="0 0 320 250" style="width:100%;max-width:360px;margin:auto"><defs><linearGradient id="cell" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22335c"/><stop offset="1" stop-color="#101a33"/></linearGradient></defs>
          <g transform="translate(${160-pw/2} 20)"><rect width="${pw}" height="${ph}" rx="4" fill="#0b1224" stroke="#c9ccd6" stroke-width="2"/>
          ${Array.from({length:cols*rows},(_,i)=>`<rect x="${4+(i%cols)*(pw-8)/cols}" y="${4+Math.floor(i/cols)*(ph-8)/rows}" width="${(pw-8)/cols-1.5}" height="${(ph-8)/rows-1.5}" fill="url(#cell)"/>`).join('')}
          <line x1="0" x2="${pw}" y1="${ph/2}" y2="${ph/2}" stroke="#c9ccd6" stroke-opacity=".35"/>
          <text x="${pw+10}" y="${ph/2}" fill="var(--text-2)" font-size="11" font-family="JetBrains Mono">${fmt(hgt,3)} m</text>
          <text x="${pw/2}" y="${ph+18}" text-anchor="middle" fill="var(--text-2)" font-size="11" font-family="JetBrains Mono">${fmt(w,3)} m</text></g>
          <text x="20" y="40" fill="var(--gold-2)" font-family="JetBrains Mono" font-size="20" font-weight="700">${num(s.p)} Wp</text><text x="20" y="58" fill="var(--text-3)" font-size="11">η ${fmt(num(s.eta),1)}% · ${fmt(num(s.kg),1)} kg</text></svg>`;
      };
      $('#mod').onchange=e=>{ s.mod=e.target.value; const m=MODULES[s.mod]; if(m) Object.assign(s,{p:m.p,c:m.c,l:m.l,eta:m.eta,kg:m.kg}); save(); draw(); };
      [['p','p'],['eta','eta'],['mc','c'],['ml','l'],['kg','kg']].forEach(([id,k])=>$('#'+id).addEventListener('input',e=>{ s[k]=num(e.target.value); s.mod='Personalizado'; $('#mod').value='Personalizado'; save(); upd(); }));
      upd();
    }

    /* ---- STEP 4: perdas ---- */
    function step3(){
      $('#fvPane').innerHTML = `<div class="step-pane layout-2">
        <div class="panel"><div class="panel-title"><h3><span class="num">04</span>Balanço de perdas</h3><small>TD = 100% − Σ perdas</small></div>
          <div class="stack" style="gap:16px">${LOSSES.map((l,i)=>`<div class="range"><div class="range-head"><span><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${LOSS_COLORS[i]};margin-right:8px"></i>${l[1]}</span><b id="l_${l[0]}V">${fmt(s.losses[l[0]],1)}%</b></div><input type="range" id="l_${l[0]}" min="0" max="20" step="0.5" value="${s.losses[l[0]]}"></div>`).join('')}</div>
          <div class="note mt">${LM.icons.info}<div>Use o estudo solar (ex.: Revit) para quantificar <b>sombreamento</b>, e o desvio em relação ao norte verdadeiro para <b>orientação</b>.</div></div>
        </div>
        <div class="stack sticky">
          <div class="panel" style="text-align:center"><div id="donut"></div><div class="legend mt-s" style="justify-content:center" id="dleg"></div></div>
          <div class="kpis"><div class="kpi hero-kpi"><div class="lbl">Taxa de desempenho (TD/PR)</div><div class="val"><span id="kTD"></span><small>%</small></div></div><div class="kpi" style="--k:var(--red)"><div class="lbl">Perdas totais</div><div class="val"><span id="kL"></span><small>%</small></div></div></div>
        </div></div>${nav()}`;
      const upd=()=>{ const r=calc(s); LM.animateNum($('#kTD'),r.TD*100,1); LM.animateNum($('#kL'),r.lossSum,1);
        LM.donut($('#donut'),[...LOSSES.map((l,i)=>({name:l[1],value:num(s.losses[l[0]]),color:LOSS_COLORS[i]})),{name:'Aproveitado',value:r.TD*100,color:'rgba(61,220,151,.75)'}],[fmt(r.TD*100,1)+'%','APROVEITAMENTO']);
        $('#dleg').innerHTML = `<span><i style="background:rgba(61,220,151,.75)"></i>Energia aproveitada</span><span><i style="background:#ffb547"></i>Perdas (por item)</span>`; };
      LOSSES.forEach(l=>$('#l_'+l[0]).addEventListener('input',e=>{ s.losses[l[0]]=num(e.target.value); $('#l_'+l[0]+'V').textContent=fmt(s.losses[l[0]],1)+'%'; save(); upd(); }));
      upd();
    }

    /* ---- STEP 5: resultados ---- */
    function step4(){
      const r = calc(s);
      const micro = Math.ceil(r.Nm/4);
      $('#fvPane').innerHTML = `<div class="step-pane stack">
        <div class="print-only"><h2 style="font-family:serif">Relatório de Dimensionamento Fotovoltaico — LM Project Station</h2></div>
        <div class="panel"><div class="row between"><div class="field grow" style="max-width:420px"><label>Identificação do projeto</label><input class="input" id="proj" value="${s.project.replace(/"/g,'&quot;')}"></div><span class="muted mono" style="font-size:12px">${new Date().toLocaleDateString('pt-BR')}</span></div></div>
        <div class="kpis">
          <div class="kpi hero-kpi"><div class="lbl">Número de módulos (Nm)</div><div class="val"><span id="rNm">${r.Nm}</span><small>× ${num(s.p)} Wp</small></div><div class="sub">Eq. 6 — ${fmt(r.Mf,1)} ÷ ${fmt(r.Em,2)} = ${fmt(r.NmRaw,2)} → ${r.Nm}</div></div>
          <div class="kpi" style="--k:var(--amber)"><div class="lbl">Potência instalada</div><div class="val">${fmt(r.P,2)}<small>kWp</small></div><div class="sub">Eq. 7 — Nm × P / 1000</div></div>
          <div class="kpi" style="--k:var(--blue)"><div class="lbl">Área total</div><div class="val">${fmt(r.At,1)}<small>m²</small></div><div class="sub">Eq. 8 — Nm × A</div></div>
          <div class="kpi" style="--k:var(--violet)"><div class="lbl">Peso total</div><div class="val">${fmt(r.kg,0)}<small>kg</small></div><div class="sub">Eq. 9 — Nm × peso · ${fmt(r.At?r.kg/r.At:0,1)} kg/m²</div></div>
        </div>
        <div class="layout-2">
          <div class="panel"><div class="panel-title"><h3>Geração estimada × consumo de projeto</h3><div class="legend"><span><i style="background:#ffb547"></i>Geração</span><span><i style="background:#6f9bff"></i>Consumo (Mf)</span></div></div><div id="ch5"></div>
            <div class="row between mt-s" style="font-size:13px;color:var(--text-2)"><span>Geração anual: <b class="mono gold">${fmt(r.genY,0)} kWh</b></span><span>Consumo anual: <b class="mono">${fmt(r.consY,0)} kWh</b></span><span>Cobertura: <b class="mono" style="color:${r.cover>=100?'var(--green)':'var(--amber)'}">${fmt(r.cover,1)}%</b></span></div></div>
          <div class="panel"><div class="panel-title"><h3>Memória de cálculo</h3></div><div class="list-kv">
            <div><span>Consumo médio (Mc)</span><b>${fmt(r.Mc,1)} kWh</b></div>
            <div><span>Ajuste aplicado</span><b>${fmt(num(s.ajuste),0)} %</b></div>
            <div><span>Consumo de projeto (Mf)</span><b>${fmt(r.Mf,1)} kWh</b></div>
            <div><span>HSP (${s.basis==='min'?'mês crítico':'média'})</span><b>${fmt(r.HSP,2)} h</b></div>
            <div><span>Taxa de desempenho (TD)</span><b>${fmt(r.TD*100,1)} %</b></div>
            <div><span>Área do módulo (A)</span><b>${fmt(r.A,3)} m²</b></div>
            <div><span>Eficiência (η)</span><b>${fmt(num(s.eta),1)} %</b></div>
            <div><span>Ed por módulo</span><b>${fmt(r.Ed,3)} kWh/dia</b></div>
            <div><span>Em por módulo (${num(s.dias)} dias)</span><b>${fmt(r.Em,2)} kWh</b></div>
          </div></div>
        </div>
        <div class="layout-2">
          <div class="panel"><div class="panel-title"><h3>Tabela mensal</h3></div><div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Mês</th><th class="num">HSP</th><th class="num">Consumo</th><th class="num">Geração</th><th class="num">Saldo</th></tr></thead><tbody>
            ${MONTHS.map((m,i)=>{ const sal=r.genM[i]-r.Mf; return `<tr><td>${m}</td><td class="num">${fmt(num(s.hsp[i]),2)}</td><td class="num">${fmt(r.Mf,0)}</td><td class="num">${fmt(r.genM[i],0)}</td><td class="num" style="color:${sal>=0?'var(--green)':'var(--red)'}">${sal>=0?'+':''}${fmt(sal,0)}</td></tr>`; }).join('')}
          </tbody></table></div></div>
          <div class="panel"><div class="panel-title"><h3>Sugestões de conversão</h3></div><div class="list-kv">
            <div><span>Inversor string (FDI 1,0–1,3)</span><b>${fmt(r.P/1.3,2)} – ${fmt(r.P,2)} kW</b></div>
            <div><span>Microinversores (4 módulos/un.)</span><b>${micro} un.</b></div>
            <div><span>Geração média mensal</span><b>${fmt(r.genY/12,0)} kWh</b></div>
            <div><span>Produtividade</span><b>${fmt(r.P?r.genY/r.P:0,0)} kWh/kWp·ano</b></div>
          </div>
          <div class="note warn mt">${LM.icons.info}<div>Com sombreamento parcial relevante (identificado no estudo solar), prefira <b>microinversores</b> ou otimizadores — cada módulo opera de forma independente.</div></div></div>
        </div>
        ${nav()}</div>`;
      LM.liveChart($('#ch5'),()=>({labels:MONTHS,unit:'kWh',dec:0,series:[{name:'Geração',type:'bar',color:'#ffb547',values:r.genM},{name:'Consumo',type:'bar',color:'#6f9bff',values:MONTHS.map(()=>r.Mf)}]}));
      $('#proj').oninput=e=>{ s.project=e.target.value; save(); };
    }
    draw();
  }
});
})();
