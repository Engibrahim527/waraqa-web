/* ورقة — استوديو الصور الشخصية
   كل المعالجة داخل الجهاز: MediaPipe (Apache 2.0) لتحديد ملامح الوجه وفصل الشخص والشعر (نموذج متعدد الفئات،
   ويُعاد تشغيله على قصاصة حول الرأس لدقة أعلى)، ثم تنقية شريط ضيق عند الحدّ فقط بالألوان المحلية ومرشّح موجَّه ملوّن،
   وإزالة لون الخلفية القديمة من الأطراف. */

const SIZES={wasm:14936533,face:5011464,selfie:332716,hair:1042160,ort:14848852,modnet:44212602};
const BASE=(()=>{try{return new URL('./',import.meta.url)}catch(e){return null}})();

/* ---------- المواصفات ---------- */
export const GROUPS=['العراق','مقاسات عامة','دول الجوار والخليج','دول أخرى'];
// w,h بالمليمتر. head: المدى المسموح من الذقن إلى قمة الرأس. top: المسافة من أعلى الصورة إلى قمة الرأس.
// eye: مدى خط العينين من أسفل الصورة. px/kb: متطلبات الملف الرقمي. check: مواصفة تختلف مصادرها، يُنصح بالتحقق.
export const SPECS=[
 {id:'iq-pass',g:0,name:'جواز السفر العراقي',w:35,h:45,head:[31.5,36],tgt:34,top:3.5,bg:'#FFFFFF',note:'خلفية بيضاء، تعبير محايد والفم مغلق، العينان مفتوحتان وبلا نظارات.'},
 {id:'iq-4x6',g:0,name:'صورة 4×6 للمعاملات',w:40,h:60,head:[30,38],tgt:34,top:8,bg:'#FFFFFF',gen:true},
 {id:'iq-3x4',g:0,name:'صورة 3×4',w:30,h:40,head:[22,28],tgt:25,top:4,bg:'#FFFFFF',gen:true},
 {id:'g-35',g:1,name:'3.5×4.5 بايومترية (ICAO)',w:35,h:45,head:[32,36],tgt:34,bg:'#FFFFFF'},
 {id:'g-25',g:1,name:'2.5×3 سم',w:25,h:30,head:[17,21],tgt:19,top:3,bg:'#FFFFFF',gen:true},
 {id:'g-5x5',g:1,name:'5×5 سم (2×2 إنش)',w:50.8,h:50.8,head:[25,35],tgt:30,eye:[28,35],bg:'#FFFFFF'},
 {id:'g-5x7',g:1,name:'5×7 سم',w:50,h:70,head:[31,36],tgt:34,bg:'#FFFFFF',gen:true},
 {id:'tr',g:2,name:'تركيا: إقامة، جواز، تأشيرة',w:50,h:60,head:[32,36],tgt:34,top:10,bg:'#FFFFFF'},
 {id:'ae',g:2,name:'الإمارات: تأشيرة',w:43,h:55,head:[31,44],tgt:38,top:5,bg:'#FFFFFF',px:[300,369]},
 {id:'sa',g:2,name:'السعودية: تأشيرة وعمرة',w:50.8,h:50.8,head:[25,35],tgt:30,eye:[28,35],bg:'#FFFFFF',px:[200,200],check:true},
 {id:'ir',g:2,name:'إيران: تأشيرة ورقية',w:35,h:45,head:[31.5,36],tgt:34,top:4,bg:'#FFFFFF',check:true},
 {id:'ir-e',g:2,name:'إيران: تأشيرة إلكترونية',w:40,h:60,head:[32,40],tgt:36,top:8,bg:'#FFFFFF',px:[400,600],kb:[10,500],check:true},
 {id:'schengen',g:3,name:'شنغن ودول أوروبا',w:35,h:45,head:[32,36],tgt:34,bg:'#FFFFFF',bgs:['#FFFFFF','#E8E8E8']},
 {id:'uk',g:3,name:'بريطانيا',w:35,h:45,head:[29,34],tgt:31.5,bg:'#E6E6E6',bgs:['#E6E6E6','#F2EFE6']},
 {id:'us',g:3,name:'أمريكا: جواز وتأشيرة',w:50.8,h:50.8,head:[25,35],tgt:30,eye:[28,35],bg:'#FFFFFF',px:[600,600],kb:[0,240]},
 {id:'ca',g:3,name:'كندا: جواز',w:50,h:70,head:[31,36],tgt:33.5,bg:'#FFFFFF'},
 {id:'cn',g:3,name:'الصين: تأشيرة',w:33,h:48,head:[28,33],tgt:30.5,bg:'#FFFFFF',px:[354,472],kb:[40,120]},
 {id:'au',g:3,name:'أستراليا: جواز',w:35,h:45,head:[32,36],tgt:34,bg:'#FFFFFF'},
 {id:'in',g:3,name:'الهند: تأشيرة إلكترونية',w:50.8,h:50.8,head:[25,35],tgt:30,bg:'#FFFFFF',px:[350,350],kb:[10,300]},
 {id:'jp',g:3,name:'اليابان: تأشيرة',w:45,h:45,head:[25,34],tgt:30,bg:'#FFFFFF',check:true}
];
export function makeCustomSpec(c){const h=+c.h,w=+c.w;const a=+c.hmin||Math.round(h*.6),b=+c.hmax||Math.round(h*.75);
  return {id:c.id||('c_'+Math.random().toString(36).slice(2,8)),g:-1,name:c.name||'مقاس مخصص',w,h,head:[Math.min(a,b),Math.max(a,b)],tgt:(a+b)/2,bg:c.bg||'#FFFFFF',custom:true}}
const BGS=[['#FFFFFF','أبيض'],['#F3F3F1','أبيض مطفي'],['#E6E6E6','رمادي فاتح'],['#D8E7F6','أزرق فاتح'],['#3C7BD6','أزرق'],['#D23C3C','أحمر']];

/* ---------- المحرك ---------- */
let enginePromise=null;
export function engineReady(){return !!enginePromise}
function getEngine(onp){if(!enginePromise)enginePromise=loadEngine(onp).catch(e=>{enginePromise=null;throw e});return enginePromise}
async function loadEngine(onp){
  // النسخة المستقلة (ملف واحد) تحمل المحرك داخلها في window.__WARAQA_EMBED، وليس فيها MODNet
  const EMB=globalThis.__WARAQA_EMBED||null;
  const total=SIZES.wasm+SIZES.face+SIZES.selfie+SIZES.hair+(EMB?0:SIZES.ort+SIZES.modnet);let got=0;const tick=n=>{got+=n;onp&&onp(Math.min(1,got/total))};
  const read=async path=>{const r=await fetch(new URL(path,BASE));if(!r.ok)throw new Error('تعذّر تحميل '+path+' ('+r.status+')');
    if(!r.body||!r.body.getReader){const b=new Uint8Array(await r.arrayBuffer());tick(b.length);return b}
    const rd=r.body.getReader(),parts=[];let n=0;for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;tick(value.length)}
    const out=new Uint8Array(n);let o=0;for(const p of parts){out.set(p,o);o+=p.length}return out};
  const b64=u8=>{const s=new TextDecoder().decode(u8).trim();const bin=atob(s);const out=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);return out};
  let V,wasm,face,selfie,hair,loader,modP=Promise.resolve(null);
  if(EMB){
    const get=n=>{const b=EMB.bytes(n);tick(b.length);return b};
    V=await import(EMB.url('vision_bundle.mjs','text/javascript'));await pause();
    wasm=get('wasm/vision_wasm_internal.wasm');await pause();face=get('models/face');selfie=get('models/selfie');hair=get('models/hair');
    loader=EMB.url('wasm/vision_wasm_internal.js','text/javascript');
  }else{
    // إن توفّر محرك أندرويد لا يُحمَّل MODNet في الذاكرة (يوفّر ذاكرة كبيرة على الهاتف)
    const nat=nativeSegState()==='ready'&&!nativeSegDisabledPeek();
    modP=nat?Promise.resolve(null):loadModnet(read).catch(e=>{console.warn('MODNet',e);return null});if(nat)tick(SIZES.ort+SIZES.modnet);
    let fb,sb,hb;[V,wasm,fb,sb,hb]=await Promise.all([import('./vision_bundle.mjs'),read('wasm/vision_wasm_internal.wasm'),read('models/face.b64.txt'),read('models/selfie.b64.txt'),read('models/hair.b64.txt')]);
    face=b64(fb);selfie=b64(sb);hair=b64(hb);loader=new URL('wasm/vision_wasm_internal.js',BASE).href;
  }
  let blobUrl=null;try{blobUrl=URL.createObjectURL(new Blob([wasm],{type:'application/wasm'}))}catch(e){}
  const filesets=[blobUrl&&{wasmLoaderPath:loader,wasmBinaryPath:blobUrl},!EMB&&{wasmLoaderPath:loader,wasmBinaryPath:new URL('wasm/vision_wasm_internal.wasm',BASE).href}].filter(Boolean);
  const mk=async(Cls,opts)=>{let last;for(const fs of filesets)for(const d of ['GPU','CPU']){try{return await Cls.createFromOptions(fs,{...opts,baseOptions:{...opts.baseOptions,delegate:d}})}catch(e){last=e}}throw last};
  const face_=await mk(V.FaceLandmarker,{baseOptions:{modelAssetBuffer:face},runningMode:'IMAGE',numFaces:3,outputFaceBlendshapes:true,minFaceDetectionConfidence:.4,minFacePresenceConfidence:.4});
  const seg=o=>({baseOptions:{modelAssetBuffer:o},runningMode:'IMAGE',outputConfidenceMasks:true,outputCategoryMask:false});
  const selfie_=await mk(V.ImageSegmenter,seg(selfie));
  const hair_=await mk(V.ImageSegmenter,seg(hair));
  return {face:face_,selfie:selfie_,hair:hair_,modnet:await modP};
}
/* MODNet (Apache 2.0): نموذج «تفريغ» حقيقي للصور الشخصية، يعطي شفافية لكل بكسل بما فيها خصل الشعر،
   لا مجرد تقسيم شخص/خلفية. يعمل عبر ONNX Runtime (MIT) داخل الجهاز. */
async function loadModnet(read){
  const ort=await import('./ort/ort.wasm.min.mjs');
  const [wb,mb]=await Promise.all([read('ort/ort-wasm-simd-threaded.wasm'),read('models/human.onnx')]);
  ort.env.wasm.wasmPaths=new URL('ort/',BASE).href;ort.env.wasm.wasmBinary=wb;ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;
  const sess=await ort.InferenceSession.create(mb,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
  return {ort,sess,kind:'u2'};
}
async function modnetRun(M,src,sx,sy,sw,sh){
  if(M.kind==='u2'){
    // U²-Net (تقسيم الإنسان، Apache 2.0): مدخل ثابت 320×320، والناتج احتمال لكل بكسل
    const S=320,c=document.createElement('canvas');c.width=S;c.height=S;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';
    g.drawImage(src,sx,sy,sw,sh,0,0,S,S);const d=g.getImageData(0,0,S,S).data,n=S*S,x=new Float32Array(3*n);
    for(let i=0,j=0;i<n;i++,j+=4){x[i]=(d[j]/255-.485)/.229;x[n+i]=(d[j+1]/255-.456)/.224;x[2*n+i]=(d[j+2]/255-.406)/.225}
    const r=await M.sess.run({[M.sess.inputNames[0]]:new M.ort.Tensor('float32',x,[1,3,S,S])});const o=Float32Array.from(r[M.sess.outputNames[0]].data);
    let mn=1e9,mx=-1e9;for(const v of o){if(v<mn)mn=v;if(v>mx)mx=v}
    if(mx>.3){const k=1/(mx-mn+1e-8);for(let i=0;i<n;i++){const v=clamp(((o[i]-mn)*k-.3)/.4,0,1);o[i]=v*v*(3-2*v)}}
    return {data:o,w:S,h:S}}
  const ref=512;let rw,rh;if(sw>=sh){rh=ref;rw=sw/sh*ref}else{rw=ref;rh=sh/sw*ref}
  rw=clamp(Math.round(rw/32)*32,32,1024);rh=clamp(Math.round(rh/32)*32,32,1024);
  const c=document.createElement('canvas');c.width=rw;c.height=rh;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';
  g.drawImage(src,sx,sy,sw,sh,0,0,rw,rh);const d=g.getImageData(0,0,rw,rh).data;const n=rw*rh;const x=new Float32Array(3*n);
  for(let i=0,j=0;i<n;i++,j+=4){x[i]=d[j]/127.5-1;x[n+i]=d[j+1]/127.5-1;x[2*n+i]=d[j+2]/127.5-1}
  const r=await M.sess.run({input:new M.ort.Tensor('float32',x,[1,3,rh,rw])});const o=r[M.sess.outputNames[0]];
  return {data:Float32Array.from(o.data),w:rw,h:rh}}
function segCopy(seg,canvas,idx){let out=null,w=0,h=0;
  seg.segment(canvas,res=>{const m=res.confidenceMasks||[];const k=idx<0?m.length+idx:idx;const mk=m[k];if(!mk)return;w=mk.width;h=mk.height;out=mk.getAsFloat32Array().slice()});
  return out&&{data:out,w,h}}
/* الشخص (مع شعره) والشعر وحده من صورة واحدة */
function segPerson(E,canvas){
  if(E.multi){let p=null,hh=null;
    E.multi.segment(canvas,res=>{const m=res.confidenceMasks||[];if(m.length<2)return;const w=m[0].width,h=m[0].height;
      const bg=m[0].getAsFloat32Array(),hr=m[1].getAsFloat32Array();const a=new Float32Array(bg.length);for(let i=0;i<a.length;i++)a[i]=1-bg[i];
      p={data:a,w,h};hh={data:hr.slice(),w,h}});return {p,hh}}
  return {p:segCopy(E.selfie,canvas,0),hh:segCopy(E.hair,canvas,-1)}}

/* ---------- أدوات الصور ---------- */
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
function canvasOf(src,maxSide){const sw=src.naturalWidth||src.width,sh=src.naturalHeight||src.height;const k=Math.min(1,maxSide/Math.max(sw,sh));
  const c=document.createElement('canvas');c.width=Math.max(1,Math.round(sw*k));c.height=Math.max(1,Math.round(sh*k));const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(src,0,0,c.width,c.height);return c}
function box(src,w,h,r,out){
  const tmp=new Float32Array(w*h);out=out||new Float32Array(w*h);if(r<1){out.set(src);return out}const k=2*r+1,W1=w-1,H1=h-1;
  for(let y=0;y<h;y++){const o=y*w;let s=0;for(let x=-r;x<=r;x++)s+=src[o+(x<0?0:x>W1?W1:x)];
    for(let x=0;x<w;x++){tmp[o+x]=s/k;const a=x-r,b=x+r+1;s+=src[o+(b>W1?W1:b)]-src[o+(a<0?0:a)]}}
  const col=new Float32Array(h);
  for(let x=0;x<w;x++){for(let y=0;y<h;y++)col[y]=tmp[y*w+x];let s=0;for(let y=-r;y<=r;y++)s+=col[y<0?0:y>H1?H1:y];
    for(let y=0;y<h;y++){out[y*w+x]=s/k;const a=y-r,b=y+r+1;s+=col[b>H1?H1:b]-col[a<0?0:a]}}
  return out}
function guidedCoef(I,p,w,h,r,eps){const n=w*h;const mI=box(I,w,h,r),mP=box(p,w,h,r);const t=new Float32Array(n);
  for(let i=0;i<n;i++)t[i]=I[i]*p[i];const mIp=box(t,w,h,r);for(let i=0;i<n;i++)t[i]=I[i]*I[i];const mII=box(t,w,h,r);
  const A=new Float32Array(n),B=new Float32Array(n);for(let i=0;i<n;i++){const v=mII[i]-mI[i]*mI[i],c=mIp[i]-mI[i]*mP[i];const a=c/(v+eps);A[i]=a;B[i]=mP[i]-a*mI[i]}
  return {A:box(A,w,h,r),B:box(B,w,h,r)}}
function samp(arr,a0,a1,b0,b1,wx,wy){const t=arr[a0]+(arr[a1]-arr[a0])*wx,u=arr[b0]+(arr[b1]-arr[b0])*wx;return t+(u-t)*wy}
function lerpMap(n,sn){const ix0=new Int32Array(n),ix1=new Int32Array(n),fx=new Float32Array(n);const k=sn/n;
  for(let x=0;x<n;x++){let f=(x+.5)*k-.5;if(f<0)f=0;if(f>sn-1)f=sn-1;const i=f|0;ix0[x]=i;ix1[x]=Math.min(sn-1,i+1);fx[x]=f-i}return [ix0,ix1,fx]}

/* ---------- التحليل ---------- */
const OVAL=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
const EYE_L=[263,249,390,373,374,380,381,382,362,398,384,385,386,387,388,466],EYE_R=[33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246];
const BROW_L=[300,293,334,296,336,285,295,282,283,276],BROW_R=[70,63,105,66,107,55,65,52,53,46];
const LIPS=[61,146,91,181,84,17,314,405,321,375,291,409,270,269,267,0,37,39,40,185];

async function analyze(img,E,onStep){
  const A={};
  const full=canvasOf(img,2000);const W=full.width,H=full.height;A.full=full;A.W=W;A.H=H;
  const fd=full.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H);A.fd=fd;
  const low=canvasOf(full,1024);const lw=low.width,lh=low.height;const ld=low.getContext('2d',{willReadFrequently:true}).getImageData(0,0,lw,lh).data;
  A.faces=[];A.face=null;
  if(E){
    onStep&&onStep('جارٍ تحديد ملامح الوجه…');await pause();
    let r;try{r=E.face.detect(full)}catch(err){console.warn(err);A.aiErr=err;E=null;r={}}
    const faces=(r.faceLandmarks||[]).map((lm,i)=>{const pts=lm.map(p=>[p.x*W,p.y*H]);const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
      const bs={};((r.faceBlendshapes||[])[i]?.categories||[]).forEach(c=>bs[c.categoryName]=c.score);
      return {pts,bs,x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)}});
    faces.sort((a,b)=>(b.x1-b.x0)*(b.y1-b.y0)-(a.x1-a.x0)*(a.y1-a.y0));A.faces=faces;A.face=faces[0]||null;
  }
  // القناع: MODNet (تفريغ حقيقي) إن توفّر، وإلا الطريقة القديمة بنموذجَي الشخص والشعر
  let M=null;
  if(E&&!A.aiErr){onStep&&onStep(nativeSegUsable()?'جارٍ فصل الخلفية بمحرك أندرويد…':'جارٍ فصل الخلفية…');await pause();
    let p=null,hh=null;try{p=segCopy(E.selfie,low,0);hh=segCopy(E.hair,low,-1)}catch(err){console.warn(err);A.aiErr=err}
    if(hh&&hh.w===lw&&hh.h===lh)A.hairLow={data:hh.data.slice(),w:lw,h:lh};
    if(p&&p.w===lw&&p.h===lh){
      // محرك أندرويد أولاً (داخل التطبيق)، ثم MODNet احتياطاً
      try{const nv=await nativeAlpha(A,lw,lh);if(nv){A.alphaLow=nv;A.segEngine='android'}}catch(err){console.warn('native seg',err)}
      if(!A.alphaLow&&!E.modnet&&!globalThis.__WARAQA_EMBED&&A.segTried){
        // محرك أندرويد تعذّر في هذه الصورة: نحمّل MODNet الآن احتياطاً (مرة واحدة)
        onStep&&onStep('تعذّر محرك أندرويد، جارٍ تحميل المحرك البديل…\nالسبب: '+(A.segErr||nativeSegReason()||'غير معروف'));
        try{E.modnet=await loadModnet(async path=>{const r=await fetch(new URL(path,BASE));if(!r.ok)throw new Error(path+' '+r.status);return new Uint8Array(await r.arrayBuffer())})}catch(err){console.warn('MODNet',err)}}
      if(!A.alphaLow&&E.modnet){try{A.alphaLow=await modnetAlpha(A,E.modnet,p.data,lw,lh);if(A.alphaLow)A.segEngine='modnet'}catch(err){console.warn('MODNet',err);A.alphaLow=null}}
      M=p.data;if(!A.alphaLow&&A.hairLow){if(A.face){try{await pause();headPass(A,E,M,lw,lh)}catch(err){console.warn(err)}}
        const hd=A.hairLow.data;for(let i=0;i<M.length;i++)if(hd[i]>M[i])M[i]=hd[i]}}}
  A.hasMatte=!!M;
  if(M){await pause();if(A.alphaLow)matteModnet(A,ld,lw,lh);else matte(A,M,ld,lw,lh)}
  if(A.face)measureFace(A);
  return A;
}
const pause=()=>new Promise(r=>setTimeout(r,16));

