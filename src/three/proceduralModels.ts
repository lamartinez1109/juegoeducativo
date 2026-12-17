import * as THREE from 'three';
import { BridgeConfig, ElementId, IslandConfig } from '../types/game';
import { ProceduralTextureSet } from './proceduralTextures';

/**
 * Crea un Guardián 3D estilizado (9 partes articuladas en THREE.Group)
 * con pivote en el centro de la base (y = 0) para apoyarse justo sobre el suelo.
 */
export function createGuardianAvatar(
  tunicColor: number,
  capeColor: number,
  hatTrimColor: number,
  shadowTexture: THREE.Texture
): THREE.Group {
  const root = new THREE.Group();

  // Sombra de contacto
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 1.15),
    new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);

  // Anillo de aura cooperativa / rescate
  const auraRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.055, 8, 28),
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.9,
      roughness: 0.25,
      metalness: 0.5,
      transparent: true,
      opacity: 0.9,
    })
  );
  auraRing.rotation.x = Math.PI / 2;
  auraRing.position.y = 0.08;
  auraRing.visible = false;
  root.add(auraRing);

  const actorPivot = new THREE.Group();
  root.add(actorPivot);

  const bootMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85, metalness: 0.05 });
  const tunicMat = new THREE.MeshStandardMaterial({ color: tunicColor, roughness: 0.55, metalness: 0.05 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xfcd5b5, roughness: 0.65, metalness: 0.0 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.85 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.1 });
  const blushMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.7 });
  const capeMat = new THREE.MeshStandardMaterial({
    color: capeColor,
    roughness: 0.7,
    side: THREE.DoubleSide,
  });
  const hatMat = new THREE.MeshStandardMaterial({ color: tunicColor, roughness: 0.45, metalness: 0.1 });
  const trimMat = new THREE.MeshStandardMaterial({ color: hatTrimColor, roughness: 0.2, metalness: 0.75 });

  // Piernas con pivote en cadera
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.15, 0.36, 0);
  const lFoot = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.14, 4, 8), bootMat);
  lFoot.position.y = -0.18;
  lFoot.castShadow = true;
  leftLeg.add(lFoot);
  actorPivot.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.15, 0.36, 0);
  const rFoot = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.14, 4, 8), bootMat);
  rFoot.position.y = -0.18;
  rFoot.castShadow = true;
  rightLeg.add(rFoot);
  actorPivot.add(rightLeg);

  // Torso redondeado
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.56, 12), tunicMat);
  torso.position.y = 0.62;
  torso.castShadow = true;
  actorPivot.add(torso);

  // Cinturón dorado
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 12), trimMat);
  belt.position.y = 0.48;
  actorPivot.add(belt);

  // Capa atrás
  const cape = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.62, 6, 1, true, 0, Math.PI), capeMat);
  cape.position.set(0, 0.6, -0.16);
  cape.rotation.x = 0.24;
  cape.rotation.y = Math.PI;
  actorPivot.add(cape);

  // Brazo izquierdo
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.31, 0.78, 0);
  const lSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.22, 4, 8), tunicMat);
  lSleeve.position.y = -0.12;
  leftArm.add(lSleeve);
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), skinMat);
  lHand.position.y = -0.27;
  leftArm.add(lHand);
  actorPivot.add(leftArm);

  // Brazo derecho + Varita Alquímica del Saber
  const rightArm = new THREE.Group();
  rightArm.position.set(0.31, 0.78, 0);
  const rSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.22, 4, 8), tunicMat);
  rSleeve.position.y = -0.12;
  rightArm.add(rSleeve);
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), skinMat);
  rHand.position.y = -0.27;
  rightArm.add(rHand);

  const wandGroup = new THREE.Group();
  wandGroup.position.set(0.04, -0.27, 0.08);
  wandGroup.rotation.x = Math.PI / 3;
  const wandStick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.032, 0.56, 8),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.75 })
  );
  wandStick.position.y = 0.24;
  wandGroup.add(wandStick);

  const wandStar = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.85,
      roughness: 0.15,
      metalness: 0.4,
    })
  );
  wandStar.position.y = 0.56;
  wandGroup.add(wandStar);
  rightArm.add(wandGroup);
  actorPivot.add(rightArm);

  // Cabeza amigable y expresiva
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.12;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  const hairBack = new THREE.Mesh(
    new THREE.SphereGeometry(0.29, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairBack.rotation.x = -0.35;
  headGroup.add(hairBack);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), eyeMat);
  eyeL.position.set(-0.09, 0.02, 0.25);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.09;
  headGroup.add(eyeL, eyeR);

  const blushL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), blushMat);
  blushL.scale.set(1.2, 0.7, 0.4);
  blushL.position.set(-0.16, -0.05, 0.22);
  const blushR = blushL.clone();
  blushR.position.x = 0.16;
  headGroup.add(blushL, blushR);

  // Sombrero aventurero andino
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 0.05, 16), hatMat);
  hatBrim.position.y = 0.18;
  hatBrim.castShadow = true;
  const hatCrown = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.34, 12), hatMat);
  hatCrown.position.y = 0.35;
  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.06, 12), trimMat);
  hatBand.position.y = 0.22;
  headGroup.add(hatBrim, hatCrown, hatBand);

  actorPivot.add(headGroup);

  root.userData = {
    actorPivot,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    cape,
    wandStar,
    headGroup,
    auraRing,
  };

  return root;
}

