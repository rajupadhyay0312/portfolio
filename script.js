(function initSatellite3D() {
  const canvas = document.getElementById('satelliteCanvas');
  if (!canvas || typeof THREE === 'undefined') return;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function getSize() {
    return canvas.getBoundingClientRect().width || 280;
  }
  let size = getSize();
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(size, size, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  // Re-check size next frame in case layout wasn't ready on init
  requestAnimationFrame(() => {
    const s = getSize();
    if (s && s !== size) {
      size = s;
      renderer.setSize(size, size, false);
    }
  });

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0.6, 6.2);
  camera.lookAt(0, 0, 0);

  function lineColor() {
    const light = document.documentElement.getAttribute('data-theme') === 'light';
    return light ? 0x46464c : 0x9a9a9f;
  }

  const satellite = new THREE.Group();

  function wire(geo, color) {
    const edges = new THREE.EdgesGeometry(geo);
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.85 });
    return new THREE.LineSegments(edges, mat);
  }

  const col = lineColor();

  // Body
  const body = wire(new THREE.BoxGeometry(1.1, 1.1, 1.6), col);
  satellite.add(body);

  // Antenna dish (cone-ish)
  const dish = wire(new THREE.ConeGeometry(0.5, 0.35, 16, 1, true), col);
  dish.rotation.x = Math.PI;
  dish.position.set(0, 0, 1.15);
  satellite.add(dish);

  // Antenna mast
  const mast = wire(new THREE.CylinderGeometry(0.03, 0.03, 0.6, 6), col);
  mast.rotation.x = Math.PI / 2;
  mast.position.set(0, 0, 0.65);
  satellite.add(mast);

  // Solar panels (left + right), each a thin wireframe panel with grid lines
  function makePanel(x) {
    const group = new THREE.Group();
    const panel = wire(new THREE.BoxGeometry(1.8, 0.06, 0.85), col);
    group.add(panel);
    // grid lines across the panel for solar-cell look
    const gridMat = new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.35 });
    const gridPts = [];
    for (let i = -2; i <= 2; i++) {
      gridPts.push(new THREE.Vector3(i * 0.36, 0.04, -0.42), new THREE.Vector3(i * 0.36, 0.04, 0.42));
    }
    const gridGeo = new THREE.BufferGeometry().setFromPoints(gridPts);
    group.add(new THREE.LineSegments(gridGeo, gridMat));
    group.position.set(x, 0, 0);
    return group;
  }
  const panelL = makePanel(-1.5);
  const panelR = makePanel(1.5);
  satellite.add(panelL, panelR);

  // Connecting struts from body to panels
  const strutGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-0.55, 0, 0), new THREE.Vector3(-0.7, 0, 0),
    new THREE.Vector3(0.55, 0, 0), new THREE.Vector3(0.7, 0, 0),
  ]);
  const strutMat = new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.85 });
  satellite.add(new THREE.LineSegments(strutGeo, strutMat));

  satellite.rotation.set(0.35, 0.6, 0.1);
  scene.add(satellite);

  function updateColor() {
    const c = lineColor();
    satellite.traverse(obj => {
      if (obj.material && obj.material.color) {
        obj.material.color.setHex(c);
      }
    });
  }

  // Watch for theme toggle to recolor the wireframe
  const themeObserver = new MutationObserver(updateColor);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  let frame = 0;
  function animate() {
    if (!prefersReduced) {
      frame += 0.0035;
      satellite.rotation.y = 0.6 + Math.sin(frame * 0.6) * 0.15 + frame * 0.35;
      satellite.rotation.x = 0.35 + Math.sin(frame * 0.4) * 0.08;
      satellite.position.y = Math.sin(frame * 0.9) * 0.12;
    }
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();

  window.addEventListener('resize', () => {
    size = getSize();
    renderer.setSize(size, size, false);
  });
})();
(function initSkillsDice() {
  const canvas = document.getElementById('skillsDiceCanvas');
  const stage = canvas ? canvas.parentElement : null;
  if (!canvas || !stage || typeof THREE === 'undefined' || typeof CANNON === 'undefined') return;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Hand-drawn face icons (no external images = always renders, no
  // network/CORS dependency, and every cube is visually distinct) ----
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function labelCircle(ctx, text, bg, fontSize) {
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(128, 128, 84, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${fontSize || 56}px 'Space Grotesk', sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 132);
  }
  function dbCylinder(ctx, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(128, 86, 56, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(72, 86, 112, 80);
    ctx.beginPath(); ctx.ellipse(128, 166, 56, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(128, 112, 56, 20, 0, Math.PI * 0.02, Math.PI * 0.98); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(128, 140, 56, 20, 0, Math.PI * 0.02, Math.PI * 0.98); ctx.stroke();
  }

  function drawJava(ctx) {

    // Cup
    ctx.fillStyle = '#E76F00';
    roundRect(ctx, 84, 108, 88, 64, 10);
    ctx.fill();

    // Handle
    ctx.strokeStyle = '#E76F00';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(178, 140, 22, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();

    // Plate
    ctx.fillStyle = '#5382A1';
    roundRect(ctx, 76, 176, 104, 12, 6);
    ctx.fill();

    // Steam
    ctx.strokeStyle = '#E76F00';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';

    [104, 128, 152].forEach((x, i) => {
      ctx.beginPath();
      ctx.moveTo(x, 100);
      ctx.quadraticCurveTo(
        x - 10 - (i % 2) * 4,
        78,
        x + 4,
        60
      );
      ctx.stroke();
    });

    // JAVA text
    ctx.fillStyle = '#5382A1';
    ctx.font = "800 26px 'Space Grotesk', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('JAVA', 128, 215);
  }
  function drawSQL(ctx) { dbCylinder(ctx, '#4479A1'); }
  function drawJS(ctx) {
    ctx.fillStyle = '#F0DB4F';
    roundRect(ctx, 40, 40, 176, 176, 18); ctx.fill();
    ctx.fillStyle = '#1B1B1B';
    ctx.font = "800 84px 'Space Grotesk', sans-serif";
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('JS', 128, 134);
  }
  function drawPython(ctx) {
    ctx.fillStyle = '#3776AB';
    roundRect(ctx, 56, 48, 116, 96, 30); ctx.fill();
    ctx.fillStyle = '#FFD43B';
    roundRect(ctx, 84, 112, 116, 96, 30); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(92, 76, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2B2B2B';
    ctx.beginPath(); ctx.arc(164, 148, 8, 0, Math.PI * 2); ctx.fill();
  }
  function drawCpp(ctx) {
    ctx.strokeStyle = '#00599C'; ctx.lineWidth = 10; ctx.lineJoin = 'round';
    const cx = 128, cy = 128, r = 80;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 3 * i - Math.PI / 2;
      const px = cx + r * Math.cos(a), py = cy + r * Math.sin(a);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.stroke();
    ctx.fillStyle = '#00599C';
    ctx.font = "800 56px 'Space Grotesk', sans-serif";
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('C++', 128, 133);
  }
  function drawSpring(ctx) {
    ctx.fillStyle = '#6DB33F';
    ctx.beginPath(); ctx.arc(128, 128, 84, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(170, 86);
    ctx.quadraticCurveTo(66, 68, 86, 170);
    ctx.quadraticCurveTo(184, 192, 170, 86);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(150, 106); ctx.lineTo(108, 150); ctx.stroke();
  }
  function drawHibernate(ctx) { labelCircle(ctx, 'H', '#59666C', 92); }
  function drawRestApi(ctx) {
    ctx.fillStyle = '#E8654A';
    ctx.beginPath(); ctx.arc(128, 128, 84, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = "800 64px 'Space Grotesk', sans-serif";
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('{ }', 128, 133);
  }
  function drawJPA(ctx) { labelCircle(ctx, 'JPA', '#59B259', 46); }
  function drawMySQL(ctx) {
    dbCylinder(ctx, '#00758F');
    ctx.fillStyle = '#E0E0E0';
    ctx.beginPath();
    ctx.moveTo(150, 70); ctx.quadraticCurveTo(166, 52, 182, 58); ctx.quadraticCurveTo(168, 66, 160, 80);
    ctx.closePath(); ctx.fill();
  }
  function drawPostgres(ctx) {
    dbCylinder(ctx, '#336791');
    ctx.strokeStyle = '#CFE0EC'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(176, 70);
    ctx.quadraticCurveTo(200, 76, 196, 98);
    ctx.quadraticCurveTo(192, 112, 176, 108);
    ctx.stroke();
  }
  function drawGit(ctx) {
    ctx.strokeStyle = '#F05033'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(80, 176); ctx.lineTo(80, 80); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(80, 128); ctx.lineTo(172, 128); ctx.stroke();
    ctx.fillStyle = '#F05033';
    [[80, 80], [80, 176], [172, 128]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill();
    });
  }
  function drawGitHub(ctx) { labelCircle(ctx, '</>', '#181717', 50); }
  function drawPostman(ctx) {
    ctx.fillStyle = '#FF6C37';
    ctx.beginPath(); ctx.arc(128, 128, 84, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(86, 154); ctx.lineTo(184, 104); ctx.lineTo(140, 96); ctx.lineTo(150, 140);
    ctx.closePath(); ctx.fill();
  }
  function drawDocker(ctx) {
    ctx.fillStyle = '#2496ED';
    [[76, 118], [110, 118], [144, 118], [93, 86], [127, 86]].forEach(([x, y]) => {
      roundRect(ctx, x, y, 30, 30, 4); ctx.fill();
    });
    ctx.beginPath();
    ctx.moveTo(56, 158);
    ctx.quadraticCurveTo(128, 194, 200, 158);
    ctx.lineTo(200, 174);
    ctx.quadraticCurveTo(128, 206, 56, 174);
    ctx.closePath(); ctx.fill();
  }
  function drawIntelliJ(ctx) {
    ctx.save();
    roundRect(ctx, 52, 52, 152, 152, 18); ctx.clip();
    ctx.fillStyle = '#000000'; ctx.fillRect(52, 52, 152, 152);
    ctx.fillStyle = '#F97A12'; ctx.fillRect(52, 52, 152, 50);
    ctx.fillStyle = '#FE2857'; ctx.fillRect(52, 102, 152, 50);
    ctx.fillStyle = '#087CFA'; ctx.fillRect(52, 152, 152, 52);
    ctx.restore();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = "800 58px 'Space Grotesk', sans-serif";
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('IJ', 128, 133);
  }
  function drawOOP(ctx) {
    ctx.fillStyle = '#9B5DE5'; roundRect(ctx, 58, 92, 72, 72, 12); ctx.fill();
    ctx.fillStyle = '#7A3FC0'; roundRect(ctx, 102, 68, 72, 72, 12); ctx.fill();
    ctx.fillStyle = '#C9A6F2'; roundRect(ctx, 88, 122, 72, 72, 12); ctx.fill();
  }
  function drawSystemDesign(ctx) {
    ctx.strokeStyle = '#3D7BD9'; ctx.lineWidth = 6;
    const pts = [[70, 128], [128, 76], [128, 180], [186, 128]];
    ctx.beginPath(); ctx.moveTo(70, 128); ctx.lineTo(128, 76); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(70, 128); ctx.lineTo(128, 180); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(128, 76); ctx.lineTo(186, 128); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(128, 180); ctx.lineTo(186, 128); ctx.stroke();
    ctx.fillStyle = '#3D7BD9';
    pts.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill(); });
  }

  const skillIcons = [
    { name: 'Java', draw: drawJava },
    { name: 'SQL', draw: drawSQL },
    { name: 'JavaScript', draw: drawJS },
    { name: 'Python', draw: drawPython },
    { name: 'C++', draw: drawCpp },
    { name: 'Spring Boot', draw: drawSpring },
    { name: 'Hibernate', draw: drawHibernate },
    { name: 'REST API', draw: drawRestApi },
    { name: 'Spring Data JPA', draw: drawJPA },
    { name: 'MySQL', draw: drawMySQL },
    { name: 'PostgreSQL', draw: drawPostgres },
    { name: 'Git', draw: drawGit },
    { name: 'GitHub', draw: drawGitHub },
    { name: 'Postman', draw: drawPostman },
    { name: 'Docker', draw: drawDocker },
    { name: 'IntelliJ', draw: drawIntelliJ },
    { name: 'OOP', draw: drawOOP },
    // { name: 'System Design', draw: drawSystemDesign },
  ];

  // Per-face brightness, mapped to THREE.BoxGeometry's material order
  // [+X, -X, +Y(top), -Y(bottom), +Z, -Z]. This bakes a lighting gradient
  // directly into the texture so the cube reads as solid/3D from any angle.
  const FACE_SHADE = [0.88, 0.88, 1.0, 0.7, 0.95, 0.82];

  let started = false;
  let renderer, scene, camera, world;
  let diceMeshes = [], diceBodies = [];
  let width, height;

  function makeFaceTexture(cfg, shade) {
    const cnv = document.createElement('canvas');
    cnv.width = 256; cnv.height = 256;
    const ctx = cnv.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#E6E6E6';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 250, 250);

    cfg.draw(ctx);

    if (shade < 1) {
      ctx.fillStyle = `rgba(0,0,0,${(1 - shade) * 0.55})`;
      ctx.fillRect(0, 0, 256, 256);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.fillRect(0, 0, 256, 256);
    }

    const tex = new THREE.CanvasTexture(cnv);
    tex.needsUpdate = true;
    return tex;
  }

  function buildDie(cfg) {
    const materials = FACE_SHADE.map(shade =>
      new THREE.MeshStandardMaterial({ map: makeFaceTexture(cfg, shade), roughness: 0.45, metalness: 0.06 })
    );
    const size = 1.35;
    const geo = new THREE.BoxGeometry(size, size, size);
    const mesh = new THREE.Mesh(geo, materials);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function init() {
    if (started) return;
    started = true;

    width = stage.clientWidth;
    height = stage.clientHeight;

    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 7, 9);
    camera.lookAt(0, 0, 0);

    // Lower ambient + a directional key light + a soft hemisphere fill
    // gives each face a clear light/dark gradient -> reads as solid 3D
    // instead of flat painted squares.
    const ambient = new THREE.AmbientLight(0xffffff, 0.35);
    scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.05);
    dirLight.position.set(4, 10, 6);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    scene.add(dirLight);
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
    fillLight.position.set(-6, 3, -4);
    scene.add(fillLight);
    const hemi = new THREE.HemisphereLight(0xffffff, 0x404050, 0.4);
    scene.add(hemi);

    world = new CANNON.World();
    world.gravity.set(0, -9.82, 0);
    world.broadphase = new CANNON.NaiveBroadphase();
    world.solver.iterations = 10;

    const groundMat = new CANNON.Material('ground');
    const diceMat = new CANNON.Material('dice');
    const contactMat = new CANNON.ContactMaterial(groundMat, diceMat, { friction: 0.4, restitution: 0.35 });
    world.addContactMaterial(contactMat);

    const groundBody = new CANNON.Body({ mass: 0, material: groundMat });
    groundBody.addShape(new CANNON.Plane());
    groundBody.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI / 2);
    groundBody.position.set(0, -2, 0);

    world.addBody(groundBody);

    const wallLimit = 5.5;
    const depthLimit = 3.2;
    function addWall(position, eulerX, eulerY, eulerZ) {
      const wallBody = new CANNON.Body({ mass: 0, material: groundMat });
      wallBody.addShape(new CANNON.Plane());
      wallBody.quaternion.setFromEuler(eulerX, eulerY, eulerZ);
      wallBody.position.set(position[0], position[1], position[2]);
      world.addBody(wallBody);
    }
    addWall([-wallLimit, 0, 0], 0, Math.PI / 2, 0);
    addWall([wallLimit, 0, 0], 0, -Math.PI / 2, 0);
    addWall([0, 0, -depthLimit], 0, 0, 0);
    addWall([0, 0, depthLimit], 0, Math.PI, 0);

    const ground3D = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 20),
      new THREE.ShadowMaterial({ opacity: 0.22 })
    );
    ground3D.rotation.x = -Math.PI / 2;
    ground3D.position.y = -1.2;
    ground3D.receiveShadow = true;
    scene.add(ground3D);

    // One cube per skill, each with its own hand-drawn icon -- no two
    // cubes share the same face art, so nothing looks like a duplicate.
    skillIcons.forEach((cfg, i) => {
      const mesh = buildDie(cfg);
      scene.add(mesh);
      diceMeshes.push(mesh);

      const halfExt = 0.425;
      const body = new CANNON.Body({
        mass: 1,
        shape: new CANNON.Box(new CANNON.Vec3(halfExt, halfExt, halfExt)),
        material: diceMat,
        linearDamping: 0.25,
        angularDamping: 0.3,
      });
      const col = i % 6;
      const row = Math.floor(i / 6);
      body.position.set(
        (col - 2.5) * 0.9,
        4 + row * 1.2,
        (Math.random() - 0.5) * 0.5
      );
      body.quaternion.setFromEuler(
        Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI
      );
      body.angularVelocity.set(
        (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4
      );
      world.addBody(body);
      diceBodies.push(body);
    });

    // ---- Hover/move interaction: dice jump around near the cursor ----
    const raycaster = new THREE.Raycaster();
    const mouseNDC = new THREE.Vector2(-99, -99);
    const hoverPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1.5); // ~ resting height
    const hoverPoint = new THREE.Vector3();
    const lastJump = new Array(diceMeshes.length).fill(0);
    const JUMP_COOLDOWN = 420;  // ms per-die, so a die can jump again as cursor revisits
    const JUMP_RADIUS = 1.7;    // world units around the cursor that get nudged
    let mouseActive = false;
    let mouseActiveTimer = null;

    function setHover(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      mouseNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouseNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      mouseActive = true;
      clearTimeout(mouseActiveTimer);
      mouseActiveTimer = setTimeout(() => { mouseActive = false; }, 220);
    }
    function onPointerMove(e) { setHover(e.clientX, e.clientY); }
    function onPointerLeave() { mouseActive = false; mouseNDC.set(-99, -99); }

    canvas.addEventListener('mousemove', onPointerMove);
    canvas.addEventListener('mouseleave', onPointerLeave);
    canvas.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches[0]) setHover(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    canvas.addEventListener('touchend', onPointerLeave);

    function triggerNearbyJumps() {
      if (!mouseActive || prefersReduced) return;
      raycaster.setFromCamera(mouseNDC, camera);
      if (!raycaster.ray.intersectPlane(hoverPlane, hoverPoint)) return;
      const now = performance.now();
      for (let i = 0; i < diceBodies.length; i++) {
        const body = diceBodies[i];
        const dx = body.position.x - hoverPoint.x;
        const dz = body.position.z - hoverPoint.z;
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < JUMP_RADIUS && now - lastJump[i] > JUMP_COOLDOWN) {
          lastJump[i] = now;
          const strength = 1 - dist / JUMP_RADIUS;
          body.velocity.set(
            (Math.random() - 0.5) * 3.2,
            (3.4 + Math.random() * 2.4) * (0.55 + strength * 0.7),
            (Math.random() - 0.5) * 3.2
          );
          body.angularVelocity.set(
            (Math.random() - 0.5) * 9,
            (Math.random() - 0.5) * 9,
            (Math.random() - 0.5) * 9
          );
        }
      }
    }

    let frameCount = 0;
    function animate() {
      frameCount++;
      if (!prefersReduced) {
        world.step(1 / 60);
        // diceBodies.forEach(body => {
        //   body.applyForce(
        //     new CANNON.Vec3(
        //       -body.position.x * 2,
        //       0,
        //       -body.position.z * 2
        //     ),
        //     body.position
        //   );
        // });
        triggerNearbyJumps();
      } else if (frameCount === 1) {
        for (let i = 0; i < 30; i++) world.step(1 / 60);
      }
      for (let i = 0; i < diceMeshes.length; i++) {
        diceMeshes[i].position.copy(diceBodies[i].position);
        diceMeshes[i].quaternion.copy(diceBodies[i].quaternion);
      }
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }
    animate();

    window.addEventListener('resize', () => {
      const w = stage.clientWidth, h = stage.clientHeight;
      if (w === 0 || h === 0) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    });
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        init();
        io.disconnect();
      }
    });
  }, { threshold: 0.2 });
  io.observe(stage);
})();
const themeToggle = document.getElementById('themeToggle');
const iconSun = document.getElementById('iconSun');
const iconMoon = document.getElementById('iconMoon');
const root = document.documentElement;