/* فصل الخلفية بمحرك أندرويد (Google ML Kit) عبر AndroidBridge في تطبيق ورقة.
   يُعيد قناعاً بدقة lw×lh، أو null إن لم يتوفر (المتصفح، أو نسخة تطبيق قديمة، أو لم يُنزَّل النموذج بعد). */
// محرك أندرويد يفحص توفره عند فتح التطبيق؛ ننتظر انتهاء الفحص قليلاً بدل الرجوع إلى المحرك القديم
export async function nativeSegWait(ms=4000){const t0=Date.now();while(nativeSegState()==='checking'&&Date.now()-t0<ms)await new Promise(r=>setTimeout(r,200));return nativeSegState()}
export function nativeSegUsable(){const s=nativeSegState();return (s==='ready'||s==='downloading')&&!nativeSegDisabledPeek()}
function nativeSegDisabledPeek(){try{return !!localStorage.getItem(SEG_PENDING)||localStorage.getItem(SEG_OFF)===appVer()}catch(e){return false}}
export function nativeSegDetail(){try{const B=globalThis.AndroidBridge;if(B&&typeof B.segDetail==='function')return JSON.parse(B.segDetail())}catch(e){}return {state:nativeSegState(),phase:'',progress:-1,error:''}}
export function nativeSegReset(){try{localStorage.removeItem(SEG_PENDING);localStorage.removeItem(SEG_OFF)}catch(e){}try{globalThis.AndroidBridge.segRetry()}catch(e){}}
export function nativeSegReason(){const d=nativeSegDetail(),s=d.state;
  if(s==='none')return 'هذه الصفحة ليست داخل تطبيق ورقة';
  if(nativeSegDisabledPeek())return 'أُوقف مؤقتاً لأنه أغلق التطبيق في محاولة سابقة';
  if(s==='downloading')return 'نموذجه لم يكتمل تنزيله من Google بعد'+(d.progress>=0?` (${d.progress}%)`:'')+(d.phase==='paused'?'، التنزيل متوقف مؤقتاً (تحقق من الإنترنت)':d.phase==='pending'?'، بانتظار خدمات Google Play':'');
  if(s==='unavailable')return d.error||'غير متاح على هذا الهاتف (يحتاج خدمات Google Play)';
  if(s==='checking')return 'لم ينتهِ التحقق منه بعد';return ''}
export function nativeSegState(){try{if(localStorage.getItem('waraqa-native-seg')!=='1')return 'none'}catch(e){return 'none'}try{const B=globalThis.AndroidBridge;return B&&typeof B.segState==='function'?String(B.segState()):'none'}catch(e){return 'none'}}
// إن أُغلق التطبيق أثناء محاولة سابقة يُوقف محرك أندرويد لهذه النسخة من التطبيق، ويُستعمل MODNet
const SEG_PENDING='waraqa-seg-pending',SEG_OFF='waraqa-seg-off';
function appVer(){try{return String(globalThis.AndroidBridge.appVersion())}catch(e){return ''}}
export function nativeSegDisabled(){try{const v=appVer();if(localStorage.getItem(SEG_PENDING)){localStorage.removeItem(SEG_PENDING);localStorage.setItem(SEG_OFF,v)}return localStorage.getItem(SEG_OFF)===v}catch(e){return false}}
async function nativeAlpha(A,lw,lh){
  const B=globalThis.AndroidBridge,st=await nativeSegWait();
  if(!B||typeof B.segment!=='function'||(st!=='ready'&&st!=='downloading'))return null;
  if(nativeSegDisabled()){A.segOff=true;return null}
  const cb=globalThis.__segCb||(globalThis.__segCb={});
  if(!globalThis.__segDone)globalThis.__segDone=(id,ok,data,w,h)=>{const f=cb[id];if(f){delete cb[id];f(ok,data,w,h)}};
  return new Promise(res=>{
    const id='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    const to=setTimeout(()=>{delete cb[id];A.segErr='لم يردّ خلال 100 ثانية';try{localStorage.removeItem(SEG_PENDING)}catch(e){}res(null)},100000);
    cb[id]=(ok,data,w,h)=>{clearTimeout(to);try{localStorage.removeItem(SEG_PENDING)}catch(e){}
      if(!ok){console.warn('native seg:',data);A.segErr=String(data).slice(0,600);return res(null)}
      const k=data.indexOf('|');A.segMode=data.slice(0,k);const img=new Image();
      img.onload=()=>{try{const c=document.createElement('canvas');c.width=lw;c.height=lh;const g=c.getContext('2d',{willReadFrequently:true});
        g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(img,0,0,lw,lh);const d=g.getImageData(0,0,lw,lh).data;
        const out=new Float32Array(lw*lh);let on=0;for(let i=0;i<out.length;i++){out[i]=d[i*4]/255;if(out[i]>.5)on++}
        if(on<=out.length*.01)A.segErr='لم يجد شخصاً في الصورة';res(on>out.length*.01?out:null)}catch(e){A.segErr='تعذّرت قراءة القناع';res(null)}};
      img.onerror=()=>res(null);img.src='data:image/png;base64,'+data.slice(k+1)};
    // صورة أصغر (1280) تكفي المحرك وتقلّل الذاكرة؛ القناع يُعاد إلى دقة الصورة بالمرشّح الموجَّه لاحقاً
    const sm=canvasOf(A.full,1280),k=sm.width/A.W,f=A.face,fx=(f?(f.x0+f.x1)/2:A.W/2)*k,fy=(f?(f.y0+f.y1)/2:A.H/2)*k;
    A.segTried=true;try{localStorage.setItem(SEG_PENDING,'1');B.segment(id,sm.toDataURL('image/jpeg',.92).split(',')[1],fx,fy)}catch(e){clearTimeout(to);delete cb[id];try{localStorage.removeItem(SEG_PENDING)}catch(e2){}res(null)}})}

/* MODNet على الصورة كاملة ثم على مربع حول الرأس والكتفين (دقة أعلى للشعر)، ويُدمج المربع بانتقال ناعم.
   نموذج الشخص (selfie) حارس فقط: يملأ داخل الجسم إن فاته شيء، ويحذف ما هو بعيد عن الشخص. */
async function modnetAlpha(A,Mn,S,lw,lh){
  const W=A.W,H=A.H,n=lw*lh;
  const res=(o,ox,oy,ow,oh,dst,feather)=>{const sx=W/lw,sy=H/lh;
    for(let y=0;y<lh;y++){const Y=(y+.5)*sy;const v=(Y-oy)/oh;if(v<0||v>1)continue;
      for(let x=0;x<lw;x++){const X=(x+.5)*sx;const u=(X-ox)/ow;if(u<0||u>1)continue;
        let w=1;if(feather){const f=feather;const dl=ox<=0?1e9:X-ox,dr=ox+ow>=W?1e9:ox+ow-X,dt=oy<=0?1e9:Y-oy,db=oy+oh>=H?1e9:oy+oh-Y;w=clamp(Math.min(dl,dr,dt,db)/f,0,1);if(w<=0)continue}
        const fx=clamp(u*o.w-.5,0,o.w-1),fy=clamp(v*o.h-.5,0,o.h-1),x0=fx|0,y0=fy|0,x1=Math.min(o.w-1,x0+1),y1=Math.min(o.h-1,y0+1),ax=fx-x0,ay=fy-y0;
        const val=(o.data[y0*o.w+x0]*(1-ax)+o.data[y0*o.w+x1]*ax)*(1-ay)+(o.data[y1*o.w+x0]*(1-ax)+o.data[y1*o.w+x1]*ax)*ay;
        const i=y*lw+x;dst[i]+=(val-dst[i])*w}}};
  const p=new Float32Array(n);
  res(await modnetRun(Mn,A.full,0,0,W,H),0,0,W,H,p,0);
  if(A.face){const f=A.face,fh=f.y1-f.y0,fwid=f.x1-f.x0;const side=Math.min(Math.max(W,H),Math.max(fh*3.2,fwid*3.6));
    const cx=(f.x0+f.x1)/2,cy=f.y0+fh*.45;const x0=Math.round(clamp(cx-side/2,0,Math.max(0,W-side))),y0=Math.round(clamp(cy-side*.45,0,Math.max(0,H-side)));
    const sw=Math.round(Math.min(side,W-x0)),sh=Math.round(Math.min(side,H-y0));
    if(sw>=64&&sh>=64&&sw*sh<W*H*.7){await pause();res(await modnetRun(Mn,A.full,x0,y0,sw,sh),x0,y0,sw,sh,p,Math.max(8,sw*.07))}}
  // الحارس: داخل الجسم المؤكد يبقى، والبعيد عن الشخص يُحذف
  const big=Math.max(lw,lh);const hard=new Float32Array(n);for(let i=0;i<n;i++)hard[i]=S[i]>.5?1:0;
  const rc=Math.max(3,Math.round(big/45)),core=box(hard,lw,lh,rc),near=box(hard,lw,lh,Math.max(6,Math.round(big/18)));
  for(let i=0;i<n;i++){if(core[i]>.999&&S[i]>.9)p[i]=Math.max(p[i],.995);p[i]*=clamp(near[i]*8,0,1)}
  return p}

/* اللون الحقيقي للأطراف شبه الشفافة (Forte & Pitié 2021): يزيل لون الخلفية القديمة من الشعر
   بدل أن يبقى هالة بلونها حول الرأس */
function estimateFg(img,alpha,W,H,big){
  const N=W*H,a=new Float32Array(N);for(let i=0;i<N;i++)a[i]=alpha[i]/255;
  const ch=[0,1,2].map(c=>{const t=new Float32Array(N);for(let i=0;i<N;i++)t[i]=img[i*4+c]/255;return t});
  let F=ch.map(t=>t.slice()),B=ch.map(t=>t.slice());
  const ia=new Float32Array(N);for(let i=0;i<N;i++)ia[i]=1-a[i];
  for(const r of [Math.max(4,Math.round(big/22)),Math.max(2,Math.round(big/330))]){
    const ba=box(a,W,H,r),bia=box(ia,W,H,r);
    const bF=F.map(f=>{const t=new Float32Array(N);for(let i=0;i<N;i++)t[i]=f[i]*a[i];const s=box(t,W,H,r);for(let i=0;i<N;i++)s[i]/=ba[i]+1e-5;return s});
    const bB=B.map(b=>{const t=new Float32Array(N);for(let i=0;i<N;i++)t[i]=b[i]*ia[i];const s=box(t,W,H,r);for(let i=0;i<N;i++)s[i]/=bia[i]+1e-5;return s});
    for(let c=0;c<3;c++){const I=ch[c],f=bF[c],b=bB[c],nf=new Float32Array(N),nb=new Float32Array(N);
      for(let i=0;i<N;i++){const al=a[i],res=I[i]-al*f[i]-(1-al)*b[i];nf[i]=clamp(f[i]+al*res,0,1);nb[i]=clamp(b[i]+(1-al)*res,0,1)}
      F[c]=nf;B[c]=nb}}
  return F}

