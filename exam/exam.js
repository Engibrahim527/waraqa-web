/* صانع الامتحانات داخل ورقة: مكتبة امتحاناتي، والترويسة، والأسئلة، والمعاينة، وملف PDF */
import {FONTS,fontKeys,layoutFit as layout,drawPage,autoTitle,autoNote,schoolYear,LETTERS_AR} from './engine.js';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10);
const ORD=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر','الثالث عشر','الرابع عشر','الخامس عشر'];
const EXAM_TYPES=['اختبار يومي','الامتحان الشهري الأول','الامتحان الشهري الثاني','امتحان نصف السنة','الامتحان الشهري الأول للفصل الثاني','الامتحان الشهري الثاني للفصل الثاني','الامتحان النهائي','امتحان الدور الثاني','الامتحان التجريبي','امتحان الإكمال'];
const SUBJECTS=['التربية الإسلامية','اللغة العربية','اللغة الإنكليزية','الرياضيات','العلوم','الفيزياء','الكيمياء','الأحياء','الاجتماعيات','التاريخ','الجغرافية','الاقتصاد','الحاسوب','اللغة الفرنسية','اللغة الكردية','التربية الفنية','التربية الأسرية'];
const GRADES=['الأول الابتدائي','الثاني الابتدائي','الثالث الابتدائي','الرابع الابتدائي','الخامس الابتدائي','السادس الابتدائي','الأول المتوسط','الثاني المتوسط','الثالث المتوسط','الرابع الإعدادي العلمي','الرابع الإعدادي الأدبي','الخامس الإعدادي العلمي','الخامس الإعدادي الأدبي','السادس الإعدادي العلمي','السادس الإعدادي الأدبي','الرابع المهني','الخامس المهني','السادس المهني'];
const TIMES=['ساعة واحدة','ساعة ونصف','ساعتان','ساعتان ونصف','ثلاث ساعات','45 دقيقة','30 دقيقة'];
const TYPES=[['list','أسئلة وتعاريف'],['blank','املأ الفراغ'],['tf','صح وخطأ'],['mcq','اختيار'],['match','صِل'],['text','نص أو قطعة'],['image','صورة أو شكل']];
const PRESETS={ar:{
  list:['عرّف ما يأتي:','علّل ما يأتي:','وضّح ما يأتي:','ما الفرق بين:','عدّد ما يأتي:','اذكر ما يأتي:','أجب عن الأسئلة الآتية:','حل المسائل الآتية:','حل المسألة الآتية:','أعرب ما تحته خط:','اكتب المصطلح العلمي الدال على كل عبارة مما يأتي:','ماذا يحدث عند:','قارن بين:','اشرح ما يأتي:','استخرج من النص ما يأتي:','اكتب معاني الكلمات الآتية:','هات مفرد أو جمع أو مضاد ما يأتي:'],
  blank:['املأ الفراغات الآتية بما يناسبها:','أكمل ما يأتي:','املأ الفراغات بالكلمات المناسبة:'],
  tf:['ضع علامة (صح) أمام العبارة الصحيحة وعلامة (خطأ) أمام العبارة الخاطئة وصحّح الخطأ إن وجد:','ضع علامة (صح) أو (خطأ) أمام كل عبارة مما يأتي:'],
  mcq:['اختر الإجابة الصحيحة لكل مما يأتي:','اختر الإجابة الصحيحة من بين الأقواس:'],
  match:['صِل بين العمود (أ) وما يناسبه من العمود (ب):'],
  text:['اقرأ النص الآتي ثم أجب عن الأسئلة التي تليه:','اكتب موضوعاً إنشائياً في أحد الموضوعين الآتيين:','احفظ واكتب الأبيات الآتية:'],
  image:['تأمّل الشكل الآتي ثم أجب:','ارسم ما يأتي مع التأشير على الأجزاء:']},
 en:{list:['Answer the following questions:','Correct the verbs between brackets:','Define the following:','Give reasons for the following:','Rewrite the following sentences as instructed:','Solve the following:','Write the meaning of the following words:'],
  blank:['Fill in the blanks with the suitable words:','Complete the following sentences:'],tf:['Write (True) or (False) and correct the false ones:'],mcq:['Choose the correct answer:'],
  match:['Match the words in column A with their meanings in column B:'],text:['Read the following passage then answer the questions:','Write a paragraph of not less than six lines about one of the following:'],image:['Look at the picture and answer:']}};
const SYMS=['√','π','×','÷','±','≤','≥','≠','≈','°','²','³','½','¼','¾','∞','Δ','θ','α','β','∠','⊥','∥','→','%','Ω','µ','∑'];

const newPart=(type='list',lang='ar')=>({id:uid(),type,text:PRESETS[lang][type][0],items:'',marks:'',cols:1,lines:0,mcq:type==='mcq'?[{q:'',o:['','','','']}]:[],left:'',right:'',body:'',boxed:true,img:null,pct:60});
const newQ=(lang='ar')=>({id:uid(),text:'',marks:20,parts:[newPart('list',lang)]});
const blank=()=>({id:uid(),updated:Date.now(),lang:'ar',iraq:false,ministry:'وزارة التربية',directorate:'',school:'',bism:true,logo:null,examType:'امتحان نصف السنة',subject:'',grade:'',section:'',time:'ساعتان',date:'',year:schoolYear(),
  titleCustom:'',studentLine:false,answerCount:0,noteCustom:'',closing:'مع تمنياتنا لكم بالنجاح والتوفيق',teacher:'مدرس المادة',principal:'',font:'naskh',size:'m',digits:'ar',border:false,paper:'A4',qs:[newQ()]});

