import * as THREE from 'three';
import {
  createLatheBody,
  createFlutedSkirt,
  createCanvasTexture,
  transformGeo,
  buildCharacterBundle
} from './utils.js';

/**
 * High-Precision True-3D Sculpted Models — Core Characters 1 to 4:
 * 1. 女仆装猫耳奶龙 (Maid Cat-Ear Nailong)
 * 2. 红帽猪猪侠 (GG Bond — Full Body)
 * 3. 邪魅挑眉熊二 (Smirking Bramble Bear — Full Body)
 * 4. 爆眼咆哮熊大 (Screaming Pop-Eyed Briar Bear — Full Body)
 */

// =========================================================================
// 1. 女仆装猫耳奶龙 (Maid-Outfit Cat-Ear Nailong)
// =========================================================================
export function buildMaidNailong() {
  // Smooth continuous pear-shaped Nailong yellow head/neck/torso
  const nailongBody = createLatheBody([
    [0.01, -0.24],
    [0.19, -0.20],
    [0.21, -0.06],
    [0.175, 0.10],
    [0.165, 0.24],
    [0.145, 0.34],
    [0.095, 0.40],
    [0.01, 0.425]
  ], 30);

  // Real 3D fluted pleated black maid dress + inner white lace petticoat!
  const blackSkirt = createFlutedSkirt(0.165, 0.33, 0.24, 16, 0.028, 64, 10);
  const whitePetticoat = createFlutedSkirt(0.18, 0.35, 0.09, 20, 0.024, 64, 6);

  // Fluffy curled cat tail
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.14, -0.18),
    new THREE.Vector3(0.06, -0.08, -0.32),
    new THREE.Vector3(0.11, 0.06, -0.35),
    new THREE.Vector3(0.09, 0.20, -0.29),
    new THREE.Vector3(0.05, 0.25, -0.23)
  ]);
  const tailGeo = new THREE.TubeGeometry(tailCurve, 22, 0.036, 10, false);

  // Raised cute "nya~" arms (TubeGeometry curved arms!)
  const leftArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.15, 0.10, 0.01),
    new THREE.Vector3(-0.22, 0.06, 0.10),
    new THREE.Vector3(-0.14, 0.15, 0.19)
  ]);
  const rightArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.15, 0.10, 0.01),
    new THREE.Vector3(0.22, 0.06, 0.10),
    new THREE.Vector3(0.14, 0.15, 0.19)
  ]);

  const matteParts = [
    // Continuous plump yellow Nailong body/head
    { geo: nailongBody, color: 0xffc627 },
    // Signature short horizontal Nailong duck-like dino snout protruding forward
    { geo: new THREE.SphereGeometry(0.105, 16, 12), color: 0xffc627, pos: [0, 0.275, 0.125], scale: [0.95, 0.56, 1.05] },
    // Subtle flat deadpan mouth line under snout
    { geo: new THREE.BoxGeometry(0.085, 0.012, 0.02), color: 0x452b14, pos: [0, 0.245, 0.212] },
    // Rosy pink blushes + tiny white blush dashes
    { geo: new THREE.SphereGeometry(0.036, 10, 8), color: 0xff85a1, pos: [-0.115, 0.245, 0.135], scale: [1.25, 0.65, 0.4] },
    { geo: new THREE.SphereGeometry(0.036, 10, 8), color: 0xff85a1, pos: [0.115, 0.245, 0.135], scale: [1.25, 0.65, 0.4] },

    // Scalloped white lace maid headband (arc of overlapping frill puffs!)
    ...Array.from({ length: 11 }, (_, i) => {
      const a = (i / 10) * Math.PI;
      return {
        geo: new THREE.SphereGeometry(0.042, 10, 8),
        color: 0xfff2f5,
        pos: [Math.cos(a) * 0.155, 0.345 + Math.sin(a) * 0.095, 0.03],
        scale: [1.0, 1.0, 0.65]
      };
    }),

    // Fluffy dark-charcoal cat ears with soft pink inner triangles
    { geo: new THREE.ConeGeometry(0.078, 0.15, 4), color: 0x2c2426, pos: [-0.125, 0.455, 0.0], rot: [0, 0.25, 0.32] },
    { geo: new THREE.ConeGeometry(0.078, 0.15, 4), color: 0x2c2426, pos: [0.125, 0.455, 0.0], rot: [0, -0.25, -0.32] },
    { geo: new THREE.ConeGeometry(0.044, 0.095, 4), color: 0xffa6bc, pos: [-0.118, 0.445, 0.035], rot: [0, 0.25, 0.32] },
    { geo: new THREE.ConeGeometry(0.044, 0.095, 4), color: 0xffa6bc, pos: [0.118, 0.445, 0.035], rot: [0, -0.25, -0.32] },
    // Side black ribbons on headband
    { geo: new THREE.BoxGeometry(0.09, 0.04, 0.025), color: 0x1e191c, pos: [-0.165, 0.34, 0.04], rot: [0, 0, -0.35] },
    { geo: new THREE.BoxGeometry(0.09, 0.04, 0.025), color: 0x1e191c, pos: [0.165, 0.34, 0.04], rot: [0, 0, 0.35] },

    // Black maid bodice + puffy maid shoulder sleeves + white collar frills
    { geo: new THREE.CylinderGeometry(0.16, 0.185, 0.18, 22), color: 0x231e22, pos: [0, 0.04, 0] },
    { geo: new THREE.SphereGeometry(0.075, 12, 10), color: 0x231e22, pos: [-0.175, 0.095, 0] },
    { geo: new THREE.SphereGeometry(0.075, 12, 10), color: 0x231e22, pos: [0.175, 0.095, 0] },
    { geo: new THREE.TorusGeometry(0.165, 0.026, 8, 24), color: 0xfff3f5, pos: [0, 0.135, 0], rot: [Math.PI / 2, 0, 0] },

    // Real 3D fluted pleated maid dress + layered white lace petticoat!
    { geo: blackSkirt, color: 0x231e22, pos: [0, -0.14, 0] },
    { geo: whitePetticoat, color: 0xfff3f6, pos: [0, -0.23, 0] },
    // White waist sash + big bow on back!
    { geo: new THREE.TorusGeometry(0.18, 0.028, 8, 24), color: 0xfff3f5, pos: [0, -0.04, 0], rot: [Math.PI / 2, 0, 0] },
    { geo: new THREE.ConeGeometry(0.09, 0.16, 6), color: 0xffeef2, pos: [-0.07, -0.07, -0.21], rot: [0.4, 0, 1.1] },
    { geo: new THREE.ConeGeometry(0.09, 0.16, 6), color: 0xffeef2, pos: [0.07, -0.07, -0.21], rot: [0.4, 0, -1.1] },
    // Chest black ribbon bow
    { geo: new THREE.ConeGeometry(0.042, 0.09, 5), color: 0x1a1518, pos: [-0.048, 0.11, 0.175], rot: [0, 0, Math.PI / 2] },
    { geo: new THREE.ConeGeometry(0.042, 0.09, 5), color: 0x1a1518, pos: [0.048, 0.11, 0.175], rot: [0, 0, -Math.PI / 2] },

    // Plump curved yellow arms + white lace wrist cuffs + brownish olive 3-toed cat paws!
    { geo: new THREE.TubeGeometry(leftArmCurve, 14, 0.048, 10, false), color: 0xffc627 },
    { geo: new THREE.TubeGeometry(rightArmCurve, 14, 0.048, 10, false), color: 0xffc627 },
    { geo: new THREE.SphereGeometry(0.056, 12, 10), color: 0x9c7926, pos: [-0.125, 0.16, 0.20] },
    { geo: new THREE.SphereGeometry(0.056, 12, 10), color: 0x9c7926, pos: [0.125, 0.16, 0.20] },

    // Chubby legs in white knee-high socks + playful lifted back leg + olive paws!
    { geo: new THREE.CylinderGeometry(0.072, 0.052, 0.16, 14), color: 0xfff0ee, pos: [-0.088, -0.32, 0.01] },
    { geo: new THREE.SphereGeometry(0.064, 12, 10), color: 0x9c7926, pos: [-0.088, -0.41, 0.045], scale: [1.0, 0.55, 1.38] },
    { geo: new THREE.CylinderGeometry(0.072, 0.052, 0.15, 14), color: 0xfff0ee, pos: [0.095, -0.30, -0.05], rot: [0.75, 0, 0] },
    { geo: new THREE.SphereGeometry(0.06, 12, 10), color: 0x9c7926, pos: [0.095, -0.34, -0.14], scale: [1.0, 0.55, 1.25] },

    // Fluffy curled dark-grey cat tail + pink bow!
    { geo: tailGeo, color: 0x362f31 },
    { geo: new THREE.ConeGeometry(0.052, 0.11, 5), color: 0xff9bb5, pos: [0.055, 0.09, -0.36], rot: [0, 0, 1.25] },
    { geo: new THREE.ConeGeometry(0.052, 0.11, 5), color: 0xff9bb5, pos: [0.165, 0.09, -0.36], rot: [0, 0, -1.25] }
  ];

  // Glossy parts: mint-green eyes with crisp black pupils + shiny golden bells!
  const glossyParts = [
    { geo: new THREE.SphereGeometry(0.044, 14, 12), color: 0x9ce372, pos: [-0.070, 0.305, 0.128] },
    { geo: new THREE.SphereGeometry(0.044, 14, 12), color: 0x9ce372, pos: [0.070, 0.305, 0.128] },
    { geo: new THREE.SphereGeometry(0.026, 12, 10), color: 0x0e0f12, pos: [-0.068, 0.308, 0.160] },
    { geo: new THREE.SphereGeometry(0.026, 12, 10), color: 0x0e0f12, pos: [0.068, 0.308, 0.160] },
    { geo: new THREE.SphereGeometry(0.010, 8, 8), color: 0xffffff, pos: [-0.058, 0.320, 0.180] },
    { geo: new THREE.SphereGeometry(0.010, 8, 8), color: 0xffffff, pos: [0.080, 0.320, 0.180] },
    // Shiny gold chest bell & tail bell!
    { geo: new THREE.SphereGeometry(0.036, 14, 12), color: 0xffd54f, pos: [0, 0.11, 0.195] },
    { geo: new THREE.SphereGeometry(0.032, 12, 10), color: 0xffd54f, pos: [0.11, 0.09, -0.38] }
  ];

  // Curved 3D White Maid Apron with painted black cat icon & buttons!
  const apronTex = createCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#fff5f7';
    ctx.fillRect(0, 0, w, h);
    // Scalloped lace border
    ctx.strokeStyle = '#f2d6de';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    // Little black buttons on upper bib
    ctx.fillStyle = '#241e22';
    [45, 78, 111].forEach((y) => {
      ctx.beginPath();
      ctx.arc(w * 0.5, y, 7, 0, Math.PI * 2);
      ctx.fill();
    });
    // Cute black cat face emblem on apron pocket!
    const cx = w * 0.62, cy = h * 0.72;
    ctx.fillStyle = '#241e22';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 20, cy - 10); ctx.lineTo(cx - 24, cy - 32); ctx.lineTo(cx - 4, cy - 18); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 20, cy - 10); ctx.lineTo(cx + 24, cy - 32); ctx.lineTo(cx + 4, cy - 18); ctx.fill();
    ctx.strokeStyle = '#241e22';
    ctx.lineWidth = 3;
    [-1, 1].forEach((s) => {
      ctx.beginPath(); ctx.moveTo(cx + s * 28, cy - 4); ctx.lineTo(cx + s * 42, cy - 8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + s * 28, cy + 4); ctx.lineTo(cx + s * 42, cy + 8); ctx.stroke();
    });
  });

  const apronGeo = transformGeo(
    new THREE.CylinderGeometry(0.185, 0.275, 0.25, 20, 1, true, -0.58, 1.16),
    { pos: [0, -0.09, 0.015] }
  );

  return buildCharacterBundle({
    matteParts,
    glossyParts,
    extraLayers: [{
      geometry: apronGeo,
      material: new THREE.MeshStandardMaterial({ map: apronTex, roughness: 0.55, side: THREE.DoubleSide })
    }]
  });
}

