/* شهادات التقدير داخل ورقة: اختيار القالب، والبيانات، وقائمة الأسماء، ثم ملف PDF بصفحة لكل اسم */
import {TEMPLATES,FONTS,PAGE,renderCert,dynBoxes,fontsFor} from './designs.js';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MONTHS_AR=['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'];
const MONTHS_EN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const today=ar=>{const d=new Date();return ar?`${d.getDate()} ${MONTHS_AR[d.getMonth()]} ${d.getFullYear()}`:`${MONTHS_EN[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`};
const TITLES={ar:['شهادة شكر وتقدير','شهادة تقدير','شهادة تميّز','شهادة تفوّق','شهادة إنجاز','شهادة تكريم','شهادة مشاركة','شهادة حضور','شهادة اجتياز دورة','شهادة تخرّج'],
  en:['Certificate of Appreciation','Certificate of Excellence','Certificate of Achievement','Certificate of Recognition','Certificate of Honor','Certificate of Participation','Certificate of Attendance','Certificate of Completion','Certificate of Graduation']};
const DEF={
  ar:{title:'شهادة شكر وتقدير',sub:'تُمنح هذه الشهادة إلى',body:'تقديراً لجهوده المتميزة وعطائه المخلص، متمنين له دوام التقدم والنجاح.',roles:['المدير العام','رئيس اللجنة']},
  en:{title:'Certificate of Appreciation',sub:'This certificate is proudly presented to',body:'In recognition of outstanding dedication and exceptional contribution.',roles:['Director','Committee Chair']}};
const blank=(lang='ar')=>{const D=DEF[lang];return {lang,tpl:'royal-gold',title:D.title,org:'',sub:D.sub,body:D.body,date:today(lang==='ar'),seal:true,logo:null,
  sigs:[{name:'',role:D.roles[0],mark:null},{name:'',role:D.roles[1],mark:null}],names:''}};
const CATS=['الكل',...new Set(TEMPLATES.map(t=>t.cat))];
export const parseNames=s=>String(s||'').split('\n').map(l=>l.trim()).filter(Boolean).slice(0,500).map(l=>{const p=l.split(/\t|\|/);return {name:p[0].trim(),extra:(p[1]||'').trim()}});

/* تحميل الخطوط عند الحاجة فقط */
const loaded=new Map();
function loadFont(k){if(loaded.has(k))return loaded.get(k);const [fam,file,w]=FONTS[k];
  const p=(async()=>{const f=new FontFace(fam,`url(${new URL('./fonts/'+file,import.meta.url).href})`,{weight:w});await f.load();document.fonts.add(f)})().catch(e=>{loaded.delete(k);throw e});loaded.set(k,p);return p}
const loadFor=(Ts,lang)=>Promise.all([...new Set(Ts.flatMap(T=>fontsFor(T,lang)))].map(loadFont));

