'use strict';
const $=id=>document.getElementById(id);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const lerp=(a,b,t)=>a+(b-a)*t;
const TAU=Math.PI*2;

const chapterNames=['甦醒之路','逆流急救','危機前線','極限心脈'];
const missionNames=[
 ['初次救援','九彎十八拐','分岔迷航','巨大血栓','緊急救援','第一次極限'],
 ['逆流而上','漂移目標','凝固屏障','狹路相逢','霧中雙灶','逆流核心'],
 ['重壓起點','凝固迷宮','暗流追擊','脈動深處','雙重干擾','危機交界'],
 ['極窄航道','移動堡壘','暗流三岔','凝固風暴','最後急救','終極再灌流']
];
const baseShapes=[
 {length:1250,amplitude:36,radius:41,time:52,clots:[{x:825,size:1}]},
 {length:1680,amplitude:89,radius:37,time:58,clots:[{x:1240,size:1}]},
 {length:1800,amplitude:65,radius:37,time:62,clots:[{x:1360,size:1}]},
 {length:1500,amplitude:55,radius:37,time:58,clots:[{x:1020,size:2.2}]},
 {length:1900,amplitude:80,radius:36,time:70,clots:[{x:920,size:1},{x:1530,size:1.2}]},
 {length:2200,amplitude:85,radius:35,time:78,clots:[{x:780,size:1},{x:1320,size:1.4},{x:1840,size:1.8}]}
];
const hazardSets=[
 ['', '', '', '', 'fog', 'pulse'],
 ['current', 'moving', 'armored', 'current pulse', 'fog moving', 'current pulse armored'],
 ['current pulse', 'armored', 'current moving', 'pulse moving', 'fog current', 'fog pulse armored'],
 ['current pulse', 'moving armored', 'fog current moving', 'current pulse armored', 'fog current armored moving', 'fog pulse current moving armored']
];
const hazardNames={fog:'視野干擾',pulse:'脈動窄道',current:'逆流偏移',moving:'移動血栓',armored:'凝固血栓'};
const patients=[
 {name:'林先生',age:58,role:'計程車司機',story:'他原本答應今晚替女兒慶生，載客途中卻突然冒冷汗，被乘客送來醫院。',condition:'胸口持續不適，家屬正在趕來。',thanks:'謝謝你，我還趕得上跟女兒說生日快樂。'},
 {name:'陳女士',age:64,role:'早餐店老闆',story:'清晨備料時胸口一陣緊縮，她還惦記著店門口排隊的熟客。',condition:'到院後仍感不適，救援團隊已待命。',thanks:'明天的早餐，換我好好招待你們。'},
 {name:'王先生',age:46,role:'工地工程師',story:'他習慣把事情安排妥當，這次卻連打電話回家的力氣都沒有。',condition:'症狀反覆，需盡快找到遠端阻塞。',thanks:'原來能平安回家，就是最重要的工程。'},
 {name:'張女士',age:71,role:'退休音樂老師',story:'她正在為孫子的第一場鋼琴表演挑曲子，忽然胸悶得說不出話。',condition:'家人陪同到院，等待處置結果。',thanks:'我還想坐在台下，聽他把那首曲子彈完。'},
 {name:'黃先生',age:52,role:'貨車司機',story:'長途返家途中他把車停進休息站，下一通電話是撥給救護車。',condition:'遠端脈流訊號不清，需逐段探索。',thanks:'這次我想慢慢開，把每一段路都走穩。'},
 {name:'李女士',age:60,role:'市場攤商',story:'她總說收攤後就休息，今天卻在收拾空籃時倒下，鄰攤一路陪她送醫。',condition:'多段病灶待處理，請為回撤保留時間。',thanks:'那些等我回去的人，我都想好好謝謝。'},
 {name:'吳先生',age:43,role:'軟體工程師',story:'他剛合上筆電，想陪孩子讀睡前故事，胸口卻突然傳來不適。',condition:'血流偏移明顯，推進時需保持方向。',thanks:'今晚不加班了，我要回家把故事念完。'},
 {name:'劉女士',age:67,role:'社區志工',story:'她習慣照顧別人，這次是社區朋友扶著她走進急診。',condition:'病灶位置隨脈動改變，請穩住尖端。',thanks:'原來被大家照顧，也是一件很溫暖的事。'},
 {name:'蔡先生',age:55,role:'餐廳主廚',story:'晚餐尖峰才剛開始，他交出手上的鍋鏟，請同事幫忙叫救護車。',condition:'凝固血栓較難清除，可善用強化抽吸。',thanks:'等我回去，想先為家人煮一頓飯。'},
 {name:'楊女士',age:49,role:'小學老師',story:'她改到一半的作業還放在桌上，學生留下的加油卡被家屬帶來病房。',condition:'窄道合併脈流偏移，需仔細控絲。',thanks:'謝謝你，我還有好多堂課想陪他們上。'},
 {name:'許先生',age:76,role:'退休郵差',story:'他每天固定散步到巷口，今天熟悉的短路程卻怎麼也走不完。',condition:'視野受干擾，遠端有兩處待處理區域。',thanks:'能再自己走到巷口，就很好了。'},
 {name:'鄭女士',age:57,role:'花店店主',story:'她替客人綁好最後一束花，忽然坐倒在工作桌旁，店員立刻求助。',condition:'複合病灶，處置後需要安全回撤。',thanks:'下次開門時，我要替店裡放一束自己的花。'},
 {name:'謝先生',age:62,role:'木工師傅',story:'他為家中即將出生的孫女做的小床，還差最後一道打磨。',condition:'脈動窄道，持續硬推會造成損傷。',thanks:'小床還沒做好，幸好我還有時間。'},
 {name:'洪女士',age:45,role:'藥局店員',story:'她原本正在規劃第一次全家旅行，行程表現在放在病床旁的袋子裡。',condition:'凝固病灶合併多次分岔，需定位後處置。',thanks:'旅行可以晚一點，只要我們都在。'},
 {name:'郭先生',age:69,role:'果農',story:'果園正值採收期，家人說今年的收成先交給他們，請他安心治療。',condition:'遠端有移動病灶，探查途中需留意脈流。',thanks:'今年最好的收成，就是能平安回家。'},
 {name:'曾女士',age:53,role:'美髮師',story:'她總記得客人的故事，這次等候區裡有好幾位熟客替她打氣。',condition:'血管較細，請分段推進與回撤。',thanks:'等我好一些，還想聽大家說說近況。'},
 {name:'廖先生',age:47,role:'消防設備技師',story:'他檢查完最後一個警報器，卻發現自己的身體正在發出求救訊號。',condition:'視野干擾合併逆流，掃描次數需妥善分配。',thanks:'謝謝你，這次是你們替我守住了安全。'},
 {name:'周女士',age:73,role:'退休圖書館員',story:'她借給鄰居的書還沒收回，讀到一半的小說也還留在床頭。',condition:'多段凝固病灶，並有支架處置需求。',thanks:'我還想看看，那個故事最後怎麼寫。'},
 {name:'徐先生',age:59,role:'公車司機',story:'他讓乘客先下車，自己坐在駕駛座等待救護人員，手裡還握著車鑰匙。',condition:'極窄路網，回撤時需避免持續硬拉。',thanks:'能再跟家人吃一頓晚餐，我就很滿足。'},
 {name:'蘇女士',age:41,role:'烘焙師',story:'她為朋友準備的婚禮蛋糕還在冷藏，同事說一定會替她完成。',condition:'移動且凝固的病灶，適合搭配道具處理。',thanks:'這次換我收下一句，祝你平安。'},
 {name:'潘先生',age:66,role:'自行車店老闆',story:'他替別人修過無數次車，家人希望他也能好好照顧自己的心。',condition:'遠端分岔密集，需找到真正的阻塞支線。',thanks:'下一趟，我想騎慢一點，好好看風景。'},
 {name:'朱女士',age:56,role:'服裝修改師',story:'工作桌上的針線被放下了，女兒握著她的手說，衣服晚幾天交沒關係。',condition:'凝固病灶與脈動窄口同時存在。',thanks:'謝謝你，替我們把接下來的日子留住。'},
 {name:'胡先生',age:78,role:'退休校工',story:'他仍常回學校看老朋友，這次有很多人打電話詢問他的狀況。',condition:'複合危機，請為支架與回撤保留時間。',thanks:'我還想回去看看，那棵樹又長高了沒有。'},
 {name:'葉女士',age:63,role:'社區合唱團團員',story:'她準備了很久的演出就在下週，團員們在等候區輕聲哼起她最喜歡的歌。',condition:'最終救援，多段病灶與細管路網。',thanks:'謝謝你，我還能把下一句歌唱完。'}
];

