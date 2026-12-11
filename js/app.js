/* LM Project Station — router, home, search */
(function(){
const {h,$,$$,categories,tools,cat} = LM;
const app = $('#app');
$('#yr').textContent = new Date().getFullYear();

/* nav */
/* nav */
$('#topnav').innerHTML = `<a href="#/" data-k="home">Início</a>` + categories.map(c=>`<a href="#/c/${c.id}" data-k="${c.id}"><i style="background:${c.hex}"></i>${c.name}</a>`).join('');

const pad = n => String(n).padStart(2,'0');
function card(t){
  const c = cat(t.category);
  return `<a class="tool-card reveal" href="#/t/${t.id}" style="--c:${c.hex}">
    <div class="tc-art"><div class="tc-inside">${LM.cover?LM.cover(t):(t.art||'')}</div><div class="tc-glass"><div class="tg-mark"><svg viewBox="0 0 24 24">${c.icon}</svg></div><span class="tg-name">${t.short||t.title}</span><span class="tg-hint">Passe o mouse para ver por dentro</span></div><div class="tc-lens"></div>${t.norm?`<span class="tc-norm">${t.norm}</span>`:''}</div>
    <div class="tc-body">
      <span class="tc-cat"><i></i>${c.name}</span>
      <h3>${t.title}</h3><p>${t.desc}</p>
      <div class="tc-cta"><span>Abrir ferramenta</span><span class="tc-arrow">${LM.icons.arrow}</span></div>
    </div></a>`;
}

function sectionFor(c, list){
  return `<section class="cat-section" id="sec-${c.id}" style="--c:${c.hex}">
    <div class="cat-head reveal"><span class="cat-icon"><svg viewBox="0 0 24 24" stroke="currentColor">${c.icon}</svg></span><div><h2>${c.name}</h2><p>${c.desc}</p></div>
    <span class="cat-count">${pad(list.length)} ${list.length===1?'ferramenta':'ferramentas'}</span></div>
    <div class="grid">${list.map(card).join('')}</div></section>`;
}

/* linhas de energia do hero — caminhos com pulsos animados */
function flowSvg(){
  const paths=['M-40 420 C 220 380, 300 240, 520 260 S 860 420, 1080 300 S 1360 120, 1500 160',
               'M-40 520 C 260 500, 420 420, 640 440 S 980 560, 1200 470 S 1420 340, 1500 360',
               'M-40 200 C 180 230, 330 120, 560 140 S 900 260, 1120 180 S 1380 60, 1500 90',
               'M-40 330 C 240 300, 400 360, 700 330 S 1050 200, 1260 250 S 1440 300, 1500 280'];
  return `<svg class="flow" viewBox="0 0 1440 600" preserveAspectRatio="none"><defs><linearGradient id="fl" x1="0" x2="1"><stop offset="0" stop-color="#1B52D7" stop-opacity="0"/><stop offset=".5" stop-color="#1B52D7" stop-opacity=".55"/><stop offset="1" stop-color="#021C8B" stop-opacity="0"/></linearGradient></defs>
    ${paths.map((d,i)=>`<path d="${d}" class="fl-base"/><path d="${d}" class="fl-pulse" style="animation-delay:${-i*1.7}s;animation-duration:${6+i*1.3}s"/>`).join('')}</svg>`;
}

function renderHome(catId, query=''){
  const quick=[['dimensionamento-condutores','Condutores NBR 5410'],['tabelas-nbr5410','Tabelas da norma'],['dimensionamento-fotovoltaico','Sistema fotovoltaico'],['triangulo-potencias','Triângulo de potências']];
  app.innerHTML = `<div class="page">
    <section class="hero" id="hero">
      <div class="hero-bg" aria-hidden="true"><div class="mesh"></div>${flowSvg()}<div class="hero-mark" data-depth="14">${LM.logo.symbol('currentColor')}</div></div>
      <div class="hero-float" aria-hidden="true">
        <span class="fchip" data-depth="26" style="left:6%;top:14%"><b>I<sub>Z</sub>' ≥ I<sub>B</sub></b><small>NBR 5410</small></span>
        <span class="fchip" data-depth="-18" style="left:8%;top:70%"><b>ΔV ≤ 4%</b><small>Queda de tensão</small></span>
        <span class="fchip" data-depth="22" style="right:7%;top:64%"><b>E<sub>d</sub> = HSP·A·η·TD</b><small>Geração FV</small></span>
        <span class="fchip" data-depth="-24" style="right:6%;top:16%"><b>cos φ 0,92</b><small>Fator de potência</small></span>
      </div>
      <div class="wrap hero-in">
        <span class="eyebrow"><span class="eb-ico">${LM.logo.symbol('#fff')}</span>Ferramentas de engenharia</span>
        <h1>Engenharia de precisão,<br><em>com elegância.</em></h1>
        <p class="lead">Calculadoras, tabelas normativas e guias interativos para projetos elétricos, fotovoltaicos e BIM — reunidos em um só lugar.</p>
        <div class="hero-search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="homeSearch" placeholder="O que você quer calcular hoje?" value="${query.replace(/"/g,'&quot;')}"><kbd>Ctrl K</kbd></div>
        <div class="quick"><span>Mais usadas</span>${quick.filter(q=>LM.byId[q[0]]).map(q=>`<a href="#/t/${q[0]}">${q[1]}</a>`).join('')}</div>
        <div class="hero-stats">
          <div><b data-count="${tools.length}">0</b><span>Ferramentas</span></div>
          <div><b data-count="${categories.length}">0</b><span>Categorias</span></div>
          <div><b data-count="16">0</b><span>Tabelas da NBR 5410</span></div>
        </div>
      </div>
    </section>
    <div class="wrap">
      <div class="cat-tabs" id="catTabs"><span class="ct-ink"></span>
        <button class="cat-tab ${!catId?'active':''}" data-c="">Todas <span class="n">${tools.length}</span></button>
        ${categories.map(c=>`<button class="cat-tab ${catId===c.id?'active':''}" data-c="${c.id}" style="--c:${c.hex}"><i></i>${c.name} <span class="n">${tools.filter(t=>t.category===c.id).length}</span></button>`).join('')}
      </div>
      <div id="sections"></div>
    </div></div>`;
  const draw = ()=>{
    const qv = $('#homeSearch').value.trim().toLowerCase();
    const m = t => !qv || (t.title+' '+t.desc+' '+(t.keywords||'')+' '+cat(t.category).name).toLowerCase().includes(qv);
    const html = categories.filter(c=>!catId||c.id===catId).map(c=>{ const l=tools.filter(t=>t.category===c.id && m(t)); return l.length?sectionFor(c,l):''; }).join('');
    $('#sections').innerHTML = html || `<div class="empty">Nenhuma ferramenta encontrada para “${qv}”.</div>`;
    wireCards(); observe();
  };
  $('#homeSearch').addEventListener('input',draw);
  $$('.cat-tab').forEach(b=>b.onclick=()=>{ location.hash = b.dataset.c? '#/c/'+b.dataset.c : '#/'; });
  draw(); heroFx(); inkTabs();
  if(catId) setTimeout(()=>$('.cat-tabs').scrollIntoView({behavior:'smooth',block:'start'}),60);
}

/* indicador deslizante das abas */
function inkTabs(){
  const box=$('#catTabs'), ink=$('.ct-ink',box); if(!box) return;
  const go=el=>{ ink.style.width=el.offsetWidth+'px'; ink.style.transform=`translateX(${el.offsetLeft}px)`; ink.style.opacity=1; };
  const act=$('.cat-tab.active',box); requestAnimationFrame(()=>act&&go(act));
  $$('.cat-tab',box).forEach(b=>{ b.addEventListener('mouseenter',()=>go(b)); });
  box.addEventListener('mouseleave',()=>act&&go(act));
  const edge=()=>box.classList.toggle('at-end',box.scrollLeft+box.clientWidth>=box.scrollWidth-4);
  box.addEventListener('scroll',edge,{passive:true}); edge();
  if(act&&box.scrollWidth>box.clientWidth) box.scrollLeft=Math.max(0,act.offsetLeft-24);
  window.addEventListener('resize',()=>{ act&&go(act); edge(); });
}

/* parallax + contagem dos números */
function heroFx(){
  const hero=$('#hero'); if(!hero) return;
  const els=$$('[data-depth]',hero);
  hero.addEventListener('mousemove',e=>{ const r=hero.getBoundingClientRect(); const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
    hero.style.setProperty('--hx',(x*100+50)+'%'); hero.style.setProperty('--hy',(y*100+50)+'%');
    els.forEach(el=>{ const d=+el.dataset.depth; el.style.translate=`${x*d}px ${y*d}px`; }); });
  hero.addEventListener('mouseleave',()=>els.forEach(el=>el.style.translate='0 0'));
  $$('[data-count]',hero).forEach((el,i)=>{ const to=+el.dataset.count, t0=performance.now()+300+i*120;
    const step=t=>{ const k=Math.max(0,Math.min(1,(t-t0)/1100)), e=1-Math.pow(1-k,4); el.textContent=pad(Math.round(to*e)); if(k<1) requestAnimationFrame(step); }; requestAnimationFrame(step); });
}

/* cartões: inclinação 3D + holofote */
function wireCards(){
  $$('.tool-card').forEach(c=>{
    c.addEventListener('mousemove',e=>{ const r=c.getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
      c.style.setProperty('--mx',x*100+'%'); c.style.setProperty('--my',y*100+'%');
      const a=c.querySelector('.tc-art'); if(a){ const ra=a.getBoundingClientRect(); a.style.setProperty('--ax',(e.clientX-ra.left)+'px'); a.style.setProperty('--ay',(e.clientY-ra.top)+'px'); }
      c.style.setProperty('--ry',((x-.5)*8).toFixed(2)+'deg'); c.style.setProperty('--rx',((.5-y)*6).toFixed(2)+'deg'); });
    c.addEventListener('mouseleave',()=>{ c.style.setProperty('--rx','0deg'); c.style.setProperty('--ry','0deg'); });
  });
}
let io;
function observe(){
  io && io.disconnect();
  io = new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} }),{threshold:.08});
  $$('.reveal').forEach((el,i)=>{ el.style.transitionDelay = Math.min(i%6,5)*60+'ms'; io.observe(el); });
}

