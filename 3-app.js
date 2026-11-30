'use strict';
const $=(s,r=document)=>r.querySelector(s);
const view=$('#view'),titleEl=$('#title');
const LS={get(k,d){try{const v=localStorage.getItem('nh_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('nh_'+k,JSON.stringify(v))}catch(e){}}};
const AR='٠١٢٣٤٥٦٧٨٩';const ar=n=>String(n).replace(/\d/g,d=>AR[d]);
const Q=window.QURAN;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),2600)}
function buzz(p){try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}

/* ---------- audio ---------- */
const RECITERS={alafasy:{n:'مشاري العفاسي',id:'ar.alafasy',br:128},basit:{n:'عبد الباسط عبد الصمد (مرتل)',id:'ar.abdulbasitmurattal',br:128,ayBr:64}};
const surahUrl=(r,n)=>`https://cdn.islamic.network/quran/audio-surah/${RECITERS[r].br}/${RECITERS[r].id}/${n}.mp3`;
const ayahUrl=(r,g)=>`https://cdn.islamic.network/quran/audio/${RECITERS[r].ayBr||RECITERS[r].br}/${RECITERS[r].id}/${g}.mp3`;
const ayAudio=new Audio();let ayQueue=[];
function playAyahs(list){ayAudio.pause();ayQueue=list.slice();nextAy()}
function nextAy(){if(!ayQueue.length)return;ayAudio.src=ayahUrl(LS.get('reciter','alafasy'),ayQueue.shift());ayAudio.play().catch(()=>toast('تعذّر تشغيل الصوت، تأكدي من الإنترنت'))}
ayAudio.onended=nextAy;
ayAudio.onerror=()=>toast('تعذّر تحميل الصوت، تأكدي من الإنترنت');

/* ---------- router ---------- */
const routes={home,recite,listen,tajweed,read,tasbeeh,adhkar,prayers};
const names={home:'هناء الجاسم',recite:'التسميع والتصحيح',listen:'استماع القرآن',tajweed:'أحكام التجويد',read:'القراءة',tasbeeh:'التسبيح',adhkar:'أذكار الصباح والمساء',prayers:'الصلوات'};
let cleanup=null;
function go(){
  const h=(location.hash.replace('#/','')||'home').split('/');
  const r=routes[h[0]]?h[0]:'home';
  if(cleanup){try{cleanup()}catch(e){}cleanup=null}
  ayAudio.pause();
  titleEl.textContent=names[r];
  $('#back').style.visibility=r==='home'?'hidden':'visible';
  view.innerHTML='';window.scrollTo(0,0);
  routes[r](h[1]);
}
window.addEventListener('hashchange',go);
$('#back').onclick=()=>{location.hash='#/home'};

/* ---------- home ---------- */
function home(){
  const last=LS.get('lastRead',null);
  view.innerHTML=`
  <div class="hero"><svg class="hmoon" viewBox="0 0 100 100"><defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff7d6"/><stop offset="1" stop-color="#e2b95a"/></linearGradient></defs><path d="M62 10a40 40 0 1 0 28 68A34 34 0 0 1 62 10z" fill="url(#hg)"/><g fill="#fff"><path d="M18 22l1.6 4.2 4.4.2-3.5 2.8 1.2 4.3-3.7-2.5-3.7 2.5 1.2-4.3-3.5-2.8 4.4-.2z"/><path d="M80 14l1 2.6 2.7.1-2.1 1.7.7 2.6-2.3-1.5-2.3 1.5.7-2.6-2.1-1.7 2.7-.1z"/></g></svg><div class="hi">أهلًا بكِ يا هناء</div><div class="ayah">﴿وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا﴾</div></div>
  <div class="grid">
   <button class="tile c1" data-r="recite"><span class="ic">🎙️</span><b>التسميع والتصحيح</b><small>اقرئي وسيتابع البرنامج كلماتك</small></button>
   <button class="tile c2" data-r="listen"><span class="ic">🎧</span><b>استماع القرآن</b><small>كل سور القرآن الكريم</small></button>
   <button class="tile c3" data-r="tajweed"><span class="ic">📖</span><b>أحكام التجويد</b><small>دروس ومراجعة واختبار</small></button>
   <button class="tile c4" data-r="read"><span class="ic">🌙</span><b>القراءة</b><small>المصحف كاملًا مع حفظ مكانك</small></button>
   <button class="tile c5" data-r="tasbeeh"><span class="ic">📿</span><b>التسبيح</b><small>عدّاد وأهداف</small></button>
   <button class="tile c6" data-r="adhkar"><span class="ic">✨</span><b>أذكار الصباح والمساء</b><small>مع العدّاد لكل ذكر</small></button>
   <button class="tile c7" data-r="prayers" style="grid-column:1/-1"><span class="ic">🕌</span><b>الصلوات</b><small>المواقيت، الركعات، السنن، وكيفية الصلاة</small></button>
  </div>
  ${last?`<div class="card center"><div class="muted">آخر موضع قراءة</div><button class="btn gold" id="cont">تابعي: سورة ${esc(Q[last.s-1].a)} آية ${ar(last.a)}</button></div>`:''}
  <svg class="skyline home-sky" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path fill="#160b33" opacity=".85" d="M0 120V92h22V80h6V70c0-3 4-3 4 0v10h6v12h14V78c0-12 12-20 12-20s12 8 12 20v14h10V84h8V40l3-8 3 8v44h8v8h12V86c0-18 18-28 18-28s18 10 18 28v6h14V74h6l4-12 4 12h6v18h16V88c0-10 10-16 10-16s10 6 10 16v4h10V60l3-10 3 10v32h12V82h8V52l3-10 3 10v30h6v10h18V94c0-12 14-20 14-20s14 8 14 20h14V80h10v12h22v28z"/></svg><p class="foot center">هدية من مراد الجاسم إلى هناء الجاسم ♡<br><a href="#/about">المصادر والحقوق</a></p>`;
  view.querySelectorAll('.tile').forEach(b=>b.onclick=()=>location.hash='#/'+b.dataset.r);
  const c=$('#cont');if(c)c.onclick=()=>location.hash='#/read/'+last.s;
}
routes.about=function(){
  titleEl.textContent='المصادر والحقوق';$('#back').style.visibility='visible';
  view.innerHTML=`<div class="card muted" style="line-height:2">
  <b style="color:var(--gold)">نص القرآن:</b> الرسم العثماني من مشروع Tanzil عبر واجهة AlQuran Cloud (api.alquran.cloud).<br>
  <b style="color:var(--gold)">التلاوة:</b> مشاري العفاسي وعبد الباسط عبد الصمد (مرتل) عبر Islamic Network CDN (cdn.islamic.network).<br>
  <b style="color:var(--gold)">الأذكار:</b> مأخوذة من حصن المسلم، عبر قاعدة البيانات المفتوحة azkar-db (github.com/osamayy/azkar-db).<br>
  <b style="color:var(--gold)">مواقيت الصلاة:</b> واجهة Aladhan (aladhan.com).<br>
  <b style="color:var(--gold)">الخطوط:</b> Amiri Quran وTajawal، ترخيص SIL Open Font License.<br>
  <b style="color:var(--gold)">التعرّف على الصوت:</b> ميزة التعرّف على الكلام في متصفح الهاتف (تحتاج إنترنت).<br><br>
  البرنامج مجاني بالكامل ولا يجمع أي بيانات؛ كل ما تحفظه (العدّاد، موضع القراءة) يبقى على هاتفكِ فقط.<br><br>
  تنبيه مهم: تصحيح التسميع هنا يطابق الكلمات فقط، ولا يغني عن معلمة التجويد.</div>`;
};

/* ---------- Arabic normalisation / alignment ---------- */
const DIAC=/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u200B-\u200F\u0640\u06DE\u06E9]/g;
function key(w){
  return w.replace(DIAC,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ء/g,'').replace(/[^\u0621-\u064A]/g,'');
}
const loose=k=>k.replace(/ا/g,'').replace(/ي/g,'');
function lev(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=Array.from({length:n+1},(_,i)=>i);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
function same(a,b){if(a===b)return true;if(loose(a)===loose(b))return true;return a.length>=5&&b.length>=5&&lev(loose(a),loose(b))<=1}
function align(target,heard){ // target: [{w,k}] heard: [k]; returns status per target + extras
  const n=target.length,m=heard.length;
  const D=Array.from({length:n+1},()=>new Array(m+1).fill(0));
  for(let i=0;i<=n;i++)D[i][0]=i;for(let j=0;j<=m;j++)D[0][j]=j;
  for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){
    const c=same(target[i-1].k,heard[j-1])?0:1;
    D[i][j]=Math.min(D[i-1][j]+1,D[i][j-1]+1,D[i-1][j-1]+c);
  }
  const st=new Array(n).fill('miss'),hw=new Array(n).fill(''),extra=[];
  let i=n,j=m;
  while(i>0||j>0){
    if(i>0&&j>0){const c=same(target[i-1].k,heard[j-1])?0:1;if(D[i][j]===D[i-1][j-1]+c){st[i-1]=c?'bad':'ok';if(c)hw[i-1]=heard[j-1];i--;j--;continue}}
    if(i>0&&D[i][j]===D[i-1][j]+1){st[i-1]='miss';i--;continue}
    extra.push(heard[j-1]);j--;
  }
  return{st,hw,extra:extra.reverse()};
}

