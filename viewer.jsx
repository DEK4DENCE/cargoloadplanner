/* 3D viewer using Three.js.
   New API supports:
   - frames: array of { container, placements, label, offsetX } for multi-container
   - WASD/QE fly, middle-mouse pan, zoom-to-cursor
   - Smooth fly-to camera transitions
*/

const { useEffect, useRef, useState, useImperativeHandle, forwardRef } = React;

window.Viewer3D = forwardRef(function Viewer3D({
  container,           // single mode fallback
  placements = [],
  frames,              // multi mode: array of { container, placements, label, offsetX }
  hiddenIds = new Set(),
  visibleStep = null,
  showLabels = true,
  showCM = false,
  cmPoint = null,
  showGrid = true,
  onHover = () => {},
  onPick = () => {},
}, ref) {
  const hostRef = useRef(null);
  const stateRef = useRef({});

  // normalize to frames list
  const allFrames = useMemo(() => {
    if (frames && frames.length) return frames;
    return [{ container, placements, label: container && container.name, offsetX: 0 }];
  }, [frames, container, placements]);

  // init scene (once)
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(40, 1, 1, 200000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    // Lights
    const amb = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(amb);
    const key = new THREE.DirectionalLight(0xffffff, 0.85);
    key.position.set(1500, 3000, 1500);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    const d = 3000;
    key.shadow.camera.left = -d; key.shadow.camera.right = d;
    key.shadow.camera.top = d; key.shadow.camera.bottom = -d;
    key.shadow.camera.near = 1; key.shadow.camera.far = d * 6;
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xeae7df, 0.3);
    fill.position.set(-1500, 1000, -1500);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffffff, 0.2);
    rim.position.set(0, 2000, -3000);
    scene.add(rim);

    // Ground
    const groundMat = new THREE.ShadowMaterial({ opacity: 0.18 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(50000, 50000), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.1;
    ground.receiveShadow = true;
    scene.add(ground);

    const framesRoot = new THREE.Group();
    scene.add(framesRoot);

    const cmGroup = new THREE.Group();
    scene.add(cmGroup);

    stateRef.current = {
      scene, camera, renderer, host, framesRoot, cmGroup,
      raycaster: new THREE.Raycaster(),
      flyKeys: new Set(),
      frameGroups: [], // per-frame { group, container, placementGroup, labelGroup }
      target: new THREE.Vector3(),
      theta: -Math.PI * 0.35,
      phi: Math.PI * 0.32,
      radius: 1500,
      flyToTween: null,
    };

    function updateCam() {
      const s = stateRef.current;
      const sp = Math.sin(s.phi), cp = Math.cos(s.phi);
      const st = Math.sin(s.theta), ct = Math.cos(s.theta);
      s.camera.position.set(
        s.target.x + s.radius * sp * ct,
        s.target.y + s.radius * cp,
        s.target.z + s.radius * sp * st
      );
      s.camera.lookAt(s.target);
    }
    stateRef.current.updateCam = updateCam;

    let isDown = false, lastX = 0, lastY = 0, dragBtn = 0;
    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', (e) => {
      isDown = true; lastX = e.clientX; lastY = e.clientY; dragBtn = e.button;
      dom.setPointerCapture(e.pointerId);
      dom.style.cursor = (e.button === 1 || e.button === 2 || e.shiftKey) ? 'grabbing' : 'grabbing';
    });
    dom.addEventListener('pointerup', (e) => {
      isDown = false; dom.style.cursor = 'grab';
      try { dom.releasePointerCapture(e.pointerId); } catch { }
    });
    dom.style.cursor = 'grab';

    dom.addEventListener('pointermove', (e) => {
      const s = stateRef.current;
      if (isDown) {
        const dx = e.clientX - lastX, dy = e.clientY - lastY;
        lastX = e.clientX; lastY = e.clientY;
        const isPan = e.shiftKey || dragBtn === 1 || dragBtn === 2 || e.altKey;
        if (isPan) {
          const panScale = s.radius * 0.0015;
          const right = new THREE.Vector3();
          right.setFromMatrixColumn(s.camera.matrix, 0); // x axis of cam
          const upv = new THREE.Vector3();
          upv.setFromMatrixColumn(s.camera.matrix, 1);  // y axis of cam
          s.target.addScaledVector(right, -dx * panScale);
          s.target.addScaledVector(upv, dy * panScale);
        } else {
          s.theta -= dx * 0.0085;
          s.phi = Math.max(0.05, Math.min(Math.PI - 0.05, s.phi - dy * 0.0085));
        }
        updateCam();
      }
      // hover
      const rect = dom.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const my = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      s.raycaster.setFromCamera({ x: mx, y: my }, s.camera);
      const targets = [];
      for (const fg of s.frameGroups) targets.push(...fg.placementGroup.children);
      const hits = s.raycaster.intersectObjects(targets, false);
      if (hits.length) {
        const m = hits[0].object;
        if (m.userData && m.userData.placement) {
          onHover({ placement: m.userData.placement, screen: { x: e.clientX - rect.left, y: e.clientY - rect.top } });
        }
      } else {
        onHover(null);
      }
    });
    dom.addEventListener('wheel', (e) => {
      e.preventDefault();
      const s = stateRef.current;
      // zoom toward cursor: shift target toward intersection point
      const rect = dom.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const my = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      s.raycaster.setFromCamera({ x: mx, y: my }, s.camera);
      // plane at y=0 for projection
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const hit = new THREE.Vector3();
      const ok = s.raycaster.ray.intersectPlane(plane, hit);
      const factor = (1 + e.deltaY * 0.0015);
      s.radius *= factor;
      s.radius = Math.max(60, Math.min(s.radius, 80000));
      if (ok && e.deltaY < 0) {
        // zooming in -> shift target a bit toward cursor point
        s.target.lerp(hit, 0.08);
      }
      updateCam();
    }, { passive: false });
    dom.addEventListener('contextmenu', e => e.preventDefault());

    // Keyboard fly
    function onKD(e) {
      // ignore when typing in inputs
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) return;
      const k = e.key.toLowerCase();
      const s = stateRef.current;
      if (['w', 'a', 's', 'd', 'q', 'e'].includes(k)) {
        s.flyKeys.add(k);
        e.preventDefault();
      }
    }
    function onKU(e) {
      const k = e.key.toLowerCase();
      const s = stateRef.current;
      if (['w', 'a', 's', 'd', 'q', 'e'].includes(k)) s.flyKeys.delete(k);
    }
    window.addEventListener('keydown', onKD);
    window.addEventListener('keyup', onKU);

    // imperative API
    stateRef.current.setCamera = (preset, frameIdx) => {
      const s = stateRef.current;
      let centerX = 0, centerY = 0, centerZ = 0, maxDim = 1000;
      // Find center: use frame (if specified) else bounding center of all frames
      const fg = (frameIdx != null && s.frameGroups[frameIdx]) ? s.frameGroups[frameIdx] : null;
      if (fg) {
        const c = fg.container;
        centerX = fg.offsetX + c.L / 2; centerY = c.H / 2; centerZ = c.W / 2;
        maxDim = Math.max(c.L, c.W, c.H);
      } else {
        // bounding box of all frames
        let minX = Infinity, maxX = -Infinity, maxYY = 0, maxZZ = 0;
        for (const ff of s.frameGroups) {
          minX = Math.min(minX, ff.offsetX);
          maxX = Math.max(maxX, ff.offsetX + ff.container.L);
          maxYY = Math.max(maxYY, ff.container.H);
          maxZZ = Math.max(maxZZ, ff.container.W);
        }
        if (minX === Infinity) { minX = 0; maxX = 1000; maxYY = 240; maxZZ = 240; }
        centerX = (minX + maxX) / 2;
        centerY = maxYY / 2;
        centerZ = maxZZ / 2;
        maxDim = Math.max(maxX - minX, maxYY, maxZZ);
      }
      let theta = s.theta, phi = s.phi, radius = maxDim * 1.5;
      if (preset === 'iso') { theta = -Math.PI * 0.35; phi = Math.PI * 0.32; }
      else if (preset === 'top') { theta = -Math.PI / 2; phi = 0.05; }
      else if (preset === 'side') { theta = -Math.PI / 2; phi = Math.PI / 2; radius = maxDim * 1.1; }
      else if (preset === 'front') { theta = Math.PI; phi = Math.PI / 2; radius = maxDim * 1.1; }
      else if (preset === 'back') { theta = 0; phi = Math.PI / 2; radius = maxDim * 1.1; }
      // animate to it
      tweenCam(s, { theta, phi, radius, tx: centerX, ty: centerY, tz: centerZ });
    };

    function tweenCam(s, to) {
      const from = { theta: s.theta, phi: s.phi, radius: s.radius, tx: s.target.x, ty: s.target.y, tz: s.target.z };
      // normalize theta jump (shortest path)
      let dTheta = to.theta - from.theta;
      while (dTheta > Math.PI) dTheta -= Math.PI * 2;
      while (dTheta < -Math.PI) dTheta += Math.PI * 2;
      const start = performance.now();
      const dur = 600;
      s.flyToTween = (now) => {
        const t = Math.min(1, (now - start) / dur);
        const k = 1 - Math.pow(1 - t, 3); // easeOutCubic
        s.theta = from.theta + dTheta * k;
        s.phi = from.phi + (to.phi - from.phi) * k;
        s.radius = from.radius + (to.radius - from.radius) * k;
        s.target.set(
          from.tx + (to.tx - from.tx) * k,
          from.ty + (to.ty - from.ty) * k,
          from.tz + (to.tz - from.tz) * k
        );
        s.updateCam();
        if (t >= 1) s.flyToTween = null;
      };
    }

    stateRef.current.resizeFit = () => {
      const w = host.clientWidth, h = host.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    const ro = new ResizeObserver(() => stateRef.current.resizeFit());
    ro.observe(host);
    stateRef.current.resizeFit();

    // Initial camera
    stateRef.current.target.set(600, 120, 120);
    stateRef.current.radius = 2500;
    updateCam();

    // anim loop
    let raf;
    let lastT = performance.now();
    function tick() {
      raf = requestAnimationFrame(tick);
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      const s = stateRef.current;
      // fly tween
      if (s.flyToTween) s.flyToTween(now);
      // WASD fly
      if (s.flyKeys.size > 0) {
        const sp = (window.event && window.event.shiftKey) ? 3 : 1;
        const speed = 600 * dt * sp; // cm/sec
        const forward = new THREE.Vector3();
        s.camera.getWorldDirection(forward);
        const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
        const up = new THREE.Vector3(0, 1, 0);
        const move = new THREE.Vector3();
        if (s.flyKeys.has('w')) move.addScaledVector(forward, speed);
        if (s.flyKeys.has('s')) move.addScaledVector(forward, -speed);
        if (s.flyKeys.has('d')) move.addScaledVector(right, speed);
        if (s.flyKeys.has('a')) move.addScaledVector(right, -speed);
        if (s.flyKeys.has('e')) move.addScaledVector(up, speed);
        if (s.flyKeys.has('q')) move.addScaledVector(up, -speed);
        if (move.lengthSq() > 0) {
          s.target.add(move);
          s.updateCam();
        }
      }
      // animate scaling-in boxes
      for (const fg of s.frameGroups) {
        for (const m of fg.placementGroup.children) {
          if (m.userData.target !== undefined) {
            const cur = m.scale.y;
            const tgt = m.userData.target;
            const next = cur + (tgt - cur) * 0.2;
            if (Math.abs(next - tgt) < 0.005) { m.scale.y = tgt; delete m.userData.target; }
            else m.scale.y = next;
            if (m.material.opacity !== undefined) m.material.opacity = Math.min(1, next);
          }
        }
      }
      renderer.render(scene, camera);
    }
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('keydown', onKD);
      window.removeEventListener('keyup', onKU);
      try { renderer.dispose(); host.removeChild(renderer.domElement); } catch { }
    };
  }, []);

  // (Re)build frames whenever they change
  useEffect(() => {
    const s = stateRef.current;
    if (!s.framesRoot) return;
    // clear
    while (s.framesRoot.children.length) s.framesRoot.remove(s.framesRoot.children[0]);
    s.frameGroups = [];

    let cursor = 0;
    const gap = 200;
    for (const frame of allFrames) {
      const cont = frame.container;
      if (!cont) continue;
      const offsetX = frame.offsetX != null ? frame.offsetX : cursor;
      cursor = offsetX + cont.L + gap;

      const group = new THREE.Group();
      group.position.set(offsetX, 0, 0);
      s.framesRoot.add(group);

      // Container chrome
      const floorMat = new THREE.MeshStandardMaterial({ color: 0xd4d0c5, roughness: 0.85, metalness: 0.05 });
      const floor = new THREE.Mesh(new THREE.BoxGeometry(cont.L, 2, cont.W), floorMat);
      floor.position.set(cont.L / 2, -1, cont.W / 2);
      floor.receiveShadow = true; floor.castShadow = false;
      group.add(floor);

      const wallMat = new THREE.MeshStandardMaterial({
        color: 0xf3f1ea, roughness: 0.7, metalness: 0.0, transparent: true, opacity: 0.16, side: THREE.DoubleSide,
      });
      const back = new THREE.Mesh(new THREE.PlaneGeometry(cont.W, cont.H), wallMat);
      back.rotation.y = -Math.PI / 2;
      back.position.set(cont.L, cont.H / 2, cont.W / 2);
      group.add(back);
      const leftW = new THREE.Mesh(new THREE.PlaneGeometry(cont.L, cont.H), wallMat);
      leftW.rotation.x = Math.PI / 2;
      leftW.position.set(cont.L / 2, cont.H / 2, 0);
      group.add(leftW);
      const rightW = new THREE.Mesh(new THREE.PlaneGeometry(cont.L, cont.H), wallMat);
      rightW.rotation.x = -Math.PI / 2;
      rightW.position.set(cont.L / 2, cont.H / 2, cont.W);
      group.add(rightW);

      const edgesGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(cont.L, cont.H, cont.W));
      const edges = new THREE.LineSegments(edgesGeo, new THREE.LineBasicMaterial({ color: 0x2d2c28, transparent: true, opacity: 0.55 }));
      edges.position.set(cont.L / 2, cont.H / 2, cont.W / 2);
      group.add(edges);

      // Grid floor
      if (showGrid) {
        const grid = new THREE.GridHelper(Math.max(cont.L, cont.W) * 1.2, Math.round(Math.max(cont.L, cont.W) / 50), 0x9a978d, 0xc6c3b8);
        grid.material.opacity = 0.3; grid.material.transparent = true;
        grid.position.set(cont.L / 2, 0.05, cont.W / 2);
        group.add(grid);
      }

      // Frame label (sprite floating above)
      if (frame.label) {
        const sp = makeTextSprite(frame.label, { fontSize: 44, bg: 'rgba(20,20,18,0.85)', fg: '#fff', pad: 18 });
        sp.position.set(cont.L / 2, cont.H + 40, cont.W / 2);
        sp.scale.multiplyScalar(1.5);
        group.add(sp);
      }

      const placementGroup = new THREE.Group();
      group.add(placementGroup);
      const labelGroup = new THREE.Group();
      group.add(labelGroup);

      // Placements
      const fp = frame.placements || [];
      for (const p of fp) {
        const hidden = hiddenIds.has(p.itemId);
        const stepHidden = visibleStep != null && p.step > visibleStep;
        const visible = !hidden && !stepHidden;
        const geo = new THREE.BoxGeometry(p.dx, p.dz, p.dy);
        const color = new THREE.Color(p.color || '#888');
        const mat = new THREE.MeshStandardMaterial({
          color, roughness: 0.78, metalness: 0.02, transparent: true, opacity: visible ? 1 : 0,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(p.x + p.dx / 2, p.z + p.dz / 2, p.y + p.dy / 2);
        mesh.castShadow = true; mesh.receiveShadow = true;
        mesh.userData.placement = { ...p, _frameOffsetX: offsetX };
        mesh.visible = visible;
        mesh.userData.target = visible ? 1 : 0;
        mesh.scale.y = visible ? 0.01 : 1;
        placementGroup.add(mesh);

        const eg = new THREE.EdgesGeometry(geo);
        const eline = new THREE.LineSegments(eg, new THREE.LineBasicMaterial({
          color: 0x000000, transparent: true, opacity: visible ? 0.32 : 0,
        }));
        mesh.add(eline);

        if (showLabels && visible) {
          const labelText = p.sku || p.name;
          const sp = makeTextSprite(labelText, { fontSize: 36, bg: 'rgba(20,20,18,0.85)', fg: '#fff', pad: 14 });
          sp.position.set(p.x + p.dx / 2, p.z + p.dz + 6, p.y + p.dy / 2);
          labelGroup.add(sp);
        }
      }

      s.frameGroups.push({ group, container: cont, offsetX, placementGroup, labelGroup });
    }

    // Reset view if no target yet or scene seems empty
    if (s.frameGroups.length > 0 && (!s.target.x && !s.target.z)) {
      s.setCamera('iso');
    }
  }, [allFrames, hiddenIds, visibleStep, showLabels, showGrid]);

  // CoM marker
  useEffect(() => {
    const s = stateRef.current;
    if (!s.cmGroup) return;
    while (s.cmGroup.children.length) s.cmGroup.remove(s.cmGroup.children[0]);
    if (showCM && cmPoint) {
      const geo = new THREE.SphereGeometry(8, 16, 16);
      const mat = new THREE.MeshBasicMaterial({ color: 0xc2410c });
      const m = new THREE.Mesh(geo, mat);
      m.position.set(cmPoint.x, cmPoint.z, cmPoint.y);
      s.cmGroup.add(m);
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(10, 14, 32),
        new THREE.MeshBasicMaterial({ color: 0xc2410c, transparent: true, opacity: 0.6, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(cmPoint.x, 0.2, cmPoint.y);
      s.cmGroup.add(ring);
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(cmPoint.x, 0, cmPoint.y),
          new THREE.Vector3(cmPoint.x, cmPoint.z, cmPoint.y),
        ]),
        new THREE.LineBasicMaterial({ color: 0xc2410c, transparent: true, opacity: 0.5 })
      );
      s.cmGroup.add(line);
    }
  }, [showCM, cmPoint && cmPoint.x, cmPoint && cmPoint.y, cmPoint && cmPoint.z]);

  useImperativeHandle(ref, () => ({
    setCamera: (preset, frameIdx) => stateRef.current.setCamera && stateRef.current.setCamera(preset, frameIdx),
    flyToFrame: (frameIdx) => stateRef.current.setCamera && stateRef.current.setCamera('iso', frameIdx),
  }));

  return <div ref={hostRef} className="viewer-host" />;
});

function useMemo(fn, deps) { return React.useMemo(fn, deps); }

function makeTextSprite(text, { fontSize = 36, bg = 'rgba(20,20,18,0.85)', fg = '#fff', pad = 14 } = {}) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  ctx.font = `600 ${fontSize}px Geist, system-ui, sans-serif`;
  const w = Math.ceil(ctx.measureText(text).width) + pad * 2;
  const h = fontSize + pad;
  canvas.width = w; canvas.height = h;
  const c = canvas.getContext('2d');
  c.fillStyle = bg;
  roundRect(c, 0, 0, w, h, 8);
  c.fill();
  c.font = `600 ${fontSize}px Geist, system-ui, sans-serif`;
  c.fillStyle = fg;
  c.textBaseline = 'middle';
  c.fillText(text, pad, h / 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  const mat = new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true });
  const sprite = new THREE.Sprite(mat);
  const scaleY = 12;
  const scaleX = scaleY * (w / h);
  sprite.scale.set(scaleX, scaleY, 1);
  return sprite;
}
function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