function sampleAr(){const e=blank();const P=(type,text,o={})=>({...newPart(type),text,...o});Object.assign(e,{directorate:'المديرية العامة لتربية بغداد الرصافة الأولى',school:'متوسطة النجاح للبنين',subject:'العلوم',grade:'الثاني المتوسط',section:'أ',date:'',answerCount:5,teacher:'مدرس المادة: أ. علي حسن',
  qs:[{id:uid(),text:'',marks:20,parts:[P('list','عرّف ما يأتي:',{items:'الخلية\nالتمثيل الضوئي\nالكثافة',marks:10}),P('list','علّل ما يأتي:',{items:'تُعدّ الميتوكوندريا مخزن الطاقة في الخلية.\nيطفو الجليد فوق سطح الماء.',marks:10})]},
   {id:uid(),text:'',marks:20,parts:[P('blank','املأ الفراغات الآتية بما يناسبها:',{items:'وحدة قياس القوة هي ...\nتتكون الذرة من نواة تدور حولها ...\nالعضو المسؤول عن ضخ الدم في جسم الإنسان هو ...\nيتحول الماء من الحالة السائلة إلى الحالة الغازية بعملية تسمى ...'})]},
   {id:uid(),text:'',marks:20,parts:[P('tf','ضع علامة (صح) أمام العبارة الصحيحة وعلامة (خطأ) أمام العبارة الخاطئة وصحّح الخطأ إن وجد:',{items:'ينتقل الصوت في الفراغ.\nالنباتات الخضراء ذاتية التغذية.\nيتمدد الحديد بالحرارة.\nالقمر مصدر للضوء.'})]},
   {id:uid(),text:'',marks:20,parts:[P('mcq','اختر الإجابة الصحيحة لكل مما يأتي:',{mcq:[{q:'العنصر الأكثر وفرة في القشرة الأرضية هو:',o:['الحديد','الأوكسجين','السيليكون','الألمنيوم']},{q:'الوحدة الأساسية لبناء الكائن الحي هي:',o:['النسيج','العضو','الخلية','الجهاز']},{q:'تُقاس درجة الحرارة بجهاز يسمى:',o:['المحرار','البارومتر','الأميتر','المانوميتر']}]})]},
   {id:uid(),text:'',marks:20,parts:[P('match','صِل بين العمود (أ) وما يناسبه من العمود (ب):',{left:'الرئتان\nالقلب\nالكلية\nالمعدة',right:'تنقية الدم من الفضلات\nهضم الطعام\nتبادل الغازات\nضخ الدم'})]},
   {id:uid(),text:'',marks:20,parts:[P('list','ما الفرق بين:',{items:'الخلية النباتية والخلية الحيوانية.\nالمخلوط والمركب.',marks:10}),P('list','حل المسألة الآتية:',{items:'جسم كتلته 20 kg يتحرك بتعجيل مقداره 3 m/s². احسب مقدار القوة المؤثرة فيه.',marks:10})]}]});return e}
function sampleEn(){const e=blank();const P=(type,text,o={})=>({...newPart(type,'en'),text,...o});Object.assign(e,{lang:'en',directorate:'المديرية العامة لتربية بغداد الكرخ الثانية',school:'ثانوية المستقبل للبنات',subject:'اللغة الإنكليزية',grade:'الثالث المتوسط',examType:'الامتحان الشهري الأول',time:'ساعة ونصف',closing:'Good luck',teacher:'مدرسة المادة',
  qs:[{id:uid(),text:'',marks:25,parts:[P('text','Read the following passage then answer the questions:',{body:'Ali lives in Baghdad with his family. Every morning he wakes up at six o\'clock and goes to school by bus. His favourite subject is science because he wants to be a doctor. After school, he helps his father in the shop.'}),P('list','Answer the following questions:',{items:'Where does Ali live?\nHow does he go to school?\nWhy does he like science?'})]},
   {id:uid(),text:'',marks:25,parts:[P('mcq','Choose the correct answer:',{mcq:[{q:'She ____ to the market yesterday.',o:['go','goes','went','going']},{q:'They have lived here ____ 2015.',o:['for','since','at','in']},{q:'This book is ____ than that one.',o:['interesting','more interesting','most interesting','interest']}]})]},
   {id:uid(),text:'',marks:25,parts:[P('list','Correct the verbs between brackets:',{items:'He (write) a letter now.\nWe (visit) our grandparents last Friday.\nThe sun (rise) in the east.'})]},
   {id:uid(),text:'',marks:25,parts:[P('blank','Fill in the blanks with the suitable words:',{items:'I usually drink a cup of ___ in the morning.\nThe opposite of "cold" is ___.\nBaghdad is the capital of ___.'})]}]});return e}

const loaded=new Map();
function loadFont(k){if(loaded.has(k))return loaded.get(k);const [fam,file,w]=FONTS[k];const p=(async()=>{const f=new FontFace(fam,`url(${new URL(file,import.meta.url).href})`,{weight:w});await f.load();document.fonts.add(f)})().catch(e=>{loaded.delete(k);throw e});loaded.set(k,p);return p}

