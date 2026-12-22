/* Interior mecánico vivo: oreja, cuello, hombro y ojo. Coordenadas en píxeles de la foto (1584x672): calzan a cualquier tamaño.
   Nada se dibuja sobre la carcasa: cada pieza se recorta con su máscara. Devuelve la función de limpieza. */
export default function robotVivo(caja, cv) {
const g = cv.getContext('2d');
if (!g) return () => {};
const quieto=matchMedia('(prefers-reduced-motion: reduce)'),movil=matchMedia('(max-width: 900px)').matches;
const P=s=>s.split(' ').map(p=>p.split(',').map(Number));
const en=(x0,y0,n,s)=>P(s).map(([x,y])=>[x0+x/n,y0+y/n]); /* trazado sobre un recorte ampliado n veces */
const camino=(pts,cerrar)=>{g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](...p));if(cerrar)g.closePath()};
const recorte=(pts,fn)=>{g.save();camino(pts,true);g.clip();fn();g.restore()};
const C='4,235,255',V='122,167,255',A='0,160,235',O='255,196,80',TAU=Math.PI*2;

/* máscaras */
const oreja=en(1230,140,4,'475,90 570,92 660,120 740,165 795,230 830,300 850,400 850,540 895,575 935,600 905,700 855,800 785,885 700,940 600,962 485,948 470,930 450,870 400,790 340,730 260,690 190,640 150,560 110,470 115,360 150,270 210,180 290,130 380,95');
const hombro=en(1450,550,10,'0,1220 0,1090 130,745 330,495 600,315 900,205 1200,195 1340,225 1340,450 1200,560 1100,640 900,780 700,915 560,1060 480,1220');
const mallas=[P('1390,402 1455,390 1464,450 1397,462'),P('1399,477 1450,466 1430,500 1406,522')];
/* cables y pistones reales del cuello: [puntos, color, velocidad px/s, desfase] */
const N=s=>en(1270,390,6,s);
const cables=[
  [N('185,470 190,540 215,620 270,770 320,860 380,970 440,1080 480,1160'),O,55,0],
  [N('345,630 390,760 430,870 465,935'),C,-34,40],
  [N('425,420 470,560 520,720 545,880 610,1010'),C,46,70],
  [N('285,890 275,1000 270,1100 280,1180'),V,-30,15]];
const vertebras=N('492,95 525,210 560,330 590,450 620,550 650,660 675,780 710,930');
const costillas=N('722,480 800,860');

