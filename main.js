import * as THREE from "three";

// 星芽島日記：島嶼與完整室內場景
const $ = s => document.querySelector(s);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bd6e8);
scene.fog = new THREE.Fog(0x9bd6e8, 30, 100);

const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 180);
const renderer = new THREE.WebGLRenderer({ antialias: true });

renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

$("#game").appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xfff4e8, 0x71865c, 2));

const sun = new THREE.DirectionalLight(0xffedc5, 2.1);
sun.position.set(-18, 30, 14);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);

const mat = (c, r=.88) =>
  new THREE.MeshStandardMaterial({ color:c, roughness:r });

const M = {
  grass:mat(0x83bd72),
  path:mat(0xe8d5a0),
  wood:mat(0x9b6848),
  wall:mat(0xffe5bd),
  roof:mat(0xc96e58),
  leaf:mat(0x4f985e),
  leaf2:mat(0x70b96a),
  white:mat(0xffffff),
  dark:mat(0x382b35),
  flower:mat(0xe98cb4),
  gold:mat(0xf3c96c)
};

function box(parent,x,y,z,w,h,d,material) {
  const o = new THREE.Mesh(
    new THREE.BoxGeometry(w,h,d),
    material
  );
  o.position.set(x,y,z);
  o.castShadow = true;
  o.receiveShadow = true;
  parent.add(o);
  return o;
}

function ball(parent,x,y,z,r,material,scale=[1,1,1]) {
  const o = new THREE.Mesh(
    new THREE.SphereGeometry(r,20,16),
    material
  );
  o.position.set(x,y,z);
  o.scale.set(...scale);
  o.castShadow = true;
  parent.add(o);
  return o;
}

function cylinder(parent,x,y,z,rt,rb,h,material,n=12) {
  const o = new THREE.Mesh(
    new THREE.CylinderGeometry(rt,rb,h,n),
    material
  );
  o.position.set(x,y,z);
  o.castShadow = true;
  parent.add(o);
  return o;
}

// ==========================================
// 室外島嶼
// ==========================================

const island = new THREE.Group();
scene.add(island);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(120,120),
  M.grass
);
ground.rotation.x = -Math.PI/2;
ground.receiveShadow = true;
island.add(ground);

const road = new THREE.Mesh(
  new THREE.PlaneGeometry(7,48),
  M.path
);
road.rotation.x = -Math.PI/2;
road.position.set(0,.02,1);
island.add(road);

const crossRoad = new THREE.Mesh(
  new THREE.PlaneGeometry(35,5),
  M.path
);
crossRoad.rotation.x = -Math.PI/2;
crossRoad.position.set(0,.025,-7);
island.add(crossRoad);

const pond = new THREE.Mesh(
  new THREE.CircleGeometry(7,48),
  mat(0x53b8cf,.25)
);
pond.rotation.x = -Math.PI/2;
pond.position.set(-12,.04,-8);
pond.scale.set(1.3,1,.8);
island.add(pond);

function tree(x,z,s=1) {
  const g = new THREE.Group();
  g.position.set(x,0,z);
  island.add(g);

  cylinder(g,0,.85*s,0,.27*s,.18*s,1.7*s,M.wood,8);

  ball(g,0,2*s,0,1.05*s,M.leaf);
  ball(g,-.55*s,2.15*s,.1*s,.68*s,M.leaf2);
  ball(g,.55*s,2.2*s,-.08*s,.68*s,M.leaf2);
}

for(let i=0;i<38;i++) {
  let x=(Math.random()-.5)*82;
  let z=(Math.random()-.5)*76;

  if(
    Math.abs(x)>5 &&
    Math.abs(z)>7 &&
    Math.hypot(x+12,z+8)>10
  ) {
    tree(x,z,.7+Math.random()*.55);
  }
}

// ==========================================
// 房屋外觀
// ==========================================

