// Pages, smooth scrolling, and the small demos. The flyover itself is in flyover.js.
{
const root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,$=q=>document.querySelector(q),all=(q,e=document)=>[...e.querySelectorAll(q)],wait=ms=>new Promise(f=>setTimeout(f,ms));
const lenis=!calm&&window.Lenis?new Lenis({autoRaf:true,lerp:.115}):null;
const names={home:'Luca Nguyen',work:'My projects',scanner:'Document Scanner',results:'Test results',booking:'Scheduling Bot',about:'About me',story:'My story',contact:'Contact'},group={story:'about',contact:'about',scanner:'work',results:'work',booking:'work'};

// ---- pages
const fromUrl=()=>{const n=location.hash.slice(1).replace('dental','booking');return names[n]?n:'home'},wipe=$('#wipe'),place={};let now=null,busy=false,next=null;
// ---- test results: [title, note, total, [[label, passed], ...]]
const table=list=>list.map(([t,n,total,rows])=>`<div class="row"><div><h3>${t}</h3><p class="note">${n}</p></div><div>${rows.map(([l,p],k)=>`<div class="bar ${k?'now':''}"><span>${l}</span><span class="units" aria-hidden="true">${Array.from({length:total},(_,i)=>`<i class="${i<p?'y':''}" style="--n:${i}"></i>`).join('')}</span><b>${p} of ${total}</b></div>`).join('')}</div></div>`).join('');
$('#res').innerHTML=table([['Made-up documents with traps','The same 10 documents before and after three fixes.',10,[['Dec 11',7],['Dec 13',10]]],['Public samples from the web','The hardest test. The three that did not pass were sent to a person.',4,[['Dec 11',0],['Dec 13',1]]]]);
$('#botres').innerHTML=table([['Messages handled correctly','I checked the calendar after each message. Each round used 20 different messages, so compare them with care. One message in round 1 was not scored.',20,[['Round 1',14],['Round 2',18]]]]);

// ---- everything on the other pages arrives with the scroll: --p goes from 0 (entering at the bottom) to 1 (in place)
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),parts=all('[data-build]:not(.joined>*),.row,.end,.two>*:not([data-build])').map(el=>{el.classList.add('rise');return{el,p:-1}});
let seen='';const build=()=>{if(now==='home')return;const at=now+scrollY+'|'+innerHeight+root.scrollHeight;if(at===seen)return;seen=at;const H=innerHeight,left=root.scrollHeight-H-scrollY,rush=left<H*.25?1-clamp(left/(H*.25)):0; // near the end of a page everything finishes
 const rects=parts.map(b=>b.el.getBoundingClientRect());parts.forEach((b,i)=>{const r=rects[i];if(!r.width||r.top>H*1.4||r.bottom<-H*.5)return;const late=clamp(r.left/innerWidth)*.09,k=clamp(Math.max((H*(1-late)-r.top+b.p*0)/(H*.36),rush)),p=1-(1-k)**2;if(Math.abs(p-b.p)<.002)return;b.p=p;b.el.style.setProperty('--p',p.toFixed(3))})};
// ---- project pages: every box slides in from its own side as it reaches the screen, and is pulled off again as it leaves at the top. Scrolling back plays it the other way
const IN=.4,OUT=.36,TURN=5;  // how much of a screen height a box needs to arrive and to leave, and how far it tilts (degrees)
const pieces=all('.tiles>:not(.tb),.joined>.box').map((el,i)=>({el,i,last:''}));let laid='';const drift=$('.drift>div');
const lay=()=>{const key=now+innerWidth+'|'+innerHeight+'|'+root.scrollHeight;if(key===laid)return;laid=key;let flip=1;
 for(const b of pieces){let y=0;for(let e=b.el;e;e=e.offsetParent)y+=e.offsetTop;const w=b.el.offsetWidth,mid=(b.el.offsetLeft+w/2)/innerWidth;b.w=w;b.y=y;b.h=b.el.offsetHeight;
  b.dir=w>innerWidth*.7?(flip=-flip):mid<.5?-1:1;b.edge=w>innerWidth*.7?0:1-Math.min(1,Math.abs(mid-.5)*2.6)}}; // boxes nearer the middle leave a little later
