/* العقود والعرائض داخل ورقة: سجل المستندات، والأشخاص المحفوظون، والأطراف، والتفاصيل، والبنود، والمعاينة، وملف PDF */
import {FONTS,fontKeys,layout,drawPage,money,group,fmtD,dayName,today,toAr,toEn,num,parseD} from './engine.js';
import {CATS,TEMPLATES,tplById} from './templates.js';
import {shrink,grayFlate,writePdf} from '../exam/exam.js';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10);
const BL='……………………';const LATIN=/[A-Za-z]/;
const IDT=['البطاقة الوطنية','هوية الأحوال المدنية','جواز السفر','بطاقة السكن'];
const PFIELDS=[['name','الاسم الرباعي واللقب'],['nid','رقم المستمسك'],['addr','السكن'],['job','المهنة (اختياري)'],['phone','رقم الهاتف (اختياري)'],['cap','الصفة (اختياري)']];

const loaded=new Map();
function loadFont(k){if(loaded.has(k))return loaded.get(k);const [fam,file,w]=FONTS[k];const p=(async()=>{const f=new FontFace(fam,`url(${new URL(file,import.meta.url).href})`,{weight:w});await f.load();document.fonts.add(f)})().catch(e=>{loaded.delete(k);throw e});loaded.set(k,p);return p}

function newDoc(t){const v={};for(const f of t.fields)if(f.def!=null)v[f.k]=f.def;const p={};for(const x of t.parties)p[x.k]={g:'m',idt:'البطاقة الوطنية'};
  return {id:uid(),tpl:t.id,updated:Date.now(),v,p,w:['',''],off:{},ov:{},extra:'',place:'',date:today(),no:'',copies:'2',font:'naskh',size:'m',digits:'ar',ids:true,initials:true}}

/* ---------- بناء المستند إلى كتل للمحرك ---------- */
function ctx(d,t){const dg=d.digits!=='en';const D=s=>{s=String(s??'');return dg?s.replace(/\S+/g,w=>LATIN.test(w)?w:toAr(w)):toEn(s)};const v=d.v;
  const S=(k,def)=>{const x=String(v[k]??'').trim();return x?D(x):(def!==undefined?def:BL)};
  const party=k=>d.p[k]||{};const gg=(k,m,f)=>party(k).g==='f'?f:m;
  const noid=k=>{const x=t.parties.find(q=>q.k===k);return x&&x.noid};
  const P=(k,me)=>{const p=party(k);const parts=[(me?'':p.g==='f'?'السيدة ':'السيد ')+(p.name?D(p.name.trim()):BL)];if(p.cap)parts.push(D(p.cap));
    if(!(noid(k)&&!p.nid))parts.push(`${gg(k,'حامل','حاملة')} ${p.idt||'البطاقة الوطنية'} المرقمة (${p.nid?D(p.nid):BL})`);parts.push(`${gg(k,'الساكن','الساكنة')} في ${p.addr?D(p.addr):BL}`);
    if(p.job)parts.push(`${gg(k,'المهنة','المهنة')}: ${D(p.job)}`);if(p.phone)parts.push(`رقم الهاتف (${D(p.phone)})`);return parts.join('، ')};
  const cur=v.cur||'دينار عراقي';
  return {v,dg,D,S,B:BL,P,Pg:P,Me:k=>P(k,1),n:k=>num(v[k]),G:n=>group(n,dg),M:k=>money(v[k],cur,dg)||`مبلغ قدره (${BL}) ${cur}`,Mv:n=>money(n,cur,dg)||`(${BL}) ${cur}`,
    d:k=>fmtD(v[k],dg)||'\u00A0\u00A0\u00A0/\u00A0\u00A0\u00A0/\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0',fd:s=>fmtD(s,dg),L:k=>String(v[k]||'').split('\n').map(x=>x.trim()).filter(Boolean).map(D)}}
function clauseList(d,t,c){const base=t.clauses?t.clauses(c):[];const out=base.map(x=>({...x,s:d.ov[x.id]!=null?d.ov[x.id]:x.s,on:!(x.opt&&d.off[x.id]),edited:d.ov[x.id]!=null,auto:x.s}));
  if(t.kind==='contract')out.push({id:'copies',s:`حُرِّر هذا العقد من ${({3:'ثلاث نسخ أصلية متطابقة',4:'أربع نسخ أصلية متطابقة'})[+d.copies]||'نسختين أصليتين متطابقتين'}، بيد كل طرف نسخة للعمل بموجبها، وقد وقّع عليه الطرفان${t.wit?' والشهود':''} بعد قراءته وفهم مضمونه.`,on:true});
  return out}
