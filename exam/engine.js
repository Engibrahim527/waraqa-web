/* محرك أوراق الامتحانات بالصيغة العراقية: ترويسة، وملاحظة، وأسئلة «س١/» بفروع «أ- ب-»،
   يُنسَّق بالمليمتر إلى أوامر رسم لكل صفحة، ثم يُرسم على canvas للمعاينة أو للـ PDF. */

export const FONTS={
  amiri:['CtAmiri','../cert/fonts/Amiri.woff2','400'],amiriB:['CtAmiri','../cert/fonts/Amiri-Bold.woff2','700'],
  plex:['WaraqaAr','../cv/fonts/IBMPlexSansArabic-Regular.ttf','400'],plexB:['WaraqaArB','../cv/fonts/IBMPlexSansArabic-Bold.ttf','400'],
};
const FACES={naskh:{r:['CtAmiri',400],b:['CtAmiri',700],lh:1.78},modern:{r:['WaraqaAr',400],b:['WaraqaArB',400],lh:1.7}};
export const fontKeys=d=>d.font==='modern'?['plex','plexB']:['amiri','amiriB'];

const AR_DIG='٠١٢٣٤٥٦٧٨٩';
export const LETTERS_AR=['أ','ب','ج','د','هـ','و','ز','ح','ط','ي'];
const LETTERS_EN='ABCDEFGHIJ'.split('');

let mctx=null;const M=()=>mctx||(mctx=document.createElement('canvas').getContext('2d'));
const fstr=(f,z)=>`${f[1]} ${z}px "${f[0]}"`;
function width(s,f,z){const g=M();g.font=fstr(f,z);return g.measureText(s).width}
function wrap(s,f,z,maxW){const g=M();g.font=fstr(f,z);const out=[];for(const para of String(s??'').split('\n')){const ws=para.split(/[ \t]+/).filter(Boolean);if(!ws.length){out.push('');continue}let line='';
  for(const w of ws){const t=line?line+' '+w:w;if(line&&g.measureText(t).width>maxW){out.push(line);line=w}else line=t}out.push(line)}return out}

export function marksText(m,ar,dg){m=+m;if(!m)return '';return ar?`(${dg(m)} ${m>=3&&m<=10?'درجات':'درجة'})`:`(${m} Mark${m===1?'':'s'})`}
export function schoolYear(){const d=new Date();const y=d.getMonth()>=7?d.getFullYear():d.getFullYear()-1;return `${y} - ${y+1}`}
export function autoTitle(d){const p=[];p.push('أسئلة '+(d.examType||'الامتحان'));if(d.subject)p.push('لمادة '+d.subject);if(d.grade)p.push('للصف '+d.grade);if(d.year)p.push('للعام الدراسي '+hdg(d)(String(d.year).trim()).replace(/\s*([-–\/])\s*/g,'\u00A0$1\u00A0').replace(/ /g,'\u00A0'));return p.join(' ')}
export function autoNote(d){const n=(d.qs||[]).length;const dg=digits(d);if(d.lang==='en'){const each=(d.qs||[]).map(q=>+q.marks||0);const same=each.length&&each.every(x=>x===each[0])&&each[0];const k=+d.answerCount;
    let s=k&&k<n?`Answer (${k}) question${k>1?'s':''} only`:'Answer all the questions';if(same)s+=`. (${same} marks for each question)`;return s+(same?'':'.')}const each=(d.qs||[]).map(q=>+q.marks||0);const same=each.length&&each.every(x=>x===each[0])&&each[0];
  const k=+d.answerCount;let s=k&&k<n?`أجب عن (${dg(k)}) أسئلة فقط`:'أجب عن جميع الأسئلة';if(k===1&&k<n)s='أجب عن سؤال واحد فقط';if(k===2&&k<n)s='أجب عن سؤالين فقط';
  if(same)s+=`، ولكل سؤال (${dg(same)}) ${same>=3&&same<=10?'درجات':'درجة'}`;return s+'.'}