function setTheme(theme) {
  if (theme === 'light') {
    root.setAttribute('data-theme', 'light');
    iconSun.style.display = 'none';
    iconMoon.style.display = '';
    themeToggle.setAttribute('aria-pressed', 'true');
  } else {
    root.removeAttribute('data-theme');
    iconSun.style.display = '';
    iconMoon.style.display = 'none';
    themeToggle.setAttribute('aria-pressed', 'false');
  }
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const isLight = root.getAttribute('data-theme') === 'light';
    setTheme(isLight ? 'dark' : 'light');
  });
}

// Hamburger mobile menu
const hamburgerToggle = document.getElementById('hamburgerToggle');
const mobileMenu = document.getElementById('mobileMenu');
if (hamburgerToggle && mobileMenu) {
  hamburgerToggle.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburgerToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      hamburgerToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// Portrait hover tilt
(function initPortraitTilt() {
  const wrap = document.querySelector('.portrait-wrap');
  const frame = document.querySelector('.portrait-frame');
  if (!wrap || !frame) return;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasHover = window.matchMedia('(hover: hover)').matches;
  if (prefersReduced || !hasHover) return;

  const maxTilt = 10; // degrees

  wrap.addEventListener('mousemove', (e) => {
    const rect = wrap.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;  // 0 to 1
    const y = (e.clientY - rect.top) / rect.height;  // 0 to 1
    const rotateY = (x - 0.5) * 2 * maxTilt;
    const rotateX = (0.5 - y) * 2 * maxTilt;
    frame.classList.add('tilting');
    frame.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
  });

  wrap.addEventListener('mouseleave', () => {
    frame.classList.remove('tilting');
    frame.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
  });
})();

// Project card expand/collapse
document.querySelectorAll('[data-project]').forEach(card => {
  function toggleCard(e) {
    if (e.target.closest('a')) return; // don't toggle when clicking Live Demo / GitHub links
    card.classList.toggle('expanded');
  }
  card.addEventListener('click', toggleCard);
});