// =========================================================================
// 2. 红帽猪猪侠 (GG Bond — Full-Body Red Superhero Jumpsuit & Boots!)
// =========================================================================
export function buildGGBond() {
  // Full-body red hero torso (pear-shaped superhero belly)
  const torso = createLatheBody([
    [0.01, -0.25],
    [0.18, -0.23],
    [0.21, -0.10],
    [0.18, 0.03],
    [0.12, 0.07],
    [0.01, 0.07]
  ], 24);

  const matteParts = [
    // Plump rosy GG Bond big head with wide puffed cheeks!
    { geo: new THREE.SphereGeometry(0.22, 22, 18), color: 0xf7b8a0, pos: [0, 0.21, 0], scale: [1.12, 0.96, 1.0] },
    // Puffed rosy cheeks
    { geo: new THREE.SphereGeometry(0.095, 14, 12), color: 0xf5ab93, pos: [-0.145, 0.16, 0.12], scale: [1.1, 0.85, 0.85] },
    { geo: new THREE.SphereGeometry(0.095, 14, 12), color: 0xf5ab93, pos: [0.145, 0.16, 0.12], scale: [1.1, 0.85, 0.85] },

    // Iconic red GG Bond helmet cowl wrapping forehead, top, back & cheeks!
    { geo: new THREE.SphereGeometry(0.245, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.64), color: 0xc9141a, pos: [0, 0.23, -0.025], rot: [-0.32, 0, 0], scale: [1.1, 1.02, 1.04] },
    // Side helmet cheek-guards
    { geo: new THREE.CapsuleGeometry(0.055, 0.14, 8, 10), color: 0xc9141a, pos: [-0.215, 0.17, 0.03], rot: [0, 0, -0.12] },
    { geo: new THREE.CapsuleGeometry(0.055, 0.14, 8, 10), color: 0xc9141a, pos: [0.215, 0.17, 0.03], rot: [0, 0, 0.12] },
    // Two glowing yellow forehead vents on helmet
    { geo: new THREE.BoxGeometry(0.10, 0.032, 0.04), color: 0xffe44d, pos: [-0.075, 0.39, 0.155], rot: [0.45, -0.22, 0.14] },
    { geo: new THREE.BoxGeometry(0.10, 0.032, 0.04), color: 0xffe44d, pos: [0.075, 0.39, 0.155], rot: [0.45, 0.22, -0.14] },
    // Floppy pink pig ears poking out from helmet
    { geo: new THREE.ConeGeometry(0.072, 0.14, 10), color: 0xf2a58e, pos: [-0.245, 0.32, 0.02], rot: [0.1, 0, 1.15] },
    { geo: new THREE.ConeGeometry(0.072, 0.14, 10), color: 0xf2a58e, pos: [0.245, 0.32, 0.02], rot: [0.1, 0, -1.15] },

    // BIG ICONIC PROTRUDING PIG SNOUT with recessed nostrils!
    { geo: new THREE.SphereGeometry(0.105, 18, 14), color: 0xea957e, pos: [0, 0.18, 0.22], scale: [1.26, 0.78, 0.85] },
    { geo: new THREE.SphereGeometry(0.028, 10, 10), color: 0x451a12, pos: [-0.046, 0.185, 0.295], scale: [0.85, 1.15, 0.6] },
    { geo: new THREE.SphereGeometry(0.028, 10, 10), color: 0x451a12, pos: [0.046, 0.185, 0.295], scale: [0.85, 1.15, 0.6] },

    // Cheeky squinting happy eyes & arched dark brows!
    { geo: new THREE.SphereGeometry(0.048, 12, 10), color: 0xffffff, pos: [-0.092, 0.265, 0.195], scale: [1.25, 0.62, 0.55] },
    { geo: new THREE.SphereGeometry(0.048, 12, 10), color: 0xffffff, pos: [0.092, 0.265, 0.195], scale: [1.25, 0.62, 0.55] },
    { geo: new THREE.BoxGeometry(0.085, 0.02, 0.025), color: 0x361a10, pos: [-0.092, 0.325, 0.205], rot: [0, 0, 0.18] },
    { geo: new THREE.BoxGeometry(0.085, 0.02, 0.025), color: 0x361a10, pos: [0.092, 0.325, 0.205], rot: [0, 0, -0.18] },
    // Wide open cheeky laughing mouth + bright red tongue
    { geo: new THREE.SphereGeometry(0.075, 14, 10), color: 0x5c0c12, pos: [0, 0.085, 0.195], scale: [1.22, 0.82, 0.5] },
    { geo: new THREE.SphereGeometry(0.046, 10, 8), color: 0xeb2d37, pos: [0, 0.06, 0.215], scale: [1.15, 0.52, 0.45] },

    // Full red superhero torso + yellow belt + yellow pig-snout chest badge!
    { geo: torso, color: 0xc9141a },
    { geo: new THREE.TorusGeometry(0.195, 0.028, 10, 24), color: 0xffe44d, pos: [0, -0.19, 0], rot: [Math.PI / 2, 0, 0] },
    { geo: new THREE.SphereGeometry(0.082, 14, 12), color: 0xffe44d, pos: [0, -0.07, 0.19], scale: [1.28, 0.9, 0.32] },
    { geo: new THREE.BoxGeometry(0.022, 0.046, 0.02), color: 0xc9141a, pos: [-0.032, -0.07, 0.218] },
    { geo: new THREE.BoxGeometry(0.022, 0.046, 0.02), color: 0xc9141a, pos: [0.032, -0.07, 0.218] },
    { geo: new THREE.SphereGeometry(0.018, 8, 8), color: 0xffe44d, pos: [-0.05, 0.01, 0.19] },
    { geo: new THREE.SphereGeometry(0.018, 8, 8), color: 0xffe44d, pos: [0.05, 0.01, 0.19] },

    // Cheering raised red-gloved arms with yellow wrist cuffs!
    { geo: new THREE.CapsuleGeometry(0.052, 0.13, 8, 12), color: 0xc9141a, pos: [-0.24, -0.02, 0.06], rot: [0.25, 0, 0.78] },
    { geo: new THREE.CapsuleGeometry(0.052, 0.13, 8, 12), color: 0xc9141a, pos: [0.24, -0.02, 0.06], rot: [0.25, 0, -0.78] },
    { geo: new THREE.TorusGeometry(0.056, 0.018, 8, 14), color: 0xffe44d, pos: [-0.27, 0.02, 0.08], rot: [0.3, 0.4, 0.78] },
    { geo: new THREE.TorusGeometry(0.056, 0.018, 8, 14), color: 0xffe44d, pos: [0.27, 0.02, 0.08], rot: [0.3, -0.4, -0.78] },
    { geo: new THREE.SphereGeometry(0.065, 12, 10), color: 0xc9141a, pos: [-0.30, 0.06, 0.10] },
    { geo: new THREE.SphereGeometry(0.065, 12, 10), color: 0xc9141a, pos: [0.30, 0.06, 0.10] },

    // Full superhero legs + chunky red hero boots + yellow knee cuffs!
    { geo: new THREE.CylinderGeometry(0.068, 0.058, 0.17, 14), color: 0xb01016, pos: [-0.095, -0.32, 0] },
    { geo: new THREE.CylinderGeometry(0.068, 0.058, 0.17, 14), color: 0xb01016, pos: [0.095, -0.32, 0] },
    { geo: new THREE.TorusGeometry(0.064, 0.015, 8, 14), color: 0xffe44d, pos: [-0.095, -0.33, 0], rot: [Math.PI / 2, 0, 0] },
    { geo: new THREE.TorusGeometry(0.064, 0.015, 8, 14), color: 0xffe44d, pos: [0.095, -0.33, 0], rot: [Math.PI / 2, 0, 0] },
    { geo: new THREE.SphereGeometry(0.072, 12, 10), color: 0xc9141a, pos: [-0.095, -0.41, 0.045], scale: [1.0, 0.62, 1.42] },
    { geo: new THREE.SphereGeometry(0.072, 12, 10), color: 0xc9141a, pos: [0.095, -0.41, 0.045], scale: [1.0, 0.62, 1.42] },
    // Cute curly pink pig tail on back!
    { geo: new THREE.TorusGeometry(0.036, 0.014, 8, 14), color: 0xf7b8a0, pos: [0, -0.20, -0.20], rot: [0, Math.PI / 2, 0] }
  ];

  const glossyParts = [
    { geo: new THREE.SphereGeometry(0.025, 10, 10), color: 0x26120c, pos: [-0.088, 0.275, 0.228] },
    { geo: new THREE.SphereGeometry(0.025, 10, 10), color: 0x26120c, pos: [0.088, 0.275, 0.228] },
    { geo: new THREE.BoxGeometry(0.075, 0.055, 0.035), color: 0xffd740, pos: [0, -0.19, 0.205] }
  ];

  return buildCharacterBundle({ matteParts, glossyParts });
}

