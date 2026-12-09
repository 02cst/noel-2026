import * as THREE from 'three';
import {
  createLatheBody,
  createScallopedSpongeBody,
  createCanvasTexture,
  transformGeo,
  buildCharacterBundle
} from './utils.js';

/**
 * High-Precision True-3D Sculpted Models — Core Characters 5 to 8:
 * 5. 畸形大头光头强 (Cursed Giant-Head Tiny-Body Logger Vick)
 * 6. 清朝官服奥特曼 (Qing Dynasty Official Ultraman — Full Robe, 32-Bead Necklace & Boots!)
 * 7. 大黑鼻胖黄狗 (Chubby Big-Nose Yellow Dog — Smooth Seated Lathe Body!)
 * 8. 方头海绵哆啦A梦 (SpongeBob-Shaped Wavy 3D Doraemon!)
 */

// =========================================================================
// 5. 畸形大头光头强 (Cursed Giant-Head Tiny-Body Logger Vick)
// =========================================================================
export function buildLoggerVick() {
  const head = createLatheBody([
    [0.01, -0.08],
    [0.18, -0.05],
    [0.23, 0.06],
    [0.24, 0.20],
    [0.21, 0.31],
    [0.01, 0.35]
  ], 26);

  // Curved tiny cursed limbs directly from bottom of head!
  const leftArm = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.20, -0.02, 0.01),
    new THREE.Vector3(-0.27, -0.14, 0.03),
    new THREE.Vector3(-0.22, -0.27, 0.06)
  ]);
  const rightArm = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.20, -0.02, 0.01),
    new THREE.Vector3(0.27, -0.14, 0.03),
    new THREE.Vector3(0.22, -0.27, 0.06)
  ]);
  const leftLeg = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.09, -0.09, 0),
    new THREE.Vector3(-0.14, -0.22, 0),
    new THREE.Vector3(-0.11, -0.36, 0.02)
  ]);
  const rightLeg = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.09, -0.09, 0),
    new THREE.Vector3(0.14, -0.22, 0),
    new THREE.Vector3(0.11, -0.36, 0.02)
  ]);

  const matteParts = [
    // Enormous tan Logger Vick head!
    { geo: head, color: 0xe8be9e },
    // Bulky brown fur ushanka trapper hat + front brim + thick side ear-flaps!
    { geo: new THREE.CylinderGeometry(0.22, 0.25, 0.17, 22), color: 0x946b3e, pos: [0, 0.33, -0.01] },
    { geo: new THREE.BoxGeometry(0.32, 0.11, 0.07), color: 0x7d572f, pos: [0, 0.31, 0.20] },
    { geo: new THREE.CapsuleGeometry(0.068, 0.16, 8, 12), color: 0x825a32, pos: [-0.235, 0.22, -0.02], rot: [0, 0, 0.12] },
    { geo: new THREE.CapsuleGeometry(0.068, 0.16, 8, 12), color: 0x825a32, pos: [0.235, 0.22, -0.02], rot: [0, 0, -0.12] },

    // Tired grey-green recessed eye bags + worried thick brows!
    { geo: new THREE.SphereGeometry(0.092, 16, 14), color: 0x94a398, pos: [-0.092, 0.155, 0.175], scale: [1.08, 1.12, 0.62] },
    { geo: new THREE.SphereGeometry(0.092, 16, 14), color: 0x94a398, pos: [0.092, 0.155, 0.175], scale: [1.08, 1.12, 0.62] },
    { geo: new THREE.BoxGeometry(0.105, 0.024, 0.03), color: 0x704a2b, pos: [-0.095, 0.255, 0.205], rot: [0, 0, 0.16] },
    { geo: new THREE.BoxGeometry(0.105, 0.024, 0.03), color: 0x704a2b, pos: [0.095, 0.255, 0.205], rot: [0, 0, -0.16] },

    // Wide bulbous Logger Vick nose + nostrils + thin mustache + deadpan flat mouth!
    { geo: new THREE.SphereGeometry(0.075, 16, 12), color: 0xd99e7c, pos: [0, 0.065, 0.23], scale: [1.38, 0.72, 0.85] },
    { geo: new THREE.BoxGeometry(0.145, 0.022, 0.03), color: 0x5c3b24, pos: [0, 0.002, 0.232] },
    { geo: new THREE.BoxGeometry(0.115, 0.018, 0.025), color: 0x87503c, pos: [0, -0.032, 0.225] },

    // Tiny cursed navy sleeves + curled little grabbing hands!
    { geo: new THREE.TubeGeometry(leftArm, 14, 0.044, 10, false), color: 0x2c344a },
    { geo: new THREE.TubeGeometry(rightArm, 14, 0.044, 10, false), color: 0x2c344a },
    { geo: new THREE.SphereGeometry(0.048, 10, 10), color: 0xe8be9e, pos: [-0.215, -0.285, 0.07] },
    { geo: new THREE.SphereGeometry(0.048, 10, 10), color: 0xe8be9e, pos: [0.215, -0.285, 0.07] },

    // Tiny squat bow-legged purple pants + chunky dark boots!
    { geo: new THREE.BoxGeometry(0.24, 0.08, 0.14), color: 0x5d4b6e, pos: [0, -0.10, 0] },
    { geo: new THREE.TubeGeometry(leftLeg, 14, 0.046, 10, false), color: 0x5d4b6e },
    { geo: new THREE.TubeGeometry(rightLeg, 14, 0.046, 10, false), color: 0x5d4b6e },
    { geo: new THREE.SphereGeometry(0.062, 10, 10), color: 0x2b242a, pos: [-0.11, -0.39, 0.05], scale: [1.0, 0.62, 1.4] },
    { geo: new THREE.SphereGeometry(0.062, 10, 10), color: 0x2b242a, pos: [0.11, -0.39, 0.05], scale: [1.0, 0.62, 1.4] }
  ];

  // Huge glossy exhausted eyeballs staring straight upward/forward!
  const glossyParts = [
    { geo: new THREE.SphereGeometry(0.076, 16, 14), color: 0xf7faf5, pos: [-0.092, 0.165, 0.20] },
    { geo: new THREE.SphereGeometry(0.076, 16, 14), color: 0xf7faf5, pos: [0.092, 0.165, 0.20] },
    { geo: new THREE.SphereGeometry(0.024, 10, 10), color: 0x121012, pos: [-0.082, 0.188, 0.264] },
    { geo: new THREE.SphereGeometry(0.024, 10, 10), color: 0x121012, pos: [0.102, 0.188, 0.264] }
  ];

  return buildCharacterBundle({ matteParts, glossyParts });
}

