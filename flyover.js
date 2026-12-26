// The flyover: a container ship crosses the sea. As you scroll, its cargo is read, one container is checked,
// a person is asked, and then the camera climbs through the clouds until a cargo plane brings in the projects.
// Behind the projects the ship sails on into a harbour, where cranes unload it.
// Water, clouds and ship are pictures made in advance. The graphics chip only looks them up, so each frame is cheap.
{
const root=document.documentElement,$=q=>document.querySelector(q),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const touch=matchMedia('(pointer:coarse)').matches;
const fly=$('.fly'),stage=$('.stage'),still=$('.ship'),plane=$('.stage .plane'),sheet=$('.sheet'),reveal=$('.reveal'),canvas=$('#sea'),first=$('.first'),mark=$('.mark'),tag=$('.tag'),steps=[...document.querySelectorAll('.step')];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=(v,a,b)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k)};

// Scroll positions, measured in screen heights. Change these to change the timing.
const T={settle:[0,.7],read:[1.2,1.95],dive:[1.9,2.4],lift:[3.7,5.15],clouds:[4.15,5.3],plane:[5.35,6.55]};
const STEPS=[[.42,1.08],[1.14,1.98],[2.27,3.01],[3.01,3.77]];   // when each text is on screen: the question, then the three answers
const BOX=[.625,-1.45];     // the container that gets checked, measured on the ship
const UNITS=20;             // the ship is 20 units long in the picture and in the water

