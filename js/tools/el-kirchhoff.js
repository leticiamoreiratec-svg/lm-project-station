/* Eletricidade · Leis de Kirchhoff + métodos de análise (malhas e nós) */
(function(){
const {$,$$,fmt,num} = LM; const E_=LM.edu, S=E_.svg;
LM.register({
  id:'leis-kirchhoff', category:'eletricidade', norm:'ΣI = 0 · ΣV = 0',
  title:'Leis de Kirchhoff', short:'Leis de Kirchhoff',
  desc:'Circuito de duas malhas com duas fontes: veja as correntes reais em cada ramo e acompanhe a resolução pelos métodos das malhas e dos nós.',
  lead:'Altere as fontes e os resistores e observe o sentido real das correntes. A resolução passo a passo mostra a Lei dos Nós (LKC) e a Lei das Malhas (LKT) com os seus números.',
  keywords:'kirchhoff malhas nos lkc lkt analise nodal analise de malhas circuito duas fontes',
  art:`<svg viewBox="0 0 320 170"><path d="M50 40H270V130H50ZM160 40V130" fill="none" stroke="#C0C7D3" stroke-width="2.5"/><circle cx="160" cy="40" r="6" fill="#22d3ee"/><path d="M80 85a25 25 0 1 1 50 0" fill="none" stroke="#6f9bff" stroke-width="2.5" marker-end="url(#k)"/><path d="M190 85a25 25 0 1 1 50 0" fill="none" stroke="#ffb547" stroke-width="2.5"/><text x="96" y="110" fill="#fff" font-family="JetBrains Mono" font-size="13">ΣV=0</text><text x="166" y="30" fill="#22d3ee" font-family="JetBrains Mono" font-size="13">ΣI=0</text></svg>`,
  render(root){
    const s=Object.assign({V1:12,V2:6,R1:100,R2:220,R3:150,met:'malhas'},LM.store.get('kir',{}));
    root.innerHTML=LM.toolHeader(this)+E_.ref('lab',['Montagem de circuitos CC','Leis de Kirchhoff'])+E_.ref('elet',['Métodos de análise de circuitos']).replace('class="edu-ref"','class="edu-ref" style="margin-top:8px"')+`
    <div class="layout-edu mt"><div class="stack">
      <div class="panel edu-stage"><div class="stage-tag">Circuito de duas malhas</div><div id="kSvg"></div></div>
      <div class="kpis k4" id="kK"></div>
      <div class="panel"><div class="panel-title"><h3>Resolução passo a passo</h3><div class="seg" id="kM"><button data-m="malhas">Método das malhas</button><button data-m="nos">Método dos nós</button></div></div><div id="kSol"></div></div>
    </div><div class="stack sticky">
      <div class="panel"><div class="panel-title"><h3><span class="num">01</span>Fontes</h3></div>${LM.range('V1','Fonte V1',s.V1,0,30,0.5,' V')}${LM.range('V2','Fonte V2',s.V2,0,30,0.5,' V')}</div>
      <div class="panel"><div class="panel-title"><h3><span class="num">02</span>Resistores</h3></div>${LM.range('R1','R1',s.R1,10,1000,10,' Ω')}${LM.range('R2','R2 (ramo central)',s.R2,10,1000,10,' Ω')}${LM.range('R3','R3',s.R3,10,1000,10,' Ω')}</div>
      <div class="panel" id="kChk"></div>
    </div></div><div id="kL" class="mt"></div>`;
    LM.initRanges(root);
    ['V1','V2','R1','R2','R3'].forEach(k=>$('#'+k).addEventListener('input',e=>{ s[k]=num(e.target.value); $('#'+k+'V').textContent=fmt(s[k],k[0]==='V'?1:0)+(k[0]==='V'?' V':' Ω'); calc(); }));
    $$('#kM button').forEach(b=>b.onclick=()=>{ s.met=b.dataset.m; calc(); });
    function calc(){
      LM.store.set('kir',s);
      const {V1,V2,R1,R2,R3}=s;
      // nó A (superior central), referência no nó inferior
      const Va=(V1/R1+V2/R3)/(1/R1+1/R2+1/R3);
      const I1=(V1-Va)/R1, I3=(V2-Va)/R3, I2=Va/R2;   // I1 → para a direita em R1; I3 ← para a esquerda em R3; I2 ↓ em R2
      const det=(R1+R2)*(R2+R3)-R2*R2, Ia=(V1*(R2+R3)-V2*R2)/det, Ib=((R1+R2)*(-V2)+R2*V1)/det;
      $$('#kM button').forEach(b=>b.classList.toggle('on',b.dataset.m===s.met));
      $('#kK').innerHTML=E_.kpis([['I₁ · ramo R1',LM.eng(Math.abs(I1),'A'),'','#1B52D7',I1>=0?'→ da fonte V1 para o nó':'← sentido invertido'],['I₂ · ramo R2',LM.eng(Math.abs(I2),'A'),'','#0F9F62',I2>=0?'↓ do nó para o terra':'↑ sentido invertido'],['I₃ · ramo R3',LM.eng(Math.abs(I3),'A'),'','#E08A00',I3>=0?'← da fonte V2 para o nó':'→ sentido invertido'],['Tensão no nó A',fmt(Va,3),'V','#ef4444','em relação ao nó de referência']]);
      const sol = s.met==='malhas'
        ? `<ol class="steps-ol"><li>Atribua as correntes de malha <b>Ia</b> (malha 1) e <b>Ib</b> (malha 2), ambas no sentido horário.</li>
            <li>LKT na malha 1: <span class="mono">V1 − R1·Ia − R2·(Ia − Ib) = 0</span><br><span class="mono muted">${fmt(V1,1)} = ${fmt(R1+R2,0)}·Ia − ${fmt(R2,0)}·Ib</span></li>
            <li>LKT na malha 2: <span class="mono">−R2·(Ib − Ia) − R3·Ib − V2 = 0</span><br><span class="mono muted">−${fmt(V2,1)} = −${fmt(R2,0)}·Ia + ${fmt(R2+R3,0)}·Ib</span></li>
            <li>Resolva o sistema (determinante Δ = ${fmt(det,0)}):<br><span class="mono">Ia = ${LM.eng(Ia,'A',3)} · Ib = ${LM.eng(Ib,'A',3)}</span></li>
            <li>Correntes nos ramos: <span class="mono">I₁ = Ia = ${LM.eng(Ia,'A')} · I₂ = Ia − Ib = ${LM.eng(Ia-Ib,'A')} · I₃ = −Ib = ${LM.eng(-Ib,'A')}</span></li></ol>`
        : `<ol class="steps-ol"><li>Escolha o nó inferior como referência (0 V) e chame de <b>Va</b> a tensão do nó superior central.</li>
            <li>LKC no nó A (correntes que chegam = correntes que saem):<br><span class="mono">(V1 − Va)/R1 + (V2 − Va)/R3 = Va/R2</span></li>
            <li>Substituindo: <span class="mono muted">(${fmt(V1,1)} − Va)/${R1} + (${fmt(V2,1)} − Va)/${R3} = Va/${R2}</span></li>
            <li>Isolando Va: <span class="mono">Va = (V1/R1 + V2/R3) / (1/R1 + 1/R2 + 1/R3) = ${fmt(Va,3)} V</span></li>
            <li>Correntes: <span class="mono">I₁ = ${LM.eng(I1,'A')} · I₂ = ${LM.eng(I2,'A')} · I₃ = ${LM.eng(I3,'A')}</span></li></ol>`;
      $('#kSol').innerHTML=sol+`<div class="muted" style="font-size:12.5px">Corrente com sinal negativo significa apenas que o sentido real é o oposto do arbitrado.</div>`;
      $('#kChk').innerHTML=`<div class="panel-title"><h3>Verificação</h3><span class="badge ok">✓ Leis satisfeitas</span></div><div class="list-kv mono" style="font-size:12.5px">
        <div><span>LKC (nó A): I₁ + I₃ − I₂</span><span>${fmt((I1+I3-I2)*1000,4)} mA</span></div>
        <div><span>LKT malha 1: V1 − R1I₁ − R2I₂</span><span>${fmt(V1-R1*I1-R2*I2,4)} V</span></div>
        <div><span>LKT malha 2: V2 − R3I₃ − R2I₂</span><span>${fmt(V2-R3*I3-R2*I2,4)} V</span></div>
        <div><span>Potência fornecida</span><span>${LM.eng(V1*I1+V2*I3,'W')}</span></div><div><span>Potência dissipada</span><span>${LM.eng(R1*I1*I1+R2*I2*I2+R3*I3*I3,'W')}</span></div></div>`;
      draw(I1,I2,I3,Va);
    }
    function draw(I1,I2,I3,Va){
      const sp=k=>LM.clamp(Math.abs(k)/0.03,0.05,3);
      const arrow=(x,y,dir,col)=>{ const r={r:0,l:180,d:90,u:-90}[dir]; return `<path d="M-8 -6 L4 0 L-8 6" transform="translate(${x} ${y}) rotate(${r})" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`; };
      const p1=I1>=0?'M80 145 V70 H320':'M320 70 H80 V145', p3=I3>=0?'M560 145 V70 H320':'M320 70 H560 V145', p2=I2>=0?'M320 70 V250':'M320 250 V70';
      $('#kSvg').innerHTML=`<svg viewBox="0 0 640 310" style="width:100%">
        <path d="M80 145 V70 H140 M240 70 H400 M500 70 H560 V145 M80 175 V250 H560 V175 M320 70 V110 M320 210 V250" fill="none" stroke="#13111F" stroke-width="2.2"/>
        ${S.resistor(140,70,100,false,'',' #1B52D7'.trim())}${S.resistor(400,70,100,false,'','#E08A00')}${S.resistor(320,110,100,true,'','#0F9F62')}
        <text x="190" y="52" text-anchor="middle" font-size="12" font-weight="700" fill="#1B52D7" font-family="JetBrains Mono">R1 = ${s.R1} Ω</text><text x="450" y="52" text-anchor="middle" font-size="12" font-weight="700" fill="#E08A00" font-family="JetBrains Mono">R3 = ${s.R3} Ω</text><text x="336" y="156" font-size="12" font-weight="700" fill="#0F9F62" font-family="JetBrains Mono">R2</text><text x="336" y="172" font-size="11" fill="#0F9F62" font-family="JetBrains Mono">${s.R2} Ω</text>
        ${S.battery(80,160,true,`V1 ${fmt(s.V1,1)} V`)}${S.battery(560,160,true,'')}<text x="584" y="164" font-size="12" font-family="JetBrains Mono" fill="#13111F">V2 ${fmt(s.V2,1)} V</text>
        ${S.flow(p1,sp(I1),'#1B52D7')}${S.flow(p3,sp(I3),'#E08A00')}${S.flow(p2,sp(I2),'#0F9F62')}
        ${arrow(110,70,I1>=0?'r':'l','#1B52D7')}${arrow(530,70,I3>=0?'l':'r','#E08A00')}${arrow(320,232,I2>=0?'d':'u','#0F9F62')}
        <circle cx="320" cy="70" r="6" fill="#ef4444" stroke="#fff" stroke-width="2"/><text x="320" y="40" text-anchor="middle" font-size="12" font-weight="700" fill="#ef4444" font-family="JetBrains Mono">A · ${fmt(Va,2)} V</text>
        <circle cx="320" cy="250" r="5" fill="#13111F"/><path d="M308 262 h24 M313 268 h14 M318 274 h4" stroke="#13111F" stroke-width="2"/><path d="M320 250 V262" stroke="#13111F" stroke-width="2"/>
        <path d="M170 150 a40 40 0 1 1 40 40" fill="none" stroke="rgba(27,82,215,.35)" stroke-width="1.6" stroke-dasharray="4 4"/><text x="200" y="165" text-anchor="middle" font-size="12" fill="rgba(27,82,215,.7)" font-family="JetBrains Mono">Ia ↻</text>
        <path d="M410 150 a40 40 0 1 1 40 40" fill="none" stroke="rgba(224,138,0,.4)" stroke-width="1.6" stroke-dasharray="4 4"/><text x="440" y="165" text-anchor="middle" font-size="12" fill="rgba(224,138,0,.8)" font-family="JetBrains Mono">Ib ↻</text>
        <text x="200" y="292" text-anchor="middle" font-size="11" fill="#767888">Malha 1</text><text x="440" y="292" text-anchor="middle" font-size="11" fill="#767888">Malha 2</text></svg>`;
    }
    E_.lesson($('#kL'),{title:'Leis de Kirchhoff e métodos de análise', bib:['boy','rob','gus'],
      teoria:`<p>Gustav Kirchhoff formulou, em 1845, duas leis que permitem analisar qualquer circuito, mesmo quando ele não pode ser reduzido a associações simples.</p>
        <p><b>1ª Lei — Lei dos Nós (LKC):</b> a soma das correntes que chegam a um nó é igual à soma das que saem. É a conservação da carga: carga não se acumula em um ponto de ligação.</p>
        <p><b>2ª Lei — Lei das Malhas (LKT):</b> em qualquer percurso fechado, a soma algébrica das tensões é zero. É a conservação da energia: a energia fornecida pelas fontes é consumida pelos elementos do percurso.</p>
        <p>Dois métodos sistematizam essas leis: no <b>método das malhas</b>, atribui-se uma corrente a cada malha e escreve-se a LKT; no <b>método dos nós (análise nodal)</b>, escolhe-se um nó de referência e escreve-se a LKC para os nós restantes. Ambos levam a sistemas lineares com a mesma solução.</p>`,
      formulas:[['Σ I_entram = Σ I_saem','Lei dos Nós (LKC)','Conservação da carga'],['Σ V = 0','Lei das Malhas (LKT)','Percurso fechado'],['nº de equações = ramos − nós + 1','Malhas independentes',''],['nº de equações = nós − 1','Análise nodal','Um nó é a referência'],['Δ = a·d − b·c','Regra de Cramer (2×2)','x = Δx/Δ · y = Δy/Δ']],
      lab:{steps:['Monte o circuito de duas malhas na protoboard com duas fontes independentes (ou uma fonte dupla).','Meça a tensão do nó A em relação ao nó de referência.','Abra cada ramo e insira o amperímetro em série para medir I₁, I₂ e I₃, respeitando a polaridade.','Verifique a LKC: a soma das correntes que chegam ao nó A deve igualar a que sai.','Some as tensões em cada malha (com sinais) e confirme que o resultado é próximo de zero.'],
        mat:['Fonte CC simétrica ou duas fontes','Multímetros (2×)','Resistores 100 Ω, 150 Ω, 220 Ω','Protoboard'],
        seg:['Nunca interligue diretamente os terminais de duas fontes com tensões diferentes.','Desligue as fontes antes de reposicionar o amperímetro.']},
      ex(){ const V1=E_.rnd(6,15), R1=E_.pick([100,220]), R2=E_.pick([100,330]), R3=E_.pick([150,220]), V2=E_.rnd(3,9);
        const Va=(V1/R1+V2/R3)/(1/R1+1/R2+1/R3);
        return {q:`No circuito ao lado, com V1 = <b>${V1} V</b>, V2 = <b>${V2} V</b>, R1 = <b>${R1} Ω</b>, R2 = <b>${R2} Ω</b> e R3 = <b>${R3} Ω</b>, qual a tensão do nó A?`,ans:Va,unit:'V',dec:3,sol:`Va = (V1/R1 + V2/R3) / (1/R1 + 1/R2 + 1/R3)<br>Va = (${V1}/${R1} + ${V2}/${R3}) / (1/${R1} + 1/${R2} + 1/${R3}) = ${fmt(Va,3)} V`}; }
    });
    calc();
  }
});
})();