// =========================================================================
// 3. 邪魅挑眉熊二 (Smirking Bramble Bear — Full Chunky Golden Bear Body!)
// =========================================================================
export function buildSmirkBramble() {
  // Full husky golden-ochre pear bear body
  const bearBody = createLatheBody([
    [0.01, -0.28],
    [0.24, -0.24],
    [0.27, -0.10],
    [0.23, 0.06],
    [0.18, 0.16],
    [0.01, 0.18]
  ], 26);

  const matteParts = [
    // Husky golden-ochre bear body + soft cream round belly patch
    { geo: bearBody, color: 0xd9a13b },
    { geo: new THREE.SphereGeometry(0.20, 18, 14), color: 0xf5d78c, pos: [0, -0.09, 0.12], scale: [0.95, 0.96, 0.72] },

    // Broad pear-shaped Bramble head + cheek fur
    { geo: new THREE.SphereGeometry(0.195, 20, 16), color: 0xe3b14a, pos: [0, 0.24, 0.01], scale: [1.0, 1.12, 0.96] },
    { geo: new THREE.SphereGeometry(0.15, 16, 12), color: 0xf0ce7c, pos: [0, 0.26, 0.08], scale: [1.05, 0.85, 0.72] },
    // Small round golden-brown ears
    { geo: new THREE.SphereGeometry(0.052, 12, 10), color: 0xc28625, pos: [-0.155, 0.42, -0.01] },
    { geo: new THREE.SphereGeometry(0.052, 12, 10), color: 0xc28625, pos: [0.155, 0.42, -0.01] },

    // Dark brown muzzle + HUGE signature rounded purple-blue bear nose!
    { geo: new THREE.SphereGeometry(0.145, 18, 14), color: 0x6b4b38, pos: [0, 0.165, 0.135], scale: [1.04, 0.94, 0.88] },
    { geo: new THREE.SphereGeometry(0.088, 16, 12), color: 0x5c5b8f, pos: [0, 0.24, 0.24], scale: [1.22, 0.78, 0.95] },

    // Signature ASYMMETRIC SMIRK: left eye half-closed sly, right eye wide open with cocky high brow!
    { geo: new THREE.SphereGeometry(0.046, 12, 10), color: 0xffffff, pos: [-0.078, 0.305, 0.168], scale: [1.15, 0.48, 0.65] },
    { geo: new THREE.SphereGeometry(0.058, 14, 12), color: 0xffffff, pos: [0.078, 0.325, 0.168], scale: [1.02, 1.05, 0.65] },
    { geo: new THREE.BoxGeometry(0.105, 0.036, 0.045), color: 0x8f5616, pos: [-0.08, 0.345, 0.188], rot: [0, 0, -0.22] },
    { geo: new THREE.BoxGeometry(0.105, 0.036, 0.045), color: 0x8f5616, pos: [0.08, 0.398, 0.18], rot: [0, 0, -0.18] },

    // Wide smug grin cavity + cheeky lip
    { geo: new THREE.SphereGeometry(0.076, 14, 10), color: 0x451a18, pos: [0.008, 0.13, 0.235], scale: [1.22, 0.78, 0.45] },
    { geo: new THREE.BoxGeometry(0.11, 0.022, 0.025), color: 0xffffff, pos: [0.008, 0.168, 0.258] },

    // Full bear arms (one casually raised / wave, one at hip) + chunky bear legs & paws!
    { geo: new THREE.CapsuleGeometry(0.072, 0.18, 8, 12), color: 0xd49a35, pos: [-0.28, 0.02, 0.05], rot: [0.25, 0, 0.55] },
    { geo: new THREE.CapsuleGeometry(0.072, 0.18, 8, 12), color: 0xd49a35, pos: [0.28, -0.04, 0.02], rot: [-0.1, 0, -0.35] },
    { geo: new THREE.SphereGeometry(0.078, 12, 10), color: 0x8c5c26, pos: [-0.34, 0.11, 0.09] },
    { geo: new THREE.SphereGeometry(0.078, 12, 10), color: 0x8c5c26, pos: [0.32, -0.15, 0.04] },
    { geo: new THREE.CylinderGeometry(0.088, 0.078, 0.17, 14), color: 0xc9902e, pos: [-0.115, -0.33, 0] },
    { geo: new THREE.CylinderGeometry(0.088, 0.078, 0.17, 14), color: 0xc9902e, pos: [0.115, -0.33, 0] },
    { geo: new THREE.SphereGeometry(0.084, 12, 10), color: 0x7d4f1e, pos: [-0.115, -0.42, 0.048], scale: [1.05, 0.58, 1.38] },
    { geo: new THREE.SphereGeometry(0.084, 12, 10), color: 0x7d4f1e, pos: [0.115, -0.42, 0.048], scale: [1.05, 0.58, 1.38] },
    // Stubby round bear tail
    { geo: new THREE.SphereGeometry(0.055, 10, 10), color: 0xc9902e, pos: [0, -0.22, -0.24] }
  ];

  const glossyParts = [
    { geo: new THREE.SphereGeometry(0.024, 10, 10), color: 0x161822, pos: [-0.07, 0.305, 0.205] },
    { geo: new THREE.SphereGeometry(0.026, 10, 10), color: 0x161822, pos: [0.068, 0.33, 0.212] }
  ];

  return buildCharacterBundle({ matteParts, glossyParts });
}

