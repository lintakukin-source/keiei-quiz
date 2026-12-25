const LOWFX=/Android|SamsungBrowser/i.test(navigator.userAgent)||(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4
if(LOWFX)document.documentElement.classList.add('lowfx')
const PIXEL_RATIO=Math.min(window.devicePixelRatio||1,LOWFX?1.5:2)

const el=id=>document.getElementById(id)
const icons={
home:'<circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="12.5" ry="3.2" transform="rotate(-32 12 12)"/>',
rank:'<path d="M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v5m-5 1h10"/>',
me:'<circle cx="12" cy="7" r="5"/><path d="M3 22a9 9 0 0 1 18 0z"/>',
mark:'<path d="M5 3h14v19l-7-5-7 5z"/>',
news:'<path d="M3 9h5l12-5v16L8 15H3zM7 15l2 6h4l-2-5"/>'
}
const icon=k=>'<svg viewBox="0 0 24 24">'+icons[k]+'</svg>'
el('logo').innerHTML=icon('home')
el('news').insertAdjacentHTML('afterbegin',icon('news'))
for(let i=0;i<180;i++){let dot=document.createElement('i');dot.textContent=i%19?'·':'✦';dot.style.cssText='left:'+Math.random()*98+'%;top:'+Math.random()*97+'%;opacity:'+(Math.random()*.75+.2)+';font-size:'+(Math.random()*10+5)+'px';el('sky').append(dot)}
if(window===parent||!parent.spaceAPI)location.replace('./')
const bridge=parent.spaceAPI,visitor=bridge.id==='guest',previewDemo=bridge.id==='preview-demo'
window.bridge=bridge;window.visitor=visitor
const storeHere=visitor?sessionStorage:localStorage
window.storage={getItem(k){return storeHere.getItem(k+'@'+bridge.id)},setItem(k,v){storeHere.setItem(k+'@'+bridge.id,v)}}
const navs={home:'宇宙',rank:'排行榜',me:'我的'}
el('nav').innerHTML=Object.entries(navs).map(([k,n])=>`<button id="nav-${k}" onclick="go('${k}')">${icon(k)}${n}</button>`).join('')
/* ===== 适配音效：飞行/点击/登山，WebAudio 合成，与 BGM 共用 AudioContext 不冲突 ===== */
let sfxGain=null,lastTickAt=0
function sfxCtx(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;window.__bgmAC=window.__bgmAC||new AC();const ac=window.__bgmAC;if(!sfxGain){sfxGain=ac.createGain();sfxGain.gain.value=.9;sfxGain.connect(ac.destination)}if(ac.state!=='running'){const r=ac.resume();if(r&&r.catch)r.catch(()=>{})}return ac}catch(e){return null}}
function sfxTone(f0,f1,delay,dur,type,vol){const ac=sfxCtx();if(!ac)return;const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(sfxGain);o.start(t);o.stop(t+dur+.05)}
function sfxFly(kind){const ac=sfxCtx();if(!ac)return;const t=ac.currentTime,dur=reduced?.35:1.95,hi=kind==='random'?1.25:1
 const len=Math.floor(ac.sampleRate*dur),buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);let lp=0
 for(let i=0;i<len;i++){lp=lp*.82+(Math.random()*2-1)*.18;d[i]=lp*2.2}
 const src=ac.createBufferSource();src.buffer=buf
 const bp=ac.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.1
 bp.frequency.setValueAtTime(280*hi,t);bp.frequency.exponentialRampToValueAtTime(2600*hi,t+dur*.62);bp.frequency.exponentialRampToValueAtTime(520*hi,t+dur)
 const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+dur*.45);g.gain.linearRampToValueAtTime(.11,t+dur*.75);g.gain.exponentialRampToValueAtTime(.0001,t+dur)
 src.connect(bp);bp.connect(g);g.connect(sfxGain);src.start(t);src.stop(t+dur)
 sfxTone(170*hi,760*hi,0,dur*.8,'sine',.028)
 if(!reduced){sfxTone(880,880,1.72,.5,'sine',.045);sfxTone(1318.5,1318.5,1.86,.65,'sine',.04)}}
function sfxTick(){const now=performance.now();if(now-lastTickAt<90)return;lastTickAt=now;sfxTone(660,520,0,.07,'sine',.04)}
function sfxSummit(){[523.3,659.3,784].forEach((f,i)=>sfxTone(f,f,i*.09,.55,'triangle',.055))}
function sfxLamp(){[880,1174.7,1568].forEach((f,i)=>sfxTone(f,f,i*.11,.7,'sine',.06));sfxTone(2093,2093,.34,.9,'sine',.035)}
/* 点灯庆祝统一入口：学/背完保存(refresh)与云同步(__applyCloudSync)后都查，
   新点亮才铃音+全局toast一次；旧版只在登山页动画结束查，连续学习不进登山页就永不触发 */
const lampToastQueue=[];let lampToastBusy=false
function showLampToast(i,L){
 const run=()=>{
  if(!lampToastQueue.length){lampToastBusy=false;return}
  lampToastBusy=true;const [pi,lit]=lampToastQueue.shift()
  sfxLamp()
  let toast=document.getElementById('lampToastGlobal')
  if(!toast){toast=document.createElement('div');toast.id='lampToastGlobal';toast.className='lampToastGlobal';document.body.append(toast)}
  toast.style.background=lampPalette[pi].css;toast.style.boxShadow='0 6px 24px '+lampPalette[pi].css+',0 0 0 3px '+lampPalette[pi].light
  toast.textContent='💡 '+subjects[pi]+' 路灯点亮！　'+lit+' / '+routes[pi].lamps
  toast.hidden=false;toast.classList.remove('pop');void toast.offsetWidth;toast.classList.add('pop')
  clearTimeout(toast._t);toast._t=setTimeout(()=>{toast.hidden=true;run()},2600)
 }
 lampToastQueue.push([i,L]);if(!lampToastBusy)run()
}
function checkLampCelebration(){
 if(!routes.length||routes.some(r=>!r))return
 const patch={}
 routes.forEach((r,i)=>{
  let seen=0;try{seen=+storage.getItem('lamp-lit-'+i)||0}catch(e){}
  if(r.lit>seen){
   try{storage.setItem('lamp-lit-'+i,r.lit)}catch(e){}
   patch[i]=r.lit;showLampToast(i,r.lit)
  }
 })
 if(Object.keys(patch).length&&!visitor&&bridge.savePrefs)bridge.savePrefs({lampLit:patch})
}
function resumeSfx(){try{if(window.__bgmAC&&window.__bgmAC.state!=='running'){const r=window.__bgmAC.resume();if(r&&r.catch)r.catch(()=>{})}if(forest&&forest.resumeAudio)forest.resumeAudio()}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)resumeSfx()});
window.addEventListener('pageshow',resumeSfx);window.addEventListener('focus',resumeSfx);
document.addEventListener('pointerdown',e=>{resumeSfx();const b=e.target.closest&&e.target.closest('button');if(!b||b.disabled)return;if(b.id==='bgm'||b.classList.contains('station')||b.classList.contains('summit')||b.classList.contains('zone')||b.classList.contains('label'))return;sfxTick()},true)

setTimeout(()=>loadCloud(),0);setInterval(()=>loadCloud(),30000)
const subjects=['戦略','組織','市場','高階理論','発展理論','補足理論','文献・統計']
const peaks=[
['喜马拉雅',4,49,54,51,52,0,43,441,347],
['富士山',2,25,53,43,0,447,113,434,269],
['马特洪峰',3,75,52,36,0,897,42,427,347],
['乞力马扎罗',5,86,61,28,0,1334,146,438,224],
['阿尔卑斯',0,14,62,28,0,3,519,436,280],
['洛基山',1,60,65,35,0,447,516,437,286],
['泰山',6,35,68,34,0,894,521,435,282]]
const counts=[116,115,220,154,376,125,99],heights=[3158,3131,5989,4193,8848,3403,2695]
let forest,study,screenName='home',stats=[],last='',stack=[],mapping=new Map(),byCard=new Map(),paused=false
try{last=storage.getItem('planet-last')||''}catch{}
function lastCard(id){last=id;try{storage.setItem('planet-last',id)}catch{}if(!visitor&&bridge.savePrefs)bridge.savePrefs({last:id})}
const T=THREE,V=T.Vector3,pi=Math.PI,tau=pi*2,{sin,cos,abs,pow}=Math
let seed=89
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const vec=(a,b)=>new V(sin(a)*cos(b),sin(b),cos(a)*cos(b))
const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,side:T.DoubleSide})
material.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.032;')
const pebble=new T.SphereGeometry(1,7,5)
const sphere=new T.SphereGeometry(1,10,8),cube=new T.BoxGeometry(1,1,1)
function batch(){
 let pos=[],col=[],norm=[],ix=[]
 function put(g,c,x=0,y=0,z=0,w=1,h=w,d=w,rx=0,ry=0,rz=0){
 const m=new T.Matrix4().compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new V(w,h,d))
 m.premultiply(base)
 const n=new T.Matrix3().getNormalMatrix(m),v=new V(),off=pos.length/3,color=new T.Color(c),a=g.attributes
 for(let i=0;i<a.position.count;i++){
 v.fromBufferAttribute(a.position,i).applyMatrix4(m);pos.push(v.x,v.y,v.z)
 v.fromBufferAttribute(a.normal,i).applyMatrix3(n).normalize();norm.push(v.x,v.y,v.z)
 if(a.color)col.push(a.color.getX(i),a.color.getY(i),a.color.getZ(i));else col.push(color.r,color.g,color.b)
 }
 if(g.index)for(let j of g.index.array)ix.push(off+j);else for(let i=0;i<a.position.count;i++)ix.push(off+i)
 }
 const ball=(...a)=>put(sphere,...a),box=(...a)=>put(cube,...a)
 let base=new T.Matrix4()
 function anchor(a=0,b=0,r=0,yaw=0){
 base.makeRotationY(a).multiply(new T.Matrix4().makeRotationX(pi/2-b)).multiply(new T.Matrix4().makeRotationY(yaw)).setPosition(vec(a,b).multiplyScalar(r))
 }
 function finish(){
 const g=new T.BufferGeometry()
 for(const [k,ar] of Object.entries({position:pos,color:col,normal:norm}))g.setAttribute(k,new T.Float32BufferAttribute(ar,3))
 g.setIndex(ix);return new T.Mesh(g,material)}
 return {put,ball,box,anchor,finish}
}
function rgb(g,colors){g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g}
function relief(v,m){
 const {x,y,z}=v
 const f=.48*sin(6*x+2*y+z)*cos(4*y-3*z)+.24*cos(10*y+4*z)*sin(9*x-z)+.11*sin(20*x+9*y-7*z)+.053*cos(34*y+25*z)*sin(32*x)
 const river=abs(x-.25*sin(y*4+z*2)-.09*cos(10*y)-.09)
 return m?f*.55+.235:Math.min(f*.33+.29,river*1.75-.14)
}
function radius(v,m){return 1+Math.min(.062,relief(v,m)*.128)}
function terrain(m){
 const g=new T.IcosahedronGeometry(1,52),p=g.attributes.position,cs=[],v=new V()
 const stops=m?['#65d6be','#d1c195','#9fb566','#7ea260','#6b9967','#617c72']:['#69d6bf','#e9ce84','#bfd570','#92bd55','#6fa349','#568a4a']
 for(let i=0;i<p.count;i++){
 v.fromBufferAttribute(p,i).normalize()
 const f=relief(v,m),t=T.MathUtils.clamp(f*6.5+.64,0,4.999),j=Math.floor(t)
 let c=new T.Color(stops[j]).lerp(new T.Color(stops[j+1]),t-j)
 c.multiplyScalar(.97+.055*sin(72*v.x+32*v.z)*cos(66*v.y))
 cs.push(c.r,c.g,c.b);v.multiplyScalar(radius(v,m));p.setXYZ(i,v.x,v.y,v.z)
 }
 rgb(g,cs)
 const normals=g.attributes.normal
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(normals,i).lerp(new V().fromBufferAttribute(p,i),.52).normalize();normals.setXYZ(i,v.x,v.y,v.z)}
 return new T.Mesh(g,material)
}
const coords=[[1.68,-.21],[-1.45,-.44],[-1.15,.45],[1.11,.56],[-.14,1.16],[2.83,.42],[.56,-.82]]
const lampTotal=i=>Math.ceil(counts[i]/5)
/* 七峰路灯分色（按峰位置相邻配色，相邻峰色差大）：戦略金黄/組織浅粉白/市場竹绿/高階冰蓝/発展深红/補足橙/文献紫 */
const lampPalette=[
 {css:'#ffcf3f',deep:0xcc7a00,bulb:0xffe873,light:'#fff3c4'},
 {css:'#ffd7e6',deep:0xf2a9c4,bulb:0xfff0f6,light:'#fff7fa'},
 {css:'#57e389',deep:0x149a4c,bulb:0xa9f2c2,light:'#dcffe9'},
 {css:'#4fc3ff',deep:0x0d6fb8,bulb:0xa8e2ff,light:'#dcf3ff'},
 {css:'#c1121f',deep:0x7f0d16,bulb:0xe5383b,light:'#ffb3ab'},
 {css:'#ff8a1e',deep:0xc25a00,bulb:0xffc38a,light:'#ffe7d2'},
 {css:'#b06bff',deep:0x6d28c9,bulb:0xd3aaff,light:'#efe2ff'}]
