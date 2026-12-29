const KEY='trainingsbuch', $=s=>document.querySelector(s), app=$('#app');
const ex=a=>a.map(([name,sets,target])=>({name,sets,target}));
const DEFAULT=[
{name:'Push',ex:ex([['Liegestütze',4,'8-15'],['Schulterdrücken Kurzhantel',4,'8-12'],['Floor Press Kurzhantel',3,'10-12'],['Pike Push-ups',3,'6-10'],['Seitheben',3,'12-15'],['Trizepsdrücken über Kopf',3,'10-12']])},
{name:'Pull',ex:ex([['Klimmzüge',4,'6-10'],['Einarmiges Rudern (je Seite)',4,'8-12'],['Chin-ups (Klimmzug im Untergriff)',3,'6-10'],['Reverse Flys',3,'12-15'],['Hammer Curls',3,'10-12'],['Dead Hang',3,'30s']])},
{name:'Ganzkörper',ex:ex([['Goblet Squat',4,'10-12'],['Klimmzüge',3,'6-10'],['Liegestütze',3,'8-15'],['Rumänisches Kreuzheben',3,'10-12'],['Ausfallschritte (je Bein)',3,'8-10'],['Kurzhantel-Thrusters',3,'8-12']])},
{name:'Bauch',ex:ex([['Hängendes Knieheben',3,'8-12'],['Plank',3,'45s'],['Russian Twist',3,'12-16'],['Dead Bug',3,'10-12'],['Hollow Hold',3,'30s'],['Side Plank (je Seite)',3,'30s'],['Reverse Crunch',3,'12-15']])}];
const BANDS=['Ohne Band','Lila (wenig)','Grün (mittel)','Blau (viel)'], M=['Gewicht (kg)','Brust (cm)','Bauch (cm)','Hüfte (cm)','Arm (cm)','Bein (cm)'];
let S={plans:DEFAULT,history:[],body:[],active:null}, view='home', edit=0, lock, buzzed;
try{S={...S,...JSON.parse(localStorage.getItem(KEY))}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){app.insertAdjacentHTML('afterbegin','<section>Speichern fehlgeschlagen. Bitte Backup exportieren.</section>')}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=ms=>{const s=Math.max(0,ms/1000|0);return (s/60|0)+':'+String(s%60).padStart(2,'0')};
const btn=(t,a,c='')=>`<button class="${c}" onclick="${a}">${t}</button>`;
function go(v){view=v;render()}
function weekCount(){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return S.history.filter(h=>h.date>=d.getTime()).length}
function home(){
 const b=S.body.at(-1)||{v:[]}, n=weekCount(), a=S.active;
 return `<h1>Trainingsbuch</h1><section><div class="big">${n}</div>${n==1?'Workout':'Workouts'} diese Woche</section>
 <section>${a?`<b>${esc(a.plan.name)}</b> läuft noch.${btn('Training fortsetzen',"go('live')",'p w')}`:`<select id="sel" class="w">${S.plans.map((p,i)=>`<option value="${i}">${esc(p.name)}</option>`).join('')}</select>${btn('Training starten','start()','p w')}`}${btn('Trainingspläne bearbeiten',"go('plans')",'w')}</section>
 <h2>Körper</h2><section>${M.map((m,i)=>`<div class="row"><span>${m}</span><input class="s m" inputmode="decimal" style="flex-basis:90px" value="${esc(b.v[i]??'')}"></div>`).join('')}${btn('Werte speichern','saveBody()','w')}<div class="mut">${b.date?'Stand '+new Date(b.date).toLocaleDateString('de-DE'):'Noch keine Werte'}</div></section>
 <h2>Backup</h2><section>${btn('Daten exportieren','exportData()','w')}<p class="mut">Backup wiederherstellen:</p><input type="file" accept=".json" class="w" onchange="importData(this.files[0])"></section>`}
