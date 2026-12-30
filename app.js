/* IGCSE Study prototype — all content original, data lazy-loaded per subject */
(function(){
'use strict';
const INDEX=window.IGCSE_INDEX||[];
const bySlug={};INDEX.forEach(s=>bySlug[s.slug]=s);
const KEY='igcse-study-v1';
let S=load();
function load(){try{return JSON.parse(localStorage.getItem(KEY))||null}catch(e){return null}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function fresh(){return{profile:null,done:{},weak:{},practice:{seen:0,known:0},mocks:[],modelResults:{},planMinutes:60};}
if(!S)S=fresh();
S.modelResults=S.modelResults||{};S.activity=S.activity||[];
function touch(){const d=new Date().toISOString().slice(0,10);if(!S.activity.includes(d)){S.activity.push(d);S.activity=S.activity.slice(-90);}}
function streak(){let n=0;const set=new Set(S.activity);let d=new Date();if(!set.has(d.toISOString().slice(0,10)))d.setDate(d.getDate()-1);while(set.has(d.toISOString().slice(0,10))){n++;d.setDate(d.getDate()-1);}return n;}
const app=document.getElementById('app');
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const md=s=>window.md2html(s||'');
const loaded={};
function loadSubject(slug){
  if(window.IGCSE_DATA&&window.IGCSE_DATA[slug])return Promise.resolve(window.IGCSE_DATA[slug]);
  if(loaded[slug])return loaded[slug];
  loaded[slug]=new Promise((res,rej)=>{
    const sc=document.createElement('script');sc.src='data/'+slug+'.js?v=20261230g';
    sc.onload=()=>res(window.IGCSE_DATA[slug]);sc.onerror=()=>rej(new Error('Could not load '+slug));
    document.head.appendChild(sc);
  });
  return loaded[slug];
}
function chosen(){return S.profile?INDEX.filter(s=>S.profile.subjects.includes(s.slug)):[];}
function totalChapters(list){return list.reduce((a,s)=>a+s.chapters.length,0);}
function doneCount(list){let n=0;list.forEach(s=>s.chapters.forEach(c=>{if(S.done[s.slug+':'+c.n])n++;}));return n;}
function examDate(){if(!S.profile)return null;const p=S.profile;return new Date(p.year,p.session==='may'?4:9,15);}
function daysToExam(){const d=examDate();if(!d)return null;return Math.ceil((d-new Date())/86400000);}
function weakList(){return Object.keys(S.weak).filter(k=>S.weak[k]>0).sort((a,b)=>S.weak[b]-S.weak[a]);}
function chapterMeta(slug,n){const s=bySlug[slug];return s?s.chapters.find(c=>c.n===n):null;}
const SUBJ_ICON={'english-esl-0510':'🗣️','bengali-3204':'🇧🇩','mathematics-0580':'➗','additional-mathematics-0606':'📐','physics-0625':'⚛️','chemistry-0620':'🧪','biology-0610':'🌿','ict-0417':'💻','business-studies-0450':'💼','economics-0455':'📊','accounting-0452':'🧮','bangladesh-studies-7094':'🏞️'};
const subjIcon=slug=>SUBJ_ICON[slug]||'📘';
function codeLabel(s){if(s.slug!=='business-studies-0450')return s.code;const y=S.profile?S.profile.year:2027;return y<=2026?'0450 (last exam 2026)':'0264 from 2027 · was 0450';}

const NAV=[['#/','🏠','Home'],['#/subjects','📚','Subjects'],['#/practice','🃏','Practice'],['#/mock','📝','Mock'],['#/model','🧪','Tests'],['#/plan','🗓️','Plan'],['#/progress','📈','Progress'],['#/resources','🔗','Resources']];
function renderNav(){
  const h=location.hash||'#/';
  const html=NAV.map(n=>'<a href="'+n[0]+'" class="'+(h===n[0]||(n[0]!=='#/'&&h.startsWith(n[0]))?'on':'')+'"><span class="ic">'+n[1]+'</span>'+n[2]+'</a>').join('');
  const BOTTOM=['#/','#/subjects','#/model','#/practice','#/progress'];
  document.getElementById('bottomNav').innerHTML=NAV.filter(n=>BOTTOM.includes(n[0])).map(n=>'<a href="'+n[0]+'" class="'+(h===n[0]||(n[0]!=='#/'&&h.startsWith(n[0]))?'on':'')+'"><span class="ic">'+n[1]+'</span>'+n[2]+'</a>').join('');
  document.getElementById('sideNav').innerHTML=NAV.map(n=>'<a href="'+n[0]+'" class="'+(h===n[0]||(n[0]!=='#/'&&h.startsWith(n[0]))?'on':'')+'">'+n[1]+' '+n[2]+'</a>').join('')
    +'<a href="#/settings">⚙️ Settings</a>';
}
let installPrompt=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;const b=document.getElementById('installBtn');if(b)b.hidden=false;});
document.getElementById('searchBtn').onclick=()=>{location.hash='#/search';};

/* ---------- Onboarding / Settings ---------- */
function viewOnboarding(edit){
  const p=S.profile||{cls:9,subjects:INDEX.filter(s=>s.compulsory).map(s=>s.slug),session:'may',year:new Date().getFullYear()+1};
  let cls=p.cls,session=p.session;
  app.innerHTML='<div class="card"><h2>'+(edit?'Settings · সেটিংস':'Welcome · স্বাগতম')+'</h2>'
    +'<p class="muted">One complete solution for IGCSE students — book, chapter notes, Q&amp;A, exam practice and revision plan. '
    +'সব subject-এর বই, নোট আর প্রশ্নোত্তর এক জায়গায়।</p>'
    +'<label class="f">Your class · তোমার ক্লাস</label><div class="seg" id="clsSeg">'
    +'<button data-v="9" class="'+(cls===9?'on':'')+'">Class 9</button><button data-v="10" class="'+(cls===10?'on':'')+'">Class 10</button></div>'
    +'<label class="f">Subjects · বিষয় বেছে নাও <span class="bn">(compulsory pre-selected)</span></label>'
    +INDEX.map(s=>'<label class="check"><input type="checkbox" class="subjchk" value="'+s.slug+'" '+(p.subjects.includes(s.slug)?'checked':'')+'>'
      +'<span><b>'+esc(s.name)+'</b> <span class="tag grey">'+s.code+'</span>'+(s.compulsory?'<span class="tag amber">compulsory</span>':'')
      +'<br><span class="bn">'+s.chapters.length+' chapters · '+s.qaTotal+' Q&amp;A · '+s.examTotal+' exam questions</span></span></label>').join('')
    +'<label class="f">Exam session · পরীক্ষার সেশন</label><div class="seg" id="sesSeg">'
    +'<button data-v="may" class="'+(session==='may'?'on':'')+'">May / June</button><button data-v="oct" class="'+(session==='oct'?'on':'')+'">Oct / Nov</button></div>'
    +'<label class="f">Exam year</label><input type="number" id="yearIn" min="2026" max="2035" value="'+p.year+'">'
    +'<p style="margin-top:18px"><button class="btn" id="saveBtn" style="width:100%">'+(edit?'Save changes':'Start studying · পড়া শুরু করো')+'</button></p>'
    +(edit?'<p><button class="btn warn" id="resetBtn" style="width:100%">Reset all progress</button></p>':'')
    +'<p class="bn">This is an independent study app with original content. It is not an official Cambridge app and is not endorsed by Cambridge Assessment International Education.</p></div>';
  const seg=(id,set)=>{document.getElementById(id).querySelectorAll('button').forEach(b=>b.onclick=()=>{set(b.dataset.v);document.getElementById(id).querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));});};
  seg('clsSeg',v=>cls=+v);seg('sesSeg',v=>session=v);
  document.getElementById('saveBtn').onclick=()=>{
    const subjects=[...document.querySelectorAll('.subjchk:checked')].map(c=>c.value);
    if(!subjects.length){alert('Choose at least one subject.');return;}
    S.profile={cls,subjects,session,year:+document.getElementById('yearIn').value||new Date().getFullYear()+1};
    save();location.hash='#/';
  };
  const rb=document.getElementById('resetBtn');
  if(rb)rb.onclick=()=>{if(confirm('Delete all progress, practice and mock results?')){S=fresh();save();location.hash='#/welcome';route();}};
}

