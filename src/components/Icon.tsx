import type { IconSpec } from '../data/categories';

interface IconProps {
  spec: IconSpec;
  /** Draw the icon turned 90° clockwise (folder tabs). */
  rotated?: boolean;
}

/** A species icon at its native size, optionally turned for a folder tab. */
export function Icon({ spec, rotated = false }: IconProps) {
  const { src, width, height, inset } = spec;
  const art = inset ? (
    <span style={{ position: 'relative', display: 'block', width, height }}>
      <span style={{ position: 'absolute', inset }}>
        <img src={src} alt="" style={{ width: '100%', height: '100%' }} />
      </span>
    </span>
  ) : (
    <img src={src} alt="" width={width} height={height} />
  );

  if (!rotated) return art;

  return (
    <span
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: height,
        height: width,
        flex: 'none',
      }}
    >
      <span style={{ display: 'block', flex: 'none', transform: 'rotate(90deg)' }}>{art}</span>
    </span>
  );
}
