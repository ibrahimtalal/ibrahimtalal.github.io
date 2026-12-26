"use strict";
/* One room, one sculpture. The sculpture is the intersection of two extruded outlines,
   so it reads as one shape from the front and as another from the side. Drawn by ray marching. */
const Scene=(()=>{
const N=192,DOM=3,NAMES=Object.keys(SHAPES),LAYER=Object.fromEntries(NAMES.map((n,i)=>[n,i]));

/* exact signed distance to an outline, on an N×N grid */
function field(loops,N,DOM){
  const segs=[],out=new Float32Array(N*N);let o=0;
  for(const l of loops)for(let i=0;i<l.length;i+=2){const j=(i+2)%l.length;segs.push(l[i]/1e4,l[i+1]/1e4,l[j]/1e4,l[j+1]/1e4)}
  const S=new Float32Array(segs),n=S.length;
  for(let y=0;y<N;y++){const py=((y+.5)/N-.5)*DOM;
    for(let x=0;x<N;x++){const px=((x+.5)/N-.5)*DOM;let d=1e9,inside=false;
      for(let k=0;k<n;k+=4){const ax=S[k],ay=S[k+1],ex=S[k+2]-ax,ey=S[k+3]-ay,wx=px-ax,wy=py-ay;
        let t=(wx*ex+wy*ey)/(ex*ex+ey*ey);t=t<0?0:t>1?1:t;const dx=wx-ex*t,dy=wy-ey*t,q=dx*dx+dy*dy;if(q<d)d=q;
        if((ay>py)!==(S[k+3]>py)&&px<ex*(py-ay)/ey+ax)inside=!inside}
      out[o++]=inside?-Math.sqrt(d):Math.sqrt(d)}}
  return out;
}

const VS=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DArray;
out vec4 frag;
uniform sampler2DArray S;
uniform vec2 R,off,flip,light,la,lb,key;uniform vec3 ro;uniform mat3 cam;uniform float foc,T,mx,rot,soft,shK,amb,pool,hq,obj,glint; /* la, lb: front and side outline now and next; key: lamp facing each wall */
uniform vec3 wall,c1,c2,c3;uniform vec4 mat; /* metal, glass, bands, iridescence */
const float W=2.35,F=1.5,r=.05;
float smax(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
bool fine=false; /* hardware filtering is too coarse for mirror-flat normals, so blend by hand there */
float s2(vec2 p,float l){vec2 u=p/${DOM}.+.5;if(!fine)return texture(S,vec3(u,l)).r;
  vec2 g=clamp(u*${N}.-.5,vec2(0.),vec2(${N}.-1.001)),i=floor(g),f=g-i;ivec3 k=ivec3(ivec2(i),int(l+.5));
  return mix(mix(texelFetch(S,k,0).r,texelFetch(S,k+ivec3(1,0,0),0).r,f.x),mix(texelFetch(S,k+ivec3(0,1,0),0).r,texelFetch(S,k+ivec3(1,1,0),0).r,f.x),f.y);}
float sa(vec2 p){float a=s2(vec2(p.x*flip.x,p.y),la.x);return mx>0.?mix(a,s2(vec2(p.x*flip.y,p.y),lb.x),mx):a;}
float sb(vec2 p){float a=s2(p,la.y);return mx>0.?mix(a,s2(p,lb.y),mx):a;}
float map(vec3 p){
  float melt=4.*mx*(1.-mx);
  if(melt>0.||rot!=0.){float a=p.y*melt*1.1+rot;p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;}
  float d=smax(sa(p.xy),sb(vec2(-p.z,p.y)),.05+.25*melt)-r;
  if(melt>0.)d+=melt*.055*(sin(p.x*6.+T*1.3)*sin(p.y*5.-T)*sin(p.z*6.+T*.7));
  return d;}
float crease=1.;
vec3 nrm(vec3 p){vec2 e=vec2(.02,-.02);fine=true;vec3 n=e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx);fine=false;crease=smoothstep(.45,.85,length(n)/.0016);return normalize(n);}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float rect(vec2 p,vec2 b,float s){vec2 d=abs(p)-b;return 1.-smoothstep(0.,s,max(d.x,d.y));}

/* the open side of the room: soft boxes on two planes */
vec3 lamps(vec3 o,vec3 d){
  float G=1.1+pool*.32;vec3 c=wall*(.2*min(amb*5.,1.)+.35*amb)*(.75+.5*d.y)+(key.x+key.y)*.5*G*.10*smoothstep(-.5,1.,d.y);
  for(int i=0;i<2;i++){
    float dz=i==0?d.z:d.x,oz=i==0?o.z:o.x;if(dz<.04)continue;
    float k=(4.-oz)/dz;vec2 u=i==0?o.xy+d.xy*k:vec2(-o.z-d.z*k,o.y+d.y*k);
    float fade=smoothstep(.04,.25,dz),L=G*(i==0?key.x:key.y);
    c+=fade*L*(.62*rect(u-vec2(.3,1.5),vec2(1.5,.45),1.5)+1.2*rect(u-vec2(-2.9,.8),vec2(.35,1.9),.4)+.9*rect(u-vec2(3.6,.4),vec2(.2,2.2),.2));
  }
  return c;}
/* a wall catches the light and the outline the sculpture blocks */
vec3 wallc(vec2 u,float side,bool A,float h){
  vec2 q=u*.94+light;
  float sd=(A?sa(q):sb(q))-r,sh=smoothstep(-soft,soft*1.25,sd);
  vec2 g=(u-vec2(.15,.1))*vec2(.36,.46);float pl=exp(-dot(g,g)*1.7),lamp=A?key.x:key.y;
  float ao=mix(.55,1.,smoothstep(0.,1.5,side))*mix(.62,1.,smoothstep(0.,1.3,h));
  vec3 lit=wall*(amb+pl*pool*lamp)*ao;
  vec3 dark=mix(lit*wall*.25+lit*.12,mix(lit*.3,c1*c1*(.25+pl*lamp*1.3),.85),mat.y);
  return mix(mix(lit,dark,shK),lit,sh);}
vec3 seen(vec3 o,vec3 d){
  float t=1e5;int w=0;float k;
  if(d.z<0.){k=(-W-o.z)/d.z;if(k>0.){t=k;w=1;}}
  if(d.x<0.){k=(-W-o.x)/d.x;if(k>0.&&k<t){t=k;w=2;}}
  if(d.y<0.){k=(-F-o.y)/d.y;if(k>0.&&k<t){t=k;w=3;}}
  if(w==0)return lamps(o,d);
  vec3 q=o+d*t;
  if(w==1)return wallc(q.xy,q.x+W,true,q.y+F);
  if(w==2)return wallc(vec2(-q.z,q.y),q.z+W,false,q.y+F);
  float g=exp(-dot(q.xz,q.xz)*.12);
  return wall*(amb*.75+g*pool*(key.x+key.y)*.275)*mix(.5,1.,smoothstep(0.,1.4,min(q.x,q.z)+W));}
/* in reflections the walls stop where the lamps begin */
vec3 room(vec3 o,vec3 d){
  float t=1e5;if(d.z<0.)t=min(t,(-W-o.z)/d.z);if(d.x<0.)t=min(t,(-W-o.x)/d.x);if(d.y<0.)t=min(t,(-F-o.y)/d.y);
  if(t>9e4)return lamps(o,d);
  vec3 q=o+d*t;float k=smoothstep(1.6,4.6,max(q.x,q.z));
  return k>=1.?lamps(o,d):k<=0.?seen(o,d):mix(seen(o,d),lamps(o,d),k);}

vec3 shade(vec3 p,vec3 d){
  vec3 n=nrm(p),v=-d,f=reflect(d,n);float nv=clamp(dot(n,v),0.,1.);
  float ao=clamp(.35+map(p+n*.12)*3.2+map(p+n*.3)*1.1,0.,1.);
  float so=smoothstep(-.02,.22,map(p+f*.25))*.75+.25;
  /* marble: gold and grey veins run through the solid, so every cut shows them */
  vec3 base=c1;float au=0.;
  if(mat.z>0.){vec3 q=p*vec3(1.,.8,1.)+vec3(p.y*.5,0.,p.y*.35);vec3 wq=q*1.05+1.1*vec3(ns(q*1.7+2.),ns(q*1.7+7.),ns(q*1.7+13.));
    float v=abs(ns(wq*1.25+5.)-.5),v2=abs(ns(wq*2.9+11.)-.5),g=ns(wq*1.6);
    au=(1.-smoothstep(.004,.030,v))*smoothstep(.25,.5,g)*mat.z;
    base=mix(c1,mix(c1,c3,.62*(1.-smoothstep(0.,.16,v))*smoothstep(.2,.6,g)+.42*(1.-smoothstep(0.,.05,v2))*smoothstep(.45,.7,g)),mat.z);
    base=mix(base,c2,au);}
  vec3 l1=normalize(vec3(-.45,.75,1.)),l2=normalize(vec3(1.,.65,-.4));
  float df=max(dot(n,l1),0.)*.85*key.x+max(dot(n,l2),0.)*.7*key.y,lamp=1.;
  vec3 dif=base*(df*lamp*.95+amb*.55+.10+wall*(.5+.5*n.y)*.35)*ao;
  vec3 env=min(room(p+n*.02,f),2.2)*so*mix(.25,1.,crease);float lu=dot(env,vec3(.3,.6,.1));
  float fr=.045+.955*pow(1.-nv,5.);
  vec3 col=dif+env*fr*1.3+au*c2*(lu*1.6+.05);
  if(mat.x>0.){vec3 F0=mix(base,vec3(1.),pow(1.-nv,5.));vec3 em=mix(env,vec3(lu*1.3),.86);em=em*em*.55+em*.95;em*=.55+.95*smoothstep(-1.1,1.1,p.y+n.y*.7);col=mix(col,(em*(1.25+.95*pool)+.02*lamp)*F0*mix(.45,1.,ao)+dif*(.08+.3*pool),mat.x);}
  if(mat.y>0.){
    vec3 rr=refract(d,n,1./1.45);float th=.0;for(int i=0;i<7;i++){th+=max(-map(p+rr*(.08+float(i)*.17)),0.);}
    vec3 back=room(p+rr*1.2,normalize(mix(rr,d,.35)));
    float bl=dot(back,vec3(.35,.5,.15));
    vec3 gl=c1*(bl*2.4*exp(-th*.8)+.16+.34*df*lamp)+c2*pow(1.-nv,2.)*(.25+bl*1.4)+vec3(lu)*(fr*1.5+.05);
    col=mix(col,gl,mat.y);}
  if(mat.w>0.){vec3 ir=.5+.5*cos(6.283*(nv*1.1+p.y*.22+p.x*.1+vec3(.02,.36,.68)));col+=mat.w*(ir*(lu*1.5+.07)*pow(1.-nv,1.2)+vec3(lu)*.6);}
  /* a sheen that sweeps across */
  float gl=dot(p,vec3(.55,.75,-.55))-glint;col+=(base*1.6+.5)*exp(-gl*gl*26.)*(.35+.65*nv)*step(abs(glint),2.);
  return col*obj;}

bool hitbox(vec3 o,vec3 d,out float a,out float b){vec3 i=1./d,h=vec3(1.12,1.14,1.12),t0=(-h-o)*i,t1=(h-o)*i,mn=min(t0,t1),mxx=max(t0,t1);
  a=max(max(max(mn.x,mn.y),mn.z),0.);b=min(min(mxx.x,mxx.y),mxx.z);return b>a;}

void main(){
  vec2 uv=(gl_FragCoord.xy*2.-R)/R.y-off;
  vec3 d=cam*normalize(vec3(uv,-foc));
  vec3 c=seen(ro,d);float a,b;
  float tf=d.y<0.?(-F-ro.y)/d.y:1e5;vec3 q=ro+d*tf;
  bool onFloor=d.y<0.&&q.x>-W&&q.z>-W;
  if(onFloor){ /* polished floor */
    vec3 f=vec3(d.x,-d.y,d.z);float fr=.06+.6*pow(1.-abs(d.y),4.);
    vec3 m=seen(q,f);
    if(hq>0.&&hitbox(q,f,a,b)){float t=a;for(int i=0;i<44;i++){float h=map(q+f*t);if(h<.004){m=mix(m,shade(q+f*t,f),hq);break;}t+=max(h*.85,.008);if(t>b)break;}}
    float sh=smoothstep(-.1,.9,max(sa(vec2(q.x,-.9)),sb(vec2(-q.z,-.9))));
    c=mix(c*mix(1.,.45+.55*sh,min(shK*1.2,1.)),m,fr);
  }
  if(hitbox(ro,d,a,b)){
    float t=a,md=1e5,mt=a,px=2.2/(R.y*foc);bool hit=false;
    for(int i=0;i<96;i++){float h=map(ro+d*t);if(h<.0012){hit=true;break;}
      float e=h/t;if(e<md){md=e;mt=t;}t+=max(h*.86,.0025);if(t>b)break;}
    if(hit)c=shade(ro+d*t,d);
    else if(md<px)c=mix(shade(ro+d*mt,d),c,smoothstep(0.,1.,md/px));
  }
  c=c/(1.+max(c-.75,0.)*.55);
  c=pow(max(c,0.),vec3(.4545));
  c+=(hash(gl_FragCoord.xy+fract(T)*61.)-.5)/150.;
  frag=vec4(c,1.);
}`;

function create(cv){
  const gl=cv.getContext("webgl2",{antialias:false,alpha:false,powerPreference:"high-performance"});
  if(!gl)return null;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));return o};
  let P;
  try{P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.bindAttribLocation(P,0,"p");gl.linkProgram(P);
    if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P))}catch(e){console.warn(e.message);return null}
  gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,gl.createTexture());
  gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.R16F,N,N,NAMES.length,0,gl.RED,gl.FLOAT,null);
  const put=(i,d)=>gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,i,N,N,1,gl.RED,gl.FLOAT,d);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D_ARRAY,k,v);
  const U={};for(let i=0,n=gl.getProgramParameter(P,gl.ACTIVE_UNIFORMS);i<n;i++){const u=gl.getActiveUniform(P,i);U[u.name]=[gl.getUniformLocation(P,u.name),u.type]}
  gl.uniform1i(U.S[0],0);
  /* the first sculpture is computed at once, the rest in a worker so the page never stalls */
  const now=2,rest=NAMES.slice(now),slowly=(k=0)=>{if(k<rest.length){put(now+k,field(SHAPES[rest[k]],N,DOM));setTimeout(slowly,0,k+1)}else done()};
  let done;const ready=new Promise(r=>done=r);
  for(let i=0;i<now;i++)put(i,field(SHAPES[NAMES[i]],N,DOM));
  try{const w=new Worker(URL.createObjectURL(new Blob([`${field};onmessage=e=>{const[s,N,D]=e.data;s.forEach((l,k)=>{const f=field(l,N,D);postMessage([k,f],[f.buffer])})}`],{type:"text/javascript"})));let n=0,ok=false;
    w.onmessage=e=>{ok=true;put(now+e.data[0],e.data[1]);if(++n===rest.length){w.terminate();done()}};w.onerror=()=>{if(!ok){ok=true;slowly()}};
    w.postMessage([rest.map(k=>SHAPES[k]),N,DOM])}catch(e){slowly()}
  const set=(n,v)=>{const u=U[n];if(!u)return;const l=u[0];
    if(u[1]===gl.FLOAT)gl.uniform1f(l,v);else if(u[1]===gl.FLOAT_VEC2)gl.uniform2fv(l,v);else if(u[1]===gl.FLOAT_VEC3)gl.uniform3fv(l,v);else if(u[1]===gl.FLOAT_VEC4)gl.uniform4fv(l,v);else gl.uniformMatrix3fv(l,false,v)};
  return{gl,ready,
    draw(u){gl.viewport(0,0,cv.width,cv.height);for(const k in u)set(k,u[k]);gl.drawArrays(gl.TRIANGLES,0,3)}}
}
return{create,LAYER};
})();