const slide=()=>{if(now!=='scanner'&&now!=='booking')return;lay();const H=innerHeight,W=innerWidth,left=root.scrollHeight-H-scrollY,rush=clamp(1-left/(H*.3)),soft=k=>k*k*(3-2*k);
 for(const b of pieces){if(!b.w)continue;const top=b.y-scrollY,end=top+b.h,line=Math.min(H*(OUT+.08),b.y+b.h);
  const come=b.y<H?1:clamp(Math.max((H*(1-b.edge*.06)-top)/(H*IN),rush)),go=clamp((line-b.edge*H*.05-end)/Math.min(H*OUT,line*.92));
  const off=come<1?(1-come)**2:soft(go),x=off*b.dir*(W*.5+b.w*.5+40),set=off<.0005?'':`translate3d(${x.toFixed(1)}px,${(come<1?off*H*.12:-off*H*.04).toFixed(1)}px,0) rotate(${(off*b.dir*TURN).toFixed(2)}deg)`;
  if(set!==b.last){b.last=set;b.el.style.transform=set}}
 if(now==='scanner')drift.style.transform=`translate3d(0,${(-scrollY*.1).toFixed(1)}px,0)`};
if(calm)parts.forEach(b=>b.el.style.setProperty('--p',1));else{const tick=()=>{if(!document.hidden){build();slide()}requestAnimationFrame(tick)};requestAnimationFrame(tick)}
// "My projects" is the end of the flyover, so it has no page of its own
const jump=y=>{lenis?.resize();lenis?lenis.scrollTo(y,{immediate:true,force:true}):scrollTo(0,y)};
// Scheduling Bot: ring binding on top of every calendar page
all('.pages>:not(.tb,.te)').forEach(e=>{const r=document.createElement('i');r.className='rings';e.append(r)});
const show=(name,y=0)=>{const v=$('#demo iframe');if(v&&name!=='scanner')v.src=v.src.replace('autoplay=1','autoplay=0');now=name==='work'?'home':name;root.dataset.page=now;flyover.place(now);all('.page').forEach(p=>p.classList.toggle('open',p.id==='page-'+now));
 document.title=now==='home'?'Nguyen Xuan Khoi (Luca Nguyen)':names[name]+' | Luca Nguyen';jump(name==='work'&&!y?flyover.projects():y);mark()};
const mark=()=>{const here=now==='home'?($('.reveal').classList.contains('there')||scrollY>innerHeight*6?'work':'home'):group[now]||now;if(here===marked)return;marked=here;root.dataset.here=here};let marked='';
addEventListener('scroll',mark,{passive:true});
// ---- going from page to page: every button has its own short scene, and going back plays it in reverse (scenes.js and the boat below)
const pass=(ms,f)=>new Promise(done=>{const t0=performance.now();const step=t=>{const k=clamp((t-t0)/ms);f(k);k<1?requestAnimationFrame(step):done()};requestAnimationFrame(step);setTimeout(done,ms+600)});
// ---- the Document Scanner has its own scene: a wave rolls across the screen with a boat on it, and leaves the page behind
const sail=$('.sail'),sea=$('.sea'),tide=$('.tide'),boat=$('.boat'),sign=$('.sea .label'),LONG=1.75;
const roll=r=>{const w=innerWidth,h=innerHeight,unit=Math.max(w*.78,h*.8)/20,tile=Math.round(unit*17),left=(r-LONG)*w;
 sea.style.transform=`translate3d(${left.toFixed(1)}px,0,0)`;tide.style.backgroundSize=tile+'px';tide.style.width=LONG*w+tile+'px';tide.style.transform=`translate3d(${(-((r+1)*w*.7%tile)).toFixed(1)}px,0,0)`;sign.style.width=w+'px';sign.style.transform=`translate3d(${(-left).toFixed(1)}px,0,0)`;
 const bw=unit*39,x=(r*.66-.26)*w-bw*.7;boat.style.width=bw+'px';boat.style.transform=`translate3d(${x.toFixed(1)}px,${(h*.37-bw*364/2028).toFixed(1)}px,0) rotate(${(Math.sin(r*4)*1.2).toFixed(2)}deg)`;
 const crests=sail.querySelectorAll('.crest'),c=Math.min(h,w*.85)*680/1024;for(const e of crests){e.style.width=c+'px';e.style.backgroundSize=c+'px'}crests[0].style.transform=`translate3d(${(r*w-c*.515).toFixed(1)}px,0,0)`;crests[1].style.transform=`translate3d(${(left-c*.485).toFixed(1)}px,0,0) scaleX(-1)`};