/**
 * Crea un Guardián NPC amigable sobre la isla
 */
export function createNpcMentor(
  ponchoColor: number,
  hatColor: number,
  shadowTexture: THREE.Texture
): THREE.Group {
  const group = createGuardianAvatar(ponchoColor, 0xfbbf24, hatColor, shadowTexture);
  group.scale.setScalar(1.06);
  return group;
}

/**
 * Árboles y flora mendocina compuesta (álamo, algarrobo, jarilla)
 */
export function createMendozaTree(
  variant: 'alamo' | 'algarrobo' | 'jarilla',
  shadowTexture: THREE.Texture
): THREE.Group {
  const tree = new THREE.Group();

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 1.4),
    new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  tree.add(shadow);

  const barkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });

  if (variant === 'alamo') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.9, 8), barkMat);
    trunk.position.y = 0.45;
    trunk.castShadow = true;
    tree.add(trunk);

    const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65 });
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.15, 8), leafMat1);
    c1.position.y = 1.2;
    c1.castShadow = true;
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.95, 8), leafMat2);
    c2.position.y = 1.75;
    c2.castShadow = true;
    tree.add(c1, c2);
  } else if (variant === 'algarrobo') {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.75, 8), barkMat);
    trunk.position.y = 0.38;
    trunk.rotation.z = 0.08;
    trunk.castShadow = true;
    tree.add(trunk);

    const canopyMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.78 });
    const b1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.58, 1), canopyMat);
    b1.scale.set(1.25, 0.7, 1.15);
    b1.position.set(0.05, 0.95, 0);
    b1.castShadow = true;
    const b2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), canopyMat);
    b2.scale.set(1.2, 0.7, 1.1);
    b2.position.set(-0.32, 0.85, 0.16);
    tree.add(b1, b2);
  } else {
    // Jarilla con flores amarillas
    const bushMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.8 });
    const flowerMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xeab308,
      emissiveIntensity: 0.25,
      roughness: 0.4,
    });
    const base = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), bushMat);
    base.position.y = 0.32;
    base.scale.set(1.15, 0.85, 1.15);
    tree.add(base);
    for (let i = 0; i < 4; i++) {
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), flowerMat);
      const a = (i / 4) * Math.PI * 2;
      fl.position.set(Math.cos(a) * 0.28, 0.48 + (i % 2) * 0.1, Math.sin(a) * 0.28);
      tree.add(fl);
    }
  }

  return tree;
}