export function build(d){const t=tplById(d.tpl);const c=ctx(d,t);const blocks=[];const D=c.D;const date=fmtD(d.date,c.dg);const pk=x=>x.k;
  const signCols=t.parties.filter(x=>x.sign!==false).map(x=>({title:x.side?`${x.side}`+(x.role!==x.side?` (${x.role})`:''):x.role,name:(d.p[x.k]||{}).name?D(d.p[x.k].name):'',mark:(d.p[x.k]||{}).mark?'mk_'+x.k:null}));
  const wit=t.wit?Array.from({length:t.wit},(_,i)=>({title:i?'الشاهد الثاني':'الشاهد الأول',name:d.w[i]?D(d.w[i]):''})):[];
  const ids=d.ids?t.parties.map(x=>({title:`${x.role}: ${(d.p[x.k]||{}).name||''}`,f:(d.p[x.k]||{}).idF?'idF_'+x.k:null,b:(d.p[x.k]||{}).idB?'idB_'+x.k:null})):[];
  if(t.kind==='letter'){const L=t.letter(c);blocks.push({t:'meta',l:'التاريخ: '+(date||'\u00A0\u00A0\u00A0/\u00A0\u00A0\u00A0/\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0'),r:d.no?'العدد: '+D(d.no):''},{t:'gap',h:.6});
    blocks.push({t:'p',lab:'إلى/ ',s:L.to,al:'right'});if(L.court)L.pre.forEach(([a,b])=>blocks.push({t:'p',lab:a,s:b}));blocks.push({t:'p',lab:'م/ ',s:L.subj,al:'right'});
    if(!L.court&&L.pre)L.pre.forEach(([a,b])=>blocks.push({t:'p',lab:a,s:b}));blocks.push({t:'gap',h:.4});if(L.greet!=='')blocks.push({t:'p',s:L.greet||'تحية طيبة وبعد...',al:'right'});
    L.body.forEach(s=>blocks.push({t:'p',s}));if(d.extra)d.extra.split('\n').filter(x=>x.trim()).forEach(s=>blocks.push({t:'p',s:D(s)}));
    blocks.push({t:'gap',h:.5},{t:'p',s:L.end,b:1,al:'center'});const p=d.p.a||{};
    blocks.push({t:'signer',title:t.parties[0].role,mark:p.mark?'mk_a':null,rows:[p.name?D(p.name):'الاسم: '+BL,p.phone?'الهاتف: '+D(p.phone):'',p.addr&&!L.court?'العنوان: '+D(p.addr):'']});
    const att=c.L('att');if(att.length)blocks.push({t:'cc',label:'المرفقات:',items:att});const cc=c.L('cc');if(cc.length)blocks.push({t:'cc',items:cc});
    return {blocks,font:d.font,size:d.size,digits:d.digits,ids}}
  blocks.push({t:'meta',r:d.no?(t.kind==='contract'?'رقم العقد: ':'الرقم: ')+D(d.no):'',l:d.place&&t.kind!=='contract'?'المكان: '+D(d.place):''});
  blocks.push({t:'title',s:t.title(c)});
  const cl=clauseList(d,t,c).filter(x=>x.on&&String(x.s).trim());
  if(t.kind==='contract'){const where=d.place?`، في ${D(d.place)}`:'';
    blocks.push({t:'p',s:`إنه في يوم ${dayName(d.date)||'…………'} الموافق ${date||'\u00A0\u00A0\u00A0/\u00A0\u00A0\u00A0/\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0'}${where}، تم الاتفاق والتراضي بين كل من:`});
    t.parties.forEach((x,i)=>blocks.push({t:'p',lab:`${x.side||(i?'الطرف الثاني':'الطرف الأول')}${x.role!==x.side?` (${x.role})`:''}: `,s:c.P(x.k)+'.',ind:3}));
    blocks.push({t:'p',s:'وقد اتفق الطرفان، وهما بكامل الأهلية المعتبرة شرعاً وقانوناً، على ما يأتي:'});
    const extra=String(d.extra||'').split('\n').map(s=>s.trim()).filter(Boolean).map(D);const items=cl.map(x=>x.s);const last=items.pop();
    blocks.push({t:'clauses',items:[...items,...extra,last]});if(t.after)blocks.push(...t.after(c));
  }else{blocks.push({t:'gap',h:.3});cl.forEach(x=>blocks.push({t:'p',s:x.s}));String(d.extra||'').split('\n').filter(s=>s.trim()).forEach(s=>blocks.push({t:'p',s:D(s)}));
    blocks.push({t:'meta',l:'التاريخ: '+(date||'\u00A0\u00A0\u00A0/\u00A0\u00A0\u00A0/\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0')})}
  blocks.push({t:'sign',cols:signCols,wit,thumb:t.thumb!==false});
  return {blocks,font:d.font,size:d.size,digits:d.digits,ids,initials:d.initials&&t.kind==='contract'?signCols.map(s=>'توقيع '+s.title.replace(/ \(.*\)/,'')):null}}

