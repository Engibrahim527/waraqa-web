/* ورقة — استوديو الصور الشخصية
   كل المعالجة داخل الجهاز: MediaPipe (Apache 2.0) لتحديد ملامح الوجه وفصل الشخص والشعر،
   ثم تنقية الحواف بمرشّح موجَّه (guided filter) بالدقة الكاملة وإزالة لون الخلفية القديمة من أطراف الشعر. */

const SIZES={wasm:14936533,face:5011464,selfie:332716,hair:1042160};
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
const SUITS=[
 {id:'none',name:'بدون'},
 {id:'black',name:'بدلة سوداء',jacket:['#26282c','#121316'],tie:['#1f3a6b','#14264a'],shirt:true},
 {id:'navy',name:'بدلة كحلية',jacket:['#25324d','#141c2e'],tie:['#8e1d24','#5e1117'],shirt:true},
 {id:'grey',name:'بدلة رمادية',jacket:['#5a5d63','#36383c'],tie:['#1b1c1f','#0c0c0e'],shirt:true},
 {id:'blazer',name:'سترة بلا ربطة',jacket:['#1d1e22','#0e0f11'],shirt:true,open:true},
 {id:'shirt',name:'قميص أبيض',shirtOnly:true,tie:['#1f3a6b','#14264a']}
];

/* ---------- المحرك ---------- */
let enginePromise=null;
export function engineReady(){return !!enginePromise}
function getEngine(onp){if(!enginePromise)enginePromise=loadEngine(onp).catch(e=>{enginePromise=null;throw e});return enginePromise}
async function loadEngine(onp){
  const total=SIZES.wasm+SIZES.face+SIZES.selfie+SIZES.hair;let got=0;const tick=n=>{got+=n;onp&&onp(Math.min(1,got/total))};
  const read=async path=>{const r=await fetch(new URL(path,BASE));if(!r.ok)throw new Error('تعذّر تحميل '+path+' ('+r.status+')');
    if(!r.body||!r.body.getReader){const b=new Uint8Array(await r.arrayBuffer());tick(b.length);return b}
    const rd=r.body.getReader(),parts=[];let n=0;for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;tick(value.length)}
    const out=new Uint8Array(n);let o=0;for(const p of parts){out.set(p,o);o+=p.length}return out};
  const b64=u8=>{const s=new TextDecoder().decode(u8).trim();const bin=atob(s);const out=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);return out};
  // النسخة المستقلة (ملف واحد) تحمل المحرك داخلها في window.__WARAQA_EMBED
  const EMB=globalThis.__WARAQA_EMBED||null;
  let V,wasm,face,selfie,hair,loader;
  if(EMB){
    const get=n=>{const b=EMB.bytes(n);tick(b.length);return b};
    V=await import(EMB.url('vision_bundle.mjs','text/javascript'));await pause();
    wasm=get('wasm/vision_wasm_internal.wasm');await pause();face=get('models/face');selfie=get('models/selfie');hair=get('models/hair');
    loader=EMB.url('wasm/vision_wasm_internal.js','text/javascript');
  }else{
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
  return {face:face_,selfie:selfie_,hair:hair_};
}
function segCopy(seg,canvas,idx){let out=null,w=0,h=0;
  seg.segment(canvas,res=>{const m=res.confidenceMasks||[];const k=idx<0?m.length+idx:idx;const mk=m[k];if(!mk)return;w=mk.width;h=mk.height;out=mk.getAsFloat32Array().slice()});
  return out&&{data:out,w,h}}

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
  const low=canvasOf(full,768);const lw=low.width,lh=low.height;const ld=low.getContext('2d',{willReadFrequently:true}).getImageData(0,0,lw,lh).data;
  A.faces=[];A.face=null;
  if(E){
    onStep&&onStep('جارٍ تحديد ملامح الوجه…');await pause();
    let r;try{r=E.face.detect(full)}catch(err){console.warn(err);A.aiErr=err;E=null;r={}}
    const faces=(r.faceLandmarks||[]).map((lm,i)=>{const pts=lm.map(p=>[p.x*W,p.y*H]);const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
      const bs={};((r.faceBlendshapes||[])[i]?.categories||[]).forEach(c=>bs[c.categoryName]=c.score);
      return {pts,bs,x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)}});
    faces.sort((a,b)=>(b.x1-b.x0)*(b.y1-b.y0)-(a.x1-a.x0)*(a.y1-a.y0));A.faces=faces;A.face=faces[0]||null;
  }
  // القناع: الشخص ∪ الشعر
  let M=null;
  if(E&&!A.aiErr){onStep&&onStep('جارٍ فصل الخلفية…');await pause();
    let p=null,hh=null;try{p=segCopy(E.selfie,low,0);hh=segCopy(E.hair,low,-1)}catch(err){console.warn(err);A.aiErr=err}
    if(p&&p.w===lw&&p.h===lh){M=p.data;if(hh&&hh.w===lw&&hh.h===lh){for(let i=0;i<M.length;i++)if(hh.data[i]>M[i])M[i]=hh.data[i]}}}
  A.hasMatte=!!M;
  if(M){await pause();matte(A,M,ld,lw,lh)}
  if(A.face)measureFace(A);
  return A;
}
const pause=()=>new Promise(r=>setTimeout(r,16));

