'use strict';
/* PMP study app. All study content lives in content.json. */
var C,S,T={},M={},QZ={},BYT={},FL={},STEPS=[],STEP={},stack=[],G=null,IDX=null;
var NB=window.Android||null;
function $(s,r){return(r||document).querySelector(s);}
function each(l,f){return Array.prototype.forEach.call(l,f);}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function pad(n){return(n<10?'0':'')+n;}
function day(d){d=d||new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function dayAdd(s,n){var a=s.split('-');return day(new Date(+a[0],a[1]-1,+a[2]+n));}
function daysTo(s){var a=s.split('-'),b=day().split('-');return Math.round((Date.UTC(+a[0],a[1]-1,+a[2])-Date.UTC(+b[0],b[1]-1,+b[2]))/864e5);}
function nice(s){var a=s.split('-');return new Date(+a[0],a[1]-1,+a[2]).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});}
function plur(n,w){return n+' '+w+(n===1?'':'s');}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
var IC={home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',game:'M7 8h10a5 5 0 015 5v1a4 4 0 01-7 2H9a4 4 0 01-7-2v-1a5 5 0 015-5zM8 11v4M6 13h4M16 12h.01M18 14h.01',tool:'M4 7h10M18 7h2M4 17h2M10 17h10M16 7m-2 0a2 2 0 104 0 2 2 0 10-4 0M8 17m-2 0a2 2 0 104 0 2 2 0 10-4 0',chart:'M5 20V11M12 20V4M19 20v-6',search:'M11 11m-7 0a7 7 0 1014 0 7 7 0 10-14 0M16.500 16.500L21 21',gear:'M4 6h16M4 12h16M4 18h16',back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',ok:'M5 13l4.500 4.500L19 7.500',no:'M6 6l12 12M18 6L6 18',lock:'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3',warn:'M12 4l9 16H3zM12 10v4M12 17h.01',book:'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11',bell:'M6 16v-5a6 6 0 0112 0v5l2 2H4zM10 21h4',undo:'M8 5L4 9l4 4M4 9h10a5 5 0 010 10h-3',out:'M14 5h5v5M19 5l-9 9M17 14v5H5V7h5',card:'M4 7h13v12H4zM8 7V4h12v12h-3',clock:'M12 12m-9 0a9 9 0 1018 0 9 9 0 10-18 0M12 7v5l3 2',pen:'M4 20l1-5L16 4l4 4L9 19z',calc:'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01',info:'M12 12m-9 0a9 9 0 1018 0 9 9 0 10-18 0M12 11v5M12 8h.01',fire:'M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 1-5 1-8z',target:'M12 12m-9 0a9 9 0 1018 0 9 9 0 10-18 0M12 12m-4 0a4 4 0 108 0 4 4 0 10-8 0'};
function ic(n){return'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="'+IC[n]+'"/></svg>';}
function star(on){return'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.100 6.600.9-4.800 4.600 1.200 6.600L12 17.500l-5.900 3.200 1.200-6.600L2.500 9.500l6.600-.9z" fill="'+(on?'#F3A961':'#DFE7E4')+'"/></svg>';}
/* ---------- state ---------- */
var KEY='pmp.state';
function fresh(){return{v:1,field:{scores:{},marks:{},seen:{},page:26},setup:{done:0,books:['pmbok'],exam:'',goal:15,size:0,rem:''},read:{},bookRead:{},done:{},best:{},q:{},xp:0,days:{},tests:{},mocks:{},log:[],cards:{},last:null,rev:{},badge:{},nid:1,shift:{},mix:null};}
function load(){var s=null;try{s=NB?NB.load():localStorage.getItem(KEY);}catch(e){}
 var f=fresh();try{s=s?JSON.parse(s):null;}catch(e){s=null;}
 if(s&&s.v)for(var k in f)if(s[k]!==undefined)f[k]=s[k];return f;}
