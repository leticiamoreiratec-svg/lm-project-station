/* Eletricidade · Capacitor e indutor — carga e descarga (transitórios RC e RL) */
(function(){
const {$,$$,fmt,num} = LM; const E_=LM.edu, S=E_.svg;
LM.register({
  id:'capacitor-indutor', category:'eletricidade', norm:'τ = R·C · τ = L/R',
  title:'Capacitor e Indutor: Carga e Descarga', short:'Capacitor e indutor',
  desc:'Acione a chave e veja, em câmera lenta, o capacitor se carregar e o indutor estabelecer a corrente. Curvas exponenciais, constante de tempo e energia armazenada.',
  lead:'Mova a chave para a posição de carga ou descarga e acompanhe a curva exponencial sendo traçada em tempo real. Uma constante de tempo τ equivale a 1 segundo de animação.',
  keywords:'capacitor indutor rc rl constante de tempo tau carga descarga transitorio energia armazenada',
  art:`<svg viewBox="0 0 320 170"><path d="M40 140 C 90 40, 150 30, 280 28" fill="none" stroke="#22d3ee" stroke-width="3"/><path d="M40 30 C 90 130, 150 138, 280 140" fill="none" stroke="#ffb547" stroke-width="3" stroke-dasharray="6 5"/><line x1="40" y1="20" x2="40" y2="145" stroke="#C0C7D3"/><line x1="40" y1="145" x2="290" y2="145" stroke="#C0C7D3"/><line x1="90" y1="20" x2="90" y2="145" stroke="#fff" stroke-opacity=".3" stroke-dasharray="3 4"/><text x="92" y="160" fill="#fff" font-family="JetBrains Mono" font-size="12">τ</text></svg>`,
  render(root){
    const s=Object.assign({mode:'RC',E:12,R:1000,C:1000,L:500},LM.store.get('rcl',{}));
    let st={sw:'B',x:0,x0:0,t:0,hist:[]}, raf=0, last=0, ckey='', kT=0;
    root.innerHTML=LM.toolHeader(this)+E_.ref('elet',['Elementos de circuitos: indutor e capacitor'])+`
    <div class="seg mt" id="xM" style="margin-bottom:16px"><button data-m="RC">Circuito RC · capacitor</button><button data-m="RL">Circuito RL · indutor</button></div>
    <div class="layout-edu"><div class="stack">
      <div class="panel edu-stage"><div class="stage-tag">Clique na chave para alternar · A = carga · B = descarga</div><div id="xSvg"></div></div>
      <div class="panel"><div class="panel-title"><h3>Curvas no tempo</h3><div class="legend" id="xLeg"></div></div><div id="xG"></div></div>
      <div class="kpis k4" id="xK"></div>
    </div><div class="stack sticky">
      <div class="panel"><div class="panel-title"><h3><span class="num">01</span>Componentes</h3></div><div id="xC"></div>
        <div class="row mt-s" style="gap:8px"><button class="btn btn-gold" id="xA" style="flex:1">Carregar (A)</button><button class="btn btn-ghost" id="xB" style="flex:1">Descarregar (B)</button></div></div>
      <div class="panel"><div class="panel-title"><h3>Tabela de τ</h3><small>% do valor final</small></div><div id="xTau"></div></div>
    </div></div><div id="xL" class="mt"></div>`;
    $$('#xM button').forEach(b=>b.onclick=()=>{ s.mode=b.dataset.m; st={sw:'B',x:0,x0:0,t:0,hist:[]}; ui(); });
    $('#xA').onclick=()=>flip('A'); $('#xB').onclick=()=>flip('B');
    function tau(){ return s.mode==='RC'? s.R*s.C*1e-6 : s.L*1e-3/s.R; }
    function flip(p){ if(st.sw===p) return; st.sw=p; st.x0=st.x; st.t=0; st.hist=[[0,st.x]]; }
    function ui(){
      $$('#xM button').forEach(b=>b.classList.toggle('on',b.dataset.m===s.mode));
      const rows=[['E','Tensão da fonte (E)',s.E,1,24,0.5,' V'],['R','Resistência (R)',s.R,100,10000,100,' Ω'],s.mode==='RC'?['C','Capacitância (C)',s.C,10,4700,10,' µF']:['L','Indutância (L)',s.L,10,2000,10,' mH']];
      $('#xC').innerHTML=rows.map(r=>LM.range(...r)).join(''); LM.initRanges($('#xC'));
      rows.forEach(r=>$('#'+r[0]).addEventListener('input',e=>{ s[r[0]]=num(e.target.value); $('#'+r[0]+'V').textContent=fmt(s[r[0]],r[0]==='E'?1:0)+r[6]; LM.store.set('rcl',s); }));
      $('#xLeg').innerHTML=s.mode==='RC'?`<span><i class="line" style="background:#1B52D7"></i>v<sub>C</sub>(t)</span><span><i class="line" style="background:#E08A00"></i>i(t)</span>`:`<span><i class="line" style="background:#1B52D7"></i>i(t)</span><span><i class="line" style="background:#E08A00"></i>v<sub>L</sub>(t)</span>`;
      $('#xTau').innerHTML=`<table class="tbl"><thead><tr><th>t</th><th>Carga</th><th>Descarga</th></tr></thead><tbody>${[1,2,3,4,5].map(n=>`<tr><td class="mono">${n}τ</td><td class="mono">${fmt((1-Math.exp(-n))*100,1)}%</td><td class="mono">${fmt(Math.exp(-n)*100,1)}%</td></tr>`).join('')}</tbody></table><div class="muted" style="font-size:12px;margin-top:8px">Na prática, após <b>5τ</b> o transitório terminou (99,3%).</div>`;
      LM.store.set('rcl',s);
    }
    function loop(t){
      if(!document.body.contains(root)||!$('#xSvg')) return;
      const dt=Math.min(0.05,(t-(last||t))/1000); last=t;
      st.t+=dt; // 1 s real = 1 τ
      const target=st.sw==='A'?1:0; st.x=target+(st.x0-target)*Math.exp(-st.t);
      if(st.t<6.2){ st.hist.push([st.t,st.x]); }
      render(); raf=requestAnimationFrame(loop);
    }
    function render(){
      const T=tau(), Imax=s.E/s.R, charging=st.sw==='A';
      // grandezas
      let main, sec, mainU, secU;
      if(s.mode==='RC'){ main=st.x*s.E; sec=(charging?(s.E-main):-main)/s.R; mainU='V'; secU='A'; }
      else { main=st.x*Imax; sec=charging?s.E-main*s.R:-main*s.R; mainU='A'; secU='V'; }
      const I = s.mode==='RC'? sec : main, Wst = s.mode==='RC'? 0.5*s.C*1e-6*main*main : 0.5*s.L*1e-3*main*main;
      const nowT=performance.now(); if(nowT-kT>120){ kT=nowT; $('#xK').innerHTML=E_.kpis([['Constante de tempo τ',LM.eng(T,'s'),'','#021C8B',s.mode==='RC'?'τ = R·C':'τ = L / R'],[s.mode==='RC'?'Tensão no capacitor':'Corrente no indutor',LM.eng(main,mainU),'','#1B52D7',`${fmt(st.x*100,1)}% do valor final`],[s.mode==='RC'?'Corrente no circuito':'Tensão no indutor',LM.eng(Math.abs(sec),secU),'','#E08A00',''],['Energia armazenada',LM.eng(Wst,'J'),'','#0F9F62',s.mode==='RC'?'W = ½·C·V²':'W = ½·L·I²']]); }
      // circuito
      const sp=LM.clamp(Math.abs(I)/Imax*2.4,0,2.4), lvl=st.x;
      const swAng=charging? -28 : 28;
      let comp;
      if(s.mode==='RC'){ comp=`<path d="M470 70 V140 M470 180 V250" stroke="#13111F" stroke-width="2.2"/><line x1="440" y1="140" x2="500" y2="140" stroke="#13111F" stroke-width="3.4"/><line x1="440" y1="180" x2="500" y2="180" stroke="#13111F" stroke-width="3.4"/>
          <rect x="440" y="143" width="60" height="34" fill="rgba(27,82,215,${(lvl*0.35).toFixed(2)})"/>${Array.from({length:Math.round(lvl*6)},(_,i)=>`<text x="${446+i*9}" y="137" font-size="11" font-weight="700" fill="#ef4444">+</text><text x="${446+i*9}" y="194" font-size="13" font-weight="700" fill="#2563EB">−</text>`).join('')}
          <text x="512" y="164" font-size="12" font-family="JetBrains Mono" fill="#13111F">C = ${s.C} µF</text>`; }
      else { comp=`<path d="M470 70 V110 M470 210 V250" stroke="#13111F" stroke-width="2.2"/><path d="M470 110 ${Array.from({length:5},()=>'a10 10 0 0 1 0 20').join(' ')}" fill="none" stroke="#13111F" stroke-width="2.4"/>
          ${[0,1,2].map(k=>`<ellipse cx="478" cy="160" rx="${30+k*16}" ry="${60+k*12}" fill="none" stroke="#1B52D7" stroke-opacity="${(lvl*(0.5-k*0.13)).toFixed(2)}" stroke-width="1.4" stroke-dasharray="4 4"/>`).join('')}
          <text x="512" y="164" font-size="12" font-family="JetBrains Mono" fill="#13111F">L = ${s.L} mH</text>`; }
      const key=[s.mode,st.sw,Math.round(lvl*12),Math.round(sp*3),s.E,s.R,s.C,s.L].join('|');
      if(key!==ckey){ ckey=key;
      const loopPath = charging? 'M80 145 V70 H200 M250 70 H470 V250 H80 V175' : 'M250 250 H470 M250 70 H470';
      $('#xSvg').innerHTML=`<svg viewBox="0 0 640 300" style="width:100%">
        <path d="M80 145 V70 H200 M250 70 H310 M410 70 H470 M470 250 H80 V175 M225 110 V250" fill="none" stroke="#13111F" stroke-width="2.2"/>
        ${S.resistor(310,70,100,false,'','#E08A00')}<text x="360" y="52" text-anchor="middle" font-size="12" font-family="JetBrains Mono" fill="#E08A00" font-weight="700">R = ${LM.eng(s.R,'Ω')}</text>
        ${S.battery(80,160,true,`${fmt(s.E,1)} V`)}${comp}
        <g id="xSw" style="cursor:pointer"><circle cx="200" cy="70" r="5" fill="${charging?'#0F9F62':'#13111F'}"/><circle cx="225" cy="110" r="5" fill="${!charging?'#0F9F62':'#13111F'}"/><circle cx="250" cy="70" r="5" fill="#13111F"/>
          <line x1="250" y1="70" x2="${charging?203:228}" y2="${charging?70:106}" stroke="#13111F" stroke-width="3.4" stroke-linecap="round"/>
          <text x="196" y="56" text-anchor="middle" font-size="12" font-weight="700" fill="${charging?'#0F9F62':'#767888'}">A</text><text x="212" y="126" text-anchor="middle" font-size="12" font-weight="700" fill="${!charging?'#0F9F62':'#767888'}">B</text><rect x="180" y="40" width="90" height="90" fill="transparent"/></g>
        ${sp>0.02? (charging? S.flow('M80 145 V70 H200 M250 70 H470 V250 H80 V175',sp) : S.flow(s.mode==='RC'?'M470 70 H250 L225 110 V250 H470':'M470 250 H225 V110 L250 70 H470',sp)) :''}
        <text x="320" y="285" text-anchor="middle" font-size="11" fill="#767888">${charging?'Chave em A: a fonte '+(s.mode==='RC'?'carrega o capacitor':'estabelece corrente no indutor'):'Chave em B: '+(s.mode==='RC'?'o capacitor descarrega pelo resistor':'o indutor devolve a energia pelo resistor')}</text></svg>`;
      $('#xSw').onclick=()=>flip(charging?'B':'A'); }
      // gráfico
      const W=640,H=230,ox=46,oy=196,X=u=>ox+u/6*(W-ox-14),Y=v=>oy-v*(oy-20);
      const th=[]; for(let u=0;u<=6;u+=0.1){ const x=(charging?1:0)+(st.x0-(charging?1:0))*Math.exp(-u); th.push([u,x]); }
      const secNorm = x=> s.mode==='RC'? (charging?1-x:-x) : (charging?1-x:-x); // corrente RC / tensão RL normalizadas
      const pth=a=>a.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join(' ');
      const pth2=a=>a.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(Math.abs(secNorm(p[1]))).toFixed(1)).join(' ');
      const cur=st.hist.length?st.hist[st.hist.length-1]:[0,st.x];
      $('#xG').innerHTML=`<svg viewBox="0 0 ${W} ${H}" style="width:100%">
        ${[1,2,3,4,5].map(n=>`<line x1="${X(n)}" y1="20" x2="${X(n)}" y2="${oy}" stroke="rgba(19,17,31,.07)"/><text x="${X(n)}" y="${oy+16}" text-anchor="middle" font-size="10.5" font-family="JetBrains Mono" fill="#767888">${n}τ</text>`).join('')}
        <line x1="${ox}" y1="${Y(0.632)}" x2="${X(1)}" y2="${Y(0.632)}" stroke="#1B52D7" stroke-opacity=".3" stroke-dasharray="3 4"/><text x="${ox-6}" y="${Y(0.632)+4}" text-anchor="end" font-size="10" font-family="JetBrains Mono" fill="#1B52D7">63%</text>
        <line x1="${ox}" y1="${Y(1)}" x2="${W-14}" y2="${Y(1)}" stroke="rgba(19,17,31,.1)"/><text x="${ox-6}" y="${Y(1)+4}" text-anchor="end" font-size="10" font-family="JetBrains Mono" fill="#767888">100%</text>
        <line x1="${ox}" y1="${oy}" x2="${W-14}" y2="${oy}" stroke="rgba(19,17,31,.25)"/><line x1="${ox}" y1="20" x2="${ox}" y2="${oy}" stroke="rgba(19,17,31,.25)"/>
        <path d="${pth(th)}" fill="none" stroke="#1B52D7" stroke-opacity=".25" stroke-width="2" stroke-dasharray="5 5"/><path d="${pth2(th)}" fill="none" stroke="#E08A00" stroke-opacity=".25" stroke-width="2" stroke-dasharray="5 5"/>
        <path d="${pth(st.hist)}" fill="none" stroke="#1B52D7" stroke-width="2.8"/><path d="${pth2(st.hist)}" fill="none" stroke="#E08A00" stroke-width="2.4"/>
        <circle cx="${X(Math.min(6,cur[0]))}" cy="${Y(cur[1])}" r="5.5" fill="#1B52D7" stroke="#fff" stroke-width="2"/>
        <text x="${W-14}" y="${oy+16}" text-anchor="end" font-size="10.5" fill="#767888">t (1τ = ${LM.eng(T,'s')})</text></svg>`;
    }
    E_.lesson($('#xL'),{title:'Capacitores, indutores e constante de tempo', bib:['boy','rob','gus'],
      teoria:`<p>O <b>capacitor</b> é formado por duas placas condutoras separadas por um isolante (dielétrico). Ao ser ligado a uma fonte, acumula cargas opostas nas placas e armazena energia no <b>campo elétrico</b>. Sua grandeza é a <b>capacitância C</b>, em farads (F) — na prática, µF, nF e pF. A tensão no capacitor <b>não varia instantaneamente</b>.</p>
        <p>O <b>indutor</b> é uma bobina de fio condutor, com ou sem núcleo. A corrente que o percorre cria um campo magnético onde a energia fica armazenada. Sua grandeza é a <b>indutância L</b>, em henrys (H). A corrente no indutor <b>não varia instantaneamente</b> — ele se opõe às variações de corrente (Lei de Lenz).</p>
        <p>Em circuitos RC e RL, as grandezas variam de forma <b>exponencial</b>, governadas pela <b>constante de tempo τ</b>: após 1τ atingem 63,2% da variação total, e após 5τ consideramos o regime permanente. Associações: capacitores em <b>paralelo somam</b> (Ceq = C1 + C2) e em série seguem a regra do “produto pela soma” — o contrário dos resistores. Indutores se associam como resistores.</p>`,
      formulas:[['Q = C · V','Carga no capacitor','coulomb (C)'],['τ = R · C','Constante de tempo RC','segundos'],['vC(t) = E · (1 − e^(−t/τ))','Carga do capacitor',''],['vC(t) = V₀ · e^(−t/τ)','Descarga do capacitor',''],['τ = L / R','Constante de tempo RL',''],['i(t) = (E/R) · (1 − e^(−t/τ))','Energização do indutor',''],['W = ½·C·V² · W = ½·L·I²','Energia armazenada','joules (J)'],['Ceq = C1 + C2 (paralelo)','Associação de capacitores','em série: 1/Ceq = Σ 1/Ci']],
      lab:{steps:['Monte um circuito RC com R = 10 kΩ e C = 1000 µF (τ = 10 s), observando a polaridade do capacitor eletrolítico.','Com o voltímetro sobre o capacitor, feche a chave de carga e anote a tensão a cada 5 s.','Trace a curva vC × t e determine τ graficamente (63,2% da tensão final).','Mude a chave para descarga e repita as medições.','Compare o τ medido com o calculado R·C e justifique a diferença (tolerância do capacitor ≈ ±20%).'],
        mat:['Fonte CC 12 V','Capacitor eletrolítico 1000 µF / 25 V','Resistor 10 kΩ','Chave de duas posições','Multímetro e cronômetro'],
        seg:['Capacitores eletrolíticos têm polaridade: invertê-los pode fazê-los estourar.','Descarregue capacitores de alta capacitância por um resistor antes de manuseá-los.','Ao abrir um circuito indutivo, surge sobretensão (faísca): use diodo de roda livre em bobinas de relés.']},
      ex(){ const R=E_.pick([1,2.2,4.7,10]), C=E_.pick([100,220,470,1000]); const T=R*1e3*C*1e-6;
        return {q:`Qual a constante de tempo de um circuito RC com R = <b>${fmt(R,1)} kΩ</b> e C = <b>${C} µF</b>? E quanto tempo leva para o capacitor estar praticamente carregado (5τ)? Responda o <b>5τ</b> em segundos.`,ans:5*T,unit:'s',dec:2,sol:`τ = R·C = ${fmt(R,1)}×10³ × ${C}×10⁻⁶ = ${fmt(T,3)} s<br>5τ = ${fmt(5*T,2)} s`}; }
    });
    ui(); raf=requestAnimationFrame(loop);
  }
});
})();