// Every lookup counts, so there are only four to six for each dot on the screen.
const scene=`#version 300 es
precision highp float;uniform vec2 size,at;uniform float t,u,high,amount,stir;uniform vec2 turn,beam,at0,turn0,turnE,pier;uniform vec3 hole,clear;uniform vec2 sky;uniform float run,sail,near,busy,dawn,yard;uniform sampler2D waves,wake,clouds,ship,ripple,port;out vec4 o;
float lamp(vec2 d,float r){return r/(r+dot(d,d));}
float hull(float y){float k=clamp((-5.4-y)/4.7,0.,1.);return 1.6*sqrt(max(0.,1.-k*k));}
vec4 layer(vec2 s,float up,vec2 seed,float cover,float haze,float open){
 vec2 m=textureLod(clouds,s*(.09+up*.155)+seed+vec2(t*.0032,-t*.0045),0.).rg;
 float cut=mix(1.,.42,cover)+open*.40,d=smoothstep(cut,cut+.34,m.r);
 vec3 c=mix(vec3(.52,.53,.68),vec3(.985,.985,1.),clamp((m.g-.30)*1.75,0.,1.))*mix(vec3(1.),vec3(1.05,.90,.84),dawn)*mix(vec3(1.),vec3(.17,.21,.36),sky.y);
 float a=d*smoothstep(.03,.6,up)*haze;return vec4(c*a,a);}
void main(){
 vec2 px=gl_FragCoord.xy-at,w0=gl_FragCoord.xy-at0,s=w0/size.y,p=vec2(px.x*turn.x-px.y*turn.y,px.x*turn.y+px.y*turn.x)*u;  // p is measured in ship units: bow at y=-10, stern at y=+10
 vec2 p0=vec2(w0.x*turn0.x-w0.y*turn0.y,w0.x*turn0.y+w0.y*turn0.x)*u,q=p0-vec2(0.,run),stirred=vec2(0.);             // the water runs past the ship
 if(stir>0.){stirred=textureLod(ripple,gl_FragCoord.xy/size,0.).rg*stir;q+=stirred*size.y*u*.035;}  // and moves where the cursor has been
 float zoom=log2(u*60.),far=smoothstep(.03,.16,u*1.5);
 float a=textureLod(waves,q/17.+vec2(t*.004,0.),zoom).r-.42;
 float b=textureLod(waves,mix(mat2(.8,.6,-.6,.8)*q/6.3-vec2(t*.011,0.),q/71.+.3,step(.5,far)),mix(zoom+1.4,zoom-2.,step(.5,far))).r-.42;
 b*=abs(far*2.-1.);                                    // small waves near the water, long swell from high up
 vec2 e=gl_FragCoord.xy/size-.5;float edge=min(dot(e,e)*2.1,1.);
 vec3 c=mix(vec3(.012,.125,.335),vec3(.045,.092,.185),edge);
 float lit=a*1.15+b*.9;c*=1.+clamp(lit,-.3,.8)*1.25;float peak=max(lit-.06,0.);c+=vec3(.55,.72,1.)*peak*peak*.34;
 float r=dot(stirred,vec2(-.75,.66));c*=1.+clamp(r*2.4,-.45,1.2);c+=vec3(.55,.74,1.)*clamp(r-.05,0.,.42)*.6;c=mix(c,vec3(.74,.86,1.),smoothstep(.05,.34,length(stirred))*clamp(.34+a*.8,.1,.6));
 vec2 g=(p-vec2(.5,-18.5))*vec2(.075,.14);             // sun glints ahead of the bow
 c+=vec3(.80,.90,1.)*max(0.,1.-dot(g,g)*.6)*smoothstep(.12,.36,a*.75+b*.8)*.8;
 if(dawn>0.){vec2 v=gl_FragCoord.xy/size;float sun=clamp(v.x*.55+v.y*.6-.1,0.,1.);              // the first screen is at sunrise, with the light coming from the top right
  vec3 m=mix(vec3(.018,.060,.19),vec3(.30,.20,.29),sun*sun)*(1.+clamp(lit,-.3,.8)*1.4)+vec3(1.,.70,.36)*peak*peak*(.35+1.7*sun)+vec3(1.,.74,.42)*smoothstep(.14,.42,a*.75+b*.8)*sun*.6;c=mix(c,m,dawn);}
 c=mix(c,c*vec3(1.7,1.62,1.36)+vec3(.0,.050,.085),sky.x);                      // bright by day
 c*=mix(vec3(1.),vec3(.22,.27,.40),sky.y);                                    // dark at night
 vec3 dim=mix(vec3(1.),vec3(.24,.27,.40),sky.y);
 if(abs(p.x)<16.&&p.y<40.&&p.y>-12.){
  float w=textureLod(wake,vec2(p.x/32.+.5,(40.-p.y)/52.),max(zoom-2.,0.)).r;
  c=mix(c,vec3(.80,.89,.98)*mix(vec3(1.),vec3(.26,.32,.46),sky.y),clamp(w*(1.+(a+b)*2.2),0.,1.)*.88*sail);
  if(abs(p.x)<2.6&&abs(p.y)<10.45){
   vec2 h=p-vec2(.75,-.45);c*=1.-.6*smoothstep(.22,-.1,abs(h.x)-hull(h.y))*smoothstep(-10.3,-10.,h.y)*smoothstep(10.,9.7,h.y);
   if(abs(p.x)<2.){vec4 k=textureLod(ship,vec2(p.x/4.05+.5,.5-p.y/21.03),max(log2(u*128.),0.));c=c*(1.-k.a)+k.rgb*dim;
    float z=p.y-beam.x;c+=beam.y*k.a*(vec3(.75,.88,1.)*smoothstep(.07,0.,abs(z))+vec3(.32,.42,.55)*smoothstep(1.7,0.,z)*step(0.,z));}}}   // the scan line
 c*=mix(vec3(1.),vec3(1.08,.97,.88),dawn);
 if(sky.y>.01&&abs(p.x)<9.&&abs(p.y)<16.){              // the ship's lights: warm lamps between the container rows, the bridge, white at both ends, red to port and green to starboard
  float e=max(abs(p.y+.55)-4.97,0.),gy=mod(p.y+.55+.71,1.42)-.71;gy=length(vec2(gy,e));float s=abs(p.x);
  vec3 g=vec3(1.,.70,.34)*(lamp(vec2(s-1.42,gy),.012)+lamp(vec2(s-.5,gy),.007)*.8+lamp(vec2(max(s-1.2,0.),max(abs(p.y+.5)-5.2,0.)),.35)*.10);
  g+=vec3(1.,.86,.60)*(lamp(vec2(mod(s,.32)-.16,p.y-6.18)*vec2(1.,1.2),.0035)*step(s,1.6)*1.1+lamp(vec2(max(s-1.2,0.),p.y-6.6),.35)*.26);
  g+=vec3(.9,.95,1.)*(lamp(vec2(p.x,p.y+8.2),.03)*1.3+lamp(vec2(p.x,p.y+8.8),1.6)*.22+lamp(vec2(p.x,p.y-9.4),.025));
  g+=vec3(.10,1.,.42)*(lamp(p-vec2(-1.72,6.5),.02)*1.3+lamp(p-vec2(-2.2,6.5),.5)*.26)+vec3(1.,.13,.10)*(lamp(p-vec2(1.72,6.5),.02)*1.3+lamp(p-vec2(2.2,6.5),.5)*.26);
  c+=g*sky.y*smoothstep(9.,5.,s)*smoothstep(16.,12.,abs(p.y));}
 if(near>0.){                                          // the harbour, in its own units: the quay edge is y=0 and land is up
  vec2 P=vec2(p0.x*turnE.x+p0.y*turnE.y,p0.y*turnE.x-p0.x*turnE.y)-pier;
  if((P.x>-34.||yard>0.)&&P.y>-8.&&(P.y<60.||yard>0.)){
   vec2 Q=P;if(yard>0.){                               // Scheduling Bot: the container yard goes on in every direction, from road to road
    if(Q.x<-21.9)Q.x+=65.;if(Q.x>43.)Q.x=14.+mod(Q.x-14.,29.);if(Q.y>18.5){float row=floor((Q.y-8.1)/10.4);Q.y-=row*10.4;Q.x=14.+mod(Q.x-14.+(mod(row,2.)>0.?29.:0.),29.);}}
   vec4 k=textureLod(port,vec2((Q.x+34.)/96.,(30.-Q.y)/38.),max(log2(u*36.),0.))*near;if(yard>0.)k.rgb=mix(k.rgb,vec3(dot(k.rgb,vec3(.3,.55,.15)))*vec3(.50,.48,.44)+vec3(.02),smoothstep(5.5,10.,P.y)*.62);c=c*(1.-k.a)+k.rgb*dim;
   if(P.y<10.&&P.y>-4.){
    for(int i=0;i<3;i++){float f=float(i),n=t*.085+f*.37,h=fract(n);      // cranes carry one container at a time from the ship to the quay
     if(h<.5){vec2 g=abs(P-vec2(-6.4+5.3*f,mix(-1.9,3.,smoothstep(.06,.42,h))));float m=(1.-smoothstep(.58,.68,g.x))*(1.-smoothstep(.12,.2,g.y));c=mix(c,mod(floor(n)+f,3.)<1.?vec3(.95,.62,.17):mod(floor(n)+f,3.)<2.?vec3(.93,.95,.98):vec3(.18,.55,.31),m*busy*near);}
     float dir=i==1?-1.:1.;vec2 g=P-vec2(mod(dir*t*1.7+f*37.,92.)-24.,i==1?8.95:7.4);float body=step(abs(g.x),.62)*step(abs(g.y),.16),cab=step(abs(g.x-dir*.92),.2)*step(abs(g.y),.16);
     c=mix(c,i==0?vec3(.90,.25,.16):i==1?vec3(.95,.62,.17):vec3(.93,.95,.98),body*near);c=mix(c,vec3(.95),cab*near);
      c+=vec3(1.,.9,.66)*lamp(vec2(max(abs(g.x-dir*2.1)-.7,0.),g.y),.05)*.7*sky.y*near;}}
   if(sky.y>.01){vec2 g=vec2(mod(P.x+3.2,6.4)-3.2,mod(P.y-.9+4.5,9.)-4.5);float land=smoothstep(-3.,.5,P.y)*max(smoothstep(-34.,-28.,P.x),yard);   // port lamps: a bright bulb and a warm pool of light
    c+=(vec3(1.,.90,.66)*lamp(g,.035)+(k.rgb*1.5+vec3(.05))*vec3(1.,.66,.30)*lamp(g,1.7)*.95)*land*sky.y*near;}}}
 c=mix(c,vec3(.17,.19,.37),amount*.30);                // a violet tint as the camera climbs
 if(high>1.7){
  float open=1.-smoothstep(.10,.62,length((s-hole.xy)*vec2(.72,1.)/hole.z+vec2(0.,.02)));open=max(open,clear.z*(1.-smoothstep(.16,.46,length((s-clear.xy)*vec2(.62,1.25))))); // no cloud over the ship or the title
  vec4 A=layer(s,high-1.7,vec2(.31,.12),amount*.75,.72,open);c=c*(1.-A.a)+A.rgb;
  if(high>2.9){vec4 B=layer(s,high-2.9,vec2(.72,.44),amount,1.,open);c=c*(1.-B.a)+B.rgb;}}
 o=vec4(c,1.);}`;