const ascentAngle=(i,t)=>.55+Math.min(3.5,Math.max(2,lampTotal(i)/16))*tau*t
const postAt=(j,total)=>.02+.95*j/total
const beaconMaterial=new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{diam:{value:LOWFX?60:88},time:{value:0}},
 vertexShader:'uniform float diam;uniform float time;attribute vec3 aCol;varying float vP;varying vec3 vC;void main(){vC=aCol;vP=fract(sin(dot(position.xy+position.z,vec2(12.9898,78.233)))*43758.5453)*6.2831;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=diam*(.93+.09*sin(time*2.2+vP));}',
 fragmentShader:'uniform float time;varying float vP;varying vec3 vC;void main(){vec2 q=gl_PointCoord-vec2(.5);float r=length(q)*2.;float ang=atan(q.y,q.x);float breath=.84+.16*sin(time*2.2+vP);float core=1.-smoothstep(.01,.20,r);float inner=pow(max(0.,1.-r),3.2);float outer=pow(max(0.,1.-r),1.35);float taper=smoothstep(1.,.06,r);float ray=(pow(abs(cos(ang*2.)),26.)+.55*pow(abs(sin(ang*2.)),38.))*taper*pow(max(0.,1.-r),1.15);vec3 col=mix(vC*.42,vC,outer);col=mix(col,mix(vC,vec3(1.),.55),clamp(inner+ray*.7,0.,1.));col=mix(col,mix(vC,vec3(1.),.92),clamp(core+ray*.55,0.,1.));float a=clamp((outer*.62+inner*.95+core+ray*1.05)*breath,0.,1.);gl_FragColor=vec4(col*1.25,a);}'
})
function massif(i,batch){
 const {put,anchor,ball,box}=batch,[a,b]=coords[i],h=[.34,.32,.41,.385,.465,.355,.285][i],w=[.62,.59,.70,.46,.72,.66,.53][i]
 anchor(a,b,1)
 const n=76,layers=38,ps=[],cs=[],ids=[]
 const terrainPoint=(t,u)=>{
 const folds=cos(7*u+i+.75*t)+.60*cos(13*u+.4*i-1.5*t)+.26*sin(27*u+t)
 const r=w*pow(1-t,[.8,.74,1.19,.68,.82,.52,.64][i])*(1+folds*(i===2?.029:.092))
 const rr=i===2?r+.058*t*t:r
 const x=rr*sin(u)+(i===3?.092*t*t:0),z=rr*cos(u)*(i===4?.7:.92)
 let y=h*t-(x*x+z*z)*.54-.138*(1-t)**6+.106*(1-t)
 if(i===2)y-=.016*pow(t,28)
 if(i===4||i===1)y+=.09*sin(t*pi)*sin(4*u+t)*(.65+.35*cos(7*u))
 return {x,y,z,folds}
 }
 for(let k=0;k<=layers;k++)for(let j=0;j<n;j++){
 const t=k/layers,u=j*tau/n
 const {x,y,z,folds}=terrainPoint(t,u)
 const snow=t+.062*folds+.05*cos(4*u+i)
 let c=new T.Color(['#648199','#92877b','#687e9e','#797483','#6985a4','#977d70','#95897a'][i])
 if(t<.35)c.lerp(new T.Color('#7e9a64'),1-t/.35)
 if(snow>[.58,.6,.57,.51,.54,.6,.77][i])c.set('#fffaf0')
 c.multiplyScalar(.86+.09*folds+.12*t)
 cs.push(c.r,c.g,c.b);ps.push(x,y,z)
 const v=k*n+j,next=k*n+(j+1)%n
 if(k<layers)ids.push(v,next,v+n,next,next+n,v+n)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setIndex(ids);put(rgb(g,cs),0)
 if(i===2)ball('#ecf7ff',0,h-.015,0,.059,.009,.059)
 if(i!==2&&i!==3)for(let s of [-1,1]){
 const size=w*.42
 for(let j=0;j<2;j++)put(new T.ConeGeometry(j?size*.42:size,j?h*.36:h*.78,9),j?'#fff9ee':'#77889a',s*w*.45,(j?.545:.334)*h-.032,-.025,1,1,1,0,.45,s*.11)
 }
 const lights=routes[i].lit,total=routes[i].lamps||lampTotal(i)
 for(let j=1;j<=total;j++){
 const progress=postAt(j,total),u=ascentAngle(i,progress),t=.036+.964*progress
 const pt=terrainPoint(t,u)
 const x=pt.x+.021*sin(u),z=pt.z+.024*cos(u),y=pt.y+.022
 if(j<=lights){
 const w=new V(x,y+.032,z+.03).applyAxisAngle(new V(1,0,0),pi/2-b).applyAxisAngle(new V(0,1,0),a).add(vec(a,b))
 w.lampCol=new T.Color(lampPalette[i].css);batch.beacons.push(w);ball(0x684128,x,y,z,.034)
 }
 if(j<=lights){
 ball(lampPalette[i].deep,x,y+.018,z+.01,.044)
 ball(lampPalette[i].bulb,x,y+.03,z+.024,.033)
 ball(lampPalette[i].light,x,y+.04,z+.036,.021)
 }
 }
 if(routes[i].flag){
 const x=i===3?.092:0;box('#864827',x,h+.092,0,.016,.255,.016);ball('#ffcf56',x,h+.225,0,.018)
 for(let j=0;j<10;j++)box(j%4===0?'#ff5a32':'#fa2e22',x+.012+j*.018,h+.157+.011*sin(j*.55),.025*sin(j*.56),.023,.11,.017,-.28,.05,0)
 }
}
function greenery(B,a,b,i,scale){
 const {anchor,ball,put}=B,r=radius(vec(a,b),false)
 anchor(a,b,r)
 const s=scale
 ball('#607737',0,0,0,.084*s,.01*s,.079*s)
 if(i!==6)ball(i===1?'#4a2c2a':'#724627',0,.072*s,0,(i===1?.03:.022)*s,.099*s,(i===1?.03:.022)*s)
 if(i===0){
 for(let k=0;k<3;k++){
 const r=(.091-.017*k)*s
 for(let j=0;j<7;j++)put(pebble,['#245236','#316945','#548858'][k],r*.57*cos(j*.9),(.11+k*.064)*s,r*.57*sin(j*.9),.48*r,.055*s,.48*r)
 ball(['#1d6749','#37825b','#62a75a'][k],0,(.137+k*.061)*s,0,r*.82,.081*s,r*.82)}
 }else if(i===3){
 // 雪松=圣诞树:层叠锥形深青绿+雪顶+红金装饰+金星顶,与松树明显区分
 for(let k=0;k<4;k++){
 const r=(.088-.018*k)*s,y=(.125+k*.062)*s
 put(new T.ConeGeometry(r,.11*s,10),['#175e5c','#1f7268','#2a8a76','#37a184'][k],0,y,0,1,1,1)
 put(new T.ConeGeometry(r*.62,.045*s,10),'#ffffff',0,y+.038*s,0,1,1,1)
 for(let j=0;j<5;j++){const a=j*1.257+k*.7;ball(j%2?'#e63946':'#ffd166',r*.78*cos(a),y-.028*s,r*.78*sin(a),.013*s,.013*s,.013*s)}
 }
 ball('#ffd166',0,.405*s,0,.02*s,.026*s,.02*s)
 put(new T.ConeGeometry(.02*s,.05*s,5),'#ffb703',0,.43*s,0,1,1,1)
 }else if(i===1){
 // 樱花:宽扁粉色云团簇+白粉花点+飘落花瓣,深色粗干
 for(let k=0;k<9;k++){const a=k*2.4,r=(k%3)*.045*s;ball(['#f7c3d4','#f2a7c0','#fbdce7'][k%3],r*cos(a),(.17+.02*(k%2))*s,r*sin(a),.062*s,.042*s,.062*s)}
 ball('#f6b8cc',0,.21*s,0,.07*s,.05*s,.07*s)
 for(let k=0;k<14;k++){const a=k*2.7;ball(k%3?'#fff0f5':'#e58cae',.095*s*cos(a),(.15+.05*((k*37)%10)/10)*s,.095*s*sin(a),.014*s,.01*s,.014*s)}
 for(let k=0;k<6;k++)ball('#fbdce7',(.06+.05*((k*53)%10)/10)*s*cos(k*2.1),(.05+.04*k)*s,(.06+.05*((k*53)%10)/10)*s*sin(k*2.1),.011*s,.006*s,.011*s)
 }else if(i===2){
 // 枫树:红橙掌状叶冠(扁平尖叶放射)+橙红渐变
 for(let k=0;k<7;k++){const a=k*.9;put(new T.ConeGeometry(.045*s,.13*s,5),['#c2542a','#e07a45','#d94f2a'][k%3],.055*s*cos(a),.19*s,.055*s*sin(a),1,1,.32,sin(a)*1.15,0,-cos(a)*1.15)}
 for(let k=0;k<5;k++){const a=k*1.26+.5;put(new T.ConeGeometry(.038*s,.1*s,5),k%2?'#f09a4a':'#e8642c',.04*s*cos(a),.24*s,.04*s*sin(a),1,1,.32,sin(a)*.8,0,-cos(a)*.8)}
 ball('#d94f2a',0,.2*s,0,.05*s,.045*s,.05*s)
 for(let k=0;k<5;k++)ball('#e07a45',.09*s*cos(k*2.5),(.04+.03*k)*s,.09*s*sin(k*2.5),.013*s,.005*s,.013*s)
 }else if(i===4){
 // 银杏:金色扇叶层(扁平扇面放射)+直干
 for(let k=0;k<8;k++){const a=k*.785;ball(k%2?'#f0c84b':'#f7d96b',.06*s*cos(a),(.18+.025*(k%2))*s,.06*s*sin(a),.055*s,.018*s,.055*s)}
 for(let k=0;k<6;k++){const a=k*1.05+.4;ball(k%2?'#e8b93a':'#f7d96b',.04*s*cos(a),.25*s,.04*s*sin(a),.045*s,.015*s,.045*s)}
 ball('#f0c84b',0,.29*s,0,.04*s,.02*s,.04*s)
 for(let k=0;k<6;k++)ball('#f7d96b',.08*s*cos(k*2.2),.015*s,.08*s*sin(k*2.2),.02*s,.006*s,.02*s)
 }else if(i===5){
 // 紫藤:绿叶顶棚+垂挂紫色花穗串
 ball('#5a8a4a',0,.24*s,0,.1*s,.035*s,.1*s)
 for(let k=0;k<6;k++){const a=k*1.05;ball(k%2?'#6fa05a':'#4d7d3e',.07*s*cos(a),.255*s,.07*s*sin(a),.05*s,.03*s,.05*s)}
 for(let k=0;k<10;k++){const a=k*.63,r=(k%2?.085:.05)*s,len=(.09+.05*((k*41)%10)/10)*s
 ball(k%2?'#7a5fc0':'#9b7ed9',r*cos(a),.24*s-len/2,r*sin(a),.02*s,len/2,.02*s)
 ball('#b79ced',r*cos(a),.24*s-len,r*sin(a),.013*s,.02*s,.013*s)}
 }else if(i===6){
 // 竹子:细高多竿+节环+长披针叶
 for(let k=0;k<5;k++){const x=(k-2)*.032*s,z=((k*37)%3-1)*.03*s,h=(.3+.05*((k*53)%10)/10)*s
 put(new T.CylinderGeometry(.009*s,.011*s,h,7),k%2?'#7cc45f':'#57a03e',x,h/2,z,1,1,1,((k*29)%5-2)*.03,0,((k*43)%5-2)*.03)
 for(let j=1;j<4;j++)put(new T.CylinderGeometry(.012*s,.012*s,.008*s,7),'#d8e8b0',x,h*j/4,z,1,1,1)
 for(let j=0;j<4;j++){const a=j*1.7+k;ball(j%2?'#7cc45f':'#4d8f36',x+.045*s*cos(a),(h-.03*j)*1,z+.045*s*sin(a),.05*s,.008*s,.014*s)}}
 }}
function landscape(m){
 seed=m?217:111
 const B=batch(),{anchor,ball,box,put}=B
 if(m){
 B.beacons=[];for(let i=0;i<7;i++)massif(i,B)
 for(let k=0;k<94;k++){
 const a=k*2.39996,b=Math.asin(1-2*(k+.5)/94),v=vec(a,b)
 if(v.distanceTo(vec(-.26,.47))<.37||v.distanceTo(vec(.085,.29))<.19||abs(a%tau)<.32)continue
 if(coords.some(([x,y])=>v.distanceTo(vec(x,y))<.41))continue
 const h=.08+.075*rnd(),w=.16+.12*rnd()
 anchor(a,b,1.008,rnd()*6.28)
 for(let j=0;j<3;j++){
 const f=1-.19*j
 put(new T.ConeGeometry(w*f,h*f,9),['#687d6e','#859086','#758277'][j],(j-1)*.11,h*.43*f,0,1,1,.79,0,.6*j,.16)
 }
 }
 }
 for(let k=0;k<135;k++){
 let a=rnd()*tau,b=Math.asin(rnd()*2-1),v=vec(a,b),r=radius(v,m)
 if(r<1.005)continue
 anchor(a,b,r)
 const size=.012+rnd()*.036
 if(k%3===0||m)ball(k%2?'#aea693':'#d6bc93',0,0,0,size*1.5,size*.77,size)
 else for(let j=0;j<3;j++)ball(j===2?'#fff8cf':'#f7b535',j*.029,.012,.018*sin(j*3.6),.014,.018,.014)
 }
 const keepSeed=seed
 const colors=['#53762b','#769838','#94af45','#b0bf51','#638239','#466c36']
 for(let k=0;k<265;k++){
 const a=tau*rnd(),b=Math.asin(rnd()*2-1),v=vec(a,b),r=radius(v,m)
 if(r<1.002||!m&&(v.distanceTo(vec(-.37,.56))<.23||v.distanceTo(vec(.396,0))<.18))continue
 anchor(a,b,r-.005,rnd()*tau)
 const size=.032+rnd()**2*.046
 const cc=colors[Math.floor(rnd()*colors.length)]
 for(let j=0;j<4;j++){
 const s=size*(.47+.45*rnd())
 put(pebble, j===0?'#71933b':cc,sin(j*2.4)*size*.67,.003,cos(j*2.4)*size*.67,s,s*(.44+.39*rnd()),s)
 }
 if(k%4===0){
 for(let j=0;j<5;j++)put(pebble,'#fff0c5',sin(j*1.257)*.018,size*.78,cos(j*1.257)*.018,.014,.01,.014)
 put(pebble,'#f7a035',0,size*.78+.008,0,.013,.013,.013)
 }
 }
 if(!m){
 for(let k=0;k<145;k++){
 const b=-1.06+k*.014
 const x=(.25*sin(4*sin(b)+2*cos(b))+.09*cos(10*sin(b))+.09+(k%2?1:-1)*(.083+rnd()*.046))/cos(b)
 if(abs(x)>.976)continue
 const a=Math.asin(x),v=vec(a,b)
 const s=.010+rnd()**2*.028
 anchor(a,b,Math.max(.998,radius(v,false)))
 if(relief(v,false)<0){ball('#d0efde',0,.002,0,s,.006,s*.58);continue}
 put(pebble,['#a5a277','#837561','#bdaf86','#6d8935'][k%4],0,0,0,s,s*.75,s*1.32)
 }
 for(let j=0;j<9;j++){
 const a=-.92+.054*j,b=.31-.053*sin(j*.38)
 anchor(a,b,radius(vec(a,b),0))
 box('#c78c50',0,.05,0,.022,.138,.025)
 ball('#f5d9a1',0,.117,0,.016,.012,.016)
 if(j!==8)for(const y of [.038,.084])box('#dca869',.026,y,0,.063,.018,.019)
 }
 }
 seed=keepSeed
 if(!m){
 const H=-.37,L=.68
 anchor(H,L,radius(vec(H,L),false),.28)
 ball('#82983f',0,0,0,.255,.024,.203)
 box('#ffdeb0',0,.111,0,.282,.211,.238)
 for(let s of [-1,1]){
 box('#a23d28',.091*s,.264,0,.241,.042,.326,0,0,-s*.679)
 for(let j=-3;j<=3;j++)box('#e75d36',.092*s,.284,j*.045,.241,.026,.042,0,0,-s*.679)
 box('#763d25',s*.091,.131,.123,.053,.064,.014)
 box('#ffb430',s*.091,.131,.134,.04,.05,.012)
 }
 box('#ffc788',0,.217,0,.178,.178,.229,0,0,pi/4)
 box('#87452c',0,.083,.126,.071,.144,.015)
 box('#ab5837',.083,.35,-.074,.055,.16,.059)
 box('#74361f',.083,.427,-.074,.074,.027,.077)
 for(let i=0;i<3;i++)ball('#fff0d6',.085-i*.038,.48+i*.053,-.074,.029+i*.012,.034+i*.012,.035+i*.013)
 for(const sign of [-1,1]){
 box('#8b4223',sign*.136,.102,.12,.017,.213,.021)
 box('#7d4026',sign*.09,.131,.142,.006,.056,.009)
 box('#78391e',sign*.09,.131,.142,.046,.006,.009)
 box('#b96733',sign*.09,.091,.134,.074,.012,.046)
 box('#984425',sign*.09,.269,.17,.26,.022,.022,0,0,-sign*.68)
 for(let k=0;k<6;k++)ball(k%2?'#95a22e':'#567c27',sign*(.071+.021*k),.033,.17,.028,.025,.023)
 }
 ball('#ffd47c',.02,.08,.142,.009)
 box('#bda071',0,.024,.164,.095,.028,.048)
 for(let j=0;j<15;j++){
 const b=L-.154-j*.035,a=H+.012+.555*(j/14)**1.75
 anchor(a,b,radius(vec(a,b),0));ball('#ead092',0,0,0,.053,.009,.046)
 }
 const river=.25*sin(2)+.09+.09
 anchor(Math.asin(river),0,1.042,.4)
 for(let j=-5;j<=5;j++){
 const y=.015-.0015*j*j
 box(j%2?'#ca8347':'#e4a960',j*.039,y,0,.037,.029,.147)
 for(let z of [-.073,.073]){if(j%2)box('#85482f',j*.039,y+.039,z,.018,.093,.019);box('#965532',j*.039,y+.085,z,.044,.017,.016,0,0,-j*.07)}
 }
 /* 种树布局（v.39 美学重做）：七板块各有固定林区，成片成林、林缘扩张。
    确定性种子（树种+该树种序号），同一账号每次一致，新树不挪旧树；
    避让河道/小屋/桥/石板路/篱笆，樱花枫树亲水靠河岸，老树大新树小。 */
 const forestCenters=[[-1.18,.48],[.86,.48],[-.72,-.38],[1.45,.95],[1.26,-.38],[2.25,-.42],[.28,-.86]]
 const forestShape=[[1.18,.82,.5],[1.05,.9,-.4],[1.12,.86,.9],[.95,.95,0],[1.15,.85,-.7],[1.1,.88,.3],[.9,1.05,.2]] // 椭圆拉伸x/y/朝向
 const riverDist=v=>abs(v.x-.25*sin(v.y*4+v.z*2)-.09*cos(10*v.y)-.09)
 const keepOut=[{v:vec(H,L),d:.40},{v:vec(Math.asin(river),0),d:.30}]
 for(let j=0;j<15;j++)keepOut.push({v:vec(H+.012+.555*(j/14)**1.75,L-.154-j*.035),d:.17})
 for(let j=0;j<9;j++)keepOut.push({v:vec(-.92+.054*j,.31-.053*sin(j*.38)),d:.15})
 const used=[],forests=forestCenters.map(()=>[]),ordinals=forestCenters.map(()=>0)
 const entries=[...forest.S.target.trees.map(t=>[Object.keys(forest.SPECIES).indexOf(t.l1),t.born])].sort((a,b)=>a[1]-b[1])
 const density=entries.length>170?Math.max(.7,Math.sqrt(170/entries.length)):1
 entries.forEach(([i],idx)=>{
  if(i<0)return
  const ord=ordinals[i]++
  let ls=(987654321+Math.imul(i+1,99991)+Math.imul(ord+1,104729))>>>0
  const lr=()=>{ls=(Math.imul(ls,1664525)+1013904223)>>>0;return ls/4294967296}
  const C=vec(...forestCenters[i]),east=new V(0,1,0).cross(C).normalize(),north=C.clone().cross(east).normalize()
  const [sx,sy,rot]=forestShape[i],cr=cos(rot),sr=sin(rot)
  const ringR=Math.min(.95,.09*Math.sqrt(ord+1))
  const toVec=(ox,oy)=>C.clone().addScaledVector(east,ox).addScaledVector(north,oy).normalize()
  let best=null
  for(let round=0;round<3&&!best;round++){
   const minGap=[.084,.07,.056][round],minRad=[1.0135,1.0105,1.007][round],keepScale=[1,.88,.76][round]
   for(let k=0;k<170;k++){
    let ox,oy
    const pick=lr()
    if(ord>0&&pick<.55){ // 林缘扩张：长在同类已有树旁
     const p=forests[i][Math.floor(lr()*forests[i].length)],ang=lr()*tau,gap=.125+lr()*.1
     ox=p.ox+cos(ang)*gap;oy=p.oy+sin(ang)*gap
    }else if(pick<.82){ // 黄金角螺旋：林子由内向外一圈圈长
     const ang=ord*2.39996+i*1.7+(lr()-.5)*.9,r=ringR*(.85+lr()*.35)
     ox=cos(ang)*r*sx;oy=sin(ang)*r*sy
     const tx=ox*cr-oy*sr;oy=ox*sr+oy*cr;ox=tx
    }else{ // 林区内补点，填疏漏
     const ang=lr()*tau,r=ringR*Math.sqrt(lr())*1.15
     ox=cos(ang)*r*sx;oy=sin(ang)*r*sy
     const tx=ox*cr-oy*sr;oy=ox*sr+oy*cr;ox=tx
    }
    const v=toVec(ox,oy),rad=radius(v,0),riv=riverDist(v)
    const shore=(i===1||i===2) // 樱花/枫亲水，可近河岸
    if(rad<(shore?minRad-.003:minRad)||riv<(shore?.13:.2))continue
    if(keepOut.some(o=>v.distanceTo(o.v)<o.d*keepScale))continue
    let nearest=9,nearestSame=9,score=lr()*.04+(rad-1.01)*2.2
    for(const u of used){
     const d=v.distanceTo(u.v);if(d<minGap){nearest=-1;break}
     if(d<nearest)nearest=d
     if(u.i===i&&d<nearestSame)nearestSame=d
     if(d<.26)score-=(.26-d)*(u.i===i?1.5:4.5) // 疏密有致，同类可近、异类避让
    }
    if(nearest<0)continue
    const distC=Math.hypot(ox/sx,oy/sy)
    score-=abs(distC-ringR)*1.15 // 贴合林子当前半径，不孤悬远处
    if(ord>0)score-=abs(nearestSame-.165)*1.1+(nearestSame>.45?(nearestSame-.45)*2.4:0)
    if(shore)score-=abs(riv-.31)*.85
    if(i===6)score-=abs(riv-.4)*.45 // 竹林近水
    if(!best||score>best.score)best={v,ox,oy,score}
   }
  }
  if(!best)return
  const a=Math.atan2(best.v.x,best.v.z),b=Math.asin(Math.max(-1,Math.min(1,best.v.y)))
  used.push({v:best.v,i});forests[i].push(best)
  const age=1.04-.24*ord/(ord+8)-.13*idx/(idx+25) // 老树大、新树小
  greenery(B,a,b,i,Math.max(.48,Math.min(1.08,age*density*(.92+lr()*.16))))
 })
 }else{
 anchor(-.26,.47,1.032,.25)
 ball('#927849',0,.002,0,.251,.02,.225)
 for(let s of [-1,1]){
 box('#c44221',s*.083,.124,0,.017,.289,.305,0,0,.58*s)
 box('#f56b2c',s*.089,.129,0,.012,.269,.266,0,0,.58*s)
 box('#ffb249',s*.089,.129,.146,.018,.295,.019,0,0,.58*s)
 }
 for(let j=0;j<16;j++)box(j>10?'#f59732':'#713221',0,.016+j*.014,.144,.308-j*.019,.016,.011)
 box('#74341e',0,.249,0,.025,.023,.353)
 anchor(.085,.29,1.032,-.08)
 for(let k=0;k<9;k++)ball(k%2?'#77604c':'#a18a6b',.09*sin(k*.698),0,.09*cos(k*.698),.033,.038,.032)
 for(let k=0;k<3;k++)box('#754229',0,.028,0,.146,.036,.03,0,k*1.05)
 ball('#ec621c',0,.081,0,.054,.087,.045)
 ball('#ffe043',-.011,.096,.021,.035,.066,.039)
 for(let j=0;j<35;j++){
 const a=-.18+.149*sin(j*.26),b=.31-j*.048,r=radius(vec(a,b),1)
 if(r<1.009)continue
 anchor(a,b,r);put(pebble,'#e4c286',0,0,0,.055,.014,.038)
 }
 }
 for(const [a,b,r] of (m?[[-1.35,.24,1.29],[1.54,-.43,1.21]]:[[1.42,.55,1.21],[-1.16,-.49,1.22],[3,.75,1.18]])){
 anchor(a,b,r)
 for(let j=-2;j<=2;j++)ball('#fff9e9',j*.077,0,.03*cos(j*2),.089,.116-.029*abs(j),.078)
 }
 const mesh=B.finish()
 if(m&&B.beacons.length){const bg=new T.BufferGeometry().setFromPoints(B.beacons);bg.setAttribute('aCol',new T.Float32BufferAttribute(B.beacons.flatMap(w=>{const c=w.lampCol||new T.Color('#ffcf3f');return[c.r,c.g,c.b]}),3));const dots=new T.Points(bg,beaconMaterial);dots.name='trail-lights';mesh.add(dots)}
 return mesh
}
function station(){
 const B=batch(),{ball,box,put,anchor}=B
 const oldSeed=seed;seed=517
 ball('#f4dfbf',0,0,0,.345)
 for(let j=0;j<42;j++){
 const a=rnd()*tau,b=Math.asin(2*rnd()-1)
 if(vec(a,b).distanceTo(vec(.0,.77))<.63)continue
 anchor(a,b,.344)
 const r=.013+rnd()**2*.037
 put(new T.TorusGeometry(r,.0055,6,22),'#e8ceac',0,-r*r,0,1,1,1,pi/2)
 ball('#cbb393',0,.0002,0,r,.002,r)
 }
 const trees=forest.S.rand.trees
 /* 卫星种树（v.40 时代成林）：随机答对5题种1棵，树种按累计答对解锁六级、旧树保留出生树种。
    排列按解锁时代成片：六个时代六片林区绕卫星分布如年轮地层，同树种聚成一簇、新时代在新区域成片，
    不与旧树种混撒；避让空间站与异时代林心，疏密有致，老树大新树小，树冠随总量缩放不遮挡成坨。
    确定性种子（时代+该时代序号），同一账号每次一致、新树不挪旧树，参观页同算法。 */
 const eraCenters=[[-.55,.18],[.62,-.40],[1.78,.26],[2.92,-.28],[-2.28,.34],[-1.35,-.78]] // 雾铃芽→棱晶珊瑚→浮云伞菇→千年古树→樱花神木→世界树
 const eraC=eraCenters.map(c=>vec(c[0],c[1])),stationV=vec(0,.77)
 const satUsed=[],eraClusters=eraCenters.map(()=>[]),eraOrds=eraCenters.map(()=>0)
 for(let j=0;j<trees.length;j++){
 const lv0=Math.max(0,Math.min(5,trees[j].lv||0)),ord=eraOrds[lv0]++
 let ls=(1357911+Math.imul(lv0+1,99991)+Math.imul(ord+1,104729))>>>0
 const lr=()=>{ls=(Math.imul(ls,1664525)+1013904223)>>>0;return ls/4294967296}
 const C=eraC[lv0],east=new V(0,1,0).cross(C).normalize(),north=C.clone().cross(east).normalize()
 const ringR=Math.min(1.05,.105*Math.sqrt(ord+1)) // 林子随该时代树数由内向外扩张
 let satBest=null
 for(let round=0;round<5&&!satBest;round++){
  const minGap=[.17,.145,.12,.095,.07][round],coreKeep=[.42,.42,.38,.30,.22][round],stationKeep=[.52,.52,.48,.46,.42][round]
  for(let k=0;k<130;k++){
   let ox,oy;const pick=lr()
   if(ord>0&&pick<.5){ // 林缘扩张：长在同树种已有树旁，成簇不混撒
    const p=eraClusters[lv0][Math.floor(lr()*eraClusters[lv0].length)],ang=lr()*tau,gap=.16+lr()*.1
    ox=p.ox+cos(ang)*gap;oy=p.oy+sin(ang)*gap
   }else if(pick<.85){ // 黄金角螺旋：该时代林子一圈圈长
    const ang=ord*2.39996+lv0*1.31+(lr()-.5)*.8,r=ringR*(.8+lr()*.4)
    ox=cos(ang)*r;oy=sin(ang)*r*.88
   }else{ // 林区内补点，填疏漏
    const ang=lr()*tau,r=ringR*Math.sqrt(lr())*1.1
    ox=cos(ang)*r;oy=sin(ang)*r*.88
   }
   const v=C.clone().addScaledVector(east,ox).addScaledVector(north,oy).normalize()
   if(v.distanceTo(stationV)<stationKeep)continue // 避让空间站
   if(eraC.some((c,o)=>o!==lv0&&v.distanceTo(c)<coreKeep))continue // 不侵入异时代林心
   let nearestSame=9,score=lr()*.03,bad=false
   for(const u of satUsed){
    const d=v.distanceTo(u.v);if(d<minGap){bad=true;break}
    if(u.lv===lv0&&d<nearestSame)nearestSame=d
    if(d<.34)score-=(.34-d)*(u.lv===lv0?1.2:4) // 疏密有致，同类可近、异类强避让
   }
   if(bad)continue
   score-=abs(Math.hypot(ox,oy/.88)-ringR)*1.2 // 贴合林子当前半径，不孤悬远处
   if(ord>0)score-=abs(nearestSame-.21)*.9+(nearestSame>.42?(nearestSame-.42)*2:0)
   if(!satBest||score>satBest.score)satBest={v,ox,oy,score}
  }
 }
 if(!satBest)satBest={v:C.clone(),ox:0,oy:0,score:0}
 satUsed.push({v:satBest.v,lv:lv0});eraClusters[lv0].push(satBest)
 anchor(Math.atan2(satBest.v.x,satBest.v.z),Math.asin(Math.max(-1,Math.min(1,satBest.v.y))),.345)
 const sp=forest.LEVELS[lv0],size=Math.min(1,Math.sqrt(46/Math.max(1,trees.length)))*(.78+lv0*.13)*(1.08-.3*ord/(ord+10)) // 等级越高树越大、老树大新树小，树冠随总量缩放
 ball('#79472c',0,.021*size,0,.009*size,.028*size,.009*size)
 const lv=trees[j].lv
 if(lv===0){ // 雾铃芽:弯茎+垂铃花+暖光铃芯
  for(let i=0;i<3;i++){const a=i*2.1,x=.026*size*cos(a),z=.026*size*sin(a),y=(.075+(i===1?.03:0))*size
  put(new T.CylinderGeometry(.0035*size,.0045*size,.07*size,6),sp.c2,x*.45,y-.035*size,z*.45,1,1,1,sin(a)*.5,0,-cos(a)*.5)
  put(new T.ConeGeometry(.02*size,.034*size,9),i===1?'#a8ece2':sp.c1,x,y,z,1,1,1,pi,0,0)
  ball('#ffe9a8',x,y-.022*size,z,.007*size,.009*size,.007*size)}}
 else if(lv===1){ // 棱晶珊瑚:多棱晶簇
  put(new T.ConeGeometry(.026*size,.13*size,5),sp.c1,0,.085*size,0)
  put(new T.ConeGeometry(.018*size,.09*size,5),sp.c2,-.03*size,.062*size,.01*size,1,1,1,0,0,.38)
  put(new T.ConeGeometry(.016*size,.08*size,5),'#7ee0e8',.032*size,.058*size,-.008*size,1,1,1,.3,0,-.42)
  put(new T.ConeGeometry(.012*size,.055*size,5),'#d9c8ff',.012*size,.045*size,.03*size,1,1,1,-.45,0,-.2)
  ball('#ffffff',0,.115*size,.014*size,.006*size,.008*size,.006*size)}
 else if(lv===2){ // 浮云伞菇:奶油菇柄+云朵伞盖+雨丝
  put(new T.CylinderGeometry(.016*size,.024*size,.07*size,9),'#f3e2c2',0,.05*size,0)
  for(let i=0;i<7;i++){const a=i*2.4,r=(i%3)*.02*size;ball(i%2?'#ffffff':sp.c1,r*cos(a),(.105+.012*(i%2))*size,r*sin(a),.034*size,.022*size,.034*size)}
  ball('#ffd9e8',-.02*size,.128*size,.012*size,.009*size,.006*size,.009*size);ball('#ffe9a8',.024*size,.122*size,-.01*size,.008*size,.005*size,.008*size)
  for(let i=0;i<5;i++){const a=i*1.26;put(new T.CylinderGeometry(.0022*size,.0022*size,.03*size,5),sp.c2,.042*size*cos(a),.062*size,.042*size*sin(a))}}
 else if(lv===3){ball('#5a4632',0,.03*size,0,.02*size,.045*size,.02*size);for(let i=0;i<4;i++)ball('#5a4632',.024*size*cos(i*1.57),.008*size,.024*size*sin(i*1.57),.02*size,.01*size,.012*size);for(let i=0;i<4;i++)ball('#7a9a5a',.038*size*cos(i*1.7),.07*size,.038*size*sin(i*1.7),.008*size,.026*size,.008*size);for(let i=0;i<5;i++)ball(i%2?sp.c1:sp.c2,.02*sin(i*2.4)*size,(.085+.012*i)*size,.02*cos(i*2.4)*size,.034*size,.03*size,.034*size)}
 else if(lv===4){for(let i=0;i<7;i++){const a=i*2.4,r=(i%3)*.018*size;ball(['#f7c3d4','#f2a7c0','#fbdce7'][i%3],r*cos(a),.08*size,r*sin(a),.03*size,.02*size,.03*size)}for(let i=0;i<5;i++)ball('#fff0f5',.04*size*cos(i*2.7),(.06+.02*((i*37)%10)/10)*size,.04*size*sin(i*2.7),.007*size,.005*size,.007*size)}
 else{for(let i=0;i<6;i++)ball(i%2?sp.c1:'#2a8a76',.024*sin(i*2.4)*size,(.08+.014*i)*size,.024*cos(i*2.4)*size,.036*size,.032*size,.036*size);put(new T.TorusGeometry(.05*size,.006*size,6,24),'#f0c84b',0,.09*size,0,1,1,1,pi/2.6,.4,0);put(new T.TorusGeometry(.062*size,.004*size,6,24),'#ffd166',0,.09*size,0,1,1,1,pi/1.8,-.5,0);ball('#ffd166',0,.16*size,0,.01*size,.013*size,.01*size)}
 }
 seed=oldSeed
 anchor(0,.77,.335,.14)
 put(new T.CylinderGeometry(.111,.135,.028,32),'#796b63',0,.007,0)
 put(new T.CylinderGeometry(.105,.113,.028,32),'#fff3dc',0,.029,0)
 put(new T.CylinderGeometry(.082,.094,.069,24),'#e0e7e5',0,.074,0)
 put(new T.CylinderGeometry(.089,.094,.017,24),'#ef832f',0,.062,0)
 ball('#24416c',0,.107,0,.082,.076,.082)
 ball('#67c8e4',0,.125,0,.068,.061,.068)
 ball('#eafaff',-.027,.17,.026,.014)
 for(let s of [-1,1]){
 box('#866651',s*.099,.065,0,.07,.019,.022)
 box('#f2a748',s*.15,.066,0,.102,.015,.129,.31)
 for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)box('#254c95',s*.15+j*.031,.078-k*.012,k*.037,.027,.007,.035,.31)
 }
 box('#75635c',.067,.117,-.047,.009,.162,.009)
 ball('#f96422',.067,.204,-.047,.016)
 return B.finish()
}
const models={},reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
let flying=false,visiting=false,visitRow=null
function model(m,moon=false){
 let inner=false,labels=[]
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,20)
 const renderer=new T.WebGLRenderer({alpha:true,antialias:!LOWFX,powerPreference:'low-power'})
 renderer.setPixelRatio(PIXEL_RATIO)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=LOWFX?T.PCFShadowMap:T.PCFSoftShadowMap
 const c=renderer.domElement
 let hw=m?1.60:2.22,hh=m?1.60:1.48
 Object.assign(cam,{left:-hw,right:hw,top:hh,bottom:-hh});cam.position.z=6;cam.updateProjectionMatrix()
 renderer.setSize(Math.round(570*hw/hh),570,false)
 const globe=new T.Group();globe.rotation.order='XYZ'
 scene.add(globe,new T.HemisphereLight(0xfff5e2,0xf2dbce,1.52))
 const sun=new T.DirectionalLight(0xffebca,2.77);sun.position.set(-4,6,4)
 sun.castShadow=true;sun.shadow.mapSize.set(LOWFX?512:1024,LOWFX?512:1024)
 Object.assign(sun.shadow.camera,{left:-1.7,right:1.7,top:1.7,bottom:-1.7,near:4,far:13})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0003;sun.shadow.normalBias=.007
 const rim=new T.DirectionalLight(0x9edfff,2.6);rim.position.set(2,2,-4);scene.add(sun,rim)
 globe.add(terrain(m),new T.Mesh(new T.SphereGeometry(1,84,64),new T.MeshStandardMaterial({color:m?'#2597b2':'#42bfda',roughness:.43})))
 let sat=station();sat.rotation.order='YXZ'
 if(moon){globe.clear();globe.add(sat);globe.scale.setScalar(3.38)}
 if(!m&&!moon){
 const ring=new T.Mesh(new T.TorusGeometry(1.70,.029,10,144),new T.MeshStandardMaterial({color:0xffc565,metalness:.18,roughness:.32}))
 ring.rotation.order='ZXY';ring.rotation.set(1.32,0,.24);scene.add(ring,sat)
 }
 let dirty=true,land,signature,drag=null,inertia=0,phase=.38,lastT=0,hold=0,satRotX=-.04,satRotY=-.09,satInertia=0
 const btn=document.createElement('button')
 btn.onpointerenter=()=>hold=performance.now()+1800;btn.className='station';btn.ariaLabel='卫星 · 森の惑星';btn.style.touchAction='none';btn.style.cursor='grab'
 let satDragEnd=0
 btn.onpointerdown=e=>{hold=performance.now()+1800;if(flying||drag)return;try{btn.setPointerCapture(e.pointerId)}catch(_){}drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,sat:true};inertia=0;satInertia=0}
 btn.onpointermove=e=>{if(!drag||drag.id!==e.pointerId||!drag.sat)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>6)drag.moved=true;if(drag.moved){hold=performance.now()+1800;satInertia=dx*6/c.clientHeight;dirty=true;satRotY+=satInertia;satRotX=T.MathUtils.clamp(satRotX+dy*6/c.clientHeight,-1.55,1.55)}drag.x=e.clientX;drag.y=e.clientY}
 btn.onpointerup=e=>{if(!drag||drag.id!==e.pointerId||!drag.sat)return;dirty=true;if(drag.moved)satDragEnd=performance.now();drag=null;hold=performance.now()+5000}
 btn.onpointercancel=btn.onlostpointercapture=()=>{if(drag&&drag.sat){if(drag.moved)satDragEnd=performance.now();drag=null}}
 btn.onclick=()=>{if(performance.now()-satDragEnd<350)return;if(!visiting)fly('random',btn)}
 function draw(t){
 if(flying&&!dirty)return; if(!c.isConnected||inner===el('reader').hidden||!c.offsetWidth||inner&&el(stack.at(-1))?.contentDocument!==c.ownerDocument)return
 if(reduced&&!dirty&&!drag&&abs(inertia)<.001&&abs(satInertia)<.001)return
 if(t-lastT<(LOWFX?50:33)&&!drag&&!flying)return
 dirty=false;const dt=Math.min(50,t-lastT);lastT=t
 if(!drag&&!flying){
 globe.rotation.y+=inertia;inertia*=.9;satRotY+=satInertia;satInertia*=.9
 if(!reduced&&t>hold){globe.rotation.y+=dt*.000048;phase+=dt*.00018}
 }
 if(!m&&!moon&&!inner){
 const angle=.25+1.32*(1-Math.cos(phase)),x=1.70*cos(angle),y=.422*sin(angle)
 sat.position.set(x*cos(.24)-y*sin(.24),x*sin(.24)+y*cos(.24),1.647*sin(angle)+.28)
 sat.rotation.set(satRotX,satRotY,0)
 sat.scale.setScalar(.96)
 btn.style.left=(50+50*sat.position.x/hw)+'%';btn.style.top=(50-50*sat.position.y/hh)+'%'
 }
 if(m)beaconMaterial.uniforms.time.value=(t||0)*.001
 renderer.render(scene,cam)
 const occupied=[];if(inner&&m)labels.forEach((lab,i)=>{
 const v=vec(...coords[i]).multiplyScalar(.945).applyQuaternion(globe.quaternion)
 lab.hidden=v.z<-.13
 if(lab.hidden)return
 const x=T.MathUtils.clamp(50+v.x*50/hh,13,87)
 let y=T.MathUtils.clamp(50-v.y*50/hh,5,95)
 for(let j=0;j<6&&occupied.some(([ox,oy])=>abs(ox-x)<22&&abs(oy-y)<14);j++)y+=y>74?-14:14
 occupied.push([x,y]);lab.style.left=x+'%';lab.style.top=y+'%'
 })
 }
 c.onpointerdown=e=>{if(flying||drag)return;const bounds=c.getBoundingClientRect();if(Math.hypot((e.clientX-bounds.left-bounds.width/2)*2*hw/bounds.width,(e.clientY-bounds.top-bounds.height/2)*2*hh/bounds.height)>(m?1.57:1.34))return;c.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY};inertia=0}
 c.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>6)drag.moved=true
 if(drag.moved){
 inertia=dx*4/c.clientHeight;dirty=true;globe.rotation.y+=inertia;globe.rotation.x=T.MathUtils.clamp(globe.rotation.x+dy*4/c.clientHeight,-1.55,1.55)
 }
 drag.x=e.clientX;drag.y=e.clientY
 }
 c.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return
 dirty=true;const tap=!drag.moved;drag=null;hold=performance.now()+5000
 if(tap&&inner&&m){
 const r=c.getBoundingClientRect(),x=((e.clientX-r.left)/r.width-.5)*2*hw,y=(.5-(e.clientY-r.top)/r.height)*2*hh
 const hit=coords.map(([a,b],i)=>{const v=vec(a,b).applyQuaternion(globe.quaternion),k=1+.31*counts[i]/376;return {i,d:v.z<-.24?10:Math.hypot(x-v.x*k,y-v.y*k)}}).sort((a,b)=>a.d-b.d)[0]
 if(hit.d<.7)study.trail(hit.i)
 }
 if(tap&&!inner&&!visiting)fly(m?'book':'target',c)
 }
 c.onpointercancel=c.onlostpointercapture=()=>{drag=null}
 return {draw,focus(i){const [a,b]=coords[i];globe.rotation.set(b-.69,-a,0);hold=performance.now()+6000;inertia=0;dirty=true;lastT=-500},attach(node,inside=false){
 inner=inside;labels=[];drag=null;inertia=0
 if(inner&&m)labels=subjects.map((s,i)=>{const lab=document.createElement('button');lab.className='summit';lab.innerHTML=(routes[i].flag?'🚩 ':'')+s+'<span>'+rangeName(i)+'</span><i class="goldDots" style="color:'+lampPalette[i].css+'">● 💡 '+routes[i].lit+' / '+routes[i].lamps+'</i>';lab.onclick=()=>{const row=node.closest('.planetary').nextElementSibling.querySelector('[data-peak="'+i+'"]');row.click()};node.append(lab);return lab})
 if(m)hh=hw=routes[4].flag?1.77:1.52;cam.top=hh;cam.bottom=-hh;const w=inside?hh:hw
 cam.left=-w;cam.right=w;cam.updateProjectionMatrix()
 renderer.setSize(Math.round(680*w/hh),680,false)
 if(!m&&!moon)scene.children.forEach(obj=>{if(obj===sat||obj.geometry?.type==='TorusGeometry')obj.visible=!inner})
 
 const key=m?routes.map(r=>r.lit+'-'+r.flag).join():JSON.stringify([forest.S.target.trees.map(t=>[t.born,t.l1]),forest.S.rand.trees.map(t=>t.lv)])
 if(signature!==key){satRotX=-.04;satRotY=-.09;satInertia=0;if(land){globe.rotation.set(0,0,0);inertia=0;globe.remove(land);land.traverse(o=>o.geometry?.dispose())}
 if(!m){sat.geometry.dispose();sat.geometry=station().geometry}
 if(!moon){land=landscape(m);globe.add(land)}signature=key}
 node.append(c);if(!m&&!moon&&!inner)node.append(btn)
 globe.traverse(o=>{if(o.isMesh)o.receiveShadow=o.castShadow=true});sat.castShadow=sat.receiveShadow=true
 dirty=true;lastT=-500;draw(performance.now())
 }}
}
function animate(t){requestAnimationFrame(animate);if(!flying&&screenName!=='home'&&screenName!=='visit'&&!stack.length)return;for(const item of Object.values(models))item.draw(t)}
function fly(kind,origin){
 if(flying)return
 flying=true;sfxFly(kind);if(kind==='blackhole'){try{fetch('planets-blackhole.html',{cache:'force-cache'}).catch(()=>{})}catch(e){}}
 const art=origin.closest('.art,.bhart')||origin,rect=origin.getBoundingClientRect(),r=art.getBoundingClientRect(),dx=innerWidth/2-rect.x-rect.width/2,dy=innerHeight/2-rect.y-rect.height/2
 const layer=document.createElement('div')
 layer.id='warp';layer.innerHTML='<div class="rays"></div><div class="arrival">'+({book:'山の惑星',target:'森の惑星',random:'森の惑星　·　卫星',blackhole:'BOSSブラックホール'}[kind])+'</div>'
 document.body.append(layer)
 const wrap=art.parentNode
 layer.prepend(art);Object.assign(art.style,{position:'absolute',left:r.left+'px',top:r.top+'px',width:r.width+'px',transformOrigin:(rect.x+rect.width/2-r.x)+'px '+(rect.y+rect.height/2-r.y)+'px',animation:'none'})
 if(!reduced){
 for(let i=0;i<85;i++){const ray=document.createElement('i');ray.style.cssText='transform:rotate('+i*137.5+'deg);animation-delay:'+Math.random()*.85+'s';layer.querySelector('.rays').append(ray)}
 art.animate([{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px) scale(1.13)',offset:.4},{transform:'translate('+dx+'px,'+dy+'px) scale('+(kind==='random'?26:12)+')',opacity:.15}],{duration:1920,easing:'cubic-bezier(.45,.05,.69,1)',fill:'forwards'})
 }
 setTimeout(()=>{wrap.prepend(art);art.getAnimations().forEach(a=>a.cancel());art.removeAttribute('style');layer.remove();flying=false;kind==='blackhole'?location.href='planets-blackhole.html#past':kind==='book'?learn('alps'):run(kind==='random'?'moon':'lobby')},reduced?200:2000)
}
const worldPreview={"f":"data:image/webp;base64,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","y":"data:image/webp;base64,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","r":"data:image/webp;base64,UklGRowFAABXRUJQVlA4WAoAAAAwAAAApwIApwIASUNDUMgBAAAAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADZBTFBIJAAAAAEHEBEREBIk/n9vIqL/Gf/5z3/+85///Oc///nPf/7zn/9TAVZQOCByAwAAkGYAnQEqqAKoAj4tFopEIaEhEAQAGALEtLdwu7CNoAT2Ae+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99snIe+2ThQAD+//jisAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"}
function fallbackPlanet(node,k,home){
 const btn=node.ownerDocument.createElement(home?'button':'div')
 const img=node.ownerDocument.createElement('img')
 img.src=worldPreview[k];img.alt=({f:'森の惑星',y:'山の惑星',r:'卫星'})[k]+' · 静态预览'
 img.style.cssText='display:block;position:absolute;top:0;height:100%;max-width:none;pointer-events:none;'+(k==='f'?'width:150%;left:-25%':'width:100%;left:0')
 btn.style.cssText='position:absolute;inset:0;border:none;background:transparent'
 btn.append(img);node.replaceChildren(btn)
 if(home)btn.onclick=()=>fly(k==='y'?'book':'target',node)
 if(home&&k==='f'){
 const moon=document.createElement('button');moon.setAttribute('aria-label','卫星');moon.style.cssText='position:absolute;inset:32% auto auto 71%;width:27%;height:27%';moon.onclick=()=>fly('random',node);node.append(moon)
 }
}
function world(kind,visit){
 const m=kind==='y',s=forest.S,title=m?'山の惑星':'森の惑星'
 const group=document.createElement('div');group.className='world '+(m?'mount':'wood')
 group.innerHTML='<div class="art '+kind+'"></div><button class="label">'+title+'</button><div class="sub">'+(visit?visit.sub:(m?'插旗 '+routes.filter(r=>r.flag).length+' / 7 · 点灯 '+routes.reduce((n,r)=>n+r.lit,0)+' 盏':'森星 '+s.target.trees.length+' 棵 · 卫星 '+s.rand.trees.length+' 棵'))+'</div>'
 const art=group.firstChild
 try{(models[kind]??=model(m)).attach(art)}catch(e){fallbackPlanet(art,kind,!visit)}
 group.querySelector('.label').onclick=visit?null:()=>fly(m?'book':'target',art)
 if(false){const b=document.createElement('button');b.className='random';b.textContent='卫星 · 森の惑星 ›';b.onclick=()=>fly('random',art.querySelector('.station')||art);group.append(b)}
 return group
}

function hasPrevious(){return stack.length>1}
const routes=[],lastAltitude=new Map()
function refreshRoutes(){
 const done=new Set([...(study.state.learned||[]),...(study.state.mastered||[])])
 subjects.forEach((name,i)=>{
 const map=new Map()
 for(const c of study.cards.filter(c=>c.subject===name)){
 const key=c.path?.[1]?c.path.slice(0,2).join('|'):c.parent||c.id
 if(!map.has(key))map.set(key,{title:c.path?.[1]||study.parents[c.parent]?.title||c.title,cards:[],earned:0})
 const g=map.get(key);g.cards.push(c);if(done.has(c.id))g.earned++
 }
 const groups=[...map.values()]
 const complete=groups.filter(g=>g.earned===g.cards.length).length
 const cardsDone=study.cards.filter(c=>c.subject===name&&done.has(c.id)).length
 const fraction=counts[i]?cardsDone/counts[i]:0,lamps=lampTotal(i)
 routes[i]={flag:complete===groups.length&&stats[i]===counts[i],groups,complete,fraction,meters:Math.round(fraction*heights[i]),lit:Math.min(lamps,Math.floor(cardsDone/5)),lamps,cardsDone,total:groups.length,done}
 })
}
let trekRenderer,disposeTrek=()=>{}
const rangeName=i=>peaks.find(p=>p[1]===i)[0]
function mountainView(host,i){
 disposeTrek()
 const profiles=[
 // height, radius, taper, crown radius, fluting, snow, lean, rocks, foothills, sky, haze
 [2.23,1.79,.83,.06,.16,.65,-.14,0x72879b,0x699850,'#467fa4','#fce7bb'],
 [2.16,1.88,.71,.07,.22,.77,.05,0x8a6f60,0x507c61,'#46608a','#ffc392'],
 [2.12,1.98,1.43,.19,.029,.67,0,0x485f8d,0x667747,'#517aba','#ffd3bb'],
 [2.61,1.56,1.24,.04,.107,.58,.37,0x62667b,0x658173,'#24385b','#e9a6a1'],
 [2.5,1.95,.87,.05,.196,.49,-.08,0x526888,0x718183,'#235488','#ebcfb0'],
 [2.03,1.9,.68,.46,.052,.87,0,0x856452,0xa3974d,'#9d5961','#ffcd78'],
 [1.96,1.85,.57,.24,.134,.99,-.08,0x888776,0x447556,'#35697b','#ffe2b6']]
 const [H,R,exp,cap,rough,snow,lean,rock,grass,sky,haze]=profiles[i]
 host.style.background='radial-gradient(circle at 78% 18%,#fff3bf 0 5%,#ffe2a452 5.4%,transparent 21%),linear-gradient('+sky+','+haze+' 48%,#819cba 80%)'
 const ren=trekRenderer??=new T.WebGLRenderer({alpha:true,antialias:!LOWFX,preserveDrawingBuffer:true});ren.setPixelRatio(PIXEL_RATIO)
 const canvas=ren.domElement;host.prepend(canvas);canvas.setAttribute('aria-label',subjects[i]+' · '+rangeName(i)+' 立体登山路线')
 ren.setSize(800,700,false);ren.shadowMap.enabled=true;ren.shadowMap.type=LOWFX?T.PCFShadowMap:T.PCFSoftShadowMap
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-2.19,2.19,1.916,-1.916,.1,40)
 scene.fog=new T.Fog(haze,9.9,16)
 const sun=new T.DirectionalLight(0xffdfaf,2.42)
 sun.position.set(5,7,2.3);sun.castShadow=true;sun.shadow.mapSize.set(LOWFX?512:1024,LOWFX?512:1024)
 Object.assign(sun.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:1,far:17})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00035;sun.shadow.normalBias=.008
 const rim=new T.DirectionalLight(0xffe3bd,1.75);rim.position.set(1,3,-4)
 scene.add(sun,rim,new T.HemisphereLight(0xe6f1ff,0xb6c3e1,1.65))
 const B=batch(),{put,box,ball}=B,cone=new T.ConeGeometry(1,1,9),cylinder=new T.CylinderGeometry(1,1,1,14)
 let rand=9845+i*41
 const random=()=>((rand=Math.imul(1664525,rand)+1013904223>>>0)/4294967296)
 function surface(t,a){
 const ridges=.59*cos(7*a+t*2+i)+.31*cos(13*a-3*t)+.19*sin(24*a+2*t)+.12*cos(a*41+8*t)
 const r=(cap+(R-cap)*pow(1-t,exp))*(1+rough*ridges*(.12+.88*Math.min(1,Math.max(0,(abs(a)-.6)*3)))*(1-t*t*t))
 const rise=i===6&&abs(a)>.56?.38*(Math.round(t*9)/9-t):0
 return new V(r*sin(a)+lean*t*t,H*(t+rise),r*cos(a)*.88)
 }
 const edge=[.41,.25,.23,.21,.14,.32,.64][i]
 const points=[],colors=[],idx=[],N=122,K=70
 for(let j=0;j<=K;j++)for(let k=0;k<N;k++){
 const a=tau*(k/N-.5),t=j/K,P=surface(t,a)
 points.push(...P.toArray())
 const cliff=.058*sin(11*a+2*t)+.026*sin(a*27)+.016*cos(50*a+3*t)
 let tone=new T.Color(rock)
 if(t<edge+cliff)tone.lerp(new T.Color(grass),Math.min(1,.43+(edge-t)*2.8))
 if(t+cliff*1.42>snow&&i!==6)tone.set(t+cliff>snow+.06?0xfffaf1:0xc0d4e5)
 if(i===6&&j%8===3)tone.multiplyScalar(.78)
 if(i===1&&j%10<2)tone.lerp(new T.Color(0xc4a484),.3)
 tone.multiplyScalar(.85+.13*cos(a*13-t)+random()*.082)
 colors.push(tone.r,tone.g,tone.b)
 const u=j*N+k,v=j*N+(k+1)%N
 if(j<K)idx.push(u,v,u+N,v,v+N,u+N)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(idx);rgb(geo,colors)
 const flat=geo.toNonIndexed();flat.computeVertexNormals();put(flat,0)
 put(cylinder,i===6?0x908976:0xfaf3e5,lean,H-.016,0,cap+.005,.035,.88*cap+.005)
 if(i===2||i===5)ball(0x677685,lean,H+.001,0,.72*cap,.002,.62*cap)
 put(cylinder,0x425455,0,-.17,0,2.09,.32,2)
 ball(i===4?0x849596:grass,0,-.065,0,2.13,.14,2.04)
 function fir(x,y,z,s,green){
 put(cylinder,0x65442e,x,y+s*.18,z,s*.048,s*.4,s*.048)
 for(let n=0;n<3;n++)put(cone,n===2?0x508267:green,x,y+s*(.42+n*.207),z,s*(.275-n*.049),s*.55,s*(.275-n*.049))
 }
 const az=host.ownerDocument.createElement('canvas')
 az.width=900;az.height=760
 const brush=az.getContext('2d')
 for(let l=0;l<3;l++){
 brush.fillStyle=['#93a9be80','#6e8ca7b0','#54798bda'][l]
 brush.beginPath();brush.moveTo(0,760)
 for(let k=0;k<=90;k++){
 const y=310+l*76+42*sin(3*i+k*.18+l)+33*cos(.39*k-l)+10*sin(k*.93)+12*sin(k*2.4)
 brush.lineTo(k*10,y)
 }
 brush.lineTo(900,760);brush.fill()
 }
 host.style.background='url('+az.toDataURL()+') center/cover no-repeat,'+host.style.background
 function outcrop(x,z,h,r,col,white){
 const pos=[],cs=[],ix=[],N=25
 for(let j=0;j<=19;j++)for(let k=0;k<N;k++){
 const v=j/19,a=k*tau/N,fold=sin(a*6+v+3*x)+.35*cos(a*10-v)
 const rr=r*pow(1-v,.83)*(1+fold*.2)
 pos.push(x+sin(a)*rr-.13*x*v*v,h*v,z+rr*cos(a))
 const c=new T.Color(white&&v>.71+.075*fold?0xf6f6f4:col)
 c.multiplyScalar(.78+fold*.12+v*.28);cs.push(c.r,c.g,c.b)
 const u=N*j+k,n=N*j+(k+1)%N
 if(j<19)ix.push(u,n,u+N,n,n+N,u+N)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);rgb(g,cs)
 const tri=g.toNonIndexed();tri.computeVertexNormals();put(tri,0)
 }
 for(let side of [-1,1]){
 const count=[4,5,0,2,5,1,5][i]
 for(let j=0;j<count;j++){
 const x=side*(.85+j*.216),z=-.46+random()*.45,h=H*([.8,.9,0,.49,.83,.33,.62][i]-.074*j+.25*(random()-.5))
 outcrop(x,z,h,.49+random()*.35,rock,i!==6&&i!==5)
 if(i===6)ball(0x365e47,x,h*.8,z,.25,.13,.21)
 }}
 const arc=t=>ascentAngle(i,t)
 function route(t){
 const u=.036+.964*t,a=arc(t),p=surface(u,a)
 p.x+=.019*sin(a);p.z+=.025*cos(a);p.y+=.048;return p
 }
 for(let j=0;j<360;j++){
 const a=(random()-.5)*tau,u=random()**1.65*.62
 const rt=Math.min(1,Math.max(0,(u-.036)/.964)),rd=Math.atan2(sin(a-arc(rt)),cos(a-arc(rt)))
 if(abs(rd)<.34)continue
 const p=surface(u,a),s=.13+random()*.28
 if(u<edge*.88&&i!==5&&random()<.69)fir(p.x,p.y-.04,p.z,s,0x214b42)
 else put(pebble,j%2?rock:grass,p.x,p.y,p.z,s*.4,s*.26,s*.4)
 }
 for(let j=0;j<64;j++){
 const ba=j/64*tau+random()*.1,br=1.98+random()*.6,x=sin(ba)*br,z=cos(ba)*br*.92
 if(abs(Math.atan2(sin(ba-.55),cos(ba-.55)))<.24&&br<2.35)continue
 if(i===5){
 if(j%3)continue
 put(cylinder,0x553d33,x,.17,z,.019,.34,.019)
 ball(0x405132,x,.35,z,.23,.074,.17)
 }else fir(x,0,z,.21+random()*.5,0x24594b)
 }
 // Camp sits on its own terrace beyond the downhill edge of the trail.
 const tx=.98,tz=1.58,ty=.085
 ball(0x867252,tx,ty-.047,tz,.395,.079,.272)
 
 function flysheet(c,z,w,h,d){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([-w,0,d, w,0,d, 0,h,d, -w,0,-d, w,0,-d, 0,h,-d],3))
 g.setIndex([0,1,2,5,4,3,0,2,5,0,5,3,1,4,5,1,5,2,0,3,4,0,4,1])
 const flat=g.toNonIndexed();flat.computeVertexNormals();put(flat,c,tx,ty+.022,z)
 }
 flysheet(0xff8926,tz,.238,.325,.172)
 flysheet(0xffc259,tz+.175,.221,.303,.007)
 flysheet(0x422921,tz+.185,.128,.226,.004)
 flysheet(0xffbe50,tz+.19,.083,.147,.002)
 box(0x614534,tx,ty+.345,tz,.023,.024,.414)
 for(const side of [-1,1]){
 box(0xd55c1c,tx+.119*side,ty+.183,tz+.186,.019,.403,.017,0,0,side*.63)
 box(0xede0b6,tx+.259*side,ty+.105,tz+.15,.009,.251,.009,0,0,side*.66)
 box(0x4b3830,tx+.331*side,ty+.02,tz+.15,.019,.076,.019)
 }
 const localNames=[
 ['牧场木屋','山谷云杉','山间礼拜堂','登山路标','木瓦小屋','雪线石堆','山脊十字架','山顶界标'],
 ['护林小屋','松林','木制路标','岩脊石堆','瞭望木屋','针叶林','岩石路标','峰顶石堆'],
 ['朱红鸟居','石灯笼','山樱','神社','石灯笼','五重塔','鸟居','山顶小社'],
 ['山间木屋','石砌路标','雪松','山间礼拜堂','岩脊石堆','避难小屋','路标','峰顶十字架'],
 ['经幡','白塔','藏式民居','经幡','高原白塔','藏式寺院','经幡','雪线石堆'],
 ['草原茅屋','金合欢','火山石堆','营地路标','金合欢','石堆','山口路标','峰顶标牌'],
 ['登山石坊','迎客松','红墙殿宇','石碑','山门','古松','红墙殿宇','山顶石碑']][i]
 const types=[['hut','pine','church','sign','hut','stones','cross','sign'],['hut','pine','sign','stones','tower','pine','sign','stones'],['gate','lantern','pink','shrine','lantern','pagoda','gate','shrine'],['hut','stones','pine','church','stones','hut','sign','cross'],['flags','stupa','house','flags','stupa','temple','flags','stones'],['thatch','acacia','stones','sign','acacia','stones','sign','sign'],['arch','pine','hall','stele','arch','pine','hall','stele']][i]
 const sites=[]
 for(let j=0;j<8;j++){
 const u=[.089,.179,.294,.39,.496,.592,.713,.81][j]
 const s=j%2?-1:1,angle=arc(Math.min(1,Math.max(0,(u-.036)/.964)))+s*.42
 const p=surface(u,angle),x=p.x,y=p.y,z=p.z,scale=1.05-.041*j
 const C=(col,a,b,c,w,h,d,rz=0)=>box(col,x+a*scale,y+b*scale,z+c*scale,w*scale,h*scale,d*scale,0,0,rz)
 const O=(col,a,b,c,w,h,d)=>ball(col,x+a*scale,y+b*scale,z+c*scale,w*scale,h*scale,d*scale)
 const roof=(a,b,w,col)=>put(new T.CylinderGeometry(.32,1,1,4),col,x+a*scale,y+b*scale,z,w*scale,.09*scale,w*scale,0,pi/4)
 const kind=types[j],red=0xbc3422,ink=0x23384a,wood=0x6a3b22,cream=0xffeac4
 sites.push({label:localNames[j],x,y,z})
 O(u>.68?0x9c9d99:0x747d59,0,-.046,0,.216,.096,.166)
 if(kind==='gate'||kind==='arch'){
 const color=kind==='gate'?0xd33118:0xd8c9ae
 for(let side of [-1,1]){
 C(color,side*.127,.192,0,.039,.36,.04,side*.06);C(ink,side*.136,.07,0,.057,.077,.06)
 C(ink,side*.184,.396,0,.11,.031,.075,side*.21)
 }
 C(color,0,.28,0,.368,.032,.037);C(color,0,.36,0,.423,.04,.057);C(ink,0,.388,0,.36,.033,.071)
 C(0xd9a940,0,.317,.034,.054,.066,.016)
 }else if(kind==='pink'||kind==='acacia'||kind==='pine'){
 if(kind==='pine'){fir(x,y,z,.49*scale,0x356345);fir(x+.106,y,z+.08,.284*scale,0x215338)}
 else {C(wood,0,.154,0,.042,.29,.047)
 for(let n=0;n<6;n++)O(kind==='pink'?(n%2?0xff99b8:0xffc5cb):0x648132,.113*sin(n*2.4),.282+.043*sin(n*1.3),.073*cos(n*2.4),.108,kind==='pink'?.102:.054,.11)}
 }else if(kind==='flags'){
 for(let side of [-1,1])C(wood,.208*side,.212,0,.016,.41,.016)
 for(let n=0;n<10;n++){
 let a=n*.043-.19,b=.387-.069*sin(pi*n/9)
 C(cream,a,b,0,.048,.009,.009)
 C([0x135ebb,0xfffaef,0xd52c26,0x138d6b,0xffc221][n%5],a,b-.044,0,.039,.084,.015,.09)
 }
 }else if(kind==='stupa'){
 for(let l=0;l<3;l++)C(cream,0,.055+l*.05,0,.283-l*.054,.058,.247-l*.04)
 O(0xfff8ed,0,.214,0,.113,.12,.108);C(red,0,.295,0,.14,.04,.134)
 put(cone,0xe9a51a,x,y+.4*scale,z,.066*scale,.19*scale,.066*scale)
 O(0xffca43,0,.502,0,.025,.025,.025)
 }else if(kind==='house'||kind==='temple'){
 C(cream,0,.145,0,.31,.236,.21);C(red,0,.246,0,.34,.068,.24);C(wood,0,.29,0,.37,.029,.263)
 for(let a of [-.099,0,.099])C(ink,a,.144,.112,.052,.082,.014)
 if(kind==='temple'){roof(0,.34,.241,0xd79622);C(0xffc230,0,.41,0,.034,.127,.035)}
 }else if(['pagoda','hall','shrine','lantern'].includes(kind)){
 const N=kind==='pagoda'?5:1
 if(kind==='lantern'){C(0x8b8c87,0,.135,0,.07,.24,.074);C(0xffcc56,0,.254,0,.124,.105,.129);roof(0,.337,.158,0x575853)}
 else for(let l=0;l<N;l++){
 const w=(kind==='pagoda'?.191:.263)-.019*l,h=kind==='pagoda'?.1:.204
 C(red,0,.053+h*(l+.5),0,w,h,w*.78);C(cream,0,.055+h*(l+.5),w*.4,w*.46,h*.71,.013)
 roof(0,.067+h*(l+1),w*1.11,kind==='hall'?0xc89526:ink)
 }
 }else if(kind==='thatch'){
 put(cylinder,0xe1ae63,x,y+.118*scale,z,.134*scale,.18*scale,.134*scale)
 put(cone,0x9c582b,x,y+.267*scale,z,.195*scale,.196*scale,.195*scale)
 C(wood,0,.104,.13,.079,.136,.02)
 }else if(kind==='stones'){
 for(let l=0;l<5;l++)O(l%2?0x6a625c:0xb2a597,.018*sin(l*4),.068+l*.054,0,.122-l*.018,.039,.086-l*.01)
 }else if(kind==='stele'){
 C(0xab9d86,0,.206,0,.16,.338,.096);C(red,0,.22,.051,.03,.166,.009)
 }else if(kind==='sign'||kind==='cross'){
 C(wood,0,.193,0,.036,.37,.038);C(kind==='sign'?0xefab26:wood,0,.28,0,.238,kind==='sign'?.083:.034,.042)
 }else{
 C(kind==='church'?cream:wood,0,.125,0,.31,.206,.224)
 for(let side of [-1,1]){C(red,side*.086,.283,0,.211,.034,.292,-side*.51);C(0xffd062,side*.093,.136,.116,.052,.069,.01)}
 C(ink,0,.103,.119,.062,.147,.016)
 if(kind==='church'||kind==='tower'){C(cream,.122,.225,0,.101,.444,.127);put(cone,ink,x+.122*scale,y+.5*scale,z,.097*scale,.181*scale,.098*scale)}
 }
 }
 for(const ct of [.34,.62,.86]){
 const cp=route(ct),ca=arc(ct),ox=cos(ca)*.3,oz=-sin(ca)*.3
 ball(0x867252,cp.x+ox,cp.y-.07,cp.z+oz,.24,.05,.18)
 put(cone,0xff8926,cp.x+ox,cp.y+.05,cp.z+oz,.17,.2,.15)
 box(0x422921,cp.x+ox,cp.y-.01,cp.z+oz+.1,.07,.1,.03)
 }
 const samples=520,routePts=Array.from({length:samples+1},(_,j)=>route(j/samples))
 const curve=new T.CatmullRomCurve3(routePts)
 curve.getPointAt=u=>curve.getPoint(u)
 curve.getTangentAt=u=>curve.getTangent(u)
 const tube=new T.TubeGeometry(curve,samples,.038,8,false)
 put(tube,0x614634)
 const gold=new T.Mesh(new T.TubeGeometry(curve,samples,.042,8,false),new T.MeshBasicMaterial({color:lampPalette[i].css}))
 scene.add(gold)
 for(let j=0;j<260;j++){
 const p=route(j/260);ball(lampPalette[i].light,p.x,p.y+.023,p.z+.022,.014)
 }
 const bulbs=[],glows=[],lampN=lampTotal(i)
 const glowTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');g.globalCompositeOperation='lighter';const halo=(rad,stops)=>{const gr=g.createRadialGradient(128,128,1,128,128,rad);stops.forEach(([o,c])=>gr.addColorStop(o,c));g.fillStyle=gr;g.fillRect(0,0,256,256)};halo(128,[[0,'rgba(255,255,255,.55)'],[.38,'rgba(255,255,255,.30)'],[.72,'rgba(255,255,255,.10)'],[1,'rgba(255,255,255,0)']]);for(let k=0;k<8;k++){const main=k%2===0,len=main?126:88,wid=main?7:4.2;g.save();g.translate(128,128);g.rotate(k*Math.PI/4);const rg=g.createLinearGradient(0,0,len,0);rg.addColorStop(0,'rgba(255,255,255,.98)');rg.addColorStop(.28,'rgba(255,255,255,.75)');rg.addColorStop(.68,'rgba(255,255,255,.22)');rg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=rg;g.beginPath();g.moveTo(0,-wid);g.lineTo(len,0);g.lineTo(0,wid);g.closePath();g.fill();g.restore()}halo(74,[[0,'rgba(255,255,255,1)'],[.20,'rgba(255,255,255,.98)'],[.52,'rgba(255,255,255,.52)'],[1,'rgba(255,255,255,0)']]);halo(26,[[0,'rgba(255,255,255,1)'],[.55,'rgba(255,255,255,.95)'],[1,'rgba(255,255,255,0)']]);return new T.CanvasTexture(cv)})()
 for(let j=1;j<=lampN;j++){
 const pr=postAt(j,lampN),p=route(pr),a=arc(pr),side=j%2?1:-1
 const x=p.x+cos(a)*.11*side,z=p.z-sin(a)*.11*side,y=p.y-.03
 ball(0x72634e,x,y,z,.07,.04,.075)
 box(0x453628,x,y+.07,z,.024,.2,.026)
 put(cone,0x2a3b43,x,y+.245,z,.088,.062,.088)
 put(cylinder,0x523f32,x,y+.14,z,.064,.02,.064)
 const lamp=new T.Mesh(new T.CylinderGeometry(.058,.052,.095,12),new T.MeshBasicMaterial())
 lamp.position.set(x,y+.185,z);scene.add(lamp);bulbs.push(lamp)
 const glow=new T.Group(),wide=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:lampPalette[i].css,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.42})),mainGlow=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:lampPalette[i].css,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:1}))
 wide.scale.set(1,1,1);mainGlow.scale.set(.65,.65,1);glow.add(wide,mainGlow);glow.position.set(x,y+.185,z);glow.userData={wide,mainGlow,phase:j*1.37};scene.add(glow);glows.push(glow)
 }
 const land=B.finish();land.castShadow=land.receiveShadow=true;scene.add(land)
 const hiker=new T.Group(),heroSphere=new T.SphereGeometry(1,22,16)
 scene.add(hiker)
 function shape(g,geom,c,x,y,z,w,h=w,d=w){
 const m=new T.Mesh(geom,new T.MeshStandardMaterial({color:c,roughness:.75}));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;g.add(m);return m
 }
 const actors=[0,1].map(f=>{
 const root=new T.Group(),body=new T.Group(),head=new T.Group(),parts=[]
 root.add(body);body.add(head);hiker.add(root);head.position.set(0,.325,.012)
 const skin=0xffba87,hair=f?0x45281e:0x302224,coat=f?0x008c96:0xe34c1b,hat=f?0xda3656:0xe89c14,trim=f?0xffc24a:0x167a82
 const orb=(g,c,...a)=>shape(g,heroSphere,c,...a)
 orb(body,coat,0,.196,0,.064,.091,.049)
 shape(body,cylinder,0x263948,0,.144,0,.064,.02,.05)
 orb(body,skin,0,.272,0,.032,.045,.027)
 orb(head,hair,0,.009,-.016,.081,.085,.071)
 orb(head,skin,0,0,.014,.077,.078,.072)
 if(f){
 orb(head,hair,-.054,.011,-.077,.035,.043,.045)
 orb(head,hair,-.086,-.022,-.079,.031,.056,.034).rotation.z=-.48
 }
 for(const s of [-1,1]){
 orb(head,skin,s*.074,-.004,.012,.013,.018,.012)
 orb(head,0x261914,s*.03,.001,.08,.007,.011,.006)
 orb(head,0xfff7e8,s*.03+.001,.005,.086,.0026)
 orb(head,0xf09367,s*.043,-.017,.071,.011,.005,.005)
 orb(head,hair,s*.062,.03,.048,.013,f?.047:.032,.015).rotation.z=s*.26
 orb(head,hair,s*.029,.04,.07,.036,.013,.012).rotation.z=.32
 orb(body,0x253944,s*.035,.213,.033,.009,.052,.012).rotation.z=s*.09
 }
 orb(head,0xf5a572,0,-.009,.086,.007,.007,.007)
 shape(head,new T.TorusGeometry(.014,.0026,7,12,2.1),0x85382a,0,-.015,.083,1,1,1,0).rotation.z=-2.62
 orb(head,hat,0,.064,-.008,.09,.065,.088)
 shape(head,new T.TorusGeometry(.081,.014,10,36),hat,0,.046,0,1,1,1).rotation.x=pi/2
 if(f)orb(head,0xffedcf,0,.132,0,.024)
 else orb(head,hat,0,.043,.071,.082,.009,.062)
 shape(body,new T.TorusGeometry(.044,.017,10,28),trim,0,.261,0,1,1,1).rotation.x=pi/2
 orb(body,trim,-.03,.232,.048,.014,.034,.009).rotation.z=-.33
 orb(body,0x35505a,0,.2,-.063,.077,.093,.046)
 shape(body,cylinder,0x99c8ac,0,.266,-.082,.026,.153,.026).rotation.z=pi/2
 for(const s of [-1,1]){
 const hip=new T.Group(),knee=new T.Group(),arm=new T.Group(),elbow=new T.Group()
 root.add(hip);hip.position.set(s*.032,.144,0);hip.add(knee);knee.position.y=-.063
 orb(hip,0x273f58,0,-.028,0,.026,.05,.027);orb(knee,0x23384b,0,-.031,0,.021,.047,.023)
 orb(knee,0x7b4023,0,-.061,.011,.027,.024,.044)
 orb(knee,0x202531,0,-.075,.012,.028,.009,.046)
 body.add(arm);arm.position.set(s*.061,.234,0);arm.rotation.z=s*.215
 orb(arm,coat,0,-.027,0,.023,.048,.024)
 arm.add(elbow);elbow.position.y=-.06;elbow.rotation.x=-1.12
 orb(elbow,coat,0,-.031,0,.02,.043,.021)
 orb(elbow,0x192d3b,0,-.072,0,.022)
 const pole=new T.Group();elbow.add(pole);pole.position.y=-.072
 shape(pole,cylinder,0xd8d7bb,0,-.076,0,.0045,.218,.0045)
 shape(pole,cylinder,0x322a23,0,.016,0,.009,.042,.009)
 parts.push({s,hip,knee,arm,pole})
 }
 return {root,parts,body}
 })
 const controls=host.parentElement.querySelectorAll('[data-role]')
 function choose(f){
 actors.forEach((actor,k)=>{actor.root.visible=k===f;controls[k].setAttribute('aria-pressed',String(k===f))})
 person.climber=f
 }
 choose(person.climber===1?1:0)
 controls.forEach((b,j)=>b.onclick=()=>{choose(j);try{storage.setItem('planet-profile',JSON.stringify(person))}catch{};invalidate()})
 const flag=new T.Group();flag.name='peakFlag'
 shape(flag,cylinder,0x694636,0,.17,0,.013,.34,.013)
 shape(flag,cube,0xe32c1a,.141,.274,0,.282,.146,.023)
 flag.position.set(lean+.079,H+.002,.035);scene.add(flag)
 let yaw=0,tilt=.315,zoom=1,drag=null,pending=0,stopped=false,breathTimer=0
 const reset=host.querySelector('.faceMountain')
 function draw(){
 pending=0
 if(!canvas.isConnected||stopped)return
 const center=H*.5-.12,aim=new V(0,center,0)
 if(zoom>1)aim.lerp(hiker.position,.93);if(zoom>1)aim.y+=.14
 camera.position.set(9*sin(yaw)*cos(tilt),center+9*sin(tilt),9*cos(yaw)*cos(tilt))
 camera.position.y+=aim.y-center;camera.position.x+=aim.x;camera.position.z+=aim.z;camera.lookAt(aim);camera.zoom=zoom;camera.updateProjectionMatrix()
 const now=performance.now()*.001;let anyLit=false
 glows.forEach(gl=>{if(!gl.visible)return;anyLit=true;const b=.90+.12*sin(now*2.2+gl.userData.phase),ms=.65*b,ws=1*(1.06-.08*b);gl.userData.mainGlow.scale.set(ms,ms,1);gl.userData.wide.scale.set(ws,ws,1);gl.userData.mainGlow.material.opacity=.90+.10*sin(now*2.2+gl.userData.phase);gl.userData.wide.material.opacity=.36+.10*sin(now*2.2+gl.userData.phase+1.1);gl.userData.mainGlow.material.rotation=.06*sin(now*.7+gl.userData.phase)})
 ren.render(scene,camera)
 if(anyLit&&!reduced&&!document.hidden&&!breathTimer)breathTimer=setTimeout(()=>{breathTimer=0;if(!stopped&&canvas.isConnected&&!document.hidden)invalidate()},90)
 }
 function invalidate(){if(!pending)pending=requestAnimationFrame(draw)}
 reset.onclick=()=>{yaw=0;tilt=.315;zoom=1;host.querySelector('.closer').textContent='放大';invalidate()}
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.009;tilt=T.MathUtils.clamp(tilt+(e.clientY-drag[1])*.005,.07,1.26);drag=[e.clientX,e.clientY];invalidate()}
 canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=()=>drag=null
 host.querySelector('.closer').onclick=()=>{zoom=zoom===1?2.24:1;host.querySelector('.closer').textContent=zoom===1?'放大':'缩小';invalidate()}
 disposeTrek=()=>{stopped=true;cancelAnimationFrame(pending);clearTimeout(breathTimer);scene.traverse(o=>{if(o.geometry&&![sphere,cube,pebble].includes(o.geometry))o.geometry.dispose();if(o.material&&o.material!==material)o.material.dispose()});sun.shadow.dispose()}
 return (v,t,L)=>{
 if(stopped)return
 const a=route(v),ahead=route(Math.min(1,v+.006)),back=route(Math.max(0,v-.006))
 const stride=t===1?0:sin(t*4*pi)
 hiker.scale.setScalar(1.06);hiker.position.copy(a);hiker.position.y+=.05+.009*abs(stride)
 hiker.position.x+=sin(arc(v))*.05;hiker.position.z+=cos(arc(v))*.05
 hiker.rotation.y=Math.atan2(ahead.x-back.x,ahead.z-back.z)
 for(const actor of actors){
 actor.body.rotation.x=.07;actor.body.rotation.z=.019*stride
 for(const part of actor.parts){
 const swing=stride*part.s
 part.hip.rotation.x=-.12-.48*swing;part.knee.rotation.x=.17+.42*Math.max(0,swing)
 part.arm.rotation.x=.19+.42*swing;part.pole.rotation.x=1.18-part.arm.rotation.x+.13*swing
 }}
 const seg=Math.min(7,Math.floor(v*8))
 host.parentElement.querySelector('.siteName').textContent='第 '+(seg+1)+' 段 · '+localNames[seg]
 flag.visible=routes[i].flag&&v>.98
 bulbs.forEach((b,j)=>b.material.color.set(j<L?lampPalette[i].bulb:0x7795a3));glows.forEach((g,j)=>g.visible=j<L)
 gold.geometry.setDrawRange(0,Math.round(v*samples)*48)
 invalidate()
 }
}