// which page each page belongs to. Going up plays the scene of the page you leave, backwards
const above={work:'home',scanner:'work',booking:'work',results:'scanner',about:'work',story:'about',contact:'about'},under=(a,b)=>{while(a=above[a])if(a===b)return true;return false};
let at=fromUrl();
const go=async(name,back)=>{if(busy){next=[name,back];return}const here=now==='home'?marked:now;
 if(name===here||now==='home'&&name==='home'&&here==='home'){at=name;const y=name==='work'?flyover.projects():0;lenis?lenis.scrollTo(y):scrollTo(0,y);return}
 busy=true;place[at]=scrollY;at=name;if(!back)try{history.pushState(null,'','#'+name)}catch{}
 const home=under(here,name),scene=home?here:name,y=back?place[name]||0:0,title=names[name],set=()=>{show(name,y);return wait(60)};
 try{if(calm)show(name,y);else if(scene==='scanner'){sign.textContent=title;wipe.classList.add('sailing');roll(-.5);wipe.hidden=false;lenis?.stop();
  sail.classList.toggle('home',home);await pass(1250,k=>roll(-.5+1.9*(1-(1-k)**1.5)));await set();await pass(1000,k=>roll(1.4+1.95*k**1.5))}
 else{const s=scenes.list[scene],c=s.at;lenis?.stop();await scenes.ready(scene);scenes.start(scene,title);s.step(home?1:0);wipe.classList.add('play-'+scene);wipe.hidden=false;
  if(!home){await pass(s.ms*c,k=>s.step(k*c));await set();s.measure?.();await pass(s.ms*(1-c),k=>s.step(c+k*(1-c)))}
  else{await pass(s.ms*(1-c)*.85,k=>s.step(1-k*(1-c)));await set();await pass(s.ms*c*.85,k=>s.step(c*(1-k)))}}}
 finally{wipe.hidden=true;wipe.className='';wipe.style.opacity='';lenis?.start();busy=false;if(!back){const h=name==='work'?$('#pt'):$('.page.open :is(h1,h2)');h.tabIndex=-1;h.focus({preventScroll:true})}if(next){const n=next;next=null;if(n[0]!==name)go(...n)}}};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;const n=a.hash.slice(1);if(names[n]){e.preventDefault();go(n)}});
document.addEventListener('dragstart',e=>{if(e.target.closest?.('a'))e.preventDefault()});
addEventListener('popstate',()=>go(fromUrl(),true));try{history.scrollRestoration='manual'}catch{}

// ---- Luca's time on the first screen
{const clock=$('#time'),zone='Asia/Ho_Chi_Minh',f=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
 const tell=()=>{if(now!=='home'||document.hidden)return;clock.textContent=f.format(new Date())};tell();setInterval(tell,1000)}

// ---- the button next to the clock shows the other half of the day
{const b=$('#sky'),name=()=>b.textContent=flyover.isDark()?'See it by day':'See it at night';b.addEventListener('click',()=>{const dark=flyover.isDark();flyover.time(dark?11:22);setTimeout(name,60)});setInterval(name,1000);name()}

// ---- ISO 6346 check digit, the same rule the scanner uses
const values={};let v=10;for(const c of'ABCDEFGHIJKLMNOPQRSTUVWXYZ'){if(v%11===0)v++;values[c]=v++}
const digit=s=>[...s.slice(0,10)].reduce((a,c,i)=>a+(values[c]??Number(c))*2**i,0)%11%10;
const say=(bad,title,text)=>{const o=$('#out');o.classList.toggle('bad',bad);o.children[0].textContent=title;o.children[1].textContent=text};
const check=()=>{const s=$('#num').value.toUpperCase().replace(/[\s-]/g,'');
 if(!/^[A-Z]{4}\d{7}$/.test(s))return say(true,'Not a container number','It needs four letters and then seven digits. Package counts like 400 CARTONS often get misread as one.');
 const d=digit(s);if(d===Number(s[10]))say(false,'The last digit is right',`${s} passes this check. The scanner would move on to the next one.`);else say(true,'Wrong last digit',`${s} should end in ${d}. The scanner would ask a person to look.`)};
