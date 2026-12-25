/* واجهة السيرة الذاتية العالمية داخل ورقة */
import {layout,toPdf,drawPage,check,STANDARDS,SAMPLE,SAMPLE_AR,PAPERS,setArabicFonts} from './engine.js';
import {parseTTF} from './arabic.js';
// الخط العربي يُحمَّل عند أول استخدام فقط
let arP=null;
function ensureAr(){return arP||(arP=(async()=>{const get=async n=>{const r=await fetch(new URL('./fonts/IBMPlexSansArabic-'+n+'.ttf',import.meta.url));if(!r.ok)throw new Error('font '+r.status);return r.arrayBuffer()};
  const [r,b]=await Promise.all([get('Regular'),get('Bold')]);setArabicFonts({r:parseTTF(r.slice(0)),b:parseTTF(b.slice(0))});
  try{const fr=new FontFace('WaraqaAr',r),fb=new FontFace('WaraqaArB',b);document.fonts.add(fr);document.fonts.add(fb);await Promise.all([fr.load(),fb.load()])}catch(e){console.warn(e)}})().catch(e=>{arP=null;throw e}))}
const LANGS_EN=[{lang:'Arabic',level:'Native'},{lang:'English',level:''}],LANGS_AR=[{lang:'العربية',level:'اللغة الأم'},{lang:'الإنجليزية',level:''}];
const LV_EN=['Native','C2','C1','B2','B1','A2','A1'],LV_AR=['اللغة الأم','ممتاز','جيد جداً','جيد','متوسط','مبتدئ','C2','C1','B2','B1','A2','A1'];

const blank=()=>({lang:'en',std:'ats',paper:'A4',font:'sans',accent:'#1F3A68',name:'',title:'',email:'',phone:'',location:'',links:'',photo:null,
  personal:{nationality:'',dob:'',visa:'',license:''},summary:'',exp:[{role:'',org:'',place:'',start:'',end:'',current:false,bullets:''}],
  edu:[{degree:'',school:'',place:'',start:'',end:'',grade:'',notes:''}],skills:'',certs:[],langs:LANGS_EN.map(o=>({...o})),projects:[]});