function makeHouse(x,z,s=1) {
  const g = new THREE.Group();
  g.position.set(x,0,z);
  g.scale.setScalar(s);
  island.add(g);

  const W=5,D=4,H=3.8,dw=1.35,fz=D/2;
  const side=(W-dw)/2;

  box(g,-W/2+.12,H/2,0,.24,H,D,M.wall);
  box(g,W/2-.12,H/2,0,.24,H,D,M.wall);
  box(g,0,H/2,-D/2+.12,W,H,.24,M.wall);

  box(g,-dw/2-side/2,H/2,fz,side,H,.24,M.wall);
  box(g,dw/2+side/2,H/2,fz,side,H,.24,M.wall);
  box(g,0,3.35,fz,dw,.9,.24,M.wall);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(3.8,1.8,4),
    M.roof
  );

  roof.position.y=4.35;
  roof.rotation.y=Math.PI/4;
  roof.castShadow=true;
  g.add(roof);

  box(g,-dw/2-.07,1.5,fz-.04,.12,3,.16,M.wood);
  box(g,dw/2+.07,1.5,fz-.04,.12,3,.16,M.wood);
  box(g,0,3,fz-.04,dw+.26,.12,.16,M.wood);

  box(g,-1.65,1.9,fz+.14,.82,.9,.08,mat(0x8fd1e0));
  box(g,1.65,1.9,fz+.14,.82,.9,.08,mat(0x8fd1e0));

  return g;
}

makeHouse(0,-12,1.15);
makeHouse(15,-8,.8);

// 花朵
for(let i=0;i<32;i++) {
  const x=(Math.random()-.5)*34;
  const z=(Math.random()-.5)*30;

  if(Math.abs(x)<4 && Math.abs(z)<5) continue;

  const g=new THREE.Group();
  g.position.set(x,0,z);
  island.add(g);

  cylinder(g,0,.18,0,.035,.025,.35,M.leaf,6);
  ball(g,0,.4,0,.16,M.flower,[1,.65,1]);
}

// ==========================================
// 動漫風主角
// ==========================================

let avatar;

let avatarConfig={
  name:"星芽",
  hair:"#49332e",
  eyes:"#4b91b5",
  skin:"#f2c6a5",
  cloth:"#e98cae",
  style:"long"
};

