/* ===== 永遠不會停止的雨（3D 探索版）｜script.js =====
   修改文字 → ITEMS / LINES    修改素材路徑 → CONFIG    修改物品位置 → ITEMS 的 pos [x, z]
*/
'use strict';

const CONFIG = {
  char: 'assets/characters/sorrow-demon.png',  // 憂愁魔原始圖片（透明背景 PNG）
  rain: 'assets/audio/rain.mp3',               // 選用；沒有時使用內建合成雨聲
  bgm:  'assets/audio/bgm.mp3',                // 選用；沒有時使用內建合成氛圍音樂
  menuUrl: ''                                  // 十魔軍選單網址；留空則回到首頁畫面
};

/* ================= 內容 ================= */
const ITEMS = [
  { id: 'coin', name: '金色硬幣', icon: '🪙', mean: '金錢與物質', pos: [7, -9],
    desc: ['還沒得到時，擔心自己賺得不夠；好不容易存下一些，又開始害怕哪天不夠用。', '數字增加了，心卻沒有因此安定。'] },
  { id: 'frame', name: '舊相框', icon: '🖼️', mean: '感情與重要的人', pos: [-24, -20],
    desc: ['明明珍惜著重要的人，卻總是反覆猜測、擔心感情生變。', '事情甚至還沒有發生，心卻已經先被未知的失去牽動。'] },
  { id: 'id', name: '工作識別證', icon: '🪪', mean: '工作與地位', pos: [32, -34],
    desc: ['好不容易得到一份工作，甚至升上職位，卻開始害怕失業、害怕業績不好、害怕被後輩取代。', '得到之後，新的擔憂又出現了。'] },
  { id: 'clock', name: '時鐘', icon: '⏰', mean: '對未來的焦慮', pos: [-6, -40],
    desc: ['你總是擔心還沒有發生的事情。', '害怕時間不夠、害怕錯過機會、害怕未來不如預期。'] },
  { id: 'trophy', name: '獎盃', icon: '🏆', mean: '成就與他人的肯定', pos: [-40, -46],
    desc: ['得到掌聲時，感到短暫的歡喜。', '但當按讚數變少、表現不如預期時，又開始懷疑自己是不是不被喜歡。', '原來，肯定似乎永遠不夠。'] },
  { id: 'mirror', name: '破碎的鏡子', icon: '🪞', mean: '自我懷疑', pos: [30, -56],
    desc: ['你不斷與別人比較，害怕自己不夠好。', '即使已經努力了，卻仍然覺得自己缺少些什麼。'] }
];
const LINES = {
  intro: ['你睜開眼睛，發現自己站在一片陌生的空間。', '天空被藍色雲層覆蓋，雨水不斷落下。', '遠方似乎有什麼東西。'],
  some: ['遠方那道藍色的身影，似乎比剛才清楚了一些。'],
  all: ['遠方的霧，慢慢散去了。', '那道身影，一直都站在那裡。'],
  notYet: ['他靜靜站在雨中。', '你隱約覺得，這個世界裡還散落著什麼，還沒有被你找到。'],
  understand: ['金錢、工作、成就、感情……', '你似乎明白了些什麼。', '還沒得到時，焦慮著如何爭取。', '好不容易得到，又時刻害怕失去。', '得了一分，心裡卻像還缺了九分。',
    '原來，令人不安的有時不是缺少，而是永遠覺得不夠。', '這份因求而憂、因得而懼的心，正是憂愁的根源。', '眼前的身影，是第二魔君——憂愁魔。', '你看著他緊握的雙手。'],
  hint: ['試著放下手中的執著。'],
  release: ['你不必放棄所有追求。', '只是，不必讓害怕失去的心，緊緊抓住一切。', '願意分享所擁有的，不代表失去所有。', '將只在意自身得失的心，慢慢轉化為付出與分享。',
    '這就是布施。', '「能捨一分，便得一分。」', '得時不貪著，失時無掛礙。', '遠方，出現了一道光。'],
  outro: ['雨，似乎沒有完全停止。', '但這一次，你不再像剛進入這個世界時那樣不安。', '你明白了，有些雨，其實來自自己的內心。', '當你願意放下過度執著的得失，心便能多一分自在。'],
  door: ['這扇門似乎沒有通往任何地方。', '但你總覺得，門的另一邊有什麼東西。'],
  water: ['水面映照著你的身影。', '但為什麼，倒影看起來如此陌生？'],
  paper: ['紙上的墨跡被雨水暈開了：', '「已經得到了，為什麼還是害怕失去？」'],
  umbrella: ['你撿起了雨傘。', '即使有了遮蔽物，雨似乎仍然沒有停止。']
};

