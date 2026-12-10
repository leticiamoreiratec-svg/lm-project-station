/* Eletricidade · Associação de resistores (série, paralelo, misto) + divisores */
(function(){
const {$,$$,fmt,num} = LM; const E_=LM.edu, S=E_.svg;
const COLS=['#1B52D7','#E08A00','#0F9F62','#D92D20'];
LM.register({
  id:'associacao-resistores', category:'eletricidade', norm:'Req',
  title:'Associação de Resistores', short:'Associação de resistores',
  desc:'Monte associações em série, paralelo e mista, altere cada resistor e veja a resistência equivalente, a divisão de tensão e de corrente.',
  lead:'Escolha o tipo de associação e ajuste cada resistor: o circuito mostra a corrente em cada ramo e a tabela revela como a tensão e a corrente se dividem.',
  keywords:'serie paralelo misto resistencia equivalente divisor de tensao divisor de corrente associacao',
  art:`<svg viewBox="0 0 320 170"><path d="M40 50H280M40 120H280M40 50V120" fill="none" stroke="#C0C7D3" stroke-width="2.5"/>${[110,170,230].map((x,i)=>`<path d="M${x} 50v14l-7 5 14 8-14 8 14 8-7 5v22" fill="none" stroke="${['#6f9bff','#ffb547','#3ddc97'][i]}" stroke-width="3" stroke-linejoin="round"/>`).join('')}<text x="252" y="92" fill="#fff" font-family="JetBrains Mono" font-size="15" font-weight="700">Req</text></svg>`,
  render(root){
    const s=Object.assign({mode:'serie',n:3,V:12,R:[100,220,330,470]},LM.store.get('assoc',{}));
    root.innerHTML=LM.toolHeader(this)+E_.ref('lab',['Resistência elétrica','Montagem de circuitos CC','Medição de grandezas'])+`
    <div class="layout-edu mt"><div class="stack">
      <div class="panel edu-stage"><div class="stage-tag" id="aTag"></div><div id="aSvg"></div></div>
      <div class="kpis k4" id="aK"></div>
      <div class="panel"><div class="panel-title"><h3>Divisão de tensão e corrente</h3><small>Valores em cada resistor</small></div><div id="aT"></div></div>
    </div><div class="stack sticky">
      <div class="panel"><div class="panel-title"><h3><span class="num">01</span>Tipo de associação</h3></div>
        <div class="seg" id="aM" style="width:100%"><button data-m="serie">Série</button><button data-m="paralelo">Paralelo</button><button data-m="misto">Mista</button></div>
        <div class="row mt-s" id="aNrow" style="gap:8px"><span class="muted" style="font-size:12.5px">Resistores:</span>${[2,3,4].map(n=>`<button class="edu-btn" data-n="${n}">${n}</button>`).join('')}</div></div>
      <div class="panel"><div class="panel-title"><h3><span class="num">02</span>Valores</h3></div>
        ${LM.range('aV','Tensão da fonte',s.V,1,30,0.5,' V')}<div id="aR"></div></div>
      <div class="panel" id="aTip"></div>
    </div></div><div id="aL" class="mt"></div>`;
    $('#aV').addEventListener('input',e=>{ s.V=num(e.target.value); $('#aVV').textContent=fmt(s.V,1)+' V'; calc(); });
    $$('#aM button').forEach(b=>b.onclick=()=>{ s.mode=b.dataset.m; ui(); calc(); });
    $$('#aNrow button').forEach(b=>b.onclick=()=>{ s.n=+b.dataset.n; ui(); calc(); });
    function N(){ return s.mode==='misto'?3:s.n; }
    function ui(){
      $$('#aM button').forEach(b=>b.classList.toggle('on',b.dataset.m===s.mode));
      $('#aNrow').style.display=s.mode==='misto'?'none':'flex';
      $$('#aNrow button').forEach(b=>b.classList.toggle('on',+b.dataset.n===s.n));
      $('#aR').innerHTML=Array.from({length:N()},(_,i)=>LM.range('r'+i,`<span style="color:${COLS[i]};font-weight:700">R${i+1}</span>`,s.R[i],10,1000,10,' Ω')).join('');
      LM.initRanges(root);
      $$('#aR input').forEach((r,i)=>r.addEventListener('input',e=>{ s.R[i]=num(e.target.value); $('#r'+i+'V').textContent=s.R[i]+' Ω'; calc(); }));
      $('#aTag').textContent={serie:'Associação em série',paralelo:'Associação em paralelo',misto:'Associação mista · R1 + (R2 ∥ R3)'}[s.mode];
      $('#aTip').innerHTML={serie:`<div class="panel-title"><h3>Na série</h3></div><div class="muted" style="font-size:13.5px;line-height:1.65">A <b>corrente é a mesma</b> em todos os resistores e a <b>tensão se divide</b> proporcionalmente a cada resistência. Se um resistor abrir, todo o circuito para.</div>`,
        paralelo:`<div class="panel-title"><h3>No paralelo</h3></div><div class="muted" style="font-size:13.5px;line-height:1.65">A <b>tensão é a mesma</b> em todos os ramos e a <b>corrente se divide</b>: o ramo de menor resistência recebe a maior corrente. Req é sempre menor que o menor resistor. É assim que as tomadas de uma casa são ligadas.</div>`,
        misto:`<div class="panel-title"><h3>Na associação mista</h3></div><div class="muted" style="font-size:13.5px;line-height:1.65">Resolva por partes: primeiro o paralelo R2 ∥ R3, depois some em série com R1. Em seguida, volte calculando tensões e correntes em cada trecho.</div>`}[s.mode];
    }
    function calc(){
      LM.store.set('assoc',s);
      const R=s.R.slice(0,N()); let Req, rows;
      if(s.mode==='serie'){ Req=R.reduce((a,b)=>a+b,0); const I=s.V/Req; rows=R.map(r=>({r,V:r*I,I})); }
      else if(s.mode==='paralelo'){ Req=1/R.reduce((a,b)=>a+1/b,0); rows=R.map(r=>({r,V:s.V,I:s.V/r})); }
      else { const Rp=R[1]*R[2]/(R[1]+R[2]); Req=R[0]+Rp; const I=s.V/Req, Vp=I*Rp; rows=[{r:R[0],V:I*R[0],I},{r:R[1],V:Vp,I:Vp/R[1]},{r:R[2],V:Vp,I:Vp/R[2]}]; }
      const It=s.V/Req;
      $('#aK').innerHTML=E_.kpis([['Resistência equivalente',LM.eng(Req,'Ω'),'','#021C8B'],['Corrente total',LM.eng(It,'A'),'','#1B52D7'],['Potência total',LM.eng(s.V*It,'W'),'','#E08A00'],['Tensão aplicada',fmt(s.V,1),'V','#ef4444']]);
      const mxV=Math.max(...rows.map(r=>r.V)), mxI=Math.max(...rows.map(r=>r.I));
      $('#aT').innerHTML=`<table class="tbl" style="width:100%"><thead><tr><th>Resistor</th><th>R</th><th>Tensão</th><th></th><th>Corrente</th><th></th><th>Potência</th></tr></thead><tbody>${rows.map((x,i)=>`<tr><td><b style="color:${COLS[i]}">R${i+1}</b></td><td class="mono">${LM.eng(x.r,'Ω')}</td><td class="mono">${fmt(x.V,2)} V</td><td style="width:16%"><div class="bar"><i style="width:${x.V/mxV*100}%;background:${COLS[i]}"></i></div></td><td class="mono">${LM.eng(x.I,'A')}</td><td style="width:16%"><div class="bar"><i style="width:${x.I/mxI*100}%;background:${COLS[i]}"></i></div></td><td class="mono">${LM.eng(x.V*x.I,'W')}</td></tr>`).join('')}</tbody></table>
        <div class="muted mono" style="font-size:12px;margin-top:10px">${s.mode==='serie'?`Verificação (LKT): ${rows.map(r=>fmt(r.V,2)).join(' + ')} = ${fmt(rows.reduce((a,r)=>a+r.V,0),2)} V`:s.mode==='paralelo'?`Verificação (LKC): ${rows.map(r=>LM.eng(r.I,'A')).join(' + ')} = ${LM.eng(rows.reduce((a,r)=>a+r.I,0),'A')}`:`R2 ∥ R3 = ${LM.eng(R[1]*R[2]/(R[1]+R[2]),'Ω')} · Req = R1 + R2∥R3 = ${LM.eng(Req,'Ω')}`}</div>`;
      draw(rows,It);
    }
    function draw(rows,It){
      const sp=k=>LM.clamp(k/0.06,0.05,3);
      let g='', fl='';
      const bat=S.battery(70,160,true,`${fmt(s.V,1)} V`);
      if(s.mode==='serie'){
        const n=rows.length, x0=150, x1=560, w=(x1-x0)/n;
        g+=`<path d="M70 145 V70 H${x0} M${x1} 70 H600 V250 H70 V175" fill="none" stroke="#13111F" stroke-width="2.2"/>`;
        rows.forEach((r,i)=>{ const a=x0+i*w; g+=S.resistor(a,70,w,false,'',COLS[i])+`<text x="${a+w/2}" y="52" text-anchor="middle" font-size="12" font-weight="700" fill="${COLS[i]}" font-family="JetBrains Mono">R${i+1}</text><text x="${a+w/2}" y="100" text-anchor="middle" font-size="11" fill="#13111F" font-family="JetBrains Mono">${fmt(r.V,2)} V</text>`; });
        fl=S.flow('M70 145 V70 H600 V250 H70 V175',sp(It));
        g+=`<text x="335" y="282" text-anchor="middle" font-size="12" font-family="JetBrains Mono" fill="#1B52D7">I = ${LM.eng(It,'A')} (igual em todos)</text>`;
      } else if(s.mode==='paralelo'){
        const n=rows.length, xs=rows.map((_,i)=>230+i*(330/(Math.max(1,n-1)||1)));
        g+=`<path d="M70 145 V70 H${xs[n-1]} M70 175 V250 H${xs[n-1]}" fill="none" stroke="#13111F" stroke-width="2.2"/>`;
        rows.forEach((r,i)=>{ const x=xs[i]; g+=`<path d="M${x} 70 V110 M${x} 210 V250" stroke="#13111F" stroke-width="2.2"/>`+S.resistor(x,110,100,true,'',COLS[i])+`<circle cx="${x}" cy="70" r="4" fill="#13111F"/><circle cx="${x}" cy="250" r="4" fill="#13111F"/><text x="${x+14}" y="150" font-size="12" font-weight="700" fill="${COLS[i]}" font-family="JetBrains Mono">R${i+1}</text><text x="${x+14}" y="168" font-size="10.5" fill="#13111F" font-family="JetBrains Mono">${LM.eng(r.I,'A')}</text>`;
          fl+=S.flow(`M${x} 70 V250`,sp(r.I),COLS[i]); });
        fl+=S.flow(`M70 145 V70 H${xs[n-1]}`,sp(It))+S.flow(`M${xs[n-1]} 250 H70 V175`,sp(It));
        g+=`<text x="335" y="290" text-anchor="middle" font-size="12" font-family="JetBrains Mono" fill="#ef4444">V = ${fmt(s.V,1)} V em todos os ramos</text>`;
      } else {
        g+=`<path d="M70 145 V70 H140 M300 70 H520 V110 M520 210 V250 H70 V175 M390 70 V110 M390 210 V250" fill="none" stroke="#13111F" stroke-width="2.2"/>`;
        g+=S.resistor(140,70,160,false,'',COLS[0])+`<text x="220" y="52" text-anchor="middle" font-size="12" font-weight="700" fill="${COLS[0]}" font-family="JetBrains Mono">R1 · ${fmt(rows[0].V,2)} V</text>`;
        g+=S.resistor(390,110,100,true,'',COLS[1])+S.resistor(520,110,100,true,'',COLS[2]);
        g+=`<text x="404" y="160" font-size="12" font-weight="700" fill="${COLS[1]}" font-family="JetBrains Mono">R2</text><text x="404" y="176" font-size="10.5" fill="#13111F" font-family="JetBrains Mono">${LM.eng(rows[1].I,'A')}</text><text x="534" y="160" font-size="12" font-weight="700" fill="${COLS[2]}" font-family="JetBrains Mono">R3</text><text x="534" y="176" font-size="10.5" fill="#13111F" font-family="JetBrains Mono">${LM.eng(rows[2].I,'A')}</text>`;
        g+=`<circle cx="390" cy="70" r="4" fill="#13111F"/><circle cx="390" cy="250" r="4" fill="#13111F"/><rect x="360" y="92" width="200" height="136" rx="14" fill="none" stroke="#0891B2" stroke-dasharray="5 5"/><text x="460" y="244" text-anchor="middle" font-size="10" fill="#0891B2">R2 ∥ R3 · ${fmt(rows[1].V,2)} V</text>`;
        fl=S.flow('M70 145 V70 H390',sp(It))+S.flow('M390 70 V250',sp(rows[1].I),COLS[1])+S.flow('M390 70 H520 V250',sp(rows[2].I),COLS[2])+S.flow('M390 250 H70 V175',sp(It));
      }
      $('#aSvg').innerHTML=`<svg viewBox="0 0 640 300" style="width:100%">${g}${fl}${bat}</svg>`;
    }
    E_.lesson($('#aL'),{title:'Associação de resistores e divisores', bib:['boy','gus','rob'],
      teoria:`<p>Em uma <b>associação em série</b>, os resistores formam um único caminho: a mesma corrente atravessa todos, e a tensão da fonte se reparte entre eles. A resistência equivalente é a soma: <b>Req = R1 + R2 + … + Rn</b>.</p>
        <p>Em uma <b>associação em paralelo</b>, todos os resistores ficam submetidos à mesma tensão, e a corrente total se divide entre os ramos. O inverso da resistência equivalente é a soma dos inversos — logo, <b>Req é menor que o menor resistor</b>. Para dois resistores: Req = (R1·R2)/(R1+R2).</p>
        <p>O <b>divisor de tensão</b> (série) e o <b>divisor de corrente</b> (paralelo) são as ferramentas mais usadas para analisar circuitos sem resolver sistemas de equações.</p>`,
      formulas:[['Req = R1 + R2 + … + Rn','Série','Corrente igual em todos'],['1/Req = 1/R1 + 1/R2 + … + 1/Rn','Paralelo','Tensão igual em todos'],['Req = R1·R2 / (R1 + R2)','Dois resistores em paralelo','“Produto pela soma”'],['Req = R / n','n resistores iguais em paralelo',''],['Vx = V · Rx / Req','Divisor de tensão','Associação série'],['I1 = I · R2 / (R1 + R2)','Divisor de corrente','Dois ramos em paralelo']],
      lab:{steps:['Meça cada resistor isolado com o ohmímetro (circuito desligado) e anote os valores reais.','Monte a associação em série na protoboard e meça a Req entre os extremos. Compare com a soma calculada.','Energize e meça a tensão sobre cada resistor; verifique que a soma é igual à tensão da fonte.','Monte o paralelo e meça a corrente de cada ramo (amperímetro em série com cada resistor).','Calcule o erro percentual entre o valor medido e o calculado: e% = |medido − calculado| / calculado × 100.'],
        mat:['Fonte CC 0–30 V','Multímetro digital','Resistores 100 Ω a 1 kΩ (1/4 W)','Protoboard','Jumpers'],
        seg:['Meça resistência sempre com o circuito desenergizado.','Em paralelo, a corrente total cresce a cada ramo adicionado — confira a capacidade da fonte.']},
      ex(){ const t=E_.pick(['s','p','d']); const a=E_.pick([100,150,220,330]), b=E_.pick([220,330,470,680]);
        if(t==='s') return {q:`Qual a resistência equivalente de <b>${a} Ω</b> e <b>${b} Ω</b> em <b>série</b>?`,ans:a+b,unit:'Ω',dec:0,sol:`Req = ${a} + ${b} = ${a+b} Ω`};
        if(t==='p') return {q:`Qual a resistência equivalente de <b>${a} Ω</b> em <b>paralelo</b> com <b>${b} Ω</b>?`,ans:a*b/(a+b),unit:'Ω',dec:1,sol:`Req = (${a} × ${b}) / (${a} + ${b}) = ${a*b} / ${a+b} = ${fmt(a*b/(a+b),1)} Ω`};
        const V=E_.rnd(6,24,1); return {q:`Um divisor de tensão tem R1 = <b>${a} Ω</b> e R2 = <b>${b} Ω</b> em série, alimentado por <b>${V} V</b>. Qual a tensão em R2?`,ans:V*b/(a+b),unit:'V',dec:2,sol:`V₂ = V · R2/(R1+R2) = ${V} × ${b}/${a+b} = ${fmt(V*b/(a+b),2)} V`}; }
    });
    ui(); calc();
  }
});
})();