/* ---------- recite ---------- */
function surahOptions(sel){return Q.map(s=>`<option value="${s.n}" ${s.n==sel?'selected':''}>${ar(s.n)}. ${esc(s.a)}</option>`).join('')}
function recite(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  let st=LS.get('rc',{s:1,from:1,to:3,hide:false});
  let rec=null,heardText='',recording=false;
  function words(){const s=Q[st.s-1];const out=[];for(let a=st.from;a<=st.to;a++){s.ay[a-1][1].split(/\s+/).forEach(w=>{const k=key(w);if(k)out.push({w,k,a})})}return out}
  function draw(result){
    const s=Q[st.s-1];const W=words();let html='';let lastA=0;
    W.forEach((x,i)=>{
      if(x.a!==lastA){if(lastA)html+=`<span class="num" data-a="${lastA}">${ar(lastA)}</span> `;lastA=x.a}
      let c='';if(result)c='w-'+result.st[i];else if(st.hide)c='w-hide';
      html+=`<span class="${c}">${esc(x.w)}</span> `;
    });
    html+=`<span class="num" data-a="${lastA}">${ar(lastA)}</span>`;
    $('#txt').innerHTML=html;
    $('#txt').querySelectorAll('.num').forEach(n=>n.onclick=()=>playAyahs([Q[st.s-1].ay[n.dataset.a-1][0]]));
  }
  function ui(){
    const s=Q[st.s-1];
    view.innerHTML=`
    <div class="card"><div class="row">
      <select id="sS" style="flex:1">${surahOptions(st.s)}</select>
      <span class="muted">من</span><select id="aF">${s.ay.map((_,i)=>`<option ${i+1==st.from?'selected':''}>${i+1}</option>`).join('')}</select>
      <span class="muted">إلى</span><select id="aT">${s.ay.map((_,i)=>`<option ${i+1==st.to?'selected':''}>${i+1}</option>`).join('')}</select>
    </div>
    <div class="row" style="margin-top:10px">
      <button class="btn sm" id="hear">🔊 استمعي للتلاوة</button>
      <button class="btn sm ${st.hide?'on':''}" id="hide">${st.hide?'النص مخفي (تسميع من الحفظ)':'إخفاء النص (تسميع من الحفظ)'}</button>
      <select id="rc" class="">${Object.entries(RECITERS).map(([k,v])=>`<option value="${k}" ${LS.get('reciter','alafasy')==k?'selected':''}>${v.n}</option>`).join('')}</select>
    </div></div>
    <div class="card quran" id="txt"></div>
    <div class="center">
      <button class="mic" id="mic" aria-label="ابدئي التسميع">🎙️</button>
      <div class="muted" id="mst">${SR?'اضغطي على الميكروفون وابدئي القراءة، ثم اضغطي مرة أخرى للانتهاء':'متصفحك لا يدعم التعرّف على الصوت. استخدمي Chrome على أندرويد.'}</div>
      <div id="heard" class="muted" style="margin-top:6px"></div>
    </div>
    <div id="res"></div>
    <div class="note" style="margin-top:16px"><b>ماذا يفعل التصحيح؟</b> يحوّل صوتكِ إلى كلمات ويقارنها بالآيات: الأخضر كلمة صحيحة، الأحمر كلمة مختلفة، الأصفر كلمة ناقصة. <b>لا يستطيع</b> الحكم على التشكيل ولا مخارج الحروف ولا أحكام التجويد (مدّ، غنّة، إخفاء...)، وقد يخطئ في سماع كلمة نطقتِها صحيحة. استعينيه للمراجعة والحفظ، وللتجويد الدقيق اقرئي على معلمة.</div>`;
    draw(null);
    $('#sS').onchange=e=>{st.s=+e.target.value;st.from=1;st.to=Math.min(3,Q[st.s-1].ay.length);save();ui()};
    $('#aF').onchange=e=>{st.from=+e.target.value;if(st.to<st.from)st.to=st.from;if(st.to-st.from>14)st.to=st.from+14;save();ui()};
    $('#aT').onchange=e=>{st.to=+e.target.value;if(st.to<st.from)st.from=st.to;if(st.to-st.from>14)st.from=st.to-14;save();ui()};
    $('#rc').onchange=e=>LS.set('reciter',e.target.value);
    $('#hide').onclick=()=>{st.hide=!st.hide;save();ui()};
    $('#hear').onclick=()=>{const l=[];for(let a=st.from;a<=st.to;a++)l.push(Q[st.s-1].ay[a-1][0]);playAyahs(l)};
    $('#mic').onclick=toggle;
  }
  function save(){LS.set('rc',st)}
  function toggle(){
    if(!SR){toast('التعرّف على الصوت غير متاح في هذا المتصفح');return}
    if(recording){rec&&rec.stop();return}
    ayAudio.pause();heardText='';$('#res').innerHTML='';draw(null);
    rec=new SR();rec.lang='ar-SA';rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=1;
    let finals='';
    rec.onresult=e=>{let interim='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)finals+=' '+t;else interim+=' '+t}heardText=(finals+' '+interim).trim();$('#heard').textContent=heardText};
    rec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed')toast('اسمحي للتطبيق باستخدام الميكروفون من إعدادات المتصفح');else if(e.error==='network')toast('التعرّف على الصوت يحتاج إنترنت');else if(e.error!=='no-speech'&&e.error!=='aborted')toast('حدث خطأ في الميكروفون: '+e.error)};
    rec.onend=()=>{recording=false;$('#mic').classList.remove('rec');$('#mst').textContent='اضغطي على الميكروفون للمحاولة من جديد';evaluate()};
    try{rec.start();recording=true;$('#mic').classList.add('rec');$('#mst').textContent='أسمعكِ... اقرئي ثم اضغطي للإنهاء'}catch(e){toast('تعذّر بدء الميكروفون')}
  }
  function evaluate(){
    const H=heardText.split(/\s+/).map(key).filter(Boolean);
    if(!H.length){$('#res').innerHTML='<div class="card center muted">لم أسمع شيئًا. قرّبي الهاتف وحاولي مرة أخرى.</div>';return}
    const W=words();const r=align(W,H);
    draw(r);
    const ok=r.st.filter(x=>x==='ok').length,bad=r.st.filter(x=>x==='bad').length,miss=r.st.filter(x=>x==='miss').length;
    const pct=Math.round(ok/W.length*100);
    let list='';
    r.st.forEach((s,i)=>{if(s==='bad')list+=`<div>• بدل «${esc(W[i].w)}» سُمع: «${esc(r.hw[i])}» <span class="muted">(آية ${ar(W[i].a)})</span></div>`;if(s==='miss')list+=`<div>• لم تُسمع: «${esc(W[i].w)}» <span class="muted">(آية ${ar(W[i].a)})</span></div>`});
    $('#res').innerHTML=`<div class="card center"><div class="score">${ar(pct)} من ${ar(100)}</div><div class="muted">${ar(ok)} كلمة مطابقة، ${ar(bad)} مختلفة، ${ar(miss)} ناقصة من ${ar(W.length)}</div></div>
    ${list?`<div class="card"><b style="color:var(--gold)">للمراجعة:</b>${list}<div class="muted" style="margin-top:8px">اضغطي على رقم الآية في النص لسماعها، ثم أعيدي.</div></div>`:'<div class="card center">ما شاء الله! لم أجد فروقًا في الكلمات. راجعي التجويد مع المعلمة أو الدروس.</div>'}`;
    if(st.hide)toast('تم كشف النص بعد التسميع');
  }
  cleanup=()=>{try{rec&&rec.abort()}catch(e){}};
  ui();
}

/* ---------- listen ---------- */
function listen(){
  let rk=LS.get('reciter','alafasy'),cur=LS.get('lastListen',0);
  view.innerHTML=`<div class="row" style="margin:6px 0"><select id="rsel" style="flex:1">${Object.entries(RECITERS).map(([k,v])=>`<option value="${k}" ${rk==k?'selected':''}>${v.n}</option>`).join('')}</select></div>
  <input type="search" id="q" placeholder="ابحثي عن سورة" style="width:100%;margin-bottom:8px">
  <div class="list card" id="sl"></div>
  <div class="player" id="pl" hidden><div class="row" style="justify-content:space-between"><b id="pn"></b><span class="row"><button class="btn sm" id="pv">‹ السابقة</button><button class="btn sm" id="nx">التالية ›</button></span></div><audio id="au" controls preload="none"></audio></div>`;
  const au=$('#au');
  function list(f){const q=key(f||'');$('#sl').innerHTML=Q.filter(s=>!q||key(s.a).includes(q)||String(s.n)===f).map(s=>`<div class="item" data-n="${s.n}"><span class="n">${ar(s.n)}</span><span class="nm">${esc(s.a)}<div class="en">${s.e} · ${ar(s.ay.length)} آية · ${s.t==='Meccan'?'مكية':'مدنية'}</div></span><span>▶</span></div>`).join('');$('#sl').querySelectorAll('.item').forEach(i=>i.onclick=()=>play(+i.dataset.n))}
  function play(n){cur=n;LS.set('lastListen',n);$('#pl').hidden=false;$('#pn').textContent='سورة '+Q[n-1].a;au.src=surahUrl(rk,n);au.play().catch(()=>toast('تعذّر التشغيل، تأكدي من الإنترنت'));
    if('mediaSession' in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:'سورة '+Q[n-1].a,artist:RECITERS[rk].n,album:'هناء الجاسم'});navigator.mediaSession.setActionHandler('nexttrack',()=>play(Math.min(114,cur+1)));navigator.mediaSession.setActionHandler('previoustrack',()=>play(Math.max(1,cur-1)))}}
  au.onended=()=>{if(cur<114)play(cur+1)};au.onerror=()=>toast('تعذّر تحميل التلاوة، تأكدي من الإنترنت');
  $('#nx').onclick=()=>play(Math.min(114,cur+1));$('#pv').onclick=()=>play(Math.max(1,cur-1));
  $('#rsel').onchange=e=>{rk=e.target.value;LS.set('reciter',rk);if(!$('#pl').hidden){const t=au.currentTime;au.src=surahUrl(rk,cur);au.currentTime=0;au.play()}};
  $('#q').oninput=e=>list(e.target.value.trim());
  cleanup=()=>au.pause();
  list('');
}

