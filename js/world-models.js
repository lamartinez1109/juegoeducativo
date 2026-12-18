import * as THREE from "three";
function createGuardianAvatar(tunicColor, capeColor, hatTrimColor, shadowTexture) {
  const root = new THREE.Group();
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 1.15),
    new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);
  const auraRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.055, 8, 28),
    new THREE.MeshStandardMaterial({
      color: 16498468,
      emissive: 16096779,
      emissiveIntensity: 0.9,
      roughness: 0.25,
      metalness: 0.5,
      transparent: true,
      opacity: 0.9
    })
  );
  auraRing.rotation.x = Math.PI / 2;
  auraRing.position.y = 0.08;
  auraRing.visible = false;
  root.add(auraRing);
  const actorPivot = new THREE.Group();
  root.add(actorPivot);
  const bootMat = new THREE.MeshStandardMaterial({ color: 6044193, roughness: 0.85, metalness: 0.05 });
  const tunicMat = new THREE.MeshStandardMaterial({ color: tunicColor, roughness: 0.55, metalness: 0.05 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 16569781, roughness: 0.65, metalness: 0 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 2696484, roughness: 0.85 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 988970, roughness: 0.2, metalness: 0.1 });
  const blushMat = new THREE.MeshStandardMaterial({ color: 16478597, roughness: 0.7 });
  const capeMat = new THREE.MeshStandardMaterial({
    color: capeColor,
    roughness: 0.7,
    side: THREE.DoubleSide
  });
  const hatMat = new THREE.MeshStandardMaterial({ color: tunicColor, roughness: 0.45, metalness: 0.1 });
  const trimMat = new THREE.MeshStandardMaterial({ color: hatTrimColor, roughness: 0.2, metalness: 0.75 });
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
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.56, 12), tunicMat);
  torso.position.y = 0.62;
  torso.castShadow = true;
  actorPivot.add(torso);
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 12), trimMat);
  belt.position.y = 0.48;
  actorPivot.add(belt);
  const cape = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.62, 6, 1, true, 0, Math.PI), capeMat);
  cape.position.set(0, 0.6, -0.16);
  cape.rotation.x = 0.24;
  cape.rotation.y = Math.PI;
  actorPivot.add(cape);
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.31, 0.78, 0);
  const lSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.22, 4, 8), tunicMat);
  lSleeve.position.y = -0.12;
  leftArm.add(lSleeve);
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), skinMat);
  lHand.position.y = -0.27;
  leftArm.add(lHand);
  actorPivot.add(leftArm);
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
    new THREE.MeshStandardMaterial({ color: 7877903, roughness: 0.75 })
  );
  wandStick.position.y = 0.24;
  wandGroup.add(wandStick);
  const wandStar = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    new THREE.MeshStandardMaterial({
      color: 16638023,
      emissive: 16096779,
      emissiveIntensity: 0.85,
      roughness: 0.15,
      metalness: 0.4
    })
  );
  wandStar.position.y = 0.56;
  wandGroup.add(wandStar);
  rightArm.add(wandGroup);
  actorPivot.add(rightArm);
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
    capeMat,
    wandStar,
    wandStarMat: wandStar.material,
    headGroup,
    auraRing
  };
  return root;
}
function createNpcMentor(ponchoColor, hatColor, shadowTexture) {
  const group = createGuardianAvatar(ponchoColor, 16498468, hatColor, shadowTexture);
  group.scale.setScalar(1.06);
  return group;
}
function createMendozaTree(variant, shadowTexture) {
  const tree = new THREE.Group();
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 1.4),
    new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  tree.add(shadow);
  const barkMat = new THREE.MeshStandardMaterial({ color: 7877903, roughness: 0.9 });
  if (variant === "alamo") {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.9, 8), barkMat);
    trunk.position.y = 0.45;
    trunk.castShadow = true;
    tree.add(trunk);
    const leafMat1 = new THREE.MeshStandardMaterial({ color: 1409085, roughness: 0.72 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 2278750, roughness: 0.65 });
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.15, 8), leafMat1);
    c1.position.y = 1.2;
    c1.castShadow = true;
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.95, 8), leafMat2);
    c2.position.y = 1.75;
    c2.castShadow = true;
    tree.add(c1, c2);
  } else if (variant === "algarrobo") {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 0.75, 8), barkMat);
    trunk.position.y = 0.38;
    trunk.rotation.z = 0.08;
    trunk.castShadow = true;
    tree.add(trunk);
    const canopyMat = new THREE.MeshStandardMaterial({ color: 5078031, roughness: 0.78 });
    const b1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.58, 1), canopyMat);
    b1.scale.set(1.25, 0.7, 1.15);
    b1.position.set(0.05, 0.95, 0);
    b1.castShadow = true;
    const b2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), canopyMat);
    b2.scale.set(1.2, 0.7, 1.1);
    b2.position.set(-0.32, 0.85, 0.16);
    tree.add(b1, b2);
  } else {
    const bushMat = new THREE.MeshStandardMaterial({ color: 6660877, roughness: 0.8 });
    const flowerMat = new THREE.MeshStandardMaterial({
      color: 16436245,
      emissive: 15381256,
      emissiveIntensity: 0.25,
      roughness: 0.4
    });
    const base = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), bushMat);
    base.position.y = 0.32;
    base.scale.set(1.15, 0.85, 1.15);
    tree.add(base);
    for (let i = 0; i < 4; i++) {
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), flowerMat);
      const a = i / 4 * Math.PI * 2;
      fl.position.set(Math.cos(a) * 0.28, 0.48 + i % 2 * 0.1, Math.sin(a) * 0.28);
      tree.add(fl);
    }
  }
  return tree;
}
function createPortalArch(shadowTexture) {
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
    new THREE.MeshStandardMaterial({ color: 16096779, roughness: 0.35, metalness: 0.45 })
  );
  baseDisc.position.y = 0.07;
  baseDisc.receiveShadow = true;
  group.add(baseDisc);
  const archMat = new THREE.MeshStandardMaterial({ color: 988970, roughness: 0.35, metalness: 0.55 });
  const pillarL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.35, 10), archMat);
  pillarL.position.set(-0.62, 0.72, 0);
  pillarL.castShadow = true;
  const pillarR = pillarL.clone();
  pillarR.position.x = 0.62;
  group.add(pillarL, pillarR);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.1, 10, 24, Math.PI),
    new THREE.MeshStandardMaterial({ color: 16498468, roughness: 0.25, metalness: 0.7 })
  );
  ring.position.y = 1.34;
  group.add(ring);
  const vortexMat = new THREE.MeshStandardMaterial({
    color: 16638023,
    emissive: 16096779,
    emissiveIntensity: 0.85,
    roughness: 0.2,
    transparent: true,
    opacity: 0.62,
    side: THREE.DoubleSide
  });
  const vortex = new THREE.Mesh(new THREE.CircleGeometry(0.56, 20), vortexMat);
  vortex.position.y = 0.96;
  group.add(vortex);
  const crest = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    new THREE.MeshStandardMaterial({
      color: 16707722,
      emissive: 16096779,
      emissiveIntensity: 0.9,
      roughness: 0.15,
      metalness: 0.6
    })
  );
  crest.position.y = 2.15;
  group.add(crest);
  group.userData = { baseDisc, ring, vortex, vortexMat, crest };
  return group;
}
function createElementOrb(element) {
  const g = new THREE.Group();
  const colorMap = {
    agua_deshielo: { main: 959977, emissive: 165063 },
    cristal_solar: { main: 16498468, emissive: 14251782 },
    roca_cordillerana: { main: 9741240, emissive: 4674921 },
    semilla_nativa: { main: 1096065, emissive: 366185 }
  };
  const cfg = colorMap[element];
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.04, 8, 20),
    new THREE.MeshStandardMaterial({
      color: 16777215,
      emissive: cfg.emissive,
      emissiveIntensity: 0.6,
      roughness: 0.25
    })
  );
  halo.rotation.x = Math.PI / 2.6;
  g.add(halo);
  const coreMat = new THREE.MeshStandardMaterial({
    color: cfg.main,
    emissive: cfg.emissive,
    emissiveIntensity: 0.45,
    roughness: 0.2,
    metalness: element === "cristal_solar" ? 0.6 : 0.2
  });
  if (element === "agua_deshielo") {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), coreMat);
    drop.scale.set(0.9, 1.25, 0.9);
    g.add(drop);
  } else if (element === "cristal_solar") {
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.3, 0), coreMat);
    g.add(crystal);
  } else if (element === "roca_cordillerana") {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), coreMat);
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      new THREE.MeshStandardMaterial({ color: 3718648, emissive: 165063, emissiveIntensity: 0.7 })
    );
    gem.position.set(0.14, 0.16, 0.1);
    g.add(rock, gem);
  } else {
    const seed = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), coreMat);
    const leafL = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 8, 8),
      new THREE.MeshStandardMaterial({ color: 4906624, roughness: 0.5 })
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
function createSparkStar() {
  const g = new THREE.Group();
  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.26, 0),
    new THREE.MeshStandardMaterial({
      color: 16707722,
      emissive: 16096779,
      emissiveIntensity: 0.85,
      roughness: 0.15,
      metalness: 0.65
    })
  );
  star.scale.set(0.85, 1.35, 0.85);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.03, 6, 18),
    new THREE.MeshStandardMaterial({ color: 16638023, emissive: 16096779, emissiveIntensity: 0.6 })
  );
  ring.rotation.x = Math.PI / 2;
  g.add(star, ring);
  return g;
}
function createFloatingIslandGroup(isl, textures) {
  const group = new THREE.Group();
  const cx = isl.x + isl.width * 0.5;
  const cz = isl.y + isl.height * 0.5;
  group.position.set(cx, 0, cz);
  const w = isl.width;
  const d = isl.height;
  const topMap = isl.id === "oasis_esmeralda" ? textures.oasisGrass : isl.id === "diques_flotantes" ? textures.diquesWater : isl.id === "desierto_secano" ? textures.secanoSand : textures.cordilleraSnow;
  const topSlab = new THREE.Mesh(
    new THREE.BoxGeometry(w, 0.55, d),
    new THREE.MeshStandardMaterial({
      map: topMap,
      roughness: isl.id === "diques_flotantes" ? 0.3 : 0.82,
      metalness: isl.id === "diques_flotantes" ? 0.15 : 0.02
    })
  );
  topSlab.position.y = -0.275;
  topSlab.receiveShadow = true;
  group.add(topSlab);
  const rim = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.24, 0.24, d + 0.24),
    new THREE.MeshStandardMaterial({ color: isl.edgeLight, roughness: 0.75 })
  );
  rim.position.y = -0.45;
  rim.receiveShadow = true;
  group.add(rim);
  const underRock = new THREE.Mesh(
    new THREE.ConeGeometry(Math.max(w, d) * 0.56, 6.2, 8),
    new THREE.MeshStandardMaterial({ color: isl.edgeDark, roughness: 0.9, flatShading: true })
  );
  underRock.rotation.x = Math.PI;
  underRock.rotation.y = Math.PI / 8;
  underRock.position.y = -3.6;
  group.add(underRock);
  if (isl.id === "oasis_esmeralda") {
    const acequia = new THREE.Mesh(
      new THREE.BoxGeometry(w - 0.8, 0.08, 0.9),
      new THREE.MeshStandardMaterial({
        color: 959977,
        emissive: 165063,
        emissiveIntensity: 0.28,
        roughness: 0.15,
        metalness: 0.2
      })
    );
    acequia.position.set(0, 0.02, 0);
    group.add(acequia);
    const woodBridge = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.16, 1.45),
      new THREE.MeshStandardMaterial({ color: 11817737, roughness: 0.78 })
    );
    woodBridge.position.set(0, 0.08, 0);
    woodBridge.receiveShadow = true;
    group.add(woodBridge);
    const alamoPositions = [
      [-6.3, -5.8],
      [6.3, -5.8],
      [-6.3, 5.8],
      [6.3, 5.8],
      [-6.4, -1.3],
      [6.4, -1.3],
      [-3.4, 6],
      [3.4, 6]
    ];
    for (const [tx, tz] of alamoPositions) {
      const t = createMendozaTree("alamo", textures.contactShadow);
      t.position.set(tx, 0, tz);
      group.add(t);
    }
    for (const [sx, sz] of [
      [-2.8, -5.8],
      [2.8, -5.8]
    ]) {
      const sh = createMendozaTree("jarilla", textures.contactShadow);
      sh.position.set(sx, 0, sz);
      group.add(sh);
    }
  } else if (isl.id === "diques_flotantes") {
    const damWall = new THREE.Mesh(
      new THREE.BoxGeometry(8.6, 0.95, 0.65),
      new THREE.MeshStandardMaterial({ color: 4674921, roughness: 0.68 })
    );
    damWall.position.set(0, 0.45, -6.15);
    damWall.castShadow = true;
    group.add(damWall);
    const turbineGroup = new THREE.Group();
    turbineGroup.position.set(0, 1.45, -6.15);
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.34, 12),
      new THREE.MeshStandardMaterial({ color: 16498468, metalness: 0.7, roughness: 0.25 })
    );
    hub.rotation.x = Math.PI / 2;
    turbineGroup.add(hub);
    const bladeMat = new THREE.MeshStandardMaterial({ color: 16707722, roughness: 0.3, metalness: 0.4 });
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.05, 0.06), bladeMat);
      const ang = i / 4 * Math.PI * 2;
      blade.position.set(Math.cos(ang) * 0.55, Math.sin(ang) * 0.55, 0);
      blade.rotation.z = ang + Math.PI / 2;
      turbineGroup.add(blade);
    }
    group.add(turbineGroup);
    group.userData.turbine = turbineGroup;
    const panelMat = new THREE.MeshStandardMaterial({ color: 1981066, metalness: 0.65, roughness: 0.25 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 13358561, roughness: 0.5 });
    for (const [px, pz] of [
      [-6.2, -5.5],
      [6.2, -5.5],
      [6, 5.4],
      [-6, 5.4]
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
  } else if (isl.id === "desierto_secano") {
    for (const [ax, az] of [
      [-6.2, -5.2],
      [6.2, -5.2],
      [6, 5.2]
    ]) {
      const alg = createMendozaTree("algarrobo", textures.contactShadow);
      alg.position.set(ax, 0, az);
      group.add(alg);
    }
    for (const [jx, jz] of [
      [-6, 5],
      [-3.2, 5.4],
      [3.2, 5.4],
      [-6.2, 0.4],
      [6.2, 0.4]
    ]) {
      const jar = createMendozaTree("jarilla", textures.contactShadow);
      jar.position.set(jx, 0, jz);
      group.add(jar);
    }
    const mesaMat = new THREE.MeshStandardMaterial({ color: 14251782, roughness: 0.9, flatShading: true });
    for (const [mx, mz] of [
      [-2.8, -5.6],
      [2.8, -5.6]
    ]) {
      const mesa = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1, 0.7, 7), mesaMat);
      mesa.position.set(mx, 0.35, mz);
      mesa.castShadow = true;
      group.add(mesa);
    }
  } else if (isl.id === "cordillera_cristal") {
    const rockMat = new THREE.MeshStandardMaterial({ color: 6583435, roughness: 0.85, flatShading: true });
    const snowMat = new THREE.MeshStandardMaterial({ color: 16777215, roughness: 0.45 });
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 2282478,
      emissive: 561586,
      emissiveIntensity: 0.55,
      roughness: 0.15,
      metalness: 0.3
    });
    for (const [px, pz, rad, h] of [
      [-5.9, -5.1, 1.5, 2.8],
      [5.9, -5.1, 1.35, 2.4],
      [-6, 5, 1.25, 2.1]
    ]) {
      const peak = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 6), rockMat);
      peak.position.set(px, h * 0.5, pz);
      peak.castShadow = true;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.54, h * 0.48, 6), snowMat);
      cap.position.set(px, h * 0.78, pz);
      group.add(peak, cap);
    }
    for (const [cx2, cz2] of [
      [6, 4.9],
      [-6.2, 0.2],
      [2.9, -5.6]
    ]) {
      const spire = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), crystalMat);
      spire.scale.set(0.7, 1.85, 0.7);
      spire.position.set(cx2, 0.72, cz2);
      group.add(spire);
    }
  }
  return group;
}
function createBridgeGroup(br) {
  const g = new THREE.Group();
  const minX = Math.min(br.x1, br.x2);
  const minZ = Math.min(br.y1, br.y2);
  const spanX = Math.max(1.3, Math.abs(br.x2 - br.x1) + 0.4);
  const spanZ = Math.max(1.3, Math.abs(br.y2 - br.y1) + 0.4);
  const cx = (br.x1 + br.x2) * 0.5;
  const cz = (br.y1 + br.y2) * 0.5;
  g.position.set(cx, 0, cz);
  const unlockedMat = new THREE.MeshStandardMaterial({
    color: br.kind === "water_canal" ? 959977 : br.kind === "living_vine" ? 2278750 : 16638023,
    emissive: br.kind === "light_crystal" ? 16096779 : 165063,
    emissiveIntensity: br.kind === "light_crystal" ? 0.5 : 0.2,
    roughness: br.kind === "water_canal" ? 0.2 : 0.65
  });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(spanX, 0.28, spanZ), unlockedMat);
  deck.position.y = -0.14;
  deck.receiveShadow = true;
  g.add(deck);
  if (br.kind === "water_canal") {
    const boat = new THREE.Group();
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.24, 0.48),
      new THREE.MeshStandardMaterial({ color: 11817737, roughness: 0.7 })
    );
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.24, 0.34),
      new THREE.MeshStandardMaterial({ color: 16708551, roughness: 0.5 })
    );
    cabin.position.y = 0.2;
    const chimney = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, 0.26, 8),
      new THREE.MeshStandardMaterial({ color: 16096779, metalness: 0.6, roughness: 0.3 })
    );
    chimney.position.set(0.12, 0.36, 0);
    boat.add(hull, cabin, chimney);
    boat.position.y = 0.14;
    g.add(boat);
    g.userData.boat = boat;
  }
  const lockedMarker = new THREE.Mesh(
    new THREE.BoxGeometry(spanX * 0.85, 0.08, spanZ * 0.85),
    new THREE.MeshStandardMaterial({
      color: 9741240,
      transparent: true,
      opacity: 0.32,
      roughness: 0.9
    })
  );
  lockedMarker.position.y = -0.05;
  g.add(lockedMarker);
  g.userData.unlockedDeck = deck;
  g.userData.lockedMarker = lockedMarker;
  void minX;
  void minZ;
  return g;
}
function createAmbientWorldDecor(scene) {
  const clouds = [];
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 16777215,
    roughness: 0.95,
    metalness: 0
  });
  const cloudPositions = [
    [-8, 6.2, 8],
    [21, 7, -5],
    [46, 6.4, 13],
    [6, 6.6, 42],
    [38, 7.2, 41],
    [21, 6.8, 20]
  ];
  for (const [cx, cy, cz] of cloudPositions) {
    const cl = new THREE.Group();
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(1.45, 10, 10), cloudMat);
    s1.scale.set(1.45, 0.75, 1);
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 10), cloudMat);
    s2.position.set(1.35, -0.1, 0.15);
    const s3 = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 10), cloudMat);
    s3.position.set(-1.3, -0.15, -0.1);
    cl.add(s1, s2, s3);
    cl.position.set(cx, cy, cz);
    scene.add(cl);
    clouds.push(cl);
  }
  const mtnGroup = new THREE.Group();
  const mtnMat = new THREE.MeshStandardMaterial({ color: 9741240, roughness: 0.9, flatShading: true });
  const snowMat = new THREE.MeshStandardMaterial({ color: 16317180, roughness: 0.6 });
  for (let i = 0; i < 18; i++) {
    const angle = i / 18 * Math.PI * 2;
    const dist = 42 + i % 3 * 5;
    const h = 10 + i % 4 * 3.2;
    const r = 6 + i % 2 * 2;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), mtnMat);
    cone.position.set(21 + Math.cos(angle) * dist, -7 + h * 0.5, 19.5 + Math.sin(angle) * dist);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.45, h * 0.42, 6), snowMat);
    cap.position.set(cone.position.x, cone.position.y + h * 0.3, cone.position.z);
    mtnGroup.add(cone, cap);
  }
  scene.add(mtnGroup);
  return clouds;
}
function createReactiveFountain(accentHex = 0x0ea5e9) {
  const g = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85, metalness: 0.05 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.65, metalness: 0.2 });

  const basinOuter = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.3, 0.34, 16), stoneMat);
  basinOuter.position.y = 0.17;
  basinOuter.castShadow = true;
  basinOuter.receiveShadow = true;
  const basinRim = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.08, 8, 20), trimMat);
  basinRim.rotation.x = Math.PI / 2;
  basinRim.position.y = 0.34;
  g.add(basinOuter, basinRim);

  const basinWaterMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.12,
    roughness: 0.18,
    metalness: 0.25,
    transparent: true,
    opacity: 0.38,
  });
  const basinWater = new THREE.Mesh(new THREE.CircleGeometry(1.04, 18), basinWaterMat);
  basinWater.rotation.x = -Math.PI / 2;
  basinWater.position.y = 0.31;
  g.add(basinWater);

  const spoutBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.65, 10), trimMat);
  spoutBase.position.y = 0.45;
  spoutBase.castShadow = true;
  g.add(spoutBase);

  const waterJetMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: accentHex,
    emissiveIntensity: 0.55,
    roughness: 0.12,
    transparent: true,
    opacity: 0.86,
  });
  const waterCol = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.24, 1.25, 10), waterJetMat);
  waterCol.position.y = 1.05;
  waterCol.scale.set(0.01, 0.01, 0.01);
  g.add(waterCol);

  const ripple = new THREE.Mesh(
    new THREE.RingGeometry(0.32, 0.44, 20),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.0, side: THREE.DoubleSide })
  );
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.y = 0.33;
  g.add(ripple);

  const droplets = [];
  const dropGeo = new THREE.SphereGeometry(0.065, 6, 6);
  const dropMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: accentHex,
    emissiveIntensity: 0.6,
    roughness: 0.15,
  });
  for (let i = 0; i < 6; i++) {
    const d = new THREE.Mesh(dropGeo, dropMat);
    d.visible = false;
    g.add(d);
    droplets.push(d);
  }

  g.userData = { basinWaterMat, waterCol, ripple, droplets };
  return g;
}

