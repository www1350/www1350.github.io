(()=>{'use strict';
const canvas=document.getElementById('scene'),ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
const W=960,H=540,world={width:1800,camera:0},keys={left:false,right:false,up:false,down:false,jump:false,attack:false,skill:false};
const ui=id=>document.getElementById(id);const saveKey='maple-field-save-v1';
let game;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function fresh(){return {x:145,y:380,vx:0,vy:0,onGround:false,face:1,hp:50,maxHp:50,atk:6,def:1,level:1,exp:0,nextExp:30,gold:0,kills:0,attackCd:0,skillCd:0,invuln:0,frame:0,monsters:[{type:'slime',x:460,y:430,hp:16,max:16,dir:-1,cd:0,alive:true},{type:'snail',x:760,y:420,hp:22,max:22,dir:1,cd:0,alive:true},{type:'slime',x:1130,y:430,hp:16,max:16,dir:-1,cd:0,alive:true},{type:'snail',x:1450,y:420,hp:22,max:22,dir:1,cd:0,alive:true}],drops:[],message:'靠近怪物，按攻击键开始练习！',messageTime:0,respawn:0};}
function persist(){try{localStorage.setItem(saveKey,JSON.stringify({level:game.level,exp:game.exp,nextExp:game.nextExp,hp:game.hp,maxHp:game.maxHp,atk:game.atk,def:game.def,gold:game.gold,kills:game.kills}))}catch(e){}}
function restore(){try{let s=JSON.parse(localStorage.getItem(saveKey)||'null');if(s)Object.assign(game,s)}catch(e){}}
function say(t){game.message=t;game.messageTime=2.6;ui('message').textContent=t}
function updateUI(){ui('level').textContent='Lv.'+game.level;ui('hptext').textContent='HP '+game.hp+'/'+game.maxHp;ui('hpbar').style.width=(game.hp/game.maxHp*100)+'%';ui('exptext').textContent='EXP '+game.exp+'/'+game.nextExp;ui('expbar').style.width=(game.exp/game.nextExp*100)+'%';ui('gold').textContent=game.gold;ui('atk').textContent=game.atk;ui('def').textContent=game.def;ui('kills').textContent=game.kills;ui('target').textContent=game.messageTime>0?'野外遭遇':'野外练习场'}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function cloud(x,y,s){ctx.fillStyle='#ffffffb8';ctx.fillRect(x,y,75*s,15*s);ctx.fillRect(x+15*s,y-12*s,34*s,22*s);ctx.fillRect(x+43*s,y-7*s,28*s,18*s)}
function tree(x,y,s){rect(x+17*s,y,17*s,85*s,'#85573e');rect(x,y-28*s,52*s,38*s,'#4d9b63');rect(x+8*s,y-48*s,40*s,32*s,'#62b66d');rect(x+20*s,y-62*s,20*s,24*s,'#78c978');rect(x+7*s,y-20*s,10*s,9*s,'#a0d77b')}
function mushroom(x,y,s){rect(x+8*s,y,16*s,25*s,'#e9c9a0');rect(x,y-9*s,32*s,12*s,'#d94d45');rect(x+5*s,y-16*s,22*s,8*s,'#ed6d58');rect(x+8*s,y-8*s,4*s,4*s,'#fff0c7')}
function scenery(){rect(0,0,W,H,'#9bd9ee');cloud(70,95,.9);cloud(390,65,1.2);cloud(730,125,.8);ctx.fillStyle='#8cc9a0';ctx.beginPath();ctx.moveTo(0,365);ctx.quadraticCurveTo(180,220,370,355);ctx.quadraticCurveTo(570,230,760,350);ctx.quadraticCurveTo(870,280,960,335);ctx.lineTo(960,540);ctx.lineTo(0,540);ctx.fill();ctx.fillStyle='#72b88b';ctx.beginPath();ctx.moveTo(0,420);ctx.quadraticCurveTo(250,320,480,420);ctx.quadraticCurveTo(700,340,960,405);ctx.lineTo(960,540);ctx.lineTo(0,540);ctx.fill();
for(let x=-100;x<world.width+200;x+=260){let sx=x-world.camera*.48;if(sx>-100&&sx<W+80)tree(sx,405,1.15)}
// distant village roofs
for(let x=170;x<world.width;x+=620){let sx=x-world.camera*.7;if(sx>-100&&sx<W+100){rect(sx,335,95,70,'#e6c28a');rect(sx-9,321,113,19,'#bd705c');rect(sx+39,366,19,39,'#8e6248');rect(sx+10,350,19,18,'#8cc6d2');}}
rect(0,444,W,96,'#bd9a68');rect(0,444,W,9,'#72bd63');rect(0,453,W,4,'#4e9b57');for(let x=0;x<W;x+=38){rect(x,462,20,3,'#d2b17d');rect(x+18,482,13,3,'#a98458')}
for(let x=140;x<world.width;x+=510){let sx=x-world.camera;if(sx>-50&&sx<W+50){mushroom(sx,442,.8);rect(sx+31,432,3,12,'#f0d7a0')}}
}
function drawPlayer(){let x=game.x-world.camera,y=game.y;ctx.save();ctx.translate(x,y);ctx.scale(game.face,1);if(game.invuln>0&&Math.floor(game.invuln*12)%2===0)ctx.globalAlpha=.45;
// shadow
ctx.fillStyle='#426b5980';ctx.beginPath();ctx.ellipse(0,0,23,6,0,0,Math.PI*2);ctx.fill();
// legs and boots
rect(-13,-30,10,23,'#355d91');rect(3,-30,10,23,'#355d91');rect(-15,-10,14,9,'#694735');rect(2,-10,15,9,'#694735');
// body, tunic, arms
rect(-16,-60,32,33,'#e9d8a5');rect(-14,-57,28,25,'#4778aa');rect(-21,-56,9,21,'#e7c18d');rect(12,-56,9,21,'#e7c18d');
// head and hair
rect(-15,-88,30,29,'#f2c89c');rect(-17,-91,34,13,'#75452f');rect(-18,-84,8,17,'#75452f');rect(10,-84,8,13,'#75452f');rect(5,-77,4,4,'#263e52');rect(-8,-77,4,4,'#263e52');rect(-3,-67,8,3,'#a75d51');
// weapon
rect(18,-61,5,36,'#b8c5c6');rect(16,-66,9,7,'#e5d69b');rect(17,-29,8,4,'#81583b');
ctx.restore();ctx.globalAlpha=1}
function drawSlime(m){let x=m.x-world.camera,y=m.y;ctx.save();ctx.translate(x,y);ctx.fillStyle='#3d875b';ctx.beginPath();ctx.ellipse(0,-16,24,19,0,Math.PI,Math.PI*2);ctx.lineTo(24,-3);ctx.quadraticCurveTo(0,7,-24,-3);ctx.closePath();ctx.fill();ctx.fillStyle='#74d66e';ctx.beginPath();ctx.ellipse(0,-18,21,16,0,Math.PI,Math.PI*2);ctx.lineTo(21,-4);ctx.quadraticCurveTo(0,4,-21,-4);ctx.closePath();ctx.fill();rect(-10,-20,4,5,'#244e48');rect(7,-20,4,5,'#244e48');rect(-4,-11,8,2,'#367c54');ctx.restore()}
function drawSnail(m){let x=m.x-world.camera,y=m.y;ctx.save();ctx.translate(x,y);rect(-21,-13,43,11,'#e7a45d');rect(-10,-39,28,29,'#e7bd75');ctx.fillStyle='#b47c49';ctx.beginPath();ctx.arc(2,-31,16,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e5bd80';ctx.beginPath();ctx.arc(2,-31,11,0,Math.PI*2);ctx.fill();ctx.fillStyle='#8d603c';ctx.beginPath();ctx.arc(2,-31,6,0,Math.PI*2);ctx.fill();rect(17,-28,3,4,'#293e50');rect(27,-28,3,4,'#293e50');rect(18,-40,2,9,'#e7a45d');rect(27,-39,2,8,'#e7a45d');ctx.restore()}
function drawMonster(m){if(!m.alive)return;if(m.type==='slime')drawSlime(m);else drawSnail(m);let x=m.x-world.camera;rect(x-22,m.y-58,44,5,'#263f48');rect(x-21,m.y-57,42*m.hp/m.max,3,'#d84d50')}
function drawDrops(){for(let d of game.drops){let x=d.x-world.camera;rect(x-7,d.y-8,14,12,'#d6a83f');rect(x-4,d.y-12,8,5,'#fff0a4');rect(x-3,d.y-5,6,6,'#f3d66e')}}
function frame(){scenery();for(let m of game.monsters)drawMonster(m);drawDrops();drawPlayer();if(game.attackCd>.34){let x=game.x-world.camera+game.face*36;ctx.strokeStyle='#fff4a8';ctx.lineWidth=7;ctx.beginPath();ctx.arc(x,game.y-53,29,-1.1,1.1);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()}}
function hit(){if(game.attackCd>0)return;game.attackCd=.48;let candidates=game.monsters.filter(m=>m.alive&&Math.abs(m.x-game.x)<78&&Math.abs(m.y-game.y)<55);let m=candidates.sort((a,b)=>Math.abs(a.x-game.x)-Math.abs(b.x-game.x))[0];if(!m){say('挥空了！再靠近一点。');return}let dmg=game.atk+Math.floor(Math.random()*4);m.hp-=dmg;say('命中！造成 '+dmg+' 点伤害');if(m.hp<=0){m.alive=false;game.kills++;game.exp+=m.type==='slime'?10:14;game.gold+=m.type==='slime'?5:8;game.drops.push({x:m.x,y:m.y-5});say((m.type==='slime'?'绿水灵':'蜗牛')+' 被击败！获得经验和金币。');while(game.exp>=game.nextExp){game.exp-=game.nextExp;game.level++;game.nextExp=Math.floor(game.nextExp*1.35);game.atk+=1;game.maxHp+=5;game.hp=game.maxHp;say('升级了！现在是 Lv.'+game.level+'，攻击 +1，HP 全恢复！')}persist()}}
function useSkill(){if(game.skillCd>0)return;game.skillCd=4;let hitCount=0;for(const m of game.monsters){if(m.alive&&Math.abs(m.x-game.x)<150&&Math.abs(m.y-game.y)<65){m.hp-=game.atk*2;hitCount++;if(m.hp<=0){m.alive=false;game.kills++;game.exp+=m.type==='slime'?10:14;game.gold+=m.type==='slime'?5:8;game.drops.push({x:m.x,y:m.y-5})}}}say(hitCount?'技能命中 '+hitCount+' 只怪物！':'技能释放了，但没有命中怪物。');while(game.exp>=game.nextExp){game.exp-=game.nextExp;game.level++;game.nextExp=Math.floor(game.nextExp*1.35);game.atk++;game.maxHp+=5;game.hp=game.maxHp;say('升级了！现在是 Lv.'+game.level+'！')}persist()}\nfunction update(dt){game.frame+=dt;game.attackCd=Math.max(0,game.attackCd-dt);game.skillCd=Math.max(0,game.skillCd-dt);game.invuln=Math.max(0,game.invuln-dt);game.messageTime=Math.max(0,game.messageTime-dt);
let dir=(keys.right?1:0)-(keys.left?1:0);game.vx=dir*210;if(dir)game.face=dir;if((keys.jump||keys.up)&&game.onGround){game.vy=-440;game.onGround=false}keys.jump=false;keys.up=false;
game.x=clamp(game.x+game.vx*dt,30,world.width-35);game.vy+=1050*dt;game.y+=game.vy*dt;if(game.y>=444){game.y=444;game.vy=0;game.onGround=true}
if(keys.attack){hit();keys.attack=false}if(keys.skill){useSkill();keys.skill=false}
for(let m of game.monsters){if(!m.alive)continue;m.cd=Math.max(0,m.cd-dt);let dx=game.x-m.x;if(Math.abs(dx)<190){m.dir=Math.sign(dx)||m.dir;m.x+=m.dir*35*dt;if(Math.abs(dx)<43&&m.cd===0&&game.invuln===0){game.hp=Math.max(0,game.hp-Math.max(1,4-game.def));game.invuln=1.1;m.cd=1.25;say('被怪物碰到了！注意 HP。');if(game.hp===0){game.hp=game.maxHp;game.x=130;game.gold=Math.max(0,game.gold-5);say('体力耗尽，回到安全地点，掉落 5 金币。')}}}else{m.x+=m.dir*18*dt;if(m.x<340||m.x>world.width-80)m.dir*=-1}}
for(let d of game.drops){if(!d.got&&Math.abs(d.x-game.x)<35){d.got=true;game.gold+=3;say('拾取金币袋！额外 +3 G');persist()}}game.drops=game.drops.filter(d=>!d.got);
world.camera=clamp(game.x-W*.43,0,world.width-W);updateUI()}
let last=0,acc=0;function loop(t){let dt=Math.min(.04,(t-last)/1000||0);last=t;acc+=dt;while(acc>=1/60){update(1/60);acc-=1/60}frame();requestAnimationFrame(loop)}
function bindButton(el,key){let down=e=>{e.preventDefault();if(key==='jump'||key==='up'){keys[key]=true}else if(key==='attack'||key==='skill'){keys[key]=true}else keys[key]=true;el.classList.add('active')};let up=e=>{e.preventDefault();if(key!=='jump'&&key!=='up'&&key!=='attack'&&key!=='skill')keys[key]=false;el.classList.remove('active')};el.addEventListener('pointerdown',down);['pointerup','pointercancel','pointerleave'].forEach(n=>el.addEventListener(n,up))}
document.querySelectorAll('[data-key]').forEach(b=>bindButton(b,b.dataset.key));
window.addEventListener('keydown',e=>{if(['ArrowLeft','a','A'].includes(e.key))keys.left=true;if(['ArrowRight','d','D'].includes(e.key))keys.right=true;if(['ArrowUp','w','W',' '].includes(e.key)){if(!e.repeat)keys.up=true}if(['ArrowDown','s','S'].includes(e.key))keys.down=true;if(['z','Z','j','J','Enter'].includes(e.key)){if(!e.repeat)keys.attack=true}if(['x','X','k','K'].includes(e.key)){if(!e.repeat)keys.skill=true}});window.addEventListener('keyup',e=>{if(['ArrowLeft','a','A'].includes(e.key))keys.left=false;if(['ArrowRight','d','D'].includes(e.key))keys.right=false;if(['ArrowDown','s','S'].includes(e.key))keys.down=false});
ui('reset').addEventListener('click',()=>{if(confirm('确定重新开始？等级和金币将重置。')){localStorage.removeItem(saveKey);game=fresh();updateUI();say('新的冒险开始了！')}});
game=fresh();restore();updateUI();requestAnimationFrame(loop);
})();