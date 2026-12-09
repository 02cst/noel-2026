import * as THREE from 'three';
import {
  createLatheBody,
  createCanvasTexture,
  transformGeo,
  buildCharacterBundle
} from './utils.js';

/**
 * High-Precision True-3D Sculpted Models — Crossover Characters 9 to 12:
 * 9. 龙袍海绵派大星 (Imperial Dragon-Robe Patrick Star — Painted Gold Dragon Robe!)
 * 10. 西装橘子卡皮巴拉 (Chill Suit Capybara with Glossy Tangerine!)
 * 11. 东北大花袄绿头悲伤蛙 (Northeast Floral-Jacket Sad Pepe — Painted Peony Fabric!)
 * 12. 圣诞帽墨镜香蕉猫 (Santa-Hat Sunglasses Banana Cat — Flared Peeled Banana!)
 */

// =========================================================================
// 9. 龙袍海绵派大星 (Imperial Dragon-Robe Patrick Star)
// =========================================================================
export function buildEmperorPatrick() {
  // Iconic smooth pointed coral-pink Patrick Star head
  const patrickHead = createLatheBody([
    [0.18, 0.04],
    [0.17, 0.15],
    [0.12, 0.27],
    [0.06, 0.37],
    [0.01, 0.41]
  ], 24);

  const matteParts = [
    { geo: patrickHead, color: 0xff8ea4 },
    // Goofy eyebrows & wide happy laughing mouth + pink tongue!
    { geo: new THREE.BoxGeometry(0.068, 0.022, 0.025), color: 0x26181c, pos: [-0.048, 0.275, 0.125], rot: [0, 0, 0.22] },
    { geo: new THREE.BoxGeometry(0.068, 0.022, 0.025), color: 0x26181c, pos: [0.048, 0.275, 0.125], rot: [0, 0, -0.22] },
    { geo: new THREE.SphereGeometry(0.065, 14, 10), color: 0x7a162b, pos: [0, 0.115, 0.155], scale: [1.3, 0.72, 0.45] },
    { geo: new THREE.SphereGeometry(0.038, 10, 8), color: 0xff6b88, pos: [0, 0.092, 0.176], scale: [1.1, 0.5, 0.4] },

    // Miniature Chinese Imperial Emperor Crown Hat (冕冠) on tip of pointy head!
    { geo: new THREE.CylinderGeometry(0.065, 0.075, 0.06, 14), color: 0xffd53b, pos: [0, 0.41, 0] },
    { geo: new THREE.BoxGeometry(0.24, 0.028, 0.17), color: 0x1a151c, pos: [0, 0.445, 0] },
    { geo: new THREE.BoxGeometry(0.25, 0.014, 0.18), color: 0xffd740, pos: [0, 0.462, 0] },

    // Wide imperial dragon-robe sleeves + coral-pink starfish hands!
    { geo: new THREE.CylinderGeometry(0.065, 0.11, 0.22, 14), color: 0xffc81c, pos: [-0.24, -0.02, 0], rot: [0, 0, 1.15] },
    { geo: new THREE.CylinderGeometry(0.065, 0.11, 0.22, 14), color: 0xffc81c, pos: [0.24, -0.02, 0], rot: [0, 0, -1.15] },
    { geo: new THREE.ConeGeometry(0.062, 0.14, 12), color: 0xff8ea4, pos: [-0.36, 0.02, 0], rot: [0, 0, 1.35] },
    { geo: new THREE.ConeGeometry(0.062, 0.14, 12), color: 0xff8ea4, pos: [0.36, 0.02, 0], rot: [0, 0, -1.35] },
    // Crimson royal collar & jade-buckled royal waist belt
    { geo: new THREE.TorusGeometry(0.17, 0.03, 8, 22), color: 0xc91e28, pos: [0, 0.04, 0], rot: [Math.PI / 2, 0, 0] },
    { geo: new THREE.TorusGeometry(0.22, 0.026, 8, 24), color: 0xb81a24, pos: [0, -0.14, 0], rot: [Math.PI / 2, 0, 0] },
    // Cute stubby pink Patrick starfish legs!
    { geo: new THREE.ConeGeometry(0.075, 0.16, 12), color: 0xff8ea4, pos: [-0.11, -0.37, 0.02], rot: [Math.PI, 0, 0.12] },
    { geo: new THREE.ConeGeometry(0.075, 0.16, 12), color: 0xff8ea4, pos: [0.11, -0.37, 0.02], rot: [Math.PI, 0, -0.12] }
  ];

  // Glossy eyes + jade belt buckle + hanging gold pearl tassels!
  const glossyParts = [
    { geo: new THREE.SphereGeometry(0.048, 12, 12), color: 0xffffff, pos: [-0.046, 0.20, 0.128], scale: [0.85, 1.25, 0.7] },
    { geo: new THREE.SphereGeometry(0.048, 12, 12), color: 0xffffff, pos: [0.046, 0.20, 0.128], scale: [0.85, 1.25, 0.7] },
    { geo: new THREE.SphereGeometry(0.020, 10, 10), color: 0x111114, pos: [-0.042, 0.20, 0.162] },
    { geo: new THREE.SphereGeometry(0.020, 10, 10), color: 0x111114, pos: [0.042, 0.20, 0.162] },
    { geo: new THREE.BoxGeometry(0.078, 0.068, 0.045), color: 0x2ee696, pos: [0, -0.14, 0.235] },
    // Tiny hanging emperor crown pearl beads
    ...[-0.08, -0.04, 0, 0.04, 0.08].map((x) => ({
      geo: new THREE.SphereGeometry(0.014, 8, 8),
      color: 0xffe680,
      pos: [x, 0.405, 0.085]
    }))
  ];

  // Painted Imperial Yellow Dragon Robe (黄龙袍 + 海水江崖 waves!) wrapped onto 3D cylinder robe!
  const dragonRobeTex = createCanvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#ffcb24';
    ctx.fillRect(0, 0, w, h);
    // Embroidered coiled golden-orange dragons & clouds
    ctx.strokeStyle = '#d97a12';
    ctx.lineWidth = 7;
    for (let x = 64; x < w; x += 128) {
      ctx.beginPath();
      ctx.arc(x, h * 0.42, 42, 0.2, Math.PI * 1.85);
      ctx.stroke();
      ctx.fillStyle = '#e6332a';
      ctx.beginPath();
      ctx.arc(x, h * 0.26, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    // Traditional colorful diagonal waves at hem (海水江崖)
    const stripeCols = ['#1e649c', '#2eb89a', '#e63946', '#ffd166'];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = stripeCols[i];
      ctx.fillRect(0, h - 54 + i * 13, w, 13);
    }
  });

  const robeGeo = transformGeo(new THREE.CylinderGeometry(0.175, 0.27, 0.37, 28), {
    pos: [0, -0.14, 0]
  });

  return buildCharacterBundle({
    matteParts,
    glossyParts,
    extraLayers: [{
      geometry: robeGeo,
      material: new THREE.MeshStandardMaterial({ map: dragonRobeTex, roughness: 0.38, metalness: 0.16 })
    }]
  });
}

