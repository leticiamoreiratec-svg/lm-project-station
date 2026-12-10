/* Eletricidade · Corrente alternada — sinais senoidais, fasores e osciloscópio */
(function(){
const {$,$$,fmt,num} = LM; const E_=LM.edu;
const SEQ=[0.1,0.2,0.5,1,2,5,10,20,50,100,200,500];
LM.register({
  id:'corrente-alternada', category:'eletricidade', norm:'v(t) = Vp·sen(ωt + θ)',
  title:'Corrente Alternada: Sinais e Fasores', short:'Corrente alternada',
  desc:'Osciloscópio virtual sincronizado com um fasor girante. Valor de pico, pico a pico, eficaz e médio, período, frequência e defasagem entre dois sinais.',
  lead:'Veja o fasor girar e “desenhar” a senoide na tela do osciloscópio. Ajuste tensão, frequência e defasagem e leia as medidas como no laboratório.',
  keywords:'corrente alternada senoide fasor valor eficaz rms pico frequencia periodo defasagem osciloscopio 60 hz',
  art:`<svg viewBox="0 0 320 170"><circle cx="70" cy="85" r="45" fill="none" stroke="#C0C7D3" stroke-width="1.5"/><line x1="70" y1="85" x2="102" y2="53" stroke="#22d3ee" stroke-width="3"/><path d="M130 85 ${Array.from({length:60},(_,i)=>`L${130+i*3} ${85-45*Math.sin(i/60*2*Math.PI*1.5+Math.PI/4)}`).join(' ')}" fill="none" stroke="#22d3ee" stroke-width="3"/><line x1="102" y1="53" x2="130" y2="53" stroke="#fff" stroke-opacity=".4" stroke-dasharray="3 3"/></svg>`,
  render(root){
    const s=Object.assign({V:127,f:60,ph:-30,k2:0.6,ch2:true,play:true},LM.store.get('ca',{}));
    root.innerHTML=LM.toolHeader(this)+E_.ref('elet',['Características de sinais alternados','Medições em corrente alternada'])+`
    <div class="layout-edu mt"><div class="stack">
      <div class="panel edu-stage"><div class="stage-tag">Fasor girante × osciloscópio (câmera lenta)</div><div class="stage-tools"><button class="edu-btn" id="cPlay"></button></div><div id="caSvg"></div></div>
      <div class="kpis k4" id="caK"></div>
      <div class="panel"><div class="panel-title"><h3>Leitura do osciloscópio</h3><small>como medir na tela</small></div><div id="caScope" class="list-kv" style="font-size:13px"></div></div>
    </div><div class="stack sticky">
      <div class="panel"><div class="panel-title"><h3><span class="num">01</span>Canal 1 · tensão</h3></div>
        <div class="row" style="gap:6px;margin-bottom:10px">${[127,220,380].map(v=>`<button class="edu-btn" data-v="${v}">${v} V</button>`).join('')}</div>
        ${LM.range('V','Valor eficaz (Vef)',s.V,1,400,1,' V')}${LM.range('f','Frequência',s.f,1,120,1,' Hz')}</div>
      <div class="panel"><div class="panel-title"><h3><span class="num">02</span>Canal 2 · corrente</h3><label class="switch"><input type="checkbox" id="ch2" ${s.ch2?'checked':''}><span class="track"></span>Exibir</label></div>
        ${LM.range('ph','Defasagem θ (i em relação a v)',s.ph,-180,180,5,'°')}${LM.range('k2','Amplitude relativa',s.k2,0.1,1,0.05,'')}
        <div class="muted" style="font-size:12px">θ &lt; 0: corrente <b>atrasada</b> (carga indutiva) · θ &gt; 0: <b>adiantada</b> (capacitiva).</div></div>
    </div></div><div id="caL" class="mt"></div>`;
    LM.initRanges(root);
    ['V','f','ph','k2'].forEach(k=>$('#'+k).addEventListener('input',e=>{ s[k]=num(e.target.value); $('#'+k+'V').textContent=fmt(s[k],k==='k2'?2:0)+({V:' V',f:' Hz',ph:'°',k2:''}[k]); build(); }));
    $$('[data-v]',root).forEach(b=>b.onclick=()=>{ s.V=+b.dataset.v; $('#V').value=s.V; $('#VV').textContent=s.V+' V'; LM.paintRange($('#V')); build(); });
    $('#ch2').onchange=e=>{ s.ch2=e.target.checked; build(); };
    $('#cPlay').onclick=()=>{ s.play=!s.play; $('#cPlay').textContent=s.play?'❚❚ Pausar':'▶ Animar'; };
    $('#cPlay').textContent=s.play?'❚❚ Pausar':'▶ Animar';
    let ang=0, last=0, raf=0, geo={};
    function build(){
      LM.store.set('ca',s);
      const Vp=s.V*Math.SQRT2, T=1/s.f, vdiv=SEQ.find(v=>v*3.6>=Vp)||500, tdiv=T*2/10;
      const divY=27, cx=118, cy=175, R=4*divY, sx=262, sw=360, sy=175, H=360;
      geo={cx,cy,R,sx,sw,sy,divY,Vp,vdiv};
      const wy=(v)=>sy-v/vdiv*divY;
      const wave=(amp,th)=>Array.from({length:201},(_,i)=>{ const u=i/200*4*Math.PI; return `${i?'L':'M'}${(sx+sw*i/200).toFixed(1)} ${wy(amp*Math.sin(u+th)).toFixed(1)}`; }).join(' ');
      const thr=s.ph*Math.PI/180;
      let grid=''; for(let i=0;i<=10;i++) grid+=`<line x1="${sx+i*sw/10}" y1="${sy-4*divY}" x2="${sx+i*sw/10}" y2="${sy+4*divY}" stroke="${i===5?'#9fb8ab':'#d4e2da'}"/>`; for(let j=-4;j<=4;j++) grid+=`<line x1="${sx}" y1="${sy+j*divY}" x2="${sx+sw}" y2="${sy+j*divY}" stroke="${j===0?'#9fb8ab':'#d4e2da'}"/>`;
      $('#caSvg').innerHTML=`<svg viewBox="0 0 640 ${H}" style="width:100%">
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff" stroke="#C0C7D3"/><line x1="${cx-R-8}" y1="${cy}" x2="${cx+R+8}" y2="${cy}" stroke="#C0C7D3"/><line x1="${cx}" y1="${cy-R-8}" x2="${cx}" y2="${cy+R+8}" stroke="#C0C7D3"/>
        <text x="${cx}" y="${cy+R+28}" text-anchor="middle" font-size="10.5" fill="#767888">ω = 2πf = ${fmt(2*Math.PI*s.f,1)} rad/s</text>
        <rect x="${sx-10}" y="${sy-4*divY-10}" width="${sw+20}" height="${8*divY+20}" rx="10" fill="#F4FAF6" stroke="#cfe0d6"/>${grid}
        <path d="${wave(Vp,0)}" fill="none" stroke="#1B52D7" stroke-width="2.4"/>
        ${s.ch2?`<path d="${wave(Vp*s.k2,thr)}" fill="none" stroke="#E08A00" stroke-width="2.2"/>`:''}
        <line x1="${sx}" y1="${wy(Vp)}" x2="${sx+sw}" y2="${wy(Vp)}" stroke="#1B52D7" stroke-opacity=".35" stroke-dasharray="3 4"/><line x1="${sx}" y1="${wy(Vp/Math.SQRT2)}" x2="${sx+sw}" y2="${wy(Vp/Math.SQRT2)}" stroke="#0F9F62" stroke-opacity=".6" stroke-dasharray="6 4"/><text x="${sx+sw-4}" y="${wy(Vp/Math.SQRT2)-4}" text-anchor="end" font-size="10" fill="#0F9F62" font-family="JetBrains Mono">Vef</text>
        <text x="${sx+4}" y="${wy(Vp)-5}" font-size="10" fill="#1B52D7" font-family="JetBrains Mono">Vp</text>
        <path d="M${sx} ${sy+4*divY+18} h${sw/2}" stroke="#13111F" stroke-width="1.2" marker-start="url(#caA)" marker-end="url(#caA)"/><text x="${sx+sw/4}" y="${sy+4*divY+32}" text-anchor="middle" font-size="10.5" font-family="JetBrains Mono" fill="#13111F">T = ${LM.eng(T,'s')}</text>
        <text x="${sx+sw}" y="${sy-4*divY-16}" text-anchor="end" font-size="10.5" font-family="JetBrains Mono" fill="#767888">CH1 ${vdiv} V/div · ${LM.eng(tdiv,'s')}/div</text>
        <defs><marker id="caA" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#13111F"/></marker></defs>
        <line id="caP2" stroke="#E08A00" stroke-width="3" stroke-linecap="round" ${s.ch2?'':'display="none"'}/><line id="caP1" stroke="#1B52D7" stroke-width="3.6" stroke-linecap="round"/>
        <line id="caProj" stroke="#1B52D7" stroke-dasharray="3 4" stroke-opacity=".6"/><line id="caCur" stroke="#13111F" stroke-opacity=".25"/>
        <circle id="caD1" r="5.5" fill="#1B52D7" stroke="#fff" stroke-width="2"/><circle id="caD2" r="4.5" fill="#E08A00" stroke="#fff" stroke-width="2" ${s.ch2?'':'display="none"'}/>
        <text id="caInst" x="${cx}" y="${cy-R-16}" text-anchor="middle" font-size="11.5" font-family="JetBrains Mono" fill="#13111F"></text></svg>`;
      $('#caK').innerHTML=E_.kpis([['Valor de pico (Vp)',fmt(Vp,1),'V','#1B52D7','Vp = Vef · √2'],['Pico a pico (Vpp)',fmt(2*Vp,1),'V','#021C8B','Vpp = 2 · Vp'],['Valor médio (½ ciclo)',fmt(2*Vp/Math.PI,1),'V','#E08A00','Vmed = 2Vp / π'],['Período (T)',LM.eng(T,'s'),'','#0F9F62',`f = ${s.f} Hz`]]);
      const dt=Math.abs(s.ph)/360*T;
      $('#caScope').innerHTML=`<div><span>Amplitude: divisões do pico × V/div</span><span class="mono">${fmt(Vp/vdiv,2)} div × ${vdiv} V = ${fmt(Vp,1)} V</span></div><div><span>Período: divisões de um ciclo × tempo/div</span><span class="mono">5 div × ${LM.eng(tdiv,'s')} = ${LM.eng(T,'s')}</span></div>
        <div><span>Frequência: f = 1 / T</span><span class="mono">${fmt(s.f,0)} Hz</span></div>${s.ch2?`<div><span>Defasagem: θ = Δt / T × 360°</span><span class="mono">${LM.eng(dt,'s')} → ${fmt(Math.abs(s.ph),0)}° ${s.ph<0?'(atrasada)':s.ph>0?'(adiantada)':''}</span></div><div><span>Fator de potência (se v e i)</span><span class="mono">cos θ = ${fmt(Math.cos(thr),3)}</span></div>`:''}
        <div><span>Multímetro (true RMS) indicaria</span><span class="mono">${fmt(s.V,1)} V~</span></div>`;
      frame(0,true);
    }
    function frame(t,force){
      if(!document.body.contains(root)||!$('#caP1')) return;
      const dt=Math.min(0.05,(t-(last||t))/1000); last=t;
      if(s.play) ang=(ang+dt*2*Math.PI*0.35)%(4*Math.PI);
      const g=geo, thr=s.ph*Math.PI/180, R=g.R, Vp=g.Vp;
      const r1=Vp/g.vdiv*g.divY;
      const p1=[g.cx+Math.cos(ang)*r1, g.cy-Math.sin(ang)*r1], r2=r1*s.k2, p2=[g.cx+Math.cos(ang+thr)*r2, g.cy-Math.sin(ang+thr)*r2];
      const set=(id,a)=>{ const el=$('#'+id); for(const k in a) el.setAttribute(k,a[k]); };
      set('caP1',{x1:g.cx,y1:g.cy,x2:p1[0],y2:p1[1]}); set('caP2',{x1:g.cx,y1:g.cy,x2:p2[0],y2:p2[1]});
      const wx=g.sx+g.sw*(ang/(4*Math.PI)), w1=g.sy-Vp*Math.sin(ang)/g.vdiv*g.divY, w2=g.sy-Vp*s.k2*Math.sin(ang+thr)/g.vdiv*g.divY;
      set('caD1',{cx:wx,cy:w1}); set('caD2',{cx:wx,cy:w2}); set('caProj',{x1:p1[0],y1:p1[1],x2:wx,y2:w1}); set('caCur',{x1:wx,y1:g.sy-4*g.divY,x2:wx,y2:g.sy+4*g.divY});
      $('#caInst').textContent=`v(t) = ${fmt(Vp*Math.sin(ang),1)} V`;
      if(!force) raf=requestAnimationFrame(frame);
    }
    E_.lesson($('#caL'),{title:'Sinais alternados senoidais', bib:['boy','gus','rob'],
      teoria:`<p>Na <b>corrente alternada (CA)</b>, a tensão e a corrente invertem periodicamente de sentido. A forma de onda gerada pelas usinas é <b>senoidal</b>, porque resulta da rotação de espiras dentro de um campo magnético (Lei de Faraday). No Brasil, a frequência da rede é <b>60 Hz</b>: 60 ciclos por segundo, período de 16,67 ms.</p>
        <p>Um sinal senoidal é descrito por sua <b>amplitude (valor de pico)</b>, <b>frequência</b> e <b>ângulo de fase</b>. O <b>valor eficaz (RMS)</b> é o valor de tensão contínua que produziria o mesmo aquecimento em um resistor: Vef = Vp/√2. Quando dizemos que a tomada é de 127 V, estamos falando do valor eficaz — o pico é de quase 180 V!</p>
        <p>Um <b>fasor</b> é um vetor girante que representa a senoide: seu comprimento é a amplitude e sua projeção vertical é o valor instantâneo. Com fasores, somar e comparar senoides de mesma frequência vira geometria. A <b>defasagem</b> entre tensão e corrente revela o tipo de carga: resistiva (em fase), indutiva (corrente atrasada) ou capacitiva (corrente adiantada).</p>`,
      formulas:[['v(t) = Vp · sen(ωt + θ)','Valor instantâneo',''],['ω = 2π · f','Velocidade angular','rad/s'],['T = 1 / f','Período','60 Hz → 16,67 ms'],['Vef = Vp / √2 ≈ 0,707 · Vp','Valor eficaz (RMS)',''],['Vpp = 2 · Vp','Valor pico a pico',''],['Vmed = 2 · Vp / π ≈ 0,637 · Vp','Valor médio (meio ciclo)',''],['θ = (Δt / T) · 360°','Defasagem medida no osciloscópio','']],
      lab:{steps:['Ajuste o gerador de funções para uma senoide de 60 Hz e conecte ao CH1 do osciloscópio (ponta de prova ×1 ou ×10).','Ajuste V/div para que o sinal ocupe a maior parte da tela e TIME/div para ver 2 ciclos.','Meça o valor pico a pico contando divisões e calcule Vp e Vef. Compare com a leitura do multímetro em VAC.','Meça o período contando divisões horizontais e calcule a frequência.','Em um circuito RC, ligue CH2 sobre o resistor (imagem da corrente) e meça a defasagem Δt entre os canais.'],
        mat:['Gerador de funções','Osciloscópio de 2 canais','Pontas de prova','Multímetro true RMS','Resistor 1 kΩ e capacitor 1 µF'],
        seg:['Nunca conecte o osciloscópio diretamente à rede elétrica: use transformador isolador ou sonda diferencial.','O terra das pontas de prova é comum ao terra da tomada: dois “jacarés” em pontos diferentes causam curto.']},
      ex(){ const t=E_.pick(['vp','vef','T']); const V=E_.pick([127,220,24,12]), Vp=E_.pick([10,17,50,311]), f=E_.pick([50,60,400,1000]);
        if(t==='vp') return {q:`Qual o valor de pico de uma tensão senoidal de <b>${V} V</b> eficazes?`,ans:V*Math.SQRT2,unit:'V',dec:1,sol:`Vp = Vef × √2 = ${V} × 1,414 = ${fmt(V*Math.SQRT2,1)} V`};
        if(t==='vef') return {q:`Um osciloscópio mostra uma senoide com <b>${Vp} V</b> de pico. Qual o valor eficaz?`,ans:Vp/Math.SQRT2,unit:'V',dec:2,sol:`Vef = Vp / √2 = ${Vp} / 1,414 = ${fmt(Vp/Math.SQRT2,2)} V`};
        return {q:`Qual o período de um sinal de <b>${f} Hz</b>, em milissegundos?`,ans:1000/f,unit:'ms',dec:2,sol:`T = 1/f = 1/${f} = ${fmt(1000/f,2)} ms`}; }
    });
    build();
    const loop=t=>{ if(!document.body.contains(root)) return; frame(t,true); raf=requestAnimationFrame(loop); }; raf=requestAnimationFrame(loop);
  }
});
})();
