import { FaGithub, FaLinkedin, FaTwitter, FaHeart, FaArrowUp } from 'react-icons/fa';

export default function Footer({ data }) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const socialIcons = (data?.socialLinks || []).slice(0, 4);

  return (
    <>
      <footer className="footer">
        <div className="container">
          <div className="footer-inner">
            <p className="footer-text">
              © {new Date().getFullYear()} <span>{data?.profile?.name || 'Junaid'}</span>. Crafted with <FaHeart style={{ color: 'var(--color-accent)', display: 'inline', verticalAlign: 'middle', margin: '0 4px' }} /> and code.
            </p>
            <div className="footer-links">
              {socialIcons.map(link => {
                const icons = { FaGithub: FaGithub, FaLinkedin: FaLinkedin, FaTwitter: FaTwitter };
                const Icon = icons[link.icon] || FaGithub;
                return (
                  <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer">
                    <Icon />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </footer>

      <button className="back-to-top" onClick={scrollToTop} aria-label="Back to top">
        <FaArrowUp />
      </button>
    </>
  );
}
