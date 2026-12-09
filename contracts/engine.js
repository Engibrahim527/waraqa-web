/* محرك العقود والعرائض: تفقيط المبالغ، والتواريخ، وتنسيق الكتل (عنوان، فقرة مضبوطة، بنود «أولاً:»،
   جدول، تواقيع وبصمات، صفحة المستمسكات) بالمليمتر إلى أوامر رسم تُرسم على canvas للمعاينة وللـ PDF. */

export const FONTS={
  amiri:['CtAmiri','../cert/fonts/Amiri.woff2','400'],amiriB:['CtAmiri','../cert/fonts/Amiri-Bold.woff2','700'],
  plex:['WaraqaAr','../cv/fonts/IBMPlexSansArabic-Regular.ttf','400'],plexB:['WaraqaArB','../cv/fonts/IBMPlexSansArabic-Bold.ttf','400'],
};
const FACES={naskh:{r:['CtAmiri',400],b:['CtAmiri',700],lh:1.85},modern:{r:['WaraqaAr',400],b:['WaraqaArB',400],lh:1.75}};
export const fontKeys=d=>d.font==='modern'?['plex','plexB']:['amiri','amiriB'];

const AR_DIG='٠١٢٣٤٥٦٧٨٩';
export const toAr=s=>String(s).replace(/\d/g,c=>AR_DIG[+c]);
export const toEn=s=>String(s).replace(/[٠-٩]/g,c=>AR_DIG.indexOf(c)).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c));
export const num=v=>{const n=parseFloat(toEn(String(v??'')).replace(/[,،٬\s]/g,''));return isFinite(n)?n:0};

/* ---------- التفقيط ---------- */
const ONES=['','واحد','اثنان','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة','عشرة','أحد عشر','اثنا عشر','ثلاثة عشر','أربعة عشر','خمسة عشر','ستة عشر','سبعة عشر','ثمانية عشر','تسعة عشر'];
const TENS=['','','عشرون','ثلاثون','أربعون','خمسون','ستون','سبعون','ثمانون','تسعون'];
const HUND=['','مائة','مائتان','ثلاثمائة','أربعمائة','خمسمائة','ستمائة','سبعمائة','ثمانمائة','تسعمائة'];
function w999(n){const h=Math.floor(n/100),r=n%100;const p=[];if(h)p.push(HUND[h]);if(r){if(r<20)p.push(ONES[r]);else{const o=r%10,t=Math.floor(r/10);p.push(o?ONES[o]+' و'+TENS[t]:TENS[t])}}return p.join(' و')}
const SCALES=[['',"",'',''],['ألف','ألفان','آلاف','ألف'],['مليون','مليونان','ملايين','مليون'],['مليار','ملياران','مليارات','مليار']];
export function words(n){n=Math.floor(Math.abs(n));if(!n)return 'صفر';const g=[];let i=0;while(n>0&&i<4){g.push([n%1000,i]);n=Math.floor(n/1000);i++}
  const p=[];for(const [v,s] of g.reverse()){if(!v)continue;if(!s){p.push(w999(v));continue}const S=SCALES[s];
    if(v===1)p.push(S[0]);else if(v===2)p.push(S[1]);else if(v<=10)p.push(w999(v)+' '+S[2]);else p.push(w999(v)+' '+S[3])}return p.join(' و')}
export const CUR={'دينار عراقي':['دينار عراقي','د.ع'],'دولار أمريكي':['دولار أمريكي','$']};
export const group=(n,dg)=>{const s=Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,'٬');return dg?toAr(s):s.replace(/٬/g,',')};
/* «٥٠٠٬٠٠٠ دينار عراقي (فقط خمسمائة ألف دينار عراقي لا غير)» */
export function money(v,cur,dg){const n=num(v);if(!n)return null;const c=cur||'دينار عراقي';return `${group(n,dg)} ${c} (فقط ${words(n)} ${c} لا غير)`}

/* ---------- التواريخ ---------- */
const DAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
export const parseD=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
export const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const fmtD=(s,dg)=>{const d=parseD(s);if(!d)return null;const t=`${d.getDate()}/${d.getMonth()+1}/${d.getFullYear()}`;return dg?toAr(t):t};
export const dayName=s=>{const d=parseD(s);return d?DAYS[d.getDay()]:null};
export const addMonths=(s,m)=>{const d=parseD(s);if(!d)return null;const e=new Date(d.getFullYear(),d.getMonth()+m,d.getDate());e.setDate(e.getDate()-1);return iso(e)};
export const today=()=>iso(new Date());

