import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaBriefcase, FaPaperPlane } from 'react-icons/fa';

export default function Contact({ data }) {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Since there's no backend, show a success message and construct a mailto link
    const subject = encodeURIComponent(`Portfolio Contact from ${formData.name}`);
    const body = encodeURIComponent(`Name: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`);
    window.open(`mailto:${data?.email || ''}?subject=${subject}&body=${body}`, '_self');
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  const contactCards = [
    { icon: <FaEnvelope />, label: 'Email', value: data?.email || 'Not set' },
    { icon: <FaPhone />, label: 'Phone', value: data?.phone || 'Not set' },
    { icon: <FaMapMarkerAlt />, label: 'Location', value: data?.location || 'Not set' },
    { icon: <FaBriefcase />, label: 'Status', value: data?.availability || 'Available' }
  ];

  return (
    <section id="contact" className="section">
      <div className="container">
        <div className="bg-glow bg-glow-primary" style={{ width: 350, height: 350, top: '20%', right: '10%' }} />

        <motion.div
          className="section-title-wrapper"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
        >
          <p className="section-subtitle">Get In Touch</p>
          <h2 className="section-title gradient-text">Let's Work Together</h2>
          <p className="section-description">Have a project in mind or want to collaborate? I'd love to hear from you!</p>
        </motion.div>

        <div className="contact-grid">
          <motion.div
            className="contact-info-cards"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            {contactCards.map((card, index) => (
              <motion.div
                key={index}
                className="contact-info-card"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <div className="contact-info-icon">{card.icon}</div>
                <div className="contact-info-text">
                  <h4>{card.label}</h4>
                  <p>{card.value}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.form
            className="contact-form"
            onSubmit={handleSubmit}
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h3>Send a Message</h3>

            <div className="form-group">
              <label htmlFor="contact-name">Your Name</label>
              <input
                id="contact-name"
                type="text"
                className="form-input"
                placeholder="John Doe"
                value={formData.name}
                onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="contact-email">Your Email</label>
              <input
                id="contact-email"
                type="email"
                className="form-input"
                placeholder="john@example.com"
                value={formData.email}
                onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                className="form-textarea"
                placeholder="Tell me about your project..."
                value={formData.message}
                onChange={e => setFormData(prev => ({ ...prev, message: e.target.value }))}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              {submitted ? '✓ Opening Mail Client...' : <><FaPaperPlane /> Send Message</>}
            </button>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
