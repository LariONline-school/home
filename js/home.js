/* ====================================================================
   Головна LariONline school: тема, збільшення логотипа, сцена «лампа й тінь».
   Скрипт підключається звичайним <script> (без модулів), як і в лабораторії.
   ==================================================================== */

/* ---- 1. Тема ---- */
(function () {
    const THEME_KEY = 'theme';   // ← якщо в лабораторії інший ключ, змініть тут і в <head> index.html
    const root = document.documentElement;
    const btn = document.getElementById('themeBtn');
    const read = () => { try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; } };
    let cur = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const saved = read();
    if (saved === 'light' || saved === 'dark') cur = saved;
    function apply(t) {
        if (t === 'light') root.setAttribute('data-theme', 'light'); else root.removeAttribute('data-theme');
        window.dispatchEvent(new Event('themechange'));
    }
    apply(cur);
    btn.addEventListener('click', () => {
        cur = cur === 'light' ? 'dark' : 'light';
        try { localStorage.setItem(THEME_KEY, cur); } catch (e) {}
        apply(cur);
    });
})();

/* ---- 2. Логотип збільшується по кліку, закривається ✕, Esc або кліком повз ---- */
(function () {
    const dlg = document.getElementById('logoDialog');
    document.getElementById('logoBtn').addEventListener('click', () => dlg.showModal());
    document.getElementById('logoClose').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
})();