// =========================================================================
// 10. 西装橘子卡皮巴拉 (Chill Business-Suit Capybara with Tangerine!)
// =========================================================================
export function buildSuitCapybara() {
  const suitBody = createLatheBody([
    [0.01, -0.34],
    [0.24, -0.31],
    [0.25, -0.14],
    [0.20, 0.04],
    [0.14, 0.10],
    [0.01, 0.10]
  ], 24);

  const matteParts = [
    // Iconic smooth blocky chill brown capybara head + rounded snout
    { geo: new THREE.BoxGeometry(0.28, 0.22, 0.35), color: 0xa67346, pos: [0, 0.21, 0.04] },
    { geo: new THREE.SphereGeometry(0.155, 18, 14), color: 0xa67346, pos: [0, 0.21, 0.02], scale: [1.05, 0.88, 1.25] },
    { geo: new THREE.BoxGeometry(0.20, 0.13, 0.07), color: 0x4f341f, pos: [0, 0.175, 0.22] },
    // Tiny chill round ears + zen flat closed eyes
    { geo: new THREE.SphereGeometry(0.044, 10, 10), color: 0x7d512c, pos: [-0.145, 0.315, -0.08] },
    { geo: new THREE.SphereGeometry(0.044, 10, 10), color: 0x7d512c, pos: [0.145, 0.315, -0.08] },
    { geo: new THREE.BoxGeometry(0.075, 0.02, 0.025), color: 0x1a120d, pos: [-0.145, 0.245, 0.09], rot: [0, Math.PI / 2, 0] },
    { geo: new THREE.BoxGeometry(0.075, 0.02, 0.025), color: 0x1a120d, pos: [0.145, 0.245, 0.09], rot: [0, Math.PI / 2, 0] },
    { geo: new THREE.BoxGeometry(0.068, 0.018, 0.025), color: 0x1a120d, pos: [-0.078, 0.245, 0.205] },
    { geo: new THREE.BoxGeometry(0.068, 0.018, 0.025), color: 0x1a120d, pos: [0.078, 0.245, 0.205] },

    // Sharp dark-navy business suit jacket + V-lapels + crisp white dress shirt + bright red tie!
    { geo: suitBody, color: 0x222a3d },
    { geo: new THREE.ConeGeometry(0.10, 0.20, 4), color: 0xffffff, pos: [0, 0.01, 0.18], rot: [Math.PI, Math.PI / 4, 0], scale: [1.0, 1.0, 0.35] },
    { geo: new THREE.BoxGeometry(0.048, 0.21, 0.045), color: 0xe62933, pos: [0, -0.03, 0.215] },
    { geo: new THREE.ConeGeometry(0.045, 0.07, 4), color: 0xe62933, pos: [0, -0.15, 0.215], rot: [Math.PI, Math.PI / 4, 0] },
    // Suit jacket sleeves + polite brown paws resting on knees!
    { geo: new THREE.CapsuleGeometry(0.065, 0.16, 8, 12), color: 0x222a3d, pos: [-0.24, -0.08, 0.08], rot: [0.45, 0, -0.45] },
    { geo: new THREE.CapsuleGeometry(0.065, 0.16, 8, 12), color: 0x222a3d, pos: [0.24, -0.08, 0.08], rot: [0.45, 0, 0.45] },
    { geo: new THREE.SphereGeometry(0.056, 10, 10), color: 0x8c5e36, pos: [-0.17, -0.19, 0.16] },
    { geo: new THREE.SphereGeometry(0.056, 10, 10), color: 0x8c5e36, pos: [0.17, -0.19, 0.16] },
    // Seated suit trousers + cute brown paws sticking out!
    { geo: new THREE.CapsuleGeometry(0.078, 0.12, 8, 12), color: 0x1b2233, pos: [-0.14, -0.32, 0.15], rot: [Math.PI / 2, 0.2, 0] },
    { geo: new THREE.CapsuleGeometry(0.078, 0.12, 8, 12), color: 0x1b2233, pos: [0.14, -0.32, 0.15], rot: [Math.PI / 2, -0.2, 0] },
    { geo: new THREE.SphereGeometry(0.064, 10, 10), color: 0x7d512c, pos: [-0.16, -0.34, 0.24], scale: [1.0, 0.65, 1.25] },
    { geo: new THREE.SphereGeometry(0.064, 10, 10), color: 0x7d512c, pos: [0.16, -0.34, 0.24], scale: [1.0, 0.65, 1.25] },

    // Green leaf on top of tangerine
    { geo: new THREE.ConeGeometry(0.04, 0.095, 6), color: 0x2ec44d, pos: [0.048, 0.505, 0.03], rot: [0, 0, -0.58] }
  ];

  // Glossy signature BRIGHT ORANGE TANGERINE balanced right on its head + suit buttons!
  const glossyParts = [
    { geo: new THREE.SphereGeometry(0.105, 18, 14), color: 0xff8512, pos: [0, 0.405, 0.03], scale: [1.14, 0.88, 1.14] },
    { geo: new THREE.SphereGeometry(0.018, 8, 8), color: 0x11141c, pos: [0, -0.21, 0.24] },
    { geo: new THREE.SphereGeometry(0.018, 8, 8), color: 0x11141c, pos: [0, -0.27, 0.24] }
  ];

  return buildCharacterBundle({ matteParts, glossyParts });
}

