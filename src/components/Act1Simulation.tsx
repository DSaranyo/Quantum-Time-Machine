import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Move3d,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SkipForward,
} from 'lucide-react';
import {
  type AudienceMode,
  getAct1Stages,
  type SimProtectionMode,
} from '../data/pqcData';
import { buildNightshadeScene } from '../scene/buildNightshadeScene';
import { AudienceToggle } from './AudienceToggle';

const TOTAL_DURATION = 16;

// Pre-allocated math helpers (zero GC inside animation loop)
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _tangent = new THREE.Vector3();
const _up = new THREE.Vector3(0, 0, 1);
const _quat = new THREE.Quaternion();
const _colorViolet = new THREE.Color(0xa78bfa);
const _colorCrimson = new THREE.Color(0xf43f5e);
const _colorEmerald = new THREE.Color(0x34d399);
const _colorGold = new THREE.Color(0xfacc15);
const _colorCyan = new THREE.Color(0x38bdf8);
const _colorTemp = new THREE.Color();

interface Act1SimulationProps {
  audienceMode: AudienceMode;
  onChangeAudienceMode: (mode: AudienceMode) => void;
  attractModeEnabled: boolean;
  onToggleAttractMode: () => void;
  isAttractActive: boolean;
  attractTrigger: number;
  onEnterLab: () => void;
}