/* ---------- Dashboard ---------- */
function viewHome(){
  const list=chosen(),tot=totalChapters(list),done=doneCount(list);
  const pct=tot?Math.round(done/tot*100):0,days=daysToExam();
  let target=null;
  const weak=weakList();
  if(weak.length){const[slug,n]=weak[0].split(':');target={slug,n:+n,why:'This chapter needs a little more practice · দুর্বল অধ্যায়, আগে এটা'};}
  if(!target)for(const s of list){const c=s.chapters.find(c=>!S.done[s.slug+':'+c.n]);if(c){target={slug:s.slug,n:c.n,why:'Your next chapter to learn · পরের অধ্যায়'};break;}}
  const hour=new Date().getHours();
  const greet=hour<12?'Good morning ☀️':hour<17?'Good afternoon 🌤️':'Good evening 🌙';
  const ordered=list.slice().sort((a,b)=>(b.compulsory?1:0)-(a.compulsory?1:0));
  const act=(href,cls,ic,title,sub)=>'<a class="act '+cls+'" href="'+href+'"><span class="aic">'+ic+'</span><span class="atxt"><b>'+title+'</b><span>'+sub+'</span></span><span class="ago">›</span></a>';
  const CHEERS=['তুমি পারবে! 💪 One chapter today, champion tomorrow.','ছোট ছোট পদক্ষেপেই বড় জয় 🏆 Keep going!','আজ একটু পড়লেই কাল সহজ হবে 🌈 You\'ve got this!','ভুল হলেও থামো না 🚀 Mistakes mean you are learning.','নিজের গতিতে এগিয়ে যাও 🐢➡️🦁 Slow and steady wins!','প্রতিদিন একটু practice = পরীক্ষায় আত্মবিশ্বাস ⭐','জ্ঞানই শক্তি 📚 Knowledge is your superpower!'];
  const cheer=CHEERS[Math.floor(Date.now()/86400000)%CHEERS.length];
  const level=1+Math.floor(done/5),xpInLevel=done%5;
  const owl='<svg class="mascot" viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="68" rx="38" ry="42" fill="#f59e0b"/><ellipse cx="60" cy="80" rx="24" ry="28" fill="#fff7ed"/><circle cx="44" cy="52" r="15" fill="#fff"/><circle cx="76" cy="52" r="15" fill="#fff"/><circle cx="44" cy="54" r="7" fill="#16233f"/><circle cx="76" cy="54" r="7" fill="#16233f"/><circle cx="47" cy="51" r="2.5" fill="#fff"/><circle cx="79" cy="51" r="2.5" fill="#fff"/><path d="M52 66 L68 66 L60 76 Z" fill="#ea580c"/><path d="M28 34 L42 22 L46 38 Z" fill="#d97706"/><path d="M92 34 L78 22 L74 38 Z" fill="#d97706"/><rect x="34" y="6" width="52" height="9" rx="3" fill="#16233f" transform="rotate(-6 60 10)"/><rect x="82" y="10" width="4" height="18" rx="2" fill="#fbbf24"/><circle cx="84" cy="31" r="5" fill="#fbbf24"/><path d="M24 78 Q10 88 22 100 Q32 92 32 82Z" fill="#d97706"/><path d="M96 78 Q110 88 98 100 Q88 92 88 82Z" fill="#d97706"/></svg>';
  app.innerHTML='<div class="hero"><span class="blob b1"></span><span class="blob b2"></span><span class="star s1">✦</span><span class="star s2">✦</span><span class="star s3">★</span>'
    +'<div class="herotop"><div class="herotxt"><h2>'+greet+'</h2>'
    +'<p>Class '+S.profile.cls+' · What do you want to do today?<br>আজ কী করতে চাও? নিচ থেকে বেছে নাও 👇</p>'
    +'<p class="cheer">'+cheer+'</p></div>'+owl+'</div>'
    +'<div class="xpwrap"><div class="xplabel"><span>🏅 Level '+level+'</span><span>'+done+'/'+tot+' chapters · '+pct+'%</span></div>'
    +'<div class="xpbar"><i style="width:'+pct+'%"></i></div>'
    +'<div class="xpsub">'+(done>=tot&&tot?'🎉 সব chapter শেষ! তুমি সত্যিকারের champion!':'⭐ আর '+(5-xpInLevel)+'টা chapter শেষ করলেই Level '+(level+1)+'!')+'</div></div>'
    +'<div class="chips"><span class="chip">⏳ <b>'+(days===null?'—':days)+'</b> days to exam · পরীক্ষার বাকি</span>'
    +'<span class="chip">🎴 <b>'+S.practice.known+'/'+S.practice.seen+'</b> cards known</span>'
    +'<span class="chip">🧪 <b>'+Object.keys(S.modelResults).length+'</b> model tests tried</span>'
    +(streak()?'<span class="chip">🔥 <b>'+streak()+'</b> day streak · ধারাবাহিক পড়া</span>':'')+'</div></div>'
    +(target?'<div class="card continue"><h3>▶️ Continue where you left off · যেখানে থেমেছিলে</h3>'
      +'<p style="font-size:17px;margin:6px 0"><b>'+subjIcon(target.slug)+' '+esc(bySlug[target.slug].name)+' — Chapter '+target.n+': '+esc(chapterMeta(target.slug,target.n).title)+'</b></p>'
      +'<p class="muted" style="margin:4px 0 12px">'+esc(target.why)+'</p>'
      +'<p class="row"><a class="btn" href="#/chapter/'+target.slug+'/'+target.n+'/notes">📖 Start learning</a>'
      +'<a class="btn ghost" href="#/model/'+target.slug+'/chapter/'+target.n+'">🧪 Test myself</a></p></div>'
      :'<div class="card empty">🎉 All your chapters are done! Keep sharp with practice and model tests.</div>')
    +'<h3 class="secttl">🎯 Choose what to do <span class="bn">· কী করবে বেছে নাও</span></h3><div class="actions">'
    +act('#/subjects','blue wide','📚','Learn a chapter','Book, notes & video · বই, নোট ও ভিডিও')
    +act('#/model','purple wide','🧪','Model test','Chapter & full paper · মডেল টেস্ট দাও')
    +act('#/practice','amber','🎴','Practice cards','Quick Q&A flashcards · ঝটপট অনুশীলন')
    +act('#/mock','pink','📝','Mock exam','Timed exam practice · সময় ধরে পরীক্ষা')
    +act('#/search','cyan','🔍','Search anything','Find any topic fast · খুঁজে বের করো')
    +act('#/plan','green','🗓️','Revision plan','What to study each day · প্রতিদিনের পরিকল্পনা')
    +act('#/progress','orange','📈','My progress','See how far you came · তোমার অগ্রগতি')
    +act('#/resources','rose','🔗','More resources','Past papers & links · আরো সাহায্য')
    +'</div>'
    +'<h3 class="secttl">📚 My subjects <span class="bn">· আমার বিষয় — tap one to open</span></h3>'
    +'<div class="grid">'+ordered.map(s=>subjectCard(s)).join('')+'</div>'
    +'<p style="text-align:center;margin-top:16px"><button class="btn" id="installBtn" hidden>📲 Install app on this device · ফোনে বসাও</button></p>'
    +'<p class="bn" style="text-align:center;margin-top:16px">পড়লেই progress বাড়বে ⭐ · Exam: '+(S.profile.session==='may'?'May/June':'Oct/Nov')+' '+S.profile.year+' · <a href="#/settings">⚙️ Settings</a></p>';
}
document.addEventListener('click',e=>{if(e.target&&e.target.id==='installBtn'&&installPrompt){installPrompt.prompt();installPrompt=null;e.target.hidden=true;}});
function subjectCard(s,extra){
  const done=s.chapters.filter(c=>S.done[s.slug+':'+c.n]).length;
  const pct=s.chapters.length?Math.round(done/s.chapters.length*100):0;
  return '<div class="card subject" style="--sc:'+s.colour+'" onclick="location.hash=\'#/subject/'+s.slug+'\'"><div class="subjband"></div><div class="subjhead">'
    +'<div class="dot">'+subjIcon(s.slug)+'</div>'
    +'<div class="subjmeta"><b>'+esc(s.name)+'</b><span class="bn">'
     +codeLabel(s)+' · '+s.chapters.length+' chapters'+(s.compulsory?' · ⭐ compulsory':'')+'</span></div>'
    +'<div class="ring" style="background:conic-gradient('+s.colour+' '+pct+'%,#e6edf9 0)"><span>'+pct+'%</span></div></div>'
    +'<div class="bar"><i style="width:'+pct+'%"></i></div><span class="bn subjfoot">'+done+'/'+s.chapters.length+' chapters done · '+s.qaTotal+' Q&amp;A · tap to open ›</span>'
    +(extra||'')+'</div>';
}
function viewSubjects(){
  app.innerHTML='<h2>All subjects · সব বিষয়</h2><p class="muted">12 subjects with complete book, notes, Q&amp;A and exam practice. '
    +'Your chosen subjects are marked.</p><div class="grid">'
    +INDEX.map(s=>subjectCard(s,(S.profile&&S.profile.subjects.includes(s.slug))?'<span class="tag subjtag">✓ chosen</span>':'')).join('')
    +'</div>';
}