let css=false;
function addCss(){if(css)return;css=true;const s=document.createElement('style');s.textContent=`
.ct{position:fixed;inset:0;z-index:60;background:var(--bg);display:flex;flex-direction:column;color:var(--ink)}
.ct-top{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--line)}
.ct-top h2{flex:1;margin:0;font-family:var(--kufi);font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ct-top .btn{height:38px;padding:0 12px;font-size:13.5px}
.ct-tabs{display:flex;border-bottom:1px solid var(--line)}.ct-tabs button{flex:1;height:44px;color:var(--ink-3);font-weight:600;border-bottom:2px solid transparent;font-size:14px}
.ct-tabs button.on{color:var(--ink);border-color:var(--ink)}.ct-tabs .n{display:inline-block;min-width:20px;padding:0 6px;margin-inline-start:5px;border-radius:9px;font-size:11px;background:var(--ink);color:var(--bg)}
.ct-body{flex:1;overflow:auto;-webkit-overflow-scrolling:touch}.ct-wrap{max-width:720px;margin:0 auto;padding:14px 14px 40px}
.ct .seg2{display:flex;gap:8px;margin-bottom:12px}.ct .seg2 button{flex:1;height:42px;border:1px solid var(--line-2);border-radius:6px;font-weight:700;color:var(--ink-2)}.ct .seg2 button.on{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink);color:var(--ink)}
.ct .chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:10px;margin-bottom:4px}.ct .chips button{flex:none;height:32px;padding:0 12px;border:1px solid var(--line-2);border-radius:16px;font-size:13px;color:var(--ink-2)}.ct .chips button.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.ct .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(min-width:620px){.ct .grid{grid-template-columns:1fr 1fr 1fr}}
.ct .tp{border:1px solid var(--line);border-radius:6px;overflow:hidden;background:var(--surface);text-align:start;padding:0}.ct .tp.on{border-color:var(--ink);box-shadow:0 0 0 2px var(--ink)}
.ct .tp canvas{display:block;width:100%;aspect-ratio:297/210;background:#eee}.ct .tp span{display:block;padding:7px 9px;font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ct .sec{background:var(--surface);border:1px solid var(--line);border-radius:7px;padding:14px;margin-bottom:12px}.ct .sec>h3{margin:0 0 12px;font-size:14.5px}
.ct label.f{display:block;margin-bottom:10px}.ct label.f>span{display:block;font-size:12.5px;color:var(--ink-2);margin-bottom:5px;font-weight:500}
.ct input,.ct textarea,.ct select{width:100%;border:1px solid var(--line-2);border-radius:5px;background:var(--bg);color:var(--ink);padding:9px 11px;font:inherit;font-size:14.5px}
.ct textarea{min-height:76px;resize:vertical;line-height:1.6}.ct .names{min-height:220px}
.ct .ct-hint{font-size:12px;color:var(--ink-3);line-height:1.7;margin:-4px 0 10px;position:static}
.ct .g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ct .chk{display:flex;align-items:center;gap:8px;font-size:13.5px;margin:4px 0 2px}.ct .chk input{width:auto}
.ct .sig{border-top:1px solid var(--line);padding-top:12px;margin-top:4px}.ct .marks{display:flex;gap:8px;overflow-x:auto;padding:2px 0 6px}
.ct .marks button{flex:none;width:74px;height:46px;border:1px solid var(--line-2);border-radius:5px;background:#fff;display:grid;place-items:center;font-size:12px;color:var(--ink-2)}.ct .marks button.on{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}
.ct .marks img{max-width:66px;max-height:38px}
.ct .logo{display:flex;align-items:center;gap:10px}.ct .logo img{width:54px;height:54px;object-fit:contain;border:1px solid var(--line);border-radius:5px;background:#fff}
.ct .prev canvas{width:100%;display:block;border-radius:4px;box-shadow:0 2px 14px rgba(0,0,0,.18);background:#fff}
.ct .nav{display:flex;align-items:center;justify-content:center;gap:14px;margin:12px 0}.ct .nav button{width:44px;height:40px;border:1px solid var(--line-2);border-radius:6px;font-size:18px}
.ct .wide{width:100%;margin-top:8px}.ct .busy{position:absolute;inset:0;background:rgba(0,0,0,.45);display:grid;place-items:center;z-index:5}.ct .busy div{background:var(--surface);padding:18px 22px;border-radius:8px;font-weight:600;min-width:220px;text-align:center}
.ct .busy i{display:block;height:5px;background:var(--line);border-radius:3px;margin-top:12px;overflow:hidden}.ct .busy i b{display:block;height:100%;background:var(--ink);width:0}
`;document.head.appendChild(s)}

