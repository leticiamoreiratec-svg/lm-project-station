/* Triângulo de potências + correção do fator de potência */
(function(){
const {$,$$,fmt,num} = LM;
LM.register({
  id:'triangulo-potencias', category:'eletricidade', order:9, norm:'S² = P² + Q²',
  title:'Triângulo de Potências', short:'Triângulo de potências',
  desc:'Análise interativa do triângulo de potências: ativa, reativa e aparente, ângulo de fase e banco de capacitores para correção do FP.',
  lead:'Arraste o fator de potência e veja o triângulo se transformar. Inclui o cálculo do banco de capacitores para atingir o FP desejado (mín. 0,92 — REN ANEEL).',
  keywords:'fator de potencia reativo kvar kva kw capacitor cos phi angulo',
  art:`<svg viewBox="0 0 320 170"><path d="M70 140 H250" stroke="#6f9bff" stroke-width="3"/><path d="M250 140 V50" stroke="#3ddc97" stroke-width="3"/><path d="M70 140 L250 50" stroke="#ff6b6b" stroke-width="3"/><path d="M110 140 A40 40 0 0 0 106 122" fill="none" stroke="#3B6BEA" stroke-width="2"/><text x="118" y="132" fill="#3B6BEA" font-size="12" font-family="JetBrains Mono">φ</text><text x="150" y="160" fill="#6f9bff" font-size="12" font-family="JetBrains Mono">P</text><text x="258" y="100" fill="#3ddc97" font-size="12" font-family="JetBrains Mono">Q</text><text x="140" y="88" fill="#ff6b6b" font-size="12" font-family="JetBrains Mono">S</text></svg>`,
  render(root){
    const s = Object.assign({mode:'VI',V:220,I:10,fp:0.92,P:2.02,Q:0.86,sys:'mono',alvo:0.95,ind:true}, LM.store.get('tri',{}));
    root.innerHTML = LM.toolHeader(this) + LM.edu.ref('elet',['Potência em corrente alternada']) + `<div class="layout-2 mt">
      <div class="stack">
        <div class="panel"><div class="panel-title"><h3><span class="num">01</span>Parâmetros de entrada</h3><div class="seg" id="tm"><button data-m="VI" class="${s.mode==='VI'?'on':''}">V · I · FP</button><button data-m="PQ" class="${s.mode==='PQ'?'on':''}">P · Q</button></div></div>
          <div id="tIn"></div>
          <div class="row mt-s"><div class="seg" id="tsys"><button data-s="mono" class="${s.sys==='mono'?'on':''}">Monofásico</button><button data-s="tri" class="${s.sys==='tri'?'on':''}">Trifásico (√3)</button></div><label class="switch"><input type="checkbox" id="ind" ${s.ind?'checked':''}><span class="track"></span>Carga indutiva</label></div>
        </div>
        <div class="kpis" id="tK"></div>
        <div class="panel"><div class="panel-title"><h3><span class="num">02</span>Correção do fator de potência</h3><small>Banco de capacitores</small></div>
          ${LM.range('alvo','FP desejado',s.alvo,0.8,1,0.01,'')}
          <div class="mt" id="tCorr"></div></div>
      </div>
      <div class="stack sticky">
        <div class="panel"><div class="panel-title"><h3>Diagrama do triângulo</h3><div class="legend"><span><i style="background:#6f9bff"></i>P</span><span><i style="background:#3ddc97"></i>Q</span><span><i style="background:#ff6b6b"></i>S</span><span><i style="background:#3B6BEA"></i>Corrigido</span></div></div><div id="tSvg"></div></div>
        <div class="panel"><div class="panel-title"><h3>Entendendo o triângulo</h3></div><div class="list-kv" style="font-size:13px">
          <div><span><b style="color:#6f9bff;font-family:var(--font)">P — Ativa (kW)</b><br><span class="muted">Realiza trabalho útil.</span></span><span class="mono">S · cos φ</span></div>
          <div><span><b style="color:#3ddc97;font-family:var(--font)">Q — Reativa (kVAr)</b><br><span class="muted">Mantém campos magnéticos; oscila entre fonte e carga.</span></span><span class="mono">S · sen φ</span></div>
          <div><span><b style="color:#ff6b6b;font-family:var(--font)">S — Aparente (kVA)</b><br><span class="muted">Soma vetorial; dimensiona cabos e transformadores.</span></span><span class="mono">√(P²+Q²)</span></div>
        </div></div>
      </div></div><div id="trL" class="mt"></div>`;
    function inputs(){
      $('#tIn').innerHTML = s.mode==='VI'
        ? `<div class="fields c2">${LM.field('V','Tensão',s.V,'V')}${LM.field('I','Corrente',s.I,'A','step="0.1"')}</div><div class="mt">${LM.range('fp','Fator de potência (cos φ)',s.fp,0.1,1,0.01,'')}</div>`
        : `<div class="fields c2">${LM.field('P','Potência ativa',s.P,'kW','step="0.01"')}${LM.field('Q','Potência reativa',s.Q,'kVAr','step="0.01"')}</div>`;
      LM.initRanges($('#tIn'));
      $$('#tIn input').forEach(i=>i.addEventListener('input',e=>{ s[e.target.id]=num(e.target.value); if(e.target.id==='fp') $('#fpV').textContent=fmt(s.fp,2); calc(); }));
    }
    function calc(){
      LM.store.set('tri',s);
      let P,Q,S,fp;
      if(s.mode==='VI'){ S = num(s.V)*num(s.I)*(s.sys==='tri'?Math.sqrt(3):1)/1000; fp=LM.clamp(num(s.fp),0.01,1); P=S*fp; Q=S*Math.sin(Math.acos(fp)); }
      else { P=num(s.P); Q=num(s.Q); S=Math.hypot(P,Q); fp=S?P/S:1; }
      const phi = Math.acos(LM.clamp(fp,0,1))*180/Math.PI;
      const alvo = num(s.alvo); const Q2 = P*Math.tan(Math.acos(alvo)); const Qc = Math.max(0,Q-Q2); const S2=Math.hypot(P,Math.min(Q,Q2));
      $('#tK').innerHTML = [['Potência ativa',fmt(P,2),'kW','#6f9bff'],['Potência reativa',fmt(Q,2),'kVAr','#3ddc97'],['Potência aparente',fmt(S,2),'kVA','#ff6b6b'],['Ângulo de fase',fmt(phi,1),'°','#3B6BEA']].map(k=>`<div class="kpi" style="--k:${k[3]}"><div class="lbl">${k[0]}</div><div class="val" style="color:${k[3]}">${k[1]}<small>${k[2]}</small></div></div>`).join('');
      const fpOk = fp>=0.92;
      $('#tCorr').innerHTML = `<div class="kpis"><div class="kpi hero-kpi"><div class="lbl">Banco de capacitores</div><div class="val">${fmt(Qc,2)}<small>kVAr</small></div><div class="sub">Qc = P · (tan φ₁ − tan φ₂)</div></div>
        <div class="kpi" style="--k:var(--green)"><div class="lbl">S após correção</div><div class="val">${fmt(S2,2)}<small>kVA</small></div><div class="sub">Redução de ${fmt(S?(1-S2/S)*100:0,1)}% na corrente</div></div></div>
        <div class="note ${fpOk?'ok':'bad'} mt-s">${LM.icons.info}<div>FP atual <b class="mono">${fmt(fp,3)}</b> ${fpOk?'atende':'está abaixo de'} o mínimo de referência <b>0,92</b>${fpOk?'.':' — sujeito a cobrança de excedente reativo em unidades do grupo A.'}</div></div>`;
      draw(P,Q,S,phi,Math.min(Q,Q2),fp);
    }
    function draw(P,Q,S,phi,Q2,fp){
      const W=420,H=320, ox=50, oy=s.ind?270:60, mx=Math.max(P,Q,0.01);
      const sc = Math.min(250/Math.max(P,0.01), 210/Math.max(Q,0.01));
      const px=ox+P*sc, qy = s.ind? oy-Q*sc : oy+Q*sc, q2y = s.ind? oy-Q2*sc : oy+Q2*sc;
      const r=55, a=phi*Math.PI/180, ax=ox+r*Math.cos(a), ay= s.ind? oy-r*Math.sin(a) : oy+r*Math.sin(a);
      const arrow=(id,c)=>`<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="${c}"/></marker>`;
      $('#tSvg').innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%"><defs>${arrow('aP','#6f9bff')}${arrow('aQ','#3ddc97')}${arrow('aS','#ff6b6b')}${arrow('aS2','#3B6BEA')}</defs>
        <line x1="${ox}" y1="${oy}" x2="${W-20}" y2="${oy}" stroke="rgba(19,17,31,.14)"/><line x1="${ox}" y1="20" x2="${ox}" y2="${H-20}" stroke="rgba(19,17,31,.14)"/>
        <path d="M${ox},${oy} L${px},${oy} L${px},${qy} Z" fill="rgba(255,107,107,.06)"/>
        <line x1="${px}" y1="${oy}" x2="${px}" y2="${qy}" stroke="#3ddc97" stroke-width="3" marker-end="url(#aQ)" style="transition:all .5s"/>
        <line x1="${ox}" y1="${oy}" x2="${px}" y2="${oy}" stroke="#6f9bff" stroke-width="3" marker-end="url(#aP)"/>
        ${Q2<Q-0.001?`<line x1="${ox}" y1="${oy}" x2="${px}" y2="${q2y}" stroke="#3B6BEA" stroke-width="2" stroke-dasharray="6 5" marker-end="url(#aS2)"/><line x1="${px}" y1="${q2y}" x2="${px}" y2="${qy}" stroke="#3B6BEA" stroke-width="6" stroke-opacity=".25"/><text x="${px+10}" y="${(q2y+qy)/2}" fill="#3B6BEA" font-size="11" font-family="JetBrains Mono">Qc</text>`:''}
        <line x1="${ox}" y1="${oy}" x2="${px}" y2="${qy}" stroke="#ff6b6b" stroke-width="3" marker-end="url(#aS)"/>
        <path d="M${ox+r},${oy} A${r} ${r} 0 0 ${s.ind?0:1} ${ax},${ay}" fill="none" stroke="#3B6BEA" stroke-width="2"/>
        <text x="${ox+r+8}" y="${s.ind?oy-8:oy+18}" fill="#3B6BEA" font-size="12" font-family="JetBrains Mono">φ = ${fmt(phi,1)}°</text>
        <text x="${(ox+px)/2}" y="${s.ind?oy+22:oy-10}" text-anchor="middle" fill="#6f9bff" font-size="12.5" font-family="JetBrains Mono" font-weight="600">P = ${fmt(P,2)} kW</text>
        <text x="${px+10}" y="${(oy+qy)/2+16}" fill="#3ddc97" font-size="12.5" font-family="JetBrains Mono" font-weight="600">Q = ${fmt(Q,2)} kVAr</text>
        <text x="${(ox+px)/2-14}" y="${(oy+qy)/2-8}" text-anchor="end" fill="#ff6b6b" font-size="12.5" font-family="JetBrains Mono" font-weight="600">S = ${fmt(S,2)} kVA</text>
        <text x="${W-20}" y="${H-8}" text-anchor="end" fill="var(--text-3)" font-size="11">${s.ind?'Indutiva — corrente atrasada':'Capacitiva — corrente adiantada'} · FP ${fmt(fp,2)}</text></svg>`;
    }
    $$('#tm button').forEach(b=>b.onclick=()=>{ s.mode=b.dataset.m; $$('#tm button').forEach(x=>x.classList.toggle('on',x===b)); inputs(); calc(); });
    $$('#tsys button').forEach(b=>b.onclick=()=>{ s.sys=b.dataset.s; $$('#tsys button').forEach(x=>x.classList.toggle('on',x===b)); calc(); });
    $('#ind').onchange=e=>{ s.ind=e.target.checked; calc(); };
    $('#alvo').addEventListener('input',e=>{ s.alvo=num(e.target.value); $('#alvoV').textContent=fmt(s.alvo,2); calc(); });
    LM.edu.lesson(document.getElementById('trL'),{title:'Potências em corrente alternada', bib:['boy','gus'],
      teoria:`<p>Em CA, cargas com indutores ou capacitores fazem a corrente se defasar da tensão. Parte da energia é <b>consumida</b> (potência <b>ativa P</b>, em W, que vira trabalho, calor ou luz) e parte apenas <b>oscila</b> entre a fonte e a carga, mantendo campos magnéticos e elétricos (potência <b>reativa Q</b>, em VAr).</p><p>A soma vetorial das duas é a potência <b>aparente S</b> (VA), que define a corrente nos cabos e o tamanho de transformadores. O <b>fator de potência</b> FP = cos φ = P/S indica o aproveitamento: FP baixo significa corrente maior para a mesma potência útil. A distribuidora cobra excedente de reativo abaixo de <b>0,92</b> (REN ANEEL 1000/2021).</p><p>A correção é feita com <b>bancos de capacitores</b>, que fornecem localmente o reativo que os motores consomem.</p>`,
      formulas:[['S² = P² + Q²','Triângulo de potências',''],['FP = cos φ = P / S','Fator de potência',''],['P = V·I·cos φ','Monofásico','√3·VL·IL·cos φ no trifásico'],['Q = V·I·sen φ','Potência reativa',''],['Qc = P·(tg φ₁ − tg φ₂)','Banco de capacitores','kVAr'],['C = Qc / (2π·f·V²)','Capacitância por fase','']],
      lab:{steps:['Ligue um motor monofásico a vazio e meça tensão, corrente e potência ativa com um wattímetro.','Calcule S = V·I e o fator de potência FP = P/S.','Conecte capacitores em paralelo com o motor, em passos, e observe a corrente da linha diminuir.','Encontre o capacitor que leva o FP mais próximo de 1 e compare com o valor calculado.'],mat:['Motor monofásico','Wattímetro ou analisador de energia','Capacitores 10–40 µF / 250 V','Alicate amperímetro'],seg:['Capacitores mantêm carga após desligados: descarregue-os antes de tocar.','Não sobrecompense: FP capacitivo também é penalizado e pode causar sobretensão.']},
      ex(){ const P=LM.edu.rnd(2,20), fp=LM.edu.pick([0.7,0.75,0.8,0.85]); const S=P/fp; return {q:`Uma carga de <b>${P} kW</b> opera com FP <b>${LM.fmt(fp,2)}</b>. Qual a potência aparente?`,ans:S,unit:'kVA',dec:2,sol:`S = P / FP = ${P} / ${LM.fmt(fp,2)} = ${LM.fmt(S,2)} kVA`}; }});
    inputs(); calc();
  }
});
})();
