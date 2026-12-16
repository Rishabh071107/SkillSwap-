import { useId } from 'react';

export function Select({
  label,
  required = false,
  helperText,
  error,
  id,
  className = '',
  children,
  ...props
}) {
  const generatedId = useId();
  const selectId = id || generatedId;

  return (
    <div className="sb-field">
      {label && (
        <label htmlFor={selectId} className="sb-field__label">
          {label}
          {required && <span className="sb-field__required">*</span>}
        </label>
      )}
      <select
        id={selectId}
        className={`sb-input sb-select ${error ? 'sb-input--error' : ''} ${className}`.trim()}
        aria-invalid={Boolean(error)}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <span className="sb-field__error" role="alert">
          {error}
        </span>
      ) : (
        helperText && <span className="sb-field__helper">{helperText}</span>
      )}
    </div>
  );
}
