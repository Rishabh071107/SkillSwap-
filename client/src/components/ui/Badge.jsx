export function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span className={`sb-badge sb-badge--${variant} ${className}`.trim()}>
      {children}
    </span>
  );
}
