import React from 'react';
import './Input.css';

export default function Input({ label, error, helper, id, className = '', required, leftIcon, rightSlot, ...props }) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className={`input-wrap ${className}`}>
      {label && (
        <label className="input-wrap__label" htmlFor={inputId}>
          {label}{required && <span className="input-wrap__req">*</span>}
        </label>
      )}
      <div className="input-wrap__field">
        {leftIcon && <span className="input-wrap__left-icon">{leftIcon}</span>}
        <input
          id={inputId}
          className={['input-wrap__input', leftIcon ? 'input-wrap__input--icon' : '', error ? 'input-wrap__input--error' : ''].filter(Boolean).join(' ')}
          aria-invalid={!!error}
          {...props}
        />
        {rightSlot && <span className="input-wrap__right">{rightSlot}</span>}
      </div>
      {error  && <p className="input-wrap__error"  role="alert">{error}</p>}
      {helper && !error && <p className="input-wrap__helper">{helper}</p>}
    </div>
  );
}