const punto=(x,y,r,col,a)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(255,255,255,${a})`);gr.addColorStop(.3,`rgba(${col},${a*.9})`);gr.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
/* arcos sobre una elipse [cx,cy,rx,ry]: n tramos iguales de largo l que giran */
const arcos=(e,n,giro,l,col,a,w)=>{g.strokeStyle=`rgba(${col},${a})`;g.lineWidth=w;for(let i=0;i<n;i++){const t=giro+i*TAU/n;g.beginPath();g.ellipse(...e,0,t,t+l);g.stroke()}};
/* barrido simétrico (se apaga hacia ambos lados, sin cola) */
const barrido=(e,c,l,col,a,w)=>{for(const f of[1,.62,.3]){g.strokeStyle=`rgba(${col},${a*.42})`;g.lineWidth=w*(1.5-f*.5);g.beginPath();g.ellipse(...e,0,c-l*f,c+l*f);g.stroke()}};
/* puntos repartidos a distancias iguales a lo largo de una línea */
const reparte=(pts,n)=>{const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  return Array.from({length:n},(_,k)=>{const d=L[L.length-1]*k/(n-1);let i=1;while(i<L.length-1&&L[i]<d)i++;const f=(d-L[i-1])/(L[i]-L[i-1]);return[0,1].map(j=>pts[i-1][j]+(pts[i][j]-pts[i-1][j])*f)})};
const leds=reparte(vertebras,22),ribs=reparte(costillas,14);
const pulso=(pts,col,d)=>{camino(pts);for(const[l,w,a]of[[30,7,.16],[20,3.5,.4],[9,1.8,.95]]){g.setLineDash([l,90-l]);g.lineDashOffset=-d+l/2;g.strokeStyle=`rgba(${col},${a})`;g.lineWidth=w;g.stroke()}g.setLineDash([])};

/* elipses concéntricas de la oreja (está en perspectiva) */
const nucleo=[1372.5,265.8,27.5,28.5],iris=[1371.5,267,38,39.5],aro=[1371.4,267.6,52,55],pernos=[1368.7,268.2,61,66],
      turbina=[1367.5,269,69,73],estator=[1366.5,270,76,79],fondo=[1366,272,89,97];

let k=1,last=1.3;
function talla(){const w=caja.clientWidth,d=Math.min(devicePixelRatio||1,movil?1.5:2);cv.width=Math.min(2400,w*d);cv.height=cv.width*672/1584;k=cv.width/1584;dibujar(last)}
function dibujar(t){
  g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,1584,672);g.lineCap='round';g.lineJoin='round';
  const aire=.5-.5*Math.cos(t*TAU/4.8); /* respiración */

  recorte(oreja,()=>{
    /* lente central: es claro, así que se pinta encima (no aditivo) */
    g.globalCompositeOperation='source-over';
    const[x,y]=nucleo,r=13+aire*11,gr=g.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,`rgba(${C},${.5+aire*.45})`);gr.addColorStop(.55,`rgba(${A},${.25+aire*.3})`);gr.addColorStop(1,`rgba(${A},0)`);
    g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
    arcos(nucleo,1,0,TAU,A,.35+aire*.5,1.3);
    arcos(nucleo,3,-t*1.3,.9,A,.95,2.4);
    arcos(iris,6,t*.55,.62,A,.85,3);
    arcos(iris,24,-t*.3,.04,'20,60,90',.7,5);
    barrido(aro,t*1.15,1.1,A,.9,5);barrido(aro,t*1.15+Math.PI,1.1,A,.9,5);

    g.globalCompositeOperation='lighter';
    arcos(aro,1,0,TAU,C,.18+aire*.22,1.4);
    /* pernos: se encienden en ronda */
    for(const[px,py]of en(1267.5,177.5,8,'517,288 968,237 1242,497 1297,846 1072,1180 686,1232 382,971 331,581')){
      const a=Math.atan2(py-268,px-1369),l=Math.pow(.5+.5*Math.cos(a-t*2.2),5);punto(px,py,4+l*5,C,.25+l*.75)}
    arcos(pernos,4,-t*.4,.85,V,.55,1.8);
    /* álabes de turbina */
    for(let i=0;i<40;i++){const a=i*TAU/40+t*.45,c=Math.cos(a),s=Math.sin(a),b=a+.07,l=Math.pow(.5+.5*Math.cos(a*2-t*3),3);
      g.strokeStyle=`rgba(${C},${.14+l*.6})`;g.lineWidth=2;camino([[turbina[0]+c*(turbina[2]-3.5),turbina[1]+s*(turbina[3]-3.5)],[turbina[0]+Math.cos(b)*(turbina[2]+2),turbina[1]+Math.sin(b)*(turbina[3]+2)]]);g.stroke()}
    arcos(estator,3,-t*.75,1.15,C,.7,2.2);
    arcos(estator,3,-t*.75+1.45,.14,O,.85,3.4);
    arcos(fondo,18,t*.18,.13,V,.55,2.6);
    barrido(fondo,-t*.9,.7,C,.6,3.5);
    punto(1283,232,5,O,Math.pow(.5+.5*Math.sin(t*3.1),4));punto(1279,262,4,C,Math.pow(.5+.5*Math.sin(t*2.3+2),4));
  });

  g.globalCompositeOperation='lighter';
  /* mallas laterales: la luz sube y baja con la respiración */
  for(const m of mallas)recorte(m,()=>{const y=520-aire*130,gr=g.createLinearGradient(0,y-45,0,y+45);
    gr.addColorStop(0,`rgba(${A},0)`);gr.addColorStop(.5,`rgba(${A},${.12+aire*.22})`);gr.addColorStop(1,`rgba(${A},0)`);g.fillStyle=gr;g.fillRect(1370,370,120,180);
    g.strokeStyle=`rgba(${C},${.05+aire*.16})`;g.lineWidth=1;for(let x=1388;x<1472;x+=5){camino([[x,380],[x+9,525]]);g.stroke()}});
  ribs.forEach(([x,y],i)=>{const l=Math.pow(.5+.5*Math.sin(t*2.6+i*.55),3);g.strokeStyle=`rgba(${V},${.08+l*.6})`;g.lineWidth=1.6;camino([[x-4,y+1],[x+4,y-1]]);g.stroke()});
  /* columna de vértebras: onda de luz */
  leds.forEach(([x,y],i)=>{const l=Math.pow(.5+.5*Math.sin(t*3.4-i*.48),6);punto(x,y,3+l*5.5,i%6===5?O:C,.18+l*.82)});
  /* energía por cables y pistones */
  for(const[pts,col,v,o]of cables){camino(pts);g.strokeStyle=`rgba(${col},${.07+aire*.13})`;g.lineWidth=2.4;g.stroke();pulso(pts,col,t*v+o)}
  [[1301,466,0],[1326,519,2.1],[1350,568,4.2],[1324,495,1]].forEach(([x,y,f])=>punto(x,y,5.5,f===1?C:O,.2+.8*Math.pow(.5+.5*Math.sin(t*2+f),4)));

  /* mecanismo circular del hombro */
  recorte(hombro,()=>{
    arcos([1560.4,682.7,109,109],5,t*.38,.55,C,.6,2.6);
    arcos([1556,676,92,92],36,-t*.22,.035,V,.6,5);
    barrido([1556,676,101,101],3.9+Math.sin(t*.8)*.9,.55,C,.75,4);
    arcos([1543.7,662.7,64,64],3,-t*.7,1.1,C,.55,2);
    arcos([1543.7,662.7,52,52],4,t*.5,.45,V,.55,1.6);
    pulso(en(1450,550,10,'780,870 900,730 1060,640 1180,665'),O,t*26);
  });

  /* ojo */
  punto(1191,304,17+4*Math.sin(t*2.2),C,.6+.25*Math.sin(t*2.2));
}
let raf=0,prev=0,visible=true;
const cuadro=ms=>{raf=requestAnimationFrame(cuadro);if(movil&&ms-prev<33)return;prev=ms;last=ms/1000;dibujar(last)};
const estado=()=>{cancelAnimationFrame(raf);if(visible&&!document.hidden&&!quieto.matches)raf=requestAnimationFrame(cuadro);else dibujar(last)};
const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;estado()});io.observe(caja);
const ro=new ResizeObserver(talla);ro.observe(caja);
document.addEventListener('visibilitychange',estado);quieto.addEventListener('change',estado);
return () => {
  cancelAnimationFrame(raf);io.disconnect();ro.disconnect();
  document.removeEventListener('visibilitychange',estado);quieto.removeEventListener('change',estado);
};
}
