import * as THREE from 'three';

function createCyberGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#04070e';
  ctx.fillRect(0, 0, size, size);

  // Subtle sub-grid
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 1;
  const sub = size / 8;
  for (let i = 0; i <= 8; i++) {
    const p = i * sub;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  // Primary grid lines
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);

  // Corner crosshairs
  ctx.strokeStyle = 'rgba(167, 139, 250, 0.5)';
  ctx.lineWidth = 2.5;
  const mark = 16;
  ctx.beginPath();
  ctx.moveTo(0, mark);
  ctx.lineTo(0, 0);
  ctx.lineTo(mark, 0);
  ctx.moveTo(size - mark, 0);
  ctx.lineTo(size, 0);
  ctx.lineTo(size, mark);
  ctx.moveTo(0, size - mark);
  ctx.lineTo(0, size);
  ctx.lineTo(mark, size);
  ctx.moveTo(size - mark, size);
  ctx.lineTo(size, size);
  ctx.lineTo(size, size - mark);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createLaptopScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 320);
  grad.addColorStop(0, '#071529');
  grad.addColorStop(1, '#040a14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 320);

  // Header bar
  ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.fillRect(20, 18, 472, 34);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('CLIENT · TLS 1.3 SESSION', 34, 41);

  // Cookie card
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 74, 464, 96);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('COOKIE: session_id=9F4A...2C1E', 42, 108);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '14px monospace';
  ctx.fillText('KEY EXCHANGE: RSA-2048 / X25519', 42, 134);
  ctx.fillStyle = '#34d399';
  ctx.fillText('LOCK: ACTIVE', 42, 156);

  // Fake packet bars
  for (let i = 0; i < 6; i++) {
    const w = 140 + ((i * 53) % 280);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.25)' : 'rgba(167, 139, 250, 0.22)';
    ctx.fillRect(24, 196 + i * 18, w, 10);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0,0,0,0.65)');
  grad.addColorStop(0.5, 'rgba(0,0,0,0.28)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStarSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(186,230,253,0.75)');
  grad.addColorStop(1, 'rgba(56,189,248,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createClientLaptopGroup(
  maxAnisotropy: number,
  shadowTex: THREE.CanvasTexture
): THREE.Group {
  const group = new THREE.Group();

  // Contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 4.4),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.7 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  group.add(shadow);

  // Stepped cyber plinth base
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x0b1220,
    roughness: 0.62,
    metalness: 0.35,
  });
  const plinthLower = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 0.28, 6), plinthMat);
  plinthLower.position.y = 0.14;
  plinthLower.castShadow = true;
  plinthLower.receiveShadow = true;
  group.add(plinthLower);

  const plinthUpper = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.6, 0.24, 6), plinthMat);
  plinthUpper.position.y = 0.4;
  plinthUpper.castShadow = true;
  plinthUpper.receiveShadow = true;
  group.add(plinthUpper);

  // Glowing cyan plinth ring
  const cyanEmissive = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.9,
    roughness: 0.25,
    metalness: 0.2,
  });
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.035, 12, 48), cyanEmissive);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.3;
  group.add(baseRing);

  // Stylized floating support pedestal
  const chassisPivot = new THREE.Group();
  chassisPivot.position.y = 1.65;
  group.add(chassisPivot);

  const aluminumMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.28,
    metalness: 0.85,
  });

  // Laptop lower deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.12, 1.45), aluminumMat);
  deck.castShadow = true;
  chassisPivot.add(deck);

  // Keyboard recessed glowing pad
  const kbMat = new THREE.MeshStandardMaterial({
    color: 0x070d18,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.25,
    roughness: 0.72,
    metalness: 0.15,
  });
  const kbPad = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.02, 0.82), kbMat);
  kbPad.position.set(0, 0.068, -0.08);
  chassisPivot.add(kbPad);

  // Trackpad trim
  const trackpad = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.015, 0.32),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.65 })
  );
  trackpad.position.set(0, 0.068, 0.48);
  chassisPivot.add(trackpad);

  // Hinged screen frame
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.04, -0.7);
  lidGroup.rotation.x = -0.26;
  chassisPivot.add(lidGroup);

  const lidBack = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.42, 0.09), aluminumMat);
  lidBack.position.set(0, 0.71, 0);
  lidBack.castShadow = true;
  lidGroup.add(lidBack);

  const screenTex = createLaptopScreenTexture(maxAnisotropy);
  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.94, 1.22),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  screenMesh.position.set(0, 0.71, 0.05);
  lidGroup.add(screenMesh);

  // Cyan outer frame accent
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.04, 0.11), cyanEmissive);
  topTrim.position.set(0, 1.42, 0);
  lidGroup.add(topTrim);

  // Energy emitter pylon on right side facing the tunnel
  const emitter = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.45, 12), cyanEmissive);
  emitter.rotation.z = -Math.PI / 2;
  emitter.position.set(1.22, 0.62, 0);
  chassisPivot.add(emitter);

  // Energy riser beam from plinth to floating laptop
  const riser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.45, 1.12, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  riser.position.y = 1.04;
  group.add(riser);

  group.userData.chassisPivot = chassisPivot;
  return group;
}

