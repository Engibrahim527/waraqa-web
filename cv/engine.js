/* محرك السيرة الذاتية: تنسيق الصفحات بالنقاط (pt) ثم إخراجها PDF نصياً حقيقياً
   (يقرؤه نظام فرز السير ATS ويُنسخ نصه)، أو رسمها على canvas للمعاينة.
   الخطوط هي خطوط PDF القياسية (Helvetica / Times)، فلا حاجة لتضمين ملفات خطوط. */
import {AFM} from './afm.js';
import {shapeLine,glyphsWidth,textWidth} from './arabic.js';
let AR=null;export function setArabicFonts(f){AR=f}
const isAr=f=>f==='AR'||f==='ARB';const arF=f=>f==='ARB'?AR.b:AR.r;

export const PAPERS={A4:[595.28,841.89],Letter:[612,792]};
const FONTS={sans:{r:'Helvetica',b:'Helvetica-Bold',i:'Helvetica-Oblique'},serif:{r:'Times-Roman',b:'Times-Bold',i:'Times-Italic'},ar:{r:'AR',b:'ARB',i:'AR'}};
const CSSF={Helvetica:'Helvetica, Arial, sans-serif','Helvetica-Bold':'bold Helvetica, Arial, sans-serif','Helvetica-Oblique':'italic Helvetica, Arial, sans-serif',
  'Times-Roman':'"Times New Roman", Times, serif','Times-Bold':'bold "Times New Roman", Times, serif','Times-Italic':'italic "Times New Roman", Times, serif'};

// تحويل Unicode إلى WinAnsi (cp1252)
const CP={0x20AC:128,0x201A:130,0x0192:131,0x201E:132,0x2026:133,0x2020:134,0x2021:135,0x02C6:136,0x2030:137,0x0160:138,0x2039:139,0x0152:140,0x017D:142,
  0x2018:145,0x2019:146,0x201C:147,0x201D:148,0x2022:149,0x2013:150,0x2014:151,0x02DC:152,0x2122:153,0x0161:154,0x203A:155,0x0153:156,0x017E:158,0x0178:159};
export function toWin(s){const out=[];for(const ch of String(s||'')){const c=ch.codePointAt(0);
  if(c===9||c===10)out.push(32);else if(c<128&&c>=32)out.push(c);else if(c>=160&&c<256)out.push(c);else if(CP[c])out.push(CP[c]);
  else if(c===0x2212)out.push(45);else if(c===0x00A0)out.push(32);else out.push(63)}return out}
export const hasNonLatin=s=>/[^\u0000-\u024F\u2000-\u206F\u20AC\u2122]/.test(String(s||''));
const width=(s,f,z)=>{if(isAr(f))return textWidth(s,arF(f),z);const a=AFM[f];let w=0;for(const c of toWin(s))w+=a[c]||500;return w*z/1000};
function wrap(text,f,z,max){const out=[];
  for(const para of String(text||'').split('\n')){const words=para.split(/\s+/).filter(Boolean);let line='';
    for(const w of words){const t=line?line+' '+w:w;if(width(t,f,z)<=max||!line)line=t;else{out.push(line);line=w}}
    if(line)out.push(line)}return out}
