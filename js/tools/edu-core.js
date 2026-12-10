/* Eletricidade — utilitários didáticos compartilhados (aula, fórmulas, laboratório, exercício) */
(function(){
const {$,$$,fmt} = LM;
const EMENTA = {
  lab:{n:'Laboratório de Eletricidade', a:'1º ano'},
  elet:{n:'Eletricidade', a:'2º ano'}
};
const BIB = {
  boy:'BOYLESTAD, R. L. Introdução à Análise de Circuitos. 13. ed. Pearson, 2018.',
  gus:'GUSSOW, M. Eletricidade Básica. McGraw-Hill, 2009.',
  cap:'CAPUANO, F. G.; MARINO, M. A. M. Laboratório de Eletricidade e Eletrônica. 24. ed. Érica, 2009.',
  rob:'ROBBINS, A. H.; MILLER, W. C. Análise de Circuitos: teoria e prática. v. 1. Cengage, 2010.'
};
/* notação de engenharia: 0,0047 → 4,7 m */
const PFX=[[1e9,'G'],[1e6,'M'],[1e3,'k'],[1,''],[1e-3,'m'],[1e-6,'µ'],[1e-9,'n'],[1e-12,'p']];
function eng(v,unit='',d=2){
  if(!isFinite(v)) return '—';
  if(v===0) return '0 '+unit;
  const a=Math.abs(v); const p=PFX.find(([k])=>a>=k*0.9995)||PFX[PFX.length-1];
  const x=v/p[0]; const dd = Math.abs(x)>=100?Math.max(0,d-2):Math.abs(x)>=10?Math.max(0,d-1):d;
  return fmt(x,dd)+' '+p[1]+unit;
}
LM.eng = eng;

LM.edu = {
  EMENTA, BIB, eng,
  /* cabeçalho da aula com referência à ementa */
  ref(){ return ''; },
  _refOld(key, topicos){ const e=EMENTA[key]; return `<div class="edu-ref"><span class="edu-ref-k">${LM.icons.book}Ementa</span><b>${e.n}</b><span class="muted">· ${e.a} · Curso Técnico em Eletrotécnica</span>${topicos?`<span class="edu-topics">${topicos.map(t=>`<i>${t}</i>`).join('')}</span>`:''}</div>`; },
  kpis(list){ return list.map(k=>`<div class="kpi" style="--k:${k[3]||'var(--blue)'}"><div class="lbl">${k[0]}</div><div class="val" style="color:${k[3]||'var(--text)'}">${k[1]}<small>${k[2]||''}</small></div>${k[4]?`<div class="sub">${k[4]}</div>`:''}</div>`).join(''); },
  /* bloco de conteúdo técnico: Conceito → Fórmulas → Laboratório → Exercício, em sequência */
  lesson(host, cfg){
    const secs=[['teoria','Conceito'],['formulas','Fórmulas'],['lab','No laboratório'],['ex','Exercício']].filter(t=>cfg[t[0]]);
    const body={
      teoria:()=>`<div class="lesson-text">${cfg.teoria}</div>`,
      formulas:()=>`<div class="fgrid">${cfg.formulas.map(f=>`<div class="fcard"><div class="fexpr">${f[0]}</div><div class="fname">${f[1]}</div>${f[2]?`<div class="fvars">${f[2]}</div>`:''}</div>`).join('')}</div>`,
      lab:()=>`<div class="labgrid"><div><div class="lab-h">Roteiro de prática</div><ol class="steps-ol">${cfg.lab.steps.map(s=>`<li>${s}</li>`).join('')}</ol></div>
        <div><div class="lab-h">Materiais</div><div class="lab-mat">${cfg.lab.mat.map(m=>`<span>${m}</span>`).join('')}</div>
        <div class="lab-h" style="margin-top:18px">Segurança</div>${cfg.lab.seg.map(s=>`<div class="note warn" style="margin-bottom:8px">${LM.icons.info}<div>${s}</div></div>`).join('')}</div></div>`,
      ex:()=>`<div id="lsQuiz"></div>`
    };
    host.innerHTML = `<div class="panel lesson"><div class="lesson-head"><div><div class="lesson-kick">Conteúdo técnico</div><h3>${cfg.title||'Entenda o conceito'}</h3></div>
      <div class="lesson-nav">${secs.map((t,i)=>`<a data-go="${t[0]}"><b>${i+1}</b>${t[1]}</a>`).join('')}</div></div>
      ${secs.map((t,i)=>`<section class="lesson-sec" data-sec="${t[0]}"><div class="lesson-sec-h"><span>${String(i+1).padStart(2,'0')}</span><h4>${t[1]}</h4></div><div class="lesson-body">${body[t[0]]()}</div></section>`).join('')}
      ${cfg.bib?`<div class="lesson-bib"><span>Bibliografia</span>${cfg.bib.map(b=>`<div>${BIB[b]||b}</div>`).join('')}</div>`:''}</div>`;
    $$('.lesson-nav a',host).forEach(a=>a.onclick=()=>$(`[data-sec="${a.dataset.go}"]`,host).scrollIntoView({behavior:'smooth',block:'start'}));
    function quiz(){
      const box=$('#lsQuiz',host); if(!box) return;
      const q=cfg.ex();
      box.innerHTML=`<div class="quiz"><div class="quiz-q"><span class="quiz-tag">Questão</span>${q.q}</div>
        <div class="row" style="gap:10px;flex-wrap:wrap"><div class="input-unit" style="max-width:220px"><input class="input" id="qzA" type="number" step="any" placeholder="Sua resposta"><span>${q.unit}</span></div>
        <button class="btn btn-gold" id="qzC">Verificar</button><button class="btn btn-ghost" id="qzN">${LM.icons.reset} Nova questão</button><button class="btn btn-ghost" id="qzS">Ver resolução</button></div>
        <div id="qzR" class="mt-s"></div></div>`;
      const res=$('#qzR',host);
      const check=()=>{ const v=LM.num($('#qzA',host).value); const ok=Math.abs(v-q.ans)<=Math.abs(q.ans)*(q.tol||0.02)+1e-9;
        res.innerHTML=`<div class="note ${ok?'ok':'bad'}">${LM.icons[ok?'check':'x']}<div>${ok?'Correto! ':'Ainda não. '}${ok?'Resposta: <b class="mono">'+fmt(q.ans,q.dec??2)+' '+q.unit+'</b>':'Revise a fórmula e tente de novo — ou veja a resolução.'}</div></div>`; };
      $('#qzC',host).onclick=check; $('#qzA',host).onkeydown=e=>{ if(e.key==='Enter') check(); };
      $('#qzN',host).onclick=quiz;
      $('#qzS',host).onclick=()=>{ res.innerHTML=`<div class="sol"><div class="lab-h">Resolução</div>${q.sol}<div class="sol-ans">Resposta: <b class="mono">${fmt(q.ans,q.dec??2)} ${q.unit}</b></div></div>`; };
    }
    quiz();
  },
  rnd(a,b,step=1){ return Math.round((a+Math.random()*(b-a))/step)*step; },
  pick(a){ return a[Math.floor(Math.random()*a.length)]; },
  /* elementos SVG reutilizáveis */
  svg:{
    arrowDefs(list){ return `<defs>${list.map(([id,c])=>`<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="${c}"/></marker>`).join('')}</defs>`; },
    resistor(x,y,w,vert,lbl,col='#13111F'){ // zigue-zague
      const n=6, seg=w/(n+2); let d='';
      if(!vert){ d=`M${x} ${y} h${seg}`; for(let i=0;i<n;i++) d+=` l${seg/2} ${i%2?7:-7} l${seg/2} ${i%2?-7:7}`; d+=` h${seg}`; }
      else { d=`M${x} ${y} v${seg}`; for(let i=0;i<n;i++) d+=` l${i%2?7:-7} ${seg/2} l${i%2?-7:7} ${seg/2}`; d+=` v${seg}`; }
      return `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linejoin="round"/>`+(lbl?(vert?`<text x="${x+14}" y="${y+w/2+4}" font-size="12" font-family="JetBrains Mono" fill="${col}">${lbl}</text>`:`<text x="${x+w/2}" y="${y-14}" text-anchor="middle" font-size="12" font-family="JetBrains Mono" fill="${col}">${lbl}</text>`):'');
    },
    battery(x,y,vert,lbl){ // centro em x,y
      return vert? `<line x1="${x-14}" y1="${y-5}" x2="${x+14}" y2="${y-5}" stroke="#13111F" stroke-width="2.4"/><line x1="${x-7}" y1="${y+5}" x2="${x+7}" y2="${y+5}" stroke="#13111F" stroke-width="4"/><text x="${x+18}" y="${y-8}" font-size="11" fill="#ef4444" font-family="JetBrains Mono">+</text>${lbl?`<text x="${x-22}" y="${y+4}" text-anchor="end" font-size="12" font-family="JetBrains Mono" fill="#13111F">${lbl}</text>`:''}`
        : `<line x1="${x-5}" y1="${y-14}" x2="${x-5}" y2="${y+14}" stroke="#13111F" stroke-width="2.4"/><line x1="${x+5}" y1="${y-7}" x2="${x+5}" y2="${y+7}" stroke="#13111F" stroke-width="4"/>${lbl?`<text x="${x}" y="${y-22}" text-anchor="middle" font-size="12" font-family="JetBrains Mono" fill="#13111F">${lbl}</text>`:''}`;
    },
    /* fluxo de corrente animado sobre um caminho */
    flow(d,speed,col='#1B52D7'){ if(speed<=0.001) return ''; const dur=Math.max(.25,2.4/speed); return `<path d="${d}" fill="none" stroke="${col}" stroke-width="3.2" stroke-dasharray="2 16" stroke-linecap="round" opacity=".85"><animate attributeName="stroke-dashoffset" from="36" to="0" dur="${dur.toFixed(2)}s" repeatCount="indefinite"/></path>`; }
  }
};
})();