/* ================= 基本 ================= */
const $ = (s) => document.querySelector(s);
const touch = matchMedia('(pointer:coarse)').matches;
if (touch) document.body.classList.add('touch');
const state = { playing: false, ui: null, count: 0, stage: 'explore', got: new Set(), cool: 0, ended: false };
const P = { x: 0, z: 4, vx: 0, vz: 0, yaw: 0, pitch: 0 };
const BOUND = 78;

/* ================= Three.js 場景 ================= */
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
$('#game').appendChild(renderer.domElement);
const cv = renderer.domElement;
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xa896e8, 0.02);
const cam = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 700);
cam.rotation.order = 'YXZ';
const hemi = new THREE.HemisphereLight(0xbfc8ff, 0x2b2f86, 0.95); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xe8d6ff, 0.5); sun.position.set(-30, 60, 20); scene.add(sun);
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); });

const world = { bright: 0, tBright: 0, fog: 0.02, tFog: 0.02, rain: 1, tRain: 1 };
const fogC0 = new THREE.Color(0xa896e8), fogC1 = new THREE.Color(0xf3d9f4);

// 天空
const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { b: { value: 0 } },
  vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec3 p;uniform float b;void main(){float h=normalize(p).y;vec3 low=mix(vec3(.659,.588,.910),vec3(.953,.851,.957),b);vec3 mid=mix(vec3(.26,.30,.80),vec3(.62,.72,1.),b);vec3 top=mix(vec3(.04,.07,.32),vec3(.36,.52,.92),b);vec3 c=mix(low,mid,smoothstep(0.,.3,h));c=mix(c,top,smoothstep(.25,.95,h));gl_FragColor=vec4(c,1.);}' });
const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 24, 16), skyMat); sky.renderOrder = -2; scene.add(sky);

// 雲
function glowTex(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, inner); g.addColorStop(1, outer);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}
const cloudTex = glowTex('rgba(70,100,235,.9)', 'rgba(70,100,235,0)');
const cloudTex2 = glowTex('rgba(190,140,235,.8)', 'rgba(190,140,235,0)');
const clouds = [];
for (let i = 0; i < 18; i++) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: i % 4 ? cloudTex : cloudTex2, transparent: true, opacity: .75, fog: false, depthWrite: false }));
  const a = Math.random() * 6.283, r = 120 + Math.random() * 220;
  s.position.set(Math.cos(a) * r, 60 + Math.random() * 70, Math.sin(a) * r); s.scale.set(190 + Math.random() * 120, 80 + Math.random() * 40, 1);
  scene.add(s); clouds.push({ s, a, r, sp: (Math.random() - .5) * .004 });
}

// 水面地板
const base = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshBasicMaterial({ color: 0x0b1244 }));
base.rotation.x = -Math.PI / 2; base.position.y = -0.06; scene.add(base);
const gMat = new THREE.MeshBasicMaterial({ color: 0x3342b0, transparent: true, opacity: .74, depthWrite: false });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), gMat);
ground.rotation.x = -Math.PI / 2; ground.renderOrder = 1; scene.add(ground);
const gC0 = new THREE.Color(0x3342b0), gC1 = new THREE.Color(0x9a94ea);

// 碰撞
const rects = [];
const addRect = (x, z, w, d) => rects.push([x - w / 2 - .5, x + w / 2 + .5, z - d / 2 - .5, z + d / 2 + .5]);
function move(dx, dz) {
  P.x += dx; P.z += dz;
  for (const r of rects) if (P.x > r[0] && P.x < r[1] && P.z > r[2] && P.z < r[3]) {
    const l = P.x - r[0], rr = r[1] - P.x, t = P.z - r[2], b = r[3] - P.z, m = Math.min(l, rr, t, b);
    if (m === l) P.x = r[0]; else if (m === rr) P.x = r[1]; else if (m === t) P.z = r[2]; else P.z = r[3];
  }
  P.x = Math.max(-BOUND, Math.min(BOUND, P.x)); P.z = Math.max(-BOUND, Math.min(BOUND, P.z));
}

