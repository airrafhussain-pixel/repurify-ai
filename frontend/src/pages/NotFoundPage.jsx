import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import './NotFoundPage.css';

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="not-found">
      <div className="not-found__inner anim-fadeUp">
        <div className="not-found__code">404</div>
        <h1 className="not-found__title">Page not found</h1>
        <p className="not-found__desc">The page you're looking for doesn't exist or has been moved.</p>
        <Button onClick={() => navigate('/dashboard')} leftIcon="←">
          Back to Dashboard
        </Button>
      </div>
      <div className="not-found__glow" />
    </div>
  );
}