const hex=c=>{const m=/^#?([0-9a-f]{6})$/i.exec(c||'');const n=m?parseInt(m[1],16):0;return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};

export const STANDARDS={
  ats:{name:'ATS عالمي (أمريكا، كندا، بريطانيا، أستراليا)',photo:false,personal:false,paper:'Letter'},
  europass:{name:'أوروبا (على نمط Europass)',photo:true,personal:true,paper:'A4'},
  gulf:{name:'الخليج والشرق الأوسط',photo:true,personal:true,paper:'A4'}
};
export const H_AR={summary:'الملخص المهني',exp:'الخبرة العملية',edu:'التعليم',skills:'المهارات',certs:'الشهادات والدورات',langs:'اللغات',projects:'المشاريع',personal:'البيانات الشخصية'};
export const H={summary:'PROFESSIONAL SUMMARY',exp:'WORK EXPERIENCE',edu:'EDUCATION',skills:'SKILLS',certs:'CERTIFICATIONS',langs:'LANGUAGES',projects:'PROJECTS',personal:'PERSONAL DETAILS'};

/* التنسيق: يعيد صفحات من عمليات رسم مستقلة عن وجهة الإخراج */
export function layout(cv,photoInfo){
  const [W,Hh]=PAPERS[cv.paper]||PAPERS.A4;const rtl=cv.lang==='ar'&&!!AR;const F=rtl?FONTS.ar:(FONTS[cv.font]||FONTS.sans);const HD=rtl?H_AR:H;const acc=cv.accent||'#1F3A68',ink='#1A1A1A',mute='#555555';
  const M=cv.paper==='Letter'?50:48,CW=W-2*M;const pages=[];let ops,y;
  const newPage=()=>{ops=[];pages.push(ops);y=M};newPage();
  const room=h=>{if(y+h>Hh-M){newPage();return true}return false};
  const text=(s,x,yy,f,z,c)=>{if(s)ops.push({t:'text',s,x,y:yy,f,z,c,w:width(s,f,z)})};
  const para=(s,f,z,c,x0=M,maxW=CW,lh=z*(rtl?1.6:1.32))=>{for(const l of wrap(s,f,z,maxW)){room(lh);text(l,x0,y+z,f,z,c);y+=lh}};
  const std=STANDARDS[cv.std]||STANDARDS.ats;
  // الرأس
  const showPhoto=std.photo&&cv.photo&&photoInfo;const pw=showPhoto?78:0,ph=showPhoto?98:0;const hw=CW-(showPhoto?pw+14:0);
  const top=y;
  for(const l of wrap(cv.name||(rtl?'الاسم الكامل':'Your Name'),F.b,24,hw)){text(l,M,y+24,F.b,24,ink);y+=28}
  if(cv.title){for(const l of wrap(cv.title,F.r,12.5,hw)){text(l,M,y+12.5,F.r,12.5,acc);y+=16}}
  y+=3;
  const contact=[cv.location,cv.phone,cv.email,...(cv.links||'').split('\n').map(s=>s.trim()).filter(Boolean)].filter(Boolean);
  let line='',parts=[];const flush=()=>{if(!line)return;let x=M;for(const p of parts){text(p.s,x,y+9.5,F.r,9.5,mute);
      if(p.uri)ops.push({t:'link',x,y,w:width(p.s,F.r,9.5),h:12,uri:p.uri});x+=width(p.s,F.r,9.5)}y+=rtl?16:13;line='';parts=[]};
  contact.forEach((c,i)=>{const sep=line?'  |  ':'';const t=line+sep+c;if(line&&width(t,F.r,9.5)>hw)flush();
    if(line)parts.push({s:'  |  '});const uri=/@/.test(c)&&!/\s/.test(c)?'mailto:'+c:/^(https?:\/\/|www\.|linkedin\.com|github\.com)/i.test(c)?(/^https?:/i.test(c)?c:'https://'+c):null;
    parts.push({s:c,uri});line=line?line+'  |  '+c:c});flush();
  if(showPhoto){ops.push({t:'img',x:W-M-pw,y:top,w:pw,h:ph,...photoInfo});y=Math.max(y,top+ph)}
  y+=6;ops.push({t:'line',x1:M,y1:y,x2:W-M,y2:y,w:1.2,c:acc});y+=10;
  const head=k=>{room(40);y+=6;text(HD[k],M,y+(rtl?11:10.5),F.b,rtl?12:10.5,acc);y+=15;ops.push({t:'line',x1:M,y1:y,x2:W-M,y2:y,w:.5,c:'#BBBBBB'});y+=7};
  const bullets=(txt,z=10)=>{for(const b of String(txt||'').split('\n').map(s=>s.replace(/^[\s•\-–*·]+/,'').trim()).filter(Boolean)){
      const ls=wrap(b,F.r,z,CW-14);const lh=z*(rtl?1.6:1.32);ls.forEach((l,j)=>{room(lh);if(j===0)text('\u2022',M+3,y+z,F.r,z,ink);text(l,M+14,y+z,F.r,z,ink);y+=lh})}};
  const row=(left,right,f,z,c)=>{const rw=right?width(right,F.r,9.5)+8:0;const ls=wrap(left,f,z,CW-rw);room(z*1.35*ls.length);
    ls.forEach((l,j)=>{text(l,M,y+z,f,z,c);if(j===0&&right)text(right,W-M-width(right,F.r,9.5),y+z,F.r,9.5,mute);y+=z*(rtl?1.6:1.35)})};
  const dates=(a,b,cur)=>[a,cur?(rtl?'حتى الآن':'Present'):b].filter(Boolean).join(' \u2013 ');
  const order=['summary','exp','edu','skills','certs','projects','langs','personal'];
  for(const k of order){
    if(k==='summary'&&cv.summary){head(k);para(cv.summary,F.r,10.2,ink)}
    if(k==='exp'&&(cv.exp||[]).some(e=>e.role||e.org)){head(k);for(const e of cv.exp){if(!e.role&&!e.org)continue;room(48);
      row(e.role||'',dates(e.start,e.end,e.current),F.b,10.8,ink);row([e.org,e.place].filter(Boolean).join(rtl?'، ':', '),'',F.i,10,mute);y+=2;bullets(e.bullets);y+=7}}
    if(k==='edu'&&(cv.edu||[]).some(e=>e.degree||e.school)){head(k);for(const e of cv.edu){if(!e.degree&&!e.school)continue;room(40);
      row(e.degree||'',dates(e.start,e.end),F.b,10.8,ink);row([e.school,e.place].filter(Boolean).join(rtl?'، ':', ')+(e.grade?' \u2014 '+e.grade:''),'',F.i,10,mute);
      if(e.notes){y+=2;bullets(e.notes)}y+=7}}
    if(k==='skills'&&cv.skills){head(k);para(String(cv.skills).split(/[,،\n]/).map(s=>s.trim()).filter(Boolean).join('  \u2022  '),F.r,10,ink)}
    if(k==='certs'&&(cv.certs||[]).some(c=>c.name)){head(k);for(const c of cv.certs){if(!c.name)continue;row(c.name+(c.issuer?' \u2014 '+c.issuer:''),c.date||'',F.r,10,ink)}}
    if(k==='projects'&&(cv.projects||[]).some(p=>p.name)){head(k);for(const p of cv.projects){if(!p.name)continue;row(p.name,p.link||'',F.b,10.4,ink);if(p.desc)bullets(p.desc);y+=5}}
    if(k==='langs'&&(cv.langs||[]).some(l=>l.lang)){head(k);para(cv.langs.filter(l=>l.lang).map(l=>l.lang+(l.level?' ('+l.level+')':'')).join('  \u2022  '),F.r,10,ink)}
    if(k==='personal'&&std.personal){const p=cv.personal||{};const items=(rtl?[['الجنسية',p.nationality],['تاريخ الميلاد',p.dob],['الإقامة',p.visa],['إجازة السياقة',p.license]]:[['Nationality',p.nationality],['Date of Birth',p.dob],['Visa Status',p.visa],['Driving License',p.license]]).filter(x=>x[1]);
      if(items.length){head(k);for(const [a,b] of items){room(14);text(a+':',M,y+10,F.b,10,ink);text(b,M+(rtl?95:110),y+10,F.r,10,ink);y+=rtl?16:14}}}
  }
  // العربية: الصفحة نفسها معكوسة أفقياً (البداية يميناً)
  if(rtl)for(const pg of pages)for(const o of pg){
    if(o.t==='text'||o.t==='link'||o.t==='img')o.x=W-o.x-o.w;else if(o.t==='line'){o.x1=W-o.x1;o.x2=W-o.x2}}
  return {pages,W,H:Hh,rtl};
}

/* PDF نصي حقيقي */
export async function toPdf(L,meta,photoBytes){
  const enc=new TextEncoder(),parts=[];let len=0;const offs=[];const push=x=>{const u=typeof x==='string'?enc.encode(x):x;parts.push(u);len+=u.length};
  const fonts=['Helvetica','Helvetica-Bold','Helvetica-Oblique','Times-Roman','Times-Bold','Times-Italic'];
  const esc=s=>{let o='';for(const c of toWin(s)){if(c===40||c===41||c===92)o+='\\'+String.fromCharCode(c);else if(c>126)o+='\\'+c.toString(8).padStart(3,'0');else o+=String.fromCharCode(c)}return o};
  const pdfStr=s=>{s=String(s||'');if(!hasNonLatin(s))return '('+esc(s)+')';let h='FEFF';for(const c of s){const cp=c.codePointAt(0);if(cp>0xFFFF){const v=cp-0x10000;h+=(0xD800+(v>>10)).toString(16).padStart(4,'0')+(0xDC00+(v&1023)).toString(16).padStart(4,'0')}else h+=cp.toString(16).padStart(4,'0')}return '<'+h.toUpperCase()+'>'};
  // الخطوط العربية المستخدمة (تُضمَّن كاملة، مضغوطة)
  const arUsed={};for(const pg of L.pages)for(const o of pg)if(o.t==='text'&&isAr(o.f)){const F=arF(o.f);o.gs=shapeLine(o.s,F);const u=arUsed[o.f]||(arUsed[o.f]={F,g:new Map()});for(const x of o.gs)if(!u.g.has(x.g))u.g.set(x.g,x.u)}
  const arKeys=Object.keys(arUsed);
  const n0=3;let n=n0;const fontNo={};fonts.forEach(f=>fontNo[f]=n++);const arNo={};arKeys.forEach(k=>{arNo[k]={type0:n++,cid:n++,desc:n++,file:n++,tu:n++}});const imgNo=photoBytes?n++:0;const infoNo=n++;
  const pageObjs=L.pages.map(ops=>{const p={page:n++,content:n++,annots:[]};ops.filter(o=>o.t==='link').forEach(()=>p.annots.push(n++));return p});
  push('%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n');
  offs[1]=len;push(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`);
  offs[2]=len;push(`2 0 obj\n<< /Type /Pages /Kids [${pageObjs.map(p=>p.page+' 0 R').join(' ')}] /Count ${pageObjs.length} >>\nendobj\n`);
  fonts.forEach(f=>{offs[fontNo[f]]=len;push(`${fontNo[f]} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /${f} /Encoding /WinAnsiEncoding >>\nendobj\n`)});
  for(const k of arKeys){const {F,g}=arUsed[k],N=arNo[k],sc=1000/F.upm,nm=k==='ARB'?'IBMPlexSansArabic-Bold':'IBMPlexSansArabic-Regular';
    const gids=[...g.keys()].sort((a,b)=>a-b);
    offs[N.type0]=len;push(`${N.type0} 0 obj\n<< /Type /Font /Subtype /Type0 /BaseFont /${nm} /Encoding /Identity-H /DescendantFonts [${N.cid} 0 R] /ToUnicode ${N.tu} 0 R >>\nendobj\n`);
    offs[N.cid]=len;push(`${N.cid} 0 obj\n<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${nm} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${N.desc} 0 R /CIDToGIDMap /Identity /DW 500 /W [${gids.map(x=>`${x} [${Math.round(F.adv[x]*sc)}]`).join(' ')}] >>\nendobj\n`);
    offs[N.desc]=len;push(`${N.desc} 0 obj\n<< /Type /FontDescriptor /FontName /${nm} /Flags 32 /FontBBox [${F.bbox.map(v=>Math.round(v*sc)).join(' ')}] /ItalicAngle 0 /Ascent ${Math.round(F.asc*sc)} /Descent ${Math.round(F.desc*sc)} /CapHeight ${Math.round(F.cap*sc)} /StemV 80 /FontFile2 ${N.file} 0 R >>\nendobj\n`);
    const raw=new Uint8Array(F.buf);let data=raw,filt='';
    try{if(typeof CompressionStream!=='undefined'){const cs=new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate'));data=new Uint8Array(await new Response(cs).arrayBuffer());filt=' /Filter /FlateDecode'}}catch(e){data=raw;filt=''}
    offs[N.file]=len;push(`${N.file} 0 obj\n<< /Length ${data.length} /Length1 ${raw.length}${filt} >>\nstream\n`);push(data);push('\nendstream\nendobj\n');
    const h4=x=>x.toString(16).padStart(4,'0');const u16=str=>{let o='';for(const ch of str){const c=ch.codePointAt(0);if(c>0xFFFF){const v=c-0x10000;o+=h4(0xD800+(v>>10))+h4(0xDC00+(v&1023))}else o+=h4(c)}return o};
    let cm='/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n';
    for(let i=0;i<gids.length;i+=100){const ch=gids.slice(i,i+100);cm+=`${ch.length} beginbfchar\n`+ch.map(x=>`<${h4(x)}> <${u16(g.get(x))}>`).join('\n')+'\nendbfchar\n'}
    cm+='endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend';const cb=enc.encode(cm);
    offs[N.tu]=len;push(`${N.tu} 0 obj\n<< /Length ${cb.length} >>\nstream\n`);push(cb);push('\nendstream\nendobj\n')}
  if(photoBytes){offs[imgNo]=len;push(`${imgNo} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${photoBytes.w} /Height ${photoBytes.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${photoBytes.bytes.length} >>\nstream\n`);push(photoBytes.bytes);push('\nendstream\nendobj\n')}
  offs[infoNo]=len;push(`${infoNo} 0 obj\n<< /Title ${pdfStr(meta.title)} /Author ${pdfStr(meta.author)} /Creator (Waraqa) /Producer (Waraqa CV) >>\nendobj\n`);
  const fr=f=>'/F'+fonts.indexOf(f);const num=v=>(+v).toFixed(2);
  L.pages.forEach((ops,i)=>{const P=pageObjs[i];let s='';const Y=y=>L.H-y;
    for(const o of ops){
      if(o.t==='text'){const [r,g,b]=hex(o.c);const body=isAr(o.f)?'<'+o.gs.map(x=>x.g.toString(16).padStart(4,'0')).join('')+'>':pdfStr(o.s);s+=`BT ${num(r)} ${num(g)} ${num(b)} rg ${isAr(o.f)?'/'+o.f:fr(o.f)} ${num(o.z)} Tf ${num(o.x)} ${num(Y(o.y))} Td ${body} Tj ET\n`}
      else if(o.t==='line'){const [r,g,b]=hex(o.c);s+=`${num(r)} ${num(g)} ${num(b)} RG ${num(o.w)} w ${num(o.x1)} ${num(Y(o.y1))} m ${num(o.x2)} ${num(Y(o.y2))} l S\n`}
      else if(o.t==='img'&&photoBytes){s+=`q ${num(o.w)} 0 0 ${num(o.h)} ${num(o.x)} ${num(Y(o.y+o.h))} cm /Im0 Do Q\n`}}
    const links=ops.filter(o=>o.t==='link');
    offs[P.page]=len;push(`${P.page} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${num(L.W)} ${num(L.H)}] /Resources << /Font << ${fonts.map((f,k)=>`/F${k} ${fontNo[f]} 0 R`).join(' ')}${arKeys.map(k=>` /${k} ${arNo[k].type0} 0 R`).join('')} >>${photoBytes?` /XObject << /Im0 ${imgNo} 0 R >>`:''} >> /Contents ${P.content} 0 R${links.length?` /Annots [${P.annots.map(a=>a+' 0 R').join(' ')}]`:''} >>\nendobj\n`);
    const sb=enc.encode(s);offs[P.content]=len;push(`${P.content} 0 obj\n<< /Length ${sb.length} >>\nstream\n`);push(sb);push('\nendstream\nendobj\n');
    links.forEach((o,k)=>{offs[P.annots[k]]=len;push(`${P.annots[k]} 0 obj\n<< /Type /Annot /Subtype /Link /Border [0 0 0] /Rect [${num(o.x)} ${num(Y(o.y+o.h))} ${num(o.x+o.w)} ${num(Y(o.y))}] /A << /S /URI /URI ${pdfStr(o.uri)} >> >>\nendobj\n`)});
  });
  const xref=len;let x=`xref\n0 ${n}\n0000000000 65535 f \n`;for(let i=1;i<n;i++)x+=String(offs[i]||0).padStart(10,'0')+' 00000 n \n';
  push(x+`trailer\n<< /Size ${n} /Root 1 0 R /Info ${infoNo} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts,{type:'application/pdf'});
}

/* معاينة على canvas بالمقاس نفسه */
export function drawPage(ctx,L,i,k,photoImg){
  ctx.fillStyle='#fff';ctx.fillRect(0,0,L.W*k,L.H*k);
  for(const o of L.pages[i]){
    if(o.t==='text'&&isAr(o.f)){ctx.font=`${o.z*k}px ${o.f==='ARB'?'WaraqaArB':'WaraqaAr'}`;ctx.fillStyle=o.c;ctx.direction='rtl';ctx.textAlign='right';ctx.fillText(String(o.s).replace(/[+]?\d[\d \-\u2013]*\d/g,'\u2066$&\u2069'),(o.x+o.w)*k,o.y*k);ctx.direction='ltr';ctx.textAlign='left'}
    else if(o.t==='text'){ctx.font=`${CSSF[o.f].startsWith('bold')||CSSF[o.f].startsWith('italic')?CSSF[o.f].replace(/^(bold|italic) /,'$1 '+o.z*k+'px '):o.z*k+'px '+CSSF[o.f]}`;ctx.fillStyle=o.c;ctx.fillText(o.s,o.x*k,o.y*k)}
    else if(o.t==='line'){ctx.strokeStyle=o.c;ctx.lineWidth=o.w*k;ctx.beginPath();ctx.moveTo(o.x1*k,o.y1*k);ctx.lineTo(o.x2*k,o.y2*k);ctx.stroke()}
    else if(o.t==='img'&&photoImg)ctx.drawImage(photoImg,o.x*k,o.y*k,o.w*k,o.h*k)}
}

/* فحص المعايير العالمية */
const VERBS='achieved,administered,analyzed,architected,automated,boosted,built,championed,coached,collaborated,completed,conducted,configured,coordinated,created,cut,decreased,delivered,deployed,designed,developed,devised,directed,drove,earned,enabled,engineered,enhanced,established,evaluated,executed,expanded,facilitated,founded,generated,grew,guided,handled,headed,identified,implemented,improved,increased,initiated,inspected,installed,introduced,launched,led,maintained,managed,mentored,migrated,modernized,monitored,negotiated,optimized,orchestrated,organized,oversaw,performed,pioneered,planned,prepared,presented,processed,produced,programmed,promoted,proposed,provided,published,raised,recruited,redesigned,reduced,refactored,resolved,restructured,reviewed,revamped,saved,scaled,secured,simplified,solved,spearheaded,standardized,streamlined,strengthened,supervised,supported,taught,tested,trained,transformed,translated,upgraded,won,wrote,assisted,audited,calculated,communicated,compiled,consulted,controlled,coded,documented,drafted,edited,forecast,formulated,integrated,interviewed,investigated,measured,modeled,operated,outperformed,partnered,prioritized,researched,served,shipped,sold,surveyed,tracked'.split(',');
export function check(cv,L){
  const out=[];const add=(lv,t)=>out.push({lv,t});const std=STANDARDS[cv.std]||STANDARDS.ats;
  const all=JSON.stringify({...cv,photo:null});
  if(!cv.name)add('err','اكتب الاسم الكامل.');
  if(!cv.email)add('err','أضف البريد الإلكتروني، فهو وسيلة التواصل الأساسية لأصحاب العمل.');else if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cv.email))add('err','صيغة البريد الإلكتروني غير صحيحة.');
  if(!cv.phone)add('err','أضف رقم الهاتف مع رمز الدولة، مثل +964.');else if(!/^\+/.test(cv.phone.trim()))add('warn','اكتب الهاتف بالصيغة الدولية مع رمز الدولة (مثل +964 770 000 0000).');
  const ar=cv.lang==='ar';
  if(ar&&cv.std==='ats')add('tip','أنظمة الفرز الآلي في الشركات الغربية تتوقع سيرة بالإنجليزية. استخدم العربية للوظائف المحلية والعربية، وجهّز نسخة إنجليزية للشركات العالمية.');
  if(!ar&&hasNonLatin(all))add('err','توجد حروف عربية أو غير لاتينية. السيرة العالمية تُكتب بالإنجليزية، والحروف غير اللاتينية تظهر «?» في الملف.');
  if(!cv.title)add('tip','أضف المسمى الوظيفي المستهدف تحت الاسم (مثل مهندس مدني)، فهو أول ما يقرؤه نظام الفرز.');
  const sw=(cv.summary||'').split(/\s+/).filter(Boolean).length;
  if(!sw)add('warn','أضف ملخصاً مهنياً من 3 أو 4 أسطر: من أنت، وسنوات خبرتك، وأبرز إنجاز، وما تبحث عنه.');else if(sw<30)add('tip',`الملخص قصير (${sw} كلمة)، والمثالي 40 إلى 80 كلمة.`);else if(sw>100)add('warn',`الملخص طويل (${sw} كلمة)، اختصره إلى 80 كلمة أو أقل.`);
  if(!ar&&/\b(I|my|me)\b/.test(cv.summary||''))add('tip','تجنّب ضمائر المتكلم (I, my) في الملخص، فالأسلوب المهني يبدأ بالصفة مباشرة: Results-driven engineer with…');
  const ex=(cv.exp||[]).filter(e=>e.role||e.org);
  if(!ex.length)add('warn','أضف خبرة عملية واحدة على الأقل، أو تدريباً أو عملاً تطوعياً إن كنت حديث التخرج.');
  let nb=0,nq=0,nv=0,longB=0;
  ex.forEach(e=>{const nm=e.role||e.org;
    if(!e.role||!e.org)add('warn',`«${nm}»: اكتب المسمى الوظيفي واسم الجهة معاً.`);
    if(!e.start||(!e.end&&!e.current))add('warn',`«${nm}»: أكمل تاريخ البداية والنهاية (أو «حتى الآن»).`);
    const bs=String(e.bullets||'').split('\n').map(s=>s.replace(/^[\s•\-–*·]+/,'').trim()).filter(Boolean);
    if(bs.length<2)add('warn',`«${nm}»: اكتب من 3 إلى 5 نقاط إنجاز لهذه الوظيفة.`);else if(bs.length>7)add('tip',`«${nm}»: ${bs.length} نقاط كثيرة، اكتفِ بأقوى 5.`);
    bs.forEach(b=>{nb++;if(/\d/.test(b))nq++;const w=b.split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g,'');if(VERBS.includes(w)||/ed$/.test(w))nv++;if(b.split(/\s+/).length>32)longB++})});
  if(nb){if(!ar&&nv/nb<.6)add('warn','ابدأ كل نقطة بفعل إنجاز بصيغة الماضي (Led, Built, Reduced, Increased…) بدل «Responsible for».');
    if(nq/nb<.3)add('warn','أضف أرقاماً تقيس النتائج في نقاطك (نسبة، مبلغ، عدد، مدة)، مثل: Reduced costs by 18%. السير التي فيها أرقام تتقدّم في الفرز.');
    if(longB)add('tip',`${longB} من النقاط أطول من 32 كلمة، اجعل كل نقطة سطراً أو سطرين.`)}
  if(!(cv.edu||[]).some(e=>e.degree||e.school))add('warn','أضف المؤهل الدراسي.');
  const sk=String(cv.skills||'').split(/[,،\n]/).map(s=>s.trim()).filter(Boolean);
  if(sk.length<6)add('warn','أضف من 8 إلى 15 مهارة، واستخدم الكلمات نفسها الواردة في إعلان الوظيفة، فنظام الفرز يبحث عنها حرفياً.');else if(sk.length>25)add('tip','المهارات كثيرة، اختر الأقرب للوظيفة المستهدفة.');
  if(!(cv.langs||[]).some(l=>l.lang))add('tip','أضف اللغات ومستواها (Arabic: Native، English: C1).');
  else if(cv.std==='europass'&&(cv.langs||[]).some(l=>l.lang&&!/^(A1|A2|B1|B2|C1|C2|Native|اللغة الأم)/i.test(l.level||'')))add('tip','في أوروبا يُكتب مستوى اللغة بالإطار الأوروبي: A1 إلى C2، أو Native.');
  if(!/linkedin\.com/i.test(cv.links||''))add('tip','أضف رابط حسابك في LinkedIn، فأغلب مسؤولي التوظيف يفتحونه.');
  if(cv.std==='ats'){if(cv.photo)add('warn','في أمريكا وكندا وبريطانيا لا تُرفق صورة، لتجنب التمييز، وستُحذف من هذا القالب تلقائياً.');
    const p=cv.personal||{};if(p.dob||p.nationality)add('tip','تاريخ الميلاد والجنسية لا يُكتبان في سير أمريكا وبريطانيا، فلن يظهرا في هذا القالب.')}
  if(cv.std==='gulf'&&!cv.photo)add('tip','في الخليج يُفضَّل إرفاق صورة رسمية بخلفية فاتحة. يمكنك أخذها من «صورة شخصية» في ورقة.');
  if(cv.std==='gulf'&&!(cv.personal||{}).visa)add('tip','أضف حالة الإقامة أو التأشيرة (مثل Transferable visa أو Available to relocate)، فهي مهمة في الخليج.');
  const pages=L.pages.length,yrs=ex.length;
  if(pages>2)add('warn',`السيرة ${pages} صفحات، والمعيار العالمي صفحة أو صفحتان.`);else if(pages===2&&yrs<3&&cv.std==='ats')add('tip','لخبرة أقل من 10 سنوات تُفضَّل صفحة واحدة في السير الأمريكية.');
  const score=Math.max(0,Math.min(100,100-out.reduce((s,o)=>s+(o.lv==='err'?15:o.lv==='warn'?6:2),0)));
  return {items:out,score};
}