function matte(A,M,ld,lw,lh){
  const n=lw*lh,W=A.W,H=A.H;
  const I=new Float32Array(n);for(let i=0,j=0;i<n;i++,j+=4)I[i]=(.299*ld[j]+.587*ld[j+1]+.114*ld[j+2])/255;
  const p=new Float32Array(n);for(let i=0;i<n;i++)p[i]=clamp((M[i]-.5)*1.6+.5,0,1);
  // إبقاء الكتلة المتصلة بالوجه فقط (يحذف بقعاً معزولة في الخلفية)
  const seed=(()=>{if(A.face){const f=A.face;return [Math.round((f.x0+f.x1)/2*lw/W),Math.round((f.y0+f.y1)/2*lh/H)]}
    let bi=0,bv=-1;for(let i=0;i<n;i++)if(p[i]>bv){bv=p[i];bi=i}return [bi%lw,(bi/lw)|0]})();
  const keep=new Uint8Array(n),q=new Int32Array(n);let qh=0,qt=0;const s0=clamp(seed[1],0,lh-1)*lw+clamp(seed[0],0,lw-1);
  if(p[s0]>.5){keep[s0]=1;q[qt++]=s0}
  while(qh<qt){const i=q[qh++],x=i%lw;const nb=[x>0?i-1:-1,x<lw-1?i+1:-1,i-lw,i+lw];for(const j of nb){if(j<0||j>=n||keep[j]||p[j]<=.5)continue;keep[j]=1;q[qt++]=j}}
  if(qt>n*.01){const kf=new Float32Array(n);for(let i=0;i<n;i++)kf[i]=keep[i];const r=Math.max(3,Math.round(Math.max(lw,lh)/60));const kb=box(box(kf,lw,lh,r),lw,lh,r);
    for(let i=0;i<n;i++)p[i]*=clamp(kb[i]*4,0,1)}
  const r=Math.max(3,Math.round(Math.max(lw,lh)/110));
  const {A:CA,B:CB}=guidedCoef(I,p,lw,lh,r,1.2e-3);
  // تقدير لون الخلفية القديمة حول الشخص لإزالته من الأطراف
  const wB=new Float32Array(n);for(let i=0;i<n;i++){const a=clamp(CA[i]*I[i]+CB[i],0,1);wB[i]=(1-a)*(1-a)}
  const R=Math.max(6,Math.round(Math.max(lw,lh)/14));const sw=box(wB,lw,lh,R);
  const bg=[0,1,2].map(c=>{const t=new Float32Array(n);for(let i=0;i<n;i++)t[i]=ld[i*4+c]*wB[i];const s=box(t,lw,lh,R);for(let i=0;i<n;i++)s[i]=sw[i]>1e-3?s[i]/sw[i]:-1;return s});
  let gm=[0,0,0],gn=0;for(let i=0;i<n;i++)if(wB[i]>.8){gm[0]+=ld[i*4];gm[1]+=ld[i*4+1];gm[2]+=ld[i*4+2];gn++}
  gm=gn?gm.map(v=>v/gn):[200,200,200];for(let c=0;c<3;c++)for(let i=0;i<n;i++)if(bg[c][i]<0)bg[c][i]=gm[c];
  A.bgColor=gm;
  // التطبيق بالدقة الكاملة
  const fd=A.fd.data,N=W*H;const alpha=new Uint8ClampedArray(N);const fg=new Uint8ClampedArray(N*4);
  const [x0,x1,fx]=lerpMap(W,lw),[y0m,y1m,fym]=lerpMap(H,lh);
  for(let y=0;y<H;y++){const ya=y0m[y]*lw,yb=y1m[y]*lw,wy=fym[y];
    for(let x=0;x<W;x++){const a0=ya+x0[x],a1=ya+x1[x],b0=yb+x0[x],b1=yb+x1[x],wx=fx[x];
      const i=y*W+x,j=i*4;const R0=fd[j],G0=fd[j+1],B0=fd[j+2];const g=(.299*R0+.587*G0+.114*B0)/255;
      let a=samp(CA,a0,a1,b0,b1,wx,wy)*g+samp(CB,a0,a1,b0,b1,wx,wy);a=a<.03?0:a>.97?1:(a-.03)/.94;alpha[i]=a*255;fg[j+3]=255;
      if(a>=.985||a<=.01){fg[j]=R0;fg[j+1]=G0;fg[j+2]=B0;continue}
      const ia=1/(a>.08?a:.08),na=1-a;
      fg[j]=(R0-na*samp(bg[0],a0,a1,b0,b1,wx,wy))*ia;fg[j+1]=(G0-na*samp(bg[1],a0,a1,b0,b1,wx,wy))*ia;fg[j+2]=(B0-na*samp(bg[2],a0,a1,b0,b1,wx,wy))*ia;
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

/* ---------- الطبقة (الشخص بعد التحسين) ---------- */
function buildLayer(A,st,layer){
  const W=A.W,H=A.H,N=W*H;const src=A.fd.data;
  const out=new Uint8ClampedArray(N*4);
  const useMatte=A.hasMatte&&!st.keepBg;
  if(useMatte){out.set(A.fg);for(let i=0;i<N;i++)out[i*4+3]=A.alpha[i]}else out.set(src);
  const b=st.beauty;
  if(A.face&&(b.smooth>0||b.light>0||b.even>0||b.sharp>0))beautify(A,out,b);
  // تعديلات عامة عبر جدول ألوان
  if(b.bright||b.contrast||b.warm||b.sat){
    const C=1+b.contrast/100,L=new Uint8ClampedArray(256);for(let v=0;v<256;v++)L[v]=(v-128)*C+128+b.bright*1.2;
    const S=1+b.sat/100,wr=b.warm*.6;
    for(let j=0;j<N*4;j+=4){let r=L[out[j]],g=L[out[j+1]],bb=L[out[j+2]];
      if(S!==1){const l=.299*r+.587*g+.114*bb;r=l+(r-l)*S;g=l+(g-l)*S;bb=l+(bb-l)*S}
      out[j]=r+wr;out[j+1]=g+wr*.25;out[j+2]=bb-wr}}
  if(layer.width!==W||layer.height!==H){layer.width=W;layer.height=H}
  layer.getContext('2d').putImageData(new ImageData(out,W,H),0,0);
}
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
  if(b.sharp>0){const k=b.sharp/100*1.2;for(const a of ch){const bl=box(a,bw,bh,1);for(let i=0;i<n;i++)a[i]+=(a[i]-bl[i])*k}}
  const wide=box(box(mask,bw,bh,Math.round(fw/10)),bw,bh,Math.round(fw/10));
  if(b.even>0&&A.light){const {cL,cR}=A.light;const tgt=(cL+cR)/2;const gL=clamp(tgt/Math.max(20,cL),.75,1.45),gR=clamp(tgt/Math.max(20,cR),.75,1.45);
    const xa=f.x0-bx,xb=f.x1-bx,k=b.even/100;
    // cheek indices 50 (يمين الصورة/يسارها حسب الاتجاه) — نحدد أي خد على اليسار
    const leftIsL=A.face.pts[50][0]<A.face.pts[280][0];const g0=leftIsL?gL:gR,g1=leftIsL?gR:gL;
    for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){const t=clamp((x-xa)/Math.max(1,xb-xa),0,1);const g=1+((g0+(g1-g0)*t)-1)*k*clamp(wide[y*bw+x]*1.6,0,1);const i=y*bw+x;ch[0][i]*=g;ch[1][i]*=g;ch[2][i]*=g}}
  if(b.light>0){const k=b.light/100*.35;for(let i=0;i<n;i++){const m=clamp(wide[i]*1.5,0,1)*k;for(const a of ch)a[i]+=(1-a[i])*m*(1-a[i]*.3)}}
  for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){const i=y*bw+x,j=((by+y)*W+bx+x)*4;out[j]=ch[0][i]*255;out[j+1]=ch[1][i]*255;out[j+2]=ch[2][i]*255}
}