// 門框、牆、遠方建築
const frameMat = new THREE.MeshStandardMaterial({ color: 0xd8d2ff, emissive: 0x4a3fa0, roughness: .6 });
const doorGlows = [];
function doorFrame(x, z, rot, s) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot ? Math.PI / 2 : 0;
  const w = 1.6 * s, h = 5 * s;
  [-w, w].forEach(o => { const m = new THREE.Mesh(new THREE.BoxGeometry(.5 * s, h, .5 * s), frameMat); m.position.set(o, h / 2, 0); g.add(m); rot ? addRect(x, z + o, .5 * s, .5 * s) : addRect(x + o, z, .5 * s, .5 * s); });
  const l = new THREE.Mesh(new THREE.BoxGeometry(w * 2 + .5 * s, .5 * s, .5 * s), frameMat); l.position.y = h; g.add(l);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(w * 2 - .5 * s, h - .2), new THREE.MeshBasicMaterial({ color: 0xfff0ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  gl.position.y = h / 2; g.add(gl); doorGlows.push(gl);
  const refl = g.clone(); refl.scale.y = -1; scene.add(g, refl);
  return gl;
}
const eventDoor = doorFrame(14, -22, false, 1.2);
[[-14, 14, 1, 1], [40, -8, 0, 1.6], [-50, -30, 1, 1.3], [8, -50, 0, 1], [-30, 34, 0, 1.4], [52, 24, 1, 1.2], [-10, -20, 0, .8]].forEach(a => doorFrame(...a));
const wallMat = new THREE.MeshStandardMaterial({ color: 0xc9bff5, emissive: 0x3a3590, transparent: true, opacity: .8, roughness: .8 });
[[-20, -6, 14, 8, 0], [24, -44, 16, 10, 0], [-48, 6, 12, 9, 1]].forEach(([x, z, w, h, r]) => {
  const parts = r ? [[0, -w / 2 - 2.2, 1, w / 2 - 1], [0, w / 2 + 2.2, 1, w / 2 - 1]] : [[-w / 2 - 2.2, 0, w / 2 - 1, 1], [w / 2 + 2.2, 0, w / 2 - 1, 1]];
  parts.forEach(([ox, oz, pw, pd]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(pw * 2, h, pd * 2), wallMat); m.position.set(x + ox, h / 2, z + oz); scene.add(m); addRect(x + ox, z + oz, pw * 2, pd * 2); const rf = m.clone(); rf.position.y = -h / 2; scene.add(rf); });
});
const farMat = new THREE.MeshBasicMaterial({ color: 0x8a7fe0, transparent: true, opacity: .55 });
for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + Math.random() * .3, r = 100 + Math.random() * 60, h = 14 + Math.random() * 40;
  const m = new THREE.Mesh(new THREE.BoxGeometry(8 + Math.random() * 14, h, 8 + Math.random() * 10), farMat); m.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r); scene.add(m); }

/* ---------- 物品模型 ---------- */
const mG = new THREE.MeshStandardMaterial({ color: 0xf6d77a, emissive: 0x7a5410, metalness: .5, roughness: .35 });
const mP = new THREE.MeshStandardMaterial({ color: 0xe4e8ff, emissive: 0x4d57b0, roughness: .5 });
const mGl = new THREE.MeshStandardMaterial({ color: 0xcfe8ff, emissive: 0x6a9aff, roughness: .1, metalness: .4, side: THREE.DoubleSide });
const mW = new THREE.MeshStandardMaterial({ color: 0xb98a6a, emissive: 0x4a2a18, roughness: .8 });
function makeItem(type) {
  const g = new THREE.Group(), add = (geo, mat, x = 0, y = 0, z = 0, rx = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.x = rx; g.add(m); return m; };
  if (type === 'coin') { add(new THREE.CylinderGeometry(.6, .6, .12, 28), mG, 0, 0, 0, Math.PI / 2); add(new THREE.TorusGeometry(.45, .04, 8, 28), mP, 0, 0, .08); }
  else if (type === 'id') { add(new THREE.BoxGeometry(.75, 1.1, .06), mP); add(new THREE.BoxGeometry(.25, .06, .08), mG, 0, .45, 0); add(new THREE.CircleGeometry(.17, 16), mG, 0, .12, .04); add(new THREE.BoxGeometry(.5, .06, .06), mG, 0, -.25, .04); }
  else if (type === 'trophy') { const pts = [[0, 0], [.3, 0], [.3, .1], [.1, .2], [.1, .5], [.38, .8], [.42, 1.1], [.3, 1.1], [0, .85]].map(p => new THREE.Vector2(p[0], p[1])); add(new THREE.LatheGeometry(pts, 20), mG, 0, -.55); add(new THREE.TorusGeometry(.22, .04, 8, 16), mG, .45, .2, 0); add(new THREE.TorusGeometry(.22, .04, 8, 16), mG, -.45, .2, 0); }
  else if (type === 'frame') { add(new THREE.BoxGeometry(1.1, .1, .1), mW, 0, .5); add(new THREE.BoxGeometry(1.1, .1, .1), mW, 0, -.5); add(new THREE.BoxGeometry(.1, 1.1, .1), mW, .5, 0); add(new THREE.BoxGeometry(.1, 1.1, .1), mW, -.5, 0); add(new THREE.PlaneGeometry(.9, .9), new THREE.MeshStandardMaterial({ color: 0xcdbfee, emissive: 0x5a4a9a, side: THREE.DoubleSide }), 0, 0, 0); add(new THREE.CircleGeometry(.16, 14), mP, 0, .12, .01); }
  else if (type === 'mirror') { [[0, 0, .5], [.35, .3, .3], [-.3, .25, .35], [.2, -.4, .3], [-.35, -.3, .25]].forEach(([x, y, s], i) => { const m = add(new THREE.TetrahedronGeometry(s), mGl, x, y, (i % 2) * .1); m.scale.z = .25; m.rotation.z = i * 1.1; }); }
  else if (type === 'clock') { add(new THREE.TorusGeometry(.55, .07, 10, 28), mG); add(new THREE.CircleGeometry(.52, 28), new THREE.MeshStandardMaterial({ color: 0xf2f0ff, emissive: 0x4d57b0, side: THREE.DoubleSide })); add(new THREE.BoxGeometry(.05, .34, .03), mG, 0, .14, .04); const h = add(new THREE.BoxGeometry(.04, .24, .03), mG, .1, .0, .04); h.rotation.z = -1.1; }
  g.scale.setScalar(1.25); return g;
}
const acts = [];
const holders = ITEMS.map((it, i) => {
  const o = new THREE.Group(), m = makeItem(it.id), rf = makeItem(it.id);
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,240,200,.85)', 'rgba(255,240,200,0)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: .8 }));
  gl.scale.set(4.5, 4.5, 1); rf.scale.y *= -1; o.add(m, rf, gl); o.position.set(it.pos[0], 0, it.pos[1]); scene.add(o);
  const h = { it, o, m, rf, gl, i }; addRect(it.pos[0], it.pos[1], 0.01, 0.01); rects.pop();
  acts.push({ x: it.pos[0], z: it.pos[1], r: 3.4, label: '拾取物品', on: true, use: () => collect(h), h }); return h;
});