function saveBody(){S.body.push({date:Date.now(),v:[...document.querySelectorAll('.m')].map(i=>i.value.trim())});save();render()}
function exportData(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='training-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click()}
async function importData(f){try{const d=JSON.parse(await f.text());if(![d.plans,d.history,d.body].every(Array.isArray))throw 0;if(!confirm('Aktuelle Daten durch das Backup ersetzen?'))return;S=d;save();render()}catch(e){alert('Das ist keine gültige Backup-Datei.')}}
function plans(){
 const p=S.plans[edit];
 return `${btn('Zurück',"go('home')")}<h1>Trainingspläne</h1><div class="row"><select onchange="edit=+this.value;render()">${S.plans.map((x,i)=>`<option value="${i}" ${i==edit?'selected':''}>${esc(x.name)}</option>`).join('')}</select>${btn('Neu','newPlan()','s')}</div>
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
 const a=S.active,e=a.plan.ex[a.i],l=last(e.name),prev=a.log[a.i].at(-1)||(l&&(l[a.n]||l.at(-1))),t=isTime(e);
 if(a.paused)return `<h1>Pause</h1><section>${btn('Weitertrainieren','pause()','p w')}${btn('Training beenden','finish()','w')}${btn('Zum Startbildschirm',"go('home')",'w')}</section>`;
 return `<div class="row">${btn('Pausieren','pause()')}${btn('Beenden',"if(confirm('Training beenden?'))finish()")}</div>
 <p class="mut">${esc(a.plan.name)}, Übung ${a.i+1} von ${a.plan.ex.length}, <span id="total"></span></p>
 <h1>${esc(e.name)}</h1><b>Satz ${a.n+1}/${e.sets}</b>, Ziel ${esc(e.target)}
 <div class="mut">${l?'Letztes Mal: '+l.map(s=>s.r+(t?' s':'')+(s.kg?` (${s.kg} kg)`:'')+(s.band?` (${s.band})`:'')).join(' / '):'Noch keine früheren Werte'}</div>
 <div class="timer" id="box"><div class="big" id="rest">0:00</div><span id="hint">Pause</span></div>
 <div class="row">${btn('−','kg(-1)','s')}<input id="kg" inputmode="decimal" value="${prev?.kg||0}" aria-label="Gewicht in kg"><span class="s">kg</span>${btn('+','kg(1)','s')}</div>
 ${/klimm|chin/i.test(e.name)?`<select id="band" class="w">${BANDS.map(b=>`<option ${prev?.band==b?'selected':''}>${b}</option>`).join('')}</select>`:''}
 ${t?'':`<div class="grid">${Array.from({length:11},(_,i)=>btn(i+6,`log(${i+6})`)).join('')}</div>`}
 <div class="row"><input id="own" type="number" min="1" placeholder="${t?'Sekunden':'Andere Anzahl'}" value="${t?parseInt(e.target):''}">${btn('Satz speichern',"log(+$('#own').value)",t?'p':'')}</div>
 <div class="row">${btn('Rückgängig','undo()')}${btn('Satz skippen','skip()')}${btn('Übung skippen','next()')}</div>`}
const kg=d=>{const i=$('#kg');i.value=Math.max(0,(parseFloat(i.value.replace(',','.'))||0)+d)};
const snap=()=>{const a=S.active;a.undo.push(JSON.stringify([a.i,a.n,a.log,a.rest]))};
function log(r){if(!(r>0))return;const a=S.active;snap();a.log[a.i].push({r,kg:parseFloat($('#kg').value.replace(',','.'))||0,band:$('#band')?.value});a.rest=Date.now();buzzed=false;advance()}
function skip(){snap();advance()}
function advance(){const a=S.active;if(++a.n>=a.plan.ex[a.i].sets){a.i++;a.n=0}step()}
function next(){const a=S.active;snap();a.i++;a.n=0;step()}
function step(){if(S.active.i>=S.active.plan.ex.length)return finish();save();render()}
function undo(){const a=S.active,u=a.undo.pop();if(u){[a.i,a.n,a.log,a.rest]=JSON.parse(u);save();render()}}
function pause(){const a=S.active;if(a.paused){const d=Date.now()-a.paused;a.date+=d;if(a.rest)a.rest+=d;a.paused=null}else a.paused=Date.now();save();render()}
function finish(){const a=S.active,done=a.plan.ex.map((e,i)=>({name:e.name,sets:a.log[i]})).filter(e=>e.sets.length);S.active=null;
 if(done.length){S.history.push({date:a.date,end:Date.now(),plan:a.plan.name,ex:done});save();exportData()}else save();go('home')}
async function wake(){try{if(view=='live'&&document.visibilityState=='visible'){if(!lock||lock.released)lock=await navigator.wakeLock.request('screen')}else{await lock?.release()}}catch(e){}}
function tick(){const a=S.active;if(view!='live'||!a||a.paused)return;const ms=a.rest?Date.now()-a.rest:0,late=ms>=90000;
 $('#rest').textContent=fmt(ms);$('#total').textContent=fmt(Date.now()-a.date)+' min';$('#box').classList.toggle('late',late);$('#hint').textContent=late?'Bereit für den nächsten Satz':'Pause';
 if(late&&!buzzed){buzzed=true;navigator.vibrate?.(200)}}
function render(){if(view=='live'&&!S.active)view='home';app.innerHTML={home,plans,live}[view]();tick();wake()}
setInterval(tick,500);document.addEventListener('visibilitychange',wake);
navigator.serviceWorker?.register('sw.js');navigator.storage?.persist?.();render();