function createPathLantern() {
  const g = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.65 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.14, 8), ironMat);
  base.position.y = 0.07;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 1.05, 8), postMat);
  post.position.y = 0.56;
  post.castShadow = true;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.14, 6), ironMat);
  cap.position.y = 1.24;

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    emissive: 0x0f172a,
    emissiveIntensity: 0.0,
    roughness: 0.25,
    metalness: 0.1,
  });
  const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), bulbMat);
  bulb.position.y = 1.09;

  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xfde68a,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), haloMat);
  halo.position.y = 1.09;

  g.add(base, post, bulb, cap, halo);
  g.userData = { bulbMat, haloMat, bulb };
  return g;
}

function createSanctuaryBeacon(accentHex = 0xf59e0b) {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75, metalness: 0.12 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.55 });

  const step1 = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.22, 0.22, 8), baseMat);
  step1.position.y = 0.11;
  step1.receiveShadow = true;
  const step2 = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.85, 0.22, 8), trimMat);
  step2.position.y = 0.33;

  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    emissive: accentHex,
    emissiveIntensity: 0.05,
    roughness: 0.18,
    metalness: 0.45,
  });
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), coreMat);
  crystal.scale.set(0.85, 1.55, 0.85);
  crystal.position.y = 1.25;

  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: accentHex,
    emissiveIntensity: 0.1,
    roughness: 0.25,
    metalness: 0.7,
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.055, 8, 28), ringMat);
  ring.position.y = 1.25;
  ring.rotation.x = Math.PI / 2.2;

  const beamMat = new THREE.MeshBasicMaterial({
    color: accentHex,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.55, 6.2, 12, 1, true), beamMat);
  beam.position.y = 3.5;

  g.add(step1, step2, crystal, ring, beam);
  g.userData = { crystal, ring, ringMat, coreMat, beamMat };
  return g;
}

