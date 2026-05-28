import { motion } from 'framer-motion';
import { FaCode, FaServer, FaTools, FaPalette } from 'react-icons/fa';

const categoryIcons = {
  'Frontend': <FaCode />,
  'Backend': <FaServer />,
  'DevOps & Tools': <FaTools />,
  'Design & Other': <FaPalette />
};

export default function Skills({ data }) {
  const skills = data || [];

  return (
    <section id="skills" className="section">
      <div className="container">
        <div className="bg-glow bg-glow-accent" style={{ width: 350, height: 350, top: '20%', left: '10%' }} />

        <motion.div
          className="section-title-wrapper"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
        >
          <p className="section-subtitle">My Skills</p>
          <h2 className="section-title gradient-text">Technical Expertise</h2>
          <p className="section-description">A comprehensive overview of my technical skills and proficiency levels.</p>
        </motion.div>

        <div className="skills-grid">
          {skills.map((category, catIndex) => (
            <motion.div
              key={category.id}
              className="skill-category-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: catIndex * 0.1 }}
            >
              <div className="skill-category-title">
                <span className="skill-category-icon">
                  {categoryIcons[category.category] || <FaCode />}
                </span>
                {category.category}
              </div>

              {category.items.map((skill, skillIndex) => (
                <div key={skillIndex} className="skill-item">
                  <div className="skill-header">
                    <span className="skill-name">{skill.name}</span>
                    <span className="skill-level">{skill.level}%</span>
                  </div>
                  <div className="skill-bar">
                    <motion.div
                      className="skill-bar-fill"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${skill.level}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.2, delay: 0.3 + skillIndex * 0.1, ease: 'easeOut' }}
                    />
                  </div>
                </div>
              ))}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
