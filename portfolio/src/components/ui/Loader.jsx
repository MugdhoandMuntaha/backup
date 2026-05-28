import { useState, useEffect } from 'react';

export default function Loader() {
  const [progress, setProgress] = useState(0);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setHidden(true), 400);
          return 100;
        }
        return prev + Math.random() * 15 + 5;
      });
    }, 150);

    return () => clearInterval(interval);
  }, []);

  if (hidden) return null;

  return (
    <div className={`loader-container ${progress >= 100 ? 'hidden' : ''}`}>
      <div className="loader-spinner"></div>
      <div className="loader-text">Loading Portfolio...</div>
      <div className="loader-bar">
        <div className="loader-bar-fill" style={{ width: `${Math.min(progress, 100)}%` }}></div>
      </div>
    </div>
  );
}
