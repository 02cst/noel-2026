import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  CHARACTER_ROSTER,
  createHeroTopperCarousel
} from './memeModels.js';
import {
  createThemeBackdropTexture,
  createLuxuryStarTopper,
  createFairyOrnaments,
  createBokehSnowfall,
  createFloorAuroraHalo
} from './elegantLayer.js';

/**
 * Cinema-Grade 3D Particle + 12 Full-Body True-3D Sculpted Character Engine
 * - Upgraded "✨ 唯美粒子": 8,200 particles sculpted into 8 drooping spruce bough tiers,
 *   dual liquid-gold comet ribbons, 80 luminous glass fairy ornaments, 420 bokeh snowflakes,
 *   shimmering floor aurora reflection halo, spiral growth intro, and interactive aurora wave!
 * - Smart Adaptive UnrealBloomPass: dreamy cinema bloom in elegant mode, automatically dialed
 *   back in 12-hero 3D character & close-up inspect modes so sculpted faces remain razor-sharp!
 */

export const COLOR_THEMES = {
  cyber: {
    name: '赛博霓虹',
    bgStops: ['#160a2c', '#090718', '#04030c'],
    particles: [0xff2a85, 0x00f0ff, 0x9b5cff, 0xffe670],
    lights: [0xff2a85, 0x00f0ff, 0x9b5cff],
    snowColor: 0xdcf4ff,
    accentHex: '#ff2a85',
    accent2Hex: '#00f0ff'
  },
  aurora: {
    name: '极光冰蓝',
    bgStops: ['#072434', '#061121', '#030710'],
    particles: [0x5ceeff, 0x38ffb0, 0x4c8dff, 0xf0fcff],
    lights: [0x38ffb0, 0x5ceeff, 0x4c8dff],
    snowColor: 0xe6fbff,
    accentHex: '#38ffb0',
    accent2Hex: '#5ceeff'
  },
  gold: {
    name: '土豪鎏金',
    bgStops: ['#281907', '#130c05', '#070402'],
    particles: [0xfff4bd, 0xffc633, 0xff8c24, 0xffffff],
    lights: [0xffc633, 0xff8c24, 0xfff0b3],
    snowColor: 0xfff5d6,
    accentHex: '#ffc633',
    accent2Hex: '#ff8c24'
  },
  xmas: {
    name: '圣诞经典',
    bgStops: ['#1b0a10', '#091c14', '#040907'],
    particles: [0x22e87e, 0xff3654, 0xffd84d, 0xf7fcff],
    lights: [0xff3654, 0x22e87e, 0xffd84d],
    snowColor: 0xf4fbff,
    accentHex: '#ff3654',
    accent2Hex: '#22e87e'
  },
  dopamine: {
    name: '多巴胺流光',
    bgStops: ['#220c32', '#0d132b', '#060512'],
    particles: [0xff3b9a, 0xffe600, 0x00f5a0, 0x00d2ff],
    lights: [0xff3b9a, 0x00f5a0, 0xffe600],
    snowColor: 0xfff0fb,
    accentHex: '#ff3b9a',
    accent2Hex: '#ffe600',
    rainbow: true
  }
};

export const FORM_MODES = ['elegant', 'meme', 'vortex', 'firework'];

// Cinema 4-Point Diffraction Star-Flare + Comet Ribbon + Aurora Wave Shader
const PARTICLE_VERT = `
  attribute float aSize;
  attribute float aPhase;
  attribute float aRibbonT;
  attribute float aSparkle;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uFrenzy;
  uniform float uWaveY;
  uniform float uElegantMix;
  varying vec3 vColor;
  varying float vTwinkle;
  varying float vSparkle;
  varying float vBoost;

  void main() {
    vColor = color;
    vSparkle = aSparkle;

    float speed = mix(2.2, 9.2, uFrenzy);
    float twinkle = 0.62 + 0.38 * sin(uTime * speed + aPhase);

    // Liquid-gold comet-head pulse racing upward along the dual spiral ribbons!
    float cometBoost = 0.0;
    if (aRibbonT >= 0.0 && uElegantMix > 0.05) {
      float pulse1 = fract(uTime * 0.24 - aRibbonT);
      float pulse2 = fract(uTime * 0.24 - aRibbonT + 0.5);
      float head1 = pow(max(0.0, 1.0 - abs(pulse1 - 0.15) * 4.5), 2.4);
      float head2 = pow(max(0.0, 1.0 - abs(pulse2 - 0.15) * 4.5), 2.4);
      cometBoost = (head1 + head2) * 1.15 * uElegantMix;
    }

    // Interactive Golden Aurora Breath Wave sweeping upward on click!
    float waveBoost = 0.0;
    vec3 pos = position;
    if (uWaveY >= 0.0) {
      float dy = abs(pos.y - uWaveY);
      if (dy < 0.85) {
        waveBoost = pow(1.0 - dy / 0.85, 1.8) * 1.35;
        pos.y += waveBoost * 0.10;
      }
    }

    vTwinkle = clamp(twinkle + cometBoost * 0.5 + waveBoost * 0.55, 0.25, 1.8);
    vBoost = clamp(cometBoost + waveBoost, 0.0, 1.6);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float frenzyScale = mix(1.0, 1.25, uFrenzy);
    float sizeFactor = aSize * frenzyScale * (0.82 + 0.20 * twinkle + cometBoost * 0.42 + waveBoost * 0.35);
    gl_PointSize = sizeFactor * uPixelRatio * (108.0 / max(-mvPosition.z, 1.0));
  }
`;

const PARTICLE_FRAG = `
  varying vec3 vColor;
  varying float vTwinkle;
  varying float vSparkle;
  varying float vBoost;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Crisp jewel-like pinpoint core + controlled soft halo (prevents white additive blowout)
    float core = smoothstep(0.16, 0.0, d);
    float halo = pow(max(0.0, 1.0 - d * 2.0), 3.0);

    // Delicate 4-point diffraction star-flare on ribbon & bough-tip sparkle particles
    float flareH = exp(-abs(uv.y) * 28.0) * exp(-abs(uv.x) * 6.0);
    float flareV = exp(-abs(uv.x) * 28.0) * exp(-abs(uv.y) * 6.0);
    float starFlare = (flareH + flareV) * 0.48 * vSparkle;

    float baseAlpha = mix(0.24, 0.58, vSparkle);
    float intensity = clamp(core * 0.78 + halo * 0.32 + starFlare, 0.0, 1.15);
    float alpha = clamp(intensity * (baseAlpha + vBoost * 0.35) * vTwinkle, 0.0, 0.88);

    // Preserve rich jewel-toned theme colors; only tiny pinpoint center warms toward pearl-gold
    vec3 warmGold = vec3(1.0, 0.94, 0.76);
    vec3 col = mix(vColor, warmGold, clamp(core * 0.26 + vBoost * 0.28, 0.0, 0.62));

    gl_FragColor = vec4(col, alpha);
  }
`;

