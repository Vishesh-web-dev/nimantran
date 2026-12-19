import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../engine/gsap';
import { ParticleField, particleBus, type ParticlePreset } from '../engine/particles';

export function ParticleLayer({ preset, intensity = 1, active }: { preset: ParticlePreset; intensity?: number; active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const field = useRef<ParticleField | null>(null);

  useEffect(() => {
    if (!ref.current || prefersReducedMotion()) return;
    const f = new ParticleField(ref.current, 'none', intensity);
    field.current = f;
    particleBus.field = f;
    return () => {
      f.destroy();
      if (particleBus.field === f) particleBus.field = null;
      field.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    field.current?.setPreset(active ? preset : 'none', intensity);
  }, [preset, intensity, active]);

  return <canvas ref={ref} className="particles" aria-hidden />;
}