// ---- the light follows the time on Luca's clock (Vietnam): sunrise, bright day, sunset, and night with lamps. The three numbers go from 0 to 1.
const clockHour=()=>{const[h,m]=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Ho_Chi_Minh',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date()).split(':');return+h+m/60};
const lightAt=h=>{const night=1-ease(h,5.2,6.2)+ease(h,17.6,18.7),warm=ease(h,5.2,6)*(1-ease(h,7,8.4))+ease(h,16.1,17.2)*(1-ease(h,18,18.8));return{night,warm:Math.min(1,warm),day:(1-night)*(1-Math.min(1,warm)*.85)}};
let chosen=null;const light=lightAt(clockHour());let goal={...light},checked=0,told='';
const shine=dt=>{checked-=dt;if(checked<0){checked=20;goal=lightAt(chosen??clockHour())}const k=calm?1:1-Math.exp(-dt*2.2);let moved=0;for(const n in goal){const d=goal[n]-light[n];if(Math.abs(d)<.002)light[n]=goal[n];else{light[n]+=d*k;moved=1}}if(moved)redraw=true;
 const say=light.night.toFixed(2)+light.warm.toFixed(2);if(say!==told){told=say;root.style.setProperty('--night',light.night.toFixed(3));root.style.setProperty('--warm',light.warm.toFixed(3));root.classList.toggle('dark',light.night>.5)}};

// ---- load the pictures, then set up the graphics chip
const load=src=>{const i=new Image();i.src=src;return i.decode().then(()=>i)};
let paint=null,pictures=null;
const start=()=>{const gl=canvas.getContext('webgl2',{alpha:false,preserveDrawingBuffer:false,antialias:false,depth:false,powerPreference:'high-performance'});if(!gl)return;
 const sh=(type,s)=>{const o=gl.createShader(type);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
 const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,'#version 300 es\nin vec2 a;uniform float low;void main(){gl_Position=vec4(a.x,mix(low,1.,a.y),0.,1.);}'));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,scene));gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return;gl.useProgram(p);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,0,1,0,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 ['waves','wake','clouds','ship','port'].forEach((n,i)=>{const flat=n==='ship'||n==='port',clamped=flat||n==='wake',pic=pictures[i];gl.activeTexture(gl.TEXTURE0+i+(i>3?1:0));gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,flat);
  if(flat)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pic);else if(n==='clouds')gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,pic.width,pic.height,0,gl.RG,gl.UNSIGNED_BYTE,pic.data);else gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,pic);
  if(n!=='clouds')gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,n==='clouds'?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);
  for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,clamped?gl.CLAMP_TO_EDGE:gl.REPEAT);gl.uniform1i(gl.getUniformLocation(p,n),i+(i>3?1:0))});
 const u=Object.fromEntries(['size','at','t','u','high','amount','stir','turn','beam','ripple','low','at0','turn0','turnE','pier','hole','run','sail','near','busy','dawn','port','clear','sky','yard'].map(n=>[n,gl.getUniformLocation(p,n)]));
 gl.uniform1i(u.ripple,4);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 paint=(x,y,t,unit,high,amount,below,angle,beam,on,stir,go)=>{for(const k of['at0','turn0','turnE','pier'])gl.uniform2f(u[k],...go[k]);gl.uniform3f(u.hole,...go.hole);gl.uniform3f(u.clear,...go.clear);gl.uniform2f(u.sky,light.day,light.night);for(const k of['run','sail','near','busy'])gl.uniform1f(u[k],go[k]);gl.uniform1f(u.dawn,light.warm*go.dawn);gl.uniform1f(u.yard,go.yard||0);gl.activeTexture(gl.TEXTURE4);gl.uniform2f(u.turn,Math.cos(angle),Math.sin(angle));gl.uniform2f(u.beam,beam,on);gl.uniform1f(u.stir,stir);if(stir)gl.texImage2D(gl.TEXTURE_2D,0,gl.RG16F,GX,GY,0,gl.RG,gl.FLOAT,slope);
  gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(u.size,canvas.width,canvas.height);gl.uniform2f(u.at,x,y);gl.uniform1f(u.t,t);gl.uniform1f(u.u,unit);gl.uniform1f(u.high,high);gl.uniform1f(u.amount,amount);gl.uniform1f(u.low,below/canvas.height*2-1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
 resized=true;root.classList.add('painted')};
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();paint=null;root.classList.remove('painted')});canvas.addEventListener('webglcontextrestored',start);
// the cloud picture holds thickness on top and light below; put them side by side in one texture
const join=img=>{const w=img.naturalWidth,c=document.createElement('canvas');c.width=w;c.height=w*2;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);const d=x.getImageData(0,0,w,w*2).data,n=w*w,data=new Uint8Array(n*2);for(let i=0;i<n;i++){data[i*2]=d[i*4];data[i*2+1]=d[(i+n)*4]}return{width:w,height:w,data}};
Promise.all(['waves','wake','clouds','ship','port'].map(n=>load(n+'.webp'))).then(p=>{p[2]=join(p[2]);pictures=p;start()}).catch(()=>{});
load('plane.webp').catch(()=>{});