export function createParticleScene(container, callbacks = {}) {
  const { onTreeTap, onHeroChange, onInspectChange, onFirstInteract } = callbacks;

  const isMobileDevice =
    /Android|iPhone|iPad|iPod|Mobile|MicroMessenger/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth, window.innerHeight) <= 640;
  const maxPixelRatio = isMobileDevice ? 1.5 : 2.0;

  const scene = new THREE.Scene();

  const renderer = new THREE.WebGLRenderer({
    antialias: !isMobileDevice,
    alpha: false,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.66;

  // Camera & OrbitControls
  const camera = new THREE.PerspectiveCamera(
    38,
    container.clientWidth / Math.max(1, container.clientHeight),
    0.1,
    120
  );

  // Smart Adaptive Post-Processing Composer with UnrealBloomPass (half-res on mobile for 60fps!)
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  const bloomScale = isMobileDevice ? 0.5 : 1.0;
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(
      Math.max(64, Math.floor(container.clientWidth * bloomScale)),
      Math.max(64, Math.floor(container.clientHeight * bloomScale))
    ),
    0.32,  // refined jewelry-box cinema bloom (zero white washout)
    0.42,
    0.78
  );
  const outputPass = new OutputPass();
  composer.addPass(renderPass);
  composer.addPass(bloomPass);
  composer.addPass(outputPass);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 2.4;
  controls.maxDistance = 19.5;
  controls.minPolarAngle = Math.PI * 0.14;
  controls.maxPolarAngle = Math.PI * 0.66;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.68;

  const camGoalPos = new THREE.Vector3();
  const camGoalTarget = new THREE.Vector3();
  let isCameraGliding = false;
  let isInspectMode = false;

  function computeFullTreeCamera() {
    const w = container.clientWidth;
    const h = Math.max(1, container.clientHeight);
    const aspect = w / h;
    const isPortrait = aspect < 0.82;
    const targetY = isPortrait ? 1.85 : 2.12;
    // Generous portrait distance so full tree width + height sit cleanly between top HUD and bottom dock
    const dist = isPortrait ? Math.max(14.8, 7.6 / Math.max(aspect, 0.42)) : 13.1;
    return {
      target: new THREE.Vector3(0, targetY, 0),
      pos: new THREE.Vector3(dist * 0.32, targetY + 1.15, dist * 0.94)
    };
  }

  function applyResponsiveCamera(immediate = false) {
    const w = container.clientWidth;
    const h = Math.max(1, container.clientHeight);
    const aspect = w / h;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();

    if (isInspectMode) {
      const isPortrait = aspect < 0.82;
      const zDist = isPortrait ? Math.max(3.6, 2.25 / Math.max(aspect, 0.44)) : 3.25;
      camGoalTarget.set(0, 5.14, 0);
      camGoalPos.set(0.35, 5.25, zDist);
      if (immediate) {
        controls.target.copy(camGoalTarget);
        camera.position.copy(camGoalPos);
        controls.update();
      }
      return;
    }

    const full = computeFullTreeCamera();
    camGoalTarget.copy(full.target);
    camGoalPos.copy(full.pos);
    if (immediate) {
      controls.target.copy(full.target);
      camera.position.copy(full.pos);
      controls.update();
    }
  }
  applyResponsiveCamera(true);

  // Studio + Neon Lights
  const ambient = new THREE.AmbientLight(0xf0f4ff, 1.05);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
  keyLight.position.set(5, 9, 7);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xdceaff, 0.8);
  fillLight.position.set(-6, 4, -5);
  scene.add(fillLight);

  const neonLightA = new THREE.PointLight(0xff2a85, 14, 22, 1.6);
  neonLightA.position.set(4.5, 3.6, 3.5);
  scene.add(neonLightA);

  const neonLightB = new THREE.PointLight(0x00f0ff, 14, 22, 1.6);
  neonLightB.position.set(-4.5, 2.4, -3.0);
  scene.add(neonLightB);

  const neonLightC = new THREE.PointLight(0xffe45e, 12, 18, 1.6);
  neonLightC.position.set(0, 5.7, 3.2);
  scene.add(neonLightC);

  // Shimmering Starlight Floor Mirror Halo
  const floorAurora = createFloorAuroraHalo();
  scene.add(floorAurora.mesh);

  // Soft 3D Lens-Bokeh Drifting Snowfall (adaptive count on mobile)
  const bokehSnow = createBokehSnowfall(isMobileDevice ? 220 : 420);
  scene.add(bokehSnow.points);

  // Hit Proxies
  const hitProxy = new THREE.Mesh(
    new THREE.ConeGeometry(2.45, 5.1, 20),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitProxy.position.y = 2.42;
  scene.add(hitProxy);

  const topperHitProxy = new THREE.Mesh(
    new THREE.SphereGeometry(1.08, 14, 14),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  topperHitProxy.position.y = 5.14;
  scene.add(topperHitProxy);

  // =========================================================================
  // 1. Luxury Spruce-Bough + Dual Comet Ribbon Star Particles (Mobile-Adaptive!)
  // =========================================================================
  const PARTICLE_COUNT = isMobileDevice ? 4800 : 8200;
  const BOUGH_PARTICLES = isMobileDevice ? 3500 : 6200;
  const RIBBON_PARTICLES = isMobileDevice ? 950 : 1400;
  const MAX_ORNAMENTS = isMobileDevice ? 48 : 80;

  const pGeo = new THREE.BufferGeometry();
  const pCurrent = new Float32Array(PARTICLE_COUNT * 3);
  const pVel = new Float32Array(PARTICLE_COUNT * 3);
  const pColors = new Float32Array(PARTICLE_COUNT * 3);
  const pSizes = new Float32Array(PARTICLE_COUNT);
  const pPhases = new Float32Array(PARTICLE_COUNT);
  const pRibbonT = new Float32Array(PARTICLE_COUNT);
  const pSparkle = new Float32Array(PARTICLE_COUNT);
  const pColorIdx = new Uint8Array(PARTICLE_COUNT);
  const pHeightNorm = new Float32Array(PARTICLE_COUNT);
  const pGrowDelay = new Float32Array(PARTICLE_COUNT);
  const pIntroStart = new Float32Array(PARTICLE_COUNT * 3);

  const targets = {
    elegant: new Float32Array(PARTICLE_COUNT * 3),
    meme: new Float32Array(PARTICLE_COUNT * 3),
    vortex: new Float32Array(PARTICLE_COUNT * 3),
    firework: new Float32Array(PARTICLE_COUNT * 3)
  };

  const shellCenters = [
    new THREE.Vector3(0, 3.0, 0),
    new THREE.Vector3(-2.4, 3.4, 0.8),
    new THREE.Vector3(2.3, 2.3, -0.9),
    new THREE.Vector3(0.4, 1.3, 1.9)
  ];

  // Collect 80 natural ornament anchors near outer drooping tips of the 8 evergreen tiers!
  const ornamentAnchors = [];
  const TIER_COUNT = 8;

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const i3 = i * 3;
    pPhases[i] = Math.random() * Math.PI * 2;
    pRibbonT[i] = -1.0;
    pSparkle[i] = 0.0;

    let ex, ey, ez, hNorm;

    if (i < BOUGH_PARTICLES) {
      // --- 8 Sculpted Drooping Spruce Bough Tiers! ---
      // Weight particle count proportionally toward wider lower tiers
      const u = Math.random();
      const tierFloat = (1.0 - Math.sqrt(1.0 - u * 0.96)) * TIER_COUNT;
      const tierIdx = Math.min(TIER_COUNT - 1, Math.floor(tierFloat));
      const tierNorm = tierIdx / (TIER_COUNT - 1); // 0 bottom -> 1 top

      const boughsInTier = Math.round(15 - tierNorm * 8); // 15 boughs at base -> 7 near crown
      const boughIdx = i % boughsInTier;
      const boughBaseAngle = (boughIdx / boughsInTier) * Math.PI * 2 + tierIdx * 0.48;

      const frac = Math.pow(Math.random(), 0.72); // 0 at trunk -> 1 at outer needle tip
      const tierMaxR = (1.0 - tierNorm * 0.88) * 2.18 + 0.12;
      const boughR = frac * tierMaxR;

      // Graceful botanical drooping arch: lifts slightly near trunk then arches downward at outer tips
      const tierBaseY = 0.42 + tierNorm * 4.18;
      const droopY = Math.sin(frac * Math.PI * 0.55) * 0.14 - Math.pow(frac, 1.9) * (0.34 * (1.0 - tierNorm * 0.58));

      // Fan out pine needle cluster sideways around each bough spine
      const needleAngleOffset = (Math.random() - 0.5) * (0.28 + frac * 0.22);
      const needleVertJitter = (Math.random() - 0.5) * (0.14 * (1.0 - tierNorm * 0.35));

      const finalAngle = boughBaseAngle + needleAngleOffset;
      ex = Math.cos(finalAngle) * boughR;
      ey = Math.max(0.12, tierBaseY + droopY + needleVertJitter);
      ez = Math.sin(finalAngle) * boughR;

      hNorm = Math.max(0, Math.min(1, ey / 4.8));
      // Outer bough tips sparkle brighter with golden/starlight flare!
      const isTip = frac > 0.78;
      pSizes[i] = isTip ? (0.72 + Math.random() * 0.78) : (0.38 + Math.random() * 0.48);
      pSparkle[i] = isTip && Math.random() > 0.62 ? 0.92 : 0.12;
      pColorIdx[i] = isTip ? 3 : (i % 3);

      // Save curated ornament anchors cleanly spaced along the outer drooping boughs
      if (ornamentAnchors.length < MAX_ORNAMENTS && i % 62 === 0 && frac > 0.58 && frac < 0.94 && ey > 0.45 && ey < 4.45) {
        ornamentAnchors.push(new THREE.Vector3(ex, ey, ez));
      }
    } else if (i < BOUGH_PARTICLES + RIBBON_PARTICLES) {
      // --- Dual Counter-Spiraling Liquid-Gold Comet Light Ribbons! ---
      const ri = i - BOUGH_PARTICLES;
      const ribbonStrand = ri % 2; // 0 or 1 (opposite helices!)
      const rt = (ri / RIBBON_PARTICLES);
      const turns = 5.4;
      const angle = rt * Math.PI * 2 * turns + ribbonStrand * Math.PI;
      const radius = (1.0 - rt * 0.92) * 2.26 + 0.10;
      const spread = 0.055;

      ex = Math.cos(angle) * radius + (Math.random() - 0.5) * spread;
      ey = 0.22 + rt * 4.52 + (Math.random() - 0.5) * spread;
      ez = Math.sin(angle) * radius + (Math.random() - 0.5) * spread;

      hNorm = rt;
      pRibbonT[i] = rt;
      pSizes[i] = 0.82 + Math.random() * 0.62;
      pSparkle[i] = 0.78;
      pColorIdx[i] = ribbonStrand === 0 ? 3 : 1; // Gold + Accent2 shimmer!
    } else {
      // --- 600 Ambient Cosmic Milky-Way Dust ---
      const angle = Math.random() * Math.PI * 2;
      const r = 2.4 + Math.random() * 5.2;
      ex = Math.cos(angle) * r;
      ey = Math.random() * 6.2;
      ez = Math.sin(angle) * r;
      hNorm = Math.max(0, Math.min(1, ey / 6.0));
      pSizes[i] = 0.45 + Math.random() * 0.78;
      pSparkle[i] = Math.random() > 0.72 ? 0.85 : 0.1;
      pColorIdx[i] = i % 4;
    }

    pHeightNorm[i] = hNorm;
    pGrowDelay[i] = hNorm * 0.62;
    targets.elegant[i3] = ex;
    targets.elegant[i3 + 1] = ey;
    targets.elegant[i3 + 2] = ez;

    // Opening spiral-growth start position (swirled gently on floor aurora pool)
    const startAng = Math.atan2(ez, ex) - 2.6;
    const startR = Math.hypot(ex, ez) * 0.65 + 0.35;
    pIntroStart[i3] = Math.cos(startAng) * startR;
    pIntroStart[i3 + 1] = 0.04 + Math.random() * 0.18;
    pIntroStart[i3 + 2] = Math.sin(startAng) * startR;

    pCurrent[i3] = pIntroStart[i3];
    pCurrent[i3 + 1] = pIntroStart[i3 + 1];
    pCurrent[i3 + 2] = pIntroStart[i3 + 2];

    // --- Formation B: MEME AURA (Subtle sparkling outer aura around the 96 3D sculpted heroes) ---
    const mAngle = hNorm * Math.PI * 2 * 6.5 + (i % 7) * 0.9;
    const mR = (1.0 - hNorm * 0.88) * 2.42 + 0.22 + (Math.random() - 0.5) * 0.35;
    targets.meme[i3] = Math.cos(mAngle) * mR;
    targets.meme[i3 + 1] = hNorm * 4.75 + 0.1;
    targets.meme[i3 + 2] = Math.sin(mAngle) * mR;

    // --- Formation C: VORTEX ---
    const arm = i % 3;
    const vt = Math.random();
    const vAngle = vt * Math.PI * 5.2 + (arm * Math.PI * 2) / 3 + (Math.random() - 0.5) * 0.4;
    const vR = 0.35 + Math.pow(vt, 0.85) * 3.95;
    targets.vortex[i3] = Math.cos(vAngle) * vR;
    targets.vortex[i3 + 1] = 0.35 + vt * 4.45 + Math.sin(vAngle * 2) * 0.25;
    targets.vortex[i3 + 2] = Math.sin(vAngle) * vR;

    // --- Formation D: FIREWORK ---
    const shell = shellCenters[i % shellCenters.length];
    const theta = Math.random() * 2.0 * Math.PI;
    const phi = Math.acos(2.0 * Math.random() - 1.0);
    const burstR = (i % 4 === 0 ? 2.2 : 1.4) * (0.45 + 0.6 * Math.pow(Math.random(), 0.45));
    targets.firework[i3] = shell.x + burstR * Math.sin(phi) * Math.cos(theta);
    targets.firework[i3 + 1] = Math.max(0.25, shell.y + burstR * Math.cos(phi));
    targets.firework[i3 + 2] = shell.z + burstR * Math.sin(phi) * Math.sin(theta);
  }

  // Ensure full ornament anchors even if random sample fell slightly short
  while (ornamentAnchors.length < MAX_ORNAMENTS) {
    const k = ornamentAnchors.length / MAX_ORNAMENTS;
    const ang = k * Math.PI * 2 * 7.2;
    const r = (1.0 - k * 0.85) * 1.95 + 0.16;
    ornamentAnchors.push(new THREE.Vector3(Math.cos(ang) * r, 0.45 + k * 4.0, Math.sin(ang) * r));
  }

  const fairyOrnaments = createFairyOrnaments(ornamentAnchors);
  scene.add(fairyOrnaments.inst);

  pGeo.setAttribute('position', new THREE.BufferAttribute(pCurrent, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
  pGeo.setAttribute('aSize', new THREE.BufferAttribute(pSizes, 1));
  pGeo.setAttribute('aPhase', new THREE.BufferAttribute(pPhases, 1));
  pGeo.setAttribute('aRibbonT', new THREE.BufferAttribute(pRibbonT, 1));
  pGeo.setAttribute('aSparkle', new THREE.BufferAttribute(pSparkle, 1));

  const pMat = new THREE.ShaderMaterial({
    vertexShader: PARTICLE_VERT,
    fragmentShader: PARTICLE_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, maxPixelRatio) },
      uFrenzy: { value: 0 },
      uWaveY: { value: -10.0 },
      uElegantMix: { value: 1.0 }
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true
  });

  scene.add(new THREE.Points(pGeo, pMat));

  // =========================================================================
  // 2. Sculpted Full-Body 3D Characters (96 desktop / 60 larger mobile for 60fps!)
  // =========================================================================
  const SLOT_COUNT = isMobileDevice ? 60 : 96;
  const characterBundles = CHARACTER_ROSTER.map((c) => c.builder());

  const slotSpecies = new Int16Array(SLOT_COUNT);
  const shuffledOrder = Array.from({ length: SLOT_COUNT }, (_, k) => k);
  for (let k = SLOT_COUNT - 1; k > 0; k--) {
    const j = Math.floor((Math.sin(k * 7919 + 104729) * 0.5 + 0.5) * (k + 1));
    [shuffledOrder[k], shuffledOrder[j]] = [shuffledOrder[j], shuffledOrder[k]];
  }
  for (let k = 0; k < SLOT_COUNT; k++) {
    slotSpecies[shuffledOrder[k]] = k % CHARACTER_ROSTER.length;
  }

  const slots = [];
  for (let s = 0; s < SLOT_COUNT; s++) {
    const norm = (s + 0.5) / SLOT_COUNT;
    const h = 1.0 - Math.sqrt(1.0 - norm * 0.985);
    const yTree = 0.42 + h * 3.82;
    const rTree = Math.max(0.28, (1.0 - h) * 2.04) * (0.93 + (s % 4) * 0.04);
    const theta = s * 2.3999632;

    const treePos = new THREE.Vector3(Math.cos(theta) * rTree, yTree, Math.sin(theta) * rTree);
    const faceOutYaw = Math.atan2(treePos.x, treePos.z);

    const vAngle = norm * Math.PI * 5.6 + (s % 3) * 2.09;
    const vR = 0.78 + norm * 3.45;
    const vortexPos = new THREE.Vector3(
      Math.cos(vAngle) * vR,
      0.5 + norm * 4.15,
      Math.sin(vAngle) * vR
    );

    const shell = shellCenters[s % shellCenters.length];
    const fTheta = s * 2.39996;
    const fPhi = Math.acos(1 - 2 * ((s + 0.5) / SLOT_COUNT));
    const fR = 1.55 + (s % 3) * 0.42;
    const fireworkPos = new THREE.Vector3(
      shell.x + fR * Math.sin(fPhi) * Math.cos(fTheta),
      Math.max(0.5, shell.y + fR * Math.cos(fPhi)),
      shell.z + fR * Math.sin(fPhi) * Math.sin(fTheta)
    );

    slots.push({
      species: slotSpecies[s],
      treePos,
      vortexPos,
      fireworkPos,
      faceOutYaw,
      curPos: treePos.clone().multiplyScalar(0.25),
      vel: new THREE.Vector3(),
      curScale: 0.0001,
      baseScale: (isMobileDevice ? 0.98 : 0.86) + (s % 4) * 0.065,
      phase: s * 0.72,
      tumbleRot: new THREE.Euler(0, faceOutYaw, 0),
      spinSpeed: new THREE.Vector3(
        (Math.random() - 0.5) * 1.5,
        (Math.random() > 0.5 ? 1 : -1) * (1.2 + Math.random() * 1.4),
        (Math.random() - 0.5) * 1.2
      )
    });
  }

  const charGroup = new THREE.Group();
  scene.add(charGroup);

  const charSpeciesGroups = characterBundles.map((bundle, speciesIdx) => {
    const instList = bundle.map((layer) => {
      const inst = new THREE.InstancedMesh(layer.geometry, layer.material, SLOT_COUNT);
      inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      inst.count = 0;
      inst.visible = false;
      inst.userData.speciesIdx = speciesIdx;
      charGroup.add(inst);
      return inst;
    });
    return { speciesIdx, instList };
  });

  // =========================================================================
  // 3. Dual Hero Apex Toppers (Luxury Starburst vs. 12-Character Carousel)
  // =========================================================================
  const elegantTopper = createLuxuryStarTopper();
  elegantTopper.position.set(0, 5.02, 0);
  elegantTopper.scale.setScalar(0.0001);
  scene.add(elegantTopper);

  const heroCarousel = createHeroTopperCarousel(characterBundles);
  heroCarousel.position.set(0, 5.14, 0);
  heroCarousel.scale.setScalar(0.0001);
  heroCarousel.visible = false;
  scene.add(heroCarousel);

  // =========================================================================
  // 4. Expanding Neon Shockwave Rings
  // =========================================================================
  const shockwaves = [];
  const waveGeo = new THREE.RingGeometry(0.24, 0.252, 64);

  function spawnShockwave(pos, hexColor) {
    const mat = new THREE.MeshBasicMaterial({
      color: hexColor,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
    const mesh = new THREE.Mesh(waveGeo, mat);
    mesh.position.copy(pos);
    mesh.lookAt(camera.position);
    scene.add(mesh);
    shockwaves.push({ mesh, age: 0, duration: 0.65 });
  }

  // =========================================================================
  // State Management
  // =========================================================================
  let currentMode = 'elegant';
  let currentThemeKey = 'cyber';
  let activeHeroIdx = 0;
  let isCloneMode = false;
  let isFrenzy = false;
  let topperWhack = 0;
  let topperWhackVel = 0;
  let elapsed = 0;
  let growTime = 0;
  let growComplete = false;
  let auroraWaveY = -10.0;
  let hasInteracted = false;
  let backdropTex = null;

  const tmpColor = new THREE.Color();

  function applyThemeColors(themeKey) {
    const theme = COLOR_THEMES[themeKey] || COLOR_THEMES.cyber;
    currentThemeKey = themeKey;

    document.documentElement.style.setProperty('--bg-0', theme.bgStops[0]);
    document.documentElement.style.setProperty('--bg-1', theme.bgStops[1]);
    document.documentElement.style.setProperty('--bg-2', theme.bgStops[2]);
    document.documentElement.style.setProperty('--accent', theme.accentHex);
    document.documentElement.style.setProperty('--accent-2', theme.accent2Hex);

    // Rich cosmic background texture for artifact-free UnrealBloomPass + crisp Postcard capture!
    if (backdropTex) backdropTex.dispose();
    backdropTex = createThemeBackdropTexture(theme.bgStops);
    scene.background = backdropTex;

    neonLightA.color.setHex(theme.lights[0]);
    neonLightB.color.setHex(theme.lights[1]);
    neonLightC.color.setHex(theme.lights[2]);

    floorAurora.mat.uniforms.uColorA.value.setHex(theme.lights[0]);
    floorAurora.mat.uniforms.uColorB.value.setHex(theme.lights[1]);
    bokehSnow.mat.uniforms.uColor.value.setHex(theme.snowColor || 0xe6f4ff);
    fairyOrnaments.setPalette(theme.particles);

    const colAttr = pGeo.getAttribute('color');
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      if (theme.rainbow) {
        tmpColor.setHSL((pHeightNorm[i] * 0.9 + (i % 13) * 0.02) % 1.0, 0.95, 0.62);
      } else {
        tmpColor.setHex(theme.particles[pColorIdx[i]]);
      }
      colAttr.setXYZ(i, tmpColor.r, tmpColor.g, tmpColor.b);
    }
    colAttr.needsUpdate = true;
  }
  applyThemeColors('cyber');

  function triggerAuroraWave() {
    auroraWaveY = 0.0;
    const theme = COLOR_THEMES[currentThemeKey];
    spawnShockwave(new THREE.Vector3(0, 0.25, 0), theme.lights[1]);
  }

  function kickAllSlots(burstForce = 2.5) {
    growComplete = true;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const dx = pCurrent[i3];
      const dy = pCurrent[i3 + 1] - 2.3;
      const dz = pCurrent[i3 + 2];
      const len = Math.max(0.2, Math.hypot(dx, dy, dz));
      const kick = burstForce * (0.4 + Math.random() * 0.8);
      pVel[i3] += (dx / len) * kick;
      pVel[i3 + 1] += (dy / len) * kick * 0.6;
      pVel[i3 + 2] += (dz / len) * kick;
    }
    for (const slot of slots) {
      const dir = slot.curPos.clone().sub(new THREE.Vector3(0, 2.3, 0));
      if (dir.lengthSq() < 0.01) dir.set(Math.random() - 0.5, 0.4, Math.random() - 0.5);
      dir.normalize();
      slot.vel.addScaledVector(dir, burstForce * (0.65 + Math.random() * 0.75));
    }
  }

  function setInspectMode(next) {
    isInspectMode = Boolean(next);
    if (isInspectMode && currentMode === 'elegant') {
      currentMode = 'meme';
    }
    applyResponsiveCamera(false);
    isCameraGliding = true;
    onInspectChange?.(isInspectMode);
    return isInspectMode;
  }

  function setMode(nextMode, burstForce = 2.5) {
    if (!FORM_MODES.includes(nextMode)) return;
    currentMode = nextMode;
    if (nextMode === 'elegant' && isInspectMode) {
      setInspectMode(false);
    }
    kickAllSlots(burstForce);
    const theme = COLOR_THEMES[currentThemeKey];
    spawnShockwave(new THREE.Vector3(0, 2.5, 0), theme.lights[0]);
    spawnShockwave(new THREE.Vector3(0, 5.14, 0), theme.lights[1]);
    if (nextMode === 'elegant') {
      triggerAuroraWave();
    }
    topperWhackVel += 8.5;
  }

  function setActiveHero(idx) {
    activeHeroIdx = ((idx % CHARACTER_ROSTER.length) + CHARACTER_ROSTER.length) % CHARACTER_ROSTER.length;
    const heroSlots = heroCarousel.userData.heroSlots;
    for (let i = 0; i < heroSlots.length; i++) {
      heroSlots[i].visible = i === activeHeroIdx;
    }
    heroCarousel.rotation.y = 0;
    topperWhackVel += 12.0;
    const theme = COLOR_THEMES[currentThemeKey];
    spawnShockwave(new THREE.Vector3(0, 5.14, 0), 0xffe066);
    spawnShockwave(new THREE.Vector3(0, 5.14, 0), theme.lights[0]);
    if (isCloneMode && currentMode !== 'elegant') {
      kickAllSlots(2.0);
    }
    const heroInfo = CHARACTER_ROSTER[activeHeroIdx];
    onHeroChange?.(heroInfo, activeHeroIdx);
    return heroInfo;
  }

  function nextHero() {
    return setActiveHero(activeHeroIdx + 1);
  }

  function setCloneMode(next) {
    isCloneMode = Boolean(next);
    if (currentMode === 'elegant' && isCloneMode) {
      currentMode = 'meme';
    }
    kickAllSlots(2.5);
    const theme = COLOR_THEMES[currentThemeKey];
    spawnShockwave(new THREE.Vector3(0, 2.6, 0), theme.lights[1]);
    topperWhackVel += 8.5;
    return isCloneMode;
  }

  function setFrenzy(next) {
    isFrenzy = Boolean(next);
    if (isFrenzy) {
      topperWhackVel += 10;
      const theme = COLOR_THEMES[currentThemeKey];
      spawnShockwave(new THREE.Vector3(0, 2.5, 0), theme.lights[0]);
    }
  }

  function triggerPulseImpulse(worldPoint = new THREE.Vector3(0, 2.5, 0), isBig = false) {
    const theme = COLOR_THEMES[currentThemeKey];
    spawnShockwave(worldPoint, isBig ? 0xffe066 : theme.lights[Math.floor(Math.random() * 3)]);
    topperWhackVel += isBig ? 13.5 : 6.5;

    const pushRadius = isBig ? 4.2 : 2.3;
    const force = isBig ? 5.0 : 3.2;
    for (const slot of slots) {
      const d = slot.curPos.distanceTo(worldPoint);
      if (d < pushRadius) {
        const away = slot.curPos.clone().sub(worldPoint).normalize();
        const strength = (1 - d / pushRadius) * force;
        slot.vel.addScaledVector(away, strength);
      }
    }
  }

  // =========================================================================
  // Pointer Raycasting
  // =========================================================================
  const raycaster = new THREE.Raycaster();
  const pointerDown = { x: 0, y: 0, time: 0, active: false };
  let autoRotateTimer = null;

  controls.addEventListener('start', () => {
    controls.autoRotate = false;
    isCameraGliding = false;
    if (!hasInteracted) {
      hasInteracted = true;
      onFirstInteract?.();
    }
    if (autoRotateTimer) clearTimeout(autoRotateTimer);
  });

  controls.addEventListener('end', () => {
    if (autoRotateTimer) clearTimeout(autoRotateTimer);
    autoRotateTimer = setTimeout(() => {
      controls.autoRotate = true;
    }, 2800);
  });

  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    pointerDown.x = e.clientX;
    pointerDown.y = e.clientY;
    pointerDown.time = performance.now();
    pointerDown.active = true;
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!pointerDown.active) return;
    pointerDown.active = false;
    const dist = Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y);
    const dt = performance.now() - pointerDown.time;
    if (dist > 8 || dt > 340) return;

    if (!hasInteracted) {
      hasInteracted = true;
      onFirstInteract?.();
    }

    const rect = renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);

    const topperHit = raycaster.intersectObject(topperHitProxy, false);
    if (topperHit.length > 0) {
      if (currentMode !== 'elegant') {
        const newHero = nextHero();
        onTreeTap?.(e.clientX, e.clientY, 'topper', newHero);
      } else {
        triggerAuroraWave();
        spawnShockwave(topperHit[0].point, 0xffe89e);
        onTreeTap?.(e.clientX, e.clientY, 'elegant', CHARACTER_ROSTER[activeHeroIdx]);
      }
      return;
    }

    if (currentMode !== 'elegant') {
      const visibleInsts = [];
      for (const cg of charSpeciesGroups) {
        if (cg.instList[0].visible && cg.instList[0].count > 0) {
          visibleInsts.push(cg.instList[0]);
        }
      }
      const charHits = raycaster.intersectObjects(visibleInsts, false);
      if (charHits.length > 0) {
        const hit = charHits[0];
        const speciesIdx = hit.object.userData.speciesIdx ?? activeHeroIdx;
        triggerPulseImpulse(hit.point, false);
        onTreeTap?.(e.clientX, e.clientY, 'character', CHARACTER_ROSTER[speciesIdx]);
        return;
      }
    }

    const bodyHit = raycaster.intersectObject(hitProxy, false);
    if (bodyHit.length > 0) {
      if (currentMode === 'elegant') {
        triggerAuroraWave();
        spawnShockwave(bodyHit[0].point, 0xffe89e);
        onTreeTap?.(e.clientX, e.clientY, 'elegant', CHARACTER_ROSTER[activeHeroIdx]);
      } else {
        triggerPulseImpulse(bodyHit[0].point, false);
        const picked = isCloneMode
          ? CHARACTER_ROSTER[activeHeroIdx]
          : CHARACTER_ROSTER[Math.floor(Math.random() * CHARACTER_ROSTER.length)];
        onTreeTap?.(e.clientX, e.clientY, 'body', picked);
      }
    }
  });

  function handleResize() {
    const w = container.clientWidth;
    const h = Math.max(1, container.clientHeight);
    renderer.setSize(w, h);
    composer.setSize(w, h);
    bloomPass.resolution.set(
      Math.max(64, Math.floor(w * bloomScale)),
      Math.max(64, Math.floor(h * bloomScale))
    );
    const pr = Math.min(window.devicePixelRatio || 1, maxPixelRatio);
    pMat.uniforms.uPixelRatio.value = pr;
    bokehSnow.mat.uniforms.uPixelRatio.value = pr;
    applyResponsiveCamera(false);
  }
  window.addEventListener('resize', handleResize);
  window.addEventListener('orientationchange', () => setTimeout(handleResize, 180));

  // =========================================================================
  // 60fps Animation Loop
  // =========================================================================
  let rafId = 0;
  let lastTime = performance.now();
  const dummy = new THREE.Object3D();
  const targetVec = new THREE.Vector3();
  const perSpeciesWriteIdx = new Int32Array(CHARACTER_ROSTER.length);

  function animate(now) {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;

    pMat.uniforms.uTime.value = elapsed;
    floorAurora.mat.uniforms.uTime.value = elapsed;

    const isElegant = currentMode === 'elegant';
    const elegantGoalMix = isElegant ? 1.0 : 0.0;
    pMat.uniforms.uElegantMix.value += (elegantGoalMix - pMat.uniforms.uElegantMix.value) * Math.min(1, dt * 5);

    const frenzyTarget = isFrenzy ? 1 : 0;
    pMat.uniforms.uFrenzy.value += (frenzyTarget - pMat.uniforms.uFrenzy.value) * Math.min(1, dt * 6);
    const fVal = pMat.uniforms.uFrenzy.value;

    // Smart Adaptive UnrealBloomPass — crisp jewel-toned glow in elegant mode, sharp on 3D heroes!
    const targetBloomStr = isElegant
      ? 0.32
      : (isInspectMode ? 0.10 : (currentMode === 'meme' ? 0.14 : 0.30));
    const targetBloomThresh = isElegant
      ? 0.78
      : (currentMode === 'meme' || isInspectMode ? 0.90 : 0.72);
    const targetBloomRad = isElegant ? 0.42 : 0.26;

    const bLerp = Math.min(1, dt * 4.5);
    bloomPass.strength += (targetBloomStr - bloomPass.strength) * bLerp;
    bloomPass.threshold += (targetBloomThresh - bloomPass.threshold) * bLerp;
    bloomPass.radius += (targetBloomRad - bloomPass.radius) * bLerp;

    // Advance interactive Aurora Breath Wave (0 -> 5.8)
    if (auroraWaveY >= 0) {
      auroraWaveY += dt * 4.2;
      if (auroraWaveY > 5.9) {
        auroraWaveY = -10.0;
      }
    }
    pMat.uniforms.uWaveY.value = auroraWaveY;

    // Smooth camera glide for Close-Up Inspect Mode
    if (isCameraGliding) {
      const k = 1 - Math.exp(-5.8 * dt);
      camera.position.lerp(camGoalPos, k);
      controls.target.lerp(camGoalTarget, k);
      if (camera.position.distanceTo(camGoalPos) < 0.03 && controls.target.distanceTo(camGoalTarget) < 0.02) {
        isCameraGliding = false;
      }
    }

    controls.autoRotateSpeed = isInspectMode
      ? 1.05
      : (isFrenzy ? 6.4 : (currentMode === 'vortex' ? 1.8 : 0.65));

    // Dynamic lights
    const theme = COLOR_THEMES[currentThemeKey];
    if (isFrenzy) {
      const beat = Math.pow(0.5 + 0.5 * Math.sin(elapsed * 13.8), 2);
      neonLightA.color.setHSL((elapsed * 0.75) % 1, 0.95, 0.55);
      neonLightB.color.setHSL((elapsed * 0.75 + 0.35) % 1, 0.95, 0.55);
      neonLightC.color.setHSL((elapsed * 0.75 + 0.68) % 1, 0.95, 0.6);
      neonLightA.intensity = 18 + beat * 20;
      neonLightB.intensity = 18 + beat * 20;
    } else if (theme.rainbow) {
      neonLightA.color.setHSL((elapsed * 0.14) % 1, 0.9, 0.58);
      neonLightB.color.setHSL((elapsed * 0.14 + 0.5) % 1, 0.9, 0.58);
      neonLightA.intensity = 14;
      neonLightB.intensity = 14;
    } else {
      neonLightA.intensity = 14;
      neonLightB.intensity = 14;
    }

    if (theme.rainbow || isFrenzy) {
      const colAttr = pGeo.getAttribute('color');
      const shift = elapsed * (isFrenzy ? 0.55 : 0.16);
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        tmpColor.setHSL((pHeightNorm[i] * 0.85 + shift + (i % 7) * 0.03) % 1.0, 0.95, 0.62);
        colAttr.setXYZ(i, tmpColor.r, tmpColor.g, tmpColor.b);
      }
      colAttr.needsUpdate = true;
    }

    // 1. Update 8,200 Luxury Particles (Opening Spiral Growth -> Spring Morphing)
    const destArr = targets[currentMode] || targets.elegant;
    const posAttr = pGeo.getAttribute('position');

    if (!growComplete && isElegant) {
      growTime += dt;
      const totalDur = 1.95;
      const gNorm = Math.min(1, growTime / totalDur);

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const i3 = i * 3;
        const localT = Math.max(0, Math.min(1, (gNorm - pGrowDelay[i]) / (1.0 - pGrowDelay[i] + 0.001)));
        // Smooth cubic ease-out with graceful upward spiral twist!
        const ease = 1 - Math.pow(1 - localT, 3);
        const twist = (1 - ease) * 2.4;

        const tx = destArr[i3];
        const ty = destArr[i3 + 1];
        const tz = destArr[i3 + 2];

        const sx = pIntroStart[i3];
        const sy = pIntroStart[i3 + 1];
        const sz = pIntroStart[i3 + 2];

        const bx = sx + (tx - sx) * ease;
        const by = sy + (ty - sy) * ease;
        const bz = sz + (tz - sz) * ease;

        const c = Math.cos(twist);
        const sSin = Math.sin(twist);
        pCurrent[i3] = bx * c - bz * sSin;
        pCurrent[i3 + 1] = by;
        pCurrent[i3 + 2] = bx * sSin + bz * c;
      }

      if (gNorm >= 1.0) {
        growComplete = true;
        spawnShockwave(new THREE.Vector3(0, 5.02, 0), 0xffe89e);
      }
    } else {
      const pStiff = isFrenzy ? 26 : 16;
      const pDamp = Math.exp(-(isFrenzy ? 4.2 : 5.6) * dt);
      const swirlSpeed = currentMode === 'vortex' ? 1.15 : (isFrenzy ? 2.2 : 0.16);

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const i3 = i * 3;
        let tx = destArr[i3];
        let ty = destArr[i3 + 1];
        let tz = destArr[i3 + 2];

        if (currentMode === 'vortex' || isFrenzy) {
          const ang = elapsed * swirlSpeed + pHeightNorm[i] * 1.2;
          const c = Math.cos(ang * 0.35);
          const sSin = Math.sin(ang * 0.35);
          const rx = tx * c - tz * sSin;
          const rz = tx * sSin + tz * c;
          tx = rx;
          tz = rz;
        } else if (currentMode === 'firework') {
          const pulse = 1.0 + Math.sin(elapsed * 2.2 + (i % 4) * 1.4) * 0.12;
          tx *= pulse;
          tz *= pulse;
        }

        if (fVal > 0.05) {
          ty += Math.sin(elapsed * 14 + pPhases[i]) * 0.16 * fVal;
        }

        pVel[i3] = (pVel[i3] + (tx - pCurrent[i3]) * pStiff * dt) * pDamp;
        pVel[i3 + 1] = (pVel[i3 + 1] + (ty - pCurrent[i3 + 1]) * pStiff * dt) * pDamp;
        pVel[i3 + 2] = (pVel[i3 + 2] + (tz - pCurrent[i3 + 2]) * pStiff * dt) * pDamp;

        pCurrent[i3] += pVel[i3] * dt;
        pCurrent[i3 + 1] += pVel[i3 + 1] * dt;
        pCurrent[i3 + 2] += pVel[i3 + 2] * dt;
      }
    }
    posAttr.needsUpdate = true;

    // 2. Update 80 Luminous Glass Fairy Ornaments & Bokeh Snowfall
    const growProgress = growComplete ? 1.0 : Math.min(1, growTime / 1.95);
    fairyOrnaments.update(dt, elapsed, pMat.uniforms.uElegantMix.value, growProgress, auroraWaveY);
    bokehSnow.update(dt, elapsed, isElegant ? 0.42 : 0.22);

    // 3. Update 96 Large Sculpted Full-Body 3D Characters
    const showChars = !isElegant;
    const mStiff = isFrenzy ? 28 : 20;
    const mDamp = Math.exp(-(isFrenzy ? 4.5 : 6.0) * dt);
    const scaleLerp = 1 - Math.exp(-7.5 * dt);

    perSpeciesWriteIdx.fill(0);

    for (let s = 0; s < SLOT_COUNT; s++) {
      const slot = slots[s];
      const goalScale = showChars ? slot.baseScale * (isFrenzy ? 1.12 : 1.0) : 0.0001;
      slot.curScale += (goalScale - slot.curScale) * scaleLerp;

      if (slot.curScale <= 0.005) continue;

      const dest =
        currentMode === 'vortex'
          ? slot.vortexPos
          : currentMode === 'firework'
            ? slot.fireworkPos
            : slot.treePos;

      targetVec.copy(dest);
      const bounceAmp = isFrenzy ? 0.24 : 0.045;
      const bounceFreq = isFrenzy ? 13.8 : 2.3;
      targetVec.y += Math.sin(elapsed * bounceFreq + slot.phase) * bounceAmp;

      if (currentMode === 'vortex') {
        const ang = elapsed * (isFrenzy ? 1.8 : 0.55);
        const c = Math.cos(ang);
        const sSin = Math.sin(ang);
        const rx = targetVec.x * c - targetVec.z * sSin;
        const rz = targetVec.x * sSin + targetVec.z * c;
        targetVec.x = rx;
        targetVec.z = rz;
      }

      slot.vel.x = (slot.vel.x + (targetVec.x - slot.curPos.x) * mStiff * dt) * mDamp;
      slot.vel.y = (slot.vel.y + (targetVec.y - slot.curPos.y) * mStiff * dt) * mDamp;
      slot.vel.z = (slot.vel.z + (targetVec.z - slot.curPos.z) * mStiff * dt) * mDamp;
      slot.curPos.addScaledVector(slot.vel, dt);

      if (currentMode === 'meme' && !isFrenzy) {
        const cuteWobble = Math.sin(elapsed * 2.4 + slot.phase) * 0.12;
        const cuteTurn = Math.sin(elapsed * 1.2 + slot.phase) * 0.25;
        dummy.rotation.set(Math.cos(elapsed * 1.7 + slot.phase) * 0.06, slot.faceOutYaw + cuteTurn, cuteWobble);
      } else {
        const spinMult = isFrenzy ? 4.8 : 1.4;
        slot.tumbleRot.x += slot.spinSpeed.x * spinMult * dt;
        slot.tumbleRot.y += slot.spinSpeed.y * spinMult * dt;
        slot.tumbleRot.z += slot.spinSpeed.z * spinMult * dt;
        dummy.rotation.copy(slot.tumbleRot);
      }

      dummy.position.copy(slot.curPos);
      dummy.scale.setScalar(slot.curScale);
      dummy.updateMatrix();

      const targetSpecies = isCloneMode ? activeHeroIdx : slot.species;
      const writeAt = perSpeciesWriteIdx[targetSpecies]++;
      const layers = charSpeciesGroups[targetSpecies].instList;
      for (let li = 0; li < layers.length; li++) {
        layers[li].setMatrixAt(writeAt, dummy.matrix);
      }
    }

    for (let k = 0; k < charSpeciesGroups.length; k++) {
      const count = perSpeciesWriteIdx[k];
      const layers = charSpeciesGroups[k].instList;
      for (let li = 0; li < layers.length; li++) {
        layers[li].count = count;
        layers[li].visible = count > 0;
        if (count > 0) {
          layers[li].instanceMatrix.needsUpdate = true;
        }
      }
    }

    // 4. Update Dual Hero Toppers
    const whackAcc = -topperWhack * 150 - topperWhackVel * 11;
    topperWhackVel += whackAcc * dt;
    topperWhack += topperWhackVel * dt;
    const squashY = Math.max(0.65, 1 - topperWhack * 0.14);
    const stretchXZ = 1 + Math.max(-0.2, topperWhack * 0.12);

    const starReady = growProgress > 0.72 ? 1.0 : 0.0001;
    const elegantGoal = showChars ? 0.0001 : starReady;
    const heroGoal = showChars ? 1.0 : 0.0001;

    const curEScale = elegantTopper.scale.x + (elegantGoal - elegantTopper.scale.x) * scaleLerp;
    elegantTopper.visible = curEScale > 0.01;
    elegantTopper.scale.setScalar(curEScale);
    elegantTopper.rotation.y += dt * 0.65;
    elegantTopper.position.y = 5.02 + Math.sin(elapsed * 2.2) * 0.06;
    if (elegantTopper.userData.rings) {
      elegantTopper.userData.rings[0].rotation.z += dt * 0.55;
      elegantTopper.userData.rings[1].rotation.x -= dt * 0.45;
      elegantTopper.userData.rings[2].rotation.y += dt * 0.35;
    }
    if (elegantTopper.userData.coreMat) {
      const waveTopFlash = auroraWaveY > 4.2 && auroraWaveY < 5.7 ? 0.9 : 0.0;
      elegantTopper.userData.coreMat.emissiveIntensity = 1.05 + Math.sin(elapsed * 3.2) * 0.22 + waveTopFlash;
    }

    const curHScale = (heroCarousel.userData.baseS ?? 0.0001) + (heroGoal - (heroCarousel.userData.baseS ?? 0.0001)) * scaleLerp;
    heroCarousel.userData.baseS = curHScale;
    heroCarousel.visible = curHScale > 0.01;
    heroCarousel.scale.set(curHScale * stretchXZ, curHScale * squashY, curHScale * stretchXZ);
    heroCarousel.rotation.y += dt * (isInspectMode ? 0.65 : (isFrenzy ? 7.8 : 1.05));
    heroCarousel.position.y = 5.14 + Math.sin(elapsed * (isFrenzy ? 13.8 : 2.6)) * (isInspectMode ? 0.03 : (isFrenzy ? 0.14 : 0.055));
    if (heroCarousel.userData.halos) {
      heroCarousel.userData.halos[0].rotation.x += dt * (isFrenzy ? 6.0 : 1.3);
      heroCarousel.userData.halos[1].rotation.z -= dt * (isFrenzy ? 8.0 : 1.8);
    }

    // 5. Shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const w = shockwaves[i];
      w.age += dt;
      const p = w.age / w.duration;
      if (p >= 1) {
        scene.remove(w.mesh);
        w.mesh.material.dispose();
        shockwaves.splice(i, 1);
      } else {
        const ease = 1 - Math.pow(1 - p, 3);
        w.mesh.scale.setScalar(1 + ease * 4.2);
        w.mesh.material.opacity = 0.55 * (1 - p);
        w.mesh.lookAt(camera.position);
      }
    }

    controls.update();
    composer.render();
  }

  rafId = requestAnimationFrame(animate);

  function captureFrame() {
    composer.render();
    return renderer.domElement;
  }

  function dispose() {
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', handleResize);
    controls.dispose();
    composer.dispose();
    pmrem.dispose();
    renderer.dispose();
  }

  return {
    setMode,
    getMode: () => currentMode,
    setTheme: applyThemeColors,
    getTheme: () => currentThemeKey,
    nextHero,
    setActiveHero,
    getActiveHero: () => CHARACTER_ROSTER[activeHeroIdx],
    setCloneMode,
    isCloneMode: () => isCloneMode,
    setInspectMode,
    isInspectMode: () => isInspectMode,
    setFrenzy,
    isFrenzy: () => isFrenzy,
    getSlotCount: () => SLOT_COUNT,
    triggerPulseImpulse,
    triggerAuroraWave,
    captureFrame,
    dispose
  };
}
