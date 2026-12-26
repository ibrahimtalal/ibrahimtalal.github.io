"use strict";
{
const root=document.documentElement,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,seg=(v,a,b)=>cl((v-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t,io=t=>t*t*t*(t*(t*6-15)+10);
const lin=h=>[1,3,5].map(i=>(parseInt(h.substr(i,2),16)/255)**2.2),mixv=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));

/* ---------- scenes: which two outlines, the wall by night and by day, and what the sculpture is made of ---------- */
const hsl=(h,s,l)=>[0,8,4].map(n=>{const k=(n+h*12)%12;return(l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1)))**2.2});
const bright=hex=>{const[r,g,b]=[1,3,5].map(i=>parseInt(hex.substr(i,2),16)/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/2;let h=0;if(d)h=(M===r?(g-b)/d+6:M===g?(b-r)/d+2:(r-g)/d+4)%6/6;return hsl(h,d?Math.min(d/(1-Math.abs(2*l-1)),.8)*.95:0,.755)};
const mt=(c1,c2,c3,mat)=>({c1:lin(c1),c2:lin(c2),c3:lin(c3),mat}); /* mat: metal, glass, marble, sheen */
const marble=mt("#f7f1e8","#d9a441","#8f8a88",[0,0,1,0]),gold=mt("#ffc56b","#ffffff","#ffffff",[1,0,0,0]),chrome=mt("#f6f7fa","#ffffff","#ffffff",[1,0,0,0]),
 china=mt("#f7f1e6","#ffffff","#ffffff",[0,0,0,0]),ruby=mt("#f83c42","#ff9a72","#ffffff",[0,1,0,0]);
const piece=(front,side,m,night,day)=>({l:[Scene.LAYER[front],Scene.LAYER[side]],key:front+side,ask:front==="ask",m,nl:lin(night),dl:day?lin(day):bright(night)});
/* each tool is spelled by its two shadows, left wall then right wall. gold: used every day */
const TOOLS=[["HTML","HT","#a8451c"],["CSS","CS","#1f4fa8"],["JavaScript","JS","#0e5a50",1],["TypeScript","TS","#243f92"],["React","RE","#0f6c7e",1],["Next.js","NX","#3c3f48",1],["PHP","PH","#54418f",1],["Python","PY","#1f6647"],["C","CC","#5a3b22"],["Java","JA","#8c2220"],["MySQL","MY","#125a78"],["PostgreSQL","PG","#2b3a86"],["Git & GitHub","GH","#9a3a1a"]];
const SC=[
 {id:"top",set:[piece("D","dal",marble,"#1c5a68","#8ed3cf")]},
 {id:"shahin",pj:1,set:[piece("bolt","pin",chrome,"#a84e1a","#ffa45c")]},
 {id:"ivory",pj:1,set:[piece("tooth","bubble",china,"#6d1a30","#f3a9b4")]},
 {id:"lost",pj:1,set:[piece("ask","bang",ruby,"#1d5a42","#93d9ab")]},
 {id:"toolbox",set:TOOLS.map(([,w,c,g])=>piece(w[1],w[0],g?gold:chrome,c))},
 {id:"about",set:[piece("brace","alef",marble,"#8d1f1c","#ff9d8c")]},
 {id:"contact",set:[piece("D","dal",gold,"#1a2f78","#9fb8ff")]}];
SC.forEach(s=>s.el=document.getElementById(s.id));
/* inside a scene with many pieces: hold each one, then melt into the next */
const T0=.02,T1=.98,tool=p=>{const u=seg(p,T0,T1)*TOOLS.length,n=Math.min(u|0,TOOLS.length-1);return{n,k:n<TOOLS.length-1?seg(u-n,.58,1):0}};
const pick=(s,p)=>{if(s.set.length===1)return[s.set[0],s.set[0],0];const{n,k}=tool(p);return[s.set[n],s.set[Math.min(n+1,s.set.length-1)],k]};

/* ---------- where the viewer stands: angle, how far the sculpture sits to the side, shadow, height, zoom, house lights ---------- */
const V=(az,side,sh,el=9,z=1,li=1)=>({az,side,sh,el,z,li});
const path=(keys,p)=>{let i=0;while(i<keys.length-2&&p>keys[i+1][0])i++;const[a,A]=keys[i],[b,B]=keys[i+1],t=io(seg(p,a,b)),r={};for(const k in A)r[k]=mix(A[k],B[k],t);return r};
const FRONT=V(0,0,1,3,1.2),SIDE=V(90,0,1,3,1.2),HIGH=V(45,0,1,40,1.42),BLINK=V(62,0,.7,16,1.05,.16);
const PJ=[[0,V(45,0,1)],[.02,V(45,0,1)],[.12,FRONT],[.2,FRONT],[.29,HIGH],[.38,SIDE],[.45,SIDE],[.53,BLINK],[.68,BLINK],[.79,V(52,1,.4,10,1)],[1,V(36,1,.4,10,1)]];
const TRACK=[
 [[0,V(45,1,.95,10,1.02)],[.1,V(45,1,.95,10,1.02)],[.32,FRONT],[.44,FRONT],[.6,HIGH],[.78,SIDE],[1,SIDE]],
 PJ,PJ,PJ,
 [[0,V(45,1,1,8,1.02)],[1,V(45,1,1,8,1.02)]],
 [[0,V(30,0,1)],[.14,FRONT],[.24,FRONT],[.44,SIDE],[.54,SIDE],[.72,V(48,1,.5,9)],[1,V(36,1,.5,9)]],
 [[0,V(16,1,.6,9)],[1,V(45,1,.8,11,1.06)]]];

/* ---------- renderer ---------- */
const cv=$("#cv"),R=Scene.create(cv);
if(!R)cv.remove();
const S={night:root.dataset.theme==="dark"?1:0,keyA:0,keyB:0,dim:.08,obj:.05,open:0,blur:1,q:1,px:0,py:0,dx:0,spin:0,rot:0,glint:-3,vel:0};
let W=0,H=0,vh=0,B=[],small=false,visible=true;
function size(){W=root.clientWidth;H=cv.clientHeight||innerHeight;vh=innerHeight;small=W<821;
  B=SC.map(s=>({top:s.el.offsetTop,len:s.el.offsetHeight-vh}));
  const dpr=Math.min(devicePixelRatio||1,small?1.6:1.5)*S.q;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
function where(y){let i=SC.length-1;while(i>0&&y<B[i].top)i--;const b=B[i],p=b.len>0?(y-b.top)/b.len:0;
  if(p<=1||i===SC.length-1)return{i,p:cl(p),m:0};return{i,p:1,m:seg(y,b.top+b.len,b.top+b.len+vh)}}
function frame(t){
  if(!R||!visible)return;
  const{i,p,m}=where(scrollY),j=Math.min(i+1,SC.length-1),g=io(m);
  let[a,b,k]=pick(SC[i],p);if(m>0){a=b;b=pick(SC[j],0)[0];k=m}k=io(k);
  const v=path(TRACK[i],p);if(m>0){const n=path(TRACK[j],0);for(const q in v)v[q]=mix(v[q],n[q],g)}
  if(S.open<1){const o=io(S.open);v.side*=o;v.z*=mix(1.16,1,o)}
  S.spin+=(S.dx-S.spin)*.12;
  const same=a.key===b.key,melt=same?0:4*k*(1-k),many=SC[i].set.length>1&&m===0,turn=S.rot+(many?k*Math.PI*2:0),loose=Math.max(melt,Math.abs(Math.sin(turn/2)));
  const rd=Math.PI/180,sway=still?0:Math.sin(t*.55)*1.6,deg=cl(v.az+sway+S.spin+S.px*3,-24,114),az=deg*rd,el=(v.el+S.py*2)*rd;
  const now=deg/57+turn;S.vel=mix(S.vel,cl(Math.abs(now-(S.was??now))*16),.3);S.was=now;Sound.turn(S.vel+melt*.25*(m>0||many?1:0));
  const asp=W/H,near=asp<1?Math.max(.5,asp*1.04):Math.min(1,asp*.72),D=13/v.z;
  const z=[Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)],xl=Math.hypot(z[0],z[2]),X=[z[2]/xl,0,-z[0]/xl],Y=[z[1]*X[2],z[2]*X[0]-z[0]*X[2],-z[1]*X[0]];
  const dir=root.dir==="rtl"?-1:1,up=small&&H>480,ar=root.lang==="ar",c=q=>mixv(a.m[q],b.m[q],k);
  const off=up?[0,mix(.1,.5,v.side)]:[dir*v.side*asp*.46,mix(.09,.02,v.side)];
  R.draw({R:[cv.width,cv.height],off,flip:[a.ask&&ar?-1:1,b.ask&&ar?-1:1],light:[S.px*.10,-S.py*.07],
    ro:z.map(q=>q*D),cam:[...X,...Y,...z],foc:5.7*near*(up?mix(1,.84,v.side):mix(1,.94,v.side)),T:still?0:t,
    la:a.l,lb:b.l,mx:same?0:k,rot:turn,key:[S.keyA*v.li,S.keyB*v.li],obj:S.obj*mix(.5,1,v.li),glint:S.glint,
    soft:.05+S.blur*.9+.9*loose,shK:v.sh*mix(.62,.94,S.night)*(1-.75*loose),
    amb:mix(.70,.20,S.night)*S.dim*mix(.45,1,v.li),pool:mix(.42,1.5,S.night),hq:S.q>.55?(up?mix(1,.3,v.side):1):0, /* reflection in the floor */
    wall:mixv(mixv(a.dl,b.dl,k),mixv(a.nl,b.nl,k),S.night),c1:c("c1"),c2:c("c2"),c3:c("c3"),mat:c("mat")});
}

/* ---------- words follow the scroll ---------- */
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ignoreMobileResize:true});
const lenis=still||typeof Lenis==="undefined"?null:new Lenis({lerp:.1,anchors:false});
lenis?.on("scroll",ScrollTrigger.update);
const show=(tl,el,a,b,c,d)=>{const y=still?0:46;tl.fromTo(el,{autoAlpha:0,y},{autoAlpha:1,y:0,duration:b-a,ease:"power2.out"},a);if(c!=null)tl.to(el,{autoAlpha:0,y:-y,duration:d-c,ease:"power2.in"},c)};
/* a project's screenshot starts as a line of light where the sculpture is, opens like a screen, then moves to its place */
const seat=el=>{let x=0,y=0,e=el;const st=el.closest(".st");while(e&&e!==st){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return{x:x+el.offsetWidth/2,y:y+el.offsetHeight/2,w:st.offsetWidth,h:st.offsetHeight}};
function screen(tl,el){
  const big=()=>small?1:Math.min(seat(el).w*.66/el.offsetWidth,seat(el).h*.7/el.offsetHeight);
  tl.fromTo(el,{x:()=>{const s=seat(el);return s.w/2-s.x},y:()=>{const s=seat(el);return s.h*(small?.42:.52)-s.y},scale:()=>big(),autoAlpha:0,clipPath:"inset(49.6% 50% 49.6% 50% round 12px)",filter:"brightness(5)"},{autoAlpha:1,clipPath:"inset(49.6% 0% 49.6% 0% round 12px)",duration:.045,ease:"power2.out"},.5)
    .to(el,{clipPath:"inset(-20% -20% -20% -20% round 12px)",filter:"brightness(1)",duration:.07,ease:"power3.inOut"},.545)
    .to(el,{x:0,y:0,scale:1,duration:.1,ease:"power2.inOut"},.69).to(el,{autoAlpha:0,y:-46,duration:.03,ease:"power2.in"},.97)}
SC.forEach(s=>{
  const q=x=>s.el.querySelector(x),side=q(".side"),A=q(".say.a"),Z=q(".say.b");
  const tl=gsap.timeline({scrollTrigger:{trigger:s.el,start:"top top",end:"bottom bottom",scrub:true,invalidateOnRefresh:true}});
  tl.to({},{duration:1},0);
  if(s.id==="top"){tl.fromTo(side,{autoAlpha:1,y:0},{autoAlpha:0,y:-60,duration:.1,ease:"power1.in"},.08);show(tl,A,.27,.33,.42,.48);show(tl,Z,.7,.77,.95,1)}
  else if(s.pj){show(tl,A,.08,.13,.19,.23);show(tl,Z,.33,.38,.44,.48);screen(tl,q(".shot"));[...side.children].filter(e=>!e.matches(".shot")).forEach((e,n)=>show(tl,e,.75+n*.011,.79+n*.011,.97,1))}
  else if(s.id==="toolbox"){show(tl,side,0,.015,.985,1)}
  else if(s.id==="about"){show(tl,A,.09,.15,.22,.28);show(tl,Z,.38,.45,.53,.58);show(tl,side,.64,.74,.94,1)}
  else gsap.fromTo(side,{autoAlpha:0,y:still?0:60},{autoAlpha:1,y:0,ease:"power2.out",scrollTrigger:{trigger:s.el,start:"top 45%",end:"top top",scrub:true}});
});
/* tools: the list is an index into the scene */
$("#tl").innerHTML=TOOLS.map(([n,,,g],i)=>`<li><button type="button" data-tool="${i}"${g?' class="g"':""}>${n.replace("&","&amp;")}</button></li>`).join("");
const tools=$$("#tl button"),tn=$("#tn");let nowTool=-1;
const setTool=n=>{if(n===nowTool)return;nowTool=n;tools.forEach((b,i)=>b.toggleAttribute("aria-current",i===n));tn.textContent=TOOLS[n][0];tn.style.fontSize="";
  const w=tn.parentElement.clientWidth;if(tn.scrollWidth>w)tn.style.fontSize=parseFloat(getComputedStyle(tn).fontSize)*w/tn.scrollWidth*.98+"px";
  if(!still)gsap.fromTo(tn,{opacity:.2,y:16},{opacity:1,y:0,duration:.45,ease:"power3.out",overwrite:true})};
setTool(0);
const LK=[-1,0,0,0,1,2,3],links=$$("#links a");let last=-1;

/* ---------- loop, with resolution that adapts to the device ---------- */
/* average the frame time over short windows: too slow lowers the resolution, plenty of room raises it again.
   a level that proved too heavy is remembered for a while, so it does not bounce */
let sum=0,cnt=0,cap=1,capAt=0;
const tune=(t,dt)=>{if(dt>120||t<5||!visible){sum=cnt=0;return}sum+=dt;if(++cnt<40)return;const avg=sum/cnt;sum=cnt=0;
  if(t-capAt>25)cap=1;
  if(avg>21&&S.q>.42){cap=S.q*.94;capAt=t;S.q=Math.max(.42,S.q*(avg>32?.75:.87));size()}
  else if(avg<17.6&&S.q<cap-.01){S.q=Math.min(cap,S.q*1.1);size()}};
gsap.ticker.lagSmoothing(0);
gsap.ticker.add((t,dt)=>{lenis?.raf(t*1000);const w=where(scrollY),i=w.m>.5?w.i+1:w.i;
  if(i!==last){if(last>=0)Sound.note(i*2,.09);if(i===6&&last>=0)sweep();last=i;links.forEach((a,k)=>a.classList.toggle("on",LK[i]===k));}
  if(w.i===4&&w.m===0){const u=tool(w.p),n=u.k>.5?u.n+1:u.n;if(n!==nowTool){setTool(n);Sound.note(n)}}
  tune(t,dt);frame(t)});
document.addEventListener("visibilitychange",()=>{visible=!document.hidden;Sound.sleep(!visible)});
const sweep=()=>{if(!still)gsap.fromTo(S,{glint:-1.9},{glint:2.1,duration:1.5,ease:"power1.inOut",overwrite:"auto"})};

/* ---------- pointer: moves the lamps, and a sideways drag turns the sculpture ---------- */
let down=null;
addEventListener("pointermove",e=>{if(e.pointerType==="mouse")gsap.to(S,{px:e.clientX/W*2-1,py:e.clientY/vh*2-1,duration:1.1,overwrite:"auto"});if(down!==null)S.dx=(down-e.clientX)*.34});
addEventListener("pointerdown",e=>{if(e.target.closest("a,button"))return;down=e.clientX;root.classList.add("drag")});
for(const n of["pointerup","pointercancel","blur"])addEventListener(n,()=>{down=null;root.classList.remove("drag");const o={v:S.dx};if(o.v)gsap.to(o,{v:0,duration:1.4,ease:"elastic.out(1,.6)",onUpdate:()=>{if(down===null)S.dx=o.v}})});

/* ---------- controls ---------- */
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const go=(id,at)=>{const i=SC.findIndex(s=>s.id===id);if(i<0)return;const b=B[i],to=b.top+b.len*(at??{top:0,shahin:.15,toolbox:.03,about:.78,contact:1}[id]??.01);
  lenis?lenis.scrollTo(to,{duration:1.8,force:true}):scrollTo(0,to)};
const menu=o=>{$("#links").classList.toggle("open",o);$("#mb").setAttribute("aria-expanded",o)};
document.addEventListener("click",e=>{const a=e.target.closest("[data-to]");if(a){e.preventDefault();menu(false);go(a.dataset.to)}});
$("#mb").onclick=()=>menu(!$("#links").classList.contains("open"));
addEventListener("keydown",e=>{if(e.key==="Escape")menu(false)});
$("#lb").onclick=()=>{const l=root.lang==="ar"?"en":"ar",f=()=>{root.lang=l;root.dir=l==="ar"?"rtl":"ltr"};save("ts-lang",l);document.startViewTransition&&!still?document.startViewTransition(f):f()};
$("#tb").onclick=()=>{const d=root.dataset.theme==="dark"?"light":"dark";root.dataset.theme=d;save("ts-theme",d);gsap.to(S,{night:d==="dark"?1:0,duration:still?0:1.1,ease:"power2.inOut"});Sound.click()};
$("#sb").onclick=e=>{const o=Sound.toggle();e.currentTarget.setAttribute("aria-pressed",o);if(o){Sound.click();Sound.note(4,.12,.12);Sound.note(7,.12,.24)}};
$("#tl").onclick=e=>{const b=e.target.closest("button");if(b)go("toolbox",T0+(T1-T0)*(+b.dataset.tool+.28)/TOOLS.length)};
/* the last button: one full turn in the light, then the chat opens. a second press opens it straight away */
const wa=$("#contact .btn");let turning=false;
wa.addEventListener("click",e=>{if(still||!R||turning||!e.isTrusted)return;e.preventDefault();turning=true;sweep();[0,2,4,7].forEach((n,i)=>Sound.note(n+3,.13,i*.11));
  gsap.fromTo(S,{rot:0},{rot:Math.PI*2,duration:1.25,ease:"power2.inOut",overwrite:"auto",onComplete:()=>{S.rot=0}});setTimeout(()=>wa.click(),850);setTimeout(()=>turning=false,5000)});

/* ---------- start: lamps come on, and the two shadows pull into focus ---------- */
size();new ResizeObserver(()=>{size();ScrollTrigger.refresh()}).observe(document.body);
addEventListener("resize",size);
/* one lamp shows D, the second shows د, then the room, then the piece that casts them both */
if(still||scrollY>vh*.4)Object.assign(S,{keyA:1,keyB:1,dim:1,obj:1,open:1,blur:0});
else{
  const words="#top .side>*",tl=gsap.timeline();
  gsap.set([".nav",words],{autoAlpha:0});
  tl.to(S,{keyA:.5,duration:.07},.35).to(S,{keyA:.06,duration:.09}).to(S,{keyA:.75,duration:.06}).to(S,{keyA:.3,duration:.08}).to(S,{keyA:1,duration:.5,ease:"power2.out"})
    .to(S,{blur:0,duration:1.1,ease:"power3.out"},.4)
    .to(S,{keyB:.6,duration:.07},1.65).to(S,{keyB:.08,duration:.09}).to(S,{keyB:1,duration:.5,ease:"power2.out"})
    .to(S,{dim:1,duration:1.1,ease:"power2.inOut"},2.35).to(S,{obj:1,duration:1.1,ease:"power2.inOut"},2.45).add(sweep,2.7)
    .to(S,{open:1,duration:1.5,ease:"none"},3)
    .to(".nav",{autoAlpha:1,duration:.8},3).fromTo(words,{autoAlpha:0,y:40},{autoAlpha:1,y:0,duration:1,stagger:.1,ease:"power3.out"},3.35);
  const hurry=()=>tl.timeScale(5);for(const n of["wheel","touchmove","keydown"])addEventListener(n,hurry,{once:true,passive:true});
}
document.fonts?.ready.then(()=>{size();ScrollTrigger.refresh();if(location.hash.length>1)go(location.hash.slice(1))});
}
