// Folds the double-heart map into a globe.
// Each heart is drawn in polar coordinates round its pole: distance c, longitude l.
// On a sphere of curvature k, parallel c has circumference 2*pi*sin(k*c)/k. Giving each
// parallel its true length means angle = l*sin(c)*k/sin(k*c). At k=0 that is Finé's
// heart (Werner) projection, at k=1 it is the globe, and area stays true in between.
const $=id=>document.getElementById(id),cv=$('globe'),box=$('globebox'),PI=Math.PI,H=PI/2,S=427/H,L0=48;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),step=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const VS=`#version 300 es
in vec3 a;uniform float k,asp,D;uniform mat3 M;out vec3 v,n;
void main(){v=a;vec3 P;
if(a.x==0.){P=vec3(a.yz,0.);n=vec3(0,0,1);}
else{float s=a.x,c=a.y,A=k*1.5707963,q=k*c,t=a.z*sin(c)*k/sin(q);
vec3 p=vec3(-s*sin(A),0,cos(A)),e=vec3(s*cos(A),0,sin(A));
vec3 u=cos(q)*p+sin(q)*(cos(t)*e+sin(t)*vec3(0,1,0));P=(u-vec3(0,0,1))/k+vec3(0,0,k);n=M*u;}
P=M*P;v=a;float f=1./.24933;gl_Position=vec4(P.x*f/asp,P.y*f,(-(P.z-D)-.2)*1.002-.2,D-P.z);}`;
const FS=`#version 300 es
precision highp float;in vec3 v,n;out vec4 o;uniform sampler2D T0,T1,T2;uniform float k,m,page,S;
const vec2 Z=vec2(1500,1038);
vec2 at(float f){float c=v.y*f,t=v.z*f*sin(c)/c;return vec2((v.x>0.?325.:1175.)+v.x*S*c*cos(t),510.-S*c*sin(t))/Z;}
void main(){
if(v.x==0.){vec2 px=vec2(750.+v.y*S,510.-v.z*S);
 for(int i=0;i<2;i++){float s=i==0?1.:-1.;vec2 d=vec2((px.x-(i==0?325.:1175.))*s,px.y-510.)/S;float r=length(d);
  if(r<1.5708&&abs(atan(d.y,d.x))*r<3.14159*sin(r)){o=vec4(.09,.063,.031,1)*page;return;}}
 vec3 c=mix(texture(T0,px/Z).rgb,texture(T1,px/Z).rgb,m);o=vec4(c*page,page);return;}
vec2 uv=at(.994),fine=at(.999); // trim the printed border lines at the seams
vec3 now=mix(texture(T0,uv).rgb,texture(T2,fine).rgb,smoothstep(.02,.3,k));
vec3 col=mix(now,texture(T1,uv).rgb,m);
vec3 N=normalize(n);
if(!gl_FrontFacing)col=vec3(.60,.50,.33)*(.55+.3*abs(N.z));
else{float d=max(dot(N,normalize(vec3(-.45,.5,.8))),0.);float rim=pow(1.-max(N.z,0.),3.);
 col*=mix(1.,.6+.52*d-.25*rim,smoothstep(0.,.8,k));}
o=vec4(col,1);}`;
const LB=[['ASIA',92,50,1.5],['EUROPE',22,50,1.1],['AFRICA',19,8,1.5],['NORTH\nAMERICA',-101,45,1.3],['SOUTH\nAMERICA',-59,-12,1.3],['AUSTRALIA',134,-25,1.3],['ANTARCTICA',75,-79,1.2],
['Pacific Ocean',-150,5,1.4,1],['Pacific Ocean',168,22,1.2,1],['Atlantic Ocean',-40,30,1.2,1],['South Atlantic',-14,-28,1.1,1],['Indian Ocean',79,-20,1.4,1],['Southern Ocean',45,-60,1,1],['Arctic Ocean',-170,83,.9,1],
['Greenland',-41,73,.85],['Canada',-108,59,.85],['Russia',100,63,.9],['China',104,34,.85],['India',79,21,.85],['Brazil',-48,-4,.8],['New Zealand',163,-44,.8,1],['Madagascar',54,-23,.75,1]];

const gl=cv.getContext('webgl2',{antialias:true,premultipliedAlpha:true});
if(!gl)fail();else init();
function fail(){box.classList.add('still');$('gctl').hidden=true}