function renderTool(id, arg){
  const t = LM.byId[id];
  if(!t){ app.innerHTML = `<div class="wrap page"><div class="empty mt">Ferramenta não encontrada. <a class="gold" href="#/">Voltar ao início</a></div></div>`; return; }
  app.innerHTML = `<div class="wrap page" id="toolRoot"></div>`;
  t.render($('#toolRoot'), arg);
  LM.initRanges(app);
  document.title = t.title + ' — LM Project Station';
}

function route(){
  const hs = location.hash.replace(/^#/,'') || '/';
  const parts = hs.split('/').filter(Boolean);
  window.scrollTo({top:0});
  document.title = 'LM Project Station — Ferramentas de Engenharia';
  let k='home';
  if(parts[0]==='t') { renderTool(parts[1], parts[2]); k = LM.byId[parts[1]]?.category; }
  else if(parts[0]==='c') { renderHome(parts[1]); k=parts[1]; }
  else renderHome();
  $$('#topnav a').forEach(a=>a.classList.toggle('active',a.dataset.k===k));
}
window.addEventListener('hashchange',route);
route();

/* command palette */
const ck = $('#cmdk'), ci = $('#cmdkInput'), cl = $('#cmdkList');
let sel=0, items=[];
function openCk(){ ck.hidden=false; ci.value=''; drawCk(); setTimeout(()=>ci.focus(),10); }
function closeCk(){ ck.hidden=true; }
function drawCk(){
  const q=ci.value.toLowerCase();
  items = tools.filter(t=>(t.title+' '+t.desc+' '+(t.keywords||'')).toLowerCase().includes(q));
  sel = Math.min(sel, Math.max(0,items.length-1));
  cl.innerHTML = items.map((t,i)=>`<div class="cmdk-item ${i===sel?'sel':''}" data-i="${i}"><i style="background:${cat(t.category).hex}"></i><b>${t.title}</b><span>${cat(t.category).name}</span></div>`).join('') || `<div class="cmdk-item muted">Nada encontrado</div>`;
  $$('.cmdk-item[data-i]',cl).forEach(el=>el.onclick=()=>{ location.hash='#/t/'+items[+el.dataset.i].id; closeCk(); });
}
$('#cmdkBtn').onclick=openCk;
ck.addEventListener('click',e=>{ if(e.target===ck) closeCk(); });
ci.addEventListener('input',()=>{ sel=0; drawCk(); });
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='k'){ e.preventDefault(); ck.hidden?openCk():closeCk(); }
  if(ck.hidden) return;
  if(e.key==='Escape') closeCk();
  if(e.key==='ArrowDown'){ sel=Math.min(items.length-1,sel+1); drawCk(); e.preventDefault(); }
  if(e.key==='ArrowUp'){ sel=Math.max(0,sel-1); drawCk(); e.preventDefault(); }
  if(e.key==='Enter' && items[sel]){ location.hash='#/t/'+items[sel].id; closeCk(); }
});
})();
