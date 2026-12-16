import { useId } from 'react';

export function Input({
  label,
  required = false,
  helperText,
  error,
  id,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className="sb-field">
      {label && (
        <label htmlFor={inputId} className="sb-field__label">
          {label}
          {required && <span className="sb-field__required">*</span>}
        </label>
      )}
      <input
        id={inputId}
        className={`sb-input ${error ? 'sb-input--error' : ''} ${className}`.trim()}
        aria-invalid={Boolean(error)}
        {...props}
      />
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