export async function openCert(host){
  addCss();
  let d=(await host.load())||blank();d={...blank(d.lang||'ar'),...d};
  let tab='tpl',cat='الكل',pi=0,saveT,marks=[];
  try{marks=(await host.marks())||[]}catch(e){}
  const imgCache=new Map();const img=src=>{if(!src)return Promise.resolve(null);if(imgCache.has(src))return imgCache.get(src);const p=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});imgCache.set(src,p);return p};
  const ov=document.createElement('div');ov.className='ct';document.body.appendChild(ov);
  let dirty=false;const save=()=>{dirty=true;clearTimeout(saveT);saveT=setTimeout(()=>host.save(d),400)};
  const T=()=>TEMPLATES.find(t=>t.id===d.tpl)||TEMPLATES[0];
  const names=()=>parseNames(d.names);
  const close=()=>{clearTimeout(saveT);if(dirty)host.save(d);ov.remove();host.onClose&&host.onClose()};
  async function imgs(){const sigs=await Promise.all(d.sigs.map(s=>{const m=s.mark&&marks.find(x=>x.id===s.mark);return img(m&&m.src)}));return {logo:await img(d.logo),sigs}}
  async function draw(c,Tp,k,name,extra,layer){const g=c.getContext('2d');g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,PAGE.W,PAGE.H);renderCert(g,Tp,d,name,extra,layer,await imgs())}

  function shell(){const n=names().length;
    ov.innerHTML=`<div class="ct-top"><button class="icon-btn" data-x="close" aria-label="رجوع">${host.icon('back')}</button><h2>شهادات التقدير</h2>
      <button class="btn ghost" data-x="savenow" title="حفظ في المشاريع المحفوظة">${host.icon('check')}حفظ</button><button class="btn ghost" data-x="print" aria-label="طباعة" title="طباعة">${host.icon('printer')}</button><button class="btn primary" data-x="pdf">${host.icon('pdf')}PDF</button></div>
      <div class="ct-tabs">${[['tpl','القالب'],['data','البيانات'],['names','الأسماء'],['prev','المعاينة']].map(([k,t])=>`<button data-t="${k}" class="${tab===k?'on':''}">${t}${k==='names'&&n?`<span class="n">${n}</span>`:''}</button>`).join('')}</div>
      <div class="ct-body"><div class="ct-wrap" id="ctMain"></div></div>`;
    const m=ov.querySelector('#ctMain');({tpl:tplView,data:dataView,names:namesView,prev:prevView})[tab](m)}

  /* ---- القوالب ---- */
  let thumbObs=null;
  async function tplView(m){
    m.innerHTML=`<div class="seg2"><button data-lang="ar" class="${d.lang==='ar'?'on':''}">العربية</button><button data-lang="en" class="${d.lang==='en'?'on':''}" dir="ltr">English</button></div>
      <div class="chips">${CATS.map(c=>`<button data-cat="${esc(c)}" class="${c===cat?'on':''}">${esc(c)}</button>`).join('')}</div>
      <p class="ct-hint">${TEMPLATES.length} قالباً. المعاينة ببياناتك أنت، وكل الزخارف مرسومة بدقة الطباعة.</p><div class="grid" id="ctGrid"></div>`;
    const grid=m.querySelector('#ctGrid');const list=TEMPLATES.filter(t=>cat==='الكل'||t.cat===cat);
    grid.innerHTML=list.map(t=>`<button class="tp${t.id===d.tpl?' on':''}" data-tpl="${t.id}"><canvas></canvas><span>${esc(t.name)}</span></button>`).join('');
    try{await loadFor(list,d.lang)}catch(e){host.toast('تعذّر تحميل الخطوط، تحقق من الاتصال')}
    const nm=names()[0];if(thumbObs)thumbObs.disconnect();
    thumbObs=new IntersectionObserver(es=>es.forEach(async e=>{if(!e.isIntersecting)return;thumbObs.unobserve(e.target);const c=e.target.querySelector('canvas');const Tp=TEMPLATES.find(t=>t.id===e.target.dataset.tpl);
      const w=Math.round(c.clientWidth*Math.min(2,devicePixelRatio||1))||300;const k=w/PAGE.W;c.width=w;c.height=Math.round(PAGE.H*k);await draw(c,Tp,k,nm&&nm.name,nm&&nm.extra,'all')}),{root:ov.querySelector('.ct-body'),rootMargin:'300px'});
    grid.querySelectorAll('.tp').forEach(b=>thumbObs.observe(b));
  }
  /* ---- البيانات ---- */
  const f=(key,label,o={})=>`<label class="f"><span>${label}</span>${o.area?`<textarea data-k="${key}" dir="auto" placeholder="${esc(o.ph||'')}">${esc(d[key])}</textarea>`:`<input data-k="${key}" dir="auto" value="${esc(d[key])}" placeholder="${esc(o.ph||'')}">`}</label>`;
  function dataView(m){const ar=d.lang==='ar';const ts=TITLES[d.lang];
    m.innerHTML=`<div class="sec"><h3>العنوان</h3>
      <label class="f"><span>نوع الشهادة</span><select data-x="tsel"><option value="">— اكتب عنواناً خاصاً —</option>${ts.map(t=>`<option ${t===d.title?'selected':''}>${esc(t)}</option>`).join('')}</select></label>
      ${f('title','العنوان كما يظهر')}${f('org','اسم الجهة المانحة (اختياري)',{ph:ar?'مدرسة النجاح الأهلية':'Al-Najah School'})}
      <label class="f"><span>الشعار (اختياري)</span></label><div class="logo">${d.logo?`<img src="${d.logo}" alt="">`:''}<button class="btn ghost" data-x="logo">${d.logo?'تغيير الشعار':'إضافة شعار'}</button>${d.logo?'<button class="btn ghost" data-x="nologo">إزالة</button>':''}</div>
      <p class="ct-hint" style="margin-top:8px">الأفضل شعار بخلفية شفافة (PNG).</p></div>
    <div class="sec"><h3>النص</h3>${f('sub','عبارة التقديم',{ph:DEF[d.lang].sub})}${f('body','نص الشهادة',{area:1,ph:DEF[d.lang].body})}
      <p class="ct-hint">لكل اسم سبب مختلف؟ اكتب <b dir="ltr">${ar?'{تفاصيل}':'{details}'}</b> في النص، ثم اكتب في «الأسماء» بعد كل اسم علامة | والسبب.${ar?' انتبه لصيغة المذكر والمؤنث (جهوده / جهودها).':''}</p>
      ${f('date','التاريخ والمكان',{ph:today(ar)})}
      <label class="chk"><input type="checkbox" data-x="seal" ${d.seal!==false?'checked':''}>إظهار الختم الذهبي (في القوالب التي فيها ختم)</label></div>
    <div class="sec"><h3>التواقيع</h3>${d.sigs.map((s,i)=>`<div class="sig"><div class="g2"><label class="f"><span>الاسم</span><input data-s="${i}:name" dir="auto" value="${esc(s.name)}"></label><label class="f"><span>الصفة</span><input data-s="${i}:role" dir="auto" value="${esc(s.role)}"></label></div>
      <label class="f"><span>صورة التوقيع أو الختم</span></label><div class="marks"><button data-m="${i}:" class="${!s.mark?'on':''}">بلا</button>${marks.map(mk=>`<button data-m="${i}:${mk.id}" class="${s.mark===mk.id?'on':''}"><img src="${mk.src}" alt=""></button>`).join('')}</div>
      <button class="btn ghost" data-rmsig="${i}" style="height:32px;font-size:12.5px">حذف هذا التوقيع</button></div>`).join('')}
      ${d.sigs.length<3?'<button class="btn ghost wide" data-x="addsig">+ إضافة توقيع</button>':''}
      <p class="ct-hint" style="margin-top:10px">${marks.length?'التواقيع والأختام من مكتبتك في «التوقيع والختم».':'لإضافة توقيعك المرسوم أو المصوَّر: من «إضافة» اختر «التوقيع والختم» واحفظه في المكتبة، ثم يظهر هنا.'}</p></div>
    <button class="btn ghost wide" data-x="reset">إعادة النصوص الافتراضية</button>`;
    m.querySelectorAll('[data-k]').forEach(el=>el.addEventListener('input',()=>{d[el.dataset.k]=el.value;save()}));
    m.querySelectorAll('[data-s]').forEach(el=>el.addEventListener('input',()=>{const [i,k]=el.dataset.s.split(':');d.sigs[+i][k]=el.value;save()}));
    m.querySelector('[data-x="tsel"]').onchange=e=>{if(e.target.value){d.title=e.target.value;m.querySelector('[data-k="title"]').value=d.title;save()}};
    m.querySelector('[data-x="seal"]').onchange=e=>{d.seal=e.target.checked;save()};
    m.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const [i,id]=b.dataset.m.split(':');d.sigs[+i].mark=id||null;save();keep(()=>dataView(m))});
    m.querySelectorAll('[data-rmsig]').forEach(b=>b.onclick=()=>{d.sigs.splice(+b.dataset.rmsig,1);save();keep(()=>dataView(m))});
  }
  const keep=fn=>{const b=ov.querySelector('.ct-body');const st=b.scrollTop;fn();b.scrollTop=st};
  /* ---- الأسماء ---- */
  function namesView(m){const ar=d.lang==='ar';
    m.innerHTML=`<div class="sec"><h3>قائمة الأسماء</h3><p class="ct-hint">اسم في كل سطر، وتخرج شهادة مستقلة لكل اسم في ملف PDF واحد. يمكنك النسخ من Excel أو من رسالة ولصقها هنا.</p>
      <textarea class="names" data-x="names" dir="auto" placeholder="${ar?'أحمد كريم الموسوي\nزينب علي حسين\nمحمد جاسم العبيدي':'Ahmed Kareem\nZainab Ali\nMohammed Jasim'}">${esc(d.names)}</textarea>
      <p class="ct-hint" id="ctCount" style="margin-top:8px"></p>
      <p class="ct-hint">سبب مختلف لكل اسم: <span dir="ltr">${ar?'زينب علي | المركز الأول':'Zainab Ali | First Place'}</span>، واكتب <b dir="ltr">${ar?'{تفاصيل}':'{details}'}</b> في نص الشهادة.</p></div>`;
    const ta=m.querySelector('textarea'),cnt=m.querySelector('#ctCount');const upd=()=>{const n=names().length;cnt.textContent=n?`${n} ${n===1?'شهادة':n===2?'شهادتان':n<=10?'شهادات':'شهادة'}`:'بلا أسماء: تخرج شهادة واحدة بمكان فارغ للاسم يُكتب باليد';const t=ov.querySelector('.ct-tabs [data-t="names"]');t.innerHTML='الأسماء'+(n?`<span class="n">${n}</span>`:'')};
    ta.addEventListener('input',()=>{d.names=ta.value;save();upd()});upd()}
  /* ---- المعاينة ---- */
  async function prevView(m){const L=names();if(pi>=Math.max(1,L.length))pi=0;const cur=L[pi];
    m.innerHTML=`<div class="prev"><canvas></canvas></div>${L.length>1?`<div class="nav"><button data-nav="1" aria-label="السابق">›</button><b>${pi+1} / ${L.length}</b><button data-nav="-1" aria-label="التالي">‹</button></div>`:'<p class="ct-hint" style="text-align:center;margin-top:10px">أضف الأسماء من «الأسماء» لتخرج شهادة لكل اسم.</p>'}
      <button class="btn ghost wide" data-x="png">${host.icon('image')}حفظ هذه الشهادة صورة (للواتساب)</button>`;
    const c=m.querySelector('canvas');const w=Math.round(c.clientWidth*Math.min(2.5,devicePixelRatio||1))||900;const k=w/PAGE.W;c.width=w;c.height=Math.round(PAGE.H*k);
    try{await loadFor([T()],d.lang)}catch(e){host.toast('تعذّر تحميل الخطوط')}await draw(c,T(),k,cur?cur.name:'',cur?cur.extra:'','all');
    m.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{pi=(pi+ +b.dataset.nav+L.length)%L.length;prevView(m)})}

  /* ---- PDF ---- */
  function busy(t){let el=ov.querySelector('.busy');if(!t){el&&el.remove();return}if(!el){el=document.createElement('div');el.className='busy';el.innerHTML='<div><span></span><i><b></b></i></div>';ov.appendChild(el)}return (txt,p)=>{el.querySelector('span').textContent=txt;el.querySelector('b').style.width=Math.round(p*100)+'%'}}
  const jpeg=(c,q=.92)=>new Promise(r=>c.toBlob(b=>r(b),'image/jpeg',q));
  async function makePdf(onP){const Tp=T();await loadFor([Tp],d.lang);const im=await imgs();const DPI=300,k=DPI/25.4;const Wp=Math.round(PAGE.W*k),Hp=Math.round(PAGE.H*k);
    const bg=document.createElement('canvas');bg.width=Wp;bg.height=Hp;const g=bg.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,Wp,Hp);g.setTransform(k,0,0,k,0,0);renderCert(g,Tp,d,'','','bg',im);
    const bgJ=new Uint8Array(await (await jpeg(bg,.93)).arrayBuffer());
    const L=names();const list=L.length?L:[{name:' ',extra:''}];const boxes=dynBoxes(Tp,d).map(([x,y,w,h])=>{const px=Math.max(0,Math.floor(x*k)),py=Math.max(0,Math.floor(y*k));return [px,py,Math.min(Wp,Math.ceil((x+w)*k))-px,Math.min(Hp,Math.ceil((y+h)*k))-py]});
    const pages=[];const c=document.createElement('canvas');const cg=c.getContext('2d');
    for(let i=0;i<list.length;i++){const parts=[];for(const [px,py,pw,ph] of boxes){c.width=pw;c.height=ph;cg.setTransform(1,0,0,1,0,0);cg.drawImage(bg,px,py,pw,ph,0,0,pw,ph);cg.setTransform(k,0,0,k,-px,-py);
        renderCert(cg,Tp,d,list[i].name,list[i].extra,'dyn',im);parts.push({x:px,y:py,w:pw,h:ph,bytes:new Uint8Array(await (await jpeg(c,.93)).arrayBuffer())})}
      pages.push(parts);onP&&onP(i+1,list.length);if(i%4===3)await new Promise(r=>setTimeout(r,0))}
    return writePdf(Wp,Hp,bgJ,pages,DPI,d.title)}
  const fname=ext=>((d.title||'').replace(/[^\p{L}\p{N}]+/gu,'_').replace(/^_|_$/g,'')||'certificates')+ext;

  ov.addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b)return;
    if(b.dataset.t){tab=b.dataset.t;shell();return}
    if(b.dataset.lang){const lg=b.dataset.lang;if(lg===d.lang)return;const o=DEF[d.lang],n=DEF[lg];
      if(d.title===o.title||TITLES[d.lang].includes(d.title))d.title=n.title;if(d.sub===o.sub)d.sub=n.sub;if(d.body===o.body)d.body=n.body;if(d.date===today(d.lang==='ar'))d.date=today(lg==='ar');
      d.sigs.forEach((s,i)=>{if(s.role===o.roles[i])s.role=n.roles[i]});d.lang=lg;save();shell();return}
    if(b.dataset.cat){cat=b.dataset.cat;shell();return}
    if(b.dataset.tpl){d.tpl=b.dataset.tpl;save();ov.querySelectorAll('.tp').forEach(x=>x.classList.toggle('on',x===b));host.toast('اختير «'+T().name+'»');return}
    const x=b.dataset.x;if(!x)return;
    if(x==='close')close();
    if(x==='savenow'){dirty=true;clearTimeout(saveT);await host.save(d);host.toast('حُفظت في «المشاريع المحفوظة»، وتجدها من زر المجلد');return}
    if(x==='logo')host.pickImage(async src=>{d.logo=await shrinkPng(src);save();shell()});
    if(x==='nologo'){d.logo=null;save();shell()}
    if(x==='addsig'){d.sigs.push({name:'',role:'',mark:null});save();keep(()=>dataView(ov.querySelector('#ctMain')))}
    if(x==='reset'){if(!confirm('إعادة العنوان والنصوص إلى الافتراضي؟ (تبقى الأسماء)'))return;const nm=d.names,lg=d.lang,tp=d.tpl,lo=d.logo;d={...blank(lg),names:nm,tpl:tp,logo:lo};save();shell()}
    if(x==='png'){const L=names();const cur=L[pi];b.disabled=true;try{await loadFor([T()],d.lang);const k=200/25.4;const c=document.createElement('canvas');c.width=Math.round(PAGE.W*k);c.height=Math.round(PAGE.H*k);
        const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);await draw(c,T(),k,cur?cur.name:'',cur?cur.extra:'','all');
        await host.saveFile(((cur&&cur.name)||'certificate').replace(/[^\p{L}\p{N}]+/gu,'_')+'.jpg',await jpeg(c,.92))}catch(e){console.error(e);host.toast('تعذّر حفظ الصورة')}finally{b.disabled=false}}
    if(x==='pdf'||x==='print'){const n=names().length;if(!n&&!confirm('لم تُضف أسماء. ستخرج شهادة واحدة بمكان فارغ للاسم. متابعة؟'))return;
      b.disabled=true;const P=busy(true);P('جارٍ التجهيز…',0);
      try{const blob=await makePdf((i,t)=>P(`جارٍ إنشاء الشهادة ${i} من ${t}`,i/t));busy(false);
        if(x==='pdf')await host.saveFile(fname('.pdf'),blob);else await host.printPdf(blob,fname('.pdf'),11693,8268)}
      catch(e){console.error(e);busy(false);host.toast('تعذّر إنشاء الملف')}finally{b.disabled=false}}
  });
  host.onBack&&host.onBack(()=>{close();return true});
  shell();
}

