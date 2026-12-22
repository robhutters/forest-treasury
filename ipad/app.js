"use strict";
if(!Element.prototype.replaceChildren){
 Element.prototype.replaceChildren=function(...items){
  this.textContent="";
  items.forEach(item=>this.appendChild(item));
 };
}

const names=['Life','Treasures','Mana','Spiders','Creatures','Tax','Opponent','Seedborn Muse','Wilderness Reclamation','Radagast','Monarchy'];
const initial=[40,0,0,0,0,0,40,0,0,0,0],key='ipad-test-treasury-v1';
const phases=['Start of turn','Main phase 1','Combat','Main phase 2','End of turn'];
const defaults=[0,6,5,7,8,9,10]; const steps=['Untap · Upkeep · Draw','Play land · Cast spells','Attackers · Blockers · Damage','Cast spells · Activate abilities','End step · Cleanup'];
let custom=[],rules=[],done=[],direction=0,customBrowse=false,controllerPreferred=true;
let values=initial.slice(),enabled=defaults.slice(),selected=0,phase=0,mode='counter',monarch=false,storageOK=true;
try{const s=JSON.parse(localStorage.getItem(key));if(s){controllerPreferred=s.controllerPreferred!==false;if(s.version===6){custom=Array.isArray(s.custom)?s.custom:[];rules=Array.isArray(s.rules)?s.rules:[];done=Array.isArray(s.done)?s.done:[];names.push(...custom);initial.push(...custom.map(()=>0));}if(Array.isArray(s.values)&&([6,7,11].includes(s.values.length)||s.values.length===names.length)&&s.values.every(Number.isFinite))values=s.values.concat(initial.slice(s.values.length));if(s.version>=5&&Array.isArray(s.enabled)){const a=[...new Set(s.enabled.filter(i=>Number.isInteger(i)&&i>=-rules.length&&i<names.length))];if(a.length)enabled=a;}if(enabled.includes(s.selected))selected=s.selected;else selected=enabled[0];if(Number.isInteger(s.phase)&&s.phase>=0&&s.phase<(s.version>=5?5:12))phase=s.version>=5?s.phase:([0,0,0,1,2,2,2,2,2,3,4,4][s.phase]||0);monarch=s.monarch===true;values[10]=Number(monarch);if(s.mode==='phase')mode='phase';}}catch(e){storageOK=false;}
const $=id=>document.getElementById(id),root=$('app');
function persist(){try{localStorage.setItem(key,JSON.stringify({version:6,custom,rules,done,values,enabled,selected,phase,mode,monarch,controllerPreferred}));storageOK=true;}catch(e){storageOK=false;}}
// Negative IDs keep reminder slots independent of numeric counter edits.
const ruleAt=i=>rules[-i-1];
const isToggle=i=>i<0||(i>=7&&i<=10);
const slotName=i=>i<0?ruleAt(i).name:names[i];
const slotOn=i=>i<0?ruleAt(i).on:values[i];
rules.forEach((r,j)=>{if(r.inGame!==false&&!enabled.includes(-j-1))enabled.push(-j-1);});