const LEVEL_COUNT=missionNames.length*6;
const levels=new Array(LEVEL_COUNT);
function buildLevel(index){
 const chapter=Math.floor(index/6),stage=index%6,title=missionNames[chapter][stage];
 const shape=baseShapes[stage],network=makeNetwork(stage,chapter,index),path=network.path,length=network.length;
 const terminal=network.selected[network.selected.length-1];
 const fractions=shape.clots.length===3?[.25,.56,.85]:shape.clots.length===2?[.35,.80]:[.65];
 const clots=shape.clots.map((clot,i)=>({s:terminal.startS+terminal.length*fractions[i],size:clot.size}));
 const stentSites=stage===1||stage===3||stage===5||chapter>0?clots.map(c=>c.s):[];
 const event=hazardSets[chapter][stage],travel=clots[clots.length-1].s;
 const time=Math.ceil(travel/72+travel/86+clots.reduce((n,c)=>n+c.size*3.6,0)+stentSites.length*4.5+44-chapter*2);
 return {title,chapter,stage,network,path,length,event,clots,stentSites,time,patient:patients[index],routeName:network.depth+' 重分岔路網',
  desc:network.depth+' 次分岔 · '+(2**network.depth)+' 條遠端支線'+(event?' · '+event.split(' ').map(key=>hazardNames[key]).join(' · '):'')+(stentSites.length?' · 支架處置':''),
  radius:Math.max(18,24.5-chapter*1.35-stage*.20),branches:true};
}
function ensureLevel(index){return levels[index]??=buildLevel(index);}
async function yieldToMain(){
 if(globalThis.scheduler&&typeof globalThis.scheduler.yield==='function')return globalThis.scheduler.yield();
 return new Promise(resolve=>setTimeout(resolve,0));
}
let allLevelsReady=null;
function warmLevels(){
 if(allLevelsReady)return allLevelsReady;
 allLevelsReady=(async()=>{for(let i=0;i<LEVEL_COUNT;i++){ensureLevel(i);await yieldToMain();}})();
 return allLevelsReady;
}
let best=Array(LEVEL_COUNT).fill(0),bestScores=Array(LEVEL_COUNT).fill(0),unlocked=0,relaxedMode=false;
try{
 const saved=JSON.parse(localStorage.getItem('reflow-campaign-v4'));
 const legacy=saved||JSON.parse(localStorage.getItem('reflow-arcade-v3'));
 if(legacy&&Array.isArray(legacy.best)){
  best=best.map((_,i)=>Number.isInteger(legacy.best[i])?clamp(legacy.best[i],0,3):0);
  bestScores=bestScores.map((_,i)=>Number.isFinite(legacy.bestScores?.[i])?Math.max(0,Math.round(legacy.bestScores[i])):0);
  unlocked=clamp(Number.isInteger(legacy.unlocked)?legacy.unlocked:0,0,LEVEL_COUNT-1);
  relaxedMode=!!legacy.relaxed;
 }
}catch{}
for(let i=0;i<best.length;i++)if(best[i]>0)unlocked=Math.max(unlocked,Math.min(LEVEL_COUNT-1,i+1));
const canvas=$('world'),ctx=canvas.getContext('2d',{alpha:false,desynchronized:true})||canvas.getContext('2d'),mini=$('minimap').getContext('2d');
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const SCENES={win:'./assets/success-960.webp',fail:'./assets/failure-960.webp'};
let scenesPrefetched=false;
function prefetchScenes(){
 if(scenesPrefetched)return;
 scenesPrefetched=true;
 const run=()=>Object.values(SCENES).forEach(src=>{const img=new Image();img.fetchPriority='low';img.src=src;});
 'requestIdleCallback' in window?requestIdleCallback(run,{timeout:3000}):setTimeout(run,1200);
}
const ui=Object.fromEntries(
 ['timer','damageText','damageMeter','scoreText','comboLabel','mission','hint','context',
  'actionText','actionSub','action','stick','knob','phaseMeter','phaseProgress','phaseLabel',
  'shieldItem','boostItem','timeItem','toast','patientHud','back'].map(id=>[id,$(id)])
);
const domCache=new WeakMap();
function setText(el,v){const s=String(v);if(el.textContent!==s)el.textContent=s;}
function setProp(el,k,v){let m=domCache.get(el);if(!m)domCache.set(el,m={});if(m[k]!==v){m[k]=v;el[k]=v;}}
function setClass(el,cls,on){const k='cls:'+cls;let m=domCache.get(el);if(!m)domCache.set(el,m={});if(m[k]!==on){m[k]=on;el.classList.toggle(cls,on);}}
const input={advance:false,back:false,up:false,down:false};
let g=null,width=1000,height=600,dpr=1,safeL=0,safeR=0,last=0,visualTime=0,uiTime=0,stickPointer=null,stickBox=null;
let paused=false,sceneDirty=true,rafId=0,lastSpoken=0,previewURL=null,resizeQueued=false;
let lastMission='',lastHint='',lastAction='';
let musicOn=true,fxOn=true,volume=.45,audio=null;
let toastUntil=0,landscape=innerWidth>innerHeight;
let noticeText='',pendingLevel=0,tutorialStep=0,reviveRemaining=0,adRemaining=0,shareData=null,shareReturn='menu';
const particles=[];
function makePath(waypoints){
 const points=[];
 for(let i=0;i<waypoints.length-1;i++){
  const p0=waypoints[Math.max(0,i-1)],p1=waypoints[i],p2=waypoints[i+1],p3=waypoints[Math.min(waypoints.length-1,i+2)];
  for(let j=0;j<28;j++){
   const t=j/28,t2=t*t,t3=t2*t;
   const x=.5*(2*p1[0]+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3);
   const y=.5*(2*p1[1]+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3);
   points.push({x,y,s:0});
  }
 }
 const end=waypoints[waypoints.length-1];points.push({x:end[0],y:end[1],s:0});
 for(let i=0;i<points.length;i++){
  const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
  points[i].angle=Math.atan2(b.y-a.y,b.x-a.x);
  if(i>0)points[i].s=points[i-1].s+Math.hypot(points[i].x-points[i-1].x,points[i].y-points[i-1].y);
 }
 return points;
}
function pathPoint(path,distance){
 const target=clamp(distance,0,path[path.length-1].s);
 let low=0,high=path.length-1;
 while(high-low>1){
  const mid=(low+high)>>1;
  if(path[mid].s<target)low=mid;else high=mid;
 }
 const a=path[low],b=path[high],f=(target-a.s)/Math.max(.001,b.s-a.s),angle=Math.atan2(b.y-a.y,b.x-a.x);
 return {x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f),angle,s:target,nx:-Math.sin(angle),ny:Math.cos(angle)};
}
function projectPath(path,x,y){
 let best={distance:Infinity,s:0,x:path[0].x,y:path[0].y,angle:path[0].angle};
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],dx=b.x-a.x,dy=b.y-a.y;
  const t=clamp(((x-a.x)*dx+(y-a.y)*dy)/Math.max(.001,dx*dx+dy*dy),0,1);
  const px=a.x+dx*t,py=a.y+dy*t,distance=Math.hypot(x-px,y-py);
  if(distance<best.distance)best={distance,s:lerp(a.s,b.s,t),x:px,y:py,angle:Math.atan2(dy,dx)};
 }
 return best;
}
function angleDifference(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b));}
function makeNetwork(stage,chapter,index){
 const depth=chapter<2?3:4,spacing=52+stage*3;
 const rotation=[0,-.35,Math.PI/2,.28,Math.PI,-Math.PI/2][stage]+chapter*.17;
 const mirror=chapter%2?-1:1;
 const transform=([x,y])=>({x:100+mirror*x*Math.cos(rotation)-y*Math.sin(rotation),y:500+mirror*x*Math.sin(rotation)+y*Math.cos(rotation)});
 const makeEdge=(id,points,edgeDepth)=>{
  const converted=points.map(p=>{const q=transform(p);return [q.x,q.y];});
  const path=makePath(converted);
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
  for(const p of path){if(p.x<minX)minX=p.x;if(p.x>maxX)maxX=p.x;if(p.y<minY)minY=p.y;if(p.y>maxY)maxY=p.y;}
  return {id,path,depth:edgeDepth,length:path[path.length-1].s,visited:false,bbox:{minX,maxX,minY,maxY}};
 };
 const edges=[makeEdge('trunk',[[0,0],[70,0],[130,0],[170,0]],0)];
 function branch(nodeX,nodeY,prefix,d){
  if(d===depth)return;
  const terminal=d===depth-1,dx=terminal?510:230+stage*12;
  const spread=2**(depth-d-1)*spacing;
  for(let bit=0;bit<2;bit++){
   const childX=nodeX+dx,childY=nodeY+(bit?1:-1)*spread,id=prefix+bit;
   edges.push(makeEdge(id,[[nodeX,nodeY],[nodeX+65,nodeY],[childX-65,childY],[childX,childY]],d+1));
   branch(childX,childY,id,d+1);
  }
 }
 branch(170,0,'',0);
 const leaf=((index*7+3)^(index>>1))%(2**depth),bits=leaf.toString(2).padStart(depth,'0');
 const selected=[edges[0]];
 for(let d=1;d<=depth;d++)selected.push(edges.find(e=>e.id===bits.slice(0,d)));
 const path=[];let offset=0;
 for(const edge of selected){
  edge.startS=offset;
  edge.path.forEach((p,i)=>{if(path.length&&i===0)return;path.push({...p,s:p.s+offset});});
  offset+=edge.length;
 }
 const selectedIds=new Set(selected.map(e=>e.id));
 const alternatives=edges.filter(e=>!selectedIds.has(e.id));
 const forks=selected.slice(1).map(edge=>({id:edge.id,x:edge.path[0].x,y:edge.path[0].y,s:edge.startS,path:edge.path,edge}));
 return {depth,edges,selected,path,alternatives,forks,leaf,bits,length:offset};
}
function edgeRadius(level,edge,s){
 const t=clamp(s/edge.length,0,1);
 let radius=level.radius*(1.10-.062*Math.max(0,edge.depth-1)-.062*t);
 radius+=Math.sin(t*TAU)*.65;
 const d=(t-.58)/.11;
 radius-=Math.exp(-d*d)*(1.7+level.chapter*.5);
 return Math.max(13,radius);
}
function buildBranches(level){return level.network.alternatives.map(edge=>({...edge,path:edge.path}));}
function radiusAt(level,s){
 const edge=level.network.selected.find(e=>s<=e.startS+e.length)||level.network.selected[level.network.selected.length-1];
 let radius=edgeRadius(level,edge,s-edge.startS);
 if(g?.level===level){
  if(hasHazard('pulse')&&s/level.length>.4)radius-=(Math.sin(g.elapsed*1.8)*.5+.5)*2.4;
  for(const stent of g.stents)if(stent.deployed&&Math.abs(stent.s-s)<45)radius=Math.max(radius,level.radius*.95);
 }
 return Math.max(13,radius);
}
function nearestWall(x,y){
 const main=projectPath(g.level.path,x,y);
 let result={...main,radius:radiusAt(g.level,main.s),onBranch:false,mainS:main.s};
 for(const branch of g.branches){
  const p=projectPath(branch.path,x,y);
  if(p.distance<result.distance)result={...p,radius:edgeRadius(g.level,branch,p.s),onBranch:true,mainS:main.s,branch};
 }
 return result;
}