/* ---------- read ---------- */
function read(sn){
  if(!sn){
    view.innerHTML=`<input type="search" id="q" placeholder="ابحثي عن سورة" style="width:100%;margin-bottom:8px"><div class="list card" id="sl"></div>`;
    const list=f=>{const q=key(f||'');$('#sl').innerHTML=Q.filter(s=>!q||key(s.a).includes(q)||String(s.n)===f).map(s=>`<div class="item" data-n="${s.n}"><span class="n">${ar(s.n)}</span><span class="nm">${esc(s.a)}<div class="en">${ar(s.ay.length)} آية</div></span><span>‹</span></div>`).join('');$('#sl').querySelectorAll('.item').forEach(i=>i.onclick=()=>location.hash='#/read/'+i.dataset.n)};
    $('#q').oninput=e=>list(e.target.value.trim());list('');return;
  }
  const s=Q[sn-1];let fs=LS.get('fs',30);const bm=LS.get('lastRead',null);
  titleEl.textContent='سورة '+s.a;
  view.innerHTML=`<div class="row" style="justify-content:space-between;margin:4px 0"><span class="row"><button class="btn sm" id="fm">أ−</button><button class="btn sm" id="fp">أ+</button></span><span class="row"><button class="btn sm" id="pv">‹ السابقة</button><button class="btn sm" id="nx">التالية ›</button></span></div>
  <div class="card"><div class="center" style="font-family:AmiriQ;font-size:30px;color:var(--gold)">سورة ${esc(s.a)}</div>
  ${sn!==1&&sn!==9?'<div class="center quran" style="font-size:26px">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>':''}
  <div class="quran" id="qt" style="font-size:${fs}px">${s.ay.map((a,i)=>`<span id="ay${i+1}">${esc(a[1])}</span> <span class="num" data-a="${i+1}">${ar(i+1)}</span> `).join('')}</div></div>
  <div class="muted center">اضغطي على رقم الآية لحفظ مكانك وسماعها</div>`;
  $('#qt').querySelectorAll('.num').forEach(n=>n.onclick=()=>{const a=+n.dataset.a;LS.set('lastRead',{s:sn,a});toast('تم حفظ مكانك: آية '+ar(a));playAyahs([s.ay[a-1][0]])});
  $('#fp').onclick=()=>{fs=Math.min(54,fs+3);LS.set('fs',fs);$('#qt').style.fontSize=fs+'px'};
  $('#fm').onclick=()=>{fs=Math.max(20,fs-3);LS.set('fs',fs);$('#qt').style.fontSize=fs+'px'};
  $('#nx').onclick=()=>location.hash='#/read/'+Math.min(114,sn+1);$('#pv').onclick=()=>location.hash='#/read/'+Math.max(1,sn-1);
  if(bm&&bm.s===sn){const el=$('#ay'+bm.a);if(el)setTimeout(()=>el.scrollIntoView({block:'center'}),50)}
}

