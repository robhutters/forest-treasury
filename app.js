'use strict';
const names=['Life','Treasures','Mana','Spiders','Creatures','Tax'];
const initial=[40,0,0,0,0,0], key='forest-treasury-v1';
let values=initial.slice(), history=[], selected=0, rotation=0, storageOK=true;
try {const s=JSON.parse(localStorage.getItem(key));if(s&&Array.isArray(s.values)&&s.values.length===6&&s.values.every(Number.isFinite)){values=s.values;history=Array.isArray(s.history)?s.history.filter(a=>Array.isArray(a)&&a.length===6&&a.every(Number.isFinite)).slice(-100):[];selected=Number.isInteger(s.selected)?((s.selected%6)+6)%6:0;}}catch(e){storageOK=false;}
const $=id=>document.getElementById(id),root=$('app');
function persist(){try{localStorage.setItem(key,JSON.stringify({values,history,selected}));storageOK=true;}catch(e){storageOK=false;}}
function render(message){
const tiles=$('tiles');tiles.replaceChildren();
for(const offset of [-1,0,1]){
const i=(selected+offset+names.length)%names.length;
const tile=document.createElement('div');tile.className='tile'+(offset===0?' active':'');tile.dataset.index=i;
tile.setAttribute('aria-label',names[i]+': '+values[i]+(offset===0?' selected':''));
const label=document.createElement('span');label.className='label';label.textContent=names[i];
const num=document.createElement('span');num.className='number';num.textContent=values[i];
tile.append(label,num);tiles.append(tile);
}
$('status').textContent=(message||'')+(storageOK?'':' · storage unavailable');
document.querySelector('[data-action=undo]').disabled=!history.length;
}
function select(i){selected=(i+names.length)%names.length;persist();render();}
function move(d){select(selected+d);}
function remember(){history.push(values.slice());if(history.length>100)history.shift();}
function adjust(d){const n=values[selected]+d*(selected===5?2:1),next=selected===0?n:Math.max(0,n);if(next===values[selected])return;remember();values[selected]=next;persist();render();}
function undo(){if(!history.length)return;values=history.pop();persist();render('Change undone');}
function action(a){if(a==='minus')adjust(-1);if(a==='plus')adjust(1);if(a==='undo')undo();if(a==='reset'&&confirm('Start a new game?')){remember();values=initial.slice();selected=0;persist();render('New game');}}
let gesture=null;
root.addEventListener('pointerdown',e=>{if(gesture||!e.isPrimary||e.button!==0)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY,heading:null,turn:0,length:0,total:0,steps:0,target:e.target.closest('[data-action],[data-index]')};root.setPointerCapture(e.pointerId);});
root.addEventListener('pointermove',e=>{const g=gesture;if(!g||g.id!==e.pointerId)return;const dx=e.clientX-g.x,dy=e.clientY-g.y,len=Math.hypot(dx,dy);if(len<4)return;const h=Math.atan2(dy,dx);if(g.heading!==null){let delta=h-g.heading;delta=Math.atan2(Math.sin(delta),Math.cos(delta));if(Math.abs(delta)<1.8)g.turn+=delta;else g.turn=0;}g.heading=h;g.x=e.clientX;g.y=e.clientY;g.length+=len;g.total+=len;if(g.length>55&&Math.abs(g.turn)>=4.7){move(Math.sign(g.turn));g.steps++;g.turn=0;g.length=0;}});
root.addEventListener('pointerup',e=>{const g=gesture;if(!g||g.id!==e.pointerId)return;gesture=null;if(g.steps||g.total>14||Math.hypot(e.clientX-g.x,e.clientY-g.y)>14||!g.target)return;if(g.target.dataset.action)action(g.target.dataset.action);else if(g.target.dataset.index!==undefined)select(Number(g.target.dataset.index));});
root.addEventListener('pointercancel',()=>gesture=null);root.addEventListener('lostpointercapture',()=>gesture=null);
root.addEventListener('click',e=>{if(e.detail===0){const t=e.target.closest('[data-action]');if(t)action(t.dataset.action);}});
window.addEventListener('keydown',e=>{const actions={ArrowRight:()=>move(1),ArrowLeft:()=>move(-1),ArrowUp:()=>adjust(1),ArrowDown:()=>adjust(-1),Enter:undo,Escape:undo};if(actions[e.key]){e.preventDefault();actions[e.key]();}});
render();if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(console.warn);
