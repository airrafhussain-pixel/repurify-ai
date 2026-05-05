import React from 'react';
import './Badge.css';

export default function Badge({ children, color = 'default', size = 'md', dot = false }) {
  return (
    <span className={`badge badge--${color} badge--${size}`}>
      {dot && <span className="badge__dot" />}
      {children}
    </span>
  );
}