/* ---------- tasbeeh ---------- */
function tasbeeh(){
  const D=['سُبْحَانَ اللَّهِ','الْحَمْدُ لِلَّهِ','اللَّهُ أَكْبَرُ','لَا إِلَهَ إِلَّا اللَّهُ','أَسْتَغْفِرُ اللَّهَ','اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ','لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ','سُبْحَانَ اللَّهِ وَبِحَمْدِهِ سُبْحَانَ اللَّهِ الْعَظِيمِ'];
  let S=LS.get('tsb',{d:0,t:33,c:0,tot:{}});
  const save=()=>LS.set('tsb',S);
  function ui(){
    const tot=S.tot[S.d]||0;
    view.innerHTML=`<div class="chips" style="margin:8px 0">${D.map((d,i)=>`<span class="chip ${i==S.d?'on':''}" data-i="${i}">${d.length>24?d.slice(0,22)+'…':d}</span>`).join('')}</div>
    <div class="card center"><div class="ex" style="font-size:28px;color:var(--gold)">${D[S.d]}</div>
    <button class="counter" id="cn"><span class="big">${ar(S.c)}</span><span class="sm">${S.t?'الهدف '+ar(S.t):'بلا هدف'}</span></button>
    <div class="prog"><i style="width:${S.t?Math.min(100,S.c/S.t*100):0}%"></i></div>
    <div class="muted" style="margin-top:8px">إجمالي هذا الذكر: ${ar(tot)}</div>
    <div class="row" style="justify-content:center;margin-top:10px"><span class="muted">الهدف:</span>${[33,100,1000,0].map(t=>`<span class="chip ${S.t===t?'on':''}" data-t="${t}">${t?ar(t):'مفتوح'}</span>`).join('')}</div>
    <div style="margin-top:12px"><button class="btn sm" id="rs">تصفير العدّاد</button></div></div>`;
    view.querySelectorAll('[data-i]').forEach(c=>c.onclick=()=>{S.d=+c.dataset.i;S.c=0;save();ui()});
    view.querySelectorAll('[data-t]').forEach(c=>c.onclick=()=>{S.t=+c.dataset.t;save();ui()});
    $('#rs').onclick=()=>{S.c=0;save();ui()};
    $('#cn').onclick=()=>{S.c++;S.tot[S.d]=(S.tot[S.d]||0)+1;save();
      if(S.t&&S.c===S.t){buzz([80,60,80]);toast('تم الهدف، تقبّل الله');S.c=0;save();ui();return}
      buzz(12);$('#cn .big').textContent=ar(S.c);$('.prog i').style.width=(S.t?Math.min(100,S.c/S.t*100):0)+'%'};
  }
  ui();
}