function pool(){return enabled.filter(i=>i!==0&&i!==6)}
let lastCustom;
function current(){return pool().includes(selected)?selected:pool().includes(lastCustom)?lastCustom:pool()[0]}
function reminders(){const r=[];if(phase===4&&monarch)r.push(['monarch','Draw a card','Monarch']);if(phase===4&&values[8])r.push(['wilderness','Untap your lands','Wilderness Reclamation']);if(phase===4&&values[7])r.push(['seedborn','Next opposing untap: untap your permanents','Seedborn Muse']);if(values[9])r.push(['radagast','Remember creature discount / flash','Radagast']);rules.forEach((x,i)=>{if(x.inGame!==false&&x.on&&x.phase===phase)r.push(['custom'+i,x.action,x.name])});return r;}
function render(){const isPhase=mode==='phase';$('tiles').hidden=isPhase;$('phase').hidden=!isPhase;$('mode').textContent=isPhase?'Counters':'Phases';$('phaseName').textContent=phases[phase];$('phaseInfo').textContent='TURN PHASE · '+(phase+1)+' / 5';updateControllerStatus();$('phaseSteps').textContent=steps[phase];const r=reminders();$('reminder').replaceChildren(...r.map(x=>{const li=document.createElement('li');li.textContent=x[1];
const source=document.createElement('span');
source.className='source';source.textContent=x[2];li.appendChild(source);return li;}));$('reminder').hidden=!r.length;root.classList.toggle('phase-view',isPhase);
if(isPhase){
 const list=$('reminder'),panel=list.parentNode;
 list.classList.remove('compact');
 if(panel.scrollHeight>panel.clientHeight)list.classList.add('compact');
 panel.scrollTop=0;
}
const tiles=$('tiles');tiles.replaceChildren();for(const i of [0,6,current()]){const tile=document.createElement('button');tile.className='tile'+(i===selected?' active':'');if(i===undefined){tile.textContent='Add counter';tile.dataset.action='manage';}else{tile.dataset.index=i;const label=document.createElement('span');label.className='label';label.textContent=slotName(i);const num=document.createElement('span');num.className='number';num.textContent=isToggle(i)?(slotOn(i)?'ON':'OFF'):values[i];if(isToggle(i))num.classList.add('toggleValue');tile.append(label,num);if(i!==0&&i!==6){tile.classList.add('cycling');if(direction)tile.classList.add(direction>0?'slideUp':'slideDown');}}tiles.append(tile);}direction=0;document.querySelector('[data-action=minus]').textContent=isPhase?'‹':'−';document.querySelector('[data-action=plus]').textContent=isPhase?'›':'+';$('status').textContent=!storageOK?'Storage unavailable':customBrowse?'CUSTOM COUNTER SELECTION · C to exit':'';}
function select(i){if(enabled.includes(i)||i===0||i===6){if(i!==0&&i!==6)lastCustom=i;else customBrowse=false;selected=i;persist();render();}}
function cycle(d){const a=pool();if(!a.length)return;direction=d;select(a[(a.indexOf(current())+d+a.length)%a.length]);}
function move(d){if(mode==='phase'){if(d>0&&phase===4)done=[];phase=(phase+d+5)%5;persist();render();}else cycle(d);}
function adjust(d){if(mode==='phase'){move(d);return;}if(isToggle(selected)){if(selected<0)ruleAt(selected).on=d>0;else values[selected]=d>0?1:0;monarch=!!values[10];persist();render();return;}const n=values[selected]+d*(selected===5?2:1);values[selected]=[0,6].includes(selected)?n:Math.max(0,n);persist();render();}
function toggle(){customBrowse=false;mode=mode==='phase'?'counter':'phase';persist();render();}
function updateChoiceCount(){const boxes=[...$('choices').querySelectorAll('input')];$('choiceCount').textContent=boxes.filter(b=>b.checked).length+' selected';}
function setup(){customBrowse=false;controllerInput.blur();const c=$('choices');c.replaceChildren();const groups=[['Game counters',[0,6,1,2,3,4,5]],['Abilities & reminders',[7,8,9,10]],['Card reminders',rules.map((_,j)=>-j-1)],['Custom counters',custom.map((_,j)=>j+11)]];for(const [title,indices] of groups){if(!indices.length)continue;const section=document.createElement('section'),h=document.createElement('h2'),grid=document.createElement('div');section.className='choiceGroup';h.textContent=title;grid.className='choiceGrid';for(const i of indices){const l=document.createElement('label'),b=document.createElement('input');b.type='checkbox';b.value=i;b.checked=enabled.includes(i);if(i===0||i===6){b.checked=true;b.disabled=true;l.title='Fixed gameplay counter';}l.append(b,' '+slotName(i));grid.append(l);}section.append(h,grid);c.append(section);}$('controllerPreference').checked=controllerPreferred;document.body.classList.add('setup-open');root.inert=true;$('setup').hidden=false;c.scrollTop=0;updateChoiceCount();}
$('choices').addEventListener('change',updateChoiceCount);
function setChoices(on){$('choices').querySelectorAll('input:not(:disabled)').forEach(b=>b.checked=on);updateChoiceCount();}
$('clearChoices').onclick=()=>setChoices(false);$('allChoices').onclick=()=>setChoices(true);
function closeSetup(){$('setup').hidden=true;document.body.classList.remove('setup-open');root.inert=false;}
$('cancel').onclick=()=>{closeSetup();};$('start').onclick=()=>{const a=Array.from($('choices').querySelectorAll('input:checked'),b=>Number(b.value));enabled=[...new Set([0,6,...a])];values=initial.slice();done=[];selected=0;lastCustom=undefined;phase=0;mode='counter';monarch=false;controllerPreferred=$('controllerPreference').checked;rules.forEach((r,j)=>{r.on=false;r.inGame=enabled.includes(-j-1);});closeSetup();persist();render();};
function toggleMonarch(){monarch=!monarch;values[10]=Number(monarch);persist();render();}
function action(a){if(a==='manage')manage();if(a==='monarch')toggleMonarch();if(a==='minus')adjust(-1);if(a==='plus')adjust(1);if(a==='mode')toggle();if(a==='reset')setup();}
let gesture=null;
if(window.PointerEvent){root.addEventListener('pointerdown',e=>{if(e.target.closest('#controllerActivate,#reset,#manage,.phaseRight'))return;if(gesture||!e.isPrimary||e.button!==0)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY,heading:null,turn:0,length:0,total:0,steps:0,target:e.target.closest('[data-action],[data-index]')};root.setPointerCapture(e.pointerId);});
root.addEventListener('pointermove',e=>{const g=gesture;if(!g||g.id!==e.pointerId)return;const dx=e.clientX-g.x,dy=e.clientY-g.y,len=Math.hypot(dx,dy);if(len<4)return;const h=Math.atan2(dy,dx);if(g.heading!==null){let delta=h-g.heading;delta=Math.atan2(Math.sin(delta),Math.cos(delta));if(Math.abs(delta)<1.8)g.turn+=delta;else g.turn=0;}g.heading=h;g.x=e.clientX;g.y=e.clientY;g.length+=len;g.total+=len;if(g.length>55&&Math.abs(g.turn)>=4.7){move(Math.sign(g.turn));g.steps++;g.turn=0;g.length=0;}});
root.addEventListener('pointerup',e=>{const g=gesture;if(!g||g.id!==e.pointerId)return;gesture=null;if(g.steps||g.total>14||Math.hypot(e.clientX-g.x,e.clientY-g.y)>14||!g.target)return;if(g.target.dataset.action)action(g.target.dataset.action);else if(g.target.dataset.index!==undefined){const i=Number(g.target.dataset.index);if(i===0||i===6||selected!==i)select(i);else cycle(1);}});
root.addEventListener('pointercancel',()=>gesture=null);root.addEventListener('lostpointercapture',()=>gesture=null);}
root.addEventListener('click',e=>{if(e.target.closest('#reset,#manage')||!window.PointerEvent||e.detail===0){const t=e.target.closest('[data-action]');if(t)action(t.dataset.action);else {const tile=e.target.closest('[data-index]');if(tile){const i=Number(tile.dataset.index);if(i===0||i===6||selected!==i)select(i);else cycle(1);}}}});
const controllerInput=$('controllerInput');
let activityTimer;
function updateControllerStatus(){
 const icon=$('controllerActivate');
 const text=controllerPreferred?'Controller enabled · flashes on input':'Controller disabled';
 icon.title=text;icon.setAttribute('aria-label',text);
 icon.style.opacity=controllerPreferred?'1':'.45';
}
function signalKey(){
 const icon=$('controllerActivate');
 icon.classList.add('ready');clearTimeout(activityTimer);
 activityTimer=setTimeout(()=>icon.classList.remove('ready'),650);
}
// Explicit opt-in for old iOS versions that only dispatch keys to a text field.
$('legacy').onclick=()=>{
 closeSetup();controllerPreferred=true;persist();render();controllerInput.focus();
};
controllerInput.addEventListener('input',()=>{controllerInput.value='';});
function navigateController(d){if(mode==='phase'){move(d);return;}if(customBrowse){cycle(d);return;}const a=[0,6,...(pool().length?[current()]:[])];const i=a.indexOf(selected);select(a[(i+d+a.length)%a.length]);}
function controllerC(){if(mode==='phase'){toggleMonarch();return;}if(selected===0||selected===6||!pool().length){toggleMonarch();return;}customBrowse=!customBrowse;render();}
function controllerAdjust(d){if(mode==='phase')return;adjust(d);}
window.addEventListener('keydown',e=>{
  if(!$('manager').hidden){if(e.key==='Escape'){e.preventDefault();$('closeManager').click();}return;}
  if(!$('setup').hidden){if(e.key==='Escape'){$('cancel').click();e.preventDefault();}return;}
  if(!controllerPreferred||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
  if(e.target!==controllerInput&&e.target&&e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])'))return;
  const actions={ArrowRight:()=>move(1),ArrowLeft:()=>move(-1),ArrowUp:()=>adjust(1),ArrowDown:()=>adjust(-1),
    '1':()=>navigateController(-1),'3':()=>navigateController(1),'2':toggle,a:()=>controllerAdjust(-1),b:()=>controllerAdjust(1),c:controllerC,
    A:manage,C:toggleMonarch,m:toggle,M:toggle};
  if(Object.prototype.hasOwnProperty.call(actions,e.key)){
    e.preventDefault();signalKey();
    if(!e.repeat||!['2','c','C','m','M','A'].includes(e.key))actions[e.key]();
  }
});
function manage(){customBrowse=false;controllerInput.blur();const list=$('entries');list.replaceChildren();custom.forEach((name,j)=>{const i=j+11;const row=document.createElement('div');const input=document.createElement('input');input.value=name;input.onchange=()=>{if(input.value.trim()){custom[j]=names[i]=input.value.trim();persist();render();}};const del=document.createElement('button');del.textContent='Delete';del.onclick=()=>{if(!confirm('Delete '+name+'?'))return;custom.splice(j,1);names.splice(i,1);initial.splice(i,1);values.splice(i,1);enabled=enabled.filter(x=>x!==i).map(x=>x>i?x-1:x);selected=0;lastCustom=undefined;persist();render();manage();};row.append(input,del);list.append(row);});rules.forEach((r,i)=>{const row=document.createElement('div');const on=document.createElement('input');on.type='checkbox';on.checked=r.on;on.onchange=()=>{r.on=on.checked;if(r.on){r.inGame=true;if(!enabled.includes(-i-1))enabled.push(-i-1);}persist();render();};const label=document.createElement('span');label.textContent=r.name+' — '+r.action;const edit=document.createElement('button');edit.textContent='Edit';edit.onclick=()=>{$('kind').value='reminder';$('entryName').value=r.name;$('entryPhase').value=r.phase;$('entryAction').value=r.action;$('entryForm').dataset.edit=i;kindChange();};const del=document.createElement('button');del.textContent='Delete';del.onclick=()=>{if(!confirm('Delete reminder?'))return;rules.splice(i,1);
 const id=-i-1;
 enabled=enabled.filter(n=>n!==id).map(n=>n<id?n+1:n);
 selected=selected===id?0:selected<id?selected+1:selected;
 lastCustom=undefined;delete $('entryForm').dataset.edit;done=[];persist();render();manage();};row.append(on,label,edit,del);list.append(row);});$('manager').hidden=false;document.body.classList.add('editor-open');$('app').inert=true;resizeEditor();$('closeManager').focus({preventScroll:true});}