// ---- waves from the cursor: a small grid of water heights. The cursor draws a thin line in it that spreads a little and fades in about a second.
const GX=288,GY=180,slope=new Float32Array(GX*GY*2);let level=new Float32Array(GX*GY),before=new Float32Array(GX*GY),energy=0,hand=null;
const push=(x,y,power)=>{const cx=x/W*GX,cy=(1-y/H)*GY,rx=Math.max(1.2,(small?4.5:7)/W*GX),ry=Math.max(1.2,(small?4.5:7)/H*GY);
 for(let j=Math.max(1,Math.floor(cy-ry*2.5));j<Math.min(GY-1,cy+ry*2.5);j++)for(let i=Math.max(1,Math.floor(cx-rx*2.5));i<Math.min(GX-1,cx+rx*2.5);i++){const d=((i-cx)/rx)**2+((j-cy)/ry)**2;level[j*GX+i]-=power*Math.exp(-d)}energy=1};
const move=(x,y)=>{if(calm||!W||!paint||!['home','story','scanner','booking'].includes(root.dataset.page))return;if(hand){const d=Math.hypot(x-hand[0],y-hand[1]),n=Math.min(30,Math.ceil(d/7));for(let i=1;i<=n;i++)push(hand[0]+(x-hand[0])*i/n,hand[1]+(y-hand[1])*i/n,Math.min(.22,d/n*.034))}hand=[x,y]};
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')move(e.clientX,e.clientY)},{passive:true});
addEventListener('touchstart',()=>hand=null,{passive:true});addEventListener('touchmove',e=>move(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
document.documentElement.addEventListener('pointerleave',()=>hand=null);
let owed=0;const spread=dt=>{if(energy<.004)return;owed=Math.min(owed+dt*60,4);let most=0;const cx=.11*Math.min(1,(W/GX)**-2*(H/GY)**2),cy=.11*Math.min(1,(H/GY)**-2*(W/GX)**2);
 while(owed>=1){owed--;for(let j=1;j<GY-1;j++)for(let i=1,k=j*GX+1;i<GX-1;i++,k++)before[k]=(2*level[k]-before[k]+(level[k-1]+level[k+1]-2*level[k])*cx+(level[k-GX]+level[k+GX]-2*level[k])*cy)*.968;const o=before;before=level;level=o}
 for(let k=GX;k<GX*GY-GX;k++){const a=level[k-1]-level[k+1],b=level[k-GX]-level[k+GX];slope[k*2]=a;slope[k*2+1]=b;const m=a*a+b*b;if(m>most)most=m}
 energy=Math.sqrt(most);if(energy<.004){level.fill(0);before.fill(0);slope.fill(0)}};

// ---- seagulls between the camera and the ship. Each has its own size, speed and wing beat, and turns away from the cursor.
const flock=[[.10,.30,1,.030,.9],[.30,.76,.72,.024,1.25],[.47,.36,.62,.034,1.1],[.63,.82,1.12,.028,.8],[.80,.44,.78,.022,1.2],[.93,.70,.66,.032,1]].map(([x,y,size,speed,beat],i)=>{const el=document.createElement('i');el.innerHTML='<b></b>';el.firstChild.style.animationDuration=.95/beat+'s';el.firstChild.style.animationDelay=-i*.23+'s';$('.birds').append(el);return{el,x,y,size,speed,i,ox:0,oy:0}});
let wild=true;const birds=(dt,zoom,cx,cy,gone)=>{const on=gone<1;if(on!==wild){wild=on;$('.birds').style.display=on?'':'none'}if(!on)return;
 const base=(small?50:clamp(W*.066,64,108));for(const b of flock){if(!calm)b.x+=b.speed*dt*(small?1.7:1);if(b.x>1.12)b.x=-.12;
  const wave=calm?0:Math.sin(time*.55+b.i*2.1),size=base*b.size*zoom;let x=cx+(b.x*W-cx)*zoom,y=cy+((b.y+wave*.022)*H-cy)*zoom,tx=0,ty=0;
  if(hand&&!calm){const dx=x+b.ox-hand[0],dy=y+b.oy-hand[1],d=Math.hypot(dx,dy)||1;if(d<150){tx=dx/d*(150-d)*.9;ty=dy/d*(150-d)*.9}}
  const k=1-Math.exp(-dt*3);b.ox+=(tx-b.ox)*k;b.oy+=(ty-b.oy)*k;
  const turn=calm?b.i*4-8:Math.cos(time*.55+b.i*2.1)*9+(ty-b.oy)*.12;
  b.el.style.transform=`translate3d(${(x+b.ox-80).toFixed(1)}px,${(y+b.oy-80).toFixed(1)}px,0) rotate(${turn.toFixed(1)}deg) scale(${(size/160).toFixed(3)})`;b.el.style.opacity=gone>0?(1-gone).toFixed(2):''}};

let W=0,H=0,sharp=1,small=false,resized=true,redraw=true;
const lane=$('.lane');let host=stage; // the canvas is shared: it sits behind the flyover, or in the .sky of My story, Scheduling Bot, Document Scanner and Contact
const measure=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||w===W&&h===H&&!resized)return;resized=false;redraw=true;W=w;H=h;small=W<=800;const d=Math.min(devicePixelRatio||1,1.4)*sharp;canvas.width=Math.round(W*d);canvas.height=Math.round(H*d)};
addEventListener('resize',()=>resized=true);