/* ---------- adhkar ---------- */
function adhkar(){
  const today=new Date().toISOString().slice(0,10);
  let P=LS.get('adh',{date:today,m:{},e:{}});if(P.date!==today)P={date:today,m:{},e:{}};
  let kind=(new Date().getHours()<15)?'morning':'evening';
  function ui(){
    const L=window.ADHKAR[kind],pr=kind==='morning'?P.m:P.e;
    const done=L.filter((z,i)=>(pr[i]||0)>=z.c).length;
    view.innerHTML=`<div class="chips" style="margin:6px 0"><span class="chip ${kind==='morning'?'on':''}" data-k="morning">☀️ أذكار الصباح</span><span class="chip ${kind==='evening'?'on':''}" data-k="evening">🌙 أذكار المساء</span></div>
    <div class="card"><div class="row" style="justify-content:space-between"><span class="muted">أتممتِ ${ar(done)} من ${ar(L.length)}</span><button class="btn sm" id="rs">إعادة</button></div><div class="prog" style="margin-top:6px"><i style="width:${done/L.length*100}%"></i></div></div>
    ${L.map((z,i)=>{const c=pr[i]||0,fin=c>=z.c;return`<div class="card ${fin?'zk-done':''}" data-i="${i}"><div class="zk">${esc(z.t)}</div>${z.f?`<div class="muted" style="margin-top:6px">${esc(z.f)}</div>`:''}${z.r?`<div class="pill" style="margin-top:6px">${esc(z.r)}</div>`:''}
    <div class="row" style="justify-content:space-between;margin-top:10px"><span class="muted">التكرار: ${ar(z.c)}</span><button class="btn ${fin?'':'gold'}" data-c="${i}">${fin?'تم ✓':'اضغطي ('+ar(z.c-c)+' متبقٍ)'}</button></div></div>`}).join('')}
    <p class="foot center">الأذكار من حصن المسلم عبر azkar-db</p>`;
    view.querySelectorAll('[data-k]').forEach(c=>c.onclick=()=>{kind=c.dataset.k;ui();window.scrollTo(0,0)});
    $('#rs').onclick=()=>{if(kind==='morning')P.m={};else P.e={};LS.set('adh',P);ui()};
    view.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const i=+b.dataset.c,pr=kind==='morning'?P.m:P.e;if((pr[i]||0)<L[i].c){pr[i]=(pr[i]||0)+1;buzz(10)}LS.set('adh',P);
      const y=window.scrollY;ui();window.scrollTo(0,y)});
  }
  ui();
}