function makeAvatar() {
  if(avatar) scene.remove(avatar);

  avatar=new THREE.Group();
  scene.add(avatar);

  const skin=mat(avatarConfig.skin);
  const hair=mat(avatarConfig.hair);
  const cloth=mat(avatarConfig.cloth);
  const eye=mat(avatarConfig.eyes,.25);
  const shoe=mat(0x493d55);
  const sock=mat(0xfff0e9);

  const white=new THREE.MeshBasicMaterial({
    color:0xffffff
  });

  const blush=new THREE.MeshBasicMaterial({
    color:0xf29a9e
  });

  function limb(x,y,z,r,len,m,rz=0) {
    const o=new THREE.Mesh(
      new THREE.CapsuleGeometry(r,len,5,10),
      m
    );

    o.position.set(x,y,z);
    o.rotation.z=rz;
    o.castShadow=true;
    avatar.add(o);
  }

  // 長腿
  limb(-.19,.92,0,.14,.88,skin);
  limb(.19,.92,0,.14,.88,skin);

  // 襪子
  limb(-.19,.34,.015,.145,.28,sock);
  limb(.19,.34,.015,.145,.28,sock);

  // 鞋子
  ball(avatar,-.19,.13,.12,.19,shoe,[1.2,.62,1.55]);
  ball(avatar,.19,.13,.12,.19,shoe,[1.2,.62,1.55]);

  // 百褶裙
  const skirt=new THREE.Mesh(
    new THREE.CylinderGeometry(.31,.55,.62,12),
    cloth
  );

  skirt.position.y=1.73;
  skirt.castShadow=true;
  avatar.add(skirt);

  // 上衣
  limb(0,2.35,0,.34,.68,cloth);
  cylinder(avatar,0,2.83,0,.12,.105,.22,skin);

  // 臉部
  ball(avatar,0,3.48,0,.52,skin,[.86,1.02,.82]);

  ball(avatar,-.445,3.42,.015,.12,skin,[.55,1,.7]);
  ball(avatar,.445,3.42,.015,.12,skin,[.55,1,.7]);

  // 腮紅
  ball(avatar,-.29,3.28,.405,.095,blush,[1.25,.55,.25]);
  ball(avatar,.29,3.28,.405,.095,blush,[1.25,.55,.25]);

  // 動漫大眼睛
  for(const side of [-1,1]) {
    ball(avatar,side*.19,3.49,.425,.145,white,[.86,1.2,.48]);
    ball(avatar,side*.19,3.48,.475,.105,eye,[.86,1.12,.45]);
    ball(avatar,side*.19,3.475,.515,.055,M.dark,[.85,1.1,.4]);
    ball(avatar,side*.19-.025,3.535,.54,.034,white,[1,1,.45]);

    box(avatar,side*.19,3.69,.405,.19,.035,.035,hair);
  }

  // 鼻子與微笑
  ball(avatar,0,3.31,.49,.025,mat(0xe9a99a));

  const smile=new THREE.Mesh(
    new THREE.TorusGeometry(.065,.014,6,18,Math.PI),
    mat(0x9b5554)
  );

  smile.position.set(0,3.19,.47);
  smile.rotation.z=Math.PI;
  avatar.add(smile);

  // 後層頭髮
  ball(avatar,0,3.72,-.12,.57,hair,[1,.72,.94]);
  ball(avatar,0,3.22,-.31,.43,hair,[1.05,1.25,.72]);

  // 髮型
  if(avatarConfig.style==="long") {
    ball(avatar,-.46,2.92,-.16,.22,hair,[.9,2.3,.8]);
    ball(avatar,.46,2.92,-.16,.22,hair,[.9,2.3,.8]);

  } else if(avatarConfig.style==="twin") {
    ball(avatar,-.61,3.57,-.04,.23,hair,[.9,1.55,.9]);
    ball(avatar,.61,3.57,-.04,.23,hair,[.9,1.55,.9]);
    ball(avatar,-.68,3.05,-.12,.16,hair,[.8,1.5,.8]);
    ball(avatar,.68,3.05,-.12,.16,hair,[.8,1.5,.8]);

  } else {
    ball(avatar,0,3.48,-.3,.5,hair,[1,.8,.8]);
  }

  // 分層瀏海
  ball(avatar,-.29,3.77,.31,.27,hair,[1.05,.58,.58]);
  ball(avatar,0,3.82,.34,.28,hair,[1.05,.55,.58]);
  ball(avatar,.29,3.77,.31,.27,hair,[1.05,.58,.58]);

  // 手臂
  limb(-.43,2.35,0,.12,.55,skin,-.12);
  limb(.43,2.35,0,.12,.55,skin,.12);

  ball(avatar,-.48,2.62,0,.16,cloth,[1,.72,1]);
  ball(avatar,.48,2.62,0,.16,cloth,[1,.72,1]);

  // 胸前蝴蝶結
  const ribbon=mat(0xffd7e6);

  ball(avatar,-.09,2.57,.31,.1,ribbon,[1.4,.65,.35]);
  ball(avatar,.09,2.57,.31,.1,ribbon,[1.4,.65,.35]);
  ball(avatar,0,2.57,.34,.055,mat(0xffb4cf));

  // 髮飾
  ball(avatar,.39,3.91,.12,.105,mat(0xffd66e),[1,.75,.35]);
}

makeAvatar();

// ==========================================
// NPC
// ==========================================

const npcData=[
  {id:"1",name:"小鹿米米",x:-7,z:1,color:0xe5a178},
  {id:"2",name:"熊熊阿木",x:8,z:-2,color:0xa77a58},
  {id:"3",name:"兔兔露露",x:5,z:10,color:0xe6a8c0}
];

const npcs=[];

function makeNPC(n) {
  const g=new THREE.Group();
  g.position.set(n.x,0,n.z);
  island.add(g);

  ball(g,0,1,0,.48,mat(n.color),[.9,1,.75]);
  ball(g,0,2,0,.67,mat(n.color),[.9,1,.78]);

  ball(g,-.35,2.58,0,.2,mat(n.color),[.65,1.7,.6]);
  ball(g,.35,2.58,0,.2,mat(n.color),[.65,1.7,.6]);

  ball(g,-.24,2.08,.57,.09,M.white);
  ball(g,.24,2.08,.57,.09,M.white);

  ball(g,-.24,2.08,.61,.045,M.dark);
  ball(g,.24,2.08,.61,.045,M.dark);

  npcs.push(g);
}

npcData.forEach(makeNPC);

// ==========================================
// 完整室內場景
// ==========================================

