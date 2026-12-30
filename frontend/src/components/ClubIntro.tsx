'use client';

import Formation from './Formation';
import Image from 'next/image';

import { useRef, useState } from 'react';
import { ArrowUpRight, ArrowDown, Menu, Play, X } from 'lucide-react';

const links = [
  ['About', 'about-section'],
  ['Impact & Growth', 'impact-section'],
  ['Our Team', 'team-section'],
  ['Campus Guide', 'campus-guide-section'],
];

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
          <h1 aria-label="Chakravyuha">Chakra<em>vyuha</em></h1>
          <p>We are the vanguard of competitive programmers, algorithmic thinkers, and software engineers. Join our ranks to conquer weekly challenges, construct production systems, and launch into national hackathons.</p>
          <div className="club-actions">
            <button onClick={enter}>Enter Club Portal <ArrowUpRight size={18} /></button>
            <button onClick={() => {
              film.current?.showModal();
              film.current?.querySelector('video')?.play().catch(() => {});
            }}><Play size={16} /> Watch intro</button>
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
