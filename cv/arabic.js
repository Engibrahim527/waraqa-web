/* العربية في PDF: قراءة خط TrueType، ووصل الحروف، والترتيب من اليمين إلى اليسار، وتحويل النص إلى أرقام رموز الخط */
import {FORMS,LAMALEF,TATWEEL} from './arforms.js';

export function parseTTF(buf){
  const v=new DataView(buf);const n=v.getUint16(4);const T={};
  for(let i=0;i<n;i++){const o=12+i*16;const tag=String.fromCharCode(v.getUint8(o),v.getUint8(o+1),v.getUint8(o+2),v.getUint8(o+3));T[tag]={off:v.getUint32(o+8),len:v.getUint32(o+12)}}
  const head=T.head.off,upm=v.getUint16(head+18),bbox=[v.getInt16(head+36),v.getInt16(head+38),v.getInt16(head+40),v.getInt16(head+42)];
  const hhea=T.hhea.off,asc=v.getInt16(hhea+4),desc=v.getInt16(hhea+6),nH=v.getUint16(hhea+34);
  const numG=v.getUint16(T.maxp.off+4);const adv=new Uint16Array(numG);
  for(let g=0;g<numG;g++)adv[g]=v.getUint16(T.hmtx.off+4*Math.min(g,nH-1));
  let cap=Math.round(asc*.7);if(T['OS/2']&&v.getUint16(T['OS/2'].off)>=2)cap=v.getInt16(T['OS/2'].off+88);
  // cmap صيغة 4 (يونيكود BMP)
  const cmap=new Map();const c0=T.cmap.off,nt=v.getUint16(c0+2);
  for(let i=0;i<nt;i++){const pid=v.getUint16(c0+4+i*8),eid=v.getUint16(c0+6+i*8),so=c0+v.getUint32(c0+8+i*8);
    if(pid===3&&eid===1&&v.getUint16(so)===4){const seg=v.getUint16(so+6)/2;const ec=so+14,sc=ec+seg*2+2,dl=sc+seg*2,ro=dl+seg*2;
      for(let s=0;s<seg;s++){const end=v.getUint16(ec+s*2),st=v.getUint16(sc+s*2),d=v.getInt16(dl+s*2),r=v.getUint16(ro+s*2);
        for(let c=st;c<=end&&c!==0xFFFF;c++){let g;if(r===0)g=(c+d)&0xFFFF;else{const a=ro+s*2+r+(c-st)*2;g=v.getUint16(a);if(g)g=(g+d)&0xFFFF}if(g)cmap.set(c,g)}}break}}
  let name='WaraqaArabic';return {buf,upm,bbox,asc,desc,cap,adv,cmap,numG,name};
}

const isHaraka=c=>(c>=0x64B&&c<=0x65F)||c===0x670;
const joinsRight=c=>!!FORMS[c]&&c!==0x621; // يتصل بما قبله
const dual=c=>FORMS[c]&&FORMS[c].length===4&&c!==0x621;
const isR=c=>(c>=0x590&&c<=0x8FF)||(c>=0xFB1D&&c<=0xFDFF)||(c>=0xFE70&&c<=0xFEFF)||c===-1;
const isL=c=>(c>=65&&c<=90)||(c>=97&&c<=122)||(c>=0xC0&&c<=0x24F)||(c>=0x370&&c<=0x3FF);
const isD=c=>(c>=48&&c<=57)||(c>=0x660&&c<=0x669)||(c>=0x6F0&&c<=0x6F9);
const MIRROR={40:41,41:40,91:93,93:91,123:125,125:123,60:62,62:60,171:187,187:171};