export const ORD=['أولاً','ثانياً','ثالثاً','رابعاً','خامساً','سادساً','سابعاً','ثامناً','تاسعاً','عاشراً','حادي عشر','ثاني عشر','ثالث عشر','رابع عشر','خامس عشر','سادس عشر','سابع عشر','ثامن عشر','تاسع عشر','عشرون','حادي وعشرون','ثاني وعشرون','ثالث وعشرون','رابع وعشرون','خامس وعشرون'];

/* ---------- القياس واللف ---------- */
let mctx=null;const M=()=>mctx||(mctx=document.createElement('canvas').getContext('2d'));
const fstr=(f,z)=>`${f[1]} ${z}px "${f[0]}"`;
function width(s,f,z){const g=M();g.font=fstr(f,z);g.direction='rtl';return g.measureText(s).width}
function wrap(s,f,z,maxW){const g=M();g.font=fstr(f,z);g.direction='rtl';const out=[];for(const para of String(s??'').split('\n')){const ws=para.split(/[ \t]+/).filter(Boolean);if(!ws.length){out.push('');continue}let line='';
  for(const w of ws){const t=line?line+' '+w:w;if(line&&g.measureText(t).width>maxW){out.push(line);line=w}else line=t}out.push(line)}return out}
const LATIN=/[A-Za-z]/;

/* ---------- التنسيق ----------
   doc: {blocks:[...], font, size, digits, initials:[أسماء للتوقيع المختصر أسفل الصفحات], ids:[{title,f,b}]} */
