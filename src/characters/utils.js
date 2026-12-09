import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * High-Craft 3D Toy / Blind-Box Sculpting Toolkit
 * - Organic LatheGeometry pear/teardrop bodies & robes
 * - Sinusoidal 3D fluted pleated skirts & lace collars
 * - Scalloped wavy SpongeBob extrusions
 * - Vertex-colored part merging (zero draw-call bloat)
 * - Crisp procedural Canvas 2D->3D UV textures for costume embroidery & character faces
 */

export function transformGeo(geo, { pos, rot, scale } = {}) {
  const g = geo.clone();
  if (scale) g.scale(scale[0], scale[1], scale[2]);
  if (rot) {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rot[0], rot[1], rot[2]));
    g.applyMatrix4(m);
  }
  if (pos) g.translate(pos[0], pos[1], pos[2]);
  return g;
}

export function mergeColoredParts(parts) {
  if (!parts || parts.length === 0) return null;
  const geos = parts.map(({ geo, color, pos, rot, scale }) => {
    const g = transformGeo(geo, { pos, rot, scale });
    const nonIdx = g.index ? g.toNonIndexed() : g;
    if (!nonIdx.getAttribute('normal')) nonIdx.computeVertexNormals();
    if (nonIdx.getAttribute('uv')) nonIdx.deleteAttribute('uv');
    const posAttr = nonIdx.getAttribute('position');
    const col = new THREE.Color(color);
    const colors = new Float32Array(posAttr.count * 3);
    for (let i = 0; i < posAttr.count; i++) {
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }
    nonIdx.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return nonIdx;
  });
  const merged = mergeGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Smooth organic revolution body from [radius, y] profile pairs.
 */
export function createLatheBody(profilePairs, segments = 28) {
  const pts = profilePairs.map(([r, y]) => new THREE.Vector2(Math.max(0.0005, r), y));
  const geo = new THREE.LatheGeometry(pts, segments);
  geo.computeVertexNormals();
  return geo;
}

/**
 * True 3D sinusoidal pleated/ruffled skirt or lace frill (e.g., Maid Nailong dress!).
 */
export function createFlutedSkirt(rTop, rBot, height, waves = 14, waveAmp = 0.032, radialSegs = 64, heightSegs = 10) {
  const geo = new THREE.CylinderGeometry(rTop, rBot, height, radialSegs, heightSegs, false);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.001) continue;
    const t = Math.max(0, Math.min(1, (height * 0.5 - y) / height)); // 0 at waist, 1 at hem
    const angle = Math.atan2(z, x);
    const pleat = Math.sin(angle * waves) * waveAmp * Math.pow(t, 1.15);
    const scaleR = (r + pleat) / r;
    pos.setX(i, x * scaleR);
    pos.setZ(i, z * scaleR);
    // Subtle scalloped hem wave in Y too!
    pos.setY(i, y + Math.cos(angle * waves) * waveAmp * 0.35 * t);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * True 3D wavy-edged SpongeBob rectangular body with smooth beveled edges.
 */
export function createScallopedSpongeBody(w = 0.44, h = 0.50, d = 0.16, amp = 0.018) {
  const shape = new THREE.Shape();
  const hw = w * 0.5;
  const hh = h * 0.5;
  const steps = 40;

  // Bottom edge left -> right
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = -hw + t * w;
    const y = -hh - Math.sin(t * Math.PI * 5) * amp * 0.7;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  // Right edge bottom -> top
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const x = hw + Math.sin(t * Math.PI * 6) * amp;
    const y = -hh + t * h;
    shape.lineTo(x, y);
  }
  // Top edge right -> left
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const x = hw - t * w;
    const y = hh + Math.sin(t * Math.PI * 5) * amp * 1.15;
    shape.lineTo(x, y);
  }
  // Left edge top -> bottom
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const x = -hw - Math.sin(t * Math.PI * 6) * amp;
    const y = hh - t * h;
    shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 3
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Helper to create a crisp sRGB CanvasTexture for 3D curved surfaces (embroidery, faces, floral prints).
 */
export function createCanvasTexture(w, h, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Build a complete character asset bundle of 1-3 draw-call-optimized { geometry, material } layers.
 */
export function buildCharacterBundle({ matteParts = [], glossyParts = [], extraLayers = [] }) {
  const layers = [];

  if (matteParts.length > 0) {
    layers.push({
      geometry: mergeColoredParts(matteParts),
      material: new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.44,
        metalness: 0.04
      })
    });
  }

  if (glossyParts.length > 0) {
    layers.push({
      geometry: mergeColoredParts(glossyParts),
      material: new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        roughness: 0.16,
        metalness: 0.35,
        clearcoat: 0.9,
        clearcoatRoughness: 0.15
      })
    });
  }

  for (const extra of extraLayers) {
    layers.push(extra);
  }

  return layers;
}
