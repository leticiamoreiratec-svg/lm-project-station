/* Tabela periódica de atalhos — Autodesk Revit */
(function(){
const {$,$$} = LM;
const CATS = {
  vp:{n:'Viewport',c:'#f59e0b'}, cv:{n:'Controle da Vista',c:'#22c55e'}, cr:{n:'Criação de Elementos',c:'#3b82f6'},
  md:{n:'Modificar',c:'#a855f7'}, gr:{n:'Gerenciar',c:'#ef4444'}, sn:{n:'Snaps',c:'#94a3b8'}, se:{n:'Seleção',c:'#14b8a6'}, pe:{n:'Personalizado',c:'#64748b'}
};
/* [atalho, descrição, categoria, coluna, linha] — grade 19 colunas */
const K = [
 ['MD','Modificar','gr',1,1],['AD','Attach Detail Group','md',19,1],
 ['ZA','Zoom All to Fit','vp',1,2],['ZO','Zoom Out','vp',2,2],['AL','Alinhar','md',15,2],['DM','Mirror Draw Axis','md',16,2],['RO','Rotacionar','md',17,2],['EG','Editar Grupo','md',18,2],['FG','Finalizar Grupo','md',19,2],
 ['ZE','Zoom Extents','vp',1,3],['ZS','Zoom Sheet Size','vp',2,3],['BX','Caixa de Seleção','cv',3,3],['AR','Array','md',15,3],['MM','Mirror Select Axis','md',16,3],['RE','Escala','md',17,3],['AP','Add to Group','md',18,3],['RG','Tirar do Grupo','md',19,3],
 ['ZF','Zoom to Fit','vp',1,4],['ZP','Pan/Zoom','vp',2,4],['EH','Ocultar Elemento','cv',3,4],['HH','Ocultar Elemento Temp.','cv',4,4],['HI','Isolar Elemento Temp.','cv',5,4],['EU','Reexibir Elemento','cv',6,4],['RH','Reexibir Elemento Temp.','cv',7,4],['TW','Tab Views','cr',8,4],['SB','Piso Estrutural','cr',9,4],['WA','Parede','cr',10,4],['CS','Criar Similar','md',11,4],['RT','Tag de Ambiente','cr',12,4],['TG','Tag por Categoria','cr',13,4],['CC','Copiar','md',14,4],['CO','Copiar','md',15,4],['SL','Dividir','md',16,4],['LG','Linkar Grupo','md',17,4],['UG','Desagrupar','md',18,4],
 ['ZZ','Zoom Region','vp',1,5],['ZR','Zoom Region','vp',2,5],['VH','Hide by Category','cv',3,5],['HC','Hide Category Temp.','cv',4,5],['IC','Isolate Category Temp.','cv',5,5],['VU','Reexibir Categoria','cv',6,5],['HR','Reset Temp Hide','cv',7,5],['WT','Tile Views','cr',8,5],['DR','Porta','cr',9,5],['GR','Grid','cr',10,5],['LL','Níveis','cr',11,5],['DL','Linha de Detalhe','md',12,5],['FR','Procurar / Substituir','md',13,5],['MV','Mover','md',14,5],['OF','Offset','md',15,5],['SF','Dividir Face','md',16,5],['RA','Recuperar Excluídos','md',17,5],['CG','Cancelar Grupo','md',18,5],
 ['32','Modo 2D','vp',1,6],['3F','Voar','vp',2,6],['GD','Opções Gráficas','cv',3,6],['EOD','Override by Element','cv',4,6],['VR','View Range','cv',5,6],['CX','Toggle Flexível','cv',6,6],['VG','Visibilidade/Gráficos','cv',7,6],['VV','Visibilidade/Gráficos','cv',8,6],['WN','Janela','cr',9,6],['LI','Model / Boundary Line','cr',10,6],['RP','Plano de Referência','cr',11,6],['EL','Spot Elevation','md',12,6],['TX','Texto','cr',13,6],['DE','Deletar','md',14,6],['PT','Pintar','md',15,6],['TR','Trim','md',16,6],['UN','Unidades de Projeto','gr',17,6],['RC','Repetir Comando','gr',18,6],
 ['30','Object Mode','vp',1,7],['3W','Andar','vp',2,7],['WF','Wireframe','cv',3,7],['HL','Linhas Ocultas','cv',4,7],['SD','Linha Sombreada','cv',5,7],['RY','Raytrace','cv',6,7],['TL','Linhas Finas','cv',7,7],['PP','Aba de Propriedades','cr',8,7],['CL','Coluna','cr',9,7],['RM','Ambiente','cr',10,7],['CM','Componente','cr',11,7],['DI','Cota Alinhada','md',12,7],['EW','Editar Linhas','md',13,7],['LW','Alterar Linha','md',14,7],['PN','Fixar','md',15,7],['UP','Desafixar','md',16,7],['GL','Parâmetros Globais','gr',17,7],['KS','Atalhos de Teclado','gr',18,7],
 ['SO','Snaps Off','sn',1,9],['SE','Snap Endpoints','sn',2,9],['SM','Snap Midpoints','sn',3,9],['SN','Snap Nearest','sn',4,9],['SW','Snap Work Plane','sn',5,9],['SQ','Snap Quadrants','sn',6,9],['SI','Snap Intersections','sn',7,9],['SC','Snap Centers','sn',8,9],['SP','Snap Perpendicular','sn',9,9],['ST','Snap Tangents','sn',10,9],['SX','Snap Points','sn',11,9],['SR','Snap Remote Objects','sn',12,9],['PC','Snap Point Clouds','sn',13,9],
 ['SZ','Close','sn',1,10],['SS','Turn Override Off','sn',2,10],['TAB','Alternar Snaps','sn',3,10],['SHIFT','Travar eixos X e Y','sn',4,10],['DD','Medir 2 Pontos','pe',6,10],['←→','Nudge Element','se',8,10],['Shift+↑','Nudge ×10','se',9,10],['CTRL','Add/Remove Elements','se',10,10],['TAB','Cycle Selection','se',11,10],['Sh+Tab','Reverse Cycle','se',12,10]
];

LM.register({
  id:'atalhos-revit', category:'conhecimentos', norm:'Autodesk Revit',
  title:'Tabela Periódica de Atalhos — Revit', short:'Atalhos Revit',
  desc:'Todos os atalhos de teclado do Revit organizados como uma tabela periódica, por categoria. Busque, filtre e copie com um clique.',
  lead:'Viewport, controle da vista, criação, modificação, gerenciamento, snaps e seleção — o mapa visual para acelerar a modelagem BIM.',
  keywords:'revit bim atalho teclado shortcut autodesk modelagem',
  art:`<svg viewBox="0 0 320 170">${[['ZA','#f59e0b'],['VV','#22c55e'],['WA','#3b82f6'],['MV','#a855f7'],['UN','#ef4444'],['HH','#22c55e'],['DR','#3b82f6'],['AL','#a855f7'],['ZF','#f59e0b'],['CM','#3b82f6'],['TR','#a855f7'],['KS','#ef4444']].map((k,i)=>`<g transform="translate(${34+(i%6)*44} ${38+Math.floor(i/6)*50})"><rect width="38" height="44" rx="5" fill="${k[1]}" fill-opacity=".12" stroke="${k[1]}" stroke-opacity=".7"/><text x="19" y="27" text-anchor="middle" fill="${k[1]}" font-family="JetBrains Mono" font-weight="700" font-size="13">${k[0]}</text></g>`).join('')}</svg>`,
  render(root){
    let filt='', q='';
    root.innerHTML = LM.toolHeader(this) + `
      <div class="panel" style="padding:18px"><div class="row between">
        <div class="input-unit" style="flex:1;min-width:220px;max-width:380px"><input class="input" id="rq" placeholder="Buscar atalho ou comando (ex.: parede, VV, isolar)"></div>
        <div class="row" id="rcats" style="gap:8px">${Object.entries(CATS).map(([k,c])=>`<button class="cat-tab" data-k="${k}" style="padding:7px 12px;font-size:12.5px"><i style="background:${c.c}"></i>${c.n}</button>`).join('')}</div>
      </div></div>
      <div class="panel mt pt-wrap"><div class="pt-scroll"><div id="ptable"></div></div></div>
      <div class="panel mt" id="rDetail" style="display:none"></div>`;
    function draw(){
      const qq=q.toLowerCase();
      $('#ptable').innerHTML = K.map(([k,d,c,col,row])=>{ const cc=CATS[c].c; const hit=(!filt||filt===c)&&(!qq||k.toLowerCase().includes(qq)||d.toLowerCase().includes(qq)||CATS[c].n.toLowerCase().includes(qq));
        return `<button class="pt-el" data-k="${k}" data-d="${d}" data-c="${c}" style="grid-column:${col};grid-row:${row};--cc:${cc};opacity:${hit?1:.12};transform:${hit&&(filt||qq)?'scale(1.03)':'none'}"><b${k.length>4?' class="lg"':''}>${k}</b><span>${d}</span></button>`; }).join('') +
        `<div class="pt-sep"><span>Snaps & Seleção</span><i></i></div>`+
        `<div class="pt-head"><div class="pt-kicker">LM Project Station · Autodesk Revit</div><div class="pt-title">Tabela Periódica de Atalhos</div>
          <div class="pt-legend">${Object.entries(CATS).map(([k,c])=>`<span data-k="${k}" style="--cc:${c.c}"><i></i>${c.n}</span>`).join('')}</div>
          <div class="pt-hint">Clique em um elemento para copiar o atalho</div></div>`;
      $$('#ptable .pt-el').forEach(b=>{
        b.onclick=()=>{ navigator.clipboard?.writeText(b.dataset.k).catch(()=>{}); LM.toast(`Atalho ${b.dataset.k} copiado — ${b.dataset.d}`); showDetail(b.dataset); };
      });
    }
    function showDetail(ds){
      const c=CATS[ds.c]; const el=$('#rDetail'); el.style.display='block';
      el.innerHTML = `<div class="row" style="gap:22px"><div style="width:110px;height:120px;border-radius:14px;display:grid;place-items:center;border:1px solid ${c.c};background:color-mix(in srgb,${c.c} 12%,transparent);font-family:var(--mono);font-weight:700;font-size:30px;color:${c.c}">${ds.k}</div>
        <div><span class="chip" style="--c:${c.c}"><i></i>${c.n}</span><h3 style="font-size:22px;margin:10px 0 6px">${ds.d}</h3><div class="muted">Digite <b class="mono" style="color:var(--text)">${ds.k.split('').join(' ')}</b> com a vista ativa no Revit. Atalhos personalizáveis em <b>Arquivo › Opções › Interface › Atalhos de teclado</b> (KS).</div></div></div>`;
    }
    $('#rq').addEventListener('input',e=>{ q=e.target.value; draw(); });
    $$('#rcats button').forEach(b=>b.onclick=()=>{ filt = filt===b.dataset.k? '' : b.dataset.k; $$('#rcats button').forEach(x=>x.classList.toggle('active',x.dataset.k===filt)); draw(); });
    if(!document.getElementById('ptCss')) document.head.appendChild(LM.h(`<style id="ptCss">
      .pt-wrap{padding:clamp(14px,2vw,28px)}
      .pt-scroll{overflow-x:auto;container-type:inline-size}
      #ptable{display:grid;grid-template-columns:repeat(19,minmax(0,1fr));gap:clamp(3px,.45cqi,7px);min-width:860px}
      .pt-el{all:unset;box-sizing:border-box;cursor:pointer;aspect-ratio:1/1.12;border-radius:clamp(5px,.6cqi,9px);border:1px solid color-mix(in srgb,var(--cc) 55%,transparent);background:linear-gradient(160deg,color-mix(in srgb,var(--cc) 6%,#fff),color-mix(in srgb,var(--cc) 14%,#fff));display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.25cqi;padding:.3cqi;text-align:center;position:relative;transition:transform .25s var(--ease),opacity .3s,box-shadow .25s}
      .pt-el b{font-family:var(--mono);font-size:max(11px,1.45cqi);font-weight:700;line-height:1;color:color-mix(in srgb,var(--cc) 80%,#13111F)}
      .pt-el b.lg{font-size:max(9px,.95cqi)}
      .pt-el span{font-size:max(7px,.68cqi);line-height:1.15;color:color-mix(in srgb,var(--cc) 40%,#4B4D5E);overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}
      .pt-el:hover{transform:translateY(-4px) scale(1.12)!important;box-shadow:0 16px 30px -12px var(--cc),0 0 0 2px var(--cc);z-index:3;background:#fff}
      .pt-head{grid-column:4/15;grid-row:1/4;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:0 2cqi}
      .pt-kicker{font-size:max(9px,.72cqi);letter-spacing:.3em;text-transform:uppercase;color:var(--text-3)}
      .pt-title{font-family:var(--serif);font-weight:700;letter-spacing:-.035em;font-size:max(20px,2.6cqi);line-height:1.1;margin:.6cqi 0 1.2cqi;color:var(--ink)}
      .pt-legend{display:flex;flex-wrap:wrap;justify-content:center;gap:.6cqi 1.4cqi;font-size:max(10px,.85cqi);color:var(--text-2)}
      .pt-legend span{display:flex;align-items:center;gap:6px}
      .pt-legend i{width:10px;height:10px;border-radius:3px;background:var(--cc)}
      .pt-hint{margin-top:1.1cqi;font-size:max(9.5px,.75cqi);color:var(--text-3)}
      .pt-sep{grid-column:1/20;grid-row:8;display:flex;align-items:center;gap:12px;padding:1cqi 0 .2cqi;font-size:max(9px,.7cqi);letter-spacing:.3em;text-transform:uppercase;color:var(--text-3)}
      .pt-sep i{flex:1;height:1px;background:var(--border)}
    </style>`));
    draw();
  }
});
})();