// =========================================================================
// 11. 东北大花袄绿头悲伤蛙 (Northeast Floral-Jacket Sad Pepe Frog!)
// =========================================================================
export function buildFloralPepe() {
  // Chubby frog belly peeking out center of open padded floral jacket
  const matteParts = [
    // Iconic wide green Pepe frog head!
    { geo: new THREE.SphereGeometry(0.205, 22, 16), color: 0x5bb543, pos: [0, 0.22, 0], scale: [1.24, 0.80, 0.96] },
    // Heavy droopy green upper eyelids!
    { geo: new THREE.SphereGeometry(0.088, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), color: 0x4ca336, pos: [-0.09, 0.33, 0.09], rot: [0.22, 0, 0.14] },
    { geo: new THREE.SphereGeometry(0.088, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), color: 0x4ca336, pos: [0.09, 0.33, 0.09], rot: [0.22, 0, -0.14] },
    // Huge thick pouty Pepe frog lips!
    { geo: new THREE.TorusGeometry(0.115, 0.04, 10, 18, Math.PI * 1.05), color: 0xc96249, pos: [0, 0.16, 0.175], rot: [0.28, 0, Math.PI * 0.98] },

    // Plump soft green frog belly visible in front
    { geo: new THREE.SphereGeometry(0.20, 18, 14), color: 0x89c965, pos: [0, -0.09, 0.06], scale: [0.95, 1.05, 0.85] },
    // Frog hands & webbed green frog legs/feet!
    { geo: new THREE.SphereGeometry(0.068, 12, 10), color: 0x5bb543, pos: [-0.30, -0.15, 0.06] },
    { geo: new THREE.SphereGeometry(0.068, 12, 10), color: 0x5bb543, pos: [0.30, -0.15, 0.06] },
    { geo: new THREE.CylinderGeometry(0.078, 0.068, 0.15, 12), color: 0x52a63c, pos: [-0.115, -0.32, 0] },
    { geo: new THREE.CylinderGeometry(0.078, 0.068, 0.15, 12), color: 0x52a63c, pos: [0.115, -0.32, 0] },
    { geo: new THREE.SphereGeometry(0.088, 12, 10), color: 0x52a63c, pos: [-0.115, -0.40, 0.055], scale: [1.15, 0.45, 1.42] },
    { geo: new THREE.SphereGeometry(0.088, 12, 10), color: 0x52a63c, pos: [0.115, -0.40, 0.055], scale: [1.15, 0.45, 1.42] },
    // Traditional Chinese frog-button toggles (盘扣) down front!
    { geo: new THREE.BoxGeometry(0.08, 0.02, 0.025), color: 0x1c181a, pos: [0, 0.02, 0.24] },
    { geo: new THREE.BoxGeometry(0.08, 0.02, 0.025), color: 0x1c181a, pos: [0, -0.08, 0.25] },
    { geo: new THREE.BoxGeometry(0.08, 0.02, 0.025), color: 0x1c181a, pos: [0, -0.18, 0.25] }
  ];

  const glossyParts = [
    { geo: new THREE.SphereGeometry(0.078, 14, 12), color: 0xffffff, pos: [-0.09, 0.32, 0.09], scale: [1.12, 0.86, 0.9] },
    { geo: new THREE.SphereGeometry(0.078, 14, 12), color: 0xffffff, pos: [0.09, 0.32, 0.09], scale: [1.12, 0.86, 0.9] },
    { geo: new THREE.SphereGeometry(0.032, 10, 10), color: 0x111114, pos: [-0.09, 0.312, 0.16] },
    { geo: new THREE.SphereGeometry(0.032, 10, 10), color: 0x111114, pos: [0.09, 0.312, 0.16] }
  ];

  // Authentic Vibrant Northeast China Floral Padded Cotton Jacket (东北大花袄)!
  const floralTex = createCanvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#d91828';
    ctx.fillRect(0, 0, w, h);

    // Emerald green leafy vines
    ctx.fillStyle = '#20a84c';
    for (let x = 25; x < w; x += 68) {
      for (let y = 30; y < h; y += 72) {
        ctx.beginPath();
        ctx.ellipse(x + 22, y - 10, 22, 10, 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x - 18, y + 18, 22, 10, -0.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Lush pink/magenta peonies with yellow stamens!
    for (let x = 42; x < w; x += 84) {
      for (let y = 44; y < h; y += 84) {
        const ox = x + ((y / 84) % 2) * 32;
        ctx.fillStyle = '#ff66b3';
        for (let p = 0; p < 7; p++) {
          const a = (p / 7) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(ox + Math.cos(a) * 16, y + Math.sin(a) * 16, 13, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#ffb8dc';
        ctx.beginPath();
        ctx.arc(ox, y, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe44d';
        ctx.beginPath();
        ctx.arc(ox, y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });

  const jacketMat = new THREE.MeshStandardMaterial({ map: floralTex, roughness: 0.65, side: THREE.DoubleSide });
  const jacketTorso = transformGeo(new THREE.CylinderGeometry(0.195, 0.255, 0.34, 24, 1, false, 0.45, Math.PI * 2 - 0.90), {
    pos: [0, -0.09, 0]
  });
  const leftSleeve = transformGeo(new THREE.CylinderGeometry(0.075, 0.088, 0.24, 14), {
    pos: [-0.25, -0.04, 0.03],
    rot: [0.15, 0, -0.45]
  });
  const rightSleeve = transformGeo(new THREE.CylinderGeometry(0.075, 0.088, 0.24, 14), {
    pos: [0.25, -0.04, 0.03],
    rot: [0.15, 0, 0.45]
  });

  return buildCharacterBundle({
    matteParts,
    glossyParts,
    extraLayers: [
      { geometry: jacketTorso, material: jacketMat },
      { geometry: leftSleeve, material: jacketMat },
      { geometry: rightSleeve, material: jacketMat }
    ]
  });
}

// =========================================================================
// 12. 圣诞帽墨镜香蕉猫 (Santa-Hat Sunglasses Banana Cat!)
// =========================================================================
export function buildBananaCat() {
  const bananaTorso = createLatheBody([
    [0.01, -0.26],
    [0.16, -0.22],
    [0.19, -0.04],
    [0.18, 0.14],
    [0.15, 0.27],
    [0.01, 0.32]
  ], 24);

  // 4 flared 3D peeled banana skin flaps curving gracefully outward around waist!
  const peelFlaps = [];
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ang) * 0.16, -0.08, Math.sin(ang) * 0.16),
      new THREE.Vector3(Math.cos(ang) * 0.28, -0.14, Math.sin(ang) * 0.28),
      new THREE.Vector3(Math.cos(ang) * 0.32, -0.26, Math.sin(ang) * 0.32)
    ]);
    peelFlaps.push({
      geo: new THREE.TubeGeometry(curve, 12, 0.052, 8, false),
      color: 0xffe238
    });
  }

  const matteParts = [
    // Bright-yellow peeled banana suit + 4 curved peel flaps!
    { geo: bananaTorso, color: 0xffe033 },
    ...peelFlaps,
    // Round fluffy white cat face peeking out the front!
    { geo: new THREE.SphereGeometry(0.145, 18, 14), color: 0xffffff, pos: [0, 0.12, 0.095], scale: [1.06, 0.94, 0.78] },
    { geo: new THREE.ConeGeometry(0.046, 0.085, 4), color: 0xffffff, pos: [-0.085, 0.23, 0.11], rot: [0, 0, 0.22] },
    { geo: new THREE.ConeGeometry(0.046, 0.085, 4), color: 0xffffff, pos: [0.085, 0.23, 0.11], rot: [0, 0, -0.22] },
    { geo: new THREE.SphereGeometry(0.022, 8, 8), color: 0xff8ea8, pos: [0, 0.09, 0.205] },
    // Cute white cat paws & stubby legs sticking out bottom of banana!
    { geo: new THREE.SphereGeometry(0.056, 12, 10), color: 0xffffff, pos: [-0.11, -0.03, 0.18] },
    { geo: new THREE.SphereGeometry(0.056, 12, 10), color: 0xffffff, pos: [0.11, -0.03, 0.18] },
    { geo: new THREE.CylinderGeometry(0.055, 0.048, 0.14, 12), color: 0xffffff, pos: [-0.085, -0.31, 0.02] },
    { geo: new THREE.CylinderGeometry(0.055, 0.048, 0.14, 12), color: 0xffffff, pos: [0.085, -0.31, 0.02] },
    { geo: new THREE.SphereGeometry(0.056, 10, 10), color: 0xffffff, pos: [-0.085, -0.38, 0.05], scale: [1.0, 0.6, 1.3] },
    { geo: new THREE.SphereGeometry(0.056, 10, 10), color: 0xffffff, pos: [0.085, -0.38, 0.05], scale: [1.0, 0.6, 1.3] },

    // Festive Red & White Santa Claus Hat tilted jauntily on top!
    { geo: new THREE.TorusGeometry(0.155, 0.042, 10, 22), color: 0xffffff, pos: [0, 0.28, 0], rot: [Math.PI / 2, 0, -0.1] },
    { geo: new THREE.ConeGeometry(0.155, 0.28, 18), color: 0xe62028, pos: [0.045, 0.41, 0], rot: [0, 0, -0.28] },
    { geo: new THREE.SphereGeometry(0.055, 12, 12), color: 0xffffff, pos: [0.125, 0.535, 0] }
  ];

  // Glossy black pixel thug-life sunglasses + crisp white specular pixels!
  const glossyParts = [
    { geo: new THREE.BoxGeometry(0.11, 0.062, 0.045), color: 0x0f1018, pos: [-0.062, 0.145, 0.195] },
    { geo: new THREE.BoxGeometry(0.11, 0.062, 0.045), color: 0x0f1018, pos: [0.062, 0.145, 0.195] },
    { geo: new THREE.BoxGeometry(0.045, 0.022, 0.038), color: 0x0f1018, pos: [0, 0.158, 0.198] },
    { geo: new THREE.BoxGeometry(0.032, 0.015, 0.012), color: 0xffffff, pos: [-0.075, 0.158, 0.22], rot: [0, 0, 0.35] },
    { geo: new THREE.BoxGeometry(0.032, 0.015, 0.012), color: 0xffffff, pos: [0.048, 0.158, 0.22], rot: [0, 0, 0.35] }
  ];

  return buildCharacterBundle({ matteParts, glossyParts });
}
