import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { PresentationControls, Float, Html, ContactShadows, RoundedBox, Environment, Stars } from '@react-three/drei';
import {
  FaGithub, FaLinkedin, FaTwitter, FaInstagram, FaYoutube, FaDev,
  FaEnvelope, FaPhone, FaMapMarkerAlt, FaDownload, FaTimes, FaGlobe,
  FaFacebook, FaDiscord, FaMedium, FaStackOverflow, FaTwitch, FaTiktok
} from 'react-icons/fa';

const iconMap = {
  FaGithub, FaLinkedin, FaTwitter, FaInstagram, FaYoutube, FaDev,
  FaFacebook, FaDiscord, FaMedium, FaStackOverflow, FaTwitch, FaTiktok
};

const CW = 3.6;
const CH = CW / 1.586;
const CD = 0.035;

export default function BusinessCardScene({ data, socialLinks, contact, onClose }) {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={1} />
      <pointLight position={[-3, 2, 5]} intensity={1.5} color="#ff4444" />
      <pointLight position={[3, -1, 5]} intensity={0.8} color="#ff8866" />

      <Stars radius={30} depth={40} count={400} factor={2} saturation={0} fade speed={0.3} />

      <PresentationControls
        global
        rotation={[0.05, -0.05, 0]}
        polar={[-0.2, 0.15]}
        azimuth={[-0.6, 0.6]}
        config={{ mass: 2, tension: 400 }}
        snap={{ mass: 4, tension: 300 }}
      >
        <Float rotationIntensity={0.1} floatIntensity={0.4} speed={1.5}>
          <Card data={data} socialLinks={socialLinks} contact={contact} onClose={onClose} />
        </Float>
      </PresentationControls>

      <ContactShadows position={[0, -1.6, 0]} opacity={0.3} scale={6} blur={3} far={3} color="#ff2222" />
      <Environment preset="city" />
    </>
  );
}

