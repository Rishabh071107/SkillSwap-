export function Card({ children, className = '' }) {
  return <section className={`sb-card ${className}`.trim()}>{children}</section>;
}

export function CardHeader({ title, subtitle, children, className = '' }) {
  return (
    <div className={`sb-card__header ${className}`.trim()}>
      {title && <h2 className="sb-card__title">{title}</h2>}
      {subtitle && <p className="sb-card__subtitle">{subtitle}</p>}
      {children}
    </div>
  );
}

export function CardBody({ children, className = '' }) {
  return <div className={`sb-card__body ${className}`.trim()}>{children}</div>;
}

export function CardFooter({ children, className = '' }) {
  return <div className={`sb-card__footer ${className}`.trim()}>{children}</div>;
}
