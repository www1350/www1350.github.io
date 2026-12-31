(()=>{'use strict';
const canvas=document.getElementById('scene'),ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
const W=960,H=540,world={width:1800,camera:0},keys={left:false,right:false,up:false,down:false,jump:false,attack:false,skill:false};
const ui=id=>document.getElementById(id);const saveKey='maple-field-save-v1';
// Prefer the Chinese CMS client archive; fall back to the matching classic-era GMS client if a resource is absent.
function loadArt(path){const image=new Image();image.decoding='async';image.onerror=()=>{image.onerror=null;image.src='https://maplestory.io/api/GMS/83/'+path};image.src='https://maplestory.io/api/CMS/148/'+path;return image}
const art={
 map:loadArt('map/104000001/render'),
 player:{
  stand:loadArt('Character/2000/1302000,1040002,1060002,1072001,30000,20000/stand1/0'),
  walk:[0,1,2,3].map(i=>loadArt('Character/2000/1302000,1040002,1060002,1072001,30000,20000/walk1/'+i)),
  attack:[0,1,2,3].map(i=>loadArt('Character/2000/1302000,1040002,1060002,1072001,30000,20000/attack1/'+i))
 },
 snail:loadArt('mob/100100/render/animated/stand'),
 blueSnail:loadArt('mob/100101/render/animated/stand'),
 snailShell:loadArt('item/4000019/icon'),
 blueSnailShell:loadArt('item/4000000/icon')
};
let game;let mapApplied=false;
function applyMapDimensions(){
 if(mapApplied||!art.map.complete||!art.map.naturalWidth)return;
 const mapWidth=art.map.naturalWidth*(H/art.map.naturalHeight),ratio=mapWidth/world.width;
 world.width=mapWidth;
 if(game){game.x*=ratio;for(const m of game.monsters)m.x*=ratio}
 mapApplied=true;
}
art.map.onload=applyMapDimensions;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function fresh(){const s=world.width/1800;return {x:145*s,y:444,vx:0,vy:0,onGround:false,face:1,hp:50,maxHp:50,atk:6,def:1,level:1,exp:0,nextExp:30,gold:0,kills:0,attackCd:0,skillCd:0,invuln:0,frame:0,monsters:[{type:'snail',x:460*s,y:444,hp:8,max:8,dir:-1,cd:0,alive:true},{type:'blueSnail',x:760*s,y:444,hp:15,max:15,dir:1,cd:0,alive:true},{type:'snail',x:1130*s,y:444,hp:8,max:8,dir:-1,cd:0,alive:true},{type:'blueSnail',x:1450*s,y:444,hp:15,max:15,dir:1,cd:0,alive:true}],drops:[],message:'靠近怪物，按攻击键开始练习！',messageTime:0,respawn:0};}
function persist(){try{localStorage.setItem(saveKey,JSON.stringify({level:game.level,exp:game.exp,nextExp:game.nextExp,hp:game.hp,maxHp:game.maxHp,atk:game.atk,def:game.def,gold:game.gold,kills:game.kills}))}catch(e){}}
function restore(){try{let s=JSON.parse(localStorage.getItem(saveKey)||'null');if(s)Object.assign(game,s)}catch(e){}}
function say(t){game.message=t;game.messageTime=2.6;ui('message').textContent=t}
function updateUI(){ui('level').textContent='Lv.'+game.level;ui('hptext').textContent='HP '+game.hp+'/'+game.maxHp;ui('hpbar').style.width=(game.hp/game.maxHp*100)+'%';ui('exptext').textContent='EXP '+game.exp+'/'+game.nextExp;ui('expbar').style.width=(game.exp/game.nextExp*100)+'%';ui('gold').textContent=game.gold;ui('atk').textContent=game.atk;ui('def').textContent=game.def;ui('kills').textContent=game.kills;ui('target').textContent=game.messageTime>0?'野外遭遇':'野外练习场'}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function scenery(){
 if(art.map.complete&&art.map.naturalWidth){
  applyMapDimensions();
  const scale=H/art.map.naturalHeight;
  const mapWidth=art.map.naturalWidth*scale;
  ctx.fillStyle='#91d5ec';ctx.fillRect(0,0,W,H);
  ctx.drawImage(art.map,-world.camera,0,mapWidth,H);
 }else{
  // Neutral loading canvas only; no fabricated MapleStory scenery.
  ctx.fillStyle='#8ed2eb';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#315a80';ctx.font='bold 18px sans-serif';ctx.textAlign='center';
  ctx.fillText('正在载入经典冒险岛地图素材…',W/2,H/2);
 }
}
function drawSprite(image,x,y,w,h,flip=false){
 if(!image||!image.complete||!image.naturalWidth)return false;
 ctx.save();if(flip){ctx.translate(x,y);ctx.scale(-1,1);ctx.drawImage(image,-w/2,-h,w,h)}else ctx.drawImage(image,x-w/2,y-h,w,h);ctx.restore();return true;
}
function drawPlayer(){
 const x=game.x-world.camera,y=game.y;
 const moving=Math.abs(game.vx)>5,attacking=game.attackCd>.30;
 const frames=attacking?art.player.attack:art.player.walk;
 const frame=frames[Math.floor(game.frame*9)%frames.length];
 const image=moving||attacking?frame:art.player.stand;
 if(!drawSprite(image,x,y,72,92,game.face<0))drawSprite(art.player.stand,x,y,72,92,game.face<0);
}
function drawSnail(m){drawSprite(m.type==='blueSnail'?art.blueSnail:art.snail,m.x-world.camera,m.y,58,56,m.dir<0)}
function drawMonster(m){
 if(!m.alive)return;
 drawSnail(m);
 const x=m.x-world.camera;
 rect(x-22,m.y-58,44,5,'#263f48');rect(x-21,m.y-57,42*m.hp/m.max,3,'#d84d50')
}
function drawDrops(){for(let d of game.drops){const image=d.itemId===4000000?art.blueSnailShell:art.snailShell;drawSprite(image,d.x-world.camera,d.y+10,26,26)}}
function frame(){scenery();for(let m of game.monsters)drawMonster(m);drawDrops();drawPlayer();if(game.attackCd>.34){let x=game.x-world.camera+game.face*36;ctx.strokeStyle='#fff4a8';ctx.lineWidth=7;ctx.beginPath();ctx.arc(x,game.y-53,29,-1.1,1.1);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()}}
function hit(){if(game.attackCd>0)return;game.attackCd=.48;let candidates=game.monsters.filter(m=>m.alive&&Math.abs(m.x-game.x)<78&&Math.abs(m.y-game.y)<55);let m=candidates.sort((a,b)=>Math.abs(a.x-game.x)-Math.abs(b.x-game.x))[0];if(!m){say('挥空了！再靠近一点。');return}let dmg=game.atk+Math.floor(Math.random()*4);m.hp-=dmg;say('命中！造成 '+dmg+' 点伤害');if(m.hp<=0){m.alive=false;game.kills++;game.exp+=m.type==='blueSnail'?4:3;game.gold+=m.type==='blueSnail'?3:2;game.drops.push({x:m.x,y:m.y-5,itemId:m.type==='blueSnail'?4000000:4000019});say((m.type==='blueSnail'?'蓝蜗牛':'蜗牛')+' 被击败！获得经验和金币。');while(game.exp>=game.nextExp){game.exp-=game.nextExp;game.level++;game.nextExp=Math.floor(game.nextExp*1.35);game.atk+=1;game.maxHp+=5;game.hp=game.maxHp;say('升级了！现在是 Lv.'+game.level+'，攻击 +1，HP 全恢复！')}persist()}}
function useSkill(){if(game.skillCd>0)return;game.skillCd=4;let hitCount=0;for(const m of game.monsters){if(m.alive&&Math.abs(m.x-game.x)<150&&Math.abs(m.y-game.y)<65){m.hp-=game.atk*2;hitCount++;if(m.hp<=0){m.alive=false;game.kills++;game.exp+=m.type==='blueSnail'?4:3;game.gold+=m.type==='blueSnail'?3:2;game.drops.push({x:m.x,y:m.y-5})}}}say(hitCount?'技能命中 '+hitCount+' 只怪物！':'技能释放了，但没有命中怪物。');while(game.exp>=game.nextExp){game.exp-=game.nextExp;game.level++;game.nextExp=Math.floor(game.nextExp*1.35);game.atk++;game.maxHp+=5;game.hp=game.maxHp;say('升级了！现在是 Lv.'+game.level+'！')}persist()}
function update(dt){game.frame+=dt;game.attackCd=Math.max(0,game.attackCd-dt);game.skillCd=Math.max(0,game.skillCd-dt);game.invuln=Math.max(0,game.invuln-dt);game.messageTime=Math.max(0,game.messageTime-dt);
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
game=fresh();restore();applyMapDimensions();updateUI();requestAnimationFrame(loop);
})();