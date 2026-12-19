function makeTexture(drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  drawFn(c.getContext('2d'));
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

const texTile = makeTexture(ctx => {
  ctx.fillStyle = '#f1f5f9'; ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 0, 128, 128); ctx.fillRect(128, 128, 128, 128);
}, 8, 8);

const texWood = makeTexture(ctx => {
  ctx.fillStyle = '#78350f'; ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#92400e';
  for (let i = 0; i < 256; i += 16) ctx.fillRect(0, i, 256, 6);
}, 2, 2);

const texBrick = makeTexture(ctx => {
  ctx.fillStyle = '#991b1b'; ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#fca5a5'; ctx.lineWidth = 4;
  for (let y = 0; y < 256; y += 32) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
    const offset = (y / 32) % 2 === 0 ? 0 : 32;
    for (let x = offset; x < 256; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 32); ctx.stroke();
    }
  }
}, 2, 2);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x7dd3fc);
scene.fog = new THREE.Fog(0x7dd3fc, 15, 65);

const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 100);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xffffff, 0.65));
const dirLight = new THREE.DirectionalLight(0xfffbeb, 0.85);
dirLight.position.set(10, 18, 10);
dirLight.castShadow = true;
scene.add(dirLight);

const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.2, 10), new THREE.MeshStandardMaterial({ map: texTile }));
floor.receiveShadow = true;
scene.add(floor);

const wallMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7 });
const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 4, 0.3), wallMat); backWall.position.set(0, 2, -5); scene.add(backWall);
const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4, 10), wallMat); leftWall.position.set(-5, 2, 0); scene.add(leftWall);
const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4, 10), wallMat); rightWall.position.set(5, 2, 0); scene.add(rightWall);
const roof = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.3, 10.6), new THREE.MeshStandardMaterial({ color: 0xdc2626 })); roof.position.set(0, 4.1, 0); scene.add(roof);

const road = new THREE.Mesh(new THREE.PlaneGeometry(80, 30), new THREE.MeshStandardMaterial({ color: 0x334155 }));
road.rotation.x = -Math.PI / 2; road.position.set(0, -0.05, 20); scene.add(road);

const custHouse = new THREE.Mesh(new THREE.BoxGeometry(8, 5, 7), new THREE.MeshStandardMaterial({ color: 0x10b981 }));
custHouse.position.set(0, 2.5, 24); scene.add(custHouse);

const prepCounter = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.95, 1.5), new THREE.MeshStandardMaterial({ map: texWood }));
prepCounter.position.set(-0.2, 0.475, -2.5);
prepCounter.castShadow = true; prepCounter.receiveShadow = true;
scene.add(prepCounter);

const binConfigs = [
  { id: 'bin_dough', label: 'Ambil Adonan Pizza', x: -2.4, color: 0xfef08a },
  { id: 'bin_sauce', label: 'Ambil Saus Tomat', x: -1.6, color: 0xdc2626 },
  { id: 'bin_cheese', label: 'Ambil Keju Mozzarella', x: -0.8, color: 0xfef9c3 },
  { id: 'bin_pepperoni', label: 'Ambil Pepperoni', x: 0.0, color: 0x991b1b },
  { id: 'bin_jamur', label: 'Ambil Jamur', x: 0.8, color: 0x78350f },
  { id: 'bin_box', label: 'Ambil Kardus Delivery', x: 1.8, color: 0xd97706 }
];

const interactiveMeshes = [];
binConfigs.forEach(b => {
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.16, 0.55), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.2 }));
  tray.position.set(b.x, 1.03, -2.85);
  tray.userData = { id: b.id, label: b.label };
  scene.add(tray);
  interactiveMeshes.push(tray);

  const fill = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.1, 0.45), new THREE.MeshStandardMaterial({ color: b.color }));
  fill.position.set(b.x, 1.08, -2.85);
  scene.add(fill);
});

const board = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 24), new THREE.MeshStandardMaterial({ color: 0xd97706 }));
board.position.set(-0.4, 0.97, -2.05);
board.userData = { id: 'prep_board', label: 'Meja Rakit Pizza' };
scene.add(board);
interactiveMeshes.push(board);

const pizzaGroup = new THREE.Group();
pizzaGroup.position.set(-0.4, 1.01, -2.05);
const crustMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.04, 24), new THREE.MeshStandardMaterial({ color: 0xfde68a }));
const sauceMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.045, 24), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
const cheeseMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.05, 24), new THREE.MeshStandardMaterial({ color: 0xfef08a }));
crustMesh.visible = sauceMesh.visible = cheeseMesh.visible = false;
pizzaGroup.add(crustMesh, sauceMesh, cheeseMesh);
const topsGroup = new THREE.Group();
pizzaGroup.add(topsGroup);
scene.add(pizzaGroup);