async function shrinkPng(src){const i=await new Promise((r,j)=>{const im=new Image();im.onload=()=>r(im);im.onerror=j;im.src=src});
  const s=Math.min(1,700/Math.max(i.width,i.height));const c=document.createElement('canvas');c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);c.getContext('2d').drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/png')}

/* كاتب PDF بسيط: صورة خلفية مشتركة لكل الصفحات، وفوقها صور مناطق الاسم */
function writePdf(Wp,Hp,bgJ,pages,dpi,title){const enc=new TextEncoder();const parts=[];let len=0;const offs=[];const push=x=>{const u=typeof x==='string'?enc.encode(x):x;parts.push(u);len+=u.length};
  const pt=v=>(v*72/dpi).toFixed(3);const PW=pt(Wp),PH=pt(Hp);
  let n=3;const bgNo=n++;const pg=pages.map(p=>({page:n++,content:n++,imgs:p.map(()=>n++)}));const infoNo=n++;
  const obj=(no,body)=>{offs[no]=len;push(`${no} 0 obj\n`);if(typeof body==='string')push(body);else body();push('\nendobj\n')};
  const img=(no,w,h,bytes)=>obj(no,()=>{push(`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`);push(bytes);push('\nendstream')});
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,`<< /Type /Pages /Kids [${pg.map(p=>p.page+' 0 R').join(' ')}] /Count ${pg.length} >>`);
  img(bgNo,Wp,Hp,bgJ);
  pages.forEach((p,i)=>{const P=pg[i];const xo=[`/Bg ${bgNo} 0 R`,...p.map((_,j)=>`/N${j} ${P.imgs[j]} 0 R`)].join(' ');
    obj(P.page,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << ${xo} >> >> /Contents ${P.content} 0 R >>`);
    const cs=`q ${PW} 0 0 ${PH} 0 0 cm /Bg Do Q\n`+p.map((r,j)=>`q ${pt(r.w)} 0 0 ${pt(r.h)} ${pt(r.x)} ${pt(Hp-r.y-r.h)} cm /N${j} Do Q`).join('\n');
    obj(P.content,`<< /Length ${enc.encode(cs).length} >>\nstream\n${cs}\nendstream`);p.forEach((r,j)=>img(P.imgs[j],r.w,r.h,r.bytes))});
  const t=String(title||'Certificates');let h='FEFF';for(const ch of t){const c=ch.codePointAt(0);if(c<0x10000)h+=c.toString(16).padStart(4,'0')}
  obj(infoNo,`<< /Title <${h.toUpperCase()}> /Creator (Waraqa) /Producer (Waraqa Certificates) >>`);
  const xref=len;push(`xref\n0 ${n}\n0000000000 65535 f \n`);for(let i=1;i<n;i++)push(String(offs[i]).padStart(10,'0')+' 00000 n \n');
  push(`trailer\n<< /Size ${n} /Root 1 0 R /Info ${infoNo} 0 R >>\nstartxref\n${xref}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}
