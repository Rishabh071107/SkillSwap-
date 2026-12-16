export function Avatar({ name = '?', src = null, size = 40 }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className="sb-avatar"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <span
      className="sb-avatar sb-avatar--initials"
      style={{ width: size, height: size, fontSize: Math.max(12, Math.floor(size * 0.36)) }}
      aria-label={name}
    >
      {initials || '?'}
    </span>
  );
}
