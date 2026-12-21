import { Link } from 'react-router-dom';

export default function Button({ children, variant = 'primary', size = 'md', className = '', to, busy, disabled, type = 'button', ...props }) {
  const classes = `btn btn--${variant} btn--${size} ${className}`;
  if (to) return <Link className={classes} to={to} {...props}>{children}</Link>;
  return <button className={classes} type={type} disabled={disabled || busy} aria-busy={busy || undefined} {...props}>
    {busy ? '처리 중…' : children}
  </button>;
}