/* ---------- prayers ---------- */
function prayers(){
  const NAMES=[['Fajr','الفجر',2,'ركعتان قبل الفجر (سنة مؤكدة)'],['Dhuhr','الظهر',4,'٤ ركعات قبل الظهر (٢+٢) وركعتان بعدها'],['Asr','العصر',4,'لا راتبة، ويُستحب أربع ركعات قبلها'],['Maghrib','المغرب',3,'ركعتان بعد المغرب'],['Isha','العشاء',4,'ركعتان بعد العشاء، ثم الوتر']];
  let loc=LS.get('loc',{city:'Misrata',country:'Libya'});
  view.innerHTML=`<div class="card"><div class="row"><input type="text" id="city" value="${esc(loc.city)}" placeholder="المدينة (English)" style="flex:1;min-width:110px"><input type="text" id="cty" value="${esc(loc.country)}" placeholder="Country" style="flex:1;min-width:110px"><button class="btn sm gold" id="go">تحديث</button></div>
  <div class="row" style="margin-top:8px"><button class="btn sm" id="gps">📍 استخدمي موقعي</button><span class="muted" id="hd"></span></div></div>
  <div class="card" id="times"><div class="muted center">جارٍ تحميل المواقيت...</div></div>
  <details><summary>الركعات والسنن الرواتب</summary>${NAMES.map(n=>`<p><b>${n[1]}:</b> ${n[2]==2?'ركعتان':n[2]==3?'٣ ركعات':'٤ ركعات'} فرض. <span class="muted">${n[3]}</span></p>`).join('')}<p class="muted">الجمعة: ركعتان فرضًا مكان الظهر. الوتر: ركعة إلى إحدى عشرة، بعد العشاء حتى الفجر. السنن الرواتب اثنتا عشرة ركعة في اليوم والليلة.</p></details>
  <details><summary>كيف نصلي (خطوات مختصرة)</summary><ol style="line-height:2">
  <li>الوضوء، واستقبال القبلة، والنية بالقلب.</li><li>تكبيرة الإحرام: «الله أكبر» مع رفع اليدين.</li><li>دعاء الاستفتاح (اختياري)، ثم الاستعاذة والبسملة.</li><li>قراءة الفاتحة، ثم ما تيسّر من القرآن.</li><li>الركوع: «سبحان ربي العظيم» ثلاثًا.</li><li>الرفع: «سمع الله لمن حمده، ربنا ولك الحمد».</li><li>السجود: «سبحان ربي الأعلى» ثلاثًا، ثم الجلوس بين السجدتين: «رب اغفر لي»، ثم السجدة الثانية.</li><li>في الركعة الثانية كما سبق، ثم التشهد الأول في الثلاثية والرباعية، والتشهد الأخير والصلاة الإبراهيمية في آخر ركعة.</li><li>السلام عن اليمين ثم الشمال: «السلام عليكم ورحمة الله».</li></ol></details>
  <details><summary>أذكار بعد الصلاة</summary><div class="zk">أَسْتَغْفِرُ اللَّهَ (٣ مرات)<br>اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ<br>سُبْحَانَ اللَّهِ (٣٣) · الْحَمْدُ لِلَّهِ (٣٣) · اللَّهُ أَكْبَرُ (٣٤)</div><p><button class="btn sm gold" onclick="location.hash='#/tasbeeh'">افتحي التسبيح</button></p></details>
  <p class="foot center">المواقيت من واجهة Aladhan (طريقة الهيئة المصرية العامة للمساحة). قد تختلف دقائق عن مسجدكم، فالمعتمد تقويم بلدكم.</p>`;
  let timer;
  function render(t,date){
    const now=new Date();const mins=s=>{const[h,m]=s.split(':');return(+h)*60+(+m)};const nm=now.getHours()*60+now.getMinutes();
    let nextI=NAMES.findIndex(n=>mins(t[n[0]])>nm);if(nextI<0)nextI=0;
    $('#times').innerHTML=`<div class="muted center" style="margin-bottom:4px">${esc(date||'')}</div>`+NAMES.map((n,i)=>`<div class="pt ${i===nextI?'next':''}"><span>${n[1]}${i===nextI?' (التالية)':''}</span><span>${ar(t[n[0]].slice(0,5))}</span></div>`).join('')+`<div class="pt"><span class="muted">الشروق</span><span class="muted">${ar(t.Sunrise.slice(0,5))}</span></div>`;
  }
  async function load(url,locSave){
    try{
      const r=await fetch(url);const j=await r.json();if(j.code!==200)throw 0;
      const d=j.data;const hd=d.date.hijri;const info=`${ar(hd.day)} ${hd.month.ar} ${ar(hd.year)} هـ`;
      LS.set('pt',{t:d.timings,date:info,day:new Date().toDateString()});if(locSave)LS.set('loc',locSave);
      $('#hd').textContent='';render(d.timings,info);
    }catch(e){
      const c=LS.get('pt',null);
      if(c){render(c.t,c.date+' (آخر تحديث محفوظ)');toast('لا يوجد إنترنت، هذه آخر مواقيت محفوظة')}
      else $('#times').innerHTML='<div class="muted center">تعذّر تحميل المواقيت. تأكدي من الإنترنت.</div>';
    }
  }
  const q=()=>load(`https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent($('#city').value)}&country=${encodeURIComponent($('#cty').value)}&method=5`,{city:$('#city').value,country:$('#cty').value});
  $('#go').onclick=q;
  $('#gps').onclick=()=>{if(!navigator.geolocation)return toast('الموقع غير متاح');navigator.geolocation.getCurrentPosition(p=>{load(`https://api.aladhan.com/v1/timings?latitude=${p.coords.latitude}&longitude=${p.coords.longitude}&method=5`);$('#hd').textContent='حسب موقعكِ الحالي'},()=>toast('اسمحي باستخدام الموقع'))};
  q();
}