export const SAMPLE={std:'gulf',paper:'A4',font:'sans',accent:'#1F3A68',name:'Ahmed Kareem Al-Mosawi',title:'Civil Engineer | Site & Project Engineering',
  email:'ahmed.kareem@email.com',phone:'+964 770 123 4567',location:'Baghdad, Iraq',links:'linkedin.com/in/ahmedkareem',photo:null,
  personal:{nationality:'Iraqi',dob:'',visa:'Available to relocate',license:'Iraqi & International'},
  summary:'Civil engineer with 6 years of experience delivering residential and infrastructure projects worth over $25M. Skilled in site supervision, quantity surveying and AutoCAD/Primavera planning. Known for finishing projects ahead of schedule while keeping strict safety standards. Seeking a site engineering role in the GCC construction sector.',
  exp:[{role:'Site Engineer',org:'Al-Rafidain Construction Co.',place:'Baghdad',start:'Mar 2021',end:'',current:true,bullets:'Supervised construction of 120 residential units, completing the phase 6 weeks ahead of schedule\nReduced material waste by 14% by introducing weekly quantity reconciliation\nCoordinated 4 subcontractors and a team of 60 workers with zero lost-time incidents\nPrepared progress reports and BOQs reviewed by the client every month'},
    {role:'Junior Civil Engineer',org:'Babylon Engineering Consultants',place:'Hillah',start:'Jul 2018',end:'Feb 2021',current:false,bullets:'Designed drainage and road layouts for 3 municipal projects using AutoCAD Civil 3D\nInspected concrete works and approved 200+ test reports in line with ACI standards\nBuilt a Primavera P6 schedule template now used by the planning team'}],
  edu:[{degree:'B.Sc. Civil Engineering',school:'University of Baghdad',place:'Baghdad',start:'2014',end:'2018',grade:'GPA 3.4 / 4.0',notes:''}],
  skills:'Site Supervision, Quantity Surveying, BOQ Preparation, AutoCAD Civil 3D, Primavera P6, MS Project, Structural Inspection, HSE Compliance, Contract Administration, Team Leadership, Technical Reporting',
  certs:[{name:'Project Management Professional (PMP)',issuer:'PMI',date:'2023'},{name:'OSHA 30-Hour Construction',issuer:'OSHA',date:'2022'}],
  langs:[{lang:'Arabic',level:'Native'},{lang:'English',level:'C1'}],projects:[]};