let css=false;
function addCss(){if(css)return;css=true;const s=document.createElement('style');s.textContent=`
.ex{position:fixed;inset:0;z-index:60;background:var(--bg);display:flex;flex-direction:column;color:var(--ink)}
.ex-top{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--line)}.ex-top h2{flex:1;margin:0;font-family:var(--kufi);font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ex-top .btn{height:38px;padding:0 12px;font-size:13.5px}
.ex-tabs{display:flex;border-bottom:1px solid var(--line)}.ex-tabs button{flex:1;height:44px;color:var(--ink-3);font-weight:600;border-bottom:2px solid transparent;font-size:14px}.ex-tabs button.on{color:var(--ink);border-color:var(--ink)}
.ex-body{flex:1;overflow:auto;-webkit-overflow-scrolling:touch}.ex-wrap{max-width:720px;margin:0 auto;padding:14px 14px 90px}
.ex .sec{background:var(--surface);border:1px solid var(--line);border-radius:7px;padding:14px;margin-bottom:12px}.ex .sec>h3{margin:0 0 12px;font-size:14.5px;display:flex;align-items:center;gap:8px}
.ex label.f{display:block;margin-bottom:10px}.ex label.f>span{display:block;font-size:12.5px;color:var(--ink-2);margin-bottom:5px;font-weight:500}
.ex input,.ex textarea,.ex select{width:100%;border:1px solid var(--line-2);border-radius:5px;background:var(--bg);color:var(--ink);padding:9px 11px;font:inherit;font-size:14.5px}
.ex textarea{min-height:70px;resize:vertical;line-height:1.7}.ex .g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ex .g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
.ex .ex-hint{font-size:12px;color:var(--ink-3);line-height:1.7;margin:-4px 0 10px}
.ex .chk{display:flex;align-items:center;gap:8px;font-size:13.5px;margin:2px 0 10px}.ex .chk input{width:auto}
.ex .xseg{display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap}.ex .xseg button{flex:1;min-width:70px;height:38px;border:1px solid var(--line-2);border-radius:6px;font-weight:600;font-size:13px;color:var(--ink-2)}.ex .xseg button.on{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink);color:var(--ink)}
.ex .q{border:1px solid var(--line);border-radius:8px;background:var(--surface);margin-bottom:12px;overflow:hidden}
.ex .qh{display:flex;align-items:center;gap:6px;padding:10px 12px;background:var(--bg);border-bottom:1px solid var(--line)}.ex .qh b{flex:1;font-size:14.5px}
.ex .qh input{width:64px;padding:6px 8px;text-align:center}.ex .qh button,.ex .ph button.x{height:32px;min-width:32px;border:1px solid var(--line-2);border-radius:5px;color:var(--ink-2);padding:0 8px;font-size:12.5px}
.ex .qb{padding:12px}.ex .pt{border:1px dashed var(--line-2);border-radius:7px;padding:10px;margin-bottom:10px}
.ex .ph{display:flex;align-items:center;gap:6px;margin-bottom:8px}.ex .ph b{flex:1;font-size:13.5px}
.ex .types{display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:6px}.ex .types button{flex:none;height:32px;padding:0 11px;border:1px solid var(--line-2);border-radius:16px;font-size:12.5px;color:var(--ink-2)}.ex .types button.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.ex .mc{border-top:1px solid var(--line);padding-top:8px;margin-top:8px}.ex .mc .g2 input{padding:7px 9px;font-size:14px}
.ex .addb{width:100%;height:40px;border:1px dashed var(--line-2);border-radius:6px;color:var(--ink-2);font-weight:600;font-size:13.5px}
.ex .lib{display:flex;align-items:center;gap:10px;padding:12px;border:1px solid var(--line);border-radius:7px;background:var(--surface);margin-bottom:10px}
.ex .lib .tx{flex:1;min-width:0}.ex .lib b{display:block;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ex .lib span{font-size:12px;color:var(--ink-3)}.ex .lib button{height:34px;padding:0 10px;border:1px solid var(--line-2);border-radius:5px;font-size:12.5px;color:var(--ink-2)}
.ex .syms{position:sticky;bottom:0;display:flex;gap:4px;overflow-x:auto;padding:8px 10px;background:var(--surface);border-top:1px solid var(--line);z-index:2}.ex .syms button{flex:none;min-width:36px;height:34px;border:1px solid var(--line-2);border-radius:5px;font-size:16px;background:var(--bg)}
.ex .prev canvas{width:100%;display:block;margin-bottom:14px;box-shadow:0 2px 14px rgba(0,0,0,.18);background:#fff}
.ex .logo{display:flex;align-items:center;gap:10px;margin-bottom:10px}.ex .logo img{width:50px;height:50px;object-fit:contain;border:1px solid var(--line);border-radius:5px;background:#fff}
.ex .img{max-width:100%;max-height:140px;display:block;margin:6px 0;border:1px solid var(--line)}
.ex .xbusy{position:absolute;inset:0;background:rgba(0,0,0,.45);display:grid;place-items:center;z-index:5}.ex .xbusy div{background:var(--surface);padding:18px 22px;border-radius:8px;font-weight:600}
`;document.head.appendChild(s)}