/* ---------- 環境事件 ---------- */
const paperTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#e9ecff'; x.fillRect(0, 0, 512, 256); x.fillStyle = 'rgba(80,90,200,.25)'; for (let i = 0; i < 14; i++) x.fillRect(Math.random() * 512, Math.random() * 256, 70, 3);
  x.fillStyle = '#2a3290'; x.font = '34px "Noto Serif TC","Songti TC",serif'; x.textAlign = 'center'; x.fillText('已經得到了，', 256, 108); x.fillText('為什麼還是害怕失去？', 256, 158); return new THREE.CanvasTexture(c); })();
const paper = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshBasicMaterial({ map: paperTex, side: THREE.DoubleSide })); paper.position.set(-30, 1.8, -8); scene.add(paper);
acts.push({ x: -30, z: -8, r: 4, label: '觀察', on: true, use: () => { sfx.event(); narrate(LINES.paper); } });

const ripple = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.55, 40), new THREE.MeshBasicMaterial({ color: 0xffe6ff, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
ripple.rotation.x = -Math.PI / 2; ripple.position.set(-14, .05, -30); ripple.renderOrder = 2; scene.add(ripple);
acts.push({ x: -14, z: -30, r: 3.4, label: '觀察水面', on: true, use: () => { sfx.event(); const g = $('#game'); g.classList.remove('glitch'); void g.offsetWidth; g.classList.add('glitch'); narrate(LINES.water); } });
acts.push({ x: 14, z: -20.5, r: 4.2, label: '觀察', on: true, use: () => { sfx.event(); doorT = 1; narrate(LINES.door); } });
let doorT = 0;

const umb = new THREE.Group(); { const mu = new THREE.MeshStandardMaterial({ color: 0x5a6ee0, emissive: 0x1a2a90, side: THREE.DoubleSide });
  const c = new THREE.Mesh(new THREE.ConeGeometry(1.1, .7, 14, 1, true), mu); c.position.y = .6; const s = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.6, 6), mP); umb.add(c, s); umb.position.set(18, 1.6, -38); umb.rotation.z = .5; scene.add(umb); }
const umbAct = { x: 18, z: -38, r: 3.4, label: '拾取物品', on: true, use: () => { sfx.pick(); umb.visible = false; umbAct.on = false; state.umbrella = true; narrate(LINES.umbrella); } }; acts.push(umbAct);

/* ---------- 憂愁魔（單張原始圖片，Billboard） ---------- */
const SORROW = { x: 0, z: -62, h: 9 };
const sorrowG = new THREE.Group(); sorrowG.position.set(SORROW.x, 0, SORROW.z); scene.add(sorrowG);
addRect(SORROW.x, SORROW.z, 2.2, 1.6);
function placeholderTex() { const c = document.createElement('canvas'); c.width = 256; c.height = 400; const x = c.getContext('2d');
  x.fillStyle = '#2e47c9'; x.beginPath(); x.moveTo(92, 150); x.lineTo(164, 150); x.lineTo(232, 396); x.lineTo(24, 396); x.fill();
  const g = x.createRadialGradient(128, 72, 8, 128, 72, 105); g.addColorStop(0, '#b4c8ff'); g.addColorStop(1, 'rgba(61,91,217,.92)'); x.fillStyle = g; x.beginPath(); x.ellipse(128, 76, 108, 66, 0, 0, 7); x.fill(); return new THREE.CanvasTexture(c); }