/* ---------- Subject & chapter ---------- */
async function viewSubject(slug){
  const s=bySlug[slug];if(!s){app.innerHTML='<div class="card empty">Subject not found.</div>';return;}
  app.innerHTML='<p class="muted">Loading '+esc(s.name)+'…</p>';
  const data=await loadSubject(slug).catch(e=>null);
  if(!data){app.innerHTML='<div class="card empty">Could not load content for '+esc(s.name)+'.</div>';return;}
  const done=s.chapters.filter(c=>S.done[slug+':'+c.n]).length;
  app.innerHTML='<p><a href="#/subjects">← Subjects</a></p>'
    +'<div class="card" style="--sc:'+s.colour+'"><div class="subjhead"><div class="dot" style="background:'+s.colour+'">'+subjIcon(slug)+'</div>'
    +'<div><h2 style="margin:0">'+esc(s.name)+' <span class="tag grey">'+s.code+'</span></h2>'
    +'<span class="bn">'+codeLabel(s)+' · '+s.chapters.length+' chapters · '+s.qaTotal+' Q&amp;A · '+s.examTotal+' exam-style questions · '+done+' done</span></div></div>'
    +(data.intro?'<details style="margin-top:12px"><summary><b>About this book · বই সম্পর্কে</b></summary><div class="md">'+md(data.intro)+'</div></details>':'')
    +'<p class="row" style="margin-top:14px"><a class="btn" href="#/practice/'+slug+'">🃏 Practice</a><a class="btn ghost" href="#/mock/'+slug+'">📝 Mock exam</a><a class="btn ghost" href="#/guide/'+slug+'">🚀 Crash Course Guide</a></p></div>'
    +(['english-esl-0510','bengali-3204','mathematics-0580','additional-mathematics-0606','physics-0625','chemistry-0620','biology-0610','ict-0417','economics-0455'].includes(slug)
      ?'<div class="card"><h3 style="margin-top:0">📄 Chapterwise Crash Note PDFs</h3><p class="muted">Deep chapter PDFs (2,600+ pages total) — full theory, objective, important Q&A and complete line-by-line maths solutions. Question highlighted, answer in black, index with page numbers. Maths/Add Maths also have a colourful visual formula poster (PDF+PNG) in the pack. In Drive, open this subject\'s folder, then its “Chapterwise Crash Notes” folder. · অধ্যায় অনুযায়ী আলাদা PDF, প্রশ্ন highlighted, উত্তর কালো।</p><a class="btn small" href="https://drive.google.com/drive/folders/1grC4sGrBuKnm5vUKIwSSvtXOQfeZU1JY" target="_blank" rel="noopener">Open Drive folder ↗</a></div>':'')
    +s.chapters.map(c=>'<div class="chrow '+(S.done[slug+':'+c.n]?'done':'')+'" onclick="location.hash=\'#/chapter/'+slug+'/'+c.n+'/book\'">'
      +'<div class="chnum">'+(S.done[slug+':'+c.n]?'✓':c.n)+'</div><div style="flex:1"><b>Chapter '+c.n+': '+esc(c.title)+'</b>'
      +'<br><span class="bn">Book · Notes · '+c.qa+' Q&amp;A · '+c.exam+' exam Qs</span>'
      +(S.weak[slug+':'+c.n]?'<span class="tag red">weak ×'+S.weak[slug+':'+c.n]+'</span>':'')+'</div><span>›</span></div>').join('')
    +(slug==='ict-0417'?'<div class="card"><h3>💾 Practical source files · প্র্যাকটিক্যাল ফাইল</h3><p class="muted">Download these practice files for the ICT practical model tasks (database, spreadsheet, document).</p><p class="row"><a class="btn small" href="practice-files/ict-club-members.csv" download>⬇ Club members CSV</a><a class="btn small" href="practice-files/ict-shop-sales.csv" download>⬇ Shop sales CSV</a><a class="btn small" href="practice-files/ict-newsletter-text.txt" download>⬇ Newsletter text</a></p></div>':'')
    +'<div class="card"><h3>Exam-style topical set (2021–2025 topics)</h3><p class="muted">Original practice questions based on recurring topic types — not real past papers. Official papers are linked inside.</p>'
    +'<details><summary><b>Open full exam-style document</b></summary><div class="md">'+md(data.examDoc)+'</div></details></div>';
}