function landscapeArt(i){
 const skies=[['#255777','#fdcf92'],['#3e587c','#ffc6a0'],['#3d7ca6','#ffd6bf'],['#21466b','#f4bd92'],['#1a426e','#ffcf9f'],['#424f72','#ffd282'],['#447584','#ffe1ae']]
 const [top,bottom]=skies[i]
 const summits=[265,245,250,275,267,250,252],x=summits[i]
 const fronts=[
 '0,300 55,206 92,225 162,124 189,160 230,102 265,65 300,132 334,109 409,228 445,197 500,282',
 '0,287 91,168 123,202 193,100 213,128 245,65 273,106 300,92 363,172 385,145 500,291',
 '0,301 63,259 118,211 177,142 220,65 280,65 323,142 382,211 438,259 500,301',
 '0,309 91,243 146,185 182,139 228,108 275,65 280,109 325,171 348,223 429,249 500,291',
 '0,278 49,197 73,223 150,115 184,140 207,112 227,115 267,65 311,132 352,105 390,158 410,149 500,267',
 '0,275 73,215 152,156 190,81 217,65 277,65 315,83 350,158 422,221 500,268',
 '0,309 54,260 70,197 133,188 151,121 199,112 216,76 252,65 304,79 318,115 377,131 404,208 500,255'
 ]
 const front=fronts[i]+' 500,420 0,420'
 const path='M82 381 Q88 362 165 348 T337 313 Q372 299 317 284 L186 256 Q145 243 196 228 L302 202 Q345 191 302 172 L237 151 Q213 140 240 129 L'+(x+4)+' 108 Q'+(x+13)+' 94 '+x+' 66'
 let trees='',ridges='',facets=''
 for(let n=0;n<3;n++){
 let line='0,400'
 for(let j=0;j<=52;j++)line+=' '+j*10+','+Math.round(176+58*n+30*sin(j*.44+n)+17*cos(j*.14)+12*sin(j*1.56+n))
 ridges+='<polygon points="'+line+' 520,420" fill="'+['#98acb6','#708da2','#476578'][n]+'"/>'
 }
 for(let j=0;j<32;j++){
 const px=j%2?500-(j*39%101):j*73%95,py=314+(j*41%118),s=.24+((j*7)%17)*.048
 trees+='<use href="#fir" transform="translate('+px+' '+py+') scale('+s+')" fill="'+['#1a4144','#2a5b53','#153642','#427162'][j%4]+'"/>'
 }
 for(const [j,p] of fronts[i].split(' ').entries()){
 const [a,b]=p.split(',').map(Number)
 facets+='<path d="M'+p+' L'+(a-39)+' '+(b+72)+' '+(a+7)+' '+(b+57)+' '+(a-35)+' 390 '+(a+94)+' 407Z" fill="'+(j%2?'#fff6d4':'#102d49')+'" opacity=".16"/>'
 }
 return `<svg class="trailArt" viewBox="0 0 500 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${subjects[i]}登山路线">
 <defs>
 <linearGradient id="skyGrad" x2="0" y2="1"><stop stop-color="${top}"/><stop offset=".54" stop-color="${bottom}"/></linearGradient>
 <linearGradient id="stone" x2=".15" y2="1"><stop stop-color="#859caf"/><stop offset=".55" stop-color="#496780"/><stop offset="1" stop-color="#263f50"/></linearGradient>
 <linearGradient id="floor" x2="0" y2="1"><stop stop-color="#395f59" stop-opacity="0"/><stop offset="1" stop-color="#112e38"/></linearGradient>
 <radialGradient id="halo"><stop stop-color="${lampPalette[i].light}"/><stop offset=".45" stop-color="${lampPalette[i].css}"/><stop offset="1" stop-color="${lampPalette[i].css}" stop-opacity="0"/></radialGradient>
 <clipPath id="summit"><polygon points="${front}"/></clipPath>
 <path id="fir" d="M-3 0V-13H-25L-12 -34H-20L-8 -55H-15L0 -89L15 -55H8L20 -34H12L25 -13H3V0Z"/>
 <g id="post"><path d="M0 0V-26" stroke="#27343b" stroke-width="4"/><rect x="-6" y="-32" width="12" height="14" rx="2" stroke="#253847" stroke-width="2" fill="currentColor"/><path d="M-9 -32L0 -39L9 -32Z" fill="#352d31"/></g>
 </defs>
 <rect width="500" height="420" fill="url(#skyGrad)"/>
 <circle cx="395" cy="107" r="102" fill="url(#halo)" opacity=".51"/><circle cx="395" cy="107" r="34" fill="#fff1bd"/>
 <g fill="none" stroke="#fdf2dc" stroke-width="2" opacity=".9"><path d="M81 106q9 -2 15 6q4 -9 13 -10M120 87q6 0 10 5q4 -8 10 -7M56 72q6 0 10 5q4 -8 10 -7"/></g>
 ${ridges}<polygon points="${front}" fill="url(#stone)"/>
 <g clip-path="url(#summit)">
 <path fill="#f6f4e9" transform="translate(0 ${[0,12,0,-6,16,-17,-47][i]})" d="M0 0H500V187L419 166 394 204 351 139 323 164 303 130 289 144 274 127 257 113 225 163 233 118 201 154 172 141 128 189 90 182 0 248Z"/>
 ${facets}</g>
 <path d="M0 251Q104 303 201 318T500 228V420H0Z" fill="url(#floor)"/>
 <path d="${path}" fill="none" stroke="#203848" stroke-width="10" stroke-linecap="round" opacity=".65"/>
 <path id="trackLine" d="${path}" fill="none" stroke="#eedfc1" stroke-width="5" stroke-dasharray="2 8" stroke-linecap="round"/>
 <path id="covered" d="${path}" fill="none" stroke="#ffc35e" stroke-width="6" stroke-linecap="round"/>
 <g id="lanterns"></g>${trees}
 <path d="M0 389Q50 377 104 388T236 397T500 370V420H0Z" fill="#132f3c"/>
 <g transform="translate(37 376)"><path d="M-16 0L2 -31L27 -30L42 1Z" fill="#e36f31"/><path d="M-16 0L2 -31L19 1Z" fill="#ffc164"/><path d="M-6 0L2 -19L10 0Z" fill="#482c29"/></g>
 <g transform="translate(${x+10} 67)"><path stroke="#382d33" stroke-width="3" d="M0 0V-54"/><path id="peakFlag" fill="#ee4930" d="M0 -53 Q14 -60 26 -52T51 -52L49 -30Q41 -25 26 -31T0 -32Z"/></g>
 <g id="climber">
 <ellipse cy="1" rx="13" ry="3.5" fill="#102632" opacity=".58"/>
 <g id="person" stroke-linecap="round" stroke-linejoin="round">
 <g stroke="#1a2e43" stroke-width="6" fill="none"><path id="leg1"/><path id="leg2"/></g>
 <g id="torso"><path d="M5 -27L15 -20L20 -27" stroke="#b84225" stroke-width="6" fill="none"/>
 <rect x="-13" y="-34" width="15" height="23" rx="5" fill="#134955" stroke="#102f43" stroke-width="2"/><rect x="-14" y="-36" width="16" height="7" rx="3" fill="#79bdac"/>
 <path d="M-5 -13L0 -32L9 -30L7 -13Z" stroke="#fb6429" stroke-width="6"/>
 <path d="M8 -30Q-5 -32 -21 -23" fill="none" stroke="#fbc438" stroke-width="4"/>
 <circle cx="7" cy="-39" r="9" fill="#ffcc91" stroke="#3f2f33" stroke-width="1.5"/>
 <circle cx="11" cy="-39" r="1.5" fill="#253e49"/><path d="M-4 -39Q-2 -55 10 -50Q16 -49 17 -43Z" fill="#e6492b"/><path d="M-4 -39L17 -43" stroke="#ffb347" stroke-width="4"/><circle cx="2" cy="-52" r="3.5" fill="#fff2d1"/>
 <path id="pole" stroke="#fff7de" stroke-width="2"/><path id="arm" stroke="#ff8e32" stroke-width="7" fill="none"/><circle id="hand" r="3.6" fill="#1b3942"/></g></g></g>
 </svg>`
}
function climb(node,i){
 const {groups,complete,total,fraction,meters,lit,done}=routes[i],max=heights[i],name=subjects[i],title=peaks.find(p=>p[1]===i)[0]
 const doc=node.ownerDocument,q=s=>node.querySelector(s),fmt=x=>x.toLocaleString('en-US')
 const prior=lastAltitude.get(i)??Math.max(0,complete-1)
 const from=Math.max(0,fraction-Math.max(0,complete-prior)/Math.max(1,total))
 const next=groups.find(g=>g.earned<g.cards.length)
 node.innerHTML=`<div class="ascent">
 <div class="climbHead"><button class="exitTrail">‹ 七峰</button><strong>${name}</strong><span>${title}</span></div>
 <div class="hikerTools"><span class="siteName"></span><div aria-label="登山角色"><button data-role="0">男生</button><button data-role="1">女生</button></div></div>
 <div class="slope"><button class="faceMountain">回正</button><button class="closer">放大</button></div>
 <div class="altitude"><div><strong id="alt">0</strong> m <small>/ ${fmt(max)} m</small></div><span id="segment"></span></div>
 <div class="altBar"><i></i></div>
 <div class="altInfo"><span id="lit"></span><span id="remaining"></span></div><div class="lampToast" hidden></div></div>
 <div class="dual" style="margin:12px auto 0;max-width:560px">学完 ${study.cards.filter(c=>c.subject===name&&done.has(c.id)).length} / ${counts[i]} 张　·　${i===6?'验收':'背完'} ${stats[i]} / ${counts[i]} 张</div>
 <div class="nextStep"></div>
 <details class="trailIndex"><summary>登山记录　${complete} / ${total} 段</summary></details>`
 q('.exitTrail').onclick=()=>study.map()
 const list=q('.trailIndex')
 groups.forEach((g,j)=>{
 const section=doc.createElement('details'),head=doc.createElement('summary')
 head.textContent=(g.earned===g.cards.length?'✓ ':'')+g.title+'　'+g.earned+'/'+g.cards.length
 section.append(head);list.append(section)
 for(const c of g.cards){
 const b=doc.createElement('button');b.textContent=(done.has(c.id)?'✓ 已学 ':'○ 未学 ')+(study.state.mastered.includes(c.id)?(i===6?'· 已通过　':'· 已背　'):'　')+c.title;b.onclick=()=>study.openCard(c.id,done.has(c.id)&&!study.state.mastered.includes(c.id));section.append(b)
 }
 })
 if(next){
 const pending=next.cards.find(c=>!done.has(c.id))
 q('.nextStep').innerHTML='<small>下一段　+'+(Math.round((complete+1)*max/total)-meters)+' m　·　'+next.earned+' / '+next.cards.length+' 张</small><strong></strong><button>继续学习　›</button>'
 q('.nextStep strong').textContent=next.title
 q('.nextStep button').onclick=()=>study.openCard(pending.id,false)
 }else if(!routes[i].flag){
 const pending=study.cards.find(c=>c.subject===name&&!study.state.mastered.includes(c.id))
 q('.nextStep').innerHTML='<small>距插旗还差 '+(counts[i]-stats[i])+' 张</small><strong>全峰学完 · '+(i===6?'验收':'背完')+'后插旗</strong><button>'+(i===6?'去验收':'去背诵')+'　›</button>'
 q('.nextStep button').onclick=()=>study.openCard(pending.id,true)
 }else q('.nextStep').textContent='🚩 '+name+' 已登顶　·　全部知识点已完成'
 let paint
 try{paint=mountainView(q('.slope'),i)}
 catch(e){console.warn(e);q('.slope').outerHTML=landscapeArt(i)}
 const line=q('#trackLine'),len=paint?1000:line.getTotalLength(),at=t=>line.getPointAtLength(len*Math.max(0,Math.min(t,1)))
 const lights=q('#lanterns')
 if(!paint)for(let j=1;j<=routes[i].lamps;j++){
 const a=at(postAt(j,routes[i].lamps)),side=j%2?-1:1
 lights.insertAdjacentHTML('beforeend','<g color="'+lampPalette[i].css+'" transform="translate('+(a.x+(j===8?-30:side*16))+' '+a.y+') scale(1.55)"><circle cy="-25" r="33" fill="url(#halo)"/><g class="lampRays" stroke="'+lampPalette[i].css+'" stroke-width="2.4" stroke-linecap="round" opacity=".8"><path d="M0-58V8M-33-25H33M-23-48L23-2M23-48L-23-2"/></g><circle cy="-25" r="11" fill="url(#halo)"/><circle cy="-25" r="4" fill="'+lampPalette[i].light+'"/><use href="#post"/></g>')
 }
 let prev=-1
 function frame(t){
 const v=from+(fraction-from)*t,now=Math.round(max*v),count=Math.floor(v*total+1e-7),L=fraction?Math.min(routes[i].lit,Math.round(routes[i].lit*v/fraction)):0
 if(paint)paint(v,t,L);else{
 const pt=at(v),sign=v>.98?1:at(v+.004).x>=at(v-.004).x?1:-1
 const angle=t*Math.PI*2*Math.max(2,Math.round((fraction-from)*len/15)),stride=t===1?0:sin(angle)
 q('#climber').setAttribute('transform','translate('+(pt.x-(v>.98?8:0))+' '+pt.y+') scale('+sign+' 1)')
 q('#torso').setAttribute('transform','translate(0 '+(-abs(stride)*2)+')')
 for(let j=1;j<=2;j++){
 const s=(j===1?1:-1),x=(4+stride*6)*s,h=Math.min(0,s*stride*5)
 q('#leg'+j).setAttribute('d','M1 -14 L'+(4+x*.54)+' '+(-8+h)+' L'+x+' '+h+' h3')
 }
 const hand=13-stride*5
 q('#arm').setAttribute('d','M1 -26 L6 -18 L'+hand+' -23')
 q('#pole').setAttribute('d','M'+hand+' -25 L'+(hand-2)+' -1')
 q('#hand').setAttribute('cx',hand);q('#hand').setAttribute('cy',-23)
 }
 q('#alt').textContent=fmt(now);q('#remaining').textContent=now===max?(routes[i].flag?'登顶 · 已插旗':'已到峰顶 · 待背完'):'距登顶 '+fmt(max-now)+' m'
 q('#segment').textContent=count+' / '+total+' 个知识点'
 if(!paint)q('#covered').setAttribute('stroke-dasharray',(len*v)+' '+(len+1))
 q('.altBar i').style.width=100*v+'%'
 if(L!==prev){
 const wasLit=prev;prev=L;q('#lit').style.color=lampPalette[i].css;q('#lit').textContent='● 💡 路灯　'+L+' / '+routes[i].lamps+' · 每学5张点1灯'
 /* 庆祝由 checkLampCelebration 统一触发，避免登山页重复响铃 */
 if(paint)return
 q('#peakFlag').style.display=L>=routes[i].lamps&&routes[i].flag?'':'none'
 Array.from(lights.children).forEach((g,j)=>{g.style.color=j<L?'#fff297':'#627b87';g.firstElementChild.style.opacity=j<L?1:0})
 }
 }
 const activeView=q('.ascent');const start=performance.now(),duration=(from===fraction||reduced)?0:Math.min(3000,1450+180*(complete-prior))
 function walk(t){
 if(!activeView.isConnected)return
 const progress=duration?Math.min(1,Math.max(0,(t-start)/duration)):1
 frame(progress)
 if(progress<1)requestAnimationFrame(walk);else lastAltitude.set(i,complete)
 }
 walk(start)
}

function trailCount(i){lastAltitude.set(i,routes[i].complete);return routes[i].complete}
function nextTrailCard(i,id){
 const r=routes[i],group=r.groups.find(g=>g.cards.some(c=>c.id===id))
 return {done:r.complete,next:group?.cards.find(c=>!r.done.has(c.id))?.id}
}

function garden(node,k){
 const doc=node.ownerDocument,m=k==='y',s=forest.S,moon=k==='r'
 const q=selector=>node.querySelector(selector)
 node.innerHTML=(m?'':'<div class="planetSelect"><button data-k="f">森星 · '+s.target.trees.length+' 棵</button><button data-k="r">卫星 · '+s.rand.trees.length+' 棵</button></div>')+'<div class="planetary"><div class="orbitview"></div><div class="caption"></div></div><div class="planetList"></div>'
 if(!m)node.querySelectorAll('[data-k]').forEach(b=>{b.classList.toggle('chosen',b.dataset.k===k);b.onclick=()=>garden(node,b.dataset.k)})
 const list=q('.planetList')
 if(m){
 q('.caption').textContent='插旗 '+routes.filter(r=>r.flag).length+' / 7 · 点灯 '+routes.reduce((n,r)=>n+r.lit,0)+' 盏'
 subjects.forEach((name,i)=>{
 const row=doc.createElement('button');row.className='zone';row.dataset.peak=i
 const r=routes[i]
 row.innerHTML='<span>'+(r.flag?'🚩 ':'')+name+'<span class="mountname"> · '+rangeName(i)+'</span></span><span class="lamps" style="color:'+lampPalette[i].css+'">● 💡 <b>'+r.lit+'</b> / '+r.lamps+'</span><small>'+r.complete+' / '+r.total+' 个知识点</small><small>'+r.meters.toLocaleString('en-US')+' / '+heights[i].toLocaleString('en-US')+' m　›</small>'
 row.onclick=()=>{sfxSummit();study.trail(i)}
 list.append(row)
 })
 }else{
 q('.caption').textContent=moon?'随机刷题 · 距下一棵还差答对 '+(5-((s.plant&&s.plant.randProg)||0))+' 题':'森の惑星 · 已种 '+s.target.trees.length+' 棵树'
 const entries=moon?forest.LEVELS.map((sp,i)=>[sp.name,s.rand.trees.filter(t=>t.lv===i).length,sp]):Object.entries(forest.SPECIES).map(([l,sp])=>[l+' · '+sp.name,s.target.trees.filter(t=>t.l1===l).length,sp])
 if(moon){
 const maxLv=Math.max(0,...s.rand.trees.map(t=>t.lv||0))
 const next=forest.LEVELS.find((sp,i)=>i>maxLv&&sp.need>s.rand.correct)
 const base=next?forest.LEVELS[forest.LEVELS.indexOf(next)-1].need:0
 const pct=next?Math.max(0,Math.min(100,100*(s.rand.correct-base)/(next.need-base))):100
 const progress=doc.createElement('div');progress.className='unlocks'
 progress.innerHTML='<div><b>已答对 '+s.rand.correct+' 题</b><span>'+(next?'再答对 '+(next.need-s.rand.correct)+' 题解锁「'+next.name+'」':'全部树种已解锁')+'</span></div><div class="track"><i style="width:'+pct+'%"></i></div>'
 list.before(progress)
 }
 list.innerHTML=entries.map(([label,n,sp])=>{
 const locked=moon&&sp.need>s.rand.correct&&forest.LEVELS.indexOf(sp)>Math.max(0,...s.rand.trees.map(t=>t.lv||0))
 return '<div class="zone'+(locked?' locked':'')+'"><span class="species">'+forest.treeSVG(sp,31)+'<span>'+label+(locked?'<small>累计答对 '+sp.need+' 题解锁</small>':'')+'</span></span><small>'+(moon?'<span class="pill">'+(locked?'待解锁':'已解锁')+'</span>':'')+n+' 棵</small></div>'
 }).join('')
 }
 try{(models[k]??=model(m,moon)).attach(q('.orbitview'),true)}catch(e){fallbackPlanet(q('.orbitview'),k,false)}
}
function refresh(){
 if(!study||!forest)return
 if(!visitor&&bridge.saveStudy)bridge.saveStudy(study.state)
 const done=new Set(study.state.mastered)
 stats=subjects.map(k=>study.cards.filter(c=>c.subject===k&&done.has(c.id)).length)
 refreshRoutes();checkLampCelebration();if(el('reader').hidden)go(screenName)
}