// The plane flies up the screen, a little wider than it. The straight top edge of the new page stays hidden under its wings, so only whole layers move.
const RATIO=1800/1740,WIDE=1.17,EDGE=.403;
const edge=(k,w,h)=>{const L=w*WIDE*RATIO,y=h+L*.55-k*(h+L*1.17);return[y,k>=1?0:Math.min(h,Math.max(0,y+(.5-EDGE)*L)),L]};
const flight=(jet,page,inner,k,w,h)=>{const[y,cut,L]=edge(k,w,h);
 jet.style.transform=`translate3d(${((w-L)/2).toFixed(1)}px,${(y-L/RATIO/2).toFixed(1)}px,0) rotate(-90deg)`;page.style.transform=`translate3d(0,${cut.toFixed(1)}px,0)`;inner.style.transform=`translate3d(0,${(-cut).toFixed(1)}px,0)`};
const mix=(a,b,k)=>a+(b-a)*k;

// ---- the opening, once per visit: the camera drops through the clouds onto the moving ship, then the name, the words and the buttons arrive
const OPEN=3600,WORDS=.74;      // how long the drop takes (ms), and when in it the words start (0 to 1)
let drop=root.classList.contains('opening')?0:1,waited=0;
const words=()=>{if(!root.classList.contains('opening'))return;root.classList.remove('opening');if(scrollY>H*.2)return;root.classList.add('arrive');setTimeout(()=>root.classList.remove('arrive'),2400)};
const fall=gap=>{if(drop>=1)return;redraw=true;
 if(!paint&&waited<2500){waited+=Math.min(gap,100);return}          // wait for the pictures
 drop=Math.min(1,drop+Math.min(gap,100)/OPEN*(scrollY>8?5:1));if(drop>=WORDS)words()}; // scrolling hurries it along
