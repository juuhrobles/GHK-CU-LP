/**
 * GHK-CU — Experiência Imersiva 3D
 * Three.js: gota, molécula, líquido sensorial
 */
(function () {
  'use strict';

  if (typeof THREE === 'undefined') return;

  const isMobile = window.innerWidth < 768 || 'ontouchstart' in window;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const COLORS = {
    nevoa: 0x88C6E9,
    nevoaLight: 0xA8D8F0,
    nevoaDark: 0x6BB5DB,
    ghk: 0x5C8FB4,
    gold: 0xC9A962,
    terracota: 0x86431E
  };

  /* ── Shared helpers ── */
  function createRenderer(container, opts = {}) {
    const { alpha = true, antialias = true } = opts;
    const renderer = new THREE.WebGLRenderer({ alpha, antialias, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);
    return renderer;
  }

  function gelMaterial(color = COLORS.nevoa) {
    return new THREE.MeshPhysicalMaterial({
      color,
      metalness: 0.05,
      roughness: 0.15,
      transmission: 0.6,
      thickness: 1.2,
      ior: 1.4,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
      envMapIntensity: 0.8,
      transparent: true,
      opacity: 0.92
    });
  }

  function addLights(scene, intensity = 1) {
    const ambient = new THREE.AmbientLight(0xffffff, 0.6 * intensity);
    const key = new THREE.DirectionalLight(0xffffff, 1.2 * intensity);
    key.position.set(5, 8, 6);
    const fill = new THREE.DirectionalLight(COLORS.nevoaLight, 0.5 * intensity);
    fill.position.set(-4, 2, -3);
    const rim = new THREE.PointLight(COLORS.gold, 0.4 * intensity, 20);
    rim.position.set(2, 4, -2);
    scene.add(ambient, key, fill, rim);
    return { key, fill, rim };
  }

  /* ── HERO: Gota 3D + frasco abstrato ── */
  function initHero3D() {
    const container = document.getElementById('hero-3d');
    if (!container || prefersReduced) return null;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(0, 0.2, 4.5);

    const renderer = createRenderer(container);
    const lights = addLights(scene);

    const group = new THREE.Group();
    scene.add(group);

    // Gota principal — icosaedro deformado
    const dropGeo = new THREE.IcosahedronGeometry(1, isMobile ? 3 : 5);
    const pos = dropGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const stretch = 1 + y * 0.55;
      const pinch = 1 - Math.abs(y) * 0.15;
      pos.setXYZ(i, x * pinch * 0.7, y * stretch * 1.1, z * pinch * 0.7);
    }
    dropGeo.computeVertexNormals();

    const drop = new THREE.Mesh(dropGeo, gelMaterial());
    drop.position.set(0.3, -0.1, 0);
    group.add(drop);

    // Gota pendente (trail)
    const trailGeo = new THREE.SphereGeometry(0.18, 16, 16);
    const trail = new THREE.Mesh(trailGeo, gelMaterial(COLORS.nevoaLight));
    trail.position.set(0.55, 1.1, 0.1);
    trail.scale.set(0.6, 1.4, 0.6);
    group.add(trail);

    // Frasco abstrato (vidro)
    const bottleGeo = new THREE.CylinderGeometry(0.35, 0.4, 1.6, 32, 1, true);
    const bottleMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0,
      roughness: 0.05,
      transmission: 0.95,
      thickness: 0.3,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide
    });
    const bottle = new THREE.Mesh(bottleGeo, bottleMat);
    bottle.position.set(0.8, 0.5, -0.5);
    group.add(bottle);

    // Anel dourado
    const ringGeo = new THREE.TorusGeometry(0.32, 0.025, 8, 32);
    const ringMat = new THREE.MeshStandardMaterial({
      color: COLORS.gold,
      metalness: 0.9,
      roughness: 0.2
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(0.8, 1.25, -0.5);
    ring.rotation.x = Math.PI / 2;
    group.add(ring);

    // Conta-gotas
    const dropperGeo = new THREE.CylinderGeometry(0.04, 0.06, 0.5, 12);
    const dropperMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    const dropper = new THREE.Mesh(dropperGeo, dropperMat);
    dropper.position.set(0.8, 1.7, -0.5);
    group.add(dropper);

    // Partículas de luz
    const particleCount = isMobile ? 30 : 60;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 4;
      positions[i + 1] = (Math.random() - 0.5) * 4;
      positions[i + 2] = (Math.random() - 0.5) * 2;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: COLORS.nevoaLight,
      size: 0.03,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    let mouseX = 0, mouseY = 0;
    let scrollRot = 0;

    function onMouseMove(e) {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    }

    if (!isMobile) {
      window.addEventListener('mousemove', onMouseMove, { passive: true });
    }

    window.addEventListener('scroll', () => {
      scrollRot = window.scrollY * 0.0008;
    }, { passive: true });

    let time = 0;
    let animId;

    function animate() {
      animId = requestAnimationFrame(animate);
      time += 0.008;

      drop.rotation.y = time * 0.3 + mouseX * 0.3;
      drop.rotation.x = Math.sin(time) * 0.08 + mouseY * 0.15;
      drop.position.y = -0.1 + Math.sin(time * 1.2) * 0.06;

      trail.position.y = 1.1 + Math.sin(time * 2) * 0.04;
      trail.scale.y = 1.4 + Math.sin(time * 1.5) * 0.1;

      group.rotation.y = mouseX * 0.2 + scrollRot;
      group.rotation.x = mouseY * 0.08;

      particles.rotation.y = time * 0.1;

      lights.rim.intensity = 0.4 + Math.sin(time * 2) * 0.15;

      renderer.render(scene, camera);
    }

    function resize() {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    window.addEventListener('resize', resize);
    animate();

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        cancelAnimationFrame(animId);
      } else {
        animate();
      }
    }, { threshold: 0 });
    observer.observe(container);

    return { scene, renderer, animate, animId };
  }

  /* ── MOLÉCULA 3D ── */
  function initMolecule3D() {
    const container = document.getElementById('molecule-3d');
    if (!container || prefersReduced) return null;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 50);
    camera.position.z = 5;

    const renderer = createRenderer(container);
    addLights(scene, 0.8);

    const molGroup = new THREE.Group();
    scene.add(molGroup);

    const atomPositions = [
      [0, 0.8, 0], [-0.7, -0.2, 0.3], [0.7, -0.2, -0.3],
      [-0.4, -0.9, 0.2], [0.4, -0.9, -0.2], [0, -0.5, 0.6]
    ];
    const bonds = [[0,1],[0,2],[0,5],[1,3],[2,4],[1,2],[3,4]];

    const atomGeo = new THREE.SphereGeometry(0.18, 16, 16);
    const atomMat = new THREE.MeshPhysicalMaterial({
      color: COLORS.terracota,
      metalness: 0.3,
      roughness: 0.4,
      transparent: true,
      opacity: 0.7
    });
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: COLORS.gold,
      metalness: 0.6,
      roughness: 0.3,
      transparent: true,
      opacity: 0.5
    });

    atomPositions.forEach((pos, i) => {
      const atom = new THREE.Mesh(atomGeo, i % 2 === 0 ? atomMat : goldMat);
      atom.position.set(...pos);
      molGroup.add(atom);
    });

    const bondMat = new THREE.MeshBasicMaterial({
      color: COLORS.terracota,
      transparent: true,
      opacity: 0.25
    });

    bonds.forEach(([a, b]) => {
      const start = new THREE.Vector3(...atomPositions[a]);
      const end = new THREE.Vector3(...atomPositions[b]);
      const dir = new THREE.Vector3().subVectors(end, start);
      const len = dir.length();
      const bondGeo = new THREE.CylinderGeometry(0.015, 0.015, len, 6);
      const bond = new THREE.Mesh(bondGeo, bondMat);
      bond.position.copy(start).add(end).multiplyScalar(0.5);
      bond.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      molGroup.add(bond);
    });

    // Anel orbital
    const orbitGeo = new THREE.TorusGeometry(1.4, 0.008, 8, 64);
    const orbitMat = new THREE.MeshBasicMaterial({
      color: COLORS.gold,
      transparent: true,
      opacity: 0.2
    });
    const orbit = new THREE.Mesh(orbitGeo, orbitMat);
    orbit.rotation.x = Math.PI / 3;
    molGroup.add(orbit);

    let time = 0;
    let animId;

    function animate() {
      animId = requestAnimationFrame(animate);
      time += 0.006;
      molGroup.rotation.y = time;
      molGroup.rotation.x = Math.sin(time * 0.5) * 0.2;
      orbit.rotation.z = time * 0.5;
      renderer.render(scene, camera);
    }

    function resize() {
      const size = Math.min(container.clientWidth, container.clientHeight);
      renderer.setSize(size, size);
      camera.aspect = 1;
      camera.updateProjectionMatrix();
    }

    resize();
    window.addEventListener('resize', resize);
    animate();

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) cancelAnimationFrame(animId);
      else animate();
    }, { threshold: 0.1 });
    observer.observe(container);

    return { animate, animId };
  }

  /* ── LIQUID SHADER (Sensorial + Success) ── */
  function createLiquidShader() {
    return {
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: new THREE.Vector2(1, 1) },
        uScroll: { value: 0 },
        uColor1: { value: new THREE.Color(COLORS.nevoa) },
        uColor2: { value: new THREE.Color(COLORS.nevoaDark) },
        uColor3: { value: new THREE.Color(COLORS.nevoaLight) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec2 uResolution;
        uniform float uScroll;
        uniform vec3 uColor1, uColor2, uColor3;
        varying vec2 vUv;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash(i);
          float b = hash(i + vec2(1.0, 0.0));
          float c = hash(i + vec2(0.0, 1.0));
          float d = hash(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 5; i++) {
            v += a * noise(p);
            p *= 2.0;
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec2 uv = vUv;
          vec2 p = uv * 3.0 + vec2(uTime * 0.08, uScroll * 0.5);

          float n1 = fbm(p + vec2(uTime * 0.05, 0.0));
          float n2 = fbm(p * 1.5 + vec2(0.0, uTime * 0.03));
          float wave = sin(uv.x * 8.0 + uTime * 0.5 + n1 * 3.0) * 0.04;
          wave += sin(uv.y * 6.0 - uTime * 0.3 + n2 * 2.0) * 0.03;

          float depth = n1 * 0.6 + n2 * 0.4 + wave;
          vec3 col = mix(uColor2, uColor1, depth);
          col = mix(col, uColor3, smoothstep(0.5, 0.9, depth) * 0.4);

          float highlight = pow(smoothstep(0.55, 0.75, n2), 3.0) * 0.35;
          col += vec3(highlight);

          float vignette = 1.0 - length(uv - 0.5) * 0.6;
          col *= vignette;

          gl_FragColor = vec4(col, 1.0);
        }
      `
    };
  }

  function initLiquidCanvas(canvasId, options = {}) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || prefersReduced) return null;

    const container = canvas.parentElement;
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));

    const shader = createLiquidShader();
    const material = new THREE.ShaderMaterial({
      ...shader,
      side: THREE.DoubleSide
    });

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    scene.add(mesh);

    let animId;
    let time = 0;

    function resize() {
      const w = container.clientWidth;
      const h = container.clientHeight;
      renderer.setSize(w, h);
      material.uniforms.uResolution.value.set(w, h);
    }

    function animate() {
      animId = requestAnimationFrame(animate);
      time += 0.01;
      material.uniforms.uTime.value = time;
      if (options.onScroll) {
        material.uniforms.uScroll.value = window.scrollY * 0.001;
      }
      renderer.render(scene, camera);
    }

    resize();
    window.addEventListener('resize', resize);
    animate();

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) cancelAnimationFrame(animId);
      else animate();
    }, { threshold: 0 });
    observer.observe(container);

    return { material, animate, animId };
  }

  /* ── CADASTRO: Gota 3D flutuante ── */
  function initCadastroDrop() {
    const container = document.getElementById('cadastro-drop-3d');
    if (!container || prefersReduced) return null;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 20);
    camera.position.z = 3;

    const renderer = createRenderer(container);
    addLights(scene, 0.6);

    const geo = new THREE.SphereGeometry(0.8, 32, 32);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y > 0) pos.setY(i, y * 1.3);
    }
    geo.computeVertexNormals();

    const drop = new THREE.Mesh(geo, gelMaterial());
    scene.add(drop);

    let time = 0;
    let animId;

    function animate() {
      animId = requestAnimationFrame(animate);
      time += 0.01;
      drop.rotation.y = time * 0.4;
      drop.position.y = Math.sin(time) * 0.1;
      renderer.render(scene, camera);
    }

    function resize() {
      const w = container.clientWidth;
      const h = container.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    resize();
    window.addEventListener('resize', resize);
    animate();

    return { animate, animId };
  }

  /* ── COUNTDOWN: Partículas flutuantes ── */
  function initCountdown3D() {
    const container = document.getElementById('countdown-3d');
    if (!container || prefersReduced) return null;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 50);
    camera.position.z = 5;

    const renderer = createRenderer(container, { antialias: false });
    renderer.setClearColor(0x000000, 0);

    const count = isMobile ? 20 : 40;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
      sizes[i] = Math.random() * 0.08 + 0.02;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.PointsMaterial({
      color: COLORS.nevoa,
      size: 0.06,
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const points = new THREE.Points(geo, mat);
    scene.add(points);

    let time = 0;
    let animId;

    function animate() {
      animId = requestAnimationFrame(animate);
      time += 0.005;
      points.rotation.y = time * 0.2;
      points.rotation.x = Math.sin(time) * 0.1;

      const pos = geo.attributes.position.array;
      for (let i = 0; i < count; i++) {
        pos[i * 3 + 1] += Math.sin(time + i) * 0.002;
      }
      geo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    }

    function resize() {
      const w = container.clientWidth;
      const h = container.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    resize();
    window.addEventListener('resize', resize);
    animate();

    return { animate, animId };
  }

  /* ── Init all ── */
  function init() {
    initHero3D();
    initMolecule3D();
    initLiquidCanvas('liquid-bg', { onScroll: true });
    initCadastroDrop();
    initCountdown3D();

    window.GHKImmersive = {
      initSuccessLiquid: () => initLiquidCanvas('success-liquid', { onScroll: false })
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
