import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function createWoodTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#3b2417';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 420; i++) {
    const x = Math.random() * canvas.width;
    const w = 1 + Math.random() * 2.5;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(20, 10, 5, 0.24)' : 'rgba(122, 74, 43, 0.16)';
    ctx.fillRect(x, 0, w, canvas.height);
  }

  ctx.fillStyle = 'rgba(15, 17, 22, 0.55)';
  for (let y = 150; y < 440; y += 26) {
    ctx.fillRect(0, y, canvas.width, 6);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createSteelBumpTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 1 + Math.random() * 4;
    const v = 105 + Math.floor(Math.random() * 55);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function buildStyledSledgeHammer({ scale = 1 } = {}) {
  const woodTex = createWoodTexture();
  const steelBump = createSteelBumpTexture();

  const forgedSteelMat = new THREE.MeshStandardMaterial({
    color: 0x2a2f3a,
    metalness: 0.88,
    roughness: 0.34,
    bumpMap: steelBump,
    bumpScale: 0.008
  });

  const strikingFaceMat = new THREE.MeshStandardMaterial({
    color: 0x6b7280,
    metalness: 0.94,
    roughness: 0.22,
    bumpMap: steelBump,
    bumpScale: 0.004
  });

  const accentTrimMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    metalness: 0.82,
    roughness: 0.28
  });

  const darkAlloyMat = new THREE.MeshStandardMaterial({
    color: 0x171a21,
    metalness: 0.85,
    roughness: 0.38
  });

  const handleWoodMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.52,
    metalness: 0.05
  });

  const sledgeHammer = new THREE.Group();

  const handlePoints = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.052, 0.02),
    new THREE.Vector2(0.056, 0.08),
    new THREE.Vector2(0.038, 0.18),
    new THREE.Vector2(0.034, 0.55),
    new THREE.Vector2(0.037, 0.95),
    new THREE.Vector2(0.041, 1.32),
    new THREE.Vector2(0.036, 1.38),
    new THREE.Vector2(0.001, 1.38)
  ];
  const handleMesh = new THREE.Mesh(new THREE.LatheGeometry(handlePoints, 28), handleWoodMat);
  handleMesh.castShadow = true;
  handleMesh.receiveShadow = true;
  sledgeHammer.add(handleMesh);

  const pommelMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.053, 0.055, 0.035, 24),
    darkAlloyMat
  );
  pommelMesh.position.y = 0.02;
  pommelMesh.castShadow = true;
  sledgeHammer.add(pommelMesh);

  const collarMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.046, 0.042, 0.065, 24),
    accentTrimMat
  );
  collarMesh.position.y = 1.24;
  collarMesh.castShadow = true;
  sledgeHammer.add(collarMesh);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.34, 0);
  headGroup.rotation.z = -0.14;
  sledgeHammer.add(headGroup);

  const mainBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.16, 0.16),
    forgedSteelMat
  );
  mainBlock.castShadow = true;
  mainBlock.receiveShadow = true;
  headGroup.add(mainBlock);

  const centerBand = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.174, 0.174),
    darkAlloyMat
  );
  centerBand.castShadow = true;
  headGroup.add(centerBand);

  const accentStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.026, 0.18, 0.18),
    accentTrimMat
  );
  accentStrip.castShadow = true;
  headGroup.add(accentStrip);

  const faceGeo = new THREE.BoxGeometry(0.045, 0.145, 0.145);
  const leftFace = new THREE.Mesh(faceGeo, strikingFaceMat);
  leftFace.position.x = -0.295;
  leftFace.castShadow = true;
  leftFace.receiveShadow = true;
  headGroup.add(leftFace);

  const rightFace = new THREE.Mesh(faceGeo, strikingFaceMat);
  rightFace.position.x = 0.295;
  rightFace.castShadow = true;
  rightFace.receiveShadow = true;
  headGroup.add(rightFace);

  const bevelGeo = new THREE.BoxGeometry(0.46, 0.025, 0.12);
  const topBevel = new THREE.Mesh(bevelGeo, darkAlloyMat);
  topBevel.position.y = 0.088;
  topBevel.castShadow = true;
  headGroup.add(topBevel);

  const bottomBevel = new THREE.Mesh(bevelGeo, darkAlloyMat);
  bottomBevel.position.y = -0.088;
  bottomBevel.castShadow = true;
  headGroup.add(bottomBevel);

  const pinGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.185, 14);
  pinGeo.rotateX(Math.PI / 2);
  [-0.17, 0.17].forEach((px) => {
    const pin = new THREE.Mesh(pinGeo, strikingFaceMat);
    pin.position.set(px, 0, 0);
    pin.castShadow = true;
    headGroup.add(pin);
  });

  const wedgeMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.022, 0.025, 0.065),
    accentTrimMat
  );
  wedgeMesh.position.set(0, 0.095, 0);
  headGroup.add(wedgeMesh);

  sledgeHammer.scale.setScalar(scale);
  return sledgeHammer;
}