function buildSorrow(tex, aspect) {
  const w = SORROW.h * aspect, geo = new THREE.PlaneGeometry(w, SORROW.h);
  const mk = (op) => new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, alphaTest: .02, opacity: op, side: THREE.DoubleSide }));
  const b = mk(1), r = mk(.28); b.position.y = SORROW.h / 2; r.position.y = -SORROW.h / 2; r.scale.y = -1; b.renderOrder = 3; r.renderOrder = 2; sorrowG.add(b, r);
}
new THREE.TextureLoader().load(CONFIG.char, (t) => buildSorrow(t, t.image.width / t.image.height), undefined, () => buildSorrow(placeholderTex(), .64));
const sorrowLight = new THREE.PointLight(0x6f8cff, 1.4, 30); sorrowLight.position.set(SORROW.x, 6, SORROW.z + 3); scene.add(sorrowLight);

// 放下執著的光點 & 出口
const orb = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,255,255,1)', 'rgba(255,200,245,0)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
orb.scale.set(3, 3, 1); orb.position.set(2.4, 1.5, SORROW.z + 2.5); orb.visible = false; scene.add(orb);
const orbAct = { x: 2.4, z: SORROW.z + 2.5, r: 4.5, label: '放下執著', on: false, use: () => doRelease() }; acts.push(orbAct);
const EXIT = { x: -45, z: 32 };
const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 3, 140, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0fb, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
beam.position.set(EXIT.x, 70, EXIT.z); beam.visible = false; scene.add(beam);
const exitDisk = new THREE.Mesh(new THREE.CircleGeometry(5, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
exitDisk.rotation.x = -Math.PI / 2; exitDisk.position.set(EXIT.x, .08, EXIT.z); exitDisk.visible = false; scene.add(exitDisk);

/* ---------- 雨與漣漪 ---------- */
function Rain(n, w, hgt, follow, cx, cz, y0, op) {
  const pos = new Float32Array(n * 6), loc = [], geo = new THREE.BufferGeometry();
  for (let i = 0; i < n; i++) loc.push({ x: (Math.random() - .5) * w, y: Math.random() * hgt, z: (Math.random() - .5) * w, v: 22 + Math.random() * 12 });
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mesh = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xcfdcff, transparent: true, opacity: op })); mesh.frustumCulled = false; scene.add(mesh);
  return { update(dt, k) {
    const ox = follow ? P.x : cx, oz = follow ? P.z : cz, cnt = Math.floor(n * k);
    for (let i = 0; i < cnt; i++) { const d = loc[i]; d.y -= d.v * dt; if (d.y < 0) d.y += hgt;
      const x = ox + d.x, z = oz + d.z, y = y0 + d.y, j = i * 6; pos[j] = x; pos[j + 1] = y; pos[j + 2] = z; pos[j + 3] = x - .04; pos[j + 4] = y + .8; pos[j + 5] = z; }
    geo.setDrawRange(0, cnt * 2); geo.attributes.position.needsUpdate = true; } };
}
const rainA = Rain(1500, 70, 34, true, 0, 0, 0, .32);
const rainB = Rain(220, 5, 10, false, SORROW.x, SORROW.z, 0, .55);
const rpool = []; for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 20), new THREE.MeshBasicMaterial({ color: 0xdfe8ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .04; m.renderOrder = 2; scene.add(m); rpool.push({ m, t: 1 }); }

/* ================= 旁白、HUD ================= */
const narrEl = $('#narr'), ntext = $('#ntext'), promptEl = $('#prompt'), actbtn = $('#actbtn');
let nq = [], nTimer = null;
function narrate(lines, cb) { lines.forEach((t, i) => nq.push({ t, cb: i === lines.length - 1 ? cb : null })); if (!nTimer) nextLine(); }
function nextLine() {
  const n = nq.shift();
  if (!n) { narrEl.classList.remove('on'); nTimer = null; return; }
  ntext.textContent = n.t; narrEl.classList.add('on');
  nTimer = setTimeout(() => { n.cb && n.cb(); nextLine(); }, 1900 + n.t.length * 140);
}
function collect(h) {
  if (state.got.has(h.it.id)) return;
  state.got.add(h.it.id); state.count++; h.o.visible = false; h.act = acts.find(a => a.h === h); h.act.on = false;
  $('#cnt').textContent = state.count; sfx.pick();
  narrate(['取得　' + h.it.name + '　—　' + h.it.mean, ...h.it.desc]);
  if (state.count === 3) { world.tFog = .015; narrate(LINES.some); }
  if (state.count === 6) { world.tFog = .009; narrate(LINES.all); }
}
function doRelease() {
  orbAct.on = false; orb.visible = false; sfx.release(); state.stage = 'exit';
  world.tBright = 1; world.tRain = .22; world.tFog = .005; beam.visible = exitDisk.visible = true;
  narrate(LINES.release);
}
function setZone(en, zh) { const z = $('#zone'); const t = en + '\n' + zh; if (z.dataset.t !== t) { z.dataset.t = t; z.innerHTML = en + '<br>' + zh; } }

/* ================= 輸入 ================= */
const keys = {}; const joy = { x: 0, y: 0 }; let run = false;
addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'KeyE') interact();
  if (e.code === 'KeyI') (state.ui === 'inv' ? closeUI() : state.playing && !state.ui && openUI('inv'));
  if (e.code === 'KeyM') toggleSound();
});
addEventListener('keyup', (e) => { keys[e.code] = false; });
document.addEventListener('mousemove', (e) => { if (document.pointerLockElement === cv) lookBy(e.movementX * .0022, e.movementY * .0022); });
function lookBy(dx, dy) { P.yaw -= dx; P.pitch = Math.max(-1.25, Math.min(1.25, P.pitch - dy)); }
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && state.playing && !state.ui && !touch && !state.ended) openUI('pause'); });
actbtn.onclick = () => interact();
// 手機：搖桿與滑動視角
if (touch) {
  const jEl = $('#joy'), knob = jEl.firstElementChild; let jid = null;
  const jmove = (e) => { const r = jEl.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = (e.clientX - cx) / 50, dy = (e.clientY - cy) / 50; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } joy.x = dx; joy.y = dy; knob.style.transform = `translate(${dx * 40}px,${dy * 40}px)`; };
  jEl.addEventListener('pointerdown', (e) => { jid = e.pointerId; jEl.setPointerCapture(jid); jmove(e); });
  jEl.addEventListener('pointermove', (e) => { if (e.pointerId === jid) jmove(e); });
  const jend = (e) => { if (e.pointerId === jid) { jid = null; joy.x = joy.y = 0; knob.style.transform = ''; } };
  jEl.addEventListener('pointerup', jend); jEl.addEventListener('pointercancel', jend);
  const lk = $('#look'); let lid = null, lx = 0, ly = 0;
  lk.addEventListener('pointerdown', (e) => { lid = e.pointerId; lk.setPointerCapture(lid); lx = e.clientX; ly = e.clientY; });
  lk.addEventListener('pointermove', (e) => { if (e.pointerId === lid) { lookBy((e.clientX - lx) * .005, (e.clientY - ly) * .005); lx = e.clientX; ly = e.clientY; } });
  lk.addEventListener('pointerup', () => { lid = null; }); lk.addEventListener('pointercancel', () => { lid = null; });
  $('#runbtn').onclick = (e) => { run = !run; e.currentTarget.classList.toggle('on', run); };
  $('#menubtn').onclick = () => state.playing && !state.ui && openUI('pause');
  $('#bagbtn').onclick = () => state.playing && !state.ui && openUI('inv');
}