export async function openExam(host){
  addCss();
  let lib=(await host.load())||[];if(!Array.isArray(lib))lib=[];
  let d=null,tab='head',saveT,lastField=null,openQ=new Set();
  const ov=document.createElement('div');ov.className='ex';document.body.appendChild(ov);
  const persist=()=>{clearTimeout(saveT);saveT=setTimeout(()=>host.save(lib),400)};
  const save=()=>{if(d){d.updated=Date.now();const i=lib.findIndex(x=>x.id===d.id);if(i<0)lib.unshift(d);else lib[i]=d}persist()};
  const close=()=>{clearTimeout(saveT);host.save(lib);ov.remove();host.onClose&&host.onClose()};
  const imgCache=new Map();const img=src=>{if(!src)return Promise.resolve(null);if(imgCache.has(src))return imgCache.get(src);const p=new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});imgCache.set(src,p);return p};
  async function imgs(){const o={logo:await img(d.logo)};for(const q of d.qs)for(const p of q.parts)if(p.type==='image'&&p.img)o['p'+p.id]=await img(p.img);return o}
  const fonts=()=>Promise.all(fontKeys(d).map(loadFont));
  const AR=()=>d.lang!=='en';

  /* ---- المكتبة ---- */
  function libView(){d=null;
    ov.innerHTML=`<div class="ex-top"><button class="icon-btn" data-x="close" aria-label="رجوع">${host.icon('back')}</button><h2>امتحاناتي</h2></div>
      <div class="ex-body"><div class="ex-wrap">
      <button class="btn primary wide" data-x="new" style="width:100%;height:46px;margin-bottom:10px">+ امتحان جديد</button>
      <div class="g2" style="margin-bottom:16px"><button class="btn ghost" data-x="sampleAr">مثال: العلوم</button><button class="btn ghost" data-x="sampleEn">مثال: الإنكليزي</button></div>
      ${lib.length?lib.map(e=>`<div class="lib"><div class="tx"><b>${esc((e.subject||'امتحان بلا عنوان')+(e.grade?' – '+e.grade:''))}</b><span>${esc(e.examType||'')} · ${(e.qs||[]).length} أسئلة · ${new Date(e.updated||Date.now()).toLocaleDateString('ar-IQ')}</span></div>
        <button data-open="${e.id}">فتح</button><button data-dup="${e.id}" aria-label="نسخ">نسخ</button><button data-del="${e.id}" aria-label="حذف">حذف</button></div>`).join(''):'<p class="ex-hint" style="text-align:center;margin-top:20px">لا توجد امتحانات بعد. ابدأ امتحاناً جديداً أو جرّب أحد المثالين.</p>'}
      <p class="ex-hint" style="margin-top:14px">تُحفظ الامتحانات في هذا الهاتف، ويمكنك نسخ امتحان قديم وتعديله للشعبة أو للعام التالي.</p></div></div>`}
  function edit(e){d=e;tab='head';shell()}

  /* ---- المحرر ---- */
  function shell(){ov.innerHTML=`<div class="ex-top"><button class="icon-btn" data-x="lib" aria-label="رجوع">${host.icon('back')}</button><h2>${esc(d.subject||'امتحان جديد')}</h2>
      <button class="btn ghost" data-x="savenow" title="حفظ في المشاريع المحفوظة">${host.icon('check')}حفظ</button><button class="btn ghost" data-x="print" aria-label="طباعة" title="طباعة">${host.icon('printer')}</button><button class="btn primary" data-x="pdf">${host.icon('pdf')}PDF</button></div>
      <div class="ex-tabs">${[['head','الترويسة'],['qs','الأسئلة'],['prev','المعاينة']].map(([k,t])=>`<button data-t="${k}" class="${tab===k?'on':''}">${t}</button>`).join('')}</div>
      <div class="ex-body"><div class="ex-wrap" id="exMain"></div>${tab==='qs'?`<div class="syms">${SYMS.map(s=>`<button data-sym="${s}">${s}</button>`).join('')}</div>`:''}</div>`;
    const m=ov.querySelector('#exMain');({head:headView,qs:qsView,prev:prevView})[tab](m)}
  const inp=(k,label,o={})=>`<label class="f"><span>${label}</span><input data-k="${k}" value="${esc(d[k])}" placeholder="${esc(o.ph||'')}"${o.list?` list="${o.list}"`:''}${o.type?` type="${o.type}"`:''} dir="auto"></label>`;
  const seg=(k,opts)=>`<div class="xseg">${opts.map(([v,t])=>`<button data-seg="${k}" data-v="${v}" class="${String(d[k])===String(v)?'on':''}">${t}</button>`).join('')}</div>`;
  function headView(m){const nq=d.qs.length;
    m.innerHTML=`<datalist id="exTypes">${EXAM_TYPES.map(x=>`<option value="${x}">`).join('')}</datalist><datalist id="exSubj">${SUBJECTS.map(x=>`<option value="${x}">`).join('')}</datalist>
      <datalist id="exGrades">${GRADES.map(x=>`<option value="${x}">`).join('')}</datalist><datalist id="exTimes">${TIMES.map(x=>`<option value="${x}">`).join('')}</datalist>
    <div class="sec"><h3>لغة الأسئلة</h3>${seg('lang',[['ar','العربية'],['en','English']])}<p class="ex-hint">الترويسة تبقى بالعربية، والأسئلة بالإنجليزية تُكتب من اليسار بترقيم إنجليزي.</p></div>
    <div class="sec"><h3>الجهة (يمين الورقة)</h3><label class="chk"><input type="checkbox" data-c="iraq" ${d.iraq?'checked':''}>إضافة «جمهورية العراق»</label>
      ${inp('ministry','الوزارة',{ph:'وزارة التربية'})}${inp('directorate','المديرية',{ph:'المديرية العامة لتربية بغداد الرصافة الأولى'})}${inp('school','المدرسة',{ph:'متوسطة النجاح للبنين'})}
      <label class="chk"><input type="checkbox" data-c="bism" ${d.bism?'checked':''}>«بسم الله الرحمن الرحيم» في الوسط</label>
      <div class="logo">${d.logo?`<img src="${d.logo}" alt="">`:''}<button class="btn ghost" data-x="logo">${d.logo?'تغيير الشعار':'إضافة شعار المدرسة'}</button>${d.logo?'<button class="btn ghost" data-x="nologo">إزالة</button>':''}</div></div>
    <div class="sec"><h3>الامتحان (يسار الورقة)</h3>${inp('examType','نوع الامتحان',{list:'exTypes'})}
      <div class="g2">${inp('subject','المادة',{list:'exSubj'})}${inp('grade','الصف',{list:'exGrades'})}</div>
      <div class="g2">${inp('section','الشعبة (اختياري)',{ph:'أ'})}${inp('time','الوقت',{list:'exTimes'})}</div>
      <div class="g2">${inp('date','التاريخ (اختياري)',{ph:'/ / 2026'})}${inp('year','العام الدراسي')}</div>
      <label class="f"><span>العنوان في الورقة</span><textarea data-k="titleCustom" dir="auto" placeholder="${esc(autoTitle(d))}">${esc(d.titleCustom)}</textarea></label><p class="ex-hint">اتركه فارغاً ليُكتب تلقائياً كما يظهر بالرمادي.</p>
      <label class="chk"><input type="checkbox" data-c="studentLine" ${d.studentLine?'checked':''}>سطر «اسم الطالب» و«الشعبة»</label></div>
    <div class="sec"><h3>الملاحظة</h3><label class="f"><span>عدد الأسئلة المطلوب الإجابة عنها</span><select data-k="answerCount"><option value="0">جميع الأسئلة</option>${Array.from({length:Math.max(0,nq-1)},(_,i)=>`<option value="${i+1}" ${+d.answerCount===i+1?'selected':''}>${i+1} من ${nq}</option>`).join('')}</select></label>
      <label class="f"><span>نص الملاحظة</span><textarea data-k="noteCustom" dir="auto" placeholder="${esc(autoNote(d))}">${esc(d.noteCustom)}</textarea></label><p class="ex-hint">فارغاً تُكتب تلقائياً من عدد الأسئلة ودرجاتها.</p></div>
    <div class="sec"><h3>الختام</h3>${inp('closing','العبارة الختامية')}<div class="g2">${inp('teacher','مدرس المادة (يسار)')}${inp('principal','مدير المدرسة (يمين، اختياري)')}</div></div>
    <div class="sec"><h3>الشكل</h3><label class="f"><span>الخط</span></label>${seg('font',[['naskh','نسخ تقليدي'],['modern','حديث']])}
      <label class="f"><span>حجم الخط</span></label>${seg('size',[['s','صغير'],['m','متوسط'],['l','كبير']])}
      <label class="f"><span>الأرقام</span></label>${seg('digits',[['ar','١ ٢ ٣'],['en','1 2 3']])}
      <label class="f"><span>الورق</span></label>${seg('paper',[['A4','A4 كاملة'],['A5x2','نسختان في الورقة']])}<p class="ex-hint">«نسختان في الورقة» تطبع الامتحان مرتين على ورقة A4 بالعرض لتقصّها نصفين وتوفّر الورق.</p>
      <label class="chk"><input type="checkbox" data-c="border" ${d.border?'checked':''}>إطار حول الصفحة</label>
      <label class="chk"><input type="checkbox" data-c="fit" ${d.fit!==false?'checked':''}>توفير الورق: جمع الأسئلة في ورقة واحدة بتصغير الخط والمسافات قليلاً، إلا إن كانت الأسئلة طويلة</label></div>
    <button class="btn ghost wide" data-x="delete" style="width:100%">حذف هذا الامتحان</button>`;
    bindCommon(m)}
  function bindCommon(m){
    m.querySelectorAll('[data-k]').forEach(el=>el.addEventListener(el.tagName==='SELECT'?'change':'input',()=>{d[el.dataset.k]=el.value;save()}));
    m.querySelectorAll('[data-c]').forEach(el=>el.onchange=()=>{d[el.dataset.c]=el.checked;save()});
    m.querySelectorAll('input,textarea').forEach(el=>el.addEventListener('focus',()=>{lastField=el}));
  }
  /* ---- الأسئلة ---- */
  const typeName=t=>(TYPES.find(x=>x[0]===t)||[])[1];
  function qsView(m){const P=PRESETS[AR()?'ar':'en'];
    m.innerHTML=`<p class="ex-hint">اكتب كل عنصر في سطر مستقل (كل تعريف أو تعليل أو فراغ أو عبارة صح وخطأ). للفراغ اكتب ثلاث نقاط ... أو ___ . المصطلحات القصيرة (كلمة إلى ثلاث كلمات) كالتعاريف ومعاني الكلمات تُصفّ أفقياً تلقائياً، أما الجمل كالتعليل والفرق فتبقى سطراً لكل منها.</p>`+
      d.qs.map((q,i)=>`<div class="q" data-q="${i}"><div class="qh"><b>${AR()?'السؤال '+(ORD[i]||i+1):'Question '+(i+1)}</b><input data-qm="${i}" value="${esc(q.marks)}" inputmode="numeric" aria-label="الدرجة"><span style="font-size:12px;color:var(--ink-3)">درجة</span>
        ${i>0?`<button data-qup="${i}" aria-label="أعلى">↑</button>`:''}<button data-qdup="${i}">نسخ</button><button data-qdel="${i}">حذف</button></div><div class="qb">
        ${q.parts.length>1?`<label class="f"><span>نص السؤال العام (اختياري)</span><input data-qt="${i}" value="${esc(q.text)}" placeholder="${AR()?'مثال: أجب عن فرعين مما يأتي:':'e.g. Answer two of the following:'}" dir="auto"></label>`:''}
        ${q.parts.map((p,j)=>partHtml(q,i,p,j,P)).join('')}
        <button class="addb" data-padd="${i}">+ إضافة فرع (${AR()?LETTERS_AR[q.parts.length]||'':String.fromCharCode(65+q.parts.length)})</button></div></div>`).join('')+
      `<button class="addb" data-x="addq" style="height:46px">+ إضافة سؤال</button><p class="ex-hint" style="margin-top:12px">مجموع الدرجات: <b>${d.qs.reduce((s,q)=>s+(+q.marks||0),0)}</b>${+d.answerCount?` (يُجاب عن ${d.answerCount} أسئلة)`:''}</p>`;
    bindQs(m)}
  function partHtml(q,i,p,j,P){const multi=q.parts.length>1;const key=`${i}:${j}`;const presets=P[p.type]||[];
    let body='';
    if(p.type==='list'||p.type==='blank'||p.type==='tf')body=`<label class="f"><span>${p.type==='tf'?'العبارات (عبارة في كل سطر)':p.type==='blank'?'الجمل (جملة في كل سطر، والفراغ ...)':'العناصر (عنصر في كل سطر)'}</span><textarea data-pf="${key}:items" dir="auto" rows="4">${esc(p.items)}</textarea></label>
      ${p.type==='list'?`<div class="g2"><label class="f"><span>الترتيب</span><select data-pf="${key}:cols"><option value="1" ${p.cols!=='v'&&+p.cols!==2?'selected':''}>تلقائي (المصطلحات القصيرة أفقياً)</option><option value="v" ${p.cols==='v'?'selected':''}>عنصر في كل سطر</option><option value="2" ${+p.cols===2?'selected':''}>عمودان</option></select></label>
      <label class="f"><span>أسطر للإجابة بعد كل عنصر</span><select data-pf="${key}:lines">${[0,1,2,3,4,5,6,8].map(n=>`<option ${+p.lines===n?'selected':''}>${n}</option>`).join('')}</select></label></div>`:''}`;
    else if(p.type==='mcq')body=(p.mcq||[]).map((it,k)=>`<div class="mc"><div class="ph"><b>${k+1}-</b><button class="x" data-mdel="${key}:${k}">حذف</button></div><input data-mq="${key}:${k}" value="${esc(it.q)}" placeholder="${AR()?'نص السؤال':'Question'}" dir="auto" style="margin-bottom:6px">
      <div class="g2">${[0,1,2,3].map(o=>`<input data-mo="${key}:${k}:${o}" value="${esc(it.o[o]||'')}" placeholder="${AR()?LETTERS_AR[o]:'abcd'[o]}" dir="auto">`).join('')}</div></div>`).join('')+`<button class="addb" data-madd="${key}" style="margin-top:8px">+ ${AR()?'فقرة اختيار':'Item'}</button>`;
    else if(p.type==='match')body=`<div class="g2"><label class="f"><span>العمود (أ)</span><textarea data-pf="${key}:left" dir="auto" rows="5">${esc(p.left)}</textarea></label><label class="f"><span>العمود (ب)</span><textarea data-pf="${key}:right" dir="auto" rows="5">${esc(p.right)}</textarea></label></div><p class="ex-hint">اكتب العمود (ب) بترتيب مختلف عن الإجابات.</p>`;
    else if(p.type==='text')body=`<label class="f"><span>النص</span><textarea data-pf="${key}:body" dir="auto" rows="5">${esc(p.body)}</textarea></label><label class="chk"><input type="checkbox" data-pc="${key}:boxed" ${p.boxed?'checked':''}>داخل إطار</label>
      <label class="f"><span>أسطر للإجابة بعده</span><select data-pf="${key}:lines">${[0,2,4,6,8,10,12].map(n=>`<option ${+p.lines===n?'selected':''}>${n}</option>`).join('')}</select></label>`;
    else if(p.type==='image')body=`${p.img?`<img class="img" src="${p.img}" alt="">`:''}<div class="g2"><button class="btn ghost" data-pimg="${key}">${p.img?'تغيير الصورة':'اختيار صورة الشكل'}</button><select data-pf="${key}:pct">${[30,40,50,60,80,100].map(n=>`<option value="${n}" ${+p.pct===n?'selected':''}>العرض ${n}%</option>`).join('')}</select></div>
      <label class="f" style="margin-top:10px"><span>أسطر للإجابة بعده</span><select data-pf="${key}:lines">${[0,2,4,6,8].map(n=>`<option ${+p.lines===n?'selected':''}>${n}</option>`).join('')}</select></label><p class="ex-hint">صوّر الشكل من الكتاب أو ارسمه على ورقة وصوّره.</p>`;
    return `<div class="pt"><div class="ph"><b>${multi?(AR()?'الفرع '+LETTERS_AR[j]:'Part '+String.fromCharCode(65+j)):typeName(p.type)}</b>${multi?`<input data-pf="${key}:marks" value="${esc(p.marks)}" placeholder="درجة" inputmode="numeric" style="width:64px;padding:6px 8px;text-align:center">`:''}${multi?`<button class="x" data-pdel="${key}">حذف</button>`:''}</div>
      <div class="types">${TYPES.map(([t,n])=>`<button data-ptype="${key}:${t}" class="${p.type===t?'on':''}">${n}</button>`).join('')}</div>
      <label class="f"><span>${multi?'نص الفرع':'نص السؤال'}</span><select data-pp="${key}" style="margin-bottom:6px"><option value="">— صيغ جاهزة —</option>${presets.map(s=>`<option>${esc(s)}</option>`).join('')}</select><input data-pf="${key}:text" value="${esc(p.text)}" dir="auto"></label>${body}</div>`}
  function bindQs(m){bindCommon(m);const re=()=>keep(()=>qsView(m));const gp=k=>{const [i,j]=k.split(':').map(Number);return d.qs[i].parts[j]};
    m.querySelectorAll('[data-qm]').forEach(el=>el.addEventListener('input',()=>{d.qs[+el.dataset.qm].marks=el.value;save()}));
    m.querySelectorAll('[data-qt]').forEach(el=>el.addEventListener('input',()=>{d.qs[+el.dataset.qt].text=el.value;save()}));
    m.querySelectorAll('[data-pf]').forEach(el=>el.addEventListener(el.tagName==='SELECT'?'change':'input',()=>{const a=el.dataset.pf.split(':');gp(a[0]+':'+a[1])[a[2]]=el.value;save()}));
    m.querySelectorAll('[data-pc]').forEach(el=>el.onchange=()=>{const a=el.dataset.pc.split(':');gp(a[0]+':'+a[1])[a[2]]=el.checked;save()});
    m.querySelectorAll('[data-pp]').forEach(el=>el.onchange=()=>{if(!el.value)return;gp(el.dataset.pp).text=el.value;save();re()});
    m.querySelectorAll('[data-mq]').forEach(el=>el.addEventListener('input',()=>{const a=el.dataset.mq.split(':');gp(a[0]+':'+a[1]).mcq[+a[2]].q=el.value;save()}));
    m.querySelectorAll('[data-mo]').forEach(el=>el.addEventListener('input',()=>{const a=el.dataset.mo.split(':');gp(a[0]+':'+a[1]).mcq[+a[2]].o[+a[3]]=el.value;save()}));
  }
  const keep=fn=>{const b=ov.querySelector('.ex-body');const st=b.scrollTop;fn();b.scrollTop=st};
  /* ---- المعاينة ---- */
  async function prevView(m){m.innerHTML='<div class="prev"></div><p class="ex-hint" style="text-align:center">جارٍ التحضير…</p>';try{await fonts()}catch(e){host.toast('تعذّر تحميل الخط، تحقق من الاتصال')}
    const im=await imgs();const L=layout(d,im);const box=m.querySelector('.prev');const w=box.clientWidth||360;const k=w*Math.min(2,devicePixelRatio||1)/L.PW;
    L.pages.forEach((_,i)=>{const c=document.createElement('canvas');c.width=Math.round(L.PW*k);c.height=Math.round(L.PH*k);drawPage(c.getContext('2d'),L,i,k,im);box.appendChild(c)});
    m.querySelector('.ex-hint').textContent=(L.shrunk?'صُغّر الخط والمسافات قليلاً لتوفير ورقة · ':'')+`${L.pages.length===1?'صفحة واحدة':L.pages.length===2?'صفحتان':L.pages.length+' صفحات'}${L.A5?' بحجم A5، وتُطبع نسختان في كل ورقة A4':' بحجم A4'}`}

  /* ---- PDF ---- */
  async function makePdf(){await fonts();const im=await imgs();const L=layout(d,im);const DPI=300,k=DPI/25.4;const out=[];
    const c=document.createElement('canvas');const g=c.getContext('2d');
    if(!L.A5){c.width=Math.round(210*k);c.height=Math.round(297*k);for(let i=0;i<L.pages.length;i++){drawPage(g,L,i,k,im);out.push(await grayFlate(c))}return writePdf(out,c.width,c.height,DPI)}
    const pc=document.createElement('canvas');pc.width=Math.round(148.5*k);pc.height=Math.round(210*k);const pg=pc.getContext('2d');c.width=Math.round(297*k);c.height=Math.round(210*k);
    for(let i=0;i<L.pages.length;i++){drawPage(pg,L,i,k,im);g.setTransform(1,0,0,1,0,0);g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(pc,0,0);g.drawImage(pc,c.width-pc.width,0);
      g.strokeStyle='#999';g.lineWidth=2;g.setLineDash([18,14]);g.beginPath();g.moveTo(c.width/2,0);g.lineTo(c.width/2,c.height);g.stroke();g.setLineDash([]);out.push(await grayFlate(c))}
    return writePdf(out,c.width,c.height,DPI)}
  const fname=()=>(([d.subject,d.grade,d.examType].filter(Boolean).join('_')||'امتحان').replace(/[^\p{L}\p{N}]+/gu,'_').replace(/^_|_$/g,''))+'.pdf';
  function busy(on,t){let el=ov.querySelector('.xbusy');if(!on){el&&el.remove();return}if(!el){el=document.createElement('div');el.className='xbusy';el.innerHTML='<div></div>';ov.appendChild(el)}el.firstChild.textContent=t}

  ov.addEventListener('click',async ev=>{const b=ev.target.closest('button');if(!b)return;const ds=b.dataset;
    if(ds.sym){const f=lastField;if(f&&document.body.contains(f)){const s=f.selectionStart??f.value.length,e=f.selectionEnd??s;f.value=f.value.slice(0,s)+ds.sym+f.value.slice(e);f.selectionStart=f.selectionEnd=s+ds.sym.length;f.dispatchEvent(new Event('input'));f.focus()}else host.toast('اضغط على الحقل أولاً');return}
    if(ds.t){tab=ds.t;shell();return}
    if(ds.seg){d[ds.seg]=ds.v;if(ds.seg==='lang'){/* تبديل الصيغ الجاهزة إن لم تُعدَّل */const from=ds.v==='en'?'ar':'en';d.qs.forEach(q=>q.parts.forEach(p=>{const i=(PRESETS[from][p.type]||[]).indexOf(p.text);if(i>=0)p.text=PRESETS[ds.v][p.type][Math.min(i,PRESETS[ds.v][p.type].length-1)]}));
        if(ds.v==='en'&&d.closing==='مع تمنياتنا لكم بالنجاح والتوفيق')d.closing='Good luck';if(ds.v==='ar'&&d.closing==='Good luck')d.closing='مع تمنياتنا لكم بالنجاح والتوفيق'}save();keep(shell);return}
    if(ds.open){edit(lib.find(e=>e.id===ds.open));return}
    if(ds.dup){const e=JSON.parse(JSON.stringify(lib.find(x=>x.id===ds.dup)));e.id=uid();e.updated=Date.now();e.subject=(e.subject||'')+' (نسخة)';lib.unshift(e);persist();libView();return}
    if(ds.del){if(!confirm('حذف هذا الامتحان نهائياً؟'))return;lib=lib.filter(e=>e.id!==ds.del);persist();libView();return}
    const gi=k=>k.split(':').map(Number);
    if(ds.qup){const i=+ds.qup;[d.qs[i-1],d.qs[i]]=[d.qs[i],d.qs[i-1]];save();keep(shell);return}
    if(ds.qdup){const i=+ds.qdup;const c=JSON.parse(JSON.stringify(d.qs[i]));c.id=uid();c.parts.forEach(p=>p.id=uid());d.qs.splice(i+1,0,c);save();keep(shell);return}
    if(ds.qdel){if(d.qs.length===1){host.toast('يجب أن يبقى سؤال واحد على الأقل');return}if(!confirm('حذف هذا السؤال؟'))return;d.qs.splice(+ds.qdel,1);save();keep(shell);return}
    if(ds.padd){const q=d.qs[+ds.padd];if(q.parts.length>=8)return;q.parts.push(newPart('list',d.lang));save();keep(shell);return}
    if(ds.pdel){const [i,j]=gi(ds.pdel);d.qs[i].parts.splice(j,1);save();keep(shell);return}
    if(ds.ptype){const a=ds.ptype.split(':');const p=d.qs[+a[0]].parts[+a[1]];const t=a[2];if(p.type===t)return;const was=(PRESETS[AR()?'ar':'en'][p.type]||[]).includes(p.text)||!p.text;p.type=t;if(was)p.text=PRESETS[AR()?'ar':'en'][t][0];if(t==='mcq'&&!(p.mcq||[]).length)p.mcq=[{q:'',o:['','','','']}];save();keep(shell);return}
    if(ds.madd){const [i,j]=gi(ds.madd);d.qs[i].parts[j].mcq.push({q:'',o:['','','','']});save();keep(shell);return}
    if(ds.mdel){const [i,j,k]=gi(ds.mdel);d.qs[i].parts[j].mcq.splice(k,1);save();keep(shell);return}
    if(ds.pimg){const [i,j]=gi(ds.pimg);host.pickImage(async src=>{d.qs[i].parts[j].img=await shrink(src,1600);save();keep(shell)});return}
    const x=ds.x;if(!x)return;
    if(x==='close')close();
    if(x==='savenow'){save();clearTimeout(saveT);await host.save(lib);host.toast('حُفظ في «المشاريع المحفوظة»، وتجده من زر المجلد');return}
    if(x==='lib'){save();host.save(lib);libView()}
    if(x==='new')edit(blank());
    if(x==='sampleAr'){const e=sampleAr();lib.unshift(e);save();edit(e);host.toast('مثال جاهز، عدّل عليه أو اطّلع على المعاينة')}
    if(x==='sampleEn'){const e=sampleEn();lib.unshift(e);save();edit(e)}
    if(x==='addq'){d.qs.push(newQ(d.lang));save();keep(shell);setTimeout(()=>{const b=ov.querySelector('.ex-body');b.scrollTop=b.scrollHeight},30)}
    if(x==='logo')host.pickImage(async src=>{d.logo=await shrink(src,700,true);save();keep(shell)});
    if(x==='nologo'){d.logo=null;save();keep(shell)}
    if(x==='delete'){if(!confirm('حذف هذا الامتحان نهائياً؟'))return;lib=lib.filter(e=>e.id!==d.id);persist();libView()}
    if(x==='pdf'||x==='print'){b.disabled=true;busy(true,'جارٍ إنشاء الملف…');try{const blob=await makePdf();busy(false);const lsc=d.paper==='A5x2';
        if(x==='pdf')await host.saveFile(fname(),blob);else await host.printPdf(blob,fname(),lsc?11693:8268,lsc?8268:11693)}catch(e){console.error(e);busy(false);host.toast('تعذّر إنشاء الملف')}finally{b.disabled=false}}
  });
  host.onBack&&host.onBack(()=>{if(d){save();libView()}else close();return true});
  ov.backHandler=()=>{if(ov.querySelector('.xbusy'))return true;if(d){save();host.save(lib);libView()}else close();return true};
  if(host.openId){const e=lib.find(x=>x.id===host.openId);if(e){libView=()=>{d=null;close()};edit(e);return}}
  libView();
}

