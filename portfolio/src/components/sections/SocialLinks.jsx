import { motion } from 'framer-motion';
import {
  FaGithub, FaLinkedin, FaTwitter, FaInstagram,
  FaYoutube, FaDev, FaFacebook, FaDiscord,
  FaMedium, FaStackOverflow, FaTwitch, FaTiktok,
  FaArrowRight, FaGlobe
} from 'react-icons/fa';

const iconMap = {
  FaGithub: FaGithub,
  FaLinkedin: FaLinkedin,
  FaTwitter: FaTwitter,
  FaInstagram: FaInstagram,
  FaYoutube: FaYoutube,
  FaDev: FaDev,
  FaFacebook: FaFacebook,
  FaDiscord: FaDiscord,
  FaMedium: FaMedium,
  FaStackOverflow: FaStackOverflow,
  FaTwitch: FaTwitch,
  FaTiktok: FaTiktok
};

export default function SocialLinks({ data }) {
  const links = data || [];

  const getIcon = (iconName) => {
    const Icon = iconMap[iconName];
    return Icon ? <Icon /> : <FaGlobe />;
  };

  return (
    <section id="social" className="section">
      <div className="container">
        <motion.div
          className="section-title-wrapper"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
        >
          <p className="section-subtitle">Connect With Me</p>
          <h2 className="section-title gradient-text">Social & Platforms</h2>
          <p className="section-description">Find me across the web. Let's connect and build something amazing together.</p>
        </motion.div>

        <div className="social-grid">
          {links.map((link, index) => (
            <motion.a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="social-card"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              whileHover={{ scale: 1.03 }}
              style={{ '--card-color': link.color || '#00f5ff' }}
            >
              <span style={{ '--card-color': link.color || '#00f5ff' }}>
                <style>{`
                  .social-card:nth-child(${index + 1})::before { background: ${link.color || '#00f5ff'}; }
                `}</style>
              </span>
              <div
                className="social-card-icon"
                style={{
                  background: `${link.color}15`,
                  color: link.color
                }}
              >
                {getIcon(link.icon)}
              </div>
              <div className="social-card-info">
                <h4>{link.platform}</h4>
                <p>View Profile</p>
              </div>
              <FaArrowRight className="social-card-arrow" />
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
