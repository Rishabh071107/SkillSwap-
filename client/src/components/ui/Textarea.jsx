import { useId } from 'react';

export function Textarea({
  label,
  required = false,
  helperText,
  error,
  id,
  rows = 3,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const textareaId = id || generatedId;

  return (
    <div className="sb-field">
      {label && (
        <label htmlFor={textareaId} className="sb-field__label">
          {label}
          {required && <span className="sb-field__required">*</span>}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        className={`sb-input sb-textarea ${error ? 'sb-input--error' : ''} ${className}`.trim()}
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