const room=new THREE.Group();
scene.add(room);
room.visible=false;

const furniture=[];

function makeFurniture(type,x,y,z,color) {
  const g=new THREE.Group();
  g.position.set(x,y,z);

  const c=mat(color);

  if(type==="沙發") {
    box(g,0,.35,0,2.2,.65,.9,c);
    box(g,0,.85,-.35,2.2,.65,.25,c);

  } else if(type==="桌子") {
    box(g,0,.65,0,1.7,.18,1.1,c);

    for(const sx of [-.7,.7])
      for(const sz of [-.4,.4])
        box(g,sx,.3,sz,.12,.6,.12,M.wood);

  } else {
    box(g,0,.35,0,2.2,.45,1.5,c);
    box(g,0,.68,-.55,2.2,.35,.35,M.white);
  }

  room.add(g);
  furniture.push(g);
  return g;
}

function buildRoom() {
  room.add(new THREE.AmbientLight(0xffe9ce,.8));

  const lamp=new THREE.PointLight(0xffdfad,2.4,26);
  lamp.position.set(0,4.5,0);
  room.add(lamp);

  // 地板
  box(room,0,-.14,0,14,.28,12,mat(0xc99b70));

  // 四周牆壁
  const w=mat(0xffe8d0);

  box(room,0,2.35,-5.9,14,4.7,.28,w);
  box(room,-6.9,2.35,0,.28,4.7,12,w);
  box(room,6.9,2.35,0,.28,4.7,12,w);

  // 正面保留入口
  box(room,-4.8,2.35,5.9,4.2,4.7,.28,w);
  box(room,4.8,2.35,5.9,4.2,4.7,.28,w);
  box(room,0,4.55,5.9,5.4,.3,.28,w);

  // 天花板
  box(room,0,4.95,0,14,.22,12,mat(0xf7dfbd));

  // 窗戶
  box(room,-3.9,2.35,-5.72,2,1.45,.08,mat(0x9ed9e7));
  box(room,-3.9,2.35,-5.61,2.1,.09,.1,mat(0xb87958));
  box(room,-3.9,2.35,-5.61,.09,1.55,.1,mat(0xb87958));

  // 地毯
  const rug=new THREE.Mesh(
    new THREE.BoxGeometry(4.2,.035,3),
    mat(0xd98fa4)
  );

  rug.position.set(-.2,.025,.3);
  room.add(rug);

  // 沙發、桌子、床
  makeFurniture("沙發",-3,.3,-1,0x78a9bd);
  makeFurniture("桌子",0,.3,0,0x9b6848);
  makeFurniture("床",3.6,.3,-2.7,0xe9a7b7);

  // 書櫃
  box(room,5.55,1.15,1.2,1,2.3,.55,mat(0x986044));

  for(let y=.55;y<2.2;y+=.55)
    box(room,5.55,y,.9,.94,.07,.58,mat(0xb47a50));

  for(let i=0;i<6;i++)
    box(
      room,
      5.2+(i%3)*.3,
      .8+Math.floor(i/3)*.85,
      .82,
      .18,.42,.18,
      mat([0xe78f9b,0x8bb7d4,0xe7c46e,0x91b887,0xb49bd4,0xe6a77b][i])
    );

  // 盆栽
  cylinder(room,-5.1,.2,3.7,.22,.16,.35,mat(0xd58b70));
  ball(room,-5.1,.75,3.7,.48,M.leaf,[.8,1.2,.8]);
  ball(room,-5.35,.9,3.55,.28,M.leaf2);
  ball(room,-4.85,.88,3.85,.28,M.leaf2);

  // 牆上裝飾畫
  box(room,1.7,2.5,-5.68,1.25,.9,.1,mat(0xb87958));
  box(room,1.7,2.5,-5.61,1.05,.7,.04,mat(0xf7c9d7));
  ball(room,1.7,2.5,-5.55,.22,M.flower,[1.2,1.2,.2]);
}

buildRoom();

// ==========================================
// 採集物
// ==========================================

const pickups=[];