async function viewGuide(slug){
  const s=bySlug[slug];if(!s){app.innerHTML='<div class="card empty">Subject not found.</div>';return;}
  app.innerHTML='<p class="muted">Loading guide…</p>';
  const data=await loadSubject(slug).catch(()=>null);
  if(!data||!data.guide){app.innerHTML='<div class="card empty">Guide not available yet.</div>';return;}
  app.innerHTML='<p><a href="#/subject/'+slug+'">← '+esc(s.name)+'</a></p>'
    +'<div class="card"><h2>🚀 Crash Course Guide Book</h2><p class="bn">Important questions with full solutions · গুরুত্বপূর্ণ প্রশ্ন পূর্ণ সমাধানসহ — pass করার প্রস্তুতির জন্য।</p>'
    +'<div class="md">'+md(data.guide)+'</div></div>';
}
async function viewChapter(slug,n,tab){
  const s=bySlug[slug];n=+n;tab=tab||'book';
  if(!s||!chapterMeta(slug,n)){app.innerHTML='<div class="card empty">Chapter not found.</div>';return;}
  app.innerHTML='<p class="muted">Loading chapter…</p>';
  const data=await loadSubject(slug).catch(()=>null);
  if(!data){app.innerHTML='<div class="card empty">Could not load content.</div>';return;}
  const ch=data.chapters[n-1],key=slug+':'+n,done=!!S.done[key];
  const vids=ch.tutorials||[];
  const tabs=[['book','📖 Book'],['notes','🗒️ Notes'],['qa','❓ Q&A ('+ch.qa.length+')'],['exam','📝 Exam ('+ch.exam.length+')'],['video','▶️ Video'+(vids.length?' ('+vids.length+')':'')]];
  let body='';
  if(tab==='book'){const dg=(window.IGCSE_DIAGRAMS||{})[slug+':'+n];body=(dg?'<div class="diagram"><h3>🖼️ Diagram · ছবিতে বোঝো</h3>'+dg[1]+'<p class="bn">'+esc(dg[0])+'</p></div>':'')+'<div class="md">'+md(ch.book)+'</div>';}
  else if(tab==='notes')body='<div class="md">'+md(ch.notes)+'</div>'+(ch.concepts?'<hr><h3>Key concepts &amp; terms</h3><div class="md">'+md(ch.concepts)+'</div>':'');
  else if(tab==='qa')body=ch.qa.length?ch.qa.map((it,i)=>qaCard(it,i)).join(''):'<div class="empty">No Q&amp;A parsed for this chapter yet.</div>';
  else if(tab==='video')body=vids.length?'<p class="muted">YouTube tutorial for this chapter · এই অধ্যায়ের ভিডিও টিউটোরিয়াল (internet লাগবে)</p>'+vids.map(v=>'<div class="qa"><a href="https://www.youtube.com/watch?v='+encodeURIComponent(v.id)+'" target="_blank" rel="noopener"><img src="https://img.youtube.com/vi/'+encodeURIComponent(v.id)+'/hqdefault.jpg" alt="" style="width:100%;max-width:480px;border-radius:10px;display:block" loading="lazy" onerror="this.style.display=\'none\'"></a><p><b>'+esc(v.title)+'</b><br><span class="muted">'+esc(v.channel)+' · YouTube</span></p><a class="btn" href="https://www.youtube.com/watch?v='+encodeURIComponent(v.id)+'" target="_blank" rel="noopener">▶️ Watch on YouTube · ভিডিও দেখো</a></div>').join(''):'<div class="empty">No verified video tutorial found for this chapter yet. · এই অধ্যায়ের যাচাই করা ভিডিও এখনো পাওয়া যায়নি।</div>';
  else body=ch.exam.length?'<p class="muted">Original exam-style questions with model answers. Try first, then reveal. নিজে চেষ্টা করে তারপর উত্তর দেখো।</p>'+ch.exam.map((it,i)=>qaCard(it,i)).join(''):'<div class="empty">No exam questions for this chapter yet.</div>';
  app.innerHTML='<p><a href="#/subject/'+slug+'">← '+esc(s.name)+'</a></p>'
    +'<h2>Chapter '+n+': '+esc(ch.title)+'</h2>'
    +'<div class="tabs">'+tabs.map(t=>'<button class="'+(tab===t[0]?'on':'')+'" onclick="location.hash=\'#/chapter/'+slug+'/'+n+'/'+t[0]+'\'">'+t[1]+'</button>').join('')+'</div>'
    +'<div class="card">'+body+'</div>'
    +'<div class="card row"><button class="btn '+(done?'ghost':'')+'" id="doneBtn">'+(done?'✓ Done — tap to undo':'Mark chapter done · শেষ হয়েছে')+'</button>'
    +'<a class="btn ghost" href="#/practice/'+slug+'/'+n+'">🃏 Practice this chapter</a></div>'
    +'<div class="row">'
    +(n>1?'<a class="btn ghost" href="#/chapter/'+slug+'/'+(n-1)+'/'+tab+'">← Chapter '+(n-1)+'</a>':'<span></span>')
    +(n<s.chapters.length?'<a class="btn ghost" href="#/chapter/'+slug+'/'+(n+1)+'/'+tab+'">Chapter '+(n+1)+' →</a>':'<span></span>')
    +'</div>';
  document.getElementById('doneBtn').onclick=()=>{touch();S.done[key]=!S.done[key];if(!S.done[key])delete S.done[key];save();viewChapter(slug,n,tab);};
  bindReveal();
}
function qaCard(it,i){
  return '<div class="qa"><div class="q md">'+md(it.q)+'</div>'
    +'<button class="btn small ghost revealBtn">Show answer · উত্তর দেখাও</button>'
    +'<div class="a md" hidden>'+md(it.a)+'</div></div>';
}
function bindReveal(){
  document.querySelectorAll('.revealBtn').forEach(b=>b.onclick=()=>{
    const a=b.nextElementSibling;a.hidden=!a.hidden;b.textContent=a.hidden?'Show answer · উত্তর দেখাও':'Hide answer';
  });
}

/* ---------- Search ---------- */
function viewSearch(){
  app.innerHTML='<h2>Search · খুঁজুন</h2><div class="card">'
    +'<input type="text" id="q" placeholder="e.g. photosynthesis, HCF, চিঠি, demand…" autocomplete="off">'
    +'<p class="bn">Searches chapter titles instantly; full-text search loads all subjects once (works offline after).</p>'
    +'<div id="res"></div></div>';
  const input=document.getElementById('q'),res=document.getElementById('res');
  input.focus();
  let timer=null;
  input.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>doSearch(input.value.trim(),res),250);};
}
async function doSearch(q,res){
  if(q.length<2){res.innerHTML='';return;}
  const ql=q.toLowerCase();
  let titleHits=[];
  INDEX.forEach(s=>s.chapters.forEach(c=>{if((s.name+' '+c.title).toLowerCase().includes(ql))titleHits.push({s,c});}));
  res.innerHTML=titleHits.length?'<h3>Chapters</h3>'+titleHits.slice(0,20).map(h=>
    '<div class="chrow" onclick="location.hash=\'#/chapter/'+h.s.slug+'/'+h.c.n+'/book\'"><div class="chnum">'+h.c.n+'</div>'
    +'<div><b>'+esc(h.s.name)+' — '+esc(h.c.title)+'</b></div></div>').join(''):'<p class="muted">No chapter title matches. Searching full text…</p>';
  const all=await Promise.all(INDEX.map(s=>loadSubject(s.slug).catch(()=>null)));
  let hits=[];
  all.forEach((data,si)=>{if(!data)return;const s=INDEX[si];
    data.chapters.forEach(ch=>{
      [['book',ch.book],['notes',ch.notes]].forEach(([tab,text])=>{
        const idx=(text||'').toLowerCase().indexOf(ql);
        if(idx>=0)hits.push({s,ch,tab,snip:text.slice(Math.max(0,idx-70),idx+110).replace(/\s+/g,' ')});
      });
      ch.qa.concat(ch.exam).forEach(it=>{
        if((it.q+' '+it.a).toLowerCase().includes(ql))hits.push({s,ch,tab:'qa',snip:it.q.slice(0,160)});
      });
    });});
  const seen=new Set();hits=hits.filter(h=>{const k=h.s.slug+h.ch.n+h.tab+h.snip.slice(0,40);if(seen.has(k))return false;seen.add(k);return true;});
  res.innerHTML+=(hits.length?'<h3>In content ('+hits.length+')</h3>'+hits.slice(0,40).map(h=>
    '<div class="card searchres" onclick="location.hash=\'#/chapter/'+h.s.slug+'/'+h.ch.n+'/'+h.tab+'\'">'
    +'<b>'+esc(h.s.name)+' · Ch '+h.ch.n+': '+esc(h.ch.title)+'</b> <span class="tag grey">'+h.tab+'</span>'
    +'<p class="muted small">…'+esc(h.snip)+'…</p></div>').join('')
    :'<p class="muted">No matches in book/notes/Q&amp;A text either. Try a shorter word.</p>');
}

/* ---------- Practice (flashcards) ---------- */
let practiceState=null;
async function viewPractice(slug,n){
  const list=chosen().length?chosen():INDEX;
  slug=slug||list[0].slug;
  app.innerHTML='<h2>Practice · অনুশীলন</h2><div class="card">'
    +'<label class="f">Subject</label><select id="pSubj">'+INDEX.map(s=>'<option value="'+s.slug+'"'+(s.slug===slug?' selected':'')+'>'+esc(s.name)+' ('+s.code+')</option>').join('')+'</select>'
    +'<label class="f">Chapter</label><select id="pChap"><option value="">All chapters (mixed)</option>'
    +bySlug[slug].chapters.map(c=>'<option value="'+c.n+'"'+(+n===c.n?' selected':'')+'>Chapter '+c.n+': '+esc(c.title)+'</option>').join('')+'</select>'
    +'<p style="margin-top:14px"><button class="btn" id="pStart" style="width:100%">Start flashcards</button></p>'
    +'<p class="bn">Reveal the answer, then honestly mark Know / Don\'t know. Don\'t-know cards come back and the chapter is marked weak. সৎভাবে মূল্যায়ন করো।</p></div><div id="pArea"></div>';
  document.getElementById('pSubj').onchange=e=>{location.hash='#/practice/'+e.target.value;};
  document.getElementById('pStart').onclick=async()=>{
    const data=await loadSubject(slug);const chap=document.getElementById('pChap').value;
    let cards=[];
    data.chapters.forEach(ch=>{if(!chap||+chap===ch.n)ch.qa.forEach(it=>cards.push({slug,n:ch.n,title:ch.title,q:it.q,a:it.a}));});
    cards=shuffle(cards).slice(0,chap?cards.length:30);
    practiceState={cards,i:0,known:0,seen:0};
    showCard();
  };
  if(n)document.getElementById('pStart').click();
}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function showCard(){
  const area=document.getElementById('pArea');if(!area)return;
  const st=practiceState;
  if(st.i>=st.cards.length){
    area.innerHTML='<div class="card empty"><h3>Session complete 🎉</h3><p>You knew '+st.known+' of '+st.seen+' cards.</p>'
      +'<button class="btn" onclick="location.hash=\'#/practice\'">Practice again</button></div>';return;
  }
  const c=st.cards[st.i];
  area.innerHTML='<div class="card flash"><p class="bn">'+esc(bySlug[c.slug].name)+' · Chapter '+c.n+': '+esc(c.title)+' · Card '+(st.i+1)+' / '+st.cards.length+'</p>'
    +'<div class="q md">'+md(c.q)+'</div><div id="pAns" hidden><hr><div class="md">'+md(c.a)+'</div></div>'
    +'<div class="row" id="pBtns"><button class="btn" id="pReveal">Show answer</button></div></div>';
  document.getElementById('pReveal').onclick=()=>{
    document.getElementById('pAns').hidden=false;
    document.getElementById('pBtns').innerHTML='<button class="btn warn" id="pNo">✗ Don\'t know</button><button class="btn" id="pYes">✓ I know this</button>';
    document.getElementById('pYes').onclick=()=>answerCard(true);
    document.getElementById('pNo').onclick=()=>answerCard(false);
  };
}
function answerCard(known){
  const st=practiceState,c=st.cards[st.i];
  touch();st.seen++;S.practice.seen++;
  if(known){st.known++;S.practice.known++;}
  else{
    const key=c.slug+':'+c.n;S.weak[key]=(S.weak[key]||0)+1;
    st.cards.splice(Math.min(st.i+4,st.cards.length),0,c); // repeat soon
  }
  save();st.i++;showCard();
}

