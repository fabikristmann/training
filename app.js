const KEY='trainingsbuch', $=s=>document.querySelector(s), app=$('#app');
const ex=a=>a.map(([name,sets,target])=>({name,sets,target}));
const DEFAULT=[{name:'Push',ex:ex([['Liegestütze',4,'8-15'],['Kniebeugen Kurzhantel',4,'10-12'],['Schulterdrücken Kurzhantel',3,'8-12'],['Floor Press Kurzhantel',3,'10-12'],['Pike Push-ups',3,'6-10'],['Seitheben',3,'12-15'],['Trizepsdrücken über Kopf',2,'10-12']])},{name:'Pull',ex:ex([['Klimmzüge',4,'6-10'],['Einbeiniges rumänisches Kreuzheben (je Bein)',3,'8-12'],['Einarmiges Rudern (je Seite)',3,'8-12'],['Beinbeuger-Curls mit Band',3,'12-15'],['Chin-ups (Klimmzug im Untergriff)',2,'6-10'],['Reverse Flys',2,'12-15'],['Bizeps-Curls',2,'10-12'],['Dead Hang',2,'30s']])},{name:'Ganzkörper',ex:ex([['Kniebeugen Kurzhantel',3,'10-12'],['Klimmzüge',3,'6-10'],['Liegestütze',3,'8-15'],['Einbeiniges rumänisches Kreuzheben (je Bein)',3,'8-12'],['Schulterdrücken Kurzhantel',3,'8-12'],['Einarmiges Rudern (je Seite)',3,'8-12']])},{name:'Bauch',ex:ex([['Hängendes Knieheben',3,'8-12'],['Plank',3,'45s'],['Russian Twist',3,'12-16'],['Dead Bug',3,'10-12'],['Hollow Hold',3,'30s'],['Side Plank (1 Satz = links + rechts)',3,'30s'],['Reverse Crunch',3,'12-15']])}];
const BANDS=['Ohne Band','Lila (wenig)','Grün (mittel)','Blau (viel)'];
let bodyEdit=false,metric=0,month=new Date(),sel=new Date().toDateString(),editH=null;
let S={plans:DEFAULT,history:[],body:[],active:null}, view='home', edit=0, lock, buzzed;
try{S={...S,...JSON.parse(localStorage.getItem(KEY))}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){app.insertAdjacentHTML('afterbegin','<section>Speichern fehlgeschlagen. Bitte Backup exportieren.</section>')}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=ms=>{const s=Math.max(0,ms/1000|0);return (s/60|0)+':'+String(s%60).padStart(2,'0')};
const btn=(t,a,c='')=>`<button class="${c}" onclick="${a}">${t}</button>`;
function go(v){view=v;render()}
function weekCount(){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return S.history.filter(h=>h.date>=d.getTime()).length}
const PARTS=[['Gewicht','kg',['gew']],['Hals','cm',['hals']],['Brust','cm',['brust']],['Bauch','cm',['bauch']],['Hüfte','cm',['huefte']],['Arme','cm',['armR','armL']],['Beine','cm',['beinR','beinL']],['Waden','cm',['wadeR','wadeL']]];
const label=(p,i)=>p[0]+(p[2].length>1?[' rechts',' links'][i]:'');
const vals=b=>{if(b.m)return b.m;const v=b.v||[];return{gew:v[0],brust:v[1],bauch:v[2],huefte:v[3],armR:v[4],beinR:v[5]}};
const latest=k=>{for(let i=S.body.length-1;i>=0;i--){const v=vals(S.body[i])[k];if(v)return v}return''};
const day=t=>new Date(t).toLocaleDateString('de-DE');
function home(){const n=weekCount(),a=S.active;
 return `<h1>Trainingsbuch</h1><section><div class="big">${n}</div>${n==1?'Workout':'Workouts'} diese Woche</section>
 <section>${a?`<b>${esc(a.plan.name)}</b> läuft noch.${btn('Training fortsetzen',"go('live')",'p w')}`:`<select id="sel" class="w">${S.plans.map((p,i)=>`<option value="${i}">${esc(p.name)}</option>`).join('')}</select>${btn('Training starten','start()','p w big-btn')}`}</section>
 <section>Gewicht: <b>${latest('gew')?esc(latest('gew'))+' kg':'noch kein Wert'}</b>${btn('Körperdaten aktualisieren',"bodyEdit=true;go('koerper')",'w')}</section>
 <h2>Backup</h2><section>${btn('Daten exportieren','exportData()','w')}<p class="mut">Backup wiederherstellen:</p><input type="file" accept=".json" class="w" onchange="importData(this.files[0])"></section>`}