// =========================================================================
// 6. 清朝官服奥特曼 (Qing Dynasty Official Ultraman — Full Court Robe!)
// =========================================================================
export function buildQingUltraman() {
  // Full-length flared imperial Qing court robe (补服长袍)
  const qingRobe = createLatheBody([
    [0.01, -0.40],
    [0.24, -0.40],
    [0.22, -0.22],
    [0.19, -0.04],
    [0.15, 0.08],
    [0.01, 0.09]
  ], 28);

  // 32 individual 3D court beads (朝珠) draped prominently outside chest & back!
  const beads = [];
  for (let i = 0; i < 32; i++) {
    const t = i / 32;
    const ang = t * Math.PI * 2;
    const x = Math.sin(ang) * 0.155;
    const isFront = Math.cos(ang) >= 0;
    const drop = Math.pow(Math.abs(Math.cos(ang)), 1.15) * (isFront ? 0.27 : 0.14);
    const y = 0.065 - drop;
    const z = Math.cos(ang) * (isFront ? 0.245 : 0.19);
    beads.push({
      geo: new THREE.SphereGeometry(0.021, 8, 8),
      color: i % 8 === 0 ? 0xff4d4d : 0xf4f8f8, // Authentic red divider beads (佛头)!
      pos: [x, y, z]
    });
  }

  const matteParts = [
    // Full dark imperial Qing court robe + teal mandarin collar + wide horse-hoof sleeves (马蹄袖)!
    { geo: qingRobe, color: 0x151822 },
    { geo: new THREE.TorusGeometry(0.145, 0.032, 10, 22), color: 0x1b626e, pos: [0, 0.08, 0], rot: [Math.PI / 2, 0, 0] },
    // Wide official court sleeves + white inner cuffs
    { geo: new THREE.CylinderGeometry(0.068, 0.095, 0.28, 14), color: 0x191d29, pos: [-0.24, -0.08, 0.02], rot: [0.15, 0, -0.34] },
    { geo: new THREE.CylinderGeometry(0.068, 0.095, 0.28, 14), color: 0x191d29, pos: [0.24, -0.08, 0.02], rot: [0.15, 0, 0.34] },
    { geo: new THREE.TorusGeometry(0.092, 0.02, 8, 14), color: 0xd4a444, pos: [-0.28, -0.20, 0.04], rot: [Math.PI / 2 + 0.15, 0, -0.34] },
    { geo: new THREE.TorusGeometry(0.092, 0.02, 8, 14), color: 0xd4a444, pos: [0.28, -0.20, 0.04], rot: [Math.PI / 2 + 0.15, 0, 0.34] },
    // Silver hands peeking from horse-hoof cuffs
    { geo: new THREE.SphereGeometry(0.045, 10, 10), color: 0xcbd4de, pos: [-0.29, -0.24, 0.05] },
    { geo: new THREE.SphereGeometry(0.045, 10, 10), color: 0xcbd4de, pos: [0.29, -0.24, 0.05] },
    // Gold-embroidered hem & shoulder cloud trim
    { geo: new THREE.TorusGeometry(0.24, 0.02, 8, 26), color: 0xd9a844, pos: [0, -0.39, 0], rot: [Math.PI / 2, 0, 0] },
    // Black thick-soled Qing official boots (朝靴 with white soles!)
    { geo: new THREE.BoxGeometry(0.09, 0.07, 0.15), color: 0x121318, pos: [-0.10, -0.42, 0.04] },
    { geo: new THREE.BoxGeometry(0.09, 0.07, 0.15), color: 0x121318, pos: [0.10, -0.42, 0.04] },
    { geo: new THREE.BoxGeometry(0.094, 0.024, 0.156), color: 0xf4f4f0, pos: [-0.10, -0.455, 0.04] },
    { geo: new THREE.BoxGeometry(0.094, 0.024, 0.156), color: 0xf4f4f0, pos: [0.10, -0.455, 0.04] },

    // Red Conical Qing Dynasty Official Hat (红缨官帽)!
    { geo: new THREE.ConeGeometry(0.29, 0.19, 28), color: 0xb83638, pos: [0, 0.42, 0] },
    { geo: new THREE.TorusGeometry(0.285, 0.022, 8, 28), color: 0x2e1416, pos: [0, 0.33, 0], rot: [Math.PI / 2, 0, 0] }
  ];

  // Glossy metallic silver Ultraman head, central ridge fin, glowing eyes, pearl finial & 32 beads!
  const glossyParts = [
    // Iconic Ultraman sculpted silver head + cheek facets + central ridge crest!
    { geo: new THREE.SphereGeometry(0.175, 22, 18), color: 0xd2dce4, pos: [0, 0.23, 0], scale: [0.94, 1.08, 0.98] },
    { geo: new THREE.BoxGeometry(0.036, 0.20, 0.25), color: 0xc2cdd8, pos: [0, 0.31, 0.01] },
    { geo: new THREE.BoxGeometry(0.048, 0.11, 0.065), color: 0xb8c4cf, pos: [-0.168, 0.23, -0.01] },
    { geo: new THREE.BoxGeometry(0.048, 0.11, 0.065), color: 0xb8c4cf, pos: [0.168, 0.23, -0.01] },
    // Glowing pale-yellow oval Ultraman eyes + tiny glancing pupils!
    { geo: new THREE.SphereGeometry(0.064, 14, 12), color: 0xfff9d6, pos: [-0.072, 0.248, 0.145], rot: [0, -0.25, -0.22], scale: [1.16, 0.78, 0.42] },
    { geo: new THREE.SphereGeometry(0.064, 14, 12), color: 0xfff9d6, pos: [0.072, 0.248, 0.145], rot: [0, 0.25, 0.22], scale: [1.16, 0.78, 0.42] },
    { geo: new THREE.SphereGeometry(0.014, 8, 8), color: 0x16181c, pos: [-0.056, 0.224, 0.172] },
    { geo: new THREE.SphereGeometry(0.014, 8, 8), color: 0x16181c, pos: [0.056, 0.224, 0.172] },
    // Stoic silver Ultraman mouth plate
    { geo: new THREE.BoxGeometry(0.095, 0.024, 0.035), color: 0x626e7a, pos: [0, 0.135, 0.162] },
    // Gleaming crystal/gold hat finial knob on top of Qing hat!
    { geo: new THREE.CylinderGeometry(0.022, 0.036, 0.06, 12), color: 0xffd740, pos: [0, 0.525, 0] },
    { geo: new THREE.SphereGeometry(0.036, 12, 12), color: 0xfff3c4, pos: [0, 0.568, 0] },
    ...beads
  ];

  // Crisp Painted Gold-Dragon Imperial Rank Badge (补子) curved onto the chest!
  const badgeTex = createCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#141722';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e0b34c';
    ctx.lineWidth = 12;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    // Decorative golden auspicious clouds & coiled imperial dragon motif
    ctx.strokeStyle = '#f2ca63';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.46, 54, 0.2, Math.PI * 1.8);
    ctx.stroke();
    ctx.fillStyle = '#ffd966';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.44, 24, 0, Math.PI * 2);
    ctx.fill();
    // Red imperial sun pearl
    ctx.fillStyle = '#d93636';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.24, 14, 0, Math.PI * 2);
    ctx.fill();
    // Waves at bottom
    ctx.strokeStyle = '#5eb8b8';
    ctx.lineWidth = 7;
    for (let x = 28; x < w - 28; x += 36) {
      ctx.beginPath();
      ctx.arc(x + 18, h - 42, 18, Math.PI, 0);
      ctx.stroke();
    }
  });

  const badgeGeo = transformGeo(
    new THREE.CylinderGeometry(0.185, 0.215, 0.18, 16, 1, true, -0.45, 0.90),
    { pos: [0, -0.14, 0.01] }
  );

  return buildCharacterBundle({
    matteParts,
    glossyParts,
    extraLayers: [{
      geometry: badgeGeo,
      material: new THREE.MeshStandardMaterial({ map: badgeTex, roughness: 0.42, metalness: 0.25, side: THREE.DoubleSide })
    }]
  });
}

