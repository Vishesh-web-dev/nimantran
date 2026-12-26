import { useRef } from 'react';
import { bell, chimes, whoosh } from '../../engine/audio';
import { gsap, prefersReducedMotion, useGSAP } from '../../engine/gsap';
import { particleBus } from '../../engine/particles';
import { useExperience, type IntroProps } from '../../experience/context';
import { archMask } from '../../ornaments/arch';
import { ARCH, ArchFrame, Bell, Diya, DoorLeaf, HaveliDefs, MarigoldString, Toran } from './art';

const DOOR_MASK = archMask(ARCH.open.w, ARCH.open.h, { spring: ARCH.open.spring, lobes: ARCH.open.lobes });
const HINDU = new Set(['ganesha', 'om', 'swastik']);

export function HaveliIntro({ onBegin, onReveal, onDone }: IntroProps) {
  const { t, content, guest, names, joiner } = useExperience();
  const root = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  const { contextSafe } = useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      gsap
        .timeline({ delay: 0.2 })
        .from(q('.hv-intro-wall'), { autoAlpha: 0, duration: 1.2 })
        .from(q('.hv-arch'), { y: 40, autoAlpha: 0, duration: 1.4, ease: 'ceremony' }, 0.1)
        .from(q('.hv-intro-ladi'), { yPercent: -100, duration: 1.8, ease: 'elastic.out(1, 0.55)', stagger: 0.06 }, 0.5)
        .from(q('.hv-intro-copy > *'), { y: 22, autoAlpha: 0, stagger: 0.12, duration: 1 }, 0.6)
        .from(q('.hv-open'), { y: 20, autoAlpha: 0, duration: 0.9 }, 1.1);
    },
    { scope: root },
  );

  const open = contextSafe(() => {
    if (started.current) return;
    started.current = true;
    onBegin();
    const q = gsap.utils.selector(root);
    if (prefersReducedMotion()) {
      onReveal();
      gsap.to(root.current, { autoAlpha: 0, duration: 0.6, onComplete: onDone });
      return;
    }
    bell(523, 0.2);
    bell(698, 0.14, 0.32);
    const door = root.current?.querySelector('.hv-doorway')?.getBoundingClientRect();
    const scene = root.current?.querySelector('.hv-scene')?.getBoundingClientRect();
    if (door && scene) {
      gsap.set(q('.hv-scene'), { transformOrigin: `${door.left + door.width / 2 - scene.left}px ${door.top + door.height * 0.62 - scene.top}px` });
    }
    const tl = gsap.timeline({ defaults: { ease: 'ceremony' } });
    tl.to(q('.hv-open, .hv-intro-copy'), { autoAlpha: 0, y: -16, duration: 0.6, ease: 'power2.in' }, 0)
      .fromTo(q('.hv-bell'), { rotate: 0 }, { keyframes: { rotate: [16, -12, 8, -5, 2, 0] }, duration: 2.2, ease: 'none' }, 0)
      .to(q('.hv-intro-ladi'), { keyframes: { rotate: [4, -3, 1.5, 0] }, duration: 2, ease: 'none', stagger: 0.04 }, 0.05)
      .add(() => whoosh(1.8, 0.1), 0.35)
      .to(q('.hv-door-l'), { rotateY: 104, duration: 2.1 }, 0.4)
      .to(q('.hv-door-r'), { rotateY: -104, duration: 2.1 }, 0.4)
      .to(q('.hv-light'), { opacity: 1, scale: 1.25, duration: 1.8 }, 0.5)
      .add(() => {
        if (door) particleBus.burst(door.left + door.width / 2, door.top + door.height * 0.55, 110);
        chimes(5, 988);
      }, 1.15)
      .to(q('.hv-scene'), { scale: 4.2, duration: 2.1, ease: 'power3.in' }, 1.55)
      .to(q('.hv-flash'), { opacity: 1, duration: 0.9, ease: 'power2.in' }, 2.6)
      .add(onReveal, 3.2)
      .to(root.current, { autoAlpha: 0, duration: 0.9, ease: 'power1.out' }, 3.45)
      .add(onDone);
  });

  const hindu = HINDU.has(content.blessing.symbol);
  const title = content.kind === 'general' && content.title ? content.title : `${names[0]} ${joiner} ${names[1]}`;

  return (
    <div className="intro hv-intro" ref={root} role="dialog" aria-label={t('Invitation cover')}>
      <HaveliDefs />
      <div className="hv-intro-wall" />
      <div className="hv-scene">
        <div className="hv-intro-ladis hv-intro-ladis-l" aria-hidden>
          <MarigoldString className="hv-intro-ladi" count={13} />
          <MarigoldString className="hv-intro-ladi" count={9} />
        </div>
        <div className="hv-intro-ladis hv-intro-ladis-r" aria-hidden>
          <MarigoldString className="hv-intro-ladi" count={9} />
          <MarigoldString className="hv-intro-ladi" count={13} />
        </div>
        <div className="hv-arch">
          <div className="hv-doorway" style={{ WebkitMaskImage: DOOR_MASK, maskImage: DOOR_MASK }}>
            <div className="hv-light" />
            <div className="hv-door hv-door-l">
              <DoorLeaf />
            </div>
            <div className="hv-door hv-door-r">
              <DoorLeaf />
            </div>
          </div>
          <ArchFrame className="hv-arch-frame" />
          <Toran className="hv-arch-toran" width={380} flowers={15} />
          <Bell className="hv-bell hv-bell-l" />
          <Bell className="hv-bell hv-bell-r" />
          <div className="hv-diyas" aria-hidden>
            <Diya className="hv-diya" />
            <Diya className="hv-diya" />
          </div>
        </div>
      </div>
      <div className="hv-intro-copy">
        {hindu && <p className="hv-shubh" lang="hi">॥ शुभ विवाह ॥</p>}
        <p className="hv-dear">{guest ? t('Dear {name},', { name: guest.name }) : t('You are invited')}</p>
        <p className="hv-intro-sub">{content.kind === 'general' ? t('to celebrate') : t('to the wedding of')}</p>
        <h1 className="hv-intro-names">{title}</h1>
      </div>
      <button type="button" className="hv-open intro-tap" onClick={open}>
        <span className="hv-open-ring" aria-hidden />
        {t('Open the doors')}
      </button>
      <div className="hv-flash" aria-hidden />
    </div>
  );
}