function matteModnet(A,ld,lw,lh){
  const n=lw*lh,W=A.W,H=A.H,big=Math.max(lw,lh);const p=A.alphaLow;A.alphaLow=null;
  const Rc=new Float32Array(n),Gc=new Float32Array(n),Bc=new Float32Array(n);
  for(let i=0,j=0;i<n;i++,j+=4){Rc[i]=ld[j]/255;Gc[i]=ld[j+1]/255;Bc[i]=ld[j+2]/255}
  // الكتلة المتصلة بالوجه فقط (مع هامش يُبقي خصل الشعر القريبة)، ثم ملء الثقوب داخل الشخص
  const seed=(()=>{if(A.face){const f=A.face;return [Math.round((f.x0+f.x1)/2*lw/W),Math.round((f.y0+f.y1)/2*lh/H)]}
    let bi=0,bv=-1;for(let i=0;i<n;i++)if(p[i]>bv){bv=p[i];bi=i}return [bi%lw,(bi/lw)|0]})();
  const keep=new Uint8Array(n),q=new Int32Array(n);let qh=0,qt=0;const s0=clamp(seed[1],0,lh-1)*lw+clamp(seed[0],0,lw-1);
  if(p[s0]>.5){keep[s0]=1;q[qt++]=s0}
  while(qh<qt){const i=q[qh++],x=i%lw;const nb=[x>0?i-1:-1,x<lw-1?i+1:-1,i-lw,i+lw];for(const j of nb){if(j<0||j>=n||keep[j]||p[j]<=.5)continue;keep[j]=1;q[qt++]=j}}
  if(qt>n*.01){const kf=new Float32Array(n);for(let i=0;i<n;i++)kf[i]=keep[i];const r=Math.max(3,Math.round(big/50));const kb=box(box(kf,lw,lh,r),lw,lh,r);
    for(let i=0;i<n;i++)p[i]*=clamp(kb[i]*4,0,1)}
  {const out=new Uint8Array(n);let h0=0,t0=0;const push=i=>{if(!out[i]&&p[i]<=.5){out[i]=1;q[t0++]=i}};
    for(let x=0;x<lw;x++){push(x);push((lh-1)*lw+x)}for(let y=0;y<lh;y++){push(y*lw);push(y*lw+lw-1)}
    while(h0<t0){const i=q[h0++],x=i%lw;if(x>0)push(i-1);if(x<lw-1)push(i+1);if(i>=lw)push(i-lw);if(i+lw<n)push(i+lw)}
    for(let i=0;i<n;i++)if(!out[i]&&p[i]<=.5)p[i]=1}
  let gm=[0,0,0],gn=0;for(let i=0;i<n;i++)if(p[i]<.05){gm[0]+=ld[i*4];gm[1]+=ld[i*4+1];gm[2]+=ld[i*4+2];gn++}
  A.bgColor=gn?gm.map(v=>v/gn):[200,200,200];
  // مرشّح موجَّه ملوّن صغير: يرفع دقة القناع إلى دقة الصورة ويُلصقه بحوافها الحقيقية
  const gr=Math.max(2,Math.round(big/340));const C=guidedColor(Rc,Gc,Bc,p,lw,lh,gr,1e-3);
  const fd=A.fd.data,N=W*H;const alpha=new Uint8ClampedArray(N);
  const [x0,x1,fx]=lerpMap(W,lw),[y0m,y1m,fym]=lerpMap(H,lh);
  for(let y=0;y<H;y++){const ya=y0m[y]*lw,yb=y1m[y]*lw,wy=fym[y];
    for(let x=0;x<W;x++){const a0i=ya+x0[x],a1i=ya+x1[x],b0i=yb+x0[x],b1i=yb+x1[x],wx=fx[x];const i=y*W+x,j=i*4;
      const pv=samp(p,a0i,a1i,b0i,b1i,wx,wy);let a;
      if(pv<=.004)a=0;else if(pv>=.996)a=1;
      else{a=samp(C.aR,a0i,a1i,b0i,b1i,wx,wy)*fd[j]/255+samp(C.aG,a0i,a1i,b0i,b1i,wx,wy)*fd[j+1]/255+samp(C.aB,a0i,a1i,b0i,b1i,wx,wy)*fd[j+2]/255+samp(C.b,a0i,a1i,b0i,b1i,wx,wy);
        a=clamp(a,0,1);a=clamp(a,pv-.25,pv+.25);a=a<.03?0:a>.97?1:(a-.03)/.94}
      alpha[i]=a*255}}
  const F=estimateFg(fd,alpha,W,H,Math.max(W,H));const fg=new Uint8ClampedArray(N*4);
  for(let i=0,j=0;i<N;i++,j+=4){const al=alpha[i];if(al===255||al===0){fg[j]=fd[j];fg[j+1]=fd[j+1];fg[j+2]=fd[j+2]}else{fg[j]=F[0][i]*255;fg[j+1]=F[1][i]*255;fg[j+2]=F[2][i]*255}fg[j+3]=255}
  A.alpha=alpha;A.fg=fg;
}

/* تشغيل النموذجين مرة ثانية على مربع حول الرأس والكتفين، ودمج النتيجة في القناع بانتقال ناعم عند حواف المربع */
function headPass(A,E,M,lw,lh){
  const f=A.face,W=A.W,H=A.H;const fh=f.y1-f.y0,fwid=f.x1-f.x0;
  const side=Math.min(Math.max(W,H),Math.max(fh*2.9,fwid*3.2));
  const cx=(f.x0+f.x1)/2,cy=f.y0+fh*.42;
  let x0=Math.round(clamp(cx-side/2,0,Math.max(0,W-side))),y0=Math.round(clamp(cy-side*.48,0,Math.max(0,H-side)));
  const sw=Math.round(Math.min(side,W-x0)),sh=Math.round(Math.min(side,H-y0));
  if(sw<64||sh<64||sw*sh>W*H*.8)return; // الرأس يملأ الصورة أصلاً: لا فائدة
  const k=Math.min(1,768/Math.max(sw,sh));const c=document.createElement('canvas');c.width=Math.round(sw*k);c.height=Math.round(sh*k);
  const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(A.full,x0,y0,sw,sh,0,0,c.width,c.height);
  const {p,hh}=segPerson(E,c);if(!p)return;
  const sx=lw/W,sy=lh/H;const lx0=x0*sx,ly0=y0*sy,lx1=(x0+sw)*sx,ly1=(y0+sh)*sy;const fe=Math.max(4,(lx1-lx0)*.08);
  const atC=(arr,cw,chh,u,v)=>{const x=clamp(Math.round(u*cw-.5),0,cw-1),y=clamp(Math.round(v*chh-.5),0,chh-1);return arr[y*cw+x]};
  const HL=A.hairLow&&A.hairLow.data;
  for(let y=Math.max(0,Math.floor(ly0));y<Math.min(lh,Math.ceil(ly1));y++)for(let x=Math.max(0,Math.floor(lx0));x<Math.min(lw,Math.ceil(lx1));x++){
    const u=(x+.5-lx0)/(lx1-lx0),v=(y+.5-ly0)/(ly1-ly0);if(u<0||v<0||u>1||v>1)continue;
    // وزن الدمج: كامل في الداخل، وينخفض قرب حواف المربع إلا إن كانت الحافة حافة الصورة نفسها
    const dl=x0<=0?1e9:x-lx0,dr=x0+sw>=W?1e9:lx1-x,dt=y0<=0?1e9:y-ly0,db=y0+sh>=H?1e9:ly1-y;
    const w=clamp(Math.min(dl,dr,dt,db)/fe,0,1);if(w<=0)continue;const i=y*lw+x;
    M[i]+=(atC(p.data,p.w,p.h,u,v)-M[i])*w;
    if(HL&&hh)HL[i]+=(atC(hh.data,hh.w,hh.h,u,v)-HL[i])*w;
  }
}

/* مرشّح موجَّه بالألوان الثلاثة (He وآخرون): يلتصق القناع بحواف الألوان لا بالإضاءة وحدها */
function guidedColor(Rc,Gc,Bc,p,w,h,r,eps){
  const n=w*h,bx=a=>box(a,w,h,r),mul=(a,b)=>{const t=new Float32Array(n);for(let i=0;i<n;i++)t[i]=a[i]*b[i];return t};
  const mR=bx(Rc),mG=bx(Gc),mB=bx(Bc),mP=bx(p);
  const pR=bx(mul(Rc,p)),pG=bx(mul(Gc,p)),pB=bx(mul(Bc,p));
  const rr=bx(mul(Rc,Rc)),rg=bx(mul(Rc,Gc)),rb=bx(mul(Rc,Bc)),gg=bx(mul(Gc,Gc)),gb=bx(mul(Gc,Bc)),bb=bx(mul(Bc,Bc));
  const aR=new Float32Array(n),aG=new Float32Array(n),aB=new Float32Array(n),b=new Float32Array(n);
  for(let i=0;i<n;i++){
    const s11=rr[i]-mR[i]*mR[i]+eps,s12=rg[i]-mR[i]*mG[i],s13=rb[i]-mR[i]*mB[i],s22=gg[i]-mG[i]*mG[i]+eps,s23=gb[i]-mG[i]*mB[i],s33=bb[i]-mB[i]*mB[i]+eps;
    const c1=pR[i]-mR[i]*mP[i],c2=pG[i]-mG[i]*mP[i],c3=pB[i]-mB[i]*mP[i];
    const i11=s22*s33-s23*s23,i12=s13*s23-s12*s33,i13=s12*s23-s13*s22,i22=s11*s33-s13*s13,i23=s13*s12-s11*s23,i33=s11*s22-s12*s12;
    const det=s11*i11+s12*i12+s13*i13;const d=det>1e-12?1/det:0;
    const a1=(i11*c1+i12*c2+i13*c3)*d,a2=(i12*c1+i22*c2+i23*c3)*d,a3=(i13*c1+i23*c2+i33*c3)*d;
    aR[i]=a1;aG[i]=a2;aB[i]=a3;b[i]=mP[i]-a1*mR[i]-a2*mG[i]-a3*mB[i]}
  return {aR:bx(aR),aG:bx(aG),aB:bx(aB),b:bx(b)}}

function matte(A,M,ld,lw,lh){
  const n=lw*lh,W=A.W,H=A.H,big=Math.max(lw,lh);
  const Rc=new Float32Array(n),Gc=new Float32Array(n),Bc=new Float32Array(n);
  for(let i=0,j=0;i<n;i++,j+=4){Rc[i]=ld[j]/255;Gc[i]=ld[j+1]/255;Bc[i]=ld[j+2]/255}
  const p=new Float32Array(n);for(let i=0;i<n;i++)p[i]=clamp(M[i],0,1);
  // 1) إبقاء الكتلة المتصلة بالوجه فقط (يحذف بقعاً معزولة في الخلفية)
  const seed=(()=>{if(A.face){const f=A.face;return [Math.round((f.x0+f.x1)/2*lw/W),Math.round((f.y0+f.y1)/2*lh/H)]}
    let bi=0,bv=-1;for(let i=0;i<n;i++)if(p[i]>bv){bv=p[i];bi=i}return [bi%lw,(bi/lw)|0]})();
  const keep=new Uint8Array(n),q=new Int32Array(n);let qh=0,qt=0;const s0=clamp(seed[1],0,lh-1)*lw+clamp(seed[0],0,lw-1);
  if(p[s0]>.5){keep[s0]=1;q[qt++]=s0}
  while(qh<qt){const i=q[qh++],x=i%lw;const nb=[x>0?i-1:-1,x<lw-1?i+1:-1,i-lw,i+lw];for(const j of nb){if(j<0||j>=n||keep[j]||p[j]<=.5)continue;keep[j]=1;q[qt++]=j}}
  if(qt>n*.01){const kf=new Float32Array(n);for(let i=0;i<n;i++)kf[i]=keep[i];const r=Math.max(3,Math.round(big/60));const kb=box(box(kf,lw,lh,r),lw,lh,r);
    for(let i=0;i<n;i++)p[i]*=clamp(kb[i]*4,0,1)}
  // ملء الثقوب: كل ما لا تصل إليه الخلفية من أطراف الصورة جزء من الشخص (دبوس على السترة، زر، نظارة…)
  {const out=new Uint8Array(n);let h0=0,t0=0;const push=i=>{if(!out[i]&&p[i]<=.5){out[i]=1;q[t0++]=i}};
    for(let x=0;x<lw;x++){push(x);push((lh-1)*lw+x)}for(let y=0;y<lh;y++){push(y*lw);push(y*lw+lw-1)}
    while(h0<t0){const i=q[h0++],x=i%lw;if(x>0)push(i-1);if(x<lw-1)push(i+1);if(i>=lw)push(i-lw);if(i+lw<n)push(i+lw)}
    for(let i=0;i<n;i++)if(!out[i]&&p[i]<=.5)p[i]=1}
  // 2) خريطة ثلاثية: شخص مؤكد، خلفية مؤكدة، وشريط ضيق مجهول عند الحدّ فقط (أعرض حول الشعر)
  const hard=new Float32Array(n);for(let i=0;i<n;i++)hard[i]=p[i]>.5?1:0;
  const r1=Math.max(3,Math.round(big/120)),r2=r1*2;
  const near1=box(hard,lw,lh,r1),near2=box(hard,lw,lh,r2);const HL=A.hairLow&&A.hairLow.data;
  const tri=new Uint8Array(n); // 0 خلفية، 1 مجهول، 2 شخص
  for(let i=0;i<n;i++){const hairy=HL&&HL[i]>.35;const v=hairy?near2[i]:near1[i];tri[i]=v>=.999?2:v<=.001?0:1}
  // 3) لون الشخص ولون الخلفية القريبَين من كل نقطة في الشريط
  const R=r2*2;const fgW=new Float32Array(n),bgW=new Float32Array(n);
  for(let i=0;i<n;i++){fgW[i]=tri[i]===2?1:0;bgW[i]=tri[i]===0?1:0}
  const local=(wt,rad)=>{const sw=box(wt,lw,lh,rad);return [Rc,Gc,Bc].map(ch=>{const t=new Float32Array(n);for(let i=0;i<n;i++)t[i]=ch[i]*wt[i];const s=box(t,lw,lh,rad);for(let i=0;i<n;i++)s[i]=sw[i]>1e-4?s[i]/sw[i]:-1;return s})};
  const F=local(fgW,R),B=local(bgW,R),B2=local(bgW,R*4);
  // تباين الخلفية المحلي: خلفية مزدحمة (نافذة، أغصان، أثاث) لا يُوثق فيها باللون
  const lum=new Float32Array(n);for(let i=0;i<n;i++)lum[i]=(.299*Rc[i]+.587*Gc[i]+.114*Bc[i])*bgW[i];
  const bsw=box(bgW,lw,lh,R),bm=box(lum,lw,lh,R);for(let i=0;i<n;i++)lum[i]=lum[i]*lum[i]/(bgW[i]||1);const bm2=box(lum,lw,lh,R);
  const bstd=new Float32Array(n);for(let i=0;i<n;i++){if(bsw[i]<1e-3)continue;const m=bm[i]/bsw[i];bstd[i]=Math.sqrt(Math.max(0,bm2[i]/bsw[i]-m*m))}
  let gm=[0,0,0],gn=0;for(let i=0;i<n;i++)if(tri[i]===0){gm[0]+=Rc[i];gm[1]+=Gc[i];gm[2]+=Bc[i];gn++}
  gm=gn?gm.map(v=>v/gn):[.8,.8,.8];A.bgColor=gm.map(v=>v*255);
  for(let c=0;c<3;c++)for(let i=0;i<n;i++)if(B[c][i]<0)B[c][i]=B2[c][i]>=0?B2[c][i]:gm[c];
  const ps=box(p,lw,lh,Math.max(1,r1>>1));
  const a0=new Float32Array(n);
  for(let i=0;i<n;i++){if(tri[i]!==1){a0[i]=tri[i]===2?1:0;continue}
    if(F[0][i]<0){a0[i]=ps[i];continue}
    const dR=F[0][i]-B[0][i],dG=F[1][i]-B[1][i],dB=F[2][i]-B[2][i],L2=dR*dR+dG*dG+dB*dB;
    const ac=clamp(((Rc[i]-B[0][i])*dR+(Gc[i]-B[1][i])*dG+(Bc[i]-B[2][i])*dB)/(L2+1e-6),0,1);
    // ثقة اللون: إذا تشابه لون الشخص والخلفية نعتمد على النموذج بدل اللون
    const hairy=HL&&HL[i]>.3;
    const w=clamp((Math.sqrt(L2)-.06)/.15,0,1)*clamp(1-(bstd[i]-.04)/.1,0,1);
    // حيث لا يُوثق باللون نجعل حدّ النموذج حاداً بدل شريط شبه شفاف تظهر منه بقايا الخلفية
    const pr=clamp((ps[i]-.5)*3+.5,0,1);let a=w*ac+(1-w)*pr;
    // بعيداً عن الشعر لا نسمح للّون بأن يبتعد كثيراً عن حدّ النموذج
    const dv=hairy?.6:.25;a0[i]=clamp(a,ps[i]-dv,ps[i]+dv)}
  // 4) مرشّح موجَّه ملوّن بنصف قطر صغير لالتصاق الحافة، ثم تطبيقه بالدقة الكاملة
  const gr=Math.max(2,Math.round(big/256));
  const C=guidedColor(Rc,Gc,Bc,a0,lw,lh,gr,2e-4);
  // حدّ أقصى لامتداد القناع: الشريط والشخص فقط (مع هامش صغير)، فلا تظهر بقايا بعيدة في الخلفية
  const lim=new Float32Array(n);for(let i=0;i<n;i++)lim[i]=tri[i]===0?0:1;const limB=box(lim,lw,lh,Math.max(1,gr));
  const fd=A.fd.data,N=W*H;const alpha=new Uint8ClampedArray(N);const fg=new Uint8ClampedArray(N*4);
  const [x0,x1,fx]=lerpMap(W,lw),[y0m,y1m,fym]=lerpMap(H,lh);
  for(let y=0;y<H;y++){const ya=y0m[y]*lw,yb=y1m[y]*lw,wy=fym[y];
    for(let x=0;x<W;x++){const a0i=ya+x0[x],a1i=ya+x1[x],b0i=yb+x0[x],b1i=yb+x1[x],wx=fx[x];
      const i=y*W+x,j=i*4;const R0=fd[j],G0=fd[j+1],B0=fd[j+2];fg[j+3]=255;
      const L=samp(limB,a0i,a1i,b0i,b1i,wx,wy);
      let a=0;if(L>0){a=samp(C.aR,a0i,a1i,b0i,b1i,wx,wy)*R0/255+samp(C.aG,a0i,a1i,b0i,b1i,wx,wy)*G0/255+samp(C.aB,a0i,a1i,b0i,b1i,wx,wy)*B0/255+samp(C.b,a0i,a1i,b0i,b1i,wx,wy);
        a=clamp(a,0,1)*clamp(L*2,0,1);a=a<.05?0:a>.95?1:(a-.05)/.9}
      alpha[i]=a*255;
      if(a>=.985||a<=.01){fg[j]=R0;fg[j+1]=G0;fg[j+2]=B0;continue}
      // إزالة لون الخلفية القديمة من الأطراف شبه الشفافة
      const ia=1/(a>.12?a:.12),na=1-a;
      fg[j]=(R0-na*255*samp(B[0],a0i,a1i,b0i,b1i,wx,wy))*ia;fg[j+1]=(G0-na*255*samp(B[1],a0i,a1i,b0i,b1i,wx,wy))*ia;fg[j+2]=(B0-na*255*samp(B[2],a0i,a1i,b0i,b1i,wx,wy))*ia;
    }}
  A.alpha=alpha;A.fg=fg;
}