export const hdg=d=>d.digits==='ar'?(n=>String(n).replace(/\d/g,c=>AR_DIG[+c])):(n=>String(n));
export const digits=d=>d.digits==='ar'&&d.lang!=='en'?(n=>String(n).replace(/\d/g,c=>AR_DIG[+c])):(n=>String(n));

/* إن فاض الامتحان قليلاً عن صفحة يُصغَّر الخط درجة أو درجتين ليوفّر ورقة */
export function layoutFit(d,imgs={}){const L=layout(d,imgs);if(d.fit===false||L.pages.length<2)return L;for(const [k,l] of [[.96,1],[.92,1],[.92,.92],[.88,.9],[.85,.88],[.82,.86]]){const T=layout({...d,_k:k,_lh:l},imgs);if(T.pages.length<L.pages.length){T.shrunk=k;return T}}return L}
/* التنسيق → {pages:[[op]], PW, PH, A5} */
export function layout(d,imgs={}){
  const A5=d.paper==='A5x2';const PW=A5?148.5:210,PH=A5?210:297,m=A5?8:12,sc=A5?.8:1;
  const Fc=FACES[d.font]||FACES.naskh;const R=Fc.r,B=Fc.b;const z=({s:4,m:4.4,l:4.9}[d.size]||4.4)*sc*(d._k||1);const lh=z*Fc.lh*(d._lh||1);
  const ar=d.lang!=='en',dir=ar?'rtl':'ltr',dg=digits(d);const X0=m,X1=PW-m,cw=X1-X0;
  // موضع على بُعد off من حافة البداية (اليمين بالعربية)
  const sx=off=>ar?X1-off:X0+off,ex=off=>ar?X0+off:X1-off;
  const pages=[];let ops,y;const bottom=()=>PH-m-(A5?5:7);
  const newPage=()=>{ops=[];pages.push(ops);y=m+z*.6};newPage();
  const need=h=>{if(y+h>bottom()&&y>m+z*2)newPage()};
  const tx=(s,x,yy,f,zz,o={})=>ops.push({t:'tx',s,x,y:yy,f,z:zz,dir:o.dir||dir,al:o.al||'start'});
  const ln=(x1,y1,x2,y2,w=.3,dash=null)=>ops.push({t:'ln',x1,y1,x2,y2,w,dash});

  /* ---- الترويسة (عربية دائماً) ---- */
  {const hz=z*.92,st=hz*1.55;let ry=y+hz;const rw=cw*.36,lw=cw*.3;
    const right=[d.iraq?'جمهورية العراق':'',d.ministry,d.directorate,d.school].filter(Boolean).flatMap(s=>wrap(s,B,hz,rw));
    right.forEach((s,i)=>tx(s,X1,ry+i*st,B,hz,{dir:'rtl',al:'right'}));
    const left=[['المادة',d.subject],['الصف',[d.grade,d.section].filter(Boolean).join(' / ')],['الوقت',d.time],['التاريخ',d.date]].filter(x=>x[1]).flatMap(([k,v])=>wrap(k+': '+v,B,hz,lw));
    left.forEach((s,i)=>tx(s,X0,ry+i*st,B,hz,{dir:'rtl',al:'left'}));
    let cy=ry;if(d.bism){tx('بسم الله الرحمن الرحيم',PW/2,cy,B,z*1.02,{dir:'rtl',al:'center'});cy+=z*.7}
    if(imgs.logo){const im=imgs.logo;const h=Math.min(17*sc,Math.max(right.length,left.length,3)*st-(d.bism?z*1.4:0));const w=Math.min(h*im.width/im.height,cw*.28);const hh=w*im.height/im.width;ops.push({t:'img',k:'logo',x:PW/2-w/2,y:cy,w,h:hh});cy+=hh}
    else if(d.bism)cy+=z*.4;
    y=Math.max(ry+(right.length-1)*st,ry+(left.length-1)*st,cy)+z*.9;
    const title=(d.titleCustom||'').trim()||autoTitle(d);const tl=wrap(title,B,z*1.08,cw*.94);tl.forEach(s=>{y+=z*1.55;tx(s,PW/2,y,B,z*1.08,{dir:'rtl',al:'center'})});
    y+=z*.85;ln(X0,y,X1,y,.6);ln(X0,y+.9,X1,y+.9,.2);y+=z*.6;
    if(d.studentLine){y+=lh;const nm='اسم الطالب: ',sec='الشعبة: ';tx(nm,X1,y,B,z,{dir:'rtl',al:'right'});const w1=width(nm,B,z);ln(X1-w1-1,y+.6,X0+cw*.33,y+.6,.25,[.5,.8]);
      tx(sec,X0+cw*.27,y,B,z,{dir:'rtl',al:'right'});ln(X0+cw*.27-width(sec,B,z)-1,y+.6,X0,y+.6,.25,[.5,.8]);y+=z*.4}
    const note=(d.noteCustom||'').trim()||autoNote(d);if(note){const en=d.lang==='en'&&!/[\u0600-\u06FF]/.test(note);const lab=en?'Note: ':'ملاحظة: ';const lw2=width(lab,B,z);const nl=wrap(note,R,z,cw-lw2);y+=lh;
      if(en){tx(lab,X0,y,B,z,{dir:'ltr',al:'left'});nl.forEach((s,i)=>{if(i)y+=lh;tx(s,X0+lw2,y,B,z,{dir:'ltr',al:'left'})})}else{tx(lab,X1,y,B,z,{dir:'rtl',al:'right'});nl.forEach((s,i)=>{if(i)y+=lh;tx(s,X1-lw2,y,B,z,{dir:'rtl',al:'right'})})}}
    y+=lh*.55;
  }

  /* ---- الأسئلة ---- */
  const LET=ar?LETTERS_AR:LETTERS_EN;
  const numLab=j=>ar?dg(j+1)+'- ':(j+1)+'. ';
  const lines=(s,f,ww)=>wrap(s,f,z,ww);
  // نص بعلامة ترقيم بادئة وأسطر تالية بمسافة بادئة
  function itemBlock(label,s,ind,ww,o={}){const nw=label?width(label,R,z):0;const L=lines(s,R,ww-nw-(o.endW||0));const h=L.length*lh;need(h+(o.extra||0));
    L.forEach((t,i)=>{y+=lh;if(i===0&&label)tx(label,sx(ind),y,o.lb?B:R,z);tx(t,sx(ind+nw),y,R,z)});if(o.end)tx(o.end,ex(0),y,R,z,{al:'end'});return nw}
  const dotted=(ind,n)=>{for(let i=0;i<n;i++){need(lh);y+=lh;ln(sx(ind),y+.6,ex(0),y+.6,.22,[.4,1.1])}};
  const fixBlank=s=>String(s).replace(/(\.{3,}|_{3,}|…+)/g,' …………………… ');
  const splitItems=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean);

  /* العناصر القصيرة (تعاريف، معاني كلمات) تُصفّ أفقياً بأعمدة متساوية بدل سطر لكل عنصر */
  /* المصطلح القصير: كلمة إلى ثلاث كلمات بلا علامة جملة (تعريف، معنى كلمة، مفرد وجمع) */
  const isTerm=t=>String(t).trim().split(/\s+/).length<=3&&!/[.؟?!:،,…]$/.test(String(t).trim())&&!/\.{3}|_{3}|…/.test(t);
  function grid(items,ind,ww,p,end){if(p.cols==='v'||+p.lines||items.length<2||!items.every(isTerm))return false;const gap=z*2.2;const ew=end?width(end,R,z)+z:0;
    const wd=items.map((t,j)=>width(numLab(j)+t,R,z)+ew);const mx=Math.max(...wd);let n=Math.min(items.length,4,Math.floor((ww+gap)/(mx+gap)));if(n<2)return false;
    const rows=Math.ceil(items.length/n);n=Math.ceil(items.length/rows);const colW=ww/n;
    for(let r=0;r<rows;r++){need(lh);y+=lh;for(let c=0;c<n;c++){const j=r*n+c;if(j>=items.length)break;const lab=numLab(j);tx(lab,sx(ind+c*colW),y,R,z);tx(items[j],sx(ind+c*colW+width(lab,R,z)),y,R,z);if(end)tx(end,sx(ind+(c+1)*colW-(c<n-1?gap*.6:0)),y,R,z,{al:'end'})}}return true}
  function part(p,ind,skipText){const ww=cw-ind;
    const items=splitItems(p.items);
    if(p.type==='list'||p.type==='blank'){const fx=p.type==='blank'?fixBlank:(x=>x);const cols=+p.cols===2&&p.type==='list'?2:1;
      if(cols===2){const cwid=(ww-4)/2;for(let j=0;j<items.length;j+=2){const a=lines(fx(items[j]),R,cwid-width(numLab(j),R,z)),b=items[j+1]!=null?lines(fx(items[j+1]),R,cwid-width(numLab(j+1),R,z)):[];const n=Math.max(a.length,b.length);need(n*lh);const y0=y;
          [[a,j,0],[b,j+1,cwid+4]].forEach(([L,jj,off])=>{if(!L.length)return;const nw=width(numLab(jj),R,z);L.forEach((t,i)=>{const yy=y0+(i+1)*lh;if(i===0)tx(numLab(jj),sx(ind+off),yy,R,z);tx(t,sx(ind+off+nw),yy,R,z)})});y=y0+n*lh}}
      else if(!grid(items.map(fx),ind,ww,p))items.forEach((s,j)=>{itemBlock(numLab(j),fx(s),ind,ww);if(+p.lines)dotted(ind+width(numLab(j),R,z),+p.lines)})}
    else if(p.type==='tf'){const br='(          )';const bw=width(br,R,z)+3;items.forEach((s,j)=>itemBlock(numLab(j),s,ind,ww,{endW:bw,end:br}))}
    else if(p.type==='mcq'){const MQ=(p.mcq||[]).filter(q=>q&&(q.q||(q.o||[]).some(Boolean)));const OL=ar?LETTERS_AR:['a','b','c','d','e','f'];const lab=i=>ar?OL[i]+'- ':OL[i]+') ';
      {/* صف واحد لكل فقرة بأعمدة بدائل متناسقة إن اتسعت */const gap=z*2;const op=q=>(q.o||[]).filter(x=>String(x||'').trim());const no=Math.max(0,...MQ.map(q=>op(q).length));
        const sw=Math.max(0,...MQ.map((q,j)=>width(numLab(j)+(q.q||''),R,z)));const ow=Math.max(0,...MQ.map(q=>Math.max(0,...op(q).map((o,i)=>width(lab(i)+o,R,z)))));
        if(MQ.length&&no&&MQ.every(q=>q.q)&&sw+gap+no*(ow+gap)<=ww){MQ.forEach((q,j)=>{need(lh);y+=lh;const nl=numLab(j);tx(nl,sx(ind),y,R,z);tx(q.q,sx(ind+width(nl,R,z)),y,R,z);
          const ox=Math.max(sw+gap,ww-no*(ow+gap)+gap);op(q).forEach((o,i)=>tx(lab(i)+o,sx(ind+ox+i*(ow+gap)),y,R,z))});return}
        /* وإلا: السؤال في سطر والبدائل تحته بأعمدة ثابتة موحّدة لكل الفقرات */
        const nw0=width(numLab(0),R,z),slot=(ww-nw0)/Math.max(no,1);if(MQ.length&&no&&ow+gap*.5<=slot){MQ.forEach((q,j)=>{const nw=itemBlock(numLab(j),q.q||'',ind,ww,{extra:lh});need(lh);y+=lh;op(q).forEach((o,i)=>tx(lab(i)+o,sx(ind+nw+i*slot),y,R,z))});return}}
      MQ.forEach((q,j)=>{
      const opts=(q.o||[]).filter(x=>String(x||'').trim());
      {const nl=numLab(j),st=q.q||'',gap=z*2;const w0=width(nl,R,z),ws=width(st,R,z),wo=opts.map((o,i)=>width(lab(i)+o,R,z));
        if(st&&opts.length&&w0+ws+gap+wo.reduce((a,b)=>a+b+gap,0)<=ww){need(lh);y+=lh;tx(nl,sx(ind),y,R,z);tx(st,sx(ind+w0),y,R,z);let x=w0+ws+gap;opts.forEach((o,i)=>{tx(lab(i)+o,sx(ind+x),y,R,z);x+=wo[i]+gap});return}}
      const nw=itemBlock(numLab(j),q.q||'',ind,ww,{extra:lh});
      const avail=ww-nw;const wds=opts.map((o,i)=>width(lab(i)+o,R,z));let per=opts.length;if(Math.max(...wds,0)>avail/per-3)per=Math.ceil(opts.length/2);if(Math.max(...wds,0)>avail/per-3)per=1;
      for(let i=0;i<opts.length;i+=per){const row=opts.slice(i,i+per);if(per===1){row.forEach((o,r)=>itemBlock(lab(i+r),o,ind+nw,avail))}else{need(lh);y+=lh;row.forEach((o,r)=>tx(lab(i+r)+o,sx(ind+nw+r*avail/per),y,R,z))}}})}
    else if(p.type==='match'){const A=splitItems(p.left),Bc=splitItems(p.right);const half=(ww-6)/2;const blk=(Math.max(A.length,Bc.length)+1)*lh;need(blk<(bottom()-m)*.4?blk:lh*2);y+=lh;
      tx(ar?'العمود (أ)':'Column A',sx(ind),y,B,z);tx(ar?'العمود (ب)':'Column B',sx(ind+half+6),y,B,z);
      const n=Math.max(A.length,Bc.length);for(let j=0;j<n;j++){const la=numLab(j),lb=ar?LETTERS_AR[j]+'- ':LETTERS_EN[j].toLowerCase()+') ';const a=A[j]!=null?lines(A[j],R,half-width(la,R,z)):[],b=Bc[j]!=null?lines(Bc[j],R,half-width(lb,R,z)):[];
        const k=Math.max(a.length,b.length);need(k*lh);const y0=y;[[a,la,0],[b,lb,half+6]].forEach(([L,lab,off])=>{const nw=width(lab,R,z);L.forEach((t,i)=>{const yy=y0+(i+1)*lh;if(i===0)tx(lab,sx(ind+off),yy,R,z);tx(t,sx(ind+off+nw),yy,R,z)})});y=y0+k*lh}}
    else if(p.type==='text'){const pad=p.boxed?3:0;const L=lines(p.body||'',R,ww-2*pad);const h=L.length*lh+2*pad;
      if(p.boxed&&h<bottom()-m-z*2){need(h+lh*.3);const y0=y+lh*.3;ops.push({t:'rect',x:ar?X0:X0+ind,y:y0,w:ww,h:h,w0:.35});y=y0+pad-lh*.25;L.forEach(t=>{y+=lh;tx(t,sx(ind+pad),y,R,z)});y+=pad+lh*.25}
      else L.forEach(t=>{need(lh);y+=lh;tx(t,sx(ind),y,R,z)});if(+p.lines)dotted(ind,+p.lines)}
    else if(p.type==='image'&&p.img&&imgs['p'+p.id]){const im=imgs['p'+p.id];let w=ww*(+p.pct||60)/100,h=w*im.height/im.width;const maxH=(bottom()-m)*.6;if(h>maxH){h=maxH;w=h*im.width/im.height}
      need(h+lh*.6);y+=lh*.4;ops.push({t:'img',k:'p'+p.id,x:(ar?X0+(ww-w)/2:X0+ind+(ww-w)/2),y,w,h});y+=h+lh*.2;if(+p.lines)dotted(ind,+p.lines)}
  }

  (d.qs||[]).forEach((q,i)=>{const parts=q.parts||[];const single=parts.length===1;const lab=ar?`س${dg(i+1)}/ `:`Q${i+1}/ `;const mk=marksText(q.marks,ar,dg);
    const title=(q.text||'').trim()||(single?(parts[0].text||''):'');const used=!(q.text||'').trim()&&single;
    const lw=width(lab,B,z),mw=mk?width(mk,B,z)+3:0;const TL=wrap(title,B,z,cw-lw-mw);const p0=parts[0]||{};const n0=p0.type==='match'?Math.max(splitItems(p0.left).length,splitItems(p0.right).length)+1:p0.type==='mcq'?(p0.mcq||[]).length:splitItems(p0.items).length;need(TL.length*lh+lh*(single?.6+Math.min(Math.max(n0,1),6):1.5));
    TL.forEach((t,j)=>{y+=lh;if(j===0){tx(lab,sx(0),y,B,z);if(mk)tx(mk,ex(0),y,B,z,{al:'end'})}tx(t,sx(lw),y,B,z)});if(!TL.length){y+=lh;tx(lab,sx(0),y,B,z);if(mk)tx(mk,ex(0),y,B,z,{al:'end'})}
    parts.forEach((p,pi)=>{if(single){if(!used&&p.text){const L=wrap(p.text,B,z,cw-lw);L.forEach(t=>{need(lh);y+=lh;tx(t,sx(lw),y,B,z)})}part(p,lw,true)}
      else{const pl=ar?LET[pi]+'- ':LET[pi]+') ';const pm=marksText(p.marks,ar,dg);const plw=width(pl,B,z),pmw=pm?width(pm,R,z)+3:0;const L=wrap(p.text||'',B,z,cw-lw-plw-pmw);need(Math.max(1,L.length)*lh+lh*1.2);
        (L.length?L:['']).forEach((t,j)=>{y+=lh;if(j===0){tx(pl,sx(lw),y,B,z);if(pm)tx(pm,ex(0),y,R,z,{al:'end'})}tx(t,sx(lw+plw),y,B,z)});part(p,lw+plw,false);y+=lh*.2}});
    y+=lh*.35});

  /* ---- الختام ---- */
  if(d.closing||d.teacher||d.principal){need(lh*3.2);y+=lh*.6;if(d.closing){y+=lh;tx(d.closing,PW/2,y,B,z,{dir:ar?'rtl':'ltr',al:'center'})}
    if(d.teacher||d.principal){const cwd=d.closing?width(d.closing,B,z)/2+z*2:0;const side=Math.max(d.teacher?width(d.teacher,B,z):0,d.principal?width(d.principal,B,z):0);if(!d.closing||side>cw/2-cwd)y+=lh*1.4;if(d.teacher)tx(d.teacher,X0,y,B,z,{dir:'rtl',al:'left'});if(d.principal)tx(d.principal,X1,y,B,z,{dir:'rtl',al:'right'})}}

  /* ---- التذييل والإطار ---- */
  const n=pages.length;pages.forEach((pg,i)=>{if(d.border)pg.unshift({t:'rect',x:m*.45,y:m*.45,w:PW-m*.9,h:PH-m*.9,w0:A5?.4:.55});
    if(n>1){const fz=z*.78;pg.push({t:'tx',s:`الصفحة ${hdg(d)(i+1)} من ${hdg(d)(n)}`,x:PW/2,y:PH-m*.55-1,f:R,z:fz,dir:'rtl',al:'center'});
      if(i<n-1)pg.push({t:'tx',s:'يُتبع في الصفحة التالية ←',x:m,y:PH-m*.55-1,f:B,z:fz,dir:'rtl',al:'left'})}});
  return {pages,PW,PH,A5};
}

export function drawPage(g,L,i,k,imgs={}){g.save();g.setTransform(k,0,0,k,0,0);g.fillStyle='#fff';g.fillRect(0,0,L.PW,L.PH);g.fillStyle='#000';g.strokeStyle='#000';
  for(const o of L.pages[i]){if(o.t==='tx'){g.font=fstr(o.f,o.z);g.direction=o.dir;g.textAlign=o.al;g.fillText(o.s,o.x,o.y)}
    else if(o.t==='ln'){g.beginPath();g.lineWidth=o.w;g.setLineDash(o.dash||[]);g.moveTo(o.x1,o.y1);g.lineTo(o.x2,o.y2);g.stroke();g.setLineDash([])}
    else if(o.t==='rect'){g.lineWidth=o.w0||.4;g.strokeRect(o.x,o.y,o.w,o.h)}
    else if(o.t==='img'&&imgs[o.k])g.drawImage(imgs[o.k],o.x,o.y,o.w,o.h)}g.restore()}
