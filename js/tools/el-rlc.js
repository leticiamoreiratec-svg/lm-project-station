/* Eletricidade · Circuito RLC série em corrente alternada — reatâncias, impedância, fasores e ressonância */
(function(){
const {$,$$,fmt,num} = LM; const E_=LM.edu, S=E_.svg;
LM.register({
  id:'circuito-rlc', category:'eletricidade', norm:'Z = √(R² + (XL − XC)²)',
  title:'Circuitos RLC em Corrente Alternada', short:'Circuito RLC (CA)',
  desc:'Reatância indutiva e capacitiva, impedância, diagrama fasorial das tensões, potências e curva de ressonância de um circuito RLC série.',
  lead:'Ajuste resistor, indutor, capacitor e frequência. O diagrama fasorial mostra como VL e VC se cancelam, e a curva de ressonância revela onde a corrente é máxima.',
  keywords:'rlc reatancia indutiva capacitiva impedancia ressonancia fasorial circuito ca fator de potencia',
  art:`<svg viewBox="0 0 320 170"><line x1="60" y1="120" x2="200" y2="120" stroke="#6f9bff" stroke-width="3"/><line x1="200" y1="120" x2="200" y2="40" stroke="#3ddc97" stroke-width="3"/><line x1="206" y1="120" x2="206" y2="90" stroke="#ffb547" stroke-width="3"/><line x1="60" y1="120" x2="200" y2="70" stroke="#ff6b6b" stroke-width="3"/><path d="M220 140 C250 140 255 30 270 30 C285 30 290 140 310 140" fill="none" stroke="#22d3ee" stroke-width="2.5"/></svg>`,
  render(root){
    const s=Object.assign({V:127,f:60,R:20,L:100,C:100},LM.store.get('rlc',{}));
    root.innerHTML=LM.toolHeader(this)+E_.ref('elet',['Circuitos em corrente alternada','Indutor e capacitor','Potência em CA'])+`
    <div class="layout-edu mt"><div class="stack">
      <div class="panel edu-stage"><div class="stage-tag">Circuito RLC série</div><div id="rSvg"></div></div>
      <div class="kpis k4" id="rK"></div>
      <div class="grid-2"><div class="panel"><div class="panel-title"><h3>Diagrama fasorial</h3><small>Tensões</small></div><div id="rPh"></div></div>
        <div class="panel"><div class="panel-title"><h3>Curva de ressonância</h3><small>I × f</small></div><div id="rRes"></div></div></div>
    </div><div class="stack sticky">
      <div class="panel"><div class="panel-title"><h3><span class="num">01</span>Fonte</h3></div>${LM.range('V','Tensão eficaz',s.V,10,380,1,' V')}${LM.range('f','Frequência',s.f,10,400,1,' Hz')}</div>
      <div class="panel"><div class="panel-title"><h3><span class="num">02</span>Componentes</h3></div>${LM.range('R','Resistência R',s.R,1,200,1,' Ω')}${LM.range('L','Indutância L',s.L,1,1000,1,' mH')}${LM.range('C','Capacitância C',s.C,1,1000,1,' µF')}
        <button class="btn btn-ghost" id="rRes0" style="width:100%;margin-top:6px">Ajustar C para ressonância em ${'${f}'}</button></div>
      <div class="panel" id="rPw"></div>
    </div></div><div id="rL" class="mt"></div>`;
    LM.initRanges(root);
    const U={V:' V',f:' Hz',R:' Ω',L:' mH',C:' µF'};
    ['V','f','R','L','C'].forEach(k=>$('#'+k).addEventListener('input',e=>{ s[k]=num(e.target.value); $('#'+k+'V').textContent=fmt(s[k],0)+U[k]; calc(); }));
    $('#rRes0').onclick=()=>{ const C=1/(Math.pow(2*Math.PI*s.f,2)*s.L*1e-3)*1e6; s.C=LM.clamp(Math.round(C),1,1000); $('#C').value=s.C; $('#CV').textContent=s.C+' µF'; LM.paintRange($('#C')); calc(); if(C>1000||C<1) LM.toast('C necessário fora da faixa do controle: '+LM.eng(C*1e-6,'F')); };
    function calc(){
      LM.store.set('rlc',s);
      $('#rRes0').textContent=`Ajustar C para ressonar em ${s.f} Hz`;
      const w=2*Math.PI*s.f, XL=w*s.L*1e-3, XC=1/(w*s.C*1e-6), X=XL-XC, Z=Math.hypot(s.R,X), I=s.V/Z, phi=Math.atan2(X,s.R), f0=1/(2*Math.PI*Math.sqrt(s.L*1e-3*s.C*1e-6));
      const VR=I*s.R, VL=I*XL, VC=I*XC, P=s.V*I*Math.cos(phi), Q=s.V*I*Math.sin(phi), Sa=s.V*I;
      const tipo=Math.abs(X)<0.02*Z?'Resistivo (ressonância)':X>0?'Indutivo':'Capacitivo';
      $('#rK').innerHTML=E_.kpis([['Reatância indutiva XL',fmt(XL,2),'Ω','#0F9F62','XL = 2π·f·L'],['Reatância capacitiva XC',fmt(XC,2),'Ω','#E08A00','XC = 1 / (2π·f·C)'],['Impedância Z',fmt(Z,2),'Ω','#021C8B',`φ = ${fmt(phi*180/Math.PI,1)}° · ${tipo}`],['Corrente I',fmt(I,3),'A','#1B52D7','I = V / Z']]);
      $('#rPw').innerHTML=`<div class="panel-title"><h3>Potências</h3><a class="edu-btn" href="#/t/triangulo-potencias" id="rTri">Ver no triângulo →</a></div><div class="list-kv mono" style="font-size:13px">
        <div><span style="font-family:var(--font)">Ativa P = V·I·cos φ</span><span>${LM.eng(P,'W')}</span></div><div><span style="font-family:var(--font)">Reativa Q = V·I·sen φ</span><span>${LM.eng(Math.abs(Q),'VAr')} ${Q>=0?'ind.':'cap.'}</span></div>
        <div><span style="font-family:var(--font)">Aparente S = V·I</span><span>${LM.eng(Sa,'VA')}</span></div><div><span style="font-family:var(--font)">Fator de potência</span><span>${fmt(Math.cos(phi),3)}</span></div><div><span style="font-family:var(--font)">Frequência de ressonância</span><span>${fmt(f0,1)} Hz</span></div></div>`;
      $('#rTri').onclick=()=>LM.store.set('tri',Object.assign(LM.store.get('tri',{}),{mode:'PQ',P:+(P/1000).toFixed(3),Q:+(Math.abs(Q)/1000).toFixed(3),ind:Q>=0}));
      // circuito
      const sp=LM.clamp(I/ (s.V/s.R) *2.4,0.08,2.4);
      $('#rSvg').innerHTML=`<svg viewBox="0 0 640 280" style="width:100%">
        <path d="M80 120 V60 H130 M230 60 H270 M370 60 H420 M480 60 H560 V220 H80 V170" fill="none" stroke="#13111F" stroke-width="2.2"/>
        ${S.flow('M80 120 V60 H560 V220 H80 V170',sp)}
        <circle cx="80" cy="145" r="24" fill="#fff" stroke="#13111F" stroke-width="2.2"/><path d="M66 145 q7 -14 14 0 t14 0" fill="none" stroke="#13111F" stroke-width="2"/><text x="46" y="149" text-anchor="end" font-size="12" font-family="JetBrains Mono">${s.V} V~</text><text x="46" y="165" text-anchor="end" font-size="11" font-family="JetBrains Mono" fill="#767888">${s.f} Hz</text>
        ${S.resistor(130,60,100,false,'','#1B52D7')}<text x="180" y="40" text-anchor="middle" font-size="12" font-weight="700" fill="#1B52D7" font-family="JetBrains Mono">R ${s.R} Ω</text><text x="180" y="90" text-anchor="middle" font-size="11" font-family="JetBrains Mono">${fmt(VR,1)} V</text>
        <path d="M270 60 ${Array.from({length:5},()=>'a10 10 0 0 1 20 0').join(' ')}" fill="none" stroke="#0F9F62" stroke-width="2.4"/><text x="320" y="40" text-anchor="middle" font-size="12" font-weight="700" fill="#0F9F62" font-family="JetBrains Mono">L ${s.L} mH</text><text x="320" y="90" text-anchor="middle" font-size="11" font-family="JetBrains Mono">${fmt(VL,1)} V</text>
        <line x1="444" y1="38" x2="444" y2="82" stroke="#E08A00" stroke-width="3.4"/><line x1="456" y1="38" x2="456" y2="82" stroke="#E08A00" stroke-width="3.4"/><path d="M420 60 H444 M456 60 H480" stroke="#E08A00" stroke-width="2.2"/><text x="450" y="28" text-anchor="middle" font-size="12" font-weight="700" fill="#E08A00" font-family="JetBrains Mono">C ${s.C} µF</text><text x="450" y="100" text-anchor="middle" font-size="11" font-family="JetBrains Mono">${fmt(VC,1)} V</text>
        <circle cx="560" cy="140" r="22" fill="#fff" stroke="#1B52D7" stroke-width="2.2"/><text x="560" y="137" text-anchor="middle" font-size="14" font-weight="700" fill="#1B52D7" font-family="JetBrains Mono">A</text><text x="560" y="151" text-anchor="middle" font-size="9.5" font-family="JetBrains Mono">${fmt(I,3)}</text>
        <text x="320" y="258" text-anchor="middle" font-size="11" fill="#767888">Observe: VL e VC podem ser maiores que a tensão da fonte — elas estão em oposição de fase (180°) e se cancelam.</text></svg>`;
      // fasores
      const W=300,H=260,ox=40,oy=130, mx=Math.max(VR,VL,VC,s.V,1), k=110/mx;
      const vx=VR*k, vy=(VL-VC)*k;
      $('#rPh').innerHTML=`<svg viewBox="0 0 ${W} ${H}" style="width:100%">${E_.svg.arrowDefs([['pR','#1B52D7'],['pL','#0F9F62'],['pC','#E08A00'],['pV','#D92D20'],['pI','#13111F']])}
        <line x1="${ox}" y1="${oy}" x2="${W-10}" y2="${oy}" stroke="rgba(19,17,31,.12)"/><line x1="${ox}" y1="10" x2="${ox}" y2="${H-10}" stroke="rgba(19,17,31,.12)"/>
        <line x1="${ox}" y1="${oy}" x2="${ox+vx}" y2="${oy}" stroke="#1B52D7" stroke-width="3" marker-end="url(#pR)"/>
        <line x1="${ox+vx}" y1="${oy}" x2="${ox+vx}" y2="${oy-VL*k}" stroke="#0F9F62" stroke-width="3" marker-end="url(#pL)"/>
        <line x1="${ox+vx+8}" y1="${oy-VL*k}" x2="${ox+vx+8}" y2="${oy-VL*k+VC*k}" stroke="#E08A00" stroke-width="3" marker-end="url(#pC)"/>
        <line x1="${ox}" y1="${oy}" x2="${ox+vx}" y2="${oy-vy}" stroke="#D92D20" stroke-width="3" marker-end="url(#pV)"/>
        <line x1="${ox}" y1="${oy}" x2="${ox+60}" y2="${oy}" stroke="#13111F" stroke-width="1.6" stroke-dasharray="4 3" marker-end="url(#pI)" transform="translate(0 14)"/><text x="${ox+64}" y="${oy+18}" font-size="10.5" fill="#13111F">I (referência)</text>
        <text x="${ox+vx/2}" y="${oy+32}" text-anchor="middle" font-size="11" fill="#1B52D7" font-family="JetBrains Mono">VR</text><text x="${ox+vx-6}" y="${oy-VL*k/2}" text-anchor="end" font-size="11" fill="#0F9F62" font-family="JetBrains Mono">VL</text><text x="${ox+vx+14}" y="${oy-VL*k+VC*k/2}" font-size="11" fill="#E08A00" font-family="JetBrains Mono">VC</text>
        <text x="${ox+vx/2-6}" y="${oy-vy/2-8}" text-anchor="end" font-size="11.5" font-weight="700" fill="#D92D20" font-family="JetBrains Mono">V</text>
        <text x="${W-10}" y="${H-8}" text-anchor="end" font-size="10.5" fill="#767888">φ = ${fmt(phi*180/Math.PI,1)}°</text></svg>`;
      // ressonância
      const fx=Math.max(f0*2.2,s.f*1.3), N=160, pts=[]; let Imax=0;
      for(let i=1;i<=N;i++){ const ff=fx*i/N, ww=2*Math.PI*ff, ZZ=Math.hypot(s.R,ww*s.L*1e-3-1/(ww*s.C*1e-6)), II=s.V/ZZ; pts.push([ff,II]); Imax=Math.max(Imax,II); }
      const RW=300,RH=260,rx=36,ry=220, FX=ff=>rx+ff/fx*(RW-rx-10), FY=ii=>ry-ii/Imax*(ry-24);
      $('#rRes').innerHTML=`<svg viewBox="0 0 ${RW} ${RH}" style="width:100%"><line x1="${rx}" y1="${ry}" x2="${RW-10}" y2="${ry}" stroke="rgba(19,17,31,.25)"/><line x1="${rx}" y1="16" x2="${rx}" y2="${ry}" stroke="rgba(19,17,31,.25)"/>
        <path d="M${pts.map(p=>FX(p[0]).toFixed(1)+' '+FY(p[1]).toFixed(1)).join(' L')}" fill="none" stroke="#0891B2" stroke-width="2.6"/>
        <line x1="${FX(f0)}" y1="16" x2="${FX(f0)}" y2="${ry}" stroke="#0891B2" stroke-dasharray="3 4" stroke-opacity=".6"/><text x="${FX(f0)}" y="14" text-anchor="middle" font-size="10.5" fill="#0891B2" font-family="JetBrains Mono">f₀ = ${fmt(f0,1)} Hz</text>
        <line x1="${FX(s.f)}" y1="${FY(I)}" x2="${FX(s.f)}" y2="${ry}" stroke="#1B52D7" stroke-dasharray="3 3"/><circle cx="${FX(s.f)}" cy="${FY(I)}" r="6" fill="#1B52D7" stroke="#fff" stroke-width="2"/>
        <text x="${RW-10}" y="${ry+18}" text-anchor="end" font-size="10.5" fill="#767888">f (Hz) · máx ${fmt(fx,0)}</text><text x="${rx+4}" y="${ry-6}" font-size="10" fill="#767888">I</text>
        <text x="${rx+8}" y="34" font-size="10" fill="#767888" font-family="JetBrains Mono">Imáx = ${fmt(s.V/s.R,2)} A</text></svg>`;
    }
    E_.lesson($('#rL'),{title:'Reatância, impedância e ressonância', bib:['boy','gus','rob'],
      teoria:`<p>Em corrente alternada, indutores e capacitores oferecem oposição à corrente chamada <b>reatância (X)</b>, medida em ohms. A <b>reatância indutiva</b> cresce com a frequência (XL = 2πfL): o indutor “resiste” a variações rápidas. A <b>reatância capacitiva</b> diminui com a frequência (XC = 1/2πfC): em CC (f = 0) o capacitor é um circuito aberto.</p>
        <p>No indutor ideal, a corrente fica <b>atrasada 90°</b> em relação à tensão; no capacitor ideal, <b>adiantada 90°</b>; no resistor, em fase. Por isso as tensões não se somam aritmeticamente, e sim vetorialmente (fasores). A oposição total é a <b>impedância Z</b>.</p>
        <p>Quando XL = XC, as reatâncias se anulam: é a <b>ressonância</b>. A impedância fica mínima (Z = R), a corrente é máxima e o circuito se comporta como puramente resistivo (FP = 1). A ressonância é usada em filtros, sintonizadores de rádio e explica sobretensões em bancos de capacitores.</p>`,
      formulas:[['XL = 2π · f · L','Reatância indutiva','ohms (Ω)'],['XC = 1 / (2π · f · C)','Reatância capacitiva','ohms (Ω)'],['Z = √(R² + (XL − XC)²)','Impedância RLC série',''],['φ = arctg((XL − XC) / R)','Ângulo de fase','φ > 0 indutivo · φ < 0 capacitivo'],['I = V / Z','Lei de Ohm em CA','valores eficazes'],['V = √(VR² + (VL − VC)²)','Soma fasorial das tensões',''],['f₀ = 1 / (2π · √(L·C))','Frequência de ressonância',''],['P = V·I·cos φ','Potência ativa','Q = V·I·sen φ · S = V·I']],
      lab:{steps:['Monte o circuito RLC série alimentado por um gerador de funções senoidal.','Meça com o multímetro (VAC) as tensões VR, VL e VC e a tensão da fonte. Verifique que VR + VL + VC ≠ V.','Construa o diagrama fasorial em escala com os valores medidos e confira a soma vetorial.','Varie a frequência e anote a corrente (VR / R) em cada ponto. Trace a curva de ressonância.','Compare a frequência de maior corrente com f₀ calculada.'],
        mat:['Gerador de funções','Osciloscópio','Multímetro true RMS','Resistor 100 Ω','Indutor 100 mH','Capacitor 1 µF'],
        seg:['Na ressonância, VL e VC podem ser muito maiores que a tensão da fonte — verifique a tensão nominal do capacitor.','Não realize ensaios de ressonância diretamente na rede de 127/220 V.']},
      ex(){ const t=E_.pick(['xl','xc','f0']); const f=60, L=E_.pick([50,100,200,500]), C=E_.pick([10,22,47,100]);
        if(t==='xl') return {q:`Qual a reatância de um indutor de <b>${L} mH</b> em <b>60 Hz</b>?`,ans:2*Math.PI*f*L/1000,unit:'Ω',dec:2,sol:`XL = 2π·f·L = 2π × 60 × ${L/1000} = ${fmt(2*Math.PI*f*L/1000,2)} Ω`};
        if(t==='xc') return {q:`Qual a reatância de um capacitor de <b>${C} µF</b> em <b>60 Hz</b>?`,ans:1/(2*Math.PI*f*C*1e-6),unit:'Ω',dec:2,sol:`XC = 1/(2π·f·C) = 1/(2π × 60 × ${C}×10⁻⁶) = ${fmt(1/(2*Math.PI*f*C*1e-6),2)} Ω`};
        const f0=1/(2*Math.PI*Math.sqrt(L/1000*C*1e-6)); return {q:`Qual a frequência de ressonância de um circuito com L = <b>${L} mH</b> e C = <b>${C} µF</b>?`,ans:f0,unit:'Hz',dec:1,sol:`f₀ = 1/(2π√(LC)) = 1/(2π√(${L/1000} × ${C}×10⁻⁶)) = ${fmt(f0,1)} Hz`}; }
    });
    calc();
  }
});
})();
