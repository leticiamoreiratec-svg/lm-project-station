/* ABNT NBR 5410:2004 — Instalações elétricas de baixa tensão
   Fatores, seções mínimas e limites usados no dimensionamento de condutores.
   Cada bloco traz a referência (tabela / item / página impressa da norma). */
window.LM = window.LM || {};
(function(){
const N = LM.NBR = {};
N.norma = 'ABNT NBR 5410:2004';

/* ---------- Referências ---------- */
N.REF = {
  T33:{t:'Tabela 33', titulo:'Tipos de linhas elétricas (métodos de referência)', item:'6.2.5.1', pag:'90–95'},
  T36:{t:'Tabela 36', titulo:'Capacidades de condução de corrente — métodos A1, A2, B1, B2, C e D — isolação PVC (70 °C)', item:'6.2.5.2', pag:'101'},
  T37:{t:'Tabela 37', titulo:'Capacidades de condução de corrente — métodos A1, A2, B1, B2, C e D — isolação EPR/XLPE (90 °C)', item:'6.2.5.2', pag:'102'},
  T38:{t:'Tabela 38', titulo:'Capacidades de condução de corrente — métodos E, F e G — isolação PVC (70 °C)', item:'6.2.5.2', pag:'103–104'},
  T39:{t:'Tabela 39', titulo:'Capacidades de condução de corrente — métodos E, F e G — isolação EPR/XLPE (90 °C)', item:'6.2.5.2', pag:'104–105'},
  T40:{t:'Tabela 40', titulo:'Fatores de correção para temperaturas ambientes ≠ 30 °C (ar) e ≠ 20 °C (solo)', item:'6.2.5.3', pag:'106'},
  T41:{t:'Tabela 41', titulo:'Fatores de correção para solo com resistividade térmica ≠ 2,5 K·m/W', item:'6.2.5.4', pag:'107'},
  T42:{t:'Tabela 42', titulo:'Fatores de agrupamento — em feixe ou num mesmo plano, em camada única', item:'6.2.5.5', pag:'108'},
  T43:{t:'Tabela 43', titulo:'Fatores de agrupamento — mais de uma camada (métodos C, E e F)', item:'6.2.5.5', pag:'109'},
  T44:{t:'Tabela 44', titulo:'Fatores de agrupamento — cabos diretamente enterrados', item:'6.2.5.5', pag:'109'},
  T45:{t:'Tabela 45', titulo:'Fatores de agrupamento — linhas em eletrodutos enterrados', item:'6.2.5.5', pag:'110'},
  T46:{t:'Tabela 46', titulo:'Número de condutores carregados a considerar', item:'6.2.5.6', pag:'112'},
  T47:{t:'Tabela 47', titulo:'Seção mínima dos condutores', item:'6.2.6.1', pag:'113'},
  T48:{t:'Tabela 48', titulo:'Seção reduzida do condutor neutro', item:'6.2.6.2.6', pag:'115'},
  T58:{t:'Tabela 58', titulo:'Seção mínima do condutor de proteção (PE)', item:'6.4.3.1.3', pag:'150'},
  QT:{t:'Item 6.2.7', titulo:'Quedas de tensão — limites', item:'6.2.7.1 e 6.2.7.2', pag:'115'}
};
N.cite = k => `${N.norma} — ${N.REF[k].t}${N.REF[k].pag?`, p. ${N.REF[k].pag}`:''}`;

/* ---------- Métodos de referência (Tabela 33) ---------- */
N.METODOS = {
  A1:{tab:'36/37', desc:'Condutores isolados ou cabos unipolares em eletroduto de seção circular embutido em parede termicamente isolante', ex:'Método de instalação nº 1'},
  A2:{tab:'36/37', desc:'Cabo multipolar em eletroduto de seção circular embutido em parede termicamente isolante', ex:'Método nº 2'},
  B1:{tab:'36/37', desc:'Condutores isolados ou cabos unipolares em eletroduto aparente sobre parede, ou em eletroduto embutido em alvenaria', ex:'Métodos nº 3, 5, 7 e outros'},
  B2:{tab:'36/37', desc:'Cabo multipolar em eletroduto aparente sobre parede, ou em eletroduto embutido em alvenaria', ex:'Métodos nº 4, 6, 8 e outros'},
  C:{tab:'36/37', desc:'Cabos unipolares ou cabo multipolar sobre parede, fixados no teto ou em bandeja não perfurada', ex:'Métodos nº 11, 11A, 12 e outros'},
  D:{tab:'36/37', desc:'Cabos em eletroduto ou canaleta não ventilada enterrados, ou cabos diretamente enterrados', ex:'Métodos nº 61, 61A e 63'},
  E:{tab:'38/39', desc:'Cabo multipolar ao ar livre — bandeja perfurada, leito, suportes ou afastado da parede', ex:'Métodos nº 13 a 17'},
  F:{tab:'38/39', desc:'Cabos unipolares justapostos (trifólio ou no mesmo plano) ao ar livre — bandeja perfurada, leito ou suportes', ex:'Métodos nº 13 a 17'},
  G:{tab:'38/39', desc:'Cabos unipolares espaçados ao ar livre (horizontal ou vertical) / condutores sobre isoladores', ex:'Métodos nº 17 e 18'}
};
N.ORDER_ABCD = ['A1','A2','B1','B2','C','D'];

/* coluna na tabela de ampacidade (índice no array da linha; 0 = seção) */
N.colunaIZ = function(metodo, carregados, dispF, dispG){
  if(N.ORDER_ABCD.includes(metodo)){
    return {tab: null, col: 1 + N.ORDER_ABCD.indexOf(metodo)*2 + (carregados===3?1:0), rot:`${metodo} · ${carregados} condutores carregados`};
  }
  if(metodo==='E') return {col: carregados===2?1:2, rot:`E · cabo multipolar · ${carregados} carregados`};
  if(metodo==='F'){
    if(carregados===2) return {col:3, rot:'F · 2 carregados, justapostos'};
    return dispF==='plano' ? {col:5, rot:'F · 3 carregados, no mesmo plano (justapostos)'} : {col:4, rot:'F · 3 carregados, em trifólio'};
  }
  if(metodo==='G'){
    if(carregados===2) return {col:null, rot:'G — a norma só traz colunas para 3 condutores carregados'};
    return dispG==='vertical' ? {col:7, rot:'G · 3 carregados, espaçados, vertical'} : {col:6, rot:'G · 3 carregados, espaçados, horizontal'};
  }
};
N.tabelaIZ = (metodo, isol) => N.ORDER_ABCD.includes(metodo) ? (isol==='PVC'?'T36':'T37') : (isol==='PVC'?'T38':'T39');

/* ---------- Tabela 40 — f_t ---------- */
N.T40 = {
  ambiente:{ PVC:{10:1.22,15:1.17,20:1.12,25:1.06,30:1.00,35:0.94,40:0.87,45:0.79,50:0.71,55:0.61,60:0.50},
             EPR:{10:1.15,15:1.12,20:1.08,25:1.04,30:1.00,35:0.96,40:0.91,45:0.87,50:0.82,55:0.76,60:0.71,65:0.65,70:0.58,75:0.50,80:0.41} },
  solo:{ PVC:{10:1.10,15:1.05,20:1.00,25:0.95,30:0.89,35:0.84,40:0.77,45:0.71,50:0.63,55:0.55,60:0.45},
         EPR:{10:1.07,15:1.04,20:1.00,25:0.96,30:0.93,35:0.89,40:0.85,45:0.80,50:0.76,55:0.71,60:0.65,65:0.60,70:0.53,75:0.46,80:0.38} }
};
/* ---------- Tabela 41 ---------- */
N.T41 = {1:1.18, 1.5:1.10, 2:1.05, 2.5:1.00, 3:0.96};

/* ---------- Tabela 42 — f_a ---------- */
N.T42 = {
  colunas:['1','2','3','4','5','6','7','8','9 a 11','12 a 15','16 a 19','≥ 20'],
  linhas:[
    {ref:1, forma:'Em feixe: ao ar livre ou sobre superfície; embutidos; em conduto fechado', metodos:['A1','A2','B1','B2','C','D','E','F'], aplic:'36 a 39 (métodos A a F)', f:[1.00,0.80,0.70,0.65,0.60,0.57,0.54,0.52,0.50,0.45,0.41,0.38]},
    {ref:2, forma:'Camada única sobre parede, piso, ou em bandeja não perfurada ou prateleira', metodos:['C'], aplic:'36 e 37 (método C)', f:[1.00,0.85,0.79,0.75,0.73,0.72,0.72,0.71,0.70]},
    {ref:3, forma:'Camada única no teto', metodos:['C'], aplic:'36 e 37 (método C)', f:[0.95,0.81,0.72,0.68,0.66,0.64,0.63,0.62,0.61]},
    {ref:4, forma:'Camada única em bandeja perfurada', metodos:['E','F'], aplic:'38 e 39 (métodos E e F)', f:[1.00,0.88,0.82,0.77,0.75,0.73,0.73,0.72,0.72]},
    {ref:5, forma:'Camada única sobre leito, suporte etc.', metodos:['E','F'], aplic:'38 e 39 (métodos E e F)', f:[1.00,0.87,0.82,0.80,0.80,0.79,0.79,0.78,0.78]}
  ]
};
/* índice da coluna para n circuitos */
N.t42col = function(n, linha){
  if(linha.f.length===9) return Math.min(n,9)-1;            // linhas 2–5: "9 e mais"
  if(n<=8) return n-1; if(n<=11) return 8; if(n<=15) return 9; if(n<=19) return 10; return 11;
};
N.T42notaColunas9 = '9 e mais';

/* ---------- Tabela 43 ---------- */
N.T43 = { camadas:['2','3','4 ou 5','6 a 8','9 e mais'], porCamada:['2','3','4 ou 5','6 a 8','9 e mais'],
  f:[[0.68,0.62,0.60,0.58,0.56],[0.62,0.57,0.55,0.53,0.51],[0.60,0.55,0.52,0.51,0.49],[0.58,0.53,0.51,0.49,0.48],[0.56,0.51,0.49,0.48,0.46]] };

/* ---------- Tabelas 44 e 45 (linhas enterradas — método D) ---------- */
N.T44 = { circuitos:[2,3,4,5,6], dist:['Nula','Um diâmetro de cabo','0,125 m','0,25 m','0,5 m'],
  f:[[0.75,0.80,0.85,0.90,0.90],[0.65,0.70,0.75,0.80,0.85],[0.60,0.60,0.70,0.75,0.80],[0.55,0.55,0.65,0.70,0.80],[0.50,0.55,0.60,0.70,0.80]] };
N.T45 = { circuitos:[2,3,4,5,6], esp:['Nulo','0,25 m','0,5 m','1,0 m'],
  multipolar:[[0.85,0.90,0.95,0.95],[0.75,0.85,0.90,0.95],[0.70,0.80,0.85,0.90],[0.65,0.80,0.85,0.90],[0.60,0.80,0.80,0.80]],
  unipolar:[[0.80,0.90,0.90,0.95],[0.70,0.80,0.85,0.90],[0.65,0.75,0.80,0.90],[0.60,0.70,0.80,0.90],[0.60,0.70,0.80,0.90]] };

/* ---------- Tabela 46 ---------- */
N.T46 = [['Monofásico a dois condutores','2'],['Monofásico a três condutores','2'],['Duas fases sem neutro','2'],['Duas fases com neutro','3'],['Trifásico sem neutro','3'],['Trifásico com neutro','3 ou 4 ¹⁾']];

/* ---------- Tabela 47 ---------- */
N.T47 = {
  linhas:[
    ['Instalações fixas em geral','Condutores e cabos isolados','Circuitos de iluminação','1,5 CB · 16 AL'],
    ['','','Circuitos de força ²⁾','2,5 CB · 16 AL'],
    ['','','Circuitos de sinalização e circuitos de controle','0,5 CB ³⁾'],
    ['','Condutores nus','Circuitos de força','10 CB · 16 AL'],
    ['','','Circuitos de sinalização e circuitos de controle','4 CB'],
    ['Linhas flexíveis com cabos isolados','','Para um equipamento específico','Conforme norma do equipamento'],
    ['','','Para qualquer outra aplicação','0,75 CB ⁴⁾'],
    ['','','Circuitos a extrabaixa tensão para aplicações especiais','0,75 CB']
  ],
  notas:['1) Seções mínimas ditadas por razões mecânicas.','2) Os circuitos de tomadas de corrente são considerados circuitos de força.','3) Em circuitos de sinalização e controle destinados a equipamentos eletrônicos é admitida seção mínima de 0,1 mm².','4) Em cabos multipolares flexíveis com sete ou mais veias é admitida seção mínima de 0,1 mm².'],
  minimo:{ iluminacao:{CB:1.5, AL:16}, forca:{CB:2.5, AL:16} }
};

/* ---------- Tabela 48 ---------- */
N.T48 = [[25,'S'],[35,25],[50,25],[70,35],[95,50],[120,70],[150,70],[185,95],[240,120],[300,150],[400,185]];
/* ---------- Tabela 58 ---------- */
N.T58 = [['S ≤ 16','S'],['16 < S ≤ 35','16'],['S > 35','S/2']];

/* ---------- 6.2.7 — queda de tensão ---------- */
N.QUEDA = {
  quadro:{nome:'Quadro de distribuição (circuito terminal)', lim:4, ref:'6.2.7.2 — em nenhum caso a queda nos circuitos terminais pode superar 4%', extra:false},
  entrega:{nome:'Ponto de entrega / medição (BT da distribuidora)', lim:5, ref:'6.2.7.1 c)', extra:false},
  trafo:{nome:'Transformador MT/BT próprio (ou da distribuidora com entrega no secundário)', lim:7, ref:'6.2.7.1 a) e b)', extra:true},
  gerador:{nome:'Terminais de gerador próprio', lim:7, ref:'6.2.7.1 d)', extra:true}
};
N.RHO = {CB:0.0178, AL:0.0294};  // Ω·mm²/m

/* ---------- Seções e disjuntores ---------- */
N.secoes = (mat)=> LM.NBR_AMP.T36[mat].map(r=>r[0]);
N.DISJUNTORES = [2,4,6,10,13,16,20,25,32,40,50,63,70,80,90,100,125,150,160,175,200,225,250,300,350,400,500,630,800,1000,1250,1600];

N.TENSOES = {
  '127/220':{fase:127, linha:220}, '220/380':{fase:220, linha:380}
};
N.fmtSec = v => v>=1000? (v/1000).toLocaleString('pt-BR')+' 000' : v.toLocaleString('pt-BR');
})();
