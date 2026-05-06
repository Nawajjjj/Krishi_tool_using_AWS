import { Link } from "react-router-dom";

function Home() {
  return (
    <>
      {/* SECTION 1: HERO */}
      <section id="hero" className="hero">
        <span className="hero-tag">The new standard in farming</span>
        <h1>Apna Equipment Rent Pe Do, <br/>Kamaai Badhao.</h1>
        <p>India's trusted agricultural equipment rental platform. Empowering farmers with modern tools and extra income.</p>
        <div className="hero-buttons">
          <Link to="/list-equipment" className="btn btn-primary">List Your Equipment</Link>
          <Link to="/chatbot" className="btn btn-outline" id="hero-outline-btn">Ask Assistant</Link>
        </div>
      </section>

      {/* SECTION 2: HOW IT WORKS */}
      <section id="how-it-works">
        <div className="section-header">
          <h2 className="section-title">How It Works</h2>
        </div>
        <div className="steps-grid">
          <div className="step-card">
            <div className="step-num">01</div>
            <h3>Register Equipment</h3>
            <p>Add your tractor or agricultural tools to our platform securely and set your rent price.</p>
          </div>
          <div className="step-card">
            <div className="step-num">02</div>
            <h3>Set Availability</h3>
            <p>Manage your calendar and let local farmers know exactly when your equipment is free to rent.</p>
          </div>
          <div className="step-card">
            <div className="step-num">03</div>
            <h3>Start Earning</h3>
            <p>Receive booking requests locally, rent out your machinery securely, and maximize your earnings.</p>
          </div>
        </div>
      </section>

      {/* SECTION 6: STATS BAR */}
      <section className="stats-section" id="stats">
        <div className="stats-grid">
          <div className="stat-item">
            <span>500+</span>
            Equipment Listed
          </div>
          <div className="stat-item">
            <span>12K</span>
            Owners Registered
          </div>
          <div className="stat-item">
            <span>50+</span>
            Districts Covered
          </div>
          <div className="stat-item">
            <span>4.8</span>
            Average Rating
          </div>
        </div>
      </section>
    </>
  );
}

export default Home;