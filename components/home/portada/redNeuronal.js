/* Red neuronal (grafo en una esfera que gira, con disparos en cascada) con el cubo en 3D dentro: media red pasa
   por detrás y media por delante; el cubo gira en sentido contrario. Devuelve la función de limpieza. */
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

/* caras del arte oficial (píxeles del PNG): esquina superior izquierda, superior derecha e inferior izquierda */
const arte=new window.Image();arte.src='/marca/ethos-ia-cubo.png';
const CARA_I=[[1,104],[153,190],[1,281]],CARA_A=[[167,190],[320,104],[167,367]],CARA_E=[[1.5,90],[160.5,1],[160.5,178]];
const PICADA=Math.atan(Math.SQRT1_2),t0=performance.now();
let lado=0;
function dibujarCubo(t){
  if(!arte.complete||!arte.naturalWidth)return;
  /* se detiene un momento en la vista oficial (E arriba, I, A) y gira al revés que la red */
  const u=quieto.matches?0:(t-t0)*Math.PI*2/14000,psi=Math.PI/4-(u-.85*Math.sin(u));
  const c=Math.cos(psi),s=Math.sin(psi),cp=Math.cos(PICADA),sp=Math.sin(PICADA),m=lado/(2*Math.SQRT2);
  const pant=([x,y,z])=>{const X=x*c+z*s,Z=-x*s+z*c;return[cx+X*m,cy-(y*cp-Z*sp)*m]};
  const cara=(esquinas,[s0,s1,s2])=>{
    const[d0,d1,d2]=esquinas.map(pant),f1=[d1[0]-d0[0],d1[1]-d0[1]],f2=[d2[0]-d0[0],d2[1]-d0[1]];
    if(f1[0]*f2[1]-f1[1]*f2[0]<=0)return; /* cara de espaldas */
    const e1=[s1[0]-s0[0],s1[1]-s0[1]],e2=[s2[0]-s0[0],s2[1]-s0[1]],det=e1[0]*e2[1]-e2[0]*e1[1];
    const a=(f1[0]*e2[1]-f2[0]*e1[1])/det,b=(f1[1]*e2[1]-f2[1]*e1[1])/det,h=(f2[0]*e1[0]-f1[0]*e2[0])/det,d=(f2[1]*e1[0]-f1[1]*e2[0])/det;
    g.save();g.setTransform(dpr*a,dpr*b,dpr*h,dpr*d,dpr*(d0[0]-a*s0[0]-h*s0[1]),dpr*(d0[1]-b*s0[0]-d*s0[1]));
    g.beginPath();g.moveTo(...s0);g.lineTo(...s1);g.lineTo(s1[0]+e2[0],s1[1]+e2[1]);g.lineTo(...s2);g.closePath();
    g.fillStyle='#06243a';g.fill();g.clip();g.drawImage(arte,0,0);g.restore();
  };
  g.globalAlpha=1;
  for(let k=0;k<4;k++){const a=k*Math.PI/2,nx=Math.sin(a),nz=Math.cos(a),rx=Math.cos(a),rz=-Math.sin(a);
    cara([[nx-rx,1,nz-rz],[nx+rx,1,nz+rz],[nx-rx,-1,nz-rz]],k%2?CARA_I:CARA_A)}
  cara([[-1,1,-1],[1,1,-1],[-1,1,1]],CARA_E);
}

