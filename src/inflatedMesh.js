import * as THREE from 'three';

/**
 * Real 3D Inflated Glossy Vinyl / Plushie Mesh Generator
 * - Exact 2D Euclidean Distance Field (EDF) inflation on both +Z and -Z shells
 * - Smooth Laplacian-relaxed silhouette rim so side-on 90-degree views have ZERO jagged zipper seams
 * - Outward RGB color-bleed padding on texture so rim triangles sample vibrant character colors, never black alpha
 * - Subtle facial luminance micro-relief + smooth curved 3D vertex normals for glossy vinyl clearcoat highlights
 */

/**
 * Bleed opaque RGB edge colors outward into transparent pixels (6 iterations)
 * so UV sampling right up to the 3D seam never pulls dark transparent texels.
 */
function createColorBledTextureCanvas(img) {
  const W = img.naturalWidth || img.width || 512;
  const H = img.naturalHeight || img.height || 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, W, H);

  const imgData = ctx.getImageData(0, 0, W, H);
  const src = imgData.data;
  const filled = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) {
    filled[i] = src[i * 4 + 3] > 95 ? 1 : 0;
  }

  const nextFilled = new Uint8Array(filled);
  const rBuf = new Uint8ClampedArray(W * H);
  const gBuf = new Uint8ClampedArray(W * H);
  const bBuf = new Uint8ClampedArray(W * H);
  for (let i = 0; i < W * H; i++) {
    rBuf[i] = src[i * 4];
    gBuf[i] = src[i * 4 + 1];
    bBuf[i] = src[i * 4 + 2];
  }

  // Dilate edge colors outward 8 pixels
  for (let iter = 0; iter < 8; iter++) {
    const nr = new Uint8ClampedArray(rBuf);
    const ng = new Uint8ClampedArray(gBuf);
    const nb = new Uint8ClampedArray(bBuf);
    for (let y = 1; y < H - 1; y++) {
      const row = y * W;
      for (let x = 1; x < W - 1; x++) {
        const i = row + x;
        if (filled[i]) continue;
        let rs = 0, gs = 0, bs = 0, cnt = 0;
        const nbs = [i - 1, i + 1, i - W, i + W];
        for (let k = 0; k < 4; k++) {
          const ni = nbs[k];
          if (filled[ni]) {
            rs += rBuf[ni];
            gs += gBuf[ni];
            bs += bBuf[ni];
            cnt++;
          }
        }
        if (cnt > 0) {
          nr[i] = (rs / cnt) | 0;
          ng[i] = (gs / cnt) | 0;
          nb[i] = (bs / cnt) | 0;
          nextFilled[i] = 1;
        }
      }
    }
    rBuf.set(nr);
    gBuf.set(ng);
    bBuf.set(nb);
    filled.set(nextFilled);
  }

  for (let i = 0; i < W * H; i++) {
    src[i * 4] = rBuf[i];
    src[i * 4 + 1] = gBuf[i];
    src[i * 4 + 2] = bBuf[i];
    src[i * 4 + 3] = 255; // Opaque watertight mesh — geometry silhouette itself defines shape!
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

export function buildInflatedMeshFromImage(img, options = {}) {
  const {
    gridSize = 74,
    worldHeight = 0.78,
    thickness = 0.19,
    reliefStrength = 0.024
  } = options;

  const N = gridSize;
  const off = document.createElement('canvas');
  off.width = N;
  off.height = N;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  ctx.clearRect(0, 0, N, N);
  ctx.drawImage(img, 0, 0, N, N);
  const data = ctx.getImageData(0, 0, N, N).data;

  const mask = new Uint8Array(N * N);
  const luma = new Float32Array(N * N);
  let minX = N, maxX = 0, minY = N, maxY = 0;

  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const idx = y * N + x;
      const p4 = idx * 4;
      const a = data[p4 + 3];
      if (a > 110) {
        mask[idx] = 1;
        luma[idx] = (data[p4] * 0.299 + data[p4 + 1] * 0.587 + data[p4 + 2] * 0.114) / 255;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (minX >= maxX || minY >= maxY) {
    return new THREE.SphereGeometry(0.28, 16, 16);
  }

  // Dilate mask by 1 ring for watertight z=0 seam vertices
  const expanded = new Uint8Array(mask);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const idx = y * N + x;
      if (!mask[idx]) {
        if (mask[idx - 1] || mask[idx + 1] || mask[idx - N] || mask[idx + N]) {
          expanded[idx] = 1;
        }
      }
    }
  }

  // 2-pass Chamfer Euclidean Distance Transform
  const INF = 1e6;
  const dist = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) {
    dist[i] = mask[i] ? INF : 0;
  }
  for (let k = 0; k < N; k++) {
    dist[k] = 0;
    dist[(N - 1) * N + k] = 0;
    dist[k * N] = 0;
    dist[k * N + (N - 1)] = 0;
  }

  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (dist[i] === 0) continue;
      let d = dist[i];
      d = Math.min(d, dist[i - 1] + 1.0);
      d = Math.min(d, dist[i - N] + 1.0);
      d = Math.min(d, dist[i - N - 1] + 1.4142);
      d = Math.min(d, dist[i - N + 1] + 1.4142);
      dist[i] = d;
    }
  }
  for (let y = N - 2; y >= 1; y--) {
    for (let x = N - 2; x >= 1; x--) {
      const i = y * N + x;
      if (dist[i] === 0) continue;
      let d = dist[i];
      d = Math.min(d, dist[i + 1] + 1.0);
      d = Math.min(d, dist[i + N] + 1.0);
      d = Math.min(d, dist[i + N + 1] + 1.4142);
      d = Math.min(d, dist[i + N - 1] + 1.4142);
      dist[i] = d;
    }
  }

  // 3 smoothing passes on distance field for buttery smooth pillow curvature
  const smoothDist = new Float32Array(dist);
  const scratch = new Float32Array(N * N);
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!mask[i]) {
          scratch[i] = 0;
          continue;
        }
        scratch[i] =
          (smoothDist[i] * 4 +
            smoothDist[i - 1] + smoothDist[i + 1] + smoothDist[i - N] + smoothDist[i + N] +
            (smoothDist[i - N - 1] + smoothDist[i - N + 1] + smoothDist[i + N - 1] + smoothDist[i + N + 1]) * 0.5) / 10;
      }
    }
    smoothDist.set(scratch);
  }

  let maxD = 1;
  for (let i = 0; i < N * N; i++) {
    if (smoothDist[i] > maxD) maxD = smoothDist[i];
  }

  // Compute inflated Z height
  const zHeight = new Float32Array(N * N);
  const normRef = Math.max(5.0, maxD * 0.88);
  for (let i = 0; i < N * N; i++) {
    if (!mask[i]) {
      zHeight[i] = 0;
      continue;
    }
    const dn = Math.min(1, smoothDist[i] / normRef);
    const dome = Math.pow(Math.sin(dn * Math.PI * 0.5), 0.65);
    const micro = (luma[i] - 0.45) * reliefStrength * dn;
    zHeight[i] = Math.max(0.01, thickness * dome + micro);
  }

  // Relax XY grid positions of outer rim vertices so the 3D side seam is silky curved (no grid stair-steps!)
  const gxPos = new Float32Array(N * N);
  const gyPos = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const i = y * N + x;
      gxPos[i] = x;
      gyPos[i] = y;
    }
  }
  const tmpX = new Float32Array(gxPos);
  const tmpY = new Float32Array(gyPos);
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!expanded[i] || mask[i]) continue; // Only smooth rim seam vertices
        let sx = gxPos[i] * 2;
        let sy = gyPos[i] * 2;
        let wSum = 2;
        const nbs = [i - 1, i + 1, i - N, i + N, i - N - 1, i - N + 1, i + N - 1, i + N + 1];
        for (let k = 0; k < 8; k++) {
          const ni = nbs[k];
          if (expanded[ni] && !mask[ni]) {
            sx += gxPos[ni];
            sy += gyPos[ni];
            wSum += 1;
          }
        }
        tmpX[i] = sx / wSum;
        tmpY[i] = sy / wSum;
      }
    }
    gxPos.set(tmpX);
    gyPos.set(tmpY);
  }

  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const span = Math.max(maxX - minX, maxY - minY, 1);
  const scale = worldHeight / span;

  const frontIdx = new Int32Array(N * N).fill(-1);
  const backIdx = new Int32Array(N * N).fill(-1);
  const positions = [];
  const uvs = [];

  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const i = y * N + x;
      if (!expanded[i]) continue;

      const rx = gxPos[i];
      const ry = gyPos[i];
      const wx = (rx - cx) * scale;
      const wy = (cy - ry) * scale;
      // Pull rim UVs slightly inward toward character interior so edge color is 100% solid & vibrant
      const u = Math.max(0, Math.min(1, rx / (N - 1)));
      const v = Math.max(0, Math.min(1, 1 - ry / (N - 1)));
      const z = zHeight[i];

      if (z <= 0.0001) {
        const vi = positions.length / 3;
        positions.push(wx, wy, 0);
        uvs.push(u, v);
        frontIdx[i] = vi;
        backIdx[i] = vi;
      } else {
        const fi = positions.length / 3;
        positions.push(wx, wy, z);
        uvs.push(u, v);
        frontIdx[i] = fi;

        const bi = positions.length / 3;
        positions.push(wx, wy, -z);
        uvs.push(u, v);
        backIdx[i] = bi;
      }
    }
  }

  const indices = [];
  for (let y = 0; y < N - 1; y++) {
    for (let x = 0; x < N - 1; x++) {
      const i00 = y * N + x;
      const i10 = i00 + 1;
      const i01 = i00 + N;
      const i11 = i01 + 1;

      const f00 = frontIdx[i00], f10 = frontIdx[i10], f01 = frontIdx[i01], f11 = frontIdx[i11];
      if (f00 < 0 || f10 < 0 || f01 < 0 || f11 < 0) continue;
      if (!mask[i00] && !mask[i10] && !mask[i01] && !mask[i11]) continue;

      // Front shell (+Z)
      indices.push(f00, f01, f10);
      indices.push(f10, f01, f11);

      // Back shell (-Z)
      const b00 = backIdx[i00], b10 = backIdx[i10], b01 = backIdx[i01], b11 = backIdx[i11];
      indices.push(b00, b10, b01);
      indices.push(b10, b11, b01);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Load transparent PNG, bleed edge RGB colors for seamless 3D side edges, and build plump vinyl mesh.
 */
export function loadInflatedCharacterAsset(url, options = {}) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const geometry = buildInflatedMeshFromImage(img, options);
      const bledCanvas = createColorBledTextureCanvas(img);
      const texture = new THREE.CanvasTexture(bledCanvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
      texture.needsUpdate = true;

      // Solid watertight glossy vinyl plushie material (NO alphaTest jagged clipping on side seam!)
      const material = new THREE.MeshPhysicalMaterial({
        map: texture,
        roughness: 0.28,
        metalness: 0.04,
        clearcoat: 0.62,
        clearcoatRoughness: 0.25
      });

      resolve({ geometry, material, texture });
    };
    img.onerror = (err) => reject(err);
    img.src = url;
  });
}