let css=false;
function addCss(){if(css)return;css=true;const s=document.createElement('style');s.textContent=`
.kx{position:fixed;inset:0;z-index:60;background:var(--bg);display:flex;flex-direction:column;color:var(--ink)}
.kx-top{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--line)}.kx-top h2{flex:1;margin:0;font-family:var(--kufi);font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kx-top .btn{height:38px;padding:0 12px;font-size:13.5px}
.kx-tabs{display:flex;border-bottom:1px solid var(--line)}.kx-tabs button{flex:1;height:44px;color:var(--ink-3);font-weight:600;border-bottom:2px solid transparent;font-size:14px}.kx-tabs button.on{color:var(--ink);border-color:var(--ink)}
.kx-body{flex:1;overflow:auto;-webkit-overflow-scrolling:touch}.kx-wrap{max-width:720px;margin:0 auto;padding:14px 14px 90px}
.kx .sec{background:var(--surface);border:1px solid var(--line);border-radius:7px;padding:14px;margin-bottom:12px}.kx .sec>h3{margin:0 0 12px;font-size:14.5px;display:flex;align-items:center;gap:8px}.kx .sec>h3 span{flex:1}
.kx label.f{display:block;margin-bottom:10px}.kx label.f>span{display:block;font-size:12.5px;color:var(--ink-2);margin-bottom:5px;font-weight:500}
.kx input,.kx textarea,.kx select{width:100%;border:1px solid var(--line-2);border-radius:5px;background:var(--bg);color:var(--ink);padding:9px 11px;font:inherit;font-size:14.5px}
.kx textarea{min-height:64px;resize:vertical;line-height:1.7}.kx .g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.kx .kx-hint{font-size:12px;color:var(--ink-3);line-height:1.7;margin:-4px 0 10px}
.kx .chk{display:flex;align-items:center;gap:8px;font-size:13.5px;margin:2px 0 10px}.kx .chk input{width:auto}
.kx .kseg{display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap}.kx .kseg button{flex:1;min-width:64px;height:38px;border:1px solid var(--line-2);border-radius:6px;font-weight:600;font-size:13px;color:var(--ink-2)}.kx .kseg button.on{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink);color:var(--ink)}
.kx .lib{display:flex;align-items:center;gap:10px;padding:12px;border:1px solid var(--line);border-radius:7px;background:var(--surface);margin-bottom:10px}
.kx .lib .tx{flex:1;min-width:0}.kx .lib b{display:block;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kx .lib span{font-size:12px;color:var(--ink-3)}.kx .lib button,.kx .sm{height:34px;padding:0 10px;border:1px solid var(--line-2);border-radius:5px;font-size:12.5px;color:var(--ink-2);flex:none}
.kx .badge{display:inline-block;font-size:11.5px;padding:2px 7px;border-radius:10px;background:#f6e3b4;color:#6b4b00;margin-inline-start:6px;font-weight:600}.kx .badge.red{background:#f7d3d0;color:#8a1c12}
.kx .tpl{display:block;width:100%;text-align:start;padding:12px;border:1px solid var(--line);border-radius:7px;background:var(--surface);margin-bottom:8px}.kx .tpl b{display:block;font-size:14.5px;margin-bottom:3px}.kx .tpl span{font-size:12.5px;color:var(--ink-3);line-height:1.6}
.kx .gh{font-size:13px;color:var(--ink-3);font-weight:700;margin:16px 2px 8px}
.kx .cl{border:1px solid var(--line);border-radius:7px;padding:10px;margin-bottom:10px;background:var(--surface)}.kx .cl.off{opacity:.5}.kx .cl .h{display:flex;align-items:center;gap:8px;margin-bottom:6px;font-size:13px;font-weight:700}.kx .cl .h span{flex:1}.kx .cl .h input{width:auto}
.kx .marks{display:flex;gap:6px;overflow-x:auto;margin-bottom:10px}.kx .marks button{flex:none;height:48px;min-width:56px;border:1px solid var(--line-2);border-radius:6px;background:#fff;padding:3px;font-size:12px;color:#555}.kx .marks button.on{box-shadow:0 0 0 2px var(--ink)}.kx .marks img{height:40px;max-width:90px;object-fit:contain}
.kx .ids{display:flex;gap:8px;margin-bottom:10px}.kx .ids button{flex:1;height:64px;border:1px dashed var(--line-2);border-radius:6px;font-size:12.5px;color:var(--ink-2);overflow:hidden;position:relative}.kx .ids img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.kx .prev canvas{width:100%;display:block;margin-bottom:14px;box-shadow:0 2px 14px rgba(0,0,0,.18);background:#fff}
.kx .kbusy{position:absolute;inset:0;background:rgba(0,0,0,.45);display:grid;place-items:center;z-index:5}.kx .kbusy div{background:var(--surface);padding:18px 22px;border-radius:8px;font-weight:600}
`;document.head.appendChild(s)}