function createGrandSkyCrown() {
  const g = new THREE.Group();
  g.position.set(21, 9.8, 19.5);

  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.85,
    roughness: 0.2,
    metalness: 0.75,
    transparent: true,
    opacity: 0.9,
  });
  const mainRing = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.18, 10, 48), ringMat);
  mainRing.rotation.x = Math.PI / 2;
  g.add(mainRing);

  const colors = [0x10b981, 0x0ea5e9, 0xf59e0b, 0x22d3ee];
  const sats = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const sat = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.55, 0),
      new THREE.MeshStandardMaterial({
        color: colors[i],
        emissive: colors[i],
        emissiveIntensity: 0.85,
        roughness: 0.15,
        metalness: 0.55,
      })
    );
    sat.position.set(Math.cos(a) * 6.8, 0, Math.sin(a) * 6.8);
    g.add(sat);
    sats.push(sat);
  }
  g.visible = false;
  g.userData = { mainRing, sats };
  return g;
}

function createSecretChest(accentHex = 0xf59e0b) {
  const g = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.72, metalness: 0.1 });
  const trimMat = new THREE.MeshStandardMaterial({ color: accentHex, emissive: accentHex, emissiveIntensity: 0.28, roughness: 0.28, metalness: 0.65 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.48, 0.64), woodMat);
  base.position.y = 0.24;
  base.castShadow = true;
  base.receiveShadow = true;
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.1, 0.68), trimMat);
  band.position.y = 0.42;
  g.add(base, band);

  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.48, -0.32);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.92, 10, 1, false, 0, Math.PI), woodMat);
  lid.rotation.z = Math.PI / 2;
  lid.position.set(0, 0, 0.32);
  lid.castShadow = true;
  const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.12), trimMat);
  clasp.position.set(0, 0.04, 0.62);
  lidPivot.add(lid, clasp);
  g.add(lidPivot);

  const glowMat = new THREE.MeshBasicMaterial({
    color: accentHex,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const glowRing = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.76, 20), glowMat);
  glowRing.rotation.x = -Math.PI / 2;
  glowRing.position.y = 0.03;
  g.add(glowRing);

  g.userData = { lidPivot, glowRing, glowMat, trimMat };
  return g;
}

