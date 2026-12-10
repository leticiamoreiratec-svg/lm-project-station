/* Eletricidade · Código de cores de resistores (4 e 5 faixas) */
(function(){
const {$,$$,fmt,num} = LM; const E_=LM.edu;
const C=[ // nome, cor, dígito, multiplicador, tolerância
  ['Preto','#1a1a1a',0,1,null],['Marrom','#7B3F00',1,10,1],['Vermelho','#D92D20',2,100,2],['Laranja','#F97316',3,1e3,null],['Amarelo','#FACC15',4,1e4,null],
  ['Verde','#16A34A',5,1e5,0.5],['Azul','#2563EB',6,1e6,0.25],['Violeta','#7C3AED',7,1e7,0.1],['Cinza','#9CA3AF',8,1e8,0.05],['Branco','#F8FAFC',9,1e9,null],
  ['Ouro','#C9A227',null,0.1,5],['Prata','#C0C7D3',null,0.01,10]];
const MF=v=>v>=1e9?(v/1e9)+'G':v>=1e6?(v/1e6)+'M':v>=1e3?(v/1e3)+'k':String(v).replace('.',',');
const E12=[1,1.2,1.5,1.8,2.2,2.7,3.3,3.9,4.7,5.6,6.8,8.2];
LM.register({
  id:'codigo-cores', category:'eletricidade', norm:'IEC 60062',
  title:'Código de Cores de Resistores', short:'Código de cores',
  desc:'Leia e monte o código de cores de resistores de 4 e 5 faixas. Clique nas faixas, descubra o valor, a tolerância e a série comercial.',
  lead:'Identificar componentes é a primeira habilidade do laboratório. Clique em cada faixa para trocar a cor — ou digite um valor e veja as cores correspondentes.',
  keywords:'codigo de cores resistor faixa tolerancia e12 e24 identificar componente',
  art:`<svg viewBox="0 0 320 170"><path d="M30 85H90M230 85H290" stroke="#C0C7D3" stroke-width="4"/><rect x="88" y="58" width="144" height="54" rx="24" fill="#E9D5A7"/>${[['#F97316',112],['#F97316',136],['#D92D20',160],['#C9A227',204]].map(b=>`<rect x="${b[1]}" y="58" width="12" height="54" fill="${b[0]}"/>`).join('')}<text x="160" y="146" text-anchor="middle" fill="#fff" font-family="JetBrains Mono" font-size="15" font-weight="700">3,3 kΩ ±5%</text></svg>`,
  render(root){
    const s=Object.assign({n:4,b4:[1,0,2,10],b5:[1,0,0,1,1],pick:null},LM.store.get('cores',{}));
    root.innerHTML=LM.toolHeader(this)+E_.ref('lab',['Identificação de componentes','Resistência elétrica','Erros e precisão'])+`
    <div class="layout-edu mt"><div class="stack">
      <div class="panel edu-stage"><div class="stage-tag">Clique em uma faixa para alterar a cor</div><div class="stage-tools"><button class="edu-btn" data-n="4">4 faixas</button><button class="edu-btn" data-n="5">5 faixas</button></div><div id="cSvg"></div><div id="cPal"></div></div>
      <div class="kpis k4" id="cK"></div>
    </div><div class="stack sticky">
      <div class="panel"><div class="panel-title"><h3><span class="num">01</span>Do valor para as cores</h3></div>
        <div class="row" style="gap:8px"><div class="input-unit" style="flex:1"><input class="input" id="cIn" placeholder="ex.: 4k7, 220, 1,5M"><span>Ω</span></div><button class="btn btn-gold" id="cGo">Gerar</button></div>
        <div class="muted" style="font-size:12px;margin-top:8px">Aceita notação de engenharia: 4k7 = 4,7 kΩ · 1M = 1 MΩ · 0R47 = 0,47 Ω</div></div>
      <div class="panel"><div class="panel-title"><h3>Tabela de cores</h3></div><div id="cTab"></div></div>
    </div></div><div id="cL" class="mt"></div>`;
    $$('.stage-tools .edu-btn',root).forEach(b=>b.onclick=()=>{ s.n=+b.dataset.n; s.pick=null; calc(); });
    const bands=()=>s.n===4?s.b4:s.b5;
    function value(){ const b=bands(); return s.n===4? (b[0]*10+b[1])*C[b[2]][3] : (b[0]*100+b[1]*10+b[2])*C[b[3]][3]; }
    function allowed(i){ // índices de cores possíveis em cada faixa
      const last=s.n-1, mult=s.n-2;
      if(i===last) return C.map((c,k)=>c[4]!=null?k:-1).filter(k=>k>=0);
      if(i===mult) return C.map((c,k)=>k).filter(k=>k<=9||k>=10);
      return C.map((c,k)=>k).filter(k=>k<=9 && !(i===0&&k===0));
    }
    function calc(){
      LM.store.set('cores',s);
      $$('.stage-tools .edu-btn',root).forEach(b=>b.classList.toggle('on',+b.dataset.n===s.n));
      const b=bands(), v=value(), tol=C[b[s.n-1]][4];
      const near=E12.flatMap(m=>[1,10,100,1e3,1e4,1e5,1e6].map(p=>+(m*p).toPrecision(3))).sort((a,c)=>Math.abs(a-v)-Math.abs(c-v))[0];
      $('#cK').innerHTML=E_.kpis([['Resistência nominal',LM.eng(v,'Ω'),'','#021C8B'],['Tolerância','±'+fmt(tol,tol<1?2:0),'%','#E08A00'],['Valor mínimo',LM.eng(v*(1-tol/100),'Ω'),'','#767888'],['Valor máximo',LM.eng(v*(1+tol/100),'Ω'),'','#767888']])+
        `<div class="note ${Math.abs(near-v)<1e-9?'ok':'warn'}" style="grid-column:1/-1">${LM.icons.info}<div>${Math.abs(near-v)<1e-9?`<b>${LM.eng(v,'Ω')}</b> é um valor comercial da série <b>E12</b> (±10%) — fácil de encontrar.`:`Valor fora da série E12. O comercial E12 mais próximo é <b>${LM.eng(near,'Ω')}</b>.`}</div></div>`;
      draw(); palette(); table();
    }
    function draw(){
      const b=bands(), n=s.n, xs=n===4?[200,250,300,410]:[190,235,280,325,420];
      const lbl=n===4?['1º dígito','2º dígito','Multiplicador','Tolerância']:['1º dígito','2º dígito','3º dígito','Multiplicador','Tolerância'];
      $('#cSvg').innerHTML=`<svg viewBox="0 0 640 250" style="width:100%"><defs><linearGradient id="cBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3E3BC"/><stop offset=".5" stop-color="#E3C98F"/><stop offset="1" stop-color="#C9A96A"/></linearGradient><linearGradient id="cSh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient></defs>
        <path d="M40 120 H160 M480 120 H600" stroke="#9aa6bd" stroke-width="6" stroke-linecap="round"/>
        <path d="M160 82 Q160 70 178 70 H218 Q232 76 246 78 H394 Q408 76 422 70 H462 Q480 70 480 82 V158 Q480 170 462 170 H422 Q408 164 394 162 H246 Q232 164 218 170 H178 Q160 170 160 158 Z" fill="url(#cBody)"/>
        ${b.map((k,i)=>`<g data-b="${i}" style="cursor:pointer"><rect x="${xs[i]-12}" y="${i===0||i===n-1?70:78}" width="24" height="${i===0||i===n-1?100:84}" fill="${C[k][1]}" stroke="${s.pick===i?'#1B52D7':'rgba(0,0,0,.08)'}" stroke-width="${s.pick===i?3:1}"/>
          <line x1="${xs[i]}" y1="${i%2?190:198}" x2="${xs[i]}" y2="176" stroke="#C0C7D3"/><text x="${xs[i]}" y="${i%2?204:214}" text-anchor="middle" font-size="10.5" fill="${s.pick===i?'#1B52D7':'#767888'}" font-weight="${s.pick===i?700:400}">${lbl[i]}</text>
          <text x="${xs[i]}" y="56" text-anchor="middle" font-size="11" font-family="JetBrains Mono" fill="#13111F">${i<n-2?C[k][2]:i===n-2?'×'+MF(C[k][3]):'±'+C[k][4]+'%'}</text></g>`).join('')}
        <path d="M160 82 Q160 70 178 70 H218 Q232 76 246 78 H394 Q408 76 422 70 H462 Q480 70 480 82 V158 Q480 170 462 170 H422 Q408 164 394 162 H246 Q232 164 218 170 H178 Q160 170 160 158 Z" fill="url(#cSh)" pointer-events="none"/>
        <text x="320" y="240" text-anchor="middle" font-size="18" font-weight="700" font-family="JetBrains Mono" fill="#021C8B">${LM.eng(value(),'Ω')} ± ${C[b[n-1]][4]}%</text></svg>`;
      $$('#cSvg [data-b]').forEach(g=>g.onclick=()=>{ s.pick=+g.dataset.b===s.pick?null:+g.dataset.b; calc(); });
    }
    function palette(){
      if(s.pick==null){ $('#cPal').innerHTML=''; return; }
      const ok=allowed(s.pick);
      $('#cPal').innerHTML=`<div class="pal">${C.map((c,k)=>ok.includes(k)?`<button data-c="${k}" class="${bands()[s.pick]===k?'on':''}"><i style="background:${c[1]}"></i>${c[0]}</button>`:'').join('')}</div>`;
      $$('#cPal [data-c]').forEach(x=>x.onclick=()=>{ bands()[s.pick]=+x.dataset.c; calc(); });
    }
    function table(){
      $('#cTab').innerHTML=`<table class="tbl ctab"><thead><tr><th>Cor</th><th>Dígito</th><th>Mult.</th><th>Tol.</th></tr></thead><tbody>${C.map(c=>`<tr><td><i style="background:${c[1]}"></i>${c[0]}</td><td class="mono">${c[2]??'—'}</td><td class="mono">×${MF(c[3])}</td><td class="mono">${c[4]!=null?'±'+c[4]+'%':'—'}</td></tr>`).join('')}</tbody></table>`;
    }
    function parse(t){ t=String(t).trim().replace(',','.').replace(/\s|Ω|ohm/gi,''); const m=t.match(/^(\d*)\.?(\d*)?([rRkKmM])?(\d*)$/); if(!m) return NaN;
      const mul={r:1,k:1e3,m:1e6}[(m[3]||'r').toLowerCase()]; if(m[3]&&m[4]) return parseFloat((m[1]||'0')+'.'+m[4])*mul; return parseFloat(t.replace(/[rRkKmM]/,''))*mul; }
    $('#cGo').onclick=()=>{ const v=parse($('#cIn').value); if(!(v>=0.1&&v<1e10)){ LM.toast('Valor inválido'); return; }
      const dg=s.n===4?2:3; let e=Math.floor(Math.log10(v))-(dg-1); let m=Math.round(v/Math.pow(10,e)); if(m>=Math.pow(10,dg)){ m/=10; e++; }
      const ds=String(m).padStart(dg,'0').split('').map(Number); const mi=e>=0?e:(e===-1?10:11);
      const b=bands(); ds.forEach((d,i)=>b[i]=d); b[dg]=mi; s.pick=null; calc(); };
    $('#cIn').onkeydown=e=>{ if(e.key==='Enter') $('#cGo').click(); };
    E_.lesson($('#cL'),{title:'Leitura de resistores', bib:['cap','boy'],
      teoria:`<p>Resistores de baixa potência não trazem o valor impresso: ele é indicado por <b>faixas coloridas</b> padronizadas pela norma <b>IEC 60062</b>. Segure o resistor com a faixa de tolerância (geralmente ouro ou prata, um pouco afastada) à direita e leia da esquerda para a direita.</p>
        <p>No código de <b>4 faixas</b>: dois dígitos significativos, um multiplicador (potência de 10) e a tolerância. No de <b>5 faixas</b>, usado em resistores de precisão (1% e 2%), há três dígitos significativos.</p>
        <p>A <b>tolerância</b> indica quanto o valor real pode variar em relação ao nominal. Por isso os fabricantes produzem valores em <b>séries comerciais</b> (E12, E24, E96), em que cada valor “cobre” a faixa de tolerância do vizinho.</p>
        <p><b>Dica de memorização:</b> “<i>Pretinho Marrom Vermelho Lá Amarelo Verde Azul Violeta Cinza Branco</i>” — 0 a 9 na ordem.</p>`,
      formulas:[['R = (d₁d₂) × 10ⁿ','4 faixas','d: dígitos · n: multiplicador'],['R = (d₁d₂d₃) × 10ⁿ','5 faixas','resistores de precisão'],['Rmín = R · (1 − tol)','Limite inferior',''],['Rmáx = R · (1 + tol)','Limite superior',''],['e% = |Rmed − Rnom| / Rnom × 100','Erro percentual','Compare com a tolerância']],
      lab:{steps:['Separe 5 resistores e leia o valor de cada um pelo código de cores. Anote em uma tabela.','Calcule a faixa admissível (Rmín – Rmáx) com base na tolerância.','Meça cada resistor com o ohmímetro na escala adequada (a primeira escala acima do valor esperado).','Calcule o erro percentual e verifique se o resistor está dentro da tolerância.','Não segure os dois terminais com os dedos durante a medição: a resistência do corpo entra em paralelo.'],
        mat:['Kit de resistores sortidos','Multímetro digital','Garra jacaré'],
        seg:['Meça resistores sempre fora do circuito ou com o circuito desligado.']},
      ex(){ const d1=E_.rnd(1,9), d2=E_.rnd(0,9), m=E_.rnd(0,5), t=E_.pick([10,11]); const v=(d1*10+d2)*Math.pow(10,m);
        return {q:`Um resistor tem as faixas <b>${C[d1][0]} – ${C[d2][0]} – ${C[m][0]} – ${C[t][0]}</b>. Qual o seu valor nominal em ohms?`,ans:v,unit:'Ω',dec:0,tol:0.001,sol:`${C[d1][0]} = ${d1} · ${C[d2][0]} = ${d2} · ${C[m][0]} = ×10${m?'^'+m:'⁰'}<br>R = ${d1}${d2} × ${Math.pow(10,m)} = ${v} Ω (${LM.eng(v,'Ω')}) ± ${C[t][4]}%`}; }
    });
    calc();
  }
});
})();