function currentRadius(){return radiusAt(g.level,g.s);}
function seeded(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
function createClots(level,index){
 const random=seeded(index+104);
 return level.clots.map((item,i)=>{
  const point=pathPoint(level.path,item.s),bits=[];
  for(let j=0;j<Math.round(16*item.size);j++){
   const a=random()*TAU,r=Math.sqrt(random());
   bits.push({ox:Math.cos(a)*r*19*item.size,oy:Math.sin(a)*r*18,r:5+random()*6,hp:level.event.includes('armored')?1.7:1,seed:random()*TAU});
  }
  return {...item,x:point.x,y:point.y,baseX:point.x,baseY:point.y,angle:point.angle,bits,discovered:false,cleared:false,clearedAt:0,id:i};
 });
}
function createStents(level){
 return level.stentSites.map((s,index)=>{const p=pathPoint(level.path,s);return {s,x:p.x,y:p.y,angle:p.angle,clotId:index,progress:0,holdGrace:0,deployed:false};});
}
function activeStent(){return g?.stents.find(stent=>!stent.deployed&&g.clots[stent.clotId]?.cleared)||null;}
function refreshTask(){
 if(!g||g.phase!=='playing')return;
 const previous=g.task;
 if(activeStent())g.task='stent';
 else if(g.clots.every(c=>c.cleared)&&g.stents.every(s=>s.deployed))g.task='withdraw';
 else g.task='clear';
 if(g.task==='withdraw'&&previous!=='withdraw'){
  g.returnLength=g.traceDistance;clearInput();
  notify('血流恢復，心律趨穩！按住回撤，安全返回入口才算過關',false,{announce:true});sound('ready');
 }
}
function stentAligned(stent){
 return Math.abs(g.s-stent.s)<19&&Math.hypot(g.x-stent.x,g.y-stent.y)<24&&Math.abs(angleDifference(g.angle,stent.angle))<.30;
}
function resetTraceAt(s){
 const points=[];
 for(let distance=0;distance<s;distance+=5){const p=pathPoint(g.level.path,distance);points.push({x:p.x,y:p.y,s:distance});}
 const tip=pathPoint(g.level.path,s);points.push({x:tip.x,y:tip.y,s});
 g.trace=points;g.traceDistance=s;g.x=tip.x;g.y=tip.y;g.s=s;g.angle=tip.angle;
}

function hasHazard(name){return !!g?.level.event.split(' ').includes(name);}
function activeClot(){return g?.clots.find(c=>!c.cleared)||null;}
function computePaused(){
 return !landscape||document.hidden||!!document.querySelector('dialog[open]');
}
function isPaused(){return paused;}
const releaseInputs=[];
function clearInput(){
 for(const key of Object.keys(input))input[key]=false;
 for(const fn of releaseInputs)fn();
 stickPointer=null;
 ui.knob.style.transform='';
}
function closePanels(){for(const d of document.querySelectorAll('dialog'))if(d.open)d.close();paused=computePaused();}
function openPanel(id){clearInput();if(!$(id).open)$(id).showModal();paused=computePaused();syncBgm(0);ensureLoop();}
function notify(text,warn=false,{announce=false}={}){
 noticeText=text;setClass(ui.hint,'warning',warn);
 toastUntil=visualTime+2;
 const now=performance.now();
 if(announce||now-lastSpoken>5000){ui.toast.textContent=text;lastSpoken=now;}
 if(warn)sound('warning');
}
function launch(index,fromCheckpoint=false){
 const old=fromCheckpoint&&g?.checkpoint?structuredClone(g.checkpoint):null;
 closePanels();clearInput();particles.length=0;
 const level=ensureLevel(index),start=pathPoint(level.path,35);
 g={
  index,level,phase:'playing',task:'clear',s:35,x:start.x,y:start.y,angle:start.angle,
  damage:0,remaining:relaxedMode?Math.ceil(level.time*1.5):level.time,relaxedUsed:relaxedMode,elapsed:0,score:0,combo:0,maxCombo:0,cleanGate:0,lastGateDamage:0,
  clots:createClots(level,index),stents:createStents(level),branches:buildBranches(level),
  trace:[],traceDistance:0,history:[],cameraX:start.x,cameraY:start.y,
  scans:level.network.depth+1,scanEdge:null,scanUntil:0,fogUntil:0,eventTriggered:false,wallPush:0,lastWarning:-9,
  inventory:{shield:1,boost:1,time:1},shieldUntil:0,boostUntil:0,reviveUsed:false,pickups:makePickups(level,index),
  checkpoint:null,checkpointUsed:fromCheckpoint,clearFraction:0,replayAge:0,outside:0,pullTension:0,returnLength:0,deployPressure:0,suctionGrace:0,lastTensionTone:-9,reperfusionGlow:0
 };
 resetTraceAt(35);updateBloodFlow(0);
 if(old){
  g.clots=old.clots;g.stents=old.stents;g.score=old.score;
  resetTraceAt(old.s);g.cleanGate=Math.floor(g.s/300);g.checkpoint=old;
 }
 g.staticVessels=buildStaticVessels(level);g.selCache=null;g.miniCache=buildMinimapBase(level);g.historyAcc=0;
 refreshTask();setText(ui.patientHud,level.patient.name+' · '+level.patient.age+'歲');lastMission=lastHint=lastAction='';
 paused=computePaused();sceneDirty=true;refreshHud();ensureAudio();prefetchScenes();ensureLoop();
 notify(fromCheckpoint?'從病灶前重新出發':'比較分岔血流：追查慢流、偶爾停滯的支線',false,{announce:true});
}

function save(){
 try{localStorage.setItem('reflow-campaign-v4',JSON.stringify({best,bestScores,unlocked,relaxed:relaxedMode}));}catch{}
}

async function showLevels(){
 closePanels();
 await warmLevels();
 const nodes=[];
 for(let chapter=0;chapter<4;chapter++){
  const heading=document.createElement('div');
  heading.className='chapter-row';
  const count=best.slice(chapter*6,chapter*6+6).filter(Boolean).length;
  heading.textContent=chapterNames[chapter]+' · '+count+'/6 關完成';
  nodes.push(heading);
  for(let stage=0;stage<6;stage++){
   const index=chapter*6+stage,level=ensureLevel(index),locked=index>unlocked;
   const button=document.createElement('button');button.type='button';
   const title=document.createElement('b');title.textContent=(index+1)+'. '+level.title;
   const detail=document.createElement('small');detail.textContent=locked?'完成前一關後開啟':level.time+' 秒 · '+level.desc;
   const stars=document.createElement('span');stars.className='stars';
   stars.textContent=best[index]?'★'.repeat(best[index])+'☆'.repeat(3-best[index]):'';
   stars.setAttribute('aria-label',best[index]?'3 星中獲得 '+best[index]+' 星':'尚未過關');
   button.append(title,detail,stars);
   button.setAttribute('aria-disabled',String(locked));
   button.onclick=()=>{if(!locked)showBrief(index);};
   nodes.push(button);
  }
 }
 $('levels').replaceChildren(...nodes);
 $('chapterSummary').textContent=rankInfo().title+' · '+rankInfo().cleared+'/24 關完成';
 openPanel('levelPanel');
}
function absorbable(c){
 if(!c||g.task!=='clear'||!c.discovered)return false;
 const dx=c.x-g.x,dy=c.y-g.y,distance=Math.hypot(dx,dy),wall=nearestWall(g.x,g.y);
 const alignment=(dx*Math.cos(g.angle)+dy*Math.sin(g.angle))/Math.max(1,distance);
 return distance<104+Math.max(0,c.size-1)*12&&distance>9&&alignment>.72&&!wall.onBranch&&wall.distance<wall.radius-7;
}

function damageBy(amount){
 if(!g||g.phase!=='playing')return;
 if(g.shieldUntil>g.elapsed)return;
 g.damage=clamp(g.damage+amount,0,100);
 if(amount>0){g.combo=0;}
 if(g.damage>=100){
  const withdrawing=g.task==='withdraw',deploying=g.task==='stent';
  lose(withdrawing?'回撤失敗':deploying?'支架展開失敗':'血管穿孔',
   withdrawing?'管線在窄口受阻後仍持續硬拉，造成嚴重損傷。下次放開回撤鍵，待阻力下降後再分段回撤。':
   deploying?'支架尚未對準就持續操作，造成嚴重損傷。下次先移入定位圈，並沿血管方向擺正。':
   '持續對著管壁施力，導管已穿出血管。受阻時先放開推進，再回撤調整。');
 }
}
function push(dt){
 let nx=g.x+Math.cos(g.angle)*72*dt,ny=g.y+Math.sin(g.angle)*72*dt;
 let wall=nearestWall(nx,ny);
 const c=activeClot(),stent=activeStent();
 let blocked=wall.distance>wall.radius-6,reason='受阻！放開推進，再回撤調整方向';
 // Guidewire gliding: only very gentle wall grazing (< 16 deg) slides along tangent; steeper hits block & damage
 if(blocked){
  const diffFwd=angleDifference(wall.angle,g.angle),diffRev=angleDifference(wall.angle+Math.PI,g.angle);
  const diff=Math.abs(diffFwd)<=Math.abs(diffRev)?diffFwd:diffRev;
  if(Math.abs(diff)<.28){
   g.angle+=clamp(diff,-dt*2.4,dt*2.4);
   const gx=g.x+Math.cos(g.angle)*46*dt,gy=g.y+Math.sin(g.angle)*46*dt;
   const pullIn=nearestWall(gx,gy);
   nx=lerp(gx,pullIn.x,.10);ny=lerp(gy,pullIn.y,.10);
   wall=nearestWall(nx,ny);
   blocked=wall.distance>wall.radius-6;
  }
 }
 if(!blocked&&c&&wall.mainS>c.s-20*c.size&&!wall.onBranch&&Math.hypot(nx-c.x,ny-c.y)<42*c.size){blocked=true;reason='血栓仍未清除，先對準亮圈抽吸';}
 if(!blocked&&stent&&wall.mainS>stent.s+38){blocked=true;reason='支架尚未展開，回撤到定位區';}
 if(blocked){
  g.wallPush+=dt;g.outside=Math.min(24,g.outside+dt*16);damageBy(dt*(g.wallPush>.70?40:14));
  if(g.phase==='playing'&&g.elapsed-g.lastWarning>.85){notify(reason,true);g.lastWarning=g.elapsed;}
  return;
 }
 const segment=Math.hypot(nx-g.x,ny-g.y);
 g.x=nx;g.y=ny;g.s=wall.mainS;g.wallPush=0;g.outside=Math.max(0,g.outside-dt*12);
 const lastPt=g.trace[g.trace.length-1];
 if(!lastPt||Math.hypot(g.x-lastPt.x,g.y-lastPt.y)>=3)g.trace.push({x:g.x,y:g.y,s:g.s});
 g.traceDistance+=segment;
 const gate=Math.floor(g.s/300);
 if(gate>g.cleanGate){
  if(g.damage<=g.lastGateDamage+.1){g.combo++;g.maxCombo=Math.max(g.maxCombo,g.combo);g.score+=100*Math.min(g.combo,4);notify('精準控絲 +'+100*Math.min(g.combo,4));sound('ready');}
  g.cleanGate=gate;g.lastGateDamage=g.damage;
 }
}
function retreat(dt,safe=false){
 if(g.trace.length<=1){if(g.task==='withdraw')win();return;}
 const radius=currentRadius(),before=pathPoint(g.level.path,g.s-35),after=pathPoint(g.level.path,g.s+35);
 const curvature=Math.abs(angleDifference(after.angle,before.angle));
 if(g.task==='withdraw'&&!safe){
  const curPath=pathPoint(g.level.path,g.s);
  const align=Math.min(Math.abs(angleDifference(g.angle,curPath.angle)),Math.abs(angleDifference(g.angle,curPath.angle+Math.PI)));
  const steeredCalm=align<.45?.65:1;
  g.pullTension=radius<g.level.radius*.65||curvature>.8?g.pullTension+dt*steeredCalm:Math.max(0,g.pullTension-dt*2);
  if(g.pullTension>.70&&g.elapsed-g.lastWarning>.9){notify('回撤受阻！放開一下，再分段回撤',true);g.lastWarning=g.elapsed;}
  if(g.pullTension>1.15){g.outside=Math.min(12,g.outside+dt*8);damageBy(dt*21);return;}
 }
 let remaining=86*dt;
 while(g.trace.length>1&&remaining>0){
  const tip=g.trace[g.trace.length-1],prev=g.trace[g.trace.length-2],length=Math.hypot(tip.x-prev.x,tip.y-prev.y);
  if(length<=remaining){g.trace.pop();remaining-=length;g.traceDistance=Math.max(0,g.traceDistance-length);}
  else{
   const f=remaining/length;tip.x=lerp(tip.x,prev.x,f);tip.y=lerp(tip.y,prev.y,f);tip.s=lerp(tip.s,prev.s,f);
   g.traceDistance=Math.max(0,g.traceDistance-remaining);remaining=0;
  }
 }
 const tip=g.trace[g.trace.length-1];g.x=tip.x;g.y=tip.y;g.s=tip.s;g.wallPush=0;g.outside=Math.max(0,g.outside-dt*25);
 if(g.task==='withdraw'&&g.trace.length===1)win();
}
function deployStent(dt,stent){
 if(!stentAligned(stent)){
  g.deployPressure+=dt;
  if((stent.holdGrace||0)>0)stent.holdGrace=Math.max(0,stent.holdGrace-dt);
  else stent.progress=Math.max(0,stent.progress-dt*.12);
  if(g.elapsed-g.lastWarning>1){notify('支架未對準：尖端移進定位圈，並沿血管方向擺正',true);g.lastWarning=g.elapsed;}
  if(g.deployPressure>.8)damageBy(dt*12);
  return;
 }
 g.deployPressure=0;stent.holdGrace=1.0;stent.progress=Math.min(1,stent.progress+dt*.48);
 if(stent.progress===1){
  stent.deployed=true;g.score+=450;g.remaining+=5;clearInput();
  notify('支架已展開，管徑恢復！+5 秒',false,{announce:true});sound('clear');refreshTask();
 }
}

function suction(dt){
 const clot=activeClot();
 if(!clot)return;
 if(!absorbable(clot)){
  if(g.suctionGrace>0){
   g.suctionGrace=Math.max(0,g.suctionGrace-dt);
   if(g.elapsed-g.lastWarning>.9){notify('偏離目標，微調方向對準');g.lastWarning=g.elapsed;}
   return;
  }
  if(nearestWall(g.x,g.y).distance>currentRadius()-13){damageBy(dt*22);if(g.elapsed-g.lastWarning>.9){notify('抽吸偏位，正在傷害管壁',true);g.lastWarning=g.elapsed;}}
  return;
 }
 g.suctionGrace=.32;
 g.wallPush=0;
 const available=clot.bits.filter(b=>b.hp>0);
 const bit=available[available.length-1];
 if(!bit)return;
 bit.hp=Math.max(0,bit.hp-dt*(g.boostUntil>g.elapsed?10:5));
 clot.hitTimer+=dt;
 if(bit.hp===0){
  for(let i=0;i<4;i++)particles.push({x:clot.x+bit.ox,y:clot.y+bit.oy,tx:g.x,ty:g.y,t:0,life:.32,kind:'debris',seed:i});
  g.score+=15;
  sound('chip');
 }
 if(clot.bits.every(b=>b.hp<=0)){
  clot.cleared=true;clot.clearedAt=g.elapsed;
  g.combo++;g.maxCombo=Math.max(g.maxCombo,g.combo);
  g.score+=300*Math.min(g.combo,4);
  g.clearFraction=(g.clots.filter(c=>c.cleared).length/g.clots.length);
  g.remaining+=5;
  notify(g.clots.every(c=>c.cleared)?'阻塞解除！血流恢復 +5 秒，準備安全回撤':'這段已疏通 +5 秒，仍有病灶待處理',false,{announce:true});sound('clear');
  for(let i=0;i<28;i++)particles.push({x:clot.x,y:clot.y,t:0,life:1,kind:'spark',seed:i});
  g.scanUntil=g.elapsed+2;
 }
}
function scan(){
 if(!g||g.phase!=='playing'||isPaused()||g.scans<=0)return;
 const edges=g.level.network.edges;
 const pairs=edges.filter(e=>e.id!=='trunk'&&e.id.endsWith('0')).map(edge=>({edge,other:edges.find(e=>e.id===edge.id.slice(0,-1)+'1')}));
 const pair=pairs.sort((a,b)=>Math.hypot(a.edge.path[0].x-g.x,a.edge.path[0].y-g.y)-Math.hypot(b.edge.path[0].x-g.x,b.edge.path[0].y-g.y))[0];
 if(!pair||Math.hypot(pair.edge.path[0].x-g.x,pair.edge.path[0].y-g.y)>230){notify('先靠近分岔，再比較兩側血流');return;}
 g.fogUntil=0;g.scans--;g.scanUntil=g.elapsed+5;g.scanEdge=null;g.scanEdges=[pair.edge,pair.other];
 notify('血流放大 5 秒：比較移動速度、拖尾與停滯');sound('scan');
}
function revealNearby(){
 for(const clot of g.clots){
  if(!clot.discovered&&Math.hypot(clot.x-g.x,clot.y-g.y)<135&&!nearestWall(g.x,g.y).onBranch){
   clot.discovered=true;notify('找到病灶！對準後進行取栓',false,{announce:true});sound('ready');
  }
 }
 const wall=nearestWall(g.x,g.y);
 if(wall.onBranch){wall.branch.visited=true;}
}
function patientClue(level){
 return '先比較分岔兩側血球：追查慢流、間歇停滯的方向。正常支線血球快速前行；掃描可暫時放大差異。';
}

function snapshotCheckpoint(){
 if(g.checkpointUsed||g.checkpoint)return;
 if(g.level.clots.length>=2&&g.clots[0]?.cleared&&!nearestWall(g.x,g.y).onBranch){
  g.checkpoint={s:Math.max(35,g.s-25),clots:structuredClone(g.clots),stents:structuredClone(g.stents),score:g.score};
  notify('已建立處置檢查點（失敗可從此處重試一次）');
  return;
 }
 const c=activeClot();
 if(!c||g.index>2||g.task!=='clear')return;
 const gap=c.s-g.s;
 if(gap<165&&gap>120&&!nearestWall(g.x,g.y).onBranch&&Math.hypot(c.x-g.x,c.y-g.y)<190)g.checkpoint={s:Math.max(35,g.s-30),clots:structuredClone(g.clots),stents:structuredClone(g.stents),score:g.score};
}

function lose(title,reason){
 if(g.phase!=='playing')return;
 g.phase='failed';g.endTitle=title;g.endReason=reason;g.replayAge=0;g.replay=g.history.slice(-80);
 clearInput();sound('failure');notify('救援中止 · 失敗回放',true,{announce:true});
}
function win(){
 if(g.phase!=='playing'||g.task!=='withdraw'||g.trace.length>1||g.clots.some(c=>!c.cleared)||g.stents.some(st=>!st.deployed))return;
 g.phase='won';g.replayAge=0;clearInput();
 g.score+=Math.round(g.remaining)*5+Math.round((100-g.damage)*3);
 g.stars=g.damage<15?3:g.damage<50?2:1;
 if(g.reviveUsed||g.relaxedUsed)g.stars=Math.min(2,g.stars);
 best[g.index]=Math.max(best[g.index],g.stars);unlocked=Math.max(unlocked,Math.min(LEVEL_COUNT-1,g.index+1));bestScores[g.index]=Math.max(bestScores[g.index],g.score);save();
 sound('win');notify('再灌流成功 · 心跳恢復',false,{announce:true});
}

function showResult(){
 const won=g.phase==='won';
 if(won&&g.index===LEVEL_COUNT-1){
  $('endingRank').textContent=rankInfo().title;
  $('endingPatient').textContent='最後一位病人'+g.level.patient.name+'：「'+g.level.patient.thanks+'」';
  openPanel('endingPanel');
  return;
 }
 $('resultPanel').classList.toggle('win',won);
 $('outcomeImage').src=won?SCENES.win:SCENES.fail;
 $('outcomeImage').alt=won?'虛構病人康復後與家屬握手':'虛構病例搶救未成功，醫療團隊在床旁';
 $('outcomePatient').textContent=g.level.patient.name+' · '+g.level.patient.age+' 歲 · '+g.level.patient.role;
 $('outcomeQuote').textContent=won?'「'+g.level.patient.thanks+'」':'醫療團隊已盡力搶救，這次未能挽回心跳。';
 $('outcomeCaption').textContent=won?'病人與家屬向救援團隊致謝。':'劇情結局・急救未能挽回。所有病人與結果均為虛構。';
 $('resultKicker').textContent=won?'PATIENT RESCUED / CASE '+(g.index+1):'RESUSCITATION UNSUCCESSFUL';
 $('resultTitle').textContent=won?'這次，心跳留下了。':'這次，沒能把心跳留下。';
 $('resultStars').textContent=won?'★'.repeat(g.stars)+'☆'.repeat(3-g.stars):'';
 const capNote=g.reviveUsed&&g.relaxedUsed?'本關開啟故事模式且曾接關，最高可獲得兩星。':g.reviveUsed?'本關曾接關，最高可獲得兩星。':g.relaxedUsed?'已開啟故事模式（寬鬆計時），最高可獲得兩星。':'';
 $('resultReason').textContent=won?('已取得稱號「'+rankInfo().title+'」。'+capNote):g.endReason;
 $('resultScore').textContent=g.score;
 $('resultDamage').textContent=Math.round(g.damage)+'%';
 $('resultCombo').textContent='×'+g.maxCombo;
 $('next').hidden=!won;$('next').textContent='下一關';
 $('checkpoint').hidden=won||!g.checkpoint||g.checkpointUsed;
 $('checkpointNote').textContent=!won&&g.checkpoint&&!g.checkpointUsed?'前三關與多病灶關卡可從檢查點重試一次，該次重試從零損傷重新計時。':'';
 reviveRemaining=!won&&!g.reviveUsed?10:0;
 $('reviveOffer').hidden=won||g.reviveUsed;
 $('reviveOffer').disabled=reviveRemaining===0;
 $('reviveNote').textContent=!won&&!g.reviveUsed?'每關可看廣告接關一次，點擊後將開新分頁前往贊助頁面並倒數 8 秒。':'';
 $('reviveOffer').textContent='看廣告接關 · 10';
 openPanel('resultPanel');drawOutcomeECG();
}
function refreshHud(){
 if(!g)return;
 const time=Math.ceil(g.remaining);
 setClass(ui.timer,'urgent',g.remaining<=15&&g.phase==='playing');
 setText(ui.timer,String(Math.floor(time/60)).padStart(2,'0')+':'+String(time%60).padStart(2,'0'));
 const dmg=Math.round(g.damage);
 setText(ui.damageText,dmg+'%');setProp(ui.damageMeter,'value',dmg);
 setText(ui.scoreText,String(g.score).padStart(4,'0'));
 setText(ui.comboLabel,g.combo>1?'精準連段 ×'+g.combo:'救援得分');
 let mission=(g.index+1)+'/24 '+g.level.patient.name+' · '+g.clots.filter(c=>c.cleared).length+'/'+g.clots.length+' 處血栓已清除';
 if(g.task==='withdraw')mission=(g.index+1)+'/24 處置完成 · 回撤到綠色入口';
 if(g.task==='stent')mission=(g.index+1)+'/24 支架定位 · 對準後按住展開';
 if(g.phase==='won')mission='取栓完成 · 管線安全撤出';
 if(g.phase==='failed')mission='救援中止 · 最後操作回放';
 if(mission!==lastMission){ui.mission.textContent=mission;lastMission=mission;}
 const clot=activeClot(),stent=activeStent(),can=absorbable(clot),near=clot?.discovered&&Math.hypot(clot.x-g.x,clot.y-g.y)<135;
 const atStent=stent&&Math.abs(g.s-stent.s)<19;
 const action=g.task==='withdraw'?'回撤':atStent?'展開':can?'抽吸':near?'對準':'推進';
 if(action!==lastAction){
  ui.actionText.textContent=action;setClass(ui.action,'suction',!!can);
  ui.actionSub.textContent=g.task==='withdraw'?'安全返回入口':atStent?'按住展開支架':can?'按住清除血栓':'按住 / 空白鍵';
  lastAction=action;
 }
 let hint=can?'穩住尖端，按住抽吸，讓血栓逐塊消失。':near?'血栓在前方。調整方向，對準亮圈。':'看血管走向，左手調方向，右手推進。';
 if(g.outside>1)hint='尖端偏離主幹！先回撤，再重新對準。';
 if(!clot?.discovered)hint='看血球：快流通常順暢；慢流與停滯指向病灶。';
 if(g.fogUntil>g.elapsed)hint='視野受到干擾，使用脈流掃描可立即恢復。';
 if(hasHazard('pulse')&&g.s/g.level.length>.4&&g.s/g.level.length<.72)hint='窄道隨脈動變化。穩住方向，分段推進。';
 if(stent)hint=stentAligned(stent)?'定位正確，按住展開支架。':'移到支架定位圈，並將尖端沿著血管擺正。';
 if(g.task==='withdraw')hint=g.pullTension>.7?'回撤受阻，放開一下，再分段回撤。':'按住回撤返回入口。彎道受阻時，放開一下再拉。';
 if(visualTime<toastUntil)hint=noticeText;
 if(hint!==lastHint){ui.hint.textContent=hint;lastHint=hint;}
 setText(ui.scanCount,'掃描 '+g.scans);
 setProp(ui.context,'disabled',g.scans<=0||g.phase!=='playing');
 for(const [key,el,badge] of [['shield',ui.shieldItem,ui.shieldBadge],['boost',ui.boostItem,ui.boostBadge],['time',ui.timeItem,ui.timeBadge]]){
  const active=key==='shield'?g.shieldUntil>g.elapsed:key==='boost'?g.boostUntil>g.elapsed:false;
  setText(badge,active?Math.ceil((key==='shield'?g.shieldUntil:g.boostUntil)-g.elapsed)+'s':g.inventory[key]);
  setProp(el,'disabled',g.inventory[key]<=0||g.phase!=='playing');
  setClass(el,'active',active);
 }
 const deg=Math.round(g.angle*180/Math.PI/5)*5;
 if(ui.stick.getAttribute('aria-valuenow')!==String(deg)){
  ui.stick.setAttribute('aria-valuenow',String(deg));
  ui.stick.setAttribute('aria-valuetext','導管方向 '+deg+' 度');
 }
 setProp(ui.phaseMeter,'hidden',g.task==='clear');
 const prog=g.task==='withdraw'?1-g.traceDistance/Math.max(1,g.returnLength):stent?.progress||0;
 setProp(ui.phaseProgress,'value',Math.round(prog*100)/100);
 setText(ui.phaseLabel,g.task==='withdraw'?'回撤 '+Math.round(100*prog)+'%':'支架展開 '+Math.round(prog*100)+'%');
 const tWarn=g.task==='withdraw'&&g.pullTension>.45&&g.pullTension<=.75;
 const tDanger=g.task==='withdraw'&&g.pullTension>.75;
 setClass(ui.back,'tension-warn',tWarn);setClass(ui.back,'tension-danger',tDanger);
 setClass(ui.action,'tension-warn',tWarn);setClass(ui.action,'tension-danger',tDanger);
}
function update(dt){
 if(!g||isPaused())return;
 if(g.phase==='playing'){
  g.remaining=Math.max(0,g.remaining-dt);g.elapsed+=dt;updateBloodFlow(dt);
  if(g.remaining===0){lose('救援時間用盡','取栓、支架處置與安全回撤都需要在倒數內完成。請為回撤預留時間。');return;}
  refreshTask();
  if(hasHazard('moving')){
   for(const clot of g.clots)if(!clot.cleared){
    const p=pathPoint(g.level.path,clot.s),offset=Math.sin(g.elapsed*1.5+clot.id)*radiusAt(g.level,clot.s)*.25;
    clot.x=p.x+p.nx*offset;clot.y=p.y+p.ny*offset;
   }
  }
  if(hasHazard('current')&&input.advance&&g.task!=='withdraw')g.angle+=Math.sin(g.elapsed*1.2)*dt*(.16+g.level.chapter*.035);
  if(input.up)g.angle-=dt*1.55;
  if(input.down)g.angle+=dt*1.55;
  g.angle=Math.atan2(Math.sin(g.angle),Math.cos(g.angle));
  if(input.back)retreat(dt);
  else if(input.advance){
   const stent=activeStent();
   if(g.task==='withdraw')retreat(dt);
   else if(stent&&Math.abs(g.s-stent.s)<19)deployStent(dt,stent);
   else if(absorbable(activeClot())||g.suctionGrace>0)suction(dt);
   else push(dt);
  }else{
   g.wallPush=0;g.deployPressure=0;g.suctionGrace=Math.max(0,g.suctionGrace-dt);
   g.pullTension=Math.max(0,g.pullTension-dt*3.5);g.outside=Math.max(0,g.outside-dt*8);
   const stent=activeStent();
   if(stent){
    if((stent.holdGrace||0)>0)stent.holdGrace=Math.max(0,stent.holdGrace-dt);
    else stent.progress=Math.max(0,stent.progress-dt*.12);
   }
  }
  g.reperfusionGlow=lerp(g.reperfusionGlow||0,g.task==='withdraw'?1:0,Math.min(1,dt*3));
  if(g.phase!=='playing')return;
  refreshTask();collectPickups();revealNearby();snapshotCheckpoint();
  if(hasHazard('fog')&&!g.eventTriggered&&g.s>g.level.length*.30&&g.task!=='withdraw'){g.eventTriggered=true;g.fogUntil=g.elapsed+7;notify('視野干擾！按掃描恢復',true);}
  g.historyAcc=(g.historyAcc||0)+dt;
  while(g.historyAcc>=1/60){
   g.historyAcc-=1/60;
   g.history.push({x:g.x,y:g.y,s:g.s,angle:g.angle,outside:g.outside,damage:g.damage,traceCount:g.trace.length});
   if(g.history.length>150)g.history.shift();
  }
 }else{
  g.replayAge+=dt;
  if(g.replayAge>(g.phase==='won'?3.1:1.8)&&!document.querySelector('dialog[open]'))showResult();
 }
 for(let i=particles.length-1;i>=0;i--){particles[i].t+=dt;if(particles[i].t>particles[i].life)particles.splice(i,1);}
}

function resize(){
 width=innerWidth;height=innerHeight;dpr=Math.min(devicePixelRatio||1,2);
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
 ctx.setTransform(dpr,0,0,dpr,0,0);
 stickBox=null;
 const cs=getComputedStyle(document.documentElement);
 safeL=parseFloat(cs.getPropertyValue('--safe-l'))||0;
 safeR=parseFloat(cs.getPropertyValue('--safe-r'))||0;
 const next=width>height;
 if(next!==landscape){landscape=next;clearInput();}
 paused=computePaused();sceneDirty=true;ensureLoop();
}
const VESSEL_LAYERS=[[1.23,'#050d1a99'],[1.12,'#683040'],[1,'#b8606b'],[.86,'#713040'],[.73,'#28182b']];
function makeOffscreen(w,h){
 return 'OffscreenCanvas' in window?new OffscreenCanvas(w,h):Object.assign(document.createElement('canvas'),{width:w,height:h});
}
function bitSprite(armored){
 const c=makeOffscreen(64,64),p=c.getContext('2d');
 const gr=p.createRadialGradient(26,26,2,32,32,30);
 gr.addColorStop(0,armored?'#ffe0a4':'#f0b19b');gr.addColorStop(.4,armored?'#bd8e5c':'#c95d62');gr.addColorStop(1,'#73243b');
 p.fillStyle=gr;p.beginPath();p.arc(32,32,30,0,TAU);p.fill();
 p.strokeStyle='#ffb4a55c';p.lineWidth=2;p.stroke();
 return c;
}
const BIT_SPRITE={normal:bitSprite(false),armored:bitSprite(true)};
function ribbonPath(path,radiusFunction,factor,into=new Path2D()){
 const n=path.length,lx=new Float32Array(n),ly=new Float32Array(n),rx=new Float32Array(n),ry=new Float32Array(n);
 for(let i=0;i<n;i++){
  const point=path[i],r=radiusFunction(point.s)*factor,nx=-Math.sin(point.angle),ny=Math.cos(point.angle);
  lx[i]=point.x+nx*r;ly[i]=point.y+ny*r;rx[i]=point.x-nx*r;ry[i]=point.y-ny*r;
 }
 into.moveTo(lx[0],ly[0]);
 for(let i=1;i<n;i++)into.lineTo(lx[i],ly[i]);
 for(let i=n-1;i>=0;i--)into.lineTo(rx[i],ry[i]);
 into.closePath();
 return into;
}
function buildStaticVessels(level){
 return VESSEL_LAYERS.map(([factor])=>{
  const p=new Path2D();
  for(const edge of level.network.alternatives)ribbonPath(edge.path,s=>edgeRadius(level,edge,s),factor,p);
  return p;
 });
}
function selectedVessels(level){
 const key=hasHazard('pulse')?null:g.stents.filter(s=>s.deployed).length;
 if(key!==null&&g.selCache?.key===key)return g.selCache.paths;
 const paths=VESSEL_LAYERS.map(([factor])=>{
  const p=new Path2D();
  for(const edge of level.network.selected)ribbonPath(edge.path,s=>radiusAt(level,edge.startS+s),factor,p);
  return p;
 });
 g.selCache={key,paths};
 return paths;
}
// Blood-flow cues are deliberately exaggerated for gameplay, not physiological measurements.
function flowObstruction(edge){
 return g.clots.find(clot=>!clot.cleared&&g.level.network.selected.includes(edge)&&clot.s>=edge.startS)||null;
}
function flowTarget(edge,time){
 if(!flowObstruction(edge))return 94;
 const chapter=g.level.chapter,cycle=(time+edge.depth*.11)%2.3;
 const stop=cycle<.30;
 return stop?0:94*([.24,.32,.39,.46][chapter])*(.90+.10*Math.sin(time*3));
}
function updateBloodFlow(dt){
 g.flowOffsets??={};g.flowSpeeds??={};
 for(const edge of g.level.network.edges){
  const target=flowTarget(edge,g.elapsed);
  const old=g.flowSpeeds[edge.id]??target;
  const speed=lerp(old,target,Math.min(1,dt*9));
  g.flowSpeeds[edge.id]=speed;
  g.flowOffsets[edge.id]=((g.flowOffsets[edge.id]||0)+speed*dt)%edge.length;
 }
}
function drawEdgeFlow(level,edge,radius){
 const obstruction=flowObstruction(edge),slow=!!obstruction;
 const scan=g.scanUntil>g.elapsed&&g.scanEdges?.includes(edge);
 const offset=g.flowOffsets?.[edge.id]||0,speed=g.flowSpeeds?.[edge.id]??flowTarget(edge,g.elapsed);
 const spacing=slow?29:37,count=Math.ceil(edge.length/spacing);
 const tail=scan?Math.max(1,speed*.13):Math.max(.5,speed*.065);
 const rx=scan?4.6:3.6,ry=scan?3.1:2.4;
 const cells=[];
 for(let i=0;i<count;i++){
  const s=(i*edge.length/count+offset)%edge.length;
  if(obstruction&&edge.startS+s>obstruction.s-8)continue;
  const p=pathPoint(edge.path,s),lane=Math.sin(i*13.6+edge.depth)*Math.max(2,radius(s)-8);
  cells.push({x:p.x+p.nx*lane,y:p.y+p.ny*lane,a:p.angle});
 }
 ctx.save();
 ctx.strokeStyle=slow?'#fb888a77':'#f0b1aa77';ctx.lineWidth=scan?2.6:1.7;
 ctx.beginPath();
 for(const b of cells){ctx.moveTo(b.x-Math.cos(b.a)*tail,b.y-Math.sin(b.a)*tail);ctx.lineTo(b.x,b.y);}
 ctx.stroke();
 ctx.fillStyle=g.task==='withdraw'?'#a0e8cd':slow?'#ed777d':'#f1aaa0';
 ctx.beginPath();
 for(const b of cells){
  ctx.moveTo(b.x+Math.cos(b.a)*rx,b.y+Math.sin(b.a)*rx);
  ctx.ellipse(b.x,b.y,rx,ry,b.a,0,TAU);
 }
 ctx.fill();
 if(obstruction&&obstruction.s>=edge.startS&&obstruction.s<=edge.startS+edge.length){
  ctx.fillStyle='#ef8187';ctx.beginPath();
  for(let i=0;i<5;i++){
   const p=pathPoint(edge.path,obstruction.s-edge.startS-15-i*5),lane=Math.sin(i*2.4)*Math.max(2,radius(p.s)-9);
   const cx=p.x+p.nx*lane,cy=p.y+p.ny*lane;
   ctx.moveTo(cx+Math.cos(p.angle)*3.6,cy+Math.sin(p.angle)*3.6);
   ctx.ellipse(cx,cy,3.6,2.5,p.angle,0,TAU);
  }
  ctx.fill();
 }
 if(scan){
  const p=pathPoint(edge.path,Math.min(edge.length*.48,110));
  ctx.font='600 12px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#10222a';
  const label=slow?(speed<7?'血流停滯':'慢流 · 間歇停滯'):'血流順暢';
  ctx.strokeText(label,p.x,p.y-22);ctx.fillStyle=slow?'#ffb6af':'#c9f7e9';ctx.fillText(label,p.x,p.y-22);
 }
 ctx.restore();
}

function drawVessel(level){
 const bounds=g.viewBounds;
 g.staticVessels??=buildStaticVessels(level);
 const sel=selectedVessels(level);
 for(let i=0;i<VESSEL_LAYERS.length;i++){
  ctx.fillStyle=VESSEL_LAYERS[i][1];
  ctx.fill(g.staticVessels[i]);
  ctx.fill(sel[i]);
 }
 for(const edge of level.network.edges){
  if(bounds){
   const b=edge.bbox;
   if(b.maxX<=bounds.minX||b.minX>=bounds.maxX||b.maxY<=bounds.minY||b.minY>=bounds.maxY)continue;
  }
  const selected=level.network.selected.includes(edge);
  const radius=s=>selected?radiusAt(level,edge.startS+s):edgeRadius(level,edge,s);
  drawEdgeFlow(level,edge,radius);
 }
 if(g.task==='withdraw'){
  ctx.save();ctx.setLineDash([5,9]);ctx.strokeStyle='#9cd9e87a';ctx.lineWidth=1.2;ctx.beginPath();
  g.trace.forEach((p,i)=>{if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);});ctx.stroke();ctx.restore();
 }
}