let s=-1,time=0,skip=false,was=-1,last=0,slow=0,count=0,gone=-1,open=null,shown=-2,run=0,docking=0,faded='',boxed=0;const intro=[...first.children].slice(1);
const render=now=>{
 const gap=now-last,dt=Math.min(.05,gap/1000||.016);last=now;
 if(root.dataset.page!=='home'||document.hidden){s=-1;return}
 // on a weak graphics chip, draw the water a little softer instead of dropping frames
 if(!calm&&s>=0&&paint&&gap<200){count++;if(gap>24)slow++;if(count>24){if(slow>9&&sharp>.45){sharp*=.78;resized=true}count=slow=0}}
 measure();if(!H)return;
 const to=scrollY/H;s=s<0||calm||!touch?to:s+(to-s)*(1-Math.exp(-dt*26));if(Math.abs(to-s)<.0004)s=to;time+=calm?0:dt;
 fall(gap);const over=clamp((s-T.plane[0])/(T.plane[1]-T.plane[0]));
 const busy=energy>=.004;if(busy)spread(dt);const resting=s===was&&!redraw&&!busy;was=s;skip=resting&&!skip;redraw=false;
 if(!skip||wild){
  // where the camera is: ship crossing the screen, then close to one container, then high above
  const settle=ease(s,...T.settle),dive=ease(s,...T.dive),lift=ease(s,...T.lift),near=2.7*H;
  let len=Math.exp(mix(Math.log((small?1.2:.92)*W),Math.log(near),dive)),deg=mix(small?-62:-90,-90,dive),cx=.5*W,cy=mix(small?.52:.565,small?.4:.40,settle)*H,fx=BOX[0]*dive,fy=BOX[1]*dive;
  // the way into the harbour: from A, by way of B, to the berth at C
  const A=small?[.22*W,.47*H]:[.42*W,.47*H],Q=small?[.5*W,.36*H]:[.56*W,.30*H],Z=small?[.62*W,.36*H]:[.72*W,.30*H],high1=.235*H;
  const heading=(x,y)=>-90-Math.atan2(-y,x)*180/Math.PI,deg0=heading(Q[0]-A[0],Q[1]-A[1]);
  cy=mix(cy,.36*H,dive);len=Math.exp(mix(Math.log(len),Math.log(high1),lift));deg=mix(deg,deg0,lift);cx=mix(cx,A[0],lift);cy=mix(cy,A[1],lift);fx*=1-lift;fy*=1-lift;
  // the opening starts far above, with the ship small and behind its place, sailing in
  const up=1-ease(drop,0,1)**.8;if(up>0){len=Math.exp(mix(Math.log(len),Math.log((small?.2:.13)*W),up));const a=(-90-deg)*Math.PI/180,back=(small?.42:.4)*W*up**1.15;cx-=Math.cos(a)*back;cy-=Math.sin(a)*back;run+=dt*up*2.2}
  if(!calm&&!dive)cx+=Math.sin(time*.5)*.0016*len;
  const angle=deg*Math.PI/180,px=len/UNITS,C=Math.cos(angle),S=Math.sin(angle),x=cx-(fx*C+fy*S)*px,y=cy+(-fx*S+fy*C)*px; // the middle of the ship, in pixels from the top left
  // once the plane has come, the ship sails on by itself, slower and slower, until it lies at the quay
  const there=ease(s,T.plane[0]+.1,T.plane[0]+.9);docking=calm?there:clamp(docking+(there>.3?dt/15:-dt/1.4));run+=calm?0:dt*.55*(1-ease(lift,.5,1));
  const e=(1-(1-docking)**2.2)*there,at=(a,b,c)=>(1-e)**2*a+2*e*(1-e)*b+e*e*c;let sx=x,sy=y,sa=angle;
  if(e>0){sx=at(A[0],Q[0],Z[0]);sy=at(A[1],Q[1],Z[1]);sa=heading((1-e)*(Q[0]-A[0])+e*(Z[0]-Q[0]),(1-e)*(Q[1]-A[1])+e*(Z[1]-Q[1]))*Math.PI/180}
  const high=Math.exp(1.76*Math.max(lift,up))*(1+.32*ease(s,T.lift[1]-.2,T.plane[1]-.1)),scan=clamp((s-T.read[0])/(T.read[1]-T.read[0]));
  if(paint){const d=canvas.width/W,U=high1/UNITS,E=deg0*Math.PI/180;
   paint(sx*d,(H-sy)*d,time,UNITS/len/d,high,Math.max(ease(s,...T.clouds)*(1-.06*there),up*.62),0,sa,mix(10.2,-10.6,scan),Math.min(1,scan*12,(1-scan)*12),energy>=.004?1-.55*ease(s,T.lift[0],T.lift[0]+1):0,
    {at0:[x*d,(H-y)*d],turn0:[C,S],turnE:[Math.cos(E),Math.sin(E)],pier:[(Z[0]-A[0])/U,(A[1]-Z[1])/U+1.85],hole:[there*((small?.56:.60)*W-A[0])/H,there*(A[1]-(small?.40:.31)*H)/H,1-there*.12-up*.5],clear:[((small?.42:.17)*W-A[0])/H,(A[1]-(small?.13:.17)*H)/H,there],run,sail:1-ease(e,.6,1),near:ease(lift,.3,.6),busy:ease(e,.97,.999),dawn:1-.55*ease(s,T.lift[0],T.lift[0]+.9)})}
  else still.style.transform=`translate(-50%,-50%) translate3d(${sx}px,${sy}px,0) rotate(${sa*180/Math.PI}deg) scale(${len*2700/2567/(H*1.22)})`;
  birds(dt,Math.exp(.42*dive)*mix(1,.3,Math.max(lift,up)),.5*W,.5*H,Math.max(ease(s,T.lift[0]+.2,T.lift[0]+1),ease(up,.05,.5)));
  // these layers are touched only while they are on screen
  const fade=(1-ease(s,.08,.42)).toFixed(3);if(fade!==faded){faded=fade;for(const e of intro)e.style.opacity=fade}
  if(dive>.5&&lift<.4){mark.style.transform=`translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;const w=Math.round(1.27*px);if(w!==boxed){boxed=w;mark.style.width=w+'px';mark.style.height=Math.round(.31*px)+'px'}}
 }
 const step=STEPS.findIndex(([a,b])=>s>=a&&s<b);if(step!==shown){shown=step;steps.forEach((e,i)=>e.classList.toggle('on',i===step));mark.classList.toggle('on',step>1);tag.classList.toggle('asked',step===3)}
 if(over!==gone){gone=over;flight(plane,sheet,reveal,over,W,H);const o=over>.62;if(o!==open){open=o;reveal.classList.toggle('there',o)}}
};
// ---- My story: the same ship sails down the timeline. The sea and the clouds are fixed to the page, so they pass by as you scroll.
let odd=false;const voyage=dt=>{
 measure();if(!H||!paint)return;time+=calm?0:dt;run+=calm?0:dt*.5;const busy=energy>=.004;if(busy)spread(dt);const here=scrollY+redraw,rest=here===was&&!busy&&!redraw;was=here;redraw=false;odd=rest&&!odd;if(odd)return;
 const r=lane.getBoundingClientRect(),L=(small?.17:.23)*H,x=r.left+r.width/2,y=Math.min(Math.max(.47*H,r.top+L/2),r.bottom-L/2),d=canvas.width/W;
 paint(x*d,(H-y)*d,time,UNITS/L/d,7,.62,0,calm?0:Math.sin(time*.5)*.012,0,0,energy>=.004?.6:0,{at0:[W/2*d,(H/2+scrollY)*d],turn0:[1,0],turnE:[1,0],pier:[0,0],hole:[(x-W/2)/H,-(y-H/2+scrollY)/H,.62],clear:[0,0,0],run,sail:1,near:0,busy:0,dawn:.9})};
// ---- Document Scanner: the ship crosses the screen again and again. Contact: the camera flies over the clouds.
const FAR={turn0:[1,0],turnE:[1,0],pier:[0,0],clear:[0,0,0],sail:1,near:0,busy:0,dawn:.9};
const porthole=$('.t-scan .tb');
const crossing=dt=>{
 measure();if(!H||!paint)return;time+=calm?0:dt;const wet=energy>=.004;if(wet)spread(dt);odd=!odd&&!wet;if(odd&&!redraw)return;redraw=false;
 // it sails past the window at the top of the page
 const r=porthole.getBoundingClientRect(),L=Math.min(small?.92*W:.5*W,r.height*4.6),way=r.width+L*1.4,x=r.left+(time*W*(small?.05:.035)+way*.6)%way-L*.7,y=r.top+scrollY*.75+r.height*.5,d=canvas.width/W;
 paint(x*d,(H-y)*d,time*1.6,UNITS/L/d,2.75,.84,0,-Math.PI/2+(calm?0:Math.sin(time*.45)*.01),0,0,wet?1:0,{...FAR,at0:[W/2*d,(H/2+scrollY*.25)*d],hole:[99,99,1],run:0})};
// ---- Scheduling Bot: the harbour from above. A ship comes in to its booked place at the quay, then the cranes unload it.
const slip=$('.t-bot .tb');let berth=0;
const mooring=dt=>{
 measure();if(!H||!paint)return;time+=calm?0:dt;berth=calm?1:Math.min(1,berth+dt/9);const wet=energy>=.004;if(wet)spread(dt);odd=!odd&&!wet;if(odd&&!redraw)return;redraw=false;
 const r=slip.getBoundingClientRect(),unit=Math.max(r.height/9,W/84),x=r.left+r.width*(small?.66:.7),y=r.top+scrollY*.6+r.height*.5,d=canvas.width/W,left=(1-berth)**2.4,sx=x+left*(r.width*.5+unit*11);
 paint(sx*d,(H-y+1.85*unit)*d,time,1/unit/d,1,0,0,Math.PI/2+(calm?0:Math.sin(time*.45)*.004),0,0,wet?1:0,{...FAR,at0:[x*d,(H-y)*d],turnE:[-1,0],hole:[99,99,1],run:0,sail:ease(left,0,.25),near:1,busy:ease(berth,.97,1),yard:1})};
const flying=dt=>{
 measure();if(!H||!paint)return;time+=calm?0:dt;odd=!odd;if(odd&&!redraw)return;redraw=false;const d=canvas.width/W;
 paint(-9e4,0,time,UNITS/(.1*H)/d,8.4,.74,0,0,0,0,0,{...FAR,at0:[(W/2-time*.05*H)*d,(H/2+scrollY*.25-time*.014*H)*d],hole:[-9e3,9e3,1],run:0})};
let seenAt=0;const loop=now=>{const p=root.dataset.page;if(!document.hidden)shine(Math.min(.05,(now-seenAt)/1000||.016));seenAt=now;const own={story:voyage,scanner:crossing,booking:mooring,contact:flying}[p];if(p!=='booking')berth=0;if(own&&!document.hidden){own(Math.min(.05,(now-last)/1000||.016));last=now;s=-1}else render(now);requestAnimationFrame(loop)};requestAnimationFrame(loop);
window.flyover={isDark:()=>goal.night>.5,time:h=>{chosen=h;checked=0},flight,place:page=>{const h=$('#page-'+page+' .sky')||stage;if(h===host)return;host=h;h.prepend(canvas);resized=true;hand=null},projects:()=>Math.round((T.plane[1]+.02)*stage.clientHeight),render};
}