function measureFace(A){
  const f=A.face,P=f.pts,W=A.W,H=A.H;
  const avg=ids=>{let x=0,y=0;ids.forEach(i=>{x+=P[i][0];y+=P[i][1]});return [x/ids.length,y/ids.length]};
  let eL=P[468]&&P[473]?P[468]:avg(EYE_R),eR=P[468]&&P[473]?P[473]:avg(EYE_L);if(eL[0]>eR[0])[eL,eR]=[eR,eL];
  const th=Math.atan2(eR[1]-eL[1],eR[0]-eL[0]);const u=[Math.cos(th),Math.sin(th)],v=[-u[1],u[0]];
  const E=[(eL[0]+eR[0])/2,(eL[1]+eR[1])/2],C=P[152];const cheekL=P[234],cheekR=P[454];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
  const eyeChin=dot(sub(C,E),v);
  // قمة الرأس: نصعد من بين العينين عكس محور الوجه حتى ينتهي القناع (يشمل الشعر وغطاء الرأس)
  let crownT=dot(sub(E,P[10]),v)*1.25+eyeChin*.15; // تقدير احتياطي إن لم يتوفر قناع
  if(A.alpha){const at=(x,y)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return 0;return A.alpha[y*W+x]/255};
    const step=Math.max(1,eyeChin/80);let last=0,miss=0;const fc=[(cheekL[0]+cheekR[0])/2,(cheekL[1]+cheekR[1])/2];const base=[E[0]+(fc[0]-E[0])*.3,E[1]];
    for(let t=0;t<eyeChin*4;t+=step){let hit=false;for(const o of [-.12,0,.12]){const x=base[0]-v[0]*t+u[0]*o*eyeChin,y=base[1]-v[1]*t+u[1]*o*eyeChin;if(at(x,y)>.5){hit=true;break}}
      if(hit){last=t;miss=0}else if(++miss>3)break}
    if(last>0)crownT=last+step*.5;const cp=[base[0]-v[0]*crownT,base[1]-v[1]*crownT];A.crownTouches=cp[1]<3||cp[0]<3||cp[0]>W-3}
  const fw=Math.hypot(cheekR[0]-cheekL[0],cheekR[1]-cheekL[1]);
  A.geo={th,u,v,E,C,eL,eR,crownT,eyeChin,head:eyeChin+crownT,fw,fc:[(cheekL[0]+cheekR[0])/2,(cheekL[1]+cheekR[1])/2]};
  // وضعية الرأس من النِّسب بين النقاط
  const nose=P[1];const r=(dot(sub(nose,cheekL),u))/Math.max(1,dot(sub(cheekR,cheekL),u));A.yaw=r-.5;
  A.pitch=dot(sub(nose,E),v)/Math.max(1,eyeChin);
  // الحدة والإضاءة على الوجه
  const fd=A.fd.data;const bx0=Math.max(0,Math.floor(f.x0)),bx1=Math.min(W-1,Math.ceil(f.x1)),by0=Math.max(0,Math.floor(f.y0)),by1=Math.min(H-1,Math.ceil(f.y1));
  const lum=(x,y)=>{const j=(y*W+x)*4;return .299*fd[j]+.587*fd[j+1]+.114*fd[j+2]};
  const stepS=Math.max(1,Math.round((bx1-bx0)/220));let sum=0,sq=0,cnt=0;
  for(let y=by0+stepS;y<by1-stepS;y+=stepS)for(let x=bx0+stepS;x<bx1-stepS;x+=stepS){const l=4*lum(x,y)-lum(x-stepS,y)-lum(x+stepS,y)-lum(x,y-stepS)-lum(x,y+stepS);sum+=l;sq+=l*l;cnt++}
  A.sharp=cnt?(sq/cnt-(sum/cnt)**2):0;
  const patch=(c,rad)=>{let s=0,k=0;const R=Math.max(2,Math.round(rad));for(let y=Math.round(c[1])-R;y<=c[1]+R;y+=2)for(let x=Math.round(c[0])-R;x<=c[0]+R;x+=2){if(x<0||y<0||x>=W||y>=H)continue;s+=lum(x,y);k++}return k?s/k:0};
  const cL=(patch(P[50],fw*.08)+patch(P[123],fw*.06))/2,cR=(patch(P[280],fw*.08)+patch(P[352],fw*.06))/2,fh=patch(P[151],fw*.06);A.light={cL,cR,mean:(cL+cR+fh)/3};
  A.multi=A.faces.length>1;
  // الرقبة والكتفان لوضع البدلة: من نِسب الوجه (الشعر الطويل يُفسد القياس من القناع)
  let nW=fw*.74,sW=fw*3.05;
  if(A.alpha){const at=(x,y)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return 0;return A.alpha[y*W+x]>127?1:0};
    const wAt=t=>{const px=C[0]+v[0]*t,py=C[1]+v[1]*t;let l=0,r=0;const s=Math.max(1,fw/120);for(;l<fw;l+=s)if(!at(px-u[0]*l,py-u[1]*l))break;for(;r<fw;r+=s)if(!at(px+u[0]*r,py+u[1]*r))break;return l+r};
    let m=1e9;for(let t=eyeChin*.15;t<eyeChin*.55;t+=eyeChin/30)m=Math.min(m,wAt(t));if(m>fw*.5&&m<fw*.9)nW=m}
  A.neck={o:[C[0]+v[0]*eyeChin*.56,C[1]+v[1]*eyeChin*.56],nW,sW};
}

/* ---------- الطبقة (الشخص بعد التحسين) ----------
   التحسين كما في تطبيقات التحرير الاحترافية: التعريض وتوازن الأبيض في الضوء الخطي (لا جمع ثابت يحرق البياض)،
   والظلال والإضاءات العالية محلياً من إضاءة المنطقة المحيطة، ومنحنى تباين S يحفظ الأسود والأبيض،
   وحيوية تحمي الألوان المشبعة، وحدّة بقناع غير حاد على الإضاءة بعتبة تتجنب تضخيم التشويش. */
const SRGB2LIN=new Float32Array(256);for(let v=0;v<256;v++){const c=v/255;SRGB2LIN[v]=c<=.04045?c/12.92:((c+.055)/1.055)**2.4}
const LIN2SRGB=new Float32Array(4097);for(let i=0;i<=4096;i++){const c=i/4096;LIN2SRGB[i]=(c<=.0031308?c*12.92:1.055*c**(1/2.4)-.055)}
const toSrgb=x=>x<=0?0:x>=1?1:LIN2SRGB[(x*4096)|0];
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function toneCache(A){if(A.tone)return A.tone;
  const W=A.W,H=A.H,fd=A.fd.data,N=W*H;
  // إضاءة المنطقة (للظلال والإضاءات العالية): بدقة منخفضة ثم تنعيم واسع
  const k=Math.min(1,256/Math.max(W,H)),lw=Math.max(8,Math.round(W*k)),lh=Math.max(8,Math.round(H*k));
  const base=new Float32Array(lw*lh);for(let y=0;y<lh;y++)for(let x=0;x<lw;x++){const X=Math.min(W-1,Math.floor((x+.5)/k)),Y=Math.min(H-1,Math.floor((y+.5)/k)),j=(Y*W+X)*4;
    base[y*lw+x]=.2126*SRGB2LIN[fd[j]]+.7152*SRGB2LIN[fd[j+1]]+.0722*SRGB2LIN[fd[j+2]]}
  const r=Math.max(2,Math.round(Math.max(lw,lh)/28));const lb=box(box(base,lw,lh,r),lw,lh,r);
  // تفاصيل الإضاءة الدقيقة (للحدة): الفرق بين الإضاءة ونسخة منعّمة منها
  const L=new Float32Array(N);for(let i=0,j=0;i<N;i++,j+=4)L[i]=(.299*fd[j]+.587*fd[j+1]+.114*fd[j+2])/255;
  const rs=Math.max(1,Math.round(Math.max(W,H)/1100));const bl=box(box(L,W,H,rs),W,H,rs);
  const det=new Float32Array(N);for(let i=0;i<N;i++)det[i]=L[i]-bl[i];
  return A.tone={lb,lw,lh,det}}
function applyTone(A,out,b,alphaOf){
  const W=A.W,H=A.H,N=W*H;const T=toneCache(A);
  const ev=(b.bright||0)/100*1.5,g=2**ev;const t=(b.warm||0)/100,ti=(b.tint||0)/100;
  const gR=g*(1+.32*t)*(1+.1*ti),gG=g*(1-.2*ti),gB=g*(1-.32*t)*(1+.1*ti);
  const sh=(b.sh||0)/100,hl=(b.hl||0)/100,kc=(b.contrast||0)/100*.85,sat=(b.sat||0)/100,ks=(b.sharp||0)/100*2.2;
  // منحنى التباين S بجدول
  const CL=new Float32Array(1025);for(let i=0;i<=1024;i++){const x=i/1024;CL[i]=clamp(x-kc*Math.sin(2*Math.PI*x)/(2*Math.PI),0,1)}
  const roll=x=>x<=.8?x:.8+.2*(1-Math.exp(-(x-.8)/.2)); // سقف ناعم بدل احتراق البياض
  const [x0,x1,fx]=lerpMap(W,T.lw),[y0m,y1m,fym]=lerpMap(H,T.lh);const lb=T.lb,det=T.det,lw=T.lw;
  const local=sh!==0||hl!==0;
  for(let y=0;y<H;y++){const ya=y0m[y]*lw,yb=y1m[y]*lw,wy=fym[y];
    for(let x=0;x<W;x++){const i=y*W+x,j=i*4;if(alphaOf&&out[j+3]===0)continue;
      let r=SRGB2LIN[out[j]]*gR,gg=SRGB2LIN[out[j+1]]*gG,bb=SRGB2LIN[out[j+2]]*gB;
      if(local){const Lb=samp(lb,ya+x0[x],ya+x1[x],yb+x0[x],yb+x1[x],fx[x],wy)*g;let f=1;
        if(sh)f*=1+sh*(sh>0?1.4:.6)*(1-sstep(0,.32,Lb));
        if(hl)f*=1+hl*(hl<0?.55:.3)*sstep(.18,.9,Lb);
        r*=f;gg*=f;bb*=f}
      r=toSrgb(roll(r));gg=toSrgb(roll(gg));bb=toSrgb(roll(bb));
      if(kc){r=CL[(r*1024)|0];gg=CL[(gg*1024)|0];bb=CL[(bb*1024)|0]}
      if(sat){const l=.299*r+.587*gg+.114*bb,mx=Math.max(r,gg,bb),mn=Math.min(r,gg,bb),cs=mx>0?(mx-mn)/mx:0;
        const skin=r>gg&&gg>bb?.45:1;const f=sat>0?1+sat*(1-cs)*.9*skin:1+sat;r=l+(r-l)*f;gg=l+(gg-l)*f;bb=l+(bb-l)*f}
      if(ks){let d=det[i];const th=.008;d=d>th?d-th:d<-th?d+th:0;const a=d*ks;r+=a;gg+=a;bb+=a}
      out[j]=r*255;out[j+1]=gg*255;out[j+2]=bb*255}}}
function buildLayer(A,st,layer){
  const W=A.W,H=A.H,N=W*H;const src=A.fd.data;
  const out=new Uint8ClampedArray(N*4);
  const useMatte=A.hasMatte&&!st.keepBg;
  if(useMatte){out.set(A.fg);for(let i=0;i<N;i++)out[i*4+3]=A.alpha[i]}else out.set(src);
  const b=st.beauty;
  if(A.face&&(b.smooth>0||b.light>0||b.even>0))beautify(A,out,b);
  if(b.bright||b.contrast||b.warm||b.tint||b.sat||b.sh||b.hl||b.sharp)applyTone(A,out,b,useMatte);
  if(layer.width!==W||layer.height!==H){layer.width=W;layer.height=H}
  layer.getContext('2d').putImageData(new ImageData(out,W,H),0,0);
}
/* تحسين تلقائي: يحسب القيم من الصورة نفسها (كزر «تلقائي» في برامج التحرير) ثم يتركها قابلة للتعديل */
function autoTone(A){
  const W=A.W,H=A.H,fd=A.fd.data,al=A.alpha,N=W*H;const step=Math.max(1,Math.round(Math.sqrt(N/250000)));
  const hist=new Float32Array(256);let cnt=0,nr=0,ng=0,nb=0,nn=0;
  for(let y=0;y<H;y+=step)for(let x=0;x<W;x+=step){const i=y*W+x,j=i*4;const R=fd[j],G=fd[j+1],B=fd[j+2];const l=.299*R+.587*G+.114*B;
    const mx=Math.max(R,G,B),mn=Math.min(R,G,B);if(mx>90&&mx<250&&(mx-mn)/mx<.18){nr+=R;ng+=G;nb+=B;nn++}
    if(!al||al[i]>200){hist[Math.round(l)]++;cnt++}}
  const pct=q=>{let s=0;for(let v=0;v<256;v++){s+=hist[v];if(s>=cnt*q)return v/255}return 1};
  const p2=pct(.02),p25=pct(.25),p98=pct(.98),p995=pct(.995);
  const o={};
  // التعريض: أفتح نقطة مهمة في الشخص (بياض العين، القميص) قرب الأبيض دون أن تحترق
  let ev=Math.log2(SRGB2LIN[Math.round(.93*255)]/Math.max(1e-3,SRGB2LIN[Math.round(p98*255)]));
  if(A.light&&A.light.mean<95)ev=Math.max(ev,.35);ev=clamp(ev,-.6,1);o.bright=Math.round(ev/1.5*100*.8);
  o.sh=p25<.22?Math.round(clamp((.22-p25)*220,0,45)):0;
  o.hl=p995>.985?-25:0;
  o.contrast=p98-p2<.72?12:p98-p2>.95?-6:4;
  // توازن الأبيض من الأسطح الرمادية/البيضاء في الصورة
  if(nn>200){const r=nr/nn,g=ng/nn,b2=nb/nn,avg=(r+b2)/2;
    o.warm=Math.round(clamp((b2-r)/(.32*(r+b2))*100*.6,-35,35));o.tint=Math.round(clamp((g-avg)/(.2*g+.1*avg)*100*.6,-30,30))}else{o.warm=0;o.tint=0}
  o.sat=8;o.sharp=35;
  if(A.light){const {cL,cR}=A.light;if(Math.abs(cL-cR)/Math.max(1,(cL+cR)/2)>.18)o.even=60}
  return o}