/* ================= 介面層 ================= */
const ovs = { pause: $('#pause'), inv: $('#inv') };
function openUI(n) {
  state.ui = n; ovs[n].classList.add('show'); if (n === 'inv') renderInv();
  promptEl.classList.remove('on'); actbtn.classList.remove('on');
  if (document.pointerLockElement) document.exitPointerLock();
}
function closeUI() { if (!state.ui) return; ovs[state.ui].classList.remove('show'); $('#help').classList.remove('on'); state.ui = null; if (!touch) cv.requestPointerLock(); }
function renderInv() {
  $('#slots').innerHTML = ITEMS.map(it => state.got.has(it.id)
    ? `<div class="slot"><span class="ic">${it.icon}</span><b>${it.name}</b><small>${it.mean}</small><br>${it.desc.join('<br>')}</div>`
    : `<div class="slot no">？<br><small>尚未找到</small></div>`).join('');
}
$('#p-resume').onclick = closeUI;
$('#p-help').onclick = () => $('#help').classList.toggle('on');
$('#p-inv').onclick = () => { ovs.pause.classList.remove('show'); openUI('inv'); };
$('#inv-close').onclick = closeUI;
$('#p-restart').onclick = () => location.reload();
const goHome = () => { if (CONFIG.menuUrl) location.href = CONFIG.menuUrl; else location.reload(); };
$('#p-home').onclick = goHome; $('#e-menu').onclick = goHome; $('#e-again').onclick = () => location.reload();

/* ================= 互動 ================= */
let nearest = null;
function interact() { if (state.playing && !state.ui && nearest) nearest.use(); }
function findNearest() {
  let best = null, bd = 1e9;
  for (const a of acts) { if (!a.on) continue; const d = Math.hypot(a.x - P.x, a.z - P.z); if (d < a.r && d < bd) { best = a; bd = d; } }
  nearest = best;
  const show = !!best && !state.ui;
  promptEl.classList.toggle('on', show); actbtn.classList.toggle('on', show && touch);
  if (show) promptEl.textContent = (touch ? '' : 'E　') + best.label;
}

