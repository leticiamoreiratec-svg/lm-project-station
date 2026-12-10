/* Componentes e esquemas elétricos — 9 módulos interativos */
(function(){
const {$,$$,fmt,num} = LM;
const C = {F:'#ef4444',N:'#3b82f6',PE:'#22c55e',R:'#facc15',T:'#94a3b8',DC:'#f472b6'};

/* wire: st 0=sem tensão, 1=energizado, 2=corrente fluindo */
const wire = (d,c,st)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round" opacity="${st?1:.28}" ${st===2?`style="filter:drop-shadow(0 0 5px ${c})"`:''}/>${st===2?`<path d="${d}" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 14" stroke-linecap="round" opacity=".9"><animate attributeName="stroke-dashoffset" from="34" to="0" dur=".9s" repeatCount="indefinite"/></path>`:''}`;
const term = (x,y)=>`<circle cx="${x}" cy="${y}" r="3.6" fill="#cbd5e1" stroke="#0b0e16" stroke-width="1.5"/>`;
const bus = (anyFlow)=>`
  <text x="22" y="44" fill="${C.F}" font-size="11" font-family="JetBrains Mono" font-weight="700">F</text><text x="22" y="66" fill="${C.N}" font-size="11" font-family="JetBrains Mono" font-weight="700">N</text><text x="18" y="88" fill="${C.PE}" font-size="11" font-family="JetBrains Mono" font-weight="700">PE</text>
  ${wire('M44 40 H620',C.F,anyFlow?2:1)}${wire('M44 62 H620',C.N,anyFlow?2:1)}${wire('M44 84 H620',C.PE,1)}
  <text x="620" y="30" text-anchor="end" fill="var(--text-3)" font-size="10">Do quadro de distribuição →</text>`;
const lamp = (x,y,on,lvl=1)=>`<g>${on?`<circle cx="${x}" cy="${y}" r="${30+lvl*26}" fill="#ffd25e" opacity="${.08+.22*lvl}" style="filter:blur(6px)"/>`:''}
  <path d="M${x-12} ${y+10} Q${x-20} ${y-2} ${x-18} ${y-10} A18 18 0 1 1 ${x+18} ${y-10} Q${x+20} ${y-2} ${x+12} ${y+10} Z" fill="${on?`rgba(255,220,120,${.35+.65*lvl})`:'#f1f5f9'}" stroke="${on?'#ffe7a3':'#64748b'}" stroke-width="1.6"/>
  <path d="M${x-6} ${y+4} l4 -10 l4 8 l4 -8 l2 10" fill="none" stroke="${on?'#fff':'#475569'}" stroke-width="1.4"/>
  <rect x="${x-11}" y="${y+10}" width="22" height="14" rx="3" fill="#94a3b8"/>${term(x-12,y+26)}${term(x+12,y+26)}</g>`;
const plate = (x,y,w,h,inner,label)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#f8fafc" stroke="#cbd5e1"/><rect x="${x+6}" y="${y+6}" width="${w-12}" height="${h-12}" rx="7" fill="#eef2f7"/>${inner}<text x="${x+w/2}" y="${y+h+18}" text-anchor="middle" fill="var(--text-2)" font-size="11">${label}</text>`;
const lever = (cx,cy,on,k,lbl='')=>`<g data-k="${k}" style="cursor:pointer"><rect x="${cx-11}" y="${cy-20}" width="22" height="40" rx="5" fill="#fff" stroke="#94a3b8"/><rect x="${cx-8}" y="${on?cy-17:cy+1}" width="16" height="16" rx="3" fill="${on?'#3B6BEA':'#cbd5e1'}" style="transition:y .2s"/>${lbl?`<text x="${cx}" y="${cy+34}" text-anchor="middle" font-size="9" fill="#64748b">${lbl}</text>`:''}<rect x="${cx-16}" y="${cy-26}" width="32" height="52" fill="transparent"/></g>`;

const MODULES = [
 {id:'simples',t:'Interruptor Simples',spec:'10A 250V~',color:'#6f9bff',d:'Controle básico de um ponto de luz a partir de um único local. Ideal para ambientes pequenos e controle direto.',
  init:{a:false},
  svg(s){ const on=s.a; return bus(on)+wire('M160 40 V230',C.F,on?2:1)+wire('M190 230 V205 H428 V176',C.R,on?2:0)+wire('M452 176 V192 H480 V62',C.N,on?2:0)+
    plate(140,230,70,80,lever(175,270,on,'a'),'Interruptor simples')+term(160,230)+term(190,230)+lamp(440,150,on);},
  info:['Fase entra no interruptor; o retorno (amarelo) vai até a lâmpada.','O neutro vai direto do quadro à lâmpada — nunca passe o neutro pelo interruptor.','Seção mínima para iluminação: 1,5 mm² (NBR 5410).']},
 {id:'duplo',t:'Interruptor Duplo',spec:'10A 250V~',color:'#a98bff',d:'Controle independente de dois circuitos de iluminação no mesmo espelho. Otimiza espaço nas caixas de passagem.',
  init:{a:false,b:false},
  svg(s){ const f=s.a||s.b; return bus(f)+wire('M160 40 V230',C.F,f?2:1)+wire('M182 230 V205 H348 V176',C.R,s.a?2:0)+wire('M200 230 V215 H488 V176',C.R,s.b?2:0)+
    wire('M372 176 V190 H395 V62',C.N,s.a?2:0)+wire('M512 176 V190 H535 V62',C.N,s.b?2:0)+
    plate(140,230,80,80,lever(165,270,s.a,'a','1')+lever(195,270,s.b,'b','2'),'Interruptor duplo')+term(160,230)+term(182,230)+term(200,230)+lamp(360,150,s.a)+lamp(500,150,s.b);},
  info:['Um único fio de fase alimenta as duas teclas (ponte interna).','Cada tecla tem seu próprio retorno para um ponto de luz.','Útil para luz principal + luz de destaque no mesmo ambiente.']},
 {id:'triplo',t:'Interruptor Triplo',spec:'10A 250V~',color:'#a98bff',d:'Controle independente de três circuitos de iluminação no mesmo espelho. A solução máxima para caixas 4×2.',
  init:{a:false,b:false,c:false},
  svg(s){ const ks=['a','b','c'], xs=[330,440,550], outs=[178,196,214]; const f=ks.some(k=>s[k]);
    return bus(f)+wire('M158 40 V230',C.F,f?2:1)+ks.map((k,i)=>wire(`M${outs[i]} 230 V${200+i*10} H${xs[i]-12} V176`,C.R,s[k]?2:0)+wire(`M${xs[i]+12} 176 V190 H${xs[i]+30} V62`,C.N,s[k]?2:0)).join('')+
    plate(138,230,96,80,ks.map((k,i)=>lever(160+i*26,270,s[k],k,String(i+1))).join(''),'Interruptor triplo')+term(158,230)+outs.map(x=>term(x,230)).join('')+xs.map((x,i)=>lamp(x,150,s[ks[i]])).join('');},
  info:['Fase comum para as três teclas.','Três retornos independentes — identifique cada um com anilhas.','Verifique o número de condutores no eletroduto (fator de agrupamento).']},
 {id:'paralelo',t:'Interruptor Paralelo',spec:'10A 250V~',color:'#c084fc',d:'Sistema three-way para controle de um mesmo ponto de luz a partir de dois locais diferentes, como escadas.',
  init:{a:0,b:0},
  svg(s){ const on=s.a===s.b; const t1=s.a===0, t2=s.a===1;
    return bus(on)+wire('M120 40 V230',C.F,on?2:1)+
    wire('M145 230 V205 H365 V230',C.T,t1?(on?2:1):0)+wire('M170 230 V215 H340 V230',C.T,t2?(on?2:1):0)+
    wire('M390 230 V200 H498 V176',C.R,on?2:0)+wire('M522 176 V190 H545 V62',C.N,on?2:0)+
    plate(105,230,80,80,spdt(145,270,s.a,'a'),'Paralelo 1')+plate(325,230,80,80,spdt(365,270,s.b===0?0:1,'b',true),'Paralelo 2')+
    term(120,230)+term(145,230)+term(170,230)+term(340,230)+term(365,230)+term(390,230)+lamp(510,150,on)+
    `<text x="255" y="198" text-anchor="middle" fill="var(--text-3)" font-size="10">travessas (paralelos)</text>`;},
  info:['O comum do 1º paralelo recebe a fase; o comum do 2º leva o retorno à lâmpada.','Os dois bornes laterais são ligados entre si pelas travessas.','A lâmpada acende quando os dois interruptores “apontam” para a mesma travessa.']},
 {id:'intermediario',t:'Interruptor Intermediário',spec:'10A 250V~',color:'#f472b6',d:'Sistema four-way utilizado com paralelos para três ou mais pontos de controle.',
  init:{a:0,x:0,b:0},
  svg(s){ const inIdx = s.a===0?2:1; const outIdx = s.x? (inIdx===1?2:1) : inIdx; const pick = s.b===0?2:1; const on = pick===outIdx;
    const A=s.a===0, B=s.a===1;
    return bus(on)+wire('M80 40 V230',C.F,on?2:1)+
      wire('M100 230 V205 H276 V230',C.T,A?(on?2:1):0)+wire('M120 230 V215 H258 V230',C.T,B?(on?2:1):0)+
      wire('M294 230 V205 H450 V230',C.T,outIdx===1?(on?2:1):0)+wire('M312 230 V215 H430 V230',C.T,outIdx===2?(on?2:1):0)+
      wire('M470 230 V200 H538 V176',C.R,on?2:0)+wire('M562 176 V190 H585 V62',C.N,on?2:0)+
      plate(66,230,68,80,spdt(100,270,s.a,'a'),'Paralelo 1')+
      plate(248,230,74,80,`<g data-k="x" style="cursor:pointer"><rect x="262" y="246" width="46" height="48" rx="6" fill="#fff" stroke="#94a3b8"/>${s.x?'<path d="M270 254 L300 286 M300 254 L270 286" stroke="#3B6BEA" stroke-width="3"/>':'<path d="M272 254 V286 M298 254 V286" stroke="#3B6BEA" stroke-width="3"/>'}<text x="285" y="304" text-anchor="middle" font-size="9" fill="#64748b">${s.x?'cruzado':'direto'}</text></g>`,'Intermediário')+
      plate(416,230,68,80,spdt(450,270,s.b,'b',true),'Paralelo 2')+
      [80,100,120,258,276,294,312,430,450,470].map(x=>term(x,230)).join('')+lamp(550,150,on);},
  info:['Instalado entre dois paralelos; inverte (cruza) as travessas a cada acionamento.','Para N pontos de comando: 2 paralelos + (N − 2) intermediários.','Muito usado em corredores longos e escadas com vários pavimentos.']},
 {id:'pulsador',t:'Pulsador (Campainha)',spec:'6A 250V~',color:'#fb7185',d:'Contato momentâneo ideal para acionamento de campainhas, minuterias e sistemas de emergência.',
  init:{p:false}, hold:true,
  svg(s){ const on=s.p; return bus(on)+wire('M160 40 V230',C.F,on?2:1)+wire('M190 230 V200 H425 V185',C.R,on?2:0)+wire('M455 185 V195 H480 V62',C.N,on?2:0)+
    plate(140,230,70,80,`<g data-hold="p" style="cursor:pointer"><circle cx="175" cy="270" r="${on?15:17}" fill="${on?'#3B6BEA':'#fff'}" stroke="#94a3b8" stroke-width="2" style="transition:r .1s"/><circle cx="175" cy="270" r="6" fill="${on?'#fff':'#e2e8f0'}"/></g>`,'Pulsador (segure)')+term(160,230)+term(190,230)+
    `<g transform="translate(440 150)">${on?[0,1,2].map(i=>`<path d="M${30+i*12} -20 q10 20 0 40" fill="none" stroke="#ffd25e" stroke-width="2" opacity="${1-i*.25}"><animate attributeName="opacity" values="1;.2;1" dur=".5s" begin="${i*.12}s" repeatCount="indefinite"/></path><path d="M${-30-i*12} -20 q-10 20 0 40" fill="none" stroke="#ffd25e" stroke-width="2" opacity="${1-i*.25}"><animate attributeName="opacity" values="1;.2;1" dur=".5s" begin="${i*.12}s" repeatCount="indefinite"/></path>`).join(''):''}
      <g ${on?'':''}><path d="M-20 18 Q-20 -18 0 -22 Q20 -18 20 18 Z" fill="${on?'#ffd25e':'#64748b'}">${on?'<animateTransform attributeName="transform" type="rotate" values="-8;8;-8" dur=".18s" repeatCount="indefinite"/>':''}</path><circle cy="22" r="5" fill="${on?'#ffd25e':'#64748b'}"/></g>${term(-15,35)}${term(15,35)}</g>
    <text x="440" y="120" text-anchor="middle" fill="${on?'#ffd25e':'var(--text-3)'}" font-size="12" font-family="JetBrains Mono">${on?'TRIIIM!':'Campainha'}</text>`;},
  info:['Retorna à posição de repouso ao soltar (contato NA momentâneo).','Também usado para comandar minuterias e relés de impulso.','Corrente baixa: 6 A é suficiente para campainhas e bobinas de relé.']},
 {id:'tomada',t:'Tomada Dupla',spec:'10A/20A 250V~',color:'#fb923c',d:'Ponto duplo de energia para conexão de equipamentos, com terminais fase, neutro e terra.',
  init:{p1:false,p2:false},
  svg(s){ const f=s.p1||s.p2; const out=(cx,on,k,lbl)=>`<g data-k="${k}" style="cursor:pointer"><circle cx="${cx}" cy="270" r="24" fill="#fff" stroke="#94a3b8" stroke-width="1.5"/><circle cx="${cx-8}" cy="266" r="3.4" fill="#334155"/><circle cx="${cx+8}" cy="266" r="3.4" fill="#334155"/><circle cx="${cx}" cy="279" r="3.4" fill="#334155"/>${on?`<rect x="${cx-16}" y="246" width="32" height="40" rx="9" fill="#1e293b" stroke="#3B6BEA" stroke-width="2"/><path d="M${cx} 286 V330" stroke="#1e293b" stroke-width="6"/>`:''}<text x="${cx}" y="345" text-anchor="middle" font-size="10" fill="${on?'#3B6BEA':'var(--text-3)'}">${on?lbl:'clique p/ conectar'}</text></g>`;
    return bus(f)+wire('M262 40 V225',C.F,f?2:1)+wire('M300 62 V225',C.N,f?2:1)+wire('M338 84 V225',C.PE,1)+
      `<rect x="230" y="225" width="140" height="90" rx="12" fill="#f8fafc" stroke="#cbd5e1"/>`+out(268,s.p1,'p1','Notebook 65 W')+out(332,s.p2,'p2','Ventilador 120 W')+term(262,225)+term(300,225)+term(338,225)+
      `<g transform="translate(450 150)"><rect x="0" y="0" width="160" height="96" rx="12" fill="#fff" stroke="#E3E8F2"/><text x="14" y="24" fill="var(--text-3)" font-size="10" letter-spacing="1.2">CARGA CONECTADA</text><text x="14" y="54" fill="#021C8B" font-size="24" font-family="JetBrains Mono" font-weight="700">${(s.p1?65:0)+(s.p2?120:0)} W</text><text x="14" y="78" fill="var(--text-2)" font-size="11" font-family="JetBrains Mono">I = ${fmt(((s.p1?65:0)+(s.p2?120:0))/127,2)} A @127 V</text></g>`;},
  info:['Padrão brasileiro NBR 14136: pino central é o terra (PE).','Tomadas de 20 A exigem circuito com cabo de no mínimo 2,5 mm² e disjuntor compatível.','Circuitos de tomadas em áreas molhadas exigem DR de 30 mA.']},
 {id:'dimmer',t:'Dimmer (Variador)',spec:'400W 220V~',color:'#fbbf24',d:'Controle rotativo para ajuste fino da intensidade luminosa (brilho) de lâmpadas compatíveis.',
  init:{v:60}, slider:'v',
  svg(s){ const v=num(s.v)/100, on=v>0.02; return bus(on)+wire('M160 40 V230',C.F,on?2:1)+wire('M190 230 V205 H428 V176',C.R,on?2:0)+wire('M452 176 V192 H480 V62',C.N,on?2:0)+
    plate(140,230,70,80,`<circle cx="175" cy="270" r="22" fill="#fff" stroke="#94a3b8" stroke-width="2"/><g transform="rotate(${-135+v*270} 175 270)"><circle cx="175" cy="270" r="15" fill="#e2e8f0"/><rect x="173" y="255" width="4" height="10" rx="2" fill="#3B6BEA"/></g>`,'Dimmer rotativo')+term(160,230)+term(190,230)+lamp(440,150,on,v)+
    wave(v);},
  info:['Controle por corte de fase (TRIAC): parte de cada semiciclo é “cortada”.','Use apenas lâmpadas LED marcadas como dimerizáveis.','Respeite a potência máxima do dimmer (ex.: 400 W).']},
 {id:'usb',t:'Tomada USB',spec:'5V DC 1.5A',color:'#34d399',d:'Módulo de carregamento direto para dispositivos USB, convertendo corrente alternada em contínua.',
  init:{c:false,bat:35},
  svg(s){ const on=s.c; return bus(on)+wire('M222 40 V220',C.F,on?2:1)+wire('M258 62 V220',C.N,on?2:1)+
    `<rect x="200" y="220" width="120" height="90" rx="12" fill="#f8fafc" stroke="#cbd5e1"/><text x="260" y="244" text-anchor="middle" font-size="9" fill="#64748b" font-family="JetBrains Mono">AC 127/220 V → 5 V DC</text>
     <g data-k="c" style="cursor:pointer"><rect x="236" y="258" width="22" height="10" rx="2" fill="#334155"/><rect x="264" y="258" width="22" height="10" rx="2" fill="#334155"/><rect x="230" y="252" width="62" height="40" fill="transparent"/></g>`+term(222,220)+term(258,220)+
    wire('M247 268 V330 H470 V260',C.DC,on?2:0)+
    `<g data-k="c" style="cursor:pointer" transform="translate(445 140)"><rect width="56" height="104" rx="10" fill="#0f172a" stroke="${on?'#34d399':'#475569'}" stroke-width="2"/><rect x="6" y="12" width="44" height="78" rx="4" fill="#111827"/>
      <rect x="18" y="34" width="20" height="36" rx="3" fill="none" stroke="#94a3b8"/><rect x="24" y="30" width="8" height="4" fill="#94a3b8"/><rect x="20" y="${36+32*(1-s.bat/100)}" width="16" height="${32*s.bat/100}" fill="${on?'#34d399':'#64748b'}"/>
      <text x="28" y="84" text-anchor="middle" font-size="10" fill="#e2e8f0" font-family="JetBrains Mono">${Math.round(s.bat)}%</text></g>
     <text x="473" y="270" text-anchor="middle" font-size="10" fill="${on?'#34d399':'var(--text-3)'}">${on?'⚡ carregando':'clique p/ conectar'}</text>`;},
  info:['Fonte chaveada interna: retifica, filtra e regula para 5 V DC.','Consumo em vazio é muito baixo, mas existe — prefira modelos certificados INMETRO.','Corrente total por módulo limitada (ex.: 1,5 A a 2,4 A).']}
];

function spdt(cx,cy,pos,k,mirror){ // pos 0/1
  return `<g data-k="${k}" style="cursor:pointer"><rect x="${cx-12}" y="${cy-20}" width="24" height="40" rx="5" fill="#fff" stroke="#94a3b8"/><rect x="${cx-9}" y="${pos===0?cy-17:cy+1}" width="18" height="16" rx="3" fill="#3B6BEA" style="transition:y .2s"/><text x="${cx}" y="${cy+32}" text-anchor="middle" font-size="9" fill="#64748b">${pos===0?'travessa A':'travessa B'}</text><rect x="${cx-20}" y="${cy-28}" width="40" height="56" fill="transparent"/></g>`;
}
function wave(v){
  const x0=40,y0=150,w=150,h=40; let d='', cut='';
  const alpha = (1-v)*Math.PI; // ângulo de disparo
  for(let i=0;i<=120;i++){ const t=i/120*2*Math.PI; const y=Math.sin(t); const ph=t%Math.PI; const pass = ph>=alpha; d += `${i?'L':'M'}${x0+i/120*w},${y0-(pass?y:0)*h} `; cut += `${i?'L':'M'}${x0+i/120*w},${y0-y*h} `; }
  return `<g><rect x="${x0-10}" y="${y0-h-24}" width="${w+20}" height="${2*h+40}" rx="10" fill="#fff" stroke="#E3E8F2"/><text x="${x0}" y="${y0-h-8}" fill="var(--text-3)" font-size="9.5" letter-spacing="1">TENSÃO NA LÂMPADA</text><path d="${cut}" fill="none" stroke="rgba(19,17,31,.2)" stroke-dasharray="3 3"/><path d="${d}" fill="none" stroke="#fbbf24" stroke-width="2"/><text x="${x0+w}" y="${y0+h+12}" text-anchor="end" fill="#fbbf24" font-size="10" font-family="JetBrains Mono">${Math.round(v*100)}%</text></g>`;
}

LM.register({
  id:'esquemas-ligacao', category:'instalacoes', norm:'9 módulos',
  title:'Componentes e Esquemas Elétricos', short:'Esquemas de ligação',
  desc:'Aprenda os tipos de ligação de forma visual: interruptores simples, duplo, triplo, paralelo, intermediário, pulsador, tomadas, dimmer e USB.',
  lead:'Clique nos interruptores e veja a corrente percorrer o circuito em tempo real. Fase, neutro, retorno e terra com as cores usuais de instalação.',
  keywords:'interruptor paralelo three way four way intermediario tomada dimmer usb campainha pulsador ligacao esquema',
  art:`<svg viewBox="0 0 320 170"><path d="M30 40 H290" stroke="#ef4444" stroke-width="3"/><path d="M30 56 H290" stroke="#3b82f6" stroke-width="3"/><path d="M90 40 V110" stroke="#ef4444" stroke-width="3"/><path d="M110 110 V96 H220 V82" stroke="#facc15" stroke-width="3"/><path d="M90 40 V110" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 12"><animate attributeName="stroke-dashoffset" from="30" to="0" dur="1s" repeatCount="indefinite"/></path>
    <rect x="76" y="110" width="48" height="44" rx="8" fill="#f1f5f9"/><rect x="92" y="118" width="16" height="28" rx="4" fill="#fff" stroke="#94a3b8"/><rect x="95" y="121" width="10" height="11" rx="2" fill="#3B6BEA"/><circle cx="220" cy="70" r="30" fill="#ffd25e" opacity=".15"/><circle cx="220" cy="70" r="13" fill="#ffe7a3"/><path d="M232 70 V82 H250 V56" stroke="#3b82f6" stroke-width="3" fill="none"/></svg>`,
  render(root){
    let cur = null, st = {}, chargeT=null, view = LM.store.get('esqView','diag');
    root.innerHTML = LM.toolHeader(this) + `
      <div id="viewer"></div>
      <div class="grid mt" id="mods">${MODULES.map(m=>`<div class="tool-card" data-m="${m.id}" style="--c:${m.color}"><div class="tool-body">
        <div class="tool-meta"><span class="cat-icon" style="width:38px;height:38px;border-radius:12px;color:${m.color};background:color-mix(in srgb,${m.color} 14%,transparent);border-color:color-mix(in srgb,${m.color} 35%,transparent)"><svg viewBox="0 0 24 24" stroke="currentColor"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M12 8v4"/></svg></span><span class="tag">${m.spec}</span></div>
        <h3>${m.t}</h3><p>${m.d}</p><div class="tool-cta"><span>Explorar módulo</span><span class="arrow">${LM.icons.arrow}</span></div></div></div>`).join('')}</div>`;
    $$('#mods .tool-card').forEach(c=>{ c.onclick=()=>open(c.dataset.m); c.addEventListener('mousemove',e=>{ const r=c.getBoundingClientRect(); c.style.setProperty('--mx',(e.clientX-r.left)+'px'); c.style.setProperty('--my',(e.clientY-r.top)+'px'); }); });

    function open(id){
      cur = MODULES.find(m=>m.id===id); st = structuredClone(cur.init); clearInterval(chargeT);
      $$('#mods .tool-card').forEach(c=>c.style.borderColor = c.dataset.m===id? 'color-mix(in srgb,var(--c) 60%,transparent)':'');
      $('#viewer').innerHTML = `<div class="panel step-pane" style="padding:0;overflow:hidden">
        <div class="row between" style="padding:18px 22px;border-bottom:1px solid var(--border)"><div class="row"><span class="chip" style="--c:${cur.color}"><i></i>${cur.spec}</span><h3 style="margin:0;font-size:18px">${cur.t}</h3></div>
          <div class="row"><div class="legend"><span><i class="line" style="background:${C.F}"></i>Fase</span><span><i class="line" style="background:${C.N}"></i>Neutro</span><span><i class="line" style="background:${C.R}"></i>Retorno</span><span><i class="line" style="background:${C.T}"></i>Travessa</span><span><i class="line" style="background:${C.PE}"></i>Terra</span></div><button class="btn btn-ghost" id="vClose" style="padding:8px 10px">${LM.icons.x}</button></div></div>
        <div class="layout-2" style="gap:0"><div class="scheme-stage"><div class="seg view-seg" id="vView"><button data-v="diag">Diagrama</button><button data-v="room">Cômodo 3D</button></div><div id="vSvg"></div>${cur.slider?`<div style="max-width:360px;margin:6px auto 0">${LM.range('dimV','Intensidade',st.v,0,100,1,'%')}</div>`:''}<div class="muted" style="text-align:center;font-size:12px;margin-top:8px">${cur.hold?'Mantenha pressionado o botão do pulsador.':'Clique nos dispositivos do esquema para acioná-los.'}</div></div>
        <div style="padding:22px;border-left:1px solid var(--border)"><div class="muted" style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;margin-bottom:10px">Estado do circuito</div><div id="vState" class="mb"></div><div class="divider"></div><div class="muted" style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;margin-bottom:6px">Boas práticas</div><div class="list-kv" style="font-size:13px">${cur.info.map(i=>`<div><span>${i}</span></div>`).join('')}</div></div></div></div>`;
      $('#vClose').onclick=()=>{ $('#viewer').innerHTML=''; clearInterval(chargeT); $$('#mods .tool-card').forEach(c=>c.style.borderColor=''); };
      if(cur.slider){ LM.initRanges($('#viewer')); $('#dimV').addEventListener('input',e=>{ st.v=num(e.target.value); $('#dimVV').textContent=st.v+'%'; draw(); }); }
      $$('#vView button').forEach(b=>{ b.classList.toggle('on',b.dataset.v===view); b.onclick=()=>{ view=b.dataset.v; LM.store.set('esqView',view); $$('#vView button').forEach(x=>x.classList.toggle('on',x===b)); draw(); }; });
      draw();
      $('#viewer').scrollIntoView({behavior:'smooth',block:'start'});
    }
    function draw(){
      $('#vSvg').innerHTML = view==='room' && LM.room3d ? LM.room3d(cur.id, st) : `<svg viewBox="0 0 640 360" style="width:100%;user-select:none">${cur.svg(st)}</svg>`;
      $$('#vSvg [data-k]').forEach(g=>g.addEventListener('click',()=>{ const k=g.dataset.k; st[k] = typeof st[k]==='number'? 1-st[k] : !st[k]; if(cur.id==='usb') usb(); draw(); }));
      $$('#vSvg [data-hold]').forEach(g=>{ const k=g.dataset.hold; const dn=e=>{ e.preventDefault(); if(!st[k]){ st[k]=true; draw(); } }; const up=()=>{ if(st[k]){ st[k]=false; draw(); } };
        g.addEventListener('pointerdown',dn); g.addEventListener('pointerleave',up); });
      if(cur.hold) document.onpointerup=()=>{ if(st.p){ st.p=false; draw(); } };
      const flow = cur.svg(st).includes('stroke-dasharray="3 14"');
      $('#vState').innerHTML = `<div class="row" style="gap:10px"><span class="badge ${flow?'ok':'warn'}">${flow?'● Circuito fechado':'○ Circuito aberto'}</span><span class="muted" style="font-size:12.5px">${flow?'Corrente circulando pela carga.':'Sem corrente na carga.'}</span></div>`;
    }
    function usb(){ clearInterval(chargeT); if(st.c) chargeT=setInterval(()=>{ if(!document.body.contains(root)||!st.c){ clearInterval(chargeT); return; } st.bat=Math.min(100,st.bat+1); draw(); },400); }
  }
});
})();