function skinMask(A,bx,by,bw,bh){
  const c=document.createElement('canvas');c.width=bw;c.height=bh;const g=c.getContext('2d',{willReadFrequently:true});const P=A.face.pts;
  const poly=ids=>{g.beginPath();ids.forEach((i,k)=>{const x=P[i][0]-bx,y=P[i][1]-by;k?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.fill()};
  g.fillStyle='#fff';poly(OVAL);g.globalCompositeOperation='destination-out';
  const grow=(ids,k)=>{const cx=ids.reduce((s,i)=>s+P[i][0],0)/ids.length,cy=ids.reduce((s,i)=>s+P[i][1],0)/ids.length;
    g.beginPath();ids.forEach((i,n)=>{const x=cx+(P[i][0]-cx)*k-bx,y=cy+(P[i][1]-cy)*k-by;n?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.fill()};
  grow(EYE_L,1.5);grow(EYE_R,1.5);grow(BROW_L,1.25);grow(BROW_R,1.25);grow(LIPS,1.15);
  const d=g.getImageData(0,0,bw,bh).data;const m=new Float32Array(bw*bh);for(let i=0;i<m.length;i++)m[i]=d[i*4+3]/255;
  const r=Math.max(2,Math.round(A.geo.fw/40));return box(box(m,bw,bh,r),bw,bh,r)}
function beautify(A,out,b){
  const W=A.W,f=A.face,fw=A.geo.fw;
  const pad=fw*.25;const bx=Math.max(0,Math.floor(f.x0-pad)),by=Math.max(0,Math.floor(f.y0-pad)),bx1=Math.min(W,Math.ceil(f.x1+pad)),by1=Math.min(A.H,Math.ceil(f.y1+pad));
  const bw=bx1-bx,bh=by1-by,n=bw*bh;if(bw<8||bh<8)return;
  const mask=skinMask(A,bx,by,bw,bh);
  const ch=[0,1,2].map(c=>{const a=new Float32Array(n);for(let y=0;y<bh;y++)for(let x=0;x<bw;x++)a[y*bw+x]=out[((by+y)*W+bx+x)*4+c]/255;return a});
  if(b.smooth>0){const r=Math.max(2,Math.round(fw/45)),eps=(.006+.03*b.smooth/100)**2*4;
    for(const a of ch){const {A:CA,B:CB}=guidedCoef(a,a,bw,bh,r,eps);const k=b.smooth/100*.9;for(let i=0;i<n;i++){const s=CA[i]*a[i]+CB[i];a[i]+=(s-a[i])*k*mask[i]}}}
  const wide=box(box(mask,bw,bh,Math.round(fw/10)),bw,bh,Math.round(fw/10));
  if(b.even>0&&A.light){const {cL,cR}=A.light;const tgt=(cL+cR)/2;const gL=clamp(tgt/Math.max(20,cL),.75,1.45),gR=clamp(tgt/Math.max(20,cR),.75,1.45);
    const xa=f.x0-bx,xb=f.x1-bx,k=b.even/100;
    // cheek indices 50 (يمين الصورة/يسارها حسب الاتجاه) — نحدد أي خد على اليسار
    const leftIsL=A.face.pts[50][0]<A.face.pts[280][0];const g0=leftIsL?gL:gR,g1=leftIsL?gR:gL;
    for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){const t=clamp((x-xa)/Math.max(1,xb-xa),0,1);const g=1+((g0+(g1-g0)*t)-1)*k*clamp(wide[y*bw+x]*1.6,0,1);const i=y*bw+x;ch[0][i]*=g;ch[1][i]*=g;ch[2][i]*=g}}
  if(b.light>0){const k=b.light/100*.35;for(let i=0;i<n;i++){const m=clamp(wide[i]*1.5,0,1)*k;for(const a of ch)a[i]+=(1-a[i])*m*(1-a[i]*.3)}}
  for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){const i=y*bw+x,j=((by+y)*W+bx+x)*4;out[j]=ch[0][i]*255;out[j+1]=ch[1][i]*255;out[j+2]=ch[2][i]*255}
}

/* ---------- الملابس من صور حقيقية ----------
   قالب الملابس يُقتطع من صورة حقيقية لشخص يرتدي بدلة: يُحذف الرأس، وتُحذف بشرة الرقبة بمطابقة لون البشرة،
   ويُحفظ موضع قاعدة الرقبة وعرض الوجه. عند التركيب يُطابَق موضع الرقبة ويُكبَّر حسب نسبة عرض الوجهين،
   ويُخفى جسم الشخص الأصلي تحت خط الياقة حتى لا تظهر ملابسه القديمة من الأطراف. */
const OUT_DB={db:null,async open(){if(this.db)return this.db;this.db=await new Promise(res=>{try{const r=indexedDB.open('waraqa-outfits',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('o',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>res(null)}catch(e){res(null)}});return this.db},
  async all(){const d=await this.open();if(!d)return [];return new Promise(res=>{try{const q=d.transaction('o').objectStore('o').getAll();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>res([])}catch(e){res([])}})},
  async put(o){const d=await this.open();if(!d)return false;return new Promise(res=>{try{const t=d.transaction('o','readwrite');t.objectStore('o').put(o);t.oncomplete=()=>res(true);t.onerror=()=>res(false)}catch(e){res(false)}})},
  async del(id){const d=await this.open();if(!d)return;return new Promise(res=>{try{const t=d.transaction('o','readwrite');t.objectStore('o').delete(id);t.oncomplete=()=>res();t.onerror=()=>res()}catch(e){res()}})}};
const outfits=new Map(); // id -> {rec, img}
let outfitsLoaded=null;
function loadOutfits(){if(!outfitsLoaded)outfitsLoaded=(async()=>{
  // قوالب مرفقة مع التطبيق (اختيارية): studio/outfits/index.json
  if(!globalThis.__WARAQA_EMBED&&BASE){try{const r=await fetch(new URL('outfits/index.json',BASE));if(r.ok){for(const o of await r.json()){o.builtin=true;o.src=new URL('outfits/'+o.file,BASE).href;await addOutfit(o)}}}catch(e){}}
  for(const o of await OUT_DB.all())await addOutfit(o)})();return outfitsLoaded}
async function addOutfit(rec){try{const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=rec.src});outfits.set(rec.id,{rec,img})}catch(e){}}
function makeOutfit(A){
  const G=A.geo,W=A.W,H=A.H,{u,v,C,eyeChin,fw}=G,P=A.face.pts,fd=A.fd.data,al=A.alpha,fg=A.fg;
  const cr=(r,g,b)=>128+.5*r-.4187*g-.0813*b,cb=(r,g,b)=>128-.1687*r-.3313*g+.5*b;
  let mCr=0,mCb=0,n=0;const R=Math.max(2,Math.round(fw*.035));
  for(const k of [50,280,101,330,205,425,18,200]){const p=P[k];for(let y=Math.round(p[1])-R;y<=p[1]+R;y+=2)for(let x=Math.round(p[0])-R;x<=p[0]+R;x+=2){if(x<0||y<0||x>=W||y>=H)continue;const j=(y*W+x)*4;mCr+=cr(fd[j],fd[j+1],fd[j+2]);mCb+=cb(fd[j],fd[j+1],fd[j+2]);n++}}
  mCr/=n||1;mCb/=n||1;
  const top=eyeChin*.1,cutT=eyeChin*.5,band=eyeChin*.25;
  // حدود القالب
  let x0=W,x1=0,y0=H,y1=0;
  for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const i=y*W+x;if(al[i]<40)continue;const t=(x-C[0])*v[0]+(y-C[1])*v[1];if(t<top)continue;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<=x0||y1<=y0)return null;
  x0=Math.max(0,x0-2);y0=Math.max(0,y0-2);x1=Math.min(W-1,x1+2);y1=Math.min(H-1,y1+2);
  const bw=x1-x0+1,bh=y1-y0+1;const out=new ImageData(bw,bh),o=out.data;
  const HL=A.hairLow,hairAt=(X,Y)=>{if(!HL)return 0;const x=clamp(Math.floor(X*HL.w/W),0,HL.w-1),y=clamp(Math.floor(Y*HL.h/H),0,HL.h-1);return HL.data[y*HL.w+x]};
  for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){const X=x0+x,Y=y0+y,i=Y*W+X,j=i*4,k=(y*bw+x)*4;let a=al[i]/255;
    const t=(X-C[0])*v[0]+(Y-C[1])*v[1];
    if(a>0)a*=1-clamp((hairAt(X,Y)-.35)/.3,0,1);
    if(t<top)a*=clamp((t-top*.6)/(top*.4),0,1);
    else if(t<cutT+band&&a>0){const d=Math.hypot(cr(fd[j],fd[j+1],fd[j+2])-mCr,cb(fd[j],fd[j+1],fd[j+2])-mCb);const skin=clamp((26-d)/10,0,1);
      const reach=t<cutT?1:1-(t-cutT)/band;a*=1-skin*reach}
    o[k]=fg[j];o[k+1]=fg[j+1];o[k+2]=fg[j+2];o[k+3]=a*255}
  let c=document.createElement('canvas');c.width=bw;c.height=bh;c.getContext('2d').putImageData(out,0,0);
  let sc=Math.min(1,1400/Math.max(bw,bh));if(sc<1){const d=document.createElement('canvas');d.width=Math.round(bw*sc);d.height=Math.round(bh*sc);const g=d.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,d.width,d.height);c=d}
  const N=[(C[0]+v[0]*cutT-x0)*sc,(C[1]+v[1]*cutT-y0)*sc];
  return {src:c.toDataURL('image/png'),w:c.width,h:c.height,N,fw:fw*sc,eyeChin:eyeChin*sc,th:G.th}
}
function outfitPlace(A,st){const o=outfits.get(st.suit.id);if(!o||!A.geo)return null;const G=A.geo;
  const N=[G.C[0]+G.v[0]*G.eyeChin*(.5+(st.suit.dy+(o.rec.dy0||0))*.35)+G.u[0]*st.suit.dx*G.fw*.3,G.C[1]+G.v[1]*G.eyeChin*(.5+(st.suit.dy+(o.rec.dy0||0))*.35)+G.u[1]*st.suit.dx*G.fw*.3];
  const band=G.eyeChin*.25;return {o,N,k:G.fw/o.rec.fw*st.suit.scale,rot:G.th-(o.rec.th||0),v:G.v,f:G.eyeChin*.06,cut:[N[0]+G.v[0]*band,N[1]+G.v[1]*band]}}

/* ---------- الواجهة ---------- */
const CSS=`
.st{position:fixed;inset:0;z-index:95;background:#13161B;color:#ECEEEC;display:flex;flex-direction:column;font-family:"IBM Plex Sans Arabic",Tahoma,system-ui,sans-serif;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
.st *{box-sizing:border-box}.st button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}
.st button:focus-visible,.st input:focus-visible{outline:2px solid #93ACEB;outline-offset:2px}
.st svg.i{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;flex:none}
.st-top{display:flex;align-items:center;gap:8px;padding:10px 12px}
.st-ib{width:40px;height:40px;border-radius:6px;display:grid;place-items:center;color:#E3E6E6}.st-ib:hover{background:rgba(255,255,255,.08)}
.st-title{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;line-height:1.25}
.st-title b{font-family:"Noto Kufi Arabic","IBM Plex Sans Arabic",sans-serif;font-weight:600;font-size:15px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.st-title span{font-size:12px;color:#8E9599;direction:rtl}
.st-go{height:40px;padding:0 16px;border-radius:6px;background:#93ACEB;color:#0F1830;font-weight:600;display:inline-flex;align-items:center;gap:6px}
.st-go:disabled{opacity:.45}
.st-stage{flex:1;min-height:0;position:relative;display:grid;place-items:center;overflow:hidden;touch-action:none;background:radial-gradient(circle at 50% 40%,#1E232A,#13161B 70%)}
.st-cv{display:block;box-shadow:0 10px 40px rgba(0,0,0,.55);border-radius:2px;touch-action:none;cursor:grab;background:#fff}
.st-pill{position:absolute;top:10px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:7px;height:32px;padding:0 13px;border-radius:5px;font-size:13px;font-weight:600;background:rgba(18,20,21,.82);border:1px solid #38404A;white-space:nowrap}
.st-pill i{width:8px;height:8px;border-radius:50%;background:#7fbf8a}.st-pill.warn i{background:#E8B04A}.st-pill.err i{background:#E8705A}
.st-dims{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);font-size:12px;color:#8E9599;direction:rtl;white-space:nowrap}
.st-load{position:absolute;inset:0;display:none;place-items:center;background:rgba(18,20,21,.78);text-align:center;padding:24px}
.st-load.show{display:grid}.st-load b{display:block;font-size:15px;margin-bottom:10px;white-space:pre-line;word-break:break-word}.st-load small{display:block;color:#8E9599;font-size:12.5px;margin-top:10px;line-height:1.7}
.st-bar{width:min(280px,70vw);height:6px;border-radius:6px;background:#2C323A;overflow:hidden;margin:0 auto}.st-bar i{display:block;height:100%;width:0;background:#93ACEB;transition:width .2s}
.st-tabs{display:flex;gap:2px;padding:6px 8px 0;background:#1A1E24;border-top:1px solid #2C323A;overflow-x:auto;scrollbar-width:none}
.st-tabs button{flex:1;min-width:64px;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 4px 7px;border-radius:0;font-size:12px;color:#8E9599}
.st-tabs button.on{color:#fff;background:#22272E;box-shadow:inset 0 2px 0 #93ACEB}.st-tabs button .dot{width:6px;height:6px;border-radius:50%;background:#E8B04A;display:none}.st-tabs button.has .dot{display:block}
.st-panel{background:#22272E;padding:12px 14px 14px;max-height:38vh;overflow:auto;direction:rtl}
.st-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.st-row.sws{flex-wrap:nowrap;overflow-x:auto;padding:2px 2px 10px;gap:8px;scrollbar-width:none}
.st-sw{width:44px;height:44px;flex:none;border-radius:6px;border:2px solid #38404A;position:relative}.st-sw.on{border-color:#93ACEB;box-shadow:0 0 0 2px rgba(147,172,235,.35)}
.st-sw.orig{background:repeating-conic-gradient(#555 0 25%,#333 0 50%) 0 0/14px 14px}
.st-sw input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}
.st-lbl{font-size:12.5px;color:#8E9599;margin:12px 2px 8px}.st-lbl:first-child{margin-top:0}
.st-sl{display:flex;align-items:center;gap:12px;font-size:13px;color:#BFC4C6;margin:6px 0}
.st-sl label{width:92px;flex:none}.st-sl input{flex:1;accent-color:#93ACEB;min-height:32px}.st-sl output{width:36px;text-align:center;direction:ltr;color:#fff}
.st-chip{height:38px;padding:0 14px;border-radius:5px;border:1px solid #38404A;background:#1A1E24;font-size:13.5px;display:inline-flex;align-items:center;gap:7px}
.st-chip.on{background:#93ACEB;border-color:#93ACEB;color:#0F1830;font-weight:600}
.st-suits{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.st-suits button{border:2px solid #38404A;border-radius:6px;padding:6px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px;background:#1A1E24}
.st-suits button.on{border-color:#93ACEB}.st-suits canvas{width:100%;aspect-ratio:1.25;border-radius:8px;background:#e9e9e9}
.st-suits button{position:relative}.st-th{width:100%;aspect-ratio:1.25;border-radius:8px;display:grid;place-items:center;background:#1A1E24;border:1px dashed #4A5054;font-size:26px;color:#93ACEB}
.st-th.none{font-size:13px;color:#8E9599;border-style:solid}.st-on{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.st-x{position:absolute;top:2px;left:2px;width:26px;height:26px;border-radius:50%;background:rgba(18,20,21,.85);color:#fff;display:grid;place-items:center;font-size:16px;line-height:1}
.st-checks{display:flex;flex-direction:column;gap:6px}
.st-ck{display:flex;gap:10px;align-items:flex-start;padding:9px 11px;border-radius:6px;background:#1A1E24;font-size:13.5px;line-height:1.55}
.st-ck i{width:20px;height:20px;border-radius:50%;flex:none;display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:700;margin-top:1px}
.st-ck.ok i{background:#2c4a33;color:#9fd8aa}.st-ck.warn i{background:#4a3c1f;color:#f0c875}.st-ck.err i{background:#4f2820;color:#f4a08c}.st-ck.info i{background:#2C323A;color:#bfc4c6}
.st-ck .fx{margin-inline-start:auto;flex:none;height:30px;padding:0 10px;border-radius:8px;background:#93ACEB;color:#0F1830;font-size:12.5px;font-weight:600}
.st-note{font-size:12px;color:#8E9599;line-height:1.7;margin-top:10px}
.st-link{display:inline-block;margin-top:6px;background:none;border:1px solid currentColor;border-radius:6px;color:#93ACEB;font:inherit;font-size:12px;padding:4px 10px;cursor:pointer}.st-link:disabled{opacity:.6}
.st-out{position:absolute;inset:0;z-index:5;background:rgba(8,9,10,.6);display:none;align-items:flex-end;justify-content:center}
.st-out.show{display:flex}
.st-sheet{width:100%;max-width:560px;background:#22272E;border-radius:12px 12px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));direction:rtl;max-height:85%;overflow:auto}
.st-sheet h3{font-family:"Noto Kufi Arabic","IBM Plex Sans Arabic",sans-serif;font-weight:700;font-size:18px;margin:0 0 4px}
.st-sheet p{margin:0 0 12px;color:#8E9599;font-size:13px}
.st-btn{height:48px;border-radius:6px;display:flex;align-items:center;justify-content:center;gap:9px;font-weight:600;font-size:15px;width:100%;margin-top:10px}
.st-btn.pri{background:#93ACEB;color:#0F1830}.st-btn.sec{background:#1A1E24;border:1px solid #38404A}
.st-prev{display:flex;gap:12px;align-items:center;margin-bottom:12px}.st-prev img{height:96px;border-radius:2px;box-shadow:0 4px 14px rgba(0,0,0,.4);background:#fff}
.st-kv{font-size:13px;color:#BFC4C6;line-height:1.8}
@media (prefers-reduced-motion:reduce){.st *{transition:none!important}}
`;
const IC={
 back:'<path d="M5 12h14M13 6l6 6-6 6"/>',check:'<path d="M20 6 9 17l-5-5"/>',chev:'<path d="m6 9 6 6 6-6"/>',
 bg:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 15l5-5 4 4 3-3 6 6"/>',
 move:'<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
 face:'<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M9 15c1.7 1.3 4.3 1.3 6 0"/>',
 suit:'<path d="M8 3 4 6v15h16V6l-4-3"/><path d="m8 3 4 6 4-6M12 9v12"/>',
 shield:'<path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
 grid:'<path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',reset:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
 dl:'<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',sheet:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'
};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const fmt=n=>String(Math.round(n*10)/10);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nm=s=>esc(s).replace(/(\d+(?:\.\d+)?\s?[×x]\s?\d+(?:\.\d+)?(?:–\d+(?:\.\d+)?)?)/g,'<bdi dir="ltr">$1</bdi>');

