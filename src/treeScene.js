import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Bauhaus / Kandinsky Abstract 3D Christmas Tree Scene
 * - Museum archival palette & studio lighting
 * - Opening geometric convergence animation
 * - Interactive click-to-pop individual pieces & deconstruct/reassemble mode
 * - Abstract geometric snowfall (dots, fine crosses, miniature rings)
 */

const PALETTE = {
  paper: 0xf4efe6,
  pineDark: 0x1b543d,
  pineMid: 0x2f6f52,
  pineSage: 0x4b8768,
  red: 0xd63b2f,
  cobalt: 0x1e4d8c,
  ochre: 0xeab338,
  gold: 0xc9a24b,
  charcoal: 0x1e1d1b,
  ivory: 0xfaf6ee,
  terracotta: 0xc8553d
};

/**
 * Create a watertight beveled flat arc / crescent slab using ExtrudeGeometry.
 */
function createArcPlateGeometry(innerR, outerR, startAngle, endAngle, depth, bevel = 0.012) {
  const shape = new THREE.Shape();
  const segments = 40;

  shape.absarc(0, 0, outerR, startAngle, endAngle, false);
  const endInnerX = Math.cos(endAngle) * innerR;
  const endInnerY = Math.sin(endAngle) * innerR;
  shape.lineTo(endInnerX, endInnerY);
  shape.absarc(0, 0, innerR, endAngle, startAngle, true);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: segments
  });
  geo.center();
  return geo;
}

/**
 * Create a crisp beveled equilateral triangular prism (Bauhaus triangle).
 */
function createTrianglePrismGeometry(radius, depth) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * radius;
    const y = Math.sin(a) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 2
  });
  geo.center();
  return geo;
}

