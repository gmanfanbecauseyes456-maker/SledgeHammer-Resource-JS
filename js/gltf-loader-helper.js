import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function startSledgeHammerArena({ container = document.body, ui = {} } = {}) {
  const {
    levelLabelEl,
    objectiveLabelEl,
    hpFillEl,
    hpTextEl,
    enemyBarWrapEl,
    enemyTagEl,
    enemyFillEl,
    enemyTextEl,
    switchLevelBtn,
    resetCamBtn,
    dashBtn,
    smashBtn,
    stickZone,
    stickKnob,
    bannerEl,
    bannerTitleEl,
    bannerDescEl,
    bannerBtnEl
  } = ui;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x11141b);
  scene.fog = new THREE.FogExp2(0x11141b, 0.022);

  const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    120
  );

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.72;

  scene.add(new THREE.HemisphereLight(0xdbeafe, 0x1e2430, 0.85));

  const dirLight = new THREE.DirectionalLight(0xfff1d6, 2.3);
  dirLight.position.set(6, 11, 6);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(1024, 1024);
  const sBound = 13;
  dirLight.shadow.camera.left = -sBound;
  dirLight.shadow.camera.right = sBound;
  dirLight.shadow.camera.top = sBound;
  dirLight.shadow.camera.bottom = -sBound;
  dirLight.shadow.camera.near = 1;
  dirLight.shadow.camera.far = 32;
  scene.add(dirLight);

  const arenaRadius = 11;

  const floorMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(arenaRadius, arenaRadius + 0.3, 0.4, 48),
    new THREE.MeshStandardMaterial({
      color: 0x1a1f29,
      roughness: 0.72,
      metalness: 0.25
    })
  );
  floorMesh.position.y = -0.2;
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);

  const ringBorder = new THREE.Mesh(
    new THREE.RingGeometry(arenaRadius - 0.16, arenaRadius, 48),
    new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.65
    })
  );
  ringBorder.rotation.x = -Math.PI / 2;
  ringBorder.position.y = 0.01;
  scene.add(ringBorder);

  function createWoodTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#3b2417';
    ctx.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(18,9,4,0.25)' : 'rgba(122,74,43,0.16)';
      ctx.fillRect(Math.random() * c.width, 0, 1 + Math.random() * 2, c.height);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const woodMat = new THREE.MeshStandardMaterial({
    map: createWoodTexture(),
    roughness: 0.5,
    metalness: 0.05
  });

  const forgedSteelMat = new THREE.MeshStandardMaterial({
    color: 0x292f3b,
    metalness: 0.88,
    roughness: 0.32
  });

  const strikingFaceMat = new THREE.MeshStandardMaterial({
    color: 0x737b8c,
    metalness: 0.94,
    roughness: 0.2
  });

  const trimGoldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.85,
    roughness: 0.25
  });

  function buildArenaSledgeHammer() {
    const hammer = new THREE.Group();
    const pts = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(0.045, 0.04),
      new THREE.Vector2(0.032, 0.16),
      new THREE.Vector2(0.03, 0.65),
      new THREE.Vector2(0.036, 1.22),
      new THREE.Vector2(0.001, 1.22)
    ];
    const handle = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), woodMat);
    handle.castShadow = true;
    hammer.add(handle);

    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.038, 0.06, 18),
      trimGoldMat
    );
    collar.position.y = 1.12;
    collar.castShadow = true;
    hammer.add(collar);

    const head = new THREE.Group();
    head.position.set(0, 1.2, 0);
    hammer.add(head);

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.15, 0.15), forgedSteelMat);
    body.castShadow = true;
    head.add(body);

    const band = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.166, 0.166), trimGoldMat);
    band.castShadow = true;
    head.add(band);

    const faceGeo = new THREE.BoxGeometry(0.042, 0.135, 0.135);
    const leftF = new THREE.Mesh(faceGeo, strikingFaceMat);
    leftF.position.x = -0.275;
    leftF.castShadow = true;
    head.add(leftF);

    const rightF = new THREE.Mesh(faceGeo, strikingFaceMat);
    rightF.position.x = 0.275;
    rightF.castShadow = true;
    head.add(rightF);

    return hammer;
  }

  // Jogador (Kaelen Vance) em carvão escuro
  const playerGroup = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x22262f,
    roughness: 0.45,
    metalness: 0.35
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.6,
    roughness: 0.2
  });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.0, 0.45), bodyMat);
  torso.position.y = 1.1;
  torso.castShadow = true;
  playerGroup.add(torso);

  const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.56), bodyMat);
  headMesh.position.y = 1.92;
  headMesh.castShadow = true;
  playerGroup.add(headMesh);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.1), visorMat);
  visor.position.set(0, 1.94, 0.25);
  playerGroup.add(visor);

  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0.48, 1.25, 0.25);
  const sledgeHammer = buildArenaSledgeHammer();
  sledgeHammer.rotation.x = Math.PI / 2 - 0.25;
  weaponPivot.add(sledgeHammer);
  playerGroup.add(weaponPivot);
  scene.add(playerGroup);

  const shockwave = new THREE.Mesh(
    new THREE.RingGeometry(0.35, 0.55, 32),
    new THREE.MeshBasicMaterial({
      color: 0xfb923c,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0
    })
  );
  shockwave.rotation.x = -Math.PI / 2;
  shockwave.position.y = 0.04;
  scene.add(shockwave);

  const sparks = [];
  const sparkGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);

  function spawnSparks(pos, colorHex, count = 14) {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: colorHex });
      const mesh = new THREE.Mesh(sparkGeo, mat);
      mesh.position.copy(pos);
      mesh.position.y = Math.max(0.2, mesh.position.y);
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 7;
      const vel = new THREE.Vector3(
        Math.cos(angle) * speed,
        2.5 + Math.random() * 5.5,
        Math.sin(angle) * speed
      );
      scene.add(mesh);
      sparks.push({ mesh, vel, life: 0.45 + Math.random() * 0.25 });
    }
  }

  let currentLevel = 1;
  let playerHP = 100;
  const playerMaxHP = 100;
  let swingTimer = 0;
  let swingCooldown = 0;
  let dashTimer = 0;
  let dashCooldown = 0;
  let invulnTimer = 0;
  let shockTimer = 0;
  let gamePaused = false;

  const level1Group = new THREE.Group();
  scene.add(level1Group);
  let breakableBlocks = [];
  let blocksBroken = 0;
  const totalBlocks = 8;

  const enemyArchetypes = [
    { name: 'COLOSSO RUBRO', color: 0xef4444, emissive: 0x991b1b, scale: 1.35, hp: 150, speed: 3.1, attackCooldown: 1.6, damage: 18, shape: 'box' },
    { name: 'VIPER NÉON', color: 0xa855f7, emissive: 0x6b21a8, scale: 0.92, hp: 105, speed: 5.4, attackCooldown: 1.05, damage: 13, shape: 'octa' },
    { name: 'SENTINELA TÓXICO', color: 0x10b981, emissive: 0x065f46, scale: 1.15, hp: 130, speed: 4.1, attackCooldown: 1.3, damage: 15, shape: 'cyl' },
    { name: 'TITÃ SOLAR', color: 0xf43f5e, emissive: 0x9f1239, scale: 1.25, hp: 165, speed: 3.6, attackCooldown: 1.45, damage: 20, shape: 'dodeca' }
  ];

  let enemy = null;

  function updateHUD() {
    const hpPct = Math.max(0, Math.round((playerHP / playerMaxHP) * 100));
    if (hpFillEl) hpFillEl.style.width = `${hpPct}%`;
    if (hpTextEl) hpTextEl.textContent = `${Math.max(0, Math.ceil(playerHP))}`;

    if (enemy) {
      const ePct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
      if (enemyFillEl) enemyFillEl.style.width = `${ePct}%`;
      if (enemyTextEl) enemyTextEl.textContent = `${Math.max(0, Math.ceil(enemy.hp))}`;
    }
  }

  function showBanner(title, desc, btnText, action) {
    gamePaused = true;
    if (bannerTitleEl) bannerTitleEl.textContent = title;
    if (bannerDescEl) bannerDescEl.textContent = desc;
    if (bannerBtnEl) bannerBtnEl.textContent = btnText;
    if (bannerEl) bannerEl.style.display = 'block';
    if (bannerBtnEl) {
      bannerBtnEl.onclick = () => {
        bannerEl.style.display = 'none';
        gamePaused = false;
        action();
      };
    }
  }

  function clearBlocks() {
    breakableBlocks.forEach((b) => level1Group.remove(b.mesh));
    breakableBlocks = [];
    blocksBroken = 0;
  }

  function clearEnemy() {
    if (enemy && enemy.group) scene.remove(enemy.group);
    enemy = null;
  }

  function setupLevel1() {
    currentLevel = 1;
    gamePaused = false;
    if (bannerEl) bannerEl.style.display = 'none';
    if (enemyBarWrapEl) enemyBarWrapEl.style.display = 'none';
    clearEnemy();
    clearBlocks();

    playerHP = playerMaxHP;
    playerGroup.position.set(0, 0, 3);
    playerGroup.rotation.y = 0;

    if (levelLabelEl) levelLabelEl.textContent = 'LEVEL 1 — ARENA DE IMPACTO';
    if (objectiveLabelEl) objectiveLabelEl.textContent = `Quebre os blocos de impacto (0/${totalBlocks})`;
    if (switchLevelBtn) switchLevelBtn.textContent = 'Ir p/ Level 2';
    updateHUD();

    const blockMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.35,
      metalness: 0.4
    });

    for (let i = 0; i < totalBlocks; i++) {
      const angle = (i / totalBlocks) * Math.PI * 2;
      const r = 5.4;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.15), blockMat.clone());
      mesh.position.set(Math.cos(angle) * r, 0.58, Math.sin(angle) * r);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      level1Group.add(mesh);
      breakableBlocks.push({
        mesh,
        hp: 40,
        alive: true,
        vel: new THREE.Vector3(),
        fallTimer: 0
      });
    }
  }

  function spawnRandomEnemy() {
    clearEnemy();
    const base = enemyArchetypes[Math.floor(Math.random() * enemyArchetypes.length)];
    const group = new THREE.Group();

    const mat = new THREE.MeshStandardMaterial({
      color: base.color,
      emissive: base.emissive,
      emissiveIntensity: 0.35,
      roughness: 0.3,
      metalness: 0.55
    });

    let geo;
    if (base.shape === 'octa') geo = new THREE.OctahedronGeometry(0.85, 0);
    else if (base.shape === 'cyl') geo = new THREE.CylinderGeometry(0.7, 0.85, 1.7, 12);
    else if (base.shape === 'dodeca') geo = new THREE.DodecahedronGeometry(0.85, 0);
    else geo = new THREE.BoxGeometry(1.35, 1.65, 1.35);

    const coreMesh = new THREE.Mesh(geo, mat);
    coreMesh.position.y = 0.95 * base.scale;
    coreMesh.castShadow = true;
    group.add(coreMesh);

    const eyeMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.2, 0.25),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    eyeMesh.position.set(0, 1.15 * base.scale, 0.65 * base.scale);
    group.add(eyeMesh);

    group.scale.setScalar(base.scale);
    const spawnAngle = Math.random() * Math.PI * 2;
    group.position.set(Math.cos(spawnAngle) * 6.5, 0, Math.sin(spawnAngle) * 6.5);
    scene.add(group);

    enemy = {
      name: base.name,
      color: base.color,
      group,
      coreMesh,
      hp: base.hp,
      maxHp: base.hp,
      speed: base.speed,
      attackCooldown: base.attackCooldown,
      attackTimer: 1.0,
      damage: base.damage,
      knockback: new THREE.Vector3(),
      strafeDir: Math.random() < 0.5 ? -1 : 1,
      strafeTimer: 1.5
    };

    if (enemyBarWrapEl) enemyBarWrapEl.style.display = 'flex';
    if (enemyTagEl) enemyTagEl.textContent = enemy.name;
    updateHUD();
  }

  function setupLevel2() {
    currentLevel = 2;
    gamePaused = false;
    if (bannerEl) bannerEl.style.display = 'none';
    clearBlocks();

    playerHP = playerMaxHP;
    playerGroup.position.set(0, 0, 3.5);
    playerGroup.rotation.y = 0;

    if (levelLabelEl) levelLabelEl.textContent = 'LEVEL 2 — DUELO ALEATÓRIO';
    if (objectiveLabelEl) objectiveLabelEl.textContent = 'Derrote o inimigo aleatório com a SledgeHammer!';
    if (switchLevelBtn) switchLevelBtn.textContent = 'Voltar p/ Level 1';

    spawnRandomEnemy();
  }

  // Controles touch
  let stickTouchId = null;
  const stickVec = new THREE.Vector2(0, 0);
  const maxStickRadius = 38;

  function updateStick(clientX, clientY) {
    if (!stickZone || !stickKnob) return;
    const rect = stickZone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxStickRadius) {
      dx = (dx / dist) * maxStickRadius;
      dy = (dy / dist) * maxStickRadius;
    }
    stickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    stickVec.set(dx / maxStickRadius, dy / maxStickRadius);
  }

  function resetStick() {
    stickTouchId = null;
    stickVec.set(0, 0);
    if (stickKnob) stickKnob.style.transform = 'translate(0px, 0px)';
  }

  if (stickZone) {
    stickZone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const t = e.changedTouches[0];
      stickTouchId = t.identifier;
      updateStick(t.clientX, t.clientY);
    }, { passive: false });

    stickZone.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier === stickTouchId) updateStick(t.clientX, t.clientY);
      }
    }, { passive: false });

    stickZone.addEventListener('touchend', resetStick);
    stickZone.addEventListener('touchcancel', resetStick);
  }

  let camTouchId = null;
  let lastCamX = 0;
  let lastCamY = 0;
  let camYaw = 0;
  let camPitch = 0.58;

  window.addEventListener('touchstart', (e) => {
    if (gamePaused) return;
    for (const t of e.changedTouches) {
      const target = document.elementFromPoint(t.clientX, t.clientY);
      if (target && (target.closest('#stick-zone') || target.closest('button') || target.closest('.