/* ---------- Mock exam ---------- */
let mockState=null,mockTimer=null;
async function viewMock(slug){
  clearInterval(mockTimer);
  const list=chosen().length?chosen():INDEX;slug=slug||list[0].slug;
  app.innerHTML='<h2>Mock exam · মক পরীক্ষা</h2><div class="card">'
    +'<label class="f">Subject</label><select id="mSubj">'+INDEX.map(s=>'<option value="'+s.slug+'"'+(s.slug===slug?' selected':'')+'>'+esc(s.name)+' ('+s.code+')</option>').join('')+'</select>'
    +'<label class="f">Questions</label><select id="mCount"><option>5</option><option selected>10</option><option>15</option></select>'
    +'<label class="f">Time (minutes)</label><select id="mMins"><option>10</option><option selected>20</option><option>30</option><option>45</option></select>'
    +'<p style="margin-top:14px"><button class="btn" id="mStart" style="width:100%">Start mock</button></p>'
    +'<p class="bn">Questions are original exam-style questions. Write your answers, then self-mark against the model answers — structured answers are never fake-auto-marked. নিজে খাতা দেখার মতো করে নম্বর দাও।</p></div><div id="mArea"></div>';
  document.getElementById('mSubj').onchange=e=>{location.hash='#/mock/'+e.target.value;};
  document.getElementById('mStart').onclick=async()=>{
    const data=await loadSubject(slug);
    let pool=[];data.chapters.forEach(ch=>ch.exam.forEach(it=>pool.push({n:ch.n,title:ch.title,q:it.q,a:it.a})));
    if(pool.length<5)pool=[] ,data.chapters.forEach(ch=>ch.qa.forEach(it=>pool.push({n:ch.n,title:ch.title,q:it.q,a:it.a})));
    const count=+document.getElementById('mCount').value,mins=+document.getElementById('mMins').value;
    mockState={slug,qs:shuffle(pool).slice(0,count),answers:{},marks:{},ends:Date.now()+mins*60000,submitted:false};
    showMock();
  };
}
function showMock(){
  const area=document.getElementById('mArea');const st=mockState;
  area.innerHTML='<div class="card"><div class="row"><div class="timer" id="mTimer"></div>'
    +'<button class="btn warn" id="mSubmit">Submit &amp; self-mark</button></div></div>'
    +st.qs.map((q,i)=>'<div class="qa"><p class="bn">Q'+(i+1)+' · Chapter '+q.n+': '+esc(q.title)+'</p><div class="q md">'+md(q.q)+'</div>'
      +'<textarea rows="3" data-i="'+i+'" placeholder="Write your answer here…">'+esc(st.answers[i]||'')+'</textarea></div>').join('');
  area.querySelectorAll('textarea').forEach(t=>t.oninput=()=>{st.answers[t.dataset.i]=t.value;});
  const tick=()=>{const left=Math.max(0,st.ends-Date.now());const el=document.getElementById('mTimer');
    if(!el){clearInterval(mockTimer);return;}
    const m=Math.floor(left/60000),s=Math.floor(left%60000/1000);
    el.textContent='⏱ '+m+':'+String(s).padStart(2,'0');el.classList.toggle('low',left<120000);
    if(left<=0){clearInterval(mockTimer);submitMock();}};
  tick();clearInterval(mockTimer);mockTimer=setInterval(tick,1000);
  document.getElementById('mSubmit').onclick=()=>{clearInterval(mockTimer);submitMock();};
}
function submitMock(){
  const st=mockState;if(!st||st.submitted)return;st.submitted=true;
  const area=document.getElementById('mArea');
  area.innerHTML='<div class="card"><h3>Self-marking · নিজে নম্বর দাও</h3><p class="muted">Compare with the model answer honestly: Full = 1, Partial = ½, Missed = 0.</p></div>'
    +st.qs.map((q,i)=>'<div class="qa"><p class="bn">Q'+(i+1)+' · Chapter '+q.n+'</p><div class="q md">'+md(q.q)+'</div>'
      +'<p><b>Your answer:</b> '+(st.answers[i]?esc(st.answers[i]):'<span class="muted">(blank)</span>')+'</p>'
      +'<div class="a md"><b>Model answer</b>'+md(q.a)+'</div>'
      +'<div class="seg markseg" data-i="'+i+'"><button data-v="1">Full ✓</button><button data-v="0.5">Partial ½</button><button data-v="0">Missed ✗</button></div></div>').join('')
    +'<div class="card"><button class="btn" id="mFinish" style="width:100%">Finish &amp; save result</button><p class="bn" id="mWarn"></p></div>';
  area.querySelectorAll('.markseg').forEach(seg=>seg.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    st.marks[seg.dataset.i]=+b.dataset.v;
    seg.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
  }));
  document.getElementById('mFinish').onclick=()=>{
    if(Object.keys(st.marks).length<st.qs.length){document.getElementById('mWarn').textContent='Mark every question first ('+Object.keys(st.marks).length+'/'+st.qs.length+' done).';return;}
    const score=Object.values(st.marks).reduce((a,b)=>a+b,0);
    touch();S.mocks.push({slug:st.slug,score,total:st.qs.length,date:new Date().toISOString().slice(0,10)});
    st.qs.forEach((q,i)=>{if(st.marks[i]===0){const k=st.slug+':'+q.n;S.weak[k]=(S.weak[k]||0)+1;}});
    save();
    area.innerHTML='<div class="card empty"><div class="bigpct">'+score+' / '+st.qs.length+'</div>'
      +'<p>'+esc(bySlug[st.slug].name)+' mock saved. Missed chapters were added to your weak list.</p>'
      +'<a class="btn" href="#/plan">See revision plan</a> <a class="btn ghost" href="#/mock">Another mock</a></div>';
    window.scrollTo(0,0);
  };
  window.scrollTo(0,0);
}

