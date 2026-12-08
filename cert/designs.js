/* قوالب شهادات التقدير: كل الزخارف تُرسم برمجياً بالمليمتر (لا صور)، فتبقى حادة بأي دقة طباعة.
   renderCert يرسم الشهادة كاملة أو طبقة الخلفية الثابتة أو الطبقة المتغيرة (الاسم) فقط. */

export const PAGE={W:297,H:210};
const TAU=Math.PI*2;

/* ---------- الخطوط ---------- */
export const FONTS={
  ruqaa:['CtRuqaa','ArefRuqaa.woff2','400'],ruqaaB:['CtRuqaa','ArefRuqaa-Bold.woff2','700'],
  amiri:['CtAmiri','Amiri.woff2','400'],amiriB:['CtAmiri','Amiri-Bold.woff2','700'],
  kufi:['CtKufi','ReemKufi.woff2','400 700'],messiri:['CtMessiri','ElMessiri.woff2','400 700'],rakkas:['CtRakkas','Rakkas.woff2','400'],
  plex:['WaraqaAr','../../cv/fonts/IBMPlexSansArabic-Regular.ttf','400'],plexB:['WaraqaArB','../../cv/fonts/IBMPlexSansArabic-Bold.ttf','400'],
  vibes:['CtVibes','GreatVibes.woff2','400'],pinyon:['CtPinyon','PinyonScript.woff2','400'],italianno:['CtItalianno','Italianno.woff2','400'],
  cinzel:['CtCinzel','Cinzel.woff2','400 900'],deco:['CtDeco','CinzelDecorative.woff2','400'],decoB:['CtDeco','CinzelDecorative-Bold.woff2','700'],
  playfair:['CtPlayfair','Playfair.woff2','400 900'],playfairI:['CtPlayfairI','Playfair-Italic.woff2','400 900'],
  corm:['CtCorm','Cormorant.woff2','300 700'],cormI:['CtCormI','Cormorant-Italic.woff2','300 700'],
  fraktur:['CtFraktur','Unifraktur.woff2','400'],marcellus:['CtMarcellus','Marcellus.woff2','400'],
};
// مجموعات الخطوط: [عائلة، وزن]
const F=(k,w=400)=>[FONTS[k][0],w];
export const SETS={
  ar:{
    ruqaa:{title:F('ruqaaB',700),name:F('ruqaaB',700),text:F('amiri'),sub:F('amiri'),small:F('amiriB',700)},
    naskh:{title:F('amiriB',700),name:F('ruqaaB',700),text:F('amiri'),sub:F('amiri'),small:F('amiriB',700)},
    kufi:{title:F('kufi',700),name:F('ruqaaB',700),text:F('messiri',400),sub:F('messiri',500),small:F('messiri',600)},
    modern:{title:F('messiri',700),name:F('ruqaaB',700),text:F('plex'),sub:F('plex'),small:F('plexB')},
    display:{title:F('rakkas'),name:F('ruqaaB',700),text:F('amiri'),sub:F('amiri'),small:F('amiriB',700)},
  },
  en:{
    royal:{title:F('decoB',700),t2:F('cinzel',600),name:F('vibes'),text:F('corm',500),sub:F('cormI',500),small:F('cinzel',600)},
    classic:{title:F('cinzel',700),t2:F('cinzel',500),name:F('pinyon'),text:F('corm',500),sub:F('cormI',500),small:F('cinzel',600)},
    gothic:{title:F('fraktur'),t2:F('cinzel',600),name:F('pinyon'),text:F('corm',500),sub:F('cormI',500),small:F('cinzel',600)},
    modern:{title:F('playfair',800),t2:F('playfair',500),name:F('vibes'),text:F('plex'),sub:F('playfairI',400),small:F('plexB')},
    deco:{title:F('deco',400),t2:F('marcellus'),name:F('vibes'),text:F('marcellus'),sub:F('marcellus'),small:F('marcellus')},
    script:{title:F('playfair',700),t2:F('cormI',600),name:F('italianno'),text:F('cormI',500),sub:F('cormI',500),small:F('cinzel',600)},
  }
};
export function fontsFor(T,lang){const s=SETS[lang][T.fs[lang==='ar'?0:1]];const fams=new Set(Object.values(s).map(x=>x[0]));
  return Object.keys(FONTS).filter(k=>fams.has(FONTS[k][0]))}

/* ---------- أدوات ---------- */
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const METAL={
  gold:['#7d5a1a','#b8913c','#f1dc93','#c9a24a','#8a6420','#dcbc68','#fbefb8','#a87b25'],
  bright:['#9a7020','#e2c060','#fff3c0','#d4ac45','#a07624','#f0d27a','#fff7d6','#b8872c'],
  rose:['#8c5545','#c6907a','#f6d9cb','#b77a65','#8a5040','#e3b5a2','#fbe7de','#a86a56'],
  silver:['#5e6368','#a9afb5','#f5f7f9','#8f969c','#5a5f64','#cfd4d8','#ffffff','#80868c'],
  copper:['#6b3a1e','#b06a3b','#f0b98d','#a35c30','#6e3b1d','#d38a57','#f7cfae','#8d4c26'],
};
function metal(g,x0,y0,x1,y1,pal){const gr=g.createLinearGradient(x0,y0,x1,y1);pal.forEach((c,i)=>gr.addColorStop(i/(pal.length-1),c));return gr}
function rr(g,x,y,w,h,r){g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h)}
function rect(g,x,y,w,h){g.beginPath();g.rect(x,y,w,h)}
function frame(g,inset,lw,style,W=PAGE.W,H=PAGE.H){rect(g,inset,inset,W-2*inset,H-2*inset);g.lineWidth=lw;g.strokeStyle=style;g.stroke()}
function fillAll(g,c,W=PAGE.W,H=PAGE.H){g.fillStyle=c;g.fillRect(0,0,W,H)}
function goldAll(g,pal){return metal(g,0,0,PAGE.W,PAGE.H,pal)}

// ملمس الورق: بقع دقيقة ثابتة البذرة
function grain(g,alpha,seed=7,dark='#000',W=PAGE.W,H=PAGE.H){const r=rng(seed);g.save();g.fillStyle=dark;
  for(let i=0;i<5200;i++){g.globalAlpha=alpha*r();const x=r()*W,y=r()*H,s=.12+r()*.35;g.fillRect(x,y,s,s)}g.restore()}
function vignette(g,inner,outer,c0,c1,W=PAGE.W,H=PAGE.H){const gr=g.createRadialGradient(W/2,H/2,inner,W/2,H/2,outer);gr.addColorStop(0,c0);gr.addColorStop(1,c1);g.fillStyle=gr;g.fillRect(0,0,W,H)}

/* زخرفة ركن: ذراعان ملتفّان متناظران حول القطر، وورقة في الوسط. الركن عند (0,0) والداخل نحو +x,+y */
function arm(g){
  g.moveTo(.07,.07);g.bezierCurveTo(.2,.0,.42,.0,.56,.06);g.bezierCurveTo(.7,.12,.73,.28,.61,.31);g.bezierCurveTo(.5,.33,.47,.21,.555,.19);
  g.moveTo(.3,.035);g.bezierCurveTo(.36,.17,.27,.29,.18,.25);g.bezierCurveTo(.11,.21,.15,.14,.205,.165);
  g.moveTo(.56,.06);g.bezierCurveTo(.72,.03,.86,.02,1,.025);
}
function leaf(g,x0,y0,x1,y1,wd){const mx=(x0+x1)/2,my=(y0+y1)/2,dx=x1-x0,dy=y1-y0,nx=-dy*wd,ny=dx*wd;
  g.moveTo(x0,y0);g.quadraticCurveTo(mx+nx,my+ny,x1,y1);g.quadraticCurveTo(mx-nx,my-ny,x0,y0)}
export function flourish(g,x,y,s,rot,style,lw=.018){g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);
  g.beginPath();arm(g);g.save();g.transform(0,1,1,0,0,0);arm(g);g.restore();g.lineWidth=lw;g.lineCap='round';g.strokeStyle=style;g.stroke();
  g.beginPath();leaf(g,.1,.1,.34,.34,.32);leaf(g,.4,.03,.5,-.03,.5);leaf(g,.03,.4,-.03,.5,.5);leaf(g,.28,.06,.33,.14,.45);leaf(g,.06,.28,.14,.33,.45);
  g.fillStyle=style;g.fill();g.beginPath();g.arc(.06,.06,.035,0,TAU);g.arc(.42,.42,.02,0,TAU);g.fill();g.restore()}
