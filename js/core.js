/* LM Project Station — core helpers, registry, charts */
(function(){
const LM = window.LM = {tools:[], byId:{}};

LM.categories = [
  {id:'eletricidade', name:'Eletricidade', color:'var(--cat-elet)', hex:'#0891B2',
   desc:'Leis, princípios e laboratório de eletricidade — simuladores interativos com conteúdo técnico, roteiros de prática e exercícios.',
   icon:'<path d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4"/><circle cx="12" cy="12" r="4"/>'},
  {id:'eletrica-bt', name:'Elétrica BT', color:'var(--cat-bt)', hex:'#1B52D7',
   desc:'Dimensionamento de circuitos de baixa tensão conforme NBR 5410, potências e grandezas elétricas.',
   icon:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'},
  {id:'energia-solar', name:'Energia Solar', color:'var(--cat-solar)', hex:'#E08A00',
   desc:'Dimensionamento fotovoltaico completo e estimativa de geração mensal de energia.',
   icon:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'},
  {id:'instalacoes', name:'Instalações', color:'var(--cat-inst)', hex:'#0F9F62',
   desc:'Esquemas de ligação interativos: interruptores, tomadas, dimmers e pulsadores.',
   icon:'<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0z M12 18v4"/>'},
  {id:'conhecimentos', name:'Conhecimentos Práticos', color:'var(--cat-know)', hex:'#6D4AE0',
   desc:'Referências rápidas para o dia a dia do projetista: BIM, atalhos e boas práticas.',
   icon:'<path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6.5A2.5 2.5 0 0 0 4 21.5zM4 19.5A2.5 2.5 0 0 1 6.5 17H19"/>'}
];
LM.cat = id => LM.categories.find(c=>c.id===id);

LM.register = function(tool){ LM.tools.push(tool); LM.byId[tool.id]=tool; };

/* ---------- DOM helpers ---------- */
LM.h = function(html){ const t=document.createElement('template'); t.innerHTML=html.trim(); return t.content.firstElementChild; };
LM.$ = (sel,root=document)=>root.querySelector(sel);
LM.$$ = (sel,root=document)=>Array.from(root.querySelectorAll(sel));
LM.num = v => { if(typeof v==='number') return v; const n=parseFloat(String(v).replace(',','.')); return isFinite(n)?n:0; };
LM.fmt = (v,d=2) => (isFinite(v)?v:0).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
LM.money = v => (isFinite(v)?v:0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
LM.clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
LM.MONTHS = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
LM.DAYS = [31,28,31,30,31,30,31,31,30,31,30,31];

LM.toast = function(msg){ const t=document.getElementById('toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(t._t); t._t=setTimeout(()=>t.classList.remove('show'),2200); };

/* range fill */
LM.paintRange = function(r){ const p=(r.value-r.min)/(r.max-r.min)*100; r.style.setProperty('--p',p+'%'); };
document.addEventListener('input',e=>{ if(e.target.type==='range') LM.paintRange(e.target); });
LM.initRanges = root => LM.$$('input[type=range]',root).forEach(LM.paintRange);

/* animated number */
LM.animateNum = function(el,to,dec=2,suffix=''){
  const from = el._v ?? 0; el._v = to; const t0=performance.now(), dur=550;
  cancelAnimationFrame(el._raf);
  const step=t=>{ const k=Math.min(1,(t-t0)/dur), e=1-Math.pow(1-k,3); el.textContent=LM.fmt(from+(to-from)*e,dec)+suffix; if(k<1) el._raf=requestAnimationFrame(step); };
  el._raf=requestAnimationFrame(step);
};

/* persistence */
LM.store = {
  get(k,def){ try{ const v=localStorage.getItem('lm:'+k); return v?JSON.parse(v):def; }catch(e){ return def; } },
  set(k,v){ try{ localStorage.setItem('lm:'+k,JSON.stringify(v)); }catch(e){} }
};

LM.icons = {
  arrow:'<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  back:'<svg viewBox="0 0 24 24"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>',
  print:'<svg viewBox="0 0 24 24"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z"/></svg>',
  info:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>',
  check:'<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>',
  x:'<svg viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  reset:'<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></svg>',
  save:'<svg viewBox="0 0 24 24"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2zM17 21v-8H7v8M7 3v5h8"/></svg>',
  copy:'<svg viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  book:'<svg viewBox="0 0 24 24"><path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6.5A2.5 2.5 0 0 0 4 21.5zM4 19.5A2.5 2.5 0 0 1 6.5 17H19"/></svg>'
};

/* ---------- Marca LM Project Station (vetor extraído do manual da marca) ---------- */
const SYMBOL_D = 'M925.3,418.42C925.3,410.12 918.57,403.39 910.27,403.39L828.48,403.39C824.94,403.39 821.53,404.63 818.81,406.91L788.72,432.15L758.61,406.89C755.91,404.63 752.48,403.39 748.95,403.39L589.05,403.39C580.75,403.39 574.02,410.12 574.02,418.42L574.02,661.58C574.02,669.88 580.75,676.61 589.05,676.61L910.27,676.61C918.57,676.61 925.3,669.88 925.3,661.58ZM933.4,418.42L933.4,661.58C933.4,674.33 923.03,684.71 910.27,684.71L589.05,684.71C576.29,684.71 565.92,674.33 565.92,661.58L565.92,418.42C565.92,405.67 576.29,395.29 589.05,395.29L748.95,395.29C754.38,395.29 759.65,397.21 763.82,400.68L788.72,421.58L813.61,400.71C817.77,397.21 823.05,395.29 828.48,395.29L910.27,395.29C923.03,395.29 933.4,405.67 933.4,418.42M886.29,637.55L886.29,515.79L847.26,637.55ZM691.12,452.14L691.14,520.45L613.08,630.43L728,534.01L788.72,584.97L886.29,503.08L886.29,452.14L788.72,534.01ZM613.07,637.55L790.67,637.55L728,584.96ZM652.11,537.76L613.07,619.74L613.07,477.58L652.11,444.83Z';
const WORD_D = 'M1300.22,639.45L1298.16,639.45L1283.66,596.71L1264.81,596.71L1264.81,658.47L1277.32,658.47L1277.32,615.73L1279.3,615.73L1294.37,658.47L1312.65,658.47L1312.65,596.71L1300.22,596.71ZM1242.24,627.59C1242.24,616.31 1233.42,608.48 1223.05,608.48C1212.75,608.48 1203.94,616.31 1203.94,627.67C1203.94,638.87 1212.75,646.69 1223.05,646.69C1233.42,646.69 1242.24,638.87 1242.24,627.59M1256.48,627.59C1256.48,644.96 1241.9,659.29 1223.05,659.29C1204.27,659.29 1189.69,644.96 1189.69,627.59C1189.69,610.21 1204.27,595.88 1223.05,595.88C1241.9,595.88 1256.48,610.21 1256.48,627.59M1155.27,609.06L1163.5,609.06L1163.5,646.12L1155.27,646.12L1155.27,658.47L1185.57,658.47L1185.57,646.12L1177.34,646.12L1177.34,609.06L1185.57,609.06L1185.57,596.71L1155.27,596.71ZM1104.46,609.06L1120.18,609.06L1120.18,658.47L1134.02,658.47L1134.02,609.06L1149.75,609.06L1149.75,596.71L1104.46,596.71ZM1087.32,628.82L1083.12,609.06L1080.4,609.06L1076.53,628.82ZM1093.09,596.71L1107.74,658.47L1093.75,658.47L1089.79,640.19L1074.23,640.19L1070.6,658.47L1056.11,658.47L1070.85,596.71ZM1059.4,596.71L1014.11,596.71L1014.11,609.06L1029.84,609.06L1029.84,658.47L1043.67,658.47L1043.67,609.06L1059.4,609.06ZM991.13,621.25L985.61,620.09C979.93,618.94 976.88,617.29 976.88,613.34C976.88,609.72 979.6,607.16 984.62,607.16C990.3,607.16 993.68,610.95 994.42,616.39L1008.26,616.39C1007.35,604.12 998.54,595.88 985.03,595.88C970.54,595.88 962.14,603.95 962.14,614.41C962.14,626.02 969.22,630.63 980.67,632.78L986.1,633.85C992.53,635.25 994.75,637.14 994.75,641.09C994.75,645.54 991.38,648.01 985.86,648.01C980.01,648.01 974.82,644.88 974.08,637.39L960.25,637.39C962.06,652.38 972.76,659.29 986.19,659.29C1000.19,659.29 1009.49,651.63 1009.49,639.61C1009.49,629.07 1003.32,623.47 991.13,621.25M1308.79,508.71L1308.79,521.06L1324.51,521.06L1324.51,570.47L1338.35,570.47L1338.35,521.06L1354.08,521.06L1354.08,508.71ZM1275.76,571.29C1291.24,571.29 1302.93,561.82 1306.15,550.29L1291.98,550.29C1289.18,555.65 1283.42,558.69 1276.09,558.69C1265.71,558.69 1257.48,550.62 1257.48,539.59C1257.48,528.55 1265.71,520.48 1275.92,520.48C1283.91,520.48 1289.59,524.52 1291.9,530.53L1306.06,530.53C1303.76,517.35 1291.57,507.88 1276.09,507.88C1257.23,507.88 1243.23,521.8 1243.23,539.59C1243.23,557.38 1257.31,571.29 1275.76,571.29M1238.2,558.12L1212.51,558.12L1212.51,544.61L1235.73,544.61L1235.73,532.75L1212.51,532.75L1212.51,521.06L1238.2,521.06L1238.2,508.71L1198.75,508.71L1198.75,570.47L1238.2,570.47ZM1173.96,549.47C1173.96,555.89 1170.83,559.02 1165.48,559.02C1159.8,559.02 1157.24,555.15 1156.91,549.31L1143.08,549.31C1143.49,563.39 1152.72,571.29 1165.48,571.29C1179.48,571.29 1187.8,563.22 1187.8,549.72L1187.8,508.71L1173.96,508.71ZM1086.99,539.67C1086.99,550.87 1095.81,558.69 1106.1,558.69C1116.48,558.69 1125.29,550.87 1125.29,539.59C1125.29,528.31 1116.48,520.48 1106.1,520.48C1095.81,520.48 1086.99,528.31 1086.99,539.67M1072.75,539.59C1072.75,522.21 1087.32,507.88 1106.1,507.88C1124.96,507.88 1139.53,522.21 1139.53,539.59C1139.53,556.96 1124.96,571.29 1106.1,571.29C1087.32,571.29 1072.75,556.96 1072.75,539.59M1054.05,526.91C1054.05,523.2 1051.33,521.06 1047.71,521.06L1033.38,521.06L1033.38,532.84L1047.71,532.84C1051.33,532.84 1054.05,530.61 1054.05,526.91M1057.01,543.54L1065.66,570.47L1050.84,570.47L1043.84,545.19L1033.38,545.19L1033.38,570.47L1019.63,570.47L1019.63,508.71L1048.28,508.71C1059.9,508.71 1068.21,516.61 1068.21,526.82C1068.21,534.48 1063.85,540.74 1057.01,543.54M998.62,526.74C998.62,523.12 995.9,521.06 992.53,521.06L978.03,521.06L978.03,532.51L992.53,532.51C995.99,532.51 998.62,530.36 998.62,526.74M1012.79,526.66C1012.79,537.12 1004.72,544.86 993.02,544.86L978.03,544.86L978.03,570.47L964.28,570.47L964.28,508.71L993.02,508.71C1004.72,508.71 1012.79,516.53 1012.79,526.66M1025.14,432.65L1027.53,432.65L1036.75,482.47L1052.57,482.47L1062.45,432.65L1064.75,432.65L1064.75,482.47L1078.51,482.47L1078.51,420.71L1053.22,420.71L1045.73,463.69L1043.84,463.69L1036.75,420.71L1011.39,420.71L1011.39,482.47L1025.14,482.47ZM1003.81,482.47L964.28,482.47L964.28,420.71L978.03,420.71L978.03,470.12L1003.81,470.12Z';
LM.logo = {
  symbol:(c='currentColor')=>`<svg viewBox="563 392 373 296" role="img" aria-label="LM Project Station"><path fill="${c}" d="${SYMBOL_D}"/></svg>`,
  full:(cs='#1B52D7',cw='#F7F9FC')=>`<svg viewBox="560 388 800 302" role="img" aria-label="LM Project Station"><path fill="${cs}" d="${SYMBOL_D}"/><path fill="${cw}" d="${WORD_D}"/></svg>`
};
document.addEventListener('DOMContentLoaded',()=>{
  const b=document.getElementById('brandMark'); if(b) b.innerHTML=LM.logo.full('#021C8B','#13111F');
  const f=document.getElementById('footLogo'); if(f) f.innerHTML=LM.logo.full('#F7F9FC','#F7F9FC');
});

/* ---------- Chart: bars + lines + hline, single axis, hover tooltip ---------- */
/* opts: {labels, series:[{name,color,values,type:'bar'|'line'|'area'|'hline',value,dash}], unit, height, yMax, dec, xEvery} */
LM.chart = function(host, opts){
  host.classList.add('chart');
  host.innerHTML='';
  const W = host.clientWidth || 640, H = opts.height || 280;
  const m = {t:16,r:12,b:30,l:46};
  const iw = W-m.l-m.r, ih = H-m.t-m.b;
  const labels = opts.labels, n = labels.length;
  const all = [];
  opts.series.forEach(s=>{ if(s.type==='hline') all.push(s.value); else all.push(...s.values); });
  let max = opts.yMax || Math.max(1,...all)*1.12;
  const nice = niceStep(max/4); max = Math.ceil(max/nice)*nice;
  const y = v => m.t + ih - (v/max)*ih;
  const band = iw/n;
  const x = i => m.l + band*i + band/2;
  const bars = opts.series.filter(s=>s.type==='bar');
  const gap = 2, bw = Math.min(28, (band*0.62 - gap*(bars.length-1))/Math.max(1,bars.length));
  let svg = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img">`;
  svg += `<defs>${opts.series.map((s,i)=>`<linearGradient id="g${i}${host._uid=(host._uid||Math.random().toString(36).slice(2,7))}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity="${s.type==='area'?.35:1}"/><stop offset="1" stop-color="${s.color}" stop-opacity="${s.type==='area'?0:.75}"/></linearGradient>`).join('')}</defs>`;
  for(let v=0; v<=max+1e-9; v+=nice){
    svg += `<line class="grid-line" x1="${m.l}" x2="${W-m.r}" y1="${y(v)}" y2="${y(v)}"/><text class="axis-txt" x="${m.l-8}" y="${y(v)+4}" text-anchor="end">${fmtAxis(v)}</text>`;
  }
  const every = opts.xEvery || 1;
  labels.forEach((l,i)=>{ if(i%every===0) svg+=`<text class="axis-txt" x="${x(i)}" y="${H-8}" text-anchor="middle">${l}</text>`; });
  opts.series.forEach((s,si)=>{
    const gid = `g${si}${host._uid}`;
    if(s.type==='bar'){
      const bi = bars.indexOf(s);
      const off = (bi - (bars.length-1)/2)*(bw+gap);
      s.values.forEach((v,i)=>{
        const h = Math.max(0, ih*(v/max)); const bx = x(i)+off-bw/2, by = m.t+ih-h; const r=Math.min(4,bw/2,h);
        svg += `<path class="bar" data-i="${i}" fill="url(#${gid})" d="M${bx},${by+h} V${by+r} Q${bx},${by} ${bx+r},${by} H${bx+bw-r} Q${bx+bw},${by} ${bx+bw},${by+r} V${by+h} Z"><animate attributeName="opacity" from="0" to="1" dur=".5s" begin="${i*0.03}s" fill="freeze"/></path>`;
      });
    } else if(s.type==='line' || s.type==='area'){
      const pts = s.values.map((v,i)=>[x(i),y(v)]);
      const d = smooth(pts);
      if(s.type==='area') svg += `<path d="${d} L${pts[pts.length-1][0]},${y(0)} L${pts[0][0]},${y(0)} Z" fill="url(#${gid})"/>`;
      svg += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2" ${s.dash?'stroke-dasharray="5 5"':''} stroke-linecap="round" class="draw"/>`;
      if(s.markers) pts.forEach(p=> svg+=`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${s.color}" stroke="#fff" stroke-width="2"/>`);
    } else if(s.type==='hline'){
      svg += `<line x1="${m.l}" x2="${W-m.r}" y1="${y(s.value)}" y2="${y(s.value)}" stroke="${s.color}" stroke-width="1.5" stroke-dasharray="6 5"/><text x="${W-m.r}" y="${y(s.value)-6}" text-anchor="end" fill="var(--text-2)" font-size="11">${s.name}: ${LM.fmt(s.value,opts.dec??1)} ${opts.unit||''}</text>`;
    }
  });
  if(opts.marker!=null){ svg += `<line x1="${x(opts.marker)}" x2="${x(opts.marker)}" y1="${m.t}" y2="${m.t+ih}" stroke="var(--gold)" stroke-width="1.5" stroke-dasharray="3 4"/><circle cx="${x(opts.marker)}" cy="${m.t}" r="4" fill="var(--gold)"/>`; }
  svg += `<line class="xhair" x1="0" x2="0" y1="${m.t}" y2="${m.t+ih}" stroke="rgba(19,17,31,.25)" stroke-width="1" opacity="0"/>`;
  labels.forEach((l,i)=>{ svg += `<rect class="hit" data-i="${i}" x="${m.l+band*i}" y="${m.t}" width="${band}" height="${ih}"/>`; });
  svg += `</svg>`;
  host.innerHTML = svg + `<div class="chart-tip"></div>`;
  const tip = host.querySelector('.chart-tip'), xh = host.querySelector('.xhair'), svgEl = host.querySelector('svg');
  host.querySelectorAll('.hit').forEach(r=>{
    r.addEventListener('mouseenter',()=>{
      const i=+r.dataset.i;
      host.querySelectorAll('.bar').forEach(b=>b.style.opacity = (+b.dataset.i===i)?1:.35);
      xh.setAttribute('x1',x(i)); xh.setAttribute('x2',x(i)); xh.setAttribute('opacity',1);
      tip.innerHTML = `<div class="tt">${(opts.tipLabels||labels)[i]}</div>` + opts.series.map(s=>`<div class="tr"><span><i class="sw" style="background:${s.color}"></i>${s.name}</span><b>${LM.fmt(s.type==='hline'?s.value:s.values[i],opts.dec??1)} ${opts.unit||''}</b></div>`).join('') + (opts.tipExtra?opts.tipExtra(i):'');
      const sc = svgEl.getBoundingClientRect().width/W;
      let left = x(i)*sc + 14; if(left+170 > host.clientWidth) left = x(i)*sc - 180;
      tip.style.left = left+'px'; tip.style.top = (m.t*sc+8)+'px'; tip.classList.add('show');
    });
    r.addEventListener('mouseleave',()=>{ tip.classList.remove('show'); xh.setAttribute('opacity',0); host.querySelectorAll('.bar').forEach(b=>b.style.opacity=1); });
    if(opts.onClick) r.addEventListener('click',()=>opts.onClick(+r.dataset.i));
  });
  function niceStep(v){ const p=Math.pow(10,Math.floor(Math.log10(v||1))); const f=v/p; return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p; }
  function fmtAxis(v){ return v>=1000? (v/1000).toLocaleString('pt-BR',{maximumFractionDigits:1})+'k' : v.toLocaleString('pt-BR',{maximumFractionDigits:2}); }
  function smooth(p){ if(p.length<2) return ''; let d=`M${p[0][0]},${p[0][1]}`; for(let i=0;i<p.length-1;i++){ const p0=p[i-1]||p[i], p1=p[i], p2=p[i+1], p3=p[i+2]||p2; const c1x=p1[0]+(p2[0]-p0[0])/6, c1y=p1[1]+(p2[1]-p0[1])/6, c2x=p2[0]-(p3[0]-p1[0])/6, c2y=p2[1]-(p3[1]-p1[1])/6; d+=` C${c1x},${Math.min(c1y,y(0))} ${c2x},${Math.min(c2y,y(0))} ${p2[0]},${p2[1]}`; } return d; }
};

/* re-render charts on resize */
LM._charts = new Set();
LM.liveChart = function(host, getOpts){ const fn=()=>{ if(!document.body.contains(host)){ LM._charts.delete(fn); return; } LM.chart(host,getOpts()); }; LM._charts.add(fn); fn(); return fn; };
let rz; window.addEventListener('resize',()=>{ clearTimeout(rz); rz=setTimeout(()=>LM._charts.forEach(f=>f()),150); });

/* donut */
LM.donut = function(host, parts, center){
  const R=70, r=52, C=2*Math.PI*((R+r)/2); const total=parts.reduce((a,p)=>a+p.value,0)||1;
  let off=0, segs='';
  parts.forEach(p=>{ const len=C*p.value/total; segs+=`<circle cx="90" cy="90" r="${(R+r)/2}" fill="none" stroke="${p.color}" stroke-width="${R-r}" stroke-dasharray="${Math.max(0,len-2)} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 90 90)"><title>${p.name}: ${LM.fmt(p.value,1)}%</title></circle>`; off+=len; });
  host.innerHTML=`<svg viewBox="0 0 180 180" style="width:100%;max-width:220px;margin:auto"><circle cx="90" cy="90" r="${(R+r)/2}" fill="none" stroke="rgba(19,17,31,.06)" stroke-width="${R-r}"/>${segs}<text x="90" y="86" text-anchor="middle" fill="var(--text)" font-family="JetBrains Mono" font-size="26" font-weight="700">${center[0]}</text><text x="90" y="108" text-anchor="middle" fill="var(--text-3)" font-size="10" letter-spacing="1.5">${center[1]}</text></svg>`;
};

/* field builders */
LM.field = (id,label,value,unit='',attrs='',hint='') => `<div class="field"><label for="${id}">${label}${hint?`<span class="hint">${hint}</span>`:''}</label><div class="input-unit"><input class="input" id="${id}" type="number" value="${value}" ${attrs}>${unit?`<span>${unit}</span>`:''}</div></div>`;
LM.select = (id,label,opts,value) => `<div class="field"><label for="${id}">${label}</label><select class="input" id="${id}">${opts.map(o=>{ const [v,t]=Array.isArray(o)?o:[o,o]; return `<option value="${v}" ${String(v)===String(value)?'selected':''}>${t}</option>`; }).join('')}</select></div>`;
LM.range = (id,label,value,min,max,step,suffix='') => `<div class="range"><div class="range-head"><span>${label}</span><b id="${id}V">${value}${suffix}</b></div><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"></div>`;

/* page header for tools */
LM.toolHeader = function(tool, extra=''){
  const c = LM.cat(tool.category);
  return `<div class="tool-hero"><div class="crumbs"><a href="#/">Início</a><span>/</span><a href="#/c/${c.id}">${c.name}</a><span>/</span><span style="color:var(--text-2)">${tool.short||tool.title}</span></div>
  <div class="tool-hero-row"><div><span class="chip" style="--c:${c.hex}"><i></i>${c.name}</span>${tool.norm?` <span class="tag">${tool.norm}</span>`:''}
  <h1>${tool.titleHtml||tool.title}</h1><p>${tool.lead||tool.desc}</p></div><div class="actions no-print">${extra}</div></div></div>`;
};
})();