/* ===== v.57 BOSSブラックホール entry (third body on the universe home) ===== */
function blackholeWorld(){
 const group=document.createElement('div');group.className='world bhworld'
 group.innerHTML='<a class="bhart" href="planets-blackhole.html#past" target="_top" aria-label="BOSSブラックホール"><span class="bh-frame" id="bh-home-frame"><img id="bh-home-img" src="data:image/webp;base64,UklGRjifAABXRUJQVlA4ICyfAAAQfgOdASrQAtACPpFAmkklo64kKxP74cASCWNuksFXK4bBRo0qeMV78frg2Pdrxv3Q5eO82FKv1TOn7GdiZge5D3zylPZv97zfelX+V+ox9vnuM9WfnY82fzSvRR6tD0mfNi9aTBJP+T/uvTz826Xn6P/u/1vtp40/iux+/R9Z//V4h/VrUI/MP7N6Jn+XiDAL/TPNqoFfXGoF54eJtQI/fHrE//Hmo+6fYJ6byAywv3nj5gsuGgJ/woLBP41jYlFY5RlpaoLRE3QORE1ggdVkMjLvZT5qCD1sRfHU+kNP+Xu25Puy8wONvDnMq4Oup8ETMAgSgXpWysxwDIM8IEU0ngH1i4KUglK74qRU6LGnEk+V7A2r8aoZp8lfEIcTEGeZtd3dTqmf81CifU5LoJkJLEhREhQJtIvpM0S4z7bXfGQoigOpLtWZb5ljEyqWRdcf8EuPpUZixgpBbv1cfVF1qQhrUWuda1uOfvzCgkMLWmBiW8ZnlSI7uobof6EhZpBuvnD2OVxkdwBDxoDFsmcgXHkjauLqPDes2RarD/l5kG67szVkCa4yWbg3W0Tvy/kHY0cR2rrm4QCK5HoA5GbHVjtHddQwHVHsg0tfvBLjBP93yH+2YxhWVv2KiyClnDlkJw2PeMAeSuP5cayoYlRsgecr0PwUbp13Pp7UIK6WWdSB8mxLyrAgzKXqL+ij5J+y4tRBOG1gGLfb40Ujt9eHYQckPGx1H55rOOl9J+/0bAz8oA5EJaTdr9mUwV4HGfhxK4yZca34wBqNxy8XXZNpV4e6i51wqcpknJM6l8ks7X0Kg4lYZiv3zO/Kkm9w24BxwByOJV5GM2eiN4rPf31JdvWneWhFVPufwi0TXyWZKDHxV1focM6q5ePyLE3AiUIlhE/EGdcd/SpMFxdEYkQZxW8k2XOAeBjkZuAiPErOvpHdb9o1hI/FY+as3FDDJw5j8xglOryCYBENasiqLI51pCRO5IoxVc8C0NzTjJSmF0PiJP1zKSnCg059//Wkc7I3LRj6szDTTcIj8ehGzP0SbBXCQjZ1PX3+Pf7S4SjA4M/9ywNbv/OIDdx1C72jTAq62n1eB05CcBvaRK16/9J9OBvGHljHHXRBNW3gxrrTwOuaV+9E0rjvH0+eh+iS4IERax26Tdr5gO7/ONKW070b7OqftSQemUGI02dcJaV/8nDrlqz3hXjOO50TmtNW+/SZILsYMP8CFpFHz76Y1yWI3UThYcGORndJdpj2Zt2W4VSP/0FPRZcu23jMiy/tR4S/0nZO8tcVpev9uh19/NMGHZQiD1oNH/DQ+FsUf8AsJOAoRuk67Yprh+DVc+cATFMunxQRNL3GfIqcuGzXyzfgkkxF9o6mhL2ou3YfOLR77gKx1hk10nw/GtK42gVetatfIFbxyNRHSGcCrhE7+MfZTr+YY6sldRnr4U6dgtTQbI823OcnqH4HlmH7zs0Ov5MaVmjrtFTEqn6vDr3jReDAxstpGI7/W05QfpwB3CT6FSZa94HvW155xAq9m7pBLI4mPyS93EuZHtrQfC5X6Jy4757mLP+jfzvpddHHFXqzYKIDh/PYFGMCeBo0FvoQPiCUOX3FtI0wXEe/iUgZSkmN2cvubaHXDR+GVQTrYxhnjPaoG/TA4A3eVr/XGl9kP8YIKLw7ZsQbTl2MV5uw0qdrotr5xSQZwD1DZqHSaSZnGhQABfvAvyK2bjVgHG4YADz/wKCH0/i8QXU8mBeDR32s41IL/X5rQQxCyBFglAFjQ2+He/4pwRsgG0dQPUmZaXEXURqrKmEA8tZzwul6j0c8EerRtC5Zw25v4XMHG+8ENk7ZTfcszFUxlnCwIwHD9rWWiwJyaGmuSd6oZUSd7sg4CBkr98vGmqrsruSLGdb8QTO/O3T3EiQ4ZKV+Qwxob65evDSW1UU/XFyf/EplWS1cHQSlHkhqYjFJU/2P/+gJvb8ySuJSxdnFq6e/DQ23GCwfc3wNPkeNM6jcsAu0MYosWufD43Z1its4rkoWirRR5XFmgLPuACfL4Nz5XzyXZsOnCDPEOBuFVwTZ49m+LSG5SWKg+TrattyOOORdjIYuLDJLNr1/hWWEEU3P6rPSez94K4lgB8JIwQJm3xhPigjqqPBBeeeJP3Cx9UEbVlqgcyaefdu5o4H5QzZPR0gyF2LScGyRuX8i71zbxuWLn/O/8Qrg8tWi9wQj/m+zWDYJSrIYGUO+J3nUxX/LdiL0VoomJlrEZ4e9dkr5m4n3e9SgbWTupC9Oi87UInmSfNML3I/SeYYk1ZtlgMgvlo5lVpxaYfmC/LSHDg2+TLMbw51PSpY04JNsDeBOhpF/9t2xUvHz6YKuGTWg961Oqbriik3H4/0d4Ng986IArryfj3KKqNRlpd8k3LGlXMWNkufofOtJ2+o1rIwPdnH8vuNftXH7g+AKoXbLNo61ve8HTKqPLYl49RGRFlZWJZKZF/ClrN+SLhXnKtj5XVgq9DwqXLI3Wrd0FudIRzz8tXju4hRhEg10x4vaQ6CDijsiGWjXJZZWDH+Lp4t3xyMzq/lRrdDBGgQFEPjsVIonlv3BuePBnLg4FhJ9ATHJVWqu0w/U/tG88wO3uvPb2V+H6tgW99Idl6Bltf8FklPgACMkmoMjOLTvu7k3Ek9PGaXBvBGEZu1DEMcvGiE3bhbjKw6fdUX7CcR5cK7l8pA6f9vIIegEeW5l0rl05pAyIRKn0Qzni8A2uzHYg9wAqxItD9VRNN+l4Ddit5nGPh17V7znI7uatTfILlSDrGf6+6uJ2lnffHfirzMs53BMEDu+NWXVtqvngpG19kKuay8cPW/wi9aIiMixkoITza435bhXyz1mbLJvOU40HwOb6qyQZN0aeVeNJ2CjbdxJALo2hBz0yFXyMNTvdmZqoaCrgjId36yUq1PhavVyoMUhrPmDGQJEYa84lUgdfbFVw3N4o23Tk/HqYXR7X4jvULVf+x99ytK2jmEc/bP99f1SxyUnDJhtlXT/PZFS7PgCg420r6ssDm8PwM4lHX2AvaYpDxzO27e8ywn74w509YnZ7DyrDw4F8qfcDJll0/Vy4OyHaafpnylngbGSB9iBkYP25gDu1gt5uHm7N4QzwRfdX9QGEkY9d5YQ7354flSaZLpAyxH0mryW/kAV/1XbSPGzqT2WXTEi0Uqvxywic5wqrcxnf5+oO3a8mwvXeA8Bt34t5VNICuDXmPSgXF6mpf92wOyHnwroHu/p4f4W9O653E9U6D8pT/6znIO5W7BhYPFr9QvmfXJAB81HJrlt0EmgGaawe0WLLC8p2E3W83RTC5QzgUqkORc0E+zgTRkzZxqP6Rh7LIPGivU3YijvL6Ew+vFzdzEvqlhrNjTUsOz7q2+ARvyZ/HNejVF2eG2yL8RaXQzzJRaunP9PNDtojEHkycQ93FZP8pdK1cAB4VR6+L+/H5nqp8xWr91djYFHzFuMrERzRDb/+VMYj6oPA/KONsY3zNR2HGm7lhoUMiiiEn+5EAH4awNjeayqqQAeEjLVs5PVaCsgCyJlJTy8X3ZHlVKgPqmNv0sICD6+7hPn49QsxrgCEXRq8OO/aKxWOovkSErP5yRNy6DqSp6dK/VVSlki9ZJ7yOPzT20whS35rMAHBuZu8sUosePpV82zfAtFcHqb60YCA9bLA3dD0WR+D821uFq2R5CF7IciEhrpVU6snKiRfm3GPyBrJ8j6qG8iactt6tOoc5RoOaIWEVtW+Ki5qP/1OzmqZD7sxXj8MDnGbDjdsPapgzTS2sKYj4UQcos3jya1ACuw6bPPNDMr4ZUNLN4c74l3h1kB6aWwPnx64DpiNFmE6Bj8+JJpBt4zPG3Cw+PhphFDC27wZdXSWL/aOo3TMl6m3oBgjRY9bwRuTvjvjMuXYTtBsp2r/aGS/buliGhS4Odts0Y35mbtfwQaY04PunTSeWOAsqy+bGffCF8u+Mc/LJZPyKHol52rY6CIfkSG7qkiMZBakbC9aK2xBBpbI7MkfgoWtRj7FSIqc0JIpnZ4zUvCsU1MD1CcMt7evXznMehG3ztKrYBUXFvvBJMqYdTutM9YAx9V2ciNg7rvoQZYXgu5URHbLIDdFiyYvmz8dFwieVbzJgC+mpczIUWGBcjv77Xm4gGMNvLATf1+b0mKnmt+F2tsoeLLTm0InA8Qb8vMXokIDD1OuGA7S6pO6Y8MamRFbTGSzr49YYRxlS0RzM4cMe/Is34m2Kfs5+j2rdFX0N9wURI3ljQ0C0VjRvWPTpEtpUzz2/J4B96jwGnOZB/MbF1jDlbA9NXRfL4lsBKpStg3J+YiT9y88uX8ez4KhsSGlS0miu3W7kDuNJdL9ilyWT4ZsM6Shkhw3sxQTs3JvQOovKsBkk/fSUVPhDv3F68t/Zz31h92bTdrFl29/IAcwH4gpZ+XfBZgkCmtR8z4LvLrZZXQzZbcZzXrCGFtDiwofUTc4c2s3wpTbWtTaftkWZRN41ZfOSBRv2Eq5eLK4K/Ou6MQ4/TR0kabFdfvC7LBY7x/BZZk4DY/WwO1vmMaErwXIsIy4V2BmO0GwMO0ReMToWl82j52o1ONEwJ6eIxzlPKaz+t/O9+Cys3keBfNlVm1+/hQCTxGEOlB+UaD2JslRHgUY6iwODggv63l6fg2b07wVbTAzG9MTq6pr/r9+lgQdBjVOLhO5sCSfGGlAAd9AM3M2Ye4zeC5HceghR4i9RFL2X3vXDNjjZyuihsXVhoL3ACvHL1/g0fk8cn3e8cjKbLj+2dyZclOaY9bAWhm26CO+m2zA/+BSN2Nns8Oc474N8nAxOd9mUuK7Dy37j4ccfnJ1a1rzqGYwLda+8G2EasQxer2Vzl5BrrWQMJKqye2LkqQ1UFn2XkSmtYtNodhku4pTkTeAFAI6kJN8u0a25tOXgmwl30bV7SmoN+iH+6taHBEGdGMeo5/AErocy0D3RbkvYfEp6RLjuTmNn0q1fSOgNt28ztIbFNXqUHAw45z9z8tfHpB/NixsNlsNpuYnnk5CS03dIaFYJC2I0+XwQ57yfbev5/DkffYU0pNBAP21TXyP/Gwm7/uNndmpYuv8x5znKOspnw9iZHyPr3D6h6ZLN527xWZVGIFZJqW4szj9+x8MlVZdwfIcXxyYjQtyI/oQowzgV9mYgFXJtPZ8874MUg4vbtSyQL4u9qfr+SszB5h+/pZiSQ6aLIq8OH2BBBfmSdxzOM8MIe5Hw2UWvGGYZdME2xdMT3SCfRFiqC+C7oZd6abqMzPipy5fbZSUFP5DyBy0tNzmyazTPC8dVAmqi6Xpk9nLUJQ11jXF9Voq6ZLLduJ5dG3ENnAaqzALw5w8Wpagu/SC4ByCg3bNM3lxWOChAQIvasZQqwt9jXcP3tuMT+CqXH0g454wqgudG/ftJ8TDsbPv5e9Z9eE37aHE6M+xfuZsWEKTEoy9XuGhShQcxgTQljVY/o9Eg6q6Wti4fgpZuXMCh4DYw7P9C+UGxvgPTCzvvwU7L6kuBMuRaF76QqHZAhvI1yNlHqbMC0todt08jvfevbe8VX5y0gERWlJ7H4kWFxMTnoAWDJJfviZiWcJjT6OzMzTD81DzWz2yFuu2mkcMqycFIYIOVLnCh8tDZmuIXsRbuJ7ZjwY7edFUz1e/GWUxOBdPv/kVXKPtK1+GfLslE1pPdhbHWF8GJ0bziYrMX/srMLuUYbibsiXEhaT1NOa0yTL4ITWipEOiz2T//9h45nJsJ2XAocM8TAUM2pp2It6suggvh24TAsHwuF4yK/sPm79xfy6XWeZNv/EE8Lb79agScZfr1snWs2cglYwExFlSMD8C7E+fbOkhhe21Od928aHunDIecS81aRgmMqXL6ojVR8nvqO/RSe7WSINBkbXOAfp4loHALSE6bJIncln3ObwAnLbpPtG6sZAvN0z0b5I9aHkaVmsnuUPKl5pjlEcDRSeuSSpwZg4nX/FVx04nnrxWlfFRPSXQEspE1ofhSMRuf/96M2bSOd7vZOUL1ZfhPnYyLGnTF3rMRKm2iULbvnc5XNf/ugG+s6ivStDvoE5Ey/A5zU0Bja5vK1QlvJ30dHWqd8CYDSWIIRyABOeif2HUNen1/pLBEDXOkXHv4xChzL1dxGGio6BYLk7Dc2OUr2OCb7X71dy+uENOuU6ja8US3joPHw5XVnCuw/knO48UlG0sF/P09cAhKyTHvr0/9JbzpqZudxry0U3iITjv7dODSj8dgIbw0EF0+7Xc3i17WgYxUuJxQ++p1iYV9EmVAwrjuh679o2uc+i+GBNeGa2OQi6JPwK1utPSWevwBer1tkCxYATrmHLw2XjCmtAIy3vixcP7VhYHnOAzchilZdm+dHeAio++WKOOVILwb87IJpdZlcIebS7RvxoRjKxYd5m31yZj9ypZi9SnvTl6gmfq20rA/561pIearwj5bHnA+1NZXW26c398FW3ACV/4vSy7OdQM3/urG7gtKdJIeaPccNDJ8VR3/Os0cuA7LXHJIWd+CoUfZseF7AW4VcGktV32dmYV2AtO+74jTkhsMfZcYbcKTd7gRQvvKI47yfOPxPOzUg7vR2qBQO0mKm3MQs+t9cmwhX9Er+IFKzFtVPBMdu6Qn0/vtlIiwLwQoBEwf/4KVcT5sJk6qL3vxAUXMtdkoctTzSqN17l1sbdnCojKFJtV8znhEBo6r5s6XBLPPF9Mz0PJyW9w+iZEYXW3g+Yswr+hiH3RoGbJ41fsRp3bJIM3h//3ukIffwP7BoK4B4o7BdXICOE3IG7BPxslr210IVkHZhkHy3QfrIk/tk8wwJYC07T7FUZnZknMIjThhrJio/K2U5swoQ4qE7azuGhqqQn+y27e/MmDys6L3vPtH8tmazFgHF1MiYzYAQ764HTttDtj20tqmsCpYMxk6uOoahfOM7vbAfm3tKpPN7u8fnVWLSKZEouDAx0pw7IyyRx2Gdlry//+vnLlJOlVevYv7u7ZTOvznCy29pILfk55jq+caGOROinb74wxImvvK/B2PXIetlg4uKB4uXtO7U/vPooMw64Gl3OT7xk7VCezP19N9daK6Ot65AR9v+//THhkn2YRl18P3E0h7WTXchRvVxpyTGyfRzoa4/Z9CFY5V8+U6SWe0pkYOGk1oev8Ifp5qJc8Yc3hVxvNV2jweDaNBpZ0i4l0J+tC42ZUFtvglFbW0cVi39u5wJ86476ZzheNliw+sTuRQjYx9u4HqzXhA98RrPQZMo5RqNomAeZs3z4aW0lS4ZPrYFMor5LiSe3VrMW8IVAqclyu9Kr4nSzFFx9YhF8Ig2f29a2NZRH0ZeALP2uNWex+VSAZlOA6hzh27XaN5elyjAhkuoz850JjdtILX7pnVqvhxvs+qKYtE/VcmJKDZOk86VtPvL9wdaHu6kxgPN8k0j6yLHXiC39I90eYzfk7j+3q7jqfsGaGIN5gpH8/pitsJ7WRu2DLuHY+IhMY3rBs7kYmI1GMuSjIhPKxzdsncOZO7dW8EgzLXwSn412ro93JFpZsWWWq1tkP3z/JboL65lUOIkH19rGDW3+ftJ3y641WyxLI1Q4Ck/GGsOdEA0SwC8Jv/XznzsLAcoXG5BFziJhBzxFT6wVNy1p/2nq17S3bVz/F8Gs7249/de55u8PFj4C+QjL2nrMtfl3yut5AXRFFod8cqZIuP8V3n1HUPjFFOj9jbRJFnnZaI7ulxrt/dL3gO6yXQT45r9SYSDVS3unEGLvZZnrTWIXfFBnHofH+dxx99XDB9R2ClNWWHsBc+rpj9CONXexRqOimZdVcbbT/pND6jcSJHQqnrZ3r1hw92PWudHs30s2kEEHHhmBiVbmDO3aOwH8+OFPfmc+Zl7kIr0r8aC+n1AF2XRQUEyWJBDV2G3Q7FlomfJJlmxBtDNcJG3g+0xqZkDU6O9VB8760q4Rg4d4uT0X2s0aSIhQkZd5FRLPNyrnONy0tBEodikEKDue71bS12OX80sDPr5feoO8nyDgzpZxA2Wz1lC5RZy+5iamWiKJNo0VIPQ7Khher9GAMvtIIK2EmtOhyaxNii7BwY58Fq9F4Mj6LRIyI7wCYYmOVUaumW8sP5t6xgJAqCPoEJtoxg76ZNEV5bAIkZlgrMxZWEPEw9vSk7Qb7B4exx8tGeavXlIw10yzgxuF0rWedvE4rthP8sAuPatAQUVcGXLKmDqO9/c1Ag75VOg5QDwyBgpPdvtwzl6kpxdK7Ltrim807ogParOJcsMfrOZO4uvIA4+0d8F+ZnxQhAzRaXv89yKqRCw2CW5m/hQMCUlKYt5EtA9hVdXb8hKhmwuF+Y3on56bLwzsC9Jlzs60WIegJdLD2yxq1p2DPwZQ2H3o82P5aXzyaBboloH4UHEtdn+Owgyw5B8jsO4H7tvGCrLDzI1WhgDm/XG9yTj7cQ/x5WGDDMyac4FKmrIn8iGjjK4Njhz5LfhmxKgXNqouiJNWnKPOpXwmv65EXLxy+tP4xKsVAYZ73MLbmfbvt62D2oV6hekBaPqCURV4FgFcHzt1vKFBLzSKnlS9Pak3ynlpFeldGGiDzomZItaMRfbTfAQPI2UZnCMFCKulE3/YN6N67+il1tMPy0fQS5T6JRLHUKOzZJbdS+OHNzSkS+UetlG6ffFo78HIsS3WCOCDscCykUhP/lx/da2fFFb/R8VjUqxn+ljGPPobhT6rb4OjucVe1KRYQXvOVEIL1xSFcrWnwaKb9o/5pfakAkI/z8BpC3XoRJE4k3h61n5rPRvqPJ5dLLMF5BZTW2J7uiBk55RgrNM1pZ4wkL+O3ChAaAwpo1dL5fXDz/dnDa/fvgS3HpOLYt0CtE6gwwvaKSKrFnDbF3Lsk8DtXU/i/XGpJBZC4rnRxbFuz/D7gXuJ9ioVWGe94+5rFyPd9heJSQD4v+4yB6SuNmLu/ceKDVNB4uoOZdHz0+j0ka8NU6cmaNo0Yx66w1w3Hp9ElFv8NHyz/+/VRAX5dBr5v71EE3wyQZrCBUMss00r/66v/8ULUOKg1daU6zrNDLu7eWVctMBXx1gq5MJvtMeBTb1vr9Lvk50vBIeJwhgxDRG6YRIrN8NWTnOXVh1EG1CXzHpGNCJgHEFo+gxmfQUXlVqvRVLXnN831lTqKCPWyQWOGqH98WUwxEgv/aszYqgdZZIi01yzNGkyLRlqRHNPFJeG7l20WlbZhCU2l6QGn3GVXwqEB+giaJG9Jr3mRUhTJiNTgT4T1bn6zOajr7bVMFKkbNKKjmkkZJ2gvbYYkRAx4FEht4t1wPXyxFvt2QWs96Ogw0mcsBF2q0/RucBt89c1f8PhXMCPZsi4YquvqLI24MGbiH6gV2beklJUYabA150EV3xLLwrn9oIwsHBTQFPILM6/2FTYXzrSTfggPzSOZMYmSW/rSjle+u0pYyFaFulw5Clv0qw9Ig0rrTDAyDJRz9zXVuVryiQm+2YAakAUmdqQfQ+Z+2JDybyjBtTbamLesfJMuD4/S9z/71LfUmlgAIoO14sBqMf3p5tnOz01ZX+wAq1vQzCqKCvm0AAA/u/DnuOEzy7B94uK8+IB4crKVv+0bDDhxZhgcVf0P/EdhvwOQxV36e1rVwLY3cjNeowltL9aXdu1ioK5qtzmAR7QYA3nlF+37W36oHipcJRltPMKhFvxDI8JCFmSRkycqBWwZJJa5vhFO7aI/leUBQqCTzMWIW4WHGxzRdpPqm+5KP2IkN6Wd7/hWM43fDrZveReK1kof0u3oi3v0yGaoe+N6/30wLmLoM2CPeMw44WxO8Me111Z1TxAzsVLnwU/PaQMz42wQMQgNUPxaG8/ZuaSC29n772iCPA996NO6JSJcgJmXxrt1j+x/bliSnh7DS+nSCEJpH/SvOMUNezDt/xKOq2oQonoPUB23oQcq6VJJ4XILoGuOeSrnpXOuJZbnFxrvm208h0RpQhUZxJrMSaLukT0OFCPq16L1eiTnbfVfgUyNJRp+muqLecate/NiInFp7Mca9UypDmi9TKLf6VBtfK+nRMwSK4ZMiSGyqZL8rNZd+POQxITwhbB38pQTWYdL7eHXAEA42z+Gnglu5N5WzfzwT43JRfsp7ovlIGyyAFzZCKhhpMhqb0ewd+IfvxJY30iMyGcQ7r42qIcf8j4blBZDA205n/sPaNKDI8Pyl59zeFpp5fKov9Oz/iGytRyaMpnm6MuNsAHkxXSbTMSxvFL8zsRgZdMd6ciUbW71YDW/zWJLvjx30cMJ4+7Jap0mhWaobYyB4YH77JVoKlTb1l5UClKSm2g6acSwUqsjBmRzjiOD3RJOm++RhSYoG1hIWUYnZ6xDyJeRf1gvnpqvLI2D0taLAFPHwfk8X3E9s9LIkDLP6be7pJLYc2SFUmTydmufIuE8lYm9YSn8rngdvLf/sinDJT2owU/DA+2LN2eD9EoOl628M0KrrA729X5zpfd1m6PmaNOw2woNjGM+pRHQSTjTOUirxQEGkad5MNL97Q7YmMBhTi0q5qww577ITktTt1rwXBp6rWXwdDf6B8QMwko7Vu6+ZuGt+yyWGitSG7EF6tfLKgNGRu6JgVt7hIfWtvvRA/5i0S7XIciD1Ag4kkiTKxZU4919zvLjgWCAA2K0jdP853I9PBIlolfRP3il7kp4ITE1CtQhXj0jeW7q3HnYYqFTCHh/9oAhG+K9Idta265U8qS2YWsRYYd3hI1jObFs4XEZwcA6dFYjg0MkTzuhGYENgReqrelGYe4a9z/vLDsOx/HllwETEojZESLDWTaxX8X4C8vIekMCi6CHlTaq1Ql1hxuJpPxe1EgZGC6hXzDQKw/VQzLGK/McsTUVBjT++kyU6N7R4nmm1cu/ujaoQTDbgFqnegb6CCYhr++gcwXBBnOz54Gnm/4ATXVeLzwlbSnb7JXrBar2JpHFeZ+IuCtDx1Eb5bmV29zVHhROrHpiGMIWuIq6oEl1JHWc715VU+xhdkvxGFCBYAj/8+4ffp9pFrpo/3ziBvDsToghwesg58AePKD+UHfNHCJ/gBtChzf8xGm4kLzz79aKZo4LDU+ODZWSRrKTimBaj88aPvc+YSPYBCwGutSlu0uBr/OUlu6juV4OZqRd37JqYLUYwZBlSkd9uHMNPg9AuU/bZZKyGQ/2ZB6uGnuMBDC9mO423vMV7wWq7yjfY8tKsnWtnLJlHkAYRnBwKGIWHCYhdKs1x0k99LJQx9zSHrahXBTgbgTRBBNJwCMItxNPBiHqD14ib2xS+YX6gSrURsQ5/4tW7GX6gFF9ygzmAhOLR/V5MaCEsOQeHtzNPrL7XMhT9t/n9xESUUga9SpDr2oB/zTuZASS981fqcFxrts16K/PlotKgR+/Vw1SQLZICXd/nOE70n+QQZ8C+ZBc35z09jk4nN+Hmkwqrfj2Qzo1VIoyHFbqSALZ6Xg2ukCh4ZWH0STjtDq4bvKLDoapy2bpCHp8wPjllxqR2f2HGxfVhjAY8mCAeFnCPaFYL/ml+xy61faZTaKsLbnfFfuwvKaw4dXolsOXf33D22Aek3rQfvcoKEOTRWnmDw0sqlYm5SsCJVnu2UepVWHHekaWJB/e/d+ver88cu+NtMf5DaimPl54DC0LITh+PfIf8SaL8bSE/ccMMm789TvlOI9nTi1wh6plCY7UaghMBA9rFvb6/8QP6Qk5oqKR3Xgn+KBm9XZ1EbZhS+Cn4f2SEtBKRsdGvv069n4C58CbDlSO/7MG/E2Z7xZQBQz8ZP/lOMUK3iHYmegzTRLN9081Zjz8ciMe00WZKEvPjVTCpERqinWVsKD3N0jK+3wiL5EQXs1q6I3qtSIugKOI1fuZS873FWU3KJJlr5WITdBKrfTdhvmSSQ/+GQle4wGFSkixJnrQUKMOgUC4ZDFVF3TP8+tBdByH8MgKMqnYOazRumNnGx20TMVNi7CMejJmUiQuKt64A9i4yieXNDOIYjyq4WDKbz+PwkSvGQIq+BQjWsp5xKXMW+Emw/lpjrlIRed3xwsgF+9HgcKbqs0qWOUVRjkz37/u/J4ZteNpDR+TTHZiXnVWE4bHbxYtNsYeVR3zFu/HA4/B+RY9AJPuwVmnx6t3yx9k3gRtXpJn7h61P7C5RJLhP4+BfpR7CLoWlJIjxmxonDrsEGx6hLXeqGn120/DDEimC5q+RslwdH1V2ksI9YJec5Yp/cx4YsYu/nkXvfTdep7dkPvMBdr3eUK7ofvW9O8g+3BrZOWf9Od4YO3z7xINVDkUjzsMXqC8zTml5Uzm+WoxHolIadhS7UctSqAeS/sY2uxhbe2d6f3fU39r+ScjnDr7eaM1FzmaFxdTHX3590OOcABdMVyuP4HRV5VlCrPLssm+Q7oRpMnwrs6deqAJ+BRot1nPkV8wZhY5mASg2cU97UepUh9x7p7GoAZgGBc8g/2wI3HazXWW3mF5vKgI/cVul2+RfAV76hGVj6G2yJMC4CeenU2qwHZrmpkA4Ueo+UG2zEqU5Q5a1yPyNHzd3xtYNr3IyIrYRp2hmnIKkQApZrM+y4uDlZJUhVaGljc5LrHhsI3TsQvrrkI7GvuBYnOBtCR0Rh+J7WsNR/7Eb2LbDQTe5AfEuNK3ep36GbLZ39Pg3U+5iDS58cC+3U7C9qiKfPoDe0as8X8Juh8Jk3+L5NV9bVffy77uZRZnD2d6q/d24LGCBow7dXDyimK73h2DKd96tl3kErJPCT8r5Drz/LsEIHHPrXWmdLHwE/i0yq+dF0w30fwMK6AsVzEsPM9JClqG2h2hF1BcRiV9HXUwLTXmEs8EDkvJi8XHi6c7B0LkeHAyqsQvnY//U+MtHb+ximkziuh1OuzFmCDuUb7FYtjNm2ZDTih8jHgd2FvASeSVXwyPfSXYebPE72lQRQs0pbgW60nRnjItKr6A+XFKj5D3EMXipmlRDSPp0Ow2+a1oQigkzrHY5ixvczStz7EAiMXPmAC5FiBVJzAB4QHFCjAzxJhqxVjFZFDIDtw78umaBL2+HCFjlxTtYGL2VFR1VDALKDPuhV2llvpJoDAo8kDSAQBOki3fauxaXM/erecT3A4XIMY+QITimx5TfgJJ+JU+6ZWOMgQtizCJGFEH4/lC7xEdcYygt/6F+AXGnb4jqdV8dfZwPv6z43u7chBNIbaLVmxGfK3mQ3ItiUH2wX871Rv9EZ5EU6lsFIevuYNcjh9xeMyVg9g3jV4vuMmkaoC67wpWIxdtacEp5IwSynN0UK1PJHISyuyV6E8KiXuCU9GqinGNy19fIJba2RxfgUw/tMydx4j98tX+URbw71X2ggrSVPkZQMsIrGQLQr5WWHVuP6lq8+9Bd7NCEh+foNBf8aiWNr9guXk99z19QzEpiM3OIyTcLBM9/W2AM2ovpCS3Bq9QKLiwZMTV2lvLNn+lusi9xPWdZmOcwvIiIMGwYLc4BOnJtHzsl4kBWne1lxTSVXCMcZqRouY6aK4hOl6qZIZzebPmfs/oINOQFhNNJ96MdvDEh5Q4/5wHi4jY0pEc1u1UCQJseIn3AQh1CTJspUvw0Aj8uxVsmNC0iJmdb3w/5Ukjc7P3aMkySrStSAWqxxpSOqhJwchnCHrpJuX+dfSBhwF7kWty87t8dYo0g8yF7USsfgLwzmzRE3V18Q4pb7Iai11tFRp1eICgr/HxAOtsmEop7P5YRJMvZ0L/eT+mMUkfoK/YaJQEnCzulrDBG79NvHoX+P/xa0ezT7vwKTaFBZrbz/U0pKDCBEZ69lTXFYBXQvtFr8V6FoJ0ALUQ8tOMuEFGNWvZgB2o3ogc2Fv6dwRoUVc+l9X5WOyNbragIEsnks4rFWncazR7VHI91mlvlAdtePu5CpgM4FczJZrWDNWX+bZ7q4WxgxXcRDa/EYpKuJ6jo9XB8STzMsUZMqLPDjea/ldEBm3VLg+azYajH5syUHO5fNOMnv6qGwV5mXUWLpyq0PfDf7iYptcATJe898hD+tDgAeU8fvAr/fSQ1eHDRFe9QaY0EGWlmfrRfxLf92j9lkJEzviKmgoplECQYlDF0ovCjdz3W9WyeOSzIAObQKGUphgDtDIGx1+ilkmj1fDCrBilP8owYoLN8OWUAmF7kdD6uH0L60lXgulmMps10O/PJWvx++vN2Bw8/1OHOqfWJnBRZWXi2zObMKZHYPDfEHuIQmKOalUn1ig99p/9APq1pyN6TLaZo3S5GzRXoqN+ebxGf/wlYKEC/8mHsGYz9eWEJESW9SZkndxOsX4esPbSzjGAY1eeyXNQSWLO1LVyonqcKnPGuIgY2RS3EFCBGL8UxItouNop05bE+uOA3V7qgwIyMtysRf+6MO9/XogQLGHeB8FBP1A6ZpETkcKvfrRVm9g0M+KouC2f9R9TqounSVl+Vhqz1pVJ4UtRqtqwj9PiJnuHO78m4ONGEeRcacjVIrld8bL74GHY0Dme0l+XUWkx97a/4SomZonvxRxvgp2iED4EEytJ2O1ihF56DcaVtkjwFDQJjGjpA4sDRa1CSoUob43fFa+iOCehEqQqik2ZvT+LUaH1mF/rcmVilzANsn66d23C1YMxNaIL14hxr1kip72qomDAqN3w68HMzjER8js9yms9Z+PGSk9Afnu02SbCF+a4UatPffxSXoAvKEuvlRraLUXYrDAiiCzEY8AwhPoXfOFHfh9q3YzV/X1y3blyEI91ZFjFM5hyqcnE+s74xeQMuV18Y1SW5eUCUxetdlICM767Y7bOgTtoGJVoFDBeIaWxK+5Z1W15B80NT7CuCsFwIwoqXUHyB/j4PFnQ83Es69jNTUJFoV7rCbVpRfGA56w8sdoWV1s3u2IYH3X3WacSYKRRvnIVexKWJwYBe2z22S6JVfCPinoPs/g51JeZejlMSABfjDg/nBXgVeP2n5a9l7q77eMpjX0J4oLkvn5K/scD8BGNRlmKiKcIdsLZi339S33EO+l9G9ITtg7+45E0X6xIMLW9fmlkHKDnfUBmFSfoAnwdISwrI91shCPp0Cen9E/DJl/+mQzqtCYAiH9ivC5fkEv0e9uU6NgRlqQwRm9t+v/8+Ek8lQ2wafox2TrueDcUzhWzzenGNGaGDIm4r9tcDbE+i0AU8/KiTpdJN3DlqYN9Lmb32wrjdvxAIV+bwV8XYUZb77LLJ8G5D7uxoPsIIY0EOK3lXl1ftFNnCr4VvJwlmXS4eV4vnHm+fBsrbpl8JYtO+g/isM4FxDrxbWXBnw9UO5vk5rwKROvFCn1rlDtKHPu3SrG/N4oC6Xh+r6cVhI8RpMEX7sxuOksjH96MkJwlXSctwDnAknJkwcGdGCXzWNBXqzbF8eSHOwdscpEv9xSgl/VSV/dmutubtz2QuX8avSzlW75Fo8fljmF7bgOsTYMs8yz25KACaFev/XFngNYjHUelgyaK4zZJN5SQQMDBj/xky0aAMVgp/IpNLybyUrNMcP3UNNCMUwluXyEqxU1M3mNMt0RTrbnfaoFzW6eIv6q+wwYAeEZ3w4jTMhnkfKaUoq/d2XJEJnWziIL74yUW9ve+SQnZItHIaA5JGWWZzDgU0lIx26tYswVlbHD94KKjFd5AeHXs2QwsQzaVP8gFR4JEdhdHB7qamn+2ehDwporxU9/yoAE78LxTMxrFI1oVFppk6v66h7YqYyTyGJ5udcb6zxMoIrCDbkgURQcbACt8i2hUWvvGYnCzxpj+h18ycEpovX192WOxU1OsB+jDBIypTe2vqf8hjxAjfAg5CrwgTHZmr4oCBawYAai0VkZU3hO0XxaS+KuVo8ir9cm0BsLc1VsSD+BA7EsCW3ovMlMq6vuNpCXm4V27BFlNcoSZ/e+O5OpQjvGbd96hIrwmWqODye4/vsT+xe334BTrp3nwKEHXeSSZ+Xg8y3Ir66o2V1OFwLvDxae+T0Wku6KcsaoqAc0VJHzia8nHjqfKrqdQYVOYxGCp/Fa/4G92tTPqxEuQOOME9BoHa8v552A9vRkGmR30P/5qcWDFaWAPCg3DawImOy6hEdeJE30DoxztyKEbbqEidmVVV4pvqgL7ewrmgo5KGolVhwVtHHVxdoOhyGymaWdGzag62KB5NCkXNIgbB+pIa7/Y+h4BMr9zvTJAj8fLWxdbUGLLONrv9k2jAwwSkg/zGjZ6HjfL/boUrejYL88xzQiF62ktHxGlT1+A+rvpaqD93vT1sKl2WJb1PgWWI2H1WkPkrXY3xirI7jVRE0OGH7s7Y4wAiWFLETCURWsAzQ/zuUjZaJQWHVSuea9SJAE97+K7LoHLJRG4uUW9/8b+Zm0DYnwB3mUJLx1s0bAjvLK2L1fwStRgoTi3mtCpT2ulyUsbhqkDl3JZZN1uWX6gVnMv2b1zIin7x433spImSxMYoPeMRxNiCPCu52vXoTl+i3i0yITTQY2O3L0veQ3qvYwOoJz/tXFk+LbS8ifD8YgXeQcZR0AjVWdjgoA7UQXfwcUSa88adDY0RgdIQxGBYbUxzP2lDE8D+H+3W+IDn6qewekXgK2Q7ZIcz6Myxt8X3xBXhZ8iWO7DjVAb2AKkRd2I/FiEHGcck447Qysz1+Ah4evYA2wqFQiMTnnoB2dbCp48FThFUtKfVs6wl0zFASFAQT1n5IK4bkU3ZmHlapGhwQPzOtsyOZuAd1SNUVDcmU1c2z7I91wD0QsnURd3SQ1odkLekj9wjsFnjr4GH+yUpofYC9Vj8FZMyMpoTCmCLvoVoGzekzTrcxg+dAb7JRaBv8iNFYP7SxmjRoXib+/zbtoEiEnLTwxYGw3L5tKR28A97PMNNHItOGLK5DRTjEFJiznj5yOvHbCk2plqdej9l4cCYpKk1t3VxmT0K8iSvLjmno9IM40PHvV+YBgVkP9TX5wweTzE8gJTBHuvXw+ACCUoY+iKv8wDhaTeE7Sy5wrgjah81n6r2YFVDGs22nSDOXXHIHxmZLPhHkeU6xeri+kh7fGV5ywpYCnifDMc6A/d0/BXEUYA7l3A/Z8EbfkE+ipTlFhVldF1ocnpYEHt0ncF2dkBt8vEsXul6oAaP+eqSP9ZBH9AI5NYZ3fFlXa9q43zqkrhwdINhX3Lgwk3BME9T5W5X7D8cg9q9yUqJK3RNdMilz4ZSx64s0YwyUdT2iZGeAW0GLPKF0hHQCpfkpPoM4nKqV92TcsY7JIbOF8j6YXGbjnmTfJ+SwnUWkqIWu0H2+dVvij5kAk83Ca/kOuOKVZrv8h3YQXS0nMCFJ8REnDJ2mi65Qj7BFwZeOkWkYGLZQeukrc+XSupFnEDxwc+yfypS4Zvt35ltCkcPy0f5dE7xqG3Z/cT/92lWN5bck/zOdmk8RCY5S1CDwin98nlB/1eBrNTIftxrJrx/66xV15X0jprxxiTTRAEfmAWnjDXAbOSvtvvufkDE9D2hnS/dtBEPFaRRtKSGDlCfevGHmAnPTF3VFIUEuu/UCbzCsOTPSxOMr0kbYpdvrlcn41xvqJuqhw5q720wdrQ8GpBHXy49x3Q26oYdoPHPBPj43JUQiZIWaQCLJMA/ZzD/AOubreWUcuW5f60X2egQSqhbSYuoRJp68JgeffpT/zD6AxEoUdVm6bu6wHhddxxooY9JeFJROZQtlV2Y37Q4gyCUPKux3TyCPG+V9lBaK+jgeZTmnCSLBsaDUxdwvvaf+6Y4OBZJusXbJ0D4TRSGveB6x6ctYW7utRKjug3QyTFUK3tmOZ22qgesqAYLTKqKZnAojV2xpmWa8pKiGDm1T4SUUIvy/ObdEnkl6tilTRr/kHpGUW7gSmdpBKORr9RBCR2eKMiFfhHS/XlvXNHGu27SHqa7ln3rWinznUus/t7treOmeF9J+yHXuDT3iytB8Sd2EBebbbyK7fIgXjIy3fpiJg0DuQkIT/LwMm/AieUggxz3ATfg9vXp2/KutVxGcO+wfidcE/7RWR55Ti6m0YVlJBvOuMKoNkS9dgAIiP9OdhooGBeXhXW0jg6OlLOPW6kK6SQ6WJ8QVde78QBidkUtcd+w9N4epK0DpNmHtttqcaO45X3lZwWemJ2PkNfjoRyliYHUVQce2PvZXqwO6Yh5lIhnMzqyKViE05NHyrH/wZyEpCDMgdCpAOkKIkJwXUEtnUJ759wELHe73/FQAag4dHOMWH37pVe9L8qOxHl3mYXzC35FUOmTRJYH3JvU32OYAKf8i4E1bXFwt7l1O1idG5sEQq7sHtEwnrXfZFUxMbMKIp48cx9/2vZqbfuu3JUErFg9mK8XeZD1fIMPO5mtMgcBg3KSUZ1wvJTy5AdvumoWGlJkEshOI0Z4P9pa1KFQ+pGSB0wpb36AGu+K1Ra0YDdAGGsNE72Cnr98TdnVmbralMnIarbsuCsog+ATK1yYJsrHnQ9ZL+1EmrFYdLtWWsPsPyRQZLEcMm+sJTPW8Bz1uFjJOvccAP5E1GsuZ+j/h/v6mWaCtuV7rSz6nijk6qmZ1HY6whLlW20MtAKw3nR0Hw6kfIQT+/OHlyFVeoRVWynoa3Y8fiVZSrL9ZQeLx5Efw1FvDoqt1E4ZkCu4NDMvUQdHktVSkvEq1YrEXgGo8j9n9st1xlfrMD4fnewupIsJlSFLa3RIugRA7ZSd8SdIXKfdneE+w8tWQxbMy1fAmBnumEDLZybvyy9hM+0Wmeh4jQpblZS3Mwp7/opAo3ddec8yH75Sz8qKKv+RSMXa4u3WoDE1YgI5S4Q2/OjDUeDSANEBV44LiKA8ZrwfkQjqSUOEEAQKpR4cjEZGQaVbZbc7V7tU6NZiN6d7bxvXV8p5vE+0KYQ9cVBQv4p2Mhi1DjqJngfYQiutBXxZHElbcTnJzt9bmnv8ec+liXedmAj6l7zd0FXXrklBRCzlYdXpO/dv9opAhQC4k4aN9BDtCAOH7bqwvamAjZ4ta6SzJVreanBNPueYqs/Q/sMaP2HjCuzaNYmKWefZ9Ue5GUpl/Q8dEeIX9tqCSJfbsWeCklElEcQWwKCg4yVyPZxV44FOZOBZKhiJpqB8KqZH6+ADGL0x69H7QQj7dp79MVPATTeTFI9hRrPQPXNOT90Tl8mi845tLCrLX433b5FxuAJqx9fnfaTBBw20p11M7/kqZ9hDjli1BtbFUMJlJzEK9CMRKRTSAJplpE9G4GY+gfpSOnne5cj8ZfdAwGaxReAfbBX29qxOBkL3p5xsR8ENT0wPtOT9g2qOUN7IUvEN/Jt5iP7a0hF3aLqyvYzzX9e7gNa0nqZv0M/8zzTCAIB8yYZKECvj/z4/uVdsz4iZRJTuW/dwhbDXCbuxIWOGjWd2SBVKFYX8ntvNkxMBIQM2Q142u8poZELsy3yoQqwv8Z7xQABhUZXPxjmzajLU7QImiLxcBn3AEnwm9seGWzhq09PWXSL2gQELEN82ROJK0IPDbvdi4LEA2tjUugAHTdxh0peuORWgIXBy7gMPL6CTm0Pv0u+b1onpweyO6EvZRgy8CoQ3IVV4ubo7GXjsACzDL2FhE0wQO1YT6on9unhOH6uTnF+gfDIwbBCOBml7V5m+4MKRFv//L+NQR9p6XIzLRdtnS/MbXXy+qPVSG7/bN+I536hxq8tHt8dl0nqEC4n5EfvF4aHfMnXd+g/P9ZPMUJAQyeNGi5C+VU8zd0vH8Z30ghqFlcRGpsQSpAPdEKRSEaaRXrc9+pCc6sKZyogcR8elxBJ5aToBeHUBzThd9L8Xo2MuQLVIbXYheCmHnikaSa6JDZb/XMXFcyHWCZe6i9G/qF5nciqW7/37nxzz4VsjS/2wDWaNCypSn5UIk4n3WolNNuxpWzjWVlcs3BzVUc9m8ytTFDBXs+VVhlkyrdQJT1pGSUSlcuEHs5fzlXkDejLhdn7GTTBigszZew7h0MKqHxHI5QMg5F5NK/+vhQTfD77ChsBbSc7A0xBVncMOddH/hnQi4EeH74B/AxmRDgurIZFDA3bboIIWLAK3GtgswoT0nQcACpjXhtvx2a4FdNF44dKnQ6WAaQOIBKXhhIc0TeB82l/dyM/cMbb4atoGMrD1N5uic01ClBE4VYdlLeA2lM0BzyB/dEmXd1ZccrEfiJlbkzQUdomWrr/dfgkt/YLIaZ6L/mru/kbDGAwWJxTQsUUazLac7Bg1pCfM+KnSZdxDn3b+vZv54KcyaE29tnqYNyX86c7K5zHzoxTTpwq+xaFox4ZQTU9qU4f4LAoE//VxwN48mcwoKsTy2dKyCHQFSfWXyR6qc85elJTKx/AUEEtqzq9Ujgvu2rLmvjnlRHtTmonNueG8Dw+Y4zhLEhhpMkc2e9qnwWkyawZ41+maEE+K3t8I5ClIprsEZNTDyDiGOF1eEHfSBDrf3mbK5yMxghAQZkilmMrvgBvMzHCeNYBjvKtBKMU/gId4B4BLFVi5bMKSWiuoALI2W9BHhcodszUSxSwuEFqkZWa/0pGPCmCaO7XyaWObKyyG0ZL2QU6koXHijffLLudH7Ulqm5RzNUfK6TDmmbZc9KeHFYDKovOJNeb4xeiqK09oSY2MwlRcmJAouLwb+YpqA0ee8WV4Y6hw5X2ARh5bt3x9YmcxfISXPFerQgKgf8WmEKxELkf7NP3XxKNQmTyyJtyMpC7Pd/OHlS8SvAnlv7xYrfVcGsF4oLRx0g8/HM1L6ZbkSkhrIZMqwKKKF2FryaMslgUfqsrEXNbUX8fyl8CX5XxHpC8e4CWgV8qpY5iijVXHMzF8rGQkNmXi80YumsMckMcudMPqgs157nuxoH8zHURpUSps2Zg0n3gnj9z8XiDwe90ggE9qVudt+NTGESC1teMr4HoJlnGEV8odl/gO6rlYWV6lyyDEoZTUU31HURFlVxIQoBWMC8m0jhMf9tVWzMF0NjWepVuvnQyxRN06Ag5VpespHygZBOLgyrf2z7gXDVxFZCHIXEyakoI68tnfdE+oF9NQr1tQNWDQxu189YF2jBsWJrLADL8bydcAZ0LrpYh5MVtAqb0juy8URtPeKs8FPFNRpGU8kKRlzVmracWWlOKR0kDN+I2ICfRhFJlQvkUe3l3kRRwDiNghD/KJnRXOxNRUSAedlkWITGaThp79FmgHwAwsd3e8G3DreTJfhQUWMlMjks2uI/EI9zlYaEquezrhemlgMEKbwhRRuVD6oy2UA9g6NRzVC0jtABlERT8GspXGpj8NZKlPnEWpgX0p+EnPSEH39nvYRJPyKuXBnBrqKWw+omQT13ilHNyDWXXwu3sDXctBVhqJvp+j6s2fAS7/UHbck+/WfvVflUSrXLP2DEsbMpa63ogcmQVREtKOpSewFKBz7lB6n3gGsNjZfwFxcP5MfkmbEYuXoEm8gBdUHaHFflKpJ8aaFAlpwiLnF8dxauJl5NkgZIp5lWSeO5K/7FzJotxxExEo0jBwIwyBGIwNGE24yPo1Xe0Km3p7WAE3EROHjMFVhIRc8y+3FUNK+/is9Scb5GoBRIuq+zVHEoKW7AYpplCko+XlgEir+lJaQjyCEoRBMCp6yZ722TVNA+4njRL3ntA88V6CRUxcrR0Ss1F/Exr1oEJoQ20Mv0JHLsAdI50gpwkUmLaxbgmr2bI1xPbOwibybcYp5qDaHW5SfnVlWzJBZFRsRWP4YkuZxfVTx/xvbcUhHJ1xvLiRi9L/LmVQsUE5yNai+6S/jJScWH4pEh79v7W0X1YbYvokswzzZDfL5opTXU0+BQrc5VfcKeKBYEFNIKOIVPD41CxcGm2X6ieq/WjIA+MPodXOVpmhKkPBjDBEdY5rxXEE/dIjR+HzNWLd/4xo6USDHH47WNQrmcnzGcfbepvTv8xfAgTEsQO0i8zIGvMFL+Zm/HWDFRtx8e9SCrDQKNW4iN8/nxFh87sAimwPthwBrY2AeiCQpQf9xx+yPWrbzT0nprqz9X1jSFsdjw7hbe1IwrCMBxo86eLoWOJMS2gzfPjSHmReB2WsNQDbzbtposNQHjgrYKybeZ3alHWtiTWQGGB8Pj6hXhLpcIDQIBCYjcqBHxNCLLsIdosXmmxrB4v+pWP+dboY6IuEJyQtMMVtlZqdh3sNoOpjk/hExx1weKeyRZ+q/iC2XgNmouioqVYFUEFfju3SIzTj6IUMBrHiBCMLDq6zKot8kDFjhWBosPUUOXNId+m4+vYrMEglY/3G2Nz2aEVCrgDOHssqHj8I+jOcevbEzrYNm0gSD5rHNdX+8dFcNgsYLssP9tmq/RvuCf0yj0gYdQIUXU4EyH+8PMDHU+s2oRzZMjsPCG+8G2xGk9FsVe6C4SHUY1ZS6DnZOIMdXaWudDlNniXgxWanevar0+QIZGQcC9CDl6wyG7WbPGy1AC27M8YnRyBrQXlQpB7iAbOzvy1p3ZGBamvjq/gPDRgCXDEuc1+zfRRXPVISZ6oOkt074k27v/e/OYkbxKqU+oyI4E8OBU9k12TnrMS8E8dH3EZ7gmr6WRjhOFJVtCrm2DsokDC0F73qwc+bYZxpiOsDVd9wKF/uLKOuW4xPaO84a8yMGo7kht/wuSSTAbtMMBK3zA5JVqe6jeFo9fVU+t5qlRnz1QsJTwOU5D+WueVeb53XNZhIuQRsQAiFsZScZiI15vMgH+1mux1+9gICw7RVc9GstIQbz8CeRDZO6B4aWYKibwGAQNxQC31111Ux6w3E2uP/rxXNBtmsy//cOiuSJFGqTtci76TgH9xmhKnC+Vvl583VsSsjzxTZtx434uVSjSLX5qqq4Ha6cSHAGhJnQCZjxNl5y/1R6tAH15abmu2F2L2hr/rNjEFOyWRoO/L/8YhJiwD2WSSwjrtm6ZaC1NVMRYsaCFyiouD5wsUPyASdoLmkKuygCShie/ar9H/oQfMtaTIy1svYPaxe2u885b5nki8zMyvyeYomqWAxsz4uXjRTcBVcdPSxPt2Ej1fQuoRqmYpTMcDLh9foBQrDPEXEHsYRqXcpfeclQlNpugwuD5gx/ggcqmCWOxyc2x9Rnv2gZnuAkWr4J79m9zCX4Ah2ECknvPYfXsXb/Rf5hQ4EbQWzU7MQnr3jqTBWeQEO9lavgJhzmYOXGCB+aIHWmEZlrzpiWHDIjdHrR4oOl4jscAyMuL3vFyvLV7nz7RaF58SqRuz0QYIog9LkRLut5X6iSanAaldatueWSjJfszvI0gav8JyyAq1/lzN1TZrnh0/cEi3r7WvTqiJhvcS7JV4bxsBAvfukwVI8PRe/mJVYLyiVoSDh1Qpj+NFvibdxVufr8Pi4H/ew7y6ydDKzXjqMuYpFjYFqiFjHpHcfz0yhplHT68mV9n4TcBI3QuiyJOpXNgO/WKdgxsRos6MWN+3FaBWw4LD3TF7U6HbI5lGng+9Dq2xnzHvCGrey9bG4LbdMYjS0H5yevTgNAtNhmI6PCxx9ifevdgHp7QpHp1pVIRApS2lASMT4OX7ws1EKjGVwc/mbfG4FnrigZl1teiF5+T6VZsjg7t65TQUs+zWCuJWexT7RoOQ6FuRwNmisXssjQSRz1EBRbzlo9YBkVlHLp+HcCPzTdOJbRfvN9ech7YwVe4t7IwDYKO4nkkT6DGs9Fqcxpkkt22ujNe1X6+HjqMnJ/R5FqAG8JAduQLxXk2HliWVjRyml+ySAISwoYOmF4GmTyfTtYX0uVthKDKKY6NR0MB1XmQhdegsm3zqAMxWKR8YWO1ylC4CZPemx77SVjqo3MQUNSrQ6OiCP94LojMY49Y8/Xr4Eeyy3ouItT4NxVrTa//ZsJg7i0DjrBVa2YQ/OtW2vxLy8MLm9izDNR3/AglCQaq0UmzMA0qEd5qFunjEYQmCUz2CrLtY3y7pywFZm+docw5VtnF/HIPcu+eSonWg/X6X02Lbuc2Qdd/pgZ3m2sppZcjaFEv+2KqkJPrSqvpkWkkeDv4ECr7gRbDzT+e16KvvsTvgmruWSfdgyiw6ZMYaNo0Ky3g0myMh4fNSH7PTzyPBGc62NzMCQ8kUCFup9+CWkfu8cnMH/MSxNH7sCga6jpZZCEQpvE3JSWcNVuhMBL/TICgCXJJPYGbV6Kway4HVcxsb9L62vMWZOAwdOL6pThSKm0SB+bvC/iCqyqBE31fYgIncmqdwnV03sME73v8VQogXJue80h46xxY8Z14PniBooiVc1SM6H0UlrX/L8fnAyytA2CuebHJbtTHHedEumKr4ssN5eHG1XveOxvF0RmUXiGs6vO7aD9R/TzlRi66js7TWHFxseNSMHJfLwUvrDnlzur16OXGFYSUYHatqYzCYjf8o0afRyiEOF6nwwePhKI2/0I8m6u3yMhiU0CmPnhlb1A8bj44OoJ4ID4IAmPA1DYNemyn5w/swidSL0dK+x3eL1c4cNT+TGr3plGgq0uSf67NkITajhXQaptFF0gv8iBAJumUOt9HAifqDatKcHZNI2fAKhSMMhvMrqp811dki1LHo7JkzrT2/DxVEp+guLgp3JUrY92xRZryWdcySNv0WSwVAk398SrX1dodueG9WHVVhPqCKWhkPeJjGATKEg0Fv0XK+acTQJ7DtMDdWf6XtQgdT+oll2/X9X4BCpnPJvK90oZ3jjG+BR/1AGs34ykX50nIXYshrOENgjRD4nsqcXzAmO9M4WzbtvV8ME6yPFU4d7OkQlZCFTtOnVUSsgmnA7wrwyIysXmkMB9lFdi44Nct8PM/16PDyaAd5KjHL2ukPcy0RVXqvevPuWmRZr9oc2PAObWB6B3AMDgRZ+ANUp7xltDSEWO3c+0nTxIMTfJkv9IMmtm4TAejzpRIvVnjjsseQirux114GAtSwbhhG6o+9dRfXYktl/p/mc0Qss6FJOT9XzlrjqSWwVOO+2KA1z5EYKS0fqPLOxyW7gu6f/ZEaHKPYdCSlXh3kzReh0ftitY7LE19ZOMC6LVgjdsZOw9xQOcd7c7R+m3I0+EIhJ/fIyOdWQyoaQADCUtd8QL3xJnGCG5mzompjaHqJ7qzQC5CS1pBZzHsb5ppA3FXrNFzjX3p8lfDiNxsarbmKVrNjByb9S6lhpVoPOodx2ld9DIgNt2EdBdKsSBX80bdrCbs8BlXtppJqAhBPDWAftXM5rayIhK55icWCsKZXoeljvzPXlV645F/FDN48ARgvq8tRjJwlqlyga2md0UHDGxZ2JVbqiShJYtaTkkw0xjyjPUVB7p51m/lasf+bwyKRUBtMiiHu0Cy3e7DAhv7G3Wpyu9SpvUI5F7QSeWYVxDveWtlULI5nlctjhUn+gcQbnZqCFtWdawMlIb40groAYByk7gA3yrgNoD0Hh2SAwlqcogFErGiu5Osx6/2vUMkvoTmexId1wF0fwqEn6/jCKMG11ZxwCU0ex3A4FHTQvP+6ivlvv1prJs8XiWrQd6KhfKwc1QMvIgPwGyz1Ybun7sqp+qcxyXeHTh/PWyYXVC+umcU2yWXaslAjNs1Xd2tQ/kJzbfbYrBb+OMgoQjFpxI60klItViDVwf/CcG3XBWUdaa3OP5VJsF+OidE1LaVsGNgO0U1EfvB/Ip21XyjspE221qOjHz3vX19M9qtWo0RkpXGAc48lV/o5QPq7hzTXLmfnBXHvLBfEQvulHQWqdk/N+jLoQuH+25wFtuS2cxDJSQM6GR9ngF/a1An+EifqLQ0R/Sp0jBHE5zR1u0eZbp+Xw+zHCAJ1PWKM6CbrswYD1P6Y6+DSf0n8N4HPKKwmKqunEAJJoWXg7u9Q9CuR7ohZBZqq4YDUYHM8uIuB4DI3FbgfDpeaZoFbSOOcX6X9OijJkRFWROrX2qnDTBAKYFuT4azHE3ZqAJ0yFdSuamoUv/trqxovUrhWOvqLw84nC/DBB6q1m2YPWBDFmODW2W82qd8LgcBaKoONvdzC1kloPwg63qRqa3tDk4ChIU0NYJ65fY/5YmgaFbfxIcVzrgW27ZgW7dQnDMQyoiSnEDWQut12KgW7vCTh37DIWq5Rge+3/38aU700BSddi7E+gAc4pmybp3fZmUeQ8HZPfoN/fTiZ0hQP6Py6Ti2TeZXLV06w/fdTmJbz14DMOkhxlIp6hMJx86twM/JAIjWwVzKGj5dG5kHrp8PJMPeqsP8YN1vMalgFdcICLYKjhp4YROyalsHV5fzdDtiZfO+NJrnYtD59b+/ox3+thX2+js8vp2tNXhJaUrHHVyI6xRzvcbVl/3SJs9LiCu6R/YKjvAs96agLgW0hOyacg/pARcGWklGvVthkl4nhUWbJB9iLCPe8LjyhLZuDQwduLkNQABsHfQTw1T36WQIvjouIY9GCwxOMoanL34OQVU+M0gGI0B0iy++EzoHX2ZIq/b/4rrpUSZZJRgg2r7zIA7YRbLQTw1mjaIjAm/gM5RGcnpwqJwKCz3HnzaJQ5Vq7KkopMCPDwpsWKxHVD9EfDO4jEyqAsBZZ4IfcJdufgU8cLW3ziZ4jAPKDTlNBhyrndMGt9jCpP+zeCJjr3i6AXBa6zjRZLfRMBnd1E2q1+wL5W+3I+8SlqUk45GbbEhiWiuvIiYShrI7Rotfz9BqLq5X3T26ujIuJhJX3rYU51BymCT8ws/ah2j3EQlLBMNBfVGF/UUoHUu8XIn5UxxmOT0cvbQg6UaTK9IJcucYYVuOllOFKGiBbpMwVugz64VGAnlpGRzBG69mmK9+AQa6KQJzUTGQrYh9Ibf3bzQ1OfdBDbumQXw5juPVYNOIDh6r6FF7qI4nE/ifOdvefzn6ZiRDAuR0QtgX9AbK6mOQf86D1bU/oRF4EIiI0mbg2OZlvzMMLV5MP/GzkYiBRdNt+MMygKoVRZH63ppmrSupvBgeAoSLYD8aQ2g2O6zyyZaLzGC+8Eh3YY7RQatzxxHjF7+5/Ul53WJwdE5jhKxURQ7vSyDc/7NUWyYqpKy8Qfk2fymlcsIN1SAhD05TBgfYOrz8cvLJBD9Y6Xk9X5hZVQeuH6cbt9JVs2lA++GXFdXHmRnd7m3Vq5ttXxkK8hmCQpJmN7+KNXQ/9uwyoaIuo1utYHRzfai6fL6O89/KwXSdxD6PbzkWb+ACzhgToQA5PPI6gTV26zOTwOstefbDN3LGXpbhn8y9YFR6RzFemsx3NwScv5bg0DcvsWX0fPU8RulnQsmtm26kq2nhvrYdiofWgvQkisi39jty6gbmo0sBZ1iEIpPyK8oOT2ybYsOnCKi9yRfrwBDvU9XVdCIOgyRaamvzttaoIO26eQy26eeH3kp9Yp/o7FZ4s9KlgLskPKdv4sbJPFA47y8So+/uYr3JSP/BK4+0jpiCnUZIha3wyLEl/nCFFVg8N9q3wMZEJhPjr5LBPtmLbooVNzREeZryoduGZpa0fX5GXkvdKtH441GiLPDtm9Vq9UpNZddmTnvgcbfrdlpaV8DOv3xd42s0yq0WwaLxVyRosvZXQfMXfZlP6qY7G9xiaPBxMukm+tPr4v9gb2Dk1KpnP60wAectI2JD8xJF541JFvqpJkc+IEuuKOyyJhTNc/VJNSGIt4I7NJtK1zwQm6ys8Pj94y9cXz7CI670f0rZqu30fCNXZzGOwQm4s7UJcfjWubdCXZQanc/Muh76wa+921/AKrylqslIZFwwJkUKTvIOOm8cPmKE7FgQeM/uEYE3C/MBJPCwdGVQE5Z+LfudnHrQYcoj8VBfLM/RJcc7cbg8N55wzd+dCuFDQg0XyC6h7gvQ1KUhfPT7vltpBkII04RxX08IkfvDaWuSwC/vZTFlurPLWEC73ql/x64eYheBLf1vS67hsOOZcs5TyEcc81lHoDmEsJMm6OvFUBKlKStWrmqfZe4fp7Q4Hg2Smxe3n7G5m1EOOQC2eM/0gADn5IoX+N2w/GkGvUCWQxMnZ+/v66Ub6qroZYsGUqgUp1w4QcwJnF23hkJCVKq1msZXkhmeRcDawoPcSmWQbKpyLImYulKLufuZ9DqiUvv52X2k8K4TXl4Tq6Vyrif9JCqxgLTybl9ZI/TJ5ocGw/DKh3Sdo6hsxagKWo2N25C1t2400NbxGljlilUeex2RHzpuqhJ4BwxX6TuZxw3tAsgPU0KnAzmXljVXl2LSaObgaLjU3aaUBhm5Lp5oEYv05yQofASl7+iPV9uGjSZpP+ZxPeJThWeJzm+hRr6kVocQhj2SCGJ2djBZUAbb9326t45LYmkHIL9u0sL/IftFphMK3JKSsGndxOFyCcuC/nbWTOdOXwlsg8GqFFUdh/0sPaWontV+06r8ffmIpdYCsM0kF7vA8iXeWy1eGvVKdrGzUbA28NW9bWftYCO1gvapLO27C1Jqf5EFqPdIbyx9qgzkfuM7eEBffShZsLDObfhw4GLHyu+1lSLYnts/tlEIPhZckSDi5pviwwFGd7wCT5JNaCp0czT8H14NWbdmXjjYJ0Nj99WwiUhu0CG6RqNPKI1e3Iu5hK03lIFOPDn6lFPpW3cgW9QpP8xWkOAA5OyqYHDjG79SULlGJn+dgSJWM4651lBJLKpw+B79vUIx6z3zWox4jU3Y48JcL23FRjRkiJyQmrXaWyBAl7+8XNB2TlDC38pfLIcoQJdMvpkDDjy4B7pqkO19GZ2NAb4Mm5ddoi1mL5zuh0COL7CKR8HeDbQmRNKuiz7OuQUyyVsJlWJxkj9Gd/JYh9xsX+7TIX74Nh96nB9LvX8Tmj4wHFUcj6U4xYcKU7AN069V1+O0Dj8by+gjTNJqQ/FSKZdTl2isqg6SWycXZ4i7nNi1UL88cpMABydX1biiDDuFjTsoP+TqwURc/I2Za8XoQLlr/xb15I68zlVGJ+xhcP7O0owmJaaf/Z9AB4RbNhT+Va297ubO/0sMsGsxPbZw2HrjfKMxRDWFgqC2Fm++yJivKoZxqYt/6oKGrBbv6lu/RC8KYB58Eq5TrdLXW/Wh6VE2Rgtby03KmLpdnYNoumzIwYcpMEcihDSF/gsAFRXmaYnA3hq8KD6sqKBKBowa8rkOmwQLx7JLhWTSW+vdoqxSAj4EHuRxEbEErNdJGeV3YYGWsEQ1N+56suKNhS+AYJ4B8HvFHVq8wAiK0+JXsKmNLyd0GVQGDRunrE0ZI/HG07Gf2ci4l0NvEYiNp6nky2osQs/Rzbo1J3trfkQ6UXb/jwE3uLvjVVQEV7hUdlsOqH7y1X66k345lcJDCY4M2G7JR8qaPh3inqmyHM4Fq4qm76MNT7FViVFs7M2Dre1PjnLtTCss2D9QgHu6R0YKD+q+cQz+mlGtaKsCKIZFECVQi9EvswpxyTieRk+SnhIWWYv6Gg+A2hWfl7tRY8COobV83tjVltFJnwMd2eWXNoVTZAxpdcedlbLqyZTJeD0La45BgiWfMkTEo/h8ydmdcGQ8vyQhDI8268fEBGM7ZW6rNmGruKPUfsFmcJ8CChPuuZ46y2e7LsKDe9P8w1aWXl2FXmShIWfvVNySY2wAT3zwA9qnfCR3pqpnqK3Q0PUhowl9WhDUym406AmP+lVy5MSXdAyMexjfvxY0h/Q9dds78vA83C6nvVemYKcv2fD/6I8P8vK/wsyOR8k7jBoyWkzOnoA6jPkWsU/sH9ps/aToi2eL46utHacDH19izAk0O/SP4nORN/lVL1biHQ71Fpr7Ya93Inf+7R/oTZayyG7iZOHR7VhhlEpmcD1ITkmLWTAras117F5cfaSBoSrzk46Hm6xYXKxEmI3IsQm3eHDgqt9xxkXTiC6EzXcbav4XWd0pOKluYy+BNOwgv6twvE1GnG7FDlytB30ncwADUcCob3NtYnwq5LpYB4FYibEUOAzqja05qcjwDvJOKm136FijN32dkmkDhs1OfOBAoSlrjL9uNRhFZpHb9Ig8D88wAvgJJeG2A2WgfZO4blweqNn19dJpKB6Wzjckdq2SI5VHseERo2rNys3p+uP66FU4B2xm7frcZt2GeerZleD6c15t4gXZ5LMaWfz++6IzL78gFGNj8XhZGfkBDwkdiuS2YlhNw9Z0UiXq27wbG/UFIk+NBd0Pz87lCv2uG43/0PZXXZ4O1ChWrPijsGVFMcQ102nF5IgPBbJSnSgLQ4k2p61lPADSTxJmVrWw5P/dkYr2kSuCzvKUOu49ypcSvFQi+HO7cKNY3W1T8o+A4QwdD6zuPYUWkrs7lFmGiPqxalCexLW5FkhVCtdfKQz1+Zdc4F0bResdG65Q/9XaRocVWOaKBscLZ4IlMW4pOV3ddvdBWGZ5DEcOMQCSlmq0sKl/Hp4Atl7Nq91gtkVvtZp8G3SKVVRNxqLVBzBEy/q/KnxqYtlzhwkt8UFau6cgps0SAHE3Xfu28R/gveAv7PxehuGfegsXAyJuTZNTUXffrEhe59HNzRDFuZ8FugEYNcyI1q7YXn2twaMXpFekS7GM97DF5tXD6ZkKmkQXIs7+EpzydBWkwApNDNDnk1TQlfQNHYukdEvUxxA5ndtpitRjjkCyKRz5HPCo5PQWFKbrKwZr91flF96UX5+KOHtfUN4njVsSbwdceqjCQiiAk2xp4NpluV94maExawmjeJ8o+iwbEqeQHUC2zBpina2vldJq1nA6Z7WX58n2dNLCw1ryeUWTRuucLhmHZiU3nYtENjEHqPiI1pTqbZ6aw3XFo6l2hu4BsxK7Dquq//17QHmMjH/O2GgZTo9LEMTLs3jYml1TPe6zWcZF2ebEsHoOX4eScVBBi09EGwYfQlA5LlzC1YpL8f1TgMfJQCnpxOhzNGDuMU2YFmaPjY/rkJo0pW0GoJQSdhN5SzwHo76Vc8bI+67eGzCDKjXK0R+T0x0wbNerVDtZYeN9K9MXDAsC0sAiSE5DB3LywvuSJcHMr41e0f+4WC8cD5+jAuBS2QyD53kUca34IiYi0TcyptQnvbe4BzqrzDT/z9Esb9adlKs3wybrQkFWJSbY5vV1C2wx3PJKEOpCT2IENN5cOq6/PmnF5XyKNVg4zn3ELiiQ8Goxho9HP6+kU2Rye1JsnLHwhIPKC/t3abKRiYIyLOXUWcnPjDSj8IIg8/e39PZl7fvDcNYKU1Ii26+/n/usgI/NFSJi0m5y2b6zN0Vy19ycg7ijTpkiGex01wiyD3DyjeuPDhG+hB+yPq1/6F3CrBZW2qjl0K7LP4TFgJzB73GbcG52LDQ1hd8UcWapOZzXCXCgAAAAAAE92t37RIMt19SQxGvO4KndUc1I6ntkGvTL/VAo3BXyinQdi7TqVxL7QhFlf5EyebpWTgkC4hqaWvHsGWx2yhOHhuwMlL3yudfgu0cxnbcssb8nYGuurfhgn/gSw4ucEwa02BhX2ys0unb9JlpJrAWhKsUa+G4qz4IbA2z5bulyflaGauDoqytANI9SzZbrIXdlTt72KGKAYNuSq8rYlOZnDFRnDYZBqCHB22tcd2ys39RXgw/aafKEkb9q+90S9hjd3C0BinRVq3C9E618F09TjLof/3xMIQX3mekpWADxYKhwKsTeTHP4A8+3nHO4S6N5TvrtagrCRwZ14vElKgOVfkrui/yi/AdGdptPNdiy12IVmaZwKgSLfWIwNC4Ee/NIoj0e6ljeH9BvfpvjIvmqC8g2MAeveiVn2+b4LXTxCdLQ5DeCddKDMkJNAj5mKeY8irWjv0ArTxBUO9UkLGLZEk48XPaOOn5qtpNzxpeK+aeUBcuA1ZoRriMUsEiSAVLQVkhKPAcN8Ld12V90zedKiQmRRnChEksB3IgO17GXxTAz+Rs88uhUZ6sq9t1v9BIbFirJwjqpDnvmpo1TzHJ5zJNfDLhEpWwx4rJFw4Yi5kw8AIigAxg8un8Y7OyZkczmxGUPSDIZxQmAY8H+9jRxZAI11XCu4HIbQGaxDPqK7xesH5DMawPwdmdm+I13zK8gBeS/rN5pRzX2uUEzFkT+V6lew86vVrXbxckOhN5PPQfPflUgWk40uxAu7DV8Z7CCfsTpAjavZlvsChRJDUE1XpW2abO66DpEK/50zdCCFKBRKTzsDZ2/BjFaj2Q6QoxzU503V1IHyw1XNiboLYgOqOGU04qC5i6aNGy77OuzdC4GSDqQBifgVN175bYHvwGudaxv314bv904479DAi3y261M63cgqcJdDBwbrEJ8CYUoYAP8CDwAAAE7U04C47D9de/V6w+Hud4hQrR2v0hqGa+nSz26BpY5yRC/5pMtKcnstuqjpQLzGiTLEC+CcTMptQjWxq/k1LPPCGx4N7tjLmGJ7vGPjFHebTC2NKdj2vs/F7Mr1gPsGoFYSvgHdA18t6m3Ob2CmrClQdPsIaxRvkhnAL9I+lMo/frkrKb0tOufqXsbmLcqQ1y5jZH+IDwH91DKePyqDhoCR0yn6HJpQkGiiOTMCUbp0s/sM1QQbPKnQlT+29sG+/HxrOFeY/+jtLnGM/ykP4i0QY7z84qaFJjUaJkmgqqFacQEzVjQwqZT/UpFtZs/4D+AKj0priLThVY8kUNWKAvoZFF+saX49xsx3ATn1yAC/Vt3MnBAHO3vp5drXpNLYCsfVmJvJ3VfJ4qhzJgLr4a3+DrYy2IlIrqxFpq6CXPmDYFFQ1ws1HhX/DAS7XSvaJRBq2OzXdmX9hEC+p9Lnp3nArcKFDVwU+w6Ngm3n3woNMstir+fdyiUKovTFuYiTHfjz/iBc1+ZDXW1ScC4o1VQck3Hg1/h+CNEeUUHkSLD7nCcch1kF0Xz9z8Uwvwf99/jXu7jWbulxmwAEIgVyqkadPH+oRfrwh+IRdO2Ax5QviY40byghttpghizw3gIAImF5zq2/xijhleGyZpkkvJW9MKiZyLwC0ZXusFsmHi7OA6WG4gNfO0kQYZJwXtJYUrJdGKhO+sCb8FKkUuNIi6j8a53A4fZALhWiii37AZoywHYT+iOVlN82R0wRzzbqXMQsmNPXDDTDINJNPFsxGNU2y2BDrDe7T1B7onpsefAoLuicAiqtdgYavP5BmGOddvuuWx2NlSLYRb9Hc5Qw3u6099Z7mC4MeCLnxp7yuDG1ZysglmH5+6bNlQk/gY8/f+dH9JLOPvHEAGK78DXm3WMQkT3SFJHDGE4Tt1md42MQFpi3LogAAE2AAAAABmFkr0BZgBiDEFGe98acodYcVpFgeRAAF/uyUsZkx+zOCUSxadUmciqt6vB40R5QPc+oa9tud4XGfyRJyjvNIiveEPddEdqa+hYI0irQwMuIDrqO9Hu51/TjBNpwsfWdBmZ6x8EESWI2cxkeF0/piNk2TVCsCWoOcu8eZjnQVwNCaqtpkJ6DQE2iq+Ize48nVizXl7/xJMPmnTUrD4jDGOGpPgR0By1gzmlsNJev1To1Gz+a3c6qcFSUcfao0CYgEUQnqMEFknsZkOiMx7+2HxoY9OX8o3pu1gIQIiM2pDTtadopaSvi08b7IRrbWWsfq4fkSRVVjfjCdsy9Ymgufx2mqnP7/5wIS3DClhI6ESnpJQMmE3Cab9gImGhC9cv+StEaMrFUN9C8aOFJpUy3vlwMMgZB8heyYQD43CoLMJK6RysuPGokPzw03/9FTOCAwgNFVVoU/Z7865E0ELm2Tx7tS9XbRNo+Xx+PgG22lqyLdRGbqHgoX4CL2p6BT7+D9GSlkd84Ggkt1eJLTwrQuDkImkY2MhMWfFs7a3htQF+c7RUfRsW9rH0pWg9tlektlw5xd1hig9r/K0SgMLHc46YmFilv2vX+QKBciYdpxtJjJSmipe0faNQMotVhaAL8Mwi+9izWhvA+XnUniLliNbTlkYB0146KBHFwIpu0tuKWhycwJ8tbr6BYnz09d0TXeKITGX2b5u5jKc4+sOx6rLDThOpKp8iTeKQDfLmCRzpY4tHFUmG/cOOw656sjbkzJLrgS4wfC8lvh20+ti1uIblUtXTig1eYoSCQOJbnqsq+9CGW9HjQVtSH80Nd61JNkWXjrhqVo6D8pKuemZqC/iO56jRVybFPaIHKEEF+xpkmxtTZgFvzrLygJyrfv4MMeHd31ZX1iR0Y1qHPwE9EvtCNs25HXfWKidEJTryRD1u5lvdU+fYkJD0MmLG98pBQlr8vAAAAAAABjSBxMfshmekdpykSXavalXq3sp5+fq24bnLUiVspN6txYoIY+Doj5UJXqdFvH3uT0ZMhOSO+lASuYuWwgp7QEYG+Fas2g0tx0Or94cGzXdE2/ASmABE3oYoTdCQQxzebWn48zxwEyKsgM6JUSczJOHwbxpFQL7OP58fjeIEn9Jb6UTVqb3iTU92mQC3nxT8oE+uRZSBHD8MeKlorS+NxHq8/URv3jCJLvWVo9BzEqOKtSL0sb0gxJYAbUs8jvZ0bl3eC3cYeoFURArfuC9flHkGUnjRESdtevCO4DAZVfjf4fVAW2+0h+J6yHtFHHFfkcKGezNVnYfqzHeUDh1TWT1G5++TY2C1twQsCLhBB710fr2AjWTjuFs6ClLo22G0hW2f2zPLGFgCfIRKtB4FJx6cj44aifoBIVC6D4mK0QB8eaWMsE8AV5ufDh0EHSxWFVcaZ0F9NsV4dq5QIJkcHvjOYRHRMl1tMnUwGENaqSLiRP5dmiWTB7MzoyDqA6Thg9/27eZKi2uDU/TCUZegz/G+FTtv3/dwnZkv6vGPoBXtpQa4sUH9cx13ASpCIeHo7D/+vqMraWFuYLWJSwjRrNule7jajze5pZaQeNP2VtAB7btmCTRtB4v3K/ukILgDegGlUNEZYkEskOqpHccDaU3kA962ryk95ogQwpJW3jKiBP7gbM8sGrSOhkxp4VbGdpZWyBzS2u22KVhUT9IShMjTETlzeAS935jFM0twaa1qwwdeyXjUdVBMBbwP1aAqXGmlRIXhEgdlpBt7VlQL2oIiTL9E8CsnkPCbWrFti2dfRLZcKaiccMv3a54a2Tny6QW1DJ4eJJP1YWrUD+RyDdGz/2fM16/o4FN/ZMMzLHj8mGbrqDcdM27dYkoonCDIEwXl8jaztcXfhfUl+zE1oyUy6IP4yA+Z+6C7FHYE8gvnXft0Jdi1cgWtRoOPBw9hzhH5wMuRfOK4cmsIp2f/zntaBG8nfAqiPMq7BZk+DpNas4f/mxRX5QtRUK5x4bGdid6co1RqyEEKJCYQywx3ja9RvPWTxX1wPNQmrgODT2GVTS9hNq5CNeknK3NUFpnT4L1K0KVRWKbUhI53DGFGXuosA03MNWEj2oBsnoKDaAKJm28ONutk9/RgwPRPhpxo2EiMmN6fAvchsPg/X0PUniBaTZZ9opBwtLUK49HU3VXrc3NAOKfz9ONz8nULxwQ3yUT046gi30H1HPIALT9+BELIJ8tzkiDX135zh5JALg4BBoYBmRFMT6uZpURjIJamG+dkwE4ayqQKnt4WTtRlkcWb2C+2FXaMG1T9woR+sdRkZ3qdkVigGPaa70zbKibYKwlpXR29iRlcATXHSbDCsn4buA0NPZz+7i+/yKfJxwVfjMOlfQykINU12jkX2pz0teDze/y9UZgVFV3gAxWJ2PAiaANvity0urlsKyhnqsjZvIdECcwvHSjNFcMvlFaVCrsUUCJv8yd0S89u3ySXxzT+MVA+1n1IN/OKViCBDgwSPLTy41LJ89O2TPtlqmlGhp1eQdNrK+PRRaXYh376Uf6KdhicrHS0R5Yfz5dJKmGey6PyHbRjbUwyg4A4xeCGfG8NGvyBpSN+9cNjtIYFYj1zf7AC9WrUXsoEjhBA5qUA10BKjrRy9Khb7098B4KTq3hkKhNOGiwD9Hh26iwZqW5GFjyMc2hJ88nffGcfcSahdlEKiW4VLbamc+uEJQdBKHKU2Bs9yKOpZ0PqDWf8VnUKjIMomvNc/nVZ/w/0dUJXi22UfjP9VV3F9IU6BuBKfGTdd8c5f70VSTidR4cGzs1+kiQPlNg54F16P/zogZ7KUxn4AOVKNtkgVFsyLSas6psn43Q+u4jnfuRHeVSXHRLDTdaw+9zA3BZuHziLnXb6ZI+YHFGnzmUeIhsN7tOeFABuQSDPL2wcVwk+pJlVgOOV/n5surh8MyrojuN7Cizu3j18n33q3NPS9FPlWfDe2KjsNDLpqy49RxC9J3pEkXMN1noC//98Zj5JmLwxYN+0LwlHpHviuE2r82FqVBapzzDIeYh/SGJKl4Sl3aKTIzBfTAdJkTs2F+pxqa1Tj4fA5INmDkUtLhBcwiaZSNhGtVvaVdUYFi8kW1W0MB7kjWnNrlvaAT2kv+cYTMPP2joakktnskgIx5iTz7hXg9bVrhTeapDiRM6kkiyKJ6oNDLPn3vfwvyEv2Yni4eNZ4xSEBU2HC0jmXdsaVIna192aHKrkS1TTexYFKki7OqVeMY7hMrFMLQs2g3LnYNwkmETdLH1cEFOXCnLLdxXQxQDBwhTVQOn/07QKCVgZ9AC2YbV1qdSQSJ8/xsDNm+3GLGjNcskwY9tky3gy6L9YHfCBfPhYiGxUn1S1q6KwPW5XLx8Uf2WGBFYnExVI6D2iTObZBT/lBR5YmofVJ+VcahR5/vutbhvRpX/8iXv6Np9lHA64ytTtYCfI4FuplrryPcz3FQgTCSkPlIgpkj0nQRMdsacDGDImcLNpvbPvCnSl8h0k4Q6aWPrapxDzAoxbgjBZadtSqlV8Fa4cCg2/7ePpPZuDWTW/qYWTb9KpnYErkHrj2Ha7QGjzmWB/RmJFGkkDpxor/Uqw5cL3v7V94dcXXWKGfY9NA0IKjgF6yTBVRZqyy/3Cd2Jrh74X6flyV4OrKEynSsJsIsIkgSZNc2xwOmSY4TwnzrKmAHiJL52jskeEVFBA1mz9mjXWVKjwA/JIF9kzk8isDnYvAER/oxH4tFHkfHK9uG41vi/JQHe2SPC9NwdBmSpf7Cl+wNitbnL8qgWm6a4TFyyuenZCwVYqIpSFX+/gPQjlEwBho35KnhLBf8Pyc0fnZqG+ESSmzovdX1aQT0V+ETPfxcekrnV/XQoG+wdpqy6oRUs6toL17C+itsiVtOIN9DDs1oN9wBFuokUpsK6qrrhR6sHeNC2fLC8ICMKLDX8jCgfdBxn+uWzDJAuOt3V9SzZaEcucrznfK2xzdnS05yBdnHcUVY3CjYwQRx7wffsRa+RCSAvVtv0rHsdhkqZXLegVQVhl6F5HRUrxEt1c4vgPqXJMHwbpyeoQYC4nSiYaX3X/kmF9zKe4r273XDueskhRYhCQL0lPDHvJKsRJbU0GqvY5NJhBoRQScMoxv+uWWszkVPSIMEnP7c7qkY5D+dvGxc/VFlONVlfZoV8q7sJZ8WmrVsJ3aRu5ii99MfaoY0V3h+528eHLf6Q98iZYVSEsK+Gs+HUnE27PAtuyb+V38f88tx2oJlSnj/NlZVwo6oeAPWb3BKQbW2Lr27Vwcbcxby2UTGVNJk35OGtFvlv759VMzz7NCh2/T8KIJsIilivVts6ziycqSpLEKUzYXm470mWn2OysCuxgNdpfL3HbeOpsiHScFQcgo4tDrWyAaQI967ruCGbNCNlxqrC9DLDmprIac+pUuz50g9lOks/mOsLoi32cuEbE7pIPGKAvcL48b+C/rJ6ML4w2+hQ5Ti/dMC7KddwjT7WQF4WhGRPE2GdoDSMb6wJ1hA2Sdj2zMhywUwymToahZ7XYPeX8lBuiyfEgk4rPw+hkRl1kIRQCnvfl+oN6cvq+M4MsR+ltvwssiStCsmrFBhpmIvepM5JMG/WHMFqY3Oxe7FTYu38FyzFg0Bmbfl5Yxetvz3ntp9JgGfwyeMloXX7MdgBt9Mdd/cWMFMPmyXUYBov1ibyQJoAMzMr6ohthKQe/pn8/hDjr1ucxtgMPt/RCGM+MijuP8yLNP1GuCGBbPULcqJk/EECdmZ9BOadjGqgh8cEFa6HqHpjAA0gSK/UNAjmGR+YiUWCjvAT0DPxrh85goM/iludDTyWPuCE5BvycUhc3AJKd6FksbIA5u8nax7MkLgsm7sscYyq8Gv41ThmRczuODbLIHVsI2bk8WEEqS91DI5Q6FFCw9OGDay6REogpS0S/ytHwqw5SPsdrRPwn2W5+Y4U16hyTvBGe+Huf83DpoH8Ai9vktwrbnI1JufWaoTjJnNsp33QjJDO6LtEbrIzH4bnKM49c1tzqQYxcDyyCuTCrB5vNL/4yeQxVkEzGJLxlDMzk5WR10/MGa/HWl0sVj3cxuNDvzchpssz6r6AQQGKd7fXzfA1thfvmjqeN4XssWUS0NUeoeAbUtU/8kNsbfo+wCnH9K9M/S+QbV0gmdn7RHNPbgVzKCIkKaIUqMrnnzZ8wJVL6X6xKRumjJgK/ZUNUDuYGHvk+BUM0zYIrq24lBm39+cGBFq0a8p1HZ5UoPxjNfW26mLsKmHCQiWhZdMHSWgx+cZ84z8oEbNcckMWuxs1x2GYbXqxIicoTpaUyFYXDWzxbtYUt+FYlnweDcsq1a6r84p8jd9rT0ltFN5UvRnNEeV1z9n0hyTxtdMAn8Saxmv+1WyxLHa0Tx3m88XZZ9zF2JX7QAN5kDQdGa1RLkQDs9Fyp7JWfOl+BkhUuB8R7pOus7Q5RK5upyH6K3pMgm4SGS21n3Iqc4xD2HOPDO2BxmLydkpn3rQXVMifQOIX2WLUUsJbVTSu4m8qpEAqDukPxPDNe5w9Z0jyLkd1QtqJ/8b5QEcVipjxvh/W+0bsweRA4RLDODgvQEGjO++bD5x1CjAT6J1VEWXE2ZHOf+JCissp3QXVlBGHFxFhJndLX03U7dSqZpbZZV0CO+Rjp3qf3TMUuKXJZeb8qFSl0+9guIn7e66DUtf7sIaUZljggb7zmoH3oRiHiEnb7neux5Yb1Wok/0WNqSBP5U4lTpQeOs0my3JmqfQa1WS5kckOovTKxVQ629zqZEa4ArA4j5ufFnbaigsfBrsQ3w08Us7ylslYy7qTtdlJAsCHUp6RD/tigN9e8m61/2ZtPs7NKXiQYLQcRXKEYyWki2oSAHurxUkCRS/VByRvwCvMC7zHhHw1SZcKbOcm23nSNqDHWd5XBLw/lMPUliS2RMoXfp0zEM1KgKv7Y3EqEnhph0+RF+DVRWfLnRc51pai5eu0w0U6IKK9+HpUFdnMKDG4qC9QNEpZnx+2tCcdrY4eE3w/FiMXgAKcCv6pEVZagUpHWlSgu+Cr2JHkcS5S3P8rKrWHaRqT3N7J52Y4mzQlec31UmMTF0I+G/PTmmjLu41QE7wSNHbt6AUqDmj6eJ4mPWnMlS9Z3trXmua788WoDc/CM5mflRwUVNE5AX82Aubc6jCbRwBaGpmmpC5a6NRcIeTraacOUXrmIR7rjuJoO0tKFNS34IENU9Z32qKc/KKewF9jYinGskOHq0MUWsfswmuXjjGBJpQ7Yp1PBquLtJE5uFy+4srfgw+C58zs+S92aZohl52MHwytDiTB9Kjk+YTPsAUq7suHAUAawzVUjLSbmqNo7VqL7FPnoN1a23KF/+FKN/dQieJzUZHLbqX+NHH4AgXtjAWFIs3qpgC0N3YTIg4iZ1GJF5kXUfWk0vBHTOWpVz+ygQog4ZDuwiPk3GSYc6ve8Low8AZ4HVc1PXYtEIXifDtwPuCo+mAhxyhR5yAE1yiMXFHwoLrG/3w6jceqt5TSpHKOt5AD74jW2OjJbuu2RprkfLjVKu09TRnbfKUGm1X7T4W/sHKigaY7O+C2qC1wnmZbrTatMkzxBWaS23cf98bL9+qlfoCFyWtymBbv6nlLwR8Qhf52+rrWvN8aJCjoJC4yXnvc7zZNYkyPIqUR2irinAKRP2PQTAwlD2PnA/rgDQGxpZfjFfZ60BZza22E0UW/Ns87nSqWDLxxOVFt4RCk7o0S/GCxpY0XYONqKAA2BMxWngKKN7UbMjYMH+ubVX3MHwTbJ3QESfiGx0dLr7vQ1OdtwyWMPqrpJsgEed6AqUjD1OUTYaCjx6bvfAAbu44STXbkErEX9bBVoEtkSv8jiHJc207940YL7yfytstK6QovHIRtBLxkxd9PWqbFQ484p//eMLrdkJP2/DbnkSTIPJBu7QZboKfXKcs08WJ9AsArj4rjSYJ0JogpNme1KMZ643kaClHKWnOmhmC0Nu1WVYDwgSCAR7jA2kjR2LkpZzkO/DtJMoDBBGpwrkRk7aeU9/sU/YnNR1Qti5HugTOcMKJYsFb4oW4gY3oa9XPThcAEeh103TR2h6AR6iam4o2Mqnmo+LNPgB6Yk3dInGpWFHMrj6aiwGOqhYGZdXz0JhfT2n/FcgLYKMeO2u7+H0y3xWdsflEt0+yttLSjJ6hkYW0EO9nhzHIDK0BbHP23qu20MYCxps9kbsUSr6LwS8Qh5OZwQQgMG8kPwmkR9hqt+4Kme40FgUP9mcq6jZ7Jnud5Rc/73BiD7e9W98Jms4ibXtAz5lQ2nctAXIKPw7in27Ac7RGHCOcmLsDd7yzGWVwmbqQ8NVbsWPazMpmnQvmuHFy5bWQdVlLHgms2XvgxrsiohNVN/dQSp3xnpXiCeLdXe6IC0fgCLd6Jy9YcmM7lWOl7dK5vgp9nQWR0CyXgfZjxreJ5YVSmyc7DRHSE2Q4c6cge3WAJjCzfBhr0FPAUSvYfw6slg2dtJknGlr2OJ87wwyEg2+R4ZQbr51uFbjNF8r7hbg6GbDIz90tfTgbM0cT1ovLPFgjpjPdF2U8d6hS0ISbwA6InDjqLHHEJo/ixaM+XQooAWaOE+Xi2VUQlzlFpD04cyJ5YyOU634SHz/X3C/6cAs828L/w101NoGoZaHGBu9e/Y8pBPhDIi46r3nIUop6cDpiEesWxGvz/rpFLcq71yZjhcsa8v3xE9VVL1bBCd9XoflJ1dzc0kFvHh+mfGkLGgqGzPUBJsx8qXpQky6Ak6ehJ0NesrAUCflUatNwurImfDVOUZ+iK9t37smBfptlm8lqmJEoNgDqZOfIh9QSJiv9yGYPlBJTi6SqE/vXY85PztcsPS8ClEDTHbQRscOyWgYddcIALByNlsJAAu6yUQRTcwTAhOpUZ72NgG/fJhFNB7burmcW2r8/bWLDdLNXxcj0/C5XQMa/x1oqgH/C6OC71/rXfqQiojnJV39eAhWquLGVm0OBhSN5fXLoMGRZnuBiHAiMez5eWY7ojVUg2GeMA7B9m/yWKUyoypFo0Wb+/NZ3Gj/N4n++jSIuYhDujp/6btYIMxTNCAD+JQPOUfeYnVa4PgaT8btUi5lbcJei6Z8KbRiPg1ZNnYwyaNmn9a246GBa/QXSpUdVb/GTiO1WbFt5etw3zjKxK95xO9vVI0oCeIJkrFB1x3kOPTarCSU2EJ4zdDfC1nsDGpIF2bJIv/t0CPy36ijEmme7S09lx9sAgffKUJa6ZPskIyG3UPd0AQAdn9IfqKaBt2LxsW7cgYYtekR1nmJOydHGYBddWe+IhM8yexep8zXjsF3HRAqE6z/zLl4l/VgVCSw9NRABpa/e6bB6JOBuVDi9tGAq5VVNA72Xm4Qmu/eML27keKLqmCGhW0UiFFdmFdxQUQPnFtHPeQ2cU0SC3Ery1FVq8Lglf5hysQeIcr0vO0XVzETSJwobxPz1nAOCP9kCS5CzzvXAspopuQHRQrDvtXqscUCfL3v6VAgVv5bSzBfLEEeCzfGsMJkwfVZO/9c1NCJvyB+Q4p1Jd1l9hoctYjAMnBOb5Jn38w9jrBwgWX98luDEYJRv+Sjz8oQOPXsmL570yI4iIe5qlMmdtTsTU7UniEuagCg2u+WHD2w6T2LZXrkKzS+05P3UiTjerMkRGnYGhYTbUiErAHAzSaZUuajzPXJ85nTkCH0R678psJe+ZPhMQyxm+hKtIoPlRPoMcHbG7ZOaXkZoGC9kAn/D2BMlpuJ7uMjtxT+X1f0J0K/VzJ3uP4FQpwQLk0MjlnyEQrbfyrV3qm/JePm03ZyZJgV+wqvJNx9YZbINF/UZX4fa1yz5Ftw69HgopGrsb/IMEWXKfBaZd1U9m/ps/RXQy6hvxhaBdb/CGortWOwrVXigckZ4ad84b7pQh0VB1ZdS9lcbG+gIYPEYWutNAPJe5fFKOz8kAlTMQAWVQQ4P1IufJ/16mU3MgcAgCcoiZRZPg1mvgkDRtXeMmpsgxKrSFcJNGJC0Bxqrc0Nf6ZVCJnD/ElEaYsN/d0PhVvuzmKUR2C92VQ5ghw7ovAeBUzAIxmwpyc4X9lIv+5sUYKboluIdhXJWAtLRzYZNBhoBtVpCFYC0qNt0/YsHSK9BhuS731AyDPmmx8/s7rVAmbX7PfOcQ36mOE9erU6dSd5m3y5hULxuf9fi5GyFUIFJFiJHZ1x2XUAcQ2PKebOLlnZrdt1u3OTKebCU7M/t2TOjqkeQi2tIGPh8zkf6Kf82Yr5SKj1q1ynnZtTiSDAuFw5+/eGZGsxxZhezxZLWmszZu/0zXGTsR3qwgG4wNWQFYMEaTgye2B4Yvo+w5bvnrv8G5HWWeEbVJCcZRyLynE8qP1cZuzd7zPd59OAHMKK7Upu7iuvplPkU2FszQnLV5G/qx1Z38390KaMlj41K64hBaH6t6NPZimIPdOKJ9SQ9clIKcBcYcAhuZs//nWuuEdnI/CrBnymmOeCt8ZoACFNFLI0AnpvWlKpKYvvhJ2dsWMBs5B0xICQiEhdMsCh9puBmnjI4vSB0Sv/tMGzSVRQJ0+3/D0HpnoH3mmDmPwPqhgNmV5kmHOvhBXxEZM2O9kA6rOO0F4KQyUZ+rTDv+2jH6ICb5zWdWkToOc9RQ2ulN5NstNHBEpjP/ksfl99GoL585YLZDWwYE7VklYV82YnIrX0A/gnXPF9LsrK8c3c6EE6IY96URI5i9wPQbSZbvcfpC6PBLaCN/tkiGeb8jGLrYh2QBv74v3jZgwq75Jy8FwKjFP18xJ9+7xEAq15sm1ztFW+b6+ETCAl0FJ6AdhKo4cbv0dgNbWiBbufwxHoP+uPBdX78TCI5UB+fg/LeL8HjTK7PlJQSK4e1rMKAGtf1FQQS5xEDMiwctD00K/2wVOgwsc+GsRUYrUB/4/dXFttuV9hh1b/Djar6MhgqV/8Hi/f4BS5rAAHo2aXZgoytVIsv/EYBteBPPhcE6u93d7z2W5GNjyWVJyW5PQHEdkjVtiOadrNMZvCqNehD0qtAAl/OWt9lMfQbPFFpi93o3fDIbo4X1Jl/s+Wzp2fnynEQfS4GFy/vz1kjNXFTUomCsutKvgL4mPd0XvhRox8PLUpfLpkB7Zab4UnfmP3hzpQOU9K7tKbh9ycuysHwD3yoQ2koU3PmIc+CM10zVW3+yn/Yil52wFlpbIagErqPf7WQNqVn74kdDm3acQqIcdIm3/sjkQoyr2pIp7Tnfq848UDk04G2iUFnVkraAYEAp0U6FLr/1pHKxQqM87yieG+SPO+yyB45fMb4J4uiAk1BIBREbjTGszohdlEd++/4bi2gIwGn7SaIlUkawV4SAImgbX8nUwy3WLBwkGmcHJClypQevYwnS6qkkEQbO1B4T5Z5XI/8K5SpuyC+jAOjg3PzN00xAnC96/rr0j5bBmXDrOc6C8LALE4WaiLUhaJgml1p6NKhhm9Fl3FnJvz+coUmKQetqoK8a72S5FO9l7Q2If4wfjOY/Tze4+m584L1thliS8N2PLPX35U1bYoyQqgVJKtsiiqNfy+jEdPO03GtQ21iNrk2WSo9zoIriq0v0LznfnJvLwLAqzygmOtkM5Q/WLGeOTMYnTv3Bk0IFFkUPJCM607AE+ourVU0O/9A5aohbt03j4Ibw1+pDqVrFStEuHinxwuXWtaZiGI8zKZs114yUUyHsgUGq6Hukt0sgz5CI7LD6MTVzLLqIR4A+jyrias73d+jQKfAHLDN/BKWanFrI6m+TTG+nb/ZgWg5/lUN7EL/01nq85dWjEeQ4zc9x8l6fxS3Ly1/nsqiDNSnbaw/FVbILSmrJrVp/NxJbIqIRWACsGHT1vTY2c8BFbdGY7k/NUNm1Wb3ebXFg7zZhvLtkLfjGSj7kZHp6U95XzdWzNW8tVbQ7eYYk8zce8W+Q78Ioy7nRPkEv+WAfN0acqC6CrKZPpzYCRercyhJ5foLALvM3iv3msHlT8HNeeaO6cwAxrHu7r/RthM3EElASTuaMCAcT9hW4AiLyHbrapf64MGFayfnwrO7aCcezwlAyH1DnfUAnpzLP7jY7ZScdnT46HdQATyxSvm/VLWXVvfFbDLn4MK25+AM2H6Se6tcrsyUjsdCt3M0xCQg0RGSqJfFzeE3B7U7v9pnGjR+M9RVSGycVB0OuBk+C1Fr3GUUcZyOFy3nroNf5HRhYhT5F4/LF5veN7xYoJ5t0nLQskl+irkBM47wpxcSc/RxmmADNqKDMZ8Ih/WbO2wZhZqUs9/ZGQM9p35EaLuliP6aq8HXpSj9tJn6CnwL2BOzsQyGTeoOBnAg//koYu7MjUjlNhHRt0FZDgTa+6Q2GZw2qpI8LNyEcIBv3HQoPcnaLXxOC8l74CbGGzlSxCTgEG3mvY1tJySsi0qY31uku9o0TzJA3/G2S/bbMyArvVo2zPZbrYXFpMRHvMEOyvBnqBRf/Q2fHQia16tRdncR8A8qm4JOnSIZfA3bAP0CYU8wb7oIYr5T3w8WCIV9KSlsTq579UVvwAlg3lAtjsCNyUWY6YtsMw/VG802R2OJ+0WskA7Jy1IUroKtvlzS8bfJopZQRZUVtQxkQPLCqrAY1s0I9fSgX9hQApqBSaIowgSsAMSbOQxbwHFvI8Il5ts/x09KX+JPuaduPBXDjvMDPVCMdrACf32igHdCGudyB8xzKMZd8TPIGXeG6YeRXHBR/Q+z/iRw9I+78el6r61ZKikZdEO6hpKTl0fmG7ejwksEwo5kxYkM8gVa+hq6+tpxcFx2atyzgyZuyySWYIaQEKYplhK9X5t9DducjcQ/ttBpm1vagKF7E7+HeUkKWD5EeHp+TpJj93W262Qjbx8uG4n6VtbRx79cPlJzqQFgUT5Hv8W98jhRlx4knXe8kPDUNZjqqEKKYgnQ2NdNh+NIukj+eI6Lu6oPmo9N7NIVgDBFcfQeeDZvMh4kdWuRb4d8SPZGctGpC5RtwTYpRgEmKBA5/1tWsFjYJe0zsOmJ+ymQ5Lq3VGKZjPLFUjvxR3/XqgmsgTGMAHeRvheb3iNxyrlxYlrV00LsD/95E8qo6iylSJKOgJYg3h4oPZUak7ti8DO7HxoB3OrAZ5lg5KcyVVZKp95/qDPqQXuoZVPHvzAZVMGKTkLA4fUrAOiHOme0TRf6ecK/bIhm7rXk/zFodKG7Xi8xfStahAKoGmpeRmKLfNc/N+jnaYU7mdkdCl0ewciGekZDCfaFghjAXyZNMpB0cQW0wyvRy/3KWoM79VMYSHMEbHHCbhFVy2kd+2aGzI/9Pr9DGCiMCfBd9V9V997S6gXd45DDDGAYHva5BI921ZOG9ixqBYdef0kWJ9tDicPfo+DNp9vgfWwlRxRhnAqoFfUiqWR6RJO8U1Tlx0aP/O7jnOR3AgdEXwwF9CQt0FJR5ITDgcsNN2nZN21pcuteTO+R8IEYcLHDIm8qT0CKN5bU1JbNKjUqbFxjm6GCW1JH0FsirZxkNu37loaGrGv4FpDFtmyUKnFgFEF/3MAPk+h8kfEsYg0ljja7AIqGivlgtbn6jt/cF9QHMLZ0LJaFz566aSokPo1FpOXpsRXF4UExIeeF4ov+3QMYffZkKoIaLUMLm2cPCPSkx2djcHmVTfGnqofSU+/tkcYXrDR1CEARBEN7Hfa3HZhHbfSp5Kvm2CA86LIMlLz6Vi5m4uG36eAhleHjylFb1x5Gkz7E5kofcJS73a7AmfnVImBxkyuAaWZ+62hiCn/hM4KlQcWggnmKauwtDDioQfGER028U183hM/92YsR0ltLYAMd84pzzpWlaCheXZ0o8ORGIpI50pbcowB00Tlrh481op5V4VuQg4cS9Lk6ZjtVuk9aansdWzy593veXpk6xpHWG1oeLljaU6O2xntVZyY+XSVrk+CtyaVPO7rDy3tVqd11FrdK18h79U4hnWWn6+TlIU6uIKCiZfIavHrZ5EGfWnIbRtJX5+kF/IsD0a2HjeWNUOGGa/r+EOkjsYL57CI6CzVGbv5JMOXDxljcTIaMq2R2LIbwgDnhwfzGq/BQhhH/dGi6JfBKru7f9CJPmBsHZ2KY2KvQUFmJ5zS9eNcgZvgOzcoa0g+lN5BEyu1IklVCEOh055S9x0nxC1tMZra1FjJDIUh3mupW/m+V4OmzfeEiTi2Urdl6nQFtp5LReABNtiWu7VBeJuzUQMgNSgLtHKIvZEonePtDfCp7U6jIUJ9hP48jqJV0LCrd1AY/IPtkatmhX9dbvfoJrldpw1nbK2fmgJLaMeu4oaf2szTTSsz2xuOuYzcKBJIteXgKKYgNFqCkx7dnGO/drIE7AKmgY9VIonQyU+XyyFQ5PFiR8BPyoNq+xNAgXyWsTqq166Qmy+lP71e6dIcHJOxNugBlrItY78cgmh6lwpOHjBVC6t5ICPlg2IFu9soPtu5GoMqLZ2H1ws0x0sVD2J6nJvYZBmHFIW7NYtDiSpy2LtDmdHXBp+yV3wkwZHqTyYqbSYyx+pNeG//lJIiX7oAoE7sNKP1l4ZJYy5alEgDmOc2JaZQy8zOWQUbP0pRApzp0iFv1p02Oab6lfjegZ9iXBq05pI4bBGBfeeIS7BM0/JSuSuq6oWtR196/rr2fm7o/bSLuFU/JPJ6PyfzcZ9j6yfXO0zO97407gg5g0m2FyBPh54zgmtLeFoMKp6klipWC1KEVV6dbMvEiScPa5CwjriXPjKM+c7rK1H5hw0rlD1xp3f7JnU0siWK6bLCTrWZ52GQBhi3l9txsrcOM6k0D7PPWRFCb8dIQd/I9W0kUqG4sGqI1s6Lh/aYVYO813R83zqMjdKXn43fTcgO0DKxQNQHKsE23zF5JzQeJCps9VQKXj4C2+axHhJbn20GUpmt4/JTwFfKsLZJoI/vhPsBwS3Bg9lYzJyBAoIBmlYQvmDKJosGbmWtXFr4S9n0kApdyoM5QGMBlYcOmRcvjz+VZ55bPNrKjfl9XwGBMm7LhgzxJYxyAO4lx5DLZOwCOGb0Orsi9Q3Ti/g2gbIjjLy/xVAJBg85K3SOISFUSU/mj0pgSZIhS6IkkUhrUdSQq/XiMoGt1RjRtH51tN55ZjZ/T/55vpX8fA2WbsFxYNIPzc1NPDipxXfnA3TCWQzyQ/5W1k0iC+rBMne7OXSjUkjEyXwHjp873stLokTcK5ZBWSBW4DHL5SrQGDjCjvivlCaoEKMObPMi9huc/RIk8zXbgANWksFABOke3BxAGAtxl2P8dv/x/2WU0aHUWYHGos4rV08U7szrEeC3Dj8I2fISsoMDKdZOSuTu5SLmBG9H13hklovL82XZypDW3oIwSWneMv60E88Fkj3IlrSnH2/BlziIXmrDbr1k1M84kYIlwwjgHR/hTTfNtgYBEs7dJo3VzCs3B6MkulWf6XjFIUEpYtxelr+q3S0HBbVG0MHIfwow8fc6Uho0nkuCi6ILpcA7WHz8IAYdhIH0UpmYTwTSBgXts3FXSZgd8M/wKqKKzWaFhhXPAkBXQpLSCZLRBCG155ytI2fENZMIm3sxxDOWM4UV7k1nblA6lN3COK/dSCJcqfMA/mI/s7HyUfzNSX8AnEWg5iHWoM/drI4Kni9yISNRHpxwl35GgasTXNPB8z/i65wU7KZPLXyXa6IaZ8KJDytqcdAaWDWOQL1eb826AiF6UYYZPrCGooEf8xPKD4gmMtb8msnde72FGk8VzSlorN2QzNuIqaESkGJaWivl7zBMUxG7KTVSVLFGYJf2dJdU49L3BmzL/jsaFQ6KVp4Y4HlyaoQWLDq5umwTZjWicbtyONDDljdssPo3p8qPZUXbe3zReJJ/d0u/+wwhc2Pwhd798gfNZMbuiBkdITaWKNENZ0+Ept/Z1vFS2m38JLtGJqmXubHVtvwz2ROXAejgHPK4YD9VWcmrHsda3kJQetiKjt3B9QP5MIVy7/p/Sf1noZjwtkkho0dUhcbTVk+NtfWD/ki+QY3SeI1OFW06JCG21+pVTtSkDSe9iVQDv12Brze7oVDWSJEJ8eoPJtDJpPfSJ7OX4ftFCkc/fLjwwMSg4tdFmVwGFPkkZUCSPHN/YY1cBvA8R/rtT7NtmwVCdK0i5EDPQBPKjYp70iFbovUjirRavkbT1SYitvhTHgRTeYakkBkHiU+z0vu14qyaKjm/68zBMECh0MsjrOxBQ4FHMAezC7QWS+TdVyfWFqUn78//od693+neBRDPJ5XaJ8KPsIwm8rLN4WyoJOnUwK+r6l2ezl5AtDk+W6ZP7lBwDUsQ5ZCnW+X3USdp+ZA9ucp/83LjJWtR/Yfn/VDqWe1mkjuJME5l5m8sMNKfkujMN8u1C5tP7dtheLEQCqEA3l3Di+Kf6aullJxFTKKsqYQ5C+Q4ToipftWzJ2CxeTu1M6XyAsyd2mr9NJIvZtA/Kc633LxOd2FKf2f5RNFu7+SXfvJxF2YLBt9q+P25ZD9n60J6AjOq8AXEwZ3OAwhyhm18LsIMqpebMmK5ISjfhTxuCgRvEUMNqQ72DzrMaPgqZEaN9yILBLsVW5FnlRSLSawjHfWBqyeZEBf9sMOYlVDrwUFzgTLvx4IXkJJABOs+5YnUYfTAIPBAhSXezQKLkBfQs6mC17lSygQNVGYi3OfglOjZEqkQFif+tu8ATeo3GRUndJuKGoh98rAFCYJB30s9GGKc1hlpFVAgyqOBX9k2pt1nXo8JvyJlS74YBWQ8xuvT3APrSRJrltV/3NtqfkNtVSSkQwCm3/aOLmxzuz4hI7jskvdXWuqeD47PuM74bVb5EG/rm/7WLQLc9OT3HEU3tsGnoUuyvd40EAFegCv5GydiKK4yknHgfrknDaT1bUdazDRgmP0eARnyjMxl/GRTPtpP2enWCYmT0WsE0MLiyQwoQwKf5/sgsMwjbK37/e72P+hC3n6LqngZtnJadd525sOZqFubtoZrW18y03LApCIdQ9HCCtELbmy6Ru7aT7GfdabDlXQN/VEREKo7y6sn1sXYnnSzxuJbGHqjEXdr8fnE3yIXyP7bcSww/tYa9o04C5Nv5WrHqdbUxsMcl71dgzj8a4HosdCSW4V6hIJlRo5lmaZffms4yfBFwZSkW6oFHaBAIzm9QLwFJI++9557n2Ge2ENYpW3+/Msk+k+LRDVtuDqB+2koPOjIti9jfrTTTG95ENR6ZECfRnKIlDcosO2jsChu3KZMvXekepgZvr+HMf/Ql4OABKsbv1gU9gefwyZBGiR1VpYQ+BEQ0CFhgnkhDrIxrs0hLRABAejMrsuhIBJxqxePwGeLDfYl+f92D+ykOYPA13ki5hVcvj5jk4aQAvRYpUARwMkbBzg8WqSdFRCiEOp4SzcLyww38iNixBPO9eM7tN1Hmao3brsfsKQDAeFpoPIIdjaexsfrQDV1lNg+/yp0PblH5l0RUh5HS5tbUCvbmtSyv1G//Vqumll2NC6JGs2j/oa2JIX076k6qnyrUzz6CAHYPBqsW6IrrHAv77li6k19f1TzoX+SGcCj7F7Q586Uc+C1x74piuEv7Y3rjAA1Cb8UeFKeRFkE9AH7/0W2zuWQoCHNxdT9zOmfk+a3mEYuZxWJmZX6YoH5WbOIquPAhv/zpmkbVm/MoMWj8u1IpIvtm0Ke/nBH8myobbI0j9WByOMVgdGDev+XfHk249v+SlH8xAaKF21qx3xFRJ/UY/QaZyRX2S0w5yKjBFMteipKFe2FTfsTldqTECXUCaRQUMpVaO3u6dN0D/5XAuS5c1lmiODvhkx2xlAIfXZRhsf+RMi5ftsfGVIZ6lQ0/asL0+ghSUWj0tDW9FBWYuB1ILxdNZ2hbJxi+O/piKc8y6pxgnXv/2y56eCKd3oz0YVflqacqLx71hr3B6FtwAJ0zkNzWzp0BNlH0vu5bMU12VsUV1wLAZlK8tbeljPLsPX8ykCmiv255irF9fuoXwvvlc7Jgjgl9tQYBs8Irmr7gBGOWZimYn84t6zVfY639WybE/DLbRYQMaTHPtiA5qvMjLjUD9bHx3yTbyZtHbyMbdE4nXWBxgLxqP3zrJDZlyS4sOzfJhkoXzgi8IvaABETlWJ7xJlXxaNAd427WFLXk1i08cKd8ysyErNfWv/VRYoDSzZTOvC2Cf+XCIEnV99AopsR8Zjj/V60EIHuXSoDkcFU71W7MVM1OkfCPXza2G6gwZjLVg1gp7VppC4L2grRxs3vk8EHlAhys75w4uCfOYTwyAb4lFDW6ABj7oMrqasmpcaQClCbZjSbSfrYSKT5H/EXkLZ6BnS+XvkAI5x2hDBLKvFuJOM2aSigiRzPWm3LTy7RHaSMDndCbXjqJyH2wjvCOx7SkjIJbexhFP3vmh7mEKpufPD7a7AfPrFBd1QCCQf4vz3iPbEFEk9BRVtRVFDcLrHIEwUPCb/RNDxznC47ib2LQNkXOrJ7CY/OiV1RNdgbkGHsZiD4/iTLNhtLZt0mPxdhCrTid0ZTDeTgBxjdjLEQxqskjSunhagyZoDJQrv9oImj2kx2UCOR5sUoTGhVJBWgOU2udbjgf2Uv/NJLSlwyeVgkSmNrxVZ0XVYMLn5L0duOSIUMCUZILtvqOnNhyyp471/2xSyWCg7lqxilVSK244d+Ad4TEaAqb6gkJ/glYLVIKm02ARmyg8iW47ydbEIeTZG8Pzs8dRCeFeglsdSegQl4imzeaptj48PbPj49vDjQNAXU3ZnnoQKdjQcg3aaub98x2riVImMzvwbJ1rOd7PlT6IB+lbfPDwwVkkb3GTnmUsd95ki4x/nVEvc3Pt6mrg9e+CBHoATAOayYamE86ylVHdT9at+cS+fWB4T8kRjIuDjesqFI8DtuDFuDoNjRFN9e1Ce/c5himYfH+sizKwAEkOb5AIxxGCGiukgPmm1AAba4UcrZw+ITaWh52IwBMBBJOXfZP9nFihRzD1TNfDm6i6YyNSkYGKyWVs09B1hhIH+xBOF4/frvIjsFS82FeUwZn/iWrBpPcA4+TvxpcInEvV2A+bCi01YG1FsfxD8GvzxqYHqUwzwbQU+zrzb4OEIno2Pty6nPlx6qqb6/6LcIfFk1FSCrDB+3toDGgJMBCPf6sFhe2427xb2IIDzazNKQBH5YAuVQPVzW4QhV6Dso0LFCB0autwmLc6gnrolHH2hLBDmWN3GcX88tl0+4o2WmiFYCrukxzVHNhiPdHbGMBepVlee3D4oJ0vjKZHmGs+e4lB7Yg7zgzdPQb9mUclTIp7d9PfgMGoq9abJsGbUYaT7FlhLsXerzaBxkWV9ljD9i0VyJVCBkH3j2K0CXLbIhX7/vlolkndL01AtoQIDja21MECFryb5q9fuBs3b8bC0WC+QQrL7gg+fart85Rp+ivr5BYQ+ygS4P0bCOc7bxgOvdbIohprnWpAu7hc9X4LIIs0P191Uyy+ERkHQ3rkqHR5YocMe6v+PvNHSlKoqGqhtgrTmyEYiVVJ8zAh+pIT2XXkWjDzLjAJaVLrs9rjADaCAexP6V2AFR2rfbDuYGeBShuADMidyGAcSBbs+IaGgN6tgdmcznpmBOTc2gfzWUR/T0mtOXaAGGVPhQPavxftOmzkwVdQ5bBBHTOigsTo9T0n/+vYvm5Tv+bWGQsrka1W0JUsGYQclzHahBxTzRcxMWKEKE0mLPsDw9UBahtXuYRYuEIBZ7X7nNh2YQZFtMtHh/lsAP3w5DL27S0dNlyocJAdCBhK7oUtSlxeCbbAZPH7p4NuPboZZp5MEnzsYP3Qtl+8Sstka/+Y6QIgaSpi1OXJTCVCsQUMYUm9vqPG9cIqp+X01p7IwnTwoSXPe8oBPS8zdUd8VhZY+Jj+w8rbgWRXsfwq8N0c+QLvThHqUvB6IfOFQvnoQe30Awxs1Ngl3k3mDldE8I1vfZreRsspf1LjpXWkiE70uwiazuz7fdkSMRWQ2aqLEY/Qean9mhD9V3m++XLoznaiYA62r7QAeGjBV5/bwKiZjMD+1Z9KA3DvhO4T5TV+bqnnTU3AlRIekMm+lTkj1J8JHkSDmmjX82QS3dtlyUWJzoghYsA6NuxJnUqyGFySqYnmJpCq8mUB7uoxDijw8ToKiMZMxK6s7Pbe2Wlu8Ko8mNGPUUQiYft9bj1xUvm7F04eUdZrvcOEMCO1IEeNdVrfheLDc8vjHOJV/PmlqEs7Db5E7+uCj2S6O4vQtUEY+qpQqhQf+abfFiGVVdjUCYzz8eZw24P1lMzupRgTD3EPK4O+UgK272QvS7MJAMFJPhOXWLMwi6Do3Y02T8HwkKNcJcCxktHPj3YGhITZKKiBqYVcdPNDj6O3/ycNhHu15YnIbFPvtgvGcgmeEG8XxIpliNZJXPc4ZU/7yc3o0swRGn4hKM1DeYMEEOXP7ZM4PuYkCtnjU40dmbuuLP7uKSrl+KNzqMvZ4zJMWIRRDLPutnpqxhs7UbgNzpLifLm9+SHxUZ56TTesEYZfNwfjFkT5vAJxP7+zUyYeKNPksht95uxN0H18XWHRADY4ZMS7SiMVsmXIJ0azWGK9D6xyXAaFNhYixjS67ZRDme9BRugSHyidBk4uzVWD+A6e2OuC2dLIf2rmtLT5U1xq9Izy0Kn/obwosLrLW7+DeBuj/8YA/vCLApzFvjNAQu6dyKgipYWJB5EKY9DyXpOG1pDGWoJwUdca0ugyeMaS3cfJ3qx5sdbu8eG4iEuzsEfRgoz8ZvoftVuOsv9BxIvEulzJeSKbDquU+8W4ieef3+cEiKq1Pt0b1pC8S/TCoYAHKpXpK4tVNrr2vdnLIZr0NbH+2Pb4R4KpcdzW9SPd4cKehSjK4Zoazd5g0RgdaoM0h6DWKzr0LLmmEcICf6QiEJxOgLXC3fIfJ4YZ5krvAEY+Pff2A/mGH8UTleiatzAAANc2rkRTOM7SSM5PDe3IrgAXp+Fqu5JLmppll2Dy0KY8AxQ5cDaghREDgwJe9C2yBI3YRWq4kNoQkhB3mLTtFmtJilEMA214eTpFpIciKSOpGu96L+EclqJMzUKL1sok9ZmPcs0kSjF4zzEQlMYF4i0OICoeH6N9DedddUORdICCWOLiunIk8dgjlW3shfN4EGDAuIf9dbpRQcsalvS4XWMuHHGSeLkvjEhOmPsUl8iYPj0ulJKKmr9qnkVBx8UQYM5qa3VP1CHmAGWQUuXwvSwqQDztp02ItM5Vdizqqcrpt1hcZ0vRhtgB0haHNgsgRFU0qQuNnYuQ+TY0iqXLJLQQK3KROicwHZCIoqUkpDfbMggvZICF21Rsl+KzH9AfM8pu0SiWjTel4KjKK5TB8ehl93u3Im0k+yT9peaGyXDB8F6wHCv1fKS7NZNDKCM3aqxAw6zF11F3wp7GgzqvG8KH8lQXE4895Li5RJKVRS52cEMhJ+MjbRW5ly9zjjs82NsvfQb8Ke7IoF7zZXvHT9OXosvYJ5P2brcrPR8hJKsK/0VWNyju4qZqJlFIb3hydHgsrZIuPar0vMsruqSBe1z2a3Lx7k9VjJVrqXaYr7sr8ma1dSAZeQvi8FDVwP6Q4qPjGaPnpWHX/9cdD9qi6MHd61Y+UIk8K0wFWbmNwIythnUmrb4pP+qn7m7j/aNiGiFLUTHDrJLlifqr3dX2Jgwsg/ApJ8gvYy164vx3oy/lqrF/nmAAEg7xFe8b5A+0X49DJmia5otemK0qrXon5kCWCiYnuk9ctimMAvGUZMMBzmMUSjFBKaOwgCszRIbLFMsT6NKXhaTkM86lgk0AC2O5MoggE4PlLtmfRP3clBkKNzPpUMOzRjbc/xSbdnavgVoXBGXhaY63GDnRGn+ecf9A/P329R3tYqJEuTLT9T6/SabqjwKxnncxAMBC5CZRRINNR5jcC59swWBDZNGzALE1HkScnJcXt4uo/Z/NYJTxLETyAnNPTqZfBJSdS6mN3BAOcDYEjQjiVaESdZk8BqdKhSmUT80ZbUIuBezQqW1b1yHKTzoWVTewn/aiKOC2rLNvUFOQnrDQYSLg0FIpTv7EdEY8Y1nRkLP/qQ7bcj8wGRu2vxTp4nJDrDeCbls3q2ESeK5/2bIC/z5p0p/2s8g0lP5QEZwRjgngXxMA9nl93l8yoYLYdJcBdKHPe3jz4OnTNpLYXwPrf13S1fwnPTapUvKJDuXkBtjB6hVaDO401VKtO0muVyMk3jsLTdUl9t8E3juronPsE2x7ASaQo8uDxkSuImO60Z+AWrAxIrct9TgQMW59siJvcm5MmvwZTnMBV98+C5a6DmaMOfdwFt1ZOd2K/vLFiKREbqp0sXo9aUPGqF7lTZWET8TeQpt2nVQebXRm/a3AUQXKfXsF8tqqUoQgtF9+dCGKFUtw07RXwCzpobVJzgFwSC43/PUh+OPpPlgVFnaVfhmBLhXgAAA==" alt="BOSSブラックホール"><canvas id="bh-home-gl"></canvas><canvas id="bh-home-particles"></canvas></span></a><a class="label bhlabel" href="planets-blackhole.html#past" target="_top">BOSSブラックホール</a><div class="sub">49校過去問・BOSS挑戦</div>'
 group.querySelectorAll('a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();fly('blackhole',group.querySelector('.bhart'))}))
 requestAnimationFrame(()=>initBlackholeVortex())
 return group
}
/* ===== Black-hole vortex: spiral arms flow clockwise INTO the centre =====
   Polar flow-map shader over the fixed artwork: texture features rotate
   clockwise (inner faster) and drift inward; the hole itself never moves.
   Two phase-offset samples crossfade so the flow never resets visibly.
   Canvas particles spiral in on top. Static image remains as fallback. */
function initBlackholeVortex(){
  const frame=document.getElementById('bh-home-frame');
  const img=document.getElementById('bh-home-img');
  const glc=document.getElementById('bh-home-gl');
  const pc=document.getElementById('bh-home-particles');
  if(!frame||!img||!glc||!pc)return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const DPR=Math.min(window.devicePixelRatio||1,2);
  let gl=null,prog=null,uTime=null,texReady=false;
  const VS='attribute vec2 p;varying vec2 vUv;void main(){vUv=p*0.5+0.5;gl_Position=vec4(p,0.,1.);}';
  const FS=[
   'precision highp float;varying vec2 vUv;uniform sampler2D uTex;uniform float uTime;',
   'vec3 flowSample(float r,float th,float phase){',
   ' float mask=smoothstep(0.17,0.30,r)*(1.0-smoothstep(0.94,1.12,r));',
   ' float omega=0.16/(0.55+r*1.6);',
   ' float dth=-omega*9.0*phase*mask;',
   ' float dr=0.085*phase*mask;',
   ' float rr=r+dr;float tt=th+dth;',
   ' vec2 q=vec2(rr*cos(tt),rr*sin(tt)/1.28);',
   ' float ca=0.95106;float sa=0.30902;',
   ' vec2 s=vec2(q.x*ca-q.y*sa,q.x*sa+q.y*ca);',
   ' return texture2D(uTex,vec2(s.x*0.5+0.5,0.5-s.y*0.5)).rgb;}',
   'void main(){',
   ' vec2 p=vec2((vUv.x-0.5)*2.0,(0.5-vUv.y)*2.0);',
   ' float ca=0.95106;float sa=-0.30902;',
   ' vec2 e=vec2(p.x*ca-p.y*sa,(p.x*sa+p.y*ca)*1.28);',
   ' float r=length(e);float th=atan(e.y,e.x);',
   ' float ph=fract(uTime/3.4);',
   ' vec3 a=flowSample(r,th,ph);',
   ' vec3 b=flowSample(r,th,fract(ph+0.5));',
   ' float w=1.0-abs(2.0*ph-1.0);',
   ' vec3 col=mix(b,a,w);',
   ' vec3 orig=texture2D(uTex,vUv).rgb;',
   ' float hole=smoothstep(0.20,0.15,r);',
   ' col=mix(col,orig,hole);',
   ' gl_FragColor=vec4(col,1.0);}'
  ].join('\n');
  function initGL(){
    try{gl=glc.getContext('webgl',{antialias:true,alpha:false})||glc.getContext('experimental-webgl');}catch(e){gl=null;}
    if(!gl)return false;
    function sh(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
      return gl.getShaderParameter(s,gl.COMPILE_STATUS)?s:null;}
    const vs=sh(gl.VERTEX_SHADER,VS),fs=sh(gl.FRAGMENT_SHADER,FS);
    if(!vs||!fs)return false;
    prog=gl.createProgram();gl.attachShader(prog,vs);gl.attachShader(prog,fs);gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return false;
    gl.useProgram(prog);
    const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const loc=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    uTime=gl.getUniformLocation(prog,'uTime');
    const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);}catch(e){return false;}
    texReady=true;return true;
  }
  const pctx=pc.getContext('2d');
  const COLORS=['#7fd4ff','#bfe8ff','#ffb04d','#ffe3a3','#ffffff'];
  let parts=[];
  function spawn(p){
    p.r=0.46+Math.random()*0.08;p.th=Math.random()*Math.PI*2;
    p.sz=0.8+Math.random()*2.2;p.c=COLORS[(Math.random()*COLORS.length)|0];
    p.sp=0.75+Math.random()*0.6;return p;
  }
  for(let i=0;i<90;i++){const p=spawn({});p.r=0.17+Math.random()*0.37;parts.push(p);}
  function resize(){
    const w=frame.clientWidth||320;
    [glc,pc].forEach(c=>{c.width=Math.round(w*DPR);c.height=Math.round(w*DPR);});
    if(gl)gl.viewport(0,0,glc.width,glc.height);
  }
  let last=performance.now(),t0=last;
  function frameLoop(now){
    if(!frame.isConnected)return;
    requestAnimationFrame(frameLoop);
    if(document.hidden||!frame.getClientRects().length){last=now;return;}
    const dt=Math.min((now-last)/1000,0.05);last=now;
    const t=(now-t0)/1000;
    if(gl&&texReady){
      gl.uniform1f(uTime,t);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      if(!frame.classList.contains('gl-on'))frame.classList.add('gl-on');
    }
    const W=pc.width,H=pc.height,cx=W/2,cy=H/2,tilt=0.21,ct=Math.cos(tilt),st2=Math.sin(tilt);
    pctx.clearRect(0,0,W,H);
    pctx.lineCap='round';
    parts.forEach(p=>{
      p.th+=dt*p.sp*0.26/(p.r+0.30);/* stardust = vortex speed +10% */            /* clockwise, inner faster */
      p.r-=dt*p.sp*(0.030+0.10*(0.52-p.r));      /* sucked toward centre */
      if(p.r<0.165)spawn(p);
      const lx=Math.cos(p.th)*p.r,ly=Math.sin(p.th)*p.r*0.78;
      const x=cx+(lx*ct-ly*st2)*W, y=cy+(lx*st2+ly*ct)*H;
      const tx=-Math.sin(p.th),ty=Math.cos(p.th)*0.78;
      const tl=0.012+0.02*(0.52-p.r);
      const x2=x-(tx*ct-ty*st2)*tl*W, y2=y-(tx*st2+ty*ct)*tl*H;
      const fade=Math.min(1,(p.r-0.165)/0.06)*Math.min(1,(0.55-p.r)/0.05+0.4);
      pctx.globalAlpha=0.55*Math.max(0,Math.min(1,fade));
      pctx.strokeStyle=p.c;pctx.lineWidth=Math.max(1,p.sz*DPR*(0.5+p.r));
      pctx.beginPath();pctx.moveTo(x2,y2);pctx.lineTo(x,y);pctx.stroke();
    });
    pctx.globalAlpha=1;
  }
  function start(){resize();if(img.complete&&img.naturalWidth)initGL();requestAnimationFrame(frameLoop);}
  if(img.complete&&img.naturalWidth)start();
  else{img.addEventListener('load',start);setTimeout(()=>{if(!texReady)start();},1200);}
  window.addEventListener('resize',resize);
}