/* ---------- Model tests (chapterwise + subjectwise) ---------- */
let modelState=null,modelTimer=null;
function modelScoreBadge(key){
  const r=S.modelResults[key];
  return r?'<span class="tag">best '+r.score+' / '+r.total+' · '+r.attempts+' attempt'+(r.attempts>1?'s':'')+'</span>':'';
}
async function viewModel(slug,kind,num){
  clearInterval(modelTimer);
  if(!slug){
    const list=chosen().length?chosen():INDEX;
    app.innerHTML='<h2>Model Tests · মডেল টেস্ট</h2>'
      +'<p class="muted">Separate model tests for final exam preparation: one test per chapter plus 3 full subject papers. '
      +'Original questions with mark schemes — answers stay hidden until you submit. ফাইনাল পরীক্ষার প্রস্তুতির জন্য আলাদা মডেল টেস্ট।</p>'
      +'<div class="grid">'+list.map(s=>'<div class="card subject" style="--sc:'+s.colour+'" onclick="location.hash=\'#/model/'+s.slug+'\'"><div class="subjband"></div>'
        +'<div class="subjhead"><div class="dot">'+subjIcon(s.slug)+'</div>'
        +'<div class="subjmeta"><b>'+esc(s.name)+' <span class="tag grey">'+s.code+'</span></b><span class="bn">'
        +(s.modelChapterTests||0)+' chapter tests · '+((s.modelPapers||[]).length)+' full papers</span></div></div></div>').join('')+'</div>'
      +(list.length<INDEX.length?'<p class="muted">Showing your chosen subjects. <a href="#/settings">Change subjects</a></p>':'');
    return;
  }
  const s=bySlug[slug];if(!s){app.innerHTML='<div class="card empty">Subject not found.</div>';return;}
  app.innerHTML='<p class="muted">Loading model tests…</p>';
  const data=await loadSubject(slug).catch(()=>null);
  if(!data){app.innerHTML='<div class="card empty">Could not load content.</div>';return;}
  if(kind==='chapter'||kind==='paper'){
    const test=kind==='chapter'?(data.chapters[+num-1]||{}).modelTest:(data.modelPapers||[])[+num-1];
    if(!test){app.innerHTML='<div class="card empty">Model test not found.</div>';return;}
    startModelTest(slug,kind,+num,test);
    return;
  }
  app.innerHTML='<p><a href="#/model">← Model Tests</a></p>'
    +'<h2>'+esc(s.name)+' <span class="tag grey">'+s.code+'</span> — Model Tests</h2>'
    +'<div class="card"><h3 style="margin-top:0">📄 Subjectwise full papers · বিষয়ভিত্তিক পূর্ণ পেপার</h3>'
    +(data.modelPapers||[]).map((p,i)=>'<div class="chrow" onclick="location.hash=\'#/model/'+slug+'/paper/'+(i+1)+'\'">'
      +'<div class="chnum">P'+(i+1)+'</div><div style="flex:1"><b>'+esc(p.title.replace(/^Model Paper \d+ — /,''))+'</b>'
      +'<br><span class="bn">'+p.questions.length+' questions · '+p.totalMarks+' marks · '+p.time+' minutes</span> '
      +modelScoreBadge(slug+':paper:'+(i+1))+'</div><span>›</span></div>').join('')+'</div>'
    +'<div class="card"><h3 style="margin-top:0">📑 Chapterwise tests · অধ্যায়ভিত্তিক টেস্ট</h3>'
    +data.chapters.map(ch=>ch.modelTest?'<div class="chrow" onclick="location.hash=\'#/model/'+slug+'/chapter/'+ch.n+'\'">'
      +'<div class="chnum">'+ch.n+'</div><div style="flex:1"><b>Chapter '+ch.n+': '+esc(ch.title)+'</b>'
      +'<br><span class="bn">'+ch.modelTest.questions.length+' questions · '+ch.modelTest.totalMarks+' marks · '+ch.modelTest.time+' minutes</span> '
      +modelScoreBadge(slug+':chapter:'+ch.n)
      +(S.weak[slug+':'+ch.n]?'<span class="tag red">weak ×'+S.weak[slug+':'+ch.n]+'</span>':'')+'</div><span>›</span></div>':'').join('')
    +'</div>';
}
function startModelTest(slug,kind,num,test){
  modelState={slug,kind,num,test,answers:{},mcq:{},marks:{},ends:Date.now()+test.time*60000,submitted:false};
  const st=modelState;
  const isListening=slug==='english-esl-0510'&&/listening/i.test(test.title+' '+(test.preamble||''));
  const transcripts=[];
  if(isListening){const src=(test.preamble||'')+'\n'+test.questions.map(q=>q.q).join('\n');
    const re=/[\u201C"]([^\u201D"]{15,})[\u201D"]/g;let m;while((m=re.exec(src)))transcripts.push(m[1]);}
  app.innerHTML='<p><a href="#/model/'+slug+'">← '+esc(bySlug[slug].name)+' model tests</a></p>'
    +'<h2>'+esc(test.title)+'</h2>'
    +'<div class="card"><div class="row"><div class="timer" id="mtTimer"></div>'
    +'<span class="bn">'+test.questions.length+' questions · '+test.totalMarks+' marks · '+test.time+' minutes · answers hidden until submit</span>'
    +'<button class="btn warn" id="mtSubmit">Submit · জমা দাও</button></div></div>'
    +(isListening?'<div class="card"><h3 style="margin-top:0">🔊 Listening audio · শুনে উত্তর দাও</h3>'
      +'<p class="muted">Press play and listen twice, like the real exam. Do not read the transcript until you submit. '
      +'আসল পরীক্ষার মতো দুইবার শোনো।</p><p class="row"><button class="btn" id="ttsPlay">▶️ Play recordings</button>'
      +'<button class="btn ghost" id="ttsStop">⏹ Stop</button></p><p class="bn" id="ttsMsg"></p>'
      +(test.preamble?'<details><summary><b>Transcript (only for checking after)</b></summary><div class="md">'+md(test.preamble)+'</div></details>':'')+'</div>'
      :(test.preamble?'<div class="card md">'+md(test.preamble)+'</div>':''))
    +test.questions.map((q,i)=>{
      let input='';
      if(q.options&&q.options.length){
        input='<div>'+q.options.map((o,oi)=>'<label class="check"><input type="radio" name="mtq'+i+'" value="'+oi+'"><span><b>'+'ABCD'[oi]+'.</b> '+esc(o)+'</span></label>').join('')+'</div>';
      }else{
        input='<textarea rows="'+(q.marks>=5?5:3)+'" data-i="'+i+'" placeholder="Write your answer here…"></textarea>';
      }
      return '<div class="qa"><p class="bn">Q'+q.n+' · '+esc(q.type)+' · '+q.marks+' mark'+(q.marks>1?'s':'')+'</p>'
        +'<div class="q md">'+md(q.q)+'</div>'+input+'</div>';
    }).join('')
    +'<div class="card"><button class="btn warn" id="mtSubmit2" style="width:100%">Submit &amp; see mark scheme · জমা দিয়ে উত্তর দেখো</button></div>';
  app.querySelectorAll('textarea').forEach(t=>t.oninput=()=>{st.answers[t.dataset.i]=t.value;});
  app.querySelectorAll('input[type=radio]').forEach(r=>r.onchange=()=>{st.mcq[+r.name.slice(3)]=+r.value;});
  const tick=()=>{const left=Math.max(0,st.ends-Date.now());const el=document.getElementById('mtTimer');
    if(!el){clearInterval(modelTimer);return;}
    const m=Math.floor(left/60000),sec=Math.floor(left%60000/1000);
    el.textContent='⏱ '+m+':'+String(sec).padStart(2,'0');el.classList.toggle('low',left<120000);
    if(left<=0){clearInterval(modelTimer);submitModelTest();}};
  tick();clearInterval(modelTimer);modelTimer=setInterval(tick,1000);
  document.getElementById('mtSubmit').onclick=document.getElementById('mtSubmit2').onclick=()=>{clearInterval(modelTimer);submitModelTest();};
  const tp=document.getElementById('ttsPlay');
  if(tp)tp.onclick=()=>{
    const msg=document.getElementById('ttsMsg');
    if(!('speechSynthesis' in window)){msg.textContent='⚠️ This device/browser has no text-to-speech voice. Ask a teacher or partner to read the transcript aloud twice.';return;}
    if(!transcripts.length){msg.textContent='No transcript text found to read.';return;}
    speechSynthesis.cancel();
    const voice=speechSynthesis.getVoices().find(v=>/^en[-_]GB/i.test(v.lang))||speechSynthesis.getVoices().find(v=>/^en/i.test(v.lang));
    let count=0;
    const speakAll=()=>{count++;msg.textContent='🔊 Playing… hearing '+count+' of 2';
      transcripts.forEach(t=>{const u=new SpeechSynthesisUtterance(t);u.lang='en-GB';u.rate=0.92;if(voice)u.voice=voice;speechSynthesis.speak(u);});
      const end=new SpeechSynthesisUtterance('End of hearing '+count+'.');end.lang='en-GB';
      end.onend=()=>{if(count<2)setTimeout(speakAll,1500);else msg.textContent='✅ Finished both hearings. Now answer the questions.';};
      speechSynthesis.speak(end);};
    speakAll();
  };
  const ts=document.getElementById('ttsStop');
  if(ts)ts.onclick=()=>{if('speechSynthesis' in window)speechSynthesis.cancel();const m2=document.getElementById('ttsMsg');if(m2)m2.textContent='⏹ Stopped.';};
}
function submitModelTest(){
  if('speechSynthesis' in window)speechSynthesis.cancel();
  const st=modelState;if(!st||st.submitted)return;st.submitted=true;
  const test=st.test;
  let mcqScore=0,mcqTotal=0;
  const rows=test.questions.map((q,i)=>{
    const key=test.answers[i]||'';
    const isMcq=q.options&&q.options.length;
    let auto='';
    if(isMcq){
      mcqTotal+=q.marks;
      const km=key.match(/\*\*Answer:\s*([A-D])\*\*/i)||key.match(/Answer:\s*([A-D])\b/i);
      const correct=km?'ABCD'.indexOf(km[1].toUpperCase()):-1;
      const picked=st.mcq[i];
      const ok=picked!==undefined&&picked===correct;
      if(ok)mcqScore+=q.marks;
      st.marks[i]=ok?q.marks:0;
      auto='<p>'+(picked===undefined?'<span class="tag red">not answered</span>'
        :ok?'<span class="tag">✓ correct</span>':'<span class="tag red">✗ you chose '+'ABCD'[picked]+'</span>')
        +(correct>=0?' <b>Correct answer: '+'ABCD'[correct]+'</b>':'')+'</p>';
    }
    return '<div class="qa"><p class="bn">Q'+q.n+' · '+esc(q.type)+' · '+q.marks+' mark'+(q.marks>1?'s':'')+'</p>'
      +'<div class="q md">'+md(q.q)+'</div>'
      +(isMcq?'':'<p><b>Your answer:</b> '+(st.answers[i]?esc(st.answers[i]):'<span class="muted">(blank)</span>')+'</p>')
      +auto
      +'<div class="a md"><b>Mark scheme / model answer</b>'+md(key)+'</div>'
      +(isMcq?'':'<div class="seg markseg" data-i="'+i+'"><button data-v="1">Full '+q.marks+' ✓</button><button data-v="0.5">Partial '+(q.marks/2)+'</button><button data-v="0">Missed 0 ✗</button><button data-v="skip">Not chosen (choice Q)</button></div>')
      +'</div>';
  }).join('');
  app.innerHTML='<h2>'+esc(test.title)+' — Marking</h2>'
    +'<div class="card"><p class="muted">MCQ auto-checked: <b>'+mcqScore+' / '+mcqTotal+'</b>. '
    +'For written answers, self-mark honestly against the mark scheme — never fake-auto-marked. সৎভাবে নম্বর দাও।</p></div>'
    +rows
    +'<div class="card"><button class="btn" id="mtFinish" style="width:100%">Finish &amp; save score</button><p class="bn" id="mtWarn"></p></div>';
  app.querySelectorAll('.markseg').forEach(seg=>seg.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    const i=+seg.dataset.i;st.marks[i]=b.dataset.v==='skip'?0:test.questions[i].marks*(+b.dataset.v);
    seg.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
  }));
  document.getElementById('mtFinish').onclick=()=>{
    const unmarked=test.questions.filter((q,i)=>st.marks[i]===undefined).length;
    if(unmarked){document.getElementById('mtWarn').textContent='Mark every written question first ('+unmarked+' left).';return;}
    const score=Math.round(Object.values(st.marks).reduce((a,b)=>a+b,0)*2)/2;
    const key=st.slug+':'+st.kind+':'+st.num;
    const prev=S.modelResults[key];
    touch();S.modelResults[key]={score:prev?Math.max(prev.score,score):score,last:score,total:test.totalMarks,
      attempts:(prev?prev.attempts:0)+1,date:new Date().toISOString().slice(0,10)};
    if(st.kind==='chapter'&&score<test.totalMarks*0.5){
      const wk=st.slug+':'+st.num;S.weak[wk]=(S.weak[wk]||0)+1;
    }
    save();
    const pct=test.totalMarks?Math.round(score/test.totalMarks*100):0;
    app.innerHTML='<div class="card empty"><div class="bigpct">'+score+' / '+test.totalMarks+'</div>'
      +'<p><b>'+pct+'%</b> · '+esc(test.title)+'<br>Score saved.'
      +(st.kind==='chapter'&&score<test.totalMarks*0.5?' This chapter was added to your weak list — revise and retry.':'')+'</p>'
      +'<a class="btn" href="#/model/'+st.slug+'">More model tests</a> '
      +'<a class="btn ghost" href="#/model/'+st.slug+'/'+st.kind+'/'+st.num+'">Retry this test</a> '
      +(st.kind==='chapter'?'<a class="btn ghost" href="#/chapter/'+st.slug+'/'+st.num+'/notes">Revise chapter</a>':'')
      +'</div>';
    window.scrollTo(0,0);
  };
  window.scrollTo(0,0);
}

