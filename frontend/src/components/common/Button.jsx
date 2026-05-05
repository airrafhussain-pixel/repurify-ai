import React from 'react';
import './Button.css';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}) {
  return (
    <button
      className={[
        'btn',
        `btn--${variant}`,
        `btn--${size}`,
        fullWidth  ? 'btn--full'    : '',
        loading    ? 'btn--loading' : '',
        className,
      ].filter(Boolean).join(' ')}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <span className="btn__spinner" aria-hidden />}
      {!loading && leftIcon && <span className="btn__icon">{leftIcon}</span>}
      <span className={loading ? 'btn__label--hidden' : 'btn__label'}>{children}</span>
      {!loading && rightIcon && <span className="btn__icon">{rightIcon}</span>}
    </button>
  );
}
