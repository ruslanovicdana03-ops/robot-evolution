(()=>{'use strict';
const $=id=>document.getElementById(id),THREE=window.THREE;
let gameStarted=false;
function startGame(){
  gameStarted=true;
  const menu=$('menu'),hud=$('hud'),loading=$('loading');
  if(menu)menu.classList.add('hidden');
  if(hud)hud.classList.remove('hidden');
  if(loading)loading.classList.add('hidden');
  if(typeof paused!=='undefined')paused=false;
  if(typeof updateHud==='function')updateHud();
}
const playButton=$('play');
if(playButton)playButton.addEventListener('click',startGame);
window.addEventListener('error',e=>{
  const loading=$('loading');
  if(loading){loading.classList.remove('hidden');loading.innerHTML='<b>ОШИБКА ЗАПУСКА</b><span>'+String(e.message||'Неизвестная ошибка').slice(0,140)+'</span>';}
  console.error('Robot Evolution runtime error:',e.error||e.message);
});

if(!THREE){$('loading').innerHTML='<b>НЕ УДАЛОСЬ ЗАГРУЗИТЬ 3D</b><span>ПРОВЕРЬ ПОДКЛЮЧЕНИЕ К ИНТЕРНЕТУ</span>';return}
const clamp=THREE.MathUtils.clamp,rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const STORE='robotEvolutionWorldSaveV2';
const worlds=[
{name:'ЗЕЛЁНЫЕ РАВНИНЫ',short:'MEADOW',level:1,ground:0x416e54,grass:0x73c879,sky:0x9bd4d0,accent:0x8cffb0,enemy:0x789e87,rock:0x718a79},
{name:'ПЕСКИ МЕХАНИКОВ',short:'DUSTLAND',level:10,ground:0x9a7046,grass:0xd9ad69,sky:0xe2b987,accent:0xffd078,enemy:0xb37a53,rock:0x74543c},
{name:'ЛЕДЯНОЙ КРАТЕР',short:'FROST',level:20,ground:0x497e91,grass:0x9cecff,sky:0x8dbacb,accent:0x9ff7ff,enemy:0x7295b6,rock:0x6b9eae},
{name:'НЕОНОВЫЙ ГОРОД',short:'NEON CITY',level:35,ground:0x30345d,grass:0x8c76ff,sky:0x28284c,accent:0xe48cff,enemy:0x9c70c4,rock:0x51466d},
{name:'ЯДРО ХАОСА',short:'CHAOS CORE',level:50,ground:0x542f3b,grass:0xff716d,sky:0x321c2a,accent:0xff9b63,enemy:0xd55b64,rock:0x75404c}
];
let save={level:1,xp:0,coins:0,kills:0,world:0,damage:12,hp:100,maxHp:100,rebirths:0};
try{const s=JSON.parse(localStorage.getItem(STORE)||'{}');if(s&&typeof s==='object')Object.assign(save,s)}catch(e){}
save.level=Math.max(1,Math.floor(save.level)||1);save.world=worldForLevel(save.level);save.maxHp=Math.max(100,save.maxHp||100);save.hp=clamp(save.hp||save.maxHp,1,save.maxHp);
function worldForLevel(l){let w=0;for(let i=0;i<worlds.length;i++)if(l>=worlds[i].level)w=i;return w}
function xpNeed(l=save.level){return Math.floor(35+Math.pow(l,1.48)*9)}
function persist(){try{localStorage.setItem(STORE,JSON.stringify(save))}catch(e){}}
const scene=new THREE.Scene();scene.background=new THREE.Color(worlds[save.world].sky);scene.fog=new THREE.Fog(worlds[save.world].sky,75,250);
const camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,520);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;$('game').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9fff4,0x405a55,2.0));const sun=new THREE.DirectionalLight(0xfff0d7,2.2);sun.position.set(-20,35,15);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-45;sun.shadow.camera.right=45;sun.shadow.camera.top=45;sun.shadow.camera.bottom=-45;scene.add(sun);
const mat=(c,r=.65,m=.18,e=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:e?1.3:0});
const M={dark:mat(0x1b2c36,.4,.72),steel:mat(0x58737d,.35,.7),white:mat(0xe0f4e9,.4,.3),eye:mat(0x8ffff0,.2,.25,0x45ffce),gold:mat(0xffc56d,.3,.5,0x9a5a18),red:mat(0xff6868,.3,.45,0x8d2020),green:mat(0x52d99d,.3,.45,0x1a754b)};
const box=(p,w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
const sphere=(p,r,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
const cylinder=(p,r1,r2,h,m,x,y,z,n=12)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,n),m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
let environment=new THREE.Group();scene.add(environment);
function makeTree(p,x,z,w,world){const g=new THREE.Group();g.position.set(x,0,z);const trunk=mat(world.rock,.9,.1),leaf=mat(world.grass,.8,.05);cylinder(g,.16,.24,1.1,trunk,0,.55,0,7);if(world.short==='FROST'){const c=new THREE.Mesh(new THREE.OctahedronGeometry(w,0),leaf);c.position.y=1.35;c.scale.set(.7,1.5,.7);g.add(c)}else{sphere(g,w,leaf,0,1.5,0);sphere(g,w*.7,leaf,w*.5,1.15,.1)}p.add(g)}
function buildWorld(index){environment.clear();const w=worlds[index];scene.background.setHex(w.sky);scene.fog.color.setHex(w.sky);
const floor=new THREE.Mesh(new THREE.CircleGeometry(125,96),mat(w.ground,.95,.02));floor.rotation.x=-Math.PI/2;floor.position.y=-.14;floor.receiveShadow=true;environment.add(floor);
const grid=new THREE.GridHelper(250,125,w.accent,w.rock);grid.position.y=-.12;grid.material.transparent=true;grid.material.opacity=.1;environment.add(grid);
for(let i=0;i<60;i++){const a=rand(0,Math.PI*2),r=rand(24,112),x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.hypot(x,z)<13)continue;if(i%3===0)makeTree(environment,x,z,rand(.55,1.15),w);else{const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(rand(.35,1.05),0),mat(w.rock,.9,.1));rock.position.set(x,rand(.2,.65),z);rock.rotation.set(rand(0,2),rand(0,3),rand(0,2));rock.castShadow=true;environment.add(rock)}}
const portal=new THREE.Group();portal.position.set(0,0,-90);cylinder(portal,2.9,3.2,.35,M.dark,0,.1,0,32);const ring=new THREE.Mesh(new THREE.TorusGeometry(2.25,.22,10,48),mat(w.accent,.2,.4,w.accent));ring.position.y=2.5;portal.add(ring);const gate=new THREE.Mesh(new THREE.CircleGeometry(1.98,48),new THREE.MeshBasicMaterial({color:w.accent,transparent:true,opacity:.22,side:THREE.DoubleSide}));gate.position.set(0,2.5,0);portal.add(gate);cylinder(portal,.25,.5,3.2,mat(w.accent,.2,.5,w.accent),0,1.7,0,12);environment.add(portal);environment.userData.portal=portal;

