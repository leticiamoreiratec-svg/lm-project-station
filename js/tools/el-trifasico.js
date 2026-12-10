/* Eletricidade · Sistemas trifásicos — fasores, formas de onda, ligações estrela e triângulo */
(function(){
const {$,$$,fmt,num} = LM; const E_=LM.edu;
const PC=['#E11D48','#13111F','#1B52D7'], PN=['A','B','C'];
LM.register({
  id:'sistemas-trifasicos', category:'eletricidade', norm:'VL = √3 · Vf',
  title:'Sistemas Trifásicos', short:'Sistemas trifásicos',
  desc:'Três fasores girando a 120°, as formas de onda das fases, tensões de linha e de fase e o cálculo de correntes e potências em ligações estrela (Y) e triângulo (Δ).',
  lead:'Veja as três fases girando defasadas de 120° e entenda por que a tensão de linha é √3 vezes a de fase. Escolha a ligação da carga e compare correntes e potências.',
  keywords:'trifasico estrela triangulo delta tensao de linha tensao de fase raiz de 3 120 graus potencia trifasica sequencia de fases',
  art:`<svg viewBox="0 0 320 170"><circle cx="80" cy="85" r="50" fill="none" stroke="#C0C7D3" stroke-width="1.5"/>${[0,120,240].map((a,i)=>`<line x1="80" y1="85" x2="${80+50*Math.cos((a-90)*Math.PI/180)}" y2="${85+50*Math.sin((a-90)*Math.PI/180)}" stroke="${['#ff6b6b','#fff','#6f9bff'][i]}" stroke-width="3"/>`).join('')}${[0,120,240].map((a,i)=>`<path d="M150 85 ${Array.from({length:50},(_,k)=>`L${150+k*3} ${85-40*Math.sin(k/50*2*Math.PI*1.4-a*Math.PI/180)}`).join(' ')}" fill="none" stroke="${['#ff6b6b','#fff','#6f9bff'][i]}" stroke-width="2.2"/>`).join('')}</svg>`,
  render(root){
    const s=Object.assign({sys:'220/380',lig:'Y',Z:20,fp:0.85,vl:true,play:true},LM.store.get('tri3',{}));
    root.innerHTML=LM.toolHeader(this)+E_.ref('elet',['Sistemas trifásicos','Potência em CA'])+`
    <div class="layout-edu mt"><div class="stack">
      <div class="panel edu-stage"><div class="stage-tag">Sequência de fases ABC · 60 Hz (câmera lenta)</div><div class="stage-tools"><button class="edu-btn" id="tVL">Tensão de linha V<sub>AB</sub></button><button class="edu-btn" id="tPl"></button></div><div id="tSvg"></div></div>
      <div class="kpis k4" id="tK"></div>
      <div class="panel"><div class="panel-title"><h3>Ligação da carga</h3><small id="tLigT"></small></div><div id="tLig"></div></div>
    </div><div class="stack sticky">
      <div class="panel"><div class="panel-title"><h3><span class="num">01</span>Sistema</h3></div>
        <div class="seg" id="tSys" style="width:100%"><button data-s="127/220">127/220 V</button><button data-s="220/380">220/380 V</button></div>
        <div class="seg mt-s" id="tLg" style="width:100%"><button data-l="Y">Estrela (Y)</button><button data-l="D">Triângulo (Δ)</button></div></div>
      <div class="panel"><div class="panel-title"><h3><span class="num">02</span>Carga equilibrada</h3><small>por fase</small></div>${LM.range('Z','Impedância por fase |Z|',s.Z,2,100,1,' Ω')}${LM.range('fp','Fator de potência',s.fp,0.5,1,0.01,'')}</div>
      <div class="panel" id="tPw"></div>
    </div></div><div id="tL" class="mt"></div>`;
    LM.initRanges(root);
    ['Z','fp'].forEach(k=>$('#'+k).addEventListener('input',e=>{ s[k]=num(e.target.value); $('#'+k+'V').textContent=fmt(s[k],k==='fp'?2:0)+(k==='Z'?' Ω':''); calc(); }));
    $$('#tSys button').forEach(b=>b.onclick=()=>{ s.sys=b.dataset.s; calc(); });
    $$('#tLg button').forEach(b=>b.onclick=()=>{ s.lig=b.dataset.l; calc(); });
    $('#tVL').onclick=()=>{ s.vl=!s.vl; build(); };
    $('#tPl').onclick=()=>{ s.play=!s.play; $('#tPl').textContent=s.play?'❚❚ Pausar':'▶ Animar'; };
    $('#tPl').textContent=s.play?'❚❚ Pausar':'▶ Animar';
    let ang=Math.PI/2, last=0, g={};
    function vals(){ const [vf0,vl]=s.sys.split('/').map(Number); const Y=s.lig==='Y'; const Vf=Y?vl/Math.sqrt(3):vl, If=Vf/s.Z, IL=Y?If:If*Math.sqrt(3); const S=Math.sqrt(3)*vl*IL, P=S*s.fp, Q=S*Math.sin(Math.acos(s.fp)); return {Vfn:vf0,VL:vl,Vf,If,IL,S,P,Q,Y}; }
    function calc(){
      LM.store.set('tri3',s);
      $$('#tSys button').forEach(b=>b.classList.toggle('on',b.dataset.s===s.sys)); $$('#tLg button').forEach(b=>b.classList.toggle('on',b.dataset.l===s.lig));
      const v=vals();
      $('#tK').innerHTML=E_.kpis([['Tensão de linha VL',fmt(v.VL,0),'V','#021C8B','entre fases'],['Tensão na carga (fase)',fmt(v.Vf,1),'V','#E11D48',v.Y?'VL / √3':'= VL no triângulo'],['Corrente de linha IL',fmt(v.IL,2),'A','#1B52D7',v.Y?'IL = If':'IL = √3 · If'],['Corrente na carga If',fmt(v.If,2),'A','#0F9F62','If = Vf / Z']]);
      $('#tPw').innerHTML=`<div class="panel-title"><h3>Potências trifásicas</h3></div><div class="list-kv mono" style="font-size:13px"><div><span style="font-family:var(--font)">P = √3·VL·IL·cos φ</span><span>${LM.eng(v.P,'W')}</span></div><div><span style="font-family:var(--font)">Q = √3·VL·IL·sen φ</span><span>${LM.eng(v.Q,'VAr')}</span></div><div><span style="font-family:var(--font)">S = √3·VL·IL</span><span>${LM.eng(v.S,'VA')}</span></div></div>
        <div class="note ${v.Y?'ok':'warn'} mt-s">${LM.icons.info}<div>${v.Y?'Em estrela, cada carga recebe a tensão de fase. O neutro permite alimentar cargas monofásicas.':`Em triângulo, cada carga recebe a tensão de linha (${v.VL} V). A mesma carga consome <b>3×</b> a potência da ligação estrela.`}</div></div>`;
      lig(v); build();
    }
    function lig(v){
      $('#tLigT').textContent=v.Y?'Estrela — com neutro':'Triângulo — sem neutro';
      const lines=PN.map((n,i)=>`<line x1="20" y1="${40+i*40}" x2="180" y2="${40+i*40}" stroke="${PC[i]}" stroke-width="2.4"/><text x="12" y="${44+i*40}" text-anchor="end" font-size="12" font-weight="700" fill="${PC[i]}">${n}</text><text x="100" y="${34+i*40}" text-anchor="middle" font-size="10" font-family="JetBrains Mono" fill="${PC[i]}">IL = ${fmt(v.IL,1)} A</text>`).join('');
      const zbox=(x,y,a,lbl)=>`<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-22" y="-9" width="44" height="18" rx="4" fill="#fff" stroke="#13111F" stroke-width="1.8"/><text y="4" text-anchor="middle" font-size="9.5" font-family="JetBrains Mono">${lbl}</text></g>`;
      let load='';
      if(v.Y){ const c=[430,110], P=[[330,60],[530,60],[430,215]];
        load=`<path d="M180 40 H${P[0][0]} M180 80 H500 V${P[1][1]} M180 120 H260 V${P[2][1]} H${P[2][0]}" fill="none" stroke="#9aa6bd" stroke-width="1.6"/>`+P.map((p,i)=>`<line x1="${p[0]}" y1="${p[1]}" x2="${c[0]}" y2="${c[1]}" stroke="${PC[i]}" stroke-width="2.2"/>`).join('')+P.map((p,i)=>zbox((p[0]+c[0])/2,(p[1]+c[1])/2,Math.atan2(c[1]-p[1],c[0]-p[0])*180/Math.PI,'Z')).join('')+`<circle cx="${c[0]}" cy="${c[1]}" r="5" fill="#13111F"/><path d="M${c[0]} ${c[1]} V250 H180" stroke="#0891B2" stroke-width="2" stroke-dasharray="5 4" fill="none"/><text x="168" y="254" text-anchor="end" font-size="12" font-weight="700" fill="#0891B2">N</text>
          <text x="${c[0]+12}" y="${c[1]+4}" font-size="10.5" fill="#767888">neutro</text><text x="560" y="140" font-size="10.5" font-family="JetBrains Mono" fill="#13111F">Vf = ${fmt(v.Vf,0)} V</text><text x="560" y="156" font-size="10.5" font-family="JetBrains Mono" fill="#13111F">If = ${fmt(v.If,1)} A</text>`;
      } else { const P=[[430,40],[540,215],[320,215]];
        load=`<path d="M180 40 H430 M180 80 H560 V215 H540 M180 120 H280 V215 H320" fill="none" stroke="#9aa6bd" stroke-width="1.6"/>`+[[0,1],[1,2],[2,0]].map(([a,b])=>`<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="#13111F" stroke-width="2"/>`+zbox((P[a][0]+P[b][0])/2,(P[a][1]+P[b][1])/2,Math.atan2(P[b][1]-P[a][1],P[b][0]-P[a][0])*180/Math.PI,'Z')).join('')+P.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="${PC[i]}"/>`).join('')+`<text x="575" y="130" font-size="10.5" font-family="JetBrains Mono" fill="#13111F">Vf = VL = ${fmt(v.Vf,0)} V</text><text x="575" y="146" font-size="10.5" font-family="JetBrains Mono" fill="#13111F">If = ${fmt(v.If,1)} A</text>`; }
      $('#tLig').innerHTML=`<svg viewBox="0 0 700 270" style="width:100%">${lines}${load}</svg>`;
    }
    function build(){
      $('#tVL').classList.toggle('on',s.vl);
      const v=vals(), cx=120, cy=170, R=110, sx=270, sw=350, sy=170, A=110, H=340;
      const k=R/(v.VL*Math.SQRT2/Math.sqrt(3)*Math.sqrt(3)); // escala: pico de linha cabe no raio
      g={cx,cy,R,sx,sw,sy,A,k,v};
      const Vpf=v.Vfn*Math.SQRT2, Vpl=v.VL*Math.SQRT2, ka=A/Vpl;
      const wave=(amp,th,col,w,dash)=>`<path d="${Array.from({length:181},(_,i)=>{ const u=i/180*4*Math.PI; return `${i?'L':'M'}${(sx+sw*i/180).toFixed(1)} ${(sy-amp*ka*Math.sin(u-th)).toFixed(1)}`; }).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" ${dash?'stroke-dasharray="6 4"':''}/>`;
      $('#tSvg').innerHTML=`<svg viewBox="0 0 640 ${H}" style="width:100%">
        <circle cx="${cx}" cy="${cy}" r="${Vpf*ka}" fill="#fff" stroke="#C0C7D3"/>${s.vl?`<circle cx="${cx}" cy="${cy}" r="${Vpl*ka}" fill="none" stroke="#C0C7D3" stroke-dasharray="3 5"/>`:''}
        <line x1="${sx}" y1="${sy}" x2="${sx+sw}" y2="${sy}" stroke="rgba(19,17,31,.2)"/>${[1,2,3,4].map(i=>`<line x1="${sx+i*sw/4}" y1="${sy-A}" x2="${sx+i*sw/4}" y2="${sy+A}" stroke="rgba(19,17,31,.06)"/>`).join('')}
        ${PN.map((n,i)=>wave(Vpf,i*2*Math.PI/3,PC[i],2.2)).join('')}${s.vl?wave(Vpl,-Math.PI/6,'#7C3AED',2,true):''}
        ${PN.map((n,i)=>`<line id="tp${i}" stroke="${PC[i]}" stroke-width="3.4" stroke-linecap="round"/><text id="tt${i}" font-size="12" font-weight="700" fill="${PC[i]}">V${n}</text><circle id="td${i}" r="4.5" fill="${PC[i]}" stroke="#fff" stroke-width="1.6"/>`).join('')}
        ${s.vl?`<line id="tpl" stroke="#7C3AED" stroke-width="2.6" stroke-dasharray="6 4"/><line id="tplb" stroke="#1B52D7" stroke-width="1.4" stroke-dasharray="2 3" opacity=".6"/><text id="ttl" font-size="11.5" font-weight="700" fill="#7C3AED">VAB</text>`:''}
        <line id="tcur" stroke="#13111F" stroke-opacity=".25"/>
        <text x="${sx}" y="${H-12}" font-size="10.5" font-family="JetBrains Mono" fill="#767888">Vf = ${fmt(v.Vfn,0)} V (pico ${fmt(Vpf,0)} V) · VL = ${fmt(v.VL,0)} V (pico ${fmt(Vpl,0)} V)</text>
        <text x="${sx}" y="22" font-size="10.5" fill="#767888">Soma instantânea das três fases: <tspan id="tsum" font-family="JetBrains Mono" fill="#0F9F62">0</tspan></text></svg>`;
      frame(0,true);
    }
    function frame(t,force){
      if(!document.body.contains(root)||!$('#tp0')) return;
      const dt=Math.min(0.05,(t-(last||t))/1000); last=t; if(s.play&&!force) ang=(ang+dt*2*Math.PI*0.3)%(4*Math.PI);
      const v=g.v, Vpf=v.Vfn*Math.SQRT2, Vpl=v.VL*Math.SQRT2, ka=g.A/Vpl, set=(id,a)=>{ const el=$('#'+id); if(el) for(const k in a) el.setAttribute(k,a[k]); };
      const tips=[]; let sum=0;
      for(let i=0;i<3;i++){ const a=ang-i*2*Math.PI/3, r=Vpf*ka, x=g.cx+Math.cos(a)*r, y=g.cy-Math.sin(a)*r; tips.push([x,y]); sum+=Math.sin(a);
        set('tp'+i,{x1:g.cx,y1:g.cy,x2:x,y2:y}); set('tt'+i,{x:x+(Math.cos(a)>0?6:-26),y:y-(Math.sin(a)>0?6:-14)});
        const wx=g.sx+g.sw*(ang/(4*Math.PI)); set('td'+i,{cx:wx,cy:g.sy-Vpf*ka*Math.sin(a)}); }
      if(s.vl){ const dx=tips[0][0]-tips[1][0], dy=tips[0][1]-tips[1][1]; set('tpl',{x1:g.cx,y1:g.cy,x2:g.cx+dx,y2:g.cy+dy}); set('tplb',{x1:tips[1][0],y1:tips[1][1],x2:tips[0][0],y2:tips[0][1]}); set('ttl',{x:g.cx+dx+6,y:g.cy+dy-6}); }
      const wx=g.sx+g.sw*(ang/(4*Math.PI)); set('tcur',{x1:wx,y1:g.sy-g.A,x2:wx,y2:g.sy+g.A});
      const ts=$('#tsum'); if(ts) ts.textContent=fmt(Math.abs(sum)<1e-9?0:sum*Vpf,2)+' V (sempre zero)';
    }
    const loop=t=>{ if(!document.body.contains(root)) return; frame(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    E_.lesson($('#tL'),{title:'Sistemas trifásicos', bib:['gus','boy','rob'],
      teoria:`<p>Um <b>sistema trifásico</b> é formado por três tensões senoidais de mesma amplitude e frequência, defasadas de <b>120°</b> entre si. Elas são geradas por alternadores com três bobinas espaçadas de 120° no estator. É o padrão mundial de geração, transmissão e distribuição porque transmite mais potência com menos material condutor e produz campo girante para os motores de indução.</p>
        <p><b>Tensão de fase (Vf)</b> é medida entre uma fase e o neutro; <b>tensão de linha (VL)</b> é medida entre duas fases. A tensão de linha é a diferença fasorial entre duas fases, o que resulta em <b>VL = √3 · Vf</b>, adiantada 30°. Por isso os sistemas brasileiros são 127/220 V e 220/380 V.</p>
        <p>As cargas podem ser ligadas em <b>estrela (Y)</b> — cada carga entre fase e neutro, com IL = If — ou em <b>triângulo (Δ)</b> — cada carga entre duas fases, com IL = √3 · If. Em um sistema equilibrado, a soma instantânea das três tensões (e das correntes) é zero: o neutro não conduz corrente.</p>`,
      formulas:[['VL = √3 · Vf','Tensão de linha × fase','Ex.: 127 × 1,732 = 220 V'],['Estrela: IL = If · VL = √3·Vf','Ligação Y',''],['Triângulo: IL = √3 · If · VL = Vf','Ligação Δ',''],['P = √3 · VL · IL · cos φ','Potência ativa trifásica','W'],['Q = √3 · VL · IL · sen φ','Potência reativa trifásica','VAr'],['S = √3 · VL · IL','Potência aparente trifásica','VA'],['vA + vB + vC = 0','Sistema equilibrado','neutro sem corrente']],
      lab:{steps:['Com o quadro desenergizado, identifique as fases A, B, C e o neutro na bancada trifásica.','Energize e meça as tensões de fase (A-N, B-N, C-N) e de linha (A-B, B-C, C-A). Verifique a relação √3.','Ligue três lâmpadas iguais em estrela com neutro e meça as correntes de linha e a corrente no neutro.','Desconecte uma lâmpada (carga desequilibrada) e observe a corrente que surge no neutro.','Ligue as lâmpadas em triângulo (respeitando a tensão nominal) e compare as correntes de linha e de fase.'],
        mat:['Bancada trifásica 127/220 V','Multímetro e alicate amperímetro','3 lâmpadas de 220 V (ou resistores de potência)','Sequencímetro'],
        seg:['Tensões trifásicas são letais: toda alteração de ligação deve ser feita com a bancada desenergizada e bloqueada (NR-10).','Nunca abra o neutro de uma carga em estrela desequilibrada: as tensões nas fases se desequilibram e podem queimar equipamentos.']},
      ex(){ const t=E_.pick(['vl','p']); const Vf=E_.pick([127,220]), VL=Vf===127?220:380, I=E_.rnd(5,40), fp=E_.pick([0.8,0.85,0.92,1]);
        if(t==='vl') return {q:`Em um sistema trifásico com tensão de fase de <b>${Vf} V</b>, qual a tensão de linha?`,ans:Vf*Math.sqrt(3),unit:'V',dec:1,sol:`VL = √3 × Vf = 1,732 × ${Vf} = ${fmt(Vf*Math.sqrt(3),1)} V`};
        const P=Math.sqrt(3)*VL*I*fp; return {q:`Um motor trifásico em <b>${VL} V</b> absorve <b>${I} A</b> com FP <b>${fmt(fp,2)}</b>. Qual a potência ativa, em kW?`,ans:P/1000,unit:'kW',dec:2,sol:`P = √3 × VL × IL × cos φ = 1,732 × ${VL} × ${I} × ${fmt(fp,2)} = ${fmt(P,0)} W = ${fmt(P/1000,2)} kW`}; }
    });
    calc();
  }
});
})();