/**
 * Crea un Portal de Desafío Curricular 3D animado con arco, runa y estrella flotante
 */
export function createPortalArch(shadowTexture: THREE.Texture): THREE.Group {
  const group = new THREE.Group();

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 1.9),
    new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  group.add(shadow);

  const baseDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.82, 0.92, 0.14, 18),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.45 })
  );
  baseDisc.position.y = 0.07;
  baseDisc.receiveShadow = true;
  group.add(baseDisc);

  const archMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.55 });
  const pillarL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.35, 10), archMat);
  pillarL.position.set(-0.62, 0.72, 0);
  pillarL.castShadow = true;
  const pillarR = pillarL.clone();
  pillarR.position.x = 0.62;
  group.add(pillarL, pillarR);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.1, 10, 24, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.7 })
  );
  ring.position.y = 1.34;
  group.add(ring);

  const vortexMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.85,
    roughness: 0.2,
    transparent: true,
    opacity: 0.62,
    side: THREE.DoubleSide,
  });
  const vortex = new THREE.Mesh(new THREE.CircleGeometry(0.56, 20), vortexMat);
  vortex.position.y = 0.96;
  group.add(vortex);

  const crest = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.9,
      roughness: 0.15,
      metalness: 0.6,
    })
  );
  crest.position.y = 2.15;
  group.add(crest);

  group.userData = { baseDisc, ring, vortex, vortexMat, crest };
  return group;
}

/**
 * Crea recolectable elemental 3D compuesto
 */
export function createElementOrb(element: ElementId): THREE.Group {
  const g = new THREE.Group();

  const colorMap: Record<ElementId, { main: number; emissive: number }> = {
    agua_deshielo: { main: 0x0ea5e9, emissive: 0x0284c7 },
    cristal_solar: { main: 0xfbbf24, emissive: 0xd97706 },
    roca_cordillerana: { main: 0x94a3b8, emissive: 0x475569 },
    semilla_nativa: { main: 0x10b981, emissive: 0x059669 },
  };
  const cfg = colorMap[element];

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.04, 8, 20),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: cfg.emissive,
      emissiveIntensity: 0.6,
      roughness: 0.25,
    })
  );
  halo.rotation.x = Math.PI / 2.6;
  g.add(halo);

  const coreMat = new THREE.MeshStandardMaterial({
    color: cfg.main,
    emissive: cfg.emissive,
    emissiveIntensity: 0.45,
    roughness: 0.2,
    metalness: element === 'cristal_solar' ? 0.6 : 0.2,
  });

  if (element === 'agua_deshielo') {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), coreMat);
    drop.scale.set(0.9, 1.25, 0.9);
    g.add(drop);
  } else if (element === 'cristal_solar') {
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0), coreMat);
    g.add(crystal);
  } else if (element === 'roca_cordillerana') {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), coreMat);
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.7 })
    );
    gem.position.set(0.14, 0.16, 0.1);
    g.add(rock, gem);
  } else {
    const seed = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), coreMat);
    const leafL = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.5 })
    );
    leafL.scale.set(1.5, 0.4, 0.8);
    leafL.position.set(-0.15, 0.22, 0);
    leafL.rotation.z = 0.5;
    const leafR = leafL.clone();
    leafR.position.x = 0.15;
    leafR.rotation.z = -0.5;
    g.add(seed, leafL, leafR);
  }

  return g;
}

/**
 * Crea una Chispa de Saber 3D brillante
 */
export function createSparkStar(): THREE.Group {
  const g = new THREE.Group();
  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.26, 0),
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.85,
      roughness: 0.15,
      metalness: 0.65,
    })
  );
  star.scale.set(0.85, 1.35, 0.85);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.03, 6, 18),
    new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.6 })
  );
  ring.rotation.x = Math.PI / 2;
  g.add(star, ring);
  return g;
}

