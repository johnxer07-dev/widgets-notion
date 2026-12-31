/* Motor de píxeles compartido por los widgets del Dashboard */
const $=s=>document.querySelector(s);
const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const lim=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const azar=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
/* tramado: mezcla dos colores en escalones, como en los juegos de 16 bits */
const trama=(x,y,t,n=6)=>{const v=lim(t)*n,f=Math.floor(v);return (f+(v-f>BAY[(y&3)*4+(x&3)]?1:0))/n};
let desfase=0;const ahora=()=>new Date(Date.now()+desfase);
class Pantalla{
  constructor(cv,w,h,junta='#0d0a12',hueco=.13){this.cv=cv;this.w=w;this.h=h;this.j=junta;this.k=hueco;this.o=document.createElement('canvas');this.o.width=w;this.o.height=h;this.oc=this.o.getContext('2d');this.im=this.oc.createImageData(w,h);this.d=this.im.data;this.c=0;this.mide();new ResizeObserver(()=>this.mide()).observe(cv)}
  mide(){const an=this.cv.clientWidth||296,c=Math.max(2,Math.round(an*(devicePixelRatio||1)/this.w));if(c===this.c)return;this.c=c;this.cv.width=this.w*c;this.cv.height=this.h*c;this.x=this.cv.getContext('2d');const t=document.createElement('canvas');t.width=t.height=c;const q=t.getContext('2d'),g=Math.max(c>4?1:.6,c*this.k);q.fillStyle=this.j;q.fillRect(0,0,c,c);q.globalCompositeOperation='destination-out';q.beginPath();if(q.roundRect)q.roundRect(g/2,g/2,c-g,c-g,c*.2);else q.rect(g/2,g/2,c-g,c-g);q.fill();this.m=this.k?this.x.createPattern(t,'repeat'):'transparent';this.ver&&this.ver()}
  set(x,y,c,a=1){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=this.w||y>=this.h)return;const i=(y*this.w+x)*4,d=this.d;d[i]+=(c[0]-d[i])*a;d[i+1]+=(c[1]-d[i+1])*a;d[i+2]+=(c[2]-d[i+2])*a;d[i+3]=255}
  todo(f){for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){const c=f(x,y);if(c)this.set(x,y,c)}}
  linea(x0,y0,x1,y1,c,a=1){const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)))||1;for(let i=0;i<=n;i++)this.set(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c,a)}
  texto(s,x,y,c,e=1,sombra){if(sombra)this.texto(s,x+1,y+1,sombra,e);for(const ch of String(s)){const g=LETRAS[ch]||LETRAS[' '];g.forEach((f,j)=>[...f].forEach((b,i)=>{if(b==='#')for(let u=0;u<e;u++)for(let v=0;v<e;v++)this.set(x+i*e+u,y+j*e+v,c)}));x+=(g[0].length+1)*e}return x}
  pinta(){this.oc.putImageData(this.im,0,0);const x=this.x;x.imageSmoothingEnabled=false;x.drawImage(this.o,0,0,this.cv.width,this.cv.height);x.fillStyle=this.m;x.fillRect(0,0,this.cv.width,this.cv.height)}
}
const LETRAS={'0':['.###.','##.##','##.##','##.##','##.##','##.##','.###.'],'1':['.##','###','.##','.##','.##','.##','.##'],'2':['####.','...##','...##','.###.','##...','##...','#####'],'3':['####.','...##','...##','.###.','...##','...##','####.'],'4':['##.##','##.##','##.##','#####','...##','...##','...##'],'5':['#####','##...','##...','####.','...##','...##','####.'],'6':['.###.','##...','##...','####.','##.##','##.##','.###.'],'7':['#####','...##','...##','..##.','..##.','.##..','.##..'],'8':['.###.','##.##','##.##','.###.','##.##','##.##','.###.'],'9':['.###.','##.##','##.##','.####','...##','...##','.###.'],'%':['##..#','##.##','...#.','..#..','.#...','##.##','#..##'],'°':['###','#.#','###','...','...','...','...'],':':['.','#','#','.','#','#','.'],',':['..','..','..','..','..','.#','#.'],'-':['...','...','...','###','...','...','...'],'d':['...##','...##','.####','##.##','##.##','##.##','.####'],'/':['...#','...#','..#.','..#.','.#..','.#..','#...'],' ':['..','..','..','..','..','..','..']};
const ancho=(s,e=1)=>[...String(s)].reduce((a,c)=>a+((LETRAS[c]||LETRAS[' '])[0].length+1)*e,-e);
/* repite el dibujo ~30 veces por segundo y descansa cuando no se ve */
function anima(f){let u=0,vis=true;new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(document.body);const p=t=>{if(vis&&!document.hidden&&t-u>31){const dt=Math.min(.1,(t-u)/1000);u=t;f(t/1000,dt)}requestAnimationFrame(p)};f(performance.now()/1000,0);requestAnimationFrame(p)}
const punto=(cv,e,p)=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*p.w,(e.clientY-r.top)/r.height*p.h]};
addEventListener('message',e=>{if(e.data&&'desfase'in e.data){desfase=+e.data.desfase||0;window.alCambiar&&window.alCambiar()}});
