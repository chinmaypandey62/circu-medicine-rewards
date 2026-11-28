import type { ReactNode } from 'react';

export function FieldError({ id, children }: { id: string; children?: string }) {
  return <p className="field-error" id={`${id}-error`} role="alert">{children}</p>;
}

type TextFieldProps = {
  id: string; label: string; value: string; onChange: (value: string) => void; error?: string | undefined;
  type?: string | undefined; autoComplete?: string | undefined; inputMode?: 'numeric' | 'tel' | 'email' | 'text' | undefined; maxLength?: number | undefined; hint?: ReactNode; className?: string | undefined;
};
export function TextField({ id, label, value, onChange, error, type = 'text', autoComplete, inputMode, maxLength, hint, className }: TextFieldProps) {
  return <div className={className}>
    <label className="field-label" htmlFor={id}>{label}</label>
    <input id={id} className="field" type={type} value={value} onChange={e => onChange(e.target.value)} autoComplete={autoComplete} inputMode={inputMode} maxLength={maxLength} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined} />
    {hint && !error && <p className="field-hint" id={`${id}-hint`}>{hint}</p>}
    {error && <FieldError id={id}>{error}</FieldError>}
  </div>;
}