// =========================================================================
// 7. 大黑鼻胖黄狗 (Chubby Big-Nose Yellow Dog — Smooth Seated Lathe Body!)
// =========================================================================
export function buildYellowDog() {
  // Smooth continuous seated canary-yellow pear body!
  const dogBody = createLatheBody([
    [0.01, -0.32],
    [0.25, -0.28],
    [0.27, -0.12],
    [0.22, 0.05],
    [0.16, 0.16],
    [0.155, 0.26],
    [0.12, 0.34],
    [0.01, 0.36]
  ], 30);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.20, -0.22),
    new THREE.Vector3(0, -0.17, -0.34),
    new THREE.Vector3(0, -0.06, -0.37)
  ]);

  const matteParts = [
    // Continuous plump canary-yellow body
    { geo: dogBody, color: 0xffc612 },
    // Huge protruding pale-cream round belly!
    { geo: new THREE.SphereGeometry(0.205, 20, 16), color: 0xfff1ba, pos: [0, -0.11, 0.125], scale: [0.98, 0.96, 0.72] },
    // Oversized chunky yellow horizontal snout protruding forward!
    { geo: new THREE.CapsuleGeometry(0.115, 0.16, 10, 16), color: 0xffc612, pos: [0, 0.22, 0.135], rot: [Math.PI / 2, 0, 0] },
    // Deadpan downturned tiny mouth line under snout
    { geo: new THREE.TorusGeometry(0.042, 0.012, 8, 12, Math.PI), color: 0xa66f00, pos: [0, 0.095, 0.185], rot: [0.2, 0, 0] },
    // Sleepy heavy yellow upper eyelids covering top half of eyeballs!
    { geo: new THREE.SphereGeometry(0.066, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), color: 0xf5b800, pos: [-0.056, 0.325, 0.11], rot: [0.18, 0, 0.08] },
    { geo: new THREE.SphereGeometry(0.066, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), color: 0xf5b800, pos: [0.056, 0.325, 0.11], rot: [0.18, 0, -0.08] },
    // Cute teardrop floppy yellow side ears
    { geo: new THREE.CapsuleGeometry(0.048, 0.11, 8, 12), color: 0xf5b800, pos: [-0.165, 0.24, -0.01], rot: [0.1, 0, 0.22] },
    { geo: new THREE.CapsuleGeometry(0.048, 0.11, 8, 12), color: 0xf5b800, pos: [0.165, 0.24, -0.01], rot: [0.1, 0, -0.22] },
    // Stubby little arms resting on his fat belly!
    { geo: new THREE.CapsuleGeometry(0.048, 0.12, 8, 12), color: 0xffc612, pos: [-0.18, -0.03, 0.15], rot: [0.35, 0, -0.68] },
    { geo: new THREE.CapsuleGeometry(0.048, 0.12, 8, 12), color: 0xffc612, pos: [0.18, -0.03, 0.15], rot: [0.35, 0, 0.68] },
    // Plump seated legs sticking forward with rounded paws!
    { geo: new THREE.CapsuleGeometry(0.072, 0.14, 8, 14), color: 0xffc612, pos: [-0.165, -0.27, 0.16], rot: [Math.PI / 2 - 0.12, 0.28, 0] },
    { geo: new THREE.CapsuleGeometry(0.072, 0.14, 8, 14), color: 0xffc612, pos: [0.165, -0.27, 0.16], rot: [Math.PI / 2 - 0.12, -0.28, 0] },
    // Curled wagging yellow tail
    { geo: new THREE.TubeGeometry(tailCurve, 14, 0.038, 10, false), color: 0xffc612 }
  ];

  // Glossy HUGE signature jet-black oval nose + side-eye eyeballs!
  const glossyParts = [
    { geo: new THREE.SphereGeometry(0.098, 18, 14), color: 0x0e0e12, pos: [0, 0.235, 0.28], scale: [0.92, 1.04, 0.85] },
    { geo: new THREE.SphereGeometry(0.060, 14, 12), color: 0xffffff, pos: [-0.056, 0.32, 0.11] },
    { geo: new THREE.SphereGeometry(0.060, 14, 12), color: 0xffffff, pos: [0.056, 0.32, 0.11] },
    { geo: new THREE.SphereGeometry(0.025, 10, 10), color: 0x101014, pos: [-0.036, 0.318, 0.162] },
    { geo: new THREE.SphereGeometry(0.025, 10, 10), color: 0x101014, pos: [0.074, 0.318, 0.162] }
  ];

  return buildCharacterBundle({ matteParts, glossyParts });
}