function dibujar(t){
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,cv.width/dpr,cv.height/dpr);
  const giro=t*.00012,cg=Math.cos(giro),sg=Math.sin(giro),ci=Math.cos(-.25),si=Math.sin(-.25);
  nodos.forEach(([x,y,z],i)=>{const x1=x*cg+z*sg,z1=-x*sg+z*cg,y2=y*ci-z1*si,z2=y*si+z1*ci,s=DIST/(DIST-z2),p=proy[i];p.x=cx+x1*R*s*.85;p.y=cy+y2*R*s*.85;p.z=z2;p.s=s});
  /* media esfera: aristas y nodos de atrás (z<0) o de delante; sobre el cubo, la de delante se atenúa */
  const media=frente=>{
    const tapa=(x,y)=>frente&&Math.hypot(x-cx,y-cy)<lado*.55?.45:1;
    g.lineWidth=frente?.8:.6;g.strokeStyle=frente?'#7ff4ff':'#04b9ff';
    aristas.forEach(([a,b])=>{const p=proy[a],m=proy[b];if((p.z+m.z>=0)!==frente)return;const prof=(p.z+m.z+2)/4;
      g.globalAlpha=(.1+prof*prof*.5)*tapa((p.x+m.x)/2,(p.y+m.y)/2);g.beginPath();g.moveTo(p.x,p.y);g.lineTo(m.x,m.y);g.stroke()});
    proy.forEach((p,i)=>{if((p.z>=0)!==frente)return;const prof=(p.z+1)/2,r=Math.min(3,R*(i%7?.008:.015)*p.s*(.6+prof*.6));
      punto(p.x,p.y,r,i%3?'#04ebff':'#7aa7ff',(.3+prof*.65)*tapa(p.x,p.y))});
  };
  media(false);
  if(t-ultimo>650){ultimo=t;disparar(t,4,1)}
  cascadas=cascadas.filter(c=>t-c.t<4*SALTO+SUBE+RESTO);
  g.globalCompositeOperation='lighter';g.lineCap=g.lineJoin='round';
  cascadas.forEach(c=>{
    c.arcos.forEach(({a,b,gen,q})=>{const edad=t-c.t-gen*SALTO;if(edad<=0||edad>=SUBE+RESTO)return;
      const p=proy[a],m=proy[b],dx=m.x-p.x,dy=m.y-p.y,hasta=Math.min(1,edad/SUBE),apaga=edad<SUBE?1:(1-(edad-SUBE)/RESTO)**2;
      g.beginPath();g.moveTo(p.x,p.y);for(let k=1;k<=hasta*6;k++)g.lineTo(p.x+dx*k/6-dy*q[k],p.y+dy*k/6+dx*q[k]);
      [['#5b63ff',4,.25],['#04ebff',1.6,.7],['#f2ffff',.6,.9]].forEach(([color,w,op])=>{g.strokeStyle=color;g.lineWidth=w;g.globalAlpha=c.fuerza*apaga*op*.82**gen;g.stroke()})});
    c.cola.forEach(([i,gen])=>{const edad=t-c.t-gen*SALTO;if(edad<=0||edad>=700)return;const p=proy[i],a=(1-edad/700)*(.4+.6*(p.z+1)/2);
      punto(p.x,p.y,R*.02*p.s,'#04ebff',a*.25);punto(p.x,p.y,R*.008*p.s,'#f2ffff',a)});
  });
  g.globalCompositeOperation='source-over';
  dibujarCubo(t);
  media(true);
  g.globalAlpha=1;
}

function colocar(){
  cubo.style.left=cubo.style.top=cubo.style.width='';
  const caja=stage.getBoundingClientRect();if(!caja.width)return;
  const nariz=caja.left+caja.width*NARIZ;
  let izq,w;
  if(ancho.matches){
    const rango=document.createRange();izq=0;
    txt.querySelectorAll('h1,p').forEach(e=>{rango.selectNodeContents(e);izq=Math.max(izq,rango.getBoundingClientRect().right)});
    w=Math.min(caja.width*.1,(nariz-izq)*.55);
    R=Math.min(w*1.75,(nariz-izq)*.56);
  }else{
    /* pantallas angostas: el globo ocupa el espacio visible a la izquierda del robot */
    izq=Math.max(caja.left,stage.parentElement.getBoundingClientRect().left);
    w=Math.min(caja.height*.42,(nariz-izq)*.5);
    R=Math.min(w*1.6,(nariz-izq)*.54,caja.height*.52);
  }
  lado=w;cx=(izq+nariz)/2-caja.left;cy=ancho.matches?caja.height*.51:caja.height/2;
  cubo.style.width=w/caja.width*100+'%';cubo.style.left=(cx-w/2)/caja.width*100+'%';cubo.style.top=(cy-w*.58)/caja.height*100+'%';
  dpr=Math.min(devicePixelRatio||1,2,2400/stage.clientWidth);cv.width=stage.clientWidth*dpr;cv.height=stage.clientHeight*dpr;
  dibujar(performance.now());
}
const cuadro=t=>{raf=requestAnimationFrame(cuadro);dibujar(t)};
const estado=()=>{cancelAnimationFrame(raf);if(visible&&!document.hidden&&!quieto.matches)raf=requestAnimationFrame(cuadro);else dibujar(performance.now())};
let vivo=true;
arte.onload=()=>{if(vivo)dibujar(performance.now())};
const ro=new ResizeObserver(colocar);ro.observe(stage);ancho.addEventListener('change',colocar);document.fonts.ready.then(()=>{if(vivo)colocar()});
const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;estado()});io.observe(stage);
document.addEventListener('visibilitychange',estado);quieto.addEventListener('change',estado);
return () => {
  vivo=false;cancelAnimationFrame(raf);io.disconnect();ro.disconnect();ancho.removeEventListener('change',colocar);
  document.removeEventListener('visibilitychange',estado);quieto.removeEventListener('change',estado);
};
}
