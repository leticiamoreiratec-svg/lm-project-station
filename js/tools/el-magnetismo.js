/* Eletricidade · Eletromagnetismo — campo magnético, força magnética e indução (Faraday-Lenz) */
(function(){
const {$,$$,fmt,num} = LM; const E_=LM.edu;
const MU0=4*Math.PI*1e-7;
LM.register({
  id:'eletromagnetismo', category:'eletricidade', norm:'Faraday · Lenz · Ampère',
  title:'Eletromagnetismo', short:'Eletromagnetismo',
  desc:'Campo magnético de fio e solenoide com bússolas, força sobre condutores e indução eletromagnética com ímã, bobina e galvanômetro.',
  lead:'Quatro experimentos em um só lugar: veja bússolas girarem ao redor de um fio, monte um eletroímã, empurre um condutor com a força magnética e gere corrente movendo um ímã dentro de uma bobina.',
  keywords:'campo magnetico forca magnetica inducao eletromagnetica faraday lenz bobina solenoide ima bussola eletroima ampere',
  art:`<svg viewBox="0 0 320 170"><rect x="40" y="66" width="90" height="38" rx="6" fill="#ef4444"/><rect x="85" y="66" width="45" height="38" fill="#2563EB"/><text x="62" y="91" fill="#fff" font-weight="700" font-size="15">N</text><text x="102" y="91" fill="#fff" font-weight="700" font-size="15">S</text>${Array.from({length:7},(_,i)=>`<ellipse cx="${170+i*14}" cy="85" rx="7" ry="32" fill="none" stroke="#ffb547" stroke-width="3"/>`).join('')}<path d="M40 50 Q85 20 130 50" fill="none" stroke="#6f9bff" stroke-dasharray="4 4"/><path d="M40 120 Q85 150 130 120" fill="none" stroke="#6f9bff" stroke-dasharray="4 4"/></svg>`,
  render(root){
    const s=Object.assign({tab:'fio',I:10,r:5,N:200,Is:2,Ls:10,Bf:0.5,If:3,Lf:0.2,th:90,Ni:300},LM.store.get('mag',{}));
    root.innerHTML=LM.toolHeader(this)+E_.ref('lab',['Campo magnético','Força magnética','Indução eletromagnética'])+`
    <div class="seg mt" id="gT" style="margin-bottom:16px"><button data-t="fio">Campo de um fio</button><button data-t="sol">Solenoide / eletroímã</button><button data-t="forca">Força magnética</button><button data-t="ind">Indução (Faraday)</button></div>
    <div class="layout-edu"><div class="stack">
      <div class="panel edu-stage"><div class="stage-tag" id="gTag"></div><div id="gSvg" style="touch-action:none"></div></div>
      <div class="kpis k4" id="gK"></div>
    </div><div class="stack sticky"><div class="panel" id="gC"></div><div class="panel" id="gTip"></div></div></div><div id="gL" class="mt"></div>`;
    let raf=0;
    $$('#gT button').forEach(b=>b.onclick=()=>{ s.tab=b.dataset.t; LM.store.set('mag',s); setup(); });
    function ctl(list){ $('#gC').innerHTML=`<div class="panel-title"><h3><span class="num">01</span>Parâmetros</h3></div>`+list.map(r=>LM.range(...r)).join(''); LM.initRanges($('#gC'));
      list.forEach(r=>$('#'+r[0]).addEventListener('input',e=>{ s[r[0]]=num(e.target.value); $('#'+r[0]+'V').textContent=fmt(s[r[0]],r[5]<1?(r[5]<0.1?2:1):0)+r[6]; LM.store.set('mag',s); draw(); })); }
    function setup(){
      cancelAnimationFrame(raf);
      $$('#gT button').forEach(b=>b.classList.toggle('on',b.dataset.t===s.tab));
      const T={fio:['Vista superior · corrente perpendicular à tela',[['I','Corrente no fio',s.I,-20,20,1,' A'],['r','Distância da bússola de prova',s.r,1,20,0.5,' cm']],'<b>Regra da mão direita:</b> polegar no sentido da corrente, os dedos curvados indicam o sentido das linhas de campo. ⊙ corrente saindo da tela · ⊗ entrando. As bússolas somam o campo do fio ao campo da Terra (≈ 50 µT, apontando para o norte).'],
        sol:['Vista lateral do solenoide',[['N','Número de espiras',s.N,10,1000,10,''],['Is','Corrente',s.Is,-5,5,0.1,' A'],['Ls','Comprimento da bobina',s.Ls,2,30,1,' cm']],'Um solenoide percorrido por corrente se comporta como um <b>ímã</b>: o campo interno é uniforme e intenso. Com núcleo de ferro, o campo aumenta centenas de vezes — é o <b>eletroímã</b> de relés, contatores e campainhas. Inverta a corrente e os polos trocam.'],
        forca:['Condutor entre os polos de um ímã',[['Bf','Campo magnético (B)',s.Bf,0,1.5,0.05,' T'],['If','Corrente no condutor',s.If,-10,10,0.5,' A'],['Lf','Comprimento imerso',s.Lf,0.05,0.5,0.01,' m'],['th','Ângulo entre I e B',s.th,0,180,5,'°']],'<b>Regra da mão esquerda (Fleming):</b> indicador = campo B, dedo médio = corrente I, polegar = força F. Este é o princípio de funcionamento dos <b>motores elétricos</b>.'],
        ind:['Arraste o ímã para dentro e para fora da bobina',[['Ni','Número de espiras da bobina',s.Ni,50,1000,50,'']],'<b>Lei de Faraday:</b> só há tensão induzida enquanto o fluxo magnético <b>varia</b> — ímã parado não gera corrente. <b>Lei de Lenz:</b> a corrente induzida cria um campo que se <b>opõe</b> à variação que a produziu; por isso o ponteiro inverte ao retirar o ímã. Este é o princípio dos <b>geradores</b> e <b>transformadores</b>.']}[s.tab];
      $('#gTag').textContent=T[0]; ctl(T[1]); $('#gTip').innerHTML=`<div class="panel-title"><h3>Observe</h3></div><div class="muted" style="font-size:13.5px;line-height:1.65">${T[2]}</div>`;
      if(s.tab==='ind') induction(); else draw();
    }
    function compass(x,y,ang,sz=13){ return `<g transform="translate(${x} ${y}) rotate(${ang*180/Math.PI})"><circle r="${sz+3}" fill="#fff" stroke="#C0C7D3"/><path d="M${sz} 0 L0 -4 L0 4Z" fill="#ef4444"/><path d="M${-sz} 0 L0 -4 L0 4Z" fill="#9aa6bd"/><circle r="2" fill="#13111F"/></g>`; }
    function draw(){
      if(s.tab==='ind') return;
      let g='', k=[];
      if(s.tab==='fio'){
        const cx=320,cy=190,PXCM=14, BE=50e-6;
        for(let rr=30;rr<330;rr+=34) g+=`<circle cx="${cx}" cy="${cy}" r="${rr}" fill="none" stroke="#1B52D7" stroke-opacity="${LM.clamp(Math.abs(s.I)/20*(60/rr),0.04,.45)}" stroke-width="1.4" ${s.I?'':'stroke-dasharray="2 6"'}/>`;
        if(s.I) [50,98,150].forEach(rr=>{ [0,90,180,270].forEach(a0=>{ const a=(a0+rr)*Math.PI/180, x=cx+rr*Math.cos(a), y=cy+rr*Math.sin(a), t=a+(s.I>0?-Math.PI/2:Math.PI/2); g+=`<path d="M-5 -4 L3 0 L-5 4" transform="translate(${x} ${y}) rotate(${t*180/Math.PI})" fill="none" stroke="#1B52D7" stroke-width="1.8" opacity=".7"/>`; }); });
        for(let y=40;y<=340;y+=60) for(let x=40;x<=600;x+=70){ const dx=x-cx, dy=y-cy, rm=Math.hypot(dx,dy)/PXCM/100; if(rm<0.03) continue; const b=MU0*s.I/(2*Math.PI*rm), d=Math.hypot(dx,dy); /* I>0 (saindo da tela): campo anti-horário na tela */
          const Bx=b*dy/d, By=-b*dx/d-BE; g+=compass(x,y,Math.atan2(By,Bx)); }
        const pr=[cx+s.r*PXCM,cy], Bp=MU0*Math.abs(s.I)/(2*Math.PI*s.r/100);
        g+=`<line x1="${cx}" y1="${cy}" x2="${pr[0]}" y2="${cy}" stroke="#E08A00" stroke-dasharray="4 4"/>`+compass(pr[0],pr[1],Math.atan2((s.I>=0?-1:1)*Bp-BE,0)*1,16).replace('#fff','#FFF7E6')+`<text x="${(cx+pr[0])/2}" y="${cy+30}" text-anchor="middle" font-size="11" font-family="JetBrains Mono" fill="#E08A00">r = ${fmt(s.r,1)} cm</text>`;
        g+=`<circle cx="${cx}" cy="${cy}" r="18" fill="#13111F"/><circle cx="${cx}" cy="${cy}" r="14" fill="#B87333"/>`+(s.I>0?`<circle cx="${cx}" cy="${cy}" r="4" fill="#fff"/>`:s.I<0?`<path d="M${cx-7} ${cy-7} L${cx+7} ${cy+7} M${cx+7} ${cy-7} L${cx-7} ${cy+7}" stroke="#fff" stroke-width="2.6"/>`:'');
        g+=`<g transform="translate(600 40)"><path d="M0 22 V-10" stroke="#767888" stroke-width="2"/><path d="M-5 -4 L0 -12 L5 -4" fill="none" stroke="#767888" stroke-width="2"/><text y="38" text-anchor="middle" font-size="10" fill="#767888">Norte</text></g>`;
        k=[['Campo do fio em r',LM.eng(Bp,'T'),'','#1B52D7','B = µ₀·I / (2π·r)'],['Comparação c/ Terra',fmt(Bp/50e-6,2),'×','#E08A00','B_Terra ≈ 50 µT'],['Corrente',fmt(Math.abs(s.I),0),'A','#ef4444',s.I>0?'⊙ saindo da tela':s.I<0?'⊗ entrando na tela':'sem corrente'],['Sentido do campo',s.I>0?'Anti-horário':s.I<0?'Horário':'—','','#0F9F62','visto de cima']];
      }
      if(s.tab==='sol'){
        const L=LM.clamp(s.Ls*16,60,460), x0=320-L/2, x1=320+L/2, cy=190, turns=LM.clamp(Math.round(s.N/20),4,40), B=MU0*s.N*s.Is/(s.Ls/100), on=Math.abs(s.Is)>0.01, nRight=s.Is>0;
        for(let i=0;i<5;i++){ const yy=150+i*20; g+=`<path d="M${x0-130} ${yy} H${x1+130}" stroke="#1B52D7" stroke-width="1.6" stroke-opacity="${on?.6:.1}" fill="none" ${on?`stroke-dasharray="8 8"`:''}>${on?`<animate attributeName="stroke-dashoffset" from="${nRight?16:0}" to="${nRight?0:16}" dur="${(1.2/LM.clamp(Math.abs(B)/0.01,0.2,3)).toFixed(2)}s" repeatCount="indefinite"/>`:''}</path>`; }
        if(on) [0,1].forEach(side=>{ const sg=side?1:-1; [60,100].forEach(h=>{ g+=`<path d="M${x1+20} ${cy} C ${x1+140} ${cy+sg*h}, ${x0-140} ${cy+sg*h}, ${x0-20} ${cy}" fill="none" stroke="#1B52D7" stroke-opacity=".3" stroke-width="1.4"/>`; }); });
        g+=`<rect x="${x0}" y="140" width="${L}" height="100" rx="8" fill="#9aa6bd" fill-opacity=".25" stroke="#9aa6bd"/>`;
        for(let i=0;i<turns;i++){ const x=x0+8+i*(L-16)/(turns-1||1); g+=`<ellipse cx="${x}" cy="${cy}" rx="5" ry="58" fill="none" stroke="#B87333" stroke-width="3.2"/>`; }
        if(on){ g+=`<text x="${nRight?x1+22:x0-22}" y="${cy+8}" text-anchor="middle" font-size="22" font-weight="800" fill="#ef4444">N</text><text x="${nRight?x0-22:x1+22}" y="${cy+8}" text-anchor="middle" font-size="22" font-weight="800" fill="#2563EB">S</text>`; }
        g+=compass(x1+80,cy,on?(nRight?0:Math.PI):-Math.PI/2,16)+compass(x0-80,cy,on?(nRight?0:Math.PI):-Math.PI/2,16);
        g+=`<path d="M${x0} 250 V300 H250 M${x1} 250 V300 H390" stroke="#13111F" stroke-width="2" fill="none"/><rect x="250" y="286" width="140" height="28" rx="6" fill="#fff" stroke="#13111F"/><text x="320" y="305" text-anchor="middle" font-size="12" font-family="JetBrains Mono">${fmt(s.Is,1)} A</text>`;
        k=[['Campo no interior',LM.eng(Math.abs(B),'T'),'','#1B52D7','B = µ₀·N·I / L'],['Espiras por metro',fmt(s.N/(s.Ls/100),0),'esp/m','#767888','n = N / L'],['Com núcleo de ferro',LM.eng(Math.abs(B)*1000,'T'),'','#E08A00','µr ≈ 1000 (até saturar)'],['Polo norte',on?(nRight?'Direita':'Esquerda'):'—','','#ef4444','regra da mão direita']];
      }
      if(s.tab==='forca'){
        const th=s.th*Math.PI/180, F=s.Bf*s.If*s.Lf*Math.sin(th), cx=320, cy=190;
        g+=`<rect x="70" y="60" width="120" height="260" rx="10" fill="#ef4444"/><text x="130" y="200" text-anchor="middle" font-size="34" font-weight="800" fill="#fff">N</text><rect x="450" y="60" width="120" height="260" rx="10" fill="#2563EB"/><text x="510" y="200" text-anchor="middle" font-size="34" font-weight="800" fill="#fff">S</text>`;
        for(let y=80;y<=300;y+=30) g+=`<path d="M190 ${y} H450" stroke="#1B52D7" stroke-opacity="${.15+s.Bf/1.5*.5}" stroke-width="1.5" marker-end="url(#gB)"/>`;
        const lx=Math.cos(th)*120, ly=-Math.sin(th)*120;
        g+=`<line x1="${cx-lx}" y1="${cy-ly}" x2="${cx+lx}" y2="${cy+ly}" stroke="#B87333" stroke-width="10" stroke-linecap="round"/>`;
        if(s.If) g+=`<path d="M${cx-lx*.6} ${cy-ly*.6} L${cx+lx*.6} ${cy+ly*.6}" stroke="#fff" stroke-width="2.4" stroke-dasharray="2 12" stroke-linecap="round"><animate attributeName="stroke-dashoffset" from="${s.If>0?28:0}" to="${s.If>0?0:28}" dur=".8s" repeatCount="indefinite"/></path><path d="M-8 -7 L6 0 L-8 7" transform="translate(${cx+lx*.85} ${cy+ly*.85}) rotate(${(s.If>0?-s.th:180-s.th)})" fill="none" stroke="#13111F" stroke-width="2.6"/>`;
        const up=F<0; /* F = I·L × B: com B → e I no plano, F aponta para dentro (⊗) quando I·sen θ > 0 */ const fm=LM.clamp(Math.abs(F)/1.5,0,1)*110;
        if(Math.abs(F)>1e-4) g+=`<circle cx="${cx}" cy="${cy}" r="22" fill="#fff" stroke="#0F9F62" stroke-width="3"/>${up?`<circle cx="${cx}" cy="${cy}" r="6" fill="#0F9F62"/>`:`<path d="M${cx-9} ${cy-9} L${cx+9} ${cy+9} M${cx+9} ${cy-9} L${cx-9} ${cy+9}" stroke="#0F9F62" stroke-width="3"/>`}<text x="${cx}" y="${cy+50}" text-anchor="middle" font-size="12" font-family="JetBrains Mono" fill="#0F9F62" font-weight="700">F ${up?'⊙ saindo da tela':'⊗ entrando na tela'}</text>`;
        g+=`<text x="320" y="350" text-anchor="middle" font-size="11" fill="#767888">B: de N para S (→) · condutor no plano da tela</text>`;
        k=[['Força magnética',LM.eng(Math.abs(F),'N'),'','#0F9F62','F = B·I·L·sen θ'],['sen θ',fmt(Math.sin(th),3),'','#767888',s.th===90?'máxima: I ⟂ B':s.th%180===0?'nula: I ∥ B':''],['Campo B',fmt(s.Bf,2),'T','#1B52D7',''],['Corrente',fmt(Math.abs(s.If),1),'A','#ef4444','']];
      }
      $('#gSvg').innerHTML=`<svg viewBox="0 0 640 380" style="width:100%"><defs><marker id="gB" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10z" fill="#1B52D7" fill-opacity=".6"/></marker></defs>${g}</svg>`;
      $('#gK').innerHTML=E_.kpis(k);
    }
    /* ---------- indução: animação contínua ---------- */
    function induction(){
      const xc=400, H=380; let mx=120, last=performance.now(), lastPhi=0, emf=0, hist=Array(160).fill(0), auto=false, drag=false, t0=0, peak=0;
      const phiMax=0.1*4e-4; // B·A
      const phi=x=>phiMax/(1+Math.pow((x+60-xc)/55,2));
      $('#gSvg').innerHTML=`<svg viewBox="0 0 640 ${H}" style="width:100%;user-select:none">
        <g id="iCoil">${Array.from({length:12},(_,i)=>`<ellipse cx="${340+i*11}" cy="150" rx="8" ry="54" fill="none" stroke="#B87333" stroke-width="3.4" ${i<6?'':''}/>`).join('')}</g>
        <path d="M340 204 V250 H250 V290 M461 204 V250 H520 V290" stroke="#13111F" stroke-width="2" fill="none"/>
        <g id="iMag" style="cursor:grab"><rect x="0" y="128" width="60" height="44" rx="6" fill="#2563EB"/><rect x="60" y="128" width="60" height="44" rx="6" fill="#ef4444"/><text x="30" y="157" text-anchor="middle" fill="#fff" font-weight="800" font-size="18">S</text><text x="90" y="157" text-anchor="middle" fill="#fff" font-weight="800" font-size="18">N</text><rect x="-10" y="118" width="140" height="64" fill="transparent"/></g>
        <g transform="translate(385 330)"><path d="M-80 0 A80 80 0 0 1 80 0" fill="#fff" stroke="#13111F" stroke-width="2"/>${Array.from({length:11},(_,i)=>{ const a=(-90+i*18)*Math.PI/180; return `<line x1="${Math.sin(a)*70}" y1="${-Math.cos(a)*70}" x2="${Math.sin(a)*78}" y2="${-Math.cos(a)*78}" stroke="#13111F" stroke-width="${i===5?2.4:1.2}"/>`; }).join('')}<text y="-30" text-anchor="middle" font-size="10" fill="#767888">GALVANÔMETRO</text><line id="iNeedle" x1="0" y1="0" x2="0" y2="-70" stroke="#ef4444" stroke-width="2.6" stroke-linecap="round"/><circle r="5" fill="#13111F"/><text x="-74" y="16" font-size="10" fill="#767888">−</text><text x="70" y="16" font-size="10" fill="#767888">+</text></g>
        <g transform="translate(250 300)"><circle id="iLed1" r="9" fill="#e5e7eb" stroke="#9aa6bd"/><text y="26" text-anchor="middle" font-size="9" fill="#767888">LED +</text></g><g transform="translate(520 300)"><circle id="iLed2" r="9" fill="#e5e7eb" stroke="#9aa6bd"/><text y="26" text-anchor="middle" font-size="9" fill="#767888">LED −</text></g>
        <g transform="translate(20 20)"><rect width="250" height="80" rx="10" fill="#fff" stroke="#E3E8F2"/><text x="10" y="16" font-size="9" letter-spacing="1" fill="#767888">TENSÃO INDUZIDA × TEMPO</text><line x1="10" y1="48" x2="240" y2="48" stroke="#E3E8F2"/><path id="iTrace" fill="none" stroke="#1B52D7" stroke-width="2"/></g>
        <g transform="translate(560 30)" id="iAuto" style="cursor:pointer"><rect x="-50" y="-16" width="100" height="32" rx="16" fill="#fff" stroke="#0891B2"/><text id="iAutoT" y="5" text-anchor="middle" font-size="11.5" font-weight="600" fill="#0891B2">▶ Oscilar ímã</text></g>
      </svg>`;
      const svg=$('#gSvg svg'), mag=$('#iMag'), needle=$('#iNeedle'), trace=$('#iTrace');
      mag.addEventListener('pointerdown',e=>{ drag=true; auto=false; $('#iAutoT').textContent='▶ Oscilar ímã'; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
      svg.addEventListener('pointermove',e=>{ if(!drag) return; const r=svg.getBoundingClientRect(); mx=LM.clamp((e.clientX-r.left)/r.width*640-60,10,520); });
      svg.addEventListener('pointerup',()=>drag=false);
      $('#iAuto').onclick=()=>{ auto=!auto; t0=performance.now(); $('#iAutoT').textContent=auto?'❚❚ Parar':'▶ Oscilar ímã'; };
      lastPhi=phi(mx);
      const tick=t=>{
        if(!document.body.contains(svg)||s.tab!=='ind') return;
        const dt=Math.max(1,(t-last))/1000; last=t;
        if(auto) mx=270+190*Math.sin((t-t0)/1000*2.4);
        const ph=phi(mx), e=-s.Ni*(ph-lastPhi)/dt; lastPhi=ph; emf=emf*0.6+e*0.4;
        peak=Math.max(peak*0.995,Math.abs(emf));
        mag.setAttribute('transform',`translate(${mx} 0)`);
        const full=0.08; const ang=LM.clamp(emf/full,-1,1)*80;
        needle.setAttribute('transform',`rotate(${ang})`);
        $('#iLed1').setAttribute('fill',emf>0.01?`rgba(239,68,68,${LM.clamp(emf/full,0.2,1)})`:'#e5e7eb');
        $('#iLed2').setAttribute('fill',emf<-0.01?`rgba(37,99,235,${LM.clamp(-emf/full,0.2,1)})`:'#e5e7eb');
        hist.push(emf); hist.shift();
        trace.setAttribute('d','M'+hist.map((v,i)=>`${10+i*230/159} ${48-LM.clamp(v/full,-1,1)*28}`).join(' L'));
        if(!(Math.round(t/120)%2)) $('#gK').innerHTML=E_.kpis([['Tensão induzida',fmt(emf*1000,1),'mV','#1B52D7','ε = −N·ΔΦ/Δt'],['Fluxo na bobina',fmt(ph*1e6,1),'µWb','#E08A00','Φ = B·A·cos θ'],['Pico recente',fmt(peak*1000,0),'mV','#ef4444','mova mais rápido!'],['Espiras',fmt(s.Ni,0),'','#767888','ε ∝ N']]);
        raf=requestAnimationFrame(tick);
      };
      raf=requestAnimationFrame(tick);
    }
    E_.lesson($('#gL'),{title:'Eletromagnetismo: do ímã ao gerador', bib:['gus','boy'],
      teoria:`<p>Em 1820, Ørsted observou que uma corrente elétrica desvia a agulha de uma bússola: <b>toda corrente elétrica cria um campo magnético</b> ao seu redor. Em um fio retilíneo, as linhas de campo são circunferências concêntricas, e a intensidade diminui com a distância.</p>
        <p>Enrolando o fio em forma de bobina (<b>solenoide</b>), os campos das espiras se somam e o interior fica com um campo forte e uniforme. Com um núcleo de ferro, temos um <b>eletroímã</b> — base de relés, contatores, disjuntores e campainhas.</p>
        <p>Um condutor com corrente imerso em um campo magnético sofre uma <b>força magnética</b> perpendicular a ambos. Esse é o princípio dos <b>motores elétricos</b>.</p>
        <p>Em 1831, Faraday descobriu o caminho inverso: <b>a variação do fluxo magnético em uma espira induz uma tensão</b> (força eletromotriz). Lenz completou: a corrente induzida sempre se opõe à causa que a gerou. Geradores, alternadores e transformadores funcionam assim.</p>`,
      formulas:[['B = µ₀ · I / (2π · r)','Campo de um fio retilíneo','µ₀ = 4π × 10⁻⁷ T·m/A'],['B = µ₀ · N · I / L','Campo no interior do solenoide',''],['F = B · I · L · sen θ','Força sobre condutor','Regra da mão esquerda'],['F = q · v · B · sen θ','Força sobre carga em movimento','Força de Lorentz'],['Φ = B · A · cos θ','Fluxo magnético','weber (Wb)'],['ε = −N · ΔΦ / Δt','Lei de Faraday-Lenz','O sinal (−) expressa a Lei de Lenz']],
      lab:{steps:['Experiência de Ørsted: posicione uma bússola sob um fio esticado na direção norte-sul e ligue a corrente por instantes. Observe o desvio e inverta a corrente.','Enrole 50 espiras de fio esmaltado em um prego e ligue a uma pilha: verifique quantos clipes o eletroímã levanta. Repita com 100 espiras.','Ligue uma bobina a um galvanômetro (ou multímetro na menor escala de mV). Introduza e retire um ímã, variando a velocidade.','Observe que o ponteiro só se move com o ímã em movimento e que o sentido inverte ao retirar o ímã ou ao trocar o polo.','Relacione a amplitude da tensão com o número de espiras e com a velocidade.'],
        mat:['Bússola','Fio de cobre esmaltado','Prego de ferro e clipes','Ímãs de barra','Galvanômetro ou multímetro','Pilhas 1,5 V'],
        seg:['Correntes altas em fios finos aquecem rapidamente: ligue o circuito apenas por alguns segundos.','Mantenha ímãs de neodímio longe de cartões, celulares e marca-passos.']},
      ex(){ const t=E_.pick(['fio','fara']);
        if(t==='fio'){ const I=E_.rnd(2,20), r=E_.pick([1,2,5,10]); const B=MU0*I/(2*Math.PI*r/100)*1e6; return {q:`Qual a intensidade do campo magnético a <b>${r} cm</b> de um fio longo percorrido por <b>${I} A</b>? (em µT)`,ans:B,unit:'µT',dec:1,tol:0.03,sol:`B = µ₀·I/(2π·r) = 4π×10⁻⁷ × ${I} / (2π × ${r/100})<br>B = 2×10⁻⁷ × ${I} / ${r/100} = ${fmt(B,1)} µT`}; }
        const N=E_.pick([100,200,500]), dphi=E_.pick([2,4,5,8]), dt=E_.pick([0.1,0.2,0.5]); const e=N*dphi*1e-3/dt;
        return {q:`O fluxo em uma bobina de <b>${N} espiras</b> varia <b>${dphi} mWb</b> em <b>${fmt(dt,1)} s</b>. Qual o módulo da tensão induzida?`,ans:e,unit:'V',dec:2,sol:`|ε| = N·ΔΦ/Δt = ${N} × ${dphi}×10⁻³ / ${fmt(dt,1)} = ${fmt(e,2)} V`}; }
    });
    setup();
  }
});
})();
