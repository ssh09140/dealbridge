import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function Field({ label, hint, error, as: Component = 'input', className = '', children, ...props }) {
  const generatedId = useId();
  const id = props.id || generatedId;
  const description = error || hint;
  return <div className={`field ${className}`}>
    <label htmlFor={id}>{label}{props.required && <span className="required"> *</span>}</label>
    <Component {...props} id={id} className={`input ${error ? 'input--error' : ''}`} aria-invalid={!!error} aria-describedby={description ? `${id}-description` : undefined}>{children}</Component>
    {description && <small id={`${id}-description`} className={error ? 'field-error' : 'muted'}>{description}</small>}
  </div>;
}

export function PasswordField({ label = '비밀번호', ...props }) {
  const [visible, setVisible] = useState(false);
  return <div className="password-field">
    <Field label={label} type={visible ? 'text' : 'password'} {...props} />
    <button type="button" className="password-toggle" aria-label={`${label} ${visible ? '숨기기' : '보기'}`} onClick={() => setVisible(!visible)}>
      {visible ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  </div>;
}
