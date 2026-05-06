import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

function Layout({ children }) {
  const [menuActive, setMenuActive] = useState(false);
  const location = useLocation();

  const toggleMenu = () => {
    setMenuActive(!menuActive);
  };

  const closeMenu = () => {
    setMenuActive(false);
  };

  // Allow scrolling to sections if on home page
  const handleNavClick = (e, targetHash) => {
    if (location.pathname === "/" && targetHash) {
      e.preventDefault();
      closeMenu();
      document.querySelector(targetHash)?.scrollIntoView({ behavior: "smooth" });
    } else {
      closeMenu();
    }
  };

  return (
    <>
      <header>
        <div className="nav-container">
          <Link to="/" className="logo" onClick={closeMenu}>🌾 Krishi Sakhi Rentals</Link>
          <nav className="nav-links">
            <Link to="/">Home</Link>
            <Link to="/#how-it-works" onClick={(e) => handleNavClick(e, '#how-it-works')}>How It Works</Link>
            <Link to="/equipment">Equipment</Link>
            <Link to="/list-equipment">List Karo</Link>
            <Link to="/chatbot">Chatbot</Link>
          </nav>
          <div className="menu-toggle" id="mobile-menu-btn" onClick={toggleMenu}>☰</div>
        </div>
        <div className={`mobile-menu ${menuActive ? 'active' : ''}`} id="mobile-menu">
          <Link to="/" onClick={closeMenu}>Home</Link>
          <Link to="/#how-it-works" onClick={(e) => handleNavClick(e, '#how-it-works')}>How It Works</Link>
          <Link to="/equipment" onClick={closeMenu}>Equipment</Link>
          <Link to="/list-equipment" onClick={closeMenu}>List Karo</Link>
          <Link to="/chatbot" onClick={closeMenu}>Chatbot</Link>
        </div>
      </header>

      {children}

      <footer>
        <div className="footer-content">
          <div className="footer-grid">
            <div className="footer-about">
              <div className="footer-logo">🌾 Krishi Sakhi Rentals</div>
              <p>We are dedicated to bringing technological advancement and extra income to Indian farmers by creating a seamless rental marketplace for agricultural equipment.</p>
            </div>
            
            <div className="footer-links">
              <h4>Quick Links</h4>
              <Link to="/">Home</Link>
              <Link to="/equipment">Browse Equipment</Link>
              <Link to="/list-equipment">List Equipment</Link>
              <Link to="/chatbot">AI Assistant</Link>
            </div>
            
            <div className="footer-contact">
              <h4>Contact Us</h4>
              <div className="helpline">📞 7379255333</div>
              <div>✉️ nawazzz2004@gmail.com</div>
              {/* <div className="social-icons" style={{marginTop: '1rem'}}>
                <span>📘</span>
                <span>📸</span>
                <span>📺</span>
              </div> */}
            </div>
          </div>
          <div className="copyright">
            © 2026 Krishi Sakhi Rentals — Kisan Ka Digital Dost 🌾
          </div>
        </div>
      </footer>
    </>
  );
}

export default Layout;