function koerper(){const d=S.body.at(-1),p=PARTS[metric];
 const form=bodyEdit?`<section>${PARTS.flatMap(p=>p[2].map((k,i)=>`<div class="row"><span>${label(p,i)} (${p[1]})</span><input class="m" data-k="${k}" inputmode="decimal" value="${esc(latest(k))}"></div>`)).join('')}${btn('Werte speichern','saveBody()','p w')}${btn('Abbrechen','bodyEdit=false;render()','w')}</section>`
 :`<section>${PARTS.flatMap(p=>p[2].map((k,i)=>`<div class="row"><span>${label(p,i)}</span><b class="val">${latest(k)?esc(latest(k))+' '+p[1]:'–'}</b></div>`)).join('')}<p class="mut">${d?'Stand '+day(d.date):'Noch keine Werte'}</p>${btn('Daten aktualisieren','bodyEdit=true;render()','p w')}</section>`;
 return `<h1>Körperdaten</h1>${form}<h2>Entwicklung</h2><section><select class="w" onchange="metric=+this.value;render()">${PARTS.map((x,i)=>`<option value="${i}" ${i==metric?'selected':''}>${x[0]} (${x[1]})</option>`).join('')}</select>${chart(p)}</section>
 ${S.body.length?`<h2>Einträge</h2><section>${S.body.map((b,i)=>`<div class="row"><span>${day(b.date)}${vals(b).gew?', '+esc(vals(b).gew)+' kg':''}</span>${btn('Löschen',`delBody(${i})`,'s del')}</div>`).reverse().join('')}</section>`:''}`}
function delBody(i){if(confirm('Diesen Eintrag löschen?')){S.body.splice(i,1);save();render()}}
function chart(p){const series=p[2].map(k=>S.body.map(b=>({t:b.date,y:parseFloat(String(vals(b)[k]||'').replace(',','.'))})).filter(q=>q.y>0));
 const all=series.flat();if(!all.length)return '<p class="mut">Speichere Werte, dann erscheint hier der Verlauf.</p>';
 const t0=Math.min(...all.map(q=>q.t)),t1=Math.max(...all.map(q=>q.t)),lo=Math.min(...all.map(q=>q.y)),hi=Math.max(...all.map(q=>q.y));
 const x=t=>t1>t0?12+(t-t0)/(t1-t0)*296:160,y=v=>hi>lo?140-(v-lo)/(hi-lo)*120:80,col=['var(--acc)','var(--warn)'];
 return `<svg viewBox="0 0 320 160" width="100%">${series.map((q,i)=>`<polyline fill="none" stroke="${col[i]}" stroke-width="3" points="${q.map(o=>x(o.t)+','+y(o.y)).join(' ')}"/>${q.map(o=>`<circle cx="${x(o.t)}" cy="${y(o.y)}" r="4" fill="${col[i]}"/>`).join('')}`).join('')}</svg>
 <div class="row mut"><span>${day(t0)}</span><span class="val">${day(t1)}</span></div><div>Min ${lo}, Max ${hi} ${p[1]}${p[2].length>1?'. <b style="color:var(--acc)">Rechts</b>, <b style="color:var(--warn)">Links</b>':''}</div>`}
function saveBody(){const m={};document.querySelectorAll('.m').forEach(i=>m[i.dataset.k]=i.value.trim());S.body.push({date:Date.now(),m});bodyEdit=false;save();render()}
function kalender(){const y=month.getFullYear(),mo=month.getMonth(),off=(new Date(y,mo,1).getDay()+6)%7,len=new Date(y,mo+1,0).getDate(),key=t=>new Date(t).toDateString();
 let c=['Mo','Di','Mi','Do','Fr','Sa','So'].map(d=>`<span class="mut">${d}</span>`).join('')+'<span></span>'.repeat(off);
 for(let d=1;d<=len;d++){const k=new Date(y,mo,d).toDateString(),t=S.history.filter(h=>key(h.date)==k);c+=btn(`${d}<small>${t.map(h=>esc(h.plan.slice(0,5))).join(' ')}</small>`,`sel='${k}';editH=null;render()`,(t.length?'p':'')+(k==sel?' on':''))}
 const list=S.history.map((h,i)=>[h,i]).filter(([h])=>key(h.date)==sel);
 return `<h1>Kalender</h1><div class="row">${btn('‹','shift(-1)','s')}<h2 style="margin:0;text-align:center">${month.toLocaleDateString('de-DE',{month:'long',year:'numeric'})}</h2>${btn('›','shift(1)','s')}</div><div class="cal">${c}</div>
 ${list.map(([h,i])=>`<section><h2 style="margin:0">${esc(h.plan)}</h2><div class="mut">${day(h.date)}</div>${h.ex.map((e,j)=>`<p><b>${esc(e.name)}</b></p>${editH===i?e.sets.map((q,n)=>`<div class="row"><input type="number" aria-label="Wiederholungen oder Sekunden" value="${q.r}" onchange="S.history[${i}].ex[${j}].sets[${n}].r=+this.value;save()"><input type="number" step="0.5" aria-label="kg" value="${q.kg}" onchange="S.history[${i}].ex[${j}].sets[${n}].kg=+this.value;save()"><span class="s">kg</span></div>`).join(''):e.sets.map(q=>q.r+(q.kg?` (${q.kg} kg)`:'')).join(' / ')}`).join('')}
 <div class="row">${btn(editH===i?'Fertig':'Bearbeiten',`editH=${editH===i?null:i};render()`)}${btn('Löschen',`delH(${i})`)}</div></section>`).join('')||'<p class="mut">Tippe auf einen markierten Tag, um das Training zu sehen.</p>'}`}