function createOasisHeart() {
  const g = new THREE.Group();
  g.position.set(21, 5.2, 19.5);

  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 0.25,
    roughness: 0.18,
    metalness: 0.45,
    transparent: true,
    opacity: 0.85,
  });
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), coreMat);
  core.scale.set(0.9, 1.35, 0.9);
  g.add(core);

  const colors = [0x10b981, 0x0ea5e9, 0xf59e0b, 0x22d3ee];
  const shards = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const mat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      emissive: colors[i],
      emissiveIntensity: 0.08,
      roughness: 0.2,
      metalness: 0.55,
    });
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), mat);
    shard.position.set(Math.cos(a) * 1.9, 0, Math.sin(a) * 1.9);
    g.add(shard);
    shards.push({ mesh: shard, mat, hex: colors[i] });
  }

  g.userData = { core, coreMat, shards };
  return g;
}

function createCompanionPet(colorHex = 0x38bdf8) {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.65,
    roughness: 0.2,
    metalness: 0.35,
  });
  const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), bodyMat);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.025, 6, 16),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 })
  );
  ring.rotation.x = Math.PI / 2;
  g.add(body, ring);
  g.visible = false;
  g.userData = { bodyMat };
  return g;
}

function createMissionArrow() {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 4), mat);
  cone.rotation.x = Math.PI / 2;
  cone.position.z = 1.15;
  g.add(cone);
  g.position.y = 0.14;
  return g;
}

export {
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
  createSparkStar
};
