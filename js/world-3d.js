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
import {
  createAmbientWorldDecor,
  createBridgeGroup,
  createElementOrb,
  createFloatingIslandGroup,
  createGuardianAvatar,
  createNpcMentor,
  createPortalArch,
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

    // 12 Portales curriculares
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
      this.portalMap.set(node.id, { node, group: pg });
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
    this._onResize = () => this.handleResize();
    this._onKeyDown = (ev) => this.handleKeyDown(ev);
    this._onKeyUp = (ev) => {
      this.keys[ev.code] = false;
    };

    renderer.domElement.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('resize', this._onResize);
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);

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

  triggerJump() {
    if (this.callbacks.getSnapshot().paused) return;
    if (this.p1.y <= 0.03) {
      this.p1.vz = 6.2;
      soundFx.jump();
    }
  }

  handleInteract(who) {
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
    p2.mesh.visible = snap.coopActive;

    if (!snap.paused) {
      let ix1 = (this.keys['KeyD'] ? 1 : 0) - (this.keys['KeyA'] ? 1 : 0);
      let iz1 = (this.keys['KeyS'] ? 1 : 0) - (this.keys['KeyW'] ? 1 : 0);
      if (!snap.coopActive) {
        ix1 += (this.keys['ArrowRight'] ? 1 : 0) - (this.keys['ArrowLeft'] ? 1 : 0);
        iz1 += (this.keys['ArrowDown'] ? 1 : 0) - (this.keys['ArrowUp'] ? 1 : 0);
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
    }

    // Aviso de portal cercano
    let nearLabel = null;
    for (const node of PORTAL_NODES) {
      if (Math.hypot(p1.x - node.x, p1.z - node.y) < 1.9) {
        nearLabel = `[E] o Clic · ${node.label} (${node.areaHint || 'Desafío'})`;
        break;
      }
    }
    if (nearLabel !== this.lastPortalHint) {
      this.lastPortalHint = nearLabel;
      this.callbacks.onNearbyPortal?.(nearLabel);
    }

    // Animaciones del mundo
    for (const item of this.islandGroups) {
      if (item.group.userData.turbine) item.group.userData.turbine.rotation.z += dt * 1.4;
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
    if (snap.cameraOverview) {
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