// Центральный исследовательский комплекс
const hub=new THREE.Group();hub.position.set(0,0,0);
const baseMat=mat(w.rock,.8,.25),glowMat=mat(w.accent,.25,.45,w.accent);
const hubBase=new THREE.Mesh(new THREE.CylinderGeometry(8,10,1.1,12),baseMat);hubBase.position.y=.1;hub.add(hubBase);
for(let i=0;i<8;i++){const a=i*Math.PI/4,x=Math.cos(a)*7,z=Math.sin(a)*7;
const pillar=new THREE.Mesh(new THREE.BoxGeometry(1.1,5,1.1),baseMat);pillar.position.set(x,2.5,z);hub.add(pillar);
const lamp=new THREE.Mesh(new THREE.BoxGeometry(1.25,.18,1.25),glowMat);lamp.position.set(x,5.1,z);hub.add(lamp)}
const core=new THREE.Mesh(new THREE.OctahedronGeometry(2.1,1),glowMat);core.position.y=5.8;hub.add(core);environment.add(hub);environment.userData.hubCore=core;
// Широкие дороги и развилки
const roadMat=mat(w.rock,.96,.08),lineMat=new THREE.MeshBasicMaterial({color:w.accent,transparent:true,opacity:.22});
for(let a=0;a<4;a++){const road=new THREE.Mesh(new THREE.BoxGeometry(5,.06,105),roadMat);road.position.set(0,-.055,0);road.rotation.y=a*Math.PI/2;environment.add(road);
const stripe=new THREE.Mesh(new THREE.BoxGeometry(.12,.025,105),lineMat);stripe.position.y=-.015;stripe.rotation.y=a*Math.PI/2;environment.add(stripe)}
// Дальние холмы создают горизонт и масштаб
for(let i=0;i<34;i++){const a=i*Math.PI*2/34,r=112+rand(-5,8),h=rand(10,27),hill=new THREE.Mesh(new THREE.ConeGeometry(rand(8,17),h,7),mat(w.rock,.98,.02));hill.position.set(Math.cos(a)*r,h/2-1,Math.sin(a)*r);hill.rotation.y=rand(0,6);environment.add(hill)}
// Руины/технопосты по краям карты
for(let i=0;i<18;i++){const a=rand(0,Math.PI*2),r=rand(48,98),x=Math.cos(a)*r,z=Math.sin(a)*r,site=new THREE.Group();site.position.set(x,0,z);
const width=rand(3,7),height=rand(4,12),building=new THREE.Mesh(new THREE.BoxGeometry(width,height,width*.8),baseMat);building.position.y=height/2;building.castShadow=true;site.add(building);
const roof=new THREE.Mesh(new THREE.BoxGeometry(width*1.18,.45,width),glowMat);roof.position.y=height+.2;site.add(roof);
for(let k=0;k<3;k++){const win=new THREE.Mesh(new THREE.BoxGeometry(.18,1.1,.1),glowMat);win.position.set((k-1)*width*.27,height*.55,width*.405);site.add(win)}environment.add(site)}
for(let i=0;i<10;i++){const a=i*Math.PI/5;const x=Math.cos(a)*10,z=Math.sin(a)*10;const plinth=new THREE.Mesh(new THREE.CylinderGeometry(.45,.65,.5,8),M.dark);plinth.position.set(x,.1,z);environment.add(plinth)}
}
buildWorld(save.world);
const evo=[
{name:'SCRAP BOT',color:0x78949a,scale:1,level:1,shape:0},
{name:'TINY SCOUT',color:0x48bfa1,scale:1.08,level:3,shape:1},
{name:'IRON GUARD',color:0x5c93b8,scale:1.2,level:7,shape:2},
{name:'BATTLE MECH',color:0xd39a52,scale:1.34,level:14,shape:3},
{name:'TITAN CORE',color:0x9c72d5,scale:1.52,level:25,shape:4},
{name:'OMEGA ROBOT',color:0xff725e,scale:1.72,level:40,shape:5},
{name:'COSMIC OVERLORD',color:0xffd46f,scale:1.95,level:60,shape:6}
];
function currentEvo(){let e=evo[0];for(const v of evo)if(save.level>=v.level)e=v;return e}
function createRobot(color,shape=0,scale=1,isEnemy=false){const g=new THREE.Group(),armor=mat(color,.32,.68),dark=M.dark,eye=mat(isEnemy?0xff9b70:0x9ffff0,.18,.2,isEnemy?0xc64225:0x38d9b0);
box(g,.94,1.0,.68,armor,0,1.28,0);box(g,.68,.3,.57,dark,0,1.92,0);box(g,.72,.67,.65,armor,0,2.32,0);
box(g,.18,.12,.08,eye,-.2,2.38,.34);box(g,.18,.12,.08,eye,.2,2.38,.34);box(g,.42,.07,.06,dark,0,2.12,.34);
const legs=[],arms=[];for(const s of [-1,1]){const leg=new THREE.Group();leg.position.set(s*.29,.85,0);box(leg,.32,.65,.4,dark,0,-.3,0);box(leg,.42,.2,.52,armor,0,-.67,.07);g.add(leg);legs.push(leg);const arm=new THREE.Group();arm.position.set(s*.59,1.58,0);sphere(arm,.2,dark,0,0,0);box(arm,.3,.65,.34,armor,0,-.32,0);box(arm,.35,.22,.38,dark,0,-.65,.02);g.add(arm);arms.push(arm)}
if(shape>=1){cylinder(g,.12,.22,.65,eye,0,2.82,0,8);sphere(g,.16,eye,0,3.17,0)}
if(shape>=2){for(const s of [-1,1])box(g,.18,.7,.4,armor,s*.52,2.1,-.02)}
if(shape>=3){for(const s of [-1,1]){box(g,.48,.28,.55,dark,s*.72,1.72,0);cylinder(g,.1,.1,.55,eye,s*.72,2.04,.1,8)}}
if(shape>=4){box(g,1.25,.22,.8,armor,0,2.95,0);sphere(g,.2,M.gold,0,1.35,.37)}
if(shape>=5){for(const s of [-1,1]){const horn=new THREE.Mesh(new THREE.ConeGeometry(.18,.75,8),armor);horn.position.set(s*.48,3.1,0);g.add(horn)}}
if(shape>=6){const halo=new THREE.Mesh(new THREE.TorusGeometry(.85,.08,8,32),M.gold);halo.position.y=3.55;halo.rotation.x=Math.PI/2;g.add(halo)}
g.scale.setScalar(scale);g.userData={legs,arms};return g}
let player=createRobot(currentEvo().color,currentEvo().shape,currentEvo().scale);scene.add(player);player.position.set(0,0,0);
let enemies=[],drops=[],effects=[],attackCooldown=0,dashCooldown=0,attackHeld=false,joy={x:0,y:0},joyId=null,keys={},elapsed=0,spawnTimer=0,spawnCount=0,dead=false,paused=false,worldMessageTimer=0,bossNextKill=10;
const enemyKinds=[{name:'TINY DRONE',xp:12,coin:2,hp:20,speed:2.2,size:.72,damage:5},{name:'RUST RUNNER',xp:22,coin:4,hp:42,speed:3.2,size:.88,damage:8},{name:'IRON BRUTE',xp:45,coin:8,hp:105,speed:1.65,size:1.25,damage:13},{name:'ELITE HUNTER',xp:75,coin:14,hp:150,speed:2.6,size:1.35,damage:17}];
function toast(text){const el=$('toast');el.textContent=text;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),1500)}
function bigNotice(text){const el=$('evoNotice');el.textContent=text;el.classList.add('show');clearTimeout(bigNotice.t);bigNotice.t=setTimeout(()=>el.classList.remove('show'),2300)}
function worldToast(text){const el=$('worldToast');el.textContent=text;el.classList.add('show');clearTimeout(worldToast.t);worldToast.t=setTimeout(()=>el.classList.remove('show'),2200)}
function updateHud(){const e=currentEvo(),need=xpNeed();$('level').textContent=save.level;$('xpText').textContent=Math.floor(save.xp)+' / '+need+' XP';$('xpFill').style.width=clamp(save.xp/need*100,0,100)+'%';$('hpText').textContent=Math.ceil(save.hp)+' / '+save.maxHp;$('hpFill').style.width=clamp(save.hp/save.maxHp*100,0,100)+'%';$('coins').textContent=save.coins;$('kills').textContent=save.kills;$('evoName').textContent=e.name;$('playerName').textContent=e.name;$('worldName').textContent=worlds[save.world].name;$('menuLevel').textContent=save.level;$('menuWorld').textContent=(save.world+1)+' / 5';$('menuKills').textContent=save.kills}
function refreshPlayer(){const old=player,position=old.position.clone(),rotation=old.rotation.y;scene.remove(old);const e=currentEvo();player=createRobot(e.color,e.shape,e.scale);player.position.copy(position);player.rotation.y=rotation;scene.add(player);bigNotice('ЭВОЛЮЦИЯ! '+e.name);updateHud()}
function makeDrop(x,z,type,amount){const g=new THREE.Group(),color=type==='xp'?M.green:M.gold;const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.28,0),color);gem.position.y=.42;gem.castShadow=true;g.add(gem);const ring=new THREE.Mesh(new THREE.TorusGeometry(.36,.035,6,18),color);ring.rotation.x=Math.PI/2;ring.position.y=.42;g.add(ring);g.position.set(x,0,z);scene.add(g);drops.push({model:g,type,amount,phase:rand(0,6)})}
function spawnEnemy(){const w=worlds[save.world],angle=rand(0,Math.PI*2),radius=rand(30,48),mult=1+save.world*.62+Math.max(0,save.level-1)*.06;const isBoss=save.kills>=bossNextKill&&!enemies.some(e=>e.boss);let kind;if(isBoss){kind={name:'WORLD GUARDIAN',xp:260+save.world*110,coin:90+save.world*35,hp:760,speed:1.35,size:2.15,damage:22};bossNextKill+=10}else{const roll=Math.random();kind=roll<.5?enemyKinds[0]:roll<.78?enemyKinds[1]:roll<.94?enemyKinds[2]:enemyKinds[3]}const robot=createRobot(isBoss?w.accent:w.enemy,isBoss?6:kind.size>1?3:Math.floor(rand(0,3)),isBoss?2.15:kind.size);robot.position.set(player.position.x+Math.cos(angle)*radius,0,player.position.z+Math.sin(angle)*radius);scene.add(robot);const hp=kind.hp*mult*(isBoss?1.45:1);const enemy={model:robot,kind,hp,max:hp,speed:kind.speed*(1+save.world*.08),damage:kind.damage*(1+save.world*.25),xp:Math.round(kind.xp*(1+save.world*.6)),coin:Math.round(kind.coin*(1+save.world*.5)),hit:0,phase:rand(0,6),boss:isBoss};enemies.push(enemy);if(isBoss){$('bossHud').classList.remove('hidden');$('bossTitle').textContent='СТРАЖ: '+w.name;$('bossFill').style.width='100%';worldToast('ПОЯВИЛСЯ БОСС МИРА!')}}
function nearestEnemy(range=8){let best=null,dist=range;for(const e of enemies){const d=player.position.distanceTo(e.model.position);if(d<dist){dist=d;best=e}}return best}
function attack(){if(paused||dead||!$('hud')||$('hud').classList.contains('hidden')||attackCooldown>0)return;const e=nearestEnemy(9);attackCooldown=.42;if(!e){toast('НЕТ ВРАГОВ РЯДОМ');return}const dir=e.model.position.clone().sub(player.position);dir.y=0;dir.normalize();player.rotation.y=Math.atan2(dir.x,dir.z);e.hp-=save.damage*(1+save.rebirths*.35);e.hit=.15;if(e.boss)$('bossFill').style.width=clamp(e.hp/e.max*100,0,100)+'%';
const start=player.position.clone().add(new THREE.Vector3(0,1.5,0)),end=e.model.position.clone().add(new THREE.Vector3(0,e.boss?2.5:1.3,0));const beam=new THREE.Line(new THREE.BufferGeometry().setFromPoints([start,end]),new THREE.LineBasicMaterial({color:worlds[save.world].accent,transparent:true,opacity:.9}));scene.add(beam);effects.push({model:beam,life:.12});if(e.hp<=0)defeat(e)}
function defeat(e){const i=enemies.indexOf(e);if(i<0)return;enemies.splice(i,1);scene.remove(e.model);if(e.boss){$('bossHud').classList.add('hidden');worldToast('БОСС ПОБЕЖДЁН! НАГРАДА УДВОЕНА');e.xp*=2;e.coin*=2}save.kills++;makeDrop(e.model.position.x,e.model.position.z,'xp',e.xp);if(Math.random()<.75||e.boss)makeDrop(e.model.position.x+rand(-.5,.5),e.model.position.z+rand(-.5,.5),'coin',e.coin);if(save.kills%10===0)toast('СЕРИЯ УБИЙСТВ: '+save.kills);updateHud();persist()}
function gainXP(amount){const oldEvolution=currentEvo().name;save.xp+=amount;let leveled=false;while(save.xp>=xpNeed()){save.xp-=xpNeed();save.level++;leveled=true;save.maxHp+=5;save.hp=Math.min(save.maxHp,save.hp+15);save.damage+=2.4;const nextWorld=worldForLevel(save.level);if(nextWorld!==save.world)changeWorld(nextWorld)}if(leveled){if(currentEvo().name!==oldEvolution)refreshPlayer();else{bigNotice('LEVEL UP! '+save.level);updateHud()}persist()}else updateHud()}
function collectDrops(dt){for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.phase+=dt*2.5;d.model.position.y=.25+Math.sin(d.phase)*.15;d.model.rotation.y+=dt*1.8;const dist=d.model.position.distanceTo(player.position);if(dist<2.4){if(d.type==='xp')gainXP(d.amount);else{save.coins+=d.amount;updateHud()}scene.remove(d.model);drops.splice(i,1);persist()}else if(dist<7)d.model.position.lerp(player.position.clone().add(new THREE.Vector3(0,.3,0)),dt*1.4)}}
function changeWorld(index){save.world=index;buildWorld(index);for(const e of enemies)scene.remove(e.model);enemies.length=0;$('bossHud').classList.add('hidden');for(const d of drops)scene.remove(d.model);drops.length=0;worldToast('НОВЫЙ МИР: '+worlds[index].name);updateHud();persist()}
function damagePlayer(n){save.hp=Math.max(0,save.hp-n);updateHud();if(save.hp<=0){save.hp=save.maxHp;save.coins=Math.max(0,save.coins- Math.floor(save.coins*.1));player.position.set(0,0,0);for(const e of enemies)scene.remove(e.model);enemies.length=0;toast('ТЕХНИЧЕСКОЕ ВОССТАНОВЛЕНИЕ · -10% МОНЕТ');persist()}}
function dash(){if(paused||dead||dashCooldown>0)return;dashCooldown=2.2;dashTimer=.22;toast('ТУРБО-РЫВОК')}
let dashTimer=0;
function showWorlds(){const list=$('worldList');list.innerHTML=worlds.map((w,i)=>'<div class="world-item '+(save.level<w.level?'locked':'')+'"><div class="world-color" style="background:linear-gradient(135deg,#'+w.grass.toString(16).padStart(6,'0')+',#'+w.ground.toString(16).padStart(6,'0')+')"></div><div><b>'+(i+1)+'. '+w.name+'</b><small>'+(save.level>=w.level?'ОТКРЫТ':'ОТКРОЕТСЯ НА '+w.level+' УРОВНЕ')+'</small></div><em>'+(save.level>=w.level?'✓':'🔒')+'</em></div>').join('');$('worldScreen').classList.remove('hidden')}
$('play').onclick=()=>{startGame();toast('УБИВАЙ РОБОТОВ И СОБИРАЙ XP')};$('worldsOpen').onclick=showWorlds;$('worldClose').onclick=()=>$('worldScreen').classList.add('hidden');$('pause').onclick=()=>{paused=true;$('pauseScreen').classList.remove('hidden')};$('resume').onclick=()=>{paused=false;$('pauseScreen').classList.add('hidden')};$('home').onclick=()=>{paused=false;$('pauseScreen').classList.add('hidden');$('hud').classList.add('hidden');$('menu').classList.remove('hidden');persist()};$('attack').onpointerdown=e=>{e.preventDefault();attack()};$('dash').onpointerdown=e=>{e.preventDefault();dash()};
const joyEl=$('joystick'),knob=$('knob');function joyMove(e){const r=joyEl.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,l=Math.hypot(dx,dy),k=Math.min(1,l/35);joy={x:l?dx/l*k:0,y:l?dy/l*k:0};knob.style.transform='translate('+joy.x*27+'px,'+joy.y*27+'px)'}function joyStop(){joyId=null;joy={x:0,y:0};knob.style.transform='translate(0,0)'}joyEl.onpointerdown=e=>{joyId=e.pointerId;joyEl.setPointerCapture(joyId);joyMove(e)};joyEl.onpointermove=e=>{if(e.pointerId===joyId)joyMove(e)};joyEl.onpointerup=joyStop;joyEl.onpointercancel=joyStop;
onkeydown=e=>{keys[e.key.toLowerCase()]=true;if(e.code==='Space'){e.preventDefault();dash()}if(e.key==='Escape'){paused=!paused;$('pauseScreen').classList.toggle('hidden',!paused)}};onkeyup=e=>keys[e.key.toLowerCase()]=false;renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&$('hud').classList.contains('hidden')===false)attack()});
const clock=new THREE.Clock();let lastAuto=0;
function loop(){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.04);elapsed+=dt;const playing=!paused&&!$('hud').classList.contains('hidden');if(playing){if(attackCooldown>0)attackCooldown-=dt;if(dashCooldown>0)dashCooldown-=dt;if(dashTimer>0)dashTimer-=dt;
const ix=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy.x,iz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+joy.y,len=Math.hypot(ix,iz),mx=len>1?ix/len:ix,mz=len>1?iz/len:iz;
const speed=7.2*(dashTimer>0?3:1),dx=mx, dz=mz;player.position.x+=dx*speed*dt;player.position.z+=dz*speed*dt;const radius=Math.hypot(player.position.x,player.position.z);if(radius>116){player.position.x*=116/radius;player.position.z*=116/radius}
if(len>.08){player.rotation.y=Math.atan2(dx,dz);player.userData.legs.forEach((l,i)=>l.rotation.x=Math.sin(elapsed*10+i*Math.PI)*.5);player.userData.arms.forEach((a,i)=>a.rotation.x=Math.sin(elapsed*10+i*Math.PI)*.15)}else{player.userData.legs.forEach(l=>l.rotation.x*=.82);player.userData.arms.forEach(a=>a.rotation.x*=.82)}
if(elapsed-lastAuto>.55){lastAuto=elapsed;if(nearestEnemy(5))attack()}
spawnTimer-=dt;if(spawnTimer<=0&&enemies.length<18){spawnEnemy();spawnTimer=Math.max(.65,1.65-save.world*.12-save.level*.009)}
for(const e of [...enemies]){const p=e.model.position,dv=player.position.clone().sub(p);dv.y=0;const d=dv.length()||.001;if(d>1.7){dv.normalize();p.addScaledVector(dv,e.speed*dt)}else{e.hit-=dt;if(e.hit<=0){e.hit=.9;damagePlayer(e.damage)}}e.phase+=dt*4;e.model.position.y=Math.sin(e.phase)*.045;e.model.rotation.y=Math.atan2(player.position.x-p.x,player.position.z-p.z)}
collectDrops(dt);
const gate=environment.userData.portal,gd=player.position.distanceTo(gate.position);if(gd<4){const next=save.world+1;if(next<worlds.length){$('worldGate').classList.remove('hidden');$('gateText').textContent=save.level>=worlds[next].level?'ВОЙДИ В ПОРТАЛ':'НУЖЕН УРОВЕНЬ '+worlds[next].level;if(save.level>=worlds[next].level){changeWorld(next);player.position.set(0,0,0);$('worldGate').classList.add('hidden')}}else{$('worldGate').classList.remove('hidden');$('gateText').textContent='ТЫ ДОСТИГ ПОСЛЕДНЕГО МИРА'}}else $('worldGate').classList.add('hidden');
}
for(let i=effects.length-1;i>=0;i--){effects[i].life-=dt;if(effects[i].life<=0){scene.remove(effects[i].model);effects.splice(i,1)}}
const target=player.position.clone(),offset=new THREE.Vector3(0,19,25);camera.position.lerp(target.clone().add(offset),.075);camera.lookAt(target.x,.7,target.z);
if(gateSpin()){}renderer.render(scene,camera)}
function gateSpin(){const g=environment.userData.portal;if(g)g.rotation.y=Math.sin(elapsed*.7)*.04;const core=environment.userData.hubCore;if(core){core.rotation.y=elapsed*.55;core.rotation.x=Math.sin(elapsed*.7)*.18}return true}
updateHud();$('loading').classList.add('hidden');camera.position.set(0,13,15);camera.lookAt(0,0,0);loop();
window.__robotGameReady=true;
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.35))});
})();