const ovenMesh = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.2, 2.2), new THREE.MeshStandardMaterial({ map: texBrick }));
ovenMesh.position.set(3.8, 1.1, -2.0);
ovenMesh.userData = { id: 'oven', label: 'Oven Pemanggang Pizza' };
scene.add(ovenMesh);
interactiveMeshes.push(ovenMesh);

const ovenDoor = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.7, 1.2), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
ovenDoor.position.set(2.88, 1.1, -2.0);
scene.add(ovenDoor);

const pcDesk = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.95, 1.6), new THREE.MeshStandardMaterial({ map: texWood }));
pcDesk.position.set(-4.0, 0.475, 0.5); scene.add(pcDesk);
const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 0.75), new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1 }));
monitor.position.set(-4.0, 1.25, 0.5);
monitor.userData = { id: 'pc', label: 'Buka Komputer (Belanja Bahan & Dekorasi)' };
scene.add(monitor);
interactiveMeshes.push(monitor);

const counterMesh = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.0, 0.9), new THREE.MeshStandardMaterial({ map: texWood }));
counterMesh.position.set(-1.5, 0.5, 3.2);
counterMesh.userData = { id: 'counter', label: 'Serahkan ke Pelanggan Kasir' };
scene.add(counterMesh);
interactiveMeshes.push(counterMesh);

const deliveryDoor = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.6, 0.4), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
deliveryDoor.position.set(0, 1.3, 20.3);
deliveryDoor.userData = { id: 'house_door', label: 'Antar Pizza ke Rumah Pelanggan' };
scene.add(deliveryDoor);
interactiveMeshes.push(deliveryDoor);

let money = 120;
let hand = null;
let stock = { dough: 6, sauce: 6, cheese: 6, pepperoni: 10, jamur: 10, box: 5 };
let pizza = { dough: false, sauce: false, cheese: false, top: null, count: 0, baked: false };
let oven = { active: false, time: 0, done: false, top: null, count: 0 };
let order = null;

const decors = [
  { id: 'plant', name: 'Pot Tanaman Sudut 3D', price: 35, tip: 10, owned: false, spawn: () => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.25, 0.5), new THREE.MeshStandardMaterial({ color: 0xb45309 }));
    p.position.set(4.2, 0.25, 4.2);
    const l = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55), new THREE.MeshStandardMaterial({ color: 0x16a34a }));
    l.position.set(4.2, 0.85, 4.2);
    scene.add(p, l);
  }},
  { id: 'lamp', name: 'Lampu Gantung Emas 3D', price: 60, tip: 18, owned: false, spawn: () => {
    const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.4, 16), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04 }));
    lamp.position.set(0, 3.6, 0); scene.add(lamp);
  }},
  { id: 'sign', name: 'Papan Neon Pizza 3D', price: 90, tip: 28, owned: false, spawn: () => {
    const neon = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.8, 0.15), new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48 }));
    neon.position.set(0, 2.8, -4.8); scene.add(neon);
  }}
];

function toast(msg, err = false) {
  const t = document.getElementById('toast');
  t.innerText = msg; t.className = err ? 'show err' : 'show';
  setTimeout(() => t.className = '', 2500);
}

function newOrder() {
  const tops = ['pepperoni', 'jamur'];
  const t = tops[Math.floor(Math.random() * tops.length)];
  const minQty = Math.floor(Math.random() * 2) + 3;
  const isDelivery = Math.random() > 0.45;
  order = { top: t, minQty, isDelivery, pay: isDelivery ? 45 : 30 };
  updateHUD();
}

function updateHUD() {
  document.getElementById('ui-money').innerText = money;
  document.getElementById('ui-hand').innerText = hand ? hand.toUpperCase() : 'Kosong';
  document.getElementById('ui-tip').innerText = decors.filter(d => d.owned).reduce((s, d) => s + d.tip, 0);
  if (order) {
    document.getElementById('ui-mode').innerText = order.isDelivery ? '🛵 DELIVERY KE RUMAH SEBERANG' : '🍽️ MAKAN DI KASIR';
    document.getElementById('ui-order').innerText = `Buat Pizza ${order.top.toUpperCase()} (Minimal ${order.minQty} topping)`;
  }
}

camera.position.set(0, 1.75, 0.5);
let yaw = 0, pitch = -0.25;
const keys = {};
const raycaster = new THREE.Raycaster();

