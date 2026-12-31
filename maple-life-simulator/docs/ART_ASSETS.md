# 美术资源接入记录

第一版场景已切换到 MapleStory 原版客户端资源渲染，不再使用 Canvas 手绘角色、绿水灵、蜗牛或假地图。

## 资源策略

- 优先资源版本：MapleStory.IO 的 CMS 148 客户端资源档案。
- 兼容回退：CMS 资源缺失时回退到 GMS 83 的经典客户端资源。
- 地图：104000001（Right Around Lith Harbor / 明珠港附近），使用客户端地图渲染接口。
- 初心者：使用客户端 Character 渲染接口，站立、行走和攻击分别加载动作帧；当前装配木剑（1302000）、白色内衣（1040002）、蓝色短裤（1060002）、红胶鞋（1072001）、Toben 发型（30000）和 Defiant 脸型（20000）。
- 怪物：100100 蜗牛、100101 蓝蜗牛，使用客户端动作渲染接口。掉落物：4000019 蜗牛壳、4000000 蓝蜗牛壳，使用原版物品图标。
- Canvas 只负责把原版渲染结果放入游戏世界；不再手绘替代地图、角色和怪物。

## 资源接口

资源由 MapleStory.IO 提供：
- https://maplestory.io/
- https://browse-old.maplestory.io/

示例接口：
- https://maplestory.io/api/CMS/148/map/104000001/render
- https://maplestory.io/api/CMS/148/Character/2000/0/stand1/0
- https://maplestory.io/api/CMS/148/mob/100100/render/animated/stand
- https://maplestory.io/api/CMS/148/mob/100101/render/animated/stand
- https://maplestory.io/api/CMS/148/item/4000019/icon
- https://maplestory.io/api/CMS/148/item/4000000/icon

## 当前范围与后续

当前接入了地图、角色和三种怪物的原版客户端渲染。地图尺寸会在图片加载后同步到游戏世界；后续需要按实际地图渲染校准地面高度、怪物刷新点和角色碰撞位置，再补上纸娃娃装备层、技能特效、地面瓦片和掉落物。

资源服务说明其素材来自游戏客户端，相关游戏图像及角色资产归 Nexon 所有。该接入用于原型验证；正式商业发布前仍需按发布平台及权利方要求确认素材使用许可。
