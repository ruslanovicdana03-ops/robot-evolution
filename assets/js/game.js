(()=>{'use strict';
const $=id=>document.getElementById(id);
const T=window.THREE;if(!T){$('zone').textContent='3D ENGINE FAILED TO LOAD';return}
const clamp=T.MathUtils.clamp,rand=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const scene=new T.Scene();scene.background=new T.Color(0x91b9c9);scene.fog=new T.Fog(0x91b9c9,45,155);
const camera=new T.PerspectiveCamera(60,innerWidth/innerHeight,.1,500);
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;$('game').replaceChildren(renderer.domElement);
scene.add(new T.HemisphereLight(0xc9edff,0x263b4c,2.1));const sun=new T.DirectionalLight(0xffe6bf,2.5);sun.position.set(-35,65,25);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const mat=(c,r=.65,m=.2,e=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:e?1.5:0});
const M={metal:mat(0x344d66,.3,.8),dark:mat(0x101d2c,.42,.6),glow:mat(0x52eaff,.2,.4,0x1689aa),ground:mat(0x456d69),rock:mat(0x64747a),gold:mat(0xffc65c,.25,.5,0x8a4e08)};
const box=(p,w,h,d,m,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
const cyl=(p,a,b,h,m,x,y,z,n=12)=>{const o=new T.Mesh(new T.CylinderGeometry(a,b,h,n),m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
const sphere=(p,r,m,x,y,z)=>{const o=new T.Mesh(new T.SphereGeometry(r,16,12),m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
const worlds=[
{name:'VERDANT FRONTIER',sky:0x91b9c9,land:0x456d55,accent:0x59e6a4,enemy:'MOSS DRONE',level:1},
{name:'SCRAP WASTELAND',sky:0xc19b78,land:0x806348,accent:0xffb45e,enemy:'SCRAP STALKER',level:8},
{name:'FROST REACTOR',sky:0x829eae,land:0x597b8b,accent:0x7deaff,enemy:'FROST SENTINEL',level:18},
{name:'NEON ABYSS',sky:0x514c78,land:0x34304f,accent:0xe17bff,enemy:'VOID HUNTER',level:32},
{name:'OMEGA CORE',sky:0x80645e,land:0x403b42,accent:0xffd36b,enemy:'OMEGA EXECUTOR',level:50}
];
let worldIndex=0,worldGroup=new T.Group();scene.add(worldGroup);
function makeWorld(i){worldGroup.clear();const w=worlds[i];scene.background.setHex(w.sky);scene.fog.color.setHex(w.sky);scene.fog.near=45;scene.fog.far=155;
const island=new T.Mesh(new T.CylinderGeometry(83,88,7,64),mat(w.land,.95));island.position.y=-3.7;island.receiveShadow=true;worldGroup.add(island);
const top=new T.Mesh(new T.CircleGeometry(82,64),mat(w.land));top.rotation.x=-Math.PI/2;top.position.y=-.16;top.receiveShadow=true;worldGroup.add(top);
for(let n=0;n<38;n++){const a=rand(0,Math.PI*2),r=rand(19,75),x=Math.cos(a)*r,z=Math.sin(a)*r;const rock=new T.Mesh(new T.DodecahedronGeometry(rand(1,3.2),0),M.rock);rock.position.set(x,rand(.1,1),z);rock.scale.y=rand(.5,1.5);rock.rotation.set(rand(0,2),rand(0,2),rand(0,2));rock.castShadow=true;worldGroup.add(rock)}
for(let n=0;n<14;n++){const a=n*Math.PI*2/14,r=rand(57,72),x=Math.cos(a)*r,z=Math.sin(a)*r;const trunk=cyl(worldGroup,.35,.55,3,mat(0x4c4138),x,1.5,z,7);const crown=sphere(worldGroup,rand(1.7,2.8),mat(i===2?0x8de6ff:i===3?0x7953a7:0x2d8052),x,3.6,z);crown.scale.y=1.35}
for(let n=0;n<7;n++){const a=n*Math.PI*2/7,r=rand(26,48),x=Math.cos(a)*r,z=Math.sin(a)*r;const crystal=new T.Mesh(new T.OctahedronGeometry(rand(1.3,2.4),0),mat(w.accent,.2,.45,w.accent));crystal.position.set(x,rand(1,3),z);crystal.rotation.z=.25;worldGroup.add(crystal)}
const base=new T.Group();base.position.set(0,0,0);cyl(base,7,8,.6,M.dark,0,.15,0,32);cyl(base,5,5,.3,mat(w.accent,.3,.5,w.accent),0,.55,0,32);const ring=new T.Mesh(new T.TorusGeometry(5.5,.16,10,48),mat(w.accent,.2,.4,w.accent));ring.rotation.x=Math.PI/2;ring.position.y=1.4;base.add(ring);worldGroup.add(base);
for(let s of [-1,1]){const tower=new T.Group();tower.position.set(s*12,0,-8);cyl(tower,1.2,1.8,9,M.dark,0,4.5,0);cyl(tower,1.5,1.5,.45,mat(w.accent,.2,.5,w.accent),0,9,0);worldGroup.add(tower)}
const portal=new T.Group();portal.position.set(0,0,-63);cyl(portal,5.5,6.2,.6,M.dark,0,.2,0,32);const pr=new T.Mesh(new T.TorusGeometry(4.3,.38,12,48),mat(w.accent,.18,.5,w.accent));pr.position.y=4;portal.add(pr);box(portal,.4,8,.5,mat(w.accent,.2,.4,w.accent),-4.3,4,0);box(portal,.4,8,.5,mat(w.accent,.2,.4,w.accent),4.3,4,0);worldGroup.add(portal);
}
makeWorld(0);
const forms=[{at:1,n:'ROOKIE',c:0x47a8db},{at:5,n:'STRIKER',c:0xd18b50},{at:12,n:'GUARDIAN',c:0xa9c8d6},{at:22,n:'PHANTOM',c:0x9a7be8},{at:35,n:'NOVA',c:0x4de5c0},{at:50,n:'OMEGA',c:0xffd46b}];
const state={level:1,xp:0,credits:0,kills:0,bosses:0,damage:0,armor:0,world:0,shards:0};
try{const s=JSON.parse(localStorage.getItem('robotEvolutionSaveV4')||'null');if(s)Object.assign(state,s);else{const old=JSON.parse(localStorage.getItem('robotEvolutionSaveV3')||'null');if(old){Object.assign(state,{level:old.level||1,xp:old.xp||0,credits:old.coins||0,kills:old.kills||0,damage:old.damageLevel||0,armor:old.armorLevel||0});}}}catch(e){}
state.level=clamp(state.level|0,1,999);worldIndex=state.world=clamp(state.world|0,0,4);makeWorld(worldIndex);
const formIndex=()=>{let n=0;forms.forEach((f,i)=>{if(state.level>=f.at)n=i});return n};
function robot(color,scale=1,boss=false){const g=new T.Group(),body=mat(color,.3,.72),joint=M.dark,eye=mat(0x9af7ff,.16,.3,0x2adfff);
box(g,1.25,1.1,.8,body,0,1.55,0);box(g,.86,.68,.75,body,0,2.45,0);box(g,.22,.14,.1,eye,-.23,2.48,.42);box(g,.22,.14,.1,eye,.23,2.48,.42);box(g,.48,.1,.08,joint,0,2.18,.43);box(g,.8,.28,.85,joint,0,1.58,0);const arms=[],legs=[];
for(const s of [-1,1]){const a=new T.Group();a.position.set(s*.78,1.9,0);sphere(a,.25,joint,0,0,0);box(a,.38,.83,.46,body,0,-.42,0);box(a,.47,.25,.5,joint,0,-.88,.03);g.add(a);arms.push(a);const l=new T.Group();l.position.set(s*.32,.95,0);box(l,.43,.78,.5,joint,0,-.37,0);box(l,.58,.22,.68,body,0,-.83,.1);g.add(l);legs.push(l)}
if(boss){box(g,1.8,.35,1,joint,0,3.05,0);for(const s of [-1,1]){cyl(g,.12,.2,1,eye,s*.8,3.45,0,8)}}
g.scale.setScalar(scale);g.userData={arms,legs};return g}
const player=robot(forms[formIndex()].c);scene.add(player);player.position.set(0,0,12);
const pets=new T.Group();scene.add(pets);const petBody=sphere(pets,.55,mat(0x6feaff,.25,.4,0x168cff),0,1,0);const petEye=sphere(pets,.13,mat(0xffffff,.1,.1,0xffffff),-.2,1.05,.43);sphere(pets,.13,mat(0xffffff,.1,.1,0xffffff),.2,1.05,.43);
let hp=120,maxHp=120,shield=0,attackCD=0,dashCD=0,pulseCD=0,laserCD=0,elapsed=0,toastTimer=0;
const enemies=[],drops=[],projectiles=[];let boss=null;
const $toast=$('toast');
function toast(s){$toast.textContent=s;$toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$toast.classList.remove('show'),1800)}
const xpNeed=l=>Math.floor(45+Math.pow(l,1.36)*13);
const stats=()=>({dmg:Math.round(18+state.level*2.4+state.damage*12),hp:Math.round(125+state.level*15+state.armor*55)});
function save(){localStorage.setItem('robotEvolutionSaveV4',JSON.stringify(state))}
function updateUI(){const f=forms[formIndex()],s=stats();maxHp=s.hp;hp=Math.min(hp,maxHp);$('level').textContent=state.level;$('form').textContent=f.n;$('hp').textContent=Math.ceil(hp)+' / '+maxHp;$('hpbar').style.width=hp/maxHp*100+'%';$('xp').textContent=state.xp+' / '+xpNeed(state.level);$('xpbar').style.width=state.xp/xpNeed(state.level)*100+'%';$('coins').textContent=state.credits+' CR';$('zone').textContent=worlds[worldIndex].name+' · ZONE '+(worldIndex+1);$('questText').textContent='Defeat '+(5-state.kills%5)+' more machines';$('questCount').textContent=(state.kills%5)+' / 5';$('questbar').style.width=(state.kills%5)*20+'%';}
function evolve(){const old=player.userData.form||0,now=formIndex();if(now!==old){player.userData.form=now;player.scale.setScalar(1+now*.12);player.traverse(o=>{if(o.isMesh&&o.material?.color&&o.material!==M.dark)o.material.color.setHex(forms[now].c)});toast('EVOLUTION UNLOCKED · '+forms[now].n)}}
function gainXP(n){state.xp+=n;let up=false;while(state.xp>=xpNeed(state.level)){state.xp-=xpNeed(state.level);state.level++;up=true;hp=stats().hp}if(up){toast('LEVEL UP · '+state.level);evolve()}updateUI();save()}
function makeEnemy(isBoss=false){const w=worlds[worldIndex],a=rand(0,Math.PI*2),r=rand(22,45),lvl=state.level;const model=robot(isBoss?0xff526b:([0x79b4a0,0xd2a06c,0x77d6ef,0xb27cff,0xffd36b][worldIndex]),isBoss?2.25:rand(.82,1.12),isBoss);model.position.set(Math.cos(a)*r,0,Math.sin(a)*r);scene.add(model);const base=45+lvl*18;const e={model,boss:isBoss,hp:base*(isBoss?18:1),max:base*(isBoss?18:1),dmg:7+lvl*1.2,cd:rand(.5,1.5),phase:rand(0,6),speed:isBoss?2.4:rand(2.6,3.6),name:isBoss?'WORLD WARDEN':w.enemy};enemies.push(e);if(isBoss){boss=e;toast('WORLD WARDEN HAS ARRIVED')}return e}
function spawnWave(){while(enemies.filter(e=>!e.boss).length<7)makeEnemy(false)}
for(let i=0;i<6;i++)makeEnemy();
function drop(x,z){const g=new T.Group();const gem=new T.Mesh(new T.OctahedronGeometry(.55,0),M.gold);gem.position.y=.8;g.add(gem);const halo=new T.Mesh(new T.TorusGeometry(.65,.06,8,24),M.gold);halo.rotation.x=Math.PI/2;halo.position.y=.8;g.add(halo);g.position.set(x,0,z);scene.add(g);drops.push({g,phase:rand(0,6)})}
function kill(e){const idx=enemies.indexOf(e);if(idx<0)return;enemies.splice(idx,1);scene.remove(e.model);if(e.boss){boss=null;state.bosses++;state.credits+=450+worldIndex*250;toast('WARDEN DEFEATED · PORTAL CHARGED')}else{state.credits+=18+worldIndex*12;drop(e.model.position.x,e.model.position.z);toast('+ XP · MACHINE DESTROYED')}state.kills++;gainXP(e.boss?220+worldIndex*150:24+worldIndex*12);if(state.kills%5===0){state.credits+=100+worldIndex*50;toast('BOUNTY COMPLETE · BONUS CREDITS')}save();spawnWave()}
function nearestEnemy(range=100){let best=null,d=range;for(const e of enemies){const n=player.position.distanceTo(e.model.position);if(n<d){best=e;d=n}}return best}
function damageEnemy(e,n){if(!e)return;e.hp-=n;if(e.hp<=0)kill(e);else{$('enemybar').style.display='block';$('enemyname').textContent=(e.boss?'BOSS · ':'')+e.name;$('enemyhp').textContent=Math.ceil(e.hp)+' / '+e.max+' HP';$('enemyhpbar').style.width=clamp(e.hp/e.max*100,0,100)+'%'}}
function attack(){if(attackCD>0)return;attackCD=.42;const e=nearestEnemy(6.5);if(!e){toast('NO TARGET · GET CLOSER');return}damageEnemy(e,stats().dmg)}
function pulse(){if(pulseCD>0)return;pulseCD=7;let hit=0;for(const e of [...enemies])if(player.position.distanceTo(e.model.position)<13){damageEnemy(e,stats().dmg*1.45);hit++}toast(hit?'PULSE · '+hit+' TARGETS':'PULSE · NO TARGETS')}
function laser(){if(laserCD>0)return;laserCD=4;const e=nearestEnemy(32);if(!e){toast('NO TARGET IN RANGE');return}damageEnemy(e,stats().dmg*2.6);const beam=new T.Mesh(new T.CylinderGeometry(.09,.09,player.position.distanceTo(e.model.position),8),mat(0x72eaff,.15,.3,0x4bdfff));beam.position.copy(player.position).lerp(e.model.position,.5);beam.position.y=1.7;beam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),e.model.position.clone().sub(player.position).normalize());scene.add(beam);setTimeout(()=>scene.remove(beam),130);toast('PLASMA BEAM')}
function hurt(n){hp=Math.max(0,hp-n*(shield>0?.2:1));if(hp<=0){hp=Math.ceil(maxHp*.65);player.position.set(0,0,12);toast('EMERGENCY REBOOT · RETURNED TO BASE')}updateUI()}
function openShop(){const items=[['DAMAGE MATRIX','Permanent attack damage',120+state.damage*115,()=>state.damage++],['REINFORCED ARMOR','Increase maximum integrity',150+state.armor*130,()=>{state.armor++;hp+=55}],['FULL REPAIR','Restore all integrity',65,()=>hp=maxHp]];$('modalTitle').textContent='ENGINEERING BAY';$('modalText').textContent='Available credits: '+state.credits;$('shopItems').innerHTML=items.map((it,i)=>'<div class="shopitem"><div><b>'+it[0]+'</b><small>'+it[1]+'</small></div><button class="buy" data-buy="'+i+'">'+it[2]+' CR</button></div>').join('');$('shopItems').querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const it=items[+b.dataset.buy];if(state.credits<it[2]){toast('NOT ENOUGH CREDITS');return}state.credits-=it[2];it[3]();save();updateUI();openShop()});$('modal').classList.add('show')}
$('shopBtn').onclick=openShop;$('close').onclick=()=>$('modal').classList.remove('show');$('saveBtn').onclick=()=>{save();toast('GAME SAVED')};
$('hit').onpointerdown=e=>{e.preventDefault();attack()};$('pulse').onpointerdown=e=>{e.preventDefault();pulse()};$('laser').onpointerdown=e=>{e.preventDefault();laser()};$('shield').onpointerdown=e=>{e.preventDefault();if(shield<=0){shield=5;toast('SHIELD ONLINE')}};
$('dash').onclick=()=>{if(dashCD<=0){dashCD=2;player.userData.dash=.28;toast('BOOST DASH')}};$('jump').onclick=()=>{if(player.position.y<.1)player.userData.vy=8};
$('portalBtn').onclick=()=>{if(player.position.distanceTo(new T.Vector3(0,0,-63))>12){toast('MOVE TO THE PORTAL');return}if(!boss&&state.bosses>worldIndex){worldIndex=Math.min(4,worldIndex+1);state.world=worldIndex;makeWorld(worldIndex);for(const e of [...enemies]){scene.remove(e.model);enemies.splice(enemies.indexOf(e),1)}player.position.set(0,0,12);for(let i=0;i<6;i++)makeEnemy();toast('NEW WORLD · '+worlds[worldIndex].name);save();updateUI()}else if(worldIndex===4&&state.bosses>4)toast('ALL WORLDS CLEARED');else{if(!boss)makeEnemy(true);toast('DEFEAT THE WARDEN TO UNLOCK NEXT WORLD')}};
let joy={x:0,y:0},stick=$('stick'),knob=$('knob'),pointer=null;
function joyMove(e){const r=stick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,l=Math.hypot(dx,dy),k=Math.min(1,l/38);joy={x:l?dx/l*k:0,y:l?dy/l*k:0};knob.style.transform='translate('+joy.x*34+'px,'+joy.y*34+'px)'}
stick.onpointerdown=e=>{pointer=e.pointerId;stick.setPointerCapture(pointer);joyMove(e)};stick.onpointermove=e=>{if(pointer===e.pointerId)joyMove(e)};function joyStop(){pointer=null;joy={x:0,y:0};knob.style.transform='translate(0,0)'}stick.onpointerup=joyStop;stick.onpointercancel=joyStop;
const keys={};onkeydown=e=>{keys[e.key.toLowerCase()]=true;if(e.code==='Space'){e.preventDefault();attack()}};onkeyup=e=>keys[e.key.toLowerCase()]=false;
let yaw=0,pitch=.16,drag=null;renderer.domElement.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId}});renderer.domElement.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId){yaw-=(e.clientX-drag.x)*.006;pitch=clamp(pitch+(e.clientY-drag.y)*.002,-.05,.55);drag.x=e.clientX;drag.y=e.clientY}});renderer.domElement.addEventListener('pointerup',()=>drag=null);renderer.domElement.addEventListener('pointercancel',()=>drag=null);
const clock=new T.Clock();
function loop(){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.04);elapsed+=dt;attackCD=Math.max(0,attackCD-dt);dashCD=Math.max(0,dashCD-dt);pulseCD=Math.max(0,pulseCD-dt);laserCD=Math.max(0,laserCD-dt);shield=Math.max(0,shield-dt);
const x=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy.x,z=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+joy.y,l=Math.hypot(x,z),nx=l>1?x/l:x,nz=l>1?z/l:z;
const forward=new T.Vector3(Math.sin(yaw),0,Math.cos(yaw)),right=new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw));let speed=8.5;if(player.userData.dash>0){speed=25;player.userData.dash-=dt}
player.position.addScaledVector(forward,-nz*speed*dt);player.position.addScaledVector(right,nx*speed*dt);const radius=Math.hypot(player.position.x,player.position.z);if(radius>77){player.position.x*=77/radius;player.position.z*=77/radius}
if(player.userData.vy){player.position.y+=player.userData.vy*dt;player.userData.vy-=19*dt;if(player.position.y<0){player.position.y=0;player.userData.vy=0}}
if(l>.08){player.rotation.y=Math.atan2(nx,-nz)+yaw;player.userData.legs.forEach((a,i)=>a.rotation.x=Math.sin(elapsed*10+i*Math.PI)*.58);player.userData.arms.forEach((a,i)=>a.rotation.x=Math.sin(elapsed*10+i*Math.PI+1)*.25)}else{player.userData.legs.forEach(a=>a.rotation.x*=.82);player.userData.arms.forEach(a=>a.rotation.x*=.82)}
pets.position.set(player.position.x+Math.sin(elapsed*1.8)*1.5,player.position.y+1.8+Math.sin(elapsed*3)*.22,player.position.z+2.2);
let nearest=null,near=999;for(const e of [...enemies]){const dx=player.position.x-e.model.position.x,dz=player.position.z-e.model.position.z,d=Math.hypot(dx,dz);if(d<near){near=d;nearest=e}e.cd-=dt;e.phase+=dt*2.5;if(d<30&&d>2.2){e.model.position.x+=dx/d*e.speed*dt;e.model.position.z+=dz/d*e.speed*dt;e.model.rotation.y=Math.atan2(dx,dz)}e.model.position.y=Math.sin(e.phase)*.06;if(d<3.2&&e.cd<=0){e.cd=e.boss?1.05:1.45;hurt(e.dmg*(e.boss?1.8:1))}}
if(nearest&&near<24){$('enemybar').style.display='block';$('enemyname').textContent=(nearest.boss?'WORLD WARDEN · ':'')+nearest.name;$('enemyhp').textContent=Math.ceil(nearest.hp)+' / '+nearest.max+' HP';$('enemyhpbar').style.width=clamp(nearest.hp/nearest.max*100,0,100)+'%'}else $('enemybar').style.display='none';
for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.phase+=dt*2;d.g.position.y=.35+Math.sin(d.phase)*.2;d.g.rotation.y+=dt;if(player.position.distanceTo(d.g.position)<2.5){scene.remove(d.g);drops.splice(i,1);state.credits+=12;state.shards++;updateUI();save();toast('+12 CR · ENERGY SHARD')}}
const portalDist=Math.hypot(player.position.x,player.position.z+63);$('portalBtn').classList.toggle('ready',portalDist<12);$('portalBtn').textContent=portalDist<12?'ENTER PORTAL':'PORTAL';if(!boss&&state.bosses<=worldIndex&&state.kills>0&&state.kills%12===0)makeEnemy(true);
const off=new T.Vector3(Math.sin(yaw)*9,5.4+pitch*3,-Math.cos(yaw)*9);camera.position.lerp(player.position.clone().add(off),.12);camera.lookAt(player.position.x,1.25+player.position.y,player.position.z);const w=worlds[worldIndex];sun.color.setHex(worldIndex===3?0xb7a5ff:0xffe6bf);renderer.render(scene,camera)}
updateUI();player.userData.form=formIndex();camera.position.set(0,5,-8);camera.lookAt(0,1,0);loop();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))});
})();
