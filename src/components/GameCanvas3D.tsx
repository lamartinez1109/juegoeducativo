import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  BRIDGES,
  ELEMENTAL_PICKUPS,
  ELEMENTS,
  ISLANDS,
  PORTAL_NODES,
  SPARK_PICKUPS,
} from '../data/worldConfig';
import {
  createAmbientWorldDecor,
  createBridgeGroup,
  createElementOrb,
  createFloatingIslandGroup,
  createGuardianAvatar,
  createNpcMentor,
  createPortalArch,
  createSparkStar,
} from '../three/proceduralModels';
import { createProceduralTextures } from '../three/proceduralTextures';
import {
  CraftToolId,
  ElementId,
  IslandConfig,
  IslandId,
  PortalNode,
} from '../types/game';
import { soundFx } from '../utils/soundFx';

interface PlayerSim {
  x: number;
  y: number;
  z: number;
  vz: number;
  vx: number;
  vy: number;
  yaw: number;
  walkPhase: number;
  lastSafeX: number;
  lastSafeY: number;
  rescueTimer: number;
  shieldTimer: number;
  mesh: THREE.Group;
}

interface BurstParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
}

interface GameCanvas3DProps {
  paused: boolean;
  coopActive: boolean;
  cameraOverview: boolean;
  craftedTools: CraftToolId[];
  collectedElementIds: string[];
  collectedSparkIds: string[];
  completedPortalIds: string[];
  onToggleCoop: (active: boolean) => void;
  onCollectElement: (pickupId: string, element: ElementId) => void;
  onCollectSpark: (sparkId: string) => void;
  onOpenPortal: (portal: PortalNode, island: IslandId, portalIndexOnIsland: number) => void;
  onOpenAlchemy: () => void;
  onIslandChange: (island: IslandConfig) => void;
  onPlayerMove?: (pos: { x: number; z: number; p2x?: number; p2z?: number; yaw: number }) => void;
  onStatusToast: (msg: string) => void;
  onNpcTalk: (island: IslandConfig) => void;
  rescueTriggerNonce: number;
  jumpTriggerNonce: number;
}

// Reusable module-scope math objects (Zero GC inside render loop)
const _raycaster = new THREE.Raycaster();
const _pointer = new THREE.Vector2();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _planeHit = new THREE.Vector3();
const _camTargetPos = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();
const _currentLook = new THREE.Vector3(10.0, 0.5, 29.5);

function isOnIsland(x: number, z: number): IslandConfig | null {
  for (const isl of ISLANDS) {
    if (x >= isl.x && x <= isl.x + isl.width && z >= isl.y && z <= isl.y + isl.height) {
      return isl;
    }
  }
  return null;
}