document.getElementById('btn-play').onclick = () => {
  document.getElementById('start-screen').style.display = 'none';
  renderer.domElement.requestPointerLock();
};

document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === renderer.domElement;
  if (!locked && !document.getElementById('pc-modal').classList.contains('open')) {
    document.getElementById('start-screen').style.display = 'flex';
  }
});

window.addEventListener('mousemove', e => {
  if (document.pointerLockElement !== renderer.domElement) return;
  yaw -= e.movementX * 0.0022;
  pitch = Math.max(-1.2, Math.min(1.2, pitch - e.movementY * 0.0022));
  camera.rotation.order = 'YXZ';
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;
});

window.addEventListener('keydown', e => keys[e.key.toLowerCase()] = true);
window.addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);

window.addEventListener('mousedown', () => {
  if (document.pointerLockElement !== renderer.domElement) return;
  raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
  const hits = raycaster.intersectObjects(interactiveMeshes);
  if (hits.length === 0 || hits[0].distance > 4.2) return;

  const id = hits[0].object.userData.id;

  if (id.startsWith('bin_')) {
    const item = id.replace('bin_', '');
    if (stock[item] <= 0) return toast(`Stok ${item} habis! Beli di Komputer.`, true);
    hand = item;
    updateHUD();
  } else if (id === 'prep_board') {
    if (hand === 'dough' && !pizza.dough) {
      stock.dough--; hand = null; pizza.dough = true; crustMesh.visible = true;
    } else if (hand === 'sauce' && pizza.dough && !pizza.sauce) {
      stock.sauce--; hand = null; pizza.sauce = true; sauceMesh.visible = true;
    } else if (hand === 'cheese' && pizza.sauce && !pizza.cheese) {
      stock.cheese--; hand = null; pizza.cheese = true; cheeseMesh.visible = true;
    } else if ((hand === 'pepperoni' || hand === 'jamur') && pizza.cheese && !pizza.baked) {
      if (pizza.top && pizza.top !== hand) return toast('Topping sudah berbeda!', true);
      if (stock[hand] <= 0) return toast('Stok topping habis!', true);
      stock[hand]--; pizza.top = hand; pizza.count++;
      const dot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 0.02, 12),
        new THREE.MeshStandardMaterial({ color: hand === 'pepperoni' ? 0x991b1b : 0x5c4033 })
      );
      const angle = pizza.count * 1.4;
      const dist = 0.12 + (pizza.count % 3) * 0.08;
      dot.position.set(Math.cos(angle) * dist, 0.035, Math.sin(angle) * dist);
      topsGroup.add(dot);
    } else if (!hand && pizza.cheese && !pizza.baked) {
      hand = 'raw_pizza';
      oven.tempTop = pizza.top; oven.tempCount = pizza.count;
      resetBoard();
    } else if (hand === 'box' && pizza.baked) {
      stock.box--; hand = 'packed_pizza';
      oven.finalTop = pizza.top; oven.finalCount = pizza.count;
      resetBoard();
      toast('📦 Pizza dikemas ke dalam kardus!');
    }
    updateHUD();
  } else if (id === 'oven') {
    if (hand === 'raw_pizza' && !oven.active && !oven.done) {
      hand = null; oven.active = true; oven.time = 0;
      oven.top = oven.tempTop; oven.count = oven.tempCount;
      ovenDoor.material.color.setHex(0xf97316);
      toast('🔥 Memanggang di oven...');
    } else if (oven.done && !hand && !pizza.dough) {
      oven.done = false;
      ovenDoor.material.color.setHex(0x1e293b);
      pizza = { dough: true, sauce: true, cheese: true, top: oven.top, count: oven.count, baked: true };
      crustMesh.visible = sauceMesh.visible = cheeseMesh.visible = true;
      crustMesh.material.color.setHex(0xc28538);
      toast('✅ Pizza matang! Ambil Kardus untuk mengemas.');
    }
    updateHUD();
  } else if (id === 'pc') {
    document.exitPointerLock();
    document.getElementById('pc-modal').classList.add('open');
    renderPC('market');
  } else if (id === 'counter' || id === 'house_door') {
    if (hand !== 'packed_pizza') return toast('Bawa kotak pizza yang sudah dikemas dulu!', true);
    if (order.isDelivery && id === 'counter') return toast('Pesanan ini DELIVERY! Jalan keluar kedai ke rumah hijau di seberang.', true);
    if (!order.isDelivery && id === 'house_door') return toast('Pelanggan ini menunggu di meja kasir dalam kedai!', true);
    if (oven.finalTop !== order.top) return toast(`Salah menu! Pelanggan pesan ${order.top}.`, true);

    const tip = decors.filter(d => d.owned).reduce((s, d) => s + d.tip, 0);
    if (oven.finalCount < order.minQty) {
      const half = Math.floor(order.pay / 2);
      money += half;
      toast(`😒 "Pelit topping!" Hanya dibayar $${half}`, true);
    } else {
      money += order.pay + tip;
      toast(`🎉 Pesanan Sempurna! +$${order.pay} (Bonus Dekor: +$${tip})`);
    }
    hand = null;
    newOrder();
    updateHUD();
  }
});

