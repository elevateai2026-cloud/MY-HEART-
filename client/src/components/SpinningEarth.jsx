import { useEffect, useRef } from "react";

const textureUrl = "/moniverse/earth-celestial.avif";
const tilt = -0.26;
const rotateTime = 38_000;

// Orthographic projection: rotate the geographic texture around the tilted axis,
// while the light and the outline remain still in screen space.
function getProjection(size) {
  const samples = [];
  const sin = Math.sin(tilt);
  const cos = Math.cos(tilt);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const a = (2 * x + 1) / size - 1;
      const b = 1 - (2 * y + 1) / size;
      const r = Math.hypot(a, b);
      if (r >= 1) continue;
      const z = Math.sqrt(1 - r * r);
      const tx = a * cos + b * sin;
      const ty = b * cos - a * sin;
      samples.push({
        pixel: (y * size + x) * 4,
        u: Math.atan2(tx, z) / (2 * Math.PI) + .5,
        v: .5 - Math.asin(Math.min(1, Math.max(-1, ty))) / Math.PI,
        light: .23 + .94 * Math.max(0, -.48 * a + .44 * b + .76 * z),
        alpha: Math.round(255 * Math.min(1, (1 - r) * size / 2)),
      });
    }
  }
  return samples;
}

export default function SpinningEarth({ paused }) {
  const canvasRef = useRef(null);
  const angleRef = useRef(.858);
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    if (!context) return;
    const size = canvas.clientWidth > 400 ? 560 : canvas.clientWidth > 250 ? 440 : 320;
    canvas.width = canvas.height = size;
    const frame = context.createImageData(size, size);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const img = new Image();
    let texture, points, raf = 0, last = null, populated = false, closed = false;

    function draw() {
      const { data, width, height } = texture;
      for (const { pixel, u, v, light, alpha } of points) {
        const texX = ((u + angleRef.current) % 1) * width;
        const x = Math.floor(texX);
        const blend = texX - x;
        const sy = Math.min(height - 1, Math.floor(v * height));
        const row = sy * width;
        const sample = (row + x) * 4;
        const adjacent = (row + (x === width - 1 ? 0 : x + 1)) * 4;
        frame.data[pixel] = (data[sample] + (data[adjacent] - data[sample]) * blend) * light;
        frame.data[pixel + 1] = (data[sample + 1] + (data[adjacent + 1] - data[sample + 1]) * blend) * light * .98;
        frame.data[pixel + 2] = (data[sample + 2] + (data[adjacent + 2] - data[sample + 2]) * blend) * (light + .018);
        frame.data[pixel + 3] = alpha;
      }
      context.putImageData(frame, 0, 0);
      if (!populated) {
        canvas.dataset.ready = "true";
        populated = true;
      }
    }
    function tick(now) {
      raf = 0;
      if (last === null || now - last >= 40) {
        if (last !== null) angleRef.current = (angleRef.current + Math.min(now - last, 125) / rotateTime) % 1;
        last = now;
        draw();
      }
      raf = requestAnimationFrame(tick);
    }
    function syncPlayback() {
      cancelAnimationFrame(raf);
      raf = 0;
      last = null;
      if (texture && !paused && !motion.matches && !document.hidden) raf = requestAnimationFrame(tick);
    }
    img.onload = () => {
      if (closed) return;
      const source = document.createElement("canvas");
      source.width = img.naturalWidth;
      source.height = img.naturalHeight;
      const painter = source.getContext("2d", { willReadFrequently: true });
      if (!painter) return;
      painter.drawImage(img, 0, 0);
      texture = painter.getImageData(0, 0, source.width, source.height);
      points = getProjection(size);
      draw();
      syncPlayback();
    };
    img.onerror = () => {
      img.onerror = null;
      img.src = "/moniverse/earth-surface.webp";
    };
    img.src = textureUrl;
    motion.addEventListener("change", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      closed = true;
      cancelAnimationFrame(raf);
      img.onload = null;
      img.onerror = null;
      motion.removeEventListener("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, [paused]);
  return <div className="moni-login-earth" aria-hidden="true"><canvas width="300" height="300" ref={canvasRef} /></div>;
}
