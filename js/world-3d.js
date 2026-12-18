/**
 * Motor 3D de Guardianes del Oasis Mágico (Three.js puro, sin React).
 * Gestiona las 4 islas extensas de Mendoza, avatares 1P/2P, cámara suave,
 * recolección, portales, puentes desbloqueables y rescate mágico.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  BRIDGES,
  ELEMENTAL_PICKUPS,
  ELEMENTS,
  ISLANDS,
  PORTAL_NODES,
  SPARK_PICKUPS,
  getIslandAt,
  isOnUnlockedBridge,
} from './world-config.js';
import { SECRET_CHESTS } from './collectibles/chest-manager.js';
import { getEquippedCosmeticColors } from './progression.js';
import {
  createAmbientWorldDecor,
  createBridgeGroup,
  createCompanionPet,
  createElementOrb,
  createFloatingIslandGroup,
  createGrandSkyCrown,
  createGuardianAvatar,
  createMendozaTree,
  createMissionArrow,
  createNpcMentor,
  createOasisHeart,
  createPathLantern,
  createPortalArch,
  createReactiveFountain,
  createSanctuaryBeacon,
  createSecretChest,
  createSparkStar,
} from './world-models.js';
import { createProceduralTextures } from './world-textures.js';
import { soundFx } from './sound-fx.js';

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

export class World3DEngine {
  constructor(container, callbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.keys = {};
    this.clickTarget = null;
    this.disposed = false;
    this.frameId = 0;
    this.currentIslandId = 'oasis_esmeralda';
    this.lastPortalHint = null;
    this.lastReportX = 10.0;
    this.lastReportZ = 29.5;
    this.lastReportCoop = false;
    this.touchMove = { x: 0, y: 0 };
    this.reportedMoveOnce = false;
    this.menuMode = Boolean(this.callbacks.getSnapshot().menuMode);
    this.menuPointer = { x: 0, y: 0 };
    this.prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    this._raycaster = new THREE.Raycaster();
    this._pointer = new THREE.Vector2();
    this._groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this._planeHit = new THREE.Vector3();
    this._camTargetPos = new THREE.Vector3();
    this._camLookTarget = new THREE.Vector3();
    this._currentLook = new THREE.Vector3(10.0, 0.5, 29.5);

    this.init();
  }

  init() {
    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();
    this.isSoftwareGl = isSoftwareGl;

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
    renderer.setSize(this.container.clientWidth || 800, this.container.clientHeight || 600);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    this.container.innerHTML = '';
    this.container.appendChild(renderer.domElement);
    this.renderer = renderer;

    this._onLost = (e) => {
      e.preventDefault();
      this.callbacks.onContextLost?.(true);
    };
    this._onRestored = () => {
      this.callbacks.onContextLost?.(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', this._onLost);
    renderer.domElement.addEventListener('webglcontextrestored', this._onRestored);

    const scene = new THREE.Scene();
    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());
    scene.background = textures.skyBackdrop;
    scene.fog = new THREE.FogExp2(0xdbeafe, 0.0085);
    this.scene = scene;
    this.textures = textures;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    this.envTarget = envTarget;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      44,
      (this.container.clientWidth || 800) / (this.container.clientHeight || 600),
      0.2,
      180
    );
    camera.position.set(18, 16.5, 41);
    camera.lookAt(this._currentLook);
    this.camera = camera;

    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x92400e, 0.85);
    scene.add(hemi);
    this.hemiLight = hemi;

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
    this.keyLight = keyLight;

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.55);
    rimLight.position.set(-14, 14, -14);
    scene.add(rimLight);

    // Islas flotantes
    this.islandGroups = ISLANDS.map((cfg) => {
      const grp = createFloatingIslandGroup(cfg, textures);
      scene.add(grp);
      return { cfg, group: grp };
    });

    // Puentes
    this.bridgeMap = new Map();
    for (const br of BRIDGES) {
      const bg = createBridgeGroup(br);
      scene.add(bg);
      this.bridgeMap.set(br.id, bg);
    }

    // Nubes y Cordillera lejana
    this.clouds = createAmbientWorldDecor(scene);

    // NPCs
    const npcColors = {
      oasis_esmeralda: { tunic: 0x059669, hat: 0xfbbf24 },
      diques_flotantes: { tunic: 0x0284c7, hat: 0xfde047 },
      desierto_secano: { tunic: 0xd97706, hat: 0x10b981 },
      cordillera_cristal: { tunic: 0x475569, hat: 0x22d3ee },
    };
    this.npcList = ISLANDS.map((isl) => {
      const nc = npcColors[isl.id];
      const grp = createNpcMentor(nc.tunic, nc.hat, textures.contactShadow);
      grp.position.set(isl.x + isl.width * 0.5, 0, isl.y + 1.8);
      scene.add(grp);
      return { isl, group: grp };
    });

    // Elementos reactivos por isla (fuente de agua, faro santuario, árboles que crecen)
    const accentHexMap = {
      oasis_esmeralda: 0x0ea5e9,
      diques_flotantes: 0xf59e0b,
      desierto_secano: 0x10b981,
      cordillera_cristal: 0x22d3ee,
    };
    const treeVariantMap = {
      oasis_esmeralda: 'alamo',
      diques_flotantes: 'alamo',
      desierto_secano: 'algarrobo',
      cordillera_cristal: 'jarilla',
    };
    this.restorationMap = new Map();
    for (const isl of ISLANDS) {
      const cx = isl.x + isl.width * 0.5;
      const cz = isl.y + isl.height * 0.5;
      const hex = accentHexMap[isl.id] || 0x0ea5e9;

      const fountain = createReactiveFountain(hex);
      fountain.position.set(cx - 2.6, 0, cz + 1.8);
      scene.add(fountain);

      const beacon = createSanctuaryBeacon(hex);
      beacon.position.set(cx + 2.8, 0, cz - 2.2);
      scene.add(beacon);

      const saplingOffsets = [
        [-4.2, -3.2],
        [4.2, -3.0],
        [-4.4, 3.6],
        [4.3, 3.2],
      ];
      const saplings = saplingOffsets.map(([ox, oz], idx) => {
        const variant = idx === 3 ? 'jarilla' : treeVariantMap[isl.id] || 'alamo';
        const tree = createMendozaTree(variant, textures.contactShadow);
        tree.position.set(cx + ox, 0, cz + oz);
        tree.scale.setScalar(0.18);
        scene.add(tree);
        return tree;
      });

      this.restorationMap.set(isl.id, { isl, fountain, beacon, saplings, hex, level: 0 });
    }

    // Corazón del Oasis (monumento central) y Gran Corona del Oasis
    this.oasisHeart = createOasisHeart();
    scene.add(this.oasisHeart);
    this.grandSkyCrown = createGrandSkyCrown();
    scene.add(this.grandSkyCrown);

    // 6 Cofres secretos distribuidos por el archipiélago
    this.chestMap = new Map();
    for (const ch of SECRET_CHESTS) {
      const grp = createSecretChest(ch.color);
      grp.position.set(ch.x, 0, ch.y);
      scene.add(grp);
      this.chestMap.set(ch.id, { chest: ch, group: grp });
    }

    // 12 Portales curriculares + faroles de sendero vinculados a cada portal
    this.portalMap = new Map();
    this.clickablePortals = [];
    for (const node of PORTAL_NODES) {
      const pg = createPortalArch(textures.contactShadow);
      pg.position.set(node.x, 0, node.y);
      pg.userData.portalNode = node;
      const hitBox = new THREE.Mesh(
        new THREE.CylinderGeometry(1.05, 1.05, 2.2, 10),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitBox.position.y = 1.1;
      hitBox.userData.portalNode = node;
      pg.add(hitBox);
      this.clickablePortals.push(hitBox);
      scene.add(pg);

      const isl = ISLANDS.find((i) => i.id === node.island);
      const icx = isl ? isl.x + isl.width * 0.5 : node.x;
      const icz = isl ? isl.y + isl.height * 0.5 : node.y;
      const lantern = createPathLantern();
      lantern.position.set(
        node.x + (icx - node.x) * 0.34,
        0,
        node.y + (icz - node.y) * 0.34
      );
      scene.add(lantern);

      this.portalMap.set(node.id, { node, group: pg, lantern });
    }

    // Recolectables elementales
    this.elementPickupsMap = new Map();
    for (const el of ELEMENTAL_PICKUPS) {
      const orb = createElementOrb(el.element);
      orb.position.set(el.x, 0.55, el.y);
      scene.add(orb);
      this.elementPickupsMap.set(el.id, orb);
    }

    // Chispas de saber
    this.sparkPickupsMap = new Map();
    for (const sp of SPARK_PICKUPS) {
      const st = createSparkStar();
      st.position.set(sp.x, 0.5, sp.y);
      scene.add(st);
      this.sparkPickupsMap.set(sp.id, st);
    }

    // Avatares 1P y 2P (comienza en la última isla visitada o en Oasis Esmeralda)
    const startSnap = this.callbacks.getSnapshot();
    const startIsl = ISLANDS.find((i) => i.id === startSnap.currentIslandId) || ISLANDS[0];
    const startX = startIsl.x + startIsl.width * 0.5;
    const startZ = startIsl.y + startIsl.height * 0.5;
    this.currentIslandId = startIsl.id;
    this._currentLook.set(startX, 0.5, startZ);

    const p1Mesh = createGuardianAvatar(0x0284c7, 0x38bdf8, 0xfbbf24, textures.contactShadow);
    p1Mesh.position.set(startX, 0, startZ);
    scene.add(p1Mesh);
    this.companionPet = createCompanionPet(0x38bdf8);
    scene.add(this.companionPet);
    this.missionArrow = createMissionArrow();
    p1Mesh.add(this.missionArrow);
    this.p1 = {
      x: startX, y: 0, z: startZ, vx: 0, vy: 0, vz: 0,
      yaw: 0, walkPhase: 0, lastSafeX: startX, lastSafeY: startZ,
      rescueTimer: 0, shieldTimer: 0, mesh: p1Mesh,
    };

    const p2Mesh = createGuardianAvatar(0xd97706, 0xfbbf24, 0x10b981, textures.contactShadow);
    p2Mesh.position.set(startX + 1.1, 0, startZ + 0.7);
    p2Mesh.visible = Boolean(startSnap.coopActive);
    scene.add(p2Mesh);
    this.p2 = {
      x: startX + 1.1, y: 0, z: startZ + 0.7, vx: 0, vy: 0, vz: 0,
      yaw: 0, walkPhase: 0, lastSafeX: startX + 1.1, lastSafeY: startZ + 0.7,
      rescueTimer: 0, shieldTimer: 0, mesh: p2Mesh,
    };

    // Partículas de celebración
    this.burstGeo = new THREE.SphereGeometry(0.11, 6, 6);
    this.activeBursts = [];

    if (!isSoftwareGl) renderer.compile(scene, camera);

    this._onPointerDown = (ev) => this.handlePointerDown(ev);
    this._onPointerMove = (ev) => {
      if (!this.menuMode || this.prefersReducedMotion) return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      this.menuPointer.x = (ev.clientX / w) * 2 - 1;
      this.menuPointer.y = (ev.clientY / h) * 2 - 1;
    };
    this._onResize = () => this.handleResize();
    this._onKeyDown = (ev) => this.handleKeyDown(ev);
    this._onKeyUp = (ev) => {
      this.keys[ev.code] = false;
    };

    renderer.domElement.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    window.addEventListener('resize', this._onResize);
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);

    if (this.menuMode) {
      // Colocar la cámara directamente en el encuadre heroico del menú desde el primer cuadro
      const heroPose = this._computeMenuCameraPose(0);
      this.camera.position.copy(heroPose.pos);
      this._currentLook.copy(heroPose.look);
      this.camera.lookAt(this._currentLook);
      if (this.missionArrow) this.missionArrow.visible = false;
    }

    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.tick();
  }

  spawnBurst(bx, by, bz, colorHex) {
    for (let i = 0; i < 10; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: colorHex });
      const m = new THREE.Mesh(this.burstGeo, mat);
      m.position.set(bx, by, bz);
      this.scene.add(m);
      const angle = (i / 10) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 1.6 + Math.random() * 2.1;
      this.activeBursts.push({
        mesh: m,
        vx: Math.cos(angle) * speed,
        vy: 2.2 + Math.random() * 2.4,
        vz: Math.sin(angle) * speed,
        life: 0.75,
      });
    }
  }

  triggerRestorationBurst(islandId, isFullIsland = false) {
    const rest = this.restorationMap?.get(islandId);
    if (!rest) return;
    const fPos = rest.fountain.position;
    this.spawnBurst(fPos.x, 1.4, fPos.z, 0x38bdf8);
    if (isFullIsland) {
      const bPos = rest.beacon.position;
      this.spawnBurst(bPos.x, 2.0, bPos.z, 0xfbbf24);
      this.spawnBurst(bPos.x, 2.8, bPos.z, rest.hex);
    }
  }

  triggerRescue() {
    const p1 = this.p1;
    p1.x = p1.lastSafeX;
    p1.z = p1.lastSafeY;
    p1.y = 1.2;
    p1.vz = 0;
    p1.rescueTimer = 1.0;
    if (this.callbacks.getSnapshot().coopActive) {
      this.p2.x = p1.lastSafeX + 0.8;
      this.p2.z = p1.lastSafeY + 0.6;
      this.p2.y = 1.2;
      this.p2.vz = 0;
      this.p2.rescueTimer = 1.0;
    }
    this.spawnBurst(p1.x, 1.0, p1.z, 0x38bdf8);
    soundFx.rescue();
    this.callbacks.onToast?.('¡Rescate mágico! Volviste a tierra firme sobre la brisa andina.');
  }

  setTouchMoveVector(x, y) {
    this.touchMove.x = Number(x) || 0;
    this.touchMove.y = Number(y) || 0;
  }

  triggerJump() {
    if (this.callbacks.getSnapshot().paused) return;
    if (this.p1.y <= 0.03) {
      this.p1.vz = 6.2;
      soundFx.jump();
      this.callbacks.onJumped?.();
    }
  }

  setMenuMode(active) {
    this.menuMode = Boolean(active);
    this.keys = {};
    this.clickTarget = null;
    this.touchMove = { x: 0, y: 0 };
    if (this.menuMode) {
      this.menuPointer.x = 0;
      this.menuPointer.y = 0;
      if (this.missionArrow) this.missionArrow.visible = false;
      this.callbacks.onNearbyPortal?.(null);
    } else {
      // Al entrar en juego, reponer el brazo del Guardián a su postura neutra
      if (this.p1?.mesh?.userData?.leftArm) {
        this.p1.mesh.userData.leftArm.rotation.z = 0;
      }
      if (this.p1?.mesh?.userData?.headGroup) {
        this.p1.mesh.userData.headGroup.rotation.y = 0;
      }
    }
  }

  _computeMenuCameraPose(t) {
    const p1 = this.p1;
    const isPortrait = this.camera.aspect < 1.05;
    const drift = this.prefersReducedMotion ? 0 : t;
    const px = this.prefersReducedMotion ? 0 : this.menuPointer.x;
    const py = this.prefersReducedMotion ? 0 : this.menuPointer.y;

    if (isPortrait) {
      return {
        pos: new THREE.Vector3(
          p1.x + 2.4 + Math.sin(drift * 0.25) * 0.65 + px * 0.4,
          3.55 - py * 0.25,
          p1.z + 6.9 + Math.cos(drift * 0.2) * 0.35
        ),
        look: new THREE.Vector3(p1.x, 0.72, p1.z - 0.3),
      };
    }

    // Encuadre cinematográfico: ubica al Guardián en el tercio derecho y deja despejada la izquierda para el logo y el botón
    const camX = p1.x + 2.45 + Math.sin(drift * 0.26) * 0.85 + px * 0.55;
    const camY = 2.65 + Math.sin(drift * 0.35) * 0.14 - py * 0.28;
    const camZ = p1.z + 5.75 + Math.cos(drift * 0.22) * 0.45;
    const lookX = p1.x - 1.95 + Math.sin(drift * 0.18) * 0.22;
    const lookY = 1.2 + Math.sin(drift * 0.28) * 0.05;
    const lookZ = p1.z - 0.55;
    return {
      pos: new THREE.Vector3(camX, camY, camZ),
      look: new THREE.Vector3(lookX, lookY, lookZ),
    };
  }

  handleInteract(who) {
    if (this.menuMode) return;
    const snap = this.callbacks.getSnapshot();
    if (snap.paused) return;
    const actor = who === 'p1' ? this.p1 : this.p2;

    // 1. Portal cercano
    let nearestPortal = null;
    let nearestDist = 1.9;
    for (const node of PORTAL_NODES) {
      const d = Math.hypot(actor.x - node.x, actor.z - node.y);
      if (d < nearestDist) {
        nearestDist = d;
        nearestPortal = node;
      }
    }
    if (nearestPortal) {
      const islandPortals = PORTAL_NODES.filter((n) => n.island === nearestPortal.island);
      const idx = Math.max(0, islandPortals.findIndex((n) => n.id === nearestPortal.id));
      this.callbacks.onOpenPortal?.(nearestPortal, nearestPortal.island, idx);
      return;
    }

    // 2. NPC cercano
    for (const isl of ISLANDS) {
      const npcX = isl.x + isl.width * 0.5;
      const npcZ = isl.y + 1.8;
      if (Math.hypot(actor.x - npcX, actor.z - npcZ) < 2.0) {
        this.callbacks.onNpcTalk?.(isl);
        return;
      }
    }

    // 3. Puente bloqueado cercano
    for (const br of BRIDGES) {
      if (br.requiredTool && !snap.craftedTools.includes(br.requiredTool)) {
        const midX = (br.x1 + br.x2) * 0.5;
        const midZ = (br.y1 + br.y2) * 0.5;
        if (Math.hypot(actor.x - midX, actor.z - midZ) < 3.0) {
          this.callbacks.onOpenAlchemy?.();
          this.callbacks.onToast?.('Combiná 2 elementos en la Varita Alquímica para activar este paso.');
          return;
        }
      }
    }

    // 4. Aura cooperativa 2P
    if (who === 'p2') {
      this.p1.shieldTimer = 4.5;
      this.p2.shieldTimer = 4.5;
      this.spawnBurst(this.p2.x, 0.8, this.p2.z, 0xfbbf24);
      soundFx.coopJoin();
      this.callbacks.onToast?.('¡Aura Cooperativa 2P activada! Velocidad e imán de chispas por 4.5 segundos.');
      return;
    }

    this.callbacks.onOpenAlchemy?.();
  }

  handleKeyDown(e) {
    if (this.menuMode) return;
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    const snap = this.callbacks.getSnapshot();
    const code = e.code;
    this.keys[code] = true;

    if (
      !snap.paused &&
      (code === 'Space' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight')
    ) {
      e.preventDefault();
    }
    if (e.repeat) return;

    if (code === 'Enter') {
      e.preventDefault();
      const next = !snap.coopActive;
      this.callbacks.onToggleCoop?.(next);
      if (next) {
        this.p2.x = this.p1.x + 0.85;
        this.p2.z = this.p1.z + 0.65;
        this.p2.lastSafeX = this.p1.lastSafeX;
        this.p2.lastSafeY = this.p1.lastSafeY;
        this.p2.y = 0.8;
        this.spawnBurst(this.p2.x, 0.8, this.p2.z, 0xf59e0b);
        soundFx.coopJoin();
        this.callbacks.onToast?.('¡Jugador 2 se sumó en 3D! Flechas + M (saltar) + K (aura/ayuda).');
      } else {
        this.callbacks.onToast?.('Jugador 2 descansó. Presioná ENTER para sumarte otra vez.');
      }
      return;
    }

    if (snap.paused) return;

    if (code === 'Space') this.triggerJump();
    if (code === 'KeyM' && snap.coopActive && this.p2.y <= 0.03) {
      this.p2.vz = 6.2;
      soundFx.jump();
    }
    if (code === 'KeyE') this.handleInteract('p1');
    if (code === 'KeyK' && snap.coopActive) this.handleInteract('p2');
    if (code === 'KeyR') this.triggerRescue();
  }

  handlePointerDown(ev) {
    if (this.menuMode) return;
    const snap = this.callbacks.getSnapshot();
    if (snap.paused || ev.button !== 0) return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    this._pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    this._pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    this._raycaster.setFromCamera(this._pointer, this.camera);

    const portalHits = this._raycaster.intersectObjects(this.clickablePortals, false);
    if (portalHits.length > 0) {
      const node = portalHits[0].object.userData.portalNode;
      if (Math.hypot(this.p1.x - node.x, this.p1.z - node.y) < 2.6) {
        const islandPortals = PORTAL_NODES.filter((n) => n.island === node.island);
        const idx = Math.max(0, islandPortals.findIndex((n) => n.id === node.id));
        this.callbacks.onOpenPortal?.(node, node.island, idx);
        return;
      }
      this.clickTarget = { x: node.x, z: node.y };
      return;
    }

    if (this._raycaster.ray.intersectPlane(this._groundPlane, this._planeHit)) {
      if (
        getIslandAt(this._planeHit.x, this._planeHit.z) ||
        isOnUnlockedBridge(this._planeHit.x, this._planeHit.z, snap.craftedTools)
      ) {
        this.clickTarget = { x: this._planeHit.x, z: this._planeHit.z };
      }
    }
  }

  handleResize() {
    if (!this.container || !this.renderer) return;
    const w = this.container.clientWidth || 800;
    const h = this.container.clientHeight || 600;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  stepPlayer(p, ix, iz, dt, tools, boosted) {
    let dx = ix;
    let dz = iz;
    const len = Math.hypot(dx, dz);
    if (len > 0) {
      dx /= len;
      dz /= len;
      p.yaw = lerpAngle(p.yaw, Math.atan2(dx, dz), Math.min(1, dt * 12));
      p.walkPhase += dt * (boosted ? 15 : 11);
    } else {
      p.walkPhase = THREE.MathUtils.damp(
        p.walkPhase,
        Math.round(p.walkPhase / Math.PI) * Math.PI,
        8,
        dt
      );
    }

    const speed = boosted ? 6.4 : 4.8;
    p.x += dx * speed * dt;
    p.z += dz * speed * dt;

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

    const isl = getIslandAt(p.x, p.z);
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
      this.spawnBurst(p.x, 0.9, p.z, 0x38bdf8);
      soundFx.rescue();
      this.callbacks.onToast?.('¡Brisa de rescate! Volviste a tierra firme sin penalización.');
    }

    p.mesh.position.set(p.x, 0, p.z);
    const ud = p.mesh.userData;
    ud.actorPivot.position.y = p.y;
    ud.actorPivot.rotation.y = p.yaw;
    const stride = len > 0 ? Math.sin(p.walkPhase) * 0.65 : 0;
    ud.leftLeg.rotation.x = stride;
    ud.rightLeg.rotation.x = -stride;
    ud.leftArm.rotation.x = -stride * 0.7;
    ud.rightArm.rotation.x = stride * 0.55;
    ud.cape.rotation.x = 0.22 + (len > 0 ? 0.32 : 0) + Math.sin(p.walkPhase * 2) * 0.05;
    ud.wandStar.rotation.y += dt * 3.5;

    ud.auraRing.visible = p.shieldTimer > 0 || p.rescueTimer > 0;
    if (ud.auraRing.visible) ud.auraRing.rotation.z += dt * 3;
  }

  afterDraw(cb) {
    const gl = this.renderer.getContext();
    const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
    gl.flush();
    if (!sync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const poll = () => {
      if (this.disposed) return;
      const st = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (st === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  tick() {
    if (this.disposed) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;

    const snap = this.callbacks.getSnapshot();
    const p1 = this.p1;
    const p2 = this.p2;
    p2.mesh.visible = !this.menuMode && snap.coopActive;

    if (this.menuMode) {
      // Animación acogedora del Guardián principal en el menú
      const ud = p1.mesh.userData;
      const t = this.prefersReducedMotion ? 0 : this.elapsed;
      p1.mesh.position.set(p1.x, 0, p1.z);
      ud.actorPivot.position.y = Math.sin(t * 1.9) * 0.045;
      ud.actorPivot.rotation.y = 0.28 + Math.sin(t * 0.55) * 0.14;
      ud.leftLeg.rotation.x = 0;
      ud.rightLeg.rotation.x = 0;
      ud.leftArm.rotation.x = -0.15;
      ud.leftArm.rotation.z = -0.35 - Math.sin(t * 2.8) * 0.24;
      ud.rightArm.rotation.x = -0.32 + Math.sin(t * 1.6) * 0.08;
      ud.cape.rotation.x = 0.26 + Math.sin(t * 2.4) * 0.08;
      ud.wandStar.rotation.y += dt * 3.1;
      ud.headGroup.rotation.y = Math.sin(t * 0.9) * 0.12;
      ud.auraRing.visible = false;
    } else if (!snap.paused) {
      let ix1 = (this.keys['KeyD'] ? 1 : 0) - (this.keys['KeyA'] ? 1 : 0) + this.touchMove.x;
      let iz1 = (this.keys['KeyS'] ? 1 : 0) - (this.keys['KeyW'] ? 1 : 0) + this.touchMove.y;
      if (!snap.coopActive) {
        ix1 += (this.keys['ArrowRight'] ? 1 : 0) - (this.keys['ArrowLeft'] ? 1 : 0);
        iz1 += (this.keys['ArrowDown'] ? 1 : 0) - (this.keys['ArrowUp'] ? 1 : 0);
      }

      if (!this.reportedMoveOnce && Math.hypot(ix1, iz1) > 0.25) {
        this.reportedMoveOnce = true;
        this.callbacks.onMoved?.();
      }

      if (ix1 === 0 && iz1 === 0 && this.clickTarget) {
        const dx = this.clickTarget.x - p1.x;
        const dz = this.clickTarget.z - p1.z;
        if (Math.hypot(dx, dz) > 0.3) {
          ix1 = dx;
          iz1 = dz;
        } else {
          this.clickTarget = null;
        }
      } else if (ix1 !== 0 || iz1 !== 0) {
        this.clickTarget = null;
      }

      this.stepPlayer(p1, ix1, iz1, dt, snap.craftedTools, p1.shieldTimer > 0);
      if (snap.coopActive) {
        const ix2 = (this.keys['ArrowRight'] ? 1 : 0) - (this.keys['ArrowLeft'] ? 1 : 0);
        const iz2 = (this.keys['ArrowDown'] ? 1 : 0) - (this.keys['ArrowUp'] ? 1 : 0);
        this.stepPlayer(p2, ix2, iz2, dt, snap.craftedTools, p2.shieldTimer > 0);
      }

      const islNow = getIslandAt(p1.x, p1.z);
      if (islNow && islNow.id !== this.currentIslandId) {
        this.currentIslandId = islNow.id;
        this.callbacks.onIslandChange?.(islNow);
      }

      if (
        Math.hypot(p1.x - this.lastReportX, p1.z - this.lastReportZ) > 0.16 ||
        snap.coopActive !== this.lastReportCoop
      ) {
        this.lastReportX = p1.x;
        this.lastReportZ = p1.z;
        this.lastReportCoop = snap.coopActive;
        this.callbacks.onPlayerMove?.({
          x: p1.x,
          z: p1.z,
          p2x: snap.coopActive ? p2.x : undefined,
          p2z: snap.coopActive ? p2.z : undefined,
          yaw: p1.yaw,
        });
      }

      // Recolección de elementos y chispas
      const actors = snap.coopActive ? [p1, p2] : [p1];
      const radius = p1.shieldTimer > 0 ? 1.85 : 0.95;

      for (const el of ELEMENTAL_PICKUPS) {
        if (snap.collectedElementIds.includes(el.id)) continue;
        for (const act of actors) {
          if (Math.hypot(act.x - el.x, act.z - el.y) < radius) {
            soundFx.spark();
            this.callbacks.onCollectElement?.(el.id, el.element, ELEMENTS[el.element].name);
            this.spawnBurst(el.x, 0.7, el.y, 0x38bdf8);
            break;
          }
        }
      }

      for (const sp of SPARK_PICKUPS) {
        if (snap.collectedSparkIds.includes(sp.id)) continue;
        for (const act of actors) {
          if (Math.hypot(act.x - sp.x, act.z - sp.y) < radius) {
            soundFx.spark();
            this.callbacks.onCollectSpark?.(sp.id);
            this.spawnBurst(sp.x, 0.7, sp.y, 0xfbbf24);
            break;
          }
        }
      }

      // Cofres secretos (se abren al acercarse)
      const openedIds = Array.isArray(snap.openedChestIds) ? snap.openedChestIds : [];
      for (const ch of SECRET_CHESTS) {
        if (openedIds.includes(ch.id)) continue;
        for (const act of actors) {
          if (Math.hypot(act.x - ch.x, act.z - ch.y) < 1.35) {
            soundFx.restoreIsland();
            this.callbacks.onOpenChest?.(ch);
            this.spawnBurst(ch.x, 0.9, ch.y, ch.color);
            this.spawnBurst(ch.x, 1.3, ch.y, 0xfbbf24);
            break;
          }
        }
      }
    }

    // Aviso de portal cercano (solo durante partida activa)
    let nearLabel = null;
    if (!this.menuMode) {
      for (const node of PORTAL_NODES) {
        if (Math.hypot(p1.x - node.x, p1.z - node.y) < 1.9) {
          nearLabel = `[E] o Clic · ${node.label} (${node.areaHint || 'Desafío'})`;
          break;
        }
      }
    }
    if (nearLabel !== this.lastPortalHint) {
      this.lastPortalHint = nearLabel;
      this.callbacks.onNearbyPortal?.(nearLabel);
    }

    // Animaciones reactivas del mundo según portales completados
    let totalDonePortals = 0;
    let restoredIslandsCount = 0;
    for (const isl of ISLANDS) {
      const islPortals = PORTAL_NODES.filter((n) => n.island === isl.id);
      const islDone = islPortals.filter((n) => snap.completedPortalIds.includes(n.id)).length;
      totalDonePortals += islDone;
      if (islDone >= 3) restoredIslandsCount += 1;

      const rest = this.restorationMap.get(isl.id);
      if (rest) {
        rest.level = islDone;
        // 1. Fuente de agua (se activa desde el 1° portal resuelto en la isla)
        const fud = rest.fountain.userData;
        const fActive = islDone >= 1;
        const targetColScaleY = fActive ? 0.58 + islDone * 0.16 + Math.sin(this.elapsed * 5.2) * 0.08 : 0.01;
        const targetColScaleXZ = fActive ? 0.8 + islDone * 0.12 : 0.01;
        fud.waterCol.scale.y = THREE.MathUtils.damp(fud.waterCol.scale.y, targetColScaleY, 6, dt);
        fud.waterCol.scale.x = THREE.MathUtils.damp(fud.waterCol.scale.x, targetColScaleXZ, 6, dt);
        fud.waterCol.scale.z = fud.waterCol.scale.x;
        fud.basinWaterMat.opacity = THREE.MathUtils.damp(
          fud.basinWaterMat.opacity,
          fActive ? 0.88 : 0.25,
          4,
          dt
        );
        fud.basinWaterMat.emissiveIntensity = THREE.MathUtils.damp(
          fud.basinWaterMat.emissiveIntensity,
          fActive ? 0.45 + islDone * 0.1 : 0.04,
          4,
          dt
        );
        const rippleCycle = (this.elapsed * 1.15 + isl.x * 0.1) % 1;
        fud.ripple.scale.setScalar(fActive ? 0.65 + rippleCycle * 1.65 : 0.01);
        fud.ripple.material.opacity = fActive ? (1 - rippleCycle) * 0.65 : 0;
        for (let di = 0; di < fud.droplets.length; di++) {
          const drop = fud.droplets[di];
          drop.visible = fActive;
          if (fActive) {
            const phase = (this.elapsed * 1.45 + di / fud.droplets.length) % 1;
            const ang = (di / fud.droplets.length) * Math.PI * 2 + this.elapsed * 0.7;
            const r = phase * 0.82;
            drop.position.set(
              Math.cos(ang) * r,
              1.15 + Math.sin(phase * Math.PI) * (0.65 + islDone * 0.12) - phase * 0.65,
              Math.sin(ang) * r
            );
          }
        }

        // 2. Árboles que crecen con los aprendizajes
        rest.saplings.forEach((tree, idx) => {
          let targetScale = 0.18;
          if (islDone >= 3) targetScale = 1.12;
          else if (islDone === 2) targetScale = idx < 3 ? 0.96 : 0.72;
          else if (islDone === 1) targetScale = idx === 0 ? 0.82 : 0.36;
          const s = THREE.MathUtils.damp(tree.scale.x, targetScale, 3.8, dt);
          tree.scale.setScalar(s);
        });

        // 3. Faro Santuario (se enciende al restaurar los 3 portales de la isla)
        const bud = rest.beacon.userData;
        const bFull = islDone >= 3;
        bud.coreMat.emissiveIntensity = THREE.MathUtils.damp(
          bud.coreMat.emissiveIntensity,
          bFull ? 1.1 : islDone * 0.22,
          4,
          dt
        );
        bud.coreMat.color.setHex(bFull ? rest.hex : islDone > 0 ? 0xfde68a : 0x94a3b8);
        bud.ringMat.emissiveIntensity = THREE.MathUtils.damp(
          bud.ringMat.emissiveIntensity,
          bFull ? 0.95 : 0.08,
          4,
          dt
        );
        bud.beamMat.opacity = THREE.MathUtils.damp(
          bud.beamMat.opacity,
          bFull ? 0.24 + Math.sin(this.elapsed * 2.5) * 0.05 : 0.0,
          3.5,
          dt
        );
        bud.crystal.rotation.y += dt * (bFull ? 2.4 : 0.6 + islDone * 0.3);
        bud.crystal.position.y = 1.25 + (bFull ? 0.22 : 0) + Math.sin(this.elapsed * 2.2 + isl.y) * 0.1;
        bud.ring.rotation.z += dt * (bFull ? 1.8 : 0.25);
      }
    }

    // Luz general y atmósfera evolucionan con la vitalidad del Oasis
    const totalRatio = PORTAL_NODES.length > 0 ? totalDonePortals / PORTAL_NODES.length : 0;
    if (this.hemiLight) {
      this.hemiLight.intensity = THREE.MathUtils.damp(this.hemiLight.intensity, 0.78 + totalRatio * 0.32, 2.5, dt);
    }
    if (this.keyLight) {
      this.keyLight.intensity = THREE.MathUtils.damp(this.keyLight.intensity, 1.38 + totalRatio * 0.4, 2.5, dt);
    }

    // Corazón del Oasis (4 fragmentos se iluminan con cada santuario restaurado)
    if (this.oasisHeart) {
      const hud = this.oasisHeart.userData;
      this.oasisHeart.position.y = 5.2 + Math.sin(this.elapsed * 1.6) * 0.25;
      this.oasisHeart.rotation.y += dt * (0.35 + restoredIslandsCount * 0.18);
      hud.coreMat.emissiveIntensity = THREE.MathUtils.damp(
        hud.coreMat.emissiveIntensity,
        0.22 + totalRatio * 0.95,
        3,
        dt
      );
      hud.shards.forEach((sh, i) => {
        const isl = ISLANDS[i];
        const islLvl = isl ? this.restorationMap.get(isl.id)?.level || 0 : 0;
        const lit = islLvl >= 3;
        sh.mat.color.setHex(lit ? sh.hex : 0x94a3b8);
        sh.mat.emissiveIntensity = THREE.MathUtils.damp(
          sh.mat.emissiveIntensity,
          lit ? 1.1 : islLvl * 0.22,
          4,
          dt
        );
        sh.mesh.position.y = Math.sin(this.elapsed * 2.2 + i * 1.4) * 0.28;
      });
    }

    // Cosméticos equipados en P1 + mascota acompañante
    if (this.p1?.mesh?.userData) {
      const cos = getEquippedCosmeticColors(snap.equippedCosmetics);
      this.p1.mesh.userData.capeMat?.color.setHex(cos.capeHex);
      this.p1.mesh.userData.wandStarMat?.color.setHex(cos.wandHex);
      this.p1.mesh.userData.wandStarMat?.emissive.setHex(cos.wandHex);
      if (this.companionPet) {
        this.companionPet.visible = Boolean(cos.petHex);
        if (cos.petHex) {
          this.companionPet.userData.bodyMat.color.setHex(cos.petHex);
          this.companionPet.userData.bodyMat.emissive.setHex(cos.petHex);
          const ox = Math.cos(this.elapsed * 1.8) * 0.9;
          const oz = Math.sin(this.elapsed * 1.8) * 0.9;
          this.companionPet.position.set(
            p1.x + ox,
            p1.y + 1.45 + Math.sin(this.elapsed * 3.6) * 0.14,
            p1.z + oz
          );
          this.companionPet.rotation.y += dt * 2.6;
        }
      }
    }

    // Cofres secretos (tapa animada al abrir)
    const openedSet = new Set(Array.isArray(snap.openedChestIds) ? snap.openedChestIds : []);
    for (const [cid, item] of this.chestMap) {
      const opened = openedSet.has(cid);
      const cud = item.group.userData;
      cud.lidPivot.rotation.x = THREE.MathUtils.damp(
        cud.lidPivot.rotation.x,
        opened ? -1.45 : 0,
        6,
        dt
      );
      cud.glowMat.opacity = THREE.MathUtils.damp(
        cud.glowMat.opacity,
        opened ? 0.0 : 0.36 + Math.sin(this.elapsed * 3.2 + item.chest.x) * 0.14,
        5,
        dt
      );
    }

    // Flecha guía hacia el portal pendiente más cercano (oculta en menú principal)
    if (this.missionArrow) {
      if (this.menuMode) {
        this.missionArrow.visible = false;
      } else {
        let best = null;
        let bestDist = Infinity;
        for (const node of PORTAL_NODES) {
          if (snap.completedPortalIds.includes(node.id)) continue;
          const d = Math.hypot(node.x - p1.x, node.y - p1.z);
          if (d < bestDist) {
            bestDist = d;
            best = node;
          }
        }
        if (best && bestDist > 1.8) {
          this.missionArrow.visible = true;
          this.missionArrow.rotation.y = Math.atan2(best.x - p1.x, best.y - p1.z);
        } else {
          this.missionArrow.visible = false;
        }
      }
    }

    // Gran Corona del Oasis al restaurar las 4 islas
    if (this.grandSkyCrown) {
      const showCrown = restoredIslandsCount >= ISLANDS.length;
      this.grandSkyCrown.visible = showCrown;
      if (showCrown) {
        this.grandSkyCrown.position.y = 9.6 + Math.sin(this.elapsed * 1.4) * 0.35;
        this.grandSkyCrown.rotation.y += dt * 0.38;
        this.grandSkyCrown.userData.sats.forEach((sat, i) => {
          sat.rotation.y += dt * 2.2;
          sat.position.y = Math.sin(this.elapsed * 2.4 + i) * 0.45;
        });
      }
    }

    // Turbina de los Diques acelera al restaurar esa isla
    const diquesLevel = this.restorationMap.get('diques_flotantes')?.level || 0;
    for (const item of this.islandGroups) {
      if (item.group.userData.turbine) {
        item.group.userData.turbine.rotation.z += dt * (0.75 + diquesLevel * 1.05);
      }
    }

    for (let i = 0; i < this.clouds.length; i++) {
      this.clouds[i].position.x += dt * (0.45 + i * 0.08);
      if (this.clouds[i].position.x > 54) this.clouds[i].position.x = -14;
    }

    for (const npc of this.npcList) {
      const ud = npc.group.userData;
      ud.rightArm.rotation.z = 0.35 + Math.sin(this.elapsed * 3.2 + npc.isl.x) * 0.25;
      ud.actorPivot.position.y = Math.sin(this.elapsed * 2 + npc.isl.y) * 0.05;
      ud.wandStar.rotation.y += dt * 2.4;
    }

    for (const br of BRIDGES) {
      const bg = this.bridgeMap.get(br.id);
      if (!bg) continue;
      const unlocked = !br.requiredTool || snap.craftedTools.includes(br.requiredTool);
      bg.userData.unlockedDeck.visible = unlocked;
      bg.userData.lockedMarker.visible = !unlocked;
      if (bg.userData.boat) {
        bg.userData.boat.visible = unlocked;
        if (unlocked) {
          bg.userData.boat.position.x = Math.sin(this.elapsed * 0.9) * 2.0;
          bg.userData.boat.position.y = 0.14 + Math.sin(this.elapsed * 3.5) * 0.04;
        }
      }
    }

    for (const [pid, item] of this.portalMap) {
      const done = snap.completedPortalIds.includes(pid);
      const ud = item.group.userData;
      const near = Math.hypot(p1.x - item.node.x, p1.z - item.node.y) < 1.9;
      ud.crest.rotation.y += dt * (near ? 3.8 : 1.8);
      ud.crest.position.y = 2.15 + Math.sin(this.elapsed * 2.8 + item.node.x) * 0.12;
      const targetScale = near ? 1.12 : 1.0;
      item.group.scale.x = THREE.MathUtils.damp(item.group.scale.x, targetScale, 8, dt);
      item.group.scale.y = item.group.scale.x;
      item.group.scale.z = item.group.scale.x;
      ud.vortexMat.color.setHex(done ? 0x34d399 : 0xfde047);
      ud.vortexMat.emissive.setHex(done ? 0x059669 : 0xf59e0b);

      if (item.lantern) {
        const lud = item.lantern.userData;
        lud.bulbMat.color.setHex(done ? 0xfef08a : 0x94a3b8);
        lud.bulbMat.emissive.setHex(done ? 0xf59e0b : 0x0f172a);
        lud.bulbMat.emissiveIntensity = THREE.MathUtils.damp(
          lud.bulbMat.emissiveIntensity,
          done ? 1.35 : 0.0,
          5,
          dt
        );
        lud.haloMat.opacity = THREE.MathUtils.damp(lud.haloMat.opacity, done ? 0.28 : 0.0, 5, dt);
      }
    }

    for (const el of ELEMENTAL_PICKUPS) {
      const mesh = this.elementPickupsMap.get(el.id);
      if (!mesh) continue;
      mesh.visible = !snap.collectedElementIds.includes(el.id);
      if (mesh.visible) {
        mesh.rotation.y += dt * 1.9;
        mesh.position.y = 0.55 + Math.sin(this.elapsed * 3.2 + el.x) * 0.14;
      }
    }

    for (const sp of SPARK_PICKUPS) {
      const mesh = this.sparkPickupsMap.get(sp.id);
      if (!mesh) continue;
      mesh.visible = !snap.collectedSparkIds.includes(sp.id);
      if (mesh.visible) {
        mesh.rotation.y += dt * 2.6;
        mesh.position.y = 0.5 + Math.sin(this.elapsed * 3.8 + sp.y) * 0.15;
      }
    }

    for (let i = this.activeBursts.length - 1; i >= 0; i--) {
      const b = this.activeBursts[i];
      b.life -= dt;
      if (b.life <= 0) {
        this.scene.remove(b.mesh);
        b.mesh.material.dispose();
        this.activeBursts.splice(i, 1);
        continue;
      }
      b.mesh.position.x += b.vx * dt;
      b.mesh.position.y += b.vy * dt;
      b.mesh.position.z += b.vz * dt;
      b.vy -= 9.8 * dt;
      b.mesh.scale.setScalar(Math.max(0.05, b.life / 0.75));
    }

    // Cámara suave
    if (this.menuMode) {
      const heroPose = this._computeMenuCameraPose(this.elapsed);
      this._camLookTarget.copy(heroPose.look);
      this._camTargetPos.copy(heroPose.pos);
    } else if (snap.cameraOverview) {
      this._camLookTarget.set(21.0, 0.2, 19.5);
      this._camTargetPos.set(21.0, 35.0, 51.0);
    } else {
      const focusX = snap.coopActive ? (p1.x + p2.x) * 0.5 : p1.x;
      const focusZ = snap.coopActive ? (p1.z + p2.z) * 0.5 : p1.z;
      this._camLookTarget.set(focusX, 0.6, focusZ);
      this._camTargetPos.set(focusX + 7.8, 10.6, focusZ + 11.2);
    }

    this._currentLook.x = THREE.MathUtils.damp(this._currentLook.x, this._camLookTarget.x, 6, dt);
    this._currentLook.y = THREE.MathUtils.damp(this._currentLook.y, this._camLookTarget.y, 6, dt);
    this._currentLook.z = THREE.MathUtils.damp(this._currentLook.z, this._camLookTarget.z, 6, dt);
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this._camTargetPos.x, 5.5, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this._camTargetPos.y, 5.5, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this._camTargetPos.z, 5.5, dt);
    this.camera.lookAt(this._currentLook);

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) this.afterDraw(() => this.tick());
    else this.frameId = requestAnimationFrame(() => this.tick());
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('pointermove', this._onPointerMove);
    this.renderer.domElement.removeEventListener('pointerdown', this._onPointerDown);
    this.renderer.domElement.removeEventListener('webglcontextlost', this._onLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this._onRestored);

    this.scene.traverse((obj) => {
      if (obj.isMesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
    this.textures.dispose();
    this.envTarget.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