function shift(d){month=new Date(month.getFullYear(),month.getMonth()+d,1);render()}
function delH(i){if(confirm('Dieses Training löschen?')){S.history.splice(i,1);editH=null;save();render()}}
function exportData(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='training-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click()}
async function importData(f){try{const d=JSON.parse(await f.text());if(![d.plans,d.history,d.body].every(Array.isArray))throw 0;if(!confirm('Aktuelle Daten durch das Backup ersetzen?'))return;S=d;save();render()}catch(e){alert('Das ist keine gültige Backup-Datei.')}}
function plans(){
 const p=S.plans[edit];
 return `<h1>Trainingspläne</h1><div class="row"><select onchange="edit=+this.value;render()">${S.plans.map((x,i)=>`<option value="${i}" ${i==edit?'selected':''}>${esc(x.name)}</option>`).join('')}</select>${btn('Neu','newPlan()','s')}</div>
 ${p?`<input class="w" value="${esc(p.name)}" onchange="S.plans[edit].name=this.value;save();render()"><p class="mut">Übung, Sätze, Wiederholungen (z. B. 8-12 oder 30s)</p>${p.ex.map((e,i)=>`<section><input class="w" value="${esc(e.name)}" onchange="set(${i},'name',this.value)"><div class="row"><input type="number" min="1" value="${e.sets}" onchange="set(${i},'sets',Math.max(1,+this.value|0))"><input value="${esc(e.target)}" onchange="set(${i},'target',this.value)">${btn('✕',`S.plans[edit].ex.splice(${i},1);save();render()`,'s')}</div></section>`).join('')}
 ${btn('Übung hinzufügen',"S.plans[edit].ex.push({name:'Neue Übung',sets:3,target:'8-12'});save();render()",'p w')}${btn('Plan löschen','delPlan()','w')}`:''}`}
function set(i,k,v){S.plans[edit].ex[i][k]=v;save()}
function newPlan(){S.plans.push({name:'Neuer Plan',ex:[]});edit=S.plans.length-1;save();render()}
function delPlan(){if(confirm('Diesen Plan löschen?')){S.plans.splice(edit,1);edit=0;save();render()}}
function start(){const p=S.plans[$('#sel').value];if(!p||!p.ex.length)return alert('Dieser Plan hat noch keine Übungen.');
 S.active={plan:structuredClone(p),date:Date.now(),i:0,n:0,log:p.ex.map(()=>[]),undo:[],rest:null,paused:null};save();go('live')}
const last=name=>{for(let h=S.history.length-1;h>=0;h--){const e=S.history[h].ex.find(x=>x.name==name&&x.sets.length);if(e)return e.sets}};
const isTime=e=>/\d\s*s$/i.test(e.target);
function live(){
 const a=S.active,e=a.plan.ex[a.i],l=last(e.name),prev=a.log[a.i].filter(Boolean).at(-1)||(l&&(l[a.n]||l.at(-1))),t=isTime(e);
 if(a.paused)return `<h1>Pause</h1><section>${btn('Weitertrainieren','pause()','p w')}${btn('Training beenden','finish()','w')}${btn('Zum Startbildschirm',"go('home')",'w')}</section>`;
 const N=a.plan.ex.length;
 return `<div class="row">${btn('Pausieren','pause()')}${btn('Beenden',"if(confirm('Training beenden?'))finish()")}</div>
 <div class="row"><b>Übung ${a.i+1}/${N}</b><span id="total" class="val mut"></span></div><div class="bar"><i style="width:${a.i/N*100}%"></i></div>
 <h1 class="exname">${esc(e.name)}</h1>
 <div class="lamps" role="img" aria-label="Satz ${a.n+1} von ${e.sets}">${Array.from({length:+e.sets},(_,n)=>`<i class="${n<a.n?(a.log[a.i][n]?'done':'skipped'):n==a.n?'now':''}">${n<a.n&&a.log[a.i][n]?'✓':n+1}</i>`).join('')}</div>
 <div class="satz">Satz ${a.n+1} von ${e.sets}, Ziel ${esc(e.target)}</div>
 <div class="mut">${l?'Letztes Mal: '+l.map(s=>s.r+(t?' s':'')+(s.kg?` (${s.kg} kg)`:'')+(s.band?` (${s.band})`:'')).join(' / '):'Noch keine früheren Werte'}</div>
 <div class="timer" id="box"><div class="big" id="rest">0:00</div><span id="hint">Pause</span></div>
 <div class="row">${btn('−','kg(-1)','s')}<input id="kg" inputmode="decimal" value="${prev?.kg||0}" aria-label="Gewicht in kg"><span class="s">kg</span>${btn('+','kg(1)','s')}</div>
 ${/klimm|chin/i.test(e.name)?`<select id="band" class="w">${BANDS.map(b=>`<option ${prev?.band==b?'selected':''}>${b}</option>`).join('')}</select>`:''}
 ${t?'':`<div class="grid">${Array.from({length:12},(_,i)=>btn(i+5,`log(${i+5})`)).join('')}</div>`}
 <div class="row"><input id="own" type="number" min="1" placeholder="${t?'Sekunden':'Andere Anzahl'}" value="${t?parseInt(e.target):''}">${btn('Satz speichern',"log(+$('#own').value)",t?'p':'')}</div>
 <div class="row">${btn('Rückgängig','undo()')}${btn('Satz skippen','skip()')}${btn('Übung skippen','next()')}</div>`}
const kg=d=>{const i=$('#kg');i.value=Math.max(0,(parseFloat(i.value.replace(',','.'))||0)+d)};
const snap=()=>{const a=S.active;a.undo.push(JSON.stringify([a.i,a.n,a.log,a.rest]))};
function log(r){if(!(r>0))return;const a=S.active;snap();a.log[a.i].push({r,kg:parseFloat($('#kg').value.replace(',','.'))||0,band:$('#band')?.value});a.rest=Date.now();buzzed=false;advance()}
function skip(){const a=S.active;snap();a.log[a.i].push(null);advance()}
function advance(){const a=S.active;if(++a.n>=a.plan.ex[a.i].sets){a.i++;a.n=0}step()}
function next(){const a=S.active;snap();a.i++;a.n=0;step()}
function step(){if(S.active.i>=S.active.plan.ex.length)return finish();save();render()}
function undo(){const a=S.active,u=a.undo.pop();if(u){[a.i,a.n,a.log,a.rest]=JSON.parse(u);save();render()}}
function pause(){const a=S.active;if(a.paused){const d=Date.now()-a.paused;a.date+=d;if(a.rest)a.rest+=d;a.paused=null}else a.paused=Date.now();save();render()}
function finish(){const a=S.active,done=a.plan.ex.map((e,i)=>({name:e.name,sets:a.log[i].filter(Boolean)})).filter(e=>e.sets.length);S.active=null;
 if(done.length){S.history.push({date:a.date,end:Date.now(),plan:a.plan.name,ex:done});save();exportData()}else save();go('home')}
async function wake(){try{if(view=='live'&&document.visibilityState=='visible'){if(!lock||lock.released)lock=await navigator.wakeLock.request('screen')}else{await lock?.release()}}catch(e){}}
function tick(){const a=S.active;if(view!='live'||!a||a.paused)return;const ms=a.rest?Date.now()-a.rest:0,late=ms>=90000;
 $('#rest').textContent=fmt(ms);$('#total').textContent=fmt(Date.now()-a.date)+' min';$('#box').classList.toggle('late',late);$('#hint').textContent=late?'Bereit für den nächsten Satz':'Pause';
 if(late&&!buzzed){buzzed=true;navigator.vibrate?.(200)}}
function render(){if(view=='live'&&!S.active)view='home';app.innerHTML={home,plans,kalender,koerper,live}[view]();
 $('nav').hidden=view=='live';$('nav').innerHTML=[['home','Home'],['plans','Pläne'],['kalender','Kalender'],['koerper','Körperdaten']].map(([v,t])=>btn(t,`go('${v}')`,v==view?'p':'')).join('');tick();wake()}
setInterval(tick,500);document.addEventListener('visibilitychange',wake);
navigator.serviceWorker?.register('sw.js');navigator.storage?.persist?.();
if(S.ver!=2){S.plans=[...structuredClone(DEFAULT),...S.plans.filter(p=>!DEFAULT.some(d=>d.name==p.name))];S.ver=2;save()}
render();