export async function openContracts(host){
  addCss();
  let st=(await host.load())||{};if(!Array.isArray(st.docs))st.docs=[];if(!Array.isArray(st.people))st.people=[];
  let marks=[];try{marks=(await host.marks())||[]}catch(e){}
  let d=null,tab='parties',saveT,q='';
  const ov=document.createElement('div');ov.className='kx';document.body.appendChild(ov);
  const persist=()=>{clearTimeout(saveT);saveT=setTimeout(()=>host.save(st),400)};
  const save=()=>{if(d){d.updated=Date.now();try{d.ltitle=docTitle(d)}catch(e){}const i=st.docs.findIndex(x=>x.id===d.id);if(i<0)st.docs.unshift(d);else st.docs[i]=d}persist()};
  const T=()=>tplById(d.tpl);
  /* حفظ الأطراف في «الأشخاص» لإعادة استعمالهم */
  function keepPeople(){if(!d)return;for(const k in d.p){const p=d.p[k];if(!p||!String(p.name||'').trim())continue;const key=x=>(x.nid&&p.nid&&toEn(x.nid)===toEn(p.nid))||x.name.trim()===p.name.trim();
      const o={name:p.name.trim(),g:p.g,idt:p.idt,nid:p.nid||'',addr:p.addr||'',job:p.job||'',phone:p.phone||'',idF:p.idF||null,idB:p.idB||null,t:Date.now()};const i=st.people.findIndex(key);
      if(i<0)st.people.unshift({id:uid(),...o});else st.people[i]={...st.people[i],...Object.fromEntries(Object.entries(o).filter(([,x])=>x))}}st.people=st.people.slice(0,300)}
  const leave=()=>{keepPeople();save();host.save(st)};
  const close=()=>{clearTimeout(saveT);if(d)keepPeople();host.save(st);ov.remove();host.onClose&&host.onClose()};
  const imgCache=new Map();const img=src=>{if(!src)return Promise.resolve(null);if(imgCache.has(src))return imgCache.get(src);const p=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});imgCache.set(src,p);return p};
  async function imgs(){const o={};for(const k in d.p){const p=d.p[k];if(p.idF)o['idF_'+k]=await img(p.idF);if(p.idB)o['idB_'+k]=await img(p.idB);if(p.mark){const m=marks.find(x=>x.id===p.mark);if(m)o['mk_'+k]=await img(m.src)}}return o}
  const fonts=()=>Promise.all(fontKeys(d).map(loadFont));
  const docTitle=e=>{const t=tplById(e.tpl);if(!t)return 'مستند';try{return t.kind==='letter'?(t.name+(e.v.subj&&e.v.subj!==t.name?': '+e.v.subj:'')):t.title(ctx(e,t))}catch(x){return t.name}};
  const daysLeft=e=>{const t=tplById(e.tpl);const x=t&&t.expiry&&t.expiry(e.v);const dd=x&&parseD(x);return dd?Math.round((dd-new Date(new Date().toDateString()))/864e5):null};

  /* ---- السجل ---- */
  function libView(){d=null;const list=st.docs.filter(e=>{if(!q)return true;const s=(docTitle(e)+' '+Object.values(e.p||{}).map(p=>p.name||'').join(' ')).toLowerCase();return s.includes(q.toLowerCase())});
    const soon=st.docs.map(e=>[e,daysLeft(e)]).filter(([,n])=>n!=null&&n<=45);
    ov.innerHTML=`<div class="kx-top"><button class="icon-btn" data-x="close" aria-label="رجوع">${host.icon('back')}</button><h2>العقود والعرائض</h2></div>
      <div class="kx-body"><div class="kx-wrap">
      <button class="btn primary wide" data-x="new" style="width:100%;height:46px;margin-bottom:10px">+ عقد أو طلب جديد</button>
      <button class="btn ghost wide" data-x="people" style="width:100%;margin-bottom:14px">الأشخاص المحفوظون (${st.people.length})</button>
      ${soon.length?`<div class="sec"><h3><span>تنبيه انتهاء الإيجار</span></h3>${soon.map(([e,n])=>`<p class="kx-hint" style="margin:0 0 6px">${esc(docTitle(e))} – ${esc((e.p.b||{}).name||'')}: ${n<0?`انتهى منذ ${-n} يوماً`:n===0?'ينتهي اليوم':`ينتهي بعد ${n} يوماً`}</p>`).join('')}</div>`:''}
      ${st.docs.length>4?`<input data-x="q" value="${esc(q)}" placeholder="بحث بالاسم أو نوع المستند" style="margin-bottom:12px">`:''}
      ${list.length?list.map(e=>{const n=daysLeft(e);const names=Object.values(e.p||{}).map(p=>p.name).filter(Boolean).join(' / ');return `<div class="lib"><div class="tx"><b>${esc(docTitle(e))}${n!=null&&n<=45?`<span class="badge${n<0?' red':''}">${n<0?'منتهٍ':n+' يوماً'}</span>`:''}</b><span>${esc(names||'بلا أسماء بعد')} · ${new Date(e.updated||Date.now()).toLocaleDateString('ar-IQ')}</span></div>
        <button data-open="${e.id}">فتح</button><button data-dup="${e.id}">نسخ</button><button data-del="${e.id}">حذف</button></div>`}).join(''):`<p class="kx-hint" style="text-align:center;margin-top:20px">${q?'لا نتائج':'لا توجد مستندات بعد. ابدأ بعقد أو طلب جديد.'}</p>`}
      <p class="kx-hint" style="margin-top:14px">النماذج استرشادية بالصيغ المتداولة في العراق، راجعها قبل التوقيع، ويُستحسن عرض العقود المهمة على محامٍ أو كاتب عدل.</p></div></div>`;
    const qi=ov.querySelector('[data-x="q"]');if(qi)qi.oninput=()=>{q=qi.value;const p=qi.selectionStart;libView();const n=ov.querySelector('[data-x="q"]');n.focus();n.selectionStart=n.selectionEnd=p}}
  function galleryView(){ov.innerHTML=`<div class="kx-top"><button class="icon-btn" data-x="lib" aria-label="رجوع">${host.icon('back')}</button><h2>اختر النموذج</h2></div>
      <div class="kx-body"><div class="kx-wrap">${CATS.map(cat=>`<div class="gh">${cat}</div>${TEMPLATES.filter(t=>t.cat===cat).map(t=>`<button class="tpl" data-tpl="${t.id}"><b>${t.name}</b><span>${t.desc}</span></button>`).join('')}`).join('')}
      <p class="kx-hint" style="margin-top:12px">اترك أي حقل فارغاً ليُطبع نقاطاً تُملأ باليد، فيصلح كل نموذج ورقةً فارغة أيضاً.</p></div></div>`}
  function peopleView(){ov.innerHTML=`<div class="kx-top"><button class="icon-btn" data-x="lib" aria-label="رجوع">${host.icon('back')}</button><h2>الأشخاص المحفوظون</h2></div>
      <div class="kx-body"><div class="kx-wrap"><p class="kx-hint">يُحفظ كل طرف تكتب بياناته في أي عقد، لتختاره في العقود التالية دون إعادة كتابة.</p>
      ${st.people.length?st.people.map(p=>`<div class="lib"><div class="tx"><b>${esc(p.name)}</b><span>${esc([p.nid,p.addr].filter(Boolean).join(' · '))}</span></div><button data-pdel="${p.id}">حذف</button></div>`).join(''):'<p class="kx-hint" style="text-align:center">لا يوجد أشخاص بعد.</p>'}</div></div>`}

  /* ---- المحرر ---- */
  function edit(e){d=e;tab='parties';shell()}
  function shell(){const t=T();const tabs=[['parties','الأطراف'],['details','التفاصيل'],...(t.kind!=='letter'?[['clauses','البنود']]:[]),['prev','المعاينة']];
    ov.innerHTML=`<div class="kx-top"><button class="icon-btn" data-x="lib" aria-label="رجوع">${host.icon('back')}</button><h2>${esc(t.name)}</h2>
      <button class="btn ghost" data-x="savenow" title="حفظ في المشاريع المحفوظة">${host.icon('check')}حفظ</button><button class="btn ghost" data-x="print" aria-label="طباعة">${host.icon('printer')}</button><button class="btn primary" data-x="pdf">${host.icon('pdf')}PDF</button></div>
      <div class="kx-tabs">${tabs.map(([k,n])=>`<button data-t="${k}" class="${tab===k?'on':''}">${n}</button>`).join('')}</div>
      <div class="kx-body"><div class="kx-wrap" id="kxMain"></div></div>`;
    const m=ov.querySelector('#kxMain');({parties:partiesView,details:detailsView,clauses:clausesView,prev:prevView})[tab](m)}
  const keep=fn=>{const b=ov.querySelector('.kx-body');const s=b?b.scrollTop:0;fn();const n=ov.querySelector('.kx-body');if(n)n.scrollTop=s};
  const seg=(attr,cur,opts)=>`<div class="kseg">${opts.map(([v,n])=>`<button ${attr}="${v}" class="${String(cur)===String(v)?'on':''}">${n}</button>`).join('')}</div>`;

  function partiesView(m){const t=T();
    m.innerHTML=t.parties.map(x=>{const p=d.p[x.k]||(d.p[x.k]={g:'m',idt:'البطاقة الوطنية'});return `<div class="sec"><h3><span>${x.side||''}${x.side&&x.side!==x.role?' – ':''}${x.role}</span></h3>
      ${st.people.length?`<select data-pick="${x.k}" style="margin-bottom:10px"><option value="">اختيار من الأشخاص المحفوظين…</option>${st.people.map(o=>`<option value="${o.id}">${esc(o.name)}</option>`).join('')}</select>`:''}
      ${seg(`data-pg="${x.k}" data-v`,p.g,[['m','ذكر'],['f','أنثى']])}
      <label class="f"><span>الاسم الرباعي واللقب</span><input data-pf="${x.k}:name" value="${esc(p.name)}" dir="auto"></label>
      <div class="g2"><label class="f"><span>المستمسك</span><select data-pf="${x.k}:idt">${IDT.map(o=>`<option ${p.idt===o?'selected':''}>${o}</option>`).join('')}</select></label><label class="f"><span>رقمه</span><input data-pf="${x.k}:nid" value="${esc(p.nid)}" inputmode="numeric" dir="auto"></label></div>
      <label class="f"><span>السكن</span><input data-pf="${x.k}:addr" value="${esc(p.addr)}" placeholder="بغداد، الكرادة، محلة ٩٠٥، زقاق ١٢، دار ٣٤" dir="auto"></label>
      <div class="g2"><label class="f"><span>المهنة (اختياري)</span><input data-pf="${x.k}:job" value="${esc(p.job)}" dir="auto"></label><label class="f"><span>الهاتف (اختياري)</span><input data-pf="${x.k}:phone" value="${esc(p.phone)}" inputmode="tel" dir="auto"></label></div>
      <label class="f"><span>الصفة (اختياري)</span><input data-pf="${x.k}:cap" value="${esc(p.cap)}" placeholder="بصفته مديراً مفوضاً لشركة … / بالوكالة عن …" dir="auto"></label>
      <label class="f"><span>صور المستمسك (تُرفق بالحجم الحقيقي في آخر المستند)</span></label><div class="ids"><button data-idimg="${x.k}:idF">${p.idF?`<img src="${p.idF}" alt="">`:'الوجه'}</button><button data-idimg="${x.k}:idB">${p.idB?`<img src="${p.idB}" alt="">`:'الظهر'}</button>${p.idF||p.idB?`<button data-idclr="${x.k}" style="flex:.4">إزالة</button>`:''}</div>
      ${x.sign!==false&&marks.length?`<label class="f"><span>التوقيع أو الختم (من «التوقيع والختم»)</span></label><div class="marks"><button data-mk="${x.k}:" class="${!p.mark?'on':''}">بلا</button>${marks.map(mk=>`<button data-mk="${x.k}:${mk.id}" class="${p.mark===mk.id?'on':''}"><img src="${mk.src}" alt=""></button>`).join('')}</div>`:''}</div>`}).join('')+
      (t.wit?`<div class="sec"><h3><span>الشهود</span></h3>${Array.from({length:t.wit},(_,i)=>`<label class="f"><span>${i?'الشاهد الثاني':'الشاهد الأول'} (اختياري)</span><input data-wit="${i}" value="${esc(d.w[i])}" dir="auto"></label>`).join('')}<p class="kx-hint">اتركه فارغاً ليكتب الشاهد اسمه بيده.</p></div>`:'');
    m.querySelectorAll('[data-pf]').forEach(el=>el.addEventListener(el.tagName==='SELECT'?'change':'input',()=>{const [k,f]=el.dataset.pf.split(':');d.p[k][f]=el.value;save()}));
    m.querySelectorAll('[data-wit]').forEach(el=>el.addEventListener('input',()=>{d.w[+el.dataset.wit]=el.value;save()}));
    m.querySelectorAll('[data-pick]').forEach(el=>el.onchange=()=>{const o=st.people.find(x=>x.id===el.value);if(!o)return;const k=el.dataset.pick;d.p[k]={...d.p[k],name:o.name,g:o.g||'m',idt:o.idt||'البطاقة الوطنية',nid:o.nid,addr:o.addr,job:o.job,phone:o.phone,idF:o.idF,idB:o.idB};save();keep(shell)})}

  const fieldHtml=f=>{const v=d.v[f.k]??'';const L=`<span>${f.label}</span>`;
    if(f.t==='sel')return `<label class="f">${L}<select data-v="${f.k}">${f.opts.map(o=>`<option ${v===o?'selected':''}>${o}</option>`).join('')}</select></label>`;
    if(f.t==='area')return `<label class="f">${L}<textarea data-v="${f.k}" dir="auto" placeholder="${esc(f.ph||'')}">${esc(v)}</textarea></label>`;
    if(f.t==='date')return `<label class="f">${L}<input type="date" data-v="${f.k}" value="${esc(v)}"></label>`;
    if(f.t==='money'){const n=num(v);return `<label class="f">${L}<input data-v="${f.k}" value="${esc(v)}" inputmode="numeric" placeholder="${esc(f.ph||'')}" dir="auto"><span class="kx-hint" data-mw="${f.k}" style="display:block;margin:5px 0 0">${n?esc(money(v,d.v.cur,false)):''}</span></label>`}
    return `<label class="f">${L}<input data-v="${f.k}" value="${esc(v)}" ${f.t==='num'?'inputmode="numeric"':''} ${f.t==='combo'?`list="kxl_${f.k}"`:''} placeholder="${esc(f.ph||'')}" dir="auto">${f.t==='combo'?`<datalist id="kxl_${f.k}">${f.opts.map(o=>`<option value="${esc(o)}">`).join('')}</datalist>`:''}</label>`};
  function detailsView(m){const t=T();const fs=t.fields.filter(f=>!f.show||f.show(d.v));
    m.innerHTML=`<div class="sec"><h3><span>${esc(t.name)}</span></h3>${fs.map(fieldHtml).join('')}
      ${t.kind==='letter'?`<label class="f"><span>فقرات إضافية (فقرة في كل سطر، اختياري)</span><textarea data-x="extra" dir="auto">${esc(d.extra)}</textarea></label>`:''}</div>
      <div class="sec"><h3><span>التاريخ والمكان</span></h3><div class="g2"><label class="f"><span>التاريخ</span><input type="date" data-d="date" value="${esc(d.date)}"></label>
      <label class="f"><span>${t.kind==='letter'?'العدد (اختياري)':'رقم المستند (اختياري)'}</span><input data-d="no" value="${esc(d.no)}" dir="auto"></label></div>
      ${t.kind!=='letter'?`<label class="f"><span>مكان التحرير (اختياري)</span><input data-d="place" value="${esc(d.place)}" placeholder="بغداد" dir="auto"></label>`:''}
      ${t.kind==='contract'?`<label class="f"><span>عدد النسخ الأصلية</span><select data-d="copies">${[2,3,4].map(n=>`<option ${+d.copies===n?'selected':''}>${n}</option>`).join('')}</select></label>`:''}</div>
      <div class="sec"><h3><span>الشكل</span></h3><label class="f"><span>الخط</span></label>${seg('data-s="font" data-v',d.font,[['naskh','نسخ تقليدي'],['modern','حديث']])}
      <label class="f"><span>الحجم</span></label>${seg('data-s="size" data-v',d.size,[['s','صغير'],['m','متوسط'],['l','كبير']])}
      <label class="f"><span>الأرقام</span></label>${seg('data-s="digits" data-v',d.digits,[['ar','١ ٢ ٣'],['en','1 2 3']])}
      <label class="chk"><input type="checkbox" data-c="ids" ${d.ids?'checked':''}>إرفاق صور المستمسكات في صفحة أخيرة</label>
      ${t.kind==='contract'?`<label class="chk"><input type="checkbox" data-c="initials" ${d.initials?'checked':''}>توقيع مختصر للطرفين أسفل كل صفحة إن تعددت الصفحات</label>`:''}</div>
      <button class="btn ghost wide" data-x="delete" style="width:100%">حذف هذا المستند</button>`;
    m.querySelectorAll('[data-v]').forEach(el=>el.addEventListener(el.tagName==='SELECT'?'change':'input',()=>{const k=el.dataset.v;d.v[k]=el.value;save();
      const mw=m.querySelector(`[data-mw="${k}"]`);if(mw){const n=num(el.value);mw.textContent=n?money(el.value,d.v.cur,false):''}
      if(el.tagName==='SELECT'&&t.fields.some(f=>f.show))keep(shell)}));
    m.querySelectorAll('[data-d]').forEach(el=>el.addEventListener(el.tagName==='SELECT'?'change':'input',()=>{d[el.dataset.d]=el.value;save()}));
    m.querySelectorAll('[data-c]').forEach(el=>el.onchange=()=>{d[el.dataset.c]=el.checked;save()});
    const ex=m.querySelector('[data-x="extra"]');if(ex)ex.oninput=()=>{d.extra=ex.value;save()}}
  function clausesView(m){const t=T();const c=ctx(d,t);const cl=clauseList(d,t,c);
    m.innerHTML=`<p class="kx-hint">النص يُكتب تلقائياً من البيانات. أطفئ البند الاختياري الذي لا تريده، أو عدّل نص أي بند بيدك.</p>`+cl.map((x,i)=>`<div class="cl${x.on?'':' off'}"><div class="h">${x.opt?`<input type="checkbox" data-on="${x.id}" ${x.on?'checked':''}>`:''}<span>${i<9?['أولاً','ثانياً','ثالثاً','رابعاً','خامساً','سادساً','سابعاً','ثامناً','تاسعاً'][i]+' · ':''}${x.opt?'اختياري':'أساسي'}${x.edited?' · معدَّل بيدك':''}</span>${x.edited?`<button class="sm" data-reset="${x.id}">النص التلقائي</button>`:''}</div>
      ${x.id==='copies'?`<p style="margin:0;font-size:14px;line-height:1.8">${esc(x.s)}</p>`:`<textarea data-cl="${x.id}" dir="auto" rows="${Math.min(9,Math.ceil(String(x.s).length/42)+1)}">${esc(x.s)}</textarea>`}</div>`).join('')+
      `<div class="sec"><h3><span>بنود إضافية</span></h3><textarea data-x="extra" dir="auto" rows="4" placeholder="بند في كل سطر">${esc(d.extra)}</textarea><p class="kx-hint" style="margin-top:6px">تُرقَّم تلقائياً قبل البند الأخير.</p></div>`;
    m.querySelectorAll('[data-cl]').forEach(el=>el.addEventListener('input',()=>{d.ov[el.dataset.cl]=el.value;save()}));
    m.querySelectorAll('[data-on]').forEach(el=>el.onchange=()=>{if(el.checked)delete d.off[el.dataset.on];else d.off[el.dataset.on]=1;save();keep(shell)});
    const ex=m.querySelector('[data-x="extra"]');ex.oninput=()=>{d.extra=ex.value;save()}}

  async function prevView(m){m.innerHTML='<div class="prev"></div><p class="kx-hint" style="text-align:center">جارٍ التحضير…</p>';try{await fonts()}catch(e){host.toast('تعذّر تحميل الخط، تحقق من الاتصال')}
    const im=await imgs();const L=layout(build(d),im);const box=m.querySelector('.prev');const w=box.clientWidth||360;const k=w*Math.min(2,devicePixelRatio||1)/L.PW;
    L.pages.forEach((_,i)=>{const c=document.createElement('canvas');c.width=Math.round(L.PW*k);c.height=Math.round(L.PH*k);drawPage(c.getContext('2d'),L,i,k,im);box.appendChild(c)});
    m.querySelector('.kx-hint').textContent=L.pages.length===1?'صفحة واحدة A4':L.pages.length===2?'صفحتان A4':L.pages.length+' صفحات A4'}
  async function makePdf(){await fonts();const im=await imgs();const L=layout(build(d),im);const k=300/25.4;const c=document.createElement('canvas');c.width=Math.round(210*k);c.height=Math.round(297*k);const g=c.getContext('2d');const out=[];
    for(let i=0;i<L.pages.length;i++){drawPage(g,L,i,k,im);out.push(await grayFlate(c))}return writePdf(out,c.width,c.height,300)}
  const fname=()=>{const t=T();const n=(d.p.b&&d.p.b.name)||(d.p.a&&d.p.a.name)||'';return ([docTitle(d),n].filter(Boolean).join('_').replace(/[^\p{L}\p{N}]+/gu,'_').replace(/^_|_$/g,'')||'مستند')+'.pdf'};
  function busy(on,t){let el=ov.querySelector('.kbusy');if(!on){el&&el.remove();return}if(!el){el=document.createElement('div');el.className='kbusy';el.innerHTML='<div></div>';ov.appendChild(el)}el.firstChild.textContent=t}

  ov.addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b)return;const ds=b.dataset;
    if(ds.t){tab=ds.t;shell();return}
    if(ds.tpl){edit(newDoc(tplById(ds.tpl)));save();return}
    if(ds.open){edit(st.docs.find(e=>e.id===ds.open));return}
    if(ds.dup){const e=JSON.parse(JSON.stringify(st.docs.find(x=>x.id===ds.dup)));e.id=uid();e.updated=Date.now();e.date=today();st.docs.unshift(e);persist();libView();host.toast('نُسخ المستند بتاريخ اليوم');return}
    if(ds.del){if(!confirm('حذف هذا المستند نهائياً؟'))return;st.docs=st.docs.filter(e=>e.id!==ds.del);persist();libView();return}
    if(ds.pdel){st.people=st.people.filter(p=>p.id!==ds.pdel);persist();peopleView();return}
    if(ds.pg!=null&&ds.v){d.p[ds.pg].g=ds.v;save();keep(shell);return}
    if(ds.s){d[ds.s]=ds.v;save();keep(shell);return}
    if(ds.mk!=null){const [k,id]=ds.mk.split(':');d.p[k].mark=id||null;save();keep(shell);return}
    if(ds.idimg){const [k,f]=ds.idimg.split(':');host.pickImage(async src=>{d.p[k][f]=await shrink(src,1300);save();keep(shell)});return}
    if(ds.idclr){d.p[ds.idclr].idF=null;d.p[ds.idclr].idB=null;save();keep(shell);return}
    if(ds.reset){delete d.ov[ds.reset];save();keep(shell);return}
    const x=ds.x;if(!x)return;
    if(x==='close')close();
    if(x==='savenow'){keepPeople();save();clearTimeout(saveT);await host.save(st);host.toast('حُفظ في «المشاريع المحفوظة»، وتجده من زر المجلد');return}
    if(x==='lib'){if(d)leave();libView()}
    if(x==='new')galleryView();
    if(x==='people')peopleView();
    if(x==='delete'){if(!confirm('حذف هذا المستند نهائياً؟'))return;st.docs=st.docs.filter(e=>e.id!==d.id);d=null;persist();libView()}
    if(x==='pdf'||x==='print'){b.disabled=true;busy(true,'جارٍ إنشاء الملف…');try{keepPeople();save();const blob=await makePdf();busy(false);
        if(x==='pdf')await host.saveFile(fname(),blob);else await host.printPdf(blob,fname(),8268,11693)}catch(e){console.error(e);busy(false);host.toast('تعذّر إنشاء الملف')}finally{b.disabled=false}}
  });
  ov.backHandler=()=>{if(ov.querySelector('.kbusy'))return true;if(d){leave();libView()}else if(ov.querySelector('.tpl')||ov.querySelector('[data-pdel]')||ov.querySelector('.kx-top h2')?.textContent==='الأشخاص المحفوظون')libView();else close();return true};
  if(host.openId){const e=st.docs.find(x=>x.id===host.openId);if(e){libView=()=>{d=null;close()};edit(e);return}}
  libView();
}