/* ---- 3. Сцена «лампа й тінь» ---- */
(function () {
const cv=document.getElementById('sceneCanvas'),ctx=cv.getContext('2d'),hs=document.getElementById('lampHeight');
const root=document.documentElement;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const nrm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)};
const tgt=[0,.5,0],DIST=Math.hypot(4.1,8.2),PITCH0=Math.atan2(4.1,8.2);
let yaw=0,pitch=PITCH0,cam=[0,0,0],F,R,U;
function setCam(){const cp=Math.cos(pitch);cam=[tgt[0]+DIST*Math.sin(yaw)*cp,tgt[1]+DIST*Math.sin(pitch),tgt[2]+DIST*Math.cos(yaw)*cp];F=nrm(sub(tgt,cam));R=nrm(cross(F,[0,1,0]));U=cross(R,F)}
setCam();
const L={x:1.6,z:-.6,y:3.2};
let W=0,H=0,S=0,cx=0,cy=0,drag=false,touched=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function P(p){const v=sub(p,cam),z=dot(v,F),s=S/z;return[cx+dot(v,R)*s,cy-dot(v,U)*s,s]}
function size(){const d=devicePixelRatio||1;W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0);S=.78*W;cx=W/2;cy=H*.6;draw()}
const _cs=getComputedStyle(root);let pal={};
const css=n=>pal[n]||(pal[n]=_cs.getPropertyValue(n).trim());
const V=[];for(const y of[0,1.4])for(const x of[-.7,.7])for(const z of[-.7,.7])V.push([x,y,z]);
const FACES=[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function shadowPt(v){if(v[1]===0)return[v[0],v[2]];const t=L.y/(L.y-v[1]);return[clamp(L.x+t*(v[0]-L.x),-6,6),clamp(L.z+t*(v[2]-L.z),-4.5,4.5)]}
function hull(pts){pts=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];for(const p of pts){while(lo.length>1&&c(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(const p of pts.slice().reverse()){while(up.length>1&&c(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}return lo.slice(0,-1).concat(up.slice(0,-1))}
function poly(pts,fill,stroke,w){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.lineJoin='round';ctx.stroke()}}
function draw(){
ctx.clearRect(0,0,W,H);L.y=+hs.value;
const floor=[[-6,0,-4.5],[6,0,-4.5],[6,0,4.5],[-6,0,4.5]].map(P);
poly(floor,css('--floor'),css('--grid'),1);
ctx.strokeStyle=css('--grid');ctx.lineWidth=1;
for(let x=-6;x<=6;x++){const a=P([x,0,-4.5]),b=P([x,0,4.5]);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
for(let z=-4;z<=4;z++){const a=P([-6,0,z]),b=P([6,0,z]);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
const sp=V.map(shadowPt);
poly(hull(sp).map(p=>P([p[0],0,p[1]])),css('--shadow'));
const top=[4,5,6,7];
ctx.setLineDash([6,6]);ctx.strokeStyle=css('--ray');ctx.lineWidth=1.5;
const lp=P([L.x,L.y,L.z]);
for(const i of top){const v=P(V[i]),s=P([sp[i][0],0,sp[i][1]]);ctx.beginPath();ctx.moveTo(lp[0],lp[1]);ctx.lineTo(v[0],v[1]);ctx.lineTo(s[0],s[1]);ctx.stroke()}
ctx.setLineDash([2,6]);const g=P([L.x,0,L.z]);ctx.beginPath();ctx.moveTo(lp[0],lp[1]);ctx.lineTo(g[0],g[1]);ctx.stroke();ctx.setLineDash([]);
const drawLamp=()=>{
const r=lp[2]*.3,gl=ctx.createRadialGradient(lp[0],lp[1],0,lp[0],lp[1],r*3.2);
gl.addColorStop(0,css('--lamp'));gl.addColorStop(1,'rgba(232,194,122,0)');
ctx.fillStyle=gl;ctx.globalAlpha=.55;ctx.beginPath();ctx.arc(lp[0],lp[1],r*3.2,0,7);ctx.fill();ctx.globalAlpha=1;
ctx.fillStyle='#5E4136';ctx.strokeStyle='#3A2822';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(lp[0]-r*.66,lp[1]+r*.78,r*1.32,r*.6,r*.12);ctx.fill();ctx.stroke();
const sg=ctx.createRadialGradient(lp[0]-r*.3,lp[1]-r*.35,r*.1,lp[0],lp[1],r);sg.addColorStop(0,'#F4F3EC');sg.addColorStop(1,'#B7C3B9');
ctx.fillStyle=sg;ctx.beginPath();ctx.arc(lp[0],lp[1],r,0,7);ctx.fill();ctx.strokeStyle='rgba(58,72,62,.6)';ctx.lineWidth=1.5;ctx.stroke();
};
const farLamp=dot(sub([L.x,L.y,L.z],cam),F)>dot(sub([0,.7,0],cam),F);
if(farLamp)drawLamp();
const pv=V.map(P);
for(const f of FACES)poly(f.map(i=>pv[i]),css('--fill'));
ctx.strokeStyle=css('--edge');ctx.lineWidth=2;ctx.lineJoin='round';
for(const[a,b]of[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]]){ctx.beginPath();ctx.moveTo(pv[a][0],pv[a][1]);ctx.lineTo(pv[b][0],pv[b][1]);ctx.stroke()}
if(!farLamp)drawLamp();
}
let pend=false;function redraw(){if(pend)return;pend=true;requestAnimationFrame(()=>{pend=false;draw()})}
function pos(e){const b=cv.getBoundingClientRect();return[(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]}
function planeHit(px,py){
const d=[F[0]+(px-cx)/S*R[0]-(py-cy)/S*U[0],F[1]+(px-cx)/S*R[1]-(py-cy)/S*U[1],F[2]+(px-cx)/S*R[2]-(py-cy)/S*U[2]];
if(d[1]>=-.02)return null;const t=(L.y-cam[1])/d[1];if(t<=0)return null;return[cam[0]+t*d[0],cam[2]+t*d[2]]}
let off=[0,0];
function grabLamp(px,py){const h=planeHit(px,py);off=h?[L.x-h[0],L.z-h[1]]:[0,0]}
function moveLamp(px,py){const h=planeHit(px,py);if(!h)return;L.x=clamp(h[0]+off[0],-4.5,4.5);L.z=clamp(h[1]+off[1],-3.5,3.5);redraw()}
function overLamp(px,py){const lp=P([L.x,L.y,L.z]),r=lp[2]*.3;return Math.hypot(px-lp[0],py-(lp[1]+r*.35))<=Math.max(r*2.2,36)}
let mode=null,last=[0,0];
cv.addEventListener('pointerdown',e=>{const[p,q]=pos(e);mode=overLamp(p,q)?'lamp':'view';last=[p,q];touched=true;cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing';if(mode==='lamp'){grabLamp(p,q);moveLamp(p,q)}});
cv.addEventListener('pointermove',e=>{const[p,q]=pos(e);
if(!mode){cv.style.cursor=overLamp(p,q)?'grab':'move';return}
if(mode==='lamp')moveLamp(p,q);else{yaw-=(p-last[0])*.008;pitch=clamp(pitch+(q-last[1])*.006,.2,1.2);setCam();last=[p,q];redraw()}});
const endDrag=()=>{mode=null;cv.style.cursor=''};
cv.addEventListener('pointerup',endDrag);cv.addEventListener('pointercancel',endDrag);
cv.addEventListener('dblclick',e=>{const[p,q]=pos(e);if(overLamp(p,q))return;yaw=0;pitch=PITCH0;setCam();draw()});
cv.addEventListener('keydown',e=>{if(e.shiftKey&&e.key.startsWith('Arrow')){e.preventDefault();touched=true;if(e.key==='ArrowLeft')yaw+=.12;if(e.key==='ArrowRight')yaw-=.12;if(e.key==='ArrowUp')pitch=clamp(pitch-.08,.2,1.2);if(e.key==='ArrowDown')pitch=clamp(pitch+.08,.2,1.2);setCam();draw();return}const k={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,-.25],ArrowDown:[0,.25]}[e.key];if(!k)return;e.preventDefault();touched=true;L.x=clamp(L.x+k[0],-4.5,4.5);L.z=clamp(L.z+k[1],-3.5,3.5);draw()});
hs.addEventListener('input',()=>{touched=true;redraw()});
window.addEventListener('themechange',()=>{pal={};draw()});
new ResizeObserver(size).observe(cv);
if(!reduce){let t0=performance.now();(function sway(t){if(touched)return;L.x=2.2*Math.sin((t-t0)/1400);L.z=-.4+.8*Math.cos((t-t0)/2100);draw();requestAnimationFrame(sway)})(t0)}
size();
})();
