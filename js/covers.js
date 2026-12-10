/* Capas dos cartões — miniatura "por dentro" de cada ferramenta (fica sob a camada de vidro) */
(function(){
const INK='#13111F', MUT='#767888', LINE='#E3E8F2';
const MONO='font-family="JetBrains Mono"';
/* janela principal + coluna de indicadores */
function frame(c, title, main, side){
  return `<svg class="cv" viewBox="0 0 320 188" preserveAspectRatio="xMidYMid meet">
  <defs><pattern id="cvg" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".9" fill="rgba(2,28,139,.10)"/></pattern>
  <filter id="cvs" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#021C8B" flood-opacity=".14"/></filter>
  <radialGradient id="cvglow"><stop offset="0" stop-color="#FFE29A"/><stop offset="1" stop-color="#FFE29A" stop-opacity="0"/></radialGradient></defs>
  <rect x="-300" y="-60" width="920" height="320" fill="#F5F7FC"/><rect x="-300" y="-60" width="920" height="320" fill="url(#cvg)"/>
  <circle cx="300" cy="-10" r="120" fill="${c}" opacity=".10"/><circle cx="10" cy="200" r="90" fill="${c}" opacity=".07"/>
  <g filter="url(#cvs)"><rect x="14" y="16" width="204" height="158" rx="14" fill="#fff"/></g>
  <rect x="14" y="16" width="204" height="24" rx="14" fill="#FAFBFE"/><rect x="14" y="30" width="204" height="10" fill="#FAFBFE"/><line x1="14" y1="40" x2="218" y2="40" stroke="${LINE}"/>
  <circle cx="27" cy="28" r="3" fill="#FF6B6B"/><circle cx="37" cy="28" r="3" fill="#FFC145"/><circle cx="47" cy="28" r="3" fill="#3DDC97"/>
  <text x="60" y="31.5" font-size="8" fill="${MUT}" font-family="Inter" font-weight="600">${title}</text>
  <g transform="translate(14 40)">${main}</g>
  <g transform="translate(228 16)">${side}</g></svg>`;
}
function kpi(y,label,val,col,unit=''){ return `<g transform="translate(0 ${y})" filter="url(#cvs)"><rect width="80" height="44" rx="10" fill="#fff"/></g><g transform="translate(0 ${y})"><rect x="0" y="10" width="3" height="24" rx="1.5" fill="${col}"/><text x="10" y="16" font-size="6.6" fill="${MUT}" font-family="Inter" letter-spacing=".4">${label}</text><text x="10" y="34" font-size="13" font-weight="700" fill="${col}" ${MONO}>${val}<tspan font-size="7" fill="${MUT}"> ${unit}</tspan></text></g>`; }
function slider(y,label,p,col){ return `<g transform="translate(0 ${y})" filter="url(#cvs)"><rect width="80" height="40" rx="10" fill="#fff"/></g><g transform="translate(0 ${y})"><text x="9" y="14" font-size="6.6" fill="${MUT}" font-family="Inter">${label}</text><rect x="9" y="24" width="62" height="4" rx="2" fill="#E8EDF6"/><rect x="9" y="24" width="${62*p}" height="4" rx="2" fill="${col}"/><circle class="cv-knob" cx="${9+62*p}" cy="26" r="5" fill="#fff" stroke="${col}" stroke-width="2"/></g>`; }
const res=(x,y,w,col,v)=>{ const n=6,s=w/(n+2); let d=v?`M${x} ${y} v${s}`:`M${x} ${y} h${s}`; for(let i=0;i<n;i++) d+=v?` l${i%2?5:-5} ${s/2} l${i%2?-5:5} ${s/2}`:` l${s/2} ${i%2?5:-5} l${s/2} ${i%2?-5:5}`; d+=v?` v${s}`:` h${s}`; return `<path d="${d}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round"/>`; };
const bat=(x,y)=>`<line x1="${x-9}" y1="${y-4}" x2="${x+9}" y2="${y-4}" stroke="${INK}" stroke-width="2"/><line x1="${x-5}" y1="${y+3}" x2="${x+5}" y2="${y+3}" stroke="${INK}" stroke-width="3.4"/>`;
const flow=(d,col='#1B52D7',dur=1.2)=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round" class="cv-flow" style="animation-duration:${dur}s"/>`;
const sine=(x0,y0,w,a,cyc,ph=0)=>Array.from({length:61},(_,i)=>`${i?'L':'M'}${(x0+w*i/60).toFixed(1)} ${(y0-a*Math.sin(i/60*cyc*2*Math.PI+ph)).toFixed(1)}`).join(' ');

const C={};
C['lei-de-ohm']=c=>frame(c,'Lei de Ohm',`
  <path d="M28 70 V28 H176 V108 H28 V82" fill="none" stroke="${INK}" stroke-width="2"/>${flow('M28 70 V28 H176 V108 H28 V82')}
  ${bat(28,76)}<circle cx="96" cy="28" r="12" fill="#fff" stroke="#1B52D7" stroke-width="2"/><text x="96" y="31.5" text-anchor="middle" font-size="10" font-weight="700" fill="#1B52D7" ${MONO}>A</text>
  <circle class="cv-pulse" cx="176" cy="68" r="26" fill="url(#cvglow)"/><circle cx="176" cy="68" r="11" fill="#FFE7A3" stroke="${INK}" stroke-width="1.6"/><path d="M169 61 L183 75 M183 61 L169 75" stroke="${INK}" stroke-width="1.4"/>
  <text x="102" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#021C8B" ${MONO}>V = R·I</text>`,
  kpi(0,'CORRENTE','0,49','#1B52D7','A')+kpi(52,'POTÊNCIA','5,76','#E08A00','W')+slider(104,'Tensão E',.55,c));
C['associacao-resistores']=c=>frame(c,'Associação de resistores',`
  <path d="M22 70 V22 H182 M22 82 V112 H182 M62 22 V40 M62 96 V112 M112 22 V40 M112 96 V112 M162 22 V40 M162 96 V112" fill="none" stroke="${INK}" stroke-width="2"/>
  ${bat(22,76)}${res(62,40,56,'#1B52D7',1)}${res(112,40,56,'#E08A00',1)}${res(162,40,56,'#0F9F62',1)}
  ${flow('M62 22 V112','#1B52D7',.9)}${flow('M112 22 V112','#E08A00',1.3)}${flow('M162 22 V112','#0F9F62',1.7)}`,
  kpi(0,'R EQUIVALENTE','56,9','#021C8B','Ω')+kpi(52,'CORRENTE TOTAL','211','#1B52D7','mA')+slider(104,'R2',.4,c));
C['codigo-cores']=c=>frame(c,'Código de cores',`
  <path d="M8 66 H46 M158 66 H196" stroke="#9aa6bd" stroke-width="4" stroke-linecap="round"/>
  <rect x="44" y="42" width="116" height="48" rx="22" fill="#E8D3A2"/><rect x="44" y="42" width="116" height="20" rx="10" fill="#fff" opacity=".35"/>
  ${[['#F97316',64],['#F97316',82],['#D92D20',100],['#C9A227',136]].map((b,i)=>`<rect class="cv-band" style="animation-delay:${i*.15}s" x="${b[1]}" y="42" width="10" height="48" fill="${b[0]}"/>`).join('')}
  <text x="102" y="116" text-anchor="middle" font-size="14" font-weight="700" fill="#021C8B" ${MONO}>3,3 kΩ ±5%</text>`,
  kpi(0,'NOMINAL','3,3','#021C8B','kΩ')+kpi(52,'TOLERÂNCIA','±5','#E08A00','%')+`<g transform="translate(0 104)" filter="url(#cvs)"><rect width="80" height="40" rx="10" fill="#fff"/></g><g transform="translate(9 117)">${['#1a1a1a','#7B3F00','#D92D20','#F97316','#FACC15','#16A34A','#2563EB','#7C3AED'].map((k,i)=>`<circle cx="${(i%4)*18+4}" cy="${Math.floor(i/4)*14}" r="5" fill="${k}"/>`).join('')}</g>`);
C['leis-kirchhoff']=c=>frame(c,'Leis de Kirchhoff',`
  <path d="M18 68 V22 H186 V68 M18 82 V114 H186 V82 M102 22 V114" fill="none" stroke="${INK}" stroke-width="2"/>${bat(18,75)}${bat(186,75)}
  ${res(40,22,44,'#1B52D7')}${res(124,22,44,'#E08A00')}${res(102,48,40,'#0F9F62',1)}
  ${flow('M18 68 V22 H102','#1B52D7')}${flow('M186 68 V22 H102','#E08A00',1.5)}${flow('M102 22 V114','#0F9F62',1)}
  <circle cx="102" cy="22" r="5" fill="#ef4444" stroke="#fff" stroke-width="1.6"/>
  <text x="58" y="78" text-anchor="middle" font-size="10" fill="#1B52D7" ${MONO}>Ia ↻</text><text x="146" y="78" text-anchor="middle" font-size="10" fill="#E08A00" ${MONO}>Ib ↻</text>`,
  kpi(0,'LEI DOS NÓS','ΣI=0','#ef4444')+kpi(52,'LEI DAS MALHAS','ΣV=0','#1B52D7')+kpi(104,'NÓ A','7,81','#0F9F62','V'));
C['multimetro-virtual']=c=>frame(c,'Multímetro virtual',`
  <path d="M14 70 V24 H98 V70 M14 84 V112 H98 V84" fill="none" stroke="${INK}" stroke-width="2"/>${bat(14,77)}${res(34,24,50,'#1B52D7')}
  <path d="M38 24 C 38 120, 128 130, 138 112" fill="none" stroke="#ef4444" stroke-width="2.4"/><path d="M84 24 C 84 120, 160 130, 164 112" fill="none" stroke="${INK}" stroke-width="2.4"/>
  <rect x="114" y="4" width="78" height="114" rx="12" fill="#F2B705"/><rect x="119" y="9" width="68" height="104" rx="9" fill="#2B2D3A"/>
  <rect x="125" y="15" width="56" height="24" rx="3" fill="#C9D8C5"/><text x="177" y="33" text-anchor="end" font-size="14" font-weight="700" fill="${INK}" ${MONO}>3.75</text>
  <circle cx="153" cy="72" r="22" fill="#1E2030"/><circle cx="153" cy="72" r="13" fill="#3A3D4E"/><line class="cv-dial" x1="153" y1="72" x2="153" y2="60" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
  <circle cx="138" cy="104" r="4" fill="#13111F" stroke="#ef4444" stroke-width="1.6"/><circle cx="168" cy="104" r="4" fill="#13111F" stroke="#9aa6bd" stroke-width="1.6"/>`,
  kpi(0,'LEITURA','3,75','#021C8B','V')+kpi(52,'INCERTEZA','±0,04','#E08A00','V')+kpi(104,'ESCALA','20','#0F9F62','V'));
C['eletrostatica']=c=>frame(c,'Eletrostática',`
  ${Array.from({length:7},(_,i)=>`<path d="M58 66 Q102 ${6+i*20} 146 66" fill="none" stroke="#1B52D7" stroke-opacity=".28" stroke-width="1.2"/>`).join('')}
  ${Array.from({length:6},(_,i)=>{ const a=i*60*Math.PI/180; return `<line x1="${58+Math.cos(a)*18}" y1="${66+Math.sin(a)*18}" x2="${58+Math.cos(a)*34}" y2="${66+Math.sin(a)*34}" stroke="#ef4444" stroke-opacity=".35" stroke-width="1.2"/>`; }).join('')}
  <g class="cv-float"><circle cx="58" cy="66" r="16" fill="#ef4444" stroke="#fff" stroke-width="2.4"/><text x="58" y="72" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">+</text></g>
  <g class="cv-float" style="animation-delay:-.8s"><circle cx="146" cy="66" r="16" fill="#2563EB" stroke="#fff" stroke-width="2.4"/><text x="146" y="72" text-anchor="middle" font-size="19" font-weight="700" fill="#fff">−</text></g>
  <path d="M78 66 H96" stroke="#E11D48" stroke-width="2.6"/><path d="M92 62 L98 66 L92 70" fill="none" stroke="#E11D48" stroke-width="2.4"/><path d="M126 66 H108" stroke="#2563EB" stroke-width="2.6"/><path d="M112 62 L106 66 L112 70" fill="none" stroke="#2563EB" stroke-width="2.4"/>
  <text x="102" y="122" text-anchor="middle" font-size="11" fill="#021C8B" ${MONO}>F = k·q₁·q₂ / d²</text>`,
  kpi(0,'FORÇA','28,7','#E11D48','mN')+kpi(52,'CAMPO EM P','22,3','#0F9F62','kN/C')+slider(104,'Carga q1',.75,c));
C['eletromagnetismo']=c=>frame(c,'Eletromagnetismo',`
  <g class="cv-slide"><rect x="10" y="50" width="34" height="30" rx="5" fill="#2563EB"/><rect x="44" y="50" width="34" height="30" rx="5" fill="#ef4444"/><text x="27" y="70" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">S</text><text x="61" y="70" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">N</text></g>
  ${Array.from({length:9},(_,i)=>`<ellipse cx="${104+i*9}" cy="65" rx="5.5" ry="34" fill="none" stroke="#B87333" stroke-width="2.6"/>`).join('')}
  <path d="M104 99 V116 H80 M176 99 V116 H190" fill="none" stroke="${INK}" stroke-width="1.6"/>
  <g transform="translate(140 132)"><path d="M-26 0 A26 26 0 0 1 26 0" fill="#fff" stroke="${INK}" stroke-width="1.4"/><line class="cv-needle" x1="0" y1="0" x2="0" y2="-22" stroke="#ef4444" stroke-width="2"/></g>`,
  kpi(0,'TENSÃO INDUZIDA','12,6','#1B52D7','mV')+kpi(52,'FLUXO','6,4','#E08A00','µWb')+slider(104,'Espiras N',.3,c));
C['capacitor-indutor']=c=>frame(c,'Capacitor e indutor',`
  <line x1="18" y1="112" x2="196" y2="112" stroke="${LINE}"/><line x1="18" y1="10" x2="18" y2="112" stroke="${LINE}"/>
  ${[1,2,3,4,5].map(n=>`<line x1="${18+n*34}" y1="10" x2="${18+n*34}" y2="112" stroke="${LINE}" stroke-dasharray="2 3"/><text x="${18+n*34}" y="122" text-anchor="middle" font-size="7" fill="${MUT}" ${MONO}>${n}τ</text>`).join('')}
  <path class="cv-draw" d="${Array.from({length:61},(_,i)=>{ const u=i/60*5.3; return `${i?'L':'M'}${(18+u*34).toFixed(1)} ${(112-96*(1-Math.exp(-u))).toFixed(1)}`; }).join(' ')}" fill="none" stroke="#1B52D7" stroke-width="2.6"/>
  <path class="cv-draw" d="${Array.from({length:61},(_,i)=>{ const u=i/60*5.3; return `${i?'L':'M'}${(18+u*34).toFixed(1)} ${(112-96*Math.exp(-u)).toFixed(1)}`; }).join(' ')}" fill="none" stroke="#E08A00" stroke-width="2.2" stroke-dasharray="5 4"/>
  <line x1="18" y1="${112-96*.632}" x2="52" y2="${112-96*.632}" stroke="#1B52D7" stroke-opacity=".4" stroke-dasharray="2 3"/><text x="56" y="${112-96*.632+3}" font-size="7.5" fill="#1B52D7" ${MONO}>63,2%</text>`,
  kpi(0,'CONSTANTE τ','1,00','#021C8B','s')+kpi(52,'TENSÃO EM C','8,70','#1B52D7','V')+slider(104,'Capacitância',.25,c));
C['corrente-alternada']=c=>frame(c,'Corrente alternada',`
  <circle cx="40" cy="66" r="30" fill="#fff" stroke="#C0C7D3"/><line x1="6" y1="66" x2="74" y2="66" stroke="${LINE}"/>
  <g class="cv-rot" style="transform-origin:40px 66px"><line x1="40" y1="66" x2="70" y2="66" stroke="#1B52D7" stroke-width="3" stroke-linecap="round"/><circle cx="70" cy="66" r="3.5" fill="#1B52D7"/></g>
  <rect x="84" y="14" width="114" height="104" rx="8" fill="#F4FAF6" stroke="#cfe0d6"/>${[1,2,3,4,5].map(i=>`<line x1="${84+i*19}" y1="14" x2="${84+i*19}" y2="118" stroke="#d4e2da"/>`).join('')}<line x1="84" y1="66" x2="198" y2="66" stroke="#9fb8ab"/>
  <path d="${sine(84,66,114,30,2)}" fill="none" stroke="#1B52D7" stroke-width="2.4"/><path d="${sine(84,66,114,18,2,-.6)}" fill="none" stroke="#E08A00" stroke-width="2"/>`,
  kpi(0,'VALOR EFICAZ','127','#1B52D7','V')+kpi(52,'PICO','179,6','#021C8B','V')+kpi(104,'FREQUÊNCIA','60','#0F9F62','Hz'));
C['circuito-rlc']=c=>frame(c,'Circuito RLC',`
  <line x1="14" y1="104" x2="110" y2="104" stroke="#1B52D7" stroke-width="3"/><line x1="110" y1="104" x2="110" y2="24" stroke="#0F9F62" stroke-width="3"/><line x1="116" y1="24" x2="116" y2="70" stroke="#E08A00" stroke-width="3"/><line x1="14" y1="104" x2="110" y2="58" stroke="#D92D20" stroke-width="3"/>
  <text x="56" y="118" font-size="8" fill="#1B52D7" ${MONO}>VR</text><text x="98" y="40" font-size="8" fill="#0F9F62" ${MONO}>VL</text><text x="120" y="52" font-size="8" fill="#E08A00" ${MONO}>VC</text><text x="52" y="76" font-size="9" font-weight="700" fill="#D92D20" ${MONO}>V</text>
  <path class="cv-draw" d="M132 112 C150 112 156 18 166 18 C176 18 182 112 200 112" fill="none" stroke="#0891B2" stroke-width="2.4"/><line x1="166" y1="18" x2="166" y2="112" stroke="#0891B2" stroke-opacity=".4" stroke-dasharray="2 3"/><text x="166" y="124" text-anchor="middle" font-size="7.5" fill="#0891B2" ${MONO}>f₀</text>`,
  kpi(0,'IMPEDÂNCIA','20,0','#021C8B','Ω')+kpi(52,'REATÂNCIA XL','37,7','#0F9F62','Ω')+slider(104,'Frequência',.5,c));
C['triangulo-potencias']=c=>frame(c,'Triângulo de potências',`
  <path d="M24 108 L170 108 L170 22 Z" fill="${c}" fill-opacity=".06"/>
  <line x1="24" y1="108" x2="170" y2="108" stroke="#1B52D7" stroke-width="3"/><line x1="170" y1="108" x2="170" y2="22" stroke="#0F9F62" stroke-width="3"/><line x1="24" y1="108" x2="170" y2="22" stroke="#D92D20" stroke-width="3"/>
  <line class="cv-pulse" x1="24" y1="108" x2="170" y2="62" stroke="#0891B2" stroke-width="2" stroke-dasharray="5 4"/>
  <path d="M58 108 A34 34 0 0 0 53 91" fill="none" stroke="#0891B2" stroke-width="1.8"/><text x="62" y="102" font-size="9" fill="#0891B2" ${MONO}>φ</text>
  <text x="96" y="122" text-anchor="middle" font-size="9" fill="#1B52D7" ${MONO}>P · kW</text><text x="176" y="68" font-size="9" fill="#0F9F62" ${MONO}>Q</text><text x="84" y="56" font-size="9" fill="#D92D20" ${MONO}>S · kVA</text>`,
  kpi(0,'FATOR DE POTÊNCIA','0,92','#0F9F62')+kpi(52,'BANCO CAP.','0,86','#0891B2','kVAr')+slider(104,'FP desejado',.8,c));
C['sistemas-trifasicos']=c=>frame(c,'Sistemas trifásicos',`
  <circle cx="40" cy="66" r="32" fill="#fff" stroke="#C0C7D3"/>
  <g class="cv-rot" style="transform-origin:40px 66px">${[0,120,240].map((a,i)=>`<line x1="40" y1="66" x2="${40+30*Math.cos(a*Math.PI/180)}" y2="${66-30*Math.sin(a*Math.PI/180)}" stroke="${['#E11D48','#13111F','#1B52D7'][i]}" stroke-width="3" stroke-linecap="round"/>`).join('')}</g>
  ${[0,1,2].map(i=>`<path d="${sine(84,66,114,30,2,-i*2*Math.PI/3)}" fill="none" stroke="${['#E11D48','#13111F','#1B52D7'][i]}" stroke-width="2"/>`).join('')}`,
  kpi(0,'TENSÃO DE LINHA','380','#021C8B','V')+kpi(52,'CORRENTE IL','11,0','#1B52D7','A')+kpi(104,'POTÊNCIA','6,15','#0F9F62','kW'));
C['dimensionamento-condutores']=c=>frame(c,'Dimensionamento NBR 5410',`
  ${['IB','IZ',"IZ'",'Queda','Disj.','Seção','OK'].map((s,i)=>`<g transform="translate(${8+i*28} 10)"><circle cx="10" cy="10" r="10" fill="${i<5?c:'#fff'}" stroke="${c}" stroke-width="1.6"/><text x="10" y="13.5" text-anchor="middle" font-size="7.5" font-weight="700" fill="${i<5?'#fff':c}" ${MONO}>${i+1}</text><text x="10" y="31" text-anchor="middle" font-size="6.5" fill="${MUT}">${s}</text></g>`).join('')}
  <line x1="18" y1="20" x2="${18+4*28}" y2="20" stroke="${c}" stroke-width="1.6" opacity=".4"/>
  <g transform="translate(14 52)">${[['1,5',.35],['2,5',.55],['4',.72],['6',.88]].map((r,i)=>`<text x="0" y="${i*16+9}" font-size="8" fill="${INK}" ${MONO}>${r[0]} mm²</text><rect x="44" y="${i*16+2}" width="128" height="8" rx="4" fill="#EEF2F8"/><rect class="cv-bar" style="animation-delay:${i*.12}s" x="44" y="${i*16+2}" width="${128*r[1]}" height="8" rx="4" fill="${i===1?c:'#C0CCE6'}"/>`).join('')}</g>`,
  kpi(0,'SEÇÃO','2,5','#1B52D7','mm²')+kpi(52,'DISJUNTOR','20','#0F9F62','A')+kpi(104,'QUEDA','2,1','#E08A00','%'));
C['tabelas-nbr5410']=c=>frame(c,'Tabelas NBR 5410',`
  <rect x="10" y="8" width="184" height="14" rx="4" fill="${c}" opacity=".12"/>${['Seção','B1','B2','C','D'].map((h,i)=>`<text x="${18+i*38}" y="18" font-size="7.5" font-weight="700" fill="${c}" ${MONO}>${h}</text>`).join('')}
  ${[['1,5',17.5,15.5,19.5,22],['2,5',24,21,27,29],['4',32,28,36,38],['6',41,36,46,47],['10',57,50,63,63],['16',76,68,85,81]].map((r,j)=>`<g class="cv-row" style="animation-delay:${j*.1}s">${j===1?`<rect x="10" y="${26+j*15}" width="184" height="14" rx="4" fill="#FFF4DB"/>`:''}${r.map((v,i)=>`<text x="${18+i*38}" y="${36+j*15}" font-size="8" fill="${i?INK:MUT}" ${MONO}>${String(v).replace('.',',')}</text>`).join('')}</g>`).join('')}`,
  kpi(0,'TABELA','36','#021C8B')+kpi(52,'TEMPERATURA','30','#E08A00','°C')+kpi(104,'FCT','1,00','#0F9F62'));
C['dimensionamento-fotovoltaico']=c=>frame(c,'Dimensionamento FV',`
  <circle class="cv-pulse" cx="176" cy="20" r="14" fill="#FFC145" opacity=".9"/>${Array.from({length:8},(_,i)=>{ const a=i*45*Math.PI/180; return `<line x1="${176+Math.cos(a)*18}" y1="${20+Math.sin(a)*18}" x2="${176+Math.cos(a)*24}" y2="${20+Math.sin(a)*24}" stroke="#FFC145" stroke-width="2"/>`; }).join('')}
  <g transform="translate(16 46) skewX(-18)">${Array.from({length:12},(_,i)=>`<rect x="${(i%6)*24+24}" y="${Math.floor(i/6)*26}" width="22" height="24" rx="2" fill="#1B3A8A" stroke="#6f9bff" stroke-width=".8"/>`).join('')}<path d="M24 12 H168 M24 38 H168" stroke="#6f9bff" stroke-width=".5" opacity=".5"/></g>
  <path d="M40 104 H180" stroke="${c}" stroke-width="2" stroke-dasharray="3 3"/>${flow('M40 104 H180',c,1)}`,
  kpi(0,'POTÊNCIA','4,40','#E08A00','kWp')+kpi(52,'MÓDULOS','8','#021C8B','un')+kpi(104,'GERAÇÃO','520','#0F9F62','kWh'));
C['geracao-mensal']=c=>frame(c,'Geração mensal',`
  <line x1="10" y1="114" x2="196" y2="114" stroke="${LINE}"/>
  ${[0.82,0.86,0.8,0.72,0.62,0.58,0.62,0.74,0.8,0.88,0.9,0.86].map((v,i)=>`<rect class="cv-grow" style="animation-delay:${i*.05}s" x="${14+i*15.4}" y="${114-v*96}" width="10" height="${v*96}" rx="3" fill="${i===10?c:'#FFD592'}"/>`).join('')}
  <path d="M19 ${114-.7*96} ${[0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7,0.7].map((v,i)=>`L${19+(i+1)*15.4} ${114-v*96}`).join(' ')}" stroke="#1B52D7" stroke-width="1.6" stroke-dasharray="4 3" fill="none"/>`,
  kpi(0,'MÉDIA','548','#E08A00','kWh')+kpi(52,'ANO','6,57','#021C8B','MWh')+kpi(104,'ECONOMIA','R$ 412','#0F9F62'));
C['esquemas-ligacao']=c=>frame(c,'Esquemas de ligação',`
  <path d="M10 14 H196" stroke="#ef4444" stroke-width="2"/><path d="M10 24 H196" stroke="#3b82f6" stroke-width="2"/><path d="M10 34 H196" stroke="#22c55e" stroke-width="2"/>
  <path d="M60 14 V86" stroke="#ef4444" stroke-width="2"/>${flow('M60 14 V86','#fff',1)}<path d="M60 86 H70 M84 86 H150 V64" fill="none" stroke="#eab308" stroke-width="2.2"/>${flow('M84 86 H150 V64','#fff',1)}
  <path d="M150 24 H164 V52" fill="none" stroke="#3b82f6" stroke-width="2"/>
  <rect x="52" y="76" width="40" height="40" rx="7" fill="#fff" stroke="#C0C7D3"/><rect x="64" y="84" width="16" height="24" rx="3" fill="#1B52D7"/>
  <circle class="cv-pulse" cx="156" cy="54" r="24" fill="url(#cvglow)"/><circle cx="156" cy="54" r="10" fill="#FFE7A3" stroke="${INK}" stroke-width="1.4"/>`,
  kpi(0,'MÓDULOS','9','#0F9F62')+kpi(52,'CIRCUITO','Fechado','#1B52D7')+`<g transform="translate(0 104)" filter="url(#cvs)"><rect width="80" height="40" rx="10" fill="#fff"/></g><g transform="translate(10 118)"><rect width="60" height="14" rx="7" fill="#EEF2F8"/><rect width="30" height="14" rx="7" fill="${c}"/><text x="15" y="10" text-anchor="middle" font-size="6.5" fill="#fff" font-weight="700">2D</text><text x="45" y="10" text-anchor="middle" font-size="6.5" fill="${MUT}" font-weight="700">3D</text></g>`);
C['atalhos-revit']=c=>frame(c,'Atalhos Revit',`
  ${[['ZA','#f59e0b'],['VV','#22c55e'],['WA','#3b82f6'],['MV','#a855f7'],['UN','#ef4444'],['HH','#22c55e'],['DR','#3b82f6'],['AL','#a855f7'],['ZF','#f59e0b'],['CM','#3b82f6'],['TR','#a855f7'],['KS','#ef4444'],['SE','#94a3b8'],['RO','#a855f7'],['GR','#3b82f6'],['DI','#a855f7'],['EH','#22c55e'],['32','#f59e0b']].map((k,i)=>`<g class="cv-key" style="animation-delay:${(i%6)*.08+Math.floor(i/6)*.12}s" transform="translate(${12+(i%6)*31} ${10+Math.floor(i/6)*38})"><rect width="28" height="34" rx="5" fill="${k[1]}" fill-opacity=".12" stroke="${k[1]}" stroke-opacity=".7"/><text x="14" y="21" text-anchor="middle" font-size="10" font-weight="700" fill="${k[1]}" ${MONO}>${k[0]}</text></g>`).join('')}`,
  kpi(0,'ATALHOS','150+','#6D4AE0')+kpi(52,'CATEGORIAS','8','#021C8B')+kpi(104,'COPIADO','VV','#22c55e'));
LM.covers=C;
LM.cover=t=>C[t.id]?C[t.id](LM.cat(t.category).hex):t.art||'';
})();
