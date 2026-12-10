/* Eletricidade · Lei de Ohm, potência e geradores (fonte real) */
(function(){
const {$,$$,fmt,num} = LM; const E_=LM.edu;
LM.register({
  id:'lei-de-ohm', category:'eletricidade', norm:'V = R · I',
  title:'Lei de Ohm e Potência', short:'Lei de Ohm',
  desc:'Simulador de circuito com fonte real, carga, amperímetro e voltímetro. Veja corrente, tensão, potência e rendimento do gerador em tempo real.',
  lead:'Ajuste a fonte e a carga e acompanhe os instrumentos: a corrente flui, a lâmpada brilha e o gráfico mostra o ponto de operação entre o gerador e o resistor.',
  keywords:'ohm tensao corrente resistencia potencia gerador receptor resistencia interna fem rendimento eletrodinamica',
  art:`<svg viewBox="0 0 320 170"><path d="M60 40h200v90H60z" fill="none" stroke="#C0C7D3" stroke-width="2.5"/><line x1="50" y1="78" x2="70" y2="78" stroke="#fff" stroke-width="3"/><line x1="55" y1="88" x2="65" y2="88" stroke="#fff" stroke-width="5"/><circle cx="160" cy="40" r="15" fill="#0891B2" stroke="#fff" stroke-width="2"/><text x="160" y="45" text-anchor="middle" fill="#fff" font-family="JetBrains Mono" font-weight="700" font-size="14">A</text><circle cx="260" cy="85" r="18" fill="#FFD36B" opacity=".35"/><circle cx="260" cy="85" r="9" fill="#FFE7A3"/><path d="M60 40h200v90H60z" fill="none" stroke="#22d3ee" stroke-width="3" stroke-dasharray="2 14" stroke-linecap="round"/></svg>`,
  render(root){
    const s=Object.assign({E:12,R:24,r:0.5,cover:'V'},LM.store.get('ohm',{}));
    root.innerHTML = LM.toolHeader(this) + E_.ref('lab',['Corrente elétrica','Resistência','Lei de Ohm','Geradores e receptores','Medição de grandezas']) + `
    <div class="layout-edu mt">
      <div class="stack">
        <div class="panel edu-stage"><div class="stage-tag">Circuito em corrente contínua</div><div id="oSvg"></div></div>
        <div class="kpis k4" id="oK"></div>
        <div class="panel"><div class="panel-title"><h3>Curva do gerador × reta da carga</h3><small>Ponto de operação</small></div><div id="oG"></div></div>
      </div>
      <div class="stack sticky">
        <div class="panel"><div class="panel-title"><h3><span class="num">01</span>Fonte e carga</h3></div>
          ${LM.range('E','Força eletromotriz da fonte (E)',s.E,0,30,0.5,' V')}
          ${LM.range('R','Resistência da carga (R)',s.R,1,200,1,' Ω')}
          ${LM.range('r','Resistência interna da fonte (r)',s.r,0,10,0.1,' Ω')}
          <div class="muted" style="font-size:12px;margin-top:4px">Fonte ideal: r = 0 Ω. Pilhas e baterias reais possuem r &gt; 0.</div>
        </div>
        <div class="panel"><div class="panel-title"><h3><span class="num">02</span>Triângulo da Lei de Ohm</h3><small>Clique na grandeza que deseja calcular</small></div><div id="oTri"></div></div>
      </div>
    </div><div id="oL" class="mt"></div>`;
    LM.initRanges(root);
    ['E','R','r'].forEach(k=>$('#'+k).addEventListener('input',e=>{ s[k]=num(e.target.value); $('#'+k+'V').textContent=fmt(s[k],k==='R'?0:1)+(k==='E'?' V':' Ω'); calc(); }));
    function calc(){
      LM.store.set('ohm',s);
      const I=s.E/(s.R+s.r), Vt=s.E-s.r*I, P=Vt*I, Pp=s.r*I*I, Pt=s.E*I, eta=s.E?Vt/s.E*100:0, Icc=s.r>0?s.E/s.r:Infinity;
      $('#oK').innerHTML=E_.kpis([['Corrente (I)',fmt(I,3),'A','#1B52D7','I = E / (R + r)'],['Tensão na carga (U)',fmt(Vt,2),'V','#ef4444','U = E − r·I'],['Potência na carga',fmt(P,2),'W','#E08A00','P = U·I = R·I²'],['Rendimento da fonte',fmt(eta,1),'%','#0F9F62',`Perdas internas: ${fmt(Pp,2)} W`]]);
      draw(I,Vt,P); tri(I,Vt); graph(I,Vt,Icc);
    }
    function draw(I,Vt,P){
      const glow=LM.clamp(P/12,0,1);
      const loop='M90 70 H520 V250 H90 Z';
      const S=E_.svg;
      $('#oSvg').innerHTML=`<svg viewBox="0 0 640 320" style="width:100%">
        <path d="M90 145 V70 H520 V125 M520 195 V250 H90 V175" fill="none" stroke="#13111F" stroke-width="2.4" stroke-linejoin="round"/>
        ${S.flow('M90 145 V70 H520 V250 H90 V175',I*1.4,'#1B52D7')}
        <rect x="58" y="128" width="64" height="64" rx="10" fill="#fff" stroke="#C0C7D3" stroke-dasharray="4 4"/>
        ${S.battery(90,150,true,'')}<rect x="84" y="166" width="12" height="18" rx="2" fill="#fff" stroke="#767888"/>
        <text x="40" y="140" text-anchor="end" font-size="12" font-family="JetBrains Mono" fill="#13111F">E = ${fmt(s.E,1)} V</text>
        <text x="40" y="186" text-anchor="end" font-size="11" font-family="JetBrains Mono" fill="#767888">r = ${fmt(s.r,1)} Ω</text>
        <text x="90" y="212" text-anchor="middle" font-size="9.5" letter-spacing="1" fill="#767888">FONTE REAL</text>
        <!-- amperímetro em série -->
        <circle cx="300" cy="70" r="24" fill="#fff" stroke="#1B52D7" stroke-width="2.4"/><text x="300" y="66" text-anchor="middle" font-size="15" font-weight="700" fill="#1B52D7" font-family="JetBrains Mono">A</text><text x="300" y="82" text-anchor="middle" font-size="9.5" font-family="JetBrains Mono" fill="#13111F">${fmt(I,3)}</text>
        <text x="300" y="36" text-anchor="middle" font-size="10" fill="#767888">Amperímetro · em série</text>
        <!-- carga: lâmpada -->
        ${glow>0.02?`<circle cx="520" cy="160" r="${30+glow*40}" fill="url(#oGlow)" opacity="${.35+glow*.65}"/>`:''}
        <defs><radialGradient id="oGlow"><stop offset="0" stop-color="#FFE29A"/><stop offset="1" stop-color="#FFE29A" stop-opacity="0"/></radialGradient></defs>
        <circle cx="520" cy="160" r="24" fill="${glow>0.02?`rgba(255,214,110,${.3+glow*.7})`:'#F1F5F9'}" stroke="#13111F" stroke-width="2.2"/>
        <path d="M503 143 L537 177 M537 143 L503 177" stroke="#13111F" stroke-width="2"/>
        <text x="476" y="164" text-anchor="end" font-size="12" font-family="JetBrains Mono" fill="#13111F">R = ${fmt(s.R,0)} Ω</text>
        <!-- voltímetro em paralelo -->
        <path d="M520 110 H600 V136 M600 184 V210 H520" fill="none" stroke="#ef4444" stroke-width="1.6" stroke-dasharray="5 4"/>
        <circle cx="600" cy="160" r="24" fill="#fff" stroke="#ef4444" stroke-width="2.4"/><text x="600" y="156" text-anchor="middle" font-size="15" font-weight="700" fill="#ef4444" font-family="JetBrains Mono">V</text><text x="600" y="172" text-anchor="middle" font-size="9.5" font-family="JetBrains Mono" fill="#13111F">${fmt(Vt,2)}</text>
        <text x="600" y="228" text-anchor="middle" font-size="10" fill="#767888">Voltímetro · em paralelo</text>
        <text x="305" y="290" text-anchor="middle" font-size="11" fill="#767888">Sentido convencional da corrente: do polo + para o polo − pelo circuito externo</text>
      </svg>`;
    }
    function tri(I,Vt){
      const c=s.cover, F={V:['V = R × I',`${fmt(s.R,0)} × ${fmt(I,3)} = ${fmt(Vt,2)} V`],I:['I = V ÷ R',`${fmt(Vt,2)} ÷ ${fmt(s.R,0)} = ${fmt(I,3)} A`],R:['R = V ÷ I',`${fmt(Vt,2)} ÷ ${fmt(I,3)} = ${fmt(Vt/I,1)} Ω`]};
      const cell=(k,x,y,col)=>`<g data-c="${k}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="26" fill="${c===k?col:'#fff'}" stroke="${col}" stroke-width="2"/><text x="${x}" y="${y+8}" text-anchor="middle" font-size="24" font-weight="700" font-family="JetBrains Mono" fill="${c===k?'#fff':col}">${k}</text></g>`;
      $('#oTri').innerHTML=`<div class="tri-wrap"><svg viewBox="0 0 200 170"><path d="M100 10 L190 160 H10 Z" fill="#F7F9FC" stroke="#C0C7D3" stroke-width="2"/><line x1="48" y1="96" x2="152" y2="96" stroke="#C0C7D3" stroke-width="2"/><line x1="100" y1="96" x2="100" y2="160" stroke="#C0C7D3" stroke-width="2"/>
        ${cell('V',100,64,'#ef4444')}${cell('R',62,130,'#767888')}${cell('I',138,130,'#1B52D7')}</svg>
        <div><div class="fexpr" style="font-size:24px">${F[c][0]}</div><div class="mono muted" style="margin-top:8px">${F[c][1]}</div><div class="muted" style="font-size:12.5px;margin-top:10px">Cubra a grandeza procurada: o que sobra em cima divide, o que sobra lado a lado multiplica.</div></div></div>`;
      $$('#oTri [data-c]').forEach(g=>g.onclick=()=>{ s.cover=g.dataset.c; calc(); });
    }
    function graph(I,Vt,Icc){
      const W=640,H=250,ox=50,oy=216,Imax=Math.max(0.05,Math.min(isFinite(Icc)?Icc:I*3,I*3||1)*1.05),Vmax=Math.max(1,s.E*1.1);
      const X=i=>ox+i/Imax*(W-ox-16), Y=v=>oy-v/Vmax*(oy-16);
      const gen=`M${X(0)} ${Y(s.E)} L${X(Math.min(Imax,isFinite(Icc)?Icc:Imax))} ${Y(Math.max(0,s.E-s.r*Math.min(Imax,isFinite(Icc)?Icc:Imax)))}`;
      const iL=Math.min(Imax,Vmax/s.R);
      $('#oG').innerHTML=`<svg viewBox="0 0 ${W} ${H}" style="width:100%">
        <line x1="${ox}" y1="${oy}" x2="${W-8}" y2="${oy}" stroke="rgba(19,17,31,.2)"/><line x1="${ox}" y1="10" x2="${ox}" y2="${oy}" stroke="rgba(19,17,31,.2)"/>
        <text x="${W-8}" y="${oy+18}" text-anchor="end" font-size="10.5" fill="#767888">I (A)</text><text x="${ox-6}" y="16" text-anchor="end" font-size="10.5" fill="#767888">U (V)</text>
        <path d="${gen}" stroke="#0891B2" stroke-width="2.4" fill="none"/><text x="${W-16}" y="${Y(Math.max(0,s.E-s.r*Imax))+18}" text-anchor="end" font-size="11" fill="#0891B2">Gerador: U = E − r·I</text>
        <line x1="${X(0)}" y1="${Y(0)}" x2="${X(iL)}" y2="${Y(iL*s.R)}" stroke="#E08A00" stroke-width="2.4"/><text x="${X(iL)-4}" y="${Y(iL*s.R)+14}" text-anchor="end" font-size="10.5" fill="#E08A00">Carga: U = R·I</text>
        <line x1="${X(I)}" y1="${Y(Vt)}" x2="${X(I)}" y2="${oy}" stroke="#1B52D7" stroke-dasharray="3 3"/><line x1="${ox}" y1="${Y(Vt)}" x2="${X(I)}" y2="${Y(Vt)}" stroke="#1B52D7" stroke-dasharray="3 3"/>
        <circle cx="${X(I)}" cy="${Y(Vt)}" r="6" fill="#1B52D7" stroke="#fff" stroke-width="2"/>
        <text x="${X(I)+10}" y="${Y(Vt)+22}" font-size="11" font-family="JetBrains Mono" fill="#13111F">(${fmt(I,2)} A ; ${fmt(Vt,1)} V)</text>
        <text x="${ox-6}" y="${Y(s.E)+4}" text-anchor="end" font-size="10" font-family="JetBrains Mono" fill="#767888">${fmt(s.E,0)}</text>
      </svg><div class="muted" style="font-size:12px">O ponto de operação é o encontro das duas retas. Corrente de curto-circuito: <b class="mono">${isFinite(Icc)?fmt(Icc,1)+' A':'∞ (fonte ideal)'}</b>.</div>`;
    }
    E_.lesson($('#oL'),{title:'Lei de Ohm, potência e geradores', bib:['gus','boy','cap'],
      teoria:`<p><b>Corrente elétrica (I)</b> é o fluxo ordenado de cargas por um condutor, medido em ampères (A): 1 A = 1 coulomb por segundo. <b>Tensão (V ou U)</b> é a diferença de potencial que “empurra” as cargas, em volts (V). <b>Resistência (R)</b> é a oposição do material à passagem da corrente, em ohms (Ω).</p>
        <p>Georg Simon Ohm verificou que, para um condutor <b>ôhmico</b> a temperatura constante, a corrente é diretamente proporcional à tensão aplicada: <b>V = R·I</b>. No gráfico U × I, um resistor ôhmico é uma reta que passa pela origem, cuja inclinação é R.</p>
        <p><b>Geradores</b> convertem outra forma de energia em energia elétrica e possuem força eletromotriz <b>E</b>. Todo gerador real tem uma <b>resistência interna r</b>, por isso a tensão nos seus terminais cai quando ele fornece corrente: <b>U = E − r·I</b>. <b>Receptores</b> (motores, por exemplo) fazem o inverso: U = E′ + r′·I.</p>
        <p>A <b>potência</b> é a rapidez com que a energia é convertida: <b>P = U·I</b>. Em um resistor, ela é dissipada em calor (efeito Joule).</p>`,
      formulas:[['V = R · I','1ª Lei de Ohm','V em volts · R em ohms · I em ampères'],['R = ρ · L / A','2ª Lei de Ohm','ρ resistividade (Ω·mm²/m) · L comprimento · A seção'],['P = V · I = R · I² = V² / R','Potência elétrica','P em watts (W)'],['U = E − r · I','Equação do gerador','E: força eletromotriz · r: resistência interna'],['η = U / E','Rendimento do gerador','0 ≤ η ≤ 1'],['Icc = E / r','Corrente de curto-circuito','Terminais do gerador ligados diretamente'],['E = P · Δt','Energia elétrica','kWh = kW × h']],
      lab:{steps:['Monte o circuito série: fonte CC → amperímetro → resistor → retorno à fonte.','Ligue o voltímetro em paralelo com o resistor, observando a polaridade (vermelho no +).','Comece com a fonte em 0 V e aumente de 2 em 2 V, anotando U e I em uma tabela.','Trace o gráfico U × I. Calcule R pela inclinação e compare com o valor nominal (código de cores).','Repita com uma lâmpada incandescente: a curva não é reta — a lâmpada é um resistor não ôhmico (R aumenta com a temperatura).'],
        mat:['Fonte CC ajustável 0–30 V','Multímetro digital (2×)','Resistores 100 Ω, 220 Ω, 1 kΩ','Lâmpada 12 V','Protoboard e cabos'],
        seg:['Nunca ligue o amperímetro em paralelo com a fonte: é um curto-circuito e queima o fusível do instrumento.','Verifique a potência do resistor (P = R·I²) antes de aplicar tensão — resistores de 1/4 W aquecem rapidamente.']},
      ex(){ const t=E_.pick(['I','R','P']); const V=E_.rnd(6,24,1), R=E_.pick([10,12,22,47,100,150,220]);
        if(t==='I') return {q:`Um resistor de <b>${R} Ω</b> é ligado a uma fonte de <b>${V} V</b>. Qual a corrente?`,ans:V/R,unit:'A',dec:3,sol:`I = V / R = ${V} / ${R} = ${fmt(V/R,3)} A`};
        if(t==='R'){ const I=E_.rnd(0.1,2,0.05); return {q:`Um aparelho ligado em <b>${V} V</b> consome <b>${fmt(I,2)} A</b>. Qual sua resistência?`,ans:V/I,unit:'Ω',dec:2,sol:`R = V / I = ${V} / ${fmt(I,2)} = ${fmt(V/I,2)} Ω`}; }
        return {q:`Qual a potência dissipada por um resistor de <b>${R} Ω</b> submetido a <b>${V} V</b>?`,ans:V*V/R,unit:'W',dec:2,sol:`P = V² / R = ${V}² / ${R} = ${fmt(V*V/R,2)} W`}; }
    });
    calc();
  }
});
})();
