'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { RotateCw } from 'lucide-react';

const tau = 2 * Math.PI;

// Orthographic projection of the ring cross-sections. Draw from the base up
// so higher sections occlude the walls below, without a WebGL render loop.
function draw(canvas: HTMLCanvasElement, angle: number) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const size = Math.min(1440, Math.ceil(canvas.clientWidth * Math.min(devicePixelRatio, 2)));
  if (!size) return;
  if (canvas.width !== size || canvas.height !== size) {
    canvas.width = size;
    canvas.height = size;
  } else {
    ctx.resetTransform();
    ctx.clearRect(0, 0, size, size);
  }
  const scale = size / 720;
  ctx.setTransform(scale, 0, 0, scale, size / 2, size * .536);
  ctx.rotate(-.23);
  const brass = (colors: string[]) => {
    const g = ctx.createLinearGradient(-318, -65, 318, 65);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  };
  const edge = brass(['#6b4418','#dfae5a','#422909','#21170e','#95622b','#f5cf87','#95571d','#301f0c','#85551d']);
  const top = brass(['#aa702b','#f5cf80','#ffe6ab','#cc9341','#f0be67','#ac7027','#f9d68c']);
  const base = brass(['#1f1c17','#42382a','#0f100f','#362d20','#17150f']);
  const plane = .65;
  const step = 1 / Math.max(scale, 1);
  ctx.scale(1, plane);
  for (let z = 0; z < 23; z += step) {
    ctx.fillStyle = z < 2 || (z > 8 && z < 10) ? top : base;
    ctx.beginPath();
    ctx.arc(0, -z / plane, 312, 0, tau);
    ctx.fill();
  }
  const rings = Array.from({length: 9}, (_, i) => {
    const path = new Path2D();
    const radius = 59 + i * 30;
    const gates = [2, 3, 3, 4, 5, 6, 6, 8, 8][i];
    for (let j = 0; j < gates; j++) {
      const start = tau * j / gates + i * 1.1 + angle;
      const end = start + tau / gates - 28 / radius;
      path.moveTo(radius * Math.cos(start), radius * Math.sin(start));
      path.arc(0, 0, radius, start, end);
      if (i > 0 && (j+i)%3 !== 0) {
        const mid = start + (end-start) * (j%2 ? .4 : .65);
        path.moveTo(radius * Math.cos(mid), radius * Math.sin(mid));
        path.lineTo((radius-30)*Math.cos(mid), (radius-30)*Math.sin(mid));
      }
    }
    return {path, height: 36 + (8-i)*4};
  });
  ctx.translate(0, -23 / plane);
  for (let z = 0; z < 70; z += step) {
    ctx.translate(0, -step / plane);
    for (const ring of rings) {
      const remaining = ring.height - z;
      if (remaining <= 0) continue;
      const cap = remaining <= step;
      ctx.strokeStyle = cap ? top : remaining < step*2 ? '#ffedbc' : edge;
      ctx.lineWidth = cap ? 13 : 15;
      ctx.stroke(ring.path);
    }
    ctx.beginPath();
    ctx.arc(0, 0, 35, 0, tau);
    ctx.fillStyle = z >= 70-step ? top : edge;
    ctx.fill();
  }
}

export default function Formation() {
  const [illustrating, setIllustrating] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const rotate = useRef(() => {});
  useEffect(() => {
    const node = canvas.current!;
    let angle = 0;
    let frame = 0;
    const resize = new ResizeObserver(() => {
      if (node.parentElement?.dataset.illustrating === 'true') draw(node, angle);
    });
    resize.observe(node);
    rotate.current = () => {
      cancelAnimationFrame(frame);
      const start = performance.now();
      const from = angle;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const advance = (now: number) => {
        const t = reduced ? 1 : Math.min(1, Math.max(0, (now - start) / 700));
        angle = from + (1 - (1 - t) ** 3) * Math.PI / 3;
        draw(node, angle);
        if (t < 1) frame = requestAnimationFrame(advance);
      };
      frame = requestAnimationFrame(advance);
    };
    return () => { resize.disconnect(); cancelAnimationFrame(frame); };
  }, []);
  return (
    <figure className="formation" data-illustrating={illustrating}>
      <div className="blueprint" aria-hidden="true" />
      <Image className="hero-emblem" src="/brand/emblem.webp" alt="Chakravyuha Club emblem"
        width={621} height={694} priority sizes="(max-width: 767px) 72vw, 38vw" />
      <canvas width={720} height={720} ref={canvas} role="img" aria-label="Illustration of a nine-ring maze" />
      <figcaption>
        {illustrating
          ? <button onClick={() => setIllustrating(false)}>Show emblem</button>
          : <span>Club emblem</span>}
        <button onClick={() => { setIllustrating(true); rotate.current(); }}>
          <RotateCw size={15}/> Rotate formation
        </button>
      </figcaption>
    </figure>
  );
}