[
  ["魚",-10,3,0x6dc5d4],
  ["昆蟲",11,4,0xf2c76d],
  ["化石",-8,11,0xe8d9c1],
  ["木材",12,11,0x9a6848],
  ["貝殼",-15,4,0xf2e2cf]
].forEach(([label,x,z,c])=>{
  const g=new THREE.Group();
  g.position.set(x,.5,z);
  island.add(g);

  ball(g,0,0,0,.35,mat(c));

  const ring=new THREE.Mesh(
    new THREE.TorusGeometry(.5,.04,8,24),
    M.gold
  );

  ring.rotation.x=Math.PI/2;
  ring.position.y=-.25;
  g.add(ring);

  pickups.push({
    label,x,z,mesh:g,taken:false
  });
});

// ==========================================
// 玩家、碰撞與進出房屋
// ==========================================

const player={
  position:new THREE.Vector3(0,0,5)
};

avatar.position.copy(player.position);

let inside=false;
let furnitureMode=false;
let yaw=0;
let zoom=7;
let walkTime=0;

function blockedByHouse(x,z) {
  const r=.42;

  for(const h of [
    {x:0,z:-12,s:1.15},
    {x:15,z:-8,s:.8}
  ]) {
    const hw=2.5*h.s;
    const hd=2*h.s;
    const dx=x-h.x;
    const dz=z-h.z;

    if(
      Math.abs(dx)<hw-r &&
      Math.abs(dz)<hd-r
    ) return true;

    if(
      Math.abs(dx)>hw-r &&
      Math.abs(dx)<hw+r &&
      Math.abs(dz)<hd-r
    ) return true;

    if(Math.abs(dz+hd)<r && Math.abs(dx)<hw)
      return true;

    if(
      Math.abs(dz-hd)<r &&
      Math.abs(dx)<hw &&
      Math.abs(dx)>.8*h.s
    ) return true;
  }

  return false;
}

// 進入／離開房子
function enterHouse() {
  inside=!inside;

  if(inside) {
    island.visible=false;
    room.visible=true;

    player.position.set(0,0,3.7);

    yaw=0;
    zoom=5;

    scene.background=new THREE.Color(0xf4d9b5);
    scene.fog=new THREE.Fog(0xf4d9b5,18,42);

    toast("歡迎回家！現在已進入完整室內場景。");

  } else {
    room.visible=false;
    island.visible=true;

    player.position.set(0,0,-7.8);

    zoom=7;

    scene.background=new THREE.Color(0x9bd6e8);
    scene.fog=new THREE.Fog(0x9bd6e8,30,100);

    toast("已離開房子，回到星芽島！");
  }

  avatar.position.copy(player.position);

  $("#houseBtn").textContent=
    inside ? "離開房子" : "進入房子";
}

// ==========================================
// 題庫
// ==========================================

let questions=[
{id:"Q1",npc:"1",question:"植物利用陽光製造養分的過程稱為？",a:"光合作用",b:"蒸發",c:"凝結",d:"呼吸作用",answer:"A",hint:"植物葉片會吸收陽光。",explain:"光合作用利用陽光、水和二氧化碳製造養分。"},
{id:"Q2",npc:"1",question:"食物鏈中通常誰是生產者？",a:"老虎",b:"綠色植物",c:"兔子",d:"細菌",answer:"B",hint:"誰能自己製造養分？",explain:"綠色植物能行光合作用，是生產者。"},
{id:"Q3",npc:"1",question:"蝴蝶和花之間常見的互動是？",a:"競爭陽光",b:"蝴蝶幫花傳粉",c:"花吃掉蝴蝶",d:"彼此無關",answer:"B",hint:"蝴蝶會在花朵間吸食花蜜。",explain:"蝴蝶訪花時可能幫助植物傳粉。"},
{id:"Q4",npc:"2",question:"哪個行為有助減少海洋塑膠污染？",a:"垃圾丟海裡",b:"多用一次性塑膠",c:"自備環保餐具",d:"焚燒塑膠",answer:"C",hint:"減少一次性用品。",explain:"自備餐具可減少塑膠垃圾。"},
{id:"Q5",npc:"2",question:"食物鏈中的能量最初主要來自哪裡？",a:"月亮",b:"太陽",c:"土壤",d:"岩石",answer:"B",hint:"白天提供光和熱。",explain:"太陽是多數生態系能量的主要來源。"},
{id:"Q6",npc:"2",question:"哪一種能源屬於再生能源？",a:"煤炭",b:"石油",c:"天然氣",d:"太陽能",answer:"D",hint:"晴天時能看見它的光。",explain:"太陽能屬於再生能源。"},
{id:"Q7",npc:"3",question:"落葉分解後能幫助什麼？",a:"土壤增加養分",b:"河流變鹹",c:"阻止植物生長",d:"製造塑膠",answer:"A",hint:"落葉會慢慢變成腐植質。",explain:"分解者讓養分回到土壤。"},
{id:"Q8",npc:"3",question:"哪種行為最節約水資源？",a:"刷牙一直開水",b:"洗澡超過一小時",c:"洗菜水澆花",d:"水龍頭開最大",answer:"C",hint:"哪些水可以再利用？",explain:"適當回收洗菜水可減少用水浪費。"},
{id:"Q9",npc:"3",question:"生物多樣性代表什麼？",a:"生物種類的豐富程度",b:"只有動物數量",c:"只有森林面積",d:"天氣變化次數",answer:"A",hint:"想想不同種類的生物。",explain:"生物多樣性包含生態系、物種及基因多樣性。"},
{id:"Q10",npc:"3",question:"發現野生幼鳥掉地上，較適當做法？",a:"帶回家養",b:"餵人類零食",c:"遠距觀察並聯絡專業單位",d:"大聲驅趕",answer:"C",hint:"避免任意碰觸或餵食。",explain:"遠距觀察並聯絡野生動物救援單位較安全。"}
];

