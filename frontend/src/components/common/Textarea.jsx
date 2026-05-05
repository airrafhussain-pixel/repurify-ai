import React from 'react';
import './Textarea.css';

export default function Textarea({ label, error, helper, id, className = '', required, ...props }) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className={`textarea-wrap ${className}`}>
      {label && (
        <label className="textarea-wrap__label" htmlFor={inputId}>
          {label}{required && <span className="textarea-wrap__req">*</span>}
        </label>
      )}
      <textarea
        id={inputId}
        className={['textarea-wrap__input', error ? 'textarea-wrap__input--error' : ''].filter(Boolean).join(' ')}
        aria-invalid={!!error}
        {...props}
      />
      {error  && <p className="textarea-wrap__error"  role="alert">{error}</p>}
      {helper && !error && <p className="textarea-wrap__helper">{helper}</p>}
    </div>
  );
}
