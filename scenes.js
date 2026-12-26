// The short scenes behind the buttons. Each one is drawn from a number k, so it can also play backwards:
// 0 = not on screen yet, `at` = it covers everything (the page changes here), 1 = gone again.
//   work: a crane lowers two containers onto the two project cards     about: a container opens and you walk in
//   story: a compass settles pointing down and opens onto the sea      contact: the page is a sheet that folds into a paper plane
//   booking: a chat message types itself, and its important parts, the word Book and two blanks, grow into three gold rows (what the bot really does)
//   results: papers lie on a scanner and its light wipes the page in
{
const wipe=document.querySelector('#wipe'),clamp=v=>Math.min(1,Math.max(0,v)),part=(k,a,b)=>clamp((k-a)/(b-a)),smooth=k=>k*k*(3-2*k),out=k=>1-(1-k)**3;
const make=(name,html)=>{const e=document.createElement('div');e.className='scene '+name;e.innerHTML=html;wipe.append(e);return e};
const size=(t,w,h)=>Math.min(w/(t.length*.4),h)*fit; // letter height that keeps a title inside w by h
const pic=(n,c='')=>`<img src="${n}.webp" alt="" class="${c}">`;
// the two biggest pictures become one canvas each, because browsers cut very large pictures into tiles and can miss some while the camera moves
const big=n=>`<canvas data-pic="${n}" class="${n}"></canvas>`,fill=c=>{if(c.done)return c.done;const i=new Image();i.src=c.dataset.pic+'.webp';return c.done=i.decode().then(()=>{const s=innerWidth<800?.6:1;c.width=i.naturalWidth*s;c.height=i.naturalHeight*s;c.getContext('2d').drawImage(i,0,0,c.width,c.height)}).catch(()=>{c.done=null})};
let W=0,H=0;

// ---- My projects
const work=(()=>{const el=make('work',`<div class="quay"><div class="dusk"></div><div class="over"><div class="lamps"><i style="--x:13%;--y:21%;--s:20%"></i><i style="--x:31%;--y:31%;--s:13%"></i><i style="--x:40%;--y:38%;--s:9%"></i><i style="--x:62%;--y:34%;--s:11%"></i><i style="--x:72%;--y:28%;--s:14%"></i><i style="--x:87%;--y:20%;--s:20%"></i><i style="--x:49%;--y:41%;--s:7%"></i><i style="--x:22%;--y:45%;--s:10%"></i><i style="--x:80%;--y:45%;--s:10%"></i></div></div></div><div class="name"></div>${['boxa','boxb'].map(n=>`<div class="load"><i class="shade"></i><div class="hang"><div class="grab"><i class="rope"></i><i class="rope"></i>${pic('spreader')}<i class="lamp"></i></div>${pic(n,'crate')}</div></div>`).join('')}`),
 quay=el.children[0],name=el.children[1],loads=[...el.querySelectorAll('.load')].map(e=>({e,shade:e.children[0],hang:e.children[1],grab:e.querySelector('.grab'),box:e.querySelector('.crate')}));let spots=null,first=0;
 // the containers land where the two project cards are
 const measure=()=>{const r=[...document.querySelectorAll('.cards a')].map(a=>a.getBoundingClientRect());if(!r[0].width||r[0].top>H||r[0].top<0)return;spots=r;first=r[0].left===r[1].left?1:0;
  loads.forEach((l,i)=>{Object.assign(l.e.style,{zIndex:i===first?0:1,left:r[i].left+'px',top:r[i].top+'px',width:r[i].width+'px',height:r[i].width*518/1212+'px'})})};
 return{ms:3000,at:.13,measure,start(t){spots=null;name.textContent=t;name.style.fontSize=size(t,W*.9,H*.3)+'px';measure()},
 step(k){quay.style.opacity=part(k,0,.12)*(1-smooth(part(k,.8,.95)));quay.style.transform=`scale(${(1.1-.1*out(part(k,0,.7))).toFixed(4)})`;
  name.style.opacity=part(k,.03,.12)*(1-part(k,.74,.84));name.style.transform=`translate3d(0,${(-24*(1-out(part(k,0,.4)))).toFixed(1)}px,0)`;
  loads.forEach((l,i)=>{if(!spots){l.e.style.visibility='hidden';return}l.e.style.visibility='';const r=spots[i],h=r.width*518/1212,a=.14+(i===first?0:.11),d=part(k,a,a+.46),far=r.top+h*1.5,y=-far*(1-d)**2.2,bump=Math.sin(part(k,a+.46,a+.54)*Math.PI)*h*.012;
   l.hang.style.transform=`translate3d(0,${(y+bump).toFixed(1)}px,0) rotate(${(Math.sin(d*9+i*2)*1.5*(1-d)).toFixed(3)}deg)`;l.grab.style.transform=`translate3d(0,${(-(far+h)*part(k,a+.52,a+.72)**2).toFixed(1)}px,0)`;
   l.shade.style.opacity=d**3*.8*(1-part(k,.8,.9));l.shade.style.transform=`scaleX(${(.7+.32*d).toFixed(3)})`;l.box.style.opacity=1-smooth(part(k,.86,1))})}}})();

// The cargo inside it, in metres: [what, middle x, height above the floor, front z, width, height, depth, turn in degrees]
const CARGO=[['wood',-.7,0,-1.1,.68,.1,.86,0],['box',-.72,.1,-1.14,.6,.44,.76,2],['box',-.75,.54,-1.24,.46,.34,.54,-6],['crate',.72,0,-1.8,.66,.62,.66,-3],['laptop',.7,.62,-1.98,.44,.28,.3,-14],['case',-.42,0,-2.7,.42,.62,.24,12],['box',.5,0,-3.4,.56,.4,.56,5],['box',.54,.4,-3.46,.4,.3,.42,-7],['crate',-.76,0,-4.1,.6,.6,.6,2],['box',-.78,.6,-4.14,.54,.42,.5,-4],['box',-.8,1.02,-4.2,.48,.36,.44,5],['crate',.78,0,-4.75,.58,.58,.58,-2],['crate',.79,.58,-4.75,.56,.56,.56,2],['box',.8,1.14,-4.8,.5,.38,.44,-5]],
 FACES={wood:['cargo-crate','cargo-crate','cargo-crate'],box:['cargo-box','cargo-side','cargo-top'],crate:['cargo-crate','cargo-crate','cargo-crate'],case:['cargo-case','cargo-case','cargo-case']};
// ---- About me: one opening in a wall of containers. Distances are in metres, and the camera stands 9 m away
const about=(()=>{const WALL=[21.96,12.95],HOLE=[2.16,2.29],DEEP=6,EYE=9,el=make('about',`<div class="room"><i class="in floor"></i><i class="in roof"></i><i class="in left"></i><i class="in right"></i><div class="in far">${pic("cargo-back")}<b></b><span></span></div>${CARGO.map(([n])=>`<i class="shadow"></i>`+(n==="laptop"?`<i class="keys"></i><img class="screen" src="flow-chat.webp" alt="">`:FACES[n].map(f=>pic(f)).join(""))).join("")}</div>${big('wall')}<div class="room">${pic('door','leafl')}${pic('door','leafr')}</div><div class="gloom"></div>`),rooms=el.querySelectorAll('.room'),parts=[...rooms[0].children].slice(5),q=s=>el.querySelector(s),wall=q('.wall'),L=q('.leafl'),R=q('.leafr'),end=q('.far'),text=end.children[2],dark=end.children[1],gloom=q('.gloom');let u=1,far=0;
 return{ms:3000,at:.88,start(t){u=Math.min(H*.68,W*.84)/2.59;const fill=Math.max(W/HOLE[0],H/HOLE[1])/u*1.06;far=EYE+DEEP-EYE/fill;el.style.perspective=EYE*u+'px';
  const[a,b]=HOLE,box=(s,w,h,tf)=>Object.assign(q(s).style,{width:w*u+'px',height:h*u+'px',margin:`${-h*u/2}px 0 0 ${-w*u/2}px`,transform:tf});
  box('.floor',a,DEEP,`translate3d(0,${b/2*u}px,${-DEEP/2*u}px) rotateX(90deg)`);box('.roof',a,DEEP,`translate3d(0,${-b/2*u}px,${-DEEP/2*u}px) rotateX(-90deg)`);
  box('.left',DEEP,b,`translate3d(${-a/2*u}px,0,${-DEEP/2*u}px) rotateY(90deg)`);box('.right',DEEP,b,`translate3d(${a/2*u}px,0,${-DEEP/2*u}px) rotateY(-90deg)`);box('.far',a*1.01,b*1.01,`translate3d(0,0,${-DEEP*u}px)`);
  // every piece is made of the faces the camera can see: front, the side towards the middle, and the top
  let n=0;const put=(w,h,tf,z,shade=0)=>{const e=parts[n++];e.at=z;Object.assign(e.style,{width:w*u+'px',height:h*u+'px',margin:`${-h*u/2}px 0 0 ${-w*u/2}px`,transform:tf});e.style.setProperty('--dim',Math.max(.2,(1-shade)*Math.max(.55,1+z*.13)).toFixed(2))},at=(x,y,z)=>`translate3d(${(x*u).toFixed(1)}px,${(y*u).toFixed(1)}px,${(z*u).toFixed(1)}px)`;
  for(const[name,x,y,z,w,h,d,turn]of CARGO){const g=at(x,b/2-y,z-d/2)+` rotateY(${turn}deg) `,side=x<0?1:-1;
   put(w*1.16,d*1.16,g+at(0,-.004,0)+' rotateX(90deg)',z);
   if(name==='laptop'){put(w,d,g+at(0,-.012,0)+' rotateX(90deg)',z);put(w,h,g+at(0,-h/2*.97-.012,-d/2-.03)+' rotateX(-12deg)',z)}
   else{put(w,h,g+at(0,-h/2,d/2),z);put(d,h,g+at(side*w/2,-h/2,0)+` rotateY(${side*90}deg)`,z,.28);put(w,d,g+at(0,-h,0)+' rotateX(90deg)',z,-.08)}}
  text.textContent=t;text.style.fontSize=size(t,W*.8,H*.34)+'px';text.style.transform=`scale(${1/fill})`;this.step(0)},
 step(k){const near=out(part(k,0,.4)),walk=smooth(part(k,.44,.88)),z=-7*(1-near)+far*walk,open=smooth(part(k,.3,.62))*112,s=HOLE[0]/2*u/540;
  el.style.opacity=Math.min(part(k,0,.12),1-smooth(part(k,.9,1)));gloom.style.opacity=1-walk;dark.style.opacity=smooth(part(k,.66,.86));for(const p of parts){p.style.visibility=p.at+z>EYE-.5?'hidden':'';if(p.at<-3.9)p.style.opacity=1-smooth(part(k,.76,.87))}for(const r of rooms)r.style.transform=`translate3d(0,0,${(z*u).toFixed(1)}px)`;wall.style.visibility=z>EYE-.4?'hidden':'';wall.style.transform=`translate(-50%,-50%) scale(${(WALL[0]*u/2700*EYE/Math.max(.1,EYE-z)).toFixed(4)})`;
  for(const[e,d]of[[L,1],[R,-1]]){e.style.visibility=z>EYE-1.2?'hidden':'';e.style.transform=`translate3d(${-d*HOLE[0]/2*u}px,${-HOLE[1]/2*u}px,${.01*u}px) scale3d(${d},1,1) rotateY(${-open.toFixed(2)}deg) scale(${s})`}}}})();

// ---- My story
const story=(()=>{const el=make('story',`<div class="deck">${pic('dial','dial')}${pic('needle','needle')}${big('chart')}</div><div class="name"></div>`),deck=el.children[0],name=el.children[1],q=s=>el.querySelector(s),dial=q('.dial'),needle=q('.needle'),chart=q('.chart');let base=1,wide=4;
 return{ms:3100,at:.64,start(t){const r=Math.min(W*.36,H*.29);base=r/333;wide=Math.hypot(W,H)*.62/r;name.textContent=t;name.style.fontSize=size(t,W*.86,H*.23)+'px'},
 step(k){const dive=part(k,.66,1)**2.1,turn=part(k,.06,.6),a=180+(-760)*(1-out(turn))+Math.sin(turn*16)*26*(1-turn)*turn;
  deck.style.opacity=part(k,0,.11);deck.style.transform=`translate3d(0,${(.08*H*dive).toFixed(1)}px,0) scale(${(base*(1.12-.12*out(part(k,0,.4)))*(1+(wide-1)*dive)).toFixed(4)})`;
  needle.style.transform=`rotate(${a.toFixed(2)}deg)`;dial.style.opacity=1-smooth(part(k,.67,.84));needle.style.opacity=1-part(k,.78,.9);chart.style.opacity=1-part(k,.95,1);
  name.style.opacity=part(k,.05,.14)*(1-part(k,.64,.72))}}})();

// ---- Contact: a sheet as big as the screen. u runs along the fold in the middle towards the nose, v runs across it
const contact=(()=>{const el=make('contact','<canvas></canvas>'),cv=el.children[0],x=cv.getContext('2d'),print=document.createElement('canvas');let D=1,wide=true,len=0,half=0,keel=0,facets=[],whole=[];
 const split=(list,px,py,dx,dy,step)=>list.flatMap(f=>{const side=([a,b])=>dx*(b-py)-dy*(a-px),keep=s=>{const o={p:[],q:[],m:{...f.m}},n=f.q.length;for(let i=0;i<n;i++){const j=(i+1)%n,a=side(f.q[i])*s,b=side(f.q[j])*s;if(a>=-1e-6){o.p.push(f.p[i]);o.q.push(f.q[i])}if(a*b<-1e-9){const t=a/(a-b),mix=(c,d)=>[c[0]+(d[0]-c[0])*t,c[1]+(d[1]-c[1])*t];o.p.push(mix(f.p[i],f.p[j]));o.q.push(mix(f.q[i],f.q[j]))}}return o.p.length>2?o:null};
  const still=keep(1),moved=keep(-1);if(moved){moved.m[step]=1;if(step<3)moved.q=moved.q.map(c=>{const t=(c[0]-px)*dx+(c[1]-py)*dy,s=side(c);return[px+t*dx+s*dy,py+t*dy-s*dx]})}return[still,moved].filter(Boolean)});
 const S=Math.SQRT1_2,C2=Math.cos(Math.PI*7/8),S2=Math.sin(Math.PI*7/8);
 // turn a point about a line in the sheet; the paper always lifts towards you
 const hinge=([u,v,z],px,dx,dy,a)=>{const t=(u-px)*dx+v*dy,s=dx*v-dy*(u-px),c=Math.cos(a),n=Math.sin(a),r=s*c+z*n,up=-s*n+z*c;return[px+t*dx-r*dy,t*dy+r*dx,up]};
 return{ms:3300,at:.24,start(t){D=Math.min(devicePixelRatio||1,1.5);cv.width=print.width=Math.round(W*D);cv.height=print.height=Math.round(H*D);wide=W>H;len=wide?W:H;half=(wide?H:W)/2;keel=half*.2;
  const g=print.getContext('2d');g.scale(D,D);g.fillStyle='#fbfcfe';g.fillRect(0,0,W,H);g.fillStyle='#141412';g.textAlign='center';g.textBaseline='middle';g.font=`400 ${size(t,W*.86,H*.4)/fit}px "League Gothic","Arial Narrow",sans-serif`;g.fillText(t.toUpperCase(),W/2,H/2);
  const n=len/2;facets=[{p:[[-n,0],[n,0],[n,half],[-n,half]],q:[[-n,0],[n,0],[n,half],[-n,half]],m:{}}];whole=facets;
  facets=split(facets,n,0,-S,S,1);facets=split(facets,n,0,C2,S2,2);facets=split(facets,0,keel,-1,0,3)},
 step(k){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);if(k<=0||k>=1)return;
  const n=len/2,f1=smooth(part(k,.29,.45))*Math.PI,f2=smooth(part(k,.43,.57))*Math.PI,f3=smooth(part(k,.56,.7)),A=f3*1.36,Bq=f3*.12,small=smooth(part(k,.25,.66)),go=part(k,.73,1),fly=go**1.9,back=Math.sin(part(k,.68,.8)*Math.PI)*.05,come=1-out(part(k,0,.2));
  const zoom=(1.03+(Math.min(.46,520/len)-1.03)*small)*(1-.35*fly),roll=small*.62+Math.sin(go*5)*.22*go,pitch=-small*.42,head=wide?-.34*small-.35*fly:.36*small+.3*fly;
  const cr=Math.cos(roll),sr=Math.sin(roll),cp=Math.cos(pitch),sp=Math.sin(pitch),ch=Math.cos(head),sh=Math.sin(head),dir=wide?[ch,sh]:[sh,-ch],run=(fly*1.25-back)*Math.hypot(W,H);
  const cx=W/2+dir[0]*run-(wide?.06*W*small*(1-fly):0),cy=H/2+dir[1]*run+come*H*1.12+(wide?.06:.1)*H*small*(1-fly);
  const view=([u,v,z])=>{let a=v*cr-z*sr,b=v*sr+z*cr,c=u*cp+b*sp;b=-u*sp+b*cp;let X=wide?c:a,Y=wide?a:-c;const X2=X*ch-Y*sh,Y2=X*sh+Y*ch,t=come*.1,X3=X2-Y2*t,Y3=Y2+X2*t;return[(cx+X3*zoom)*D,(cy+Y3*zoom)*D,b]};
  const flat=[];for(const s of[1,-1])for(const f of f1?facets:whole){const layer=(f.m[1]?1:0)+(f.m[2]?2:0),pts=f.p.map(([u,v])=>{let c=[u,v,0];if(f.m[1])c=hinge(c,n,-S,S,f1);if(f.m[2])c=hinge(c,n,C2,S2,f2);let[a,b,z]=c;
    if(f.m[3]){const e=b-keel,B=Bq;b=keel*Math.cos(A)+e*Math.cos(B)-z*Math.sin(B);z=keel*Math.sin(A)+e*Math.sin(B)+z*Math.cos(B)}else{const t=b;b=t*Math.cos(A)-z*Math.sin(A);z=t*Math.sin(A)+z*Math.cos(A)}return view([a,b*s,z])});
   let ar=0,z=0,o=0;pts.forEach((p,i)=>{const r=pts[(i+1)%pts.length],P=f.p[i],Q=f.p[(i+1)%pts.length];ar+=p[0]*r[1]-r[0]*p[1];o+=P[0]*Q[1]-Q[0]*P[1];z+=p[2]/pts.length});
   const[a,b,c]=pts,ux=b[0]-a[0],uy=b[1]-a[1],uz=(b[2]-a[2])*zoom*D,vx=c[0]-a[0],vy=c[1]-a[1],vz=(c[2]-a[2])*zoom*D,nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,nl=Math.hypot(nx,ny,nz)||1,g=nz<0?-1:1;
   flat.push({pts,z:z+layer*1.5,front:(ar*o*s*(wide?1:1))>0,lit:(nx*g*-.35+ny*g*-.5+nz*g*.79)/nl/.79,src:f.p.map(([u,v])=>wide?[(W/2+u)*D,(H/2+v*s)*D]:[(W/2+v*s)*D,(H/2-u)*D]),ar})}
  flat.sort((a,b)=>a.z-b.z);const trace=(p,d=0)=>p.forEach((c,i)=>i?x.lineTo(c[0]+d,c[1]+d*1.4):x.moveTo(c[0]+d,c[1]+d*1.4));
  if(small>0){x.beginPath();const d=small*34*D;for(const f of flat){trace(f.ar>0?f.pts:[...f.pts].reverse(),d);x.closePath()}x.fillStyle=`rgba(1,8,26,${.3*small})`;x.fill()}
  for(const f of flat){if(Math.abs(f.ar)<2)continue;x.beginPath();trace(f.pts);x.closePath();const tone=clamp((1-f.lit)*.8);
   if(f.front){const[a,b,c]=f.pts,[A1,B1,C1]=f.src,e=(B1[0]-A1[0])*(C1[1]-A1[1])-(C1[0]-A1[0])*(B1[1]-A1[1]),m=i=>[((b[i]-a[i])*(C1[1]-A1[1])-(c[i]-a[i])*(B1[1]-A1[1]))/e,((c[i]-a[i])*(B1[0]-A1[0])-(b[i]-a[i])*(C1[0]-A1[0]))/e],[p,q]=m(0),[r,t]=m(1);
    x.fillStyle=x.strokeStyle='#fbfcfe';x.lineWidth=1;x.stroke();x.save();x.clip();x.setTransform(p,r,q,t,a[0]-p*A1[0]-q*A1[1],a[1]-r*A1[0]-t*A1[1]);x.drawImage(print,0,0);x.restore()}
   else{x.fillStyle=x.strokeStyle='#e9eef6';x.lineWidth=1;x.fill();x.stroke()}
   if(tone>.01){x.fillStyle=`rgba(18,42,92,${(tone*.75).toFixed(3)})`;x.fill()}}}}})();

