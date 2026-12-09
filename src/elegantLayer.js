import * as THREE from 'three';

/**
 * Luxury Stage Elements for the Upgraded "✨ 唯美粒子" (Elegant Particle) Experience:
 *  - 80 glowing glass fairy ornaments nestled inside the 8 drooping evergreen bough tiers
 *  - 420 soft 3D lens-bokeh drifting snow particles
 *  - Shimmering radial starlight floor reflection pool (custom GLSL aurora halo)
 *  - Deep cosmic gradient backdrop texture synced with the 5 color themes (clean Bloom support)
 *  - Upgraded multi-ring celestial crystal starburst topper
 */

export function createThemeBackdropTexture(bgStops) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, bgStops[2]);
  grad.addColorStop(0.36, bgStops[0]);
  grad.addColorStop(0.74, bgStops[1]);
  grad.addColorStop(1.0, bgStops[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Upgraded Cinema-Grade Celestial Starburst Topper for Elegant Mode
 */
export function createLuxuryStarTopper() {
  const group = new THREE.Group();

  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xfff4cc,
    emissive: 0xffc440,
    emissiveIntensity: 1.05,
    roughness: 0.14,
    metalness: 0.88
  });

  // Crisp 3-axis elongated diamond starburst crystal
  const spikeY = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), coreMat);
  spikeY.scale.set(0.52, 1.85, 0.52);
  const spikeX = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), coreMat);
  spikeX.rotation.z = Math.PI / 2;
  spikeX.scale.set(0.48, 1.55, 0.48);
  const spikeZ = new THREE.Mesh(new THREE.OctahedronGeometry(0.20, 0), coreMat);
  spikeZ.rotation.x = Math.PI / 2;
  spikeZ.scale.set(0.46, 1.45, 0.46);

  // Diagonal secondary crystal rays
  const diag1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), coreMat);
  diag1.rotation.z = Math.PI / 4;
  diag1.scale.set(0.38, 1.15, 0.38);
  const diag2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), coreMat);
  diag2.rotation.z = -Math.PI / 4;
  diag2.scale.set(0.38, 1.15, 0.38);

  group.add(spikeY, spikeX, spikeZ, diag1, diag2);

  // 3 delicate rotating armillary golden/starlight rings
  const ringMat1 = new THREE.MeshBasicMaterial({ color: 0xffe89e, transparent: true, opacity: 0.8 });
  const ringMat2 = new THREE.MeshBasicMaterial({ color: 0x9ef0ff, transparent: true, opacity: 0.55 });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.012, 10, 72), ringMat1);
  ring1.rotation.set(0.5, 0.35, 0);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.009, 10, 72), ringMat2);
  ring2.rotation.set(-0.62, 0.78, 0.35);
  const ring3 = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.007, 8, 72), ringMat1.clone());
  ring3.material.opacity = 0.36;
  ring3.rotation.set(1.15, -0.45, 0.25);

  group.add(ring1, ring2, ring3);
  group.userData.rings = [ring1, ring2, ring3];
  group.userData.coreMat = coreMat;
  return group;
}

/**
 * 80 Luminous Floating Glass Fairy Ornaments nestled among the 8 drooping pine bough tiers
 */
export function createFairyOrnaments(ornamentAnchors) {
  const count = ornamentAnchors.length;
  const geo = new THREE.SphereGeometry(0.068, 16, 14);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    emissive: 0xffc864,
    emissiveIntensity: 0.32,
    roughness: 0.14,
    metalness: 0.62,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12
  });

  const inst = new THREE.InstancedMesh(geo, mat, count);
  inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

  const items = ornamentAnchors.map((pos, idx) => ({
    pos: pos.clone(),
    baseScale: 0.65 + (idx % 5) * 0.18,
    phase: idx * 0.83,
    colorIdx: idx % 4,
    curScale: 0.0001
  }));

  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();

  function setPalette(particleHexes) {
    for (let i = 0; i < count; i++) {
      const hex = i % 3 === 0 ? 0xfff2c6 : particleHexes[items[i].colorIdx % particleHexes.length];
      tmpColor.setHex(hex);
      inst.setColorAt(i, tmpColor);
    }
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    mat.emissive.setHex(particleHexes[0] || 0xffd580);
  }

  function update(dt, elapsed, visibleFactor, growProgress, waveY) {
    const lerp = 1 - Math.exp(-6.5 * dt);
    let anyVisible = false;

    for (let i = 0; i < count; i++) {
      const it = items[i];
      const hNorm = Math.max(0, Math.min(1, it.pos.y / 4.6));
      const grown = growProgress > hNorm * 0.82 ? 1 : 0;
      const waveDist = Math.abs(it.pos.y - waveY);
      const waveBoost = waveY >= 0 && waveDist < 0.75 ? (1 - waveDist / 0.75) * 0.55 : 0;

      const targetS = visibleFactor > 0.05 && grown
        ? it.baseScale * visibleFactor * (1 + Math.sin(elapsed * 2.4 + it.phase) * 0.12 + waveBoost)
        : 0.0001;

      it.curScale += (targetS - it.curScale) * lerp;
      if (it.curScale > 0.005) anyVisible = true;

      dummy.position.set(
        it.pos.x,
        it.pos.y + Math.sin(elapsed * 1.8 + it.phase) * 0.032 + waveBoost * 0.08,
        it.pos.z
      );
      dummy.scale.setScalar(it.curScale);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }

    inst.visible = anyVisible;
    if (anyVisible) inst.instanceMatrix.needsUpdate = true;
  }

  return { inst, setPalette, update };
}