export function createTreeScene(container, callbacks = {}) {
  const { onPieceClick, onModeChange, onFirstInteract } = callbacks;

  const scene = new THREE.Scene();

  // Renderer
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  // Studio environment for metallic satin brass & subtle lacquer sheen
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55;

  // Camera
  const camera = new THREE.PerspectiveCamera(
    35,
    container.clientWidth / Math.max(1, container.clientHeight),
    0.1,
    80
  );

  // OrbitControls
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.055;
  controls.enablePan = false;
  controls.minDistance = 5.4;
  controls.maxDistance = 16.5;
  controls.minPolarAngle = Math.PI * 0.14;
  controls.maxPolarAngle = Math.PI * 0.52;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.65;

  function applyResponsiveCamera(immediate = false) {
    const w = container.clientWidth;
    const h = Math.max(1, container.clientHeight);
    const aspect = w / h;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();

    // Give generous gallery framing above the bottom exhibition plaque and above the crown finial
    const isPortrait = aspect < 0.82;
    const targetY = isPortrait ? 1.82 : 1.98;
    const dist = isPortrait ? Math.max(13.4, 10.8 / Math.max(aspect, 0.52)) : 12.1;

    controls.target.set(0, targetY, 0);
    if (immediate) {
      camera.position.set(dist * 0.42, targetY + 1.55, dist * 0.91);
      controls.update();
    }
  }
  applyResponsiveCamera(true);

  // Lighting — sunlit museum gallery
  const hemi = new THREE.HemisphereLight(0xfffdf8, 0xd8cbb9, 1.05);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.75);
  keyLight.position.set(5.4, 9.6, 6.4);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 2;
  keyLight.shadow.camera.far = 24;
  const shadowExtent = 4.4;
  keyLight.shadow.camera.left = -shadowExtent;
  keyLight.shadow.camera.right = shadowExtent;
  keyLight.shadow.camera.top = shadowExtent;
  keyLight.shadow.camera.bottom = -shadowExtent;
  keyLight.shadow.bias = -0.00035;
  keyLight.shadow.normalBias = 0.02;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xd8e6f8, 0.65);
  rimLight.position.set(-6.2, 5.2, -5.0);
  scene.add(rimLight);

  const warmFill = new THREE.PointLight(0xffdca8, 0.55, 14, 1.8);
  warmFill.position.set(2.4, 1.8, 3.6);
  scene.add(warmFill);

  // Materials (matte Bauhaus gouache/plaster + satin brass + frosted glass)
  const mats = {
    pineDark: new THREE.MeshStandardMaterial({ color: PALETTE.pineDark, roughness: 0.56, metalness: 0.04 }),
    pineMid: new THREE.MeshStandardMaterial({ color: PALETTE.pineMid, roughness: 0.52, metalness: 0.05 }),
    pineSage: new THREE.MeshStandardMaterial({ color: PALETTE.pineSage, roughness: 0.54, metalness: 0.04 }),
    red: new THREE.MeshStandardMaterial({ color: PALETTE.red, roughness: 0.44, metalness: 0.06 }),
    cobalt: new THREE.MeshStandardMaterial({ color: PALETTE.cobalt, roughness: 0.46, metalness: 0.08 }),
    ochre: new THREE.MeshStandardMaterial({ color: PALETTE.ochre, roughness: 0.42, metalness: 0.08 }),
    terracotta: new THREE.MeshStandardMaterial({ color: PALETTE.terracotta, roughness: 0.58, metalness: 0.04 }),
    ivory: new THREE.MeshStandardMaterial({ color: PALETTE.ivory, roughness: 0.52, metalness: 0.02 }),
    charcoal: new THREE.MeshStandardMaterial({ color: PALETTE.charcoal, roughness: 0.48, metalness: 0.14 }),
    gold: new THREE.MeshStandardMaterial({ color: PALETTE.gold, roughness: 0.26, metalness: 0.84 }),
    frostedBlue: new THREE.MeshPhysicalMaterial({
      color: 0xdce7f5,
      roughness: 0.24,
      metalness: 0.0,
      transmission: 0.58,
      thickness: 0.2,
      transparent: true,
      opacity: 0.78
    }),
    frostedGold: new THREE.MeshPhysicalMaterial({
      color: 0xf7e3b2,
      roughness: 0.22,
      metalness: 0.05,
      transmission: 0.55,
      thickness: 0.18,
      transparent: true,
      opacity: 0.76
    })
  };

  // Floor shadow catcher & Kandinsky drafting plinth
  const floorGroup = new THREE.Group();
  scene.add(floorGroup);

  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.ShadowMaterial({ color: 0x2c2218, opacity: 0.13 })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0;
  shadowPlane.receiveShadow = true;
  floorGroup.add(shadowPlane);

  // Subtle architectural drafting lines on floor
  const floorInkMat = new THREE.MeshBasicMaterial({
    color: PALETTE.charcoal,
    transparent: true,
    opacity: 0.2
  });
  const floorGoldMat = new THREE.MeshBasicMaterial({
    color: PALETTE.gold,
    transparent: true,
    opacity: 0.48
  });

  const outerRing = new THREE.Mesh(new THREE.RingGeometry(2.12, 2.138, 96), floorInkMat);
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = 0.003;
  floorGroup.add(outerRing);

  const innerRing = new THREE.Mesh(new THREE.RingGeometry(1.24, 1.258, 80), floorGoldMat);
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = 0.004;
  floorGroup.add(innerRing);

  const axisX = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 0.012), floorInkMat);
  axisX.rotation.x = -Math.PI / 2;
  axisX.position.y = 0.003;
  floorGroup.add(axisX);

  const axisZ = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 5.1), floorInkMat);
  axisZ.rotation.x = -Math.PI / 2;
  axisZ.position.y = 0.003;
  floorGroup.add(axisZ);

  // Kandinsky small floor accent dot
  const floorDot = new THREE.Mesh(
    new THREE.CircleGeometry(0.065, 24),
    new THREE.MeshBasicMaterial({ color: PALETTE.red, transparent: true, opacity: 0.72 })
  );
  floorDot.rotation.x = -Math.PI / 2;
  floorDot.position.set(1.52, 0.005, 1.48);
  floorGroup.add(floorDot);

  // Tree root group & piece registry
  const treeGroup = new THREE.Group();
  scene.add(treeGroup);

  const pieces = [];
  const clickableMeshes = [];

  function addPiece(geometry, material, {
    pos = [0, 0, 0],
    rot = [0, 0, 0],
    scale = [1, 1, 1],
    tier = 1,
    explodeDir = null,
    explodeDist = 1.65,
    explodeRot = null,
    floatAmp = 0.025,
    castShadow = true,
    receiveShadow = true
  } = {}) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;

    const assembledPos = new THREE.Vector3(...pos);
    const assembledRot = new THREE.Euler(...rot);
    const assembledScale = new THREE.Vector3(...scale);

    // Deterministic sculptural explosion direction (radial + architectural vertical lift)
    let dir;
    if (explodeDir) {
      dir = new THREE.Vector3(...explodeDir).normalize();
    } else {
      const radial = new THREE.Vector3(pos[0], 0, pos[2]);
      if (radial.lengthSq() < 0.02) {
        const angle = pieces.length * 2.39996; // Golden angle spread
        radial.set(Math.cos(angle), 0, Math.sin(angle));
      } else {
        radial.normalize();
      }
      dir = new THREE.Vector3(radial.x, (tier - 2.2) * 0.28, radial.z).normalize();
    }

    const explodedPos = assembledPos.clone().addScaledVector(dir, explodeDist);
    explodedPos.y = Math.max(0.28, explodedPos.y + 0.16);

    const rotSeed = pieces.length * 1.17;
    const targetExpRot = explodeRot
      ? new THREE.Euler(...explodeRot)
      : new THREE.Euler(
          rot[0] + Math.sin(rotSeed) * 0.65,
          rot[1] + Math.cos(rotSeed * 1.3) * 0.85,
          rot[2] + Math.sin(rotSeed * 0.7) * 0.55
        );

    // Opening Kandinsky gallery scatter (flat-ish wide spread that converges into 3D tree)
    const introAngle = (pieces.length / 44) * Math.PI * 2 + tier * 0.55;
    const introRadius = 2.6 + (pieces.length % 5) * 0.52;
    const introPos = new THREE.Vector3(
      Math.cos(introAngle) * introRadius,
      0.55 + tier * 0.82 + Math.sin(rotSeed) * 0.45,
      Math.sin(introAngle) * (introRadius * 0.55)
    );
    const introRot = new THREE.Euler(
      rot[0] + Math.cos(rotSeed) * 1.4,
      rot[1] + Math.sin(rotSeed) * 1.6,
      rot[2] + 0.8
    );

    const piece = {
      mesh,
      tier,
      assembledPos,
      assembledRot,
      assembledScale,
      explodedPos,
      explodedRot: targetExpRot,
      introPos,
      introRot,
      // Current animated values
      currentPos: introPos.clone(),
      currentQuat: new THREE.Quaternion().setFromEuler(introRot),
      assembledQuat: new THREE.Quaternion().setFromEuler(assembledRot),
      explodedQuat: new THREE.Quaternion().setFromEuler(targetExpRot),
      // Spring velocity for buttery elastic convergence
      vel: new THREE.Vector3(),
      // Individual click pop impulse
      popOffset: 0,
      popVel: 0,
      spinExtra: 0,
      spinVel: 0,
      // Ambient mobile breathing
      floatAmp,
      floatSpeed: 0.75 + (pieces.length % 7) * 0.12,
      floatPhase: pieces.length * 0.78,
      delay: tier * 0.085 + (pieces.length % 4) * 0.025
    };

    mesh.position.copy(introPos);
    mesh.quaternion.copy(piece.currentQuat);
    mesh.scale.copy(assembledScale);
    mesh.userData.piece = piece;

    treeGroup.add(mesh);
    pieces.push(piece);
    clickableMeshes.push(mesh);
    return piece;
  }

  // =========================================================================
  // TIER 0: Architectural Trunk, Plinth & Central Drafting Spine
  // =========================================================================
  addPiece(new THREE.CylinderGeometry(0.18, 0.21, 0.62, 32), mats.charcoal, {
    pos: [0, 0.31, 0],
    tier: 0,
    explodeDir: [0, -0.3, 0],
    explodeDist: 0.12,
    floatAmp: 0.004
  });

  addPiece(new THREE.BoxGeometry(0.98, 0.08, 0.44), mats.ivory, {
    pos: [0.16, 0.05, -0.04],
    rot: [0, 0.26, 0],
    tier: 0,
    explodeDir: [0.8, 0.05, -0.3],
    explodeDist: 0.72,
    floatAmp: 0.004
  });

  addPiece(new THREE.BoxGeometry(0.24, 0.24, 0.24), mats.red, {
    pos: [-0.36, 0.13, 0.24],
    rot: [0, -0.32, 0],
    tier: 0,
    explodeDir: [-0.8, 0.18, 0.6],
    explodeDist: 0.85,
    floatAmp: 0.008
  });

  // Slender central brushed-gold vertical mast
  addPiece(new THREE.CylinderGeometry(0.022, 0.022, 4.55, 16), mats.gold, {
    pos: [0, 2.52, 0],
    tier: 0,
    explodeDir: [0, 0.2, 0],
    explodeDist: 0.22,
    floatAmp: 0.005
  });

  // Kandinsky asymmetric diagonal vector rod piercing through the sculpture
  addPiece(new THREE.CylinderGeometry(0.014, 0.014, 4.15, 14), mats.charcoal, {
    pos: [0.06, 2.55, 0.08],
    rot: [0.14, 0.25, -0.42],
    tier: 2,
    explodeDir: [0.65, 0.35, 0.5],
    explodeDist: 1.35,
    floatAmp: 0.015
  });

  // =========================================================================
  // TIER 1: Broad Base Canopy (y: 0.65 -> 1.55)
  // =========================================================================
  // Primary Pine-Green foundational frustum
  addPiece(new THREE.CylinderGeometry(0.92, 1.54, 0.72, 48), mats.pineDark, {
    pos: [0, 1.06, 0],
    tier: 1,
    explodeDir: [-0.35, -0.15, 0.25],
    explodeDist: 0.68,
    floatAmp: 0.014
  });

  // Sweeping Cobalt Blue Bauhaus curved plate wrapping the front-right base
  addPiece(createArcPlateGeometry(1.16, 1.62, -0.4, 2.0, 0.10), mats.cobalt, {
    pos: [0.04, 0.96, 0.04],
    rot: [Math.PI / 2 + 0.12, 0.08, 0.22],
    tier: 1,
    explodeDir: [0.85, -0.1, 0.6],
    explodeDist: 1.55,
    floatAmp: 0.024
  });

  // Brushed Gold tilted orbital ring encircling Tier 1
  addPiece(new THREE.TorusGeometry(1.68, 0.024, 18, 96), mats.gold, {
    pos: [0, 1.18, 0],
    rot: [Math.PI / 2 + 0.22, 0.0, -0.16],
    tier: 1,
    explodeDir: [0.2, -0.25, 0.8],
    explodeDist: 1.15,
    floatAmp: 0.02
  });

  // Vermilion Red sculptural sphere on right wing
  addPiece(new THREE.SphereGeometry(0.24, 32, 32), mats.red, {
    pos: [1.34, 1.12, 0.62],
    tier: 1,
    explodeDir: [0.95, 0.15, 0.45],
    explodeDist: 1.85,
    floatAmp: 0.036
  });

  // Ochre Yellow Bauhaus cylinder drum on left front
  addPiece(new THREE.CylinderGeometry(0.18, 0.18, 0.42, 28), mats.ochre, {
    pos: [-1.18, 0.94, 0.68],
    rot: [0.22, 0.15, 0.34],
    tier: 1,
    explodeDir: [-0.9, 0.1, 0.55],
    explodeDist: 1.75,
    floatAmp: 0.032
  });

  // Ivory Ceramic flat disc hovering at back-left
  addPiece(new THREE.CylinderGeometry(0.36, 0.36, 0.055, 36), mats.ivory, {
    pos: [-1.05, 1.32, -0.78],
    rot: [0.35, 0.2, -0.28],
    tier: 1,
    explodeDir: [-0.8, 0.22, -0.7],
    explodeDist: 1.7,
    floatAmp: 0.03
  });

  // Charcoal horizontal balance bar slicing across Tier 1
  addPiece(new THREE.BoxGeometry(2.25, 0.045, 0.045), mats.charcoal, {
    pos: [0.18, 1.42, -0.18],
    rot: [0, -0.45, 0.06],
    tier: 1,
    explodeDir: [0.6, 0.08, -0.8],
    explodeDist: 1.45,
    floatAmp: 0.018
  });

  // Small terracotta counterweight sphere at back-right
  addPiece(new THREE.SphereGeometry(0.15, 28, 28), mats.terracotta, {
    pos: [0.92, 0.88, -1.04],
    tier: 1,
    explodeDir: [0.7, -0.05, -0.85],
    explodeDist: 1.8,
    floatAmp: 0.035
  });

  // =========================================================================
  // TIER 2: Mid-Lower Sculpture Strata (y: 1.60 -> 2.45)
  // =========================================================================
  // 12-faceted Architectural Viridian Frustum (slightly asymmetric)
  addPiece(new THREE.CylinderGeometry(0.66, 1.18, 0.70, 12), mats.pineMid, {
    pos: [-0.05, 1.94, 0.03],
    rot: [0, 0.26, 0],
    tier: 2,
    explodeDir: [0.4, 0.1, -0.35],
    explodeDist: 0.78,
    floatAmp: 0.016
  });

  // Vermilion Red curved arc plate on back-left
  addPiece(createArcPlateGeometry(0.84, 1.24, 2.2, 4.35, 0.095), mats.red, {
    pos: [-0.04, 1.84, -0.02],
    rot: [Math.PI / 2 - 0.14, -0.06, -0.12],
    tier: 2,
    explodeDir: [-0.88, 0.18, -0.52],
    explodeDist: 1.65,
    floatAmp: 0.028
  });

  // Translucent Frosted Bauhaus Glass Plane (front-right Kandinsky circle)
  addPiece(new THREE.CylinderGeometry(0.45, 0.45, 0.032, 42), mats.frostedBlue, {
    pos: [0.78, 2.08, 0.64],
    rot: [1.18, -0.32, 0.45],
    tier: 2,
    explodeDir: [0.85, 0.28, 0.75],
    explodeDist: 1.85,
    floatAmp: 0.034,
    castShadow: false
  });

  // Cobalt Blue sphere at left flank
  addPiece(new THREE.SphereGeometry(0.21, 32, 32), mats.cobalt, {
    pos: [-0.98, 2.06, 0.36],
    tier: 2,
    explodeDir: [-0.95, 0.22, 0.38],
    explodeDist: 1.95,
    floatAmp: 0.038
  });

  // Ochre Yellow Bauhaus equilateral triangle prism (back-right)
  addPiece(createTrianglePrismGeometry(0.28, 0.14), mats.ochre, {
    pos: [0.54, 1.78, -0.88],
    rot: [0.22, 0.72, -0.18],
    tier: 2,
    explodeDir: [0.65, 0.16, -0.85],
    explodeDist: 1.8,
    floatAmp: 0.034
  });

  // Fine Charcoal counter-tilted orbital ring
  addPiece(new THREE.TorusGeometry(1.30, 0.016, 16, 96), mats.charcoal, {
    pos: [0, 2.08, 0],
    rot: [Math.PI / 2 - 0.28, 0.18, 0.20],
    tier: 2,
    explodeDir: [-0.35, 0.25, 0.8],
    explodeDist: 1.25,
    floatAmp: 0.022
  });

  // Brushed Gold small satellite bead
  addPiece(new THREE.SphereGeometry(0.115, 24, 24), mats.gold, {
    pos: [0.98, 2.26, -0.32],
    tier: 2,
    explodeDir: [0.92, 0.35, -0.35],
    explodeDist: 2.0,
    floatAmp: 0.042
  });

  // =========================================================================
  // TIER 3: Mid-Upper Canopy (y: 2.50 -> 3.28)
  // =========================================================================
  // Deep Pine-Green conical frustum
  addPiece(new THREE.CylinderGeometry(0.42, 0.88, 0.68, 40), mats.pineDark, {
    pos: [0.04, 2.82, -0.02],
    tier: 3,
    explodeDir: [-0.3, 0.35, 0.3],
    explodeDist: 0.88,
    floatAmp: 0.018
  });

  // Ochre Yellow semicircular Bauhaus ribbon arch
  addPiece(createArcPlateGeometry(0.58, 0.94, -0.6, 1.65, 0.085), mats.ochre, {
    pos: [0.02, 2.74, 0.02],
    rot: [Math.PI / 2 + 0.16, -0.12, 0.4],
    tier: 3,
    explodeDir: [0.75, 0.38, 0.6],
    explodeDist: 1.65,
    floatAmp: 0.03
  });

  // Brushed Gold tilted halo ring
  addPiece(new THREE.TorusGeometry(0.96, 0.021, 18, 84), mats.gold, {
    pos: [0, 2.94, 0],
    rot: [Math.PI / 2 + 0.32, 0, 0.24],
    tier: 3,
    explodeDir: [-0.45, 0.45, -0.6],
    explodeDist: 1.3,
    floatAmp: 0.024
  });

  // Vermilion Red sleek Bauhaus capsule
  addPiece(new THREE.CapsuleGeometry(0.088, 0.26, 12, 24), mats.red, {
    pos: [-0.66, 2.96, 0.48],
    rot: [0.42, 0.3, -0.58],
    tier: 3,
    explodeDir: [-0.82, 0.42, 0.62],
    explodeDist: 1.9,
    floatAmp: 0.036
  });

  // Ivory Ceramic rotated architectural cube
  addPiece(new THREE.BoxGeometry(0.23, 0.23, 0.23), mats.ivory, {
    pos: [0.64, 2.66, -0.46],
    rot: [0.35, 0.65, 0.22],
    tier: 3,
    explodeDir: [0.8, 0.32, -0.62],
    explodeDist: 1.8,
    floatAmp: 0.032
  });

  // Cobalt Blue upright Bauhaus coin disc
  addPiece(new THREE.CylinderGeometry(0.24, 0.24, 0.042, 32), mats.cobalt, {
    pos: [-0.22, 3.04, -0.72],
    rot: [1.32, 0.28, -0.2],
    tier: 3,
    explodeDir: [-0.35, 0.48, -0.88],
    explodeDist: 1.85,
    floatAmp: 0.034
  });

  // Miniature Charcoal sphere accent
  addPiece(new THREE.SphereGeometry(0.095, 24, 24), mats.charcoal, {
    pos: [0.74, 3.10, 0.26],
    tier: 3,
    explodeDir: [0.88, 0.5, 0.38],
    explodeDist: 2.05,
    floatAmp: 0.04
  });

  // =========================================================================
  // TIER 4: Upper Taper (y: 3.32 -> 4.02)
  // =========================================================================
  // Sage-Green stepped architectural frustum
  addPiece(new THREE.CylinderGeometry(0.22, 0.58, 0.58, 8), mats.pineSage, {
    pos: [-0.02, 3.60, 0.02],
    rot: [0, 0.4, 0],
    tier: 4,
    explodeDir: [0.32, 0.6, -0.25],
    explodeDist: 0.96,
    floatAmp: 0.02
  });

  // Cobalt quarter-arc collar
  addPiece(createArcPlateGeometry(0.35, 0.60, 1.8, 3.6, 0.072), mats.cobalt, {
    pos: [0, 3.52, 0],
    rot: [Math.PI / 2 - 0.18, 0.14, 0.1],
    tier: 4,
    explodeDir: [-0.75, 0.55, 0.48],
    explodeDist: 1.6,
    floatAmp: 0.032
  });

  // Vermilion floating sphere
  addPiece(new THREE.SphereGeometry(0.14, 28, 28), mats.red, {
    pos: [0.48, 3.70, 0.26],
    tier: 4,
    explodeDir: [0.82, 0.64, 0.45],
    explodeDist: 1.9,
    floatAmp: 0.04
  });

  // Frosted Gold Translucent Halo Disc
  addPiece(new THREE.CylinderGeometry(0.28, 0.28, 0.025, 36), mats.frostedGold, {
    pos: [-0.42, 3.78, -0.22],
    rot: [1.12, -0.45, 0.38],
    tier: 4,
    explodeDir: [-0.76, 0.65, -0.48],
    explodeDist: 1.85,
    floatAmp: 0.038,
    castShadow: false
  });

  // Playful inverted Ochre mini-cone
  addPiece(new THREE.ConeGeometry(0.125, 0.28, 24), mats.ochre, {
    pos: [-0.34, 3.46, 0.38],
    rot: [Math.PI + 0.15, 0, 0.22],
    tier: 4,
    explodeDir: [-0.68, 0.5, 0.72],
    explodeDist: 1.85,
    floatAmp: 0.036
  });

  // Fine Charcoal upper crossbar
  addPiece(new THREE.BoxGeometry(1.18, 0.024, 0.024), mats.charcoal, {
    pos: [0, 3.84, 0],
    rot: [0, 0.62, -0.14],
    tier: 4,
    explodeDir: [0.45, 0.72, -0.52],
    explodeDist: 1.5,
    floatAmp: 0.024
  });

  // =========================================================================
  // TIER 5: Spire & Kandinsky Celestial Starburst Finial (y: 4.02 -> 5.10)
  // =========================================================================
  // Crisp Pine-Green Apex Cone
  addPiece(new THREE.ConeGeometry(0.28, 0.56, 36), mats.pineDark, {
    pos: [0, 4.24, 0],
    tier: 5,
    explodeDir: [0, 0.88, 0.12],
    explodeDist: 1.05,
    floatAmp: 0.02
  });

  // Celestial Finial Center — Luminous Ochre-Gold Sun Sphere
  addPiece(new THREE.SphereGeometry(0.165, 32, 32), mats.ochre, {
    pos: [0, 4.78, 0],
    tier: 5,
    explodeDir: [0, 1.0, 0],
    explodeDist: 1.55,
    floatAmp: 0.028
  });

  // Brushed Gold Celestial Ring 1
  addPiece(new THREE.TorusGeometry(0.32, 0.017, 16, 72), mats.gold, {
    pos: [0, 4.78, 0],
    rot: [0.55, 0.35, 0.2],
    tier: 5,
    explodeDir: [0.35, 0.95, 0.25],
    explodeDist: 1.72,
    floatAmp: 0.032
  });

  // Charcoal Fine Celestial Ring 2
  addPiece(new THREE.TorusGeometry(0.41, 0.010, 14, 72), mats.charcoal, {
    pos: [0, 4.78, 0],
    rot: [-0.45, 0.7, -0.5],
    tier: 5,
    explodeDir: [-0.38, 0.92, -0.2],
    explodeDist: 1.85,
    floatAmp: 0.034
  });

  // Modernist Star Rays (vertical, horizontal, diagonal gold hairlines)
  addPiece(new THREE.CylinderGeometry(0.010, 0.010, 0.92, 12), mats.gold, {
    pos: [0, 4.78, 0],
    tier: 5,
    explodeDir: [0, 1.0, 0],
    explodeDist: 1.9,
    floatAmp: 0.028
  });

  addPiece(new THREE.CylinderGeometry(0.010, 0.010, 0.80, 12), mats.gold, {
    pos: [0, 4.78, 0],
    rot: [0, 0, Math.PI / 2],
    tier: 5,
    explodeDir: [0.45, 0.9, 0],
    explodeDist: 1.85,
    floatAmp: 0.028
  });

  addPiece(new THREE.CylinderGeometry(0.008, 0.008, 0.62, 12), mats.gold, {
    pos: [0, 4.78, 0],
    rot: [0, 0, Math.PI / 4],
    tier: 5,
    explodeDir: [-0.35, 0.92, 0.2],
    explodeDist: 1.95,
    floatAmp: 0.03
  });

  addPiece(new THREE.CylinderGeometry(0.008, 0.008, 0.62, 12), mats.gold, {
    pos: [0, 4.78, 0],
    rot: [0, 0, -Math.PI / 4],
    tier: 5,
    explodeDir: [0.35, 0.92, -0.2],
    explodeDist: 1.95,
    floatAmp: 0.03
  });

  // Tiny orbiting crown beads (Red & Cobalt)
  addPiece(new THREE.SphereGeometry(0.048, 18, 18), mats.red, {
    pos: [0.34, 4.92, 0.14],
    tier: 5,
    explodeDir: [0.65, 0.95, 0.35],
    explodeDist: 2.1,
    floatAmp: 0.045
  });

  addPiece(new THREE.SphereGeometry(0.045, 18, 18), mats.cobalt, {
    pos: [-0.32, 4.66, -0.18],
    tier: 5,
    explodeDir: [-0.65, 0.85, -0.4],
    explodeDist: 2.1,
    floatAmp: 0.045
  });

  // =========================================================================
  // Expanding Geometric Click Ripples
  // =========================================================================
  const ripples = [];
  const rippleGeo = new THREE.RingGeometry(0.16, 0.195, 48);

  function spawnRipple(worldPos, colorHex = PALETTE.gold) {
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78
    });
    const mesh = new THREE.Mesh(rippleGeo, mat);
    mesh.position.copy(worldPos);
    mesh.lookAt(camera.position);
    scene.add(mesh);
    ripples.push({ mesh, age: 0, duration: 0.72 });
  }

  // =========================================================================
  // Abstract Geometric Snowflakes (Dots, Fine Crosses, Tiny Rings)
  // =========================================================================
  const snowGroup = new THREE.Group();
  scene.add(snowGroup);

  const snowParticles = [];
  const snowDotGeo = new THREE.CircleGeometry(0.028, 12);
  const snowRingGeo = new THREE.RingGeometry(0.028, 0.042, 16);
  const snowBarH = new THREE.PlaneGeometry(0.075, 0.012);
  const snowBarV = new THREE.PlaneGeometry(0.012, 0.075);

  const snowMats = [
    new THREE.MeshBasicMaterial({ color: PALETTE.charcoal, side: THREE.DoubleSide, transparent: true, opacity: 0.28 }),
    new THREE.MeshBasicMaterial({ color: PALETTE.gold, side: THREE.DoubleSide, transparent: true, opacity: 0.45 }),
    new THREE.MeshBasicMaterial({ color: PALETTE.cobalt, side: THREE.DoubleSide, transparent: true, opacity: 0.26 }),
    new THREE.MeshBasicMaterial({ color: PALETTE.red, side: THREE.DoubleSide, transparent: true, opacity: 0.24 })
  ];

  const SNOW_COUNT = 52;
  for (let i = 0; i < SNOW_COUNT; i++) {
    const kind = i % 3;
    const mat = snowMats[i % snowMats.length];
    let obj;
    if (kind === 0) {
      obj = new THREE.Mesh(snowDotGeo, mat);
    } else if (kind === 1) {
      obj = new THREE.Mesh(snowRingGeo, mat);
    } else {
      obj = new THREE.Group();
      obj.add(new THREE.Mesh(snowBarH, mat));
      obj.add(new THREE.Mesh(snowBarV, mat));
    }

    const angle = Math.random() * Math.PI * 2;
    const radius = 1.6 + Math.random() * 4.4;
    obj.position.set(
      Math.cos(angle) * radius,
      0.3 + Math.random() * 6.5,
      Math.sin(angle) * radius
    );
    const scale = 0.65 + Math.random() * 0.85;
    obj.scale.setScalar(scale);
    snowGroup.add(obj);

    snowParticles.push({
      obj,
      speedY: 0.14 + Math.random() * 0.20,
      swayAmp: 0.08 + Math.random() * 0.18,
      swaySpeed: 0.5 + Math.random() * 0.7,
      spinSpeed: (Math.random() - 0.5) * 0.9,
      phase: Math.random() * Math.PI * 2,
      baseX: obj.position.x,
      baseZ: obj.position.z
    });
  }

  // =========================================================================
  // State & Animation Loop
  // =========================================================================
  let isExploded = false;
  let introFinished = false;
  let elapsed = 0;
  let modeChangedAt = 0;
  let hasInteracted = false;

  function markInteracted() {
    if (!hasInteracted) {
      hasInteracted = true;
      onFirstInteract?.();
    }
  }

  function setExploded(nextState) {
    if (isExploded === nextState && introFinished) return;
    isExploded = nextState;
    introFinished = true;
    modeChangedAt = elapsed;

    // Gentle outward/inward kick for lively tactile feel
    for (const p of pieces) {
      const kick = isExploded ? 0.35 : -0.25;
      const radial = p.currentPos.clone().sub(new THREE.Vector3(0, 2.2, 0)).normalize();
      p.vel.addScaledVector(radial, kick);
    }

    spawnRipple(new THREE.Vector3(0, 2.4, 0), isExploded ? PALETTE.red : PALETTE.green);
    onModeChange?.(isExploded);
  }

  function toggleExplode() {
    markInteracted();
    setExploded(!isExploded);
    return isExploded;
  }

  // Pointer interaction: distinguish crisp click/tap vs. orbit drag
  const raycaster = new THREE.Raycaster();
  const pointerDown = { x: 0, y: 0, time: 0, active: false };
  let autoRotateResumeTimer = null;

  controls.addEventListener('start', () => {
    controls.autoRotate = false;
    markInteracted();
    if (autoRotateResumeTimer) clearTimeout(autoRotateResumeTimer);
  });

  controls.addEventListener('end', () => {
    if (autoRotateResumeTimer) clearTimeout(autoRotateResumeTimer);
    autoRotateResumeTimer = setTimeout(() => {
      controls.autoRotate = true;
    }, 3200);
  });

  function onPointerDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    pointerDown.x = e.clientX;
    pointerDown.y = e.clientY;
    pointerDown.time = performance.now();
    pointerDown.active = true;
  }

  function onPointerUp(e) {
    if (!pointerDown.active) return;
    pointerDown.active = false;

    const dx = e.clientX - pointerDown.x;
    const dy = e.clientY - pointerDown.y;
    const dt = performance.now() - pointerDown.time;
    const dist = Math.hypot(dx, dy);

    // Treat as tap/click only if finger/mouse barely moved
    if (dist > 7 || dt > 320) return;

    markInteracted();
    const rect = renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(clickableMeshes, false);

    if (hits.length > 0) {
      const hit = hits[0];
      const piece = hit.object.userData.piece;
      if (piece) {
        // Trigger local spring bounce + spin + ripple + harmonic note
        piece.popVel += 4.6;
        piece.spinVel += (Math.random() > 0.5 ? 1 : -1) * 5.2;
        const colorHex = hit.object.material?.color?.getHex?.() ?? PALETTE.gold;
        spawnRipple(hit.point, colorHex);
        onPieceClick?.(piece.tier, hit.point);
      }
    } else {
      // Tap empty gallery canvas -> toggle deconstruct / reassemble
      toggleExplode();
    }
  }

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);

  // Subtle hover cursor cue on desktop
  function onPointerMove(e) {
    if (e.pointerType !== 'mouse') return;
    const rect = renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(clickableMeshes, false);
    container.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
  }
  renderer.domElement.addEventListener('pointermove', onPointerMove);

  // Resize handling
  function handleResize() {
    const w = container.clientWidth;
    const h = Math.max(1, container.clientHeight);
    renderer.setSize(w, h);
    applyResponsiveCamera(false);
  }
  window.addEventListener('resize', handleResize);

  // Animation loop
  let rafId = 0;
  let lastTime = performance.now();
  const tempTarget = new THREE.Vector3();
  const tempQuat = new THREE.Quaternion();
  const extraSpinQuat = new THREE.Quaternion();
  const yAxis = new THREE.Vector3(0, 1, 0);

  function animate(now) {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;

    // Opening assembly begins after a brief 0.25s gallery pause
    if (!introFinished && elapsed > 0.26) {
      introFinished = true;
      modeChangedAt = elapsed;
    }

    const sinceMode = elapsed - modeChangedAt;

    // Update each sculptural piece with damped spring physics
    for (let i = 0; i < pieces.length; i++) {
      const p = pieces[i];

      if (!introFinished) {
        // Gentle float in opening scattered Bauhaus layout
        p.mesh.position.set(
          p.introPos.x,
          p.introPos.y + Math.sin(elapsed * p.floatSpeed + p.floatPhase) * 0.04,
          p.introPos.z
        );
        continue;
      }

      const active = sinceMode >= p.delay;
      if (active) {
        const destPos = isExploded ? p.explodedPos : p.assembledPos;
        const destQuat = isExploded ? p.explodedQuat : p.assembledQuat;

        // Ambient kinetic mobile breath
        const breathY = Math.sin(elapsed * p.floatSpeed + p.floatPhase) * p.floatAmp * (isExploded ? 2.4 : 1.0);
        const breathX = isExploded
          ? Math.cos(elapsed * (p.floatSpeed * 0.7) + p.floatPhase) * 0.05
          : 0;

        tempTarget.set(destPos.x + breathX, destPos.y + breathY, destPos.z);

        // Underdamped spring for crisp gallery motion
        const stiffness = isExploded ? 26 : 36;
        const damping = isExploded ? 6.8 : 7.8;

        const fx = (tempTarget.x - p.currentPos.x) * stiffness;
        const fy = (tempTarget.y - p.currentPos.y) * stiffness;
        const fz = (tempTarget.z - p.currentPos.z) * stiffness;

        p.vel.x = (p.vel.x + fx * dt) * Math.exp(-damping * dt);
        p.vel.y = (p.vel.y + fy * dt) * Math.exp(-damping * dt);
        p.vel.z = (p.vel.z + fz * dt) * Math.exp(-damping * dt);

        p.currentPos.addScaledVector(p.vel, dt);

        // Rotation slerp
        const rotLerp = 1 - Math.exp(-(isExploded ? 3.8 : 5.2) * dt);
        p.currentQuat.slerp(destQuat, rotLerp);
      }

      // Click pop spring
      if (Math.abs(p.popOffset) > 0.0005 || Math.abs(p.popVel) > 0.0005) {
        const popAcc = -p.popOffset * 120 - p.popVel * 10;
        p.popVel += popAcc * dt;
        p.popOffset += p.popVel * dt;
      } else {
        p.popOffset = 0;
        p.popVel = 0;
      }

      // Click spin decay
      if (Math.abs(p.spinVel) > 0.001 || Math.abs(p.spinExtra) > 0.001) {
        p.spinExtra += p.spinVel * dt;
        p.spinVel *= Math.exp(-5.2 * dt);
        p.spinExtra *= Math.exp(-3.4 * dt);
      } else {
        p.spinExtra = 0;
        p.spinVel = 0;
      }

      // Apply transform
      const popScale = 1 + Math.max(-0.14, Math.min(0.28, p.popOffset * 0.55));
      p.mesh.position.set(
        p.currentPos.x,
        p.currentPos.y + p.popOffset * 0.14,
        p.currentPos.z
      );
      p.mesh.scale.copy(p.assembledScale).multiplyScalar(popScale);

      tempQuat.copy(p.currentQuat);
      if (Math.abs(p.spinExtra) > 0.001) {
        extraSpinQuat.setFromAxisAngle(yAxis, p.spinExtra);
        tempQuat.premultiply(extraSpinQuat);
      }
      p.mesh.quaternion.copy(tempQuat);
    }

    // Update click ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.age += dt;
      const t = r.age / r.duration;
      if (t >= 1) {
        scene.remove(r.mesh);
        r.mesh.material.dispose();
        ripples.splice(i, 1);
      } else {
        const ease = 1 - Math.pow(1 - t, 3);
        r.mesh.scale.setScalar(1 + ease * 5.2);
        r.mesh.material.opacity = 0.72 * (1 - t);
        r.mesh.lookAt(camera.position);
      }
    }

    // Update abstract geometric snowfall
    for (let i = 0; i < snowParticles.length; i++) {
      const s = snowParticles[i];
      s.obj.position.y -= s.speedY * dt;
      if (s.obj.position.y < 0.15) {
        s.obj.position.y = 6.8;
      }
      s.obj.position.x = s.baseX + Math.sin(elapsed * s.swaySpeed + s.phase) * s.swayAmp;
      s.obj.position.z = s.baseZ + Math.cos(elapsed * s.swaySpeed * 0.8 + s.phase) * s.swayAmp * 0.6;
      s.obj.rotation.z += s.spinSpeed * dt;
      s.obj.rotation.y += s.spinSpeed * 0.5 * dt;
    }

    controls.update();
    renderer.render(scene, camera);
  }

  rafId = requestAnimationFrame(animate);

  /**
   * Capture a crisp snapshot of the current 3D view for the museum postcard export.
   */
  function captureFrame() {
    renderer.render(scene, camera);
    return renderer.domElement;
  }

  function dispose() {
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', handleResize);
    renderer.domElement.removeEventListener('pointerdown', onPointerDown);
    renderer.domElement.removeEventListener('pointerup', onPointerUp);
    renderer.domElement.removeEventListener('pointermove', onPointerMove);
    controls.dispose();
    pmrem.dispose();
    renderer.dispose();
  }

  return {
    toggleExplode,
    setExploded,
    isExploded: () => isExploded,
    captureFrame,
    dispose
  };
}
