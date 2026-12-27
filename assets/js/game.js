(()=>{'use strict';
const $=id=>document.getElementById(id),T=window.THREE;
if(!T){$('menu').innerHTML='<div class="menu-content"><h1>3D ENGINE ERROR</h1><p>Reload with an internet connection.</p></div>';return}
const clamp=T.MathUtils.clamp,rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const SAVE='mechAscentSaveV1';
let meta={scrap:0,best:0,runs:0,damage:0,armor:0,magnet:0};
try{Object.assign(meta,JSON.parse(localStorage.getItem(SAVE)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(SAVE,JSON.stringify(meta))}catch(e){}};
$('bestWave').textContent=meta.best;$('bankScrap').textContent=meta.scrap;$('runs').textContent=meta.runs;
const scene=new T.Scene();scene.background=new T.Color(0x101b29);scene.fog=new T.Fog(0x101b29,34,90);
const camera=new T.PerspectiveCamera(48,innerWidth/innerHeight,.1,180);
const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;$('stage').appendChild(renderer.domElement);
scene.add(new T.HemisphereLight(0x9bc8e2,0x17202b,2.0));
const key=new T.DirectionalLight(0xffd8b2,2.3);key.position.set(-18,32,12);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-42;key.shadow.camera.right=42;key.shadow.camera.top=42;key.shadow.camera.bottom=-42;scene.add(key);
const mat=(c,r=.5,m=.35,e=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:e?1.5:0});
const C={floor:mat(0x1b2d3b,.95,.15),floor2:mat(0x263d4a,.9,.15),metal:mat(0x506779,.32,.8),dark:mat(0x14202c,.45,.7),cyan:mat(0x63e8ed,.22,.5,0x1b8994),orange:mat(0xffa15d,.25,.45,0x8d3a14),red:mat(0xe85b68,.3,.45,0x60151d),white:mat(0xd8e9e9,.35,.45),gold:mat(0xffcf70,.22,.45,0x94631d)};
const box=(p,w,h,d,m,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
const sphere=(p,r,m,x,y,z)=>{const o=new T.Mesh(new T.SphereGeometry(r,16,12),m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
const cyl=(p,r1,r2,h,m,x,y,z,n=12)=>{const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,n),m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
let arenaGroup=new T.Group();scene.add(arenaGroup);
const arenas=[{name:'TRAINING YARD',floor:0x1b2d3b,accent:0x4edee5,sky:0x101b29},{name:'SCRAP DISTRICT',floor:0x3b302b,accent:0xffa15d,sky:0x211b1b},{name:'FROST ARRAY',floor:0x263c4c,accent:0x86eaff,sky:0x142534},{name:'VOID REACTOR',floor:0x29213d,accent:0xc28cff,sky:0x191326}];
let arenaIndex=0;
function buildArena(){arenaGroup.clear();const a=arenas[arenaIndex];scene.background.setHex(a.sky);scene.fog.color.setHex(a.sky);
const ground=new T.Mesh(new T.CylinderGeometry(35,36,1.4,64),mat(a.floor,.95,.2));ground.position.y=-.85;ground.receiveShadow=true;arenaGroup.add(ground);
const disk=new T.Mesh(new T.CircleGeometry(33.8,64),mat(a.floor,.9,.15));disk.rotation.x=-Math.PI/2;disk.position.y=-.13;disk.receiveShadow=true;arenaGroup.add(disk);
const grid=new T.GridHelper(66,33, a.accent,0x52616b);grid.position.y=-.105;grid.material.transparent=true;grid.material.opacity=.19;arenaGroup.add(grid);
const ringmat=mat(a.accent,.3,.5,a.accent);for(const r of [10,20,31]){const ring=new T.Mesh(new T.TorusGeometry(r,.075,6,100),ringmat);ring.rotation.x=Math.PI/2;ring.position.y=-.02;arenaGroup.add(ring)}
for(let i=0;i<16;i++){const ang=i*Math.PI/8,x=Math.cos(ang)*32.8,z=Math.sin(ang)*32.8;const pillar=new T.Group();pillar.position.set(x,0,z);cyl(pillar,.45,.7,3,C.dark,0,1.5,0);cyl(pillar,.55,.55,.16,ringmat,0,2.95,0);arenaGroup.add(pillar)}
for(let i=0;i<9;i++){const ang=i*2.399,r=rand(13,27),x=Math.cos(ang)*r,z=Math.sin(ang)*r;const h=rand(1.3,3.3),ob=new T.Group();box(ob,rand(1.4,2.5),h,rand(1.4,2.5),i%2?C.dark:C.metal,0,h/2,0);const stripe=box(ob,1.5,.08,1.55,ringmat,0,h*.7,0);ob.position.set(x,0,z);ob.rotation.y=rand(0,Math.PI);arenaGroup.add(ob)}
const hub=new T.Group();cyl(hub,3.8,4.5,.5,C.dark,0,.05,0,32);const hring=new T.Mesh(new T.TorusGeometry(3.1,.12,8,48),ringmat);hring.rotation.x=Math.PI/2;hring.position.y=.42;hub.add(hring);cyl(hub,.45,.7,2.6,ringmat,0,1.5,0,12);arenaGroup.add(hub);
}
buildArena();
function makeMech(color=0x4caebc,boss=false){const g=new T.Group(),body=mat(color,.3,.72),joint=C.dark,glow=mat(0x9afcff,.15,.3,0x39cbd4);
box(g,1.45,1.15,.95,body,0,1.55,0);box(g,1.05,.45,.75,C.dark,0,2.2,0);box(g,.85,.68,.75,body,0,2.55,0);box(g,.25,.16,.1,glow,-.23,2.57,.4);box(g,.25,.16,.1,glow,.23,2.57,.4);box(g,.55,.1,.08,C.dark,0,2.3,.42);
const legs=[],arms=[];for(const s of [-1,1]){const leg=new T.Group();leg.position.set(s*.42,.98,0);box(leg,.48,.86,.58,joint,0,-.4,0);box(leg,.58,.23,.75,body,0,-.86,.12);box(leg,.42,.17,.5,glow,0,-.82,.43);g.add(leg);legs.push(leg);
const arm=new T.Group();arm.position.set(s*.91,1.83,0);sphere(arm,.28,joint,0,0,0);box(arm,.42,.72,.52,body,0,-.37,0);box(arm,.42,.22,.52,joint,0,-.78,.08);g.add(arm);arms.push(arm)}
const cannon=new T.Group();cannon.position.set(.65,2.05,.1);box(cannon,.34,.38,.9,joint,0,0,.3);cyl(cannon,.19,.23,.72,glow,0,0,.87,12);g.add(cannon);
if(boss){box(g,2.2,.5,1.2,joint,0,3.2,0);for(const s of [-1,1]){cyl(g,.15,.25,1.1,glow,s*.8,3.75,0,10);box(g,.7,.22,.4,C.orange,s*1.05,2.65,.25)}}
g.userData={legs,arms,cannon};return g}
let player=null,gameState=null,mode='menu',enemies=[],bullets=[],enemyBullets=[],orbs=[],particles=[],spawnLeft=0,spawnTimer=0,fireTimer=0,enemyDamageTimer=0,dashTimer=0,dashCooldown=0,pulseCooldown=0,repairCooldown=0,elapsed=0,noticeTimer=0,joy={x:0,y:0},joyPointer=null,keys={};
const upgrades=[
{id:'damage',icon:'✦',name:'OVERCHARGED CORE',desc:'+30% weapon damage.',apply:s=>s.damage*=1.3},
{id:'rapid',icon:'⌁',name:'RAPID CYCLER',desc:'Fire 25% faster.',apply:s=>s.fireRate*=.75},
{id:'armor',icon:'⬡',name:'TITANIUM PLATING',desc:'+35 maximum integrity and repair.',apply:s=>{s.maxHp+=35;s.hp+=35}},
{id:'thruster',icon:'➤',name:'VECTOR THRUSTERS',desc:'Move 18% faster.',apply:s=>s.speed*=1.18},
{id:'magnet',icon:'◎',name:'SALVAGE MAGNET',desc:'Collect XP and scrap from farther away.',apply:s=>s.magnet+=3},
{id:'critical',icon:'⚡',name:'CRITICAL ARRAY',desc:'+10% critical hit chance.',apply:s=>s.crit=Math.min(.6,s.crit+.1)},
{id:'repair',icon:'✚',name:'NANO REPAIR',desc:'Restore 40 integrity immediately.',apply:s=>s.hp=Math.min(s.maxHp,s.hp+40)},
{id:'pulse',icon:'◉',name:'PULSE AMPLIFIER',desc:'Pulse damage increased by 45%.',apply:s=>s.pulse*=1.45}
];
function toast(s){const el=$('toast');el.textContent=s;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),1600)}
function notice(s){const el=$('waveNotice');el.textContent=s;el.classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('show'),1800)}
function xpNeed(){return Math.floor(45+gameState.level*gameState.level*5.5)}
function updateHUD(){if(!gameState)return;const s=gameState;$('wave').textContent=String(s.wave).padStart(2,'0');$('scrap').textContent=s.scrap;$('level').textContent=String(s.level).padStart(2,'0');$('hpText').textContent=Math.ceil(s.hp)+' / '+s.maxHp;$('hpFill').style.width=clamp(s.hp/s.maxHp*100,0,100)+'%';$('xpText').textContent=s.xp+' / '+xpNeed()+' XP';$('xpFill').style.width=clamp(s.xp/xpNeed()*100,0,100)+'%';$('arenaName').textContent=arenas[arenaIndex].name}
function addXP(n){gameState.xp+=n;if(gameState.xp>=xpNeed()){gameState.xp-=xpNeed();gameState.level++;openUpgrade()}updateHUD()}
function openUpgrade(){mode='upgrade';const chosen=[];while(chosen.length<3){const u=pick(upgrades);if(!chosen.includes(u))chosen.push(u)}$('upgradeCards').innerHTML=chosen.map((u,i)=>'<button class="upgrade-card" data-up="'+i+'"><span class="icon">'+u.icon+'</span><b>'+u.name+'</b><p>'+u.desc+'</p></button>').join('');$('upgradeCards').querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{chosen[+b.dataset.up].apply(gameState);$('upgradeScreen').classList.add('hidden');mode='playing';toast('MODULE INSTALLED');updateHUD();if(gameState.xp>=xpNeed())addXP(0)});$('upgradeScreen').classList.remove('hidden')}
function createEnemy(type='scout',boss=false){const angle=rand(0,Math.PI*2),radius=rand(25,30),color=boss?0xd94e5c:type==='tank'?0xa47a58:type==='sniper'?0x9d78cb:0x9b6469,m=makeMech(color,boss);m.position.set(Math.cos(angle)*radius,0,Math.sin(angle)*radius);m.scale.setScalar(boss?1.75:type==='tank'?1.2:.85);scene.add(m);const base=26+gameState.wave*8;const e={model:m,type,boss,hp:boss?base*24:type==='tank'?base*2.4:type==='sniper'?base*.8:base,max:boss?base*24:type==='tank'?base*2.4:type==='sniper'?base*.8:base,speed:boss?2.4:type==='tank'?2.3:type==='sniper'?2.7:rand(3,4.1),damage:boss?22:gameState.wave>7?12:7,cd:rand(.5,1.5),phase:rand(0,7),shoot:rand(1,2.4)};enemies.push(e);if(boss){$('bossPanel').classList.remove('hidden');$('bossName').textContent='SECTOR WARDEN';$('bossFill').style.width='100%'}return e}
function spawnWave(){const boss=gameState.wave%5===0;spawnLeft=boss?Math.min(7,3+Math.floor(gameState.wave/3)):4+gameState.wave*2;spawnTimer=.3;notice(boss?'WARDEN DETECTED':'WAVE '+String(gameState.wave).padStart(2,'0'));if(boss)createEnemy('tank',true)}
function clearEnemy(e){const i=enemies.indexOf(e);if(i<0)return;enemies.splice(i,1);scene.remove(e.model);const x=e.model.position.x,z=e.model.position.z;makeOrb(x,z,e.boss?65:12+Math.floor(gameState.wave*1.5),e.boss?40:3);gameState.kills++;if(e.boss){$('bossPanel').classList.add('hidden');gameState.scrap+=100;toast('WARDEN ELIMINATED · +100 SCRAP')}else if(Math.random()<.34)makeOrb(x+rand(-1,1),z+rand(-1,1),0,8);updateHUD()}
function makeOrb(x,z,xp,scrap){const g=new T.Group(),color=scrap?C.gold:C.cyan;sphere(g,.27,color,0,.45,0);const ring=new T.Mesh(new T.TorusGeometry(.42,.045,6,18),color);ring.rotation.x=Math.PI/2;ring.position.y=.45;g.add(ring);g.position.set(x,0,z);scene.add(g);orbs.push({model:g,xp,scrap,phase:rand(0,7)})}
function fire(){const target=nearest(26);if(!target)return;const dir=target.model.position.clone().sub(player.position);dir.y=0;dir.normalize();const b=sphere(scene,.15,C.cyan,player.position.x+dir.x*1.1,1.7,player.position.z+dir.z*1.1);b.material=C.cyan;bullets.push({model:b,dir,speed:27,damage:gameState.damage*(Math.random()<gameState.crit?2.5:1),life:1.6})}
function nearest(range){let best=null,d=range;for(const e of enemies){const n=player.position.distanceTo(e.model.position);if(n<d){d=n;best=e}}return best}
function hitEnemy(e,damage){if(!e)return;e.hp-=damage;if(e.hp<=0)clearEnemy(e);else if(e.boss){$('bossFill').style.width=clamp(e.hp/e.max*100,0,100)+'%'}}
function hurt(n){gameState.hp=Math.max(0,gameState.hp-n);updateHUD();if(gameState.hp<=0)endRun()}
function doPulse(){if(mode!=='playing'||pulseCooldown>0)return;pulseCooldown=8;const radius=11;for(const e of [...enemies])if(player.position.distanceTo(e.model.position)<radius)hitEnemy(e,gameState.pulse);const ring=new T.Mesh(new T.TorusGeometry(radius,.22,8,64),C.cyan);ring.rotation.x=Math.PI/2;ring.position.set(player.position.x,.25,player.position.z);scene.add(ring);particles.push({model:ring,life:.35,ring:true});toast('EMP PULSE')}
function doDash(){if(mode!=='playing'||dashCooldown>0)return;dashCooldown=3;dashTimer=.22;toast('BOOST')}
function doRepair(){if(mode!=='playing'||repairCooldown>0)return;repairCooldown=16;gameState.hp=Math.min(gameState.maxHp,gameState.hp+35);updateHUD();toast('NANO REPAIR +35')}
function startRun(){for(const a of [enemies,bullets,enemyBullets,orbs,particles]){for(const o of a)scene.remove(o.model);a.length=0}if(player)scene.remove(player);gameState={wave:1,level:1,xp:0,hp:100+meta.armor*20,maxHp:100+meta.armor*20,scrap:0,kills:0,damage:19+meta.damage*4,fireRate:.62,speed:8.5,crit:.08,magnet:4+meta.magnet,pulse:55};player=makeMech(0x3997a6);scene.add(player);player.position.set(0,0,0);spawnLeft=0;spawnTimer=0;fireTimer=0;enemyDamageTimer=0;dashTimer=0;dashCooldown=0;pulseCooldown=0;repairCooldown=0;arenaIndex=(meta.runs)%arenas.length;buildArena();gameState.wave=1;mode='playing';$('menu').classList.add('hidden');$('hud').classList.remove('hidden');$('endScreen').classList.add('hidden');$('pauseScreen').classList.add('hidden');$('upgradeScreen').classList.add('hidden');$('bossPanel').classList.add('hidden');meta.runs++;save();updateHUD();spawnWave()}
function endRun(){if(mode==='ended')return;mode='ended';meta.scrap+=gameState.scrap;meta.best=Math.max(meta.best,gameState.wave);save();$('bestWave').textContent=meta.best;$('bankScrap').textContent=meta.scrap;$('runs').textContent=meta.runs;$('endWave').textContent=gameState.wave;$('endKills').textContent=gameState.kills;$('endScrap').textContent=gameState.scrap;$('endTitle').textContent=gameState.wave>=10?'PROTOCOL COMPLETE':'MECH DESTROYED';$('hud').classList.add('hidden');$('endScreen').classList.remove('hidden')}
function pause(){if(mode==='playing'){mode='paused';$('pauseScreen').classList.remove('hidden')}}function resume(){if(mode==='paused'){$('pauseScreen').classList.add('hidden');mode='playing'}}
function openGarage(){mode='garage';$('garageScrap').textContent=meta.scrap;const items=[['REINFORCED CHASSIS','+20 starting integrity',100+meta.armor*90,'armor'],['HIGH-OUTPUT COIL','+4 starting weapon damage',120+meta.damage*100,'damage'],['SALVAGE SCANNER','Collect drops from farther away',150+meta.magnet*120,'magnet']];$('garageItems').innerHTML=items.map(it=>'<div class="garage-item"><div><b>'+it[0]+'</b><small>'+it[1]+' · OWNED '+meta[it[3]]+'</small></div><button data-item="'+it[3]+'">'+it[2]+' SCRAP</button></div>').join('');$('garageItems').querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{const key=b.dataset.item,it=items.find(x=>x[3]===key),cost=it[2];if(meta.scrap<cost){toast('NOT ENOUGH SCRAP');return}meta.scrap-=cost;meta[key]++;save();openGarage();$('bankScrap').textContent=meta.scrap;toast('MECH UPGRADED')});$('garageScreen').classList.remove('hidden')}
function closeGarage(){mode='menu';$('garageScreen').classList.add('hidden')}
$('playBtn').onclick=startRun;$('againBtn').onclick=startRun;$('garageBtn').onclick=openGarage;$('garageClose').onclick=closeGarage;$('pauseBtn').onclick=pause;$('resumeBtn').onclick=resume;$('quitBtn').onclick=()=>{if(gameState){meta.scrap+=Math.floor(gameState.scrap*.5);save()}$('pauseScreen').classList.add('hidden');$('hud').classList.add('hidden');$('menu').classList.remove('hidden');$('bankScrap').textContent=meta.scrap;mode='menu'};$('homeBtn').onclick=()=>{$('endScreen').classList.add('hidden');$('menu').classList.remove('hidden');mode='menu'};
$('dashBtn').onpointerdown=e=>{e.preventDefault();doDash()};$('pulseBtn').onpointerdown=e=>{e.preventDefault();doPulse()};$('repairBtn').onpointerdown=e=>{e.preventDefault();doRepair()};
const joyEl=$('joystick'),knob=$('joyKnob');function joyMove(e){const r=joyEl.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,l=Math.hypot(dx,dy),k=Math.min(1,l/35);joy={x:l?dx/l*k:0,y:l?dy/l*k:0};knob.style.transform='translate('+joy.x*27+'px,'+joy.y*27+'px)'}function joyStop(){joyPointer=null;joy={x:0,y:0};knob.style.transform='translate(0,0)'}joyEl.onpointerdown=e=>{joyPointer=e.pointerId;joyEl.setPointerCapture(joyPointer);joyMove(e)};joyEl.onpointermove=e=>{if(e.pointerId===joyPointer)joyMove(e)};joyEl.onpointerup=joyStop;joyEl.onpointercancel=joyStop;
onkeydown=e=>{keys[e.key.toLowerCase()]=true;if(e.code==='Space'){e.preventDefault();doDash()}if(e.key.toLowerCase()==='q')doPulse();if(e.key.toLowerCase()==='e')doRepair();if(e.key==='Escape'){mode==='paused'?resume():pause()}};onkeyup=e=>keys[e.key.toLowerCase()]=false;
let dragging=null,yaw=0;renderer.domElement.addEventListener('pointerdown',e=>{dragging={id:e.pointerId,x:e.clientX}});renderer.domElement.addEventListener('pointermove',e=>{if(dragging&&dragging.id===e.pointerId){yaw-=(e.clientX-dragging.x)*.004;dragging.x=e.clientX}});renderer.domElement.addEventListener('pointerup',()=>dragging=null);renderer.domElement.addEventListener('pointercancel',()=>dragging=null);
const clock=new T.Clock();
function tick(){requestAnimationFrame(tick);const dt=Math.min(clock.getDelta(),.04);elapsed+=dt;if(mode==='playing'&&gameState&&player){const s=gameState;
const ix=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy.x,iz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+joy.y,len=Math.hypot(ix,iz),mx=len>1?ix/len:ix,mz=len>1?iz/len:iz;
const boost=dashTimer>0?2.8:1;if(dashTimer>0)dashTimer=Math.max(0,dashTimer-dt);if(dashCooldown>0)dashCooldown-=dt;if(pulseCooldown>0)pulseCooldown-=dt;if(repairCooldown>0)repairCooldown-=dt;
const dx=mx*Math.cos(yaw)-mz*Math.sin(yaw),dz=mx*Math.sin(yaw)+mz*Math.cos(yaw);player.position.x+=dx*s.speed*boost*dt;player.position.z+=dz*s.speed*boost*dt;const r=Math.hypot(player.position.x,player.position.z);if(r>31){player.position.x*=31/r;player.position.z*=31/r}
if(len>.08){player.rotation.y=Math.atan2(dx,dz);player.userData.legs.forEach((l,i)=>l.rotation.x=Math.sin(elapsed*11+i*Math.PI)*.5);player.userData.arms.forEach((a,i)=>a.rotation.x=Math.sin(elapsed*11+i*Math.PI)*.12)}else{player.userData.legs.forEach(l=>l.rotation.x*=.8);player.userData.arms.forEach(a=>a.rotation.x*=.8)}
fireTimer-=dt;if(fireTimer<=0){fireTimer=s.fireRate;fire()}
spawnTimer-=dt;if(spawnLeft>0&&spawnTimer<=0){const types=['scout','scout','tank','sniper'];createEnemy(pick(types));spawnLeft--;spawnTimer=Math.max(.3,.9-s.wave*.025)}
for(const e of [...enemies]){const ep=e.model.position,dxp=player.position.x-ep.x,dzp=player.position.z-ep.z,d=Math.hypot(dxp,dzp)||.001;e.cd-=dt;e.shoot-=dt;e.phase+=dt*3;
if(e.type==='sniper'&&!e.boss){if(d>9){ep.x+=dxp/d*e.speed*dt;ep.z+=dzp/d*e.speed*dt}if(d<22&&e.shoot<=0){e.shoot=2.2;const dir=new T.Vector3(dxp,0,dzp).normalize(),m=sphere(scene,.17,C.orange,ep.x,1.5,ep.z);enemyBullets.push({model:m,dir,speed:12,damage:e.damage,life:2.4})}}
else if(d>2.1){ep.x+=dxp/d*e.speed*dt;ep.z+=dzp/d*e.speed*dt}
e.model.rotation.y=Math.atan2(dxp,dzp);e.model.position.y=Math.sin(e.phase)*.055;
if(d<2.35&&e.cd<=0){e.cd=e.boss?.75:1.1;hurt(e.damage)}
if(e.boss&&e.shoot<=0&&d<20){e.shoot=2.5;for(let n=0;n<8;n++){const a=n*Math.PI/4,dir=new T.Vector3(Math.cos(a),0,Math.sin(a));const m=sphere(scene,.19,C.red,ep.x,1.4,ep.z);enemyBullets.push({model:m,dir,speed:9,damage:11,life:3})}}
}
for(let i=bullets.length-1;i>=0;i--){const b=bullets[i];b.model.position.addScaledVector(b.dir,b.speed*dt);b.life-=dt;let hit=false;for(const e of [...enemies])if(b.model.position.distanceTo(e.model.position.clone().add(new T.Vector3(0,1.4,0)))<1.25){hitEnemy(e,b.damage);hit=true;break}if(hit||b.life<=0){scene.remove(b.model);bullets.splice(i,1)}}
for(let i=enemyBullets.length-1;i>=0;i--){const b=enemyBullets[i];b.model.position.addScaledVector(b.dir,b.speed*dt);b.life-=dt;if(b.model.position.distanceTo(player.position.clone().add(new T.Vector3(0,1.1,0)))<1.1){hurt(b.damage);b.life=0}if(b.life<=0){scene.remove(b.model);enemyBullets.splice(i,1)}}
for(let i=orbs.length-1;i>=0;i--){const o=orbs[i];o.phase+=dt*3;o.model.position.y=.3+Math.sin(o.phase)*.18;o.model.rotation.y+=dt;const d=o.model.position.distanceTo(player.position);if(d<s.magnet){if(d>1){o.model.position.lerp(player.position.clone().add(new T.Vector3(0,.4,0)),dt*3.5)}else{if(o.xp)addXP(o.xp);if(o.scrap)s.scrap+=o.scrap;scene.remove(o.model);orbs.splice(i,1);updateHUD()}}}
for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.life-=dt;if(p.ring){p.model.scale.multiplyScalar(1+dt*2)}if(p.life<=0){scene.remove(p.model);particles.splice(i,1)}}
if(spawnLeft===0&&enemies.length===0&&spawnTimer<=0){s.wave++;arenaIndex=Math.floor((s.wave-1)/3)%arenas.length;buildArena();spawnWave();updateHUD()}
if(enemies.some(e=>e.boss)){const b=enemies.find(e=>e.boss);$('bossFill').style.width=clamp(b.hp/b.max*100,0,100)+'%'}
}
if(player){const target=player.position.clone();const off=new T.Vector3(Math.sin(yaw)*13,17,Math.cos(yaw)*17);camera.position.lerp(target.clone().add(off),.08);camera.lookAt(target.x,0,target.z)}
renderer.render(scene,camera)}
tick();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))});
})();