function createServerTowerGroup(shadowTex: THREE.CanvasTexture): THREE.Group {
  const group = new THREE.Group();

  // Contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 4.4),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.7 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  group.add(shadow);

  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x091314,
    roughness: 0.62,
    metalness: 0.35,
  });
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.98, 0.36, 6), plinthMat);
  plinth.position.y = 0.18;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  const emeraldEmissive = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x34d399,
    emissiveIntensity: 1.9,
    roughness: 0.25,
    metalness: 0.2,
  });
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(1.66, 0.035, 12, 48), emeraldEmissive);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.37;
  group.add(baseRing);

  // Main tower chassis
  const cabinetMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.42,
    metalness: 0.78,
  });
  const towerBody = new THREE.Mesh(new THREE.BoxGeometry(1.85, 3.65, 1.65), cabinetMat);
  towerBody.position.y = 2.18;
  towerBody.castShadow = true;
  towerBody.receiveShadow = true;
  group.add(towerBody);

  // 5 server blade tiers with emerald data strips
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.72,
    metalness: 0.3,
  });
  for (let i = 0; i < 5; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.42, 0.14), bladeMat);
    blade.position.set(0, 0.95 + i * 0.62, 0.84);
    group.add(blade);

    const led = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.05, 0.04), emeraldEmissive);
    led.position.set(0, 0.95 + i * 0.62, 0.92);
    group.add(led);
  }

  // Vertical corner fiber rails
  const railGeo = new THREE.BoxGeometry(0.08, 3.7, 0.08);
  const corners = [
    [-0.94, 0.84],
    [0.94, 0.84],
    [-0.94, -0.84],
    [0.94, -0.84],
  ];
  for (const [cx, cz] of corners) {
    const rail = new THREE.Mesh(railGeo, emeraldEmissive);
    rail.position.set(cx, 2.2, cz);
    group.add(rail);
  }

  // Glass crown cap
  const crown = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.55, 0),
    new THREE.MeshPhysicalMaterial({
      color: 0x34d399,
      emissive: 0x059669,
      emissiveIntensity: 0.85,
      roughness: 0.1,
      metalness: 0.1,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.82,
    })
  );
  crown.position.y = 4.65;
  group.add(crown);

  // Tunnel receiver dish facing Client
  const receiver = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.42, 12), emeraldEmissive);
  receiver.rotation.z = Math.PI / 2;
  receiver.position.set(-1.05, 2.25, 0);
  group.add(receiver);

  group.userData.crown = crown;
  return group;
}