// ---- Scheduling Bot: the message becomes three fields. Every word is laid out at its final size and starts scaled down in the sentence
const booking=(()=>{const TEXT=['Book',' ','-----',' on ','------'],LABEL=['Action','Name','Day'];
 const el=make('booking',`<div class="dusky"></div><div class="bubble"><p>${TEXT.map((t,i)=>`<span class="${i%2?'':'key'}">${t.split(' ').map(w=>w&&`<b>${[...w].map(c=>`<i>${c}</i>`).join('')}</b>`).join(' ')}</span>`).join('')}</p><u></u></div>${LABEL.map(l=>`<div class="field"><div class="gold"></div><span class="said"></span><em>${l}</em></div>`).join('')}`);
 const dark=el.children[0],bubble=el.children[1],line=bubble.children[0],caret=bubble.children[1],letters=[...line.querySelectorAll('i')],keys=[...line.querySelectorAll('.key')],rows=[...el.querySelectorAll(".field")].map(e=>({e,fill:e.children[0],word:e.children[1],label:e.children[2]}));let spots=[],from=[];
 return{ms:3700,at:.76,start(){const tall=W<800,f=(tall?Math.min(W*.19,H*.12):Math.min(W*.1,H*.22))*fit,big=Math.min(H/3*.74,W*.24)*fit,h=H/3,pad=W*.034+8;
  bubble.style.transform='none';bubble.style.fontSize=f+'px';bubble.style.width=tall?W*.86+'px':'';
  spots=letters.map(e=>{const r=e.getBoundingClientRect();return[r.right,r.top,r.height]});const b=bubble.getBoundingClientRect();spots=spots.map(([x,y,t])=>[x-b.left,y-b.top,t]);
  rows.forEach((r,i)=>{const k=keys[i].getBoundingClientRect();r.word.textContent=TEXT[i*2];r.word.style.fontSize=big+'px';r.label.style.fontSize=big*.3+'px';Object.assign(r.e.style,{top:h*i-1+'px',height:h+2+'px'});r.word.style.left=r.label.style.right=pad+'px';r.word.style.transform='none';
   const w=r.word.getBoundingClientRect(),g=k.height*.07;from[i]={x:k.left+k.width/2-(w.left+w.width/2),y:k.top+k.height/2-(w.top+w.height/2),s:k.width/w.width,bx:k.left-g,by:k.top-h*i+1-g*.4,bw:(k.width+2*g)/W,bh:(k.height+g*.8)/(h+2)}})},
 step(k){const come=out(part(k,0,.12)),typed=part(k,.08,.33)*letters.length,gone=k>=.76,leave=smooth(part(k,.45,.54));
  dark.style.opacity=gone?0:part(k,0,.09);bubble.style.opacity=gone?0:part(k,.02,.09)*(1-leave);bubble.style.transform=`translate3d(0,${((1-come)*H*.09).toFixed(1)}px,0)`;
  letters.forEach((l,i)=>l.style.opacity=i<typed?1:0);const n=Math.min(letters.length,Math.ceil(typed))-1,p=spots[Math.max(0,n)];caret.style.opacity=k<.36?1:0;if(p){caret.style.height=p[2]*.86+'px';caret.style.transform=`translate3d(${(n<0?spots[0][0]-p[2]*.42:p[0]+p[2]*.07).toFixed(1)}px,${(p[1]+p[2]*.07).toFixed(1)}px,0)`}
  rows.forEach((r,i)=>{const a=from[i],lit=out(part(k,.35+i*.025,.4+i*.025)),m=smooth(part(k,.47+i*.02,.65+i*.02)),bye=part(k,.77+i*.03,.91+i*.03)**2.2,mix=(p,q)=>p+(q-p)*m;
   r.e.style.visibility=k>.345&&k<1?'visible':'hidden';r.e.style.zIndex=m>0&&m<1?2:1;r.e.style.transform=`translate3d(${(bye*W*(i%2?-1:1)*1.02).toFixed(1)}px,0,0)`;
   r.fill.style.transform=`translate3d(${mix(a.bx,0).toFixed(1)}px,${mix(a.by,0).toFixed(1)}px,0) scale(${(mix(a.bw,1)*(m?1:lit)).toFixed(4)},${mix(a.bh,1).toFixed(4)})`;
   r.word.style.opacity=lit>0?1:0;r.word.style.transform=`translate3d(${mix(a.x,0).toFixed(1)}px,${mix(a.y,0).toFixed(1)}px,0) scale(${mix(a.s,1).toFixed(4)})`;r.label.style.opacity=part(k,.64+i*.02,.7+i*.02)})}}})();