function save(){var j=JSON.stringify(S);try{if(NB)NB.save(j);else localStorage.setItem(KEY,j);}catch(e){toast('Your progress could not be saved');}}
function xp(n){S.xp+=n;var d=S.days[day()]||(S.days[day()]={x:0,m:0});d.x+=n;save();}
function level(){return Math.floor(Math.sqrt(S.xp/60))+1;}
function lvAt(l){return 60*(l-1)*(l-1);}
function streak(){var n=0,d=day();if(!S.days[d])d=dayAdd(d,-1);while(S.days[d]){n++;d=dayAdd(d,-1);}return n;}
/* ---------- steps ---------- */
function build(){
 C.topics.forEach(function(t){T[t.id]=t;BYT[t.id]=[];});C.flags.forEach(function(f){FL[f.id]=f;});
 C.quiz.forEach(function(q){QZ[q.id]=q;BYT[q.topic].push(q);});
 C.modules.forEach(function(m,i){M[m.id]=m;m.i=i;m.topics.forEach(function(id){T[id].mod=m.id;add({id:'t:'+id,kind:'topic',topic:id,mod:m.id,title:T[id].title});});
  if(m.test)add({id:'x:'+m.id,kind:'test',mod:m.id,title:'Chapter test '+m.test.no+': '+cap(m.test.name)});});
 C.mocks.forEach(function(k){add({id:k.id,kind:'mock',m:k,title:cap(k.text)});});
 function add(s){s.n=STEPS.length;STEPS.push(s);STEP[s.id]=s;}
}
function cap(s){if(/^[A-Z0-9 ,&#:.\-]+$/.test(s))s=s.charAt(0)+s.slice(1).toLowerCase();return s.replace(/take mock exam/i,'Take mock exam').replace(/ & cr\b/i,' & CR');}
function isDone(id){return!!S.done[id];}
function nextStep(){for(var i=0;i<STEPS.length;i++)if(!isDone(STEPS[i].id))return STEPS[i];return null;}
function doneCount(){return STEPS.filter(function(s){return isDone(s.id);}).length;}
function rk(tid,i){return tid+'.'+i;}
function readN(t){var n=0;t.sections.forEach(function(s,i){if(s.small||S.read[rk(t.id,i)])n++;});return n;}
function owns(b){return S.setup.books.indexOf(b)>=0;}
function openParts(id){var s=STEP[id],o=[],t;
 if(s.kind==='topic'){t=T[s.topic];var u=t.sections.length-readN(t);
  if(u)o.push(plur(u,'lesson part')+' not read');if(S.best[t.id]===undefined)o.push('Games not played');
  if(!t.case&&owns(t.ref.book)&&!S.bookRead[t.id])o.push('Book pages not ticked');}
 if(s.kind==='test'){var k=M[s.mod].topics.filter(function(x){return!isDone('t:'+x);}).length;if(k)o.push(plur(k,'topic')+' in this module still open');if(!S.tests[s.id])o.push('Score not saved');}
 if(s.kind==='mock'){if(s.m.kind==='take'){if(S.mocks[s.m.cycle]===undefined)o.push('Score not saved');if(s.m.cycle===1){var m=STEPS.filter(function(x){return x.kind!=='mock'&&!isDone(x.id);}).length;if(m)o.push(plur(m,'study step')+' still open');}}
  if(s.m.kind==='assess'||s.m.kind==='plan'){var w=S.log.filter(function(l){return l.cycle===s.m.cycle;}),bad=s.m.kind==='assess'?!w.length:w.some(function(l){return!l.why||!l.act;})||!w.length;if(bad)o.push(s.m.kind==='assess'?'No mistakes logged for mock '+s.m.cycle:'Root cause or action missing in the mistake log');}
  if(s.m.kind==='apply'){var a=S.log.filter(function(l){return l.cycle===s.m.cycle&&!l.fixed;}).length;if(a)o.push(plur(a,'mistake')+' not marked fixed');}
  if(s.m.kind==='revise'){var r=S.rev[s.m.cycle]||{};var nr=Object.keys(r).filter(function(x){return r[x];}).length;if(nr<revN())o.push(nr+' of '+revN()+' revision topics ticked');}}
 return o;}
function revN(){return Math.ceil(C.topics.length*.3);}
/* returns null, or {hard:bool,text} */
function lock(id){var s=STEP[id];if(s.kind!=='mock')return null;
 var p=STEPS[s.n-1];
 if(p.kind==='mock'&&!isDone(p.id))return{hard:1,text:'Finish “'+p.title+'” first. The five steps after a mock exam only work in order.'};
 if(p.kind==='mock'&&p.m.kind==='rest'&&S.done[p.id].d===day())return{hard:0,text:'Today is your day off. This step opens tomorrow.'};
 return null;}
/* ---------- shell ---------- */
function draw(h,o){o=o||{};var a=$('#app');a.innerHTML='<div class="wrap'+(o.nav?'':' nonav')+' pop">'+h+'</div>'+(o.nav?nav(o.nav):'');window.scrollTo(0,o.y||0);}
function nav(k){return'<nav class="nav"><div>'+[['home','home','Quest'],['play','game','Play'],['tools','tool','Tools'],['me','chart','Progress']].map(function(x){return'<button data-go="'+x[0]+'" class="'+(k===x[0]?'on':'')+'"'+(k===x[0]?' aria-current="page"':'')+'>'+ic(x[1])+x[2]+'</button>';}).join('')+'</div></nav>';}
function head(t,sub){return'<div class="top"><button class="ib" data-back aria-label="Back">'+ic('back')+'</button><div class="t"><h2>'+esc(t)+'</h2>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</div></div>';}
function tabHead(t){return'<div class="top"><div class="t" style="padding-left:0"><h1>'+t+'</h1></div><button class="ib" data-go="search" aria-label="Search">'+ic('search')+'</button><button class="ib" data-go="settings" aria-label="Settings">'+ic('gear')+'</button></div>';}
function btn(t,go,c,x){return'<button class="btn '+(c||'')+'" '+(go?'data-go="'+go+'"':'')+' '+(x||'')+'>'+t+'</button>';}
var TABS={home:1,course:1,play:1,tools:1,me:1};
function go(r,rep){stopClock();$('#toast').innerHTML='';var cur=stack[stack.length-1];if(cur)cur.y=window.pageYOffset;
 if(TABS[r])stack=r==='home'?[]:[{r:'home',y:0}];else if(rep)stack.pop();
 stack.push({r:r,y:0});show();}
function show(){closeSheet();var c=stack[stack.length-1],p=c.r.split('|');V[p[0]].apply(null,p.slice(1));if(c.y)window.scrollTo(0,c.y);}
function back(){if($('#layer').innerHTML){closeSheet();return true;}
 if(stack.length&&stack[stack.length-1].r==='setup')return setupBack();
 if(stack.length>1){stopClock();stack.pop();show();return true;}return false;}
window.pmpBack=function(){return back()?'1':'0';};
function toast(t){var e=$('#toast');e.innerHTML='<span>'+esc(t)+'</span>';clearTimeout(toast.t);toast.t=setTimeout(function(){e.innerHTML='';},2600);}
var sheetFn={};
function sheet(h,fns){sheetFn=fns||{};$('#layer').innerHTML='<div class="bg"><div class="sheet pop" role="dialog" aria-modal="true">'+h+'</div></div>';var b=$('#layer button');if(b)b.focus();}
function closeSheet(){$('#layer').innerHTML='';}
function ask(t,p,yes,fn,no,warn){sheet((warn?'<div class="warn" style="margin-bottom:12px">'+ic('warn')+'<div><b>'+esc(t)+'</b></div></div>':'<h2>'+esc(t)+'</h2>')+p+'<button class="btn" data-s="y">'+yes+'</button><button class="btn sec" data-s="n">'+(no||'Cancel')+'</button>',{y:function(){closeSheet();fn();},n:closeSheet});}
function openUrl(u){if(NB)NB.open(u);else window.open(u,'_blank');}
document.addEventListener('click',function(e){var b=e.target.closest?e.target.closest('button,[data-url]'):null;if(!b||b.disabled)return;var d=b.dataset;
 if(e.target.className==='bg')return closeSheet();
 if(d.s){var f=sheetFn[d.s];if(f)f(b);return;}
 if(d.url){e.preventDefault();return openUrl(d.url);}
 if(d.back!==undefined)return back();
 if(d.go)return go(d.go,d.rep!==undefined);
 if(d.a&&A[d.a])return A[d.a](d.v,b);});
document.addEventListener('click',function(e){if(e.target.className==='bg')closeSheet();});
/* ---------- references ---------- */
function bookName(b){if(b==='case')return'Practice case written for this app';for(var i=0;i<C.books.length;i++)if(C.books[i].id===b)return C.books[i].name;return b==='gantt'?'Gantt Scholar blog':b;}
function refT(r){var s=bookName(r.book);if(r.book==='pmbok')s+=r.part==='S'?', The Standard':', the Guide part';
 if(r.page)s+=', '+(r.end?'pp. '+r.page+'–'+r.end:'p. '+r.page);if(r.pdf)s+=' (PDF page '+r.pdf+')';return s;}
function srcT(s,p){return s==='S'||s==='G'?'PMBOK 8 '+(s==='S'?'Standard':'Guide')+', p. '+p+' (PDF '+(p+(s==='S'?23:105))+')':s==='A'?'Agile Practice Guide, p. '+p:s==='W'?'Scrum Guide 2020':s==='E'?'written for this app from the PMP Exam Content Outline 2026, '+p:'Practice case written for this app';}
function qRef(q){if(q.src)return(q.src==='E'?'Source: question ':'Source: ')+srcT(q.src,q.p);return'Source: your notes, row '+q.r;}
function fRef(f){return f.src==='W'?f.name:'PMBOK 8 '+(f.src==='S'?'Standard':'Guide')+', p. '+f.p+' (PDF '+(f.p+(f.src==='S'?23:105))+')';}
/* ---------- the reader's own copy of a book ---------- */
function bookN(b){if(b==='pmbok')return 401;try{return NB&&NB.bookPages?NB.bookPages(b)||0:0;}catch(e){return 0;}}
function srcPage(x){return x.src==='S'?['pmbok',x.p+23]:x.src==='G'?['pmbok',x.p+105]:x.src==='A'&&x.p?['apg',x.p]:null;}
function refPage(r){return r.pdf?[r.book,r.pdf]:r.page&&r.book!=='gantt'&&r.book!=='case'?[r.book,r.page]:null;}
function bookBtn(z,label,tid){if(!z)return'';return bookN(z[0])?'<button class="btn sec" data-go="book|'+z[0]+'|'+z[1]+(tid?'|'+tid:'')+'">'+ic('book')+label+'</button>':NB&&NB.pickBook&&tid?'<button class="btn sec" data-a="addbook" data-v="'+z[0]+'">'+ic('book')+'Add my copy of the book</button><p class="mut" style="margin-top:8px">Choose the PDF once. After that, this page opens inside the app.</p>':'';}
function bookLink(z){return z&&bookN(z[0])?'<button class="lk" data-go="book|'+z[0]+'|'+z[1]+'">'+ic('book')+'Open this page in my book</button>':'';}
/* ---------- screens ---------- */
var V={},A={};
V.course=function(){
 var n=nextStep(),dc=doneCount(),h=tabHead('Your PMP journey'),t,i;
 var td=S.days[day()]||{x:0};
 h+='<div class="strip"><div><b>'+streak()+'</b><span>day streak</span></div><div><b>'+level()+'</b><span>level</span></div><div><b>'+Math.min(td.x,999)+' / '+goalXp()+'</b><span>points today</span></div></div>';
 if(n){var l=lock(n.id),sub='',cta='Start',art,lab='Next step';
  if(n.kind==='topic'){t=T[n.topic];i=readN(t);art=ART.mod(M[n.mod].i);lab=M[n.mod].name;
   sub=i===0?plur(t.sections.length,'short part')+', then games':i<t.sections.length?i+' of '+t.sections.length+' parts read':S.best[t.id]===undefined?'All parts read. Now play the games.':'Ready to mark as done';
   cta=i===0?'Start':i<t.sections.length?'Continue':S.best[t.id]===undefined?'Play the games':'Open';}
  else if(n.kind==='test'){art=ART.mod(M[n.mod].i);lab=M[n.mod].name;sub=M[n.mod].test.questions+' questions on the Gantt Scholar website';cta='Open';}
  else{art=ART.draw(n.m.kind==='rest'?'rest':'trophy');lab='Mock exam round '+n.m.cycle+' of 5';sub=l?l.text:mockSub(n.m);cta='Open';}
  h+='<div class="card next">'+art+'<div class="lab">Next step: '+esc(lab)+'</div><h1>'+esc(n.title)+'</h1><p class="mut">'+esc(sub)+'</p>'+btn(cta,n.kind==='topic'&&cta==='Continue'?'read|'+t.id+'|'+firstOpen(t):n.kind==='topic'&&cta==='Play the games'?'intro|'+t.id:'step|'+n.id)+'</div>';
 }else h+='<div class="card next">'+ART.draw('trophy')+'<h1>Every step is done</h1><p class="mut">Check your mock average before you book.</p>'+btn('Check my readiness','ready')+'</div>';
 if(S.last&&T[S.last.t]&&(!n||n.topic!==S.last.t)&&readN(T[S.last.t])<T[S.last.t].sections.length)h+='<div class="card flat"><button class="row" data-go="read|'+S.last.t+'|'+S.last.i+'"><span class="dot">'+ic('book')+'</span><span class="x"><b>Continue where you left off</b><span>'+esc(T[S.last.t].title)+', part '+(+S.last.i+1)+'</span></span>'+ic('next')+'</button></div>';
 var op=pending();if(op.length)h+='<div class="note"><h3>'+plur(op.length,'reminder')+'</h3><p>You marked '+(op.length===1?'a step':'steps')+' as done with parts still open.</p>'+btn('See what is open','rem','sec')+'</div>';
 h+=pace(n);
 h+='<div class="card flat"><h3>'+dc+' of '+STEPS.length+' steps done</h3><div class="bar"><i style="width:'+(dc/STEPS.length*100)+'%"></i></div></div>';
 h+='<h2 class="sect">Coming up</h2>';
 C.modules.forEach(function(m){var ss=STEPS.filter(function(s){return s.mod===m.id&&!isDone(s.id);});if(!ss.length)return;
  var all=STEPS.filter(function(s){return s.mod===m.id;}).length,cur=n&&n.mod===m.id;
  h+='<details'+(cur?' open':'')+'><summary><span class="dot">'+(m.i+1)+'</span><span class="x"><b>'+esc(m.name)+'</b><span>'+(all-ss.length)+' of '+all+' done</span></span><span class="chev">'+ic('next')+'</span></summary>'+ss.map(row).join('')+(m.test||m.new?'':'<p class="mut" style="padding:10px 0 16px;border-top:1px solid var(--line)">Your plan has no chapter test for this module. <button data-go="intro|mod|'+m.id+'" style="color:var(--main-d);font-weight:700;min-height:44px">Use the module challenge instead</button></p>')+'</details>';});
 for(i=1;i<=5;i++){var ms=STEPS.filter(function(s){return s.kind==='mock'&&s.m.cycle===i&&!isDone(s.id);});if(ms.length)h+='<details'+(n&&n.kind==='mock'&&n.m.cycle===i?' open':'')+'><summary><span class="dot">'+ic('target')+'</span><span class="x"><b>Mock exam round '+i+'</b><span>'+(6-ms.length)+' of 6 done</span></span><span class="chev">'+ic('next')+'</span></summary>'+ms.map(row).join('')+'</details>';}
 var dn=STEPS.filter(function(s){return isDone(s.id);}).sort(function(a,b){return S.done[b.id].t-S.done[a.id].t;});
 h+='<h2 class="sect">Completed</h2>'+(dn.length?'<details><summary><span class="dot done">'+ic('ok')+'</span><span class="x"><b>'+plur(dn.length,'step')+' finished</b><span>Open again or undo</span></span><span class="chev">'+ic('next')+'</span></summary>'+dn.map(function(s){return'<div class="row"><button class="x" data-go="step|'+s.id+'" style="min-height:48px;padding-left:0"><b>'+esc(s.title)+'</b><span>'+nice(S.done[s.id].d)+(S.done[s.id].o&&openParts(s.id).length?', parts still open':'')+'</span></button><button class="ib" data-a="undo" data-v="'+s.id+'" aria-label="Undo '+esc(s.title)+'">'+ic('undo')+'</button></div>';}).join('')+'</details>':'<p class="mut">Finished steps move here. You can open or undo them at any time.</p>');
 draw(h,{nav:'home'});};
function row(s){var l=lock(s.id),t=s.topic&&T[s.topic],sub=t?(readN(t)?readN(t)+' of '+t.sections.length+' parts read':plur(t.sections.length,'part')):s.kind==='test'?M[s.mod].test.questions+' questions':mockSub(s.m);
 return'<button class="row" data-go="step|'+s.id+'">'+(l||!t?'<span class="dot">'+ic(l?'lock':s.kind==='test'?'pen':s.m.kind==='rest'?'clock':'target')+'</span>':FIG.icon(s.title))+'<span class="x"><b>'+esc(s.title)+'</b><span>'+esc(sub)+'</span></span>'+ic('next')+'</button>';}
function mockSub(m){return{take:'Full practice exam on the website',assess:'Use the mistake log',plan:'Write a cause and an action for each mistake',rest:'No study today',apply:'Work through your action plan',revise:'Pick '+revN()+' of '+C.topics.length+' topics'}[m.kind];}
function goalXp(){return S.setup.goal*4;}
function firstOpen(t){for(var i=0;i<t.sections.length;i++)if(!t.sections[i].small&&!S.read[rk(t.id,i)])return i;return 0;}
function pending(){return STEPS.filter(function(s){return isDone(s.id)&&S.done[s.id].o&&openParts(s.id).length;});}
function pace(n){if(!S.setup.exam||!n)return'';var d=daysTo(S.setup.exam),left=STEPS.length-doneCount(),ml=STEPS.filter(function(s){return s.kind==='mock'&&s.m.kind==='take'&&!isDone(s.id);}).length,sl=left-STEPS.filter(function(s){return s.kind==='mock'&&!isDone(s.id);}).length;
 if(d<0)return'<div class="note"><h3>Your exam date has passed</h3><p>Set a new date to get a fresh pace.</p>'+btn('Change the date','settings','sec')+'</div>';
 var min=ml*3;
 if(d<min)return'<div class="warn">'+ic('warn')+'<div><b>The plan does not fit before your exam</b><p>You have '+plur(d,'day')+'. The mock rounds still open need about '+min+' days with their days off.</p><button data-go="settings" style="font-weight:700;min-height:44px;text-decoration:underline">Change the date</button></div></div>';
 var sd=Math.max(1,d-min),p=Math.ceil(sl/sd);
 return'<div class="card flat"><h3>'+plur(d,'day')+' to your exam</h3><p class="mut">'+(sl?'Aim for '+plur(p,'study step')+' a day. That leaves about '+min+' days for mock exams.':'All study steps are done. Use the time for mock exams.')+'</p></div>';}
V.step=function(id){var s=STEP[id];if(s.kind==='topic')return V.topic(s.topic);if(s.kind==='test')return V.test(id);V.mock(id);};
function doneBox(id){if(isDone(id))return'<div class="card flat"><h3>Done on '+nice(S.done[id].d)+'</h3>'+(S.done[id].o&&openParts(id).length?'<p class="mut">Still open: '+esc(openParts(id).join('; '))+'</p>':'')+'<button class="btn sec" data-a="undo" data-v="'+id+'">Undo</button>'+nextBtn()+'</div>';return'<button class="btn" data-a="done" data-v="'+id+'">Mark as done</button>';}
function nextBtn(c){var n=nextStep();return n?btn('Next step','step|'+n.id,c):btn('Check my readiness','ready',c);}
A.done=function(id){var l=lock(id);if(l&&l.hard)return toast(l.text);var o=openParts(id);
 if(o.length)return ask('Some parts are still open','<ul style="margin:0;padding-left:22px">'+o.map(function(x){return'<li>'+esc(x)+'</li>';}).join('')+'</ul><p class="mut" style="margin-top:10px">You can mark it as done. The app will keep a reminder for you.</p>','Mark as done and remind me',function(){finish(id,1);},'Go back',1);
 finish(id,0);};
function finish(id,o){setTimeout(function(){party(36);},60);S.done[id]={t:Date.now(),d:day(),o:o};xp(20);badges();var s=STEP[id],n=nextStep(),mod=s.mod&&STEPS.every(function(x){return x.mod!==s.mod||isDone(x.id);});
 show();sheet('<div class="ctr">'+(s.mod?ART.mod(M[s.mod].i):ART.draw(s.m.kind==='rest'?'rest':'trophy'))+'<h2>'+(mod?'Module finished: '+esc(M[s.mod].name):'Step done')+'</h2><p class="mut">20 points added. '+doneCount()+' of '+STEPS.length+' steps finished.</p></div>'+(n?'<button class="btn" data-s="n">Next step</button><p class="mut ctr" style="margin-top:8px">'+esc(n.title)+'</p>':'<button class="btn" data-s="r">Check my readiness</button>')+'<button class="btn txt" data-s="c">Stay here</button>',{n:function(){stack=[{r:'home',y:0}];go('step|'+n.id);},r:function(){go('ready');},c:closeSheet});}
A.undo=function(id){ask('Undo this step?','<p>“'+esc(STEP[id].title)+'” goes back to your journey. Your scores and reading marks stay.</p>','Undo step',function(){delete S.done[id];save();show();toast('Step moved back');});};
function badges(){C.modules.forEach(function(m){if(!S.badge[m.id]&&STEPS.every(function(x){return x.mod!==m.id||isDone(x.id);}))S.badge[m.id]=day();});save();}
/* topic */
V.topic=function(id){var t=T[id],rn=readN(t),m=M[t.mod],h=head(t.title,m.name),b=S.best[id];
 h+='<div class="card next">'+ART.mod(m.i)+'<h3>'+rn+' of '+t.sections.length+' parts read</h3><div class="bar"><i style="width:'+rn/t.sections.length*100+'%"></i></div>'+(rn<t.sections.length?btn(rn?'Continue reading':'Start reading','read|'+id+'|'+firstOpen(t)):btn('Play the games','intro|'+id))+(rn<t.sections.length?btn('Play the games','intro|'+id,'sec'):btn('Read again','read|'+id+'|0','sec'))+'<p class="mut ctr" style="margin-top:10px">'+(b===undefined?'No game score yet':'Best score '+b+'%')+'</p></div>';
 
 var w=t.ref;if(!t.case){h+='<div class="card flat"><h3>Read the source</h3><p>'+esc(refT(w))+'</p>';
 if(w.bookBlank)h+='<p class="mut">Your plan leaves the book name blank here. The page numbers match PMBOK 8.</p>';
 if(w.url)h+='<button class="btn sec" data-url="'+esc(w.url)+'">Open the web page</button>';
 else if(owns(w.book))h+=bookBtn(refPage(w),'Read page '+(refPage(w)||[])[1]+' here',id)+'<button class="chk'+(S.bookRead[id]?' on':'')+'" data-a="bookread" data-v="'+id+'" aria-pressed="'+!!S.bookRead[id]+'"><span class="bx">'+ic('ok')+'</span><span>I read these pages in the book</span></button>';
 else h+='<p class="mut">You said you do not have this book. The notes and the checks below cover the topic.</p>'+bookBtn(refPage(w),'Read it here',id);
 h+='</div>';}if(!t.new)h+='<div class="card flat"><h3>'+(t.facts.length&&t.facts.every(function(f){return f.src==='W';})?'Web check':'Book check')+'</h3>'+(t.facts.length?t.facts.map(function(f){return'<div style="margin-top:12px"><p>'+esc(f.t)+'</p>'+(f.src==='W'?'<button class="ref" data-url="'+esc(f.url)+'" style="text-decoration:underline;min-height:44px;margin:0">'+esc(f.name)+'</button>':'<p class="ref" style="margin-top:2px">'+esc(fRef(f))+'</p>'+bookLink(srcPage(f)))+'</div>';}).join(''):'<p class="mut">[Blank] No public source was found to check these notes against.</p>')+'</div>';
 if(C.register.topic===id)h+='<div class="card flat"><h3>Example: a stakeholder register</h3><p class="mut">Twelve sample stakeholders from the picture in your workbook.</p>'+btn('Open the example','register','sec')+'</div>';
 h+='<h2 class="sect">Lesson parts</h2><div class="card flat">'+t.sections.map(function(s,i){var r=S.read[rk(id,i)];return'<button class="row" data-go="read|'+id+'|'+i+'">'+FIG.icon(s.title,r)+'<span class="x"><b>'+esc(s.title)+'</b><span>'+(r?'Read':s.pic?'Has a picture':'Part '+(i+1))+'</span></span>'+ic('next')+'</button>';}).join('')+'</div>'+doneBox('t:'+id);
 draw(h);};
A.bookread=function(id,b){if(S.bookRead[id])delete S.bookRead[id];else{S.bookRead[id]=1;xp(5);}save();b.classList.toggle('on');b.setAttribute('aria-pressed',!!S.bookRead[id]);};
V.register=function(){var r=C.register;draw(head('Stakeholder register','Example')+r.rows.map(function(x){return'<div class="card flat"><h3>'+esc(x[0])+'</h3><div class="tb" style="margin-bottom:0"><div class="r">'+r.head.slice(1).map(function(k,i){return'<div><span>'+esc(k)+'</span><span>'+(x[i+1]?esc(x[i+1]):'[Blank in the source]')+'</span></div>';}).join('')+'</div></div></div>';}).join('')+'<p class="ref">Source: '+esc(r.ref)+'</p>');};
/* reader */
var HL='';
V.read=function(id,i,hl){i=+i;HL=hl?decodeURIComponent(hl):'';var t=T[id],s=t.sections[i],n=t.sections.length;S.last={t:id,i:i};save();
 var h=head(t.title,'Part '+(i+1)+' of '+n)+'<div class="pg" aria-hidden="true">'+t.sections.map(function(_,k){return'<i class="'+(k===i?'cur':S.read[rk(id,k)]?'on':'')+'"></i>';}).join('')+'</div>';
 
 h+='<div class="card'+(s.small?' small':'')+'"><div class="hd">'+FIG.icon(s.title)+'<h1>'+hi(s.title)+'</h1></div>'+(s.pic?FIG.draw(s.pic):'')+(s.small?'<p class="mut">Optional. Your original wording, kept for comparison. Learn the lessons before this one, because they follow PMBOK 8.</p>':'')+s.items.map(item).join('')+'<p class="ref">'+(s.src?(s.src==='E'?'This lesson was ':'Source: ')+esc(srcT(s.src,s.p))+(s.src==='E'?'. Read more: '+esc(refT(t.ref)):''):(s.small?'Your earlier notes, kept for comparison':'Source: your notes, from row '+s.r)+'. Topic pages: '+esc(refT(t.ref)))+(s.fixed&&!s.src?'. Corrected with '+esc(srcT.apply(null,s.items.filter(function(z){return z.src;}).map(function(z){return[z.src,z.p];})[0]))+'.':'')+'</p>'+bookLink(s.src?srcPage(s):refPage(t.ref))+'</div>';
 h+='<button class="btn" data-a="got" data-v="'+id+'|'+i+'">'+(i+1<n?'Got it, next part':'Got it, finish reading')+'</button>'+(i?btn('Previous part','read|'+id+'|'+(i-1),'txt','data-rep'):'');
 draw(h);};
A.got=function(v){var p=v.split('|'),t=T[p[0]],i=+p[1],k=rk(p[0],i);if(!S.read[k]){S.read[k]=1;xp(2);}
 if(i+1<t.sections.length)return go('read|'+p[0]+'|'+(i+1),1);
 S.last=null;save();stack.pop();if(!stack.length||stack[stack.length-1].r.indexOf(p[0])<0)stack.push({r:'topic|'+p[0],y:0});
 stack[stack.length-1].y=0;show();sheet('<div class="ctr">'+ART.mod(M[t.mod].i)+'<h2>Reading finished</h2><p class="mut">'+(readN(t)<t.sections.length?plur(t.sections.length-readN(t),'part')+' still unread. You can come back to them.':'Now see how much stuck.')+'</p></div><button class="btn" data-s="g">Play the games</button><button class="btn txt" data-s="c">Later</button>',{g:function(){go('intro|'+p[0]);},c:closeSheet});};
function nrm(s){return s.toLowerCase().replace(/[\u2010-\u2015]/g,'-').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"');}
function hi(s){if(!HL)return esc(s);var a=nrm(s),q=nrm(HL),o='',p=0,k;if(!q||a.length!==s.length)return esc(s);while((k=a.indexOf(q,p))>=0){o+=esc(s.slice(p,k))+'<mark>'+esc(s.slice(k,k+q.length))+'</mark>';p=k+q.length;}return o+esc(s.slice(p));}
function item(x){switch(x.k){
 case'table':return table(x);
 case'flow':return'<ol class="flow">'+x.steps.map(function(s,i){return'<li>'+(s[2]?'<em>'+esc(s[2])+'</em>':'')+hi(s[1])+'</li>';}).join('')+'</ol>';
 case'diagram':return'<pre>'+esc(x.lines.join('\n'))+'</pre>';
 case'yes':case'no':return'<div class="it '+x.k+'">'+ic(x.k==='yes'?'ok':'no')+hi(x.t)+'</div>';
 case'verdict':return'<div class="it verdict'+(x.ok?' ok':'')+'">'+hi(x.t)+'<b>'+esc(x.v?(/^wrong$/i.test(x.v)?'Wrong':x.v):x.ok?'Right':'Trap')+'</b></div>';
 case'old':return'<div class="old"><b>Your earlier note</b>'+'<span>'+esc(x.t.replace(/📌 ?/g,'').split('\n').join(' / '))+'</span>'+'</div>';
 case'oldh':return'<h3 style="margin-top:18px">'+hi(x.t)+'</h3>';
 case'q':return'<div class="it q">'+hi(x.t)+'</div>';
 case'flow1':return'<div class="it key">'+hi(x.t)+'</div>';
 default:return'<div class="it '+x.k+'">'+hi(x.t)+'</div>';}}
function table(x){return'<div class="tb">'+x.rows.map(function(r){var c=r.slice(1);if(c.length===1)return'<div class="r">'+hi(c[0])+'</div>';return'<div class="r"><b>'+hi(c[0])+'</b>'+(c.length===2&&x.head.length===2?hi(c[1]):c.slice(1).map(function(v,i){return'<div><span>'+esc(x.head[i+1]||'')+'</span><span>'+hi(v)+'</span></div>';}).join(''))+'</div>';}).join('')+(x.rows.length?'':'<div class="r">'+hi(x.head.join(' | '))+'</div>')+'</div>';}
/* chapter test */
V.test=function(id){var s=STEP[id],m=M[s.mod],x=S.tests[id],open=m.topics.filter(function(t){return!isDone('t:'+t);});
 var h=head(s.title,m.name);if(open.length&&!isDone(id))h+='<div class="note"><h3>'+plur(open.length,'topic')+' still open</h3><p>Finish the module first if you want a fair score.</p></div>';
 h+='<div class="card next">'+ART.mod(m.i)+'<h3>'+m.test.questions+' questions on the web</h3><p class="mut">This test needs the internet. All tests share one page, so pick “'+esc(cap(m.test.name))+'” there.</p><button class="btn" data-url="'+esc(m.test.url)+'">Open the test page</button>'+btn('Warm up with the module challenge','intro|mod|'+m.id,'sec')+'</div>';
 h+='<div class="card flat"><h3>Save your score</h3><label class="field">Correct answers out of '+m.test.questions+'<input id="sc" type="number" inputmode="numeric" min="0" max="'+m.test.questions+'" value="'+(x?x.s:'')+'"></label><button class="btn sec" data-a="savetest" data-v="'+id+'">Save score</button>'+(x?'<p class="mut" style="margin-top:10px">Saved: '+x.s+' of '+m.test.questions+' ('+Math.round(x.s/m.test.questions*100)+'%)</p>':'')+'</div><p class="ref">Source: plan sheet, row '+m.test.row+'</p>'+doneBox(id);draw(h);};
A.savetest=function(id){var n=M[STEP[id].mod].test.questions,v=$('#sc').value,k=Number(v);if(v===''||k<0||k>n||k%1)return toast('Enter a whole number from 0 to '+n);S.tests[id]={s:k,d:day()};xp(10);show();toast('Score saved');};
/* mock steps */
V.mock=function(id){var s=STEP[id],m=s.m,l=lock(id),h=head(s.title,'Mock exam round '+m.cycle+' of 5');
 if(l&&!isDone(id)){h+='<div class="warn">'+ic('lock')+'<div><b>'+(l.hard?'Not open yet':'Opens tomorrow')+'</b><p>'+esc(l.text)+'</p></div></div>';
  if(l.hard)return draw(h+'<div class="card next">'+ART.draw('trophy')+'</div>'+nextBtn()+'<p class="ref">Source: plan sheet, row '+m.row+'</p>');
  if(!V.mock.skip)return draw(h+'<div class="card next">'+ART.draw('rest')+'<p class="ctr">A rested mind learns faster from its mistakes.</p></div><button class="btn sec" data-a="skiprest" data-v="'+id+'">Open it today anyway</button>');}
 V.mock.skip=0;
 h+='<div class="card next">'+ART.draw(m.kind==='rest'?'rest':m.kind==='take'?'trophy':'path');
 if(m.kind==='take')h+='<h3>Take the full exam in one sitting</h3><p class="mut">It is on the Gantt Scholar website, so you need the internet.</p><button class="btn" data-url="'+esc(C.mockUrl)+'">Open the mock exam</button></div><div class="card flat"><label class="field" style="margin-top:0">Your score in percent<input id="sc" type="number" inputmode="numeric" min="0" max="100" value="'+(S.mocks[m.cycle]===undefined?'':S.mocks[m.cycle])+'"></label><button class="btn sec" data-a="savemock" data-v="'+m.cycle+'">Save score</button>'+(S.mocks[m.cycle]!==undefined?btn('See my readiness','ready','txt'):'')+'</div>';
 else if(m.kind==='assess')h+='<h3>Log every wrong answer</h3><p class="mut">One entry per mistake: the topic, and what went wrong.</p>'+btn('Open the mistake log','log|'+m.cycle)+'</div>';
 else if(m.kind==='plan')h+='<h3>Find the cause, then choose an action</h3><p class="mut">Open each mistake and fill in both boxes.</p>'+btn('Open the mistake log','log|'+m.cycle)+'</div>';
 else if(m.kind==='rest')h+='<h3>No study today</h3><p class="mut">Mark this as done tonight. The next step opens tomorrow.</p></div>';
 else if(m.kind==='apply')h+='<h3>Do the actions you wrote</h3><p class="mut">Tick each mistake as fixed when you understand it.</p>'+btn('Open the mistake log','log|'+m.cycle)+'</div>';
 else{h+='<h3>Revise '+revN()+' of '+C.topics.length+' topics</h3><p class="mut">That is 30%. Your weakest game scores are listed first.</p></div>';
  var r=S.rev[m.cycle]||{},ls=C.topics.slice().sort(function(a,b){return(S.best[a.id]===undefined?-1:S.best[a.id])-(S.best[b.id]===undefined?-1:S.best[b.id])||STEP['t:'+a.id].n-STEP['t:'+b.id].n;}),c=ls.filter(function(t){return r[t.id];}).length;
  h+='<div class="card flat"><h3 id="rc">'+c+' of '+revN()+' ticked</h3>'+ls.map(function(t){return'<div style="display:flex;align-items:center"><button class="chk'+(r[t.id]?' on':'')+'" data-a="rev" data-v="'+m.cycle+'|'+t.id+'" aria-pressed="'+!!r[t.id]+'"><span class="bx">'+ic('ok')+'</span><span>'+esc(t.title)+'<small>'+(S.best[t.id]===undefined?'Not played yet':'Best score '+S.best[t.id]+'%')+'</small></span></button><button class="ib" data-go="topic|'+t.id+'" aria-label="Open '+esc(t.title)+'" style="margin-top:10px">'+ic('next')+'</button></div>';}).join('')+'</div>';}
 draw(h+doneBox(id)+'<p class="ref">Source: plan sheet, row '+m.row+'</p>');};
A.skiprest=function(id){ask('Skip the day off?','<p>Your plan puts a rest day here on purpose. You can still open the step.</p>','Open the step',function(){V.mock.skip=1;show();},'Keep my day off',1);};
A.savemock=function(c){var v=$('#sc').value,k=Number(v);if(v===''||!(k>=0&&k<=100))return toast('Enter a number from 0 to 100');S.mocks[c]=k;xp(30);show();toast('Score saved');};
A.rev=function(v,b){var p=v.split('|'),r=S.rev[p[0]]||(S.rev[p[0]]={});r[p[1]]=!r[p[1]];save();b.classList.toggle('on');b.setAttribute('aria-pressed',r[p[1]]);$('#rc').textContent=Object.keys(r).filter(function(x){return r[x];}).length+' of '+revN()+' ticked';};
/* ---------- play ---------- */
V.play=function(){var h=tabHead('Play'),due=dueQ().length;
 h+='<div class="card next">'+ART.draw('path')+'<h1>Quick mix</h1><p class="mut">Ten questions from topics you have opened.'+(due?' '+plur(due,'missed question')+' waiting for another try.':'')+'</p>'+btn('Play','game|mix')+'</div>';
 h+='<div class="card flat">'+[['exam','target','Exam mix','20 questions in approximate exam shares'+(S.mix?'. Last score '+S.mix.p+'%':'')],['pics','chart','Picture round','Read charts, as in the 2026 exam'+(S.best.pics===undefined?'':'. Best '+S.best.pics+'%')]].map(function(x){return'<button class="row" data-go="game|'+x[0]+'">'+FIG.icon(x[1])+'<span class="x"><b>'+x[2]+'</b><span>'+x[3]+'</span></span>'+ic('next')+'</button>';}).join('')+'</div>';
 h+='<h2 class="sect">Module challenges</h2><div class="card flat">'+C.modules.map(function(m){var b=S.best[m.id];return'<button class="row" data-go="intro|mod|'+m.id+'"><span class="dot">'+(m.i+1)+'</span><span class="x"><b>'+esc(m.name)+'</b><span>'+(b===undefined?'Not played yet':'Best score '+b+'%')+'</span></span>'+ic('next')+'</button>';}).join('')+'</div>';
 h+='<h2 class="sect">Single topics</h2>'+C.modules.map(function(m){return'<details><summary><span class="dot">'+(m.i+1)+'</span><span class="x"><b>'+esc(m.name)+'</b><span>'+plur(m.topics.length,'topic')+'</span></span><span class="chev">'+ic('next')+'</span></summary>'+m.topics.map(function(id){var b=S.best[id];return'<button class="row" data-go="intro|'+id+'"><span class="x" style="padding-left:0"><b>'+esc(T[id].title)+'</b><span>'+(b===undefined?'Not played yet':'Best score '+b+'%')+'</span></span>'+ic('next')+'</button>';}).join('')+'</details>';}).join('');
 draw(h,{nav:'play'});};
function pool(k,m){if(k==='mod')return[].concat.apply([],M[m].topics.map(function(t){return BYT[t];}));if(k==='mix'){var o=C.topics.filter(function(t){return readN(t)>0||S.best[t.id]!==undefined;});if(!o.length)o=[C.topics[0]];return[].concat.apply([],o.map(function(t){return BYT[t.id];}));}return BYT[k];}
function dueQ(){return C.quiz.filter(function(q){return S.q[q.id]&&!S.q[q.id].k;});}
V.intro=function(k,m){var ps=pool(k,m),ty={},t=k==='mod'?null:T[k];ps.forEach(function(q){ty[q.type]=1;});
 var L={mcq:['pen','Pick the answer','Tap the best option'],sort:['ok','Right or trap','Is it good PMP thinking?'],match:['card','Match pairs','Tap one on each side'],order:['next','Put in order','Tap the steps in order'],recall:['info','Say it, then check','Mark your own answer']};
 draw(head(t?t.title:M[m].name,t?'Games':'Module challenge')+'<div class="card next">'+ART.mod(M[t?t.mod:m].i)+'<h1>'+plur(Math.min(t?10:15,ps.length),'round')+'</h1><p class="mut">Earn 5 points for each correct answer, and 2 more when you get three in a row.</p>'+btn('Play','game|'+(t?k:'mod|'+m),'','data-rep')+'</div><div class="card flat">'+['mcq','sort','match','order','recall'].filter(function(x){return ty[x];}).map(function(x){return'<div class="row"><span class="dot">'+ic(L[x][0])+'</span><span class="x"><b>'+L[x][1]+'</b><span>'+L[x][2]+'</span></span></div>';}).join('')+'</div>'+(t&&t.case?'<p class="mut">Read the case, then answer four linked questions. These cases were written for this app. They are not real exam questions.</p>':''));};
function start(k,m,qs){G={k:k,m:m,qs:qs,i:0,ok:0,combo:0,xp:0,miss:[],dom:{}};round();}
function dom(q){for(var i=0;i<C.eco.length;i++)if(C.eco[i].tasks.some(function(t){return t.topics.indexOf(q.topic)>=0;}))return i;return-1;}
function examPick(){var need=[7,8,5],out=[];/* 33%, 41% and 26% of 20 */
 C.eco.forEach(function(d,i){var ids={};d.tasks.forEach(function(t){t.topics.forEach(function(x){ids[x]=1;});});
  var p=C.quiz.filter(function(q){return ids[q.topic]&&q.type==='mcq'&&q.w.length>2&&out.every(function(o){return o.q!==q;});}),sit=shuf(p.filter(function(q){return q.src==='E'||q.img||q.kind==='scenario';})),rest=shuf(p.filter(function(q){return sit.indexOf(q)<0;}));
  sit.slice(0,need[i]-1).concat(rest).slice(0,need[i]).forEach(function(q){out.push({q:q,d:i});});});return shuf(out);}
V.game=function(k,m){if(k==='exam'){var ex=examPick();start(k,m,ex.map(function(x){return x.q;}));G.dm=ex.map(function(x){return x.d;});return;}
 if(k==='pics')return start(k,m,shuf(C.quiz.filter(function(q){return q.img;})).slice(0,10));
 var ps=pool(k,m),n=k==='mod'?15:10;
 function w(q){var s=S.q[q.id];return(s?(s.k?2+s.k:-1):1)+Math.random()*2;}
 ps=ps.slice().map(function(q){return{q:q,w:w(q)};}).sort(function(a,b){return a.w-b.w;}).map(function(x){return x.q;});
 var pick=[],cnt={},max={sort:Math.ceil(n*.35),match:1,order:1,recall:1,mcq:n};
 if(T[k]&&T[k].case){G={k:k,m:m,qs:BYT[k].slice(),i:0,ok:0,combo:0,xp:0,miss:[]};return round();}
 var must=ps.filter(function(q){return q.src&&!T[q.topic].new;}).slice(0,2);must.forEach(add);
 ps.forEach(add);if(pick.length<n)ps.forEach(function(q){if(pick.length<n&&pick.indexOf(q)<0)pick.push(q);});
 function add(q){if(pick.length>=n||pick.indexOf(q)>=0||(cnt[q.type]||0)>=max[q.type])return;cnt[q.type]=(cnt[q.type]||0)+1;pick.push(q);}
 G={k:k,m:m,qs:shuf(pick),i:0,ok:0,combo:0,xp:0,miss:[]};round();};
function gh(q){return'<div class="top"><button class="ib" data-a="quit" aria-label="Stop the game">'+ic('no')+'</button><div class="t"><div class="bar" style="margin:0"><i style="width:'+(G.i/G.qs.length*100)+'%"></i></div><small>Round '+(G.i+1)+' of '+G.qs.length+(G.combo>1?', '+G.combo+' in a row':'')+'</small><div class="combo" aria-hidden="true">'+[0,1,2].map(function(i){return'<i class="'+(G.combo>i?'on':'')+'"></i>';}).join('')+'</div></div></div>';}
A.quit=function(){ask('Stop this game?','<p>The score for this game will not be saved.</p>','Stop',function(){back();},'Keep playing');};
function round(){if(G.i>=G.qs.length)return result();var q=G.qs[G.i],h=gh(q);G.t=null;
 if(q.type==='mcq'){G.o=shuf([q.a].concat(shuf(q.w).slice(0,3)));var lab=q.sub||(q.kind==='scenario'?'What is the best answer?':q.kind==='book'?'From PMBOK 8':'');
  h+=(q.kind==='case'?'<details class="cs"'+(G.i===0||G.qs[G.i-1].topic!==q.topic?' open':'')+'><summary><span class="x"><b>'+esc(T[q.topic].title)+'</b><span>Read the case</span></span><span class="chev">'+ic('next')+'</span></summary><p>'+esc(T[q.topic].sections[0].items.map(function(z){return z.t;}).join(' '))+'</p></details>':'')+'<div class="qcard">'+(q.img?FIG.draw(q.img)+'<p class="mut">'+esc(q.cap)+'</p>':lab?'<p class="mut">'+esc(lab)+'</p>':'')+'<h2>'+esc(q.q)+'</h2></div>'+G.o.map(function(o,i){return'<button class="opt" data-a="pick" data-v="'+i+'"><span class="n" style="flex:none">'+'ABCD'[i]+'</span><span>'+esc(o)+'</span></button>';}).join('');}
 else if(q.type==='sort')h+='<div class="qcard"><p class="mut">Right PMP thinking, or a trap?</p><h2>'+esc(q.t)+'</h2></div><div class="two"><button class="btn" data-a="sort" data-v="1">Right</button><button class="btn sec" data-a="sort" data-v="0">Trap</button></div>';
 else if(q.type==='recall')h+='<div class="qcard"><p class="mut">Say your answer, then check</p><h2>'+esc(q.q)+'</h2></div><div id="rv"><button class="btn" data-a="reveal">Show the answer</button></div>';
 else if(q.type==='match'){var ps=shuf(q.pairs).slice(0,4);G.p=ps;G.l=shuf(ps.map(function(_,i){return i;}));G.r=shuf(ps.map(function(_,i){return i;}));G.sel=null;G.left=ps.length;G.err=0;
  h+='<div class="qcard"><p class="mut">Match the pairs</p><h2>'+esc(q.title)+'</h2></div><div class="cols"><div>'+G.l.map(function(i){return'<button class="opt" data-a="m" data-v="l'+i+'"><span>'+esc(ps[i][0])+'</span></button>';}).join('')+'</div><div>'+G.r.map(function(i){return'<button class="opt" data-a="m" data-v="r'+i+'"><span>'+esc(ps[i][1])+'</span></button>';}).join('')+'</div></div>';}
 else{G.o=shuf(q.steps.map(function(_,i){return i;}));G.pos=0;G.err=0;h+='<div class="qcard"><p class="mut">Tap the steps in order, first to last</p><h2>'+esc(q.title)+'</h2></div>'+G.o.map(function(i){return'<button class="opt" data-a="ord" data-v="'+i+'"><span class="n" style="flex:none">?</span><span>'+esc(q.steps[i])+'</span></button>';}).join('');}
 draw(h+'<div id="fb" aria-live="polite"></div>');}
function lockAll(){each(document.querySelectorAll('#app .opt,#app .two .btn'),function(b){b.disabled=true;});}
function judge(ok,msg){var q=G.qs[G.i];lockAll();G.combo=ok?G.combo+1:0;if(ok){G.ok++;G.xp+=5+(G.combo>=3?2:0);}else G.miss.push(q);if(G.dm){var gd=G.dom[G.dm[G.i]]||(G.dom[G.dm[G.i]]=[0,0]);gd[1]++;if(ok)gd[0]++;}if(ok&&G.combo%3===0)party(12);
 var s=S.q[q.id]||(S.q[q.id]={k:0});s.k=ok?Math.min((s.k||0)+1,5):0;save();
 var last=G.i+1>=G.qs.length;$('#fb').innerHTML='<div class="fb '+(ok?'good':'miss')+'"><h3>'+(ok?(G.combo>=3?'Correct, '+G.combo+' in a row':'Correct'):'Not this time')+'</h3>'+(msg||'')+'<p class="ref">'+esc(qRef(q))+'</p></div><button class="btn" data-a="nx">'+(last?'See my score':'Next')+'</button>';
 var b=$('#fb .btn');if(b.scrollIntoView)b.scrollIntoView({block:'nearest'});}
A.nx=function(){G.i++;round();};
A.pick=function(v,b){var q=G.qs[G.i],o=G.o[v],ok=o===q.a;each(document.querySelectorAll('.opt'),function(e,i){if(G.o[i]===q.a)e.classList.add('ok');else if(e===b)e.classList.add('bad');else e.classList.add('gone');});judge(ok,(ok?'':'<p>The answer is: <b>'+esc(q.a)+'</b></p>')+(q.why&&q.why.length?'<p style="margin-top:6px">'+esc(q.why.join('. '))+'</p>':''));};
A.sort=function(v){var q=G.qs[G.i],ok=(v==='1')===q.ok;judge(ok,'<p>'+(q.ok?'This is right PMP thinking.':'This is a trap.')+'</p>');};
A.reveal=function(){$('#rv').innerHTML='<div class="fb good"><p><b>'+esc(G.qs[G.i].a)+'</b></p></div><div class="two"><button class="btn" data-a="self" data-v="1">I knew it</button><button class="btn sec" data-a="self" data-v="0">Not yet</button></div>';};
A.self=function(v){judge(v==='1','');};
A.m=function(v,b){var side=v.charAt(0),i=+v.slice(1);if(b.classList.contains('ok'))return;
 if(!G.sel||G.sel.s===side){each(document.querySelectorAll('.opt.sel'),function(e){e.classList.remove('sel');});b.classList.add('sel');G.sel={s:side,i:i,b:b};return;}
 var a=G.sel;G.sel=null;a.b.classList.remove('sel');
 if(a.i===i){[a.b,b].forEach(function(e){e.classList.add('ok');e.disabled=true;});if(--G.left===0)judge(G.err===0,G.err?'<p>All matched, with '+plur(G.err,'slip')+'.</p>':'');}
 else{G.err++;[a.b,b].forEach(function(e){e.classList.add('bad');setTimeout(function(){e.classList.remove('bad');},650);});}};
A.ord=function(v,b){var q=G.qs[G.i];if(b.classList.contains('ok'))return;if(+v===G.pos){G.pos++;b.classList.add('ok');b.disabled=true;$('.n',b).textContent=G.pos;if(G.pos===q.steps.length)judge(G.err===0,G.err?'<p>Done, with '+plur(G.err,'slip')+'.</p>':'');}else{G.err++;b.classList.add('bad');setTimeout(function(){b.classList.remove('bad');},650);}};
function result(){var p=Math.round(G.ok/G.qs.length*100),k=G.k==='mod'?G.m:G.k,st=p>=90?3:p>=70?2:p>=50?1:0,old=S.best[k];if(k==='exam'){S.mix={d:day(),p:p,dom:G.dom};}if(k!=='mix'&&(old===undefined||p>old))S.best[k]=p;xp(G.xp);badges();
 var sid=T[G.k]?'t:'+G.k:null,mod=G.k==='mod'?M[G.m].i:T[G.k]?M[T[G.k].mod].i:0;
 var h='<div class="card next ctr" style="margin-top:20px">'+(G.k==='mix'||G.k==='pics'?ART.draw('path'):G.k==='exam'?ART.draw('focus'):ART.mod(mod))+'<div class="stars" role="img" aria-label="'+st+' of 3 stars">'+star(st>0)+star(st>1)+star(st>2)+'</div><h1>'+G.ok+' of '+G.qs.length+' correct</h1><p class="mut">'+plur(G.xp,'point')+' added'+(old!==undefined&&k!=='mix'?'. Best score '+S.best[k]+'%':'')+'</p>';
 if(sid&&!isDone(sid))h+='<button class="btn" data-a="done" data-v="'+sid+'">Mark topic as done</button>';else h+=nextBtn();
 h+=btn('Play again','game|'+G.k+(G.m?'|'+G.m:''),'sec','data-rep')+'</div>';
 if(G.miss.length)h+='<h2 class="sect">Look at these again</h2><div class="card flat">'+G.miss.map(function(q){return'<div class="row"><div class="x" style="padding-left:0"><b>'+esc(q.q||q.t||q.title)+'</b><span>'+esc(q.type==='sort'?(q.ok?'Right PMP thinking':'A trap'):q.type==='order'?q.steps.join(' → '):q.type==='match'?q.pairs.map(function(x){return x[0]+': '+x[1];}).join('; '):q.a)+'</span><span>'+esc(qRef(q))+'</span></div></div>';}).join('')+'</div>';
 if(G.k==='exam')h=h.replace('</h1>','</h1>'+domBars(G.dom));draw(h);if(st===3)party(46);
 var r=stack[stack.length-1];if(r.r.indexOf('game')===0){r.r='res';}}
V.res=function(){back();};
function domBars(o){return'<div style="text-align:left;margin:12px 0">'+C.eco.map(function(d,i){var x=o[i]||[0,0];return'<div style="margin-top:8px"><b>'+esc(d.name)+'</b><span class="mut" style="float:right">'+x[0]+' of '+x[1]+'</span><div class="bar"><i style="width:'+(x[1]?x[0]/x[1]*100:0)+'%"></i></div></div>';}).join('')+'</div>';}
function party(n){if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;var e=document.createElement('div');e.className='party';e.setAttribute('aria-hidden','true');var k=['#2F9482','#6FA3E0','#EFA04C','#B9A6E3','#A9DCCF'],h='';for(var i=0;i<n;i++)h+='<i style="left:'+Math.round(Math.random()*98)+'%;background:'+k[i%5]+';animation-delay:'+(Math.random()*.35).toFixed(2)+'s;border-radius:'+(i%3?3:9)+'px"></i>';e.innerHTML=h;each(document.querySelectorAll('.party'),function(o){o.parentNode.removeChild(o);});document.body.appendChild(e);setTimeout(function(){if(e.parentNode)e.parentNode.removeChild(e);},2100);}
/* exam map */
function taskState(t){var d=0,b=[],i;for(i=0;i<t.topics.length;i++){if(isDone('t:'+t.topics[i]))d++;if(S.best[t.topics[i]]!==undefined)b.push(S.best[t.topics[i]]);}return{d:d,n:t.topics.length,b:b.length?Math.round(b.reduce(function(x,y){return x+y;},0)/b.length):null};}
V.map=function(){var h=head('Exam map','The 26 tasks of the 2026 exam')+'<div class="card next">'+FIG.draw('exam')+'<p class="mut">Each task shows the lessons that prepare you for it.</p>'+btn('Play the exam mix','game|exam')+'</div>';
 C.eco.forEach(function(d,i){h+='<h2 class="sect">'+esc(d.name)+', '+d.share+'</h2>'+d.tasks.map(function(t,j){var z=taskState(t);return'<details><summary>'+FIG.icon(t.name,z.d===z.n)+'<span class="x"><b>'+(j+1)+'. '+esc(t.name)+'</b><span>'+z.d+' of '+plur(z.n,'lesson')+' done'+(z.b===null?'':', average score '+z.b+'%')+'</span></span><span class="chev">'+ic('next')+'</span></summary>'+t.topics.map(function(id){return row(STEP['t:'+id]);}).join('')+'</details>';}).join('');});
 h+='<p class="ref">Source: PMP Examination Content Outline, July 2026, revised 11 August 2026, pmi.org. The links between tasks and lessons were made for this app.</p>'+toolEnd();draw(h);};
/* book reader */
var BK={z:1};
V.book=function(b,p,tid){if(b==='pmbok')return V.page(p);var n=bookN(b);if(!n)return V.books();var sh=S.shift[b]||0,want=+p,cur=BK.key===b+p&&BK.cur||Math.min(n,Math.max(1,want+sh));BK={z:BK.z,b:b,want:want,key:b+p,cur:cur,n:n,tid:tid};bookPage();};
function bookPage(){var k=BK,w=Math.min(2000,Math.round(Math.min(window.innerWidth,680)*(window.devicePixelRatio||1)*k.z));
 draw(head(bookName(k.b),'Page '+k.cur+' of '+k.n)+'<div class="two bkbar"><button class="btn sec" data-a="bkz" data-v="-1"'+(k.z<=1?' disabled':'')+'>Smaller</button><button class="btn sec" data-a="bkz" data-v="1"'+(k.z>=2.5?' disabled':'')+'>Larger</button></div><div class="page"><img id="pgi" alt="Page '+k.cur+' of your book" style="width:'+k.z*100+'%" src="/book/'+k.b+'/'+(k.cur-1)+'/'+w+'"></div><div class="two"><button class="btn sec" data-a="bkp" data-v="-1"'+(k.cur<=1?' disabled':'')+'>Previous</button><button class="btn" data-a="bkp" data-v="1"'+(k.cur>=k.n?' disabled':'')+'>Next</button></div>'+(k.tid&&T[k.tid]&&T[k.tid].ref.book===k.b?'<button class="chk'+(S.bookRead[k.tid]?' on':'')+'" data-a="bookread" data-v="'+k.tid+'" aria-pressed="'+!!S.bookRead[k.tid]+'"><span class="bx">'+ic('ok')+'</span><span>I read these pages in the book</span></button>':'')+'<div class="card flat" style="margin-top:14px"><label class="field" style="margin-top:0">Go to page<input id="bg" type="number" inputmode="numeric" min="1" max="'+k.n+'"></label><button class="btn sec" data-a="bkg">Go</button></div>'+(k.cur!==Math.min(k.n,k.want+(S.shift[k.b]||0))?'<div class="note"><h3>Is this the right page for the lesson?</h3><p>Your copy may be numbered differently. The app can remember the difference for all lessons.</p><button class="btn sec" data-a="bkl">Yes, line up my copy here</button></div>':''));
 $('#pgi').onerror=function(){this.parentNode.innerHTML='<p style="padding:20px">This page could not be shown. Try the next page, or add the file again in Tools, My books.</p>';};}
function bkto(n){if(!(n>=1&&n<=BK.n)||n%1)return toast('Enter a page from 1 to '+BK.n);BK.cur=n;bookPage();}
A.bkp=function(v){bkto(BK.cur+ +v);};A.bkg=function(){bkto(Number($('#bg').value));};
A.bkz=function(v){BK.z=Math.min(2.5,Math.max(1,BK.z+ +v*.5));bookPage();};
A.bkl=function(){S.shift[BK.b]=BK.cur-BK.want;save();bookPage();toast('Your copy is lined up');};
V.books=function(){draw(head('My books','Read your own copy inside the app')+C.books.map(function(b){var n=bookN(b.id);return'<div class="card flat"><div class="hd">'+FIG.icon('book',n)+'<h3>'+esc(b.name)+'</h3></div><p class="mut">'+(n?plur(n,'page')+', stored on this phone':'Not added')+'</p>'+(n?btn('Open','book|'+b.id+'|1'):'')+(b.id!=='pmbok'&&NB&&NB.pickBook?'<button class="btn sec" data-a="addbook" data-v="'+b.id+'">'+(n?'Replace the file':'Add a PDF')+'</button>':'')+(n?'<button class="btn txt" data-a="delbook" data-v="'+b.id+'">Remove from the app</button>':'')+'</div>';}).join('')+'<div class="note"><h3>Use your own legal copy</h3><p>PMI members can download the PMBOK Guide free from pmi.org. The app stores the file only on this phone and does not share it.</p></div>'+(NB?'':'<p class="mut">This works in the installed Android app.</p>')+toolEnd());};
A.addbook=function(b){toast('Choose the PDF file');NB.pickBook(b);};
A.delbook=function(b){ask('Remove this book?','<p>Only the copy inside the app is removed. Your original file stays.</p>','Remove',function(){NB.removeBook(b);delete S.shift[b];save();show();toast('Book removed');},'Keep it');};
window.pmpBook=function(b,n,err){if(!S||!C)return;if(err)return ask('The book was not added','<p>'+esc(err)+'</p>','OK',function(){},'Close');delete S.shift[b];if(!owns(b))S.setup.books.push(b);save();show();toast('Book added, '+plur(n,'page'));};
/* ---------- tools ---------- */
V.tools=function(){var L=[['map','target','Exam map','26 exam tasks and your lessons'],['books','book','My books',plur(C.books.filter(function(b){return bookN(b.id);}).length,'book')+' added'],['cards','card','Flashcards',dueCards().length+' ready now'],['log','pen','Mistake log',plur(S.log.filter(function(l){return!l.fixed;}).length,'open mistake')],['ready','target','Exam readiness',avg()===null?'Add your mock scores':'Average '+avg()+'%'],['evm','calc','Earned value calculator','CPI, SPI, EAC and more'],['timer','clock','Study timer','15, 25 or 45 minutes'],['rem','bell','Reminders',plur(pending().length,'open reminder')],['exam','info','About the exam','What changed in July 2026'],['doubts','ok','What was corrected',C.flags.length+' notes, '+C.sheetFlags.length+' points about your plan']];
 draw(tabHead('Tools')+'<div class="card flat">'+L.map(function(x){return'<button class="row" data-go="'+x[0]+'"><span class="dot">'+ic(x[1])+'</span><span class="x"><b>'+x[2]+'</b><span>'+x[3]+'</span></span>'+ic('next')+'</button>';}).join('')+'</div>',{nav:'tools'});};
function toolEnd(){return'<div style="margin-top:22px">'+nextBtn('sec')+'</div>';}
/* flashcards */
var CARDS=null;
function cards(){if(CARDS)return CARDS;CARDS=[];C.quiz.forEach(function(q){if(q.type==='match')q.pairs.forEach(function(p,i){CARDS.push({id:q.id+'.'+i,t:q.topic,h:q.title,f:p[0],b:p[1],q:q});});else if(q.type==='recall'||(q.type==='mcq'&&(q.kind==='book'||q.kind==='fact'||q.sub==='Which process produces it?')))CARDS.push({id:q.id,t:q.topic,h:q.sub||T[q.topic].title,f:q.q,b:q.a,q:q});});return CARDS;}
function dueCards(){var d=day(),nw=0,seen=cards().filter(function(c){var s=S.cards[c.id];return s&&s.d<=d;});
 var add=cards().filter(function(c){return!S.cards[c.id]&&(readN(T[c.t])>0||S.best[c.t]!==undefined||c.t===C.topics[0].id);}).slice(0,Math.max(0,20-seen.length));return seen.concat(add);}
var FC=null;
V.cards=function(){var d=dueCards();FC={l:shuf(d),i:0};fc();};
function fc(){var c=FC.l[FC.i];if(!c)return draw(head('Flashcards')+'<div class="card next ctr">'+ART.draw('quality')+'<h1>'+(FC.i?'All cards done':'No cards ready')+'</h1><p class="mut">'+(FC.i?'Cards you knew come back later. Cards you missed come back tomorrow.':'Read more lessons to unlock cards, or come back tomorrow.')+'</p>'+nextBtn()+'</div>');
 draw(head('Flashcards','Card '+(FC.i+1)+' of '+FC.l.length)+'<div class="qcard" style="min-height:220px"><p class="mut">'+esc(c.h)+'</p><h2>'+esc(c.f)+'</h2><div id="bk"></div></div><div id="ct"><button class="btn" data-a="flip">Show the answer</button></div>');}
A.flip=function(){var c=FC.l[FC.i];$('#bk').innerHTML='<div class="fb good"><b>'+esc(c.b)+'</b><p class="ref">'+esc(qRef(c.q))+'</p></div>';$('#ct').innerHTML='<div class="two"><button class="btn" data-a="fcn" data-v="1">I knew it</button><button class="btn sec" data-a="fcn" data-v="0">Not yet</button></div>';};
A.fcn=function(v){var c=FC.l[FC.i],s=S.cards[c.id]||{b:0};s.b=v==='1'?Math.min(s.b+1,5):0;s.d=dayAdd(day(),[1,2,4,8,16,30][s.b]);S.cards[c.id]=s;if(v==='1')xp(1);else save();FC.i++;fc();};
/* mistake log */
V.log=function(c){var l=S.log.slice().sort(function(a,b){return(a.fixed?1:0)-(b.fixed?1:0)||b.id-a.id;});if(c)l=l.filter(function(x){return x.cycle===+c;});
 draw(head('Mistake log',c?'Mock exam '+c:'All mistakes')+btn('Add a mistake','logedit|0|'+(c||0))+(l.length?'<div class="card flat" style="margin-top:14px">'+l.map(function(x){return'<div class="row"><button class="ib" data-a="fix" data-v="'+x.id+'" aria-pressed="'+!!x.fixed+'" aria-label="'+(x.fixed?'Mark as open':'Mark as fixed')+'" style="margin:0;'+(x.fixed?'background:var(--main);color:#fff':'color:#A9BDB7')+'">'+ic('ok')+'</button><button class="x" data-go="logedit|'+x.id+'" style="min-height:48px"><b>'+esc(x.what)+'</b><span>'+esc(x.topic&&T[x.topic]?T[x.topic].title:'No topic')+(x.cycle?', mock '+x.cycle:'')+'</span>'+(!x.why||!x.act?'<span>Cause or action still missing</span>':'')+'</button></div>';}).join('')+'</div>':'<div class="card next ctr" style="margin-top:14px">'+ART.draw('integration')+'<p>No mistakes logged yet.</p></div>')+toolEnd());};
V.logedit=function(id,c){var x=S.log.filter(function(l){return l.id===+id;})[0]||{what:'',why:'',act:'',topic:'',cycle:+c||0};
 draw(head(+id?'Edit mistake':'Add a mistake')+'<label class="field">What did you get wrong?<textarea id="l1">'+esc(x.what)+'</textarea></label><label class="field">Topic<select id="l2"><option value="">Choose a topic</option>'+C.topics.map(function(t){return'<option value="'+t.id+'"'+(t.id===x.topic?' selected':'')+'>'+esc(t.title)+'</option>';}).join('')+'</select></label><label class="field">Mock exam<select id="l5">'+[0,1,2,3,4,5].map(function(n){return'<option value="'+n+'"'+(n===x.cycle?' selected':'')+'>'+(n?'Mock '+n:'Other practice')+'</option>';}).join('')+'</select></label><label class="field">Root cause<textarea id="l3" placeholder="Why did you choose that answer?">'+esc(x.why)+'</textarea></label><label class="field">Action<textarea id="l4" placeholder="What will you do about it?">'+esc(x.act)+'</textarea></label><button class="btn" data-a="logsave" data-v="'+(+id)+'">Save</button>'+(+id?'<button class="btn txt" data-a="logdel" data-v="'+id+'">Delete</button>':''));};
A.logsave=function(id){id=+id;var w=$('#l1').value.trim();if(!w)return toast('Write what you got wrong');var x=S.log.filter(function(l){return l.id===id;})[0];if(!x){x={id:S.nid++,d:day()};S.log.push(x);xp(5);}
 x.what=w;x.topic=$('#l2').value;x.cycle=+$('#l5').value;x.why=$('#l3').value.trim();x.act=$('#l4').value.trim();save();back();toast('Saved');};
A.logdel=function(id){ask('Delete this mistake?','<p>You cannot get it back.</p>','Delete',function(){S.log=S.log.filter(function(l){return l.id!==+id;});save();back();},'Keep it',1);};
A.fix=function(id){S.log.forEach(function(l){if(l.id===+id)l.fixed=l.fixed?0:1;});save();show();};
/* readiness */
function avg(){var k=Object.keys(S.mocks);if(!k.length)return null;return Math.round(k.reduce(function(a,c){return a+S.mocks[c];},0)/k.length*10)/10;}
V.ready=function(){var a=avg(),n=Object.keys(S.mocks).length,g=C.ready.target,need='';if(n&&n<5){var nd=(g*5-a*n)/(5-n);need=nd<=0?'Any score keeps you at '+g+'%.':nd>100?'You cannot reach '+g+'% over five mocks from here. Replace a weak score by retaking that mock.':'You need about '+Math.ceil(nd)+'% on each remaining mock to average '+g+'%.';}
 draw(head('Exam readiness')+'<div class="card next ctr">'+ART.draw('trophy')+(a===null?'<h2>No mock scores yet</h2>':'<div class="big">'+a+'%</div><p>Average of '+plur(n,'mock exam')+'</p>')+'<h3 style="margin-top:10px">'+(n<5?'Finish five mocks to get your answer':a>=g?'Your plan says you are ready':'Not yet. Your plan asks for '+g+'% or more')+'</h3>'+(need?'<p class="mut">'+need+'</p>':'')+'</div><div class="card flat">'+[1,2,3,4,5].map(function(i){return'<label class="field"'+(i===1?' style="margin-top:0"':'')+'>Mock exam '+i+' (%)<input id="mk'+i+'" type="number" inputmode="decimal" min="0" max="100" value="'+(S.mocks[i]===undefined?'':S.mocks[i])+'"></label>';}).join('')+'<button class="btn" data-a="mk">Save scores</button></div><p class="ref">Rule: '+esc(C.ready.text)+' Source: '+esc(C.ready.ref)+'. This is your plan’s target, not a pass mark published by PMI.</p>'+toolEnd());};
A.mk=function(){var o={},bad=0;[1,2,3,4,5].forEach(function(i){var v=$('#mk'+i).value;if(v==='')return;var k=Number(v);if(!(k>=0&&k<=100))bad=1;else o[i]=k;});if(bad)return toast('Scores must be from 0 to 100');S.mocks=o;save();show();toast('Scores saved');};
/* EVM */
V.evm=function(){draw(head('Earned value calculator')+'<div class="card flat">'+[['bac','BAC','Total budget'],['pv','PV','Value of work planned so far'],['ev','EV','Value of work finished so far'],['ac','AC','Money spent so far']].map(function(x,i){return'<label class="field"'+(i?'':' style="margin-top:0"')+'>'+x[1]+'<small>'+x[2]+'</small><input id="e_'+x[0]+'" type="number" inputmode="decimal" min="0"></label>';}).join('')+'<button class="btn" data-a="evm">Calculate</button></div><div id="eo"></div><p class="ref">Formulas: '+esc(C.evm.ref)+'</p>'+toolEnd());};
A.evm=function(){function v(k){var x=$('#e_'+k).value;return x===''?null:Number(x);}var b=v('bac'),p=v('pv'),e=v('ev'),a=v('ac');if([b,p,e,a].some(function(x){return x===null||!(x>=0);}))return toast('Fill in all four numbers');
 function f(x){return isFinite(x)?String(Math.round(x*100)/100).replace('-','−'):'Not possible';}
 function s(x,z,g,m,l){return!isFinite(x)?'Cannot divide by zero':Math.abs(x-z)<1e-9?m:x>z?g:l;}
 var cp=e/a,sp=e/p,eac=b/cp,t=(b-e)/(b-a),R=[['CV = EV − AC',e-a,s(e-a,0,'Under planned cost','On planned cost','Over planned cost')],['SV = EV − PV',e-p,s(e-p,0,'Ahead of schedule','On schedule','Behind schedule')],['CPI = EV ÷ AC',cp,s(cp,1,'Under planned cost','On planned cost','Over planned cost')],['SPI = EV ÷ PV',sp,s(sp,1,'Ahead of schedule','On schedule','Behind schedule')],['EAC = BAC ÷ CPI',eac,'If the CPI stays the same'],['EAC = AC + BAC − EV',a+b-e,'If future work goes at the planned rate'],['EAC = AC + (BAC − EV) ÷ (CPI × SPI)',a+(b-e)/(cp*sp),'If both CPI and SPI affect the rest'],['ETC = EAC − AC',eac-a,'Cost of the remaining work, from the first EAC'],['VAC = BAC − EAC',b-eac,s(b-eac,0,'Under planned cost','On planned cost','Over planned cost')],['TCPI = (BAC − EV) ÷ (BAC − AC)',t,b-a<=0?'The budget is already used up':s(t,1,'Harder to complete','Same to complete','Easier to complete')]];
 $('#eo').innerHTML='<div class="card"><h3>Results</h3>'+R.map(function(r){return'<div class="row"><div class="x" style="padding-left:0"><b>'+r[0]+'</b><span>'+r[2]+'</span></div><b style="flex:none;max-width:42%">'+(r[0].indexOf('TCPI')===0&&b-a<=0?'Not possible':f(r[1]))+'</b></div>';}).join('')+'</div>';$('#eo').scrollIntoView();};
/* timer */
var TM=null;
V.timer=function(){if(TM)return clock();draw(head('Study timer')+'<div class="card next ctr">'+ART.draw('schedule')+'<h2>How long will you study?</h2><p class="mut">Keep the app open while the timer runs.</p>'+[15,25,45].map(function(m){return'<button class="btn'+(m===25?'':' sec')+'" data-a="tstart" data-v="'+m+'">'+m+' minutes</button>';}).join('')+'</div>'+toolEnd());};
A.tstart=function(m){TM={m:+m,end:Date.now()+m*6e4};clock();};
function clock(){draw(head('Study timer')+'<div class="card next ctr">'+ART.draw('schedule')+'<div class="clock" id="ck" role="timer"></div><p class="mut">Time left</p>'+nextBtn()+'<button class="btn sec" data-a="tstop">Stop the timer</button></div>');tick();}
function tick(){clearTimeout(tick.t);if(!TM)return;var l=TM.end-Date.now(),e=$('#ck');if(l<=0){var m=TM.m;TM=null;var d=S.days[day()]||(S.days[day()]={x:0,m:0});d.m+=m;xp(m);sheet('<div class="ctr">'+ART.draw('rest')+'<h2>'+m+' minutes done</h2><p class="mut">'+m+' points added.</p></div><button class="btn" data-s="n">Next step</button><button class="btn txt" data-s="c">Close</button>',{n:function(){var n=nextStep();go(n?'step|'+n.id:'ready');},c:function(){show();}});return;}
 if(e){var s=Math.ceil(l/1000);e.textContent=pad(Math.floor(s/60))+':'+pad(s%60);}tick.t=setTimeout(tick,500);}
A.tstop=function(){TM=null;show();};function stopClock(){}
/* reminders */
V.rem=function(){var p=pending();draw(head('Reminders')+'<div class="card flat"><h3>Daily study reminder</h3><p class="mut">'+(NB?'Your phone shows one notification a day. It may arrive a few minutes late.':'Works in the installed Android app.')+'</p><label class="field">Time<input id="rt" type="time" value="'+esc(S.setup.rem)+'"></label><button class="btn" data-a="remset">Save reminder</button>'+(S.setup.rem?'<button class="btn txt" data-a="remoff">Turn off</button>':'')+'</div><h2 class="sect">Parts still open</h2>'+(p.length?'<div class="card flat">'+p.map(function(s){return'<button class="row" data-go="step|'+s.id+'"><span class="dot amb">'+ic('bell')+'</span><span class="x"><b>'+esc(s.title)+'</b><span>'+esc(openParts(s.id).join('; '))+'</span></span>'+ic('next')+'</button>';}).join('')+'</div>':'<p class="mut">Nothing is waiting. If you mark a step as done with parts still open, it shows up here.</p>')+toolEnd());};
A.remset=function(){var v=$('#rt').value;if(!/^\d\d:\d\d$/.test(v))return toast('Choose a time first');setRem(v);show();toast('Reminder set for '+v);};
A.remoff=function(){setRem('');show();toast('Reminder turned off');};
function setRem(v){S.setup.rem=v;save();if(NB){if(v)NB.setReminder(+v.slice(0,2),+v.slice(3));else NB.cancelReminder();}}
/* exam facts */
V.exam=function(){var e=C.exam;function ex(a){return'<div class="tb">'+a.map(function(r){return'<div class="r"><div><span style="color:var(--ink)">'+esc(r[0])+'</span><span><b>'+esc(r[1])+'</b></span></div></div>';}).join('')+'</div>';}
 draw(head('About the exam')+'<div class="note"><h3>Your workbook showed the old exam</h3><p>Its 50%, 42% and 8% split ended when PMI changed the exam on 9 July 2026. Business Environment now counts for about a quarter.</p></div><div class="card"><h2>The exam now</h2>'+FIG.draw('exam')+e.new.facts.map(function(f){return'<div class="it li">'+esc(f)+'</div>';}).join('')+'<button class="ref" data-url="'+esc(e.new.url)+'" style="text-decoration:underline;min-height:44px">'+esc(e.new.ref)+'</button><p style="margin-top:10px">'+esc(e.new.more)+'</p><button class="ref" data-url="'+esc(e.new.moreUrl)+'" style="text-decoration:underline;min-height:44px">'+esc(e.new.moreRef)+'</button></div>'+btn('Open the exam map','map')+'<div class="card flat" style="margin-top:14px"><h2>The old exam in your workbook</h2><div class="tb">'+e.old.rows.map(function(r){return'<div class="r"><b>'+esc(r[0])+(r[1]?' ('+esc(r[1])+')':'')+'</b>'+e.old.head.slice(2).map(function(k,i){return'<div><span>'+esc(k)+'</span><span>'+esc(r[i+2])+'</span></div>';}).join('')+'</div>';}).join('')+'</div><p class="ref">Source: '+esc(e.old.ref)+'</p></div>'+toolEnd());};
V.doubts=function(){draw(head('What was corrected','Compared with PMBOK 8 and public sources')+'<h2 class="sect">Corrected in your notes</h2>'+C.flags.map(function(f){return'<div class="card flat"><h3>'+esc(f.issue)+'</h3><p style="margin-top:6px">'+esc(f.says)+'</p><p class="ref">'+esc(f.ref)+'. Your notes, rows '+f.rows[0]+'–'+f.rows[1]+'</p>'+btn('Open the topic','topic|'+f.topic,'sec')+'</div>';}).join('')+'<h2 class="sect">To check in your plan</h2>'+C.sheetFlags.map(function(f){return'<div class="card flat"><h3>'+esc(f.issue)+'</h3><p style="margin-top:6px">'+esc(f.says)+'</p><p class="ref">'+esc(f.ref)+'</p></div>';}).join(''));};
/* progress */
V.me=function(){var l=level(),a=lvAt(l),b=lvAt(l+1),ans=Object.keys(S.q).length,h=tabHead('Your progress');
 h+='<div class="card next ctr"><div class="big">Level '+l+'</div><div class="bar"><i style="width:'+((S.xp-a)/(b-a)*100)+'%"></i></div><p class="mut">'+S.xp+' points. '+(b-S.xp)+' more to level '+(l+1)+'.</p></div>';
 h+='<div class="strip"><div><b>'+streak()+'</b><span>day streak</span></div><div><b>'+Object.keys(S.read).length+'</b><span>parts read</span></div><div><b>'+ans+'</b><span>questions tried</span></div></div>';
 h+='<h2 class="sect">Modules</h2><div class="card flat">'+C.modules.map(function(m){var ss=STEPS.filter(function(s){return s.mod===m.id;}),d=ss.filter(function(s){return isDone(s.id);}).length;return'<div class="row" style="display:block;padding:12px 0"><h3>'+esc(m.name)+'</h3><div class="bar"><i style="width:'+d/ss.length*100+'%"></i></div><p class="mut">'+d+' of '+ss.length+' steps</p></div>';}).join('')+'</div>';
 var wk=C.topics.filter(function(t){return S.best[t.id]!==undefined&&S.best[t.id]<80;}).sort(function(x,y){return S.best[x.id]-S.best[y.id];}).slice(0,5);
 if(wk.length)h+='<h2 class="sect">Practise these next</h2><div class="card flat">'+wk.map(function(t){return'<button class="row" data-go="intro|'+t.id+'"><span class="x" style="padding-left:0"><b>'+esc(t.title)+'</b><span>Best score '+S.best[t.id]+'%</span></span>'+ic('next')+'</button>';}).join('')+'</div>';
 h+='<h2 class="sect">Badges</h2><div class="card flat badges">'+C.modules.map(function(m){return'<div class="'+(S.badge[m.id]?'':'off')+'">'+ART.mod(m.i,'b')+esc(m.name)+(S.badge[m.id]?'':'<span class="mut" style="display:block;font-size:.78rem">Not yet</span>')+'</div>';}).join('')+'</div><p class="mut">Finish every step in a module to earn its badge.</p>';
 draw(h,{nav:'me'});};
/* search */
function idx(){if(IDX)return IDX;IDX=[];C.topics.forEach(function(t){IDX.push({s:nrm(t.title),t:t.title,sub:M[t.mod].name,go:'topic|'+t.id,w:0});t.facts.forEach(function(f){IDX.push({s:nrm(f.t),t:f.t,sub:'Book check: '+t.title,go:'topic|'+t.id,w:2});});t.sections.forEach(function(s,i){if(s.small)return;IDX.push({s:nrm(s.title),t:s.title,sub:t.title,go:'read|'+t.id+'|'+i,w:1,h:1});s.items.forEach(function(x){(x.k==='table'?[x.head].concat(x.rows.map(function(r){return r.slice(1);})).map(function(r){return r.join(' | ');}):x.k==='flow'?[x.steps.map(function(z){return z[1];}).join(' → ')]:x.k==='old'||x.k==='oldh'?[]:x.k==='diagram'?[x.lines.join(' ').replace(/[^\w &\/,()]+/g,' ')]:[x.t]).forEach(function(z){IDX.push({s:nrm(z),t:z,sub:t.title,go:'read|'+t.id+'|'+i,w:3,h:1});});});});});
 STEPS.forEach(function(s){if(s.kind!=='topic')IDX.push({s:nrm(s.title),t:s.title,sub:'Journey step',go:'step|'+s.id,w:0});});return IDX;}
var lastQ='';
V.search=function(){draw(head('Search')+'<label class="field" style="margin-top:0">Find a topic, term or question<input id="sq" type="search" autocomplete="off" value="'+esc(lastQ)+'"></label><div id="sr" aria-live="polite" style="margin-top:14px"></div>');var i=$('#sq');i.addEventListener('input',function(){clearTimeout(V.search.t);V.search.t=setTimeout(find,140);});i.addEventListener('keydown',function(e){if(e.key==='Enter')i.blur();});if(!lastQ)i.focus();find();};
function find(){var e=$('#sq');if(!e)return;lastQ=e.value;var q=nrm(lastQ.trim()),o=$('#sr');if(q.length<2){o.innerHTML='<p class="mut">Type at least two letters, for example “baseline” or “velocity”.</p>';return;}
 var ws=q.split(/\s+/),r=idx().filter(function(x){return ws.every(function(w){return x.s.indexOf(w)>=0;});}).sort(function(a,b){return a.w-b.w;}),n=r.length;HL=ws.length>1&&r.some(function(x){return x.s.indexOf(q)>=0;})||ws.length===1?lastQ.trim():ws[0];
 o.innerHTML=n?'<p class="mut">'+(n>40?'Showing 40 of '+n+' results':plur(n,'result'))+'</p><div class="card flat">'+r.slice(0,40).map(function(x){return'<button class="row" data-go="'+x.go+(x.h?'|'+encodeURIComponent(HL):'')+'"><span class="x" style="padding-left:0"><b>'+hi(x.t)+'</b><span>'+esc(x.sub)+'</span></span>'+ic('next')+'</button>';}).join('')+'</div>':'<p>No results for “'+esc(lastQ)+'”. Try a shorter word.</p>';}
/* settings */
function size(){document.documentElement.className='s'+S.setup.size;}
function sizeBox(){return['Normal','Large','Largest'].map(function(n,i){return'<button class="chk'+(S.setup.size===i?' on':'')+'" data-a="size" data-v="'+i+'" aria-pressed="'+(S.setup.size===i)+'"><span class="bx">'+ic('ok')+'</span><span style="font-size:'+[17,20,24][i]+'px">'+n+'</span></button>';}).join('');}
function bookBox(){return C.books.map(function(b){return'<button class="chk'+(owns(b.id)?' on':'')+'" data-a="book" data-v="'+b.id+'" aria-pressed="'+owns(b.id)+'"><span class="bx">'+ic('ok')+'</span><span>'+esc(b.name)+'</span></button>';}).join('');}
function goalBox(){return[15,30,60].map(function(g){return'<button class="chk'+(S.setup.goal===g?' on':'')+'" data-a="goal" data-v="'+g+'" aria-pressed="'+(S.setup.goal===g)+'"><span class="bx">'+ic('ok')+'</span><span>'+g+' minutes a day<small>Goal: '+g*4+' points</small></span></button>';}).join('');}
A.size=function(v){S.setup.size=+v;save();size();show();};
A.book=function(v){var b=S.setup.books,i=b.indexOf(v);if(i<0)b.push(v);else b.splice(i,1);save();show();};
A.goal=function(v){S.setup.goal=+v;save();show();};
V.settings=function(){draw(head('Settings')+'<h2 class="sect">Text size</h2>'+sizeBox()+'<h2 class="sect">Exam date</h2><div class="card flat"><label class="field" style="margin-top:0">Date<input id="ed" type="date" value="'+esc(S.setup.exam)+'"></label><button class="btn sec" data-a="edate">Save date</button>'+(S.setup.exam?'<button class="btn txt" data-a="eclear">Remove date</button>':'')+'</div><h2 class="sect">Books you have</h2>'+bookBox()+btn('Read my books in the app','books','sec')+'<h2 class="sect">Daily goal</h2>'+goalBox()+'<h2 class="sect">Your data</h2><div class="card flat"><p>Everything stays on this phone. If you remove the app, your progress goes too, so make a backup first.</p>'+btn('Backup and restore','backup','sec')+'<button class="btn txt" data-a="reset" style="color:var(--red)">Delete all progress</button></div><p class="ref">Personal study aid. Not made or approved by PMI. PMP and PMBOK are marks of the Project Management Institute, Inc. Text font: Nunito Sans, SIL Open Font License. Content version '+C.meta.version+'.</p>');};
A.edate=function(){var v=$('#ed').value;if(!v)return toast('Choose a date first');if(daysTo(v)<0)return toast('Choose a date in the future');S.setup.exam=v;save();show();toast('Exam date saved');};
A.eclear=function(){S.setup.exam='';save();show();};
A.reset=function(){ask('Delete all progress?','<p>This removes your steps, scores, points and mistake log from this phone. You cannot undo it.</p>','Delete everything',function(){if(NB)NB.cancelReminder();S=fresh();save();size();stack=[];go('setup');},'Keep my progress',1);};
V.backup=function(){draw(head('Backup and restore')+'<div class="card flat"><h3>Make a backup</h3><p class="mut">Copy this text and keep it somewhere safe, such as an email to yourself.</p><label class="field">Backup text<textarea id="bo" readonly>'+esc(JSON.stringify(S))+'</textarea></label><button class="btn" data-a="bcopy">Copy</button></div><div class="card flat"><h3>Restore</h3><label class="field">Paste your backup text<textarea id="bi"></textarea></label><button class="btn sec" data-a="brest">Restore</button></div>');};
A.bcopy=function(){var t=$('#bo');if(NB){NB.copy(t.value);return toast('Copied');}t.select();try{document.execCommand('copy');toast('Copied');}catch(e){toast('Select the text and copy it');}};
A.brest=function(){var o;try{o=JSON.parse($('#bi').value);}catch(e){}if(!o||o.v!==1||!o.setup||!o.done||!Array.isArray(o.log)||!Array.isArray(o.setup.books))return toast('This is not a valid backup');ask('Replace your progress?','<p>The backup replaces everything now on this phone.</p>','Restore',function(){var f=fresh();for(var k in f)if(o[k]!==undefined)f[k]=o[k];for(var d in f.done)if(!STEP[d])delete f.done[d];S=f;S.setup.size=+S.setup.size||0;save();size();if(S.setup.rem)setRem(S.setup.rem);go('home');toast('Progress restored');},'Cancel',1);};
/* setup */
var SU=0;
V.setup=function(){var q=[
 function(){return ART.draw('path')+'<h1>Pass the PMP, one small step at a time</h1><p style="margin-top:8px">Read a short part, play a round, tick it off. Your plan has '+C.topics.length+' topics, '+STEPS.filter(function(s){return s.kind==='test';}).length+' chapter tests and 5 mock exams.</p><h2 class="sect">Choose your text size</h2>'+sizeBox();},
 function(){return'<h1>Which books do you have?</h1><p class="mut" style="margin-top:6px">You will only be asked to read pages from these.</p>'+bookBox();},
 function(){return'<h1>When is your exam?</h1><p class="mut" style="margin-top:6px">The app works out a daily pace. You can skip this.</p><label class="field">Exam date<input id="ed" type="date" value="'+esc(S.setup.exam)+'"></label><h2 class="sect">How much time do you have?</h2>'+goalBox();},
 function(){return'<h1>Want a daily reminder?</h1><p class="mut" style="margin-top:6px">One notification a day. You can skip this.</p><label class="field">Time<input id="rt" type="time" value="'+esc(S.setup.rem)+'"></label>'+ART.draw('rest');}];
 draw('<div class="pg" style="margin-top:8px" role="img" aria-label="Question '+(SU+1)+' of 4">'+q.map(function(_,i){return'<i class="'+(i<=SU?'on':'')+'"></i>';}).join('')+'</div>'+q[SU]()+'<button class="btn" data-a="sun" style="margin-top:22px">'+(SU<3?'Continue':'Start my journey')+'</button>'+(SU?'<button class="btn txt" data-a="sub">Back</button>':''));};
function setupKeep(){var e=$('#ed');if(e){if(e.value&&daysTo(e.value)<0){toast('Choose a date in the future');return false;}S.setup.exam=e.value;}var r=$('#rt');if(r)S.setup.rem=r.value;save();return true;}
var _goal=A.goal;A.goal=function(v){var e=$('#ed');if(e&&stack[stack.length-1].r==='setup')S.setup.exam=e.value;_goal(v);};
A.sun=function(){if(!setupKeep())return;if(SU<3){SU++;return show();}SU=0;S.setup.done=1;if(S.setup.rem)setRem(S.setup.rem);save();stack=[];go('home');};
A.sub=function(){setupBack();};
function setupBack(){if(SU){SU--;show();return true;}return false;}
/* ---------- start ---------- */
function boot(){var x=new XMLHttpRequest();x.open('GET','content.json');x.onload=function(){try{C=JSON.parse(x.responseText);build();}catch(e){return fail(e.message);}
 S=load();size();stack=[];go('home');};x.onerror=function(){fail('content.json was not found');};x.send();}
function fail(m){$('#app').innerHTML='<div class="wrap"><div class="warn">'+ic('warn')+'<div><b>The study content could not be opened</b><p>There is a mistake in content.json. Fix it and build the app again.</p><p>'+esc(m)+'</p></div></div></div>';}