function isOnUnlockedBridge(x: number, z: number, craftedTools: CraftToolId[]): boolean {
  for (const br of BRIDGES) {
    if (br.requiredTool && !craftedTools.includes(br.requiredTool)) continue;
    const minX = Math.min(br.x1, br.x2) - 0.85;
    const maxX = Math.max(br.x1, br.x2) + 0.85;
    const minZ = Math.min(br.y1, br.y2) - 0.85;
    const maxZ = Math.max(br.y1, br.y2) + 0.85;
    if (x >= minX && x <= maxX && z >= minZ && z <= maxZ) {
      return true;
    }
  }
  return false;
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

export const GameCanvas3D: React.FC<GameCanvas3DProps> = ({
  paused,
  coopActive,
  cameraOverview,
  craftedTools,
  collectedElementIds,
  collectedSparkIds,
  completedPortalIds,
  onToggleCoop,
  onCollectElement,
  onCollectSpark,
  onOpenPortal,
  onOpenAlchemy,
  onIslandChange,
  onPlayerMove,
  onStatusToast,
  onNpcTalk,
  rescueTriggerNonce,
  jumpTriggerNonce,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [nearbyPortalHint, setNearbyPortalHint] = useState<string | null>(null);

  const keysRef = useRef<Record<string, boolean>>({});
  const clickTargetRef = useRef<{ x: number; z: number } | null>(null);
  const currentIslandIdRef = useRef<IslandId>('oasis_esmeralda');
  const p1SimRef = useRef<PlayerSim | null>(null);
  const p2SimRef = useRef<PlayerSim | null>(null);
  const spawnBurstRef = useRef<((x: number, y: number, z: number, color: number) => void) | null>(null);

  const propsRef = useRef({
    paused,
    coopActive,
    cameraOverview,
    craftedTools,
    collectedElementIds,
    collectedSparkIds,
    completedPortalIds,
    onToggleCoop,
    onCollectElement,
    onCollectSpark,
    onOpenPortal,
    onOpenAlchemy,
    onIslandChange,
    onPlayerMove,
    onStatusToast,
    onNpcTalk,
  });
  propsRef.current = {
    paused,
    coopActive,
    cameraOverview,
    craftedTools,
    collectedElementIds,
    collectedSparkIds,
    completedPortalIds,
    onToggleCoop,
    onCollectElement,
    onCollectSpark,
    onOpenPortal,
    onOpenAlchemy,
    onIslandChange,
    onPlayerMove,
    onStatusToast,
    onNpcTalk,
  };

  // Trigger rescue from HUD button
  useEffect(() => {
    if (rescueTriggerNonce > 0 && p1SimRef.current) {
      const p1 = p1SimRef.current;
      p1.x = p1.lastSafeX;
      p1.z = p1.lastSafeY;
      p1.y = 1.2;
      p1.vz = 0;
      p1.rescueTimer = 1.0;
      if (p2SimRef.current && propsRef.current.coopActive) {
        const p2 = p2SimRef.current;
        p2.x = p1.lastSafeX + 0.8;
        p2.z = p1.lastSafeY + 0.6;
        p2.y = 1.2;
        p2.vz = 0;
        p2.rescueTimer = 1.0;
      }
      spawnBurstRef.current?.(p1.x, 1.0, p1.z, 0x38bdf8);
      soundFx.rescue();
      propsRef.current.onStatusToast('¡Rescate mágico! Volviste a tierra firme sobre la brisa andina.');
    }
  }, [rescueTriggerNonce]);

  // Trigger jump from HUD button
  useEffect(() => {
    if (jumpTriggerNonce > 0 && p1SimRef.current && !propsRef.current.paused) {
      if (p1SimRef.current.y <= 0.03) {
        p1SimRef.current.vz = 6.2;
        soundFx.jump();
      }
    }
  }, [jumpTriggerNonce]);

  // Keyboard handling
  useEffect(() => {
    const handleInteract = (who: 'p1' | 'p2') => {
      const {
        paused: isPaused,
        craftedTools: tools,
        onOpenPortal: openPortal,
        onOpenAlchemy: openAlchemy,
        onNpcTalk: talkNpc,
        onStatusToast: toast,
      } = propsRef.current;
      if (isPaused) return;
      const actor = who === 'p1' ? p1SimRef.current : p2SimRef.current;
      if (!actor) return;

      // 1. Check nearby portal
      let nearestPortal: PortalNode | null = null;
      let nearestDist = 1.9;
      for (const node of PORTAL_NODES) {
        const d = Math.hypot(actor.x - node.x, actor.z - node.y);
        if (d < nearestDist) {
          nearestDist = d;
          nearestPortal = node;
        }
      }
      if (nearestPortal) {
        const islandPortals = PORTAL_NODES.filter((n) => n.island === nearestPortal!.island);
        const idx = islandPortals.findIndex((n) => n.id === nearestPortal!.id);
        openPortal(nearestPortal, nearestPortal.island, Math.max(0, idx));
        return;
      }

      // 2. Check nearby NPC
      for (const isl of ISLANDS) {
        const npcX = isl.x + isl.width * 0.5;
        const npcZ = isl.y + 1.8;
        if (Math.hypot(actor.x - npcX, actor.z - npcZ) < 2.0) {
          talkNpc(isl);
          return;
        }
      }

      // 3. Check locked bridge nearby
      for (const br of BRIDGES) {
        if (br.requiredTool && !tools.includes(br.requiredTool)) {
          const midX = (br.x1 + br.x2) * 0.5;
          const midZ = (br.y1 + br.y2) * 0.5;
          if (Math.hypot(actor.x - midX, actor.z - midZ) < 3.0) {
            openAlchemy();
            toast('Combiná 2 elementos en la Varita Alquímica para activar este paso.');
            return;
          }
        }
      }

      // 4. P2 co-op aura
      if (who === 'p2' && p1SimRef.current && p2SimRef.current) {
        p1SimRef.current.shieldTimer = 4.5;
        p2SimRef.current.shieldTimer = 4.5;
        spawnBurstRef.current?.(p2SimRef.current.x, 0.8, p2SimRef.current.z, 0xfbbf24);
        soundFx.coopJoin();
        toast('¡Aura Cooperativa 2P activada! Velocidad e imán de chispas por 4.5 segundos.');
        return;
      }

      openAlchemy();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const code = e.code;
      keysRef.current[code] = true;

      if (
        code === 'Space' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight'
      ) {
        if (!propsRef.current.paused) e.preventDefault();
      }
      if (e.repeat) return;

      if (code === 'Enter') {
        e.preventDefault();
        const next = !propsRef.current.coopActive;
        propsRef.current.onToggleCoop(next);
        if (next && p1SimRef.current && p2SimRef.current) {
          p2SimRef.current.x = p1SimRef.current.x + 0.85;
          p2SimRef.current.z = p1SimRef.current.z + 0.65;
          p2SimRef.current.lastSafeX = p1SimRef.current.lastSafeX;
          p2SimRef.current.lastSafeY = p1SimRef.current.lastSafeY;
          p2SimRef.current.y = 0.8;
          spawnBurstRef.current?.(p2SimRef.current.x, 0.8, p2SimRef.current.z, 0xf59e0b);
          soundFx.coopJoin();
          propsRef.current.onStatusToast(
            '¡Jugador 2 se sumó en 3D! Flechas + M (saltar) + K (aura/ayuda).'
          );
        } else {
          propsRef.current.onStatusToast('Jugador 2 descansó. Presioná ENTER para sumarte otra vez.');
        }
        return;
      }

      if (propsRef.current.paused) return;

      if (code === 'Space' && p1SimRef.current && p1SimRef.current.y <= 0.03) {
        p1SimRef.current.vz = 6.2;
        soundFx.jump();
      }
      if (code === 'KeyM' && propsRef.current.coopActive && p2SimRef.current && p2SimRef.current.y <= 0.03) {
        p2SimRef.current.vz = 6.2;
        soundFx.jump();
      }
      if (code === 'KeyE') handleInteract('p1');
      if (code === 'KeyK' && propsRef.current.coopActive) handleInteract('p2');
      if (code === 'KeyR' && p1SimRef.current) {
        const p1 = p1SimRef.current;
        p1.x = p1.lastSafeX;
        p1.z = p1.lastSafeY;
        p1.y = 1.1;
        p1.vz = 0;
        p1.rescueTimer = 0.8;
        spawnBurstRef.current?.(p1.x, 0.9, p1.z, 0x38bdf8);
        soundFx.rescue();
        propsRef.current.onStatusToast('Rescate mágico instantáneo completado.');
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Main Three.js WebGL setup & loop
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.75));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || 800, container.clientHeight || 600);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onLost);
    renderer.domElement.addEventListener('webglcontextrestored', onRestored);

    const scene = new THREE.Scene();
    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());
    scene.background = textures.skyBackdrop;
    scene.fog = new THREE.FogExp2(0xdbeafe, 0.0085);

    // Studio IBL environment map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      44,
      (container.clientWidth || 800) / (container.clientHeight || 600),
      0.2,
      180
    );
    camera.position.set(18, 16.5, 41);
    camera.lookAt(_currentLook);

    // Warm/cool 3-point lighting rig
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x92400e, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.55);
    keyLight.position.set(28, 34, 28);
    keyLight.target.position.set(21, 0, 19.5);
    scene.add(keyLight.target);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 4;
    keyLight.shadow.camera.far = 95;
    keyLight.shadow.camera.left = -32;
    keyLight.shadow.camera.right = 32;
    keyLight.shadow.camera.top = 32;
    keyLight.shadow.camera.bottom = -32;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.55);
    rimLight.position.set(-14, 14, -14);
    scene.add(rimLight);

    // Build 4 Mendoza floating islands
    const islandGroups: { cfg: IslandConfig; group: THREE.Group }[] = [];
    for (const isl of ISLANDS) {
      const grp = createFloatingIslandGroup(isl, textures);
      scene.add(grp);
      islandGroups.push({ cfg: isl, group: grp });
    }

    // Build bridges
    const bridgeMap = new Map<string, THREE.Group>();
    for (const br of BRIDGES) {
      const bg = createBridgeGroup(br);
      scene.add(bg);
      bridgeMap.set(br.id, bg);
    }

    // Build clouds & distant Andes
    const clouds = createAmbientWorldDecor(scene);

    // Build NPC mentors
    const npcColors: Record<IslandId, { tunic: number; hat: number }> = {
      oasis_esmeralda: { tunic: 0x059669, hat: 0xfbbf24 },
      diques_flotantes: { tunic: 0x0284c7, hat: 0xfde047 },
      desierto_secano: { tunic: 0xd97706, hat: 0x10b981 },
      cordillera_cristal: { tunic: 0x475569, hat: 0x22d3ee },
    };
    const npcList: { isl: IslandConfig; group: THREE.Group }[] = [];
    for (const isl of ISLANDS) {
      const nc = npcColors[isl.id];
      const npc = createNpcMentor(nc.tunic, nc.hat, textures.contactShadow);
      npc.position.set(isl.x + isl.width * 0.5, 0, isl.y + 1.8);
      scene.add(npc);
      npcList.push({ isl, group: npc });
    }

    // Build 12 Portals
    const portalMap = new Map<string, { node: PortalNode; group: THREE.Group }>();
    const clickablePortals: THREE.Object3D[] = [];
    for (const node of PORTAL_NODES) {
      const pg = createPortalArch(textures.contactShadow);
      pg.position.set(node.x, 0, node.y);
      pg.userData.portalNode = node;
      // Invisible proxy hit cylinder for effortless kid-friendly clicking
      const hitBox = new THREE.Mesh(
        new THREE.CylinderGeometry(1.05, 1.05, 2.2, 10),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitBox.position.y = 1.1;
      hitBox.userData.portalNode = node;
      pg.add(hitBox);
      clickablePortals.push(hitBox);
      scene.add(pg);
      portalMap.set(node.id, { node, group: pg });
    }

    // Build Element pickups
    const elementPickupsMap = new Map<string, THREE.Group>();
    for (const el of ELEMENTAL_PICKUPS) {
      const orb = createElementOrb(el.element);
      orb.position.set(el.x, 0.55, el.y);
      scene.add(orb);
      elementPickupsMap.set(el.id, orb);
    }

    // Build Spark pickups
    const sparkPickupsMap = new Map<string, THREE.Group>();
    for (const sp of SPARK_PICKUPS) {
      const st = createSparkStar();
      st.position.set(sp.x, 0.5, sp.y);
      scene.add(st);
      sparkPickupsMap.set(sp.id, st);
    }

    // Build P1 and P2 3D Avatars on Oasis Esmeralda center (10, 29.5)
    const p1Mesh = createGuardianAvatar(0x0284c7, 0x38bdf8, 0xfbbf24, textures.contactShadow);
    p1Mesh.position.set(10.0, 0, 29.5);
    scene.add(p1Mesh);
    p1SimRef.current = {
      x: 10.0,
      y: 0,
      z: 29.5,
      vz: 0,
      vx: 0,
      vy: 0,
      yaw: 0,
      walkPhase: 0,
      lastSafeX: 10.0,
      lastSafeY: 29.5,
      rescueTimer: 0,
      shieldTimer: 0,
      mesh: p1Mesh,
    };

    const p2Mesh = createGuardianAvatar(0xd97706, 0xfbbf24, 0x10b981, textures.contactShadow);
    p2Mesh.position.set(11.1, 0, 30.2);
    p2Mesh.visible = propsRef.current.coopActive;
    scene.add(p2Mesh);
    p2SimRef.current = {
      x: 11.1,
      y: 0,
      z: 30.2,
      vz: 0,
      vx: 0,
      vy: 0,
      yaw: 0,
      walkPhase: 0,
      lastSafeX: 11.1,
      lastSafeY: 30.2,
      rescueTimer: 0,
      shieldTimer: 0,
      mesh: p2Mesh,
    };

    // Lightweight pooled celebration particle bursts
    const burstGeo = new THREE.SphereGeometry(0.11, 6, 6);
    const activeBursts: BurstParticle[] = [];
    spawnBurstRef.current = (bx: number, by: number, bz: number, colorHex: number) => {
      for (let i = 0; i < 10; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: colorHex });
        const m = new THREE.Mesh(burstGeo, mat);
        m.position.set(bx, by, bz);
        scene.add(m);
        const angle = (i / 10) * Math.PI * 2 + Math.random() * 0.4;
        const speed = 1.6 + Math.random() * 2.1;
        activeBursts.push({
          mesh: m,
          vx: Math.cos(angle) * speed,
          vy: 2.2 + Math.random() * 2.4,
          vz: Math.sin(angle) * speed,
          life: 0.75,
        });
      }
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Left-click interaction (walk to point or open portal)
    const onPointerDown = (ev: PointerEvent) => {
      if (propsRef.current.paused || ev.button !== 0) return;
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointer, camera);

      const portalHits = _raycaster.intersectObjects(clickablePortals, false);
      if (portalHits.length > 0 && p1SimRef.current) {
        const node = portalHits[0].object.userData.portalNode as PortalNode;
        if (Math.hypot(p1SimRef.current.x - node.x, p1SimRef.current.z - node.y) < 2.6) {
          const islandPortals = PORTAL_NODES.filter((n) => n.island === node.island);
          const idx = islandPortals.findIndex((n) => n.id === node.id);
          propsRef.current.onOpenPortal(node, node.island, Math.max(0, idx));
          return;
        }
        clickTargetRef.current = { x: node.x, z: node.y };
        return;
      }

      if (_raycaster.ray.intersectPlane(_groundPlane, _planeHit)) {
        if (
          isOnIsland(_planeHit.x, _planeHit.z) ||
          isOnUnlockedBridge(_planeHit.x, _planeHit.z, propsRef.current.craftedTools)
        ) {
          clickTargetRef.current = { x: _planeHit.x, z: _planeHit.z };
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const stepPlayer = (
      p: PlayerSim,
      ix: number,
      iz: number,
      dt: number,
      tools: CraftToolId[],
      boosted: boolean
    ) => {
      let dx = ix;
      let dz = iz;
      const len = Math.hypot(dx, dz);
      if (len > 0) {
        dx /= len;
        dz /= len;
        const targetYaw = Math.atan2(dx, dz);
        p.yaw = lerpAngle(p.yaw, targetYaw, Math.min(1, dt * 12));
        p.walkPhase += dt * (boosted ? 15 : 11);
      } else {
        p.walkPhase = THREE.MathUtils.damp(p.walkPhase, Math.round(p.walkPhase / Math.PI) * Math.PI, 8, dt);
      }

      const speed = boosted ? 6.4 : 4.8;
      p.vx = dx * speed;
      p.vy = dz * speed;
      p.x += p.vx * dt;
      p.z += p.vy * dt;

      if (p.y > 0 || p.vz !== 0) {
        p.y += p.vz * dt;
        p.vz -= 17.5 * dt;
        if (p.y <= 0) {
          p.y = 0;
          p.vz = 0;
        }
      }

      if (p.rescueTimer > 0) p.rescueTimer = Math.max(0, p.rescueTimer - dt);
      if (p.shieldTimer > 0) p.shieldTimer = Math.max(0, p.shieldTimer - dt);

      const isl = isOnIsland(p.x, p.z);
      const onBr = isOnUnlockedBridge(p.x, p.z, tools);
      if (isl || onBr) {
        if (isl) {
          p.lastSafeX = Math.max(isl.x + 0.65, Math.min(isl.x + isl.width - 0.65, p.x));
          p.lastSafeY = Math.max(isl.y + 0.65, Math.min(isl.y + isl.height - 0.65, p.z));
        }
      } else if (p.y <= 0.04) {
        p.x = p.lastSafeX;
        p.z = p.lastSafeY;
        p.y = 1.1;
        p.vz = 0;
        p.rescueTimer = 0.9;
        spawnBurstRef.current?.(p.x, 0.9, p.z, 0x38bdf8);
        soundFx.rescue();
        propsRef.current.onStatusToast('¡Brisa de rescate! Volviste a tierra firme sin penalización.');
      }

      // Apply transforms & child-friendly limb animation
      p.mesh.position.set(p.x, 0, p.z);
      const ud = p.mesh.userData;
      const actorPivot = ud.actorPivot as THREE.Group;
      actorPivot.position.y = p.y;
      actorPivot.rotation.y = p.yaw;

      const stride = len > 0 ? Math.sin(p.walkPhase) * 0.65 : 0;
      (ud.leftLeg as THREE.Group).rotation.x = stride;
      (ud.rightLeg as THREE.Group).rotation.x = -stride;
      (ud.leftArm as THREE.Group).rotation.x = -stride * 0.7;
      (ud.rightArm as THREE.Group).rotation.x = stride * 0.55;
      (ud.cape as THREE.Mesh).rotation.x = 0.22 + (len > 0 ? 0.32 : 0) + Math.sin(p.walkPhase * 2) * 0.05;
      (ud.wandStar as THREE.Mesh).rotation.y += dt * 3.5;

      const aura = ud.auraRing as THREE.Mesh;
      aura.visible = p.shieldTimer > 0 || p.rescueTimer > 0;
      if (aura.visible) {
        aura.rotation.z += dt * 3;
      }
    };

    const clock = new THREE.Clock();
    let elapsed = 0;
    let frameId = 0;
    let disposed = false;
    let lastPortalHintStr: string | null = null;
    let lastReportX = 10.0;
    let lastReportZ = 29.5;
    let lastReportCoop = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) return;
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      elapsed += dt;

      const {
        paused: isPaused,
        coopActive: isCoop,
        cameraOverview: isOverview,
        craftedTools: tools,
        collectedElementIds: gotEls,
        collectedSparkIds: gotSparks,
        completedPortalIds: donePortals,
        onCollectElement: collectEl,
        onCollectSpark: collectSp,
        onIslandChange: changeIsl,
      } = propsRef.current;

      const p1 = p1SimRef.current!;
      const p2 = p2SimRef.current!;
      p2.mesh.visible = isCoop;

      if (!isPaused) {
        const keys = keysRef.current;
        let ix1 = (keys['KeyD'] ? 1 : 0) - (keys['KeyA'] ? 1 : 0);
        let iz1 = (keys['KeyS'] ? 1 : 0) - (keys['KeyW'] ? 1 : 0);

        if (!isCoop) {
          ix1 += (keys['ArrowRight'] ? 1 : 0) - (keys['ArrowLeft'] ? 1 : 0);
          iz1 += (keys['ArrowDown'] ? 1 : 0) - (keys['ArrowUp'] ? 1 : 0);
        }

        if (ix1 === 0 && iz1 === 0 && clickTargetRef.current) {
          const dx = clickTargetRef.current.x - p1.x;
          const dz = clickTargetRef.current.z - p1.z;
          if (Math.hypot(dx, dz) > 0.3) {
            ix1 = dx;
            iz1 = dz;
          } else {
            clickTargetRef.current = null;
          }
        } else if (ix1 !== 0 || iz1 !== 0) {
          clickTargetRef.current = null;
        }

        stepPlayer(p1, ix1, iz1, dt, tools, p1.shieldTimer > 0);

        if (isCoop) {
          const ix2 = (keys['ArrowRight'] ? 1 : 0) - (keys['ArrowLeft'] ? 1 : 0);
          const iz2 = (keys['ArrowDown'] ? 1 : 0) - (keys['ArrowUp'] ? 1 : 0);
          stepPlayer(p2, ix2, iz2, dt, tools, p2.shieldTimer > 0);
        }

        // Detect active island & notify minimap site marker
        const islNow = isOnIsland(p1.x, p1.z);
        if (islNow && islNow.id !== currentIslandIdRef.current) {
          currentIslandIdRef.current = islNow.id;
          changeIsl(islNow);
        }

        if (
          Math.hypot(p1.x - lastReportX, p1.z - lastReportZ) > 0.16 ||
          isCoop !== lastReportCoop
        ) {
          lastReportX = p1.x;
          lastReportZ = p1.z;
          lastReportCoop = isCoop;
          propsRef.current.onPlayerMove?.({
            x: p1.x,
            z: p1.z,
            p2x: isCoop ? p2.x : undefined,
            p2z: isCoop ? p2.z : undefined,
            yaw: p1.yaw,
          });
        }

        // Pickups collision
        const actors = isCoop ? [p1, p2] : [p1];
        const radius = p1.shieldTimer > 0 ? 1.85 : 0.95;

        for (const el of ELEMENTAL_PICKUPS) {
          if (gotEls.includes(el.id)) continue;
          for (const act of actors) {
            if (Math.hypot(act.x - el.x, act.z - el.y) < radius) {
              soundFx.spark();
              collectEl(el.id, el.element);
              spawnBurstRef.current?.(el.x, 0.7, el.y, 0x38bdf8);
              break;
            }
          }
        }

        for (const sp of SPARK_PICKUPS) {
          if (gotSparks.includes(sp.id)) continue;
          for (const act of actors) {
            if (Math.hypot(act.x - sp.x, act.z - sp.y) < radius) {
              soundFx.spark();
              collectSp(sp.id);
              spawnBurstRef.current?.(sp.x, 0.7, sp.y, 0xfbbf24);
              break;
            }
          }
        }
      }

      // Nearby portal DOM cue
      let nearLabel: string | null = null;
      for (const node of PORTAL_NODES) {
        if (Math.hypot(p1.x - node.x, p1.z - node.y) < 1.9) {
          nearLabel = `[E] o Clic · ${node.label} (${node.areaHint || 'Desafío'})`;
          break;
        }
      }
      if (nearLabel !== lastPortalHintStr) {
        lastPortalHintStr = nearLabel;
        setNearbyPortalHint(nearLabel);
      }

      // Animate islands, turbines, clouds, portals, NPCs, bridges, pickups
      for (const item of islandGroups) {
        if (item.group.userData.turbine) {
          (item.group.userData.turbine as THREE.Group).rotation.z += dt * 1.4;
        }
      }

      for (let i = 0; i < clouds.length; i++) {
        clouds[i].position.x += dt * (0.45 + i * 0.08);
        if (clouds[i].position.x > 54) clouds[i].position.x = -14;
      }

      for (const npc of npcList) {
        const ud = npc.group.userData;
        (ud.rightArm as THREE.Group).rotation.z = 0.35 + Math.sin(elapsed * 3.2 + npc.isl.x) * 0.25;
        (ud.actorPivot as THREE.Group).position.y = Math.sin(elapsed * 2 + npc.isl.y) * 0.05;
        (ud.wandStar as THREE.Mesh).rotation.y += dt * 2.4;
      }

      for (const br of BRIDGES) {
        const bg = bridgeMap.get(br.id);
        if (!bg) continue;
        const unlocked = !br.requiredTool || tools.includes(br.requiredTool);
        (bg.userData.unlockedDeck as THREE.Mesh).visible = unlocked;
        (bg.userData.lockedMarker as THREE.Mesh).visible = !unlocked;
        if (bg.userData.boat) {
          const boat = bg.userData.boat as THREE.Group;
          boat.visible = unlocked;
          if (unlocked) {
            boat.position.x = Math.sin(elapsed * 0.9) * 2.0;
            boat.position.y = 0.14 + Math.sin(elapsed * 3.5) * 0.04;
          }
        }
      }

      for (const [pid, item] of portalMap) {
        const done = donePortals.includes(pid);
        const ud = item.group.userData;
        const crest = ud.crest as THREE.Mesh;
        const vortexMat = ud.vortexMat as THREE.MeshStandardMaterial;
        const near = Math.hypot(p1.x - item.node.x, p1.z - item.node.y) < 1.9;

        crest.rotation.y += dt * (near ? 3.8 : 1.8);
        crest.position.y = 2.15 + Math.sin(elapsed * 2.8 + item.node.x) * 0.12;
        const targetScale = near ? 1.12 : 1.0;
        item.group.scale.x = THREE.MathUtils.damp(item.group.scale.x, targetScale, 8, dt);
        item.group.scale.y = item.group.scale.x;
        item.group.scale.z = item.group.scale.x;

        if (done) {
          vortexMat.color.setHex(0x34d399);
          vortexMat.emissive.setHex(0x059669);
        } else {
          vortexMat.color.setHex(0xfde047);
          vortexMat.emissive.setHex(0xf59e0b);
        }
      }

      for (const el of ELEMENTAL_PICKUPS) {
        const mesh = elementPickupsMap.get(el.id);
        if (!mesh) continue;
        mesh.visible = !gotEls.includes(el.id);
        if (mesh.visible) {
          mesh.rotation.y += dt * 1.9;
          mesh.position.y = 0.55 + Math.sin(elapsed * 3.2 + el.x) * 0.14;
        }
      }

      for (const sp of SPARK_PICKUPS) {
        const mesh = sparkPickupsMap.get(sp.id);
        if (!mesh) continue;
        mesh.visible = !gotSparks.includes(sp.id);
        if (mesh.visible) {
          mesh.rotation.y += dt * 2.6;
          mesh.position.y = 0.5 + Math.sin(elapsed * 3.8 + sp.y) * 0.15;
        }
      }

      // Burst particles update
      for (let i = activeBursts.length - 1; i >= 0; i--) {
        const b = activeBursts[i];
        b.life -= dt;
        if (b.life <= 0) {
          scene.remove(b.mesh);
          (b.mesh.material as THREE.Material).dispose();
          activeBursts.splice(i, 1);
          continue;
        }
        b.mesh.position.x += b.vx * dt;
        b.mesh.position.y += b.vy * dt;
        b.mesh.position.z += b.vz * dt;
        b.vy -= 9.8 * dt;
        b.mesh.scale.setScalar(Math.max(0.05, b.life / 0.75));
      }

      // Smooth damped camera tracking (follow vs panoramic archipelago overview)
      if (isOverview) {
        _camLookTarget.set(21.0, 0.2, 19.5);
        _camTargetPos.set(21.0, 35.0, 51.0);
      } else {
        const focusX = isCoop ? (p1.x + p2.x) * 0.5 : p1.x;
        const focusZ = isCoop ? (p1.z + p2.z) * 0.5 : p1.z;
        _camLookTarget.set(focusX, 0.6, focusZ);
        _camTargetPos.set(focusX + 7.8, 10.6, focusZ + 11.2);
      }

      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _camLookTarget.x, 6, dt);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _camLookTarget.y, 6, dt);
      _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _camLookTarget.z, 6, dt);

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 5.5, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 5.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 5.5, dt);
      camera.lookAt(_currentLook);

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
          else m.material.dispose();
        }
      });
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-sky-200">
      <div ref={mountRef} className="h-full w-full cursor-pointer select-none" />

      {nearbyPortalHint && (
        <div className="pointer-events-none absolute top-20 left-1/2 z-10 -translate-x-1/2 rounded-xl border border-amber-300 bg-slate-900/90 px-4 py-2 text-xs font-extrabold text-amber-200 shadow-md">
          {nearbyPortalHint}
        </div>
      )}

      {contextLost && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-sky-100 p-6 text-center">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
            <p className="text-base font-bold text-slate-900">Restaurando gráficos 3D del Oasis...</p>
            <p className="mt-1 text-xs text-slate-600">El progreso está guardado en esta Chromebook.</p>
          </div>
        </div>
      )}
    </div>
  );
};