function init(){
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
const U={};for(const n of ['k','asp','D','M','T0','T1','T2','m','page','S'])U[n]=gl.getUniformLocation(pr,n);
// mesh: two hemispheres, then the printed page
const V=[],I=[],NC=72,NL=180;
for(const s of [1,-1]){const b=V.length/3;for(let i=0;i<=NC;i++)for(let j=0;j<=NL;j++)V.push(s,1e-3+(H-1e-3)*i/NC,-PI+2*PI*j/NL);
 for(let i=0;i<NC;i++)for(let j=0;j<NL;j++){const q=b+i*(NL+1)+j,r=q+NL+1;s>0?I.push(q,r,q+1,q+1,r,r+1):I.push(q,q+1,r,q+1,r+1,r)}}
const pg=I.length,b=V.length/3,x0=-750/S,x1=750/S,y0=-528/S,y1=510/S;V.push(0,x0,y0,0,x1,y0,0,x0,y1,0,x1,y1);I.push(b,b+1,b+2,b+2,b+1,b+3);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);
const at=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,3,gl.FLOAT,false,0,0);
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.uniform1f(U.S,S);
const small=Math.min(screen.width,screen.height)<700||gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096,ani=gl.getExtension('EXT_texture_filter_anisotropic');
async function tex(i,src){const im=new Image();im.src=src;await im.decode();let d=im;
 if(small&&im.naturalWidth>2048){d=document.createElement('canvas');d.width=2048;d.height=Math.round(2048*im.naturalHeight/im.naturalWidth);d.getContext('2d').drawImage(im,0,0,d.width,d.height)}
 gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 if(ani)gl.texParameterf(gl.TEXTURE_2D,ani.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.uniform1i(U['T'+i],i)}

const pos=(s,c,l,k)=>{const A=k*H,q=k*c,t=l*Math.sin(c)*k/Math.sin(q),ct=Math.cos(t)*Math.sin(q),cq=Math.cos(q);
 return[(-s*Math.sin(A)*cq+s*Math.cos(A)*ct)/k,Math.sin(t)*Math.sin(q)/k,(Math.cos(A)*cq+Math.sin(A)*ct-1)/k+k]};
const probe=[];for(const s of [1,-1])for(let i=0;i<=8;i++)for(let j=0;j<=24;j++)probe.push([s,.001+(H-.001)*i/8,-PI+PI*j/12]);
const rot=(M,p)=>[0,1,2].map(i=>M[i]*p[0]+M[i+3]*p[1]+M[i+6]*p[2]);
const labels=LB.map(([t,lon,lat,z,sea])=>{const e=document.createElement('span');e.textContent=t;e.style.setProperty('--z',z);if(sea)e.className='sea';$('glabels').append(e);
 const s=lat<0?-1:1;return{e,p:pos(s,H-Math.abs(lat)*PI/180,((lon-L0+540)%360-180)*PI/180,1)}});

// state: what is shown (d) eases towards what is wanted (w)
const w={k:0,m:0,spin:0,tilt:0},d={...w};let playing=false,visible=false,ready=false,T=0,last=0,dirty=true;
const LEN=48;
function timeline(t){w.k=step(2,9,t)-step(37,44,t);
 const u=clamp((t-8.5)/28.5,0,1),e=.06,r=u<e?u*u/(2*e):u>1-e?1-e-(1-u)*(1-u)/(2*e):u-e/2;w.spin=4*PI*r/(1-e);
 w.m=step(21,24,t)-step(45.5,47.5,t);w.tilt=mix(.3,-.55,step(21,26,t))*w.k}
function draw(){const W=cv.clientWidth,h=cv.clientHeight,dp=Math.min(devicePixelRatio||1,2);
 if(cv.width!==Math.round(W*dp)||cv.height!==Math.round(h*dp)){cv.width=Math.round(W*dp);cv.height=Math.round(h*dp)}
 const k=Math.max(d.k,.002),asp=W/h,f=.24933,g=step(.72,1,k);
 let sp=d.spin%(2*PI);if(sp>PI)sp-=2*PI;if(sp<-PI)sp+=2*PI;sp*=g;
 const a=-H*step(.25,.95,k),ti=d.tilt*g,[ca,sa,cs,ss,c,s]=[Math.cos(a),Math.sin(a),Math.cos(sp),Math.sin(sp),Math.cos(ti),Math.sin(ti)];
 // columns of tilt * roll * spin
 const col=(x,y,z)=>{const y1=y*cs+z*ss,z1=-y*ss+z*cs,X=x*ca-y1*sa,Y=x*sa+y1*ca;return[X,Y*c-z1*s,Y*s+z1*c]};
 const M=[...col(1,0,0),...col(0,1,0),...col(0,0,1)];
 let need=0;for(const q of probe){const p=rot(M,pos(...q,k));need=Math.max(need,p[2]+Math.max(Math.abs(p[0])/(f*asp),Math.abs(p[1])/f)*1.03)}
 const flat=Math.max(750/S/(f*asp),528/S/f),full=1.1/Math.sin(Math.atan(f*Math.min(1,asp))),D=mix(mix(flat,need,step(0,.3,k)),full,step(.85,1,k));
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform1f(U.k,k);gl.uniform1f(U.asp,asp);gl.uniform1f(U.D,D);gl.uniformMatrix3fv(U.M,false,M);gl.uniform1f(U.m,d.m);
 const page=1-step(.03,.22,k);gl.uniform1f(U.page,page);
 if(page>0){gl.disable(gl.DEPTH_TEST);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,pg*2)}
 gl.enable(gl.DEPTH_TEST);gl.drawElements(gl.TRIANGLES,pg,gl.UNSIGNED_SHORT,0);
 const on=step(.95,1,k)*(1-step(.1,.6,d.m)),px=h/2/f;
 for(const l of labels){const p=rot(M,l.p),o=on*step(.42,.68,p[2]);l.e.style.opacity=o.toFixed(2);
  if(o)l.e.style.transform=`translate(${(W/2+p[0]*px/(D-p[2])).toFixed(1)}px,${(h/2-p[1]*px/(D-p[2])).toFixed(1)}px) translate(-50%,-50%)`}
 $('fold').value=Math.round(d.k*100)}