/* ---------- tajweed ---------- */
const TJ=[
 {t:'النون الساكنة والتنوين',b:`لهما أربعة أحكام بحسب الحرف الذي بعدهما:`,items:[
  ['الإظهار','إذا جاء بعدهما أحد حروف الحلق: ء هـ ع ح غ خ. يُنطق النون واضحًا من غير غنة.','مَنْ آمَنَ · مِنْ هَادٍ'],
  ['الإدغام بغنة','إذا جاء بعدهما حرف من (ي ن م و) ويجمعها «ينمو». تدخل النون في الحرف مع غنة.','مَن يَقُولُ · مِن مَّالٍ'],
  ['الإدغام بلا غنة','إذا جاء بعدهما اللام أو الراء. تدخل النون فيهما من غير غنة.','مِن رَّبِّهِمْ · هُدًى لِّلْمُتَّقِينَ'],
  ['الإقلاب','إذا جاء بعدهما الباء. تُقلب النون ميمًا مخفاة مع غنة.','مِن بَعْدِ · سَمِيعٌ بَصِيرٌ'],
  ['الإخفاء','إذا جاء بعدهما أحد الحروف الخمسة عشر الباقية: ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك. نطق بين الإظهار والإدغام مع غنة.','مِن قَبْلُ · أَنتُمْ']]},
 {t:'الميم الساكنة',b:'لها ثلاثة أحكام:',items:[
  ['الإخفاء الشفوي','إذا جاءت بعدها الباء. تُخفى الميم مع غنة.','تَرْمِيهِم بِحِجَارَةٍ'],
  ['الإدغام الشفوي (مثلين صغير)','إذا جاءت بعدها ميم أخرى. تدغم الميمان مع غنة.','لَهُم مَّا يَشَاءُونَ'],
  ['الإظهار الشفوي','إذا جاء بعدها أي حرف غير الباء والميم. تُظهر الميم بوضوح.','هُمْ فِيهَا']]},
 {t:'الغنة',b:'صوت يخرج من الخيشوم، مقداره حركتان. أقوى ما تكون في النون والميم المشددتين.',items:[['نون وميم مشددتان','تُغنّ حركتين.','إِنَّ · ثُمَّ']]},
 {t:'أحكام المد',b:'المد إطالة الصوت بحرف المد (ا و ي).',items:[
  ['المد الطبيعي','لا يأتي بعده همزة ولا سكون. مقداره حركتان.','قَالَ · يَقُولُ'],
  ['المد المتصل','حرف المد ثم همزة في كلمة واحدة. واجب، ٤ أو ٥ حركات.','جَاءَ · السَّمَاءِ'],
  ['المد المنفصل','حرف المد في آخر كلمة، والهمزة في أول التي بعدها. جائز، ٤ أو ٥ حركات.','بِمَا أُنزِلَ · قُوا أَنفُسَكُمْ'],
  ['المد اللازم','حرف المد ثم سكون أصلي لازم (غالبًا شدّة). ٦ حركات.','الضَّالِّينَ · الْحَاقَّةُ'],
  ['المد العارض للسكون','حرف المد ثم حرف يُسكّن للوقف. ٢ أو ٤ أو ٦ حركات عند الوقف.','نَسْتَعِينُ · الْعَالَمِينَ']]},
 {t:'القلقلة',b:'اضطراب الصوت عند النطق بحرف ساكن من حروف «قطب جد»: ق ط ب ج د. تكون أقوى عند الوقف.',items:[['قلقلة صغرى','الحرف ساكن في وسط الكلمة.','يَقْطَعُونَ · يَدْخُلُونَ'],['قلقلة كبرى','الحرف في آخر الكلمة عند الوقف.','الْفَلَقِ · أَحَدٌ']]},
 {t:'اللام الشمسية والقمرية',b:'لام «ال» التعريف:',items:[
  ['شمسية','لا تُنطق اللام ويُشدد ما بعدها، إذا جاء بعدها: ت ث د ذ ر ز س ش ص ض ط ظ ل ن.','الشَّمْسِ · الرَّحْمَٰنِ'],
  ['قمرية','تُنطق اللام واضحة، إذا جاء بعدها بقية الحروف: ا ب ج ح خ ع غ ف ق ك م هـ و ي.','الْقَمَرِ · الْحَمْدُ']]},
 {t:'التفخيم والترقيق',b:'حروف الاستعلاء تُفخّم دائمًا وهي: خ ص ض غ ط ق ظ (يجمعها «خُصَّ ضغطٍ قِظْ»).',items:[
  ['لفظ الجلالة','يُفخّم بعد فتح أو ضم، ويُرقّق بعد كسر.','قَالَ اللَّهُ (تفخيم) · بِسْمِ اللَّهِ (ترقيق)'],
  ['الراء','تُفخّم إذا كانت مفتوحة أو مضمومة، وتُرقّق إذا كانت مكسورة، مع تفاصيل في الساكنة.','رَبِّ · رِزْقًا']]}
];
const QUIZ=[
 ['مِن بَعْدِ','النون الساكنة قبل الباء','الإقلاب',['الإظهار','الإخفاء','الإقلاب','الإدغام بغنة']],
 ['مَنْ آمَنَ','النون الساكنة قبل الهمزة','الإظهار',['الإظهار','الإخفاء','الإقلاب','الإدغام بغنة']],
 ['مِن رَّبِّهِمْ','النون الساكنة قبل الراء','الإدغام بلا غنة',['الإدغام بلا غنة','الإدغام بغنة','الإخفاء','الإظهار']],
 ['مَن يَقُولُ','النون الساكنة قبل الياء','الإدغام بغنة',['الإدغام بلا غنة','الإدغام بغنة','الإخفاء','الإقلاب']],
 ['مِن قَبْلُ','النون الساكنة قبل القاف','الإخفاء',['الإظهار','الإخفاء','الإقلاب','الإدغام بغنة']],
 ['تَرْمِيهِم بِحِجَارَةٍ','الميم الساكنة قبل الباء','الإخفاء الشفوي',['الإظهار الشفوي','الإخفاء الشفوي','الإدغام الشفوي','الإقلاب']],
 ['لَهُم مَّا','الميم الساكنة قبل ميم','الإدغام الشفوي',['الإظهار الشفوي','الإخفاء الشفوي','الإدغام الشفوي','الإقلاب']],
 ['هُمْ فِيهَا','الميم الساكنة قبل الفاء','الإظهار الشفوي',['الإظهار الشفوي','الإخفاء الشفوي','الإدغام الشفوي','الإقلاب']],
 ['الشَّمْسِ','«ال» قبل الشين','لام شمسية',['لام شمسية','لام قمرية','مد لازم','قلقلة']],
 ['الْقَمَرِ','«ال» قبل القاف','لام قمرية',['لام شمسية','لام قمرية','مد لازم','قلقلة']],
 ['جَاءَ','ألف مد ثم همزة في كلمة واحدة','مد متصل',['مد طبيعي','مد متصل','مد منفصل','مد لازم']],
 ['بِمَا أُنزِلَ','ألف مد في آخر كلمة وهمزة في أول التالية','مد منفصل',['مد طبيعي','مد متصل','مد منفصل','مد لازم']],
 ['الضَّالِّينَ','ألف مد ثم لام مشددة','مد لازم',['مد طبيعي','مد متصل','مد منفصل','مد لازم']],
 ['يَقْطَعُونَ','الطاء ساكنة في وسط الكلمة','قلقلة',['قلقلة','إخفاء','إقلاب','غنة']],
 ['قَالَ','ألف مد بلا همزة ولا سكون بعدها','مد طبيعي',['مد طبيعي','مد متصل','مد منفصل','مد لازم']]
];
function tajweed(){
  view.innerHTML=`<div class="row" style="margin:6px 0"><button class="btn sm on" id="t1">الدروس</button><button class="btn sm" id="t2">اختبار المراجعة</button></div><div id="tj"></div>
  <div class="note" style="margin-top:14px">هذه مراجعة مختصرة. التجويد يُتعلّم بالسماع والتلقي، فاستمعي لأمثلة الدروس من القارئ في قسم الاستماع واقرئي على معلمة متقنة.</div>`;
  function lessons(){$('#t1').classList.add('on');$('#t2').classList.remove('on');
    $('#tj').innerHTML=TJ.map(l=>`<details><summary>${l.t}</summary><p>${l.b}</p>${l.items.map(i=>`<div class="card"><b style="color:var(--gold)">${i[0]}</b><div>${i[1]}</div><div class="ex">${i[2]}</div></div>`).join('')}</details>`).join('')}
  function quiz(){$('#t2').classList.add('on');$('#t1').classList.remove('on');
    const order=QUIZ.map((_,i)=>i).sort(()=>Math.random()-.5).slice(0,10);let k=0,score=0;
    function q(){
      if(k>=order.length){$('#tj').innerHTML=`<div class="card center"><div class="score">${ar(score)} / ${ar(order.length)}</div><p>${score>=order.length*.8?'ما شاء الله، ممتاز!':'جيد، راجعي الدروس وأعيدي المحاولة'}</p><button class="btn gold" id="ag">اختبار جديد</button></div>`;$('#ag').onclick=quiz;return}
      const it=QUIZ[order[k]];const opts=it[3].slice().sort(()=>Math.random()-.5);
      $('#tj').innerHTML=`<div class="card center"><div class="muted">سؤال ${ar(k+1)} من ${ar(order.length)}</div><div class="ex" style="font-size:34px;margin:6px 0">${it[0]}</div><div class="muted">${it[1]}</div><div style="margin-top:8px">ما الحكم؟</div>${opts.map(o=>`<button class="opt" data-o="${o}">${o}</button>`).join('')}</div>`;
      $('#tj').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const ok=b.dataset.o===it[2];if(ok)score++;
        $('#tj').querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(x.dataset.o===it[2])x.classList.add('right')});if(!ok)b.classList.add('wrong');
        setTimeout(()=>{k++;q()},1100)});
    }
    q();}
  $('#t1').onclick=lessons;$('#t2').onclick=quiz;lessons();
}

