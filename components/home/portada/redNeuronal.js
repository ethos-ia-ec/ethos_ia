/* Red neuronal (grafo en una esfera que gira, con disparos en cascada) detrás del cubo,
   y cubo centrado entre el texto y el robot. Devuelve la función de limpieza. */
export default function redNeuronal(stage, cv, cubo, txt) {
const g=cv.getContext('2d');
if (!g) return () => {};
const ancho=matchMedia('(min-width:1181px) and (min-aspect-ratio:5/4)'),quieto=matchMedia('(prefers-reduced-motion: reduce)');
const NARIZ=1110/1584,N=90,DIST=3.2,SALTO=240,SUBE=150,RESTO=1000;
let cx=0,cy=0,R=1,dpr=1,visible=true,raf=0,ultimo=0,cascadas=[];

const nodos=Array.from({length:N},(_,i)=>{const y=1-i/(N-1)*2,r=Math.sqrt(1-y*y),a=i*2.39996;return[Math.cos(a)*r,y,Math.sin(a)*r]});
const enlaces=nodos.map(()=>new Set()),aristas=[];
const unir=(i,j)=>{if(i!==j&&!enlaces[i].has(j)){enlaces[i].add(j);enlaces[j].add(i);aristas.push([i,j])}};
nodos.forEach((n,i)=>nodos.map((m,j)=>[Math.hypot(m[0]-n[0],m[1]-n[1],m[2]-n[2]),j]).sort((a,b)=>a[0]-b[0]).slice(1,4).forEach(([,j])=>unir(i,j)));
for(let i=0;i<12;i++)unir(i*37%N,(i*53+29)%N); /* puentes largos entre zonas */
const proy=nodos.map(()=>({x:0,y:0,z:0,s:1}));

function disparar(t,generaciones,fuerza){
  const origen=Math.random()*N|0,cola=[[origen,0]],visto=new Set([origen]),arcos=[];
  for(let k=0;k<cola.length;k++){const[i,gen]=cola[k];if(gen>=generaciones)continue;
    [...enlaces[i]].filter(j=>!visto.has(j)).slice(0,3).forEach(j=>{visto.add(j);cola.push([j,gen+1]);arcos.push({a:i,b:j,gen,q:Array.from({length:7},(_,k)=>k&&k<6?(Math.random()-.5)*.22:0)})})}
  cascadas.push({t,fuerza,arcos,cola});
}
const punto=(x,y,r,color,a)=>{g.globalAlpha=a;g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,7);g.fill()};

function dibujar(t){
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,cv.width/dpr,cv.height/dpr);
  const giro=t*.00012,cg=Math.cos(giro),sg=Math.sin(giro),ci=Math.cos(-.25),si=Math.sin(-.25);
  nodos.forEach(([x,y,z],i)=>{const x1=x*cg+z*sg,z1=-x*sg+z*cg,y2=y*ci-z1*si,z2=y*si+z1*ci,s=DIST/(DIST-z2),p=proy[i];p.x=cx+x1*R*s*.85;p.y=cy+y2*R*s*.85;p.z=z2;p.s=s});
  g.lineWidth=1;g.strokeStyle='#04b9ff';
  aristas.forEach(([a,b])=>{const prof=(proy[a].z+proy[b].z+2)/4;g.globalAlpha=.12+prof*prof*.6;g.beginPath();g.moveTo(proy[a].x,proy[a].y);g.lineTo(proy[b].x,proy[b].y);g.stroke()});
  proy.forEach((p,i)=>{const prof=(p.z+1)/2,r=R*(i%7?.016:.028)*p.s*(.5+prof*.7),color=i%3?'#04ebff':'#7aa7ff';
    punto(p.x,p.y,r*2.8,color,prof*.16);punto(p.x,p.y,r,color,.3+prof*.7)});
  if(t-ultimo>650){ultimo=t;disparar(t,4,1)}
  cascadas=cascadas.filter(c=>t-c.t<4*SALTO+SUBE+RESTO);
  g.globalCompositeOperation='lighter';g.lineCap=g.lineJoin='round';
  cascadas.forEach(c=>{
    c.arcos.forEach(({a,b,gen,q})=>{const edad=t-c.t-gen*SALTO;if(edad<=0||edad>=SUBE+RESTO)return;
      const p=proy[a],m=proy[b],dx=m.x-p.x,dy=m.y-p.y,hasta=Math.min(1,edad/SUBE),apaga=edad<SUBE?1:(1-(edad-SUBE)/RESTO)**2;
      g.beginPath();g.moveTo(p.x,p.y);for(let k=1;k<=hasta*6;k++)g.lineTo(p.x+dx*k/6-dy*q[k],p.y+dy*k/6+dx*q[k]);
      [['#5b63ff',7,.3],['#04ebff',2.6,.75],['#f2ffff',1,1]].forEach(([color,w,op])=>{g.strokeStyle=color;g.lineWidth=w;g.globalAlpha=c.fuerza*apaga*op*.82**gen;g.stroke()})});
    c.cola.forEach(([i,gen])=>{const edad=t-c.t-gen*SALTO;if(edad<=0||edad>=700)return;const p=proy[i],a=(1-edad/700)*(.4+.6*(p.z+1)/2);
      punto(p.x,p.y,R*.07*p.s,'#04ebff',a*.35);punto(p.x,p.y,R*.028*p.s,'#f2ffff',a)});
  });
  g.globalCompositeOperation='source-over';g.globalAlpha=1;
}

function colocar(){
  cubo.style.left=cubo.style.width='';
  const caja=stage.getBoundingClientRect();if(!caja.width)return;
  let hueco=0;
  if(ancho.matches){
    const rango=document.createRange();let der=0;
    txt.querySelectorAll('h1,p').forEach(e=>{rango.selectNodeContents(e);der=Math.max(der,rango.getBoundingClientRect().right)});
    const nariz=caja.left+caja.width*NARIZ;hueco=nariz-der;
    const w=Math.min(caja.width*.1,hueco*.55);
    cubo.style.width=w/caja.width*100+'%';cubo.style.left=((der+nariz)/2-w/2-caja.left)/caja.width*100+'%';
  }
  cx=cubo.offsetLeft+cubo.offsetWidth/2;cy=cubo.offsetTop+cubo.offsetHeight/2;
  R=Math.min(cubo.offsetWidth*1.75,hueco?hueco*.56:caja.width*.13);
  dpr=Math.min(devicePixelRatio||1,2,2400/stage.clientWidth);cv.width=stage.clientWidth*dpr;cv.height=stage.clientHeight*dpr;
  dibujar(performance.now());
}
const cuadro=t=>{raf=requestAnimationFrame(cuadro);dibujar(t)};
const estado=()=>{cancelAnimationFrame(raf);if(visible&&!document.hidden&&!quieto.matches)raf=requestAnimationFrame(cuadro);else dibujar(performance.now())};
let vivo=true;
const ro=new ResizeObserver(colocar);ro.observe(stage);ancho.addEventListener('change',colocar);document.fonts.ready.then(()=>{if(vivo)colocar()});
const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;estado()});io.observe(stage);
document.addEventListener('visibilitychange',estado);quieto.addEventListener('change',estado);
return () => {
  vivo=false;cancelAnimationFrame(raf);io.disconnect();ro.disconnect();ancho.removeEventListener('change',colocar);
  document.removeEventListener('visibilitychange',estado);quieto.removeEventListener('change',estado);
};
}