/* ---------- Revision plan ---------- */
function viewPlan(){
  const list=chosen(),days=daysToExam();
  const weak=weakList().map(k=>{const[slug,n]=k.split(':');return{slug,n:+n,w:S.weak[k]};})
    .filter(x=>bySlug[x.slug]&&chapterMeta(x.slug,x.n));
  let queue=[];
  weak.forEach(x=>queue.push({slug:x.slug,n:x.n,why:'weak ×'+x.w}));
  list.forEach(s=>s.chapters.forEach(c=>{if(!S.done[s.slug+':'+c.n]&&!queue.find(q=>q.slug===s.slug&&q.n===c.n))queue.push({slug:s.slug,n:c.n,why:'not done yet'});}));
  const mins=S.planMinutes||60;
  const perDay=mins>=90?2:1;
  let rows='';
  for(let d=0;d<14&&queue.length;d++){
    const date=new Date();date.setDate(date.getDate()+d);
    const items=queue.slice(d*perDay,(d+1)*perDay);
    if(!items.length)break;
    const isMock=(d+1)%7===0;
    rows+='<div class="chrow" style="cursor:default"><div class="chnum">'+(d+1)+'</div><div style="flex:1">'
      +'<b>'+date.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})+'</b> · '+mins+' min<br>'
      +items.map(it=>'<a href="#/chapter/'+it.slug+'/'+it.n+'/notes">'+esc(bySlug[it.slug].name)+' Ch '+it.n+': '+esc(chapterMeta(it.slug,it.n).title)+'</a> <span class="tag '+(it.why.startsWith('weak')?'red':'grey')+'">'+it.why+'</span>').join('<br>')
      +(isMock?'<br>📝 <a href="#/mock">Mock exam day</a>':'')+'</div></div>';
  }
  app.innerHTML='<h2>Revision plan · রিভিশন পরিকল্পনা</h2>'
    +'<div class="card"><p><b>'+(days===null?'—':days)+' days</b> to '+(S.profile.session==='may'?'May/June':'Oct/Nov')+' '+S.profile.year
    +' exam. Weak chapters first, then unfinished chapters. দুর্বল অধ্যায় আগে।</p>'
    +'<label class="f">Study minutes per day</label><input type="number" id="planMins" min="15" max="480" step="15" value="'+mins+'">'
    +'<p style="margin-top:12px"><button class="btn" id="planSave">Update plan</button></p></div>'
    +(queue.length?'<h3>Next 14 days</h3>'+rows:'<div class="card empty">🎉 Nothing queued — all chosen chapters done and no weak chapters. Keep practising with mocks.</div>')
    +'<p class="bn">Plan is generated from your real done/weak data each time you open it. Exam date is estimated as mid-session (15 May / 15 Oct) — check your centre\'s exact timetable.</p>';
  document.getElementById('planSave').onclick=()=>{S.planMinutes=Math.max(15,+document.getElementById('planMins').value||60);save();viewPlan();};
}