let asked={};
let score=0;
let coins=20;
let debt=120;
let correct=0;
let wrong=0;
let answered=0;
let activeQuestion=null;

function toast(t) {
  const el=$("#toast");
  if(!el)return;

  el.textContent=t;
  el.classList.add("show");

  clearTimeout(toast.timer);

  toast.timer=setTimeout(
    ()=>el.classList.remove("show"),
    2200
  );
}

function updateStats() {
  if($("#coins"))$("#coins").textContent=`🪙 ${coins}`;
  if($("#debt"))$("#debt").textContent=`🏡 房貸 ${debt}`;
  if($("#score"))$("#score").textContent=`⭐ ${score}`;
}

function closeModal() {
  $("#modal")?.classList.add("hidden");
}

function modal(title,html) {
  $("#panel").innerHTML=`
    <h2>${title}</h2>
    ${html}
    <div class="actions">
      <button id="modalClose">知道了</button>
    </div>
  `;

  $("#modal").classList.remove("hidden");
  $("#modalClose").onclick=closeModal;
}

function beep(good) {
  try {
    const c=new AudioContext();
    const o=c.createOscillator();
    const g=c.createGain();

    o.frequency.value=good?850:190;
    o.connect(g);
    g.connect(c.destination);
    g.gain.value=.06;

    o.start();
    o.stop(c.currentTime+.15);
  } catch(e) {}
}

function answer(q,a) {
  if(a===q.answer) {
    score+=10;
    coins+=8;
    correct++;

    modal(
      "🎉 答對了！",
      `<p>獲得 10 分及 8 枚星幣。</p><p>${q.explain}</p>`
    );

    beep(true);

  } else {
    wrong++;
    coins=Math.max(0,coins-2);

    modal(
      "💦 再接再厲！",
      `<p>正確答案：${q.answer}。扣除 2 枚星幣。</p><p>${q.explain}</p>`
    );

    beep(false);
  }

  answered++;
  updateStats();

  if(answered>=6) {
    setTimeout(
      ()=>modal(
        correct>=4?"🌟 島嶼守護小達人！":"🌱 繼續加油！",
        `<p>答對 ${correct} 題、答錯 ${wrong} 題。繼續探索島嶼吧！</p>`
      ),
      250
    );
  }
}

function askQuestion(q,n) {
  activeQuestion=q;

  $("#panel").innerHTML=`
    <h2>${n.name} 想考考你！</h2>
    <p>${q.question}</p>
    <div class="answers">
      ${["A","B","C","D"].map(k=>
        `<button data-answer="${k}">${k}. ${q[k.toLowerCase()]}</button>`
      ).join("")}
    </div>
  `;

  $("#modal").classList.remove("hidden");

  $("#panel").querySelectorAll("[data-answer]").forEach(
    b=>b.onclick=()=>answer(q,b.dataset.answer)
  );
}