export async function shrink(src,max,png){const i=await new Promise((r,j)=>{const im=new Image();im.onload=()=>r(im);im.onerror=j;im.src=src});
  const s=Math.min(1,max/Math.max(i.width,i.height));const c=document.createElement('canvas');c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);const g=c.getContext('2d');if(!png){g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)}g.drawImage(i,0,0,c.width,c.height);return png?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.88)}

/* صفحة رمادية مضغوطة بلا فقد (النص حاد تماماً عند الطباعة) */
export async function grayFlate(c){const g=c.getContext('2d');const {data}=g.getImageData(0,0,c.width,c.height);const n=c.width*c.height;const out=new Uint8Array(n);
  for(let i=0,j=0;i<n;i++,j+=4)out[i]=(data[j]*77+data[j+1]*150+data[j+2]*29)>>8;
  const cs=new Blob([out]).stream().pipeThrough(new CompressionStream('deflate'));return {w:c.width,h:c.height,bytes:new Uint8Array(await new Response(cs).arrayBuffer())}}
export function writePdf(pages,Wp,Hp,dpi){const enc=new TextEncoder();const parts=[];let len=0;const offs=[];const push=x=>{const u=typeof x==='string'?enc.encode(x):x;parts.push(u);len+=u.length};
  const pt=v=>(v*72/dpi).toFixed(3);const PW=pt(Wp),PH=pt(Hp);let n=3;const P=pages.map(()=>({page:n++,content:n++,img:n++}));
  const obj=(no,body)=>{offs[no]=len;push(`${no} 0 obj\n`);typeof body==='string'?push(body):body();push('\nendobj\n')};
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,`<< /Type /Pages /Kids [${P.map(p=>p.page+' 0 R').join(' ')}] /Count ${P.length} >>`);
  pages.forEach((pg,i)=>{const o=P[i];obj(o.page,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im ${o.img} 0 R >> >> /Contents ${o.content} 0 R >>`);
    const cs=`q ${PW} 0 0 ${PH} 0 0 cm /Im Do Q`;obj(o.content,`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`);
    obj(o.img,()=>{push(`<< /Type /XObject /Subtype /Image /Width ${pg.w} /Height ${pg.h} /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /FlateDecode /Length ${pg.bytes.length} >>\nstream\n`);push(pg.bytes);push('\nendstream')})});
  const xref=len;push(`xref\n0 ${n}\n0000000000 65535 f \n`);for(let i=1;i<n;i++)push(String(offs[i]).padStart(10,'0')+' 00000 n \n');
  push(`trailer\n<< /Size ${n} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}