/* ---------- starfield ---------- */
(function(){const c=document.getElementById('sky'),x=c.getContext('2d');let W,H,S=[],sh=null;
function rs(){W=c.width=innerWidth;H=c.height=innerHeight;const n=Math.round(W*H/2600);S=[];for(let i=0;i<n;i++){const big=Math.random()<.08;S.push({x:Math.random()*W,y:Math.random()*H,r:big?1.8+Math.random()*1.2:.4+Math.random()*1.1,p:Math.random()*6.28,v:.6+Math.random()*1.8,h:Math.random()<.2?'243,211,122':Math.random()<.3?'201,182,255':'255,255,255',big})}}
function star(s,a){x.fillStyle='rgba('+s.h+','+a+')';x.beginPath();x.arc(s.x,s.y,s.r,0,6.283);x.fill();if(s.big){x.strokeStyle='rgba('+s.h+','+a*.6+')';x.lineWidth=.6;x.beginPath();x.moveTo(s.x-s.r*3.5,s.y);x.lineTo(s.x+s.r*3.5,s.y);x.moveTo(s.x,s.y-s.r*3.5);x.lineTo(s.x,s.y+s.r*3.5);x.stroke()}}
function f(t){x.clearRect(0,0,W,H);for(const s of S){star(s,.35+.65*Math.abs(Math.sin(t/1000*s.v+s.p)))}
if(!sh&&Math.random()<.004)sh={x:Math.random()*W*.8+W*.2,y:Math.random()*H*.35,l:0};
if(sh){sh.l+=.03;const px=sh.x-sh.l*260,py=sh.y+sh.l*130;const g=x.createLinearGradient(sh.x-sh.l*260,sh.y+sh.l*130,px+90,py-45);x.strokeStyle='rgba(255,246,210,'+(1-sh.l)+')';x.lineWidth=1.8;x.beginPath();x.moveTo(px,py);x.lineTo(px+90,py-45);x.stroke();if(sh.l>1)sh=null}
requestAnimationFrame(f)}
rs();addEventListener('resize',rs);requestAnimationFrame(f)})();

/* ---------- gift opening ---------- */
function startApp(){$('#gift').classList.add('gone');$('#app').hidden=false;go()}
(function(){
  const skip=/[?&]skip=1/.test(location.search);
  if(skip){startApp();return}
  $('#giftbox').onclick=()=>{
    $('#giftbox').classList.add('open');$('#gifthint').style.display='none';
    setTimeout(()=>{$('#giftbox').style.display='none';const c=$('#giftcard');c.style.display='block';requestAnimationFrame(()=>c.classList.add('show'))},700);
    buzz(30);
  };
  $('#enter').onclick=startApp;
})();

/* ---------- service worker ---------- */
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