/* ---------- البدلة (رسم متجهي) ----------
   الإحداثيات: الأصل عند منتصف قاعدة الرقبة، عرض الرقبة 200 وحدة، الكتفان نحو ±440، والسترة تمتد إلى الأسفل. */
let weave=null;
function fabric(g){if(!weave){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const d=x.createImageData(64,64);
  for(let i=0;i<64*64;i++){const y=(i/64)|0,xx=i%64;const v=128+((xx+y)%4<2?10:-10)+(Math.random()-.5)*26;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}x.putImageData(d,0,0);weave=c}
  return g.createPattern(weave,'repeat')}
function drawSuit(g,style){
  if(!style||style.id==='none')return;
  const lg=(stops,x0,y0,x1,y1)=>{const l=g.createLinearGradient(x0,y0,x1,y1);stops.forEach(s=>l.addColorStop(s[0],s[1]));return l};
  const path=pts=>{g.beginPath();pts.forEach((p,i)=>{if(p.length===2)i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]);else if(p.length===4)g.quadraticCurveTo(p[0],p[1],p[2],p[3]);else g.bezierCurveTo(p[0],p[1],p[2],p[3],p[4],p[5])});g.closePath()};
  const texture=(alpha)=>{g.save();g.globalAlpha=alpha;g.globalCompositeOperation='overlay';g.fillStyle=fabric(g);g.fillRect(-700,-100,1400,1800);g.restore()};
  const torso=[[-98,0],[-170,8,-330,26,-460,58],[-520,76,-548,140,-556,250],[-570,1600],[570,1600],[556,250],[548,140,520,76,460,58],[330,26,170,8,98,0],[0,24,-98,0]];
  // القميص
  g.save();path(style.shirtOnly?torso:[[-96,4],[96,4],[0,610]]);g.fillStyle=lg([[0,'#fbfbfc'],[.5,'#eef0f3'],[1,'#dfe2e7']],0,0,0,700);g.fill();g.clip();
  g.fillStyle=lg([[0,'rgba(0,0,0,.18)'],[1,'rgba(0,0,0,0)']],0,0,0,110);g.fillRect(-600,0,1200,110);
  if(style.shirtOnly){g.fillStyle=lg([[0,'rgba(0,0,0,.14)'],[.25,'rgba(0,0,0,0)'],[.75,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.14)']],-520,0,520,0);g.fillRect(-600,0,1200,1600);
    g.strokeStyle='rgba(0,0,0,.10)';g.lineWidth=3;g.beginPath();g.moveTo(-16,150);g.lineTo(-16,1600);g.moveTo(16,150);g.lineTo(16,1600);g.stroke();
    g.fillStyle='#d4d7dc';for(const y of [330,560,790]){g.beginPath();g.arc(0,y,8,0,7);g.fill()}}
  texture(.05);g.restore();
  // ربطة العنق
  if(style.tie&&!style.open){const [t0,t1]=style.tie;g.save();
    path([[-30,50],[30,50],[22,116],[-22,116]]);g.fillStyle=lg([[0,t0],[1,t1]],0,50,0,116);g.fill();
    g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.moveTo(-22,116);g.lineTo(22,116);g.lineTo(18,124);g.lineTo(-18,124);g.fill();
    path([[-21,118],[21,118],[44,440],[0,505],[-44,440]]);g.fillStyle=lg([[0,t1],[.45,t0],[.55,t0],[1,t1]],-44,0,44,0);g.fill();g.clip();
    g.strokeStyle='rgba(255,255,255,.08)';g.lineWidth=9;for(let k=-500;k<700;k+=44){g.beginPath();g.moveTo(-60,k);g.lineTo(60,k+64);g.stroke()}
    texture(.08);g.restore()}
  // الياقة
  for(const s of [1,-1]){g.save();path([[s*-98,-40],[s*-112,8,s*-104,30],[s*-52,176],[s*-34,150,s*-14,96],[s*-4,58],[s*-40,8,s*-64,-12]]);
    g.fillStyle=lg([[0,'#ffffff'],[1,'#e4e7eb']],s*-100,0,s*-20,170);g.shadowColor='rgba(0,0,0,.22)';g.shadowBlur=14;g.shadowOffsetY=6;g.fill();
    g.shadowColor='transparent';g.strokeStyle='rgba(0,0,0,.13)';g.lineWidth=2;g.stroke();g.restore()}
  if(style.shirtOnly)return;
  // السترة
  const [j0,j1]=style.jacket;
  for(const s of [1,-1]){
    const panel=[[s*-100,10],[s*-170,16,s*-330,32,s*-460,62],[s*-520,80,s*-548,144,s*-556,254],[s*-570,1600],[0,1600],[0,640]];
    g.save();path(panel);g.fillStyle=lg([[0,j0],[.5,j0],[1,j1]],s*-60,0,s*-520,0);g.fill();g.clip();
    g.fillStyle=lg([[0,'rgba(255,255,255,.10)'],[1,'rgba(255,255,255,0)']],0,60,0,380);g.fillRect(-600,0,1200,380);
    g.fillStyle=lg([[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.28)']],0,700,0,1500);g.fillRect(-600,700,1200,900);
    texture(.10);g.restore();
    const lap=[[s*-100,10],[s*-150,30,s*-168,90,s*-182,250],[s*-226,266],[s*-198,318],[s*-120,440,s*-48,560,0,640],[s*-50,330,s*-100,10]];
    g.save();path([[s*-100,10],[s*-150,30,s*-168,90,s*-182,250],[s*-226,266],[s*-198,318],[s*-120,440,s*-48,560,0,640],[s*-98,10]]);
    g.fillStyle=lg([[0,j1],[.6,j0],[1,j0]],s*-210,0,s*-20,0);g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=18;g.shadowOffsetX=s*-6;g.fill();g.shadowColor='transparent';
    g.clip();g.strokeStyle='rgba(255,255,255,.14)';g.lineWidth=5;g.beginPath();g.moveTo(s*-104,12);g.lineTo(s*-6,640);g.stroke();texture(.10);g.restore();
  }
  g.save();for(const y of [720,890]){const r=g.createRadialGradient(4,y-3,2,6,y,14);r.addColorStop(0,'rgba(255,255,255,.18)');r.addColorStop(1,'rgba(0,0,0,.65)');g.fillStyle=r;g.beginPath();g.arc(6,y,13,0,7);g.fill()}g.restore();
}

/* ---------- الواجهة ---------- */
const CSS=`
.st{position:fixed;inset:0;z-index:95;background:#141311;color:#F2F0E8;display:flex;flex-direction:column;font-family:"IBM Plex Sans Arabic",Tahoma,system-ui,sans-serif;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
.st *{box-sizing:border-box}.st button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}
.st button:focus-visible,.st input:focus-visible{outline:2px solid #D97757;outline-offset:2px}
.st svg.i{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;flex:none}
.st-top{display:flex;align-items:center;gap:8px;padding:10px 12px}
.st-ib{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;color:#E8E5DC}.st-ib:hover{background:rgba(255,255,255,.08)}
.st-title{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;line-height:1.25}
.st-title b{font-family:"Noto Naskh Arabic",serif;font-weight:600;font-size:17px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.st-title span{font-size:12px;color:#9C978B;direction:rtl}
.st-go{height:40px;padding:0 16px;border-radius:11px;background:#D97757;color:#1F1E1D;font-weight:600;display:inline-flex;align-items:center;gap:6px}
.st-go:disabled{opacity:.45}
.st-stage{flex:1;min-height:0;position:relative;display:grid;place-items:center;overflow:hidden;touch-action:none;background:radial-gradient(circle at 50% 40%,#23211e,#141311 70%)}
.st-cv{display:block;box-shadow:0 10px 40px rgba(0,0,0,.55);border-radius:2px;touch-action:none;cursor:grab;background:#fff}
.st-pill{position:absolute;top:10px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:7px;height:32px;padding:0 13px;border-radius:999px;font-size:13px;font-weight:600;background:rgba(20,19,17,.82);border:1px solid #3a3833;white-space:nowrap}
.st-pill i{width:8px;height:8px;border-radius:50%;background:#7fbf8a}.st-pill.warn i{background:#E8B04A}.st-pill.err i{background:#E8705A}
.st-dims{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);font-size:12px;color:#9C978B;direction:rtl;white-space:nowrap}
.st-load{position:absolute;inset:0;display:none;place-items:center;background:rgba(20,19,17,.78);text-align:center;padding:24px}
.st-load.show{display:grid}.st-load b{display:block;font-size:15px;margin-bottom:10px}.st-load small{display:block;color:#9C978B;font-size:12.5px;margin-top:10px;line-height:1.7}
.st-bar{width:min(280px,70vw);height:6px;border-radius:6px;background:#2f2d29;overflow:hidden;margin:0 auto}.st-bar i{display:block;height:100%;width:0;background:#D97757;transition:width .2s}
.st-tabs{display:flex;gap:2px;padding:6px 8px 0;background:#1C1B19;border-top:1px solid #2E2D2A;overflow-x:auto;scrollbar-width:none}
.st-tabs button{flex:1;min-width:64px;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 4px 7px;border-radius:10px 10px 0 0;font-size:12px;color:#9C978B}
.st-tabs button.on{color:#fff;background:#262522}.st-tabs button .dot{width:6px;height:6px;border-radius:50%;background:#E8B04A;display:none}.st-tabs button.has .dot{display:block}
.st-panel{background:#262522;padding:12px 14px 14px;max-height:38vh;overflow:auto;direction:rtl}
.st-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.st-row.sws{flex-wrap:nowrap;overflow-x:auto;padding:2px 2px 10px;gap:8px;scrollbar-width:none}
.st-sw{width:44px;height:44px;flex:none;border-radius:12px;border:2px solid #3a3833;position:relative}.st-sw.on{border-color:#D97757;box-shadow:0 0 0 2px rgba(217,119,87,.35)}
.st-sw.orig{background:repeating-conic-gradient(#555 0 25%,#333 0 50%) 0 0/14px 14px}
.st-sw input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}
.st-lbl{font-size:12.5px;color:#9C978B;margin:12px 2px 8px}.st-lbl:first-child{margin-top:0}
.st-sl{display:flex;align-items:center;gap:12px;font-size:13px;color:#C9C5BA;margin:6px 0}
.st-sl label{width:92px;flex:none}.st-sl input{flex:1;accent-color:#D97757;min-height:32px}.st-sl output{width:36px;text-align:center;direction:ltr;color:#fff}
.st-chip{height:38px;padding:0 14px;border-radius:999px;border:1px solid #3a3833;background:#1C1B19;font-size:13.5px;display:inline-flex;align-items:center;gap:7px}
.st-chip.on{background:#D97757;border-color:#D97757;color:#1F1E1D;font-weight:600}
.st-suits{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.st-suits button{border:2px solid #3a3833;border-radius:12px;padding:6px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px;background:#1C1B19}
.st-suits button.on{border-color:#D97757}.st-suits canvas{width:100%;aspect-ratio:1.25;border-radius:8px;background:#e9e9e9}
.st-checks{display:flex;flex-direction:column;gap:6px}
.st-ck{display:flex;gap:10px;align-items:flex-start;padding:9px 11px;border-radius:11px;background:#1C1B19;font-size:13.5px;line-height:1.55}
.st-ck i{width:20px;height:20px;border-radius:50%;flex:none;display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:700;margin-top:1px}
.st-ck.ok i{background:#2c4a33;color:#9fd8aa}.st-ck.warn i{background:#4a3c1f;color:#f0c875}.st-ck.err i{background:#4f2820;color:#f4a08c}.st-ck.info i{background:#2f2d29;color:#c9c5ba}
.st-ck .fx{margin-inline-start:auto;flex:none;height:30px;padding:0 10px;border-radius:8px;background:#D97757;color:#1F1E1D;font-size:12.5px;font-weight:600}
.st-note{font-size:12px;color:#9C978B;line-height:1.7;margin-top:10px}
.st-out{position:absolute;inset:0;z-index:5;background:rgba(10,9,8,.6);display:none;align-items:flex-end;justify-content:center}
.st-out.show{display:flex}
.st-sheet{width:100%;max-width:560px;background:#262522;border-radius:20px 20px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));direction:rtl;max-height:85%;overflow:auto}
.st-sheet h3{font-family:"Noto Naskh Arabic",serif;font-weight:600;font-size:20px;margin:0 0 4px}
.st-sheet p{margin:0 0 12px;color:#9C978B;font-size:13px}
.st-btn{height:48px;border-radius:12px;display:flex;align-items:center;justify-content:center;gap:9px;font-weight:600;font-size:15px;width:100%;margin-top:10px}
.st-btn.pri{background:#D97757;color:#1F1E1D}.st-btn.sec{background:#1C1B19;border:1px solid #3a3833}
.st-prev{display:flex;gap:12px;align-items:center;margin-bottom:12px}.st-prev img{height:96px;border-radius:2px;box-shadow:0 4px 14px rgba(0,0,0,.4);background:#fff}
.st-kv{font-size:13px;color:#C9C5BA;line-height:1.8}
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
  beauty:{smooth:25,light:0,even:0,sharp:10,bright:0,contrast:0,warm:0,sat:0},suit:{id:'none',scale:1,dx:0,dy:0}}}

/* opts: {file|src, spec, settings, onDone(result), onClose(), host:{toast, saveFile, paperName, changePaper, specs, customSpecs, pickSpec}} */
export async function openStudio(opts){
  if(!document.getElementById('st-css')){const s=document.createElement('style');s.id='st-css';s.textContent=CSS;document.head.appendChild(s)}
  const host=opts.host;let spec=opts.spec;let st=opts.settings?JSON.parse(JSON.stringify(opts.settings)):defaultSettings(spec);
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
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(layer,0,0);
    const suit=SUITS.find(x=>x.id===st.suit.id);
    if(suit&&suit.id!=='none'&&A.neck){const N=A.neck,G=A.geo;const sc=N.nW/200*st.suit.scale;
      g.translate(N.o[0]+G.u[0]*st.suit.dx*N.nW+G.v[0]*st.suit.dy*N.nW,N.o[1]+G.u[1]*st.suit.dx*N.nW+G.v[1]*st.suit.dy*N.nW);
      g.rotate((G.th||0)*.35);g.scale(sc,sc);drawSuit(g,suit)}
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
    g.strokeStyle='rgba(217,119,87,.95)';g.beginPath();g.moveTo(0,L.crownY);g.lineTo(spec.w,L.crownY);g.moveTo(0,L.chinY);g.lineTo(spec.w,L.chinY);g.stroke();
    g.strokeStyle='rgba(255,255,255,.75)';g.beginPath();g.moveTo(spec.w/2,0);g.lineTo(spec.w/2,spec.h);g.stroke();
    g.beginPath();g.ellipse(L.faceX,(L.crownY+L.chinY)/2,L.headMm*.37,L.headMm/2,0,0,Math.PI*2);g.stroke();
    g.setLineDash([]);g.restore();
    // الملصقات بحجم ثابت على الشاشة
    const dpr=c2dpr();g.save();g.font=`600 ${11*dpr}px "IBM Plex Sans Arabic",Tahoma,sans-serif`;g.textAlign='left';g.textBaseline='middle';g.direction='rtl';
    const tag=(t,ymm,col)=>{const y=clamp(ymm*k,9*dpr,cv.height-9*dpr);const w=g.measureText(t).width+10*dpr;g.fillStyle='rgba(20,19,17,.78)';g.beginPath();g.roundRect?g.roundRect(4*dpr,y-8*dpr,w,16*dpr,4*dpr):g.rect(4*dpr,y-8*dpr,w,16*dpr);g.fill();g.fillStyle=col;g.fillText(t,9*dpr,y+.5*dpr)};
    tag('قمة الرأس',L.crownY-1.4,'#F2B8A2');tag(`الذقن · الرأس ${fmt(L.headMm)} مم`,L.chinY+1.6,'#F2B8A2');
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
    if(st.suit.id!=='none')add('info','بعض الجهات ترفض تعديل الملابس رقمياً. تحقّق قبل الاستخدام الرسمي.');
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
       ${A&&!A.hasMatte?'<p class="st-note">إزالة الخلفية غير متاحة لهذه الصورة، تُستخدم الخلفية الأصلية.</p>':''}
       <p class="st-note">النقطة الخضراء تحت اللون تعني أنه مقبول لـ «${nm(spec.name)}». ${spec.note?esc(spec.note):''}</p>`;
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
      P.innerHTML=`<div class="st-lbl">الوجه</div>${slider('smooth','نعومة البشرة',0,100,b)}${slider('light','إضاءة الوجه',0,100,b)}${slider('even','توحيد الإضاءة',0,100,b)}${slider('sharp','الحدة',0,100,b)}
       <div class="st-lbl">الصورة</div>${slider('bright','السطوع',-50,50,b)}${slider('contrast','التباين',-50,50,b)}${slider('warm','الدفء',-40,40,b)}${slider('sat','التشبع',-50,50,b)}
       <button class="st-chip" data-a="reset" style="margin-top:6px">${ic('reset')}إعادة الضبط</button>
       <p class="st-note">التحسين خفيف عمداً: الجوازات ترفض التعديل الذي يغيّر ملامح الوجه.</p>`;
      bindSliders(b,()=>rebuildSoon());
      P.querySelector('[data-a="reset"]').onclick=()=>{Object.assign(st.beauty,defaultSettings(spec).beauty);rebuild();draw();panel()};
    }else if(tab==='suit'){
      P.innerHTML=`<div class="st-suits">${SUITS.map(s=>`<button data-s="${s.id}" class="${st.suit.id===s.id?'on':''}"><canvas width="150" height="120"></canvas>${s.name}</button>`).join('')}</div>
       ${st.suit.id!=='none'?`<div class="st-lbl">الملاءمة</div>
        <div class="st-sl"><label for="sl-ss">الحجم</label><input type="range" id="sl-ss" min="70" max="140" value="${Math.round(st.suit.scale*100)}"><output>${Math.round(st.suit.scale*100)}%</output></div>
        <div class="st-sl"><label for="sl-sy">للأعلى/الأسفل</label><input type="range" id="sl-sy" min="-100" max="100" value="${Math.round(st.suit.dy*100)}"><output>${Math.round(st.suit.dy*100)}</output></div>
        <div class="st-sl"><label for="sl-sx">يمين/يسار</label><input type="range" id="sl-sx" min="-60" max="60" value="${Math.round(st.suit.dx*100)}"><output>${Math.round(st.suit.dx*100)}</output></div>`:''}
       ${A&&!A.face?'<p class="st-note">الملابس تحتاج وجهاً واضحاً لتحديد موضع الرقبة.</p>':'<p class="st-note">تُرسم الياقة عند قاعدة الرقبة تلقائياً. حرّكها قليلاً إن لم تنطبق تماماً.</p>'}`;
      P.querySelectorAll('[data-s]').forEach(b=>{const c=b.querySelector('canvas'),g=c.getContext('2d');g.fillStyle='#e9e9e9';g.fillRect(0,0,150,120);
        g.fillStyle='#d6b7a0';g.beginPath();g.ellipse(75,26,17,22,0,0,7);g.fill();g.fillRect(66,36,18,26);
        g.save();g.translate(75,58);g.scale(.155,.155);drawSuit(g,SUITS.find(x=>x.id===b.dataset.s));g.restore();
        b.onclick=()=>{if(!A||!A.face){host.toast('تحتاج الملابس وجهاً واضحاً في الصورة');return}st.suit.id=b.dataset.s;draw();panel()}});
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
  function rebuild(){if(A)buildLayer(A,st,layer)}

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
  try{
    const img=await new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(new Error('تعذّر فتح الصورة'));
      im.src=opts.src||URL.createObjectURL(opts.file)});
    const first=!engineReady();
    setLoad(true,first?'تجهيز الذكاء الاصطناعي':'جارٍ التحليل…',first?'يُحمَّل مرة واحدة (نحو 21 م.ب) ويعمل داخل جهازك، لا تُرسل الصورة إلى أي خادم.':'',first?0:null);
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