function corners(g,inset,s,style,lw,W=PAGE.W,H=PAGE.H){flourish(g,inset,inset,s,0,style,lw);flourish(g,W-inset,inset,s,Math.PI/2,style,lw);flourish(g,W-inset,H-inset,s,Math.PI,style,lw);flourish(g,inset,H-inset,s,-Math.PI/2,style,lw)}

// زخرفة وسطية متناظرة (فاصل) أفقية
function divider(g,cx,y,w,style,lw=.35){g.save();g.strokeStyle=style;g.fillStyle=style;g.lineWidth=lw;
  g.beginPath();g.moveTo(cx-w/2,y);g.lineTo(cx-4,y);g.moveTo(cx+4,y);g.lineTo(cx+w/2,y);g.stroke();
  g.beginPath();g.moveTo(cx,y-2.2);g.lineTo(cx+2.6,y);g.lineTo(cx,y+2.2);g.lineTo(cx-2.6,y);g.closePath();g.fill();
  g.beginPath();g.arc(cx-w/2,y,.7,0,TAU);g.arc(cx+w/2,y,.7,0,TAU);g.fill();g.restore()}

// وردة الغيلوش (نمط الأوراق النقدية)
function rosette(g,cx,cy,R,r,d,n,style,lw,petals=1){g.save();g.strokeStyle=style;g.lineWidth=lw;
  for(let p=0;p<petals;p++){g.beginPath();const off=p*TAU/petals/ n;
    for(let i=0;i<=1440;i++){const t=i/1440*TAU*r/gcd(R,r);const x=(R-r)*Math.cos(t+off)+d*Math.cos((R-r)/r*t-off),y=(R-r)*Math.sin(t+off)-d*Math.sin((R-r)/r*t-off);
      const sc=n;i?g.lineTo(cx+x*sc,cy+y*sc):g.moveTo(cx+x*sc,cy+y*sc)}g.stroke()}g.restore()}