function hint() {
  if(activeQuestion) {
    modal("🦉 咕咕的提示",`<p>${activeQuestion.hint}</p>`);
  } else {
    modal(
      "🦉 提示精靈咕咕",
      "<p>靠近島民按 E 對話；靠近資源按 E 採集。按房屋按鈕可以進入或離開家。</p>"
    );
  }
}

function interact() {
  if(inside) {
    enterHouse();
    return;
  }

  let n=null;
  let best=3.2;

  npcData.forEach(v=>{
    const d=Math.hypot(
      player.position.x-v.x,
      player.position.z-v.z
    );

    if(d<best) {
      best=d;
      n=v;
    }
  });

  if(n) {
    const pool=questions.filter(
      q=>q.npc===n.id&&!asked[q.id]
    );

    if(!pool.length) {
      modal(
        n.name,
        "<p>今天的題目都挑戰過了！謝謝你陪我聊天。</p>"
      );
      return;
    }

    const q=pool[Math.floor(Math.random()*pool.length)];
    asked[q.id]=true;
    askQuestion(q,n);
    return;
  }

  const item=pickups.find(
    p=>!p.taken&&
    Math.hypot(
      player.position.x-p.x,
      player.position.z-p.z
    )<2.2
  );

  if(item) {
    item.taken=true;
    coins+=5;
    score+=2;
    item.mesh.visible=false;
    updateStats();

    toast(`採集到${item.label}！+5 星幣`);
    return;
  }

  toast("再靠近居民或資源一點，就能互動。");
}

function repay() {
  if(debt<=0) {
    modal("🏡 房貸還清！","<p>恭喜你，這間房子完全屬於你了！</p>");
    return;
  }

  if(coins<10) {
    toast("星幣不足：需要 10 枚星幣還款。");
    return;
  }

  coins-=10;
  debt=Math.max(0,debt-10);
  updateStats();
  toast("已償還 10 點房貸！");
}

function toggleFurniture() {
  if(!inside) {
    toast("請先進入自己的房子，再使用家具模式。");
    return;
  }

  furnitureMode=!furnitureMode;

  toast(
    furnitureMode?
    "家具模式：點畫面可輪流移動家具。":
    "已離開家具模式。"
  );
}

// ==========================================
// 按鈕與角色外觀設定
// ==========================================

$("#talkBtn").onclick=interact;
$("#hintBtn").onclick=hint;
$("#houseBtn").onclick=enterHouse;
$("#decorateBtn").onclick=toggleFurniture;
$("#repayBtn").onclick=repay;

$("#customBtn").onclick=()=>
  $("#customPanel").classList.remove("hidden");

$("#saveAvatar").onclick=()=>{
  avatarConfig={
    name:$("#avatarName").value||"星芽",
    hair:$("#hairColor").value,
    eyes:$("#eyeColor").value,
    skin:$("#skinColor").value,
    cloth:$("#clothColor").value,
    style:$("#hairStyle").value
  };

  makeAvatar();
  avatar.position.copy(player.position);

  $("#customPanel").classList.add("hidden");
  toast("動漫角色造型已更新！");
};

document.querySelectorAll(".closeModal").forEach(
  b=>b.onclick=()=>$("#customPanel").classList.add("hidden")
);

// ==========================================
// 鍵盤、滑鼠與手機方向鍵
// ==========================================

const keys={};
let dragging=false;
let lastX=0;

addEventListener("keydown",e=>{
  keys[e.key.toLowerCase()]=true;

  if(e.key.toLowerCase()==="e")interact();
  if(e.key.toLowerCase()==="h")hint();
  if(e.key==="Escape")closeModal();
});

addEventListener("keyup",e=>
  keys[e.key.toLowerCase()]=false
);

renderer.domElement.addEventListener("pointerdown",e=>{
  dragging=true;
  lastX=e.clientX;
  renderer.domElement.setPointerCapture(e.pointerId);
});

renderer.domElement.addEventListener("pointerup",()=>dragging=false);

renderer.domElement.addEventListener("pointermove",e=>{
  if(dragging) {
    yaw-=(e.clientX-lastX)*.006;
    lastX=e.clientX;
  }
});