/* ================= 音效 ================= */
const snd = { on: true, ctx: null, master: null, rainEl: null, bgmEl: null, rainG: null, windG: null };
function noiseNode(c, lo, hi) {
  const len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = buf; s.loop = true; const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = hi; const h = c.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = lo;
  const g = c.createGain(); g.gain.value = 0; s.connect(l); l.connect(h); h.connect(g); g.connect(snd.master); s.start(); return g; }
function synthBgm() {
  const c = snd.ctx, g = c.createGain(); g.gain.value = .05; g.connect(snd.master);
  [55, 82.4, 110.3].forEach((f, i) => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; const lf = c.createOscillator(), lg = c.createGain(); lf.frequency.value = .05 + i * .03; lg.gain.value = f * .004; lf.connect(lg); lg.connect(o.frequency); o.connect(g); o.start(); lf.start(); });
  const scale = [220, 261.6, 293.7, 329.6, 392, 440, 329.6, 261.6]; let k = 0;
  setInterval(() => { if (snd.on) tone(scale[k++ % scale.length] * (Math.random() < .2 ? .5 : 1), 3.2, .018, 'triangle'); }, 4300);
}
function initAudio() {
  if (snd.ctx) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  snd.ctx = new AC(); snd.master = snd.ctx.createGain(); snd.master.connect(snd.ctx.destination);
  const tryFile = (url, vol, fallback) => { const a = new Audio(url); a.loop = true; a.volume = 0; a._vol = vol; let used = false; const fb = () => { if (!used) { used = true; fallback(); } };
    a.addEventListener('error', fb, { once: true }); a.play().catch(() => setTimeout(() => { if (a.error || a.readyState === 0) fb(); }, 400)); return a; };
  snd.rainEl = tryFile(CONFIG.rain, .5, () => { snd.rainEl = null; snd.rainG = noiseNode(snd.ctx, 600, 2600); });
  snd.bgmEl = tryFile(CONFIG.bgm, .3, () => { snd.bgmEl = null; synthBgm(); });
  snd.windG = noiseNode(snd.ctx, 80, 500);
}
function updateAudio(t) {
  const on = snd.on ? 1 : 0;
  if (snd.master) snd.master.gain.value = on;
  if (snd.rainEl) snd.rainEl.volume = on * Math.min(1, .12 + .4 * world.rain);
  if (snd.bgmEl) snd.bgmEl.volume = on * snd.bgmEl._vol;
  if (snd.rainG) snd.rainG.gain.value = .02 + .09 * world.rain;
  if (snd.windG) snd.windG.gain.value = .015 + .02 * (Math.sin(t * .2) * .5 + .5);
}
function tone(f, dur, vol = .05, type = 'sine', delay = 0) {
  if (!snd.on || !snd.ctx) return; const c = snd.ctx, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .05); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(snd.master); o.start(t); o.stop(t + dur + .05); }
const sfx = {
  pick: () => { tone(659, 1, .05); tone(988, 1.4, .035, 'sine', .1); },
  event: () => { tone(294, 1.8, .04, 'triangle'); tone(440, 2, .025, 'sine', .2); },
  release: () => { [392, 587, 784, 988].forEach((f, i) => tone(f, 2.5, .04, 'sine', i * .2)); }
};
function toggleSound() { snd.on = !snd.on; $('#snd').setAttribute('aria-pressed', snd.on); $('#snd').textContent = snd.on ? '♪ 開' : '♪ 關'; if (snd.ctx && snd.ctx.state === 'suspended') snd.ctx.resume();
  [snd.rainEl, snd.bgmEl].forEach(a => { if (a && snd.on && a.paused) a.play().catch(() => {}); }); }
$('#snd').onclick = toggleSound;

