/* Esquemas de ligação — visão "Cômodo 3D" (isométrica, interativa)
   Mostra a ligação instalada num ambiente: QD, eletrodutos embutidos, interruptores na parede e pontos de luz no teto.
   Usa o mesmo estado (st) e os mesmos data-k / data-hold do diagrama, então os cliques funcionam igual. */
(function(){
const S=23, OX=320, OY=196, CS=Math.cos(Math.PI/6);
const W=11, D=11, H=7.2;              // cômodo (unidades ~ 0,4 m)
const P=(x,y,z=0)=>[OX+(x-y)*CS*S, OY+(x+y)*.5*S - z*S];
const f=n=>n.toFixed(1);
const pts=a=>a.map(p=>f(p[0])+','+f(p[1])).join(' ');
const poly=(a,at='')=>`<polygon points="${pts(a)}" ${at}/>`;
const pl=(a,at='')=>`<polyline points="${pts(a)}" fill="none" ${at}/>`;
const C={F:'#ef4444',N:'#3b82f6',R:'#eab308',T:'#64748b',PE:'#22c55e'};
function shade(hex,k){ const n=parseInt(hex.slice(1),16); let r=n>>16,g=n>>8&255,b=n&255; const t=k<0?0:255,a=Math.abs(k); r=Math.round(r+(t-r)*a); g=Math.round(g+(t-g)*a); b=Math.round(b+(t-b)*a); return `rgb(${r},${g},${b})`; }
function box(x,y,z,w,d,h,col){
  const top=[P(x,y,z+h),P(x+w,y,z+h),P(x+w,y+d,z+h),P(x,y+d,z+h)];
  const fy=[P(x,y+d,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x,y+d,z+h)];
  const fx=[P(x+w,y,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x+w,y,z+h)];
  return poly(fy,`fill="${shade(col,-.08)}"`)+poly(fx,`fill="${shade(col,-.2)}"`)+poly(top,`fill="${shade(col,.08)}"`);
}
/* retângulo num plano de parede: R = parede y=0 (direita), L = parede x=0 (esquerda) */
const onW=(w,p,z)=> w==='R'? P(p,0,z) : P(0,p,z);
const rectW=(w,p0,p1,z0,z1)=>[onW(w,p0,z0),onW(w,p1,z0),onW(w,p1,z1),onW(w,p0,z1)];

/* fio com fluxo animado (mesma linguagem do diagrama) */
function wire(a,col,stt,off=0){
  if(!stt) return pl(a,`stroke="${col}" stroke-width="2" stroke-opacity=".22" stroke-linejoin="round"`);
  const d='M'+a.map(p=>f(p[0])+' '+f(p[1])).join(' L');
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" ${stt===2?`style="filter:drop-shadow(0 0 3px ${col})"`:''}/>`+
    (stt===2?`<path d="${d}" fill="none" stroke="#fff" stroke-width="1.3" stroke-dasharray="3 12" stroke-linecap="round"><animate attributeName="stroke-dashoffset" from="30" to="0" dur=".8s" repeatCount="indefinite"/></path>`:'');
}
/* rota do eletroduto: sobe pela parede até o teto e segue pelo teto até o ponto */
function route(w,p,z,tx,ty,o=0){
  if(w==='R') return [P(p+o,0,z),P(p+o,0,H),P(p+o,ty+o,H),P(tx+o,ty+o,H)];
  return [P(0,p+o,z),P(0,p+o,H),P(tx+o,p+o,H),P(tx+o,ty+o,H)];
}
const conduit=a=>pl(a,`stroke="#9aa6bd" stroke-width="7" stroke-opacity=".16" stroke-linejoin="round" stroke-linecap="round"`)+pl(a,`stroke="#9aa6bd" stroke-width="1" stroke-dasharray="4 4" stroke-opacity=".7"`);

/* ---------- cômodo base ---------- */
function roomBase(){
  const floor=[P(0,0),P(W,0),P(W,D),P(0,D)];
  let s=`<defs>
    <linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6F8FC"/><stop offset="1" stop-color="#E9EEF6"/></linearGradient>
    <linearGradient id="wr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEF2F8"/><stop offset="1" stop-color="#E0E6F0"/></linearGradient>
    <linearGradient id="fl3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9DCC6"/><stop offset="1" stop-color="#DCCBB0"/></linearGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFDBFE"/><stop offset="1" stop-color="#E0F2FE"/></linearGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="#FFE7A3" stop-opacity=".95"/><stop offset=".45" stop-color="#FFD36B" stop-opacity=".35"/><stop offset="1" stop-color="#FFD36B" stop-opacity="0"/></radialGradient>
    <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE29A" stop-opacity=".55"/><stop offset="1" stop-color="#FFE29A" stop-opacity="0"/></linearGradient>
  </defs>`;
  // sombra sob o cômodo
  s+=`<ellipse cx="${OX}" cy="${f(P(W,D)[1]+6)}" rx="250" ry="18" fill="rgba(2,28,139,.10)" style="filter:blur(10px)"/>`;
  s+=poly(floor,'fill="url(#fl3)"');
  for(let i=1;i<W;i++) s+=pl([P(i,0),P(i,D)],'stroke="rgba(120,90,50,.13)" stroke-width="1"');
  s+=poly([P(0,0),P(0,D),P(0,D,H),P(0,0,H)],'fill="url(#wl)"');
  s+=poly([P(0,0),P(W,0),P(W,0,H),P(0,0,H)],'fill="url(#wr)"');
  // rodapés
  s+=poly([P(0,0),P(0,D),P(0,D,.35),P(0,0,.35)],'fill="#fff" fill-opacity=".9"')+poly([P(0,0),P(W,0),P(W,0,.35),P(0,0,.35)],'fill="#fff" fill-opacity=".9"');
  // espessura das paredes (corte)
  const t=.45;
  s+=poly([P(0,0,H),P(W,0,H),P(W,-t,H),P(-t,-t,H)],'fill="#C9D1E0"')+poly([P(0,0,H),P(0,D,H),P(-t,D,H),P(-t,-t,H)],'fill="#C9D1E0"');
  s+=poly([P(W,0,0),P(W,-t,0),P(W,-t,H),P(W,0,H)],'fill="#D6DCE8"')+poly([P(0,D,0),P(-t,D,0),P(-t,D,H),P(0,D,H)],'fill="#D6DCE8"');
  // laje do teto (transparente, em corte)
  s+=poly([P(0,0,H),P(W,0,H),P(W,D,H),P(0,D,H)],'fill="rgba(255,255,255,.28)" stroke="#B8C2D6" stroke-dasharray="5 5"');
  // porta (parede esquerda)
  s+=poly(rectW('L',7.4,9.6,0,5.4),'fill="#D8BF9A" stroke="#BFA47D"')+poly(rectW('L',7.6,9.4,.15,5.2),'fill="none" stroke="#C7AC86"');
  const kn=onW('L',9.1,2.6); s+=`<circle cx="${f(kn[0])}" cy="${f(kn[1])}" r="2.6" fill="#8a6a3f"/>`;
  // janela (parede direita)
  s+=poly(rectW('R',6,9,2.8,5.6),'fill="#fff"')+poly(rectW('R',6.2,8.8,3,5.4),'fill="url(#sky)"')+pl([onW('R',7.5,3),onW('R',7.5,5.4)],'stroke="#fff" stroke-width="2"');
  // tapete
  s+=poly([P(3,3.4),P(8.6,3.4),P(8.6,8.6),P(3,8.6)],'fill="rgba(2,28,139,.07)" stroke="rgba(2,28,139,.12)"');
  // quadro de distribuição (QD)
  s+=poly(rectW('L',2.4,4.1,3.6,5.6),'fill="#fff" stroke="#94a3b8"')+poly(rectW('L',2.65,3.85,4.4,5.3),'fill="#EEF2F7"');
  for(let i=0;i<3;i++) s+=poly(rectW('L',2.8+i*.35,3.05+i*.35,4.6,5.0),'fill="#1B52D7" fill-opacity=".75"');
  return s;
}
function label(x,y,z,txt,dx=0,dy=-26){
  const p=P(x,y,z); const tx=p[0]+dx, ty=p[1]+dy; const w=txt.length*5.6+14;
  return `<g class="r3-lbl"><line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(tx)}" y2="${f(ty+6)}" stroke="#94a3b8" stroke-width=".8"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="2" fill="#94a3b8"/>
    <rect x="${f(tx-w/2)}" y="${f(ty-10)}" width="${f(w)}" height="17" rx="8.5" fill="#fff" stroke="#E3E8F2"/><text x="${f(tx)}" y="${f(ty+2)}" text-anchor="middle" font-size="9.5" font-family="Inter" fill="#4B4D5E">${txt}</text></g>`;
}

/* ---------- elementos ---------- */
function lamp(x,y,lv){
  const top=P(x,y,H), b=P(x,y,H-1.6), fl=P(x,y,0); let s='';
  if(lv>0){
    const r=3.2, rx=r*1.2247*S, ry=r*.707*S;
    s+=`<g opacity="${(.35+.65*lv).toFixed(2)}"><polygon points="${f(b[0]-9)},${f(b[1]+4)} ${f(b[0]+9)},${f(b[1]+4)} ${f(fl[0]+rx)},${f(fl[1])} ${f(fl[0]-rx)},${f(fl[1])}" fill="url(#cone)"/>
      <ellipse cx="${f(fl[0])}" cy="${f(fl[1])}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#glow)" opacity=".8"/></g>`;
  }
  s+=`<line x1="${f(top[0])}" y1="${f(top[1])}" x2="${f(b[0])}" y2="${f(b[1]-8)}" stroke="#4B4D5E" stroke-width="1.2"/>`;
  s+=`<ellipse cx="${f(top[0])}" cy="${f(top[1])}" rx="7" ry="3.5" fill="#cbd5e1"/>`;
  if(lv>0) s+=`<circle cx="${f(b[0])}" cy="${f(b[1]+3)}" r="${f(16+lv*18)}" fill="url(#glow)" opacity="${(.5+.5*lv).toFixed(2)}"/>`;
  s+=`<path d="M${f(b[0]-11)} ${f(b[1]+2)} Q${f(b[0])} ${f(b[1]-16)} ${f(b[0]+11)} ${f(b[1]+2)} Z" fill="#13111F"/>`;
  s+=`<circle cx="${f(b[0])}" cy="${f(b[1]+3)}" r="5" fill="${lv>0?`rgba(255,226,140,${(.5+.5*lv).toFixed(2)})`:'#e5e7eb'}" stroke="${lv>0?'#FFE7A3':'#94a3b8'}"/>`;
  return s;
}
/* placa de interruptor na parede com n teclas */
function plate(w,p,z,keys,stt,kind='toggle'){
  const n=keys.length, half=.36*n+.12; let s='';
  s+=poly(rectW(w,p-half,p+half,z-.62,z+.62),'fill="#fff" stroke="#9aa6bd" stroke-width="1"');
  keys.forEach((k,i)=>{
    const c0=p-half+.18+i*.72, c1=c0+.6; const on = kind==='spdt'? stt[k]===1 : !!stt[k];
    const lever = on? rectW(w,c0+.08,c1-.08,z,z+.46) : rectW(w,c0+.08,c1-.08,z-.46,z);
    s+=`<g data-k="${k}" style="cursor:pointer">${poly(rectW(w,c0,c1,z-.52,z+.52),'fill="#F1F4F9" stroke="#CBD3E1"')}${poly(lever,`fill="${on?'#1B52D7':'#AEB8CB'}"`)}${poly(rectW(w,c0-.1,c1+.1,z-.75,z+.75),'fill="transparent"')}</g>`;
  });
  return s;
}
function crossPlate(w,p,z,stt){
  let s=poly(rectW(w,p-.55,p+.55,z-.62,z+.62),'fill="#fff" stroke="#9aa6bd"');
  const a=onW(w,p-.3,z-.35), b=onW(w,p+.3,z+.35), c=onW(w,p-.3,z+.35), d=onW(w,p+.3,z-.35);
  s+=`<g data-k="x" style="cursor:pointer">${poly(rectW(w,p-.45,p+.45,z-.52,z+.52),'fill="#F1F4F9" stroke="#CBD3E1"')}`+
    (stt.x? `<path d="M${f(a[0])} ${f(a[1])} L${f(b[0])} ${f(b[1])} M${f(c[0])} ${f(c[1])} L${f(d[0])} ${f(d[1])}" stroke="#1B52D7" stroke-width="2.2"/>`
          : `<path d="M${f(a[0])} ${f(a[1])} L${f(c[0])} ${f(c[1])} M${f(d[0])} ${f(d[1])} L${f(b[0])} ${f(b[1])}" stroke="#1B52D7" stroke-width="2.2"/>`)+
    poly(rectW(w,p-.7,p+.7,z-.8,z+.8),'fill="transparent"')+`</g>`;
  return s;
}

/* ---------- módulos ---------- */
const SW_Z=3;   // 1,20 m
function lightingScene(cfg, stt){
  // cfg: {switches:[{w,p,keys,kind}], lamps:[[x,y]], feed:[swIdx por lâmpada], lv:[níveis], chain:bool, extra}
  const lv=cfg.lv, any=lv.some(v=>v>0);
  let back='', front='';
  const qd=[0,3.25,5.6];
  // fase: QD → 1º interruptor
  const s0=cfg.switches[0];
  const faseR = s0.w==='L' ? [P(0,qd[1],qd[2]),P(0,qd[1],H),P(0,s0.p-.12,H),P(0,s0.p-.12,SW_Z+.62)] : [P(0,qd[1],qd[2]),P(0,qd[1],H),P(s0.p-.12,qd[1],H),P(s0.p-.12,0,H),P(s0.p-.12,0,SW_Z+.62)];
  back+=conduit(faseR)+wire(faseR,C.F,any?2:1);
  // travessas entre interruptores (paralelo / intermediário)
  if(cfg.chain){
    for(let i=0;i<cfg.switches.length-1;i++){
      const a=cfg.switches[i], b=cfg.switches[i+1];
      const ra = a.w==='L'? [P(0,a.p+.12,SW_Z+.62),P(0,a.p+.12,H)] : [P(a.p+.12,0,SW_Z+.62),P(a.p+.12,0,H)];
      const mid = a.w==='L'&&b.w==='R' ? [P(.4,a.p+.12,H),P(.4,.4,H),P(b.p-.12,.4,H)] : a.w==='R'&&b.w==='R' ? [P(a.p+.12,.5,H),P(b.p-.12,.5,H)] : [];
      const rb = b.w==='L'? [P(0,b.p-.12,H),P(0,b.p-.12,SW_Z+.62)] : [P(b.p-.12,0,H),P(b.p-.12,0,SW_Z+.62)];
      const tr=[...ra,...mid,...rb];
      back+=conduit(tr)+wire(tr,C.T,any?2:1)+wire(tr.map(q=>[q[0]+3,q[1]+1.5]),C.T,any?0:1);
    }
  }
  // retornos e neutros
  cfg.lamps.forEach(([x,y],i)=>{
    const sw=cfg.switches[cfg.feed[i]];
    const r=route(sw.w,sw.p+.1*(i-(cfg.lamps.length-1)/2),SW_Z+.62,x,y);
    back+=conduit(r)+wire(r,C.R,lv[i]>0?2:0);
    const n=[P(0,qd[1]+.25,qd[2]),P(0,qd[1]+.25,H),P(x-.15,qd[1]+.25,H),P(x-.15,y,H)];
    back+=wire(n,C.N,lv[i]>0?2:1);
  });
  cfg.lamps.forEach(([x,y],i)=>front+=lamp(x,y,lv[i]));
  cfg.switches.forEach(sw=>front+= sw.kind==='cross'? crossPlate(sw.w,sw.p,SW_Z,stt) : plate(sw.w,sw.p,SW_Z,sw.keys,stt,sw.kind));
  return {back,front};
}

const SCENES={
  simples:s=>({switches:[{w:'R',p:4.2,keys:['a']}],lamps:[[6,6]],feed:[0],lv:[s.a?1:0]}),
  duplo:s=>({switches:[{w:'R',p:4.2,keys:['a','b']}],lamps:[[4.4,5],[7.9,7.9]],feed:[0,0],lv:[s.a?1:0,s.b?1:0]}),
  triplo:s=>({switches:[{w:'R',p:4.2,keys:['a','b','c']}],lamps:[[3.6,4.4],[6.2,6.4],[8.8,8.7]],feed:[0,0,0],lv:[s.a?1:0,s.b?1:0,s.c?1:0]}),
  paralelo:s=>({chain:true,switches:[{w:'L',p:6.2,keys:['a'],kind:'spdt'},{w:'R',p:4.4,keys:['b'],kind:'spdt'}],lamps:[[6,6]],feed:[1],lv:[s.a===s.b?1:0]}),
  intermediario:s=>{ const inIdx=s.a===0?2:1, outIdx=s.x?(inIdx===1?2:1):inIdx, pick=s.b===0?2:1;
    return {chain:true,switches:[{w:'L',p:6.2,keys:['a'],kind:'spdt'},{w:'R',p:2.2,kind:'cross'},{w:'R',p:4.4,keys:['b'],kind:'spdt'}],lamps:[[6,6]],feed:[2],lv:[pick===outIdx?1:0]}; },
  dimmer:s=>{ const v=(+s.v||0)/100; return {switches:[{w:'R',p:4.2,keys:[],kind:'dim'}],lamps:[[6,6]],feed:[0],lv:[v>0.02?v:0]}; }
};

function dimmerKnob(w,p,z,v){
  let s=poly(rectW(w,p-.6,p+.6,z-.62,z+.62),'fill="#fff" stroke="#9aa6bd"');
  const c=onW(w,p,z); const a=(-135+v*270)*Math.PI/180;
  s+=`<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="8" ry="9.5" fill="#F1F4F9" stroke="#AEB8CB"/><line x1="${f(c[0])}" y1="${f(c[1])}" x2="${f(c[0]+Math.sin(a)*6)}" y2="${f(c[1]-Math.cos(a)*7)}" stroke="#1B52D7" stroke-width="2.2" stroke-linecap="round"/>`;
  return s;
}

function scenePulsador(s){
  const on=!!s.p; let back='', front='';
  const bp=6.8, bell=[4.2,0,5.4];
  const f1=[P(0,3.25,5.6),P(0,3.25,H),P(0,bp-.1,H),P(0,bp-.1,3.3)];
  const r=[P(0,bp+.1,3.3),P(0,bp+.1,H),P(.3,bp+.1,H),P(.3,.3,H),P(bell[0],.3,H),P(bell[0],0,bell[2]+.6)];
  back+=conduit(f1)+wire(f1,C.F,on?2:1)+conduit(r)+wire(r,C.R,on?2:0);
  const c=onW('L',bp,3);
  front+=poly(rectW('L',bp-.55,bp+.55,2.4,3.6),'fill="#fff" stroke="#9aa6bd"')+`<g data-hold="p" style="cursor:pointer"><ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${on?6:7.5}" ry="${on?7:8.5}" fill="${on?'#1B52D7':'#F1F4F9'}" stroke="#AEB8CB" stroke-width="1.5"/>${poly(rectW('L',bp-.8,bp+.8,2.1,3.9),'fill="transparent"')}</g>`;
  const b=P(bell[0],0,bell[2]);
  front+=`<g transform="translate(${f(b[0])} ${f(b[1])})"><path d="M-12 8 Q-12 -14 0 -16 Q12 -14 12 8 Z" fill="${on?'#FFD36B':'#94a3b8'}">${on?'<animateTransform attributeName="transform" type="rotate" values="-10;10;-10" dur=".16s" repeatCount="indefinite"/>':''}</path><circle cy="11" r="3.5" fill="${on?'#FFD36B':'#94a3b8'}"/>`+
    (on?[0,1,2].map(i=>`<path d="M${18+i*8} -12 q7 12 0 24" fill="none" stroke="#FFB020" stroke-width="2" opacity="${1-i*.25}"><animate attributeName="opacity" values="1;.2;1" dur=".45s" begin="${i*.1}s" repeatCount="indefinite"/></path>`).join(''):'')+`</g>`;
  front+=label(0,bp,3.6,'Pulsador · 1,20 m',-46,-30)+label(bell[0],0,bell[2]+1,on?'TRIIIM!':'Campainha',40,-24);
  return {back,front};
}
function sceneTomada(s){
  const f1=s.p1||s.p2; let back='', front='';
  const op=5.1, oz=.75;
  const fe=[P(0,3.25,5.6),P(0,3.25,H),P(.3,3.25,H),P(.3,.3,H),P(op,.3,H),P(op,0,H),P(op,0,oz+.5)];
  back+=conduit(fe)+wire(fe,C.F,f1?2:1)+wire(fe.map(q=>[q[0]+3,q[1]+1.5]),C.N,f1?2:1)+wire(fe.map(q=>[q[0]-3,q[1]+1.5]),C.PE,1);
  // mesa + notebook
  front+=box(1.1,.5,0,3.2,1.7,2.7,'#E7EBF3');
  const nb0=P(1.9,1.0,2.7), nbS=[P(1.9,.9,2.7),P(3.3,.9,2.7),P(3.3,.9,3.7),P(1.9,.9,3.7)];
  front+=poly([P(1.8,.9,2.7),P(3.4,.9,2.7),P(3.4,1.9,2.7),P(1.8,1.9,2.7)],'fill="#94a3b8"')+poly(nbS,`fill="${s.p1?'#1B52D7':'#334155'}" stroke="#1f2937"`);
  if(s.p1) front+=poly([P(2.05,.9,2.85),P(3.15,.9,2.85),P(3.15,.9,3.55),P(2.05,.9,3.55)],'fill="#5B8CFF" opacity=".6"');
  // ventilador
  const fb=P(7.4,3.6,0), fc=P(7.4,3.6,3.4);
  front+=`<ellipse cx="${f(fb[0])}" cy="${f(fb[1])}" rx="16" ry="7" fill="#cbd5e1"/><line x1="${f(fb[0])}" y1="${f(fb[1])}" x2="${f(fc[0])}" y2="${f(fc[1])}" stroke="#94a3b8" stroke-width="3"/>
    <circle cx="${f(fc[0])}" cy="${f(fc[1])}" r="22" fill="none" stroke="#94a3b8" stroke-width="1.5"/><g>${[0,120,240].map(a=>`<ellipse cx="${f(fc[0])}" cy="${f(fc[1]-11)}" rx="5" ry="11" fill="#cbd5e1" transform="rotate(${a} ${f(fc[0])} ${f(fc[1])})"/>`).join('')}${s.p2?`<animateTransform attributeName="transform" type="rotate" from="0 ${f(fc[0])} ${f(fc[1])}" to="360 ${f(fc[0])} ${f(fc[1])}" dur=".35s" repeatCount="indefinite"/>`:''}</g><circle cx="${f(fc[0])}" cy="${f(fc[1])}" r="4" fill="#64748b"/>`;
  // cabos
  const o=onW('R',op,oz);
  if(s.p1){ const t=P(2.2,1.6,2.7); front+=`<path d="M${f(o[0]-4)} ${f(o[1])} C ${f(o[0]-4)} ${f(o[1]+40)}, ${f(t[0])} ${f(t[1]+50)}, ${f(t[0])} ${f(t[1])}" fill="none" stroke="#1f2937" stroke-width="2"/>`; }
  if(s.p2){ front+=`<path d="M${f(o[0]+4)} ${f(o[1])} C ${f(o[0]+10)} ${f(o[1]+40)}, ${f(fb[0]-20)} ${f(fb[1]+6)}, ${f(fb[0])} ${f(fb[1])}" fill="none" stroke="#1f2937" stroke-width="2"/>`; }
  // tomada 2x
  front+=poly(rectW('R',op-.75,op+.75,oz-.45,oz+.45),'fill="#fff" stroke="#9aa6bd"');
  [['p1',op-.35],['p2',op+.35]].forEach(([k,p])=>{ const c=onW('R',p,oz);
    front+=`<g data-k="${k}" style="cursor:pointer"><ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="6.5" ry="7.5" fill="${s[k]?'#1B52D7':'#F1F4F9'}" stroke="#AEB8CB"/><circle cx="${f(c[0]-2)}" cy="${f(c[1]-1)}" r="1.1" fill="${s[k]?'#fff':'#475569'}"/><circle cx="${f(c[0]+2)}" cy="${f(c[1]-1)}" r="1.1" fill="${s[k]?'#fff':'#475569'}"/><circle cx="${f(c[0])}" cy="${f(c[1]+2.5)}" r="1.1" fill="${s[k]?'#fff':'#475569'}"/>${poly(rectW('R',p-.38,p+.38,oz-.6,oz+.6),'fill="transparent"')}</g>`; });
  const W_=(s.p1?65:0)+(s.p2?120:0);
  front+=label(op,0,oz+.4,'Tomada 2P+T · 0,30 m',-10,-46)+label(2.6,1.4,3.8,s.p1?'Notebook 65 W':'Notebook (clique na tomada)',-70,-30)+label(7.4,3.6,4.6,s.p2?'Ventilador 120 W':'Ventilador',50,-22);
  front+=`<g transform="translate(${OX+150} 30)"><rect width="150" height="54" rx="12" fill="#fff" stroke="#E3E8F2"/><text x="14" y="20" font-size="9" letter-spacing="1.2" fill="#767888">CARGA CONECTADA</text><text x="14" y="42" font-size="18" font-weight="700" font-family="JetBrains Mono" fill="#021C8B">${W_} W · ${(W_/127).toFixed(2).replace('.',',')} A</text></g>`;
  return {back,front};
}
function sceneUsb(s){
  const on=!!s.c; let back='', front='';
  const op=4.6, oz=2.6;
  const fe=[P(0,3.25,5.6),P(0,3.25,H),P(.3,3.25,H),P(.3,.3,H),P(op,.3,H),P(op,0,H),P(op,0,oz+.5)];
  back+=conduit(fe)+wire(fe,C.F,on?2:1)+wire(fe.map(q=>[q[0]+3,q[1]+1.5]),C.N,on?2:1);
  front+=box(3.6,.4,0,2,1.6,2.2,'#E7EBF3');
  const ph=[P(4.3,.9,2.2),P(5.1,.9,2.2),P(5.1,1.5,2.2),P(4.3,1.5,2.2)];
  front+=poly(ph,`fill="#0f172a" stroke="${on?'#22c55e':'#475569'}"`);
  const o=onW('R',op,oz), pc=P(4.7,1.2,2.2);
  if(on) front+=`<path d="M${f(o[0])} ${f(o[1])} C ${f(o[0])} ${f(o[1]+30)}, ${f(pc[0])} ${f(pc[1]-30)}, ${f(pc[0])} ${f(pc[1])}" fill="none" stroke="#e5e7eb" stroke-width="2"/>`;
  front+=`<g data-k="c" style="cursor:pointer">${poly(rectW('R',op-.6,op+.6,oz-.5,oz+.5),'fill="#fff" stroke="#9aa6bd"')}${poly(rectW('R',op-.35,op-.05,oz-.12,oz+.12),`fill="${on?'#22c55e':'#334155'}"`)}${poly(rectW('R',op+.05,op+.35,oz-.12,oz+.12),'fill="#334155"')}${poly(rectW('R',op-.8,op+.8,oz-.7,oz+.7),'fill="transparent"')}</g>`;
  front+=label(op,0,oz+.4,'Tomada USB 5 V',20,-40)+label(4.7,1.2,2.4,on?`⚡ ${Math.round(s.bat)}% carregando`:`${Math.round(s.bat)}% · clique p/ conectar`,-60,-30);
  return {back,front};
}

LM.room3d = function(id, st){
  let sc;
  if(id==='pulsador') sc=scenePulsador(st);
  else if(id==='tomada') sc=sceneTomada(st);
  else if(id==='usb') sc=sceneUsb(st);
  else {
    const cfg=SCENES[id](st);
    sc=lightingScene(cfg, st);
    if(id==='dimmer') sc.front+=dimmerKnob('R',4.2,SW_Z,(+st.v||0)/100);
    const sw=cfg.switches;
    sc.front+=label(sw[0].w==='R'?sw[0].p:0, sw[0].w==='R'?0:sw[0].p, SW_Z+.7, id==='dimmer'?`Dimmer · ${st.v}%`:'Interruptor · 1,20 m', sw[0].w==='R'?-30:-40, -34);
    if(sw.length>1){ const l=sw[sw.length-1]; sc.front+=label(l.w==='R'?l.p:0,l.w==='R'?0:l.p,SW_Z+.7, id==='intermediario'?'Paralelo 2':'Paralelo 2', 34,-30); }
    if(id==='intermediario') sc.front+=label(2.2,0,SW_Z+.7,'Intermediário',-30,-54);
    const L=cfg.lamps[0]; sc.front+=label(L[0],L[1],H,'Ponto de luz (teto)',60,-6);
  }
  return `<svg viewBox="0 0 640 468" class="room3d" style="width:100%;user-select:none">${roomBase()}${sc.back}${label(0,3.25,5.7,'QD · Quadro',-34,-20)}${sc.front}</svg>`;
};
})();
