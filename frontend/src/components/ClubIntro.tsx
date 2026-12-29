'use client';

import Image from 'next/image';

import { useRef, useState } from 'react';
import { ArrowUpRight, ArrowDown, Menu, Play, X } from 'lucide-react';

const links = [
  ['About', 'about-section'],
  ['Impact & Growth', 'impact-section'],
  ['Our Team', 'team-section'],
  ['Campus Guide', 'campus-guide-section'],
];

function Formation() {
  // Concentric passages with alternating entrances, aligned to a 24-sector grid.
  return (
    <svg className="formation" viewBox="-260 -260 520 520" aria-hidden="true" fill="none">
      <circle r="238" stroke="currentColor" strokeOpacity=".35" />
      <circle r="228" stroke="currentColor" strokeWidth="8" strokeDasharray="1 5" />
      {Array.from({length: 12}, (_, i) => {
        const r = 52 + i * 14;
        const sectors = [2, 3, 4, 6, 8, 12][Math.floor(i / 2)];
        const passage = 2 * Math.PI * r / sectors - 16;
        return (
          <g key={r} transform={`rotate(${i * 75})`} stroke="currentColor" strokeWidth="4" strokeLinecap="round">
            <circle r={r} strokeDasharray={`${passage} 16`} opacity={i % 3 === 0 ? 1 : .72} />
            {i > 0 && Array.from({length: sectors}, (_, k) => (
              <path key={k} d={`M${r} 0h-14`} transform={`rotate(${(k + .35) * 360 / sectors})`} />
            ))}
          </g>
        );
      })}
      <path d="M-15 -10l-12 10 12 10M15 -10L27 0 15 10M5 -17L-5 17" stroke="currentColor" strokeWidth="4" />
      {[0,90,180,270].map(angle => <path key={angle} d="M0 -250v24" stroke="currentColor" transform={`rotate(${angle})`} />)}
    </svg>
  );
}

export default function ClubIntro({ enter }: { enter: () => void }) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const film = useRef<HTMLDialogElement>(null);
  return (
    <>
      <header className="club-nav" onKeyDown={event => {
        if (event.key === 'Escape' && open) {
          setOpen(false);
          menu.current?.focus();
        }
      }}>
        <div>
          <a href="#club" className="club-brand" onClick={() => setOpen(false)}>
            <Image width={40} height={40} priority src="/club_logo.jpg" alt="" />
            <span>Chakravyuha<small>Amrita · Amaravati</small></span>
          </a>
          <button className="club-menu" ref={menu} aria-expanded={open} aria-controls="club-links" aria-label="Navigation" onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
          <nav id="club-links" data-open={open} onClick={() => setOpen(false)}>
            {links.map(([label,id]) => <a key={id} href={'#'+id}>{label}</a>)}
            <button onClick={enter}>Login / Register <ArrowUpRight size={17} /></button>
          </nav>
        </div>
      </header>
      <section id="club" className="club-intro">
        <div>
          <p className="club-kicker">Official Coding &amp; DSA Club of Amrita</p>
          <h1>Chakravyuha<span>_</span></h1>
          <p>We are the vanguard of competitive programmers, algorithmic thinkers, and software engineers. Join our ranks to conquer weekly challenges, construct production systems, and launch into national hackathons.</p>
          <div className="club-actions">
            <button onClick={enter}>Enter Club Portal <ArrowUpRight size={18} /></button>
            <button onClick={() => film.current?.showModal()}><Play size={16} /> Watch intro</button>
          </div>
        </div>
        <Formation />
        <a href="#about-section">Learn More <ArrowDown size={16} /></a>
        <dialog ref={film} aria-label="Club introduction" onClose={e => e.currentTarget.querySelector('video')?.pause()}>
          <button aria-label="Close video" onClick={() => film.current?.close()}><X /></button>
          <video controls playsInline muted preload="none" src="/intro_reveal.mp4" />
        </dialog>
      </section>
    </>
  );
}