function drawStents(){
 for(const stent of g.stents){
  if(!g.clots[stent.clotId].cleared)continue;
  const radius=radiusAt(g.level,stent.s)*.78,deployed=stent.deployed;
  const halfWidth=deployed?radius:lerp(4,radius,stent.progress),center=pathPoint(g.level.path,stent.s);
  ctx.save();ctx.translate(center.x,center.y);ctx.rotate(center.angle);
  if(!deployed){
   ctx.setLineDash([5,5]);ctx.strokeStyle='#a4eaff95';ctx.lineWidth=1;ctx.strokeRect(-26,-radius,52,radius*2);ctx.setLineDash([]);
   ctx.strokeStyle=stentAligned(stent)?'#a7ffe7':'#ffd4a0';ctx.beginPath();ctx.arc(0,0,17,0,TAU);ctx.stroke();
  }
  ctx.strokeStyle=deployed?'#c5e1f5':'#90bfd8';ctx.lineWidth=1.15;ctx.fillStyle=deployed?'#c7e9fa18':'#7eddf126';ctx.fillRect(-25,-halfWidth,50,halfWidth*2);
  for(let x=-25;x<=25;x+=8){
   ctx.beginPath();ctx.moveTo(x,-halfWidth);ctx.lineTo(Math.min(25,x+8),halfWidth);ctx.stroke();
   ctx.beginPath();ctx.moveTo(x,halfWidth);ctx.lineTo(Math.min(25,x+8),-halfWidth);ctx.stroke();
  }
  ctx.strokeRect(-25,-halfWidth,50,halfWidth*2);ctx.restore();
 }
}