// ---- Test results
const results=(()=>{const el=make('results',`<div class="glass"><div class="bed"><img src="packing-list-weight.png" alt="">${pic('lading')}<img src="packing-list-weight.png" alt=""><div class="name"></div></div></div><i class="beam"></i>`),glass=el.children[0],bed=glass.children[0],beam=el.children[1],name=el.querySelector('.name'),papers=[...bed.querySelectorAll('img')];
 return{ms:2700,at:.44,start(t){name.textContent=t;name.style.fontSize=size(t,W*.9,H*.26)+'px'},
 step(k){const come=1-out(part(k,0,.26)),go=smooth(part(k,.46,1))*1.16-.02,x=(k<.45?come:Math.max(0,go))*W;glass.style.transform=`translate3d(${x.toFixed(1)}px,0,0)`;bed.style.transform=`translate3d(${(k<.45?0:-x).toFixed(1)}px,0,0)`;
  papers.forEach((p,i)=>{const s=1-out(part(k,.06+i*.05,.34+i*.05));p.style.transform=`translate3d(${(s*W*1.1).toFixed(1)}px,0,0) rotate(${([-5,4,-3][i]+s*14).toFixed(2)}deg)`});
  beam.style.opacity=part(k,.4,.47);beam.style.transform=`translate3d(${(go*W).toFixed(1)}px,0,0)`}}})();

const list={work,booking,about,story,contact,results};
window.scenes={list,ready:n=>Promise.race([Promise.all([...wipe.querySelectorAll('.scene.'+n+' :is(img,[data-pic])')].map(i=>i.dataset.pic?fill(i):i.decode().catch(()=>{}))),new Promise(f=>setTimeout(f,1500))]),start(n,title){W=innerWidth;H=innerHeight;list[n].start(title)}};
// get them ready once the first screen has loaded
addEventListener('load',()=>setTimeout(()=>wipe.querySelectorAll('[data-pic]').forEach(fill),1500));
}
