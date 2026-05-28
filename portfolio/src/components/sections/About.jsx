import { motion } from 'framer-motion';
import { FaUser } from 'react-icons/fa';

export default function About({ data }) {
  const stats = [
    { number: data?.years_experience || data?.yearsExperience || 0, label: 'Years Exp.' },
    { number: data?.projects_completed || data?.projectsCompleted || 0, label: 'Projects' },
    { number: data?.happy_clients || data?.happyClients || 0, label: 'Clients' }
  ];

  return (
    <section id="about" className="section">
      <div className="container">
        {/* Background Glows */}
        <div className="bg-glow bg-glow-primary" style={{ width: 300, height: 300, top: '10%', right: '-5%' }} />
        <div className="bg-glow bg-glow-secondary" style={{ width: 250, height: 250, bottom: '10%', left: '-5%' }} />

        <motion.div
          className="section-title-wrapper"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
        >
          <p className="section-subtitle">About Me</p>
          <h2 className="section-title gradient-text">Get To Know Me</h2>
          <p className="section-description">Discover my journey, passions, and what drives me to create amazing digital experiences.</p>
        </motion.div>

        <div className="about-grid">
          <motion.div
            className="about-image-wrapper"
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.7 }}
          >
            <div className="about-image-container glass">
              {(data?.avatar_url || data?.avatarUrl) ? (
                <img src={data.avatar_url || data.avatarUrl} alt={data?.name || 'Profile'} className="about-avatar" />
              ) : (
                <FaUser className="about-avatar-placeholder" />
              )}
            </div>
            <div className="about-image-decoration"></div>
          </motion.div>

          <motion.div
            className="about-text"
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.7 }}
          >
            <h3 className="gradient-text-alt">{data?.title || 'Developer'}</h3>
            <h2>Passionate About Building<br />The Future of Web</h2>
            <p>{data?.bio || 'No bio available yet.'}</p>

            <div className="about-stats">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  className="stat-item"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
                >
                  <div className="stat-number">{stat.number}+</div>
                  <div className="stat-label">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