function Card({ data, socialLinks, contact, onClose }) {
  const edgeRef = useRef();

  useFrame((state) => {
    if (edgeRef.current) {
      edgeRef.current.material.emissiveIntensity = 0.3 + Math.sin(state.clock.elapsedTime * 2) * 0.15;
    }
  });

  const getIcon = (iconName) => {
    const Icon = iconMap[iconName];
    return Icon ? <Icon /> : <FaGlobe />;
  };

  return (
    <group>
      {/* Sleek card body */}
      <RoundedBox args={[CW, CH, CD]} radius={0.08} smoothness={10} castShadow receiveShadow>
        <meshStandardMaterial color="#5a1010" metalness={1} roughness={0.2} envMapIntensity={3.5} />
      </RoundedBox>

      {/* Thin edge glow */}
      <RoundedBox args={[CW + 0.02, CH + 0.02, CD * 0.3]} radius={0.09} smoothness={10} position={[0, 0, -CD * 0.4]} ref={edgeRef}>
        <meshStandardMaterial color="#ff3333" emissive="#ff2222" emissiveIntensity={0.3} transparent opacity={0.35} />
      </RoundedBox>

      {/* Thin left accent */}
      <mesh position={[-(CW / 2 - 0.06), 0, CD / 2 + 0.001]}>
        <planeGeometry args={[0.012, CH * 0.55]} />
        <meshStandardMaterial color="#ff6b6b" emissive="#ff4444" emissiveIntensity={2} transparent opacity={0.7} />
      </mesh>

      {/* HTML overlay — fitted to card */}
      <Html
        transform
        position={[0, 0, CD / 2 + 0.003]}
        distanceFactor={1.5}
        zIndexRange={[100, 0]}
        style={{
          width: '560px',
          height: '350px',
          padding: '24px 32px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          color: 'white',
          pointerEvents: 'auto',
          userSelect: 'none',
          fontFamily: "'Space Grotesk', 'Inter', sans-serif",
          letterSpacing: '0.01em'
        }}
      >
        {/* Close */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: 12, right: 12,
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)',
            color: 'rgba(255,255,255,0.5)', width: 28, height: 28, borderRadius: '50%',
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '12px', transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,68,68,0.5)'; e.currentTarget.style.color = '#fff'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; }}
        >
          <FaTimes />
        </button>

        {/* Row 1: Avatar + Name + Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 64, height: 64, borderRadius: '16px',
            background: 'linear-gradient(135deg, #ff4444, #cc2222)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28, fontWeight: 800, color: 'white', flexShrink: 0,
            border: '2px solid rgba(255,255,255,0.15)',
            boxShadow: '0 0 16px rgba(255,68,68,0.25)'
          }}>
            {data?.avatar_url || data?.avatarUrl ? (
              <img src={data.avatar_url || data.avatarUrl} alt="" style={{ width: '100%', height: '100%', borderRadius: '16px', objectFit: 'cover' }} />
            ) : (
              (data?.name || 'J').charAt(0).toUpperCase()
            )}
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ margin: 0, fontSize: 26, fontWeight: 700, letterSpacing: '-0.5px', color: '#fff', lineHeight: 1.15 }}>
              {data?.name || 'Junaid'}
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: 14, color: 'rgba(255,180,180,0.8)', fontWeight: 500 }}>
              {data?.title || 'Full Stack Developer'}
            </p>
          </div>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '6px 12px', borderRadius: 16,
            background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)',
            fontSize: 11, color: '#10b981', fontWeight: 600, flexShrink: 0
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span>
            {contact?.availability || 'Available'}
          </div>
        </div>

        {/* Divider */}
        <div style={{ width: '100%', height: '1px', background: 'linear-gradient(90deg, rgba(255,68,68,0.35), rgba(255,255,255,0.06), transparent)' }}></div>

        {/* Row 2: Bio snippet */}
        <p style={{
          margin: 0, fontSize: 13, lineHeight: 1.6,
          color: 'rgba(255,220,220,0.6)', fontWeight: 400,
          overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical'
        }}>
          {data?.tagline || data?.bio || 'Building digital experiences that inspire and push the boundaries of what\'s possible on the web.'}
        </p>

        {/* Row 3: Contact */}
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          {contact?.email && (
            <a href={`mailto:${contact.email}`} style={{
              display: 'flex', alignItems: 'center', gap: 8, fontSize: 13,
              color: 'rgba(255,220,220,0.8)', textDecoration: 'none', transition: 'color 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#ff6b6b'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255,220,220,0.8)'}
            >
              <FaEnvelope style={{ color: '#ff5555', fontSize: 12 }} /> {contact.email}
            </a>
          )}
          {contact?.phone && (
            <a href={`tel:${contact.phone}`} style={{
              display: 'flex', alignItems: 'center', gap: 8, fontSize: 13,
              color: 'rgba(255,220,220,0.8)', textDecoration: 'none', transition: 'color 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#ff6b6b'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255,220,220,0.8)'}
            >
              <FaPhone style={{ color: '#ff5555', fontSize: 12 }} /> {contact.phone}
            </a>
          )}
          {contact?.location && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'rgba(255,220,220,0.5)' }}>
              <FaMapMarkerAlt style={{ color: '#ff5555', fontSize: 12 }} /> {contact.location}
            </span>
          )}
        </div>

        {/* Row 4: Social + CV */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          {socialLinks?.slice(0, 6).map((link, i) => (
            <a
              key={i}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              title={link.platform}
              style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px',
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 8, color: 'rgba(255,255,255,0.8)',
                textDecoration: 'none', fontSize: 12, fontWeight: 500,
                transition: 'all 0.2s', cursor: 'pointer'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = `${link.color || '#ff4444'}18`;
                e.currentTarget.style.borderColor = `${link.color || '#ff4444'}40`;
                e.currentTarget.style.color = link.color || '#ff4444';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                e.currentTarget.style.color = 'rgba(255,255,255,0.8)';
              }}
            >
              <span style={{ fontSize: 14, display: 'flex' }}>{getIcon(link.icon)}</span> {link.platform}
            </a>
          ))}

          {(data?.cv_url || data?.cvUrl) && (
            <a
              href={data.cv_url || data.cvUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '6px 16px', borderRadius: 8,
                background: 'linear-gradient(135deg, rgba(255,68,68,0.8), rgba(255,100,100,0.8))',
                color: 'white', fontWeight: 600, fontSize: 12,
                textDecoration: 'none', cursor: 'pointer',
                transition: 'all 0.2s', boxShadow: '0 4px 12px rgba(255,68,68,0.2)',
                marginLeft: 'auto'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 6px 20px rgba(255,68,68,0.4)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
              onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(255,68,68,0.2)'; e.currentTarget.style.transform = 'translateY(0)' }}
            >
              <FaDownload style={{ fontSize: 10 }} /> CV
            </a>
          )}
        </div>
      </Html>
    </group>
  );
}