try{if(sessionStorage.getItem('keieiOpenMe')){sessionStorage.removeItem('keieiOpenMe');setTimeout(()=>go('me'),60)}}catch(e){}
function go(name,origin){
 if(visitor&&(name==='rank'||name==='me')){bridge.classic('login');return}
 const rect=origin?.getBoundingClientRect()
 screenName=name;paused=false
 const home=name==='home'
 el('home').hidden=el('brand').hidden=el('news').hidden=el('tools').hidden=el('shopRow').hidden=!home
 el('back').hidden=el('detail').hidden=home
 el('worlds').replaceChildren();el('detail').replaceChildren()
 for(const k of Object.keys(navs))el('nav-'+k).classList.toggle('active',k===(name==='visit'?'rank':navs[name]?name:'home'))
 const s=forest.S,d=el('detail')
 if(home){
  el('worlds').append(world('f'),blackholeWorld(),world('y'))
  const card=study.cards.find(c=>c.id===last)
  el('resume').innerHTML=icon('mark')+(card?'继续学习':'开始学习')+'<b>'+(card?.title||'知识框架树')+'</b><span>›</span>'
  el('resume').onclick=()=>card?review(card.id):learn()
 }else if(name==='rank'){visiting=false;renderRank(d,s)}else if(name==='visit')renderVisit(d,s)
 else renderAccount(d,s)
 if(home)consultBadge()
 scrollTo(0,0)
}
let person={avatar:'🦊',name:'我的学习',bio:''},selectedPlanet=0,sortModes=[0,0,0]
try{person=JSON.parse(storage.getItem('planet-profile'))||person}catch{}
const cloudCard=bridge.profile()
if(cloudCard.name&&!['学员','我的学习','游客'].includes(cloudCard.name)){person.name=cloudCard.name;person.bio=cloudCard.bio;if(cloudCard.avatar)person.avatar=cloudCard.avatar}
if(visitor)person.name='游客';if(previewDemo&&(!person.name||['学员','我的学习','游客'].includes(person.name)))person.name='演示账号'
const accountSVG=d=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>'
function drawAvatar(box,avatar){
 box.replaceChildren()
 if(typeof avatar==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(avatar)){
 const img=document.createElement('img');img.alt='头像';img.src=avatar;box.append(img)
 }else box.textContent=['🦊','🐧','🐱','🐻','🐼','🐨','🐰','🐶','🐿️','🦉','🦌','🦔','🦝','🌲','🌸','🍁','🌿','🎋','🌻','🍀','🌰'].includes(avatar)?avatar:'🌲'
}
/* ===== v.70 profile background cards: universe(default)/forest/mountain ===== */
function profileBg(){return ['universe','forest','mountain'].includes(person.bg)?person.bg:'universe'}
function setProfileBg(bg){if(!['universe','forest','mountain'].includes(bg))return;
 person={...person,bg};try{storage.setItem('planet-profile',JSON.stringify(person))}catch(e){}
 try{bridge.edit(person)}catch(e){}
 if(!visitor&&bridge.savePrefs)bridge.savePrefs({person});go('me')}