function createQuantumCoreGroup(shadowTex: THREE.CanvasTexture) {
  const group = new THREE.Group();

  // Floor shadow & recessed containment halo
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 5.6),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.75 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  group.add(shadow);

  const ringBaseMat = new THREE.MeshStandardMaterial({
    color: 0xa78bfa,
    emissive: 0xa78bfa,
    emissiveIntensity: 1.5,
    roughness: 0.25,
    metalness: 0.4,
  });

  const cradleMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.55,
    metalness: 0.75,
  });

  // Lower containment ring
  const floorRing = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.05, 14, 64), ringBaseMat);
  floorRing.rotation.x = Math.PI / 2;
  floorRing.position.y = 0.08;
  group.add(floorRing);

  const outerPad = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 0.24, 24), cradleMat);
  outerPad.position.y = 0.12;
  group.add(outerPad);

  // 3 gimbal strut arms holding the floating core
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.85, 0.14), cradleMat);
    arm.position.set(Math.cos(angle) * 1.25, 0.45, Math.sin(angle) * 1.25);
    arm.rotation.z = Math.cos(angle) * 0.45;
    arm.rotation.x = -Math.sin(angle) * 0.45;
    group.add(arm);
  }

  // Floating core assembly
  const coreAssembly = new THREE.Group();
  coreAssembly.position.y = 1.05;
  group.add(coreAssembly);

  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xa78bfa,
    emissive: 0x7c3aed,
    emissiveIntensity: 1.4,
    roughness: 0.2,
    metalness: 0.85,
  });

  const torusKnot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.42, 0.1, 80, 14), coreMat);
  coreAssembly.add(torusKnot);

  const wireIcoMat = new THREE.MeshBasicMaterial({
    color: 0xc4b5fd,
    wireframe: true,
    transparent: true,
    opacity: 0.85,
  });
  const wireIco = new THREE.Mesh(new THREE.IcosahedronGeometry(0.95, 1), wireIcoMat);
  coreAssembly.add(wireIco);

  // 3 Orbiting particle rings
  const orbitRingMat = new THREE.MeshStandardMaterial({
    color: 0xa78bfa,
    emissive: 0xa78bfa,
    emissiveIntensity: 1.2,
    roughness: 0.3,
    metalness: 0.6,
  });
  const orbitRings: THREE.Mesh[] = [];
  const tilts: [number, number, number][] = [
    [Math.PI / 2.4, 0.2, 0],
    [0.5, Math.PI / 2.2, 0.4],
    [Math.PI / 1.9, -0.45, 0.3],
  ];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(1.38 + i * 0.22, 0.028, 10, 64), orbitRingMat);
    r.rotation.set(tilts[i][0], tilts[i][1], tilts[i][2]);
    coreAssembly.add(r);
    orbitRings.push(r);
  }

  // Orbiting quantum dust particles around the core
  const pCount = 180;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    const theta = (i / pCount) * Math.PI * 2 * 5;
    const rad = 1.25 + (i % 7) * 0.14;
    pPos[i * 3] = Math.cos(theta) * rad;
    pPos[i * 3 + 1] = (Math.sin(i * 1.9) * 0.7);
    pPos[i * 3 + 2] = Math.sin(theta) * rad;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0xa78bfa,
    size: 0.09,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const orbitParticles = new THREE.Points(pGeo, pMat);
  coreAssembly.add(orbitParticles);

  // Expanding Q-Day shockwave ring
  const shockwaveMat = new THREE.MeshBasicMaterial({
    color: 0xf43f5e,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const shockwave = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.09, 12, 64), shockwaveMat);
  shockwave.rotation.x = Math.PI / 2;
  shockwave.position.y = 1.2;
  group.add(shockwave);

  return {
    group,
    coreAssembly,
    torusKnot,
    wireIco,
    orbitRings,
    orbitParticles,
    ringBaseMat,
    coreMat,
    wireIcoMat,
    orbitRingMat,
    pMat,
    shockwave,
    shockwaveMat,
  };
}

export interface NightshadeSceneObjects {
  scene: THREE.Scene;
  clientGroup: THREE.Group;
  serverGroup: THREE.Group;
  quantum: ReturnType<typeof createQuantumCoreGroup>;
  packetGroup: THREE.Group;
  packetShieldRings: THREE.Mesh[];
  packetLatticeShield: THREE.Mesh;
  packetLatticeShieldMat: THREE.MeshBasicMaterial;
  packetDeflectDome: THREE.Mesh;
  packetDeflectDomeMat: THREE.MeshBasicMaterial;
  packetCoreMat: THREE.MeshStandardMaterial;
  siphonPacket: THREE.Mesh;
  siphonBeamMat: THREE.MeshBasicMaterial;
  tunnelPulses: THREE.Mesh[];
  tunnelCurve: THREE.CatmullRomCurve3;
  siphonCurve: THREE.CatmullRomCurve3;
  shatterPoints: THREE.Points;
  shatterVelocities: Float32Array;
  shatterMat: THREE.PointsMaterial;
  starfield: THREE.Points;
  corePointLight: THREE.PointLight;
  clientAnchor: THREE.Vector3;
  serverAnchor: THREE.Vector3;
  quantumAnchor: THREE.Vector3;
  dispose: () => void;
}