export function startShowcase({ container = document.body, autoSpinInitial = true } = {}) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x13161c, 0.032);

  const camera = new THREE.PerspectiveCamera(
    50,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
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

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.75;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 1.1;
  controls.maxDistance = 6.5;

  scene.add(new THREE.HemisphereLight(0xdbeafe, 0x1e222a, 0.85));

  const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.5);
  keyLight.position.set(2.8, 4.4, 2.6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  const bound = 2.4;
  keyLight.shadow.camera.left = -bound;
  keyLight.shadow.camera.right = bound;
  keyLight.shadow.camera.top = bound;
  keyLight.shadow.camera.bottom = -bound;
  keyLight.shadow.bias = -0.0004;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.15);
  rimLight.position.set(-3.2, 2.2, -2.5);
  scene.add(rimLight);

  const warmAccent = new THREE.PointLight(0xf97316, 1.4, 5);
  warmAccent.position.set(0.8, 1.25, 0.9);
  scene.add(warmAccent);

  const sledgeHammer = buildStyledSledgeHammer();
  sledgeHammer.rotation.z = 0.28;
  sledgeHammer.rotation.x = 0.08;
  scene.add(sledgeHammer);

  const floorDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.45, 1.55, 0.05, 48),
    new THREE.MeshStandardMaterial({
      color: 0x181c24,
      metalness: 0.4,
      roughness: 0.65
    })
  );
  floorDisc.position.y = -0.025;
  floorDisc.receiveShadow = true;
  scene.add(floorDisc);

  const ringGlow = new THREE.Mesh(
    new THREE.RingGeometry(1.15, 1.19, 48),
    new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45
    })
  );
  ringGlow.rotation.x = -Math.PI / 2;
  ringGlow.position.y = 0.002;
  scene.add(ringGlow);

  const box = new THREE.Box3().setFromObject(sledgeHammer);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z);
  const fov = THREE.MathUtils.degToRad(camera.fov);
  const dist = (maxDim / (2 * Math.tan(fov / 2))) * 1.65;

  const defaultCamPos = new THREE.Vector3(
    center.x + dist * 0.72,
    center.y + dist * 0.25,
    center.z + dist * 0.95
  );
  const defaultTarget = center.clone();

  function resetCamera() {
    camera.position.copy(defaultCamPos);
    controls.target.copy(defaultTarget);
    controls.update();
  }
  resetCamera();

  let autoSpin = autoSpinInitial;
  function setAutoSpin(val) {
    autoSpin = Boolean(val);
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    const delta = clock.getDelta();

    if (autoSpin) {
      sledgeHammer.rotation.y += delta * 0.85;
    }

    sledgeHammer.position.y = Math.sin(t * 1.8) * 0.025;
    warmAccent.intensity = 1.3 + Math.sin(t * 2.5) * 0.25;

    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  return { scene, camera, renderer, sledgeHammer, resetCamera, setAutoSpin };
}