export function defaultSettings(spec){return {bg:spec.bg||'#FFFFFF',keepBg:false,level:true,pan:[0,0],zoom:1,rot:0,guides:true,
  beauty:{smooth:20,light:0,even:0,sharp:25,bright:0,contrast:0,hl:0,sh:0,warm:0,tint:0,sat:0},suit:{id:'none',scale:1,dx:0,dy:0}}}

/* opts: {file|src, spec, settings, onDone(result), onClose(), host:{toast, saveFile, paperName, changePaper, specs, customSpecs, pickSpec}} */
export async function openStudio(opts){
  if(!document.getElementById('st-css')){const s=document.createElement('style');s.id='st-css';s.textContent=CSS;document.head.appendChild(s)}
  const host=opts.host;let spec=opts.spec;let st=opts.settings?JSON.parse(JSON.stringify(opts.settings)):defaultSettings(spec);st.beauty={...defaultSettings(spec).beauty,...(st.beauty||{})};
  const root=document.createElement('div');root.className='st';root.setAttribute('role','dialog');root.setAttribute('aria-label','استوديو الصور الشخصية');
  root.innerHTML=`<div class="st-top"><button class="st-ib" data-a="close" aria-label="رجوع">${ic('back')}</button>
    <button class="st-title" data-a="spec"><b></b><span></span></button><button class="st-go" data-a="done" disabled>${ic('check')}تم</button></div>
   <div class="st-stage"><canvas class="st-cv"></canvas><div class="st-pill" hidden><i></i><span></span></div><div class="st-dims"></div>
    <div class="st-load show"><div><b>جارٍ التجهيز…</b><div class="st-bar"><i></i></div><small></small></div></div>
    <div class="st-out"></div></div>
   <nav class="st-tabs" role="tablist">
    <button data-t="bg" class="on" role="tab">${ic('bg')}الخلفية</button><button data-t="pos" role="tab">${ic('move')}الموضع</button>
    <button data-t="beauty" role="tab">${ic('face')}التحسين</button><button data-t="suit" role="tab">${ic('suit')}الملابس</button>
    <button data-t="check" role="tab"><span class="dot"></span>${ic('shield')}الفحص</button></nav>
   <div class="st-panel"></div>`;
  document.body.appendChild(root);
  const $=s=>root.querySelector(s);const cv=$('.st-cv');const layer=document.createElement('canvas');
  let layerVer=0,mlKey='',ml=null,hl=null;
  // طبقة الشخص مقصوصة تحت خط الياقة (حتى لا تظهر ملابسه الأصلية تحت القالب)
  function maskedLayer(op){const key=layerVer+'|'+op.cut.map(Math.round).join(',')+'|'+op.o.rec.id;if(ml&&key===mlKey)return ml;
    ml=ml||document.createElement('canvas');ml.width=layer.width;ml.height=layer.height;const g=ml.getContext('2d');g.clearRect(0,0,ml.width,ml.height);g.drawImage(layer,0,0);
    const c=op.cut,a=[c[0]-op.v[0]*op.f,c[1]-op.v[1]*op.f],b=[c[0]+op.v[0]*op.f,c[1]+op.v[1]*op.f];const gr=g.createLinearGradient(a[0],a[1],b[0],b[1]);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');
    g.globalCompositeOperation='destination-in';g.fillStyle=gr;g.fillRect(0,0,ml.width,ml.height);g.globalCompositeOperation='source-over';
    // تحت الأنف لا يبقى إلا الوجه والرقبة: قميص الشخص وياقته وكتفاه لا تظهر من حول البدلة
    if(A.geo&&A.neck&&A.face&&A.face.pts){const G=A.geo,u=G.u,v=G.v,Pt=A.face.pts,hw=Math.min(A.neck.nW,G.fw*.66)*.52,BIG=ml.width+ml.height;
      const P=(x,y)=>[G.C[0]+u[0]*x+v[0]*y,G.C[1]+u[1]*x+v[1]*y],nose=Pt[2]||Pt[1],tN=(nose[0]-G.C[0])*v[0]+(nose[1]-G.C[1])*v[1];
      const OV=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
      const fc=G.fc,ex=1.04,poly=(c,q)=>{c.beginPath();c.moveTo(q[0][0],q[0][1]);for(const r of q.slice(1))c.lineTo(r[0],r[1]);c.closePath();c.fill()};
      const mk=document.createElement('canvas');mk.width=ml.width;mk.height=ml.height;const m=mk.getContext('2d');m.fillStyle='#000';
      poly(m,[P(-BIG,tN),P(BIG,tN),P(BIG,BIG),P(-BIG,BIG)]);m.globalCompositeOperation='destination-out';
      poly(m,OV.map(k=>[fc[0]+(Pt[k][0]-fc[0])*ex,fc[1]+(Pt[k][1]-fc[1])*ex]));
      poly(m,[P(-hw,tN*.5),P(hw,tN*.5),P(hw*1.12,BIG),P(-hw*1.12,BIG)]);
      g.save();g.globalCompositeOperation='destination-out';g.drawImage(mk,0,0);g.restore();
      // داخل عمود الرقبة: تبقى البشرة وحدها (تسقط ياقة القميص القديم)
      const fd=A.fd.data,W=A.W,cr=(r,g2,b)=>128+.5*r-.4187*g2-.0813*b,cb=(r,g2,b)=>128-.1687*r-.3313*g2+.5*b;let mr=0,mb=0,n=0;
      for(const k of [50,280,101,330,18,200]){const q=Pt[k];const x=Math.round(q[0]),y=Math.round(q[1]);if(x<0||y<0||x>=W||y>=A.H)continue;const j=(y*W+x)*4;mr+=cr(fd[j],fd[j+1],fd[j+2]);mb+=cb(fd[j],fd[j+1],fd[j+2]);n++}
      if(n&&ml.width===W){mr/=n;mb/=n;const t1=G.eyeChin*.02,cs=[P(-hw*1.3,t1),P(hw*1.3,t1),P(hw*1.4,G.eyeChin*1.2),P(-hw*1.4,G.eyeChin*1.2)];
        const x0=Math.max(0,Math.floor(Math.min(...cs.map(q=>q[0])))),x1=Math.min(W,Math.ceil(Math.max(...cs.map(q=>q[0])))),y0=Math.max(0,Math.floor(Math.min(...cs.map(q=>q[1])))),y1=Math.min(ml.height,Math.ceil(Math.max(...cs.map(q=>q[1]))));
        if(x1>x0&&y1>y0){const id=g.getImageData(x0,y0,x1-x0,y1-y0),d=id.data;
          for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const t=(x-G.C[0])*v[0]+(y-G.C[1])*v[1];if(t<t1)continue;const k=((y-y0)*(x1-x0)+(x-x0))*4;if(!d[k+3])continue;const j=(y*W+x)*4;
            const dd=Math.hypot(cr(fd[j],fd[j+1],fd[j+2])-mr,cb(fd[j],fd[j+1],fd[j+2])-mb);const sk=clamp((24-dd)/10,0,1)*clamp((t-t1)/(G.eyeChin*.04),0,1)+(1-clamp((t-t1)/(G.eyeChin*.04),0,1));d[k+3]=d[k+3]*sk}
          g.putImageData(id,x0,y0)}}}
    // الشعر الطويل تحت خط الياقة يُرسم فوق الملابس كما في الواقع
    hl=null;if(A.hairLow){const H0=A.hairLow;hl=hl||document.createElement('canvas');hl.width=layer.width;hl.height=layer.height;const h=hl.getContext('2d');
      const m=document.createElement('canvas');m.width=H0.w;m.height=H0.h;const mg=m.getContext('2d');const id=mg.createImageData(H0.w,H0.h);for(let i=0;i<H0.data.length;i++){id.data[i*4+3]=clamp((H0.data[i]-.3)/.35,0,1)*255}mg.putImageData(id,0,0);
      h.drawImage(layer,0,0);h.globalCompositeOperation='destination-in';h.imageSmoothingEnabled=true;h.drawImage(m,0,0,hl.width,hl.height);
      const gr2=h.createLinearGradient(a[0],a[1],b[0],b[1]);gr2.addColorStop(0,'rgba(0,0,0,0)');gr2.addColorStop(1,'rgba(0,0,0,1)');h.fillStyle=gr2;h.fillRect(0,0,hl.width,hl.height);h.globalCompositeOperation='source-over'}
    mlKey=key;return ml}
  let A=null,E=null,tab='bg',closed=false,engineErr=null;
  const setLoad=(on,title,sub,p)=>{const L=$('.st-load');L.classList.toggle('show',on);if(title!=null)L.querySelector('b').textContent=title;if(sub!=null)L.querySelector('small').textContent=sub;if(p!=null)L.querySelector('.st-bar i').style.width=Math.round(p*100)+'%';L.querySelector('.st-bar').style.display=p==null?'none':''};
  const close=()=>{if(closed)return;closed=true;root.remove();window.removeEventListener('resize',onResize);opts.onClose&&opts.onClose()};

  function head(){$('.st-title b').innerHTML=nm(spec.name);$('.st-title span').innerHTML=`<bdi dir="ltr">${fmt(spec.w)}×${fmt(spec.h)}</bdi> مم، الرأس <bdi dir="ltr">${fmt(spec.head[0])}–${fmt(spec.head[1])}</bdi> مم`}
  head();

  /* ----- الهندسة ----- */
  function layout(){
    if(!A||!A.geo){ // بلا وجه: ملاءمة الصورة كاملة داخل الإطار
      const s=Math.max(spec.w/A.W,spec.h/A.H)*st.zoom;const R=st.rot*Math.PI/180;
      return {s,R,A:[A.W/2,A.H/2],O:[spec.w/2+st.pan[0],spec.h/2+st.pan[1]],noFace:true}}
    const G=A.geo;const R=(st.level?-G.th:0)+st.rot*Math.PI/180;const c=Math.cos(R),sn=Math.sin(R);const rot=p=>[p[0]*c-p[1]*sn,p[0]*sn+p[1]*c];
    const crownP=[G.E[0]-G.v[0]*G.crownT,G.E[1]-G.v[1]*G.crownT];const rc=rot(crownP),rch=rot(G.C),re=rot(G.E),rf=rot(G.fc);
    const headPx=rch[1]-rc[1];const s=spec.tgt/Math.max(1,headPx)*st.zoom;const Ap=[rf[0],rc[1]];
    let top;if(spec.top!=null)top=spec.top;else if(spec.eye)top=spec.h-(spec.eye[0]+spec.eye[1])/2-s*(re[1]-rc[1]);else top=(spec.h-s*headPx)*.42;
    const O=[spec.w/2+st.pan[0],top+st.pan[1]];
    return {s,R,A:Ap,O,rot,headMm:s*headPx,crownY:O[1],chinY:O[1]+s*headPx,eyeY:O[1]+s*(re[1]-rc[1]),faceX:O[0]}}
  function toOut(L,p){const c=Math.cos(L.R),sn=Math.sin(L.R);const r=[p[0]*c-p[1]*sn,p[0]*sn+p[1]*c];return [L.O[0]+L.s*(r[0]-L.A[0]),L.O[1]+L.s*(r[1]-L.A[1])]}
  function compose(c,k,preview){
    const g=c.getContext('2d');const L=layout();g.setTransform(1,0,0,1,0,0);
    g.fillStyle=st.keepBg||!A.hasMatte?'#ffffff':st.bg;g.fillRect(0,0,c.width,c.height);
    g.save();g.scale(k,k);g.translate(L.O[0],L.O[1]);g.scale(L.s,L.s);g.translate(-L.A[0],-L.A[1]);g.rotate(L.R);
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    const op=st.suit.id!=='none'?outfitPlace(A,st):null;
    if(op){g.drawImage(maskedLayer(op),0,0);g.save();g.translate(op.N[0],op.N[1]);g.rotate(op.rot);g.scale(op.k,op.k);g.translate(-op.o.rec.N[0],-op.o.rec.N[1]);g.drawImage(op.o.img,0,0);g.restore();if(hl)g.drawImage(hl,0,0)}
    else g.drawImage(layer,0,0);
    g.restore();
    if(preview&&st.guides&&!L.noFace)guides(g,k,L);
    return L}
  const c2dpr=()=>Math.min(3,window.devicePixelRatio||1);
  function guides(g,k,L){
    g.save();g.scale(k,k);const lw=1/k;
    const okBand=[L.crownY+spec.head[0],L.crownY+spec.head[1]];
    g.fillStyle='rgba(110,190,125,.16)';g.fillRect(0,okBand[0],spec.w,okBand[1]-okBand[0]);
    if(spec.eye){g.fillStyle='rgba(120,170,230,.16)';g.fillRect(0,spec.h-spec.eye[1],spec.w,spec.eye[1]-spec.eye[0])}
    g.setLineDash([3*lw,3*lw]);g.lineWidth=1.4*lw;
    g.strokeStyle='rgba(147,172,235,.95)';g.beginPath();g.moveTo(0,L.crownY);g.lineTo(spec.w,L.crownY);g.moveTo(0,L.chinY);g.lineTo(spec.w,L.chinY);g.stroke();
    g.strokeStyle='rgba(255,255,255,.75)';g.beginPath();g.moveTo(spec.w/2,0);g.lineTo(spec.w/2,spec.h);g.stroke();
    g.beginPath();g.ellipse(L.faceX,(L.crownY+L.chinY)/2,L.headMm*.37,L.headMm/2,0,0,Math.PI*2);g.stroke();
    g.setLineDash([]);g.restore();
    // الملصقات بحجم ثابت على الشاشة
    const dpr=c2dpr();g.save();g.font=`600 ${11*dpr}px "IBM Plex Sans Arabic",Tahoma,sans-serif`;g.textAlign='left';g.textBaseline='middle';g.direction='rtl';
    const tag=(t,ymm,col)=>{const y=clamp(ymm*k,9*dpr,cv.height-9*dpr);const w=g.measureText(t).width+10*dpr;g.fillStyle='rgba(20,19,17,.78)';g.beginPath();g.roundRect?g.roundRect(4*dpr,y-8*dpr,w,16*dpr,4*dpr):g.rect(4*dpr,y-8*dpr,w,16*dpr);g.fill();g.fillStyle=col;g.fillText(t,9*dpr,y+.5*dpr)};
    tag('قمة الرأس',L.crownY-1.4,'#C3D1F4');tag(`الذقن، الرأس ${fmt(L.headMm)} مم`,L.chinY+1.6,'#C3D1F4');
    g.restore()}
  let rq=0;function draw(){if(!A)return;cancelAnimationFrame(rq);rq=requestAnimationFrame(()=>{fit();const k=cv.width/spec.w;compose(cv,k,true);updChecks()})}
  function fit(){const stg=$('.st-stage');const pad=26;const aw=stg.clientWidth-pad*2,ah=stg.clientHeight-pad*2-34;const sc=Math.max(2,Math.min(aw/spec.w,ah/spec.h));
    const cw=Math.round(spec.w*sc),ch=Math.round(spec.h*sc);const dpr=Math.min(3,window.devicePixelRatio||1);
    if(cv.style.width!==cw+'px'){cv.style.width=cw+'px';cv.style.height=ch+'px'}const pw=Math.round(cw*dpr),ph=Math.round(ch*dpr);if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph}
    $('.st-dims').textContent=`${fmt(spec.w)} × ${fmt(spec.h)} مم بالمقاس الحقيقي`}
  const onResize=()=>draw();window.addEventListener('resize',onResize);

  /* ----- الفحص ----- */
  function checks(){
    const out=[];const L=layout();const add=(lv,t,fix)=>out.push({lv,t,fix});
    if(engineErr)add('warn','تعذّر تشغيل محرك الذكاء الاصطناعي على هذا الجهاز، فلم تُزل الخلفية ولم يُقصّ الوجه تلقائياً. اضبط الموضع يدوياً.');
    if(!A.face){add('err','لم يُعثر على وجه. صوّر الشخص من الأمام بإضاءة جيدة، أو اضبط الإطار يدوياً.');}
    else{
      if(A.multi)add('warn','في الصورة أكثر من وجه، اختير الأكبر. يجب أن يظهر شخص واحد فقط.');
      const hm=L.headMm;if(hm<spec.head[0]-.05)add('err',`الرأس أصغر من المطلوب: ${fmt(hm)} مم والمطلوب ${fmt(spec.head[0])}–${fmt(spec.head[1])} مم.`,{label:'ضبط تلقائي',act:'auto'});
      else if(hm>spec.head[1]+.05)add('err',`الرأس أكبر من المطلوب: ${fmt(hm)} مم والمطلوب ${fmt(spec.head[0])}–${fmt(spec.head[1])} مم.`,{label:'ضبط تلقائي',act:'auto'});
      else add('ok',`حجم الرأس ${fmt(hm)} مم ضمن المطلوب.`);
      if(L.crownY<.3||A.crownTouches)add('err','قمة الرأس مقصوصة. يجب أن يظهر الرأس كاملاً مع مسافة فوقه.',A.crownTouches?null:{label:'ضبط تلقائي',act:'auto'});
      if(L.chinY>spec.h-1)add('err','الذقن قريب جداً من أسفل الصورة.',{label:'ضبط تلقائي',act:'auto'});
      if(spec.eye){const e=spec.h-L.eyeY;if(e<spec.eye[0]-.1||e>spec.eye[1]+.1)add('warn',`خط العينين على ارتفاع ${fmt(e)} مم والمطلوب ${spec.eye[0]}–${spec.eye[1]} مم من الأسفل.`,{label:'ضبط تلقائي',act:'auto'});}
      if(Math.abs(L.faceX-spec.w/2)>1.5)add('warn','الوجه ليس في منتصف الصورة أفقياً.',{label:'توسيط',act:'center'});
      const roll=Math.abs((A.geo.th+L.R)*180/Math.PI);if(roll>2.5)add('warn',`الرأس مائل ${fmt(roll)}°.`,{label:'تقويم',act:'level'});else add('ok','العينان على خط مستوٍ.');
      if(Math.abs(A.yaw)>.09)add('warn','الوجه ملتفت إلى جانب. يجب النظر مباشرة إلى الكاميرا.');
      if(A.pitch<.3||A.pitch>.62)add('warn',A.pitch<.3?'الرأس مرفوع إلى الأعلى قليلاً.':'الرأس منخفض إلى الأسفل قليلاً.');
      const bs=A.face.bs;
      if((bs.eyeBlinkLeft||0)>.5||(bs.eyeBlinkRight||0)>.5)add('err','إحدى العينين أو كلتاهما مغمضة.');else if(bs.eyeBlinkLeft!=null)add('ok','العينان مفتوحتان.');
      if((bs.jawOpen||0)>.18)add('warn','الفم مفتوح. أغلب الجهات تطلب فماً مغلقاً.');
      else if(((bs.mouthSmileLeft||0)+(bs.mouthSmileRight||0))/2>.45)add('warn','ابتسامة واسعة. أغلب جهات الجوازات تطلب تعبيراً محايداً.');
      if(A.light){const {cL,cR,mean}=A.light;const d=Math.abs(cL-cR)/Math.max(30,(cL+cR)/2);
        if(d>.2&&st.beauty.even<40)add('warn','ظل على أحد جانبي الوجه.',{label:'توحيد الإضاءة',act:'even'});
        if(mean<70&&st.beauty.light<30)add('warn','الوجه معتم.',{label:'إضاءة الوجه',act:'light'});else if(mean>235)add('warn','الوجه شديد الإضاءة، قد تضيع التفاصيل.');}
      const dpi=25.4/L.s;if(dpi<150)add('err',`دقة الصورة غير كافية لهذا المقاس (نحو ${Math.round(dpi)} نقطة/إنش). صوّر من مسافة أقرب.`);
      else if(dpi<260)add('warn',`دقة الصورة متوسطة (نحو ${Math.round(dpi)} نقطة/إنش).`);else add('ok','دقة الصورة كافية للطباعة.');
      if(A.sharp<40)add('warn','الصورة غير حادة (اهتزاز أو تركيز). أعد التصوير بثبات.');
    }
    if(A.hasMatte&&!st.keepBg)add('ok','أُزيلت الخلفية وغُيّرت إلى اللون المطلوب.');
    if(st.keepBg||!A.hasMatte){const bgc=A.bgColor;if(bgc){const lum=.299*bgc[0]+.587*bgc[1]+.114*bgc[2];if(lum<200)add('warn','الخلفية الأصلية ليست فاتحة كما تطلب أغلب الجهات.')}}
    if(st.bg&&spec.bg&&!st.keepBg&&A.hasMatte){const ok=[spec.bg,...(spec.bgs||[])].map(x=>x.toUpperCase());if(!ok.includes(st.bg.toUpperCase())&&!spec.gen)add('warn','لون الخلفية يختلف عما تطلبه هذه الجهة.',{label:'اللون المطلوب',act:'bg'})}
    if(st.suit.id!=='none'&&outfits.has(st.suit.id))add('info','بعض الجهات ترفض تعديل الملابس رقمياً. تحقّق قبل الاستخدام الرسمي.');
    if(spec.check)add('info','مصادر هذه المواصفة متباينة. تحقّق من متطلبات الجهة قبل الطباعة.');
    add('info','النظارات وغطاء الرأس لا يُفحصان آلياً: أغلب الجهات ترفض النظارات، وتقبل غطاء الرأس الديني إن ظهر الوجه كاملاً.');
    return out}
  let lastChecks=[];
  function updChecks(){if(!A)return;lastChecks=checks();const e=lastChecks.filter(x=>x.lv==='err').length,w=lastChecks.filter(x=>x.lv==='warn').length;
    const pill=$('.st-pill');pill.hidden=false;pill.className='st-pill'+(e?' err':w?' warn':'');pill.querySelector('span').textContent=e?`${e} ${e===1?'مشكلة':'مشكلات'} يجب إصلاحها`:w?`${w} ${w===1?'ملاحظة':'ملاحظات'}`:'مطابقة للمواصفات';
    root.querySelector('[data-t="check"]').classList.toggle('has',!!(e||w));if(tab==='check')panel()}
  function fix(act){
    if(act==='auto'){st.pan=[0,0];st.zoom=1;st.rot=0;st.level=true}
    if(act==='center')st.pan[0]=0;if(act==='level'){st.level=true;st.rot=0}
    if(act==='even'){st.beauty.even=70;rebuild()}if(act==='light'){st.beauty.light=45;rebuild()}
    if(act==='bg')st.bg=spec.bg;
    draw();panel()}

  /* ----- اللوحات ----- */
  function slider(key,label,min,max,obj,onCh){const v=obj[key];return `<div class="st-sl"><label for="sl-${key}">${label}</label><input type="range" id="sl-${key}" data-k="${key}" min="${min}" max="${max}" value="${v}"><output>${v}</output></div>`}
  function bindSliders(obj,cb){$('.st-panel').querySelectorAll('input[type=range]').forEach(r=>r.oninput=()=>{obj[r.dataset.k]=+r.value;r.nextElementSibling.textContent=r.value;cb(r.dataset.k)})}
  function panel(){
    const P=$('.st-panel');root.querySelectorAll('.st-tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
    if(tab==='bg'){
      const allowed=[spec.bg,...(spec.bgs||[])].map(x=>x.toUpperCase());
      P.innerHTML=`<div class="st-lbl">لون الخلفية${spec.gen?'':'، المطلوب لهذه الجهة: '+(allowed.length>1?'أحد الألوان المعلَّمة':'المعلَّم')}</div>
       <div class="st-row sws">${BGS.map(([c,n])=>`<button class="st-sw${!st.keepBg&&st.bg.toUpperCase()===c?' on':''}" style="background:${c}" data-bg="${c}" aria-label="${n}" title="${n}">${allowed.includes(c)?'<span style="position:absolute;bottom:-7px;left:50%;transform:translateX(-50%);width:6px;height:6px;border-radius:50%;background:#7fbf8a"></span>':''}</button>`).join('')}
        <span class="st-sw${!st.keepBg&&!BGS.some(b=>b[0]===st.bg.toUpperCase())?' on':''}" style="background:conic-gradient(red,yellow,lime,cyan,blue,magenta,red)" title="لون آخر"><input type="color" value="${st.bg}" aria-label="لون آخر"></span>
        <button class="st-sw orig${st.keepBg?' on':''}" data-keep="1" aria-label="الخلفية الأصلية" title="الخلفية الأصلية"></button></div>
       ${A&&!A.hasMatte?'<p class="st-note">إزالة الخلفية غير متاحة لهذه الصورة، تُستخدم الخلفية الأصلية.</p>':''}${A&&A.hasMatte?`<p class="st-note">محرك الفصل: ${A.segEngine==='android'?'محرك أندرويد (Google ML Kit)':A.segEngine==='modnet'?'U²-Net داخل الجهاز':'الطريقة البديلة'}${A.segEngine!=='android'&&nativeSegState()!=='none'?'. محرك أندرويد لم يُستخدم: '+esc(A.segErr||nativeSegReason()||'سبب غير معروف'):''}.${A.segEngine!=='android'&&nativeSegState()!=='none'&&nativeSegState()!=='ready'||A.segEngine!=='android'&&nativeSegDisabledPeek()?' <button class="st-link" data-segretry>أعد المحاولة بمحرك أندرويد</button>':''}</p>`:''}
       <p class="st-note">النقطة الخضراء تحت اللون تعني أنه مقبول لـ «${nm(spec.name)}». ${spec.note?esc(spec.note):''}</p>`;
      P.querySelectorAll('[data-segretry]').forEach(b=>b.onclick=()=>{nativeSegReset();b.textContent='جارٍ… أعد فتح الصورة بعد قليل';b.disabled=true});
      P.querySelectorAll('[data-bg]').forEach(b=>b.onclick=()=>{const was=st.keepBg;st.bg=b.dataset.bg;st.keepBg=false;if(was)rebuild();draw();panel()});
      P.querySelector('input[type=color]').oninput=e=>{const was=st.keepBg;st.bg=e.target.value.toUpperCase();st.keepBg=false;if(was)rebuild();draw()};
      P.querySelector('input[type=color]').onchange=()=>panel();
      P.querySelector('[data-keep]').onclick=()=>{st.keepBg=true;rebuild();draw();panel()};
    }else if(tab==='pos'){
      P.innerHTML=`<div class="st-row" style="margin-bottom:6px"><button class="st-chip" data-a="auto">${ic('reset')}ضبط تلقائي</button>
        <button class="st-chip${st.level?' on':''}" data-a="level">تقويم الميل</button><button class="st-chip${st.guides?' on':''}" data-a="guides">${ic('grid')}الإرشادات</button></div>
       <div class="st-sl"><label for="sl-zoom">الحجم</label><input type="range" id="sl-zoom" min="70" max="140" value="${Math.round(st.zoom*100)}"><output>${Math.round(st.zoom*100)}%</output></div>
       <div class="st-sl"><label for="sl-rot">الدوران</label><input type="range" id="sl-rot" min="-15" max="15" step=".5" value="${st.rot}"><output>${st.rot}°</output></div>
       <p class="st-note">اسحب الصورة لتحريكها، وكبّر بإصبعين. الشريط الأخضر هو المدى المسموح لموضع الذقن، والخطان البرتقاليان قمة الرأس والذقن.</p>`;
      P.querySelector('[data-a="auto"]').onclick=()=>fix('auto');
      P.querySelector('[data-a="level"]').onclick=()=>{st.level=!st.level;draw();panel()};
      P.querySelector('[data-a="guides"]').onclick=()=>{st.guides=!st.guides;draw();panel()};
      const z=P.querySelector('#sl-zoom'),r=P.querySelector('#sl-rot');
      z.oninput=()=>{st.zoom=+z.value/100;z.nextElementSibling.textContent=z.value+'%';draw()};
      r.oninput=()=>{st.rot=+r.value;r.nextElementSibling.textContent=r.value+'°';draw()};
    }else if(tab==='beauty'){
      const b=st.beauty;
      P.innerHTML=`<button class="st-chip on" data-a="autotone" style="margin-bottom:10px;width:100%;justify-content:center">${ic('face')}تحسين تلقائي</button>
       <div class="st-lbl">الضوء</div>${slider('bright','التعريض',-100,100,b)}${slider('contrast','التباين',-100,100,b)}${slider('hl','الإضاءات العالية',-100,100,b)}${slider('sh','الظلال',-100,100,b)}
       <div class="st-lbl">اللون</div>${slider('warm','الحرارة',-100,100,b)}${slider('tint','الصبغة',-100,100,b)}${slider('sat','الحيوية',-100,100,b)}
       <div class="st-lbl">التفاصيل والوجه</div>${slider('sharp','الحدة',0,100,b)}${slider('smooth','نعومة البشرة',0,100,b)}${slider('light','إضاءة الوجه',0,100,b)}${slider('even','توحيد إضاءة الوجه',0,100,b)}
       <button class="st-chip" data-a="reset" style="margin-top:6px">${ic('reset')}إعادة الضبط</button>
       <p class="st-note">التعديل على الشخص فقط، ولون الخلفية يبقى بالمواصفات المطلوبة. «تحسين تلقائي» يضبط التعريض والألوان من الصورة نفسها، ويمكنك تعديل أي قيمة بعده. الجوازات ترفض ما يغيّر ملامح الوجه، فلا تبالغ في النعومة.</p>`;
      bindSliders(b,()=>rebuildSoon());
      P.querySelector('[data-a="autotone"]').onclick=()=>{if(!A)return;Object.assign(st.beauty,defaultSettings(spec).beauty,autoTone(A));rebuild();draw();panel();host.toast('طُبّق التحسين التلقائي')};
      P.querySelector('[data-a="reset"]').onclick=()=>{Object.assign(st.beauty,defaultSettings(spec).beauty);rebuild();draw();panel()};
    }else if(tab==='suit'){
      const list=[...outfits.values()];
      P.innerHTML=`<div class="st-suits">
        <button data-s="none" class="${st.suit.id==='none'?'on':''}"><span class="st-th none">بدون</span>بدون</button>
        ${list.map(o=>`<button data-s="${esc(o.rec.id)}" class="${st.suit.id===o.rec.id?'on':''}"><canvas width="150" height="120"></canvas><span class="st-on">${esc(o.rec.name)}</span>${o.rec.builtin?'':`<span class="st-x" data-del="${esc(o.rec.id)}" role="button" aria-label="حذف القالب">×</span>`}</button>`).join('')}
        <button data-a="addfit" class="st-add"><span class="st-th">+</span>من صورة</button></div>
       ${st.suit.id!=='none'&&outfits.has(st.suit.id)?`<div class="st-lbl">الملاءمة</div>
        <div class="st-sl"><label for="sl-ss">الحجم</label><input type="range" id="sl-ss" min="70" max="140" value="${Math.round(st.suit.scale*100)}"><output>${Math.round(st.suit.scale*100)}%</output></div>
        <div class="st-sl"><label for="sl-sy">موضع الياقة</label><input type="range" id="sl-sy" min="-100" max="100" value="${Math.round(st.suit.dy*100)}"><output>${Math.round(st.suit.dy*100)}</output></div>
        <div class="st-sl"><label for="sl-sx">يمين/يسار</label><input type="range" id="sl-sx" min="-60" max="60" value="${Math.round(st.suit.dx*100)}"><output>${Math.round(st.suit.dx*100)}</output></div>`:''}
       <p class="st-note">${list.some(o=>o.rec.builtin)?'اضغط بدلة لتُركَّب على الصورة، ثم اضبط «موضع الياقة» إن لزم. ويمكنك أيضاً أن ':'لا توجد قوالب بعد. '}أضف قالباً من صورة حقيقية لشخص يرتدي بدلة أو زياً رسمياً، مصوَّراً من الأمام والكتفان ظاهران. تُقتطع الملابس تلقائياً وتُحفظ على هذا الجهاز لكل الصور القادمة.</p>`;
      P.querySelectorAll('canvas').forEach(c=>{const id=c.parentElement.dataset.s;const o=outfits.get(id);if(!o)return;const g=c.getContext('2d');g.fillStyle='#ececec';g.fillRect(0,0,150,120);
        const k=Math.min(140/o.img.width,112/o.img.height);g.drawImage(o.img,(150-o.img.width*k)/2,120-o.img.height*k,o.img.width*k,o.img.height*k)});
      P.querySelectorAll('[data-s]').forEach(b=>b.onclick=async e=>{const d=e.target.closest('[data-del]');
        if(d){e.stopPropagation();await OUT_DB.del(d.dataset.del);outfits.delete(d.dataset.del);if(st.suit.id===d.dataset.del)st.suit.id='none';draw();panel();return}
        if(b.dataset.s!=='none'&&(!A||!A.face||!A.geo)){host.toast('تحتاج الملابس وجهاً واضحاً في الصورة');return}
        st.suit.id=b.dataset.s;draw();panel()});
      P.querySelector('[data-a="addfit"]').onclick=()=>addFitFromPhoto();
      const ss=P.querySelector('#sl-ss');if(ss){const sy=P.querySelector('#sl-sy'),sx=P.querySelector('#sl-sx');
        ss.oninput=()=>{st.suit.scale=+ss.value/100;ss.nextElementSibling.textContent=ss.value+'%';draw()};
        sy.oninput=()=>{st.suit.dy=+sy.value/100;sy.nextElementSibling.textContent=sy.value;draw()};
        sx.oninput=()=>{st.suit.dx=+sx.value/100;sx.nextElementSibling.textContent=sx.value;draw()}}
    }else if(tab==='check'){
      const ord={err:0,warn:1,ok:2,info:3};const L=[...lastChecks].sort((a,b)=>ord[a.lv]-ord[b.lv]);
      P.innerHTML=`<div class="st-checks">${L.map((x,i)=>`<div class="st-ck ${x.lv}"><i>${x.lv==='ok'?'✓':x.lv==='info'?'i':'!'}</i><span>${esc(x.t)}</span>${x.fix?`<button class="fx" data-i="${i}">${esc(x.fix.label)}</button>`:''}</div>`).join('')}</div>`;
      P.querySelectorAll('.fx').forEach(b=>b.onclick=()=>fix(L[+b.dataset.i].fix.act));
    }
  }
  root.querySelector('.st-tabs').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;tab=b.dataset.t;panel()};

  let rbT;function rebuildSoon(){clearTimeout(rbT);rbT=setTimeout(()=>{rebuild();draw()},140)}
  function rebuild(){if(A){buildLayer(A,st,layer);layerVer++}}

  /* ----- السحب والتكبير ----- */
  const ptrs=new Map();let g0=null;
  cv.addEventListener('pointerdown',e=>{if(!A)return;cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY]);g0={pan:st.pan.slice(),zoom:st.zoom,pts:[...ptrs.values()].map(p=>p.slice())}});
  cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId)||!g0)return;ptrs.set(e.pointerId,[e.clientX,e.clientY]);const k=cv.clientWidth/spec.w;const pts=[...ptrs.values()];
    if(pts.length===1&&g0.pts.length===1){st.pan=[g0.pan[0]+(pts[0][0]-g0.pts[0][0])/k,g0.pan[1]+(pts[0][1]-g0.pts[0][1])/k]}
    else if(pts.length>=2&&g0.pts.length>=2){const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);st.zoom=clamp(g0.zoom*d(pts[0],pts[1])/Math.max(10,d(g0.pts[0],g0.pts[1])),.6,1.6)}
    draw()});
  const endP=e=>{ptrs.delete(e.pointerId);g0=ptrs.size?{pan:st.pan.slice(),zoom:st.zoom,pts:[...ptrs.values()].map(p=>p.slice())}:null;if(!ptrs.size&&tab==='pos')panel()};
  cv.addEventListener('pointerup',endP);cv.addEventListener('pointercancel',endP);
  cv.addEventListener('wheel',e=>{if(!A)return;e.preventDefault();st.zoom=clamp(st.zoom*(e.deltaY<0?1.03:1/1.03),.6,1.6);draw();if(tab==='pos')panel()},{passive:false});

  /* ----- الأزرار العلوية ----- */
  root.querySelector('.st-top').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;
    if(b.dataset.a==='close')close();
    if(b.dataset.a==='spec')specSheet();
    if(b.dataset.a==='done')outSheet()};

  /* ----- الإخراج ----- */
  async function render(dpi){const k=dpi/25.4;const c=document.createElement('canvas');c.width=Math.round(spec.w*k);c.height=Math.round(spec.h*k);compose(c,k,false);return c}
  const toBlob=(c,q)=>new Promise(r=>c.toBlob(b=>r(b),'image/jpeg',q));
  async function fitKB(c,kb){let lo=.35,hi=.95,best=null;for(let i=0;i<7;i++){const q=(lo+hi)/2;const b=await toBlob(c,q);if(b.size/1024<=kb[1]){best=b;lo=q}else hi=q}
    if(!best){best=await toBlob(c,.3)}return best}
  async function addFitFromPhoto(){
    if(!E){host.toast('محرك الذكاء الاصطناعي غير متاح على هذا الجهاز');return}
    const inp=document.createElement('input');inp.type='file';inp.accept='image/*';
    inp.onchange=async()=>{const f=inp.files&&inp.files[0];if(!f)return;setLoad(true,'جارٍ اقتطاع الملابس…','',null);
      try{const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=URL.createObjectURL(f)});
        const T=await analyze(img,E);
        if(!T.face||!T.alpha||!T.geo){host.toast('لم يُعثر على شخص واضح. صوّر شخصاً من الأمام والكتفان ظاهران');return}
        const m=makeOutfit(T);if(!m){host.toast('تعذّر اقتطاع الملابس من هذه الصورة');return}
        const rec={id:'o_'+Date.now().toString(36),name:'ملابس '+(outfits.size+1),...m,created:Date.now()};
        if(!(await OUT_DB.put(rec)))host.toast('حُفظ القالب لهذه الجلسة فقط');
        await addOutfit(rec);st.suit={id:rec.id,scale:1,dx:0,dy:0};host.toast('أُضيف قالب الملابس');
      }catch(err){host.toast('تعذّر فتح الصورة')}
      finally{setLoad(false);draw();panel()}};
    inp.click()}
  function specSheet(){
    const O=$('.st-out');const all=[...SPECS,...(host.customSpecs?host.customSpecs():[])];
    const grp=(t,list)=>list.length?`<div class="st-lbl">${t}</div><div class="st-checks">${list.map(x=>`<button class="st-ck${x.id===spec.id?' ok':''}" data-id="${esc(x.id)}" style="text-align:right;width:100%"><i>${x.id===spec.id?'✓':''}</i><span><b style="font-weight:600">${nm(x.name)}</b><br><span style="color:#9C978B;font-size:12.5px"><bdi dir="ltr">${fmt(x.w)}×${fmt(x.h)}</bdi> مم، الرأس <bdi dir="ltr">${fmt(x.head[0])}–${fmt(x.head[1])}</bdi> مم</span></span></button>`).join('')}</div>`:'';
    O.innerHTML=`<div class="st-sheet"><h3>المقاس والجهة</h3><p>يُعاد القص تلقائياً حسب المقاس الجديد.</p>${GROUPS.map((g,i)=>grp(g,all.filter(x=>x.g===i))).join('')}${grp('مقاساتك',all.filter(x=>x.g===-1))}
      <button class="st-btn sec" data-a="x">إغلاق</button></div>`;
    O.classList.add('show');
    O.onclick=e=>{const b=e.target.closest('[data-id]');if(b){const ns=all.find(x=>x.id===b.dataset.id);if(ns){spec=ns;if(!st.keepBg)st.bg=ns.bg;st.pan=[0,0];st.zoom=1;head();draw();panel()}O.classList.remove('show');return}
      if(e.target===O||e.target.closest('[data-a="x"]'))O.classList.remove('show')}}
  let count=6;
  function outSheet(){
    const O=$('.st-out');const errs=lastChecks.filter(x=>x.lv==='err');
    O.innerHTML=`<div class="st-sheet"><h3>الصورة جاهزة</h3><p>${nm(spec.name)}، <bdi dir="ltr">${fmt(spec.w)}×${fmt(spec.h)}</bdi> مم</p>
      <div class="st-prev"><img alt="معاينة الصورة النهائية"><div class="st-kv">${errs.length?`<span style="color:#f4a08c">${errs.length} ${errs.length===1?'مشكلة':'مشكلات'} في الفحص، راجعها قبل الطباعة.</span><br>`:'<span style="color:#9fd8aa">اجتازت الفحص الآلي.</span><br>'}
       تُضاف إلى الورقة بالمقاس الحقيقي مع خطوط قص.</div></div>
      <div class="st-lbl">الورق</div>
      <div class="st-row sws">${host.papers().map(n=>`<button class="st-chip${n===host.paperName()?' on':''}" data-p="${esc(n)}"><bdi dir="ltr">${esc(n)}</bdi></button>`).join('')}</div>
      <div class="st-lbl">العدد <span id="stFit" style="color:#C9C5BA"></span></div>
      <div class="st-row">${[1,2,4,6,8,12].map(n=>`<button class="st-chip${n===count?' on':''}" data-n="${n}">${n}</button>`).join('')}<button class="st-chip${count===0?' on':''}" data-n="0">ملء الورقة</button></div>
      <button class="st-btn pri" data-a="add">${ic('sheet')}إضافة إلى الورقة</button>
      <button class="st-btn sec" data-a="dl">${ic('dl')}حفظ صورة رقمية${spec.px?` ${spec.px[0]}×${spec.px[1]} بكسل`:''}${spec.kb?`، حتى ${spec.kb[1]} ك.ب`:''}</button>
      <button class="st-btn sec" data-a="back">متابعة التعديل</button></div>`;
    O.classList.add('show');
    render(160).then(c=>{O.querySelector('img').src=c.toDataURL('image/jpeg',.85)});
    const fitTxt=()=>{const n=host.fitCount(spec.w,spec.h);O.querySelector('#stFit').innerHTML=`(تتسع ورقة <bdi dir="ltr">${esc(host.paperName())}</bdi> لـ ${n} ${n>10?'صورة':'صور'})`};fitTxt();
    O.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{count=+b.dataset.n;O.querySelectorAll('[data-n]').forEach(x=>x.classList.toggle('on',x===b))});
    O.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{host.setPaper(b.dataset.p);O.querySelectorAll('[data-p]').forEach(x=>x.classList.toggle('on',x===b));fitTxt()});
    O.onclick=async e=>{const b=e.target.closest('[data-a]');if(!b){if(e.target===O)O.classList.remove('show');return}const a=b.dataset.a;
      if(a==='back')O.classList.remove('show');
      if(a==='add'){b.disabled=true;b.textContent='جارٍ التجهيز…';const c=await render(600);const src=c.toDataURL('image/jpeg',.93);
        const orig=A.origSrc||(A.origSrc=A.full.toDataURL('image/jpeg',.9));
        opts.onDone&&opts.onDone({src,w:c.width,h:c.height,mmW:spec.w,mmH:spec.h,count,studio:{orig,spec,settings:JSON.parse(JSON.stringify(st))}});close()}
      if(a==='dl'){b.disabled=true;try{let blob;if(spec.px){const c=document.createElement('canvas');c.width=spec.px[0];c.height=spec.px[1];compose(c,spec.px[0]/spec.w,false);blob=spec.kb?await fitKB(c,spec.kb):await toBlob(c,.92)}
          else{const c=await render(600);blob=await toBlob(c,.93)}
          const r=await host.saveFile(`photo-${spec.id}-${Date.now().toString(36)}.jpg`,blob);if(r==='saved')host.toast(`حُفظت الصورة (${Math.round(blob.size/1024)} ك.ب)`)}finally{b.disabled=false}}};
  }

  /* ----- التحميل والتحليل ----- */
  if(window.__stDebug)window.__stDebug={get A(){return A},get st(){return st},layout:()=>layout()};
  panel();fit();
  loadOutfits().then(()=>{if(st.suit.id!=='none'&&!outfits.has(st.suit.id))st.suit.id='none';if(A)draw();if(tab==='suit')panel()});
  try{
    const img=await new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(new Error('تعذّر فتح الصورة'));
      im.src=opts.src||URL.createObjectURL(opts.file)});
    const first=!engineReady();
    if(first&&nativeSegState()==='checking'){setLoad(true,'جارٍ التحقق من محرك أندرويد…','',null);await nativeSegWait()}
    if(first&&nativeSegState()==='downloading'&&!nativeSegDisabledPeek()){
      // ننتظر تنزيل نموذج أندرويد (مرة واحدة) بدل تحميل المحرك البديل الكبير
      const t0=Date.now();
      while(!closed&&nativeSegState()==='downloading'&&Date.now()-t0<90000){const d=nativeSegDetail();
        setLoad(true,'تنزيل محرك أندرويد','تُنزّله خدمات Google Play مرة واحدة فقط'+(d.phase==='paused'?'. التنزيل متوقف مؤقتاً، تحقق من اتصال الإنترنت.':d.phase==='pending'?'. بانتظار بدء التنزيل…':d.phase==='installing'?'. جارٍ التثبيت…':'.'),d.progress>=0?d.progress/100:null);
        await new Promise(r=>setTimeout(r,500))}
      if(closed)return}
    const nat=nativeSegState()==='ready'&&!nativeSegDisabledPeek();
    setLoad(true,first?(nat?'تجهيز محرك الوجه':'تجهيز الذكاء الاصطناعي'):'جارٍ التحليل…',first?(nat?'محرك قراءة الوجه (نحو 21 م.ب، يُحفظ في الهاتف بعد أول مرة). فصل الخلفية بمحرك أندرويد، ولا تُرسل الصورة إلى أي خادم.':'يُحمَّل مرة واحدة (نحو 78 م.ب) ويعمل داخل جهازك، لا تُرسل الصورة إلى أي خادم.'+(nativeSegState()!=='none'?' محرك أندرويد لم يُستخدم: '+nativeSegReason()+'.':'')):'',first?0:null);
    try{E=await getEngine(p=>setLoad(true,null,null,p))}catch(err){engineErr=err;E=null;console.warn(err)}
    if(closed)return;
    setLoad(true,'جارٍ التحليل…','',null);
    A=await analyze(img,E,t=>setLoad(true,t,'',null));if(A.aiErr)engineErr=A.aiErr;
    if(opts.src)A.origSrc=opts.src;
    if(closed)return;
    if(!A.hasMatte)st.keepBg=true;
    rebuild();setLoad(false);$('.st-go').disabled=false;draw();panel();
    if(!A.face&&!engineErr)host.toast('لم يُعثر على وجه، اضبط الإطار يدوياً');
  }catch(err){setLoad(true,'تعذّر فتح الصورة',String(err&&err.message||err),null)}
}