/**
 * 420 Soft 3D Lens-Bokeh Drifting Snowflakes
 */
export function createBokehSnowfall(count = 420) {
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const speeds = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 1.4 + Math.random() * 7.2;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = Math.random() * 8.2 - 0.5;
    positions[i * 3 + 2] = Math.sin(angle) * radius;
    sizes[i] = 0.55 + Math.pow(Math.random(), 2.4) * 1.45; // Delicate fine snow with subtle bokeh depth
    phases[i] = Math.random() * Math.PI * 2;
    speeds[i] = 0.22 + Math.random() * 0.42;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uColor: { value: new THREE.Color(0xe6f4ff) },
      uOpacity: { value: 0.72 }
    },
    vertexShader: `
      attribute float aSize;
      attribute float aPhase;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vAlpha;

      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        vAlpha = 0.55 + 0.45 * sin(uTime * 1.4 + aPhase);
        gl_PointSize = aSize * uPixelRatio * (62.0 / max(-mv.z, 1.0));
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vAlpha;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;
        // Creamy cinematic lens bokeh disc with delicate soft ring rim
        float soft = smoothstep(0.5, 0.14, d);
        float rim = smoothstep(0.46, 0.34, d) * smoothstep(0.18, 0.34, d) * 0.28;
        gl_FragColor = vec4(uColor, (soft * 0.55 + rim) * vAlpha * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const points = new THREE.Points(geo, mat);

  function update(dt, elapsed, opacityTarget) {
    mat.uniforms.uTime.value = elapsed;
    mat.uniforms.uOpacity.value += (opacityTarget - mat.uniforms.uOpacity.value) * Math.min(1, dt * 4);
    const pos = geo.getAttribute('position');
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      let y = positions[i3 + 1] - speeds[i] * dt;
      if (y < -0.5) y = 7.6;
      positions[i3 + 1] = y;
      positions[i3] += Math.sin(elapsed * 0.7 + phases[i]) * 0.08 * dt;
      positions[i3 + 2] += Math.cos(elapsed * 0.6 + phases[i]) * 0.08 * dt;
    }
    pos.needsUpdate = true;
  }

  return { points, mat, update };
}

/**
 * Shimmering Starlight Floor Mirror Halo (Custom GLSL Concentric Aurora Reflection Pool)
 */
export function createFloorAuroraHalo() {
  const geo = new THREE.PlaneGeometry(8.8, 8.8);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(0xff2a85) },
      uColorB: { value: new THREE.Color(0x00f0ff) },
      uIntensity: { value: 1.0 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uIntensity;
      varying vec2 vUv;

      void main() {
        float r = length(vUv);
        if (r > 1.0) discard;

        float angle = atan(vUv.y, vUv.x);
        // Soft shimmering reflection pool (refined contrast)
        float pool = pow(max(0.0, 1.0 - r), 2.8) * 0.24;
        // Delicate animated concentric celestial rings
        float ring1 = smoothstep(0.012, 0.0, abs(r - 0.50)) * 0.42;
        float ring2 = smoothstep(0.009, 0.0, abs(r - 0.30)) * 0.34;
        float ring3 = smoothstep(0.008, 0.0, abs(r - 0.72)) * 0.18;
        // Subtle sweeping aurora ripple radiating outward
        float ripple = smoothstep(0.05, 0.0, abs(fract(r * 2.2 - uTime * 0.14) - 0.5)) * (1.0 - r) * 0.14;
        // Starlight shimmer variation around rings
        float shimmer = 0.78 + 0.22 * sin(angle * 8.0 + uTime * 1.4);

        vec3 col = mix(uColorB, uColorA, 0.5 + 0.5 * sin(angle * 2.0 - uTime * 0.5 + r * 3.0));
        float alpha = (pool + (ring1 + ring2 + ring3) * shimmer + ripple) * uIntensity;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.85));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -0.06;
  return { mesh, mat };
}