export function buildNightshadeScene(maxAnisotropy: number): NightshadeSceneObjects {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x04070d);
  scene.fog = new THREE.FogExp2(0x04070d, 0.032);

  // Studio + cyber mood lighting
  const hemi = new THREE.HemisphereLight(0x38bdf8, 0x0a0d18, 0.7);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.85);
  keyLight.position.set(6, 12, 8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 30;
  keyLight.shadow.camera.left = -10;
  keyLight.shadow.camera.right = 10;
  keyLight.shadow.camera.top = 10;
  keyLight.shadow.camera.bottom = -10;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xa78bfa, 1.1);
  rimLight.position.set(-7, 6, -8);
  scene.add(rimLight);

  const corePointLight = new THREE.PointLight(0xa78bfa, 3.2, 18, 1.5);
  corePointLight.position.set(0, 1.4, 2.2);
  scene.add(corePointLight);

  const clientLight = new THREE.PointLight(0x38bdf8, 2.2, 12, 1.6);
  clientLight.position.set(-5.8, 2.8, 0.8);
  scene.add(clientLight);

  const serverLight = new THREE.PointLight(0x34d399, 2.2, 12, 1.6);
  serverLight.position.set(5.8, 3.1, 0.8);
  scene.add(serverLight);

  // Reflective procedural cyber-floor grid
  const gridTex = createCyberGridTexture(maxAnisotropy);
  const floorMat = new THREE.MeshStandardMaterial({
    map: gridTex,
    roughness: 0.28,
    metalness: 0.68,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(58, 58), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const shadowTex = createContactShadowTexture();

  // Hero 3-part cast: Client Laptop, Server Tower, Quantum Core
  const clientGroup = createClientLaptopGroup(maxAnisotropy, shadowTex);
  clientGroup.position.set(-5.8, 0, -0.4);
  clientGroup.rotation.y = 0.36;
  scene.add(clientGroup);

  const serverGroup = createServerTowerGroup(shadowTex);
  serverGroup.position.set(5.8, 0, -0.4);
  serverGroup.rotation.y = -0.32;
  scene.add(serverGroup);

  const quantum = createQuantumCoreGroup(shadowTex);
  quantum.group.position.set(0, 0, 2.1);
  scene.add(quantum.group);

  // Main pulsing laser data tunnel (Client -> Server)
  const tunnelCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.55, 2.28, -0.25),
    new THREE.Vector3(-2.0, 2.85, -0.15),
    new THREE.Vector3(0, 3.05, -0.1),
    new THREE.Vector3(2.0, 2.85, -0.15),
    new THREE.Vector3(4.65, 2.28, -0.25),
  ]);

  const tunnelTube = new THREE.Mesh(
    new THREE.TubeGeometry(tunnelCurve, 64, 0.22, 16, false),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  scene.add(tunnelTube);

  const tunnelCoreLine = new THREE.Mesh(
    new THREE.TubeGeometry(tunnelCurve, 64, 0.032, 8, false),
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  scene.add(tunnelCoreLine);

  // Energy pulse rings riding the laser tunnel
  const tunnelPulses: THREE.Mesh[] = [];
  const pulseGeo = new THREE.TorusGeometry(0.28, 0.025, 8, 28);
  const pulseMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  for (let i = 0; i < 6; i++) {
    const ring = new THREE.Mesh(pulseGeo, pulseMat);
    scene.add(ring);
    tunnelPulses.push(ring);
  }

  // Siphon beam down from midpoint to Quantum Core
  const siphonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 3.05, -0.1),
    new THREE.Vector3(0, 2.2, 0.75),
    new THREE.Vector3(0, 1.15, 2.1),
  ]);
  const siphonBeamMat = new THREE.MeshBasicMaterial({
    color: 0xf43f5e,
    transparent: true,
    opacity: 0.08,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const siphonBeam = new THREE.Mesh(
    new THREE.TubeGeometry(siphonCurve, 32, 0.065, 10, false),
    siphonBeamMat
  );
  scene.add(siphonBeam);

  // Golden Encrypted Session Cookie Packet + orbiting shield rings
  const packetGroup = new THREE.Group();
  const packetCoreMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.8,
    roughness: 0.2,
    metalness: 0.7,
  });
  const packetCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 1), packetCoreMat);
  packetGroup.add(packetCore);

  const packetShieldRings: THREE.Mesh[] = [];
  const shieldRingMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.92,
  });
  for (let i = 0; i < 2; i++) {
    const sr = new THREE.Mesh(new THREE.TorusGeometry(0.46 + i * 0.11, 0.025, 10, 36), shieldRingMat.clone());
    sr.rotation.x = i === 0 ? Math.PI / 2 : 0.45;
    sr.rotation.y = i === 0 ? 0.35 : Math.PI / 2.3;
    packetGroup.add(sr);
    packetShieldRings.push(sr);
  }
  // ML-KEM Quantum-Safe emerald lattice shield cage + deflection dome
  const packetLatticeShieldMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    wireframe: true,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const packetLatticeShield = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.68, 1),
    packetLatticeShieldMat
  );
  packetLatticeShield.visible = false;
  packetGroup.add(packetLatticeShield);

  const packetDeflectDomeMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const packetDeflectDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 24, 16),
    packetDeflectDomeMat
  );
  packetDeflectDome.visible = false;
  packetGroup.add(packetDeflectDome);

  scene.add(packetGroup);

  // Crimson Harvested Copy Packet
  const siphonPacket = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.22, 0),
    new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xf43f5e,
      emissiveIntensity: 2.2,
      roughness: 0.2,
      metalness: 0.4,
    })
  );
  siphonPacket.visible = false;
  scene.add(siphonPacket);

  // Shatter explosion particle burst for Stage 3 (Q-Day Attack)
  const shardCount = 96;
  const shardPos = new Float32Array(shardCount * 3);
  const shatterVelocities = new Float32Array(shardCount * 3);
  for (let i = 0; i < shardCount; i++) {
    shardPos[i * 3] = 0;
    shardPos[i * 3 + 1] = 1.25;
    shardPos[i * 3 + 2] = 2.1;

    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const speed = 1.6 + Math.random() * 4.4;
    shatterVelocities[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
    shatterVelocities[i * 3 + 1] = Math.abs(Math.cos(phi)) * speed * 1.15 + 0.5;
    shatterVelocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
  }
  const shatterGeo = new THREE.BufferGeometry();
  shatterGeo.setAttribute('position', new THREE.BufferAttribute(shardPos, 3));
  const shatterMat = new THREE.PointsMaterial({
    color: 0xf43f5e,
    size: 0.16,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const shatterPoints = new THREE.Points(shatterGeo, shatterMat);
  shatterPoints.visible = false;
  scene.add(shatterPoints);

  // Floating ambient particle starfield
  const starCount = 520;
  const starPos = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  const palette = [
    new THREE.Color(0x38bdf8),
    new THREE.Color(0xa78bfa),
    new THREE.Color(0x34d399),
    new THREE.Color(0xe2e8f0),
  ];
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 44;
    starPos[i * 3 + 1] = 0.6 + Math.random() * 18;
    starPos[i * 3 + 2] = (Math.random() - 0.5) * 40;
    const c = palette[i % palette.length];
    starColors[i * 3] = c.r;
    starColors[i * 3 + 1] = c.g;
    starColors[i * 3 + 2] = c.b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const starTex = createStarSpriteTexture();
  const starfield = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      size: 0.22,
      map: starTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  scene.add(starfield);

  const dispose = () => {
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh || (obj as THREE.Points).isPoints) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose());
        } else if (mat) {
          mat.dispose();
        }
      }
    });
    gridTex.dispose();
    shadowTex.dispose();
    starTex.dispose();
  };

  const clientAnchor = new THREE.Vector3(-5.8, 4.1, -0.4);
  const serverAnchor = new THREE.Vector3(5.8, 5.55, -0.4);
  const quantumAnchor = new THREE.Vector3(0, 3.65, 2.1);

  return {
    scene,
    clientGroup,
    serverGroup,
    quantum,
    packetGroup,
    packetShieldRings,
    packetLatticeShield,
    packetLatticeShieldMat,
    packetDeflectDome,
    packetDeflectDomeMat,
    packetCoreMat,
    siphonPacket,
    siphonBeamMat,
    tunnelPulses,
    tunnelCurve,
    siphonCurve,
    shatterPoints,
    shatterVelocities,
    shatterMat,
    starfield,
    corePointLight,
    clientAnchor,
    serverAnchor,
    quantumAnchor,
    dispose,
  };
}