function profileArt(bg){
 bg=bg||profileBg();
 if(bg==='mountain'){
  const lamps=[[70,128],[118,112],[166,96],[214,80],[452,84],[498,100],[544,116],[588,130]].map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4" fill="#ffd98a"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="9" fill="#ffd98a" opacity=".28"/>').join('');
  return '<svg viewBox="0 0 640 160" preserveAspectRatio="none" class="fieldArt" aria-hidden="true"><circle cx="96" cy="34" r="22" fill="#f8d498"/><path fill="#9db8cc" d="M-20 160L120 34 196 96 262 160Z"/><path fill="#fffdf6" d="M92 58L120 34 150 60 132 52 120 62 106 50Z"/><path fill="#7fa3bd" d="M380 160L520 26 660 160Z"/><path fill="#fffdf6" d="M488 54L520 26 554 56 534 46 520 58 504 45Z"/><path fill="#b9d2c2" d="M0 160Q160 112 320 140T640 132V160Z"/><path fill="#8fb59d" d="M0 160Q220 132 420 150T640 146V160Z"/>'+lamps+'<path d="M520 26v-20" stroke="#8a5a3b" stroke-width="3"/><path fill="#d84a4a" d="M520 6l20 6-20 6Z"/><g transform="translate(300 128)"><rect x="-16" y="0" width="32" height="20" rx="2" fill="#a9744f"/><path fill="#c65b3f" d="M-20 2L0 -14 20 2Z"/><rect x="-4" y="7" width="8" height="13" fill="#5d4030"/></g></svg>'}
 if(bg==='universe'){
  let stars='';for(let i=0;i<90;i++){const x=(i*197+53)%640,y=(i*89+17)%225,r=(i%4)*0.55+0.7;stars+='<circle cx="'+x+'" cy="'+y+'" r="'+r.toFixed(1)+'" fill="'+(i%5?'#dfeaff':'#ffe9b8')+'" opacity="'+(0.25+(i%6)*0.11).toFixed(2)+'"/>'}
  const spark=(x,y,s)=>'<path d="M'+x+' '+(y-s)+'Q'+x+' '+y+' '+(x+s)+' '+y+'Q'+x+' '+y+' '+x+' '+(y+s)+'Q'+x+' '+y+' '+(x-s)+' '+y+'Q'+x+' '+y+' '+x+' '+(y-s)+'Z" fill="#fff3d0" opacity=".9"/>';
  const pine=(x,y,s,c)=>'<path transform="translate('+x+' '+y+') scale('+s+')" fill="'+c+'" d="M0 0v-7h-5l4-7h-3l4-7 4 7H9l4 7H8V0Z"/>';
  return '<svg viewBox="0 0 640 240" preserveAspectRatio="xMidYMid slice" class="fieldArt" aria-hidden="true"><defs>'
  +'<radialGradient id="nebA" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#3d5a9e" stop-opacity=".55"/><stop offset="100%" stop-color="#3d5a9e" stop-opacity="0"/></radialGradient>'
  +'<radialGradient id="nebB" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#7a5aa0" stop-opacity=".34"/><stop offset="100%" stop-color="#7a5aa0" stop-opacity="0"/></radialGradient>'
  +'<radialGradient id="plF" cx="38%" cy="30%" r="80%"><stop offset="0%" stop-color="#b7dd9a"/><stop offset="55%" stop-color="#79b06e"/><stop offset="100%" stop-color="#3f7a52"/></radialGradient>'
  +'<radialGradient id="plM" cx="38%" cy="28%" r="82%"><stop offset="0%" stop-color="#cfe4f4"/><stop offset="55%" stop-color="#7fa8c8"/><stop offset="100%" stop-color="#41648c"/></radialGradient>'
  +'<radialGradient id="bhGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#f2a65a" stop-opacity=".8"/><stop offset="55%" stop-color="#5b8dd9" stop-opacity=".35"/><stop offset="100%" stop-color="#5b8dd9" stop-opacity="0"/></radialGradient>'
  +'<linearGradient id="goldLine" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#c9a45c" stop-opacity="0"/><stop offset="50%" stop-color="#e8c37a"/><stop offset="100%" stop-color="#c9a45c" stop-opacity="0"/></linearGradient></defs>'
  +'<ellipse cx="150" cy="46" rx="230" ry="92" fill="url(#nebA)"/><ellipse cx="512" cy="96" rx="210" ry="104" fill="url(#nebB)"/><ellipse cx="330" cy="238" rx="330" ry="96" fill="url(#nebA)" opacity=".7"/>'
  +stars+spark(118,52,7)+spark(452,34,5)+spark(268,84,4)
  +'<g transform="rotate(-7 320 288)"><ellipse cx="320" cy="288" rx="352" ry="98" fill="none" stroke="url(#goldLine)" stroke-width="1.6" opacity=".75"/><ellipse cx="320" cy="288" rx="292" ry="76" fill="none" stroke="#e8c37a" stroke-width="1" stroke-dasharray="2 8" opacity=".45"/></g>'
  +'<path d="M168 30a17 17 0 1 0 12 29 13.5 13.5 0 1 1-12-29Z" fill="#f4d59d" opacity=".92"/>'
  +'<g transform="translate(472 46) rotate(-16)"><circle r="40" fill="url(#bhGlow)"/><path d="M-34 8Q-8 -22 30 -12" fill="none" stroke="#7fb2e5" stroke-width="6" stroke-linecap="round" opacity=".85"/><path d="M-30 16Q2 30 32 8" fill="none" stroke="#5b8dd9" stroke-width="6" stroke-linecap="round"/><path d="M-24 2Q0 -14 24 -4" fill="none" stroke="#f2a65a" stroke-width="5" stroke-linecap="round"/><ellipse rx="15" ry="10.5" fill="#050a18" transform="rotate(-14)"/></g>'
  +'<g><ellipse cx="146" cy="228" rx="104" ry="24" fill="none" stroke="#e8c37a" stroke-width="5" transform="rotate(-15 146 228)" opacity=".95"/><circle cx="146" cy="230" r="68" fill="url(#plF)"/><path fill="#8fc47e" opacity=".8" d="M88 202Q120 184 154 196Q134 214 100 216Z"/><path fill="#4c8a5c" opacity=".75" d="M140 242Q176 230 206 248Q180 270 146 264Z"/>'+pine(104,202,1.15,'#2f6b45')+pine(124,192,1.35,'#35754c')+pine(182,206,1.05,'#2f6b45')+pine(198,220,.9,'#35754c')+'<g transform="translate(154 200)"><rect x="-9" y="0" width="18" height="12" rx="1.5" fill="#a9744f"/><path fill="#c65b3f" d="M-12 1L0 -9 12 1Z"/><rect x="-2.5" y="4" width="5" height="8" fill="#5d4030"/></g></g>'
  +'<g><circle cx="498" cy="234" r="66" fill="url(#plM)"/><path fill="#fffdf6" d="M446 218L472 174 492 202 508 170 540 220Q492 242 446 218Z"/><path fill="#e8f2fa" opacity=".85" d="M463 191L472 174 483 193 475 187 470 195Z"/><path fill="#e8f2fa" opacity=".85" d="M499 185L508 170 519 189 511 183 506 191Z"/><circle cx="464" cy="226" r="3.2" fill="#ffd98a"/><circle cx="490" cy="236" r="2.8" fill="#ffd98a"/><circle cx="518" cy="224" r="3.2" fill="#ffd98a"/><path d="M508 170v-15" stroke="#8a5a3b" stroke-width="2.6"/><path fill="#d84a4a" d="M508 155l16 5-16 5Z"/></g>'
  +'</svg>'}
 const trees=[0,26,57,88,120,501,537,560,606,633].map((x,i)=>'<path transform="translate('+x+' '+(155-abs(310-x)*.14)+') scale('+(1+cos(i*4)*.38)+')\" fill="'+(i%2?'#77ad76':'#619b72')+'" d="M0 0v-26h-17l11-22h-8l12-20h-6L3 -93l13 25h-6l12 20h-9l11 22H6V0Z"/>').join('')
 return '<svg viewBox="0 0 640 160" preserveAspectRatio="none" class="fieldArt" aria-hidden="true"><circle cx="540" cy="41" r="27" fill="#f8d498"/><path fill="#aacdb4" d="M300 160L435 55 471 83 530 18 640 129V160Z"/><path fill="#fffdf1" d="M496 55L530 18 565 53 546 46 538 55 519 44Z"/><path fill="#b7d59b" d="M0 59Q94 64 168 126T475 125L640 69V160H0Z"/>'+trees+'<path fill="#86b786" d="M0 94Q72 105 145 146T387 153Q526 95 640 108V160H0Z"/><path fill="#609475" d="M0 118Q71 115 165 160H0ZM427 160Q565 106 640 131V160Z"/></svg>'
}
function bgSwitchHTML(){const cur=profileBg();
 const opt=[['universe','\u5b87\u5b99'],['forest','\u68ee\u661f'],['mountain','\u5c71\u661f']];
 return '<div class="bgPick"><span>\u80cc\u666f\u5361</span><div class="bgPickGrid">'+opt.map(o=>'<button type="button" class="bgPrev bg-'+o[0]+(cur===o[0]?' on':'')+'" data-bg="'+o[0]+'" aria-pressed="'+(cur===o[0])+'"><span class="bgPrevArt">'+profileArt(o[0])+'</span><b>'+o[1]+'</b></button>').join('')+'</div></div>'}