function resizeEditor(){const viewport=window.visualViewport;document.documentElement.style.setProperty('--editor-height',`${(viewport&&viewport.height)||window.innerHeight}px`);}
if(window.visualViewport)window.visualViewport.addEventListener('resize',resizeEditor);window.addEventListener('resize',resizeEditor);
function kindChange(){$('ruleFields').hidden=$('kind').value!=='reminder';}
$('kind').onchange=()=>{delete $('entryForm').dataset.edit;kindChange();};$('closeManager').onclick=()=>{$('manager').hidden=true;document.body.classList.remove('editor-open');$('app').inert=false;if(document.activeElement)document.activeElement.blur();};$('entryForm').onsubmit=e=>{e.preventDefault();const name=$('entryName').value.trim();if(!name)return;if($('kind').value==='counter'){custom.push(name);names.push(name);initial.push(0);values.push(0);enabled.push(names.length-1);selected=names.length-1;}else{const action=$('entryAction').value.trim();if(!action)return;const r={name,action,phase:Number($('entryPhase').value),on:true};const edit=$('entryForm').dataset.edit;let j=rules.length;
 if(edit!==undefined&&rules[Number(edit)]){
  j=Number(edit);r.on=rules[j].on;rules[j]=r;
 }else rules.push(r);
 r.inGame=true;selected=-j-1;lastCustom=selected;
 if(!enabled.includes(selected))enabled.push(selected);
 done=[];}delete $('entryForm').dataset.edit;$('entryForm').reset();kindChange();persist();render();manage();};
render();
if('serviceWorker' in navigator&&location.protocol!=='file:'){
  let reloading=false;
  let controlled=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(controlled&&!reloading){reloading=true;location.reload();}
    controlled=true;
  });
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(registration=>{
    const check=()=>registration.update().catch(console.warn);
    check();
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check();});
    window.addEventListener('online',check);
    window.addEventListener('pageshow',check);
  }).catch(console.warn);
}

function fitTablet(){
 const h=window.innerHeight,w=window.innerWidth;
 document.documentElement.style.setProperty('--screen-h',h+'px');
 root.style.setProperty('--tile-h',Math.round(Math.min(Math.max(w,h)*.33,Math.min(w,h)-190))+'px');
}
window.addEventListener('resize',()=>{fitTablet();if(mode==='phase')render();});
fitTablet();
