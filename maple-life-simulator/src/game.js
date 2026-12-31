(()=>{
const $=id=>document.getElementById(id);
const S={stage:"home",job:"初心者",level:1,hp:30,maxHp:30,atk:5,def:1,luck:0,gold:50,exp:0,wins:0,talent:"",gear:"旧木剑"};
const talents=[["天生神力","攻击力永久 +2",s=>s.atk+=2],["幸运儿","幸运 +3，战利品更丰厚",s=>s.luck+=3],["身强体壮","生命上限 +12",s=>{s.maxHp+=12;s.hp+=12}],["小财迷","初始金币 +80",s=>s.gold+=80]];
const jobs={战士:[4,9,1],法师:[5,3,0],弓箭手:[4,5,0],飞侠:[4,5,1]};
const monsters=[["绿水灵",5,12],["蓝蜗牛",7,16],["红蜗牛",10,20],["刺蘑菇",13,26]];
const save=()=>localStorage.setItem("maple-life-v1",JSON.stringify(S));
const toast=m=>{let t=$("toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1600)};
function stats(){$("stats").innerHTML=[["等级 · 职业",`Lv.${S.level} ${S.job}`],["生命",`❤ ${S.hp}/${S.maxHp}`],["金币",`✦ ${S.gold}`]].map(x=>`<div class="stat"><small>${x[0]}</small><strong>${x[1]}</strong></div>`).join("");const badge=$("scene-level");if(badge)badge.textContent=`${S.job} Lv.${S.level}`;}
function scene(s){$("location").textContent=s}
function show(ch,t,story,opts){$("chapter").textContent=ch;$("title").textContent=t;$("story").textContent=story;$("choices").innerHTML="";opts.forEach((o,i)=>{let b=document.createElement("button");b.className="choice "+(i===0?"primary":"secondary");b.innerHTML=`<span>${o.label}</span><span>→</span>`;b.onclick=o.go;$("choices").appendChild(b)});stats();save()}
function begin(){Object.assign(S,{stage:"talent",job:"初心者",level:1,hp:30,maxHp:30,atk:5,def:1,luck:0,gold:50,exp:0,wins:0,gear:"旧木剑"});let t=talents[Math.floor(Math.random()*talents.length)];S.talent=t[0];t[2](S);scene("明珠港 · 命运已经开始");show("第一章 · 出生天赋",`你拥有「${t[0]}」`,`${t[1]}。这份天赋会陪伴你走过接下来的旅程。`,[{label:"收下天赋，出发！",go:teen}])}
function teen(){S.stage="job";show("第二章 · 少年时代","选择你的职业","你已经到了决定人生方向的年纪。想成为哪一种冒险者？",Object.keys(jobs).map(j=>({label:j,go:()=>job(j)})))}
function job(j){S.job=j;let a=jobs[j];S.atk+=a[0];S.maxHp+=a[1];S.hp=S.maxHp;S.def+=a[2];S.stage="trial";scene("勇士之村 · 职业试炼");show("第三章 · 职业试炼",`你成为了${j}！`,"教官交给你第一项任务：击败训练场里的怪物。攻击、防御与生命都已提升。",[{label:"进入训练场",go:battle}])}
function battle(){S.stage="battle";let m=monsters[Math.min(3,Math.floor(Math.random()*Math.min(4,1+S.wins)))];let hit=Math.max(1,m[1]-S.def-Math.floor(Math.random()*3));let crit=Math.random()<.1+S.luck*.02;let dealt=S.atk+(crit?Math.ceil(S.atk*.8):0);S.hp=Math.max(0,S.hp-hit);let win=S.hp>0;if(win){S.wins++;let loot=m[2]+Math.floor(Math.random()*15)+S.luck*2;S.gold+=loot;S.exp+=15;if(S.exp>=30){S.exp-=30;S.level++;S.atk++;S.maxHp+=5;S.hp=Math.min(S.maxHp,S.hp+10)}}scene(`射手村附近 · 遭遇 ${m[0]}`);show("第四章 · 冒险战斗",win?`击败了${m[0]}！`:"你受伤倒下了……",win?`你造成 ${dealt} 点伤害，受到 ${hit} 点伤害，获得金币与经验。${crit?"打出了幸运一击！":""}`:"这次冒险暂时结束，下一次也许会有更好的开局。",[{label:win?"继续冒险":"查看人生结局",go:win?event:ending}])}
const events=[["遇见受伤的绿水灵","一只绿水灵挡住去路，它看起来并没有恶意。",["上前帮助它","绕路离开"],c=>{if(!c){S.hp=Math.min(S.maxHp,S.hp+8);S.luck++;return"绿水灵送给你一瓶药水，生命恢复，幸运 +1。"}S.exp+=5;return"你绕开了它，平安抵达下一个路口。"}],["林中发现旧宝箱","树根旁露出一个落满灰尘的木箱，里面似乎有东西。",["打开宝箱","谨慎离开"],c=>{if(!c){let n=30+Math.floor(Math.random()*35)+S.luck*3;S.gold+=n;return`宝箱里有 ${n} 金币！`}S.hp=Math.min(S.maxHp,S.hp+3);return"你休息片刻，恢复了少量生命。"}],["路边的旅行商人","商人正在收购旧装备，也愿意给你一些冒险建议。",["请教战斗技巧","买药水（15金币）"],c=>{if(!c){S.atk++;return"商人指点了你几招，攻击力永久 +1。"}if(S.gold>=15){S.gold-=15;S.hp=Math.min(S.maxHp,S.hp+15);return"喝下药水，恢复 15 点生命。"}return"金币不够，商人摇摇头离开了。"}]];
function event(){if(S.wins>=3){shop();return}let e=events[Math.floor(Math.random()*events.length)];show("第五章 · 岔路口",e[0],e[1],[{label:e[2][0],go:()=>resolve(e,0)},{label:e[2][1],go:()=>resolve(e,1)}])}
function resolve(e,c){toast(e[3](c));if(S.hp<=0)ending();else battle()}
function shop(){S.stage="shop";show("第六章 · 装备补给","战利品商店","最后的挑战即将到来。用一路收集的金币强化自己。",[{label:"钢铁短剑（40金，攻击 +3）",go:()=>buy(40,()=>S.atk+=3,"钢铁短剑")},{label:"轻便护甲（35金，防御 +2）",go:()=>buy(35,()=>S.def+=2,"轻便护甲")},{label:"不买了，直接结算",go:ending}])}
function buy(n,fn,item){if(S.gold<n){toast("金币不够！");return}S.gold-=n;fn();S.gear=item;toast(`获得 ${item}`);ending()}
function ending(){S.stage="end";let score=S.level*12+S.atk*5+S.def*4+S.wins*10+S.luck*3+S.gold/5;let rank=score>=120?"岛上风云人物":score>=85?"可靠的冒险者":"初出茅庐";scene("冒险岛 · 本次人生结算");show("终章 · 人生结算",`${rank} · ${S.job}`,`你成为了${rank}。等级 Lv.${S.level}，击败怪物 ${S.wins} 次，最终携带 ${S.gold} 金币，装备：${S.gear}。这段人生暂告一段落。`,[{label:"再开一局（随机新天赋）",go:begin},{label:"分享我的人生",go:share}])}
function share(){let text=`我在《冒险岛人生模拟器》成为了${S.job}，等级 Lv.${S.level}，击败怪物 ${S.wins} 次，获得${S.gear}！来看看你能创造怎样的人生。`;if(navigator.share)navigator.share({title:"我的冒险岛人生",text}).catch(()=>{});else if(navigator.clipboard){navigator.clipboard.writeText(text);toast("分享文案已复制")}else toast(text)}
$("sound").onclick=()=>toast("音效将在后续版本加入");
show("序章 · 命运的骰子","欢迎来到冒险岛","随机天赋、职业成长、野外战斗与人生结局，开启你的第一段冒险吧！",[{label:"开始新人生",go:begin}]);
})();