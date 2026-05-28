import { useState, useEffect, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaDownload, FaEye, FaInfoCircle } from 'react-icons/fa';
import { Canvas } from '@react-three/fiber';
import HeroScene from '../3d/HeroScene';
import BusinessCardScene from '../3d/BusinessCard';

export default function Hero({ data }) {
  const profile = data?.profile || {};
  const [currentRole, setCurrentRole] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [showCard, setShowCard] = useState(false);

  const roles = profile?.roles?.length > 0 ? profile.roles : ['Developer'];

  useEffect(() => {
    const role = roles[currentRole];
    let timeout;

    if (!isDeleting) {
      if (displayedText.length < role.length) {
        timeout = setTimeout(() => {
          setDisplayedText(role.slice(0, displayedText.length + 1));
        }, 80);
      } else {
        timeout = setTimeout(() => setIsDeleting(true), 2000);
      }
    } else {
      if (displayedText.length > 0) {
        timeout = setTimeout(() => {
          setDisplayedText(displayedText.slice(0, -1));
        }, 40);
      } else {
        setIsDeleting(false);
        setCurrentRole((prev) => (prev + 1) % roles.length);
      }
    }

    return () => clearTimeout(timeout);
  }, [displayedText, isDeleting, currentRole, roles]);

  const scrollToProjects = () => {
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="home" className="hero">
      <HeroScene />

      <motion.div
        className="hero-content"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.5 }}
      >
        <motion.div
          className="hero-badge"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.8 }}
        >
          <span className="dot"></span>
          {profile?.availability || 'Available for work'}
        </motion.div>

        <h1 className="hero-name">
          Hi, I'm{' '}
          <span className="gradient-text">{profile?.name || 'Junaid'}</span>
        </h1>

        <div className="hero-title-wrapper">
          <p className="hero-title">
            I'm a <span className="typed">{displayedText}</span>
            <span style={{
              borderRight: '2px solid var(--color-primary)',
              animation: 'blink-caret 0.75s step-end infinite',
              marginLeft: '2px'
            }}>&#8203;</span>
          </p>
        </div>

        <motion.p
          className="hero-tagline"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.2 }}
        >
          {profile?.tagline || 'Building digital experiences that inspire'}
        </motion.p>

        <motion.div
          className="hero-buttons"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.5 }}
        >
          <button className="btn btn-primary" onClick={scrollToProjects}>
            <FaEye /> View Projects
          </button>
          <button className="btn btn-outline" onClick={() => setShowCard(true)}>
            <FaInfoCircle /> Info
          </button>
          {profile?.cv_url ? (
            <a href={profile.cv_url} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
              <FaDownload /> Download CV
            </a>
          ) : (
            <a href="#contact" className="btn btn-outline">
              <FaDownload /> Get In Touch
            </a>
          )}
        </motion.div>
      </motion.div>

      <motion.div
        className="hero-scroll-indicator"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.5 }}
      >
        <div className="scroll-mouse"></div>
        <span>Scroll Down</span>
      </motion.div>

      {/* 3D Business Card Modal */}
      <AnimatePresence>
        {showCard && (
          <motion.div
            key="card-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 2000,
              background: '#0a0a1a'
            }}
          >
            <Canvas
              camera={{ position: [0, 0, 3.5], fov: 45 }}
              style={{ width: '100%', height: '100%' }}
              gl={{ alpha: false, antialias: true }}
              onCreated={({ gl }) => gl.setClearColor('#0d0202', 1)}
            >
              <Suspense fallback={null}>
                <BusinessCardScene
                  data={profile}
                  socialLinks={data?.socialLinks}
                  contact={data?.contact}
                  onClose={() => setShowCard(false)}
                />
              </Suspense>
            </Canvas>
            <p style={{
              position: 'absolute', bottom: 28, width: '100%', textAlign: 'center',
              color: 'rgba(255,255,255,0.25)', fontSize: '0.8rem', pointerEvents: 'none'
            }}>
              Drag to rotate • Click ✕ to close
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