function ui(){$('gplay').textContent=playing?'Pause':'Play';$('gnow').setAttribute('aria-pressed',w.m<.5);$('gold').setAttribute('aria-pressed',w.m>=.5)}
let shown=-1;
function frame(now){if(!visible||!ready){last=0;return}
 requestAnimationFrame(frame);const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
 if(playing){T=(T+dt)%LEN;timeline(T)}
 const e=1-Math.exp(-dt*9);let mv=0;
 for(const x of ['k','m','tilt']){const g=(w[x]-d[x])*e;d[x]+=g;mv+=Math.abs(g)}
 {let g=(w.spin-d.spin)%(2*PI);if(g>PI)g-=2*PI;if(g<-PI)g+=2*PI;g*=e;d.spin+=g;mv+=Math.abs(g)}
 const mode=(w.m>=.5?2:0)+playing;if(mode!==shown){shown=mode;ui()}
 if(playing||mv>1e-5||dirty){dirty=false;draw()}}
const stop=()=>{playing=false};
$('gplay').onclick=()=>{playing=!playing};
$('fold').oninput=e=>{const v=e.target.value/100;stop();w.k=d.k=v;if(!w.tilt)w.tilt=.3;dirty=true};
$('gnow').onclick=()=>{stop();w.m=0};$('gold').onclick=()=>{stop();w.m=1};
const turn=(x,y)=>{stop();if(w.k<1){w.k=1;if(!w.tilt)w.tilt=.3}w.spin+=x;w.tilt=clamp(w.tilt+y,-1.4,1.4)};
let px=null;cv.onpointerdown=e=>{px=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!px)return;const q=2.4/cv.clientHeight;turn((e.clientX-px[0])*q,(e.clientY-px[1])*q);px=[e.clientX,e.clientY]};
cv.onpointerup=cv.onpointercancel=()=>{px=null};
cv.onkeydown=e=>{const t={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key];if(t){e.preventDefault();turn(...t)}};
cv.addEventListener('webglcontextlost',()=>{ready=false;fail()});
new ResizeObserver(()=>{dirty=true}).observe(cv);
let asked=false;
new IntersectionObserver(async es=>{visible=es.at(-1).isIntersecting;
 if(visible&&!asked){asked=true;try{await Promise.all([tex(0,'hearts.jpg'),tex(1,'original-1531.webp'),tex(2,'globe-today.jpg')]);ready=true;box.classList.add('ready');
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){w.k=d.k=1;w.tilt=d.tilt=.3}else playing=true;dirty=true}catch(e){console.error(e);fail();return}}
 if(visible&&ready&&!last)requestAnimationFrame(frame)},{rootMargin:'80px'}).observe(cv);
}