// =========================================================================
// 8. 方头海绵哆啦A梦 (SpongeBob-Shaped True-3D Wavy Doraemon!)
// =========================================================================
export function buildSpongeDoraemon() {
  // Real 3D wavy-edged rectangular SpongeBob slab body!
  const spongeBody = createScallopedSpongeBody(0.44, 0.48, 0.16, 0.02);

  const matteParts = [
    // Wavy bright-blue SpongeBob-Doraemon body!
    { geo: spongeBody, color: 0x1578db, pos: [0, 0.08, 0] },
    // 3D bright-red collar wrapping cleanly around all 4 sides!
    { geo: new THREE.BoxGeometry(0.47, 0.042, 0.215), color: 0xe62028, pos: [0, -0.02, 0] },
    // Blue cylindrical SpongeBob sleeves + stick arms + white round cartoon gloves!
    { geo: new THREE.CylinderGeometry(0.045, 0.055, 0.08, 12), color: 0x1578db, pos: [-0.25, 0.02, 0], rot: [0, 0, -0.55] },
    { geo: new THREE.CylinderGeometry(0.045, 0.055, 0.08, 12), color: 0x1578db, pos: [0.25, 0.02, 0], rot: [0, 0, 0.55] },
    { geo: new THREE.CylinderGeometry(0.024, 0.024, 0.18, 10), color: 0x1578db, pos: [-0.28, -0.08, 0], rot: [0, 0, -0.18] },
    { geo: new THREE.CylinderGeometry(0.024, 0.024, 0.18, 10), color: 0x1578db, pos: [0.28, -0.08, 0], rot: [0, 0, 0.18] },
    { geo: new THREE.SphereGeometry(0.055, 12, 10), color: 0xffffff, pos: [-0.30, -0.18, 0] },
    { geo: new THREE.SphereGeometry(0.055, 12, 10), color: 0xffffff, pos: [0.30, -0.18, 0] },
    // Blue SpongeBob shorts-legs + stick legs + big rounded white Doraemon shoes!
    { geo: new THREE.BoxGeometry(0.11, 0.07, 0.14), color: 0x1578db, pos: [-0.10, -0.19, 0] },
    { geo: new THREE.BoxGeometry(0.11, 0.07, 0.14), color: 0x1578db, pos: [0.10, -0.19, 0] },
    { geo: new THREE.CylinderGeometry(0.028, 0.028, 0.17, 10), color: 0x1578db, pos: [-0.10, -0.29, 0] },
    { geo: new THREE.CylinderGeometry(0.028, 0.028, 0.17, 10), color: 0x1578db, pos: [0.10, -0.29, 0] },
    { geo: new THREE.SphereGeometry(0.068, 14, 10), color: 0xffffff, pos: [-0.10, -0.39, 0.035], scale: [1.15, 0.62, 1.42] },
    { geo: new THREE.SphereGeometry(0.068, 14, 10), color: 0xffffff, pos: [0.10, -0.39, 0.035], scale: [1.15, 0.62, 1.42] },
    // Iconic red ball tail on back!
    { geo: new THREE.SphereGeometry(0.036, 10, 10), color: 0xe62028, pos: [0, -0.10, -0.12] }
  ];

  // Glossy 3D red ball nose + gleaming 3D golden bell!
  const glossyParts = [
    { geo: new THREE.SphereGeometry(0.042, 14, 12), color: 0xe62028, pos: [0, 0.175, 0.122] },
    { geo: new THREE.SphereGeometry(0.048, 14, 12), color: 0xffd526, pos: [0, -0.055, 0.125] }
  ];

  // Crisp Painted Doraemon Face + 6 Whiskers + 4D Pocket front relief panel!
  const faceTex = createCanvasTexture(320, 384, (ctx, w, h) => {
    ctx.fillStyle = '#1578db';
    ctx.fillRect(0, 0, w, h);

    // Big crisp white face circle
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#111114';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.36, 122, 104, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Touching tall oval eyes
    [-34, 34].forEach((dx) => {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(w * 0.5 + dx, h * 0.19, 34, 46, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#111114';
      ctx.beginPath();
      ctx.ellipse(w * 0.5 + dx * 0.65, h * 0.21, 12, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(w * 0.5 + dx * 0.65, h * 0.20, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    // Nose vertical line + huge iconic Doraemon smile!
    ctx.strokeStyle = '#111114';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.31);
    ctx.lineTo(w * 0.5, h * 0.52);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.32, 92, 0.22 * Math.PI, 0.78 * Math.PI);
    ctx.stroke();

    // 6 crisp black whiskers!
    [-1, 1].forEach((s) => {
      [[0.33, 0.30], [0.39, 0.39], [0.45, 0.48]].forEach(([y1, y2]) => {
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + s * 36, h * y1);
        ctx.lineTo(w * 0.5 + s * 116, h * y2);
        ctx.stroke();
      });
    });

    // Red collar bar across middle
    ctx.fillStyle = '#e62028';
    ctx.fillRect(0, h * 0.57, w, 28);
    ctx.strokeRect(0, h * 0.57, w, 28);

    // Lower white belly + 4D pocket!
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.78, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.78, 62, 0, Math.PI);
    ctx.closePath();
    ctx.stroke();
  });

  const frontPanelGeo = transformGeo(new THREE.PlaneGeometry(0.39, 0.44), {
    pos: [0, 0.08, 0.106]
  });

  return buildCharacterBundle({
    matteParts,
    glossyParts,
    extraLayers: [{
      geometry: frontPanelGeo,
      material: new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.42 })
    }]
  });
}
