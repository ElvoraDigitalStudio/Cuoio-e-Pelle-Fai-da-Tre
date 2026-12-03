(() => {
  "use strict";

  const T = window.CuoioThree;
  const stage = document.querySelector("#craft-stage");
  const controls = document.querySelector("#craft-controls");
  const button = document.querySelector("#stitch-button");
  const status = document.querySelector("#craft-status");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas");
  let renderer;

  try {
    const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
    if (!context) return;
    renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  } catch {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", "Campione di cuoio Cognac in tre dimensioni");
  canvas.setAttribute("aria-describedby", "craft-hint");
  canvas.tabIndex = 0;
  stage.append(canvas);

  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-3, 3, 2.1, -2.1, 0.1, 30);
  camera.position.z = 9;
  const sample = new T.Group();
  sample.rotation.set(-0.2, -0.22, -0.09);
  scene.add(sample);
  scene.add(new T.HemisphereLight("#fff1da", "#6e4230", 2.3));
  const light = new T.DirectionalLight("#fff7e9", 3);
  light.position.set(-2, 4, 6);
  scene.add(light);
  const fill = new T.DirectionalLight("#d8e6f5", 0.8);
  fill.position.set(4, -1, 5);
  scene.add(fill);

  function roundedRectangle(width, height, radius) {
    const x = width / 2;
    const y = height / 2;
    const shape = new T.Shape();
    shape.moveTo(-x + radius, -y);
    shape.lineTo(x - radius, -y);
    shape.quadraticCurveTo(x, -y, x, -y + radius);
    shape.lineTo(x, y - radius);
    shape.quadraticCurveTo(x, y, x - radius, y);
    shape.lineTo(-x + radius, y);
    shape.quadraticCurveTo(-x, y, -x, y - radius);
    shape.lineTo(-x, -y + radius);
    shape.quadraticCurveTo(-x, -y, -x + radius, -y);
    shape.closePath();
    return shape;
  }

  function makeGrainTexture() {
    const size = 256;
    const cells = 24;
    let seed = 41;
    function random() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const points = Array.from({ length: cells * cells }, () => [random(), random()]);
    const textureCanvas = document.createElement("canvas");
    textureCanvas.width = textureCanvas.height = size;
    const context = textureCanvas.getContext("2d");
    const pixels = context.createImageData(size, size);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const gx = x * cells / size;
        const gy = y * cells / size;
        let nearest = Infinity;
        let second = Infinity;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const cx = Math.floor(gx) + dx;
            const cy = Math.floor(gy) + dy;
            const point = points[((cy + cells) % cells) * cells + (cx + cells) % cells];
            const distance = (cx + point[0] - gx) ** 2 + (cy + point[1] - gy) ** 2;
            if (distance < nearest) {
              second = nearest;
              nearest = distance;
            } else if (distance < second) {
              second = distance;
            }
          }
        }
        const ridge = Math.min(1, (Math.sqrt(second) - Math.sqrt(nearest)) * 4);
        const value = 150 + ridge * 58 + random() * 12;
        const offset = (y * size + x) * 4;
        pixels.data.set([value, value, value, 255], offset);
      }
    }
    context.putImageData(pixels, 0, 0);
    const texture = new T.CanvasTexture(textureCanvas);
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.repeat.set(1.3, 1.3);
    return texture;
  }

  const grain = makeGrainTexture();
  const leatherTexture = grain.clone();
  leatherTexture.colorSpace = T.SRGBColorSpace;
  const leather = new T.MeshStandardMaterial({
    color: "#99502d", roughness: 0.58, metalness: 0.02,
    map: leatherTexture, bumpMap: grain, bumpScale: 0.025,
  });
  const edge = new T.MeshStandardMaterial({ color: "#58311f", roughness: 0.88 });
  const leatherGeometry = new T.ExtrudeGeometry(roundedRectangle(3.9, 2.5, 0.24), {
    depth: 0.1, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.025,
    bevelSegments: 3, steps: 1, curveSegments: 12,
  });
  leatherGeometry.translate(0, 0, -0.05);
  sample.add(new T.Mesh(leatherGeometry, [leather, edge]));

  const printCanvas = document.createElement("canvas");
  printCanvas.width = 1024;
  printCanvas.height = 512;
  const print = printCanvas.getContext("2d");
  print.textAlign = "center";
  print.fillStyle = "#fff";
  print.font = "76px Georgia";
  print.fillText("cuoio e pelle", 512, 245);
  print.font = "23px monospace";
  print.fillText("F A I  D A  T R E", 512, 315);
  const printTexture = new T.CanvasTexture(printCanvas);
  printTexture.colorSpace = T.SRGBColorSpace;
  const stamp = new T.Mesh(new T.PlaneGeometry(2.6, 1.3), new T.MeshBasicMaterial({
    map: printTexture, color: "#321b10", transparent: true, opacity: 0.42, depthWrite: false,
  }));
  stamp.position.z = 0.085;
  sample.add(stamp);

  const seam = roundedRectangle(3.53, 2.13, 0.16);
  const stitchCount = 96;
  const threadMaterial = new T.MeshStandardMaterial({ color: "#f0d7ae", roughness: 0.85 });
  const threadGeometry = new T.CylinderGeometry(0.009, 0.009, 1, 6);
  const stitches = new T.InstancedMesh(threadGeometry, threadMaterial, stitchCount);
  const holes = new T.InstancedMesh(
    new T.SphereGeometry(0.017, 6, 4),
    new T.MeshBasicMaterial({ color: "#2b190e", transparent: true, opacity: 0.4 }),
    stitchCount * 2,
  );
  const up = new T.Vector3(0, 1, 0);
  const matrix = new T.Matrix4();
  const rotation = new T.Quaternion();
  const scale = new T.Vector3();
  const midpoint = new T.Vector3();
  const direction = new T.Vector3();
  const seamPoints = [];

  for (let index = 0; index < stitchCount; index++) {
    const start = seam.getPointAt(index / stitchCount);
    const end = seam.getPointAt((index + 0.62) / stitchCount);
    const tangent = end.clone().sub(start).normalize();
    const a = new T.Vector3(start.x - tangent.y * 0.012, start.y + tangent.x * 0.012, 0.09);
    const b = new T.Vector3(end.x + tangent.y * 0.012, end.y - tangent.x * 0.012, 0.09);
    direction.subVectors(b, a);
    rotation.setFromUnitVectors(up, direction.clone().normalize());
    midpoint.copy(a).add(b).multiplyScalar(0.5);
    scale.set(1, direction.length(), 1);
    matrix.compose(midpoint, rotation, scale);
    stitches.setMatrixAt(index, matrix);
    for (const [holeIndex, point] of [[index * 2, a], [index * 2 + 1, b]]) {
      matrix.compose(point, new T.Quaternion(), new T.Vector3(1, 1, 0.22));
      holes.setMatrixAt(holeIndex, matrix);
    }
    seamPoints.push(b);
  }
  stitches.instanceMatrix.needsUpdate = true;
  holes.instanceMatrix.needsUpdate = true;
  sample.add(holes, stitches);

  const needle = new T.Mesh(
    new T.CylinderGeometry(0.009, 0.014, 0.62, 8),
    new T.MeshStandardMaterial({ color: "#ddd6cc", metalness: 0.8, roughness: 0.23 }),
  );
  needle.rotation.set(0.8, 0, -0.65);
  needle.visible = false;
  const looseThread = new T.Mesh(threadGeometry, threadMaterial);
  looseThread.visible = false;
  sample.add(needle, looseThread);

  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = shadowCanvas.height = 128;
  const shadowContext = shadowCanvas.getContext("2d");
  const gradient = shadowContext.createRadialGradient(64, 64, 10, 64, 64, 64);
  gradient.addColorStop(0, "rgba(56,30,14,.36)");
  gradient.addColorStop(1, "rgba(56,30,14,0)");
  shadowContext.fillStyle = gradient;
  shadowContext.fillRect(0, 0, 128, 128);
  const shadow = new T.Mesh(new T.PlaneGeometry(5.1, 3.5), new T.MeshBasicMaterial({
    map: new T.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false,
  }));
  shadow.position.set(0.12, -0.28, -0.7);
  scene.add(shadow);

  let visible = true;
  let contextLost = false;
  let frameId = 0;
  let lastFrame = 0;
  let sewing = false;
  let sewingStarted = 0;
  let drag = null;
  let targetX = -0.2;
  let targetY = -0.22;

  function schedule() {
    if (!frameId && visible && !document.hidden && !contextLost) {
      frameId = requestAnimationFrame(render);
    }
  }

  function finishSewing() {
    stitches.count = stitchCount;
    sewing = false;
    needle.visible = looseThread.visible = false;
    button.disabled = false;
    button.querySelector("span").textContent = "Ripeti la cucitura";
    status.textContent = "Cucitura completata. Ogni punto fa la differenza.";
  }

  function render(now) {
    frameId = 0;
    if (!visible || document.hidden || contextLost) return;
    if (now - lastFrame < 30) {
      schedule();
      return;
    }
    const elapsed = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;
    const sway = reducedMotion.matches || drag ? 0 : Math.sin(now / 2400) * 0.025;
    const smoothing = reducedMotion.matches ? 1 : 1 - Math.exp(-elapsed * 10);
    sample.rotation.x += (targetX + sway - sample.rotation.x) * smoothing;
    sample.rotation.y += (targetY - sample.rotation.y) * smoothing;

    if (sewing) {
      const progress = (now - sewingStarted) / 3400;
      stitches.count = Math.min(stitchCount, Math.floor(progress * stitchCount));
      const point = seamPoints[Math.min(stitchCount - 1, stitches.count)];
      const lift = 0.17 + Math.abs(Math.sin(progress * stitchCount * Math.PI)) * 0.1;
      needle.position.set(point.x + 0.12, point.y + 0.18, point.z + lift);
      const tip = needle.position.clone().add(new T.Vector3(0.08, 0.18, 0.1));
      direction.subVectors(tip, point);
      looseThread.position.copy(point).add(tip).multiplyScalar(0.5);
      looseThread.quaternion.setFromUnitVectors(up, direction.clone().normalize());
      looseThread.scale.y = direction.length();
      if (progress >= 1) finishSewing();
    }

    renderer.render(scene, camera);
    const settling = Math.abs(sample.rotation.x - targetX) + Math.abs(sample.rotation.y - targetY) > 0.001;
    if (!reducedMotion.matches || sewing || settling) schedule();
  }

  function resize() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const viewHeight = Math.max(4.2, 4.7 * height / width);
    camera.top = viewHeight / 2;
    camera.bottom = -viewHeight / 2;
    camera.left = -viewHeight * width / height / 2;
    camera.right = viewHeight * width / height / 2;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    renderer.render(scene, camera);
    schedule();
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, rotationX: targetX, rotationY: targetY };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    targetY = Math.max(-0.8, Math.min(0.8, drag.rotationY + (event.clientX - drag.x) * 0.006));
    targetX = Math.max(-0.6, Math.min(0.6, drag.rotationX + (event.clientY - drag.y) * 0.004));
    schedule();
  });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
    canvas.addEventListener(event, () => { drag = null; });
  }
  canvas.addEventListener("keydown", (event) => {
    const actions = {
      ArrowLeft: () => { targetY -= 0.12; },
      ArrowRight: () => { targetY += 0.12; },
      ArrowUp: () => { targetX -= 0.12; },
      ArrowDown: () => { targetX += 0.12; },
      Home: () => { targetX = -0.2; targetY = -0.22; },
    };
    if (!actions[event.key]) return;
    event.preventDefault();
    actions[event.key]();
    targetX = Math.max(-0.6, Math.min(0.6, targetX));
    targetY = Math.max(-0.8, Math.min(0.8, targetY));
    schedule();
  });

  controls.querySelectorAll("[data-color]").forEach((choice) => {
    choice.addEventListener("click", () => {
      controls.querySelectorAll("[data-color]").forEach((other) => {
        other.setAttribute("aria-pressed", String(other === choice));
      });
      leather.color.set(choice.dataset.color);
      edge.color.set(choice.dataset.color).multiplyScalar(0.58);
      stamp.material.color.set(choice.classList.contains("espresso") ? "#c4a283" : "#321b10");
      const name = choice.getAttribute("aria-label");
      document.querySelector("#craft-color-name").textContent = name;
      canvas.setAttribute("aria-label", "Campione di cuoio " + name + " in tre dimensioni");
      schedule();
    });
  });

  button.addEventListener("click", () => {
    stitches.count = 0;
    sewing = true;
    sewingStarted = performance.now();
    needle.visible = looseThread.visible = true;
    button.disabled = true;
    button.querySelector("span").textContent = "Cucitura in corso";
    status.textContent = "Il filo segue il bordo, punto dopo punto.";
    if (reducedMotion.matches) finishSewing();
    schedule();
  });

  new ResizeObserver(resize).observe(stage);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      schedule();
    }, { rootMargin: "80px" }).observe(stage);
  }
  document.addEventListener("visibilitychange", schedule);
  window.addEventListener("pageshow", schedule);
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches && sewing) finishSewing();
    schedule();
  });
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    contextLost = true;
    setInteractive(false);
  });
  canvas.addEventListener("webglcontextrestored", () => {
    contextLost = false;
    setInteractive(true);
    schedule();
  });
  window.addEventListener("pagehide", (event) => {
    if (!event.persisted) renderer.dispose();
  });

  function setInteractive(ready) {
    stage.classList.toggle("is-ready", ready);
    controls.hidden = !ready;
    document.querySelector(".craft-invitation").hidden = !ready;
    document.querySelector("#craft-hint").textContent = ready
      ? "Trascina per ruotare · oppure usa le frecce"
      : "Un campione illustrativo di cuoio e cuciture.";
  }

  setInteractive(true);
  resize();
})();