function resetBoard() {
  pizza = { dough: false, sauce: false, cheese: false, top: null, count: 0, baked: false };
  crustMesh.visible = sauceMesh.visible = cheeseMesh.visible = false;
  crustMesh.material.color.setHex(0xfde68a);
  topsGroup.clear();
}

document.getElementById('btn-close-pc').onclick = () => {
  document.getElementById('pc-modal').classList.remove('open');
  renderer.domElement.requestPointerLock();
};

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderPC(btn.dataset.tab);
  };
});

function renderPC(tab) {
  const container = document.getElementById('shop-container');
  if (tab === 'market') {
    const items = [
      { k: 'dough', n: 'Adonan (5x)', p: 12 },
      { k: 'sauce', n: 'Saus Tomat (5x)', p: 10 },
      { k: 'cheese', n: 'Mozzarella (5x)', p: 12 },
      { k: 'pepperoni', n: 'Pepperoni (8x)', p: 15 },
      { k: 'jamur', n: 'Jamur (8x)', p: 12 },
      { k: 'box', n: 'Kardus Pizza (5x)', p: 8 }
    ];
    container.innerHTML = items.map(i => `
      <div class="shop-card">
        <strong>${i.n}</strong>
        <p style="font-size:12px; color:#94a3b8;">Stok: ${stock[i.k]}</p>
        <button onclick="buyStock('${i.k}', ${i.p})">Beli $${i.p}</button>
      </div>
    `).join('');
  } else {
    container.innerHTML = decors.map((d, idx) => `
      <div class="shop-card">
        <strong>${d.name}</strong>
        <p style="font-size:12px; color:#4ade80;">Tip Pelanggan: +$${d.tip}</p>
        <button ${d.owned ? 'disabled' : ''} onclick="buyDecor(${idx})">
          ${d.owned ? '✅ Terpasang 3D' : 'Beli $' + d.price}
        </button>
      </div>
    `).join('');
  }
}

window.buyStock = (k, p) => {
  if (money < p) return toast('Uang tidak cukup!', true);
  money -= p; stock[k] += (k === 'pepperoni' || k === 'jamur') ? 8 : 5;
  renderPC('market'); updateHUD(); toast('Stok bahan bertambah!');
};

window.buyDecor = (idx) => {
  const d = decors[idx];
  if (d.owned || money < d.price) return toast('Uang tidak cukup!', true);
  money -= d.price; d.owned = true; d.spawn();
  renderPC('decor'); updateHUD(); toast(`✨ ${d.name} terpasang!`);
};

function animate() {
  requestAnimationFrame(animate);

  if (document.pointerLockElement === renderer.domElement) {
    const speed = 0.08;
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    if (keys['w']) { camera.position.x -= sin * speed; camera.position.z -= cos * speed; }
    if (keys['s']) { camera.position.x += sin * speed; camera.position.z += cos * speed; }
    if (keys['a']) { camera.position.x -= cos * speed; camera.position.z += sin * speed; }
    if (keys['d']) { camera.position.x += cos * speed; camera.position.z -= sin * speed; }
    camera.position.x = Math.max(-4.3, Math.min(4.3, camera.position.x));
    camera.position.z = Math.max(-1.0, Math.min(19.0, camera.position.z));
  }

  if (oven.active) {
    oven.time++;
    if (oven.time > 180) {
      oven.active = false; oven.done = true;
      ovenDoor.material.color.setHex(0x22c55e);
      toast('🔔 Ting! Pizza di dalam oven sudah matang!');
    }
  }

  raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
  const hits = raycaster.intersectObjects(interactiveMeshes);
  const ch = document.getElementById('crosshair');
  const pr = document.getElementById('prompt');
  if (hits.length > 0 && hits[0].distance <= 4.2 && document.pointerLockElement === renderer.domElement) {
    ch.classList.add('hover');
    pr.style.display = 'block';
    pr.innerText = `[Klik Kiri] ${hits[0].object.userData.label}`;
  } else {
    ch.classList.remove('hover');
    pr.style.display = 'none';
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

newOrder();
animate();