// =========================================================================
// 4. 爆眼咆哮熊大 (Screaming Pop-Eyed Briar Bear — Full Red-Brown Bear!)
// =========================================================================
export function buildScreamBriar() {
  const bearBody = createLatheBody([
    [0.01, -0.28],
    [0.21, -0.24],
    [0.24, -0.06],
    [0.25, 0.08],
    [0.19, 0.17],
    [0.01, 0.18]
  ], 26);

  const matteParts = [
    // Athletic reddish-brown Briar torso + signature white V chest fur!
    { geo: bearBody, color: 0x8f3c1b },
    { geo: new THREE.ConeGeometry(0.15, 0.24, 12), color: 0xf5efe8, pos: [0, -0.04, 0.19], rot: [Math.PI, 0, 0], scale: [1.0, 1.0, 0.45] },

    // Broad furious bear head + white fuzzy beard muzzle
    { geo: new THREE.SphereGeometry(0.205, 20, 16), color: 0x94401d, pos: [0, 0.24, 0], scale: [1.06, 1.04, 0.98] },
    { geo: new THREE.SphereGeometry(0.155, 16, 14), color: 0xf5efe8, pos: [0, 0.19, 0.13], scale: [1.08, 1.02, 0.72] },
    // Long shocked bear ears sticking straight out!
    { geo: new THREE.CapsuleGeometry(0.036, 0.16, 8, 10), color: 0x521c0a, pos: [-0.20, 0.42, -0.01], rot: [0, 0, 0.65] },
    { geo: new THREE.CapsuleGeometry(0.036, 0.16, 8, 10), color: 0x521c0a, pos: [0.20, 0.42, -0.01], rot: [0, 0, -0.65] },

    // Flat pinkish-burgundy square bear nose
    { geo: new THREE.BoxGeometry(0.135, 0.072, 0.105), color: 0xba485d, pos: [0, 0.28, 0.245] },

    // HUGE deep open screaming oval mouth cavity + curled purple tongue + top/bottom white teeth!
    { geo: new THREE.SphereGeometry(0.118, 16, 14), color: 0x360812, pos: [0, 0.145, 0.20], scale: [1.0, 1.18, 0.62] },
    { geo: new THREE.SphereGeometry(0.068, 12, 10), color: 0x99264c, pos: [0, 0.095, 0.238], scale: [1.08, 0.62, 0.5] },
    { geo: new THREE.BoxGeometry(0.135, 0.03, 0.035), color: 0xffffff, pos: [0, 0.23, 0.255] },
    { geo: new THREE.BoxGeometry(0.115, 0.028, 0.035), color: 0xffffff, pos: [0, 0.055, 0.248] },

    // Flailing shocked arms & sturdy bear legs!
    { geo: new THREE.CapsuleGeometry(0.068, 0.19, 8, 12), color: 0x873818, pos: [-0.28, 0.08, 0.04], rot: [0.2, 0, 0.85] },
    { geo: new THREE.CapsuleGeometry(0.068, 0.19, 8, 12), color: 0x873818, pos: [0.28, 0.08, 0.04], rot: [0.2, 0, -0.85] },
    { geo: new THREE.SphereGeometry(0.072, 12, 10), color: 0x4f1c0b, pos: [-0.37, 0.16, 0.07] },
    { geo: new THREE.SphereGeometry(0.072, 12, 10), color: 0x4f1c0b, pos: [0.37, 0.16, 0.07] },
    { geo: new THREE.CylinderGeometry(0.082, 0.072, 0.17, 14), color: 0x823416, pos: [-0.11, -0.33, 0] },
    { geo: new THREE.CylinderGeometry(0.082, 0.072, 0.17, 14), color: 0x823416, pos: [0.11, -0.33, 0] },
    { geo: new THREE.SphereGeometry(0.08, 12, 10), color: 0x4f1c0b, pos: [-0.11, -0.42, 0.048], scale: [1.05, 0.58, 1.38] },
    { geo: new THREE.SphereGeometry(0.08, 12, 10), color: 0x4f1c0b, pos: [0.11, -0.42, 0.048], scale: [1.05, 0.58, 1.38] },
    { geo: new THREE.SphereGeometry(0.052, 10, 10), color: 0x823416, pos: [0, -0.22, -0.22] }
  ];

  // TWO ENORMOUS POP-OUT GLOSSY BUG-EYES with bright green irises & pinpoint shocked pupils!
  const glossyParts = [
    { geo: new THREE.SphereGeometry(0.095, 16, 14), color: 0xffffff, pos: [-0.098, 0.355, 0.22] },
    { geo: new THREE.SphereGeometry(0.095, 16, 14), color: 0xffffff, pos: [0.098, 0.355, 0.22] },
    { geo: new THREE.SphereGeometry(0.046, 12, 12), color: 0x4dd69f, pos: [-0.098, 0.355, 0.298] },
    { geo: new THREE.SphereGeometry(0.046, 12, 12), color: 0x4dd69f, pos: [0.098, 0.355, 0.298] },
    { geo: new THREE.SphereGeometry(0.022, 10, 10), color: 0x0e0e12, pos: [-0.098, 0.355, 0.332] },
    { geo: new THREE.SphereGeometry(0.022, 10, 10), color: 0x0e0e12, pos: [0.098, 0.355, 0.332] }
  ];

  return buildCharacterBundle({ matteParts, glossyParts });
}