function drawClot(c){
 if(c.cleared)return;
 const target=absorbable(c),sprite=hasHazard('armored')?BIT_SPRITE.armored:BIT_SPRITE.normal;
 const cos=Math.cos(c.angle),sin=Math.sin(c.angle),wobble=!reduceMotion.matches;
 for(const b of c.bits){
  if(b.hp<=0)continue;
  const x=c.x+cos*b.ox-sin*b.oy,y=c.y+sin*b.ox+cos*b.oy+(wobble?Math.sin(visualTime*3+b.seed)*.8:0);
  const r=b.r*Math.max(.25,b.hp);
  ctx.drawImage(sprite,x-r,y-r,r*2,r*2);
 }
 if(c===activeClot()&&Math.hypot(c.x-g.x,c.y-g.y)<250&&g.task==='clear'){
  ctx.strokeStyle=target?'#b8f5ff':'#ffd7a2';
  ctx.lineWidth=1.5;ctx.setLineDash([6,6]);
  ctx.beginPath();ctx.arc(c.x,c.y,34+Math.sin(visualTime*4)*2,0,TAU);ctx.stroke();ctx.setLineDash([]);
  if(target){
   const percent=c.bits.filter(b=>b.hp<=0).length/c.bits.length;
   ctx.strokeStyle='#9df8ff';ctx.lineWidth=4;ctx.beginPath();ctx.arc(c.x,c.y,40,-Math.PI/2,-Math.PI/2+TAU*percent);ctx.stroke();
  }
 }
}
function drawCatheter(tip){
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 const points=g.phase==='failed'?g.trace.slice(0,tip.traceCount):g.trace;
 ctx.beginPath();
 const start=Math.max(0,points.length-450);
 for(let i=start;i<points.length;i++){
  if(i===start)ctx.moveTo(points[i].x,points[i].y);else ctx.lineTo(points[i].x,points[i].y);
 }
 ctx.lineTo(tip.x,tip.y);
 ctx.strokeStyle='#050e22aa';ctx.lineWidth=10;ctx.stroke();
 ctx.strokeStyle='#657e96';ctx.lineWidth=6;ctx.stroke();
 ctx.strokeStyle='#d8eaf6';ctx.lineWidth=2;ctx.stroke();
 if(g.shieldUntil>g.elapsed){
  ctx.strokeStyle='#a7ffe9';ctx.lineWidth=1.7;ctx.beginPath();ctx.arc(tip.x,tip.y,23,0,TAU);ctx.stroke();
 }
 if(g.boostUntil>g.elapsed){ctx.shadowColor='#b0f4ff';ctx.shadowBlur=16;}
 const length=16+(tip.outside||0);
 const end={x:tip.x+Math.cos(tip.angle)*length,y:tip.y+Math.sin(tip.angle)*length};
 ctx.strokeStyle=tip.outside>3?'#ff777f':'#d1fff0';ctx.lineWidth=4;
 ctx.beginPath();ctx.moveTo(tip.x,tip.y);ctx.lineTo(end.x,end.y);ctx.stroke();
 ctx.fillStyle=tip.outside>3?'#ff515d':'#c6ffe8';
 ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=12;ctx.beginPath();ctx.arc(end.x,end.y,3,0,TAU);ctx.fill();ctx.shadowBlur=0;
 if(tip.outside>2){
  ctx.fillStyle='#f6496855';ctx.beginPath();ctx.ellipse(end.x,end.y,tip.outside*1.2,tip.outside*.7,tip.angle,0,TAU);ctx.fill();
 }
 if(g.task==='withdraw'&&g.pullTension>.15){
  const ratio=clamp(g.pullTension/1.15,0,1);
  const jitter=ratio>.65&&!reduceMotion.matches?(Math.sin(visualTime*55)*1.4):0;
  ctx.strokeStyle=ratio>.65?'#ff6b78':ratio>.40?'#ffd480':'#d4fff0';
  ctx.lineWidth=3;
  ctx.beginPath();
  ctx.arc(tip.x+jitter,tip.y,22,-Math.PI/2,-Math.PI/2+TAU*ratio);
  ctx.stroke();
 }
 if(input.advance&&g.phase==='playing'&&!isPaused()&&absorbable(activeClot())){
  const c=activeClot();
  ctx.strokeStyle='#b9f9ff80';ctx.lineWidth=1.2;
  for(let i=0;i<5;i++){
   const a=i*1.35+visualTime*4;
   ctx.beginPath();ctx.moveTo(c.x+Math.cos(a)*17,c.y+Math.sin(a)*20);
   ctx.quadraticCurveTo((c.x+tip.x)/2,(c.y+tip.y)/2+Math.sin(a)*18,end.x,end.y);ctx.stroke();
  }
 }
 ctx.restore();
}
function drawHeart(x,y,size,restored,glow=true){
 ctx.save();ctx.translate(x,y);ctx.scale(size,size);
 const beat=reduceMotion.matches?1:1+Math.sin(visualTime*5)*.035;ctx.scale(beat,beat);
 ctx.beginPath();ctx.moveTo(0,-.25);ctx.bezierCurveTo(-.7,-1.15,-1.45,-.2,-.7,.55);ctx.lineTo(0,1.2);ctx.lineTo(.7,.55);ctx.bezierCurveTo(1.45,-.2,.7,-1.15,0,-.25);
 ctx.fillStyle=restored?'#f3818e':'#6b3c52';ctx.shadowBlur=restored&&glow?32:0;ctx.shadowColor='#ff667e';ctx.fill();
 ctx.strokeStyle=restored?'#d0ffe2':'#c47582';ctx.lineWidth=.045;
 for(let i=-1;i<=1;i++){
  ctx.beginPath();ctx.moveTo(i*.2,-.37);ctx.bezierCurveTo(i*.6,0,i*.17,.4,i*.37,.65);ctx.stroke();
 }
 ctx.restore();
}
function render(){
 ctx.setTransform(dpr,0,0,dpr,0,0);
 const bg=ctx.createLinearGradient(0,0,0,height);bg.addColorStop(0,'#0c1a28');bg.addColorStop(1,'#1a2436');ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);
 if(!g){drawHeart(width*.75,height*.5,Math.min(height*.27,150),true);return;}
 let tip={x:g.x,y:g.y,s:g.s,angle:g.angle,outside:g.outside,traceCount:g.trace.length};
 if(g.phase==='failed'&&g.replay?.length)tip=g.replay[Math.min(g.replay.length-1,Math.floor(g.replayAge/1.8*g.replay.length))];
 const view=sceneViewport(),scale=clamp(view.h/390,.78,1.45);g.cameraX=lerp(g.cameraX,tip.x,.10);g.cameraY=lerp(g.cameraY,tip.y,.08);
 g.viewBounds={minX:g.cameraX-view.w/scale*.55,maxX:g.cameraX+view.w/scale*.65,minY:g.cameraY-view.h/scale*.65,maxY:g.cameraY+view.h/scale*.65};
 ctx.save();ctx.globalAlpha=.10;drawHeart(width*.80,height*.46,Math.min(height*.38,200),g.phase==='won',false);ctx.restore();
 ctx.save();ctx.beginPath();ctx.rect(view.x,view.y,view.w,view.h);ctx.clip();ctx.translate(view.x+view.w*.46-g.cameraX*scale,view.y+view.h*.44-g.cameraY*scale);ctx.scale(scale,scale);
 drawVessel(g.level);for(const clot of g.clots)if(clot.discovered)drawClot(clot);
 drawStents();drawPickups();
 const entry=g.level.path[0];ctx.strokeStyle=g.task==='withdraw'?'#b7ffde':'#7fadb99c';ctx.lineWidth=2;ctx.beginPath();ctx.arc(entry.x,entry.y,29,0,TAU);ctx.stroke();
 ctx.fillStyle='#a5ffe32b';ctx.beginPath();ctx.arc(entry.x,entry.y,36,0,TAU);ctx.fill();drawCatheter(tip);
 for(const p of particles){
  const f=p.t/p.life;
  if(p.kind==='debris'){ctx.fillStyle='#e9a39b';ctx.beginPath();ctx.arc(lerp(p.x,p.tx,f),lerp(p.y,p.ty,f)+Math.sin(f*Math.PI)*7,2*(1-f),0,TAU);ctx.fill();}
  else{const a=p.seed/28*TAU;ctx.fillStyle='#b8ffe1';ctx.globalAlpha=1-f;ctx.beginPath();ctx.arc(p.x+Math.cos(a)*f*75,p.y+Math.sin(a)*f*75,2,0,TAU);ctx.fill();ctx.globalAlpha=1;}
 }
 ctx.restore();
 if(g.reperfusionGlow>.02&&g.phase==='playing'){
  const rg=ctx.createRadialGradient(width*.5,height*.5,Math.min(width,height)*.32,width*.5,height*.5,Math.max(width,height)*.68);
  rg.addColorStop(0,'rgba(166,255,226,0)');rg.addColorStop(1,'rgba(166,255,226,'+(g.reperfusionGlow*.14).toFixed(3)+')');
  ctx.fillStyle=rg;ctx.fillRect(0,0,width,height);
 }
 if(g.fogUntil>g.elapsed&&g.phase==='playing'){
  const fog=ctx.createRadialGradient(width*.46,height*.44,55,width*.46,height*.44,width*.55);fog.addColorStop(0,'#9ba6b500');fog.addColorStop(1,'#a0acb8ad');ctx.fillStyle=fog;ctx.fillRect(view.x,view.y,view.w,view.h);
 }
 if(g.phase==='failed'){ctx.fillStyle='#8b1f3829';ctx.fillRect(0,0,width,height);}
 if(g.phase==='won'){
  ctx.globalAlpha=clamp(g.replayAge/2,0,1);ctx.fillStyle='#092c38aa';ctx.fillRect(0,0,width,height);drawHeart(width*.5,height*.44,height*.2,true);
  ctx.textAlign='center';ctx.fillStyle='#dafff3';ctx.font='700 '+Math.round(height*.045)+'px system-ui';ctx.fillText('處置完成，管線安全撤出。',width*.5,height*.78);ctx.globalAlpha=1;
 }
 drawMinimap();
}
function buildMinimapBase(level){
 const w=256,h=108,c=makeOffscreen(w,h),p=c.getContext('2d');
 const edges=level.network.edges;
 let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
 for(const e of edges){const b=e.bbox;if(b.minX<minX)minX=b.minX;if(b.maxX>maxX)maxX=b.maxX;if(b.minY<minY)minY=b.minY;if(b.maxY>maxY)maxY=b.maxY;}
 minX-=50;maxX+=50;minY-=50;maxY+=50;
 const scale=Math.min((w-20)/(maxX-minX),(h-14)/(maxY-minY)),ox=(w-(maxX-minX)*scale)/2-minX*scale,oy=(h-(maxY-minY)*scale)/2-minY*scale;
 p.save();p.translate(ox,oy);p.scale(scale,scale);
 p.lineWidth=1.2/scale;p.strokeStyle='#789fae';p.lineJoin='round';p.lineCap='round';
 for(const edge of edges){
  p.beginPath();edge.path.forEach((pt,i)=>{if(i===0)p.moveTo(pt.x,pt.y);else p.lineTo(pt.x,pt.y);});p.stroke();
 }
 const entry=level.path[0];
 p.strokeStyle='#a9ffe0';p.lineWidth=1.5/scale;p.beginPath();p.arc(entry.x,entry.y,4/scale,0,TAU);p.stroke();
 p.restore();
 return {canvas:c,scale,ox,oy};
}
function drawMinimap(){
 mini.clearRect(0,0,256,108);
 if(!g)return;
 const m=g.miniCache??(g.miniCache=buildMinimapBase(g.level));
 mini.drawImage(m.canvas,0,0);
 mini.save();mini.translate(m.ox,m.oy);mini.scale(m.scale,m.scale);
 for(const b of g.branches)if(b.visited){
  mini.save();mini.setLineDash([3/m.scale,3/m.scale]);
  mini.beginPath();b.path.forEach((pt,i)=>{if(i===0)mini.moveTo(pt.x,pt.y);else mini.lineTo(pt.x,pt.y);});
  mini.strokeStyle='#3a5360';mini.lineWidth=2/m.scale;mini.stroke();mini.restore();
  const end=b.path[b.path.length-1],r=3.5/m.scale;
  mini.strokeStyle='#ff8d9c99';mini.lineWidth=1.4/m.scale;mini.beginPath();
  mini.moveTo(end.x-r,end.y-r);mini.lineTo(end.x+r,end.y+r);
  mini.moveTo(end.x+r,end.y-r);mini.lineTo(end.x-r,end.y+r);mini.stroke();
 }
 if(g.scanUntil>g.elapsed&&g.scanEdge){
  mini.beginPath();g.scanEdge.path.forEach((pt,i)=>{if(i===0)mini.moveTo(pt.x,pt.y);else mini.lineTo(pt.x,pt.y);});
  mini.strokeStyle='#baffdd';mini.lineWidth=3/m.scale;mini.stroke();
 }
 for(const clot of g.clots)if(clot.discovered){
  mini.fillStyle=clot.cleared?'#a2efd0':'#ff9393';mini.beginPath();mini.arc(clot.x,clot.y,3/m.scale,0,TAU);mini.fill();
 }
 mini.fillStyle='#fff';mini.beginPath();mini.arc(g.x,g.y,3.5/m.scale,0,TAU);mini.fill();
 mini.restore();
}
function drawRouteOverview(painter,level,branches,tip,w,h){
 const edges=level.network.edges,all=edges.flatMap(edge=>edge.path);
 const minX=Math.min(...all.map(p=>p.x))-50,maxX=Math.max(...all.map(p=>p.x))+50,minY=Math.min(...all.map(p=>p.y))-50,maxY=Math.max(...all.map(p=>p.y))+50;
 const scale=Math.min((w-20)/(maxX-minX),(h-14)/(maxY-minY)),ox=(w-(maxX-minX)*scale)/2-minX*scale,oy=(h-(maxY-minY)*scale)/2-minY*scale;
 painter.save();painter.translate(ox,oy);painter.scale(scale,scale);
 const visitedIds=new Set((branches||[]).filter(b=>b.visited).map(b=>b.id));
 for(const edge of edges){
  const isVisited=visitedIds.has(edge.id);
  painter.save();
  if(isVisited)painter.setLineDash([5/scale,5/scale]);
  painter.beginPath();edge.path.forEach((p,i)=>{if(i===0)painter.moveTo(p.x,p.y);else painter.lineTo(p.x,p.y);});
  painter.lineWidth=(w>300?2.2:1.2)/scale;painter.strokeStyle=isVisited?'#3e5968':'#789fae';painter.lineJoin='round';painter.lineCap='round';painter.stroke();
  painter.restore();
  if(isVisited){
   const end=edge.path[edge.path.length-1],r=(w>300?6:3.5)/scale;
   painter.strokeStyle='#ff8d9cbb';painter.lineWidth=(w>300?2:1.3)/scale;painter.beginPath();
   painter.moveTo(end.x-r,end.y-r);painter.lineTo(end.x+r,end.y+r);
   painter.moveTo(end.x+r,end.y-r);painter.lineTo(end.x-r,end.y+r);painter.stroke();
  }
 }
 const entry=level.path[0];
 painter.strokeStyle='#a9ffe0';painter.lineWidth=1.5/scale;painter.beginPath();painter.arc(entry.x,entry.y,4/scale,0,TAU);painter.stroke();
 if(g?.level===level){
  if(g.scanUntil>g.elapsed&&g.scanEdge){
   painter.beginPath();g.scanEdge.path.forEach((p,i)=>{if(i===0)painter.moveTo(p.x,p.y);else painter.lineTo(p.x,p.y);});
   painter.strokeStyle='#baffdd';painter.lineWidth=3/scale;painter.stroke();
  }
  for(const clot of g.clots)if(clot.discovered){
   painter.fillStyle=clot.cleared?'#a2efd0':'#ff9393';painter.beginPath();painter.arc(clot.x,clot.y,3/scale,0,TAU);painter.fill();
  }
 }
 if(tip){painter.fillStyle='#fff';painter.beginPath();painter.arc(tip.x,tip.y,3.5/scale,0,TAU);painter.fill();}
 painter.restore();
}
function sceneViewport(){
 if(width<=1100&&width>height){
  const left=108+safeL,right=100+safeR,top=height<=430?44:50;
  return {x:left,y:top,w:Math.max(200,width-left-right),h:Math.max(130,height-top-38)};
 }
 return {x:0,y:65,w:width,h:height-230};
}
function drawOutcomeECG(){
 if(!$('resultPanel').open||!g)return;
 const painter=$('outcomeECG').getContext('2d'),won=g.phase==='won';
 painter.clearRect(0,0,280,34);painter.strokeStyle=won?'#a6ffe2':'#b7c8d9';painter.lineWidth=1.6;painter.beginPath();
 for(let x=0;x<280;x++){
  let y=19;
  if(won){
    const t=((x+(reduceMotion.matches?0:uiTime*70))%75)/75;
   y+=t>.40&&t<.44?-(t-.40)*520:t>=.44&&t<.48?-20+(t-.44)*780:t>=.48&&t<.54?11-(t-.48)*183:Math.sin(t*TAU)*1.7;
  }
  if(x===0)painter.moveTo(x,y);else painter.lineTo(x,y);
 }
 painter.stroke();
}
function showPatient(){
 const patient=g?g.level.patient:ensureLevel(pendingLevel).patient;
 $('patientName').textContent=patient.name+' · '+patient.age+' 歲';
 $('patientRole').textContent=patient.role;
 $('patientStory').textContent=patient.story;
 $('patientCondition').textContent=patient.condition;
 $('patientClue').textContent=patientClue(g?g.level:ensureLevel(pendingLevel));
 openPanel('patientPanel');
}
function openMap(){
 if(!g)return;
 openPanel('mapPanel');
 const painter=$('networkMap').getContext('2d');painter.clearRect(0,0,800,500);
 drawRouteOverview(painter,g.level,g.branches,{x:g.x,y:g.y},800,500);
}