export const SAMPLE_AR={std:'gulf',lang:'ar',paper:'A4',font:'sans',accent:'#1F3A68',name:'أحمد كريم الموسوي',title:'مهندس مدني | إشراف وتنفيذ مشاريع',
  email:'ahmed.kareem@email.com',phone:'+964 770 123 4567',location:'بغداد، العراق',links:'linkedin.com/in/ahmedkareem',photo:null,
  personal:{nationality:'عراقي',dob:'',visa:'مستعد للانتقال',license:'عراقية ودولية'},
  summary:'مهندس مدني بخبرة 6 سنوات في تنفيذ مشاريع سكنية وبنى تحتية تتجاوز قيمتها 25 مليون دولار. متمكن من الإشراف الموقعي وحساب الكميات والتخطيط ببرنامجي AutoCAD وPrimavera. معروف بإنجاز المشاريع قبل موعدها مع الالتزام الصارم بمعايير السلامة. أسعى إلى وظيفة مهندس موقع في قطاع الإنشاءات.',
  exp:[{role:'مهندس موقع',org:'شركة الرافدين للمقاولات',place:'بغداد',start:'آذار 2021',end:'',current:true,bullets:'أشرفتُ على إنشاء 120 وحدة سكنية وأنجزتُ المرحلة قبل موعدها بـ 6 أسابيع\nخفّضتُ هدر المواد بنسبة 14% باعتماد مطابقة أسبوعية للكميات\nنسّقتُ عمل 4 مقاولين ثانويين وفريق من 60 عاملاً دون أي إصابة عمل\nأعددتُ تقارير الإنجاز وجداول الكميات الشهرية للجهة المالكة'},
    {role:'مهندس مدني',org:'مكتب بابل للاستشارات الهندسية',place:'الحلة',start:'تموز 2018',end:'شباط 2021',current:false,bullets:'صمّمتُ مخططات تصريف المياه والطرق لـ 3 مشاريع بلدية ببرنامج AutoCAD Civil 3D\nفحصتُ أعمال الخرسانة وصادقتُ على أكثر من 200 تقرير فحص وفق مواصفات ACI\nبنيتُ نموذج جدولة في Primavera P6 يعتمده فريق التخطيط حالياً'}],
  edu:[{degree:'بكالوريوس هندسة مدنية',school:'جامعة بغداد',place:'بغداد',start:'2014',end:'2018',grade:'تقدير جيد جداً',notes:''}],
  skills:'الإشراف الموقعي، حساب الكميات، إعداد جداول الكميات، AutoCAD Civil 3D، Primavera P6، MS Project، الفحص الإنشائي، معايير السلامة، إدارة العقود، قيادة الفرق، كتابة التقارير الفنية',
  certs:[{name:'محترف إدارة المشاريع (PMP)',issuer:'PMI',date:'2023'},{name:'السلامة في الإنشاءات OSHA 30',issuer:'OSHA',date:'2022'}],
  langs:[{lang:'العربية',level:'اللغة الأم'},{lang:'الإنجليزية',level:'C1'}],projects:[]};
