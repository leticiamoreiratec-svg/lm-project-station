/* Eletricidade · Eletrostática — Lei de Coulomb, campo elétrico e potencial */
(function(){
const {$,$$,fmt,num} = LM; const E_=LM.edu;
const K=8.99e9, PX=100; // 100 px = 1 m
LM.register({
  id:'eletrostatica', category:'eletricidade', norm:'F = k·q₁·q₂ / d²',
  title:'Eletrostática: Coulomb e Campo Elétrico', short:'Eletrostática',
  desc:'Arraste cargas elétricas e veja as forças de Coulomb, o mapa do campo elétrico e o potencial em qualquer ponto do espaço.',
  lead:'Posicione as cargas com o mouse, altere sinal e intensidade e acompanhe as forças de atração e repulsão. A sonda de prova mede o campo e o potencial onde você quiser.',
  keywords:'eletrostatica coulomb campo eletrico potencial carga eletrizacao forca eletrica diferenca de potencial',
  art:`<svg viewBox="0 0 320 170">${Array.from({length:7},(_,i)=>`<path d="M110 85 Q160 ${20+i*22} 210 85" fill="none" stroke="#6f9bff" stroke-opacity=".5" stroke-width="1.5"/>`).join('')}<circle cx="110" cy="85" r="18" fill="#ef4444"/><text x="110" y="92" text-anchor="middle" fill="#fff" font-size="20" font-weight="700">+</text><circle cx="210" cy="85" r="18" fill="#2563EB"/><text x="210" y="91" text-anchor="middle" fill="#fff" font-size="22" font-weight="700">−</text></svg>`,
  render(root){
    const s=Object.assign({q:[[180,190,5],[460,190,-5],[320,80,0]],probe:[320,300],grid:true},LM.store.get('estat',{}));
    root.innerHTML=LM.toolHeader(this)+E_.ref('lab',['Eletrização','Força elétrica','Campo elétrico','Diferença de potencial'])+`
    <div class="layout-edu mt"><div class="stack">
      <div class="panel edu-stage"><div class="stage-tag">Arraste as cargas e a sonda de prova ◎</div><div class="stage-tools"><button class="edu-btn" id="eG">Mapa de campo</button></div><div id="eSvg" style="touch-action:none"></div></div>
      <div class="kpis k4" id="eK"></div>
    </div><div class="stack sticky">
      <div class="panel"><div class="panel-title"><h3><span class="num">01</span>Cargas</h3><small>µC · 0 = ausente</small></div><div id="eQ"></div></div>
      <div class="panel"><div class="panel-title"><h3>Forças resultantes</h3></div><div id="eF" class="list-kv mono" style="font-size:12.5px"></div></div>
    </div></div><div id="eL" class="mt"></div>`;
    const QC=['#E11D48','#2563EB','#7C3AED'];
    $('#eQ').innerHTML=s.q.map((q,i)=>LM.range('q'+i,`<b style="color:${QC[i]}">q${i+1}</b>`,q[2],-10,10,1,' µC')).join('');
    LM.initRanges(root);
    s.q.forEach((q,i)=>$('#q'+i).addEventListener('input',e=>{ q[2]=num(e.target.value); $('#q'+i+'V').textContent=q[2]+' µC'; draw(); }));
    $('#eG').onclick=()=>{ s.grid=!s.grid; draw(); };
    const act=()=>s.q.filter(q=>q[2]!==0);
    function field(x,y){ let ex=0,ey=0,v=0; for(const q of act()){ const dx=(x-q[0])/PX, dy=(y-q[1])/PX, r2=dx*dx+dy*dy, r=Math.sqrt(r2); if(r<0.05) continue; const e=K*q[2]*1e-6/r2; ex+=e*dx/r; ey+=e*dy/r; v+=K*q[2]*1e-6/r; } return [ex,ey,v]; }
    function draw(){
      LM.store.set('estat',s);
      $('#eG').classList.toggle('on',s.grid);
      const W=640,H=380; let g='';
      if(s.grid){
        for(let y=20;y<H;y+=30) for(let x=20;x<W;x+=30){ const [ex,ey]=field(x,y), m=Math.hypot(ex,ey); if(!m) continue; const L=11, a=Math.atan2(ey,ex), op=LM.clamp(Math.log10(m)/7-0.25,0.06,0.9);
          g+=`<g transform="translate(${x} ${y}) rotate(${a*180/Math.PI})" opacity="${op.toFixed(2)}"><line x1="${-L/2}" y1="0" x2="${L/2}" y2="0" stroke="#1B52D7" stroke-width="1.4"/><path d="M${L/2-4} -3 L${L/2} 0 L${L/2-4} 3" fill="none" stroke="#1B52D7" stroke-width="1.4"/></g>`; }
      }
      // forças entre cargas
      const F=s.q.map((q,i)=>{ if(!q[2]) return null; let fx=0,fy=0; s.q.forEach((o,j)=>{ if(i===j||!o[2]) return; const dx=(q[0]-o[0])/PX, dy=(q[1]-o[1])/PX, r2=dx*dx+dy*dy, r=Math.sqrt(r2); const f=K*q[2]*o[2]*1e-12/r2; fx+=f*dx/r; fy+=f*dy/r; }); return [fx,fy]; });
      const fmax=Math.max(1e-9,...F.filter(Boolean).map(f=>Math.hypot(...f)));
      s.q.forEach((q,i)=>{ const f=F[i]; if(!f) return; const m=Math.hypot(...f); if(m<1e-12) return; const L=20+70*m/fmax; g+=`<line x1="${q[0]}" y1="${q[1]}" x2="${q[0]+f[0]/m*L}" y2="${q[1]+f[1]/m*L}" stroke="${QC[i]}" stroke-width="3.5" marker-end="url(#eA${i})" opacity=".85"/>`; });
      // linha de distância entre q1 e q2
      if(s.q[0][2]&&s.q[1][2]){ const d=Math.hypot(s.q[0][0]-s.q[1][0],s.q[0][1]-s.q[1][1])/PX; g+=`<line x1="${s.q[0][0]}" y1="${s.q[0][1]}" x2="${s.q[1][0]}" y2="${s.q[1][1]}" stroke="#9aa6bd" stroke-dasharray="4 5"/><text x="${(s.q[0][0]+s.q[1][0])/2}" y="${(s.q[0][1]+s.q[1][1])/2-10}" text-anchor="middle" font-size="11" font-family="JetBrains Mono" fill="#767888">d = ${fmt(d,2)} m</text>`; }
      s.q.forEach((q,i)=>{ if(!q[2]) return; const r=14+Math.abs(q[2])*1.4; g+=`<g data-q="${i}" style="cursor:grab"><circle cx="${q[0]}" cy="${q[1]}" r="${r+10}" fill="${q[2]>0?'#ef4444':'#2563EB'}" opacity=".12"/><circle cx="${q[0]}" cy="${q[1]}" r="${r}" fill="${q[2]>0?'#ef4444':'#2563EB'}" stroke="#fff" stroke-width="3"/><text x="${q[0]}" y="${q[1]+7}" text-anchor="middle" font-size="22" font-weight="700" fill="#fff" pointer-events="none">${q[2]>0?'+':'−'}</text><text x="${q[0]}" y="${q[1]+r+18}" text-anchor="middle" font-size="11" font-family="JetBrains Mono" fill="${QC[i]}" font-weight="700" pointer-events="none">q${i+1} = ${q[2]} µC</text></g>`; });
      const [px,py]=s.probe, [ex,ey,v]=field(px,py), em=Math.hypot(ex,ey);
      if(em>0){ const L=46; g+=`<line x1="${px}" y1="${py}" x2="${px+ex/em*L}" y2="${py+ey/em*L}" stroke="#0F9F62" stroke-width="3" marker-end="url(#eAp)"/>`; }
      g+=`<g data-q="p" style="cursor:grab"><circle cx="${px}" cy="${py}" r="16" fill="#fff" stroke="#0F9F62" stroke-width="2.5"/><circle cx="${px}" cy="${py}" r="4" fill="#0F9F62"/></g><text x="${px+20}" y="${py-14}" font-size="10.5" font-family="JetBrains Mono" fill="#0F9F62">P</text>`;
      $('#eSvg').innerHTML=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;user-select:none"><defs>${QC.map((c,i)=>`<marker id="eA${i}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10z" fill="${c}"/></marker>`).join('')}<marker id="eAp" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10z" fill="#0F9F62"/></marker></defs>
        <rect x="0" y="0" width="${W}" height="${H}" fill="transparent"/>${g}
        <g transform="translate(16 ${H-18})"><line x1="0" y1="0" x2="${PX}" y2="0" stroke="#767888" stroke-width="2"/><line x1="0" y1="-4" x2="0" y2="4" stroke="#767888" stroke-width="2"/><line x1="${PX}" y1="-4" x2="${PX}" y2="4" stroke="#767888" stroke-width="2"/><text x="${PX/2}" y="-8" text-anchor="middle" font-size="10" fill="#767888">1 m</text></g></svg>`;
      const F12 = s.q[0][2]&&s.q[1][2] ? K*Math.abs(s.q[0][2]*s.q[1][2])*1e-12/Math.pow(Math.hypot(s.q[0][0]-s.q[1][0],s.q[0][1]-s.q[1][1])/PX,2) : 0;
      $('#eK').innerHTML=E_.kpis([['Força entre q1 e q2',LM.eng(F12,'N'),'','#E11D48',s.q[0][2]*s.q[1][2]>0?'Repulsão (sinais iguais)':s.q[0][2]*s.q[1][2]<0?'Atração (sinais opostos)':'—'],['Campo em P',LM.eng(em,'N/C'),'','#0F9F62','E = Σ k·q/d²'],['Potencial em P',LM.eng(v,'V'),'','#1B52D7','V = Σ k·q/d'],['Força em 1 µC em P',LM.eng(em*1e-6,'N'),'','#767888','F = q·E']]);
      $('#eF').innerHTML=s.q.map((q,i)=>F[i]?`<div><span style="color:${QC[i]}">q${i+1}</span><span>${LM.eng(Math.hypot(...F[i]),'N')} · ${fmt((Math.atan2(-F[i][1],F[i][0])*180/Math.PI+360)%360,0)}°</span></div>`:'').join('')||'<div><span class="muted">Ative pelo menos duas cargas</span></div>';
    }
    let drag=null, raf=0; const host=$('#eSvg');
    host.addEventListener('pointerdown',e=>{ const g=e.target.closest('[data-q]'); if(!g) return; drag=g.dataset.q; host.setPointerCapture(e.pointerId); e.preventDefault(); });
    host.addEventListener('pointermove',e=>{ if(drag==null) return; const r=host.getBoundingClientRect(), x=LM.clamp((e.clientX-r.left)/r.width*640,20,620), y=LM.clamp((e.clientY-r.top)/r.height*380,20,360);
      if(drag==='p') s.probe=[x,y]; else { s.q[+drag][0]=x; s.q[+drag][1]=y; } cancelAnimationFrame(raf); raf=requestAnimationFrame(draw); });
    const end=()=>{ drag=null; }; host.addEventListener('pointerup',end); host.addEventListener('pointercancel',end);
    E_.lesson($('#eL'),{title:'Carga, força e campo elétrico', bib:['gus','boy'],
      teoria:`<p>A matéria é formada por prótons (carga positiva), elétrons (carga negativa) e nêutrons. Um corpo está <b>eletrizado</b> quando tem excesso ou falta de elétrons. Os processos de eletrização são: <b>atrito</b> (os corpos ficam com cargas de sinais opostos), <b>contato</b> (mesmo sinal) e <b>indução</b> (aproximação de um corpo carregado, sem contato).</p>
        <p>A <b>Lei de Coulomb</b> diz que a força entre duas cargas puntiformes é proporcional ao produto das cargas e inversamente proporcional ao quadrado da distância. Cargas de mesmo sinal se repelem; de sinais opostos, se atraem. Dobrar a distância reduz a força a um quarto.</p>
        <p>O <b>campo elétrico</b> é a região em torno de uma carga onde outra carga sofre força. Seu sentido é de afastamento das cargas positivas e de aproximação das negativas. O <b>potencial elétrico</b> é a energia por unidade de carga em um ponto; a <b>diferença de potencial (ddp)</b> entre dois pontos é a tensão elétrica que “empurra” as cargas nos circuitos.</p>`,
      formulas:[['F = k · |q₁·q₂| / d²','Lei de Coulomb','k = 8,99 × 10⁹ N·m²/C²'],['E = F / q = k · |Q| / d²','Campo elétrico','N/C ou V/m'],['V = k · Q / d','Potencial elétrico','volts (V)'],['U = V_A − V_B','Diferença de potencial',''],['τ = q · U','Trabalho da força elétrica','joules (J)'],['Q = n · e','Quantização da carga','e = 1,6 × 10⁻¹⁹ C']],
      lab:{steps:['Atrite um canudo plástico em papel-toalha e aproxime-o de pedacinhos de papel: observe a atração por indução.','Use um eletroscópio de folhas: aproxime o canudo carregado da esfera e observe as folhas se afastarem.','Toque a esfera com o canudo (eletrização por contato) e afaste — as folhas permanecem abertas.','Com um gerador de Van de Graaff, observe a repulsão entre fitas de papel presas à cúpula.','Discuta: por que em dias úmidos os experimentos funcionam pior?'],
        mat:['Canudos plásticos e papel-toalha','Eletroscópio de folhas','Gerador de Van de Graaff','Bastão de vidro e seda'],
        seg:['Pessoas com marca-passo não devem se aproximar do gerador de Van de Graaff.','Descarregue a cúpula com a esfera de descarga antes de tocá-la.']},
      ex(){ const q1=E_.rnd(1,9), q2=E_.rnd(1,9), d=E_.pick([0.1,0.2,0.3,0.5,1]); const F=K*q1*q2*1e-12/(d*d);
        return {q:`Duas cargas de <b>${q1} µC</b> e <b>${q2} µC</b> estão separadas por <b>${fmt(d,1)} m</b> no vácuo. Qual a intensidade da força elétrica entre elas (em newtons)?`,ans:F,unit:'N',dec:3,tol:0.03,sol:`F = k·q₁·q₂/d² = 8,99×10⁹ × ${q1}×10⁻⁶ × ${q2}×10⁻⁶ / ${fmt(d,1)}²<br>F = ${fmt(F,3)} N`}; }
    });
    draw();
  }
});
})();
