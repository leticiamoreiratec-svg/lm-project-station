/* Eletricidade · Multímetro virtual — escalas, erros e precisão */
(function(){
const {$,$$,fmt,num} = LM; const E_=LM.edu, S=E_.svg;
/* posições da chave rotativa: [id, grupo, fundo de escala, rótulo, unidade de exibição, fator, casas] */
const POS=[['off','off',0,'OFF'],
  ['v200m','V',0.2,'200m','mV',1e3,1],['v2','V',2,'2','V',1,3],['v20','V',20,'20','V',1,2],['v200','V',200,'200','V',1,1],['v1000','V',1000,'1000','V',1,0],
  ['a2m','A',0.002,'2m','mA',1e3,3],['a20m','A',0.02,'20m','mA',1e3,2],['a200m','A',0.2,'200m','mA',1e3,1],['a10','A',10,'10A','A',1,2],
  ['o200','O',200,'200','Ω',1,1],['o2k','O',2000,'2k','kΩ',1e-3,3],['o20k','O',2e4,'20k','kΩ',1e-3,2],['o200k','O',2e5,'200k','kΩ',1e-3,1],['o2M','O',2e6,'2M','MΩ',1e-6,3]];
const ACC={V:[0.5,2],A:[1.2,3],O:[0.8,2]}; // ±(% leitura + dígitos)
const PONTOS=[['vf','Tensão da fonte','V'],['v1','Tensão em R1','V'],['v2','Tensão em R2','V'],['i','Corrente do circuito','I'],['r1','Resistência de R1','R'],['r2','Resistência de R2','R']];
LM.register({
  id:'multimetro-virtual', category:'eletricidade', norm:'Medidas elétricas',
  title:'Multímetro Virtual', short:'Multímetro virtual',
  desc:'Pratique medições de tensão, corrente e resistência: escolha a função e a escala na chave rotativa, conecte as pontas e interprete a leitura, a resolução e a incerteza.',
  lead:'Gire a chave, escolha o ponto de medição e observe o display. Escala errada? Overload. Amperímetro em paralelo? Fusível queimado. Aprenda sem queimar nada.',
  keywords:'multimetro voltimetro amperimetro ohmimetro escala erro precisao incerteza medicao instrumento laboratorio',
  art:`<svg viewBox="0 0 320 170"><rect x="110" y="16" width="100" height="140" rx="14" fill="#F2B705" stroke="#fff" stroke-opacity=".2"/><rect x="122" y="28" width="76" height="34" rx="4" fill="#C9D8C5"/><text x="160" y="52" text-anchor="middle" font-family="JetBrains Mono" font-size="17" font-weight="700" fill="#13111F">12.04</text><circle cx="160" cy="106" r="24" fill="#13111F"/><path d="M160 106 L160 86" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M60 140 Q90 100 128 148" fill="none" stroke="#ef4444" stroke-width="3"/><path d="M260 140 Q230 100 192 148" fill="none" stroke="#e2e8f0" stroke-width="3"/></svg>`,
  render(root){
    const s=Object.assign({pos:'v20',pt:'v1',E:12,R1:1000,R2:2200,on:true,fuse:true},LM.store.get('mm',{}));
    root.innerHTML=LM.toolHeader(this)+E_.ref('lab',['Instrumentos de medição','Escalas de medição','Erros e precisão','Fontes de tensão'])+`
    <div class="layout-edu mt"><div class="stack">
      <div class="panel edu-stage" style="padding-top:40px"><div class="stage-tag">Bancada de medição</div><div class="stage-tools"><button class="edu-btn" id="mOn"></button><button class="edu-btn" id="mNew">${LM.icons.reset.replace('<svg','<svg width="12" height="12" style="vertical-align:-2px;fill:none;stroke:currentColor;stroke-width:2"')} Novo circuito</button></div><div id="mSvg"></div></div>
      <div id="mMsg"></div>
      <div class="kpis k4" id="mK"></div>
    </div><div class="stack sticky">
      <div class="panel"><div class="panel-title"><h3><span class="num">01</span>O que medir</h3></div><div class="pt-list" id="mPt">${PONTOS.map(p=>`<button data-p="${p[0]}"><b>${p[2]==='V'?'V':p[2]==='I'?'A':'Ω'}</b>${p[1]}<small>${p[2]==='V'?'pontas em paralelo':p[2]==='I'?'abrir o circuito · em série':'circuito desligado'}</small></button>`).join('')}</div></div>
      <div class="panel"><div class="panel-title"><h3>Como ligar</h3></div><div class="muted" id="mHow" style="font-size:13.5px;line-height:1.65"></div></div>
    </div></div><div id="mL" class="mt"></div>`;
    $$('#mPt button').forEach(b=>b.onclick=()=>{ s.pt=b.dataset.p; const t=PONTOS.find(p=>p[0]===s.pt)[2]; if(t==='R'&&s.on) LM.toast('Lembre-se: para medir resistência, desligue a fonte'); upd(); });
    $('#mOn').onclick=()=>{ s.on=!s.on; upd(); };
    $('#mNew').onclick=()=>{ s.E=E_.pick([5,9,12,15,24]); s.R1=E_.pick([100,220,470,1000,1500,3300,10000]); s.R2=E_.pick([150,330,680,2200,4700,22000]); s.fuse=true; upd(); };
    function truth(){ const I=s.E/(s.R1+s.R2); return {vf:s.E,v1:I*s.R1,v2:I*s.R2,i:I,r1:s.R1,r2:s.R2}; }
    function reading(){
      const p=POS.find(x=>x[0]===s.pos), kind=PONTOS.find(x=>x[0]===s.pt)[2], tv=truth();
      if(p[1]==='off') return {d:'',note:null};
      if(p[1]==='A' && !s.fuse) return {d:'0.000',note:['bad','Fusível do amperímetro queimado. Clique em “Novo circuito” para trocar o fusível.']};
      if(p[1]==='A' && kind==='V' && s.on){ s.fuse=false; return {d:'0.000',note:['bad','<b>Fusível queimado!</b> O amperímetro tem resistência interna quase nula: ligado em paralelo, ele provoca um curto-circuito na fonte. Amperímetro se liga sempre em <b>série</b>.']}; }
      if(p[1]==='O' && s.on) return {d:fmt(Math.random()*1.9,3).replace(',','.'),note:['bad','Leitura instável e risco ao instrumento: o ohmímetro injeta a própria corrente de teste. <b>Desligue a fonte</b> antes de medir resistência.']};
      let val=null, note=null;
      if(p[1]==='V'){ if(kind==='V') val=s.on?tv[s.pt]:0; else if(kind==='I') { val=s.on?s.E:0; note=['warn','Voltímetro em série: sua altíssima resistência interna interrompe o circuito e ele indica praticamente a tensão da fonte. Para corrente, use a função A.']; } else { val=0; note=['warn','Função errada: para resistência gire a chave para Ω.']; } }
      if(p[1]==='A'){ if(kind==='I') val=s.on?tv.i:0; else { val=0; note=['warn','Com o circuito desligado não há corrente para medir.']; } }
      if(p[1]==='O'){ if(kind==='R') val=tv[s.pt]; else val=null; if(kind!=='R'){ note=['warn','Função Ω mede resistência de componentes. Escolha “Resistência de R1/R2”.']; return {d:'1   .',note}; } }
      if(val==null) return {d:'',note};
      if(Math.abs(val)>p[2]*0.9995) return {d:'1   .',note:['warn',`<b>Overload (OL)</b>: o valor medido é maior que o fundo de escala de <b>${p[3]} ${p[4].replace(/^[mk]?/,'')}</b>. Gire a chave para uma escala maior.`],ov:true};
      const shown=val*p[5], res=p[2]/2000, [pc,dg]=ACC[p[1]], unc=Math.abs(val)*pc/100+dg*res;
      const better=POS.filter(x=>x[1]===p[1]&&x[2]>=Math.abs(val)*1.0005).sort((a,b)=>a[2]-b[2])[0];
      if(!note && better && better[0]!==p[0] && Math.abs(val)>0) note=['warn',`Leitura válida, mas com pouca resolução. A escala ideal é a <b>${better[3]}</b> — a menor escala acima do valor esperado.`];
      if(!note) note=['ok','Escala adequada: maior resolução sem overload.'];
      return {d:fmt(shown,p[6]).replace(/\./g,'').replace(',','.'),unit:p[4],val,res,unc,pc,dg,note,p};
    }
    function upd(){
      LM.store.set('mm',s);
      $('#mOn').textContent=s.on?'● Fonte ligada':'○ Fonte desligada'; $('#mOn').classList.toggle('on',s.on);
      $$('#mPt button').forEach(b=>b.classList.toggle('on',b.dataset.p===s.pt));
      const r=reading(), tv=truth();
      $('#mMsg').innerHTML=r.note?`<div class="note ${r.note[0]}">${LM.icons.info}<div>${r.note[1]}</div></div>`:'';
      if(r.unc!=null){ const err=Math.abs(r.val-tv[s.pt]); $('#mK').innerHTML=E_.kpis([['Leitura',r.d,r.unit,'#021C8B'],['Resolução',LM.eng(r.res,r.p[1]==='V'?'V':r.p[1]==='A'?'A':'Ω'),'','#767888','1 dígito na escala'],['Incerteza',`± ${LM.eng(r.unc,r.p[1]==='V'?'V':r.p[1]==='A'?'A':'Ω')}`,'','#E08A00',`±(${fmt(r.pc,1)}% + ${r.dg} díg.)`],['Erro relativo máx.',fmt(r.val?r.unc/Math.abs(r.val)*100:0,2),'%','#0F9F62','incerteza / leitura']]); }
      else $('#mK').innerHTML='';
      const kind=PONTOS.find(x=>x[0]===s.pt)[2];
      $('#mHow').innerHTML={V:'Gire a chave para <b>V⎓</b> na escala imediatamente acima do valor esperado. Ponta <b style="color:#ef4444">vermelha</b> no borne <b>VΩ</b>, preta no <b>COM</b>. Encoste as pontas nos dois lados do componente — <b>em paralelo</b>, sem abrir o circuito.',
        I:'Gire a chave para <b>A⎓</b>. Ponta vermelha no borne <b>mA</b> (ou <b>10A</b> para correntes altas). <b>Abra o circuito</b> e insira o multímetro <b>em série</b>, para que toda a corrente passe por ele.',
        R:'<b>Desligue a fonte</b> e, se possível, retire o componente do circuito. Gire a chave para <b>Ω</b>. As pontas ficam em paralelo com o resistor; o próprio instrumento fornece a corrente de teste.'}[kind];
      draw(r);
    }
    function draw(r){
      const kind=PONTOS.find(x=>x[0]===s.pt)[2], p=POS.find(x=>x[0]===s.pos);
      // circuito (esquerda)
      const cx=40;
      let probes='';
      const red='#ef4444', blk='#13111F';
      const lead=(x1,y1,x2,y2,c)=>`<path d="M${x1} ${y1} C ${x1} 400, ${x2} 410, ${x2} ${y2}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
      const P={vf:[[cx+40,70],[cx+40,250]],v1:[[cx+150,70],[cx+290,70]],v2:[[cx+330,110],[cx+330,250]],r1:[[cx+150,70],[cx+290,70]],r2:[[cx+330,110],[cx+330,250]]};
      const mmX=420, jR=[mmX+80,340], jC=[mmX+150,340];
      const gap = kind==='I';
      const wires = gap? `M${cx+40} 145 V70 H${cx+100} M${cx+150} 70 H${cx+330} V110 M${cx+330} 210 V250 H${cx+40} V175` : `M${cx+40} 145 V70 H${cx+330} V110 M${cx+330} 210 V250 H${cx+40} V175`;
      if(kind==='I'){ probes=lead(cx+100,70,jR[0],jR[1],red)+lead(cx+150,70,jC[0],jC[1],blk)+`<circle cx="${cx+100}" cy="70" r="5" fill="${red}"/><circle cx="${cx+150}" cy="70" r="5" fill="${blk}"/>`; }
      else { const [a,b]=P[s.pt]; probes=lead(a[0],a[1],jR[0],jR[1],red)+lead(b[0],b[1],jC[0],jC[1],blk)+`<circle cx="${a[0]}" cy="${a[1]}" r="5" fill="${red}"/><circle cx="${b[0]}" cy="${b[1]}" r="5" fill="${blk}"/>`; }
      const I=truth().i, flowOn = s.on && (kind!=='I' || (p[1]==='A'&&s.fuse));
      const flowPath = gap? `M${cx+150} 70 H${cx+330} V250 H${cx+40} V70 H${cx+100}` : `M${cx+40} 145 V70 H${cx+330} V250 H${cx+40} V175`;
      // multímetro (direita)
      const ang=i=>(-150+i*(300/(POS.length-1)))*Math.PI/180, R0=58, dc=[mmX+115,218];
      const ix=POS.findIndex(x=>x[0]===s.pos);
      const grpCol={off:'#767888',V:'#D92D20',A:'#1B52D7',O:'#0F9F62'};
      const dial=POS.map((x,i)=>{ const a=ang(i), tx=dc[0]+Math.sin(a)*(R0+25), ty=dc[1]-Math.cos(a)*(R0+25); return `<g data-pos="${x[0]}" style="cursor:pointer"><circle cx="${tx}" cy="${ty}" r="12" fill="${x[0]===s.pos?grpCol[x[1]]:'transparent'}"/><text x="${tx}" y="${ty+3.5}" text-anchor="middle" font-size="${x[3].length>3?8:9.5}" font-weight="700" font-family="JetBrains Mono" fill="${x[0]===s.pos?'#fff':grpCol[x[1]]}">${x[3]}</text></g>`; }).join('');
      const pa=ang(ix);
      $('#mSvg').innerHTML=`<svg viewBox="0 0 660 420" style="width:100%">
        <path d="${wires}" fill="none" stroke="#13111F" stroke-width="2.2"/>
        ${s.on&&flowOn?S.flow(flowPath,LM.clamp(I/0.004,0.1,2.5)):''}
        ${S.resistor(cx+150,70,140,false,'','#1B52D7')}<text x="${cx+220}" y="52" text-anchor="middle" font-size="12" font-weight="700" fill="#1B52D7" font-family="JetBrains Mono">R1 · ${LM.eng(s.R1,'Ω')}</text>
        ${S.resistor(cx+330,110,100,true,'','#E08A00')}<text x="${cx+344}" y="164" font-size="12" font-weight="700" fill="#E08A00" font-family="JetBrains Mono">R2</text><text x="${cx+344}" y="180" font-size="11" fill="#E08A00" font-family="JetBrains Mono">${LM.eng(s.R2,'Ω')}</text>
        ${S.battery(cx+40,160,true,'')}<text x="${cx+12}" y="200" text-anchor="middle" font-size="12" font-family="JetBrains Mono" fill="${s.on?'#13111F':'#9aa6bd'}">${s.E} V</text>
        ${!s.on?`<text x="${cx+190}" y="290" text-anchor="middle" font-size="11" fill="#767888">FONTE DESLIGADA</text>`:''}
        ${probes}
        <!-- corpo do multímetro -->
        <rect x="${mmX}" y="14" width="230" height="364" rx="24" fill="#F2B705"/><rect x="${mmX+9}" y="23" width="212" height="346" rx="18" fill="#2B2D3A"/>
        <rect x="${mmX+24}" y="38" width="182" height="66" rx="8" fill="${p[1]==='off'?'#7c8a79':'#C9D8C5'}"/>
        <text x="${mmX+196}" y="88" text-anchor="end" font-size="36" font-family="JetBrains Mono" font-weight="700" fill="#13111F">${r.d}</text>
        <text x="${mmX+32}" y="54" font-size="10" font-family="JetBrains Mono" fill="#13111F">${p[1]==='off'?'':r.unit||''}${p[1]==='V'?' DC':p[1]==='A'?' DC':''}</text>
        ${!s.fuse?`<text x="${mmX+32}" y="98" font-size="10" font-weight="700" fill="#D92D20">FUSE</text>`:''}
        <circle cx="${dc[0]}" cy="${dc[1]}" r="${R0+40}" fill="#1E2030"/>
        ${dial}
        <circle cx="${dc[0]}" cy="${dc[1]}" r="38" fill="#3A3D4E" stroke="#13111F" stroke-width="3"/>
        <path d="M${dc[0]} ${dc[1]} L${dc[0]+Math.sin(pa)*32} ${dc[1]-Math.cos(pa)*32}" stroke="#fff" stroke-width="7" stroke-linecap="round" style="transition:all .3s"/>
        <text x="${dc[0]-104}" y="${dc[1]-70}" font-size="11" font-weight="700" fill="#F87171">V⎓</text><text x="${dc[0]+88}" y="${dc[1]-70}" font-size="11" font-weight="700" fill="#93C5FD">A⎓</text><text x="${dc[0]+92}" y="${dc[1]+60}" font-size="12" font-weight="700" fill="#6EE7B7">Ω</text>
        <circle cx="${jR[0]}" cy="${jR[1]}" r="9" fill="#13111F" stroke="#ef4444" stroke-width="2.5"/><circle cx="${jC[0]}" cy="${jC[1]}" r="9" fill="#13111F" stroke="#9aa6bd" stroke-width="2.5"/>
        <text x="${jR[0]}" y="${jR[1]+22}" text-anchor="middle" font-size="8.5" fill="#fff">${kind==='I'?'mA':'VΩ'}</text><text x="${jC[0]}" y="${jC[1]+22}" text-anchor="middle" font-size="8.5" fill="#fff">COM</text>
      </svg>`;
      $$('#mSvg [data-pos]').forEach(g=>g.onclick=()=>{ s.pos=g.dataset.pos; upd(); });
    }
    E_.lesson($('#mL'),{title:'Medidas elétricas: escalas, erros e precisão', bib:['cap','boy'],
      teoria:`<p>O <b>multímetro</b> reúne três instrumentos: o <b>voltímetro</b> (ligado em paralelo, com resistência interna muito alta — tipicamente 10 MΩ), o <b>amperímetro</b> (ligado em série, com resistência interna muito baixa) e o <b>ohmímetro</b> (que injeta uma pequena corrente de teste, por isso o circuito deve estar desligado).</p>
        <p>Um multímetro de <b>3½ dígitos</b> mostra até 1999 contagens. O <b>fundo de escala</b> é o maior valor que cada posição mede; acima dele aparece <b>“1”</b> ou <b>OL</b> (overload). A <b>resolução</b> é o menor incremento exibido: na escala de 20 V, 0,01 V. Por isso, a escala ideal é a <b>menor escala acima do valor esperado</b>. Sem ideia do valor? Comece pela maior escala e vá descendo.</p>
        <p>Toda medida tem <b>incerteza</b>. O fabricante a especifica como <b>±(% da leitura + n dígitos)</b>. Já o <b>erro</b> é a diferença entre o valor medido e o valor verdadeiro (ou de referência), e pode ser expresso de forma absoluta ou percentual. <b>Exatidão</b> é a proximidade do valor verdadeiro; <b>precisão</b> é a repetibilidade das leituras.</p>`,
      formulas:[['Resolução = fundo de escala / 2000','Multímetro 3½ dígitos','Ex.: 20 V / 2000 = 0,01 V'],['U = ±(p% · leitura + n · resolução)','Incerteza da medição','Dados do manual do fabricante'],['ea = |Vmed − Vref|','Erro absoluto',''],['e% = ea / Vref × 100','Erro relativo percentual',''],['Rv ≫ R','Voltímetro ideal','Não desvia corrente do circuito'],['Ra ≪ R','Amperímetro ideal','Não provoca queda de tensão']],
      lab:{steps:['Inspecione o multímetro e as pontas de prova: isolação, bornes e fusível.','Para tensão: chave em V⎓ na maior escala, pontas em paralelo, desça a escala até obter a melhor resolução.','Para corrente: desligue o circuito, abra o ponto de medição, mude a ponta vermelha para o borne mA e insira o instrumento em série.','Para resistência: desligue a fonte, isole o componente e meça na escala imediatamente superior ao valor nominal.','Registre cada leitura com sua incerteza (ex.: 7,46 V ± 0,06 V) e compare com o valor calculado.'],
        mat:['Multímetro digital 3½ dígitos','Pontas de prova CAT II/III','Fonte CC ajustável','Resistores de 100 Ω a 22 kΩ'],
        seg:['Nunca meça tensão com a ponta no borne de corrente (mA/10A): é um curto-circuito.','Respeite a categoria de medição (CAT) das pontas e do instrumento.','Ao final, retorne a chave para OFF ou para a maior escala de tensão.']},
      ex(){ const fs=E_.pick([2,20,200]), v=+(fs*(0.2+Math.random()*0.7)).toFixed(fs===2?3:fs===20?2:1);
        const res=fs/2000, unc=v*0.005+2*res;
        return {q:`Um multímetro de 3½ dígitos com exatidão <b>±(0,5% + 2 díg.)</b> indica <b>${fmt(v,fs===2?3:fs===20?2:1)} V</b> na escala de <b>${fs} V</b>. Qual a incerteza da medida, em volts?`,ans:unc,unit:'V',dec:3,tol:0.03,sol:`Resolução = ${fs} / 2000 = ${fmt(res,4)} V<br>U = 0,5% × ${fmt(v,3)} + 2 × ${fmt(res,4)} = ${fmt(v*0.005,4)} + ${fmt(2*res,4)} = ${fmt(unc,4)} V`}; }
    });
    upd();
  }
});
})();