function gcd(a,b){return b?gcd(b,a%b):a}
// شريط غيلوش متموّج حول مستطيل (يتلاشى عند الأركان)
function guillocheBand(g,inset,band,lines,waves,style,lw,W=PAGE.W,H=PAGE.H){g.save();g.strokeStyle=style;g.lineWidth=lw;
  const sides=[[inset,inset+band/2,W-inset,inset+band/2,0,1],[W-inset-band/2,inset,W-inset-band/2,H-inset,1,0],[inset,H-inset-band/2,W-inset,H-inset-band/2,0,1],[inset+band/2,inset,inset+band/2,H-inset,1,0]];
  for(const [x0,y0,x1,y1] of sides){const L=Math.hypot(x1-x0,y1-y0);const ux=(x1-x0)/L,uy=(y1-y0)/L,nx=-uy,ny=ux;const lam=L/Math.round(L/waves);
    for(let k=0;k<lines;k++){for(const sgn of [1,-1]){g.beginPath();const ph=k/lines*TAU;
      for(let s=0;s<=L;s+=.5){const env=Math.min(1,Math.min(s,L-s)/band);const a=band*.42*env*Math.sin(TAU*s/lam+ph)*sgn;const x=x0+ux*s+nx*a,y=y0+uy*s+ny*a;s?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}}}
  g.restore()}

// نجمة ثمانية (خاتم) من مربعين متداخلين
function khatam(g,cx,cy,R){g.beginPath();for(const a0 of [0,Math.PI/4]){for(let i=0;i<4;i++){const a=a0+i*Math.PI/2;const x=cx+R*Math.cos(a),y=cy+R*Math.sin(a);i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath()}}
function star8(g,cx,cy,R,r){g.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8-Math.PI/2,q=i%2?r:R;const x=cx+q*Math.cos(a),y=cy+q*Math.sin(a);i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath()}
function starN(g,cx,cy,n,R,r,rot=-Math.PI/2){g.beginPath();for(let i=0;i<2*n;i++){const a=rot+i*Math.PI/n,q=i%2?r:R;const x=cx+q*Math.cos(a),y=cy+q*Math.sin(a);i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath()}
// شريط نجوم إسلامية بين مستطيلين
function islamicBand(g,inset,band,bg,line,lw,fillStar,W=PAGE.W,H=PAGE.H){g.save();
  g.beginPath();g.rect(inset,inset,W-2*inset,H-2*inset);g.rect(inset+band,inset+band,W-2*(inset+band),H-2*(inset+band));g.fillStyle=bg;g.fill('evenodd');
  g.clip('evenodd');const p=band;const R=p*.5;g.lineWidth=lw;g.strokeStyle=line;
  const draw=(cx,cy)=>{khatam(g,cx,cy,R*.98);if(fillStar){g.fillStyle=fillStar;g.fill()}g.stroke();star8(g,cx,cy,R*.42,R*.3);g.stroke();g.beginPath();g.arc(cx,cy,R*.12,0,TAU);g.fillStyle=line;g.fill()};
  const nx=Math.round((W-2*inset)/p),ny=Math.round((H-2*inset)/p);const px=(W-2*inset)/nx,py=(H-2*inset)/ny;
  for(let i=0;i<nx;i++){draw(inset+px*(i+.5),inset+band/2);draw(inset+px*(i+.5),H-inset-band/2)}
  for(let j=1;j<ny-1;j++){draw(inset+band/2,inset+py*(j+.5));draw(W-inset-band/2,inset+py*(j+.5))}
  g.restore();g.lineWidth=lw*1.6;g.strokeStyle=line;frame(g,inset,lw*1.6,line,W,H);frame(g,inset+band,lw*1.6,line,W,H)}

// مفتاح يوناني (Meander) على طول جانب
const MEANDER=[[0,2],[0,10],[8,10],[8,4],[4,4],[4,6],[6,6],[6,8],[2,8],[2,2],[10,2]];
function meanderSide(g,x0,y0,len,h,horiz,flip){const n=Math.max(1,Math.round(len/(h*10/12)));const pw=len/n,u=pw/10,v=h/12;g.beginPath();
  for(let i=0;i<n;i++)MEANDER.forEach(([a,b],j)=>{const px=i*pw+a*u,py=(flip?b:12-b)*v;const x=horiz?x0+px:x0+py,y=horiz?y0+py:y0+px;(i===0&&j===0)?g.moveTo(x,y):g.lineTo(x,y)});g.stroke()}
function meanderFrame(g,inset,h,style,lw,W=PAGE.W,H=PAGE.H){g.save();g.strokeStyle=style;g.lineWidth=lw;g.lineJoin='miter';
  const L=W-2*inset-2*h,M=H-2*inset-2*h;meanderSide(g,inset+h,inset,L,h,true,false);meanderSide(g,inset+h,H-inset-h,L,h,true,true);
  meanderSide(g,inset,inset+h,M,h,false,false);meanderSide(g,W-inset-h,inset+h,M,h,false,true);
  for(const [x,y] of [[inset,inset],[W-inset-h,inset],[inset,H-inset-h],[W-inset-h,H-inset-h]]){rect(g,x+h*.15,y+h*.15,h*.7,h*.7);g.stroke();rect(g,x+h*.35,y+h*.35,h*.3,h*.3);g.fillStyle=style;g.fill()}
  frame(g,inset-1.2,lw*.8,style,W,H);frame(g,inset+h+1.2,lw*.8,style,W,H);g.restore()}

// غصن غار على قوس
function laurel(g,cx,cy,r,a0,a1,n,fill,lw=.3,ls=1){g.save();g.strokeStyle=fill;g.fillStyle=fill;g.lineWidth=lw;g.beginPath();g.arc(cx,cy,r,a0,a1,a1<a0);g.stroke();
  for(let i=0;i<n;i++){const t=a0+(a1-a0)*(i+.5)/n;const x=cx+r*Math.cos(t),y=cy+r*Math.sin(t);const tx=-Math.sin(t)*Math.sign(a1-a0),ty=Math.cos(t)*Math.sign(a1-a0);
    const L=(3.6+1.2*Math.sin(i))*ls;for(const side of [1,-1]){const ang=Math.atan2(ty,tx)+side*.55;g.beginPath();leaf(g,x,y,x+Math.cos(ang)*L,y+Math.sin(ang)*L,.32);g.fill()}}
  g.restore()}
function wreath(g,cx,cy,r,fill,ls=1){laurel(g,cx,cy,r,Math.PI*.62,Math.PI*1.45,9,fill,.3,ls);laurel(g,cx,cy,r,Math.PI*.38,-Math.PI*.45,9,fill,.3,ls)}

/* ختم ذهبي مسنّن مع شريطين */
function seal(g,cx,cy,r,o={}){const pal=o.metal||METAL.gold;g.save();
  if(o.ribbon){const rc=o.ribbon,dk=o.ribbonDark||'#00000055';for(const s of [-1,1]){g.beginPath();const x=cx+s*r*.35;g.moveTo(cx+s*r*.1,cy+r*.3);g.lineTo(x+s*r*.45,cy+r*1.65);g.lineTo(x+s*r*.12,cy+r*1.42);g.lineTo(x-s*r*.05,cy+r*1.8);g.lineTo(cx-s*r*.3,cy+r*.45);g.closePath();g.fillStyle=rc;g.fill();g.fillStyle=dk;g.globalAlpha=.25;g.fill();g.globalAlpha=1}
    for(const s of [-1,1]){g.beginPath();const x=cx+s*r*.25;g.moveTo(cx+s*r*.05,cy+r*.3);g.lineTo(x+s*r*.3,cy+r*1.55);g.lineTo(x+s*r*.02,cy+r*1.35);g.lineTo(x-s*r*.2,cy+r*1.7);g.lineTo(cx-s*r*.35,cy+r*.4);g.closePath();g.fillStyle=rc;g.fill()}}
  g.shadowColor='rgba(0,0,0,.25)';g.shadowBlur=r*.12;g.shadowOffsetY=r*.04;
  starN(g,cx,cy,o.teeth||30,r,r*.9,0);g.fillStyle=metal(g,cx-r,cy-r,cx+r,cy+r,pal);g.fill();g.shadowColor='transparent';
  g.lineWidth=r*.025;g.strokeStyle=pal[0];g.beginPath();g.arc(cx,cy,r*.8,0,TAU);g.stroke();g.beginPath();g.arc(cx,cy,r*.62,0,TAU);g.stroke();
  g.beginPath();g.arc(cx,cy,r*.6,0,TAU);g.fillStyle=metal(g,cx+r,cy-r,cx-r,cy+r,pal);g.fill();
  // نقاط بين الحلقتين
  g.fillStyle=pal[0];for(let i=0;i<40;i++){const a=i/40*TAU;g.beginPath();g.arc(cx+Math.cos(a)*r*.71,cy+Math.sin(a)*r*.71,r*.022,0,TAU);g.fill()}
  if(o.star!==false){starN(g,cx,cy,5,r*.3,r*.12);g.fillStyle=pal[0];g.globalAlpha=.85;g.fill();g.globalAlpha=1}
  if(o.wreath){laurel(g,cx,cy,r*.45,Math.PI*.7,Math.PI*1.35,5,pal[0],r*.012,r*.06);laurel(g,cx,cy,r*.45,Math.PI*.3,-Math.PI*.35,5,pal[0],r*.012,r*.06)}
  g.restore()}
function waxSeal(g,cx,cy,r,c='#8f1d1d'){g.save();const R=rng(11);g.beginPath();for(let i=0;i<=48;i++){const a=i/48*TAU;const q=r*(1+(R()-.5)*.09);const x=cx+q*Math.cos(a),y=cy+q*Math.sin(a);i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath();
  g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=r*.15;g.shadowOffsetY=r*.05;const gr=g.createRadialGradient(cx-r*.3,cy-r*.3,r*.1,cx,cy,r*1.1);gr.addColorStop(0,'#c9473f');gr.addColorStop(.6,c);gr.addColorStop(1,'#4e0c0c');g.fillStyle=gr;g.fill();g.shadowColor='transparent';
  g.lineWidth=r*.05;g.strokeStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(cx,cy,r*.72,0,TAU);g.stroke();g.strokeStyle='rgba(255,255,255,.18)';g.beginPath();g.arc(cx-r*.02,cy-r*.02,r*.72,0,TAU);g.stroke();
  starN(g,cx,cy,8,r*.4,r*.18,0);g.fillStyle='rgba(0,0,0,.22)';g.fill();starN(g,cx-r*.02,cy-r*.02,8,r*.4,r*.18,0);g.fillStyle='rgba(255,255,255,.12)';g.fill();g.restore()}
function sunburst(g,cx,cy,r,n,c,a=.12){g.save();g.fillStyle=c;g.globalAlpha=a;for(let i=0;i<n;i++){const t=i/n*TAU;g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,r,t,t+TAU/n/2);g.closePath();g.fill()}g.restore()}
function crown(g,cx,cy,w,fill,jewel){g.save();const h=w*.62;g.beginPath();g.moveTo(cx-w/2,cy);g.lineTo(cx-w/2,cy-h*.55);g.lineTo(cx-w*.25,cy-h*.25);g.lineTo(cx,cy-h);g.lineTo(cx+w*.25,cy-h*.25);g.lineTo(cx+w/2,cy-h*.55);g.lineTo(cx+w/2,cy);g.closePath();g.fillStyle=fill;g.fill();
  g.fillRect(cx-w/2,cy+w*.04,w,w*.1);g.fillStyle=jewel||'#8b1d2c';for(const [x,y,s] of [[cx,cy-h,.07],[cx-w/2,cy-h*.55,.055],[cx+w/2,cy-h*.55,.055]]){g.beginPath();g.arc(x,y,w*s,0,TAU);g.fillStyle=fill;g.fill()}
  for(const x of [-.3,0,.3]){g.beginPath();g.arc(cx+x*w,cy-h*.1,w*.05,0,TAU);g.fillStyle=jewel||'#8b1d2c';g.fill()}g.restore()}
function sparkle(g,x,y,s,c){g.beginPath();g.moveTo(x,y-s);g.quadraticCurveTo(x,y,x+s,y);g.quadraticCurveTo(x,y,x,y+s);g.quadraticCurveTo(x,y,x-s,y);g.quadraticCurveTo(x,y,x,y-s);g.fillStyle=c;g.fill()}
function pearls(g,inset,d,W=PAGE.W,H=PAGE.H){const pts=[];const nx=Math.round((W-2*inset)/d),ny=Math.round((H-2*inset)/d);
  for(let i=0;i<=nx;i++){pts.push([inset+i*(W-2*inset)/nx,inset],[inset+i*(W-2*inset)/nx,H-inset])}for(let j=1;j<ny;j++){pts.push([inset,inset+j*(H-2*inset)/ny],[W-inset,inset+j*(H-2*inset)/ny])}
  for(const [x,y] of pts){const gr=g.createRadialGradient(x-d*.12,y-d*.14,d*.03,x,y,d*.42);gr.addColorStop(0,'#ffffff');gr.addColorStop(.55,'#ece6dc');gr.addColorStop(1,'#a99f91');g.fillStyle=gr;g.beginPath();g.arc(x,y,d*.38,0,TAU);g.fill()}}
function rope(g,inset,w,c1,c2,W=PAGE.W,H=PAGE.H){g.save();const step=w*.9;const sides=[[inset,inset,W-inset,inset],[W-inset,inset,W-inset,H-inset],[W-inset,H-inset,inset,H-inset],[inset,H-inset,inset,inset]];
  for(const [x0,y0,x1,y1] of sides){const L=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/L,uy=(y1-y0)/L;const n=Math.round(L/step);
    for(let i=0;i<n;i++){const s=(i+.5)*L/n;const x=x0+ux*s,y=y0+uy*s;g.save();g.translate(x,y);g.rotate(Math.atan2(uy,ux)+.75);g.beginPath();g.ellipse(0,0,w*.62,w*.28,0,0,TAU);
      const gr=g.createLinearGradient(0,-w*.3,0,w*.3);gr.addColorStop(0,c2);gr.addColorStop(.5,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.fill();g.restore()}}g.restore()}
// زاوية آرت ديكو متدرّجة
function decoCorner(g,x,y,sx,sy,s,style,lw){g.save();g.translate(x,y);g.scale(sx,sy);g.strokeStyle=style;g.lineWidth=lw;
  for(let i=0;i<3;i++){const o=i*2.2;g.beginPath();g.moveTo(o,s);g.lineTo(o,o+s*.18);g.lineTo(o+s*.18,o+s*.18);g.lineTo(o+s*.18,o);g.lineTo(s,o);g.stroke()}
  g.beginPath();for(let i=0;i<=6;i++){const a=i/6*Math.PI/2;g.moveTo(9,9);g.lineTo(9+Math.cos(a)*s*.45,9+Math.sin(a)*s*.45)}g.stroke();
  g.beginPath();g.arc(9,9,s*.45,0,Math.PI/2);g.stroke();g.beginPath();g.arc(9,9,s*.3,0,Math.PI/2);g.stroke();
  g.beginPath();g.moveTo(9+s*.12,9+s*.12);g.lineTo(9+s*.2,9+s*.2);g.stroke();g.restore()}
function fan(g,cx,cy,r,n,style,lw,up=true){g.save();g.strokeStyle=style;g.lineWidth=lw;const s=up?-1:1;for(let i=0;i<=n;i++){const a=Math.PI*i/n;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*r,cy+s*Math.sin(a)*r);g.stroke()}
  for(const q of [1,.75,.5]){g.beginPath();g.arc(cx,cy,r*q,up?Math.PI:0,up?TAU:Math.PI);g.stroke()}g.restore()}
// زهرة التوليب العثمانية
function tulip(g,x,y,s,rot,fill,line){g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-.35,-.1,-.42,-.55,-.22,-.85);g.lineTo(-.12,-.6);g.lineTo(0,-1);g.lineTo(.12,-.6);g.lineTo(.22,-.85);g.bezierCurveTo(.42,-.55,.35,-.1,0,0);g.closePath();g.fillStyle=fill;g.fill();if(line){g.lineWidth=.03;g.strokeStyle=line;g.stroke()}
  g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(.05,.4,0,.7);g.lineWidth=.05;g.strokeStyle=line||fill;g.stroke();g.beginPath();leaf(g,0,.45,.5,.15,.35);leaf(g,0,.55,-.45,.3,.35);g.fillStyle=line||fill;g.fill();g.restore()}
function sazCorner(g,x,y,s,rot,c1,c2){g.save();g.translate(x,y);g.rotate(rot);g.beginPath();g.moveTo(s*.02,s*.02);g.bezierCurveTo(s*.4,s*.05,s*.75,s*.2,s*.95,s*.02);g.bezierCurveTo(s*.7,s*.3,s*.35,s*.25,s*.02,s*.02);g.fillStyle=c2;g.fill();
  g.beginPath();g.moveTo(s*.02,s*.02);g.bezierCurveTo(s*.05,s*.4,s*.2,s*.75,s*.02,s*.95);g.bezierCurveTo(s*.3,s*.7,s*.25,s*.35,s*.02,s*.02);g.fill();g.restore();
  tulip(g,x+Math.cos(rot+Math.PI/4)*s*.32,y+Math.sin(rot+Math.PI/4)*s*.32,s*.28,rot-Math.PI*.75,c1,c2)}
// قوس أندلسي مدبّب
function archPath(g,x0,y0,x1,y1,rise){const cx=(x0+x1)/2,w=x1-x0;g.beginPath();g.moveTo(x0,y1);g.lineTo(x0,y0+rise);g.bezierCurveTo(x0,y0+rise*.35,cx-w*.18,y0+rise*.12,cx,y0);g.bezierCurveTo(cx+w*.18,y0+rise*.12,x1,y0+rise*.35,x1,y0+rise);g.lineTo(x1,y1);g.closePath()}
function damask(g,c,a,step=24,W=PAGE.W,H=PAGE.H){g.save();g.globalAlpha=a;let row=0;for(let y=-step/2;y<H+step;y+=step*.75,row++){for(let x=(row%2?step/2:0)-step;x<W+step;x+=step){for(let q=0;q<4;q++){flourish(g,x,y,step*.42,q*Math.PI/2,c,.03)}}}g.restore()}
function marble(g,W=PAGE.W,H=PAGE.H){const R=rng(42);g.save();g.lineCap='round';for(let v=0;v<38;v++){let x=R()*W,y=R()*H,a=R()*TAU;g.beginPath();g.moveTo(x,y);for(let i=0;i<60;i++){a+=(R()-.5)*.7;x+=Math.cos(a)*3;y+=Math.sin(a)*3+.6;g.lineTo(x,y)}g.strokeStyle=`rgba(120,120,128,${.04+R()*.08})`;g.lineWidth=.1+R()*.6;g.stroke()}g.restore()}
function blotches(g,c,n,seed,W=PAGE.W,H=PAGE.H){const R=rng(seed);for(let i=0;i<n;i++){const x=R()*W,y=R()*H,r=10+R()*45;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.globalAlpha=.25+R()*.3;g.fillRect(x-r,y-r,2*r,2*r)}g.globalAlpha=1}
function filigreeEdge(g,inset,s,style,lw,W=PAGE.W,H=PAGE.H){g.save();g.strokeStyle=style;g.lineWidth=lw;const motif=(x,y,rot)=>{g.save();g.translate(x,y);g.rotate(rot);g.beginPath();
    g.moveTo(-s,0);g.bezierCurveTo(-s*.6,-s*.8,0,-s*.7,0,0);g.bezierCurveTo(0,s*.45,-s*.45,s*.4,-s*.35,s*.05);g.moveTo(s,0);g.bezierCurveTo(s*.6,-s*.8,0,-s*.7,0,0);g.bezierCurveTo(0,s*.45,s*.45,s*.4,s*.35,s*.05);g.stroke();g.restore()};
  const nx=Math.round((W-2*inset)/(2*s)),ny=Math.round((H-2*inset)/(2*s));for(let i=1;i<nx;i++){const x=inset+i*(W-2*inset)/nx;motif(x,inset,Math.PI);motif(x,H-inset,0)}
  for(let j=1;j<ny;j++){const y=inset+j*(H-2*inset)/ny;motif(inset,y,Math.PI/2);motif(W-inset,y,-Math.PI/2)}g.restore()}

/* ---------- القوالب ---------- */
const W=PAGE.W,H=PAGE.H,CX=W/2;
const NAVY='#14264a',INK='#1d1d1f';
// lay: مواضع النص بالمليمتر (خط الأساس). seal: موضع الختم إن وُجد. col: ألوان النص، 'METAL' يعني تدرّجاً معدنياً
const D={cx:CX,w:196,logo:[CX,19,15],org:40,title:62,t2:72,sub:88,name:109,nline:114,body:125,foot:174,sx:86,ts:15,ns:16};
export const TEMPLATES=[
 {id:'royal-gold',name:'الملكي الذهبي',cat:'ملكي',fs:['ruqaa','royal'],metal:'gold',col:{title:'METAL',name:'METAL',text:'#3b3220',muted:'#7a6a48',line:'METAL'},lay:{seal:[CX,170,15]},
  bg(g,T,o){fillAll(g,'#fbf6e9');vignette(g,60,190,'rgba(255,255,255,0)','rgba(150,115,50,.18)');grain(g,.08);const m=goldAll(g,METAL.gold);
   rosette(g,CX,H/2,10,3,5,5.2,'rgba(184,145,60,.10)',.12,3);frame(g,8,1.6,m);frame(g,11,.35,m);frame(g,13.2,.6,m);corners(g,13.2,36,m);divider(g,CX,48,70,m)}},
 {id:'imperial-navy',name:'الإمبراطوري الكحلي',cat:'ملكي',fs:['naskh','royal'],metal:'gold',col:{title:NAVY,name:'METAL',text:'#22304d',muted:'#5d6a84',line:'METAL'},lay:{seal:[CX,170,14],org:44,title:64,t2:74,sub:89},
  bg(g,T,o){fillAll(g,NAVY);const m=goldAll(g,METAL.gold);rect(g,15,15,W-30,H-30);g.fillStyle='#fdf9ef';g.fill();grain(g,.06);
   guillocheBand(g,4,9,3,14,'rgba(212,175,90,.75)',.18);frame(g,15,1.2,m);frame(g,17.5,.35,m);corners(g,17.5,30,m,.02);
   for(const [x,y] of [[8.5,8.5],[W-8.5,8.5],[8.5,H-8.5],[W-8.5,H-8.5]]){starN(g,x,y,8,4.2,1.8,0);g.fillStyle=m;g.fill()}divider(g,CX,51,64,m)}},
 {id:'bond-green',name:'السندات الخضراء',cat:'كلاسيكي',fs:['naskh','gothic'],metal:'gold',col:{title:'#0f4a33',name:'#0f4a33',text:'#1f3a2e',muted:'#4d6b5c',line:'#0f4a33'},lay:{title:64,t2:76,sub:90},
  bg(g,T,o){fillAll(g,'#f5f8f1');grain(g,.05);g.save();rect(g,0,0,W,H);g.clip();rosette(g,CX,H/2,12,5,7,4.4,'rgba(15,74,51,.07)',.12,4);g.restore();
   guillocheBand(g,7,13,5,11,'rgba(15,74,51,.55)',.14);frame(g,7,.8,'#0f4a33');frame(g,20,.8,'#0f4a33');frame(g,21.5,.25,'#0f4a33');
   for(const [x,y] of [[13.5,13.5],[W-13.5,13.5],[13.5,H-13.5],[W-13.5,H-13.5]]){g.beginPath();g.arc(x,y,9,0,TAU);g.fillStyle='#f5f8f1';g.fill();rosette(g,x,y,8,3,4,.95,'#0f4a33',.12,2);g.beginPath();g.arc(x,y,9,0,TAU);g.lineWidth=.5;g.strokeStyle='#0f4a33';g.stroke()}}},
 {id:'gothic-diploma',name:'الدبلوم القوطي',cat:'أكاديمي',fs:['naskh','gothic'],metal:'gold',col:{title:INK,name:INK,text:'#2a2620',muted:'#5f574a',line:'#2a2620'},lay:{seal:[CX,168,13],title:63,t2:75},
  bg(g,T,o){fillAll(g,'#f4ecd8');blotches(g,'rgba(170,135,70,.25)',14,3);vignette(g,90,200,'rgba(0,0,0,0)','rgba(110,80,30,.22)');grain(g,.1,9,'#5a4320');
   frame(g,10,.9,'#2a2620');frame(g,12,.25,'#2a2620');filigreeEdge(g,14.5,4.2,'rgba(42,38,32,.75)',.25);frame(g,18.5,.25,'#2a2620');corners(g,18.5,22,'#2a2620',.022)},
  after(g,T){waxSeal(g,CX,168,12)}},
 {id:'victorian-burgundy',name:'الفيكتوري العنابي',cat:'كلاسيكي',fs:['ruqaa','classic'],metal:'gold',col:{title:'#6b1426',name:'#6b1426',text:'#3a2228',muted:'#7c5a60',line:'METAL'},lay:{seal:[CX,170,14]},
  bg(g,T,o){fillAll(g,'#fbf4ec');grain(g,.06);const m=goldAll(g,METAL.gold);rect(g,6,6,W-12,H-12);g.lineWidth=3.2;g.strokeStyle='#6b1426';g.stroke();frame(g,9,.5,m);
   filigreeEdge(g,13,5,'#6b1426',.35);frame(g,17.5,.5,m);corners(g,17.5,34,'#6b1426',.02);corners(g,9,16,m,.03);divider(g,CX,48,70,m)}},
 {id:'deco-black',name:'آرت ديكو الأسود',cat:'داكن فاخر',fs:['kufi','deco'],metal:'bright',col:{title:'METAL',name:'METAL',text:'#e9dfc6',muted:'#b8a77e',line:'METAL'},lay:{seal:null,foot:176},
  bg(g,T,o){fillAll(g,'#0d0d0f');vignette(g,40,200,'rgba(60,50,30,.35)','rgba(0,0,0,0)');const m=goldAll(g,METAL.bright);
   frame(g,9,.9,m);frame(g,12,.3,m);decoCorner(g,12,12,1,1,40,m,.45);decoCorner(g,W-12,12,-1,1,40,m,.45);decoCorner(g,12,H-12,1,-1,40,m,.45);decoCorner(g,W-12,H-12,-1,-1,40,m,.45);
   if(!o.logo)fan(g,CX,26,14,12,m,.3,false);fan(g,CX,H-12,13,12,m,.3,true);g.fillStyle=m;g.fillRect(CX-60,48,120,.5);g.fillRect(CX-45,50,90,.25)}},
 {id:'deco-ivory',name:'آرت ديكو العاجي',cat:'حديث',fs:['kufi','deco'],metal:'gold',col:{title:INK,name:'METAL',text:'#2b2b2b',muted:'#6d6455',line:'METAL'},lay:{seal:[CX,171,13]},
  bg(g,T,o){fillAll(g,'#faf7f0');grain(g,.05);const m=goldAll(g,METAL.gold);g.fillStyle=INK;g.fillRect(0,0,W,5);g.fillRect(0,H-5,W,5);
   frame(g,10,.6,INK);frame(g,12.5,.9,m);decoCorner(g,12.5,12.5,1,1,36,m,.4);decoCorner(g,W-12.5,12.5,-1,1,36,m,.4);decoCorner(g,12.5,H-12.5,1,-1,36,m,.4);decoCorner(g,W-12.5,H-12.5,-1,-1,36,m,.4);
   if(!o.logo)fan(g,CX,12.5,11,10,m,.3,false);divider(g,CX,48,80,m)}},
 {id:'emerald-luxe',name:'الزمرد الفاخر',cat:'داكن فاخر',fs:['ruqaa','royal'],metal:'bright',col:{title:'METAL',name:'METAL',text:'#e7ecdf',muted:'#a9c2ad',line:'METAL'},lay:{seal:[CX,168,14],date:140},
  bg(g,T,o){fillAll(g,'#0b3b2c');vignette(g,30,190,'rgba(30,110,80,.45)','rgba(0,0,0,.35)');damask(g,'#d9b85c',.06,26);const m=goldAll(g,METAL.bright);
   frame(g,8,1.3,m);frame(g,10.5,.3,m);frame(g,12.5,.6,m);corners(g,12.5,34,m);wreath(g,CX,168,22,m,1.1);divider(g,CX,48,70,m)}},
 {id:'burgundy-velvet',name:'المخمل العنابي',cat:'داكن فاخر',fs:['naskh','royal'],metal:'bright',col:{title:'METAL',name:'METAL',text:'#f2e3d4',muted:'#d2aa96',line:'METAL'},lay:{seal:[CX,169,14]},
  bg(g,T,o){fillAll(g,'#4a0c18');vignette(g,30,200,'rgba(140,30,50,.55)','rgba(0,0,0,.45)');const m=goldAll(g,METAL.bright);
   pearls(g,7,4.4);frame(g,11,.9,m);frame(g,13,.3,m);corners(g,13,40,m,.02);corners(g,22,14,m,.035);divider(g,CX,48,70,m)}},
 {id:'islamic-gold',name:'النجمة الإسلامية',cat:'إسلامي',fs:['ruqaa','classic'],metal:'gold',col:{title:'#16365f',name:'METAL',text:'#253246',muted:'#5c6a80',line:'METAL'},lay:{seal:[CX,170,13],org:44,title:64,t2:74,sub:89},
  bg(g,T,o){fillAll(g,'#fbf7ec');grain(g,.05);const m=goldAll(g,METAL.gold);islamicBand(g,7,13,'#16365f',m,.35,null);frame(g,22.5,.35,m);
   g.save();g.globalAlpha=.07;khatam(g,CX,H/2,62);g.lineWidth=.6;g.strokeStyle='#16365f';g.stroke();star8(g,CX,H/2,30,22);g.stroke();g.restore();divider(g,CX,51,64,m)}},
 {id:'andalus-arch',name:'القوس الأندلسي',cat:'إسلامي',fs:['naskh','classic'],metal:'gold',col:{title:'#5a1e12',name:'METAL',text:'#3a2a20',muted:'#7d6650',line:'METAL'},lay:{seal:null,logo:[CX,30,13],org:50,title:68,t2:78,sub:92,name:111,nline:116,body:126,foot:176,sx:84,w:170},
  bg(g,T,o){fillAll(g,'#efe2c6');grain(g,.08,5,'#5a3d1a');const m=goldAll(g,METAL.gold);
   g.save();archPath(g,30,12,W-30,H-10,52);g.fillStyle='#fbf5e6';g.fill();g.lineWidth=1.4;g.strokeStyle=m;g.stroke();archPath(g,33.5,16,W-33.5,H-13.5,50);g.lineWidth=.35;g.stroke();g.restore();
   for(const s of [1,-1]){const x=s>0?14:W-14;g.save();g.translate(x,0);g.scale(s,1);for(let y=22;y<H-12;y+=14){star8(g,0,y,5,2.4);g.fillStyle=m;g.fill()}g.restore()}
   g.save();g.globalAlpha=.9;for(const s of [-1,1]){flourish(g,CX+s*92,30,22,s>0?Math.PI/2:0,m,.022)}g.restore();frame(g,6,.6,m)}},
 {id:'kufi-lapis',name:'اللازورد الكوفي',cat:'إسلامي',fs:['kufi','deco'],metal:'bright',col:{title:'METAL',name:'METAL',text:'#e6ecf7',muted:'#a7b7d6',line:'METAL'},lay:{seal:[CX,170,13],org:44,title:64,t2:74,sub:89},
  bg(g,T,o){fillAll(g,'#132c63');vignette(g,30,200,'rgba(60,100,190,.35)','rgba(0,0,20,.4)');const m=goldAll(g,METAL.bright);
   g.save();g.globalAlpha=.06;for(let y=0;y<H+20;y+=20)for(let x=(y/20%2)*10;x<W+20;x+=20){khatam(g,x,y,8);g.lineWidth=.3;g.strokeStyle='#e8c66a';g.stroke()}g.restore();
   islamicBand(g,8,12,'#0d1f47',m,.32,null);frame(g,22.5,.35,m)}},
 {id:'greek-marble',name:'الرخام الإغريقي',cat:'كلاسيكي',fs:['naskh','classic'],metal:'gold',col:{title:'#2c2c30',name:'METAL',text:'#2e2e33',muted:'#6a6a72',line:'METAL'},lay:{seal:[CX,170,13],org:44,title:64,t2:74},
  bg(g,T,o){fillAll(g,'#f7f7f5');marble(g);grain(g,.04);const m=goldAll(g,METAL.gold);meanderFrame(g,10,8,m,.55);divider(g,CX,51,64,m)}},
 {id:'laurel-academic',name:'إكليل الغار الأكاديمي',cat:'أكاديمي',fs:['naskh','classic'],metal:'gold',col:{title:NAVY,name:NAVY,text:'#2a3348',muted:'#66708a',line:'METAL'},lay:{seal:null,logo:[CX,31,14],org:50,title:68,t2:78,sub:92,name:111,nline:116,body:127,foot:176},
  bg(g,T,o){fillAll(g,'#ffffff');grain(g,.03);const m=goldAll(g,METAL.gold);frame(g,8,2.4,NAVY);frame(g,11.5,.4,m);frame(g,13,.25,NAVY);
   wreath(g,CX,31,15,m,1);for(const s of [-1,1]){g.fillStyle=m;g.fillRect(CX+s*24,30.7,s*60,.4)}corners(g,13,18,NAVY,.025)}},
 {id:'corporate-navy',name:'الحديث الكحلي',cat:'حديث',fs:['modern','modern'],metal:'gold',col:{title:NAVY,name:'METAL',text:'#33415c',muted:'#6b7690',line:'METAL'},lay:{seal:[CX+8,168,14],cx:CX+8,w:190,sx:80,logo:[CX+8,20,14]},
  bg(g,T,o){fillAll(g,'#ffffff');const m=goldAll(g,METAL.gold);g.fillStyle=NAVY;g.beginPath();g.moveTo(0,0);g.lineTo(70,0);g.lineTo(0,95);g.closePath();g.fill();
   g.fillStyle=m;g.beginPath();g.moveTo(78,0);g.lineTo(83,0);g.lineTo(0,112);g.lineTo(0,105);g.closePath();g.fill();
   g.fillStyle=NAVY;g.beginPath();g.moveTo(W,H);g.lineTo(W-90,H);g.lineTo(W,H-60);g.closePath();g.fill();g.fillStyle=m;g.beginPath();g.moveTo(W-98,H);g.lineTo(W-102,H);g.lineTo(W,H-70);g.lineTo(W,H-66);g.closePath();g.fill();
   frame(g,7,.35,'rgba(20,38,74,.35)')}},
 {id:'minimal-gold',name:'البساطة الذهبية',cat:'حديث',fs:['modern','script'],metal:'gold',col:{title:INK,name:'METAL',text:'#3a3a3a',muted:'#8a8170',line:'METAL'},lay:{seal:[CX,172,11]},
  bg(g,T,o){fillAll(g,'#fefcf8');const m=goldAll(g,METAL.gold);frame(g,12,.7,m);frame(g,14,.2,m);for(const [x,y] of [[12,12],[W-12,12],[12,H-12],[W-12,H-12]]){g.beginPath();g.moveTo(x,y-2.4);g.lineTo(x+2.4,y);g.lineTo(x,y+2.4);g.lineTo(x-2.4,y);g.closePath();g.fillStyle=m;g.fill()}divider(g,CX,48,40,m,.25)}},
 {id:'panel-black',name:'اللوحة السوداء',cat:'حديث',fs:['modern','modern'],metal:'bright',col:{title:INK,name:'METAL',text:'#333',muted:'#777',line:'METAL'},lay:{seal:[38,H/2,17],cx:172,w:176,sx:62,logo:[38,32,14],org:44,title:64,t2:74},
  bg(g,T,o){fillAll(g,'#fbfaf7');const m=goldAll(g,METAL.bright);g.fillStyle='#111';g.fillRect(0,0,76,H);g.save();g.beginPath();g.rect(0,0,76,H);g.clip();g.strokeStyle=m;g.lineWidth=.5;g.globalAlpha=.35;for(let i=-H;i<76;i+=7){g.beginPath();g.moveTo(i,H);g.lineTo(i+H,0);g.stroke()}g.restore();
   g.fillStyle=m;g.fillRect(76,0,2.2,H);frame(g,10,.3,'rgba(0,0,0,.2)')}},
 {id:'rose-blush',name:'الوردي الذهبي',cat:'ناعم',fs:['ruqaa','script'],metal:'rose',col:{title:'#7a3f3a',name:'METAL',text:'#5b4441',muted:'#9b7d78',line:'METAL'},lay:{seal:[CX,170,12]},
  bg(g,T,o){fillAll(g,'#fbf0ec');vignette(g,50,190,'rgba(255,255,255,.4)','rgba(201,143,124,.18)');const m=goldAll(g,METAL.rose);frame(g,11,.6,m);frame(g,13,.25,m);
   for(const [x,y,r] of [[11,11,0],[W-11,11,Math.PI/2],[W-11,H-11,Math.PI],[11,H-11,-Math.PI/2]]){g.save();g.translate(x,y);g.rotate(r);for(let i=0;i<7;i++){const a=.1+i*.2,L=8+i%3*4;g.beginPath();leaf(g,4,4,4+Math.cos(a)*L*2,4+Math.sin(a)*L*2,.28);g.fillStyle=m;g.globalAlpha=.55+.06*i;g.fill()}g.restore()}g.globalAlpha=1;divider(g,CX,48,60,m,.3)}},
 {id:'platinum',name:'البلاتيني الفضي',cat:'ملكي',fs:['naskh','royal'],metal:'silver',col:{title:'#2f3338',name:'METAL',text:'#3a3e44',muted:'#80868c',line:'METAL'},lay:{seal:[CX,170,14]},
  bg(g,T,o){fillAll(g,'#f6f7f8');vignette(g,60,200,'rgba(255,255,255,0)','rgba(120,128,136,.18)');grain(g,.04);const m=goldAll(g,METAL.silver);
   rosette(g,CX,H/2,10,3,5,5.2,'rgba(120,128,136,.10)',.12,3);frame(g,8,2,m);frame(g,11.5,.4,m);frame(g,13.5,.4,m);corners(g,13.5,32,m,.02);divider(g,CX,48,70,m)}},
 {id:'champion',name:'البطولة',cat:'إنجاز',fs:['display','modern'],metal:'bright',col:{title:'#8c1722',name:'METAL',text:'#2e2e2e',muted:'#6d6d6d',line:'METAL'},lay:{seal:[CX,166,17]},
  bg(g,T,o){fillAll(g,'#fffdf8');sunburst(g,CX,166,180,48,'#d4ac45',.07);const m=goldAll(g,METAL.bright);g.fillStyle='#8c1722';g.fillRect(0,0,W,9);g.fillRect(0,H-9,W,9);g.fillStyle=m;g.fillRect(0,9,W,1.4);g.fillRect(0,H-10.4,W,1.4);
   frame(g,15,.5,m);for(const x of [24,W-24]){starN(g,x,24,5,4,1.6);g.fillStyle=m;g.fill();starN(g,x,H-24,5,4,1.6);g.fill()}divider(g,CX,48,70,m)}},
 {id:'heritage-parchment',name:'الرق التراثي',cat:'كلاسيكي',fs:['naskh','script'],metal:'gold',col:{title:'#4a2a12',name:'#4a2a12',text:'#3d2a18',muted:'#6e5338',line:'#6e4a28'},lay:{seal:[CX,169,12]},
  bg(g,T,o){fillAll(g,'#ecdcb4');blotches(g,'rgba(150,105,45,.35)',22,8);vignette(g,80,175,'rgba(0,0,0,0)','rgba(90,50,10,.5)');grain(g,.12,4,'#4a2a0a');
   rope(g,12,3.2,'#b08850','#6e4a28');frame(g,16.5,.35,'#6e4a28');corners(g,16.5,26,'#6e4a28',.022);divider(g,CX,48,70,'#6e4a28')},
  after(g,T){waxSeal(g,CX,169,12,'#7a1414')}},
 {id:'pearl',name:'اللؤلؤ',cat:'ناعم',fs:['ruqaa','classic'],metal:'gold',col:{title:'#2b2b2b',name:'METAL',text:'#3a3a3a',muted:'#7d776d',line:'METAL'},lay:{seal:[CX,170,12]},
  bg(g,T,o){fillAll(g,'#fdfbf6');vignette(g,70,200,'rgba(255,255,255,0)','rgba(190,175,150,.15)');const m=goldAll(g,METAL.gold);pearls(g,10,3.6);frame(g,14,.5,m);frame(g,15.6,.2,m);corners(g,15.6,24,m,.025);divider(g,CX,48,60,m)}},
 {id:'royal-purple',name:'الأرجواني الملكي',cat:'داكن فاخر',fs:['ruqaa','royal'],metal:'bright',col:{title:'METAL',name:'METAL',text:'#efe6f4',muted:'#c4aed3',line:'METAL'},lay:{seal:[CX,170,13],logo:[CX,34,13],org:44,title:64,t2:74,sub:89},
  bg(g,T,o){fillAll(g,'#3a1450');vignette(g,30,200,'rgba(120,60,160,.45)','rgba(10,0,20,.45)');const m=goldAll(g,METAL.bright);damask(g,'#e3c46a',.05,22);
   frame(g,8,1.3,m);frame(g,10.5,.3,m);frame(g,12.5,.6,m);corners(g,12.5,30,m);if(!o.logo)crown(g,CX,30,18,m,'#7a1a2e');divider(g,CX,51,64,m)}},
 {id:'teal-contemporary',name:'الفيروزي المعاصر',cat:'حديث',fs:['modern','modern'],metal:'gold',col:{title:'#0d4d52',name:'METAL',text:'#2f4b4e',muted:'#6a8588',line:'METAL'},lay:{seal:[W-40,52,14],org:42,logo:[40,30,14],foot:166},
  bg(g,T,o){fillAll(g,'#ffffff');const m=goldAll(g,METAL.gold);g.fillStyle='#0d4d52';g.beginPath();g.moveTo(0,H);g.lineTo(0,H-8);g.lineTo(W,H-22);g.lineTo(W,H);g.closePath();g.fill();
   g.fillStyle=m;g.beginPath();g.moveTo(0,H-10);g.lineTo(0,H-12);g.lineTo(W,H-26);g.lineTo(W,H-24);g.closePath();g.fill();g.fillStyle='rgba(13,77,82,.12)';g.beginPath();g.moveTo(0,0);g.lineTo(W*.55,0);g.lineTo(0,26);g.closePath();g.fill();frame(g,7,.3,'rgba(13,77,82,.3)')}},
 {id:'security-blue',name:'الأمان الأزرق',cat:'كلاسيكي',fs:['naskh','classic'],metal:'gold',col:{title:'#123a74',name:'#123a74',text:'#23344f',muted:'#5d6f8c',line:'#123a74'},lay:{seal:[CX,170,13]},
  bg(g,T,o){fillAll(g,'#f3f6fb');g.save();for(let i=0;i<3;i++)rosette(g,CX,H/2,12,5,7,5.6-i*1.2,`rgba(18,58,116,${.05+i*.015})`,.1,3);g.restore();
   guillocheBand(g,6,15,6,10,'rgba(18,58,116,.45)',.12);frame(g,6,.6,'#123a74');frame(g,21,.6,'#123a74');
   for(const [x,y] of [[13.5,13.5],[W-13.5,13.5],[13.5,H-13.5],[W-13.5,H-13.5]]){g.beginPath();g.arc(x,y,10,0,TAU);g.fillStyle='#f3f6fb';g.fill();rosette(g,x,y,10,3,5,1.05,'#123a74',.1,2);g.beginPath();g.arc(x,y,10,0,TAU);g.lineWidth=.5;g.strokeStyle='#123a74';g.stroke()}}},
 {id:'damask-ivory',name:'الدمشقي العاجي',cat:'ملكي',fs:['ruqaa','royal'],metal:'gold',col:{title:'#3e2f12',name:'METAL',text:'#3a3222',muted:'#7a6c50',line:'METAL'},lay:{seal:[CX,170,14]},
  bg(g,T,o){fillAll(g,'#f8f1e0');damask(g,'#b8913c',.09,22);const m=goldAll(g,METAL.gold);rect(g,20,20,W-40,H-40);g.fillStyle='rgba(253,250,242,.94)';g.fill();
   frame(g,8,1.4,m);frame(g,20,1,m);frame(g,22,.3,m);corners(g,22,26,m,.022);divider(g,CX,48,70,m)}},
 {id:'ottoman',name:'العثماني القرمزي',cat:'إسلامي',fs:['ruqaa','classic'],metal:'gold',col:{title:'#8a1b1b',name:'METAL',text:'#3a2420',muted:'#7d5c55',line:'METAL'},lay:{seal:[CX,170,13]},
  bg(g,T,o){fillAll(g,'#fbf5ea');grain(g,.05);const m=goldAll(g,METAL.gold);frame(g,8,2.6,'#8a1b1b');frame(g,11.2,.6,m);frame(g,14,.3,m);
   for(const [x,y,r] of [[14,14,0],[W-14,14,Math.PI/2],[W-14,H-14,Math.PI],[14,H-14,-Math.PI/2]])sazCorner(g,x,y,46,r,'#8a1b1b',m);
   if(!o.logo)tulip(g,CX,30,9,0,'#8a1b1b',m);divider(g,CX,48,70,m)}},
 {id:'excellence-ribbon',name:'شريط التميّز',cat:'إنجاز',fs:['modern','modern'],metal:'bright',col:{title:NAVY,name:'METAL',text:'#33415c',muted:'#6b7690',line:'METAL'},lay:{seal:[48,48,16],cx:CX+12,w:180,sx:74},
  bg(g,T,o){fillAll(g,'#ffffff');const m=goldAll(g,METAL.bright);g.save();g.translate(0,0);g.rotate(-Math.PI/4);g.fillStyle=NAVY;g.fillRect(-60,40,200,26);g.fillStyle=m;g.fillRect(-60,37,200,2.4);g.fillRect(-60,67,200,2.4);g.restore();
   g.fillStyle=NAVY;g.fillRect(0,H-6,W,6);g.fillStyle=m;g.fillRect(0,H-8,W,1.4);frame(g,8,.4,m)}},
 {id:'midnight-stars',name:'ليلة النجوم',cat:'داكن فاخر',fs:['kufi','script'],metal:'bright',col:{title:'METAL',name:'METAL',text:'#e2e7f3',muted:'#9fabc6',line:'METAL'},lay:{seal:[CX,170,13]},
  bg(g,T,o){fillAll(g,'#0b1530');vignette(g,20,190,'rgba(40,70,140,.45)','rgba(0,0,10,.4)');const m=goldAll(g,METAL.bright);const R=rng(5);
   for(let i=0;i<160;i++){const x=R()*W,y=R()*H;if(x>30&&x<W-30&&y>30&&y<H-30&&R()<.75)continue;sparkle(g,x,y,.4+R()*1.6,m)}
   frame(g,10,.8,m);frame(g,12,.25,m);for(const [x,y] of [[10,10],[W-10,10],[10,H-10],[W-10,H-10]]){sparkle(g,x,y,5,m)}divider(g,CX,48,70,m)}},
 {id:'copperplate',name:'النحاسي الكلاسيكي',cat:'ناعم',fs:['naskh','script'],metal:'copper',col:{title:'#5a3420',name:'METAL',text:'#4a3426',muted:'#8a6c58',line:'METAL'},lay:{seal:[CX,171,12]},
  bg(g,T,o){fillAll(g,'#fbf6ee');grain(g,.05);const m=goldAll(g,METAL.copper);frame(g,10,.35,m);frame(g,11.6,.9,m);frame(g,13.4,.25,m);corners(g,13.4,20,m,.028);
   divider(g,CX,48,50,m,.25)}},
 {id:'gold-black-frame',name:'الإطار الذهبي على الأسود',cat:'داكن فاخر',fs:['naskh','classic'],metal:'bright',col:{title:'#1a1a1a',name:'METAL',text:'#2c2c2c',muted:'#6e6a60',line:'METAL'},lay:{seal:[CX,170,13]},
  bg(g,T,o){fillAll(g,'#101010');const m=goldAll(g,METAL.bright);guillocheBand(g,3,10,3,16,'rgba(226,192,96,.55)',.15);rect(g,14,14,W-28,H-28);g.fillStyle='#fdfaf2';g.fill();
   frame(g,14,1.3,m);frame(g,16.5,.3,m);corners(g,16.5,30,m,.02);divider(g,CX,48,70,m)}},
];

/* ---------- رسم النص ---------- */
function font(f,size){return `${f[1]} ${size}px "${f[0]}"`}
function paint(g,T,key,x0,y0,x1,y1){const c=T.col[key];if(c!=='METAL')return c;const p=METAL[T.metal]||METAL.gold;const gr=g.createLinearGradient(x0,y0,x1,y1);
  [p[4],p[1],p[5],p[3],p[0],p[2]].forEach((s,i,a)=>gr.addColorStop(i/(a.length-1),s));return gr}
const WS={CtKufi:.22,CtRuqaa:.08,CtRakkas:.1,CtMessiri:.04};
function text(g,s,x,y,f,size,fill,ar,ls=0,align='center'){g.font=font(f,size);g.direction=ar?'rtl':'ltr';g.textAlign=align;g.letterSpacing=(ar?0:ls*size)+'px';g.wordSpacing=(ar?(WS[f[0]]||0)*size:0)+'px';g.fillStyle=fill;g.fillText(s,x,y);g.letterSpacing='0px';g.wordSpacing='0px'}
function fit(g,s,f,size,maxW,ar,ls=0){g.font=font(f,size);g.letterSpacing=(ar?0:ls*size)+'px';g.wordSpacing=(ar?(WS[f[0]]||0)*size:0)+'px';const w=g.measureText(s).width;g.letterSpacing='0px';g.wordSpacing='0px';return w>maxW?size*maxW/w:size}
function wrap(g,s,f,size,maxW){g.font=font(f,size);const out=[];for(const para of String(s||'').split('\n')){let line='';for(const w of para.split(/\s+/).filter(Boolean)){const t=line?line+' '+w:w;if(line&&g.measureText(t).width>maxW){out.push(line);line=w}else line=t}if(line)out.push(line)}return out}

/* d: بيانات الشهادة. name: الاسم لهذه النسخة. layer: 'all' | 'bg' | 'dyn'. imgs: {logo, sigs:[img|null]} */
export function layoutOf(T){const L={...D,...T.lay};if(!T.lay||!T.lay.logo)L.logo=[L.cx,19,15];return L}
export function renderCert(g,T,d,name,extra,layer='all',imgs={}){
  const L=layoutOf(T),ar=d.lang==='ar',S=SETS[d.lang][T.fs[ar?0:1]];const cx=L.cx,tw=L.w;
  const isDyn=s=>/\{تفاصيل\}|\{details\}/.test(s||'');
  const bg=layer!=='dyn',dyn=layer!=='bg';
  if(bg){g.save();T.bg(g,T,{logo:!!imgs.logo});g.restore();if(L.seal&&d.seal!==false)drawSeal(g,T,L.seal,ar);if(T.after){g.save();T.after(g,T);g.restore()}}
  if(bg){
    if(imgs.logo){const [lx,ly,lh]=L.logo;const r=imgs.logo.width/imgs.logo.height;const h=lh,w=Math.min(h*r,60);g.drawImage(imgs.logo,lx-w/2,ly-h/2,w,w/r)}
    if(d.org)text(g,d.org,cx,L.org,S.small,ar?4.6:3.6,T.col.muted,ar,ar?0:.18);
    const titles=titleParts(d,ar,S.title[0]==='CtFraktur');
    if(ar){const z=fit(g,titles[0],S.title,L.ts*1.25,tw,true);text(g,titles[0],cx,L.title+3,S.title,z,paint(g,T,'title',0,L.title-z,0,L.title+3),true)}
    else{const z=fit(g,titles[0],S.title,L.ts,tw,false,.06);text(g,titles[0],cx,L.title,S.title,z,paint(g,T,'title',0,L.title-z*.75,0,L.title),false,.06);
      if(titles[1]){const z2=fit(g,titles[1],S.t2,5.2,tw,false,.32);text(g,titles[1],cx,L.t2,S.t2,z2,paint(g,T,'title',0,L.t2-z2,0,L.t2),false,.32)}}
    if(d.sub)text(g,d.sub,cx,L.sub,S.sub,ar?5.4:5.6,T.col.muted,ar);
    // خط تحت الاسم
    const lc=paint(g,T,'line',cx-tw*.4,0,cx+tw*.4,0);g.fillStyle=lc;g.fillRect(cx-tw*.36,L.nline,tw*.72,.35);g.beginPath();g.moveTo(cx,L.nline-1.3);g.lineTo(cx+1.6,L.nline+.17);g.lineTo(cx,L.nline+1.6);g.lineTo(cx-1.6,L.nline+.17);g.closePath();g.fill();
    if(!isDyn(d.body))bodyText(g,T,S,L,d.body,ar,cx,tw);
    footer(g,T,S,L,d,ar,imgs);
  }
  if(dyn){
    const nm=name||(ar?'الاسم الكامل':'Full Name');
    const z=fit(g,nm,S.name,L.ns*(ar?1.05:1.15),tw*.8,ar);const ny=L.name-(ar?1:0);text(g,nm,cx,ny,S.name,z,paint(g,T,'name',0,ny-z*.8,0,ny),ar);
    if(isDyn(d.body))bodyText(g,T,S,L,String(d.body).replace(/\{تفاصيل\}|\{details\}/g,extra||''),ar,cx,tw);
  }
}
// مستطيلات الطبقة المتغيرة (للـ PDF): نعيد رسمها فوق الخلفية لكل اسم
export function dynBoxes(T,d){const L=layoutOf(T),ar=d.lang==='ar';const z=L.ns*1.2;const b=[[L.cx-L.w*.42,L.name-z*1.05,L.w*.84,z*1.55]];
  if(/\{تفاصيل\}|\{details\}/.test(d.body||''))b.push([L.cx-L.w/2-2,L.body-6,L.w+4,(L.foot-28)-(L.body-6)]);return b}
function titleParts(d,ar,goth){const t=(d.title||'').trim();if(ar)return [t||'شهادة تقدير'];const m=t.match(/^certificate\s+(of\s+.+)$/i);if(goth)return m?['Certificate',m[1].toUpperCase()]:[t||'Certificate',''];return m?['CERTIFICATE',m[1].toUpperCase()]:[t.toUpperCase()||'CERTIFICATE','']}
function bodyText(g,T,S,L,s,ar,cx,tw){if(!s)return;const z=ar?5.4:4.9;const lines=wrap(g,s,S.text,z,tw*.86).slice(0,4);lines.forEach((l,i)=>text(g,l,cx,L.body+i*z*1.5,S.text,z,T.col.text,ar))}
function footer(g,T,S,L,d,ar,imgs){const sigs=(d.sigs||[]).filter(s=>s&&(s.name||s.role||s.mark));const y=L.foot;const lc=paint(g,T,'line',0,0,W,0);
  const pos=sigs.length===1?[L.seal&&Math.abs(L.seal[0]-L.cx)<5?(ar?L.cx-L.sx:L.cx+L.sx):L.cx+(ar?-L.sx:L.sx)]:sigs.length===2?[L.cx+L.sx,L.cx-L.sx]:sigs.length===3?[L.cx+L.sx,L.cx,L.cx-L.sx]:[];
  // بالعربية: الأول على اليمين
  sigs.forEach((s,i)=>{const x=ar?pos[i]:pos[pos.length-1-i]??pos[i];g.fillStyle=lc;g.fillRect(x-24,y,48,.3);
    const im=imgs.sigs&&imgs.sigs[i];if(im){const r=im.width/im.height;let h=16,w=h*r;if(w>44){w=44;h=w/r}g.drawImage(im,x-w/2,y-h+2,w,h)}
    if(s.name)text(g,s.name,x,y+5.6,S.small,ar?4.2:3.4,T.col.text,ar,ar?0:.08);if(s.role)text(g,s.role,x,y+10.4,S.sub,ar?3.9:3.8,T.col.muted,ar)});
  if(d.date)text(g,d.date,L.cx,L.date||L.body+25,S.sub,4.3,T.col.muted,ar)}
function drawSeal(g,T,[x,y,r],ar){const m=METAL[T.metal]||METAL.gold;seal(g,x,y,r,{metal:m,ribbon:T.ribbon||(T.col.title==='METAL'?'#7a1a24':(/^#/.test(T.col.title)?T.col.title:NAVY)),wreath:true,star:true})}
