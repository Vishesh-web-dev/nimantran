import type { FrameProps } from '../../experience/context';

/** Soft arch, circle or rectangle with a thin plum keyline set slightly off the photo. */
export function GulaabFrame({ children, shape = 'arch', className = '', reveal }: FrameProps) {
  const kind = shape === 'circle' ? 'gl-fr-circle' : shape === 'rect' ? 'gl-fr-rect' : 'gl-fr-arch';
  const anim = reveal ? (shape === 'circle' ? 'clip-circle' : shape === 'rect' ? 'clip-up' : 'clip-arch') : undefined;
  return (
    <div className={`gl-fr ${kind} ${className}`}>
      <span className="gl-fr-line" aria-hidden />
      <div className="gl-fr-img" data-reveal={anim}>
        {children}
      </div>
    </div>
  );
}
