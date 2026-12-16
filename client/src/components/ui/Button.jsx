export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  ...props
}) {
  const sizeClass = size === 'md' ? '' : `sb-btn--${size}`;
  return (
    <button
      type={type}
      className={`sb-btn sb-btn--${variant} ${sizeClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