$('#f').addEventListener('submit',e=>{e.preventDefault();check()});all('[data-n]').forEach(b=>b.addEventListener('click',()=>{$('#num').value=b.dataset.n;check()}));

// ---- the contact form: it writes the email in Gmail, in the visitor's email app, or copies it. Nothing is stored or sent from this page
const TO='xuaankhoi0917@gmail.com',copy=t=>navigator.clipboard?.writeText(t).then(()=>true,()=>false)??Promise.resolve(false);
$('#reach').addEventListener('submit',async e=>{e.preventDefault();const v=Object.fromEntries([...new FormData(e.target)].map(([k,t])=>[k,t.trim()])),way=e.submitter?.value||'gmail',say=t=>$('#sent').textContent=t;
 if(!v.name||!v.text)return say('Please fill in your name and what it is about.');
 const subject='Portfolio message from '+v.name,body=[v.text,'',v.name,v.email,v.phone].filter((l,i)=>l||i===1).join('\r\n'),q=encodeURIComponent;
 if(way==='copy')return say(await copy(body)?`Copied. Paste it into an email to ${TO}.`:`Your browser did not allow copying. Please write to ${TO}.`);
 const a=document.createElement('a');if(way==='gmail'){a.href=`https://mail.google.com/mail/?view=cm&fs=1&to=${q(TO)}&su=${q(subject)}&body=${q(body)}`;a.target='_blank';a.rel='noopener'}else a.href=`mailto:${TO}?subject=${q(subject)}&body=${q(body)}`;
 document.body.append(a);a.click();a.remove();say(way==='gmail'?'Gmail opens in a new tab with your message in it. Press Send there.':'Your email app should open now. Press Send there. If nothing happens, use Gmail or copy the message.')});
// "Email me" also copies the address, for computers without an email app
$('.find [href^="mailto:"]')?.addEventListener('click',async e=>{const b=e.currentTarget,t=b.textContent;if(await copy(TO)){b.textContent='Address copied';setTimeout(()=>b.textContent=t,2500)}});

// ---- click a picture to enlarge it
const d=$('#d');all('.shot').forEach(b=>b.addEventListener('click',()=>{const m=$('#di'),i=b.querySelector('img');m.src=i.src;m.alt=i.alt;$('#dt').textContent=b.dataset.t;d.showModal();lenis?.stop()}));
d.addEventListener('close',()=>lenis?.start());$('#dx').addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d)d.close()});
// ---- the demo video plays inside its box. YouTube is loaded only after a click. Where other sites' players are not allowed (the private preview), it says so and links to the video
const DEMO='OgCCTBU7Q1g';$('#demo button').addEventListener('click',()=>{const box=$('#demo'),f=document.createElement('iframe');f.title='Document Scanner demo video';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';
 const blocked=e=>{if(!/^(frame|child|default)-src/.test(e.effectiveDirective||e.violatedDirective))return;stop();const p=document.createElement('p'),a=document.createElement('a');p.textContent='This private preview can\'t play YouTube videos. It will play right here once the site is online.';a.className='btn arrow';a.href='https://youtu.be/'+DEMO;a.textContent='Watch on YouTube';f.remove();box.classList.add('off');box.append(p,a);a.focus()};
 const stop=()=>document.removeEventListener('securitypolicyviolation',blocked);document.addEventListener('securitypolicyviolation',blocked);
 f.src='https://www.youtube-nocookie.com/embed/'+DEMO+'?autoplay=1&rel=0';$('#demo button').remove();box.append(f)});
// keyboard: reaching a project link brings its screen into view
$('.reveal').addEventListener('focusin',()=>{if(scrollY<flyover.projects()-20)jump(flyover.projects())});
show(fromUrl());
}