/**
 * Construye una isla flotante 3D de Mendoza con base rocosa esculpida, césped/arena/nieve y monumentos propios
 */
export function createFloatingIslandGroup(
  isl: IslandConfig,
  textures: ProceduralTextureSet
): THREE.Group {
  const group = new THREE.Group();
  const cx = isl.x + isl.width * 0.5;
  const cz = isl.y + isl.height * 0.5;
  group.position.set(cx, 0, cz);

  const w = isl.width;
  const d = isl.height;

  const topMap =
    isl.id === 'oasis_esmeralda'
      ? textures.oasisGrass
      : isl.id === 'diques_flotantes'
      ? textures.diquesWater
      : isl.id === 'desierto_secano'
      ? textures.secanoSand
      : textures.cordilleraSnow;

  // Capa superior (terreno jugable en y = 0)
  const topSlab = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.55, d),
    new THREE.MeshStandardMaterial({
      map: topMap,
      roughness: isl.id === 'diques_flotantes' ? 0.3 : 0.82,
      metalness: isl.id === 'diques_flotantes' ? 0.15 : 0.02,
    })
  );
  topSlab.position.y = -0.275;
  topSlab.receiveShadow = true;
  group.add(topSlab);

  // Borde redondeado decorativo (frame)
  const rim = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.24, 0.24, d + 0.24),
    new THREE.MeshStandardMaterial({ color: isl.edgeLight, roughness: 0.75 })
  );
  rim.position.y = -0.45;
  rim.receiveShadow = true;
  group.add(rim);

  // Roca flotante cónica debajo acorde a islas amplias
  const underRock = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(w, d) * 0.56, 6.2, 8),
    new THREE.MeshStandardMaterial({ color: isl.edgeDark, roughness: 0.9, flatShading: true })
  );
  underRock.rotation.x = Math.PI;
  underRock.rotation.y = Math.PI / 8;
  underRock.position.y = -3.6;
  group.add(underRock);

  // Detalles temáticos 3D por isla (espaciosos y sin tapar portales ni NPCs)
  if (isl.id === 'oasis_esmeralda') {
    // Acequia de agua brillante cruzando todo el valle + puente peatonal central
    const acequia = new THREE.Mesh(
      new THREE.BoxGeometry(w - 0.8, 0.08, 0.9),
      new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        emissive: 0x0284c7,
        emissiveIntensity: 0.28,
        roughness: 0.15,
        metalness: 0.2,
      })
    );
    acequia.position.set(0, 0.02, 0);
    group.add(acequia);

    const woodBridge = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.16, 1.45),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 })
    );
    woodBridge.position.set(0, 0.08, 0);
    woodBridge.receiveShadow = true;
    group.add(woodBridge);

    // Álamos y frutales distribuidos por el amplio Oasis
    const alamoPositions: [number, number][] = [
      [-6.3, -5.8],
      [6.3, -5.8],
      [-6.3, 5.8],
      [6.3, 5.8],
      [-6.4, -1.3],
      [6.4, -1.3],
      [-3.4, 6.0],
      [3.4, 6.0],
    ];
    for (const [tx, tz] of alamoPositions) {
      const t = createMendozaTree('alamo', textures.contactShadow);
      t.position.set(tx, 0, tz);
      group.add(t);
    }
    for (const [sx, sz] of [
      [-2.8, -5.8],
      [2.8, -5.8],
    ]) {
      const sh = createMendozaTree('jarilla', textures.contactShadow);
      sh.position.set(sx, 0, sz);
      group.add(sh);
    }
  } else if (isl.id === 'diques_flotantes') {
    // Represa 3D amplia, doble turbina giratoria y paneles solares limpios
    const damWall = new THREE.Mesh(
      new THREE.BoxGeometry(8.6, 0.95, 0.65),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.68 })
    );
    damWall.position.set(0, 0.45, -6.15);
    damWall.castShadow = true;
    group.add(damWall);

    const turbineGroup = new THREE.Group();
    turbineGroup.position.set(0, 1.45, -6.15);
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.34, 12),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.7, roughness: 0.25 })
    );
    hub.rotation.x = Math.PI / 2;
    turbineGroup.add(hub);

    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.3, metalness: 0.4 });
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.05, 0.06), bladeMat);
      const ang = (i / 4) * Math.PI * 2;
      blade.position.set(Math.cos(ang) * 0.55, Math.sin(ang) * 0.55, 0);
      blade.rotation.z = ang + Math.PI / 2;
      turbineGroup.add(blade);
    }
    group.add(turbineGroup);
    group.userData.turbine = turbineGroup;

    // Paneles solares en esquinas sur y norte
    const panelMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.65, roughness: 0.25 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.5 });
    for (const [px, pz] of [
      [-6.2, -5.5],
      [6.2, -5.5],
      [6.0, 5.4],
      [-6.0, 5.4],
    ]) {
      const pGrp = new THREE.Group();
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.6, 8), frameMat);
      post.position.y = 0.3;
      const plate = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.08, 0.85), panelMat);
      plate.position.y = 0.62;
      plate.rotation.x = 0.38;
      pGrp.add(post, plate);
      pGrp.position.set(px, 0, pz);
      group.add(pGrp);
    }
  } else if (isl.id === 'desierto_secano') {
    // Algarrobos y jarillas nativas ampliamente distribuidos en el secano
    for (const [ax, az] of [
      [-6.2, -5.2],
      [6.2, -5.2],
      [6.0, 5.2],
    ]) {
      const alg = createMendozaTree('algarrobo', textures.contactShadow);
      alg.position.set(ax, 0, az);
      group.add(alg);
    }
    for (const [jx, jz] of [
      [-6.0, 5.0],
      [-3.2, 5.4],
      [3.2, 5.4],
      [-6.2, 0.4],
      [6.2, 0.4],
    ]) {
      const jar = createMendozaTree('jarilla', textures.contactShadow);
      jar.position.set(jx, 0, jz);
      group.add(jar);
    }
    const mesaMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9, flatShading: true });
    for (const [mx, mz] of [
      [-2.8, -5.6],
      [2.8, -5.6],
    ]) {
      const mesa = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.0, 0.7, 7), mesaMat);
      mesa.position.set(mx, 0.35, mz);
      mesa.castShadow = true;
      group.add(mesa);
    }
  } else if (isl.id === 'cordillera_cristal') {
    // Cumbres nevadas del Aconcagua y agujas de cristal celeste
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85, flatShading: true });
    const snowMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0891b2,
      emissiveIntensity: 0.55,
      roughness: 0.15,
      metalness: 0.3,
    });

    for (const [px, pz, rad, h] of [
      [-5.9, -5.1, 1.5, 2.8],
      [5.9, -5.1, 1.35, 2.4],
      [-6.0, 5.0, 1.25, 2.1],
    ]) {
      const peak = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 6), rockMat);
      peak.position.set(px, h * 0.5, pz);
      peak.castShadow = true;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.54, h * 0.48, 6), snowMat);
      cap.position.set(px, h * 0.78, pz);
      group.add(peak, cap);
    }

    for (const [cx2, cz2] of [
      [6.0, 4.9],
      [-6.2, 0.2],
      [2.9, -5.6],
    ]) {
      const spire = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), crystalMat);
      spire.scale.set(0.7, 1.85, 0.7);
      spire.position.set(cx2, 0.72, cz2);
      group.add(spire);
    }
  }

  return group;
}

