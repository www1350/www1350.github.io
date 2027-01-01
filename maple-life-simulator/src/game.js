(()=>{'use strict';
const canvas=document.getElementById('scene'),ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
const W=960,H=540,GROUND=444,world={width:1800,height:540,camera:0,cameraY:0};
let mapPhysics={platforms:[],bounds:{x:0,y:0,width:1800,height:540},spawnPoints:[],version:'CMS/148'};
const keys={left:false,right:false,up:false,down:false,jump:false};const ui=id=>document.getElementById(id),saveKey='maple-field-save-v2';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function loadArt(path){const image=new Image();image.decoding='async';image.onerror=()=>{if(!image.dataset.fallback){image.dataset.fallback='1';image.src='https://maplestory.io/api/GMS/83/'+path}};image.src='https://maplestory.io/api/CMS/148/'+path;return image}
const mobs={
 snail:{id:100100,name:'蜗牛',level:1,hp:8,exp:3,atk:2,item:4000019},
 blueSnail:{id:100101,name:'蓝蜗牛',level:2,hp:15,exp:4,atk:3,item:4000000},
 redSnail:{id:130101,name:'红蜗牛',level:4,hp:40,exp:8,atk:4,item:4000018},
 shroom:{id:120100,name:'蘑菇仔',level:2,hp:20,exp:5,atk:3,item:4000001},
 orangeMushroom:{id:1210102,name:'花蘑菇',level:8,hp:80,exp:15,atk:5,item:4000002},
 blueMushroom:{id:2220100,name:'蓝蘑菇',level:20,hp:350,exp:32,atk:12,item:4000006},
 blueSlime:{id:1210103,name:'蓝水灵',level:15,hp:240,exp:26,atk:10,item:4000037},
 slime:{id:210100,name:'绿水灵',level:6,hp:50,exp:10,atk:5,item:4000016},
 stump:{id:130100,name:'木妖',level:4,hp:40,exp:8,atk:4,item:4000003},
 darkStump:{id:1110101,name:'黑木妖',level:10,hp:250,exp:18,atk:6,item:4000003},
 ribbonPig:{id:1210101,name:'漂漂猪',level:10,hp:172,exp:19,atk:8,item:4000021},
 greenMushroom:{id:1110100,name:'绿蘑菇',level:15,hp:250,exp:26,atk:8,item:4000004},
 octopus:{id:1120100,name:'三眼章鱼',level:12,hp:200,exp:23,atk:7,item:4000005},
 axeStump:{id:1130100,name:'斧木妖',level:17,hp:300,exp:30,atk:9,item:4000003},
 darkAxeStump:{id:2130100,name:'黑斧木妖',level:22,hp:550,exp:38,atk:11,item:4000003},
 thornMushroom:{id:2110200,name:'刺蘑菇',level:22,hp:300,exp:35,atk:12,item:4000015},
 lupin:{id:3210800,name:'猴子',level:37,hp:1500,exp:77,atk:15,item:4003004},
 noSoulMonkey:{id:4230101,name:'无魂猴',level:40,hp:1800,exp:90,atk:18,item:4000031},
 pig:{id:1210100,name:'猪猪',level:7,hp:75,exp:15,atk:7,item:4000017},
 wildBoar:{id:2230102,name:'野猪',level:25,hp:550,exp:42,atk:14,item:4000017},
 ironHog:{id:4230103,name:'铁甲猪',level:42,hp:2200,exp:99,atk:20,item:4000017},
 fireBoar:{id:3210100,name:'火野猪',level:32,hp:1000,exp:60,atk:18,item:4000024},
 witch:{id:5300100,name:'巫婆',level:55,hp:4000,exp:175,atk:28,item:4000041}
};
const mobArt={},items={};
// 使用怪物官方站立帧，避免通用 render 的错误外观。
Object.values(mobs).forEach(m=>{mobArt[m.id]=loadArt('mob/'+m.id+'/render/stand');items[m.item]=loadArt('item/'+m.item+'/icon')});
const gear={warrior:1302000,mage:1372000,bowman:1452000,thief:1472000},outfits='1040002,1060002,1072001,30000,20000';
let avatarItems='1302000,'+outfits;
const art={mapLayers:[],stand:null,walk:[],attack:[],skill:[]};
function refreshAvatar(twoHanded=false,attackAction='swingO1',skillAction=attackAction){const base='Character/2000/'+avatarItems+'/',stand=twoHanded?'stand2':'stand1',walk=twoHanded?'walk2':'walk1';art.stand=loadArt(base+stand+'/0');art.walk=[0,1,2,3].map(i=>loadArt(base+walk+'/'+i));art.attack=[0,1,2,3].map(i=>loadArt(base+attackAction+'/'+i));art.skill=[0,1,2,3].map(i=>loadArt(base+skillAction+'/'+i));}
refreshAvatar();
const classInfo={
 warrior:{attackAction:'swingO1',label:'战士',town:'勇士部落',field:102010000,fieldName:'勇士村西入口',branch:['剑客','准骑士','枪战士'],third:['勇士','骑士','龙骑士'],fourth:['英雄','圣骑士','黑骑士'],skill:['强力攻击','群体攻击','斗气集中','葵花宝典'],branchSkills:[['强力攻击','群体攻击','斗气集中','葵花宝典'],['强力攻击','烈焰之剑','寒冰之剑','圣灵之剑'],['强力攻击','精准枪','龙之献祭','龙咆哮']],weapon:1302000,range:105,mult:2.3,maps:[102010000,101030000,106000100,106000101],mapNames:['勇士村西入口','勇士部落东部','幽深的峡谷Ⅱ','火焰之地Ⅰ']},
 mage:{attackAction:'spell1',label:'魔法师',town:'魔法密林',field:100040000,fieldName:'魔法森林南部',branch:['火毒巫师','冰雷巫师','牧师'],third:['火毒魔法师','冰雷魔法师','祭司'],fourth:['火毒魔导师','冰雷魔导师','主教'],skill:['魔法双击','火焰箭','冰冻术','魔法闪耀'],branchSkills:[['魔法双击','火焰箭','末日烈焰','火流星'],['魔法双击','冰冻术','落雷枪','冰河锁链'],['魔法双击','群体治愈','圣光','圣龙召唤']],weapon:1372000,range:250,mult:2.6,maps:[100040000,100040110,100040105,100040106],mapNames:['魔法森林南部','树林的底层','巫婆森林Ⅰ','巫婆森林Ⅱ']},
 bowman:{attackAction:'shoot1',label:'弓箭手',town:'射手村',field:100010000,fieldName:'射手村东部小山',branch:['猎人','弩弓手'],third:['射手','游侠'],fourth:['神射手','箭神'],skill:['断魂箭','爆炸箭','烈火箭','暴风箭雨'],branchSkills:[['断魂箭','爆炸箭','烈火箭','暴风箭雨'],['断魂箭','穿透箭','升龙弩','神弩']],weapon:1452000,range:260,mult:2.5,twoHanded:true,maps:[100010000,100020000,100030000,100030000],mapNames:['射手村东部小山','射手村东部草丛','射手村东部树林','射手村东部树林']},
 thief:{attackAction:'stabO1',skillAction:'shoot1',label:'飞侠',town:'废弃都市',field:103010000,fieldName:'废都南方工地',branch:['刺客','侠客'],third:['无影人','独行客'],fourth:['隐士','侠盗'],skill:['双飞斩','诅咒术','影分身','三飞闪'],branchSkills:[['双飞斩','双飞斩','影分身','三飞闪'],['双刀斩','回旋斩','落叶斩','暗杀']],weapon:1472000,range:250,mult:2.7,maps:[103010000,103010001,103020000,103030000],mapNames:['废都南方工地','坠落主义','逆恩森林Ⅰ','废都森林 I']}
};
const mapStages=[
 {id:104000100,name:'明珠港郊外',mobs:['snail','blueSnail'],level:1},
 {id:0,name:'职业训练场',mobs:['slime'],level:10},
 {id:0,name:'进阶练级场',mobs:['pig','wildBoar'],level:30},
 {id:0,name:'高级练级场',mobs:['slime','greenMushroom','orangeMushroom'],level:70},
 {id:0,name:'精英练级场',mobs:['wildBoar','ironHog','darkAxeStump'],level:120}
];
let game;
function readField(obj,...names){for(const name of names){if(obj&&obj[name]!==undefined&&obj[name]!==null)return obj[name]}return undefined}
function mapBounds(data){
 const b=readField(data,'vrBounds','VRBounds','bounds','Bounds')||{};
 const left=Number(readField(b,'left','Left','x1','X1')),right=Number(readField(b,'right','Right','x2','X2')),top=Number(readField(b,'top','Top','y1','Y1')),bottom=Number(readField(b,'bottom','Bottom','y2','Y2'));
 const x=Number(readField(b,'x','X'))|| (Number.isFinite(left)?left:0),y=Number(readField(b,'y','Y'))|| (Number.isFinite(top)?top:0);
 const width=Number(readField(b,'width','Width'))|| (Number.isFinite(left)&&Number.isFinite(right)?right-left:0)||Number(readField(data,'width','Width'))||1800;
 const height=Number(readField(b,'height','Height'))|| (Number.isFinite(top)&&Number.isFinite(bottom)?bottom-top:0)||Number(readField(data,'height','Height'))||540;
 return {x,y,width,height};
}
function mapPoint(x,y,bounds){const scale=world.width/bounds.width;return {x:(Number(x)-bounds.x)*scale,y:(Number(y)-bounds.y)*scale}}
function loadMapLayer(mapId,layer,bounds,preferredVersion='CMS/148'){
 return new Promise(resolve=>{
  const image=new Image();image.decoding='async';
  const query='?minX='+Math.floor(bounds.x)+'&minY='+Math.floor(bounds.y);
  let versionIndex=0;const versions=[preferredVersion,...['CMS/148','GMS/83'].filter(v=>v!==preferredVersion)];
  image.onload=()=>resolve({layer,image});
  image.onerror=()=>{versionIndex++;if(versionIndex<versions.length)image.src='https://maplestory.io/api/'+versions[versionIndex]+'/map/'+mapId+'/render/layer/'+layer+'/0'+query;else resolve(null)};
  image.src='https://maplestory.io/api/'+versions[0]+'/map/'+mapId+'/render/layer/'+layer+'/0'+query;
 });
}
async function loadMapLayers(mapId,bounds,preferredVersion='CMS/148'){
 const versions=[preferredVersion,...['CMS/148','GMS/83'].filter(v=>v!==preferredVersion)];
 for(const version of versions){
  const image=await new Promise(resolve=>{
   const img=new Image();img.decoding='async';let settled=false;
   const finish=value=>{if(settled)return;settled=true;clearTimeout(timer);resolve(value)};
   const timer=setTimeout(()=>finish(null),9000);
   img.onload=()=>finish(img);img.onerror=()=>finish(null);
   img.src='https://maplestory.io/api/'+version+'/map/'+mapId+'/render?showLife=false&showPortals=false&showBackgrounds=true';
  });
  if(image&&image.naturalWidth&&image.naturalHeight)return [{layer:0,image,fullMap:true}];
 }
 // Do not mix independently cropped layer images: that reintroduces background/platform offsets.
 return [];
}
function footholdY(fh,x){const x1=Number(readField(fh,'x1','X1')),x2=Number(readField(fh,'x2','X2')),y1=Number(readField(fh,'y1','Y1')),y2=Number(readField(fh,'y2','Y2'));if(!Number.isFinite(x1+x2+y1+y2))return NaN;return x2===x1?y1:y1+(y2-y1)*(x-x1)/(x2-x1)}
function findFootholdAt(x,referenceY,maxDelta=Infinity,footHalf=10){
 let best=null;
 for(const platform of mapPhysics.platforms){
  if(x+footHalf<platform.x1||x-footHalf>platform.x2)continue;
  const sampleX=clamp(x,platform.x1,platform.x2),y=platform.yAt(sampleX);
  if(!Number.isFinite(y))continue;
  const delta=y-referenceY;
  if(delta< -12||delta>maxDelta)continue;
  if(!best||delta<best.delta)best={platform,y,delta};
 }
 return best;
}
function recoverPlayerToMap(){
 const spawn=mapPhysics.spawnPoint;
 if(spawn){
  const support=findFootholdAt(spawn.x,spawn.y,Math.max(64,H*.18),12);
  game.x=spawn.x;game.y=support?support.y:spawn.y;game.platformId=support?support.platform.id:null;game.onGround=!!support;
 }else{
  const floor=mapPhysics.platforms.slice().sort((a,b)=>b.x2-b.x1-(a.x2-a.x1))[0];
  if(floor){game.x=clamp(game.x,floor.x1,floor.x2);game.y=floor.yAt(game.x);game.platformId=floor.id;game.onGround=true}
  else{game.x=145;game.y=GROUND;game.platformId=null;game.onGround=true}
 }
 game.vx=0;game.vy=0;
}
function buildTrainingPlatforms(){
 const specs=[
  {id:0,x1:0,x2:world.width,y:GROUND},
  {id:1,x1:130,x2:590,y:360},
  {id:2,x1:650,x2:1110,y:300},
  {id:3,x1:1170,x2:1650,y:360},
  {id:4,x1:330,x2:790,y:220},
  {id:5,x1:930,x2:1390,y:220}
 ];
 return {platforms:specs.map(p=>({...p,yAt:()=>p.y})),bounds:{x:0,y:0,width:world.width,height:H},spawnPoints:[]};
}
function createMonsters(map,spawnPoints=null){
 if(!map||!Array.isArray(map.mobs)||map.town)return [];
 const result=[];
 const addPoint=(point)=>{
  const base=mobs[point.type];if(!base||!Number.isFinite(point.x)||!Number.isFinite(point.y))return;
  const platform=point.platform||null;
  const minX=Number.isFinite(point.minX)?point.minX:(platform?platform.x1+24:point.x-90);
  const maxX=Number.isFinite(point.maxX)?point.maxX:(platform?platform.x2-24:point.x+90);
  result.push({type:point.type,x:point.x,homeX:point.x,homeY:point.y,minX:Math.min(minX,point.x),maxX:Math.max(maxX,point.x),y:point.y,platformId:platform?platform.id:null,hp:base.hp,max:base.hp,exp:base.exp,dir:point.flip?-1:1,cd:0,respawn:0,alive:true});
 };
 (Array.isArray(spawnPoints)?spawnPoints:[]).forEach(addPoint);
 if(!result.length){
  const types=map.mobs.filter(type=>mobs[type]);
  const floors=mapPhysics.platforms.filter(p=>p.x2-p.x1>100).sort((a,b)=>(b.x2-b.x1)-(a.x2-a.x1));
  const count=Math.min(8,Math.max(3,types.length*2));
  for(let i=0;i<count&&types.length;i++){
   const platform=floors.length?floors[i%floors.length]:null,type=types[i%types.length];
   const slots=Math.max(1,Math.ceil(count/Math.max(1,floors.length))),slot=Math.floor(i/Math.max(1,floors.length));
   const ratio=(slot+1)/(slots+1);
   const left=platform?platform.x1+28:Math.max(70,world.width*.12),right=platform?platform.x2-28:Math.min(world.width-70,world.width*.88);
   const x=left+(right-left)*ratio,y=platform?platform.yAt(x):(mapPhysics.spawnPoint?.y??GROUND);
   addPoint({type,x,y,platform,minX:left,maxX:right});
  }
 }
 return result;
}
const mapSpawnCache=new Map();let mapLoadToken=0;
async function getMapSpawnPoints(mapId,map){
 if(mapSpawnCache.has(mapId)){const cached=mapSpawnCache.get(mapId);mapPhysics={platforms:cached.platforms,bounds:cached.bounds,spawnPoints:cached.points,spawnPoint:cached.spawnPoint||null,version:cached.version||'CMS/148'};world.mapHeight=cached.bounds.height*world.width/cached.bounds.width;world.height=Math.max(H,world.mapHeight);return cached.points;}
 let data=null,dataVersion='CMS/148';
 for(const version of ['CMS/148','GMS/83']){try{const response=await fetch('https://maplestory.io/api/'+version+'/map/'+mapId,{mode:'cors'});if(response.ok){data=await response.json();dataVersion=version;break}}catch(e){}}
 if(!data){
  mapPhysics=buildTrainingPlatforms();mapPhysics.version='CMS/148';
  world.height=H;
  return [];
 }
 const mapData=readField(data,'map','Map')||data;
 const bounds=mapBounds(mapData);world.mapHeight=bounds.height*world.width/bounds.width;world.height=Math.max(H,world.mapHeight);
 const rawFootholds=readField(mapData,'footholds','Footholds')||{};
 const flattenFootholds=(value,parentId=null)=>{
  if(Array.isArray(value))return value.flatMap((entry,index)=>flattenFootholds(entry,readField(entry,'id','Id')??parentId??index));
  if(!value||typeof value!=='object')return [];
  if(readField(value,'x1','X1')!==undefined&&readField(value,'x2','X2')!==undefined)return [{...value,id:readField(value,'id','Id')??parentId}];
  return Object.entries(value).flatMap(([key,entry])=>flattenFootholds(entry,key));
 };
 const footholdValues=flattenFootholds(rawFootholds);
 const platforms=footholdValues.map(fh=>{
  const id=Number(readField(fh,'id','Id')??fh.key),x1=Number(readField(fh,'x1','X1')),x2=Number(readField(fh,'x2','X2')),y1=Number(readField(fh,'y1','Y1')),y2=Number(readField(fh,'y2','Y2'));
  if(!Number.isFinite(x1+x2+y1+y2)||Math.abs(x2-x1)<2)return null;
  const a=mapPoint(x1,y1,bounds),b=mapPoint(x2,y2,bounds);
  return {id,x1:Math.min(a.x,b.x),x2:Math.max(a.x,b.x),yAt(rawX){const raw=rawX*bounds.width/world.width+bounds.x;return mapPoint(raw,footholdY(fh,raw),bounds).y},raw:fh};
 }).filter(Boolean);
 const byFh=new Map(platforms.map(p=>[p.id,p]));
 mapPhysics={platforms,bounds,spawnPoints:[],version:dataVersion};
 const asEntries=value=>Array.isArray(value)?value:(value&&typeof value==='object'?Object.values(value):[]);
 const rawMobs=[...asEntries(readField(mapData,'mobs','Mobs')),...asEntries(readField(mapData,'life','Life'))];
 const seenLife=new Set();
 const mobList=rawMobs.filter(item=>{
  const type=String(readField(item,'type','Type')??'').toLowerCase();
  if(type&&type!=='m'&&type!=='monster'&&type!=='mob'&&type!=='1')return false;
  const id=readField(item,'id','Id','mobId','templateId'),position=readField(item,'position','Position')||{};
  const x=readField(item,'x','X','positionX')??readField(position,'x','X'),y=readField(item,'y','Y','positionY')??readField(position,'y','Y');
  const key=[id,x,y].join(':');if(seenLife.has(key))return false;seenLife.add(key);return true;
 });
 const rawPortals=readField(mapData,'portals','Portals')||[];
 const portalList=Array.isArray(rawPortals)?rawPortals:Object.values(rawPortals);
 const startPortal=portalList.find(p=>String(readField(p,'portalName','PortalName','pn')||'').toLowerCase()==='sp')||portalList[0]||null;
 const portalPosition=startPortal?readField(startPortal,'position','Position')||{}:{};
 const portalX=startPortal?Number(readField(startPortal,'x','X')??readField(portalPosition,'x','X')):NaN;
 const portalY=startPortal?Number(readField(startPortal,'y','Y')??readField(portalPosition,'y','Y')):NaN;
 const spawnPoint=Number.isFinite(portalX+portalY)?mapPoint(portalX,portalY,bounds):null;
 const byId=new Map(Object.entries(mobs).map(([key,value])=>[Number(value.id),key]));
 const configured=new Set((map.mobs||[]).map(key=>mobs[key]?.id).filter(Boolean));
 const points=mobList.map(item=>{
  const id=Number(readField(item,'id','Id','mobId','templateId')),type=byId.get(id);
  if(!type||!configured.has(id))return null;
  const position=readField(item,'position','Position')||{};
  const rawX=Number(readField(item,'x','X','positionX')??readField(position,'x','X')),rawY=Number(readField(item,'y','Y','positionY')??readField(position,'y','Y'));
  if(!Number.isFinite(rawX+rawY))return null;
  const pos=mapPoint(rawX,rawY,bounds),fhId=Number(readField(item,'footholdId','FootholdId','fh','FH'));
  let platform=byFh.get(fhId);
  if(!platform)platform=platforms.filter(p=>pos.x>=p.x1-4&&pos.x<=p.x2+4).sort((a,b)=>Math.abs(a.yAt(pos.x)-pos.y)-Math.abs(b.yAt(pos.x)-pos.y))[0];
  const y=platform?platform.yAt(pos.x):pos.y;
  const rx0=Number(readField(item,'walkAreaX1','WalkAreaX1','rx0')),rx1=Number(readField(item,'walkAreaX2','WalkAreaX2','rx1'));
  const walkA=Number.isFinite(rx0)?mapPoint(rx0,rawY,bounds).x:pos.x-90,walkB=Number.isFinite(rx1)?mapPoint(rx1,rawY,bounds).x:pos.x+90;
  return {type,x:pos.x,y,platform,minX:Math.min(walkA,walkB),maxX:Math.max(walkA,walkB),flip:!!readField(item,'flip','Flip')};
 }).filter(Boolean);
 mapPhysics.spawnPoints=points;
 mapPhysics.spawnPoint=spawnPoint;
 mapSpawnCache.set(mapId,{points,platforms,bounds,spawnPoint,version:dataVersion});return points;
}
function fresh(){return {x:145,y:GROUND,vx:0,vy:0,onGround:true,mapLoading:false,platformId:null,face:1,hp:80,maxHp:80,mp:30,maxMp:30,atk:7,def:1,level:1,exp:0,nextExp:14,gold:0,kills:0,attackCd:0,attackAnim:0,skillAnim:0,skillCd:0,invuln:0,frame:0,classKey:null,branchIndex:-1,jobName:'初心者',skillName:'基础攻击',skillMult:1.5,skillRange:100,mapIndex:0,mapId:104000100,mapName:'明珠港郊外',drops:[],skillEffects:[],message:'初心者训练开始！打倒蜗牛和蓝蜗牛升级。',messageTime:5,modal:false,monsters:[]}}
function setMap(index){
 const map=mapStages[index]||mapStages[0];game.mapIndex=index;game.mapId=map.id;game.mapName=map.name;
 game.drops=[];game.x=145;game.y=GROUND;game.vx=0;game.vy=0;game.onGround=false;game.platformId=null;game.mapLoading=true;world.camera=0;world.cameraY=0;world.height=H;
 art.mapLayers=[];ui('mapname').textContent=map.name;say('到达 '+map.name+'！');
 const token=++mapLoadToken;mapPhysics={platforms:[],bounds:{x:0,y:0,width:world.width,height:H},spawnPoints:[],version:'CMS/148'};game.monsters=[];
 // 明珠港首张地图固定使用本地物理场景，确保首次进入就有可见怪物，不受第三方 API 超时、跨域或图片裁切影响。
 if(index===0){
  mapPhysics=buildTrainingPlatforms();world.height=H;world.mapHeight=H;art.mapLayers=[];
  const ground=mapPhysics.platforms.find(p=>p.id===0);
  game.monsters=createMonsters(map,[
   {type:'snail',x:330,y:GROUND,platform:ground,minX:280,maxX:520},
   {type:'blueSnail',x:480,y:GROUND,platform:ground,minX:360,maxX:620},
   {type:'snail',x:760,y:GROUND,platform:ground,minX:650,maxX:900},
   {type:'blueSnail',x:1040,y:GROUND,platform:ground,minX:930,maxX:1190},
   {type:'snail',x:1370,y:GROUND,platform:ground,minX:1280,maxX:1540}
  ]);game.x=145;game.y=GROUND;game.vx=0;game.vy=0;game.onGround=true;game.platformId=0;game.mapLoading=false;
  updateUI();return;
 }
 getMapSpawnPoints(map.id,map).then(points=>{
  if(token!==mapLoadToken)return;
  game.monsters=createMonsters(map,points);
  const spawn=mapPhysics.spawnPoint;
  const spawnX=spawn?clamp(spawn.x,24,world.width-24):Math.min(world.width-80,Math.max(80,145));
  const supports=mapPhysics.platforms.filter(p=>spawnX>=p.x1-3&&spawnX<=p.x2+3);
  const support=supports.sort((a,b)=>Math.abs(a.yAt(spawnX)-(spawn?spawn.y:1e9))-Math.abs(b.yAt(spawnX)-(spawn?spawn.y:1e9)))[0];
  game.x=spawnX;
  if(support&&(!spawn||Math.abs(support.yAt(spawnX)-spawn.y)<48)){game.y=support.yAt(game.x);game.onGround=true;game.platformId=support.id}
  else{game.y=spawn?spawn.y:GROUND;game.onGround=false;game.platformId=null}
  game.vy=0;game.mapLoading=false;updateUI();
  const bounds={...mapPhysics.bounds},version=mapPhysics.version||'CMS/148';
  loadMapLayers(map.id,bounds,version).then(layers=>{if(token===mapLoadToken)art.mapLayers=layers}).catch(()=>{if(token===mapLoadToken)art.mapLayers=[]});
 }).catch(()=>{
  if(token!==mapLoadToken)return;
  mapPhysics=buildTrainingPlatforms();world.height=H;
  game.monsters=createMonsters(map,[]);
  art.mapLayers=[];game.mapLoading=false;
  game.x=145;game.y=GROUND;game.onGround=true;game.platformId=0;
  updateUI();say('地图资源暂不可用，已切换备用练级场。');
 });
}
function persist(){try{localStorage.setItem(saveKey,JSON.stringify({level:game.level,exp:game.exp,nextExp:game.nextExp,hp:game.hp,maxHp:game.maxHp,mp:game.mp,maxMp:game.maxMp,atk:game.atk,def:game.def,gold:game.gold,kills:game.kills,classKey:game.classKey,branchIndex:game.branchIndex,jobName:game.jobName,skillName:game.skillName,mapIndex:game.mapIndex}))}catch(e){}}
function restore(){try{const s=JSON.parse(localStorage.getItem(saveKey)||'null');if(s){Object.assign(game,s);if(game.classKey){const c=classInfo[game.classKey];avatarItems=gear[game.classKey]+','+outfits;refreshAvatar(!!c.twoHanded,c.attackAction,c.skillAction||c.attackAction);game.skillRange=c.range;game.skillMult=c.mult+(game.branchIndex>=0?.4:0);const branch=game.branchIndex>=0?game.branchIndex:0,skills=c.branchSkills[branch];game.skillName=game.level>=120?skills[3]:game.level>=70?skills[2]:game.branchIndex>=0?skills[1]:skills[0];setMapForLevel(false);if(game.level>=30&&game.branchIndex===-1)showSecondJob()}else{setMap(0);if(game.level>=10)showFirstJob()}}}catch(e){}}
function say(t){game.message=t;game.messageTime=3;ui('message').textContent=t}
function updateUI(){
 ui('level').textContent='Lv.'+game.level;ui('job').textContent=game.jobName;
 ui('hptext').textContent='HP '+game.hp+'/'+game.maxHp;ui('hpbar').style.width=clamp(game.hp/game.maxHp*100,0,100)+'%';
 ui('mptext').textContent='MP '+game.mp+'/'+game.maxMp;ui('mpbar').style.width=clamp(game.mp/game.maxMp*100,0,100)+'%';
 ui('exptext').textContent='EXP '+game.exp+'/'+game.nextExp;ui('expbar').style.width=clamp(game.exp/game.nextExp*100,0,100)+'%';
 ui('gold').textContent=game.gold;ui('atk').textContent=game.atk;ui('def').textContent=game.def;ui('kills').textContent=game.kills;
 ui('target').textContent=game.messageTime>0?game.message:'野外练级';ui('skill').textContent=game.skillName||'技能';ui('mapname').textContent=game.mapName;
}
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function drawBackground(){
 // 初始地图使用本地绘制：背景、平台和碰撞坐标共用同一套世界坐标，不再依赖远端裁切图。
 if(game.mapIndex===0){
  const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#8fd8f0');sky.addColorStop(1,'#e2f3d2');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  // Pixel-art port outskirts: stepped hills, block clouds and chunky trees.
  ctx.fillStyle='#9fcf9a';for(let i=0;i<8;i++){const x=((i*230-world.camera*.16)%1500+1500)%1500-160,y=300+(i%3)*18;ctx.fillRect(x,y,190,240);ctx.fillRect(x+28,y-22,130,22);ctx.fillRect(x+58,y-42,76,20)}
  ctx.fillStyle='#6fac70';for(let i=0;i<7;i++){const x=((i*275-world.camera*.24)%1650+1650)%1650-120,y=335+(i%2)*12;ctx.fillRect(x+16,y-70,20,90);ctx.fillRect(x,y-98,52,28);ctx.fillRect(x-12,y-78,76,26);ctx.fillRect(x+8,y-116,36,22);ctx.fillStyle='#8bc879';ctx.fillRect(x+8,y-92,34,12);ctx.fillStyle='#6fac70'}
  ctx.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<4;i++){const x=((i*310-world.camera*.12)%1100+1100)%1100-50,y=92+(i%2)*48;ctx.fillRect(x+14,y,44,14);ctx.fillRect(x,y+8,72,13);ctx.fillRect(x+24,y-9,28,10)}

  for(const p of mapPhysics.platforms){const x=p.x1-world.camera,w=p.x2-p.x1,y=p.yAt((p.x1+p.x2)/2)-world.cameraY;if(x+w<0||x>W)continue;ctx.fillStyle='#805a3b';ctx.fillRect(x,y,w,18);ctx.fillStyle='#68b95c';ctx.fillRect(x,y,w,7);ctx.fillStyle='#a5d77b';ctx.fillRect(x,y,w,2);ctx.fillStyle='rgba(40,65,35,.18)';for(let k=12;k<w;k+=38)ctx.fillRect(x+k,y+9,13,2)}
  return;
 }
 ctx.fillStyle='#8fd3e8';ctx.fillRect(0,0,W,H);
 if(Array.isArray(art.mapLayers)&&art.mapLayers.length){
  const bounds=mapPhysics.bounds;ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
  const scale=world.width/bounds.width;
  for(const entry of art.mapLayers){const image=entry.image;if(!image.complete||!image.naturalWidth)continue;if(entry.fullMap)ctx.drawImage(image,-world.camera,-world.cameraY,world.width,world.mapHeight||image.naturalHeight*scale);else ctx.drawImage(image,-world.camera,-world.cameraY,image.naturalWidth*scale,image.naturalHeight*scale)}
  ctx.restore();
 }else{ctx.fillStyle='#416d87';ctx.font='bold 18px sans-serif';ctx.textAlign='center';ctx.fillText('地图背景加载失败，正在使用练级场',W/2,H/2)}
}
function drawSprite(image,x,feetY,scale=0.72,flip=false){if(!image||!image.complete||!image.naturalWidth)return false;const w=image.naturalWidth*scale,h=image.naturalHeight*scale;ctx.save();if(flip){ctx.translate(x,0);ctx.scale(-1,1);ctx.drawImage(image,-w/2,feetY-h,w,h)}else ctx.drawImage(image,x-w/2,feetY-h,w,h);ctx.restore();return true}
function drawLocalHero(){
 const x=Math.round(game.x-world.camera),feet=Math.round(game.y-world.cameraY),step=Math.abs(game.vx)>5?Math.floor(game.frame*9)%2:0;
 ctx.save();ctx.translate(x,feet);if(game.face<0)ctx.scale(-1,1);
 // 16-bit style beginner: deliberately local, so a failed remote sprite can never hide the player.
 ctx.fillStyle='#26364a';ctx.fillRect(-10,-5,8,5);ctx.fillRect(3-step,-5,8,5);
 ctx.fillStyle='#4268a8';ctx.fillRect(-11,-23,22,18);ctx.fillRect(-14,-20,4,12);ctx.fillRect(10,-20,4,12);
 ctx.fillStyle='#f0c39b';ctx.fillRect(-9,-42,18,18);ctx.fillRect(-12,-37,3,9);ctx.fillRect(9,-37,3,9);
 ctx.fillStyle='#68432d';ctx.fillRect(-11,-45,22,7);ctx.fillRect(-13,-41,5,8);ctx.fillRect(7,-41,6,7);ctx.fillRect(4,-35,4,3);
 ctx.fillStyle='#26364a';ctx.fillRect(3,-35,3,3);ctx.fillStyle='#fff';ctx.fillRect(4,-36,2,2);
 ctx.fillStyle='#f5d36f';ctx.fillRect(-3,-23,6,5);ctx.fillStyle='#7b4d30';ctx.fillRect(-5,-2,10,2);
 ctx.restore();
}
function drawPlayer(){
 if(game.mapIndex===0){drawLocalHero();return}
 const ready=image=>!!(image&&image.complete&&image.naturalWidth>0);const moving=Math.abs(game.vx)>5;let image;
 if(game.skillAnim>0){const progress=1-game.skillAnim/.42,index=Math.min(art.skill.length-1,Math.floor(progress*art.skill.length));image=art.skill[index];if(!ready(image))image=art.skill.find(ready)}
 else if(game.attackAnim>0){const progress=1-game.attackAnim/.42,index=Math.min(art.attack.length-1,Math.floor(progress*art.attack.length));image=art.attack[index];if(!ready(image))image=art.attack.find(ready)}
 else image=moving?art.walk[Math.floor(game.frame*10)%art.walk.length]:art.stand;
 if(!ready(image))image=ready(art.stand)?art.stand:(art.walk.find(ready)||null);
 if(!drawSprite(image,game.x-world.camera,game.y-world.cameraY,0.72,game.face>0))drawLocalHero();
}
function drawMonster(m){
 if(!m.alive)return;
 const definition=mobs[m.type];if(!definition)return;const image=mobArt[definition.id],x=m.x-world.camera,screenY=m.y-world.cameraY;
 let h=42;
 if(game.mapIndex===0){
  // Local pixel slime, consistent in size and baseline with the collision floor.
  ctx.save();ctx.translate(Math.round(x),Math.round(screenY));if(m.dir<0)ctx.scale(-1,1);
  ctx.fillStyle='#397d53';ctx.fillRect(-21,-20,42,17);ctx.fillRect(-16,-25,32,7);ctx.fillStyle='#70c85e';ctx.fillRect(-18,-20,36,13);ctx.fillRect(-12,-26,24,6);ctx.fillStyle='#fff';ctx.fillRect(-10,-18,6,7);ctx.fillRect(5,-18,6,7);ctx.fillStyle='#263d5b';ctx.fillRect(-8,-16,3,4);ctx.fillRect(7,-16,3,4);ctx.fillStyle='#a4e77d';ctx.fillRect(-13,-23,7,2);ctx.restore();
 }else{
  const drawn=drawSprite(image,x,screenY,0.72,m.dir<0);h=drawn&&image.naturalHeight?image.naturalHeight*0.72:42;
  if(!drawn){ctx.save();ctx.translate(x,screenY);if(m.dir<0)ctx.scale(-1,1);ctx.fillStyle='#65b85a';ctx.strokeStyle='#285b36';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,-17,23,16,0,Math.PI,Math.PI*2);ctx.lineTo(23,-8);ctx.quadraticCurveTo(0,5,-23,-8);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-8,-18,4,0,Math.PI*2);ctx.arc(8,-18,4,0,Math.PI*2);ctx.fill();ctx.fillStyle='#263d5b';ctx.beginPath();ctx.arc(-8,-18,2,0,Math.PI*2);ctx.arc(8,-18,2,0,Math.PI*2);ctx.fill();ctx.restore()}
 }
 rect(x-24,screenY-h-9,48,6,'#243b4d');rect(x-23,screenY-h-8,46*clamp(m.hp/m.max,0,1),4,'#dc4c55');
}
function drawDrops(){for(const d of game.drops)drawSprite(items[d.item],d.x-world.camera,d.y-world.cameraY+10,0.35)}
function drawSkillEffects(){
 if(!game.skillEffects)return;
 for(const e of game.skillEffects){
  const t=1-e.life/e.maxLife,x=e.x+(e.tx-e.x)*t,y=e.y+(e.ty-e.y)*t;
  ctx.save();ctx.translate(x,y);ctx.rotate(t*8);ctx.fillStyle='#e8f5ff';ctx.strokeStyle='#5e9bc8';ctx.lineWidth=2;
  ctx.beginPath();for(let i=0;i<8;i++){const r=i%2?4:10,a=i*Math.PI/4-Math.PI/2;const px=Math.cos(a)*r,py=Math.sin(a)*r;i?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
 }
}
function frame(){drawBackground();for(const m of game.monsters)drawMonster(m);drawDrops();drawPlayer();drawSkillEffects();if(game.attackAnim>0){ctx.strokeStyle='#fff2a1';ctx.lineWidth=3;ctx.beginPath();ctx.arc(game.x-world.camera+game.face*30,game.y-world.cameraY-48,22,-1.0,1.0);ctx.stroke()}}
function processLevelUps(){while(game.exp>=game.nextExp&&game.level<120&&!game.modal){game.exp-=game.nextExp;game.level++;game.nextExp+=game.level<10?3:game.level<30?6:game.level<70?10:15;game.maxHp+=5;game.maxMp+=3;game.hp=game.maxHp;game.mp=game.maxMp;game.atk+=1;onLevelUp();if(game.modal)break}}
function awardExp(value){if(game.level>=120)return;game.exp+=value;processLevelUps();persist()}
function onLevelUp(){
 say('升级！现在 Lv.'+game.level);
 if(game.level===10&&!game.classKey)showFirstJob();
 else if(game.level===30&&game.classKey&&game.branchIndex===-1)showSecondJob();
 else if(game.level===70&&game.classKey){const c=classInfo[game.classKey];game.jobName=c.third[game.branchIndex]||c.third[0];game.skillName=c.branchSkills[game.branchIndex][2];setMapForLevel(true);say('三转完成：'+game.jobName+'！解锁 '+game.skillName)}
 else if(game.level===120&&game.classKey){const c=classInfo[game.classKey];game.jobName=c.fourth[game.branchIndex]||c.fourth[0];game.skillName=c.branchSkills[game.branchIndex][3];setMapForLevel(true);say('四转完成：'+game.jobName+'！解锁 '+game.skillName)}
}
function openModal(title,desc,choices){game.modal=true;ui('modal-title').textContent=title;ui('modal-desc').textContent=desc;const list=ui('modal-choices');list.innerHTML='';choices.forEach(choice=>{const b=document.createElement('button');b.className='job-choice';b.textContent=choice.label;b.addEventListener('click',choice.action);list.appendChild(b)});ui('job-modal').hidden=false}
function closeModal(){game.modal=false;ui('job-modal').hidden=true}
function showFirstJob(){openModal('第一次转职 · 选择职业','Lv.10 已达到。选择一条职业道路，之后的成长将沿着这条路线进行。',[{label:'战士 · 勇士部落',action:()=>chooseClass('warrior')},{label:'魔法师 · 魔法密林',action:()=>chooseClass('mage')},{label:'弓箭手 · 射手村',action:()=>chooseClass('bowman')},{label:'飞侠 · 废弃都市',action:()=>chooseClass('thief')}])}
function chooseClass(key){const c=classInfo[key];game.classKey=key;game.branchIndex=-1;game.jobName=c.label;game.skillName=c.branchSkills[0][0];game.skillMult=c.mult;game.skillRange=c.range;game.atk+=3;avatarItems=gear[key]+','+outfits;refreshAvatar(!!c.twoHanded,c.attackAction,c.skillAction||c.attackAction);closeModal();setMapForLevel(true);say('转职成为'+c.label+'！前往'+c.town+'附近的练级场。');processLevelUps();persist()}
function showSecondJob(){const c=classInfo[game.classKey];openModal('第二次转职 · 选择分支','选择专精方向。这个选择会决定三转和四转职业。',c.branch.map((name,index)=>({label:name,action:()=>chooseBranch(index)})))}
function chooseBranch(index){const c=classInfo[game.classKey];game.branchIndex=index;game.jobName=c.branch[index];game.skillName=c.branchSkills[index][1];game.atk+=4;game.skillMult=c.mult+.4;closeModal();setMapForLevel(true);say('二转完成：'+game.jobName+'！解锁 '+game.skillName);processLevelUps();persist()}
function setMapForLevel(showMessage){
 let idx=0;if(game.level>=120)idx=4;else if(game.level>=70)idx=3;else if(game.level>=30)idx=2;else if(game.level>=10)idx=1;
 if(game.classKey){
  const c=classInfo[game.classKey],names=c.mapNames;
  const classMobs={
   warrior:[['blueSnail','redSnail','stump','darkStump','greenMushroom','axeStump'],['snail','blueSnail','stump','redSnail','darkStump','greenMushroom','axeStump','darkAxeStump'],['darkStump','axeStump','darkAxeStump','pig','fireBoar'],['darkAxeStump','fireBoar']],
   mage:[['snail','stump','slime','greenMushroom','axeStump'],['thornMushroom','lupin'],['witch','noSoulMonkey'],['witch','noSoulMonkey']],
   bowman:[['blueSnail','shroom','redSnail','slime','orangeMushroom','ribbonPig'],['pig','orangeMushroom'],['blueSnail','shroom','redSnail','slime','pig','ribbonPig','orangeMushroom','blueMushroom','ironHog'],['blueSnail','shroom','redSnail','slime','pig','ribbonPig','orangeMushroom','blueMushroom']],
   thief:[['slime','redSnail','orangeMushroom','octopus'],['octopus','blueMushroom','blueSlime'],['blueSnail','shroom','redSnail','slime','pig','ribbonPig','orangeMushroom','blueMushroom','ironHog'],['blueSnail','shroom','redSnail','slime','pig','ribbonPig','orangeMushroom']]
  }[game.classKey];
  for(let i=1;i<5;i++){mapStages[i].id=c.maps[i-1];mapStages[i].name=names[i-1];mapStages[i].mobs=classMobs[i-1]}
 }
 setMap(idx);if(!showMessage)game.messageTime=0;
}
function attack(){
 if(game.attackCd>0)return;game.attackCd=.45;game.attackAnim=.42;
 // 飞侠普通攻击使用近身爪击动作；双飞斩由职业技能键单独施放。
 const range=game.classKey==='thief'?105:(game.classKey?classInfo[game.classKey].range:95);
 const target=game.monsters.filter(m=>m.alive&&Math.abs(m.x-game.x)<=range&&Math.abs(m.y-game.y)<60&&((m.x-game.x)*game.face>=-18)).sort((a,b)=>Math.abs(a.x-game.x)-Math.abs(b.x-game.x))[0];
 if(!target){say('没有命中目标，靠近怪物再攻击。');return}
 const damage=game.atk+Math.floor(Math.random()*4);target.hp-=damage;say('命中 '+mobs[target.type].name+'，造成 '+damage+' 点伤害');
 if(target.hp<=0){target.alive=false;target.respawn=3;game.kills++;game.gold+=mobs[target.type].level+2;game.drops.push({x:target.x,y:target.y-5,item:mobs[target.type].item});awardExp(target.exp)}
}
function skill(){
 if(!game.classKey){say('先达到 10 级并完成第一次转职，才能使用职业技能。');return}
 if(game.skillCd>0){say('技能冷却中，请稍等。');return}
 if(game.mp<5){say('MP 不足，无法施放技能。');return}
 game.skillCd=3;game.mp-=5;game.skillAnim=.42;
 const isDoubleThrow=game.classKey==='thief'&&game.skillName==='双飞斩';
 let count=0;
 // 双飞斩是远程投掷：自动锁定最近目标，不要求玩家先精确对准怪物。
 const effectiveRange=isDoubleThrow?520:game.skillRange;
 const candidates=game.monsters.filter(m=>m.alive&&Math.abs(m.x-game.x)<=effectiveRange&&Math.abs(m.y-game.y)<=110).sort((a,b)=>Math.abs(a.x-game.x)-Math.abs(b.x-game.x));
 const hitList=isDoubleThrow?candidates.slice(0,1):candidates;
 for(const m of hitList){
  const damage=Math.round(game.atk*game.skillMult);
  m.hp-=isDoubleThrow?damage*2:damage;count++;
  if(isDoubleThrow){
   game.skillEffects=game.skillEffects||[];
   for(let n=0;n<2;n++)game.skillEffects.push({x:game.x+game.face*12,y:game.y-48-n*7,tx:m.x,ty:m.y-28,life:.24+n*.07,maxLife:.24+n*.07});
  }
  if(m.hp<=0){m.alive=false;m.respawn=3;game.kills++;game.gold+=mobs[m.type].level+2;game.drops.push({x:m.x,y:m.y-5,item:mobs[m.type].item});awardExp(m.exp)}if(game.modal)break;
 }
 say(count?(isDoubleThrow?'双飞斩！双镖命中 '+count+' 只怪物。':game.skillName+'！命中 '+count+' 只怪物。'):(isDoubleThrow?'双飞斩已施放：附近没有目标，请靠近怪物。':game.skillName+'！但没有命中怪物。'));persist();
}
function update(dt){
 if(game.modal||game.mapLoading)return;game.frame+=dt;game.attackCd=Math.max(0,game.attackCd-dt);game.attackAnim=Math.max(0,game.attackAnim-dt);game.skillAnim=Math.max(0,game.skillAnim-dt);game.skillCd=Math.max(0,game.skillCd-dt);game.invuln=Math.max(0,game.invuln-dt);game.messageTime=Math.max(0,game.messageTime-dt);
 const dir=(keys.right?1:0)-(keys.left?1:0);game.vx=dir*220;if(dir)game.face=dir;
 const previousY=game.y;
 game.x=clamp(game.x+game.vx*dt,25,Math.max(80,world.width-25));
 if(game.onGround){
  const sameLevel=findFootholdAt(game.x,game.y,8,12);
  const stepLimit=Math.max(28,48*H/Math.max(1,mapPhysics.bounds.height));
  const stepDown=sameLevel?null:findFootholdAt(game.x,game.y,stepLimit,12);
  const support=sameLevel||stepDown;
  if(support){game.y=support.y;game.platformId=support.platform.id;game.vy=0}
  else{game.onGround=false;game.platformId=null}
 }
 if((keys.jump||keys.up)&&game.onGround){game.vy=-430;game.onGround=false;game.platformId=null}
 const fallFromY=game.y;game.vy+=1000*dt;game.y+=game.vy*dt;
 if(game.vy>=0){
  let landing=null;
  for(const p of mapPhysics.platforms){
   if(game.x+12<p.x1||game.x-12>p.x2)continue;
   const sampleX=clamp(game.x,p.x1,p.x2),py=p.yAt(sampleX);
   if(fallFromY<=py+3&&game.y>=py-3&&(!landing||py<landing.y))landing={platform:p,y:py};
  }
  if(landing){game.y=landing.y;game.vy=0;game.onGround=true;game.platformId=landing.platform.id}
 }
 if(!Number.isFinite(game.y)||game.y>world.height+90)recoverPlayerToMap();
 if(pendingAttack){attack();pendingAttack=false}if(pendingSkill){skill();pendingSkill=false}if(game.modal){updateUI();return}
 for(const m of game.monsters){if(!m.alive){m.respawn-=dt;if(m.respawn<=0){m.alive=true;m.hp=m.max;m.x=m.homeX;m.y=m.homeY;m.dir=m.homeX>world.width/2?-1:1;m.cd=0}continue}m.cd=Math.max(0,m.cd-dt);m.x+=m.dir*12*dt;if(m.x<=m.minX){m.x=m.minX;m.dir=1}else if(m.x>=m.maxX){m.x=m.maxX;m.dir=-1}if(m.platformId!==null){const p=mapPhysics.platforms.find(p=>p.id===m.platformId);if(p){const left=Math.max(m.minX,p.x1+8),right=Math.min(m.maxX,p.x2-8);if(right>=left){m.x=clamp(m.x,left,right);if(m.x===left)m.dir=1;else if(m.x===right)m.dir=-1;m.y=p.yAt(m.x)}else{m.x=m.homeX;m.y=m.homeY;m.dir=-m.dir}}}if(Math.abs(game.x-m.x)<42&&m.cd===0&&game.invuln===0){game.hp=Math.max(1,game.hp-Math.max(1,mobs[m.type].atk-game.def));game.invuln=1;m.cd=1.3;say(mobs[m.type].name+' 碰到了你！')}}
 if(game.skillEffects){for(const e of game.skillEffects)e.life-=dt;game.skillEffects=game.skillEffects.filter(e=>e.life>0)}
 for(const d of game.drops){if(!d.got&&Math.abs(d.x-game.x)<35){d.got=true;game.gold+=3;say('拾取掉落物，金币 +3');persist()}}game.drops=game.drops.filter(d=>!d.got);
 world.camera=clamp(game.x-W*.43,0,Math.max(0,world.width-W));world.cameraY=clamp(game.y-H*.58,0,Math.max(0,world.height-H));updateUI();
}
let pendingAttack=false,pendingSkill=false;
function bindControls(){
 document.querySelectorAll('[data-key]').forEach(button=>{const key=button.dataset.key;
  button.addEventListener('pointerdown',e=>{e.preventDefault();if(button.setPointerCapture)button.setPointerCapture(e.pointerId);button.classList.add('active');if(key==='attack')pendingAttack=true;else if(key==='skill')pendingSkill=true;else keys[key]=true});
  const release=e=>{e.preventDefault();button.classList.remove('active');keys[key]=false};
  button.addEventListener('pointerup',release);button.addEventListener('pointercancel',release);button.addEventListener('lostpointercapture',release);
 });
 window.addEventListener('keydown',e=>{if(['ArrowLeft','a','A'].includes(e.key)){keys.left=true;e.preventDefault()}if(['ArrowRight','d','D'].includes(e.key)){keys.right=true;e.preventDefault()}if(['ArrowUp','w','W',' '].includes(e.key)){keys.jump=true;e.preventDefault()}if(['z','Z','j','J','Enter'].includes(e.key)){if(!e.repeat)pendingAttack=true}if(['x','X','k','K'].includes(e.key)){if(!e.repeat)pendingSkill=true}});
 window.addEventListener('keyup',e=>{if(['ArrowLeft','a','A'].includes(e.key))keys.left=false;if(['ArrowRight','d','D'].includes(e.key))keys.right=false;if(['ArrowUp','w','W',' '].includes(e.key))keys.jump=false});
 window.addEventListener('blur',()=>{keys.left=keys.right=keys.up=keys.down=keys.jump=false});
}
ui('reset').addEventListener('click',()=>{if(confirm('确定重新开始？当前角色进度会重置。')){localStorage.removeItem(saveKey);game=fresh();avatarItems='1302000,'+outfits;refreshAvatar(false);setMap(0);updateUI();say('新的冒险开始了！')}});
function loop(t){const dt=Math.min(.04,(t-(loop.last||t))/1000||0);loop.last=t;update(dt);frame();requestAnimationFrame(loop)}
game=fresh();setMap(0);restore();bindControls();updateUI();requestAnimationFrame(loop);
})();