/* ---------- Progress ---------- */
function viewProgress(){
  const list=chosen(),tot=totalChapters(list),done=doneCount(list);
  const pct=tot?Math.round(done/tot*100):0;
  const weak=weakList();
  app.innerHTML='<h2>Progress · অগ্রগতি</h2>'
    +'<div class="card"><div class="bigpct">'+pct+'%</div><div class="bar"><i style="width:'+pct+'%"></i></div>'
    +'<p class="muted">'+done+' of '+tot+' chapters marked done across '+list.length+' chosen subjects.</p>'
    +'<p class="muted">Practice: '+S.practice.known+' known of '+S.practice.seen+' cards seen'
    +(S.practice.seen?' ('+Math.round(S.practice.known/S.practice.seen*100)+'%)':'')+'.</p></div>'
    +'<div class="grid">'+list.map(s=>subjectCard(s)).join('')+'</div>'
    +'<div class="card"><h3>Weak chapters · দুর্বল অধ্যায়</h3>'
    +(weak.length?weak.map(k=>{const[slug,n]=k.split(':');return '<p><a href="#/chapter/'+slug+'/'+n+'/notes">'+esc(bySlug[slug].name)+' Ch '+n+': '+esc(chapterMeta(slug,+n).title)+'</a> <span class="tag red">×'+S.weak[k]+'</span> '
      +'<button class="btn small ghost clearWeak" data-k="'+k+'">Clear</button></p>';}).join('')
      :'<p class="muted">No weak chapters recorded yet. They appear when you mark practice cards "Don\'t know" or miss mock questions.</p>')+'</div>'
    +'<div class="card"><h3>Model tests · মডেল টেস্ট</h3>'
    +(Object.keys(S.modelResults).length?Object.keys(S.modelResults).sort().map(k=>{const r=S.modelResults[k];const p=k.split(':');
      return '<p>'+esc(bySlug[p[0]]?bySlug[p[0]].name:p[0])+' · '+(p[1]==='paper'?'Paper '+p[2]:'Chapter '+p[2])+' — best <b>'+r.score+' / '+r.total+'</b> · '+r.attempts+' attempt'+(r.attempts>1?'s':'')+' · '+esc(r.date)+'</p>';}).join('')
      :'<p class="muted">No model tests yet. <a href="#/model">Take a chapterwise or subjectwise model test</a>.</p>')+'</div>'
    +'<div class="card"><h3>Mock history</h3>'
    +(S.mocks.length?S.mocks.slice().reverse().map(m=>'<p>'+esc(m.date)+' · '+esc(bySlug[m.slug]?bySlug[m.slug].name:m.slug)+' — <b>'+m.score+' / '+m.total+'</b></p>').join('')
      :'<p class="muted">No mocks yet. <a href="#/mock">Take your first mock</a>.</p>')+'</div>';
  document.querySelectorAll('.clearWeak').forEach(b=>b.onclick=()=>{delete S.weak[b.dataset.k];save();viewProgress();});
}

/* ---------- Resources ---------- */
function viewResources(){
  const links=[
    ['Cambridge official past papers','Use each subject\'s official Cambridge page for genuine past papers, mark schemes and specimen papers. Links are inside every subject\'s exam-style document in this app.','https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-mathematics-0580/past-papers/'],
    ['Cambridge ESL 0510 past papers','Official Cambridge past papers, mark schemes and specimen papers for English as a Second Language.','https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-english-second-language-oral-endorsement-0510/past-papers/'],
    ['Cambridge Accounting 0452 past papers','Official Cambridge past papers and mark schemes for Accounting.','https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-accounting-0452/past-papers/'],
    ['Cambridge ICT 0417 past papers','Official Cambridge past papers and mark schemes for ICT.','https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-igcse-information-and-communication-technology-0417/past-papers/'],
    ['📄 Chapterwise Crash Note PDFs','Deep chapter-by-chapter crash notes for 9 subjects (2,600+ pages, complete maths solutions, colourful formula posters for Maths/Add Maths) (English ESL, Bengali, Mathematics, Additional Mathematics, Physics, Chemistry, Biology, ICT and Economics). In the Drive folder, open a subject folder, then its “Chapterwise Crash Notes” folder — there is one PDF per chapter. In each PDF the question is highlighted and the answer is in black, and the index at the start lists every topic with page numbers. · অধ্যায় অনুযায়ী আলাদা PDF: প্রশ্ন highlighted, উত্তর কালো রঙে, শুরুতে page numberসহ index।','https://drive.google.com/drive/folders/1grC4sGrBuKnm5vUKIwSSvtXOQfeZU1JY'],
    ['Our Drive library (PDFs)','Complete books, chapter notes, Q&A and exam-style PDFs for all 12 subjects, plus collected notes.','https://drive.google.com/drive/folders/1grC4sGrBuKnm5vUKIwSSvtXOQfeZU1JY'],
    ['Shawon Notes — Bangla','Cambridge O Level Bengali past papers 2014–2025 (Paper 1 & 2 with mark schemes).','https://www.shawonnotes.com/gcse/past-papers/bangla/'],
    ['r/IGCSE Resources','Community subject pages with notes and topical resources.','https://sites.google.com/view/igcseresources/igcseo-level-resources?authuser=0'],
    ['ZNotes','Student-written IGCSE notes by subject.','https://znotes.org/caie/igcse/'],
    ['StudyVaults','Free student notes + flashcards for 11 subjects.','https://studyvaults.com/'],
    ['Save My Exams','Teacher-written revision notes and topical questions (some paid).','https://www.savemyexams.com/igcse/'],
    ['My Tutee free resources','Free revision sheets + official syllabus/past-paper links.','https://mytutee.com/courses/igcse/free-resources/#pdfs'],
    ['Tutopiya','Guide to free Cambridge IGCSE note sources by subject code.','https://www.tutopiya.com/blog/igcse-notes/free-cambridge-igcse-notes/'],
    ['CIENotes','Large Cambridge archive directory (papers, mark schemes, notes).','https://www.cienotes.com/cambridge-igcse/'],
  ];
  app.innerHTML='<h2>Resources · রিসোর্স</h2><p class="muted">External links — quality and syllabus year vary; official Cambridge links come first. '
    +'বাইরের লিংক, নিজে যাচাই করে ব্যবহার করো।</p>'
    +links.map(l=>'<div class="card"><h3 style="margin-top:0">'+esc(l[0])+'</h3><p class="muted">'+esc(l[1])+'</p>'
      +'<a class="btn small ghost" href="'+l[2]+'" target="_blank" rel="noopener">Open ↗</a></div>').join('')
    +'<div class="card"><p class="bn">All book/note/Q&amp;A content inside this app is original material written for Bangladeshi Class 9–10 students. '
    +'This app is not official and is not endorsed by Cambridge Assessment International Education. '
    +'Cambridge IGCSE is a registered trademark of Cambridge University Press &amp; Assessment.</p></div>';
}

/* ---------- Router ---------- */
function route(){
  renderNav();
  const h=(location.hash||'#/').replace(/^#\//,'');
  const parts=h.split('/');
  window.scrollTo(0,0);
  if(!S.profile&&parts[0]!=='welcome'){viewOnboarding(false);return;}
  switch(parts[0]){
    case '':viewHome();break;
    case 'welcome':viewOnboarding(false);break;
    case 'settings':viewOnboarding(true);break;
    case 'subjects':viewSubjects();break;
    case 'subject':viewSubject(parts[1]);break;
    case 'guide':viewGuide(parts[1]);break;
    case 'chapter':viewChapter(parts[1],parts[2],parts[3]);break;
    case 'search':viewSearch();break;
    case 'practice':viewPractice(parts[1],parts[2]);break;
    case 'mock':viewMock(parts[1]);break;
    case 'model':viewModel(parts[1],parts[2],parts[3]);break;
    case 'plan':viewPlan();break;
    case 'progress':viewProgress();break;
    case 'resources':viewResources();break;
    default:viewHome();
  }
}
window.addEventListener('hashchange',route);
route();
})();