const AD_URL='https://uplcm.com/4/12128613';
const BGM_SRC={
 menu:'./assets/audio/menu.mp3',
 play:'./assets/audio/play.mp3',
 urgent:'./assets/audio/urgent.mp3',
 victory:'./assets/audio/victory.mp3'
};
const bgmTracks={};
let bgmUnlocked=false,bgmCurrent=null,adEndAt=0;
function getBgmTrack(key){
 if(bgmTracks[key])return bgmTracks[key];
 const el=new Audio(BGM_SRC[key]);
 el.loop=true;el.preload='none';el.volume=0;
 bgmTracks[key]=el;
 return el;
}
function desiredBgm(){
 if(!musicOn||document.hidden||!landscape||$('adPanel').open||$('pausePanel').open)return null;
 if($('endingPanel').open||(g&&g.phase==='won'))return 'victory';
 if(!g||g.phase==='failed')return 'menu';
 if(g.phase==='playing'){
  if(g.task==='withdraw')return 'play';
  if(g.remaining<=15||g.damage>=55||g.level.chapter>=2)return 'urgent';
  return 'play';
 }
 return 'menu';
}
function syncBgm(dt=0){
 if(!bgmUnlocked)return;
 const target=desiredBgm();
 const targetVol=clamp(volume*.55,0,1);
 if(target&&target!==bgmCurrent){
  const next=getBgmTrack(target);
  if(next.paused)next.play().catch(()=>{});
  bgmCurrent=target;
 }else if(!target){
  bgmCurrent=null;
 }
 for(const [key,el] of Object.entries(bgmTracks)){
  const want=key===target?targetVol:0;
  if(dt>0){
   const step=dt*1.2;
   el.volume=want>el.volume?Math.min(want,el.volume+step):Math.max(want,el.volume-step);
  }else{
   el.volume=want;
  }
  if(want>0&&el.paused)el.play().catch(()=>{});
  if(want===0&&el.volume<=.005&&!el.paused){el.pause();el.volume=0;}
 }
}
// The effects are synthesized locally and BGM streams lazily after a user gesture.
function ensureAudio(){
 bgmUnlocked=true;syncBgm(0);
 const AudioCtx=window.AudioContext||window.webkitAudioContext;
 if(!AudioCtx){$('audioStatus').textContent='此瀏覽器無法播放音效，可繼續遊玩。';return;}
 if(!audio){
  try{
   const ac=new AudioCtx(),master=ac.createGain(),music=ac.createGain(),fx=ac.createGain();
   master.gain.value=volume;master.connect(ac.destination);music.connect(master);fx.connect(master);
   const buffer=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
   const values=buffer.getChannelData(0);
   for(let i=0;i<values.length;i++)values[i]=(Math.random()*2-1)*.25;
   const noise=ac.createBufferSource();noise.buffer=buffer;noise.loop=true;
   const filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1500;
   const suction=ac.createGain();suction.gain.value=0;
   noise.connect(filter);filter.connect(suction);suction.connect(fx);noise.start();
   audio={ac,master,music,fx,suction,note:0,step:0,beat:0,chip:0};
  }catch{$('audioStatus').textContent='音訊無法啟動，可繼續靜音遊玩。';return;}
 }
 audio.ac.resume().catch(()=>{});
}
function tone(frequency,duration,gain,bus,type='sine',delay=0){
 if(!audio)return;
 const t=audio.ac.currentTime+delay,osc=audio.ac.createOscillator(),env=audio.ac.createGain();
 osc.type=type;osc.frequency.value=frequency;
 env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(gain,t+.012);
 env.gain.exponentialRampToValueAtTime(.0001,t+duration);
 osc.connect(env);env.connect(bus);osc.start(t);osc.stop(t+duration+.02);
}
function sound(kind){
 if(!audio||!fxOn||isPaused())return;
 const patterns={
  ready:[[520,.12,.09],[780,.2,.09]],
  warning:[[420,.11,.16],[320,.18,.12]],
  clear:[[261.63,.22,.14],[329.63,.25,.14],[392,.45,.13]],
  win:[[261.63,.3,.17],[329.63,.3,.17],[392,.3,.17],[523.25,.9,.18]],
  failure:[[220,.3,.20],[174.6,.4,.17],[130.8,.8,.18]],
  scan:[[440,.12,.1],[660,.2,.1],[880,.3,.1]],
  chip:[[580+Math.random()*180,.04,.035]]
 };
 if(kind==='chip'&&visualTime-audio.chip<.06)return;
 if(kind==='chip')audio.chip=visualTime;
 (patterns[kind]||[]).forEach(([f,d,v],i)=>tone(f,d,v,audio.fx,'sine',i*.10));
}
function updateAudio(dt=0){
 syncBgm(dt);
 if(!audio)return;
 const quiet=isPaused()||!g;
 const t=audio.ac.currentTime;
 audio.master.gain.setTargetAtTime(quiet?0:volume,t,.04);
 audio.music.gain.setTargetAtTime(0,t,.05);
 audio.fx.gain.setTargetAtTime(fxOn?.65:0,t,.04);
 audio.suction.gain.setTargetAtTime(!quiet&&g?.phase==='playing'&&input.advance&&absorbable(activeClot())?.85:0,t,.035);
 if(quiet){
  if(audio.ac.state==='running'&&!audio.suspendTimer){
   audio.suspendTimer=setTimeout(()=>{audio.ac.suspend().catch(()=>{});audio.suspendTimer=0;},220);
  }
  return;
 }
 if(audio.suspendTimer){clearTimeout(audio.suspendTimer);audio.suspendTimer=0;}
 if(audio.ac.state==='suspended')audio.ac.resume().catch(()=>{});
 if(audio.ac.state!=='running')return;
 if(fxOn&&g.phase==='playing'&&visualTime>audio.beat){
  const urgent=g.damage>45||g.remaining<15;
  const calm=g.task==='withdraw'&&!urgent;
  tone(urgent?1100:calm?740:900,.045,calm?.045:.055,audio.fx);
  audio.beat=visualTime+(urgent?.45:calm?1.05:.8);
 }
 if(fxOn&&g.phase==='playing'&&g.task==='withdraw'&&g.pullTension>.55&&visualTime-g.lastTensionTone>.32){
  const ratio=clamp(g.pullTension/1.15,0,1);
  tone(360+ratio*340,.08,.07,audio.fx,'triangle');
  g.lastTensionTone=visualTime;
 }
}
function bindHold(element,key){
 const activePointers=new Set();
 let keyboard=false;
 const sync=()=>{input[key]=keyboard||activePointers.size>0;};
 const end=()=>{activePointers.clear();keyboard=false;input[key]=false;};
 releaseInputs.push(end);
 element.addEventListener('pointerdown',event=>{
  if(isPaused()||g?.phase!=='playing'||(event.pointerType==='mouse'&&event.button!==0))return;
  event.preventDefault();ensureAudio();
  activePointers.add(event.pointerId);sync();
  try{element.setPointerCapture(event.pointerId);}catch{}
 });
 const releasePointer=event=>{if(activePointers.delete(event.pointerId))sync();};
 for(const type of ['pointerup','pointercancel','lostpointercapture'])element.addEventListener(type,releasePointer);
 window.addEventListener('pointerup',releasePointer);
 window.addEventListener('pointercancel',releasePointer);
 element.addEventListener('keydown',event=>{
  if(![' ','Enter'].includes(event.key)||isPaused())return;
  event.preventDefault();keyboard=true;sync();
 });
 element.addEventListener('keyup',event=>{if(keyboard&&[' ','Enter'].includes(event.key)){keyboard=false;sync();}});
 element.addEventListener('blur',()=>{if(keyboard){keyboard=false;sync();}});
 window.addEventListener('blur',end);
 for(const d of document.querySelectorAll('dialog'))d.addEventListener('close',end);
 document.addEventListener('visibilitychange',end);
 window.addEventListener('resize',end);
}
function steer(event){
 const box=stickBox||(stickBox=ui.stick.getBoundingClientRect());
 const dx=event.clientX-box.left-box.width/2,dy=event.clientY-box.top-box.height/2;
 const limit=box.width*.32,length=Math.hypot(dx,dy),scale=length>limit?limit/length:1;
 const sx=dx*scale,sy=dy*scale;
 ui.knob.style.transform='translate('+sx+'px,'+sy+'px)';
 // Aim in any direction, including vertical bends, U-turns, and withdrawal alignment.
 if(g&&length>7)g.angle=Math.atan2(sy,sx);
}
ui.stick.addEventListener('pointerdown',event=>{
 if(isPaused()||g?.phase!=='playing')return;
 event.preventDefault();stickPointer=event.pointerId;
 stickBox=ui.stick.getBoundingClientRect();
 try{ui.stick.setPointerCapture(stickPointer);}catch{}
 steer(event);
});
window.addEventListener('pointermove',event=>{if(event.pointerId===stickPointer)steer(event);});
const releaseStick=event=>{
 if(event.pointerId!==stickPointer)return;
 stickPointer=null;ui.knob.style.transform='';
};
for(const type of ['pointerup','pointercancel','lostpointercapture'])ui.stick.addEventListener(type,releaseStick);
window.addEventListener('pointerup',releaseStick);
window.addEventListener('pointercancel',releaseStick);
bindHold($('action'),'advance');bindHold($('back'),'back');
const keys={w:'up',s:'down',a:'back',ArrowUp:'up',ArrowDown:'down',ArrowLeft:'back',' ':'advance',d:'advance',ArrowRight:'advance'};
window.addEventListener('keydown',event=>{
 if(event.target instanceof HTMLInputElement)return;
 if(event.key==='Escape'&&!document.querySelector('dialog[open]')&&g?.phase==='playing'){event.preventDefault();openPanel('pausePanel');return;}
 if(isPaused()||g?.phase!=='playing')return;
 if(['q','r','t'].includes(event.key.toLowerCase())){event.preventDefault();if(!event.repeat)useItem({q:'shield',r:'boost',t:'time'}[event.key.toLowerCase()]);return;}
 if(event.key.toLowerCase()==='e'){event.preventDefault();if(!event.repeat)scan();return;}
 const key=keys[event.key]||keys[event.key.toLowerCase()];
 if(key){event.preventDefault();input[key]=true;}
});
window.addEventListener('keyup',event=>{const key=keys[event.key]||keys[event.key.toLowerCase()];if(key)input[key]=false;});
window.addEventListener('blur',clearInput);
document.addEventListener('visibilitychange',()=>{clearInput();paused=computePaused();syncBgm(0);if($('adPanel').open&&adEndAt>0){updatePanelTimers(0);}if(!paused){sceneDirty=true;ensureLoop();}});
window.addEventListener('resize',()=>{if(resizeQueued)return;resizeQueued=true;requestAnimationFrame(()=>{resizeQueued=false;resize();});});
window.addEventListener('pageshow',e=>{if(e.persisted){paused=computePaused();sceneDirty=true;ensureLoop();if(g&&!paused)ensureAudio();}});
document.addEventListener('contextmenu',event=>{if(event.target.closest('#controls'))event.preventDefault();});
document.addEventListener('pointerdown',()=>{bgmUnlocked=true;syncBgm(0);if(audio?.ac.state==='suspended')audio.ac.resume().catch(()=>{});});
function nextPlayableIndex(){return Math.min(unlocked,best.findIndex(n=>n===0)<0?0:best.findIndex(n=>n===0));}
$('start').onclick=()=>{const idx=nextPlayableIndex();if(best.every(n=>n===0))startTutorial(idx);else showBrief(idx);};
$('coverTutorial').onclick=()=>startTutorial(nextPlayableIndex());
const standalonePWA=matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches||!!navigator.standalone;
const canFS=!!document.documentElement.requestFullscreen;
if(standalonePWA){$('fullscreenTip').hidden=true;}
if(canFS&&!standalonePWA){
 $('fullscreenBtn').hidden=false;
 $('fullscreenBtn').onclick=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else{await document.documentElement.requestFullscreen();await screen.orientation?.lock?.('landscape').catch(()=>{});}
  }catch{}
 };
 document.addEventListener('fullscreenchange',()=>{
  const inFS=!!document.fullscreenElement;
  $('fullscreenBtn').textContent=inFS?'退出全螢幕':'全螢幕';
  $('fullscreenTip').hidden=inFS;
 });
}
$('levelSelect').onclick=()=>{closePanels();showLevels();};
$('levelsBack').onclick=()=>{closePanels();if(!g)showCover();};
$('pauseButton').onclick=()=>{if(g?.phase==='playing')openPanel('pausePanel');};
$('resume').onclick=()=>{closePanels();clearInput();ensureAudio();};
$('restart').onclick=()=>launch(g.index);
$('retry').onclick=()=>launch(g.index);
$('checkpoint').onclick=()=>{if(g.checkpoint&&!g.checkpointUsed)launch(g.index,true);};
$('next').onclick=()=>showBrief(g.index+1);
$('menuButton').onclick=()=>{showLevels();};
$('context').onclick=scan;
$('soundButton').onclick=()=>{
 $('audioStatus').textContent=audio?.ac.state==='running'?'音訊已啟動':'可按音樂或音效開關啟動聲音。';
 openPanel('settings');
};
$('settingsClose').onclick=()=>{$('settings').close();clearInput();};
$('musicToggle').onclick=()=>{musicOn=!musicOn;$('musicToggle').textContent='音樂 '+(musicOn?'開':'關');$('musicToggle').setAttribute('aria-pressed',String(musicOn));ensureAudio();syncBgm(0);};
$('fxToggle').onclick=()=>{ensureAudio();fxOn=!fxOn;$('fxToggle').textContent='音效 '+(fxOn?'開':'關');$('fxToggle').setAttribute('aria-pressed',String(fxOn));};
$('volume').oninput=()=>{volume=Number($('volume').value)/100;syncBgm(0);};
function syncRelaxedUI(){
 $('relaxedToggle').textContent='故事模式 '+(relaxedMode?'開':'關');
 $('relaxedToggle').setAttribute('aria-pressed',String(relaxedMode));
}
$('relaxedToggle').onclick=()=>{relaxedMode=!relaxedMode;syncRelaxedUI();save();};
syncRelaxedUI();
const escActions={
 levelPanel:()=>$('levelsBack').click(),
 patientPanel:()=>$('patientClose').click(),
 mapPanel:()=>$('mapClose').click(),
 settings:()=>$('settingsClose').click(),
 pausePanel:()=>$('resume').click(),
 sharePanel:()=>returnFromShare(),
 briefPanel:()=>showLevels(),
 tutorialPanel:()=>showCover(),
};
for(const d of document.querySelectorAll('dialog')){
 d.addEventListener('cancel',event=>{
  event.preventDefault();
  escActions[d.id]?.();
 });
 d.addEventListener('close',()=>{
  paused=computePaused();sceneDirty=true;ensureLoop();
  queueMicrotask(()=>{if(!g&&!document.querySelector('dialog[open]'))showCover();});
 });
}

