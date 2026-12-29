'use strict';
const $=s=>document.querySelector(s), app=$('#app'), key='fieldwork2030.1';
const esc=x=>String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const money=x=>'₹'+Math.round(x).toLocaleString('en-IN'),round=x=>Math.round(x*10)/10, sum=a=>a.reduce((n,x)=>n+x,0);
function date(n=0){let d=new Date();d.setDate(d.getDate()+n);return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
const monday=()=>date(-((new Date().getDay()+6)%7));
function fresh(){return {v:1,path:0,projects:['Work trial','Pilot 1'],game:[],past:[],feedback:false,focus:0,tasks:['SMS delivery reconciliation','HR portal defect diagnosis','Document release checks','Vendor follow-up','Claims status reporting'].map(name=>({name,h:0,r:50,move:''})),rates:[25,60,90],cash:[0,0,0,0,0],notes:[],goal:3,plan:'',target:'',when:''}}
let s=fresh(),view='home',section=0,editing=null,issue=false;
function valid(o){
 return o&&o.v===1&&Array.isArray(o.projects)&&o.projects.length===2&&o.projects.every(k=>typeof k==='string')&&[0,1].includes(o.path)&&[0,1,2].includes(o.focus)&&Array.isArray(o.game)&&o.game.length<=20&&o.game.every((v,i)=>Number.isInteger(v)&&v>=2&&v<5)&&Array.isArray(o.past)&&o.past.every(r=>Array.isArray(r)&&r.length===20&&r.every(x=>[2,3,4].includes(x)))&&Array.isArray(o.tasks)&&o.tasks.length===5&&o.tasks.every(t=>typeof t.name==='string'&&typeof t.move==='string'&&Number.isFinite(t.h)&&Number.isFinite(t.r)&&t.h>=0&&t.h<=168&&t.r>=0&&t.r<=100)&&Array.isArray(o.notes)&&o.notes.every(n=>n&&typeof n.project==='string'&&Number.isInteger(n.kind)&&n.kind>=0&&n.kind<6&&typeof n.what==='string'&&typeof n.day==='string'&&[0,1].includes(n.path)&&['cost','paid','hours'].every(k=>Number.isFinite(n[k])&&n[k]>=0))&&Array.isArray(o.cash)&&o.cash.length===5&&Array.isArray(o.rates)&&o.rates.length===3&&[...o.cash,...o.rates,o.goal].every(n=>Number.isFinite(n)&&n>=0)&&o.rates.every(n=>n<=100)
}
try{let raw=localStorage.getItem(key);if(raw){let a=JSON.parse(raw);if(!valid(a))throw Error();s=a}}catch(e){issue=true}
function toast(msg){$('#toast').textContent=msg;clearTimeout(toast.t);toast.t=setTimeout(()=>$('#toast').textContent='',2800)}
function save(){try{if(issue)throw Error();localStorage.setItem(key,JSON.stringify(s));return true}catch(e){toast('Storage unavailable. Export a backup before leaving.');return false}}
const titles=['Today','Play','Audit','Field log','Money'],views=['home','play','audit','log','cash'];
const icons=['M3 10L12 3L21 10V21H15V14H9V21H3Z','M4 7H20L23 18L19 20L15 16H9L5 20L1 18ZM6 11H10M8 9V13M16 11H16.2M19 13H19.2','M4 20V13H8V20ZM10 20V4H14V20ZM16 20V9H20V20Z','M5 3H20V21H5ZM3 7H7M3 12H7M3 17H7M10 8H16M10 12H16','M3 7H21V20H3ZM3 7L18 3V7M21 11H15V16H21','M4 6H20M4 12H20M4 18H20M8 4V8M16 10V14M10 16V20'];
const icon=i=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[i]+'"/></svg>';
const b=(label,act,cl='cta')=>'<button type="button" class="'+cl+'" data-a="'+act+'">'+label+'</button>',card=h=>'<section class="card">'+h+'</section>',sub=x=>'<small>'+x+'</small>',tag=x=>'<div class="k">'+x+'</div>',pill=x=>'<span class="pill">'+x+'</span>',head=(k,h)=>tag(k)+'<h1>'+h+'</h1>',pair=(a,c)=>'<div class="pair">'+a+c+'</div>',stat=(n,t)=>card('<span class="big">'+n+'</span>'+sub(t)),track=(v,alt=false)=>'<div class="track"><i class="'+(alt?'alt':'')+'" style="width:'+Math.max(0,Math.min(v,100))+'%"></i></div>',spread=(a,c)=>'<div class="spread"><b>'+a+'</b><span class="num">'+c+'</span></div>',note=t=>'<div class="note">'+t+'</div>',tabs=(list,j,cmd)=>'<div class="tabs">'+list.map((x,i)=>b(x,cmd+':'+i,i===j?'on':'')).join('')+'</div>';
function field(label,id,v,type='text',more=''){return '<label>'+label+'<input id="'+id+'" type="'+type+'" value="'+esc(v)+'" '+more+'></label>'}
const num=(l,id,v,max=1000000000)=>field(l,id,v,'number','min="0" step="any" max="'+max+'" inputmode="decimal"');
const area=(l,id,v)=>'<label>'+l+'<textarea maxlength="1500" id="'+id+'">'+esc(v)+'</textarea></label>';
const paths=['At work','Paid pilot'],kinds=['Conversation','Observation','AI check','Outcome','Payment','Repeat order'];
const steps=[
 ['Find a decision maker','Ask someone you already know for a 15-minute conversation. “What failed last week, who fixed it and who approved the cost?” Record one concrete example.'],
 ['See the work','With permission, trace one closed case from request to result. Measure time, errors or cost. Ask when this last happened before.'],
 ['Test an AI claim','Use synthetic or approved inputs. Predict the correct result first. Compare model output with the source and record the human check, even if the model was right.'],
 ['Close the loop','Run one agreed, reversible trial. Measure the same unit before and after. Ask the responsible person to confirm the result. Record failures too.'],
 ['Collect a payment','Agree scope, acceptance, price and deadline before work. Count cash received only. A quote or invoice is not payment.'],
 ['Check recurrence','Ask what happened in the next cycle. Record a second order only when a buyer has committed. Log any new payment separately.']
];
const project=()=>s.projects[s.path],records=()=>s.notes.filter(n=>n.path===s.path&&n.project===project()),due=()=>s.notes.filter(n=>n.next&&n.next<=date()&&!n.done);
function projectBar(){
 let projects=Array.from(new Set([project(),...s.notes.filter(n=>n.path===s.path).map(n=>n.project)]));
 return '<div class="row"><select aria-label="Active project" id="project">'+projects.map(t=>'<option>'+esc(t)+'</option>').join('')+'</select>'+b('+ Project','project','border')+'</div>'
}
function projectForm(){return head(paths[s.path],'Start a separate trial')+sub('Use one short alias per buyer and problem. Each project tracks its own evidence. Empty projects disappear when you switch.')+field('Project alias','newproject','','text','maxlength="50"')+b('Use this project','create')+b('Cancel','log','soft')}
function home(){
 let count=s.game.length,week=sum(s.notes.filter(n=>n.kind===0&&n.day>=monday()&&n.day<=date()).map(n=>n.hours)),rows=records(),limit=s.path?6:4,idx=steps.slice(0,limit).findIndex((v,i)=>!rows.some(n=>n.kind===i)),progress=rows.length?new Set(rows.filter(n=>n.kind<limit).map(n=>n.kind)).size:0;
 return '<div class="hero"><img class="art" alt="" src="skyline.svg">'+tag('Mumbai  /  '+(2027+Math.min(3,Math.floor(count/5))))+'<h1>'+ (count===20?'Four years in review':arcs[Math.floor(count/5)])+'</h1><div class="sub">Career simulation<br>'+count+' of 20 decisions</div><div class="rail">'+cases.map((_,i)=>'<i class="'+(i<count?'on':'')+'"></i>').join('')+'</div>'+b(count===20?'See results  →':count?'Continue game  →':'Play your first decision  →','play')+'</div>'+
 pair(stat(round(week)+' / '+s.goal+'h','Conversations this week'),stat(due().length,'Follow-ups due'))+(due().length?b('Review follow-ups','log','soft'):'')+
 '<h2>Your next real-world task</h2>'+tabs(paths,s.path,'path')+projectBar()+
 card(spread('Field evidence',progress+' / '+limit)+track(100*progress/limit)+(idx<0?'<h3>Review the next cycle</h3><p>Compare a second result with the first. Did the failure recur? Record what changed.</p>'+b('Open field log','log'):'<h3>'+steps[idx][0]+'</h3><p>'+steps[idx][1]+'</p>'+b('Record '+kinds[idx].toLowerCase(),'new:'+idx)))+
 (s.plan?card(tag('This week · '+esc(s.when))+'<p>'+esc(s.plan)+'</p>'+sub('Evidence · '+esc(s.target))):'')+b('Plan my week','plan','soft')+b('Explore the five pillars','learn','border')+note('Only entries you record count toward field evidence. Game points and simulated money never enter your log.')
}
function decode(i,j){let str=cases[i][j],a=str.split('|');return {h:+str[0],points:str.slice(2,7).split('').map(Number),text:a[0].slice(8),why:a[1]}}
function totals(g){let pts=[0,0,0,0,0],h=0;g.forEach((v,i)=>{let a=decode(i,v);a.points.forEach((x,j)=>pts[j]+=x);h=(i%5?h:0)+a.h});return {pts,h}}
function scores(g){let p=totals(g).pts;return worlds.map(w=>sum(w[2].map((x,i)=>x*p[i])))}
function results(g){
 let p=totals(g).pts,r=scores(g);
 return card(tag('Practice points')+pillars.map((x,i)=>spread(x,p[i])+track(p[i]*4)).join('')+'<hr>'+sub('Each choice adds 0–3 points per skill. Bars fill at 25. Scores are game mechanics.'))+
 worlds.map(([t,d,w],i)=>card(spread(t,r[i]+' pts')+'<p>'+d+'</p>'+sub('Skill weights in the order above · '+w.join(' / '))+(s.past.length?sub('Last completed run · '+scores(s.past[s.past.length-1])[i]+' pts'):''))).join('')+sub('Each scenario multiplies your five skills by its own weights and adds the products. Compare runs within a scenario. These points have no link to your future income.')
}
function play(){
 let g=s.game,n=g.length;
 if(s.feedback&&n){
 let i=n-1,o=decode(i,g[i]);return head('Decision '+n+' / 20 · '+o.h+'h used',cases[i][0])+card(tag('You chose')+'<p>'+o.text+'</p>'+note(o.why)+o.points.map((v,j)=>v?pill('+'+v+' '+pillars[j])+' ':'').join(''))+b(n===20?'See final results':n%5?'Next decision  →':'Enter '+(2027+n/5)+'  →','next')+'<details><summary>Compare the other choices</summary>'+[2,3,4].filter(j=>j!==g[i]).map(j=>{let z=decode(i,j);return '<p><b>'+z.text+'</b></p>'+sub(z.why)}).join('')+'</details>'+(n%5===0?results(g):'')
 }
 if(n===20)return head('2030 · Game complete','How your choices held up')+b('Start a new run','restart')+b('Take it into the field','plan','soft')+results(g);
 let year=Math.floor(n/5),left=15-(n%5?totals(g).h:0),reserve=4-n%5;
 return head((2027+year)+' / '+arcs[year],cases[n][0])+spread('Decision '+(n+1)+' of 20',left+'h left')+track(left/15*100)+sub('One 15-hour week per game year. Reserve 1 hour for each remaining decision.')+card('<p>'+cases[n][1]+'</p>')+
 [2,3,4].map(j=>{let o=decode(n,j),lock=o.h>left-reserve;return '<button class="choice" data-a="pick:'+j+'" '+(lock?'disabled':'')+'>'+sub(o.h+' HOUR'+(o.h>1?'S':'')+(lock?' · OVER BUDGET':''))+o.text+'</button>'}).join('')+
 '<details><summary>Scenario scores so far</summary>'+results(g)+'</details>'+b('Restart this run','restart','border')
}
function audit(){
 return head('Task audit','Where does your week go?')+sub('Edit these five sample tasks. Estimate weekly hours and the share a tool could do if adoption were complete. No percentage here is a forecast.')+
 s.tasks.map((t,i)=>'<details '+(i===0?'open':'')+'><summary>'+esc(t.name)+' · '+t.h+'h</summary>'+field('Paid task','name'+i,t.name)+num('Hours per week','h'+i,t.h,168)+field('Potentially automated · <span id="val'+i+'">'+t.r+'</span>%','r'+i,t.r,'range','min="0" max="100" step="5"')+area('Responsibility to own within six months','move'+i,t.move)+'</details>').join('')+
 '<h2>Test adoption assumptions</h2>'+sub('How much of that potential is actually used? Change each percentage to explore a different future.')+worlds.map((w,i)=>field(w[0]+' · <span id="rate'+i+'">'+s.rates[i]+'</span>%','a'+i,s.rates[i],'range','min="0" max="100" step="5"')).join('')+'<div id="calc">'+auditResult()+'</div>'+b('Save and plan my next move','plan')+sub('Edits save on this device.')
}
function auditResult(){
 let hours=sum(s.tasks.map(t=>t.h)),pot=s.tasks.map(t=>t.h*t.r/100),total=sum(pot),i=pot.indexOf(Math.max(...pot)),t=s.tasks[i];
 if(hours>168)return note('These hours exceed one week. Check for overlapping tasks.');
 if(!hours)return note('Enter your weekly hours above to start the stress test.');
 return card(tag('Weekly exposure · '+round(hours)+'h logged')+worlds.map(([w],j)=>spread(w,round(total*s.rates[j]/100)+'h')+track(total*s.rates[j]/hours,true)).join('')+sub('Hours × automatable share × adoption. Exposure measures tasks, not probability of losing a job.'))+(total?note('<b>Start with '+esc(t.name)+'</b><br>'+round(pot[i])+'h of potential exposure each week.<br>'+esc(t.move||'Ask to own the exception review. Track one failure from detection to an accepted fix.')):'')
}
function cash(){
 return head('Personal worksheet','Stress-test cash flow')+sub('Enter your own monthly figures in rupees. Leave them at zero for a blank worksheet. These are planning examples, not investment recommendations.')+
 card(['Take-home salary','Essential spending','Other recurring net cash inflow','Accessible emergency cash','Monthly net income from owned assets'].map((l,i)=>num(l,'c'+i,s.cash[i])).join('')+sub('Avoid double counting. Only include realized net inflows. One-off pilot receipts are kept separate.'))+
 '<div id="money">'+cashResult()+'</div>'+note('Try setting salary to zero. Which essential expenses still have coverage? What depends on a single customer?')
}
function cashResult(){
 let [a,e,r,f,o]=s.cash,net=r+o,gap=Math.max(0,e-net),list=s.notes.filter(n=>n.path===1),paid=sum(list.map(n=>n.paid)),cost=sum(list.map(n=>n.cost)),hours=sum(list.map(n=>n.hours));
 return card(spread('Monthly balance',money(a+net-e))+'<hr>'+spread('Gap without salary',money(gap))+'<hr>'+spread('Cash runway',!e?'Enter spending':gap?round(f/gap)+' months':'Gap covered')+sub('Accessible cash ÷ monthly gap if salary stops. Assumes other inflows continue.'))+
 '<h2>Paid pilots · all time</h2>'+pair(stat(money(paid),'Received'),stat(money(cost),'Direct costs'))+card(spread('Net cash',money(paid-cost))+spread('Hours logged',round(hours)+'h')+spread('Net per hour',hours?money((paid-cost)/hours):'—')+track(paid/15000*100)+sub('₹15,000 cumulative receipts challenge. Largest single payment · '+money(list.reduce((m,n)=>Math.max(m,n.paid),0))+'. Before tax and unrecorded overhead.'))
}
function reviewProject(){
 let rows=records();if(!rows.length)return '';
 let got=i=>rows.some(n=>n.kind===i),total=k=>sum(rows.map(n=>n[k])),net=total('paid')-total('cost');
 let recommendation=!got(0)?'Confirm the decision maker and existing spend.':!got(1)?'Observe a specific failure and measure its frequency.':!got(2)?'Test an approved example and document where human review matters.':!got(3)?'Get the result checked against the original baseline.':!s.path?'Take the measured result to your manager. Agree who owns the next cycle.':!got(4)?'This is still unpaid. Test a capped paid engagement before building more.':net<=0?'Costs meet or exceed receipts. Review scope and price before taking on more work.':!got(5)?'One payment proves a sale. Ask for a second cycle before calling this recurring.':'You logged a repeat order. Check that the next payment arrives and measure the time per batch.';
 return card(tag('Project review')+'<h3>'+esc(project())+'</h3>'+sub(round(total('hours'))+' hours logged'+(s.path?' · '+money(net)+' net cash':''))+note(recommendation)+sub('Based on self-reported entries. A logged outcome can be a failure.'))
}
function log(){
 let list=s.notes.map((n,i)=>({n,i})).filter(({n})=>n.path===s.path&&n.project===project()).sort((a,c)=>Number(due().includes(c.n))-Number(due().includes(a.n))||c.n.day.localeCompare(a.n.day));
 return head('Real activity','Field journal')+tabs(paths,s.path,'path')+projectBar()+sub('Use anonymous labels and approved examples. Keep names, client records and confidential material out of this app.')+
 b('＋  Log activity','new:0')+b('Weekly plan','plan','soft')+reviewProject()+
 (due().some(n=>n.path!==s.path||n.project!==project())?note('Also due · '+Array.from(new Set(due().filter(n=>n.path!==s.path||n.project!==project()).map(n=>paths[n.path]+' / '+esc(n.project)))).join(', ')):'')+
 (list.length?'<h2>'+list.length+' entries</h2>'+list.map(({n,i})=>'<details><summary>'+pill(kinds[n.kind])+' '+(due().includes(n)?'<span class="pill orange">Due</span>':'')+'<h3>'+esc(n.alias||n.what.slice(0,60))+'</h3>'+sub(esc(n.day)+' · '+n.hours+'h'+(n.paid?' · '+money(n.paid):''))+'</summary><p>'+esc(n.what)+'</p>'+sub(esc(n.check))+(n.next?note(esc(n.next)+' · '+esc(n.follow)+(n.done?' ✓':''))+b(n.done?'Reopen follow-up':'Mark follow-up done','done:'+i,'soft'):'')+b('Edit entry','edit:'+i,'border')+'</details>').join(''):note('No activity recorded yet. Start with one real conversation.'))+b('Backup & privacy','settings','border')
}
function entry(){
 let n=editing.data;
 let prompts=[['What broke, and who owns the budget?','What did the person actually agree to?'],['Describe the observed handoff or physical constraint','Baseline · frequency × time or direct cost'],['What did AI claim? What was wrong or uncertain?','Verified truth, source and the human release rule'],['What did you deliver?','Before → after, same units, and who accepted it'],['Which agreed deliverable was paid for?','Payment reference alias and acceptance evidence'],['What work came back in a later cycle?','Who committed, what scope and by when?']][n.kind];
 return head(paths[s.path]+' · '+esc(project()),'Record field evidence')+sub('Keep notes anonymous. Record actual activity only.')+card('<label>Evidence type<select id="kind">'+kinds.slice(0,s.path?6:4).map((k,i)=>'<option value="'+i+'" '+(i===n.kind?'selected':'')+'>'+k+'</option>').join('')+'</select></label>'+field('Activity date','day',n.day,'date','max="'+date()+'"')+field('Project or contact alias','alias',n.alias)+area(prompts[0],'what',n.what)+area(prompts[1],'check',n.check)+num('Time spent · hours','hours',n.hours,168)+(s.path?num('Direct cost · ₹','cost',n.cost)+(n.kind===4?num('Cash received · ₹','paid',n.paid):''):'')+field('Follow-up date (optional)','next',n.next,'date')+field('Next action','follow',n.follow))+b('Save entry','store')+b('Cancel','log','soft')+(editing.i>=0?b('Delete entry','remove','border hot'):'')
}
function plan(){
 return head('A week outside 10–8','Make one commitment')+sub('Your default target is three hours of conversations. The game uses a separate 15-hour budget.')+
 card(num('Conversation goal · hours/week','goal',s.goal,168)+area('One action this week','plan',s.plan)+area('Evidence that would change your mind','target',s.target)+field('Review on','when',s.when,'date'))+
 b('Save plan','home')+note('Try a 15-minute call with a known operator. Ask about the last failed order, the actual cost and what happened on the next order. Stop if there is no recurring problem or no buyer.')
}
function learn(){
 let lessons=[
 ['A rejected claim is an exposure. It becomes a measurable loss only after eligibility, alternatives and recovery are checked.','Ask for the last three failures. Separate lost margin, time spent and cash actually recovered.','1,000 leads × ₹100 ad cost is ₹1 lakh of spend. If 5% disappear, ₹5,000 is the associated spend. Profit lost is unknown.'],
 ['A relationship is useful when somebody trusts you with a real decision.','Ask a known operator for one introduction. Offer to return an anonymized process sketch for correction.','A technician uses your tool. The distributor may approve its purchase. Ask who pays for the workaround today.'],
 ['Small error rates can hide expensive failures. Decide what evidence is required before release.','Compare one approved AI output against an independent source. Record the error and when a human must intervene.','99 correct invoices out of 100 still leave the largest invoice unchecked if sampling missed it. Segment by value.'],
 ['A screen describes recorded stock. The warehouse determines what can ship.','With authorization, watch one handoff. Check availability, condition and timing with responsible staff.','Ten units on screen, three reserved and two damaged leave five usable if those groups do not overlap.'],
 ['Recurring income needs a repeated need, an owner and acceptable delivery cost.','Separate one-off payment, repeat order and cash collected. Record reviewer fees and your hours.','₹15,000 received less ₹5,000 direct cost over 20 hours leaves ₹500/hour before overhead. A renewal remains unproven.']
 ];
 return head('Five short lessons','What to practise')+lessons.map((l,i)=>'<details><summary>0'+(i+1)+' · '+pillars[i]+'</summary><p>'+l[0]+'</p>'+note(l[2])+sub(l[1])+b('Open field journal','log','soft')+'</details>').join('')+
 '<h2>Three possible futures</h2>'+worlds.map(w=>card('<h3>'+w[0]+'</h3><p>'+w[1]+'</p>')).join('')+note('These are hypothetical scenarios from your brief. No probabilities, wage projections or predicted returns are used. Test the assumptions against observations.')+b('Run your audit','audit')
}
function settings(){return head('Fieldwork 2030 · v1.0','Your data')+card('<h3>Offline by design</h3><p>The app stores entries on this device. It has no network permission. Clearing app storage or uninstalling removes the data.</p>'+sub('A backup contains plain JSON, including your notes and financial entries. Choose a private folder. Keep sensitive data out of your entries.')+b('Export backup','export')+b('Restore from backup','import','soft'))+b('Five pillars & scenario assumptions','learn','border')+b('Clear local data','reset','border hot')}
function render(top=true){
 let selected=views.indexOf(view);if(view==='entry'||view==='plan')selected=3;
 app.innerHTML='<header><strong>Fieldwork <span>2030</span></strong><button aria-label="Data and settings" data-a="'+(view==='settings'?'home':'settings')+'">'+(view==='settings'?'Close':icon(5))+'</button></header>'+(issue?note('Storage problem. Export your data before closing.'):'')+({home,play,audit,log,cash,entry,plan,learn,settings,projectForm})[view]();
 $('nav').innerHTML=views.map((v,i)=>b(icon(i)+titles[i],v,selected===i?'on':'')).join('');if(top)scrollTo(0,0)
}
function goBack(){if(view==='home')return false;perform(view==='entry'?'log':'home');return true}
function perform(action){
 let [a,z]=action.split(':'),i=+z;
 if(view==='entry'&&editing.dirty&&!['store','remove'].includes(a)&&!confirm('Discard unsaved entry changes?'))return;
 if(views.concat(['settings','plan','learn']).includes(a)){view=a;render();return}
 if(a==='project'){view='projectForm';render();return}
 if(a==='create'){let t=$('#newproject').value.trim();if(!t)return toast('Enter a project alias');s.projects[s.path]=t;view='log'}
 if(a==='path')s.path=i;
 if(a==='pick'){
 let n=s.game.length;if(n>=20||s.feedback)return;
 if(decode(n,i).h+(n%5?totals(s.game).h:0)+4-n%5>15)return;
 s.game.push(i);s.feedback=true}
 if(a==='next')s.feedback=false;
 if(a==='restart'){if(!confirm('Start a new game? Your field log and audit will stay.'))return;if(s.game.length===20)s.past=[s.game];s.game=[];s.feedback=false}
 if(a==='new'||a==='edit'){editing={dirty:false,i:a==='new'?-1:i,data:a==='new'?{day:date(),kind:i,path:s.path,project:project(),hours:0,cost:0,paid:0}:{...s.notes[i]}};view='entry'}
 if(a==='store'){
 let n=editing.data;
 if(!n.day||n.day>date()||!String(n.what||'').trim()||!String(n.check||'').trim())return toast('Enter a valid date, observation and evidence.');
 if(n.kind!==4)n.paid=0;
 if(n.kind===4&&!n.paid)return toast('Enter cash received, or log an outcome instead.');
 if(!n.next)n.done=false;
 if(editing.i<0)s.notes.unshift(n);else s.notes[editing.i]=n;
 view='log'}
 if(a==='done')s.notes[i].done=!s.notes[i].done;
 if(a==='remove'){if(!confirm('Delete this entry?'))return;s.notes.splice(editing.i,1);view='log'}
 if(a==='export'){if(window.Archive)Archive.write(JSON.stringify(s));else{let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));link.download='Fieldwork2030.json';link.click()}return}
 if(a==='import'){if(window.Archive)Archive.read();else{let f=document.createElement('input');f.type='file';f.onchange=()=>{let r=new FileReader();r.onload=()=>restore(r.result);r.readAsText(f.files[0])};f.click()}return}
 if(a==='reset'){if(!confirm('Erase all entries, money figures and game progress?'))return;s=fresh();issue=false;view='home'}
 save();render()
}
function restore64(data){try{restore(new TextDecoder().decode(Uint8Array.from(atob(data),x=>x.charCodeAt(0))))}catch(e){toast('Backup could not be read')}}
function restore(raw){try{let o=JSON.parse(raw);if(!valid(o))throw Error();if(!confirm('Replace all current entries with this backup?'))return;let old=s;s=o;issue=false;if(!save()){s=old;return}view='home';render();toast('Backup restored')}catch(e){toast('Invalid Fieldwork backup')}}
document.addEventListener('click',e=>{let el=e.target.closest('[data-a]');if(el&&!el.disabled)perform(el.dataset.a)});
document.addEventListener('input',e=>{
 let el=e.target,id=el.id,v=el.value,i=+id.slice(-1);
 if(id==='project'){s.projects[s.path]=v;save();render();return}
 if(el.type==='number'||el.type==='range'){v=Math.max(0,Math.min(+el.max,Number(v)||0));if(+el.value!==v)el.value=v}
 if(view==='entry'){let n=editing.data;editing.dirty=true;if(id==='kind'){n.kind=+v;render();return}if(id==='next')n.done=false;n[id]=v;return}
 if(view==='plan')s[id]=v;
 if(view==='cash'){s.cash[i]=v;$('#money').innerHTML=cashResult()}
 if(view==='audit'){if(id[0]==='a'){s.rates[i]=v;$('#rate'+i).textContent=v}else{let t=s.tasks[i];t[id.slice(0,-1)]=v;el.closest('details').querySelector('summary').textContent=t.name+' · '+t.h+'h';if(id[0]==='r')$('#val'+i).textContent=v}$('#calc').innerHTML=auditResult()}
 save()
});
render();
