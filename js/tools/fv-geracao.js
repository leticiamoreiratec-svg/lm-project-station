/* Cálculo rápido de geração mensal */
(function(){
const {$,$$,fmt,num,MONTHS,DAYS} = LM;
const NE = [5.86,5.86,5.69,4.98,4.45,4.07,4.17,4.81,5.38,5.88,6.06,6.03];

LM.register({
  id:'geracao-mensal', category:'energia-solar', norm:'E = P·HSP·PR·d',
  title:'Cálculo de Geração Mensal', short:'Geração mensal',
  desc:'Estimativa rápida da energia gerada por um sistema fotovoltaico por mês, a partir da potência das placas, irradiação (HSP) e PR.',
  lead:'Informe o sistema e veja a geração mês a mês, a economia estimada e a produtividade específica.',
  keywords:'geracao energia kwh kwp solar mensal',
  art:`<svg viewBox="0 0 320 170"><defs><linearGradient id="gmA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb547" stop-opacity=".55"/><stop offset="1" stop-color="#ffb547" stop-opacity="0"/></linearGradient></defs>
   <path d="M20 140 C60 120 80 60 120 55 S180 90 210 70 260 30 300 40 L300 150 L20 150Z" fill="url(#gmA)"/><path d="M20 140 C60 120 80 60 120 55 S180 90 210 70 260 30 300 40" fill="none" stroke="#ffb547" stroke-width="2.5"><animate attributeName="stroke-dasharray" values="0 600;600 0" dur="2.4s" fill="freeze"/></path>
   <circle cx="260" cy="38" r="5" fill="#fff" stroke="#ffb547" stroke-width="3"/><text x="24" y="36" fill="#C0C7D3" font-family="JetBrains Mono" font-size="22" font-weight="700">kWh</text><text x="24" y="54" fill="#6c7489" font-size="11">por mês</text></svg>`,
  render(root){
    const s = Object.assign({n:12,p:550,pr:80,tarifa:0.95,mode:'mensal',hsp:5.25,hspM:NE.slice()}, LM.store.get('fvger',{}));
    root.innerHTML = LM.toolHeader(this) + `<div class="layout-side">
      <div class="panel stack sticky" style="gap:16px">
        <div class="panel-title" style="margin:0"><h3><span class="num">01</span>Sistema</h3></div>
        <div class="fields c2">${LM.field('n','Nº de módulos',s.n,'un','min="1"')}${LM.field('p','Potência',s.p,'Wp','step="5"')}</div>
        ${LM.range('pr','Performance Ratio (PR)',s.pr,50,95,1,'%')}
        <div class="field"><label>Irradiação</label><div class="seg" id="mode"><button data-v="unico" class="${s.mode==='unico'?'on':''}">HSP único</button><button data-v="mensal" class="${s.mode==='mensal'?'on':''}">HSP mês a mês</button></div></div>
        <div id="hspBox"></div>
        ${LM.field('tarifa','Tarifa de energia',s.tarifa,'R$/kWh','step="0.01"')}
        <div class="formula">E<sub>mês</sub> = P<sub>kWp</sub> × HSP × PR × dias</div>
      </div>
      <div class="stack">
        <div class="kpis">
          <div class="kpi hero-kpi"><div class="lbl">Geração média mensal</div><div class="val"><span id="gM"></span><small>kWh</small></div></div>
          <div class="kpi" style="--k:var(--amber)"><div class="lbl">Potência</div><div class="val"><span id="gP"></span><small>kWp</small></div></div>
          <div class="kpi" style="--k:var(--green)"><div class="lbl">Economia anual</div><div class="val" id="gE" style="font-size:22px"></div></div>
          <div class="kpi" style="--k:var(--blue)"><div class="lbl">Produtividade</div><div class="val"><span id="gY"></span><small>kWh/kWp·a</small></div></div>
        </div>
        <div class="panel"><div class="panel-title"><h3>Geração mês a mês</h3><div class="legend"><span><i style="background:#ffb547"></i>Geração</span><span><i class="line" style="background:#6f9bff"></i>Média</span></div></div><div id="gch"></div></div>
        <div class="panel"><div class="panel-title"><h3>Resumo anual</h3></div><div class="list-kv" id="gList"></div></div>
      </div></div>`;
    const hspBox=()=>{ $('#hspBox').innerHTML = s.mode==='unico'? LM.field('hsp','HSP médio',s.hsp,'h/dia','step="0.01"') : `<div class="fields c3">${MONTHS.map((m,i)=>LM.field('hm'+i,m,s.hspM[i],'h','step="0.01"')).join('')}</div>`;
      if(s.mode==='unico') $('#hsp').oninput=e=>{ s.hsp=num(e.target.value); upd(); };
      else MONTHS.forEach((m,i)=>$('#hm'+i).oninput=e=>{ s.hspM[i]=num(e.target.value); upd(); }); };
    const calc=()=>{ const P=num(s.n)*num(s.p)/1000; const g=MONTHS.map((m,i)=>P*(s.mode==='unico'?num(s.hsp):num(s.hspM[i]))*num(s.pr)/100*DAYS[i]); const y=g.reduce((a,b)=>a+b,0); return {P,g,y}; };
    let ch;
    const upd=()=>{ LM.store.set('fvger',s); const r=calc(); LM.animateNum($('#gM'),r.y/12,0); LM.animateNum($('#gP'),r.P,2); $('#gE').textContent=LM.money(r.y*num(s.tarifa)); LM.animateNum($('#gY'),r.P?r.y/r.P:0,0);
      const best=r.g.indexOf(Math.max(...r.g)), worst=r.g.indexOf(Math.min(...r.g));
      $('#gList').innerHTML=`<div><span>Geração anual</span><b>${fmt(r.y,0)} kWh</b></div><div><span>Melhor mês</span><b>${MONTHS[best]} · ${fmt(r.g[best],0)} kWh</b></div><div><span>Pior mês</span><b>${MONTHS[worst]} · ${fmt(r.g[worst],0)} kWh</b></div><div><span>Geração diária média</span><b>${fmt(r.y/365,2)} kWh/dia</b></div><div><span>Economia mensal média</span><b>${LM.money(r.y*num(s.tarifa)/12)}</b></div>`;
      ch ? ch() : null; };
    ch = LM.liveChart($('#gch'),()=>{ const r=calc(); return {labels:MONTHS,unit:'kWh',dec:0,series:[{name:'Geração',type:'bar',color:'#ffb547',values:r.g},{name:'Média',type:'hline',color:'#6f9bff',value:r.y/12}]}; });
    $('#n').oninput=e=>{ s.n=num(e.target.value); upd(); }; $('#p').oninput=e=>{ s.p=num(e.target.value); upd(); };
    $('#pr').oninput=e=>{ s.pr=num(e.target.value); $('#prV').textContent=s.pr+'%'; upd(); };
    $('#tarifa').oninput=e=>{ s.tarifa=num(e.target.value); upd(); };
    $$('#mode button').forEach(b=>b.onclick=()=>{ s.mode=b.dataset.v; $$('#mode button').forEach(x=>x.classList.toggle('on',x===b)); hspBox(); upd(); });
    hspBox(); upd();
  }
});
})();