function makePickups(level,index){
 const kinds=['shield','boost','time','repair'];
 const edges=level.network.edges;
 const spots=[];
 const trunk=edges.find(e=>e.id==='trunk');
 if(trunk){const p=pathPoint(trunk.path,trunk.length*.60);spots.push({s:p.s,x:p.x,y:p.y,kind:kinds[index%kinds.length],collected:false});}
 for(const [i,id] of ['0','1'].entries()){
  const e=edges.find(edge=>edge.id===id);
  if(e){const p=pathPoint(e.path,e.length*.55);spots.push({s:p.s,x:p.x,y:p.y,kind:kinds[(index+i+1)%kinds.length],collected:false});}
 }
 return spots;
}

function collectPickups(){
 for(const pickup of g.pickups){
  if(pickup.collected||Math.hypot(g.x-pickup.x,g.y-pickup.y)>27)continue;
  pickup.collected=true;
  if(pickup.kind==='repair'){
   g.damage=Math.max(0,g.damage-20);
   notify('修復補給：血管損傷 -20%');
  }else{
   g.inventory[pickup.kind]=Math.min(3,g.inventory[pickup.kind]+1);
   notify({shield:'護盾補給 +1',boost:'強化抽吸 +1',time:'加時道具 +1'}[pickup.kind]);
  }
  sound('ready');
 }
}
function useItem(kind){
 if(!g||g.phase!=='playing'||isPaused()||g.inventory[kind]<=0)return;
 g.inventory[kind]--;
 if(kind==='shield'){
  g.shieldUntil=Math.max(g.elapsed,g.shieldUntil)+5;
  notify('護盾啟動：5 秒免疫損傷');
 }
 if(kind==='boost'){
  g.boostUntil=Math.max(g.elapsed,g.boostUntil)+6;
  notify('強化抽吸：6 秒雙倍效率');
 }
 if(kind==='time'){
  g.remaining+=12;
  notify('救援倒數 +12 秒');
 }
 sound('ready');
}
function drawToolSymbol(painter,kind,x,y,size){
 painter.save();painter.translate(x,y);painter.scale(size/24,size/24);painter.lineWidth=1.8;painter.lineCap='round';painter.lineJoin='round';
 if(kind==='shield'){
  painter.beginPath();painter.moveTo(0,-9);painter.lineTo(8,-5);painter.lineTo(7,3);painter.quadraticCurveTo(5,8,0,11);painter.quadraticCurveTo(-5,8,-7,3);painter.lineTo(-8,-5);painter.closePath();painter.stroke();
 }else if(kind==='time'){
  painter.beginPath();painter.arc(0,0,8,0,TAU);painter.moveTo(0,-5);painter.lineTo(0,0);painter.lineTo(4,2);painter.stroke();
 }else if(kind==='repair'){
  painter.beginPath();painter.moveTo(-7,0);painter.lineTo(7,0);painter.moveTo(0,-7);painter.lineTo(0,7);painter.stroke();
 }else{
  painter.beginPath();painter.moveTo(2,-10);painter.lineTo(-5,1);painter.lineTo(0,1);painter.lineTo(-2,10);painter.lineTo(6,-2);painter.lineTo(1,-2);painter.stroke();
 }
 painter.restore();
}
function iconNode(kind){
 return document.getElementById('tpl-icon-'+kind).content.cloneNode(true);
}
function initToolIcons(){
 for(const [kind,id,label,badgeKey] of [['shield','shieldItem','護盾','shieldBadge'],['boost','boostItem','強吸','boostBadge'],['time','timeItem','加時','timeBadge']]){
  const wrap=document.createElement('span');wrap.className='item-icon';wrap.append(iconNode(kind));
  const text=document.createElement('span');text.className='item-label';text.textContent=label;
  const badge=document.createElement('b');badge.textContent='1';
  $(id).replaceChildren(wrap,text,badge);
  ui[badgeKey]=badge;
 }
 const backText=document.createElement('span');backText.textContent='回撤';
 $('back').replaceChildren(iconNode('withdraw'),backText);
 const scanText=document.createElement('span');scanText.textContent='掃描 3';
 ui.context.replaceChildren(iconNode('scan'),scanText);
 ui.scanCount=scanText;
}
function drawPickups(){
 const colors={shield:'#a6ffe2',boost:'#a9d8ff',time:'#ffdc9b',repair:'#ffacbb'};
 for(const pickup of g.pickups){
  if(pickup.collected)continue;
  ctx.save();ctx.translate(pickup.x,pickup.y+(reduceMotion.matches?0:Math.sin(visualTime*2.6+pickup.s)*2));
  ctx.fillStyle='#102936ee';ctx.strokeStyle=colors[pickup.kind];ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,16,0,TAU);ctx.fill();ctx.stroke();
  drawToolSymbol(ctx,pickup.kind,0,0,20);ctx.restore();
 }
}