/* ===== v.69 BOSS讨伐背包: eggs live in 【我的】, cloud via __prefs.boss ===== */
const BOSS18_META=[['tokyo','東京大学','八咫の鴉王'],['kyoto','京都大学','伏見の白狐姫'],['hitotsubashi','一橋大学','産業の狸将軍'],['osaka','大阪大学','浪速の鰐博士'],['tohoku','東北大学','萩の花女王'],['nagoya','名古屋大学','黄金の海老将軍'],['kyushu','九州大学','玄海の亀武者'],['hokkaido','北海道大学','雪原の鹿王'],['kobe','神戸大学','港の猪王'],['yokohama','横浜国立大学','赤煉瓦の蟹騎士'],['waseda','早稲田大学','稻田の熊王'],['keio','慶應義塾大学','权贵の独角兽之王'],['sophia','上智大学','聖堂の鷹王'],['meiji','明治大学','紫紺の梟王'],['doshisha','同志社大学','良心の犬武者弁慶'],['ritsumeikan','立命館大学','衣笠の黒豹王'],['chuo','中央大学','白門の白鼠王'],['hosei','法政大学','桜の兎王']];
function bossBagMergeInto(bag,src){if(!src||typeof src!=='object')return bag;
 const eg=src.eggs||{};Object.keys(eg).forEach(k=>{if(BOSS18_META.some(m=>m[0]===k)){const t=+eg[k]||0;if(!bag.eggs[k]||(t&&t<bag.eggs[k]))bag.eggs[k]=t||Date.now()}});
 const pr=src.prog||{};Object.keys(pr).forEach(k=>{if(BOSS18_META.some(m=>m[0]===k))bag.prog[k]=Math.max(bag.prog[k]||0,Math.min(100,+pr[k]||0))});
 return bag}
function bossBag(){const bag={eggs:{},prog:{}};
 try{bossBagMergeInto(bag,JSON.parse(localStorage.getItem('keieiBossBag')||'null'))}catch(e){}
 try{const p=bridge.progress&&bridge.progress();bossBagMergeInto(bag,p&&p.__prefs&&p.__prefs.boss)}catch(e){}
 BOSS18_META.forEach(m=>{if(bag.eggs[m[0]])bag.prog[m[0]]=100});
 return bag}
let eggImgs=null,eggLoading=false;
function loadEggs(cb){if(eggImgs)return cb&&cb();if(eggLoading)return;eggLoading=true;
 fetch('planets-bh-eggs.json?v='+ (window.BUILD_VERSION||'')).then(r=>r.json()).then(d=>{eggImgs=d;eggLoading=false;cb&&cb()}).catch(()=>{eggLoading=false})}
function bossDate(ts){if(!ts)return'';const d=new Date(ts);return d.getFullYear()+'/'+(d.getMonth()+1)+'/'+d.getDate()}

/* ===== v.81 商城: 货架书籍, 限时免费0金币, 购买进背包书籍 ===== */
const SHOP_BOOKS=[{id:'sekai',title:'世界標準の経営理論',sub:'原著：入山 章栄／改編：林 天生',meta:'経営理論 41章 ・ 全752ページ',desc:'SCP・RBVから組織・人事・ガバナンスまで。<br>大学院考学の理論の軸を、この一冊で。',price:0,tag:'限时免费',file:'planets-sekai.html'},{id:'hrm',title:'人的資源管理',sub:'上林憲雄［編著］／改編：林 天生',meta:'人的資源管理 15章 ・ 全277ページ',desc:'雇用・育成・評価・賃金から労使関係まで。<br>組織における人のマネジメントを、この一冊で。',price:0,tag:'限时免费',file:'planets-hrm.html'}];
function ownedBooks(){const o={};try{Object.assign(o,JSON.parse(storage.getItem('shop-books')||'{}'))}catch(e){}
 try{const p=bridge.progress&&bridge.progress();const b=p&&p.__prefs&&p.__prefs.books;if(b)Object.keys(b).forEach(k=>{if(!o[k]||b[k]<o[k])o[k]=b[k]})}catch(e){}return o}
function bookCoverHTML(b,cls){if(b&&b.id==='hrm')return '<span class="bookCover hrm '+(cls||'')+'">'
 +'<span class="hc2-top"><span class="hc2-title">人的資源管理</span><span class="hc2-author" style="display:block">上林憲雄［編著］<br><i>改編：林天生</i></span></span>'
 +'<span class="hc2-band"></span><span class="hc2-series"><b>ベーシック＋プラス</b><small>Basic Plus</small></span>'
 +'<span class="hc2-bottom"><span class="hc2-badge"><b>Let\'s<br>START!</b><small>学びにプラス！<br>成長にプラス！</small></span>'
 +'<span class="hc2-catch">組織における<br>人のマネジメントを<br>わかりやすく解説！</span></span>'
 +'<span class="hc2-pub">経営の惑星・書架</span></span>';
 return '<span class="bookCover '+(cls||'')+'">'
 +'<span class="bc-author">入山章栄</span><span class="bc-kai">改編：林天生</span>'
 +'<b class="bc-title">世界標準の<br>経営理論</b>'
 +'<span class="bc-en">MANAGEMENT THEORIES<br>OF THE<br>GLOBAL STANDARD</span>'
 +'<span class="bc-catch">世界の経営学の英知は<br>この1冊で得られる</span>'
 +'<span class="bc-badge"><i>全41章</i><b>完全網羅<br>解説書</b></span>'
 +'<span class="bc-pub">経営の惑星・書架</span></span>'}
function itemCellHTML(b,fn){return '<button class="itemCell" onclick="'+fn+'(\''+b.id+'\')">'
 +'<span class="coverScale">'+bookCoverHTML(b,'')+'</span>'
 +'<span class="itemName">'+b.title+'</span></button>'}
function itemGridHTML(cells,total){const empty=Math.max(0,(total||12)-cells.length);
 return '<div class="itemGrid">'+cells.join('')+'<div class="itemCell itemEmpty"></div>'.repeat(empty)+'</div>'}
function bookDetailHTML(b,actions,back){return '<div class="bookDetail"><span class="coverScale">'+bookCoverHTML(b,'')+'</span>'
 +'<div class="bookDetailInfo"><b>'+b.title+'</b><p class="shelfSub">'+b.sub+'</p>'
 +'<p class="shelfMeta">'+b.meta+'</p><p class="shelfDesc">'+b.desc+'</p>'+actions
 +'<br><button class="detailBack" onclick="'+back+'">‹ 返回</button></div></div>'}
function shopOpen(){const cells=SHOP_BOOKS.map(b=>itemCellHTML(b,'shopDetail'));
 popup('🛒 商城',itemGridHTML(cells,12)+'<p class="shelfNote">点开书籍查看介绍，购买后进入【我的】→ 背包 → 书籍阅读。</p>');el('modal').classList.add('wideShop')}
function shopDetail(id){const b=SHOP_BOOKS.find(x=>x.id===id);if(!b)return shopOpen();
 const has=!!ownedBooks()[id];
 const actions='<p class="shelfPrice"><em>'+b.tag+'</em></p>'
  +(has?'<button class="shopBuy owned" onclick="bossBagOpen(\'book\')">已在背包 · 去看书 ›</button>'
       :'<button class="shopBuy" onclick="shopBuy(\''+b.id+'\')">免费购买 ›</button>');
 popup('🛒 商城',bookDetailHTML(b,actions,'shopOpen()'));el('modal').classList.add('wideShop')}
function shopBuy(id){const owned=ownedBooks();if(owned[id])return bossBagOpen('book');
 owned[id]=Date.now();try{storage.setItem('shop-books',JSON.stringify(owned))}catch(e){}
 try{bridge.savePrefs&&bridge.savePrefs({books:owned})}catch(e){}
 const b=SHOP_BOOKS.find(x=>x.id===id);
 popup('🎉 购买成功','<p style="text-align:center;line-height:1.9">《'+b.title+'》已放入背包。<br>到【我的】→ 背包 → 书籍，点开就能开始看了。</p>'
 +'<div style="text-align:center;margin-top:14px"><button class="shopBuy" onclick="bossBagOpen(\'book\')">进背包看书 ›</button></div>')}
function bagBookHTML(){const owned=ownedBooks();const mine=SHOP_BOOKS.filter(b=>owned[b.id]);
 if(!mine.length)return itemGridHTML([],12)+'<p class="shelfNote">还没有书籍。去首页左上角【商城】看看，限时免费。</p>';
 return itemGridHTML(mine.map(b=>itemCellHTML(b,'bagBookDetail')),12)}
function bagBookDetail(id){const b=SHOP_BOOKS.find(x=>x.id===id);if(!b)return bossBagOpen('book');
 const actions='<p class="shelfPrice"><em>已在背包</em></p>'
  +'<button class="shopBuy" onclick="window.open(\''+b.file+'?v='+(window.BUILD_VERSION||'')+'\',\'_blank\')">进入阅读 ›</button>';
 popup('🎒 背包',bookDetailHTML(b,actions,"bossBagOpen('book')"));el('modal').classList.add('wideBag')}

function bagItemTotal(){const bag=bossBag();let n=BOSS18_META.filter(m=>bag.eggs[m[0]]).length;
 const owned=ownedBooks();n+=SHOP_BOOKS.filter(b=>owned[b.id]).length;
 try{const p=bridge.progress&&bridge.progress();const pr=(p&&p.__prefs)||{};
  ['items','furniture'].forEach(k=>{const v=pr[k];if(Array.isArray(v))n+=v.length;else if(v&&typeof v==='object')n+=Object.keys(v).filter(x=>v[x]).length})}catch(e){}
 return n}
function bossBagHTML(){const total=bagItemTotal();
 return '<button class="bagEntry" onclick="bossBagOpen()"><span>\uD83C\uDF92 \u80cc\u5305</span><b>\u7269\u54c1 '+total+' \u203a</b></button>'}
function bossBagOpen(tab){tab=['item','book','furniture','egg'].includes(tab)?tab:'item';
 const tabs=[['item','\u9053\u5177'],['book','\u4e66\u7c4d'],['furniture','\u5bb6\u5177'],['egg','\u7cbe\u7075\u86cb']];
 let body;
 if(tab==='egg'){const bag=bossBag();const owned=BOSS18_META.filter(m=>bag.eggs[m[0]]).length;
  const cells=BOSS18_META.map(m=>{const has=!!bag.eggs[m[0]];
   return '<div class="eggCell'+(has?' has':'')+'">'+(has?'<span class="eggImg" data-egg="'+m[0]+'"></span><b>'+m[1]+'</b>':'')+'</div>'}).join('');
  body='<p class="bagCount">'+owned+' / 18</p><div class="eggGrid">'+cells+'</div>'}
 else if(tab==='book')body=bagBookHTML();
 else body='<div class="eggGrid bagEmpty">'+'<div class="eggCell"></div>'.repeat(12)+'</div>';
 const inner='<div class="bagTabs">'+tabs.map(t=>'<button onclick="bossBagOpen(\''+t[0]+'\')" aria-pressed="'+(tab===t[0])+'">'+t[1]+'</button>').join('')+'</div>'+body;
 const m=el('modal');
 if(m&&m.open)el('dialogBody').innerHTML='<h2>\uD83C\uDF92 \u80cc\u5305</h2>'+inner;
 else popup('\uD83C\uDF92 \u80cc\u5305',inner);el('modal').classList.add('wideBag');
 fillEggImgs()}
function fillEggImgs(){loadEggs(()=>{document.querySelectorAll('[data-egg]').forEach(el=>{const src=eggImgs&&eggImgs[el.dataset.egg];if(src&&!el.firstChild){const img=document.createElement('img');img.alt='';img.src=src;el.append(img)}})})}
function bossEggTap(key){const m=BOSS18_META.find(x=>x[0]===key);if(!m)return;const bag=bossBag();const has=!!bag.eggs[key];
 popup(m[1]+' · ペットエッグ','<div class="eggDetail'+(has?' has':'')+'"><span class="eggImg big" data-egg="'+key+'"></span>'
 +'<p><b>'+m[2]+'</b></p><p>'+(has?('討伐成功 '+bossDate(bag.eggs[key])+' · 已在背包，将来在家园孵化。'):('还没有讨伐成功。当前进度 '+(bag.prog[key]||0)+'% ，三关全突破后宠物蛋进背包。'))+'</p>'
 +'<a class="bossGo" href="planets-blackhole.html#boss/'+key+'" target="_top">'+(has?'再看 BOSS ›':'去讨伐 ›')+'</a></div>');
 fillEggImgs()}