/**
 * Puente o canal 3D desbloqueable entre islas (con bote a vapor animado o puente vivo)
 */
export function createBridgeGroup(br: BridgeConfig): THREE.Group {
  const g = new THREE.Group();
  const minX = Math.min(br.x1, br.x2);
  const minZ = Math.min(br.y1, br.y2);
  const spanX = Math.max(1.3, Math.abs(br.x2 - br.x1) + 0.4);
  const spanZ = Math.max(1.3, Math.abs(br.y2 - br.y1) + 0.4);
  const cx = (br.x1 + br.x2) * 0.5;
  const cz = (br.y1 + br.y2) * 0.5;
  g.position.set(cx, 0, cz);

  const unlockedMat = new THREE.MeshStandardMaterial({
    color: br.kind === 'water_canal' ? 0x0ea5e9 : br.kind === 'living_vine' ? 0x22c55e : 0xfde047,
    emissive: br.kind === 'light_crystal' ? 0xf59e0b : 0x0284c7,
    emissiveIntensity: br.kind === 'light_crystal' ? 0.5 : 0.2,
    roughness: br.kind === 'water_canal' ? 0.2 : 0.65,
  });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(spanX, 0.28, spanZ), unlockedMat);
  deck.position.y = -0.14;
  deck.receiveShadow = true;
  g.add(deck);

  // Detalle animado propio (ej. botecito de vapor en el canal o hojas en el puente vivo)
  if (br.kind === 'water_canal') {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.24, 0.48),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.7 })
    );
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.24, 0.34),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 })
    );
    cabin.position.y = 0.2;
    const chimney = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, 0.26, 8),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.6, roughness: 0.3 })
    );
    chimney.position.set(0.12, 0.36, 0);
    boat.add(hull, cabin, chimney);
    boat.position.y = 0.14;
    g.add(boat);
    g.userData.boat = boat;
  }

  // Versión bloqueada (silueta punteada suave)
  const lockedMarker = new THREE.Mesh(
    new THREE.BoxGeometry(spanX * 0.85, 0.08, spanZ * 0.85),
    new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      transparent: true,
      opacity: 0.32,
      roughness: 0.9,
    })
  );
  lockedMarker.position.y = -0.05;
  g.add(lockedMarker);

  g.userData.unlockedDeck = deck;
  g.userData.lockedMarker = lockedMarker;
  // Unused bounds reference keep clean
  void minX;
  void minZ;
  return g;
}

