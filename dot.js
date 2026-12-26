"use strict";
{
const root=document.documentElement,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const still=root.classList.contains("still");
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v, seg=(v,a,b)=>cl((v-a)/(b-a)), mix=(a,b,t)=>a+(b-a)*t;
const io=t=>t<.5?2*t*t:1-(2-2*t)**2/2, hop=t=>4*t*(1-t);
const bounce=t=>{const n=7.5625,d=2.75;if(t<1/d)return n*t*t;if(t<2/d)return n*(t-=1.5/d)*t+.75;if(t<2.5/d)return n*(t-=2.25/d)*t+.9375;return n*(t-=2.625/d)*t+.984375};
const TOOLS=["HTML","CSS","JavaScript","TypeScript","React","Next.js","PHP","Python","C","Java","MySQL","PostgreSQL","Git & GitHub"];
$("#tl").innerHTML=TOOLS.map(t=>`<li>${t.replace("&","&amp;")}</li>`).join("");

const secs=$$(".sc"),N=id=>secs.findIndex(s=>s.id===id),ALL=["top","shahin","ivory","lost","services","toolbox","about","contact"],here=(_,i)=>N(ALL[i])>=0,stages=secs.map(s=>s.firstElementChild);
let W=0,H=0,rtl=false,S=[],M={};

/* a dot state: centre x,y, size s, rotation in degrees, roundness 0..1, pin 0..1, star 0..1 */
const D=(x,y,s,o)=>Object.assign({x,y,s,rot:0,round:0,pin:0,star:0},o);
const lerp=(a,b,t)=>{const r={};for(const k in a)r[k]=mix(a[k],b[k],t);return r};
/* tumbling square: its centre rises as it goes over each corner */
const tumble=(x,floor,s,deg)=>{const a=Math.abs(deg%90)*Math.PI/180;return D(x,floor-s/2*(Math.cos(a)+Math.sin(a)),s,{rot:deg})};
function box(el,i){const r=el.getBoundingClientRect(),t=stages[i].getBoundingClientRect();return{x:r.left-t.left,y:r.top-t.top,w:r.width,h:r.height,cx:r.left-t.left+r.width/2,cy:r.top-t.top+r.height/2}}

/* ---------- measure ---------- */
function measure(){
  rtl=root.dir==="rtl";W=root.clientWidth;H=stages[0].clientHeight;
  $$("#wm b,#wm2 b,.nm,.nmar").forEach(b=>b.style.transform="");
  S=secs.map(s=>({top:s.offsetTop,rev:+getComputedStyle(s).getPropertyValue("--r")===0&&s===secs[0]?0:.8*H,len:parseFloat(getComputedStyle(s).getPropertyValue("--len"))/100*H}));
  // hero
  M.hero=box($("#a-hero"),0);M.wm=box($("#wm"),0);M.let=$$("#wm b").map(b=>box(b,0));
  // shahin
  const art=box($("#art1"),1),scr=box($("#scr"),1),port=box($("#port"),1);M.led=box($("#a-led"),1);
  const x0=port.cx-art.x,y0=port.cy-art.y,x1=scr.x-art.x+scr.w*(rtl?.6:.4),y1=scr.y+scr.h-art.y+18,sag=Math.max(40,(art.h-y1)*.9);
  const d=`M${x0} ${y0}C${mix(x0,x1,.35)} ${y0+sag*.7} ${x1} ${y1+sag*1.3} ${x1} ${y1+22}`;
  const cp=$$("#cab path");cp.forEach(p=>p.setAttribute("d",d));$("#cab g").setAttribute("transform",`translate(${x1} ${y1})`);
  const L=cp[0].getTotalLength();M.cab={p:cp,L,ax:art.x,ay:art.y,pts:Array.from({length:61},(_,i)=>{const q=cp[0].getPointAtLength(L*i/60);return[q.x+art.x,q.y+art.y]}),scr};
  // teeth
  const a2=box($("#art2"),2),n=W<821?7:8,tw=a2.w*.94/n,th=Math.min(a2.h*.32,tw*1.7),host=$("#teeth");
  host.innerHTML="<i></i>".repeat(n);M.teeth=[];
  const dip=a2.h*.1,base=a2.h-th-dip-a2.h*.09;
  [...host.children].forEach((e,i)=>{const u=(i+.5)/n*2-1,x=a2.w*.03+tw*i,y=base+dip*(1-u*u);
    e.style.cssText=`left:${x}px;top:${y}px;width:${tw}px;height:${th}px`;e.dataset.r=-u*9;M.teeth.push({e,x:a2.x+x+tw/2,y:a2.y+y,r:-u*9})});
  if(rtl)M.teeth.reverse();
  const gy=base+th*.8,gh=a2.h*.13;
  $("#gum path").setAttribute("d",`M0 ${gy}Q${a2.w/2} ${gy+dip*2} ${a2.w} ${gy}Q${a2.w} ${gy+gh} ${a2.w*.9} ${gy+gh}Q${a2.w/2} ${gy+gh+dip*1.7} ${a2.w*.1} ${gy+gh}Q0 ${gy+gh} 0 ${gy}Z`);
  M.ds=Math.max(26,Math.min(46,tw*.6));
  // map
  const way=$("#way"),m=way.getScreenCTM(),o=stages[3].getBoundingClientRect(),wl=way.getTotalLength();
  const pt=(x,y)=>[m.a*x+m.e-o.left,m.d*y+m.f-o.top];M.k=m.a;
  M.way=Array.from({length:121},(_,i)=>{const q=way.getPointAtLength(wl*i/120);return pt(q.x,q.y)});
  M.key=pt(512,112);const a3=box($("#art3"),3),f=pt(462,34);$("#found").style.left=f[0]-a3.x+"px";$("#found").style.top=Math.max(-6,f[1]-a3.y-26)+"px";
  // services: where the dot lands on each row
  M.sv=$$("#sv .d").map(e=>box(e,N("services")));M.svl=$$("#sv li");
  // dominoes
  const din=box($("#dom"),N("toolbox")),rows=W<821?2:1,per=Math.ceil(TOOLS.length/rows),pad=W<821?18:32,inW=din.w-pad*2;
  M.rows=[];let html="";
  const th2=rows===1?Math.min(H*.34,250):Math.min(H*.17,132);
  for(let r=0;r<rows;r++){
    const list=TOOLS.slice(r*per,(r+1)*per),dir=(rtl?-1:1)*(r%2?-1:1),lead=rows===1?90:46;
    const sp=(inW-lead-th2)/(list.length-.4),w=sp*.6,floor=innerSvh()-(rows===1?70:46)-(rows-1-r)*(th2+54);
    const xs=list.map((_,i)=>dir>0?pad+lead+sp*i:din.w-pad-lead-sp*i-w);
    M.rows.push({dir,w,sp,h:th2,floor,list,off:r*per,xs:xs.map(x=>x+din.x),x0:(dir>0?pad:din.w-pad)+din.x});
    html+=`<u style="left:${pad}px;width:${inW}px;top:${floor}px"></u>`+list.map((t,i)=>`<i style="left:${xs[i]}px;top:${floor-th2}px;width:${w}px;height:${th2}px;font-size:${Math.min(19,w*.62)}px;transform-origin:${dir>0?"100%":"0"} 100%">${dir>0?"<s>":""}${t.replace("&","&amp;")}${dir>0?"</s>":""}</i>`).join("");
  }
  $("#dom").innerHTML=html;M.tiles=$$("#dom i");
  // about, contact
  M.ab=box($(rtl?"#a-ar":"#a-en"),N("about"));M.wa=box($("#a-wa"),N("contact"));
}
const innerSvh=()=>$("#toolbox .in").clientHeight;

/* ---------- the dot, scene by scene ---------- */
const at=(pts,t)=>{const f=cl(t)*(pts.length-1),i=Math.min(pts.length-2,f|0),k=f-i;return[mix(pts[i][0],pts[i+1][0],k),mix(pts[i][1],pts[i+1][1],k)]};
/* angles (radians) of a domino row when the push has reached u: each tile rests on the one ahead */
const lean=(o,u)=>{const N=o.list.length,c0=Math.asin((o.sp-o.w)/o.h),cap=Math.atan(o.sp/o.w),A=Array(N).fill(0),f=Math.min(N-1,u|0);
  A[f]=f<N-1?(u-f)*c0:Math.PI/2*cl((u-f)/2)**1.6;
  for(let i=f-1;i>=0;i--){const n=A[i+1];A[i]=cl(n+Math.asin(cl((o.sp*Math.cos(n)-o.w)/o.h,-1,1)),0,cap)}
  return A};
const waveOf=(r,p)=>{const n=M.rows.length,a=.1+.78*r/n,b=.1+.78*(r+1)/n;return{a,b,t:seg(p,a+.05,b-.02)}};
const dots=[
 p=>{const h=M.hero,s=h.w,floor=M.wm.y+M.wm.h-s*.18,L=M.wm.x-s*.2,R=h.cx;
  if(p<.12){const t=seg(p,0,.12);return Object.assign(D(mix(R,R+s*.5,t),mix(h.cy,floor-s/2,t*t),s),{rot:0})}
  if(p<.72){const t=seg(p,.12,.72),x=mix(R+s*.5,L,io(t));return tumble(x,floor,s,-(R+s*.5-x)/s*90)}
  const t=seg(p,.72,1),e=tumble(L,floor,s,-(R+s*.5-L)/s*90),r0=e.rot;
  return D(mix(L,W/2,t),mix(e.y,H*.6,t)-hop(t)*H*.16,mix(s,46,t),{rot:mix(r0,Math.round(r0/90)*90-180,t),round:t})},
 p=>{const l=M.led,c=M.cab;
  if(p<.8){const pulse=p<.1?hop(seg(p,0,.1))*.5:0;return D(l.cx,l.cy,l.w*(1+pulse),{round:1})}
  const t=seg(p,.8,1),q=at(c.pts,seg(t,.12,.72));
  if(t<.12)return D(mix(l.cx,q[0],t/.12),mix(l.cy,q[1],t/.12),l.w,{round:1});
  const u=seg(t,.72,1);return D(mix(q[0],c.scr.cx,u),mix(q[1],c.scr.cy,u),mix(l.w,40,u),{round:1})},
 p=>{const T=M.teeth,n=T.length,s=M.ds;
  if(p<.76){const f=seg(p,.02,.76)*(n-1),i=Math.min(n-2,f|0),t=f-i;return D(mix(T[i].x,T[i+1].x,t),mix(T[i].y,T[i+1].y,t)-s/2-hop(t)*s*2.1,s,{rot:(rtl?-1:1)*(i+t)*90,round:.25})}
  const t=T[n-1],u=seg(p,.76,.86),v=seg(p,.9,1),r=(rtl?-1:1)*(n-1)*90;
  return D(mix(t.x,W/2,io(v)),mix(t.y-s/2+u*s*.5,H/2,io(v)),s*(1+u*2.1-v*2),{rot:r+u*90+v*90,round:.25*(1-u),star:u*(1-v)})},
 p=>{const s=Math.max(20,30*M.k),t=seg(p,.02,.74),q=at(M.way,t);
  if(p<.74)return D(q[0],q[1],s,{round:1});
  const u=seg(p,.74,.88),S2=Math.max(44,70*M.k);
  return D(mix(q[0],M.key[0],u),mix(q[1],M.key[1]-S2*.72,bounce(u))-hop(seg(u,0,.6))*50,mix(s,S2,u),{rot:-45*u,round:1,pin:u})},
 p=>{const R=M.sv,n=R.length,s=R[0].w,o=rtl?1:-1;
  if(p<.8){const f=seg(p,.04,.8)*(n-1),i=Math.min(n-2,f|0),t=f-i;return D(R[i].cx+o*hop(t)*s*.9,mix(R[i].cy,R[i+1].cy,t*t),s,{rot:-o*(i+t)*180})}
  const t=seg(p,.8,1),z=R[n-1];return D(mix(z.cx,W/2,io(t)),mix(z.cy,H/2,io(t))-hop(t)*H*.12,mix(s,44,t),{rot:-o*((n-1)*180+t*180)})},
 p=>{const R=M.rows,n=R.length;
  let r=0;while(r<n-1&&p>=waveOf(r,p).b)r++;
  const o=R[r],{a,b,t}=waveOf(r,p),s=Math.max(26,Math.min(o.w*1.05,54)),first=o.dir>0?o.xs[0]:o.xs[0]+o.w,x0=o.x0+o.dir*s/2,xh=first-o.dir*s/2;
  if(p<a)return tumble(x0,o.floor,s,0);
  if(t<=0){const k=seg(p,a,a+.05);return tumble(mix(x0,xh,k*k),o.floor,s,o.dir*k*90)}
  const N=o.list.length,w=t*(N+1),X=x=>o.xs[0]+(o.dir>0?0:o.w)+o.dir*x*o.sp;
  const up=seg(w,0,1),g=lean(o,w)[N-1],u=Math.min(w,N-1);
  let x=X(u)+o.dir*(o.w*.5+Math.sin(g)*o.h*.6),y=o.floor-Math.max(o.h*Math.cos(g),o.w*Math.sin(g))-s*.5-hop(u%1)*s*.55;
  if(up<1){x=mix(xh,x,up);y=mix(o.floor-s/2,y,up)-hop(up)*s}
  x=cl(x,s*.6,W-s*.6);
  const c=D(x,y,s,{rot:o.dir*(90+w*90)});
  const k=seg(p,b-.02,r<n-1?b:1);
  if(k<=0)return c;
  if(r<n-1){const z=R[r+1],e=tumble(z.x0+z.dir*s/2,z.floor,s,0);e.rot=Math.round(c.rot/360)*360;return Object.assign(lerp(c,e,k),{y:mix(c.y,e.y,k*k)})}
  return D(mix(c.x,W/2,io(k)),mix(c.y,H*.42,io(k))-hop(k)*H*.1,mix(s,44,k),{rot:mix(c.rot,Math.round(c.rot/180)*180+180,k)})},
 p=>{const a=M.ab,t=seg(p,.04,.4);return D(a.cx,mix(-80,a.cy,bounce(t)),a.w,{rot:0,ry:0})},
 p=>{const a=M.wa,t=seg(p,.1,.8),x0=rtl?W*.9:W*.1;return D(mix(x0,a.cx,io(t)),mix(H*.18,a.cy,bounce(t)),mix(40,a.w,io(t)),{rot:Math.round((1-t)*-360)})}
].filter(here);

/* ---------- what each scene does with its own progress ---------- */
const kick=(els,f)=>els.forEach((b,i)=>b.style.transform=f(i));
const plays=[
 (p,d)=>{const f=seg(p,.12,.72),s=M.hero.w,on=f>0&&f<1;
  $("#wm .mk").style.transform=`scaleX(${cl((M.wm.x+M.wm.w-s*1.4-d.x)/(M.wm.w-s*1.4))})`;
  kick($$("#wm b"),i=>{const l=M.let[i],k=on?cl(1-Math.abs(d.x-l.cx)/(l.w*.9)):0;return k?`translateY(${-io(k)*l.h*.16}px) rotate(${(l.cx-d.x)/l.w*5*k}deg)`:""});
  $("#hint").style.opacity=1-seg(p,.02,.14)},
 p=>{const c=M.cab,draw=io(seg(p,.1,.34)),ch=seg(p,.36,.78);
  c.p[0].style.strokeDasharray=`${c.L*draw} ${c.L+20}`;c.p[1].style.strokeDasharray=`${c.L*seg(p,.32,.44)} ${c.L+20}`;
  c.p.forEach((e,i)=>e.style.opacity=(i?p>.32:p>.1)?1:0);$("#cab g").style.opacity=draw>.97?1:0;
  $("#scr").style.setProperty("--lit",mix(.12,1,ch).toFixed(3));$("#pct").textContent=Math.round(ch*100)+"%";
  $("#bat").setAttribute("y",160-76*ch);$("#bat").setAttribute("height",76*ch)},
 p=>{const f=seg(p,.02,.76)*(M.teeth.length-1);M.teeth.forEach((t,i)=>{const hit=f>=i-.04&&p>0,k=cl(1-Math.abs(f-i)*3);
  t.e.style.background=hit?"#fff":"#cdb271";t.e.style.transform=`translateY(${k*9}px) rotate(${t.r}deg)`})},
 p=>{const t=seg(p,.02,.74);$$("#map .it").forEach(e=>{const k=cl(1-Math.abs(t-e.dataset.at)*11);e.style.transform=k?`rotate(${Math.sin(k*9)*13}deg) scale(${1+k*.18})`:""});
  $("#hit").style.strokeDashoffset=1-seg(p,.86,.95);$("#hit").style.opacity=p>.86?1:0;$("#found").style.opacity=seg(p,.9,.95)},
 p=>{const f=seg(p,.04,.8)*(M.sv.length-1);M.svl.forEach((e,i)=>{const on=p>.005&&f>=i-.08;e.classList.toggle("on",on);e.style.setProperty("--on",on?1:0)})},
 p=>{let idx=0;M.rows.forEach((o,r)=>{const{t}=waveOf(r,p),w=t*(o.list.length+1);
   lean(o,w).forEach((g,i)=>{M.tiles[o.off+i].style.transform=`rotate(${o.dir*g*180/Math.PI}deg)`;if(w>i)idx=o.off+i})});
  const n=$("#now"),tx=TOOLS[idx];if(n.textContent!==tx){n.textContent=tx;fit(n)}},
 p=>{const k=hop(seg(p,.17,.3))+hop(seg(p,.31,.37))*.3;$(rtl?".nmar":".nm").style.transform=`scale(${1+k*.015},${1-k*.05})`},
 p=>{const l=p>=.8;$("#a-wa").style.opacity=l||still?1:0;const k=seg(p,.3,.8);kick($$("#wm2 b"),i=>{const z=hop(cl(k*3.9-(6-i)*.3-.9));return z?`translateY(${-z*14}px)`:""})}
].filter(here);
function fit(n){n.style.fontSize="";const w=n.scrollWidth,c=n.clientWidth;if(w>c)n.style.fontSize=parseFloat(getComputedStyle(n).fontSize)*c/w+"px"}

/* ---------- frame ---------- */
const dotEl=$("#dot"),ring=$("#ring circle"),nav=$("#nav"),links=$$("#links a");
const under=i=>["shahin","ivory","lost"].includes(secs[i].id)?"shahin":secs[i].id;
let y=scrollY,intro=still||scrollY>40?1:0,t0=0,lastKey="";
function star(k){const c=mix(0,42,k);return `polygon(${c}% ${c}%,50% 0,${100-c}% ${c}%,100% 50%,${100-c}% ${100-c}%,50% 100%,${c}% ${100-c}%,0 50%)`}
function paint(d){
  dotEl.style.transform=`translate(${d.x}px,${d.y}px) rotate(${d.rot}deg) scale(${d.s/100*(d.sx||1)},${d.s/100*(d.sy||1)})`;
  const r=d.round*50;dotEl.style.borderRadius=`${r}% ${r}% ${r}% ${r*(1-d.pin)}%`;
  dotEl.style.clipPath=d.star>.01?star(d.star):"none";dotEl.style.background=d.star>.5?"#fff":"";dotEl.style.setProperty("--hole",d.pin)}
function draw(){
  let i=S.length-1;while(i>0&&y<S[i].top)i--;
  const s=S[i],q=s.rev?seg(y,s.top,s.top+s.rev):1,p=seg(y,s.top+s.rev,s.top+s.rev+s.len);
  let d;
  if(q<1){const a=dots[i-1](1),b=dots[i](0),t=io(seg(q,.4,1));
    const far=Math.hypot(Math.max(a.x,W-a.x),Math.max(a.y,H-a.y))*1.03,r=a.s*.5+far*q**1.7;
    stages[i].style.clipPath=q>0?`circle(${r}px at ${a.x}px ${a.y}px)`:"circle(0)";
    ring.setAttribute("cx",a.x);ring.setAttribute("cy",a.y);ring.setAttribute("r",q>0?r:0);ring.setAttribute("stroke-width",q>0?mix(8,30,q):0);
    d=lerp(a,b,t);d.y-=hop(t)*H*.07;
    if(i-1<plays.length)plays[i-1](1,a);
  }else{stages[i].style.clipPath="none";ring.setAttribute("r",0);ring.setAttribute("stroke-width",0);d=dots[i](p)}
  stages.forEach((g,k)=>{if(k>i)g.style.clipPath="circle(0)";else if(k<i)g.style.clipPath="none";g.style.visibility=k>i||(q>=1&&k<i)?"hidden":"visible"});
  plays[i](p,d);
  if(i===N("about")&&q>=1)d.sy=.85;
  if(i===0&&intro<1){const b=bounce(intro);d.y-=(1-b)*H*.8;d.rot+=(1-intro)*-180;const k=hop(seg(intro,.36,.62))+hop(seg(intro,.73,.88))*.35;
    kick($$("#wm b"),n=>`translateY(${-k*(n+2)*M.wm.h*.022}px) rotate(${k*(n%2?3:-3)}deg)`)}
  dotEl.style.opacity=i===secs.length-1&&p>=.8?0:1;
  paint(d);
  nav.classList.toggle("top",i===0&&p<.5);links.forEach(a=>a.classList.toggle("on",a.dataset.to===under(i)));
}
/* ---------- the ruler ---------- */
const EMB=["M-70-95H0A95 95 0 0 1 0 95H-70ZM-28-52V52H0A52 52 0 0 0 0-52Z","M22-100-62 14H-8L-24 100 64-20H8Z","M-46-92C-96-92-92-30-72 10C-60 40-58 96-34 96C-14 96-22 40 0 40C22 40 14 96 34 96C58 96 60 40 72 10C92-30 96-92 46-92C20-92 20-78 0-78C-20-78-20-92-46-92Z","M-46-50A46 46 0 1 0-2-10H34V34H64V-10H98V-40H-2A46 46 0 0 0-46-50ZM-46-22A18 18 0 1 1-46 14A18 18 0 1 1-46-22Z","M-92-8 0-92H92V0L0 92ZM50-68A18 18 0 1 0 50-32A18 18 0 1 0 50-68Z","M-94-80H-54V84H-94ZM-34-80H6V84H-34ZM30-72 66-86 100 64 64 78Z","M-22-96H22V-54H-22ZM-22-34H22V96H-22Z","M-94 4-62-30-26 8 62-82 96-48-26 76Z"].filter(here);
const ruler=$("#ruler"),TK=secs.length*6;
ruler.innerHTML=Array.from({length:TK-1},(_,i)=>`<u${(i+1)%6?"":' class="l"'} style="top:${(i+1)/TK*100}%"></u>`).join("")+secs.map((s,i)=>`<button type="button" data-to="${s.id}"><svg viewBox="-110 -110 220 220" aria-hidden="true"><path fill-rule="evenodd" d="${EMB[i]}"/></svg><span class="sr">${s.id}</span></button>`).join("")+"<b></b>";
const marks=[...ruler.querySelectorAll("button")],at2=ruler.querySelector("b");let KN=[];
/* every scene is one length on the ruler. its emblem appears when the dot opens the next one */
function knots(){const end=S.at(-1).top+S.at(-1).rev+S.at(-1).len;KN=[0,...S.slice(1).map(s=>s.top),end-2];marks.forEach((m,i)=>m.style.top=((i+1)/secs.length*100-3.4)+"%")}
function gauge(){let n=0;while(n<secs.length-1&&y>=KN[n+1])n++;const v=n+seg(y,KN[n],KN[n+1]);at2.style.top=v/secs.length*100+"%";marks.forEach((m,i)=>m.classList.toggle("got",m.classList.contains("got")||v>=i+.999))}
function tick(t){
  const target=scrollY;y+=(target-y)*.16;y=cl(y,target-H*.3,target+H*.3);if(Math.abs(target-y)<.4)y=target;
  if(intro<1){if(!t0)t0=t;intro=cl((t-t0)/1300)}
  const key=y.toFixed(1)+intro.toFixed(3);if(key!==lastKey){lastKey=key;draw();gauge()}
  requestAnimationFrame(tick)}
function refresh(){measure();knots();fit($("#now"));lastKey="";if(still)settle();else draw()}
function settle(){const w=[0,.79,.8,1,1,0,1,1].filter(here);plays.forEach((f,i)=>f(w[i],D(0,0,1)));$("#wm .mk").style.transform="none"}
const goTo=id=>{const i=secs.findIndex(s=>s.id===id);if(i<0)return;
  const e=S[i],to=still?e.top:i===0?0:e.top+e.rev+e.len*({about:.45,contact:1}[id]??.03);scrollTo({top:to,behavior:"instant"});y=to};

document.addEventListener("click",e=>{const a=e.target.closest("[data-to]");if(a){e.preventDefault();goTo(a.dataset.to);menu(false)}});
const menu=o=>{$("#links").classList.toggle("open",o);$("#mb").setAttribute("aria-expanded",o)};
$("#mb").onclick=()=>menu(!$("#links").classList.contains("open"));
addEventListener("keydown",e=>{if(e.key==="Escape")menu(false)});
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
$("#lb").onclick=()=>{const l=root.lang==="ar"?"en":"ar";root.lang=l;root.dir=l==="ar"?"rtl":"ltr";save("rd-lang",l);refresh()};
$("#tb").onclick=()=>{const t=root.dataset.theme==="dark"?"light":"dark";root.dataset.theme=t;save("rd-theme",t)};
let lw=0,lh=0;const ro=new ResizeObserver(()=>{const w=root.clientWidth,h=stages[0].clientHeight;if(w!==lw||h!==lh){lw=w;lh=h;refresh()}});
refresh();ro.observe(stages[0]);
(document.fonts?.ready||Promise.resolve()).then(()=>{refresh();if(location.hash.length>1)goTo(location.hash.slice(1));if(!still)requestAnimationFrame(tick)});
addEventListener("load",refresh);
}