function renderAccount(d,s){
 try{const qid=q=>{let h=0;for(let i=0;i<q.q.length;i++)h=(h*31+q.q.charCodeAt(i))>>>0;return 'q'+h};
window.__memberStats=subjects.map(sec=>{const qs=forest.QUESTIONS.filter(q=>q.l1===sec);
const seenQs=qs.filter(q=>s.seen&&s.seen[qid(q)]),rightQs=qs.filter(q=>s.target.qCorrect[qid(q)]);
const wrong=Object.values(s.wrong||{}).filter(w=>w.l1===sec);
const learnedSet=new Set(study.state.learned||[]),masteredSet=new Set(study.state.mastered||[]);
const kpMap={};qs.forEach(q=>{const k=q.l2+'|'+q.kp;const g=kpMap[k]=kpMap[k]||{sys:q.l2,kp:q.kp,seen:0,right:0};
if(s.seen&&s.seen[qid(q)])g.seen++;if(s.target.qCorrect[qid(q)])g.right++});
Object.values(kpMap).forEach(g=>{const rel=study.cards.filter(c=>c.subject===sec&&((g.kp&&c.title&&c.title.includes(g.kp))||(c.path&&c.path.join(' ').includes(g.sys||''))));
const lm=rel.filter(c=>masteredSet.has(c.id)).length,ll=rel.filter(c=>learnedSet.has(c.id)&&!masteredSet.has(c.id)).length,lu=rel.length-lm-ll;
g.cardNote=rel.length?('相关卡'+rel.length+'张'+(lu?'未学'+lu:'')+(ll?'已学未背'+ll:'')+(lm?'已背完'+lm:'')):''});
return{sec,correct:rightQs.length,total:seenQs.length,weak:wrong.length?wrong[0].kp:'暂无',kps:Object.values(kpMap)}});
const sysMap={};study.cards.forEach(c=>{const k=c.subject+'|'+((c.path&&c.path[1])||c.title);(sysMap[k]=sysMap[k]||[]).push(c)});
const masteredSet2=new Set(study.state.mastered||[]);
window.__memberMastery={total:Object.keys(sysMap).length,done:Object.values(sysMap).filter(cs=>cs.every(c=>masteredSet2.has(c.id))).length}}catch(e){}
 const trees=s.target.trees.length+s.rand.trees.length,flags=routes.filter(r=>r.flag).length
 d.innerHTML=`<section class="account">
 <div class="profileCard pc-${profileBg()}">${profileArt()}<button class="profileAvatar" aria-label="更换头像" onclick="profile()"></button>
 <div class="profileName" id="who"></div><div class="profileSig" id="bio"></div><button class="profileEdit" onclick="profile()">编辑资料</button></div>
 ${window.MemberSys?MemberSys.entriesHTML():''}
 <div style="text-align:center;margin:15px auto"><button class="action" onclick="${visitor||previewDemo?"bridge.classic('login')":'bridge.logout()'}">${visitor||previewDemo?'邮箱登录 / 注册':'退出登录'}</button></div><div class="progressPair">
 <button class="mini" onclick="run('lobby')"><b>森の惑星</b><strong>${trees} <span>棵树</span></strong><small>答对 ${s.right} / ${s.total} 题</small></button>
 <button class="mini" onclick="learn('alps')"><b>山の惑星</b><strong>${flags} / 7 <span>插旗</span></strong><small>点灯 ${routes.reduce((n,r)=>n+r.lit,0)} 盏</small></button>
 </div>
 ${bossBagHTML()}
</section>`
 fillEggImgs()
  drawAvatar(d.querySelector('.profileAvatar'),person.avatar)
 el('who').textContent=person.name+(window.MemberSys&&MemberSys.isMember()?' 👑':'');el('bio').textContent=person.bio||'还没有签名'
}
function profile(){
 popup('编辑资料','<div class="profileAvatar" id="facePreview"></div><div class="avatars">'+Array.from('🦊🐧🐱🐻🐼🐨🐰🐶').map(a=>'<button>'+a+'</button>').join('')+'</div><button class="photoPick" id="pickPhoto">上传头像</button><input type="file" accept="image/png,image/jpeg,image/webp" hidden id="faceFile"><label>昵称<input maxlength="18" id="nickname"></label><label>个性签名<input maxlength="64" id="sign" placeholder="写一句想对自己说的话"></label>'+bgSwitchHTML()+'<button class="saveCard">保存资料</button>')
 let avatar=person.avatar,bg=profileBg()
 document.querySelectorAll('.bgPrev').forEach(b=>b.onclick=()=>{bg=b.dataset.bg;document.querySelectorAll('.bgPrev').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)})})
 const select=a=>{avatar=a;drawAvatar(el('facePreview'),a);document.querySelectorAll('.avatars button').forEach(b=>b.classList.toggle('picked',b.textContent===a))}
 select(avatar)
 el('nickname').value=person.name;el('sign').value=person.bio
 document.querySelectorAll('.avatars button').forEach(b=>b.onclick=()=>select(b.textContent))
 el('pickPhoto').onclick=()=>{if(window.MemberSys&&!MemberSys.gateFeature('自主上传头像'))return;el('faceFile').click()}
 el('faceFile').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 const btn=document.querySelector('.saveCard');btn.disabled=true
 try{
 const img=await createImageBitmap(file),n=Math.min(img.width,img.height),c=document.createElement('canvas')
 c.width=c.height=240;const cx=c.getContext('2d');cx.fillStyle='#fff7dc';cx.fillRect(0,0,240,240);cx.drawImage(img,(img.width-n)/2,(img.height-n)/2,n,n,0,0,240,240);img.close();select(c.toDataURL('image/jpeg',.87))
 }catch{alert('图片读取失败，请换一张 JPG 或 PNG 图片。')}finally{btn.disabled=false}
 }
 document.querySelector('.saveCard').onclick=()=>{
 const update={...person,avatar,bg,name:el('nickname').value.trim()||'我的学习',bio:el('sign').value.trim()}
 try{storage.setItem('planet-profile',JSON.stringify(update))}catch{alert('本机空间不足或存储不可用，资料未保存。');return}
 person=update;bridge.edit(update);if(!visitor&&bridge.savePrefs)bridge.savePrefs({person:update});el('modal').close();go('me')
 }
}
const classBoard=true;let comparison=[],cloudRows=null,cloudAt=0,cloudLoading=false
function loadCloud(d,s){if(cloudLoading||!bridge.leaderboard||Date.now()-cloudAt<5000)return;cloudLoading=true;bridge.leaderboard().then(r=>{cloudRows=r&&r.rows||[];window.__memberBoard=cloudRows.map(x=>Object.assign({},x,{self:x.id===bridge.id}));cloudAt=Date.now();const rc=el('regCount');if(rc&&r&&r.count!=null)rc.textContent='已注册 '+r.count+' 人';if(d&&screenName==='rank')renderRank(d,s)}).catch(()=>{}).finally(()=>cloudLoading=false)}
async function readResults(files){
 const next=[]
 try{
 for(const file of files){
 const {v,person:p,quiz:q,book:b}=JSON.parse(await file.text())
 if(v!==1||!p||typeof p.name!=='string'||!Number.isSafeInteger(q.right)||q.right<0||!Array.isArray(q.target.trees)||!Array.isArray(q.rand.trees)||!Array.isArray(b.mastered)||!Array.isArray(b.learned||[]))throw Error()
 const cards=new Set(study.cards.map(c=>c.id))
 const count=list=>new Set(list.filter(id=>cards.has(id))).size
 next.push({name:p.name.slice(0,18),avatar:p.avatar,scores:[[q.right,q.target.trees.length+q.rand.trees.length],mountainScore(b.learned,b.mastered)]})
 }
 }catch{popup('无法读取成绩','请选择本系统导出的双星进度 JSON 文件。');return}
 if(next.length){comparison=next;renderRank(el('detail'),forest.S)}
}
function mountainScore(learned,mastered){const subj=new Map(study.cards.map(c=>[c.id,c.subject])),done=subjects.map(()=>0),mast=subjects.map(()=>0),seen=new Set();for(const id of [...(Array.isArray(learned)?learned:[]),...(Array.isArray(mastered)?mastered:[])]){if(seen.has(id)||!subj.has(id))continue;seen.add(id);done[subjects.indexOf(subj.get(id))]++}for(const id of new Set(Array.isArray(mastered)?mastered:[]))if(subj.has(id))mast[subjects.indexOf(subj.get(id))]++;return[done.reduce((n,d,i)=>n+Math.min(lampTotal(i),Math.floor(d/5)),0),mast.filter((d,i)=>d>=counts[i]).length]}
function rankOptOut(){
 if(visitor)return storage.getItem('rank-optout')==='1'
 if(bridge.rankOptOut)return !!bridge.rankOptOut()
 return storage.getItem('rank-optout')==='1'
}
function renderRank(d,s){
 loadCloud(d,s)
 const mountain=selectedPlanet===1,bossBoard=selectedPlanet===2,mode=sortModes[selectedPlanet]
 const metrics=bossBoard?['讨伐','宠物蛋']:mountain?['点灯','插旗']:['答对','种树']
 const bag=bossBoard?bossBag():null,eggN=bag?Object.keys(bag.eggs).length:0
 const player=bossBoard?[eggN,eggN]:mountain?mountainScore(study.state.learned,study.state.mastered):[s.right,s.target.trees.length+s.rand.trees.length]
 const units=bossBoard?['校','个']:mountain?['盏','面']:['题','棵']
 const qid=q=>{let h=0;for(let i=0;i<q.q.length;i++)h=(h*31+q.q.charCodeAt(i))>>>0;return 'q'+h}
 const cloudBoard=cloudRows&&cloudRows.length?cloudRows.filter(r=>!r.optOut&&!(r.id===bridge.id&&rankOptOut())).map(r=>{const self=r.id===bridge.id;return{label:r.nickname||'学员',avatar:self?person.avatar:(r.avatar||r.avatar_url||'🌲'),score:bossBoard?(self?player:(()=>{const eg=((r.progress&&r.progress.__prefs&&r.progress.__prefs.boss&&r.progress.__prefs.boss.eggs)||{});const n=BOSS18_META.filter(m=>eg[m[0]]).length;return[n,n]})()):mountain?(self?player:(()=>{const st=(r.progress&&r.progress.__study)||{};return mountainScore(st.learned,st.mastered)})()):[Math.max(r.total_correct||0,self?player[0]:0),Math.max(r.trees||0,self?player[1]:0)],self,cloud:r}}):null
 const rows=classBoard?[...(cloudBoard||[{label:person.name,avatar:person.avatar,score:player,self:true}]),...(cloudBoard&&!rankOptOut()&&!cloudBoard.some(r=>r.self)?[{label:person.name,avatar:person.avatar,score:player,self:true}]:[]),...comparison.map(p=>({label:p.name,avatar:p.avatar,score:p.scores[selectedPlanet],comp:p}))]:mountain?subjects.map((label,i)=>{
 return {label,info:rangeName(i),score:[routes[i].lit,routes[i].flag?1:0],total:[lampTotal(i),1]}
 }):Object.entries(forest.SPECIES).map(([label,sp])=>{
 const qs=forest.QUESTIONS.filter(q=>q.l1===label)
 return {label,info:sp.name,score:[qs.filter(q=>s.target.qCorrect[qid(q)]).length,s.target.trees.filter(t=>t.l1===label).length],total:qs.length}
 })
 if(!classBoard&&!mountain)rows.push({label:'随机刷题',info:'卫星',score:[s.rand.correct,s.rand.trees.length],total:s.rand.answered})
 rows.sort((a,b)=>b.score[mode]-a.score[mode]||b.score[1-mode]-a.score[1-mode])
 const tabs=(arr,n,kind)=>arr.map((v,i)=>'<button data-'+kind+'="'+i+'" aria-pressed="'+(i===n)+'">'+v+'</button>').join('')
 let place=0
 d.innerHTML=`<section class="boards"><h2>${icon('rank')}排行榜</h2>
 <div class="planetTabs">${tabs(['森の惑星','山の惑星','BOSS討伐'],selectedPlanet,'board')}</div>
 <div class="myResult"><div class="badgeFace"></div><div class="rankUser"><strong></strong><button id="rankOptBtn" type="button" class="rankOptPill${rankOptOut()?' off':''}" aria-pressed="${!rankOptOut()}" title="${rankOptOut()?'点此重新参与排行榜':'点此退出排行榜，他人将看不到你'}"><i></i>${rankOptOut()?'已退出排行榜':'参与排行榜中'}</button></div><div class="rankTotals">${metrics[mode]} ${player[mode]} ${units[mode]}<small>${metrics[1-mode]} ${player[1-mode]} ${units[1-mode]}</small></div></div>
 <div class="boardHeader"><div class="boardScope"><button aria-pressed="true">同学榜</button></div><div class="metricTabs">${tabs(metrics.map(m=>''+m+'数'),mode,'sort')}</div></div>
 ${rows.map((r,i)=>{
 const score=r.score[mode]
 if(!i||score!==rows[i-1].score[mode]||r.score[1-mode]!==rows[i-1].score[1-mode])place=i+1
 if(classBoard)return '<div class="rankRow"><span class="rankNo '+(place<=3&&rows.length>1?'medal':'')+'" data-n="'+place+'">'+(rows.length>1?place:'–')+'</span><button class="student" aria-label="参观星球"><span class="badgeFace"></span><span class="studentName"></span>'+(r.self?'<small>我</small>':'')+'<small>🌍 看星球</small></button><div class="rankValue">'+score+' '+units[mode]+'</div></div>'
 return '<div class="rankRow"><span data-n="'+place+'" class="rankNo '+(place<=3&&score?'medal':'')+'">'+(score?place:'–')+'</span><div class="rankLabel">'+r.label+'<small>'+r.info+'</small></div><div class="rankValue">'+score+(mountain||!mode?' / '+(Array.isArray(r.total)?r.total[mode]:r.total):'')+' '+units[mode]+'</div></div>'
 }).join('')}
 ${bossBoard?'<p class="rankNote">讨伐一校得一枚宠物蛋，进「我的」背包 · 三关全突破才算讨伐成功</p>':mountain?'<p class="rankNote">点灯数为主排序，插旗数为次排序 · 每学/背完 5 张卡点 1 盏灯，整峰背完插 1 面旗</p>':classBoard?'':'<p class="rankNote">定向题按答对的不同题目计数，随机题按答对次数计数</p>'}</section>`
 if(classBoard){
 d.querySelectorAll('.student').forEach((node,i)=>{node.querySelector('.studentName').textContent=rows[i].label;drawAvatar(node.querySelector('.badgeFace'),rows[i].avatar);node.onclick=()=>{visitRow=rows[i];go('visit')}})
 }
 drawAvatar(d.querySelector('.badgeFace'),person.avatar);d.querySelector('.rankUser strong').textContent=person.name
 d.querySelectorAll('[data-board]').forEach(b=>b.onclick=()=>{selectedPlanet=+b.dataset.board;renderRank(d,s)})
 d.querySelectorAll('[data-sort]').forEach(b=>b.onclick=()=>{sortModes[selectedPlanet]=+b.dataset.sort;renderRank(d,s)})
 const optBtn=el('rankOptBtn');if(optBtn)optBtn.onclick=()=>{
  const next=!rankOptOut()
  if(visitor){try{storage.setItem('rank-optout',next?'1':'0')}catch(e){}}
  else if(bridge.setRankOptOut)bridge.setRankOptOut(next)
  cloudAt=0;renderRank(d,s)
 }
}
function renderVisit(d,s){
 if(visitRow&&visitRow.cloud&&visitRow.cloud.optOut&&!visitRow.self){go('rank');return}
 visiting=true
 const r=visitRow||{label:person.name,avatar:person.avatar,self:true}
 const species=Object.keys(forest.SPECIES)
 let target=[],rand=[],correct=0,totalTrees=0,lit=null,flags=null
 if(r.self){target=s.target.trees;rand=s.rand.trees;correct=s.right;totalTrees=target.length+rand.length;[lit,flags]=mountainScore(study.state.learned,study.state.mastered)}
 else if(r.cloud){
  const p=r.cloud.progress||{}
  const OLD_L1={'战略':'戦略','组织':'組織','市场':'市場','高阶理论':'高階理論','发展理论':'発展理論','文献阅读·统计学基础':'文献・統計'};
  target=(Array.isArray(p.target&&p.target.trees)?p.target.trees:[]).map(x=>x&&({...x,l1:OLD_L1[x.l1]||x.l1})).filter(x=>x&&species.includes(x.l1)).map((x,i)=>({l1:x.l1,born:x.born||i}))
  rand=(Array.isArray(p.rand&&p.rand.trees)?p.rand.trees:[]).map(x=>({lv:Math.min(5,Math.max(0,x&&x.lv||0))}))
  correct=Math.max(r.cloud.total_correct||0,p.right||0);
  {const treeCap=correct>0?Math.floor(correct/5):Infinity;
   if(p.rand&&p.rand.correct>0){const rc=Math.floor(p.rand.correct/5);if(rand.length>rc)rand=rand.slice(0,rc)}
   const targetCap=Math.max(0,treeCap-rand.length);
   if(target.length>targetCap){
     const by={};target.forEach(t=>{(by[t.l1]=by[t.l1]||[]).push(t)});
     Object.values(by).forEach(l=>l.sort((a,b)=>(a.born||0)-(b.born||0)));
     const totalT=target.length;let kept=0;
     const quotas=Object.values(by).map(l=>{const q=targetCap*l.length/totalT;
       const f=Math.floor(q);kept+=f;return{l:l,f:f,frac:q-f}});
     quotas.sort((a,b)=>b.frac-a.frac);
     for(let i=0;kept<targetCap&&i<quotas.length;i++){quotas[i].f++;kept++}
     quotas.forEach(o=>{o.l.length=Math.min(o.l.length,o.f)});
     target=Object.values(by).flat();
   }
   totalTrees=Math.min(600,target.length+rand.length)}
  const vst=p.__study||{},validIds=new Set(study.cards.map(c=>c.id))
  const vdone=new Set([...(Array.isArray(vst.learned)?vst.learned:[]),...(Array.isArray(vst.mastered)?vst.mastered:[])].filter(id=>validIds.has(id)))
  ;[lit,flags]=mountainScore(vst.learned,vst.mastered)
  const vmast=new Set((Array.isArray(vst.mastered)?vst.mastered:[]).filter(id=>validIds.has(id)))
  r.__visitLit=subjects.map((name,i)=>Math.min(lampTotal(i),Math.floor(study.cards.filter(c=>c.subject===name&&vdone.has(c.id)).length/5)))
  r.__visitFlag=subjects.map((name,i)=>study.cards.filter(c=>c.subject===name&&vmast.has(c.id)).length>=counts[i])
  for(let i=target.length+rand.length;i<totalTrees;i++)target.push({l1:species[i%species.length],born:i})
 }else if(r.comp){
  correct=r.comp.scores[0][0];totalTrees=r.comp.scores[0][1];lit=r.comp.scores[1][0];flags=r.comp.scores[1][1]
  for(let i=0;i<totalTrees;i++)target.push({l1:species[i%species.length],born:i})
 }
 d.innerHTML=`<section class="boards"><h2>${icon('rank')}参观星球</h2>
 <div class="myResult"><div class="badgeFace"></div><div class="rankUser"><strong></strong><small>只读参观 · 不影响你的进度</small></div><div class="rankTotals">种树 ${totalTrees} 棵<small>答对 ${correct} 题</small></div></div>
 <div id="visitWorlds"></div>
 ${lit==null?'':'<p class="rankNote">山星点灯 '+lit+' 盏 · 插旗 '+flags+' 面</p>'}
 <div class="localCompare"><button class="action" id="visitBack">‹ 返回排行榜</button></div></section>`
 drawAvatar(d.querySelector('.badgeFace'),r.avatar);d.querySelector('.rankUser strong').textContent=r.label
 el('visitBack').onclick=()=>go('rank')
 const ownTarget=s.target.trees,ownRand=s.rand.trees,ownRoutes=routes.slice()
 s.target.trees=target;s.rand.trees=rand
 if(!r.self)for(let i=0;i<7;i++)routes[i]={...ownRoutes[i],lit:(r.__visitLit?r.__visitLit[i]:0),flag:(r.__visitFlag?r.__visitFlag[i]:false)}
 const box=el('visitWorlds')
 box.append(world('f',{sub:'森星 '+target.length+' 棵 · 卫星 '+rand.length+' 棵'}),world('y',{sub:lit==null?'':'点灯 '+lit+' 盏 · 插旗 '+flags+' 面'}))
 s.target.trees=ownTarget;s.rand.trees=ownRand
 for(let i=0;i<7;i++)routes[i]=ownRoutes[i]
}

function backup(){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({v:1,person,last,book:study.state,quiz:forest.S})],{type:'application/json'}));a.download='双星进度.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
async function restore(file){
 if(!file)return
 if(visitor)return bridge.classic('login')
 try{
 const {v,person:p,last:l,book:b,quiz:q}=JSON.parse(await file.text())
 const valid=id=>study.cards.some(c=>c.id===id),num=n=>Number.isSafeInteger(n)&&n>=0
 if(!(b.favorites||[]).every(valid)||!(b.learned||[]).every(valid)||v!==1||q.v!==4||!b.queue.every(valid)||!b.mastered.every(valid)||!Object.values(b.rec).every(r=>num(r.done)&&num(r.fuzzy))||![q.total,q.right,q.rand.answered,q.rand.correct].every(num)||!q.rand.trees.every(t=>num(t.lv)&&t.lv<6)||!q.target.trees.every(t=>Object.hasOwn(forest.SPECIES,t.l1))||!q.target.sysDone||!q.target.qCorrect||!p.name)throw Error()
 const wrong={}
 for(const x of Object.values(q.wrong)){
 const item=forest.QUESTIONS.find(z=>z.q===x.q);if(!item)throw Error()
 wrong[item.l1+'|'+item.l2+'|'+item.kp]=item
 }
 q.wrong=wrong
 if(!confirm('用这份备份替换当前设备的双星进度？'))return
 bridge.saveQuiz(q);storage.setItem('planet-study-v1',JSON.stringify(b));storage.setItem('planet-profile',JSON.stringify(p));storage.setItem('planet-last',valid(l)?l:'');location.reload()
 }catch{popup('导入失败','请检查是否选中了本页导出的双星进度文件，并允许浏览器使用本机存储。')}
}
function peakRow(i){return `<button class="line" onclick="sfxSummit();learn(${i})"><span><strong>${routes[i].flag?'⚑ ':''}${subjects[i]}</strong><small>${peaks.find(p=>p[1]===i)[0]} · 学习高度 ${heights[i].toLocaleString('en-US')} m</small></span><span>${stats[i]} / ${counts[i]} 张　›<i><em style="width:${100*stats[i]/counts[i]}%"></em></i></span></button>`}
function popup(title,body){const m=el('modal');m.classList.remove('wideShop','wideBag');el('dialogBody').innerHTML='<h2>'+title+'</h2>'+body;if(!m.open)m.showModal()}
function notice(){popup('BOSSブラックホール 已开放','49校の過去問を学校別・分野別に読めて、BOSS挑戦マップで各校BOSSに挑戦できます。宇宙首页の黑洞をタップして入ってください。')}
function unlockMusic(){try{window.__bgmAC=window.__bgmAC||new (window.AudioContext||window.webkitAudioContext)();if(window.__bgmAC.state!=='running'){const r=window.__bgmAC.resume();if(r&&r.catch)r.catch(()=>{})}if(forest&&forest.unlockAudio)forest.unlockAudio(window.__bgmAC)}catch(e){}}
function playMusic(id){unlockMusic();const v=el('quiz').contentDocument.getElementById('bgmVol');if(v&&(+v.value)<=0){v.value=45;forest.volume(45);const p=el('bgmVolPop');if(p)p.value=45}forest.play(id)}
function music(){unlockMusic();popup('专注音乐',`<div class="row"><button onclick="playMusic('healing')">森林治愈</button><button onclick="playMusic('piano')">专注钢琴</button><button onclick="playMusic('lofi')">Lo-fi 氛围</button><button onclick="playMusic()">播放 / 暂停</button></div>音量<input id="bgmVolPop" aria-label="音量" type="range" value="${el('quiz').contentDocument.getElementById('bgmVol').value}" oninput="forest.volume(this.value)">`)}
function displayFrame(){
 const k=stack.at(-1);study.stopVoice()
 el('reader').hidden=!k;el('book').hidden=k!=='book';el('quiz').hidden=k!=='quiz'
 document.body.style.overflow=k?'hidden':''
 el('up').textContent=stack.length>1?'‹ 返回上一步':'‹ 返回'+({home:'宇宙',f:'森の惑星',y:'山の惑星',me:'我的',rank:'排行榜'}[screenName])
 el('up').nextElementSibling.hidden=stack.length<2;if(!k)refresh()
}
function enter(k){if(stack.at(-1)!==k)stack.push(k);displayFrame()}
function leave(){stack=[];displayFrame();go('home')}
function exitFrame(){stack.pop();displayFrame()}
function learn(i){enter('book');if(typeof i==='number')study.subject(subjects[i]);else if(!(study.resume&&study.resume())){study.tab(i||'tree');el('book').contentWindow.scrollTo(0,0)}}
function review(id){enter('book');study.openCard(id,false)}
function run(kind,key){enter('quiz');forest.run(kind);if(key){const doc=el('quiz').contentDocument;doc.querySelectorAll('.l2chk').forEach(b=>{b.checked=b.dataset.l1===key});const b=doc.querySelector('.l2chk:checked');b.dispatchEvent(new Event('change',{bubbles:true}));b.scrollIntoView({block:'center'})}}
function byCardAvailable(id){return byCard.has(id)}
function lookup(q){return mapping.get(q.q)}
function exercise(id){
 const qs=byCard.get(id)
 if(!qs)return popup('对应练习','这张卡暂时没有匹配到练习题。')
 if(stack.at(-2)==='quiz'&&lookup(forest.question||{})===id){exitFrame();return}
 enter('quiz');forest.run('practice',qs)
}

/* ===== v.62 BOSSブラックホール jump: land on 山 cards / 森 quiz, return to Boss ===== */
let bossJumpInfo=null;
function bossReturnBar(){
 let bar=document.getElementById('bossReturnBar');
 if(!bossJumpInfo){if(bar)bar.remove();return}
 if(!bar){bar=document.createElement('button');bar.id='bossReturnBar';
  bar.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(18px + env(safe-area-inset-bottom));z-index:9999;background:linear-gradient(180deg,#f0d48a,#d9b45b);color:#12233f;border:none;border-radius:999px;padding:12px 22px;font-size:15px;font-weight:700;box-shadow:0 10px 26px rgba(0,0,0,.45);cursor:pointer;font-family:inherit;white-space:nowrap';
  bar.onclick=()=>{const k=bossJumpInfo.schoolKey;try{sessionStorage.removeItem('keieiBossJump')}catch(e){}top.location.href='planets-blackhole.html#boss/'+k};
  document.body.append(bar)}
 bar.textContent='‹ '+bossJumpInfo.schoolName+' BOSSに戻る';
}
function handleBossJump(){
 let j=null;try{j=JSON.parse(sessionStorage.getItem('keieiBossJump')||'null')}catch(e){}
 if(!j||Date.now()-(j.ts||0)>3600e3)return;
 bossJumpInfo=j;bossReturnBar();
 if(j.type==='mcq'){
  enter('quiz');
  const doc=el('quiz').contentDocument;
  const boxes=[...doc.querySelectorAll('.l2chk')];
  let sel=boxes.filter(b=>b.dataset.l1===j.board&&b.dataset.l2===j.label);
  if(!sel.length)sel=boxes.filter(b=>b.dataset.l1===j.board);
  boxes.forEach(b=>{b.checked=sel.includes(b)});
  const first=sel[0];if(first){first.dispatchEvent(new Event('change',{bubbles:true}));first.scrollIntoView({block:'center'})}
  if(forest.run)forest.run('target');
  return;
 }
 enter('book');
 const ids=(j.cardIds&&j.cardIds.length)?j.cardIds:study.cards.filter(c=>c.subject===j.board&&(j.core||c.l2===j.label||c.title===j.label)).map(c=>c.id);
 const doneSet=new Set(j.type==='recite'?(study.state.mastered||[]):[...(study.state.learned||[]),...(study.state.mastered||[])]);
 const remaining=ids.filter(id=>!doneSet.has(id));
 if(j.type==='recite'&&remaining.length){study.state.queue=[...new Set([...remaining,...(study.state.queue||[])])];if(bridge.saveStudy&&!visitor)bridge.saveStudy(study.state)}
 const target=remaining[0]||ids[0];
 if(target)study.openCard(target,j.type==='recite');
 else study.subject(j.board);
}

function matchQuestions(){
 const norm=x=>x.normalize('NFKC').toLowerCase().replace(/[ 　・「」]/g,'')

 const names=study.cards.map(c=>({id:c.id,title:norm(c.title)})).filter(c=>c.title.length>=3).sort((a,b)=>b.title.length-a.title.length)
 for(const q of forest.QUESTIONS){
 const [prompt,topic,answer,exp]=[q.q,q.kp,q.opts[q.ans],q.exp].map(norm)
 const c=/ハーズバーグ|二要因/.test(q.q)?{id:'organization-123'}:names.find(c=>topic===c.title)||names.find(c=>answer===c.title)||names.find(c=>prompt.includes(c.title))||names.find(c=>topic.includes(c.title)&&c.title.length>=4)||names.find(c=>exp.includes(c.title)&&c.title.length>=5)
 if(c){mapping.set(q.q,c.id);if(!byCard.has(c.id))byCard.set(c.id,[]);byCard.get(c.id).push(q)}
 }
}

/* cloud pull (foreground/login): union study+prefs in, redraw lamps everywhere */
window.__applyCloudSync=function(cloudStudy,cloudPrefs){
 if(visitor||!study)return
 if(cloudStudy){
  const uni=(x,y)=>[...new Set([...(x||[]),...(y||[])])]
  const st=study.state
  st.learned=uni(st.learned,cloudStudy.learned)
  st.mastered=uni(st.mastered,cloudStudy.mastered)
  st.favorites=uni(st.favorites,cloudStudy.favorites)
  st.queue=uni(st.queue,cloudStudy.queue).filter(id=>!st.mastered.includes(id))
  st.rec=st.rec||{}
  Object.keys(cloudStudy.rec||{}).forEach(k=>{const v=cloudStudy.rec[k]||{},cur=st.rec[k]||{done:0,fuzzy:0};st.rec[k]={done:Math.max(cur.done||0,v.done||0),fuzzy:Math.max(cur.fuzzy||0,v.fuzzy||0)}})
  try{storage.setItem('planet-study-v1',JSON.stringify(st))}catch(e){}
  const bw=el('book').contentWindow
  if(bw){if(bw.renderTree)bw.renderTree();if(bw.renderQueueMeta)bw.renderQueueMeta()}
 }
 if(cloudPrefs){
  if(cloudPrefs.last){last=cloudPrefs.last;try{storage.setItem('planet-last',last)}catch(e){}}
  if(cloudPrefs.person&&cloudPrefs.person.name&&!['学员','我的学习','游客'].includes(cloudPrefs.person.name)){person={...person,...cloudPrefs.person};try{storage.setItem('planet-profile',JSON.stringify(person))}catch(e){}}
  /* lampLit 不预合并：云端同步来的新灯也要在本机提示一次，由 checkLampCelebration 统一记账 */
  if(forest&&forest.setBgm)forest.setBgm(cloudPrefs.bgmTrack,cloudPrefs.bgmVol)
 }
 stats=subjects.map(k=>study.cards.filter(c=>c.subject===k&&study.state.mastered.includes(c.id)).length)
 refreshRoutes();checkLampCelebration()
 if(el('reader').hidden)go(screenName)
 else if(stack.at(-1)==='book'){const bd=el('book').contentDocument;const av=bd&&bd.getElementById('view-alps');if(av&&!av.classList.contains('hidden')&&study.tab)study.tab('alps')}
}
function loadFrame(id,source){return new Promise(resolve=>{el(id).onload=resolve;el(id).srcdoc=source.replace("</head>",()=>el("fonts").outerHTML+"</head>")})}
Promise.all([fetch('planets-book.html?v=2026-12-18.91').then(r=>r.text()).then(t=>loadFrame('book',t)),fetch('planets-quiz.html?v=2026-12-18.91').then(r=>r.text()).then(t=>loadFrame('quiz',t))]).then(()=>{
 study=el('book').contentWindow.study;forest=el('quiz').contentWindow.forest
 matchQuestions();refresh();handleBossJump();requestAnimationFrame(animate);document.documentElement.classList.add('booted');bridge.ready()
}).catch(e=>{console.error(e);bridge.fail();popup('载入失败','请用 Chrome 或 Safari 打开下载的完整网页。')})

/* ===== v.72 咨询箱: 私人信件通道 学生<->开发者 ===== */
let consultState=null,consultThreadId=null;
const consultEsc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const consultTime=t=>{try{const d=new Date(t);return (d.getMonth()+1)+'/'+d.getDate()+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}catch(e){return ''}};
function consultUnreadCount(st){
 if(!st||st.guest||st.error)return 0;
 return st.rows.filter(r=>st.admin?(r.sender==='student'&&!r.read_by_dev):(r.sender==='dev'&&!r.read_by_student)).length}
async function consultBadge(){
 const b=el('consultBadge');if(!b||visitor||!bridge.consult)return;
 try{const st=await bridge.consult.state();consultState=st;
  const n=consultUnreadCount(st);b.hidden=!n;b.textContent=n>9?'9+':n}catch(e){}}
/* ===== v.75 咨询箱: 聊天窗口 介绍信=首条开发者消息 ===== */
const consultIntro='同学你好，我是这个星球的开发者。\n\n我自己当年考学的时候也很不容易，选校、写研究计划书、准备笔试面试，一路踩了很多坑，很多弯路其实本来可以不用走。\n\n所以我愿意在空余时间里，免费回复大家的消息。考学过程中的烦恼和疑惑——选校、教授、研究计划书、笔试小论文、面试，或者只是心里没底——都可以发给我。看到就会回。\n\n祝你顺利考上心仪的大学院，我们山顶见。';
function consultBubble(name,time,body,mine){
 return '<div class="consultRow2 '+(mine?'mine':'theirs')+'"><div class="consultBubble"><b>'+consultEsc(name)+'</b>'+(time?'<span>'+time+'</span>':'')+'<p>'+consultEsc(body).replace(/\n/g,'<br>')+'</p></div></div>'}
function consultChatHTML(rows,adminView,studentId,placeholder){
 let h='<div class="consultChat" id="consultChat">';
 if(!adminView)h+=consultBubble('开发者','',consultIntro,false);
 h+=rows.map(r=>consultBubble(r.sender==='dev'?'开发者':(adminView?(r.student_name||'学生'):'我'),consultTime(r.created_at),r.body,adminView?r.sender==='dev':r.sender!=='dev')).join('');
 h+='</div><div class="consultInput"><textarea id="consultText" maxlength="4000" rows="1" placeholder="'+placeholder+'" onkeydown="consultKey(event,'+(studentId?"'"+studentId+"'":'null')+')"></textarea>'
  +'<button class="consultSendBtn" onclick="consultSend('+(studentId?"'"+studentId+"'":'null')+')">发送</button></div>'
  +'<p class="consultHint">私人通道，只有你和开发者能看到。</p>';
 return h}
function consultKey(e,studentId){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();consultSend(studentId)}}
function consultScroll(){const c=el('consultChat');if(c)c.scrollTop=c.scrollHeight}
async function consultOpen(){
 sfxTick&&sfxTick();
 popup('咨询箱','<div id="consultBody"><p class="consultEmpty">正在打开…</p></div>');
 const body=el('consultBody');if(!body)return;
 if(visitor){body.innerHTML='<div class="consultChat">'+consultBubble('开发者','',consultIntro,false)+'</div><p class="consultEmpty">登录后就能给我发消息，别人看不见。</p><button class="consultSend" onclick="bridge.classic(\'login\')">邮箱登录 / 注册</button>';return}
 const st=await bridge.consult.state();consultState=st;
 if(st.error){body.innerHTML='<p class="consultEmpty">咨询箱正在开通中，稍后再来。</p>';return}
 if(st.admin)consultDevList();else consultStudent();
}
function consultStudent(){
 const body=el('consultBody');if(!body||!consultState)return;
 body.innerHTML=consultChatHTML(consultState.rows,false,null,'把你的烦恼和疑惑发给我…');
 consultScroll();
 bridge.consult.markRead(null).then(()=>consultBadge());
}
function consultDevList(){
 const body=el('consultBody');if(!body||!consultState)return;
 const groups={};
 consultState.rows.forEach(r=>{(groups[r.student_id]=groups[r.student_id]||[]).push(r)});
 const ids=Object.keys(groups).sort((a,b)=>groups[b][groups[b].length-1].created_at.localeCompare(groups[a][a.length-1].created_at));
 if(!ids.length){body.innerHTML='<p class="consultEmpty">还没有学生来信。</p>';return}
 body.innerHTML='<div class="consultList">'+ids.map(id=>{
  const rows=groups[id],last=rows[rows.length-1];
  const unread=rows.filter(r=>r.sender==='student'&&!r.read_by_dev).length;
  const name=rows.find(r=>r.student_name)?.student_name||'学生';
  return '<button class="consultRow" onclick="consultThread(\''+id+'\')"><b>'+consultEsc(name)+(unread?' <i class="consultDot">'+unread+'</i>':'')+'</b><span>'+consultEsc(last.body).slice(0,42)+'</span><small>'+consultTime(last.created_at)+'</small></button>'}).join('')+'</div>'}
function consultThread(id){
 consultThreadId=id;const body=el('consultBody');if(!body||!consultState)return;
 const rows=consultState.rows.filter(r=>r.student_id===id);
 const name=rows.find(r=>r.student_name)?.student_name||'学生';
 body.innerHTML='<button class="consultBack" onclick="consultDevList()">‹ 全部来信</button><div class="consultChatName">'+consultEsc(name)+'</div>'+consultChatHTML(rows,true,id,'回复 '+consultEsc(name)+'…');
 consultScroll();
 bridge.consult.markRead(id).then(()=>consultBadge());
}
async function consultSend(studentId){
 const ta=el('consultText');const text=(ta?.value||'').trim();if(!text){ta?.focus();return}
 const btn=document.querySelector('.consultSendBtn');if(btn){btn.disabled=true;btn.textContent='…'}
 const r=await bridge.consult.send(text,studentId);
 if(r.error){if(btn){btn.disabled=false;btn.textContent='发送'}alert('发送失败，请稍后再试');return}
 sfxTick&&sfxTick();
 const st=await bridge.consult.state();consultState=st;
 if(st.admin&&studentId)consultThread(studentId);else consultStudent();
 consultBadge();
}
setTimeout(()=>consultBadge(),2500);setInterval(()=>consultBadge(),90000);