/* ================= 主迴圈 ================= */
const clock = new THREE.Clock(); let T = 0, spawnAcc = 0;
function update(dt) {
  // 移動
  let f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - joy.y, s = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x;
  const l = Math.hypot(f, s); if (l > 1) { f /= l; s /= l; }
  const sp = (keys.ShiftLeft || keys.ShiftRight || run) ? 9 : 5, sn = Math.sin(P.yaw), cs = Math.cos(P.yaw);
  const tx = (-sn * f + cs * s) * sp, tz = (-cs * f - sn * s) * sp, k = Math.min(1, dt * 7);
  P.vx += (tx - P.vx) * k; P.vz += (tz - P.vz) * k; move(P.vx * dt, P.vz * dt);
  const spd = Math.hypot(P.vx, P.vz);
  cam.position.set(P.x, 1.7 + Math.sin(T * 9) * .035 * Math.min(1, spd / 5), P.z); cam.rotation.set(P.pitch, P.yaw, 0);

  // 世界狀態
  const lk = Math.min(1, dt * .8);
  world.bright += (world.tBright - world.bright) * lk * .6; world.fog += (world.tFog - world.fog) * lk * .5; world.rain += (world.tRain - world.rain) * lk;
  skyMat.uniforms.b.value = world.bright; scene.fog.density = world.fog; scene.fog.color.copy(fogC0).lerp(fogC1, world.bright);
  gMat.color.copy(gC0).lerp(gC1, world.bright); hemi.intensity = .95 + .5 * world.bright; sorrowLight.intensity = 1.4 + world.bright;
  sky.position.copy(cam.position);
  clouds.forEach(c => { c.a += c.sp * dt; c.s.position.x = Math.cos(c.a) * c.r; c.s.position.z = Math.sin(c.a) * c.r; c.s.material.opacity = .75 - .35 * world.bright; });

  // 物件
  holders.forEach(h => { if (!h.o.visible) return; const y = 1.5 + Math.sin(T * 1.1 + h.i) * .25; h.m.position.y = y; h.rf.position.y = -y; h.gl.position.y = y; h.m.rotation.y = h.rf.rotation.y = T * .7 + h.i; h.m.rotation.z = h.rf.rotation.z = Math.sin(T * .6 + h.i) * .2; });
  paper.position.y = 1.8 + Math.sin(T * .9) * .2; paper.lookAt(P.x, paper.position.y, P.z);
  if (umb.visible) { umb.position.y = 1.6 + Math.sin(T * .8) * .3; umb.rotation.y = T * .4; }
  ripple.scale.setScalar(1 + (Math.sin(T * 1.5) * .5 + .5) * .5); ripple.material.opacity = .25 + (Math.sin(T * 1.5) * .5 + .5) * .35;
  sorrowG.rotation.y = Math.atan2(P.x - SORROW.x, P.z - SORROW.z);
  if (doorT > 0) { doorT = Math.max(0, doorT - dt * .5); eventDoor.material.opacity = Math.sin(doorT * Math.PI) * .85; }
  if (orb.visible) { orb.scale.setScalar(3 + Math.sin(T * 2.4) * .5); orb.position.y = 1.5 + Math.sin(T * 1.2) * .2; }
  beam.material.opacity = .45 + Math.sin(T) * .1;

  // 雨與漣漪
  rainA.update(dt, world.rain); rainB.update(dt, Math.max(.4, world.rain));
  spawnAcc += dt * 14 * world.rain;
  while (spawnAcc > 1) { spawnAcc--; const r = rpool.find(q => q.t >= 1); if (r) { r.t = 0; r.m.position.x = P.x + (Math.random() - .5) * 44; r.m.position.z = P.z + (Math.random() - .5) * 44; } }
  rpool.forEach(r => { if (r.t < 1) { r.t += dt * .8; r.m.scale.setScalar(.3 + r.t * 2.6); r.m.material.opacity = (1 - r.t) * .5; } });

  // 區域與劇情
  const dS = Math.hypot(P.x - SORROW.x, P.z - SORROW.z);
  if (state.stage === 'exit') setZone('AFTER THE RAIN', '雨後的世界');
  else if (dS < 30) setZone('THE STANDING FIGURE', '雨中的身影');
  else setZone('UNKNOWN WORLD', '雨中的世界');
  state.cool -= dt;
  if (state.stage === 'explore' && dS < 13) {
    if (state.count >= 6) {
      state.stage = 'understand';
      narrate(LINES.understand, () => { orb.visible = true; orbAct.on = true; state.stage = 'release'; narrate(LINES.hint); });
    } else if (state.cool <= 0) { state.cool = 40; narrate(LINES.notYet); }
  }
  if (state.stage === 'exit' && !state.ended && Math.hypot(P.x - EXIT.x, P.z - EXIT.z) < 5) endGame();
  findNearest(); updateAudio(T);
}
function endGame() {
  state.ended = true; if (document.pointerLockElement) document.exitPointerLock();
  nq = []; narrate(LINES.outro, () => { $('#fade').classList.add('on'); setTimeout(() => $('#end').classList.add('show'), 4200); });
}
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), .05);
  if (state.playing && !state.ui) { T += dt; update(dt); }
  renderer.render(scene, cam);
}

/* ================= 開始 ================= */
cam.position.set(P.x, 1.7, P.z);
cv.addEventListener('click', () => { if (state.playing && !state.ui && !touch && !state.ended && !document.pointerLockElement) cv.requestPointerLock(); });
$('#begin').onclick = () => {
  initAudio(); if (snd.ctx && snd.ctx.state === 'suspended') snd.ctx.resume();
  $('#start').classList.remove('show'); state.playing = true;
  if (!touch) cv.requestPointerLock();
  setTimeout(() => narrate(LINES.intro), 1200);
};
renderer.render(scene, cam); loop();