const ACCENTS=['#1F3A68','#111111','#0F5A4A','#6B1F2A','#3A3F8F','#7A5200'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let css=false;
function addCss(){if(css)return;css=true;const s=document.createElement('style');s.textContent=`
.cv{position:fixed;inset:0;z-index:60;background:var(--bg);display:flex;flex-direction:column;color:var(--ink)}
.cv-top{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--line)}
.cv-top h2{flex:1;margin:0;font-family:var(--kufi);font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cv-top .btn{height:38px;padding:0 12px;font-size:13.5px}
.cv-tabs{display:flex;border-bottom:1px solid var(--line)}.cv-tabs button{flex:1;height:44px;color:var(--ink-3);font-weight:600;border-bottom:2px solid transparent}
.cv-tabs button.on{color:var(--ink);border-color:var(--ink)}.cv-tabs .sc{display:inline-block;min-width:28px;padding:1px 6px;margin-inline-start:6px;border-radius:10px;font-size:11.5px;color:#fff}
.cv-body{flex:1;overflow:auto;padding:14px 14px 40px}
.cv-wrap{max-width:640px;margin:0 auto}
.cv details{background:var(--surface);border:1px solid var(--line);border-radius:7px;margin-bottom:10px}
.cv summary{padding:13px 14px;font-weight:700;cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px}
.cv summary::-webkit-details-marker{display:none}.cv summary::after{content:"+";margin-inline-start:auto;color:var(--ink-3);font-weight:400;font-size:18px}
.cv details[open] summary::after{content:"\\2212"}.cv summary small{color:var(--ink-3);font-weight:400;font-size:12px}
.cv .sec{padding:0 14px 14px}
.cv label.f{display:block;margin-bottom:10px}.cv label.f>span{display:block;font-size:12.5px;color:var(--ink-2);margin-bottom:5px;font-weight:500}
.cv input,.cv textarea,.cv select{width:100%;border:1px solid var(--line-2);border-radius:5px;background:var(--bg);color:var(--ink);padding:9px 11px;font:inherit;font-size:14.5px}
.cv textarea{min-height:92px;resize:vertical;line-height:1.55}.cv input:focus,.cv textarea:focus{outline:none;border-color:var(--ink)}
.cv [dir=ltr]{text-align:left;font-family:Helvetica,Arial,sans-serif}
.cv .g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.cv .ent{border:1px dashed var(--line-2);border-radius:6px;padding:12px 12px 4px;margin-bottom:10px;position:relative}
.cv .ent-h{display:flex;gap:6px;align-items:center;margin-bottom:8px;font-size:12.5px;color:var(--ink-3)}.cv .ent-h b{flex:1;color:var(--ink-2)}
.cv .ent-h button{height:30px;min-width:30px;border:1px solid var(--line-2);border-radius:5px;color:var(--ink-2);padding:0 8px;font-size:12px}
.cv .addb{width:100%;height:40px;border:1px dashed var(--line-2);border-radius:6px;color:var(--ink-2);font-weight:600}
.cv .cv-hint{font-size:12px;color:var(--ink-3);line-height:1.7;margin:-4px 0 10px}
.cv .stds{display:grid;gap:8px}.cv .stds button{text-align:right;border:1px solid var(--line-2);border-radius:7px;padding:11px 13px;background:var(--surface)}
.cv .stds button.on{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}.cv .stds b{display:block}.cv .stds span{font-size:12px;color:var(--ink-3)}
.cv .accs{display:flex;gap:8px}.cv .accs button{width:32px;height:32px;border-radius:50%;border:2px solid transparent}.cv .accs button.on{border-color:var(--ink);box-shadow:inset 0 0 0 2px var(--bg)}
.cv .ph{display:flex;gap:12px;align-items:center}.cv .ph img{width:64px;height:80px;object-fit:cover;border-radius:4px;border:1px solid var(--line)}
.cv .ph .btn{height:38px;font-size:13px}.cv .chk{display:flex;align-items:center;gap:8px;font-size:13.5px;margin:-2px 0 10px}.cv .chk input{width:auto}
.cv-prev{display:flex;flex-direction:column;align-items:center;gap:14px}.cv-prev canvas{width:100%;max-width:640px;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.18);border-radius:2px}
.cv-score{display:flex;align-items:center;gap:14px;background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:14px;margin-bottom:12px}
.cv-score .ring{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:19px;flex:none}
.cv-score p{margin:0;font-size:13px;color:var(--ink-2);line-height:1.7}
.cv .it{display:flex;gap:10px;padding:11px 12px;border-bottom:1px solid var(--line);font-size:13.5px;line-height:1.7}.cv .it:last-child{border:0}
.cv .dot{width:9px;height:9px;border-radius:50%;flex:none;margin-top:8px}
.cv .seg2{display:flex;gap:8px;margin-bottom:12px}.cv .seg2 button{flex:1;height:42px;border:1px solid var(--line-2);border-radius:6px;font-weight:700;color:var(--ink-2)}.cv .seg2 button.on{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink);color:var(--ink)}
.cv .lst{background:var(--surface);border:1px solid var(--line);border-radius:7px;overflow:hidden}
`;document.head.appendChild(s)}

export async function openCV(host){
  addCss();
  let cv=(await host.load())||blank();cv={...blank(),...cv,personal:{...blank().personal,...(cv.personal||{})}};
  let tab='edit',photoImg=null,saveT;
  if(cv.lang==='ar'){try{await ensureAr()}catch(e){cv.lang='en';host.toast('تعذّر تحميل الخط العربي، تحقق من الاتصال')}}
  const A=()=>cv.lang==='ar';const P=(en,ar)=>A()?ar:en;
  const ov=document.createElement('div');ov.className='cv';document.body.appendChild(ov);
  const loadPhoto=async()=>{photoImg=null;if(cv.photo){photoImg=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=cv.photo})}};
  await loadPhoto();
  let dirty=false;const save=()=>{dirty=true;clearTimeout(saveT);saveT=setTimeout(()=>host.save(cv),400)};
  const L=()=>layout(cv,photoImg?{}:null);
  const close=()=>{clearTimeout(saveT);if(dirty)host.save(cv);ov.remove();host.onClose&&host.onClose()};
  host.onBack&&host.onBack(()=>{close();return true});

  function render(){
    const R=check(cv,L());const col=R.score>=85?'#2E7D4F':R.score>=65?'#B8860B':'#B9432B';
    ov.innerHTML=`<div class="cv-top"><button class="icon-btn" data-x="close" aria-label="رجوع">${host.icon('back')}</button><h2>السيرة الذاتية</h2>
      <button class="btn ghost" data-x="savenow" title="حفظ في المشاريع المحفوظة">${host.icon('check')}حفظ</button><button class="btn ghost" data-x="print" aria-label="طباعة" title="طباعة">${host.icon('printer')}</button><button class="btn primary" data-x="pdf">${host.icon('pdf')}PDF</button></div>
      <div class="cv-tabs"><button data-t="edit" class="${tab==='edit'?'on':''}">البيانات</button><button data-t="prev" class="${tab==='prev'?'on':''}">المعاينة</button>
      <button data-t="chk" class="${tab==='chk'?'on':''}">الفحص<span class="sc" style="background:${col}">${R.score}</span></button></div>
      <div class="cv-body"><div class="cv-wrap" id="cvMain"></div></div>`;
    const main=ov.querySelector('#cvMain');
    if(tab==='edit')main.innerHTML=editHtml();else if(tab==='prev')previewInto(main);else main.innerHTML=checkHtml(R,col);
    if(tab==='edit')bindEdit(main);
  }
  const f=(path,label,o={})=>{const v=get(path);const ltr=(o.l||!A())?' dir="ltr"':' dir="auto"';
    return `<label class="f"><span>${label}</span>${o.area?`<textarea data-p="${path}"${ltr} placeholder="${esc(o.ph||'')}">${esc(v)}</textarea>`:`<input data-p="${path}"${ltr} value="${esc(v)}" placeholder="${esc(o.ph||'')}"${o.type?` type="${o.type}"`:''}>`}</label>`};
  const get=p=>p.split('.').reduce((o,k)=>o==null?o:o[k],cv)??'';
  const set=(p,v)=>{const ks=p.split('.');let o=cv;for(let i=0;i<ks.length-1;i++)o=o[ks[i]];o[ks[ks.length-1]]=v};
  const ent=(list,i,title,body)=>`<div class="ent"><div class="ent-h"><b>${title}</b>${i>0?`<button data-up="${list}:${i}" aria-label="أعلى">↑</button>`:''}<button data-rm="${list}:${i}">حذف</button></div>${body}</div>`;
  function editHtml(){const std=STANDARDS[cv.std];
    return `<details open><summary>المعيار والشكل <small>${esc(std.name)}</small></summary><div class="sec">
      <label class="f"><span>لغة السيرة</span></label><div class="seg2"><button data-lang="ar" class="${A()?'on':''}">العربية</button><button data-lang="en" class="${A()?'':'on'}" dir="ltr">English</button></div>
      <div class="stds">${Object.entries(STANDARDS).map(([k,s])=>`<button data-std="${k}" class="${cv.std===k?'on':''}"><b>${s.name}</b><span>${k==='ats'?'بلا صورة ولا بيانات شخصية، صفحة واحدة غالباً، مقاس Letter':k==='europass'?'صورة اختيارية، مستوى اللغات A1 إلى C2، مقاس A4':'صورة رسمية، الجنسية والإقامة، مقاس A4'}</span></button>`).join('')}</div>
      <div class="g2" style="margin-top:12px"><label class="f"><span>الورق</span><select data-p="paper"><option ${cv.paper==='A4'?'selected':''}>A4</option><option ${cv.paper==='Letter'?'selected':''}>Letter</option></select></label>
      ${A()?'<label class="f"><span>الخط</span><select disabled><option>IBM Plex Arabic</option></select></label>':`<label class="f"><span>الخط</span><select data-p="font"><option value="sans" ${cv.font==='sans'?'selected':''}>Helvetica (عصري)</option><option value="serif" ${cv.font==='serif'?'selected':''}>Times (كلاسيكي)</option></select></label>`}</div>
      <label class="f"><span>اللون</span></label><div class="accs">${ACCENTS.map(a=>`<button data-acc="${a}" class="${cv.accent===a?'on':''}" style="background:${a}" aria-label="${a}"></button>`).join('')}</div>
      <p class="cv-hint" style="margin-top:12px">${A()?'اكتب كل البيانات <b>بالعربية</b>، وتُكتب السيرة من اليمين إلى اليسار بخط عربي مضمَّن وحروف متصلة صحيحة. الملف نص حقيقي قابل للبحث والنسخ. للشركات العالمية جهّز نسخة إنجليزية أيضاً.':'اكتب السيرة <b>بالإنجليزية</b>. القالب عمود واحد وبعناوين قياسية حتى يقرأه نظام فرز السير (ATS) دون أخطاء، والملف نص حقيقي وليس صورة.'}</p>
      <button class="addb" data-x="sample">املأ بمثال جاهز لترى الشكل</button></div></details>
    <details open><summary>البيانات الأساسية</summary><div class="sec">
      ${f('name','الاسم الكامل',{ph:P('Ahmed Kareem Al-Mosawi','أحمد كريم الموسوي')})}${f('title','المسمى الوظيفي المستهدف',{ph:P('Civil Engineer','مهندس مدني')})}
      <div class="g2">${f('email','البريد الإلكتروني',{ph:'name@email.com',type:'email',l:1})}${f('phone','الهاتف بالصيغة الدولية',{ph:'+964 770 000 0000',type:'tel',l:1})}</div>
      ${f('location','المدينة والدولة',{ph:P('Baghdad, Iraq','بغداد، العراق')})}${f('links','الروابط (رابط في كل سطر)',{area:1,ph:'linkedin.com/in/yourname',l:1})}
      ${std.photo?`<label class="f"><span>الصورة الرسمية</span></label><div class="ph">${cv.photo?`<img src="${cv.photo}" alt="">`:''}<button class="btn ghost" data-x="photo">${cv.photo?'تغيير الصورة':'إضافة صورة'}</button>${cv.photo?`<button class="btn ghost" data-x="nophoto">إزالة</button>`:''}</div><p class="cv-hint" style="margin-top:8px">الأفضل صورة من «صورة شخصية» في ورقة: خلفية فاتحة وبدلة رسمية.</p>`:''}
    </div></details>
    ${std.personal?`<details><summary>البيانات الشخصية <small>اختيارية</small></summary><div class="sec">
      <div class="g2">${f('personal.nationality','الجنسية',{ph:P('Iraqi','عراقي')})}${f('personal.dob','تاريخ الميلاد',{ph:P('12 May 1995','12 أيار 1995')})}</div>
      <div class="g2">${f('personal.visa','الإقامة أو التأشيرة',{ph:P('Available to relocate','مستعد للانتقال')})}${f('personal.license','إجازة السياقة',{ph:P('Iraqi & International','عراقية ودولية')})}</div></div></details>`:''}
    <details open><summary>الملخص المهني</summary><div class="sec">
      <p class="cv-hint">3 أو 4 أسطر (40 إلى 80 كلمة): التخصص وسنوات الخبرة، وأبرز إنجاز بالأرقام، والمهارات الأقوى، وما تبحث عنه.</p>
      ${f('summary','',{area:1,ph:P('Civil engineer with 6 years of experience delivering projects worth over $25M…','مهندس مدني بخبرة 6 سنوات في تنفيذ مشاريع تتجاوز قيمتها 25 مليون دولار…')})}</div></details>
    <details open><summary>الخبرة العملية <small>الأحدث أولاً</small></summary><div class="sec">
      <p class="cv-hint">نقطة في كل سطر. ${P('ابدأ بفعل إنجاز (Led, Built, Reduced…) وأضف رقماً يقيس النتيجة.','ابدأ بفعل إنجاز (أشرفتُ، خفّضتُ، أنجزتُ…) وأضف رقماً يقيس النتيجة.')}</p>
      ${cv.exp.map((e,i)=>ent('exp',i,'وظيفة '+(i+1),`${f(`exp.${i}.role`,'المسمى',{ph:P('Site Engineer','مهندس موقع')})}<div class="g2">${f(`exp.${i}.org`,'الجهة',{ph:P('Company name','اسم الجهة')})}${f(`exp.${i}.place`,'المدينة',{ph:P('Baghdad','بغداد')})}</div>
        <div class="g2">${f(`exp.${i}.start`,'من',{ph:P('Mar 2021','آذار 2021')})}${e.current?`<label class="f"><span>إلى</span><input disabled value="${P('Present','حتى الآن')}" dir="${A()?'rtl':'ltr'}"></label>`:f(`exp.${i}.end`,'إلى',{ph:P('Feb 2024','شباط 2024')})}</div>
        <label class="chk"><input type="checkbox" data-cur="${i}" ${e.current?'checked':''}>أعمل هنا حالياً</label>${f(`exp.${i}.bullets`,'الإنجازات والمهام',{area:1,ph:P('Reduced material waste by 14% by…','خفّضتُ هدر المواد بنسبة 14% عبر…')})}`)).join('')}
      <button class="addb" data-add="exp">+ إضافة وظيفة</button></div></details>
    <details open><summary>التعليم</summary><div class="sec">
      ${cv.edu.map((e,i)=>ent('edu',i,'مؤهل '+(i+1),`${f(`edu.${i}.degree`,'الشهادة والتخصص',{ph:P('B.Sc. Civil Engineering','بكالوريوس هندسة مدنية')})}<div class="g2">${f(`edu.${i}.school`,'الجامعة',{ph:P('University of Baghdad','جامعة بغداد')})}${f(`edu.${i}.place`,'المدينة',{ph:P('Baghdad','بغداد')})}</div>
        <div class="g2">${f(`edu.${i}.start`,'من',{ph:'2014'})}${f(`edu.${i}.end`,'إلى',{ph:'2018'})}</div>${f(`edu.${i}.grade`,'المعدل أو التقدير (اختياري)',{ph:P('GPA 3.4 / 4.0','تقدير جيد جداً')})}`)).join('')}
      <button class="addb" data-add="edu">+ إضافة مؤهل</button></div></details>
    <details open><summary>المهارات</summary><div class="sec"><p class="cv-hint">افصل بينها بفاصلة. انسخ الكلمات نفسها من إعلان الوظيفة، فنظام الفرز يبحث عنها حرفياً.</p>
      ${f('skills','',{area:1,ph:P('AutoCAD, Primavera P6, Site Supervision, …','الإشراف الموقعي، AutoCAD، حساب الكميات، …')})}</div></details>
    <details><summary>الشهادات والدورات</summary><div class="sec">
      ${cv.certs.map((c,i)=>ent('certs',i,'شهادة '+(i+1),`${f(`certs.${i}.name`,'الاسم',{ph:P('Project Management Professional (PMP)','محترف إدارة المشاريع (PMP)')})}<div class="g2">${f(`certs.${i}.issuer`,'الجهة المانحة',{ph:'PMI'})}${f(`certs.${i}.date`,'السنة',{ph:'2023'})}</div>`)).join('')}
      <button class="addb" data-add="certs">+ إضافة شهادة</button></div></details>
    <details><summary>المشاريع</summary><div class="sec">
      ${cv.projects.map((p,i)=>ent('projects',i,'مشروع '+(i+1),`${f(`projects.${i}.name`,'اسم المشروع',{ph:P('Hospital Expansion Design','تصميم توسعة مستشفى')})}${f(`projects.${i}.link`,'رابط (اختياري)',{ph:'github.com/you/project',l:1})}${f(`projects.${i}.desc`,'وصف مختصر (نقطة في كل سطر)',{area:1})}`)).join('')}
      <button class="addb" data-add="projects">+ إضافة مشروع</button></div></details>
    <details open><summary>اللغات</summary><div class="sec">
      ${cv.langs.map((l,i)=>ent('langs',i,'لغة '+(i+1),`<div class="g2">${f(`langs.${i}.lang`,'اللغة',{ph:P('English','الإنجليزية')})}<label class="f"><span>المستوى</span><select data-p="langs.${i}.level"><option value="">—</option>${(A()?LV_AR:LV_EN).map(v=>`<option ${l.level===v?'selected':''}>${v}</option>`).join('')}</select></label></div>`)).join('')}
      <button class="addb" data-add="langs">+ إضافة لغة</button><p class="cv-hint" style="margin-top:10px">C2 إتقان تام، C1 متقدم، B2 فوق المتوسط، B1 متوسط، A2 و A1 مبتدئ.</p></div></details>
    <button class="btn ghost wide" data-x="reset" style="margin-top:6px">مسح كل البيانات والبدء من جديد</button>`}
  function bindEdit(m){
    m.querySelectorAll('[data-p]').forEach(el=>{const ev=el.tagName==='SELECT'?'change':'input';el.addEventListener(ev,()=>{set(el.dataset.p,el.value);save();
      if(el.tagName==='SELECT'){render()}else updScore()})});
    m.querySelectorAll('[data-lang]').forEach(b=>b.onclick=async()=>{const lg=b.dataset.lang;if(lg===cv.lang)return;
      if(lg==='ar'){b.disabled=true;try{await ensureAr()}catch(e){b.disabled=false;host.toast('تعذّر تحميل الخط العربي، تحقق من الاتصال');return}}
      const same=(a,c)=>JSON.stringify(a.map(o=>[o.lang,o.level]))===JSON.stringify(c.map(o=>[o.lang,o.level]));
      if(lg==='ar'&&same(cv.langs,LANGS_EN))cv.langs=LANGS_AR.map(o=>({...o}));if(lg==='en'&&same(cv.langs,LANGS_AR))cv.langs=LANGS_EN.map(o=>({...o}));
      cv.lang=lg;save();render();if(cv.name)host.toast(lg==='ar'?'اكتب البيانات بالعربية حتى تظهر السيرة متناسقة':'Write your details in English')});
    m.querySelectorAll('[data-std]').forEach(b=>b.onclick=()=>{cv.std=b.dataset.std;const s=STANDARDS[cv.std];cv.paper=s.paper;save();render()});
    m.querySelectorAll('[data-acc]').forEach(b=>b.onclick=()=>{cv.accent=b.dataset.acc;save();render()});
    m.querySelectorAll('[data-cur]').forEach(b=>b.onchange=()=>{const e=cv.exp[+b.dataset.cur];e.current=b.checked;if(b.checked)e.end='';save();keepOpen(render)});
    m.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{const k=b.dataset.add;const t={exp:{role:'',org:'',place:'',start:'',end:'',current:false,bullets:''},edu:{degree:'',school:'',place:'',start:'',end:'',grade:'',notes:''},certs:{name:'',issuer:'',date:''},projects:{name:'',link:'',desc:''},langs:{lang:'',level:''}}[k];cv[k].push(t);save();keepOpen(render)});
    m.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{const [k,i]=b.dataset.rm.split(':');cv[k].splice(+i,1);save();keepOpen(render)});
    m.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{const [k,i]=b.dataset.up.split(':');const a=cv[k],j=+i;[a[j-1],a[j]]=[a[j],a[j-1]];save();keepOpen(render)});
  }
  // الحفاظ على الأقسام المفتوحة وموضع التمرير بعد إعادة الرسم
  function keepOpen(fn){const body=ov.querySelector('.cv-body');const st=body?body.scrollTop:0;const open=[...ov.querySelectorAll('details')].map(d=>d.open);fn();
    ov.querySelectorAll('details').forEach((d,i)=>{if(open[i]!==undefined)d.open=open[i]});const b2=ov.querySelector('.cv-body');if(b2)b2.scrollTop=st}
  const _render=render;render=()=>{if(tab==='edit'&&ov.querySelector('details')){keepOpen(_render)}else _render()};
  function updScore(){const R=check(cv,L());const sc=ov.querySelector('.cv-tabs .sc');if(sc){sc.textContent=R.score;sc.style.background=R.score>=85?'#2E7D4F':R.score>=65?'#B8860B':'#B9432B'}}
  function previewInto(m){const l=L();m.innerHTML='<div class="cv-prev"></div>';const box=m.firstChild;const k=2;
    l.pages.forEach((_,i)=>{const c=document.createElement('canvas');c.width=Math.round(l.W*k);c.height=Math.round(l.H*k);drawPage(c.getContext('2d'),l,i,k,photoImg);box.appendChild(c)});
    const n=document.createElement('p');n.className="cv-hint";n.style.textAlign='center';n.textContent=`${l.pages.length} ${l.pages.length===1?'صفحة':'صفحتان'} · ${cv.paper} · المعاينة تقريبية، والملف PDF هو النسخة النهائية بخطوطه الأصلية`;box.appendChild(n)}
  function checkHtml(R,col){const lv={err:['#B9432B','يجب إصلاحه'],warn:['#B8860B','يُنصح بتحسينه'],tip:['#3A6EA5','اقتراح']};
    return `<div class="cv-score"><div class="ring" style="border:4px solid ${col};color:${col}">${R.score}</div><p>${R.score>=85?'سيرة قوية ومطابقة للمعايير العالمية.':R.score>=65?'جيدة، وبعض التحسينات ترفع فرصتك في الفرز الآلي.':'تحتاج إلى استكمال قبل الإرسال.'}<br>الفحص مبني على ممارسات التوظيف العالمية وأنظمة فرز السير (ATS).</p></div>
      ${R.items.length?`<div class="lst">${R.items.map(o=>`<div class="it"><span class="dot" style="background:${lv[o.lv][0]}"></span><div><b style="color:${lv[o.lv][0]};font-size:12px">${lv[o.lv][1]}</b><br>${esc(o.t)}</div></div>`).join('')}</div>`:'<p class="cv-hint">لا ملاحظات. سيرتك جاهزة.</p>'}`}
  async function photoBytes(){if(!photoImg||!STANDARDS[cv.std].photo)return null;const c=document.createElement('canvas');c.width=480;c.height=600;
    const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,480,600);const s=Math.max(480/photoImg.width,600/photoImg.height);const w=photoImg.width*s,h=photoImg.height*s;g.drawImage(photoImg,(480-w)/2,(600-h)/2,w,h);
    const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));return {w:480,h:600,bytes:new Uint8Array(await b.arrayBuffer())}}
  async function makePdf(){const l=L();return toPdf(l,{title:(cv.name||'CV')+P(' - CV',' - السيرة الذاتية'),author:cv.name||''},await photoBytes())}
  const fname=()=>((cv.name||'').replace(/[^\p{L}\p{N}]+/gu,'_').replace(/^_|_$/g,'')||'CV')+P('_CV.pdf','_سيرة_ذاتية.pdf');
  ov.addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b)return;
    if(b.dataset.t){tab=b.dataset.t;_render();return}
    const x=b.dataset.x;if(!x)return;
    if(x==='close')close();
    if(x==='savenow'){dirty=true;clearTimeout(saveT);await host.save(cv);host.toast('حُفظت في «المشاريع المحفوظة»، وتجدها من زر المجلد');return}
    if(x==='sample'){if(cv.name&&!confirm('سيُستبدل ما كتبته بالمثال. هل تريد المتابعة؟'))return;cv=JSON.parse(JSON.stringify({...(A()?SAMPLE_AR:{...SAMPLE,lang:'en'}),photo:cv.photo}));save();_render();host.toast('هذا مثال، استبدل البيانات ببياناتك')}
    if(x==='reset'){if(!confirm('حذف كل بيانات السيرة؟'))return;const lg=cv.lang;cv=blank();if(lg==='ar'){cv.lang='ar';cv.langs=LANGS_AR.map(o=>({...o}))}photoImg=null;save();_render()}
    if(x==='nophoto'){cv.photo=null;photoImg=null;save();render()}
    if(x==='photo'){host.pickPhoto(async src=>{cv.photo=await shrink(src);await loadPhoto();save();render()})}
    if(x==='pdf'||x==='print'){const R=check(cv,L());if(R.items.some(o=>o.lv==='err')&&!confirm('توجد ملاحظات يجب إصلاحها (راجع «الفحص»). هل تريد المتابعة؟'))return;
      b.disabled=true;try{const blob=await makePdf();const [w,h]=PAPERS[cv.paper];if(x==='pdf')await host.saveFile(fname(),blob);else await host.printPdf(blob,fname(),Math.round(w/72*1000),Math.round(h/72*1000))}
      catch(e){console.error(e);host.toast('تعذّر إنشاء الملف')}finally{b.disabled=false}}
  });
  render();
}
async function shrink(src){const i=await new Promise((r,j)=>{const im=new Image();im.onload=()=>r(im);im.onerror=j;im.src=src});
  const s=Math.min(1,900/Math.max(i.width,i.height));const c=document.createElement('canvas');c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);
  const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.9)}

