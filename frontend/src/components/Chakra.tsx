'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';

export default function Chakra() {
  const emblem = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const image = emblem.current!;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let current = 0;
    let target = 0;
    let frame = 0;
    let lastTime = 0;
    let end = 0;

    // Interpolate by elapsed time so the response is similar at 60 and 120 Hz.
    function tick(time: number) {
      const elapsed = Math.max(0, time - lastTime);
      lastTime = time;
      current += (target - current) * (1 - Math.exp(-elapsed / 80));
      if (Math.abs(target - current) < 0.05) current = target;
      image.style.transform = 'rotate(' + current + 'deg)';
      frame = target === current ? 0 : requestAnimationFrame(tick);
    }

    function scroll() {
      // Clamp at the bottom of the hero. Reading the rest of the page costs no frames.
      target = Math.min(end, Math.max(0, window.scrollY)) * 0.32;
      if (!frame && current !== target) {
        lastTime = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }

    function measure() {
      const bounds = image.parentElement!.getBoundingClientRect();
      end = bounds.bottom + window.scrollY;
      scroll();
    }

    function stop() {
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('resize', measure);
      cancelAnimationFrame(frame);
      frame = 0;
      current = 0;
      target = 0;
      image.style.removeProperty('transform');
    }

    function syncMotion() {
      stop();
      if (motion.matches) return;
      measure();
      window.addEventListener('scroll', scroll, { passive: true });
      window.addEventListener('resize', measure);
    }

    syncMotion();
    motion.addEventListener('change', syncMotion);
    return () => {
      motion.removeEventListener('change', syncMotion);
      stop();
    };
  }, []);

  return (
    <div className="chakra">
      <Image ref={emblem} className="hero-emblem" src="/brand/emblem.webp"
        alt="Chakravyuha Club emblem" width={621} height={694} priority
        sizes="(max-width: 767px) 64vw, (max-width: 1500px) 38vw, 570px" />
    </div>
  );
}