/* نص منطقي ← رموز بالترتيب المرئي: [{g, u}] حيث u النص الأصلي للرمز (للنسخ والبحث) */
export function shapeLine(str,F){
  const cs=[...String(str||'')].map(c=>c.codePointAt(0)).filter(c=>!isHaraka(c)&&c!==0x200F&&c!==0x200E);
  // 1) الوصل بالترتيب المنطقي
  const items=[];
  for(let i=0;i<cs.length;i++){const c=cs[i];
    if(FORMS[c]||c===0x640){
      let p=i-1;const prev=p>=0?cs[p]:0;const jp=joinsRight(c)&&(dual(prev)||prev===0x640);
      if(c===0x644&&LAMALEF[cs[i+1]]){const L=LAMALEF[cs[i+1]];items.push({g:jp?L[1]:L[0],u:String.fromCodePoint(c,cs[i+1]),k:-1});i++;continue}
      if(c===0x640){items.push({g:TATWEEL,u:'ـ',k:-1});continue}
      const nx=cs[i+1];const jn=dual(c)&&(joinsRight(nx)||nx===0x640);
      const f=FORMS[c];const g=jp&&jn?f[3]:jp?f[1]:jn?f[2]:f[0];items.push({g,u:String.fromCodePoint(c),k:-1});
    }else{let cc=c;const g=F.cmap.get(cc)||F.cmap.get(63)||0;items.push({g,u:String.fromCodePoint(c),k:isL(c)?1:isD(c)?2:0,c})}
  }
  // 2) الاتجاه: R للعربي، L للاتيني والأرقام، والمحايد يأخذ اتجاه جيرانه إن اتفقا وإلا اتجاه الفقرة (يمين)
  const t=items.map(it=>it.k===-1?'R':it.k>0?'L':'N');
  // قاعدة الأقواس المتزاوجة (N0): القوس يأخذ اتجاه ما قبله إن كان داخله نص بالاتجاه المعاكس فقط
  {const st=[],pairs=[];const OPEN={40:41,91:93,123:125};
    items.forEach((it,i)=>{if(t[i]!=='N'||!it.c)return;if(OPEN[it.c])st.push([i,OPEN[it.c]]);else if(it.c===41||it.c===93||it.c===125){for(let k=st.length-1;k>=0;k--)if(st[k][1]===it.c){pairs.push([st[k][0],i]);st.length=k;break}}});
    const w7=i=>{for(let k=i-1;k>=0;k--){if(items[k].k===1)return 'L';if(items[k].k===-1)return 'R'}return 'R'};// الأرقام بعد نص لاتيني تتبعه (W7)
    const sd=i=>items[i].k===-1?'R':items[i].k===2?w7(i):items[i].k===1?'L':null;
    pairs.sort((x,y)=>x[0]-y[0]).forEach(([o,c])=>{let hasR=false,hasL=false;for(let k=o+1;k<c;k++){const d=sd(k);if(d==='R')hasR=true;else if(d==='L')hasL=true}
      let d=null;if(hasR)d='R';else if(hasL){let pre='R';for(let k=o-1;k>=0;k--){const x=t[k]==='N'?null:(items[k].k===2?w7(k):t[k]);if(x){pre=x;break}}d=pre}
      if(d){t[o]=d;t[c]=d}})}
  for(let i=0;i<t.length;i++){if(t[i]!=='N')continue;let j=i;while(j<t.length&&t[j]==='N')j++;
    const a=i>0?t[i-1]:'R',b=j<t.length?t[j]:'R';let r=a===b?a:'R';
    // «+964» و«-5» تبقى مع الرقم
    for(let k=i;k<j;k++)t[k]=r;
    if(j<t.length&&t[j]==='L'&&items[j].k===2&&j-1>=i&&/[+\-$€£#]/.test(items[j-1].u))t[j-1]='L';i=j-1}
  // 3) الترتيب المرئي
  const runs=[];for(let i=0;i<items.length;){let j=i;while(j<items.length&&t[j]===t[i])j++;runs.push({d:t[i],a:items.slice(i,j)});i=j}
  const out=[];for(let r=runs.length-1;r>=0;r--){const R=runs[r];
    if(R.d==='R'){for(let k=R.a.length-1;k>=0;k--){const it=R.a[k];if(it.c&&MIRROR[it.c]){const m=MIRROR[it.c];out.push({g:F.cmap.get(m)||it.g,u:it.u})}else out.push(it)}}
    else out.push(...R.a)}
  return out.map(({g,u})=>({g,u}));
}
export const glyphsWidth=(gs,F,z)=>{let w=0;for(const x of gs)w+=F.adv[x.g]||0;return w*z/F.upm};
export const textWidth=(s,F,z)=>glyphsWidth(shapeLine(s,F),F,z);