export function Act1Simulation({
  audienceMode,
  onChangeAudienceMode,
  attractModeEnabled,
  onToggleAttractMode,
  isAttractActive,
  attractTrigger,
  onEnterLab,
}: Act1SimulationProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const clientLabelRef = useRef<HTMLDivElement | null>(null);
  const serverLabelRef = useRef<HTMLDivElement | null>(null);
  const quantumLabelRef = useRef<HTMLDivElement | null>(null);

  const [elapsed, setElapsed] = useState(0);
  const [stageIdx, setStageIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [protectionMode, setProtectionMode] = useState<SimProtectionMode>('rsa');
  const [webglLost, setWebglLost] = useState(false);

  // Mutable refs so the WebGL loop never restarts on UI state updates
  const timeRef = useRef(0);
  const playingRef = useRef(true);
  const lastStageRef = useRef(0);
  const userOrbitedRef = useRef(false);
  const cameraResetRef = useRef(false);
  const protectionRef = useRef<SimProtectionMode>('rsa');
  const dockCollapsedRef = useRef(false);
  const attractActiveRef = useRef(false);
  const attractHoldRef = useRef(0);

  playingRef.current = isPlaying;
  protectionRef.current = protectionMode;
  dockCollapsedRef.current = dockCollapsed;
  attractActiveRef.current = isAttractActive;

  // When global idle attract mode kicks in, smoothly reset and play alternating runs
  useEffect(() => {
    if (attractTrigger === 0) return;
    setDockCollapsed(false);
    setProtectionMode('rsa');
    protectionRef.current = 'rsa';
    timeRef.current = 0;
    lastStageRef.current = 0;
    attractHoldRef.current = 0;
    cameraResetRef.current = true;
    setElapsed(0);
    setStageIdx(0);
    playingRef.current = true;
    setIsPlaying(true);
  }, [attractTrigger]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === ' ') {
        if ((e.target as HTMLElement)?.tagName === 'BUTTON') return;
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL strictly for rendering cost & pacing
    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let viewW = container.clientWidth || window.innerWidth;
    let viewH = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(viewW, viewH);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglLost(true);
    };
    const onContextRestored = () => {
      setWebglLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const sceneObjs = buildNightshadeScene(renderer.capabilities.getMaxAnisotropy());
    const { scene } = sceneObjs;

    // Procedural studio environment reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(46, viewW / viewH, 0.1, 120);
    camera.position.set(0, 5.4, 14.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.9, 0.4);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 6.5;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minPolarAngle = 0.25;
    controls.addEventListener('start', () => {
      userOrbitedRef.current = true;
    });
    controls.update();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let lastNow = performance.now();
    let uiThrottle = 0;
    let ambientTime = 0;

    const handleResize = () => {
      if (!container || disposed) return;
      viewW = container.clientWidth || window.innerWidth;
      viewH = container.clientHeight || window.innerHeight;
      camera.aspect = viewW / viewH;
      camera.updateProjectionMatrix();
      renderer.setSize(viewW, viewH);
    };
    window.addEventListener('resize', handleResize);

    const projectLabel = (
      el: HTMLDivElement | null,
      worldPos: THREE.Vector3,
      hidden: boolean
    ) => {
      if (!el) return;
      if (hidden) {
        el.style.opacity = '0';
        return;
      }
      _projVec.copy(worldPos).project(camera);
      const inFront = _projVec.z >= -1 && _projVec.z <= 1;
      const sx = (_projVec.x * 0.5 + 0.5) * viewW;
      const sy = (-_projVec.y * 0.5 + 0.5) * viewH;
      const inBounds = sx > 40 && sx < viewW - 40 && sy > 36 && sy < viewH - 120;
      if (inFront && inBounds) {
        el.style.opacity = '1';
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
      } else {
        el.style.opacity = '0';
      }
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;

      const now = performance.now();
      const dt = Math.min((now - lastNow) / 1000, 0.1);
      lastNow = now;
      ambientTime += dt;

      if (playingRef.current) {
        timeRef.current = Math.min(TOTAL_DURATION, timeRef.current + dt);
        if (timeRef.current >= TOTAL_DURATION) {
          if (attractActiveRef.current) {
            // Hold briefly on Stage 4 so passersby read the ending, then alternate RSA <-> ML-KEM
            attractHoldRef.current += dt;
            if (attractHoldRef.current >= 2.6) {
              attractHoldRef.current = 0;
              const nextMode: SimProtectionMode =
                protectionRef.current === 'rsa' ? 'mlkem' : 'rsa';
              protectionRef.current = nextMode;
              setProtectionMode(nextMode);
              timeRef.current = 0;
              lastStageRef.current = 0;
              setStageIdx(0);
              setElapsed(0);
              cameraResetRef.current = true;
            }
          } else {
            playingRef.current = false;
            setIsPlaying(false);
          }
        }
      }

      const t = timeRef.current;
      const isProtected = protectionRef.current === 'mlkem';
      const currentStage = t < 4 ? 0 : t < 8 ? 1 : t < 12 ? 2 : 3;

      if (currentStage !== lastStageRef.current) {
        lastStageRef.current = currentStage;
        setStageIdx(currentStage);
      }

      uiThrottle += dt;
      if (uiThrottle >= 0.08 || !playingRef.current) {
        uiThrottle = 0;
        setElapsed(t);
      }

      // Gentle ambient motion for hero nodes
      const laptopPivot = sceneObjs.clientGroup.userData.chassisPivot as THREE.Group;
      if (laptopPivot) {
        laptopPivot.position.y = 1.65 + Math.sin(ambientTime * 1.4) * 0.09;
      }
      const serverCrown = sceneObjs.serverGroup.userData.crown as THREE.Mesh;
      if (serverCrown) {
        serverCrown.rotation.y = ambientTime * 0.85;
        serverCrown.position.y = 4.65 + Math.sin(ambientTime * 1.7 + 1) * 0.08;
      }

      // Tunnel energy pulses riding Client -> Server
      for (let i = 0; i < sceneObjs.tunnelPulses.length; i++) {
        const u = (ambientTime * 0.34 + i / sceneObjs.tunnelPulses.length) % 1;
        sceneObjs.tunnelCurve.getPointAt(u, _vecA);
        sceneObjs.tunnelCurve.getTangentAt(u, _tangent);
        const pulse = sceneObjs.tunnelPulses[i];
        pulse.position.copy(_vecA);
        _quat.setFromUnitVectors(_up, _tangent);
        pulse.quaternion.copy(_quat);
        (pulse.material as THREE.MeshBasicMaterial).color.copy(
          isProtected ? _colorEmerald : _colorCyan
        );
      }

      // Starfield drift
      sceneObjs.starfield.rotation.y = ambientTime * 0.018;

      // Story choreography by stage
      const attackIntensity =
        t < 4 ? 0 : t < 8 ? ((t - 4) / 4) * 0.38 : t < 12 ? 0.38 + ((t - 8) / 4) * 0.62 : 1;

      _colorTemp.copy(_colorViolet).lerp(_colorCrimson, attackIntensity);
      sceneObjs.quantum.ringBaseMat.color.copy(_colorTemp);
      sceneObjs.quantum.ringBaseMat.emissive.copy(_colorTemp);
      sceneObjs.quantum.coreMat.color.copy(_colorTemp);
      sceneObjs.quantum.coreMat.emissive.copy(_colorTemp);
      sceneObjs.quantum.wireIcoMat.color.copy(_colorTemp);
      sceneObjs.quantum.orbitRingMat.color.copy(_colorTemp);
      sceneObjs.quantum.orbitRingMat.emissive.copy(_colorTemp);
      sceneObjs.quantum.pMat.color.copy(_colorTemp);
      sceneObjs.corePointLight.color.copy(_colorTemp);
      sceneObjs.corePointLight.intensity = 2.8 + attackIntensity * 3.8;

      const spinSpeed = 0.7 + attackIntensity * 2.9;
      sceneObjs.quantum.torusKnot.rotation.x += dt * spinSpeed * 0.9;
      sceneObjs.quantum.torusKnot.rotation.y += dt * spinSpeed * 1.1;
      sceneObjs.quantum.wireIco.rotation.y -= dt * spinSpeed * 0.45;
      sceneObjs.quantum.orbitParticles.rotation.y += dt * spinSpeed * 0.6;
      for (let i = 0; i < sceneObjs.quantum.orbitRings.length; i++) {
        sceneObjs.quantum.orbitRings[i].rotation.z += dt * spinSpeed * (0.4 + i * 0.25);
        sceneObjs.quantum.orbitRings[i].rotation.x +=
          dt * spinSpeed * 0.18 * (i % 2 === 0 ? 1 : -1);
      }

      const ringColor = isProtected ? _colorEmerald : _colorCyan;

      // Stage 1: Encrypted golden packet travels Client -> Server
      if (t < 4) {
        const u = Math.min(1, t / 3.8);
        sceneObjs.tunnelCurve.getPointAt(u, _vecA);
        sceneObjs.packetGroup.position.copy(_vecA);
        sceneObjs.packetGroup.scale.setScalar(1);
        sceneObjs.packetCoreMat.color.copy(_colorGold);
        sceneObjs.packetCoreMat.emissive.setHex(0xf59e0b);
        sceneObjs.siphonPacket.visible = false;
        sceneObjs.siphonBeamMat.opacity = 0.06;
        sceneObjs.quantum.shockwaveMat.opacity = 0;
        sceneObjs.shatterPoints.visible = false;
        sceneObjs.packetDeflectDome.visible = false;

        sceneObjs.packetLatticeShield.visible = isProtected;
        if (isProtected) {
          sceneObjs.packetLatticeShield.rotation.y += dt * 1.4;
          sceneObjs.packetLatticeShield.rotation.x += dt * 0.6;
          sceneObjs.packetLatticeShield.scale.setScalar(1);
          sceneObjs.packetLatticeShieldMat.opacity = 0.62;
        }

        for (let i = 0; i < sceneObjs.packetShieldRings.length; i++) {
          const r = sceneObjs.packetShieldRings[i];
          r.visible = true;
          r.scale.setScalar(1);
          r.rotation.y += dt * (2.2 + i * 0.7);
          (r.material as THREE.MeshBasicMaterial).color.copy(ringColor);
          (r.material as THREE.MeshBasicMaterial).opacity = 0.92;
        }
      }
      // Stage 2: Harvest-Now, Decrypt-Later — red copy siphoned down into Quantum Core
      else if (t < 8) {
        const u = (t - 4) / 4;
        const mainU = Math.min(1, 0.5 + u * 0.5);
        sceneObjs.tunnelCurve.getPointAt(mainU, _vecA);
        sceneObjs.packetGroup.position.copy(_vecA);
        sceneObjs.packetGroup.scale.setScalar(0.92);
        sceneObjs.packetCoreMat.color.copy(_colorGold);
        sceneObjs.packetCoreMat.emissive.setHex(0xf59e0b);

        sceneObjs.siphonPacket.visible = true;
        sceneObjs.siphonCurve.getPointAt(Math.min(1, u * 1.08), _vecB);
        sceneObjs.siphonPacket.position.copy(_vecB);
        sceneObjs.siphonPacket.rotation.y += dt * 4.2;
        sceneObjs.siphonBeamMat.opacity = 0.35 + Math.sin(u * Math.PI) * 0.45;
        sceneObjs.quantum.shockwaveMat.opacity = 0;
        sceneObjs.shatterPoints.visible = false;
        sceneObjs.packetDeflectDome.visible = false;

        sceneObjs.packetLatticeShield.visible = isProtected;
        if (isProtected) {
          sceneObjs.packetLatticeShield.rotation.y += dt * 1.5;
          sceneObjs.packetLatticeShield.scale.setScalar(1);
          sceneObjs.packetLatticeShieldMat.opacity = 0.65;
        }

        for (const r of sceneObjs.packetShieldRings) {
          r.visible = true;
          r.scale.setScalar(1);
          r.rotation.y += dt * 2.5;
          (r.material as THREE.MeshBasicMaterial).color.copy(ringColor);
          (r.material as THREE.MeshBasicMaterial).opacity = 0.9;
        }
      }
      // Stage 3: Q-Day Attack — RSA shatters OR ML-KEM deflects!
      else if (t < 12) {
        const u = (t - 8) / 4;
        sceneObjs.siphonPacket.visible = false;
        sceneObjs.siphonBeamMat.opacity = 0.25 * (1 - u);
        sceneObjs.packetGroup.position.set(0, 2.75 - Math.sin(u * Math.PI * 0.5) * 0.55, 2.1);

        // Expanding Shor's shockwave from the Quantum Core
        const waveScale = 0.8 + u * 6.4;
        sceneObjs.quantum.shockwave.scale.set(waveScale, waveScale, 1);
        sceneObjs.quantum.shockwaveMat.opacity = Math.max(0, (1 - u) * 0.85);

        if (isProtected) {
          // Deflection sequence: shield holds strong and flashes emerald!
          sceneObjs.packetCoreMat.color.copy(_colorGold);
          sceneObjs.packetCoreMat.emissive.setHex(0x10b981);

          sceneObjs.packetLatticeShield.visible = true;
          sceneObjs.packetLatticeShield.rotation.y += dt * 3.2;
          sceneObjs.packetLatticeShield.rotation.x += dt * 1.4;
          sceneObjs.packetLatticeShield.scale.setScalar(1 + Math.sin(u * Math.PI) * 0.16);
          sceneObjs.packetLatticeShieldMat.opacity = 0.88;

          sceneObjs.packetDeflectDome.visible = true;
          const domePulse = 1 + u * 0.85;
          sceneObjs.packetDeflectDome.scale.setScalar(domePulse);
          sceneObjs.packetDeflectDomeMat.opacity = Math.max(0, Math.sin(u * Math.PI) * 0.36);

          for (let i = 0; i < sceneObjs.packetShieldRings.length; i++) {
            const r = sceneObjs.packetShieldRings[i];
            r.visible = true;
            r.scale.setScalar(1.06 + Math.sin(u * Math.PI * 2) * 0.05);
            r.rotation.y += dt * (4.2 + i);
            (r.material as THREE.MeshBasicMaterial).color.copy(_colorEmerald);
            (r.material as THREE.MeshBasicMaterial).opacity = 0.96;
          }

          // Emerald deflection sparks
          sceneObjs.shatterPoints.visible = true;
          sceneObjs.shatterMat.color.copy(_colorEmerald);
          sceneObjs.shatterMat.opacity = Math.max(0, (1 - u) * 0.9);
        } else {
          // Classical RSA shatter!
          sceneObjs.packetCoreMat.color.copy(_colorGold).lerp(_colorCrimson, u);
          sceneObjs.packetCoreMat.emissive.copy(_colorCrimson);
          sceneObjs.packetLatticeShield.visible = false;
          sceneObjs.packetDeflectDome.visible = false;

          for (let i = 0; i < sceneObjs.packetShieldRings.length; i++) {
            const r = sceneObjs.packetShieldRings[i];
            r.visible = u < 0.72;
            r.scale.setScalar(1 + u * 2.6);
            r.rotation.x += dt * 6;
            r.rotation.z += dt * 4;
            (r.material as THREE.MeshBasicMaterial).color.copy(_colorCrimson);
            (r.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - u * 1.45);
          }

          sceneObjs.shatterPoints.visible = true;
          sceneObjs.shatterMat.color.copy(_colorCrimson);
          sceneObjs.shatterMat.opacity = Math.max(0, 1 - u * 0.75);
        }

        const posAttr = sceneObjs.shatterPoints.geometry.getAttribute(
          'position'
        ) as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const vel = sceneObjs.shatterVelocities;
        for (let i = 0; i < posAttr.count; i++) {
          const st = u * 2.2;
          arr[i * 3] = vel[i * 3] * st * (isProtected ? 1.25 : 1);
          arr[i * 3 + 1] = 2.15 + vel[i * 3 + 1] * st - 1.6 * st * st * 0.35;
          arr[i * 3 + 2] = 2.1 + vel[i * 3 + 2] * st * (isProtected ? 1.25 : 1);
        }
        posAttr.needsUpdate = true;
      }
      // Stage 4: Final dramatic state (Exposed Crimson vs Protected Emerald)
      else {
        const u = (t - 12) / 4;
        sceneObjs.siphonPacket.visible = false;
        sceneObjs.siphonBeamMat.opacity = 0.08;
        sceneObjs.packetGroup.position.set(0, 2.25 + Math.sin(ambientTime * 2.2) * 0.14, 2.1);
        sceneObjs.shatterPoints.visible = false;

        if (isProtected) {
          sceneObjs.packetGroup.scale.setScalar(1.12);
          sceneObjs.packetCoreMat.color.copy(_colorGold);
          sceneObjs.packetCoreMat.emissive.setHex(0x10b981);
          sceneObjs.packetLatticeShield.visible = true;
          sceneObjs.packetLatticeShield.rotation.y += dt * 1.1;
          sceneObjs.packetLatticeShield.scale.setScalar(1.06 + Math.sin(ambientTime * 2.6) * 0.04);
          sceneObjs.packetLatticeShieldMat.opacity = 0.78;
          sceneObjs.packetDeflectDome.visible = true;
          sceneObjs.packetDeflectDome.scale.setScalar(1.02 + Math.sin(ambientTime * 2.1) * 0.04);
          sceneObjs.packetDeflectDomeMat.opacity = 0.14;
          for (const r of sceneObjs.packetShieldRings) {
            r.visible = true;
            r.scale.setScalar(1.05);
            r.rotation.y += dt * 1.8;
            (r.material as THREE.MeshBasicMaterial).color.copy(_colorEmerald);
            (r.material as THREE.MeshBasicMaterial).opacity = 0.92;
          }
          sceneObjs.quantum.shockwaveMat.opacity = 0;
        } else {
          sceneObjs.packetGroup.scale.setScalar(1.18 + Math.sin(ambientTime * 3.5) * 0.06);
          sceneObjs.packetCoreMat.color.copy(_colorCrimson);
          sceneObjs.packetCoreMat.emissive.copy(_colorCrimson);
          sceneObjs.packetLatticeShield.visible = false;
          sceneObjs.packetDeflectDome.visible = false;
          for (const r of sceneObjs.packetShieldRings) {
            r.visible = false;
          }
          const waveLoop = (u * 1.6) % 1;
          sceneObjs.quantum.shockwave.scale.set(1 + waveLoop * 4.5, 1 + waveLoop * 4.5, 1);
          sceneObjs.quantum.shockwaveMat.opacity = (1 - waveLoop) * 0.35;
        }
      }

      // Smooth damped camera choreography unless user drags to orbit
      if (cameraResetRef.current) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, 0, 5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, 5.4, 5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, 14.2, 5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, 0, 5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, 1.9, 5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, 0.4, 5, dt);
        if (camera.position.distanceTo(_vecA.set(0, 5.4, 14.2)) < 0.08) {
          cameraResetRef.current = false;
          userOrbitedRef.current = false;
        }
      } else if (!userOrbitedRef.current) {
        let tx = 0;
        let ty = 5.4;
        let tz = 14.2;
        if (t < 4) {
          tx = Math.sin(t * 0.3) * 1.8;
          ty = 5.1;
          tz = 13.8;
        } else if (t < 8) {
          tx = 2.6;
          ty = 4.6;
          tz = 11.8;
        } else if (t < 12) {
          const shakeScale = isProtected ? 0.08 : 0.24;
          const shake = Math.sin(ambientTime * 55) * Math.max(0, 1 - (t - 8) / 2.2) * shakeScale;
          tx = -2.2 + shake;
          ty = 4.2 + shake * 0.6;
          tz = 10.6;
        } else {
          tx = Math.sin(ambientTime * 0.25) * 1.6;
          ty = 4.5;
          tz = 11.2;
        }
        camera.position.x = THREE.MathUtils.damp(camera.position.x, tx, 2.2, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, ty, 2.2, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, tz, 2.2, dt);
      }

      controls.update();
      renderer.render(scene, camera);

      // Update floating 3D callout labels directly on DOM transforms (zero React re-renders)
      const hideLabels = dockCollapsedRef.current;
      projectLabel(clientLabelRef.current, sceneObjs.clientAnchor, hideLabels);
      projectLabel(serverLabelRef.current, sceneObjs.serverAnchor, hideLabels);
      projectLabel(quantumLabelRef.current, sceneObjs.quantumAnchor, hideLabels);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      envTex.dispose();
      sceneObjs.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const stages = getAct1Stages(protectionMode, audienceMode);
  const currentStage = stages[stageIdx];
  const progressPct = Math.min(100, (elapsed / TOTAL_DURATION) * 100);

  const handleReplay = (mode: SimProtectionMode = protectionMode) => {
    setProtectionMode(mode);
    protectionRef.current = mode;
    timeRef.current = 0;
    lastStageRef.current = 0;
    attractHoldRef.current = 0;
    cameraResetRef.current = true;
    setElapsed(0);
    setStageIdx(0);
    playingRef.current = true;
    setIsPlaying(true);
  };

  const handleJumpStage = (index: number) => {
    const targetTime = stages[index].start + 0.05;
    timeRef.current = targetTime;
    lastStageRef.current = index;
    setElapsed(targetTime);
    setStageIdx(index);
    playingRef.current = true;
    setIsPlaying(true);
  };

  const accentClasses =
    currentStage.accent === 'emerald'
      ? 'border-emerald-400/50 text-emerald-300 shadow-[0_0_40px_rgba(52,211,153,0.2)]'
      : currentStage.accent === 'crimson'
        ? 'border-rose-500/45 text-rose-300 shadow-[0_0_40px_rgba(244,63,94,0.22)]'
        : currentStage.accent === 'violet'
          ? 'border-violet-400/45 text-violet-300 shadow-[0_0_40px_rgba(167,139,250,0.2)]'
          : 'border-sky-400/45 text-sky-300 shadow-[0_0_40px_rgba(56,189,248,0.18)]';

  const progressFill =
    currentStage.accent === 'emerald'
      ? 'from-emerald-400 via-teal-300 to-emerald-300'
      : currentStage.accent === 'crimson'
        ? 'from-violet-400 via-rose-500 to-rose-400'
        : currentStage.accent === 'violet'
          ? 'from-sky-400 via-violet-400 to-violet-300'
          : 'from-sky-400 to-emerald-400';

  const isAttackHot = stageIdx >= 2;

  return (
    <section
      className="relative h-[calc(100dvh-64px)] min-h-[580px] w-full overflow-hidden bg-[#04070d]"
      aria-label="Act 1: 3D Harvest-Now Decrypt-Later Simulation"
    >
      {/* Isolated WebGL canvas container */}
      <div
        ref={mountRef}
        className="h-full w-full cursor-grab touch-none active:cursor-grabbing"
      />

      {/* Floating 3D Callout Labels (DOM projected at 60fps, zero center clutter) */}
      <div
        ref={clientLabelRef}
        className="pointer-events-none absolute top-0 left-0 z-10 rounded-lg border border-sky-400/45 bg-[#050a14]/88 px-2.5 py-1 text-center transition-opacity duration-200"
        style={{ opacity: 0 }}
      >
        <div className="font-display text-xs font-bold whitespace-nowrap text-sky-200">
          {audienceMode === 'simple' ? 'Your Device' : 'Client · TLS 1.3'}
        </div>
      </div>

      <div
        ref={serverLabelRef}
        className="pointer-events-none absolute top-0 left-0 z-10 rounded-lg border border-emerald-400/45 bg-[#050a14]/88 px-2.5 py-1 text-center transition-opacity duration-200"
        style={{ opacity: 0 }}
      >
        <div className="font-display text-xs font-bold whitespace-nowrap text-emerald-200">
          {audienceMode === 'simple' ? 'Website Server' : 'Cloud Server'}
        </div>
      </div>

      <div
        ref={quantumLabelRef}
        className={`pointer-events-none absolute top-0 left-0 z-10 rounded-lg border bg-[#050a14]/90 px-2.5 py-1 text-center transition-colors duration-300 ${
          isAttackHot ? 'border-rose-400/70' : 'border-violet-400/45'
        }`}
        style={{ opacity: 0 }}
      >
        <div
          className={`font-display text-xs font-bold whitespace-nowrap ${
            isAttackHot ? 'text-rose-200' : 'text-violet-200'
          }`}
        >
          {audienceMode === 'simple' ? "Hacker's Quantum Vault" : 'Quantum Attacker Core'}
        </div>
      </div>

      {webglLost && (
        <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center bg-[#04070d]/90">
          <div className="rounded-xl border border-rose-500/40 bg-[#0b101b] px-6 py-4 text-center">
            <p className="font-display text-lg font-semibold text-white">
              3D graphics context paused
            </p>
            <p className="mt-1 text-sm text-slate-300">
              Reload or jump directly into the lab below.
            </p>
          </div>
        </div>
      )}

      {/* Minimal top-left orientation hint + Simple/Judge toggle */}
      <div className="absolute top-4 left-4 z-20 flex flex-wrap items-center gap-2.5 sm:top-5 sm:left-6">
        <div className="pointer-events-none rounded-lg border border-white/10 bg-[#050a14]/84 px-3 py-1.5 text-xs text-slate-200">
          <span className="font-display font-semibold tracking-wide text-white">Act 1</span>
          <span className="mx-2 text-slate-500">·</span>
          <span className="text-slate-300">
            {protectionMode === 'mlkem' ? 'Quantum-Safe Shield' : 'RSA Attack Story'}
          </span>
        </div>

        <AudienceToggle mode={audienceMode} onChange={onChangeAudienceMode} compact />

        <div className="pointer-events-none hidden items-center gap-1.5 rounded-lg border border-white/10 bg-[#050a14]/78 px-3 py-1.5 text-xs text-slate-300 lg:flex">
          <Move3d className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
          <span>Drag to orbit</span>
        </div>
      </div>

      {/* Prominent Stage 4 CTA (Before/After hero moment!) */}
      {stageIdx === 3 && (
        <div className="animate-spring-in absolute top-16 left-1/2 z-20 flex -translate-x-1/2 flex-wrap items-center justify-center gap-2.5 sm:top-5 sm:right-6 sm:left-auto sm:translate-x-0">
          {protectionMode === 'rsa' ? (
            <button
              type="button"
              onClick={() => handleReplay('mlkem')}
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-300/60 bg-emerald-400 px-4 py-2.5 font-display text-xs font-bold tracking-wide text-slate-950 shadow-[0_0_28px_rgba(52,211,153,0.45)] transition hover:scale-[1.03] hover:bg-emerald-300 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-300 sm:text-sm"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Replay with Quantum-Safe Shield</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onEnterLab}
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-sky-300/60 bg-sky-400 px-5 py-2.5 font-display text-xs font-bold tracking-wide text-slate-950 shadow-[0_0_28px_rgba(56,189,248,0.45)] transition hover:scale-[1.03] hover:bg-sky-300 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-300 sm:text-sm"
            >
              <span>Enter Nightshade Lab</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {/* Unified Collapsible Bottom Dock */}
      <div
        className={`absolute bottom-3 left-1/2 z-20 w-[min(940px,calc(100%-24px))] -translate-x-1/2 transition-transform duration-300 ease-out sm:bottom-5 ${
          dockCollapsed ? 'translate-y-[calc(100%-36px)]' : 'translate-y-0'
        }`}
      >
        {/* Collapse Toggle Tab */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="flex cursor-pointer items-center gap-1.5 rounded-t-lg border border-b-0 border-white/15 bg-[#050a14]/92 px-3.5 py-1.5 text-xs font-medium text-slate-300 transition hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"
            aria-expanded={!dockCollapsed}
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Show Captions &amp; Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hide HUD</span>
              </>
            )}
          </button>
        </div>

        {/* Main Dock Panel (solid semi-opaque obsidian surface over WebGL) */}
        <div className={`rounded-2xl border bg-[#050a14]/92 p-4 sm:p-5 ${accentClasses}`}>
          {/* Top metadata row: Stage, Protection Mode Switch, Stage Jump Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="font-semibold">{currentStage.label}</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="tabular-nums text-slate-400">
                {elapsed.toFixed(1)}s / {TOTAL_DURATION.toFixed(0)}s
              </span>
              {isAttractActive && (
                <>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="text-sky-300">Auto-Looping</span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Classical RSA vs Quantum-Safe ML-KEM Switch */}
              <div
                role="group"
                aria-label="Simulation encryption mode"
                className="inline-flex items-center gap-0.5 rounded-lg border border-white/15 bg-slate-900/90 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => handleReplay('rsa')}
                  className={`flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition whitespace-nowrap shrink-0 ${
                    protectionMode === 'rsa'
                      ? 'bg-rose-500/25 text-rose-200 ring-1 ring-rose-400/50'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                  <span>{audienceMode === 'simple' ? 'Old Lock' : 'RSA-2048'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleReplay('mlkem')}
                  className={`flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition whitespace-nowrap shrink-0 ${
                    protectionMode === 'mlkem'
                      ? 'bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/50'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  <span>{audienceMode === 'simple' ? 'Safe Shield' : 'ML-KEM'}</span>
                </button>
              </div>

              {/* Interactive Stage Numbers */}
              <div className="flex items-center gap-1">
                {stages.map((st) => {
                  const active = st.index === stageIdx;
                  return (
                    <button
                      key={st.index}
                      type="button"
                      onClick={() => handleJumpStage(st.index)}
                      className={`cursor-pointer rounded-md px-2 py-1 font-mono text-xs font-medium transition whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 ${
                        active
                          ? st.accent === 'emerald'
                            ? 'bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/50'
                            : st.accent === 'crimson'
                              ? 'bg-rose-500/25 text-rose-200 ring-1 ring-rose-400/50'
                              : st.accent === 'violet'
                                ? 'bg-violet-500/25 text-violet-200 ring-1 ring-violet-400/50'
                                : 'bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/50'
                          : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                      }`}
                    >
                      {st.index + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Caption Copy */}
          <div className="mt-2.5">
            <h2 className="font-display text-lg font-bold tracking-tight text-white sm:text-2xl">
              {currentStage.title}
            </h2>
            <p className="mt-1 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-[15px]">
              {currentStage.caption}
            </p>
          </div>

          {/* Glowing Progress Bar */}
          <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-slate-800/90">
            <div
              className={`h-full rounded-full bg-gradient-to-r transition-[width] duration-100 ease-linear ${progressFill}`}
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Bottom Controls Row */}
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (timeRef.current >= TOTAL_DURATION) {
                    handleReplay(protectionMode);
                  } else {
                    setIsPlaying((p) => !p);
                  }
                }}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/10 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Play</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleReplay(protectionMode)}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Replay 3D</span>
              </button>

              <button
                type="button"
                onClick={onToggleAttractMode}
                aria-pressed={attractModeEnabled}
                className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-400 ${
                  attractModeEnabled
                    ? 'border-sky-400/45 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
                    : 'border-white/15 bg-white/5 text-slate-400 hover:text-slate-200'
                }`}
                title="Automatically loops the 3D attack and shield stories after 45s of inactivity"
              >
                <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Auto-Loop {attractModeEnabled ? 'On' : 'Off'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onEnterLab}
                className={`flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                  stageIdx === 3
                    ? 'bg-emerald-400 text-slate-950 shadow-[0_0_24px_rgba(52,211,153,0.4)] hover:bg-emerald-300'
                    : 'border border-sky-400/40 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
                }`}
              >
                {stageIdx === 3 ? (
                  <>
                    <span>Enter Nightshade Lab</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Skip Intro</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