function rankInfo(){
 const cleared=best.filter(Boolean).length;
 const ranks=[
  {at:0,title:'實習救援員',label:'CADET'},
  {at:3,title:'血管領航員',label:'NAVIGATOR'},
  {at:6,title:'心脈守護者',label:'GUARDIAN'},
  {at:12,title:'再灌流專家',label:'SPECIALIST'},
  {at:18,title:'心導管大師',label:'MASTER'},
  {at:24,title:'傳奇救心者',label:'LEGEND'}
 ];
 const rank=ranks.filter(r=>cleared>=r.at).pop();
 const next=ranks.find(r=>r.at>cleared);
 return {...rank,cleared,next,stars:best.reduce((sum,n)=>sum+n,0),score:bestScores.reduce((sum,n)=>sum+n,0)};
}
function showCover(){
 closePanels();clearInput();g=null;
 const rank=rankInfo();
 $('coverRecord').textContent=rank.title+' · '+rank.cleared+'/24 關'+(rank.next?' · 再過 '+(rank.next.at-rank.cleared)+' 關晉升':' · 全關制霸');
 openPanel('menu');
}
const tutorialPages=[
 {
  title:'先看血流，再選支線',
  html:'<div class="tutorial-stick"></div><span>調整方向</span><div class="tutorial-push">推進</div>',
  copy:'左手圓盤控制方向，右手按住推進。分岔兩側都有血球：正常支線流得快，通往病灶的支線較慢、偶爾停滯。先觀察再選路，走錯可以回撤。流速差異經遊戲化放大，並非生理量測。'
 },
 {
  title:'對準血栓，穩住抽吸',
  html:'<div class="tutorial-push">抽吸</div><span>對準亮圈</span><div class="tutorial-clot"></div>',
  copy:'掃描會放大分岔兩側的血球與拖尾 5 秒，協助比較流速。平時不用掃描也能觀察。靠近病灶時，按鈕會切換成「抽吸」。讓尖端對準血栓亮圈，再按住，血栓會逐塊消失。部分關卡還需要支架定位與展開。所有處置完成後，按住回撤，回到綠色入口才算過關。'
 },
 {
  title:'倒數、道具與救援風險',
  html:'<div class="tutorial-items"><span>護盾 5 秒</span><span>強吸 6 秒</span><span>加時 12 秒</span></div>',
  copy:'倒數包含回撤時間。定位圈內沿血管方向擺正，按住即可展開支架。回撤受阻時先放開，持續硬拉會受傷。道具可幫你穿越難關，路上也有補給。失敗後有 10 秒可看廣告接關，每關限一次。'
 }
];
function startTutorial(index){
 pendingLevel=index;tutorialStep=0;
 ensureAudio();closePanels();renderTutorial();openPanel('tutorialPanel');
}
function renderTutorial(){
 const page=tutorialPages[tutorialStep];
 $('tutorialProgress').textContent='玩法教學 '+(tutorialStep+1)+' / '+tutorialPages.length;
 $('tutorialTitle').textContent=page.title;
 $('tutorialVisual').replaceChildren(document.getElementById('tpl-tutorial-'+tutorialStep).content.cloneNode(true));
 $('tutorialCopy').textContent=page.copy;
 $('tutorialBack').disabled=tutorialStep===0;
 $('tutorialNext').textContent=tutorialStep===tutorialPages.length-1?'了解，查看病人狀況':'下一步';
}
function showBrief(index){
 if(index<0||index>=LEVEL_COUNT)return;
 pendingLevel=index;const level=ensureLevel(index);
 closePanels();
 $('briefChapter').textContent=chapterNames[level.chapter]+' · 第 '+(index+1)+' / 24 關';
 $('briefTitle').textContent=level.patient.name+'的救援';
 $('briefPatientMeta').textContent=level.patient.age+' 歲 · '+level.patient.role;
 $('briefStory').textContent=level.patient.story;
 $('briefCondition').textContent=level.patient.condition;
 $('briefClue').textContent=patientClue(level);
 $('briefCopy').textContent=level.network.depth+' 次分岔後尋找病灶。在 '+level.time+' 秒內清除 '+level.clots.length+' 處病灶'+(level.stentSites.length?'、完成 '+level.stentSites.length+' 段支架':'')+'，再安全回撤到入口。';
 const effTime=relaxedMode?Math.ceil(level.time*1.5):level.time;
 const modifiers=[effTime+' 秒'+(relaxedMode?'（故事模式）':''),level.network.depth+' 重分岔',level.stentSites.length+' 段支架'];
 $('briefModifiers').replaceChildren(...modifiers.map(text=>{
  const element=document.createElement('span');element.textContent=text;return element;
 }));
 openPanel('briefPanel');
 const preview=$('routePreview').getContext('2d');preview.clearRect(0,0,800,210);drawRouteOverview(preview,level,buildBranches(level),null,800,210);
}
function updatePanelTimers(dt){
 if($('adPanel').open&&adEndAt>0){
  adRemaining=Math.max(0,(adEndAt-Date.now())/1000);
  $('adCountdown').textContent=adRemaining>0?'倒數 '+Math.ceil(adRemaining)+' 秒':'已完成，可以領取接關！';
  $('adClaim').disabled=adRemaining>0;
  $('adClaim').textContent=adRemaining>0?'完成後可接關':'領取接關';
 }
 if(!landscape||document.hidden)return;
 if($('resultPanel').open&&g?.phase==='failed'&&!g.reviveUsed&&reviveRemaining>0){
  reviveRemaining=Math.max(0,reviveRemaining-dt);
  $('reviveOffer').textContent=reviveRemaining>0?'看廣告接關 · '+Math.ceil(reviveRemaining):'接關時間已結束';
  $('reviveOffer').disabled=reviveRemaining===0;
 }
}
function startAdDemo(){
 if(!g||g.phase!=='failed'||g.reviveUsed||reviveRemaining<=0)return;
 window.open(AD_URL,'_blank','noopener,noreferrer');
 adRemaining=8;adEndAt=Date.now()+8000;
 $('adClaim').disabled=true;$('adClaim').textContent='完成後可接關';
 $('adCountdown').textContent='倒數 8 秒';
 closePanels();openPanel('adPanel');
}
function revive(){
 if(!g||g.phase!=='failed'||g.reviveUsed||adRemaining>0||!$('adPanel').open)return;
 closePanels();clearInput();
 g.reviveUsed=true;g.phase='playing';g.replayAge=0;
 g.damage=25;g.wallPush=0;g.outside=0;g.combo=0;
 g.remaining=Math.max(25,g.remaining+15);
 g.pullTension=0;g.deployPressure=0;retreat(.6,true);
 g.history=[];g.lastGateDamage=g.damage;
 notify('接關成功：損傷調至 25%，至少保留 25 秒');
 ensureAudio();
}
function returnFromShare(){
 if(previewURL){URL.revokeObjectURL(previewURL);previewURL=null;$('sharePreview').removeAttribute('src');}
 $('sharePanel').close();
 if(shareReturn==='resultPanel'&&g)openPanel('resultPanel');
 else if(shareReturn==='endingPanel')openPanel('endingPanel');
 else showCover();
}
function roundedBox(context,x,y,w,h,r){
 context.beginPath();
 context.moveTo(x+r,y);context.arcTo(x+w,y,x+w,y+h,r);context.arcTo(x+w,y+h,x,y+h,r);context.arcTo(x,y+h,x,y,r);context.arcTo(x,y,x+w,y,r);context.closePath();
}
async function createShareCard(returnPanel){
 const rank=rankInfo();
 shareReturn=returnPanel;
 closePanels();openPanel('sharePanel');
 $('shareTitle').textContent=rank.title;
 $('shareSummary').textContent=rank.cleared+'/24 關完成 · '+rank.stars+'/72 顆星 · 累積 '+rank.score+' 分';
 $('shareStatus').textContent='正在製作戰績圖…';
 $('nativeShare').disabled=$('downloadShare').disabled=true;
 const shareCanvas=document.createElement('canvas');shareCanvas.width=1080;shareCanvas.height=1350;
 const painter=shareCanvas.getContext('2d');
 const cover=$('coverArt');
 try{await cover.decode();}catch{}
 painter.fillStyle='#071724';painter.fillRect(0,0,1080,1350);
 if(cover.complete&&cover.naturalWidth){
  const sourceRatio=cover.naturalWidth/cover.naturalHeight;
  const imageWidth=790*sourceRatio;
  painter.drawImage(cover,1080-imageWidth,0,imageWidth,790);
 }
 const gradient=painter.createLinearGradient(0,0,0,1000);
 gradient.addColorStop(0,'#07172422');gradient.addColorStop(.45,'#07172455');gradient.addColorStop(.85,'#071724');gradient.addColorStop(1,'#071724');
 painter.fillStyle=gradient;painter.fillRect(0,0,1080,1350);
 painter.textAlign='left';painter.fillStyle='#b6ffdf';painter.font='600 27px system-ui';painter.fillText('REFLOW / HEART RESCUE',76,92);
 painter.fillStyle='#fff8ee';painter.font='800 100px system-ui';painter.fillText('再灌流',70,240);
 painter.fillStyle='#c8dadc';painter.font='30px system-ui';painter.fillText('每一秒，都為心跳而戰。',76,303);
 painter.fillStyle='#a6ffe2';painter.font='600 24px system-ui';painter.fillText(rank.label+' / RESCUE ACHIEVEMENT',76,734);
 painter.fillStyle='#fff7ed';painter.font='800 77px system-ui';painter.fillText(rank.title,70,835);
 painter.strokeStyle='#86c6bb66';painter.lineWidth=2;painter.beginPath();painter.moveTo(76,880);painter.lineTo(1004,880);painter.stroke();
 const stats=[{x:76,value:rank.cleared+'/24',label:'救援關卡'},{x:420,value:rank.stars+'/72',label:'獲得星等'},{x:740,value:String(rank.score),label:'累積得分'}];
 for(const stat of stats){
  painter.fillStyle='#a6ffe2';painter.font='700 '+(stat.value.length>6?45:61)+'px system-ui';painter.fillText(stat.value,stat.x,1000);
  painter.fillStyle='#b3c5ce';painter.font='26px system-ui';painter.fillText(stat.label,stat.x,1050);
 }
 const next=rank.next?'距離「'+rank.next.title+'」還差 '+(rank.next.at-rank.cleared)+' 關':'24 關全破・傳奇救援完成';
 roundedBox(painter,76,1110,928,94,20);painter.fillStyle='#163d43';painter.fill();
 painter.fillStyle='#d7fff0';painter.font='29px system-ui';painter.fillText(next,101,1167);
 painter.fillStyle='#799eac';painter.font='24px system-ui';painter.fillText('讓消失的血流，重新奔跑。',76,1280);
 const blob=await new Promise(resolve=>shareCanvas.toBlob(resolve,'image/png'));
 if(!blob){$('shareStatus').textContent='此瀏覽器無法產生圖片，可使用複製文案。';return;}
 if(previewURL)URL.revokeObjectURL(previewURL);
 previewURL=URL.createObjectURL(blob);
 const text='我在《再灌流・心脈救援》完成 '+rank.cleared+'/24 關，獲得「'+rank.title+'」稱號！累積 '+rank.stars+' 顆星、'+rank.score+' 分。';
 shareData={blob,text,fileName:'REFLOW-rescue-record.png'};
 $('sharePreview').src=previewURL;
 $('nativeShare').disabled=$('downloadShare').disabled=false;
 $('shareStatus').textContent='可分享圖片，或儲存後上傳到社群。';
}
function downloadCard(){
 if(!shareData)return;
 const link=document.createElement('a');
 const url=URL.createObjectURL(shareData.blob);
 link.href=url;link.download=shareData.fileName;
 document.body.appendChild(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),5000);
 $('shareStatus').textContent='圖片已送交瀏覽器下載。';
}
async function nativeShare(){
 if(!shareData)return;
 const file=new File([shareData.blob],shareData.fileName,{type:'image/png'});
 try{
  if(navigator.canShare?.({files:[file]})){
   await navigator.share({title:'再灌流・心脈救援',text:shareData.text,files:[file]});
   $('shareStatus').textContent='分享操作已完成。';
  }else{
   downloadCard();$('shareStatus').textContent='此瀏覽器改用下載，儲存後即可上傳社群。';
  }
 }catch(error){
  $('shareStatus').textContent=error.name==='AbortError'?'已取消分享。':'分享未完成，仍可儲存圖片。';
 }
}
$('shieldItem').onclick=()=>useItem('shield');
$('boostItem').onclick=()=>useItem('boost');
$('timeItem').onclick=()=>useItem('time');
$('tutorialBack').onclick=()=>{tutorialStep=Math.max(0,tutorialStep-1);renderTutorial();};
$('tutorialNext').onclick=()=>{
 if(tutorialStep<tutorialPages.length-1){tutorialStep++;renderTutorial();}
 else showBrief(pendingLevel);
};
$('briefLaunch').onclick=()=>launch(pendingLevel);
$('briefBack').onclick=showLevels;
$('reviveOffer').onclick=startAdDemo;
$('adClaim').onclick=revive;
$('adCancel').onclick=()=>{adRemaining=0;adEndAt=0;reviveRemaining=0;$('adPanel').close();$('reviveOffer').disabled=true;$('reviveOffer').textContent='已取消接關';openPanel('resultPanel');};
$('resultHome').onclick=showCover;
$('coverShare').onclick=()=>createShareCard('menu');
$('resultShare').onclick=()=>createShareCard('resultPanel');
$('endingShare').onclick=()=>createShareCard('endingPanel');
$('endingHome').onclick=showCover;
$('endingLevels').onclick=showLevels;
$('shareClose').onclick=returnFromShare;
$('nativeShare').onclick=nativeShare;
$('downloadShare').onclick=downloadCard;
$('copyShare').onclick=async()=>{
 if(!shareData){$('shareStatus').textContent='請稍候，戰績圖正在製作。';return;}
 try{await navigator.clipboard.writeText(shareData.text);$('shareStatus').textContent='戰績文案已複製。';}
 catch{$('shareStatus').textContent=shareData.text;}
};

function shouldRunLoop(){
 if(!paused||sceneDirty)return true;
 if($('resultPanel').open&&g)return g.phase==='won'||(!g.reviveUsed&&reviveRemaining>0);
 if($('adPanel').open&&adRemaining>0)return true;
 return false;
}
function ensureLoop(){
 if(rafId||!shouldRunLoop())return;
 last=performance.now();
 rafId=requestAnimationFrame(frame);
}
function frame(now){
 rafId=0;
 const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;
 paused=computePaused();
 uiTime+=dt;
 if(!paused)visualTime+=dt;
 update(dt);updatePanelTimers(dt);
 if(!paused||sceneDirty){render();refreshHud();sceneDirty=false;}
 updateAudio(dt);
 if($('resultPanel').open)drawOutcomeECG();
 if(shouldRunLoop())rafId=requestAnimationFrame(frame);
}
$('patientButton').onclick=showPatient;
$('patientClose').onclick=()=>{$('patientPanel').close();clearInput();};
$('mapButton').onclick=openMap;
$('mapClose').onclick=()=>{$('mapPanel').close();clearInput();};
initToolIcons();
resize();
$('menu').removeAttribute('open');showCover();
$('boot').hidden=true;
ensureLoop();
warmLevels();
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker' in navigator){
 window.addEventListener('load',()=>{navigator.serviceWorker.register('./sw.js').catch(()=>{});});
}