/**
 * Nubes 3D suaves y cordillera lejana rodeando el archipiélago
 */
export function createAmbientWorldDecor(scene: THREE.Scene): THREE.Group[] {
  const clouds: THREE.Group[] = [];
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.95,
    metalness: 0,
  });

  const cloudPositions = [
    [-8, 6.2, 8],
    [21, 7.0, -5],
    [46, 6.4, 13],
    [6, 6.6, 42],
    [38, 7.2, 41],
    [21, 6.8, 20],
  ];

  for (const [cx, cy, cz] of cloudPositions) {
    const cl = new THREE.Group();
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(1.45, 10, 10), cloudMat);
    s1.scale.set(1.45, 0.75, 1.0);
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 10), cloudMat);
    s2.position.set(1.35, -0.1, 0.15);
    const s3 = new THREE.Mesh(new THREE.SphereGeometry(1.0, 10, 10), cloudMat);
    s3.position.set(-1.3, -0.15, -0.1);
    cl.add(s1, s2, s3);
    cl.position.set(cx, cy, cz);
    scene.add(cl);
    clouds.push(cl);
  }

  // Anillo lejano de montañas andinas rodeando el archipiélago ampliado (centro 21, 19.5)
  const mtnGroup = new THREE.Group();
  const mtnMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9, flatShading: true });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2;
    const dist = 42 + (i % 3) * 5;
    const h = 10 + (i % 4) * 3.2;
    const r = 6.0 + (i % 2) * 2.0;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), mtnMat);
    cone.position.set(21 + Math.cos(angle) * dist, -7 + h * 0.5, 19.5 + Math.sin(angle) * dist);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.45, h * 0.42, 6), snowMat);
    cap.position.set(cone.position.x, cone.position.y + h * 0.3, cone.position.z);
    mtnGroup.add(cone, cap);
  }
  scene.add(mtnGroup);

  return clouds;
}