export function layout(doc,imgs={}){
  const PW=210,PH=297,m=18,X0=m,X1=PW-m,cw=X1-X0;const Fc=FACES[doc.font]||FACES.naskh;const R=Fc.r,B=Fc.b;
  const z=({s:4.2,m:4.6,l:5.1}[doc.size]||4.6)*(doc._k||1);const lh=z*Fc.lh;const dg=doc.digits!=='en';const D=s=>dg?toAr(s):String(s);
  const pages=[];let ops,y;const bottom=()=>PH-m-8;
  const newPage=()=>{ops=[];pages.push(ops);y=m};newPage();
  const need=h=>{if(y+h>bottom()&&y>m+lh)newPage()};
  const tx=(s,x,yy,f,zz,al='right',dir='rtl')=>ops.push({t:'tx',s,x,y:yy,f,z:zz,dir,al});
  const ln=(x1,y1,x2,y2,w=.3,dash=null)=>ops.push({t:'ln',x1,y1,x2,y2,w,dash});
  // سطر مضبوط الطرفين: كلمة كلمة من اليمين، إلا إن احتوى لاتينية فيُرسم كاملاً ليبقى ترتيبه سليماً
  function jline(s,xr,yy,w,f,zz,just){const ws=s.split(' ');if(!just||ws.length<2||LATIN.test(s)){tx(s,xr,yy,f,zz);return}
    const tw=ws.reduce((a,t)=>a+width(t,f,zz),0);const sp=(w-tw)/(ws.length-1);if(sp>zz*.95){tx(s,xr,yy,f,zz);return}let x=xr;ws.forEach(t=>{tx(t,x,yy,f,zz);x-=width(t,f,zz)+sp})}
  function para(s,{x=X1,w=cw,f=R,zz=z,al='justify',first=0,keep=1}={}){const L=wrap(s,f,zz,w);if(!L.length)return;need(Math.min(L.length,keep)*lh);
    L.forEach((t,i)=>{need(lh);y+=lh;if(al==='center')tx(t,x-w/2,y,f,zz,'center');else if(al==='left')tx(t,x-w,y,f,zz,'left');else jline(t,x,y,w,f,zz,al==='justify'&&i<L.length-1)})}

  for(const b of doc.blocks){
    if(b.t==='gap'){y+=lh*(b.h??.5);continue}
    if(b.t==='title'){need(lh*3);y+=lh*.4;const tz=z*1.45;wrap(b.s,B,tz,cw*.9).forEach(t=>{y+=tz*1.6;tx(t,PW/2,y,B,tz,'center')});
      if(b.sub){y+=lh*.95;tx(b.sub,PW/2,y,R,z*.92,'center')}const w0=Math.min(cw*.55,width(b.s,B,tz)+16);y+=lh*.45;ln(PW/2-w0/2,y,PW/2+w0/2,y,.45);ln(PW/2-w0/2,y+.9,PW/2+w0/2,y+.9,.2);y+=lh*.35;continue}
    if(b.t==='meta'){need(lh);y+=lh;if(b.r)tx(b.r,X1,y,R,z*.92);if(b.l)tx(b.l,X0,y,R,z*.92,'left');continue}
    if(b.t==='p'){if(b.lab){/* عنوان بادئ عريض ثم النص على السطر نفسه */const lw=width(b.lab,B,z);const L=wrap(b.s||'',R,z,cw-lw-(b.ind||0));need(Math.min(L.length,2)*lh);
        L.forEach((t,i)=>{need(lh);y+=lh;if(!i)tx(b.lab,X1-(b.ind||0),y,B,z);jline(t,X1-(b.ind||0)-lw,y,cw-lw-(b.ind||0),R,z,i<L.length-1&&b.al!=='right')});if(!L.length){y+=lh;tx(b.lab,X1-(b.ind||0),y,B,z)}continue}
      para(b.s,{f:b.b?B:R,al:b.al||'justify',x:X1-(b.ind||0),w:cw-(b.ind||0),zz:b.z?z*b.z:z,keep:2});continue}
    if(b.t==='clauses'){b.items.forEach((s,i)=>{const lab=b.style==='num'?D(i+1)+'- ':b.style==='none'?'':(ORD[i]||D(i+1))+': ';const lw=lab?width(lab,B,z)+1:0;const L=wrap(s,R,z,cw-lw);need(Math.min(L.length,2)*lh);
        L.forEach((t,j)=>{need(lh);y+=lh;if(!j&&lab)tx(lab,X1,y,B,z);jline(t,X1-lw,y,cw-lw,R,z,j<L.length-1)});y+=lh*.12});continue}
    if(b.t==='table'){const cols=b.head.length;const ws=b.w||Array(cols).fill(1);const tot=ws.reduce((a,c)=>a+c,0);const W=ws.map(v=>v/tot*cw);const rh=lh*1.15,tz=z*.92;
      const row=(cells,bold)=>{need(rh);let x=X1;const y0=y;cells.forEach((c,i)=>{ops.push({t:'rect',x:x-W[i],y:y0,w:W[i],h:rh,w0:.3});tx(String(c??''),x-W[i]/2,y0+rh*.68,bold?B:R,tz,'center');x-=W[i]});y+=rh};
      need(rh*2);y+=lh*.3;row(b.head,true);b.rows.forEach(r=>row(r));y+=lh*.2;continue}
    if(b.t==='sign'){/* أعمدة التواقيع: العنوان، الاسم، التوقيع (مع صورة التوقيع/الختم)، البصمة */
      const cols=b.cols;const n=cols.length;const colW=cw/Math.max(n,2);const XR=n===1?X0+colW:X1;const thumb=b.thumb!==false;const imgH=15,thS=17;const h=lh*3.2+imgH+(thumb?thS+lh*.8:0);need(h+lh);y+=lh*.8;const y0=y;
      cols.forEach((c,i)=>{const xr=XR-i*colW,xc=xr-colW/2;let yy=y0+lh;tx(c.title,xc,yy,B,z*.95,'center');yy+=lh;tx(c.name||'………………………',xc,yy,R,z*.9,'center');
        yy+=lh*.9;tx('التوقيع',xc,yy,R,z*.8,'center');const iy=yy+1;const im=c.mark&&imgs[c.mark];if(im){let w=colW*.6,hh=w*im.height/im.width;if(hh>imgH){hh=imgH;w=hh*im.width/im.height}ops.push({t:'img',k:c.mark,x:xc-w/2,y:iy,w,h:hh})}
        else ln(xc-colW*.3,iy+imgH-2,xc+colW*.3,iy+imgH-2,.25,[.5,1]);yy=iy+imgH;
        if(thumb){yy+=lh*.8;tx('البصمة',xc,yy,R,z*.8,'center');ops.push({t:'rect',x:xc-thS*.42,y:yy+1.2,w:thS*.84,h:thS,w0:.3})}});y=y0+h;
      if(b.wit&&b.wit.length){need(lh*4.2);y+=lh*.6;const wn=b.wit.length,ww=cw/wn;const y1=y;b.wit.forEach((w,i)=>{const xc=X1-i*ww-ww/2;let yy=y1+lh;tx(w.title,xc,yy,B,z*.92,'center');yy+=lh;tx('الاسم: '+(w.name||'………………………'),xc,yy,R,z*.88,'center');yy+=lh*1.3;tx('التوقيع: ……………………',xc,yy,R,z*.88,'center')});y=y1+lh*3.6}
      continue}
    if(b.t==='signer'){/* توقيع مقدم الطلب في يسار الورقة */const w=cw*.42,xc=X0+w/2;need(lh*(b.rows.length+3));y+=lh*.6;
      if(b.title){y+=lh;tx(b.title,xc,y,B,z,'center')}const im=b.mark&&imgs[b.mark];if(im){let ww=w*.5,hh=ww*im.height/im.width;if(hh>14){hh=14;ww=hh*im.width/im.height}ops.push({t:'img',k:b.mark,x:xc-ww/2,y:y+1,w:ww,h:hh});y+=hh+1}
      else{y+=lh;tx('التوقيع: ……………………',xc,y,R,z*.92,'center')}b.rows.filter(Boolean).forEach(r=>{y+=lh*.95;tx(r,xc,y,R,z*.92,'center')});continue}
    if(b.t==='cc'){need(lh*(b.items.length+1));y+=lh*.5;y+=lh;tx(b.label||'نسخة منه إلى:',X1,y,B,z*.92);b.items.forEach(s=>{y+=lh*.9;tx('- '+s,X1-3,y,R,z*.9)});continue}
  }
  /* صفحة المستمسكات بالحجم الحقيقي (٨٥٫٦ × ٥٤ مم) */
  const ids=(doc.ids||[]).filter(p=>(p.f&&imgs[p.f])||(p.b&&imgs[p.b]));
  if(ids.length){newPage();y+=lh;tx('صور المستمسكات المرفقة',PW/2,y,B,z*1.2,'center');y+=lh*.6;const W=85.6,H=54,gap=8;
    for(const p of ids){need(lh*1.2+H+6);y+=lh*1.1;tx(p.title,X1,y,B,z);y+=3;const keys=[p.f,p.b].filter(k=>k&&imgs[k]);
      keys.forEach((k,i)=>{const im=imgs[k];let w=W,h=w*im.height/im.width;if(h>H){h=H;w=h*im.width/im.height}const xr=X1-i*(W+gap);ops.push({t:'img',k,x:xr-W+(W-w)/2,y:y+(H-h)/2,w,h});ops.push({t:'rect',x:xr-W,y,w:W,h:H,w0:.15})});y+=H+3}}
  /* التذييل: رقم الصفحة، وتواقيع مختصرة أسفل كل صفحة إن تعددت الصفحات */
  const n=pages.length;pages.forEach((pg,i)=>{const fz=z*.75;if(n>1)pg.push({t:'tx',s:`الصفحة ${D(i+1)} من ${D(n)}`,x:PW/2,y:PH-m*.5,f:R,z:fz,dir:'rtl',al:'center'});
    if(n>1&&doc.initials&&doc.initials.length&&i<n-1){const s=doc.initials.map(t=>t+': ……………').join('        ');pg.push({t:'tx',s,x:X1,y:PH-m*.5-lh*.9,f:R,z:fz,dir:'rtl',al:'right'})}});
  return {pages,PW,PH}}

export function drawPage(g,L,i,k,imgs={}){g.save();g.setTransform(k,0,0,k,0,0);g.fillStyle='#fff';g.fillRect(0,0,L.PW,L.PH);g.fillStyle='#000';g.strokeStyle='#000';
  for(const o of L.pages[i]){if(o.t==='tx'){g.font=fstr(o.f,o.z);g.direction=o.dir;g.textAlign=o.al;g.fillText(o.s,o.x,o.y)}
    else if(o.t==='ln'){g.beginPath();g.lineWidth=o.w;g.setLineDash(o.dash||[]);g.moveTo(o.x1,o.y1);g.lineTo(o.x2,o.y2);g.stroke();g.setLineDash([])}
    else if(o.t==='rect'){g.lineWidth=o.w0||.4;g.strokeRect(o.x,o.y,o.w,o.h)}
    else if(o.t==='img'&&imgs[o.k])g.drawImage(imgs[o.k],o.x,o.y,o.w,o.h)}g.restore()}