renderer.domElement.addEventListener("wheel",e=>
  zoom=THREE.MathUtils.clamp(
    zoom+e.deltaY*.008,
    inside?3.5:4,
    inside?7:11
  )
);

document.querySelectorAll("[data-key]").forEach(b=>{
  const k=b.dataset.key;

  b.addEventListener("pointerdown",()=>keys[k]=true);

  ["pointerup","pointerleave","pointercancel"].forEach(
    ev=>b.addEventListener(ev,()=>keys[k]=false)
  );
});

let furnitureIndex=0;

renderer.domElement.addEventListener("click",()=>{
  if(inside&&furnitureMode&&furniture.length) {
    const f=furniture[furnitureIndex++%furniture.length];

    f.position.x=THREE.MathUtils.clamp(
      f.position.x+1,-4.5,4.5
    );

    f.position.z=THREE.MathUtils.clamp(
      f.position.z+.5,-3.5,3.5
    );

    toast("家具位置已調整！");
  }
});

// ==========================================
// 時間、日夜與主迴圈
// ==========================================

function updateClock() {
  const d=new Date();

  if($("#clock")) {
    $("#clock").textContent="🕒 "+
      d.toLocaleTimeString("zh-TW",{
        hour:"2-digit",
        minute:"2-digit"
      });
  }

  const day=d.getHours()>=6&&d.getHours()<18;

  if(!inside) {
    scene.background.set(day?0x9bd6e8:0x263d60);
    scene.fog.color.copy(scene.background);
  }

  sun.intensity=day?2.1:.35;

  const seasons=[
    "冬","冬","春","春",
    "夏","夏","夏","秋",
    "秋","秋","冬","冬"
  ];

  if($("#weatherLabel")) {
    $("#weatherLabel").textContent=
      day?
      "☀️ "+seasons[d.getMonth()]+"季":
      "🌙 星芽島夜晚";
  }
}

const gameClock=new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt=Math.min(gameClock.getDelta(),.05);

  const paused=
    !$("#modal").classList.contains("hidden")||
    !$("#customPanel").classList.contains("hidden");

  if(!paused) {
    let f=0,s=0;

    if(keys.w||keys.arrowup)f++;
    if(keys.s||keys.arrowdown)f--;
    if(keys.a||keys.arrowleft)s--;
    if(keys.d||keys.arrowright)s++;

    if(f||s) {
      const dir=new THREE.Vector3(s,0,-f)
        .normalize()
        .applyAxisAngle(new THREE.Vector3(0,1,0),yaw);

      const nx=inside?
        THREE.MathUtils.clamp(player.position.x+dir.x*dt*5,-5.8,5.8):
        THREE.MathUtils.clamp(player.position.x+dir.x*dt*5,-24,24);

      const nz=inside?
        THREE.MathUtils.clamp(player.position.z+dir.z*dt*5,-4.8,4.8):
        THREE.MathUtils.clamp(player.position.z+dir.z*dt*5,-22,22);

      if(inside||!blockedByHouse(nx,player.position.z))
        player.position.x=nx;

      if(inside||!blockedByHouse(player.position.x,nz))
        player.position.z=nz;

      avatar.rotation.y=Math.atan2(dir.x,dir.z);

      walkTime+=dt*10;
      avatar.position.y=Math.abs(Math.sin(walkTime))*.045;

    } else {
      avatar.position.y=0;
    }

    avatar.position.x=player.position.x;
    avatar.position.z=player.position.z;
  }

  npcs.forEach((n,i)=>{
    if(!inside)
      n.position.y=.04+
        Math.sin(performance.now()*.0015+i)*.035;
  });

  const offset=new THREE.Vector3(
    Math.sin(yaw)*zoom,
    inside?2.8:4.1,
    Math.cos(yaw)*zoom
  );

  const target=player.position.clone().add(
    new THREE.Vector3(0,inside?2:1.35,0)
  );

  camera.position.lerp(
    target.clone().add(offset),
    .12
  );

  camera.lookAt(
    target.clone().add(
      new THREE.Vector3(0,.1,inside?-.8:-2)
    )
  );

  updateClock();
  renderer.render(scene,camera);
}

animate();

addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});