// Buttons are magnetic: when the mouse comes within a small circle of one, it leans toward the cursor, then springs back.
// The project boxes do the same, and also tilt a little.
{
const RANGE=44,PULL=.38,MOST=16,BOX=12,TILT=3.5; // how near the cursor must be, how strongly it pulls, and the furthest a button moves (pixels); how far a box moves (pixels) and tilts (degrees)
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const list=[...document.querySelectorAll('.btn,nav a,.links a,.try button,dialog button,.cards a')].map(el=>({el,box:el.matches('.cards a'),x:0,y:0,vx:0,vy:0}));
 let mx=-1e4,my=-1e4,running=false,last=0;
 const step=now=>{
  const s=Math.min(3,(now-last)/16.7||1);last=now;let best=null,near=RANGE,box=null,close=RANGE;
  for(const b of list){const r=b.el.getBoundingClientRect();b.r=null;if(!r.width||r.bottom<-60||r.top>innerHeight+60)continue;
   const l=r.left-b.x,t=r.top-b.y,d=Math.hypot(Math.max(l-mx,0,mx-l-r.width),Math.max(t-my,0,my-t-r.height)); // distance from the button's resting place
   b.r=[l+r.width/2,t+r.height/2,r.width,r.height];if(b.box){if(d<close){close=d;box=b}}else if(d<near){near=d;best=b}}
  let moving=false;
  for(const b of list){let tx=0,ty=0;
   if(b===box){const k=1-close/RANGE,one=v=>Math.max(-1,Math.min(1,v));tx=one((mx-b.r[0])/b.r[2]*2)*BOX*k;ty=one((my-b.r[1])/b.r[3]*2)*BOX*k}
   else if(b===best){const k=PULL*(1-near/RANGE*.5),wide=Math.max(1,b.r[2]/90);tx=(mx-b.r[0])*k/wide;ty=(my-b.r[1])*k;const n=Math.hypot(tx,ty);if(n>MOST){tx*=MOST/n;ty*=MOST/n}}
   b.vx=(b.vx+(tx-b.x)*.16*s)*.74**s;b.vy=(b.vy+(ty-b.y)*.16*s)*.74**s;b.x+=b.vx*s;b.y+=b.vy*s;
   if(Math.abs(b.x)+Math.abs(b.y)+Math.abs(b.vx)+Math.abs(b.vy)>.05||tx||ty){moving=true;b.el.style.translate=`${b.x.toFixed(2)}px ${b.y.toFixed(2)}px`;if(b.box)b.el.style.transform=`perspective(1100px) rotateX(${(-b.y/BOX*TILT).toFixed(2)}deg) rotateY(${(b.x/BOX*TILT).toFixed(2)}deg)`}
   else if(b.x||b.y||b.el.style.translate){b.x=b.y=b.vx=b.vy=0;b.el.style.translate=b.el.style.transform=''}}
  running=moving;if(moving)requestAnimationFrame(step)};
 const wake=()=>{if(!running){running=true;last=performance.now();requestAnimationFrame(step)}};
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX;my=e.clientY;wake()}},{passive:true});
 document.addEventListener('pointerleave',()=>{mx=my=-1e4;wake()});
}
}
