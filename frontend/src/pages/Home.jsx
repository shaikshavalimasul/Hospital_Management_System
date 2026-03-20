import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import WeatherCard from '../components/WeatherCard';
import { Activity, Calendar, BedDouble, Users, Shield, Clock, ChevronRight } from 'lucide-react';
import './Home.css';

const features = [
  { icon: <Users size={24} />, title: 'Expert Doctors', desc: 'Browse specialists across all medical fields' },
  { icon: <Calendar size={24} />, title: 'Easy Booking', desc: 'Book appointments in minutes, 24/7' },
  { icon: <BedDouble size={24} />, title: 'Bed Management', desc: 'Real-time room and bed availability' },
  { icon: <Shield size={24} />, title: 'Emergency Care', desc: 'Priority emergency appointment booking' },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-content">
            <div className="hero-badge badge badge-blue">🏥 Trusted Healthcare Platform</div>
            <h1 className="hero-title">Your Health, Our <span className="text-primary">Priority</span></h1>
            <p className="hero-subtitle">
              Book appointments with top specialists, manage admissions, and get real-time weather updates before your visit — all in one place.
            </p>
            <div className="hero-actions">
              <Link to="/doctors" className="btn btn-primary btn-lg">
                Find Doctors <ChevronRight size={18} />
              </Link>
              {!user && (
                <Link to="/register" className="btn btn-secondary btn-lg">Get Started</Link>
              )}
              {user && (
                <Link to="/book" className="btn btn-secondary btn-lg">
                  <Calendar size={18} /> Book Appointment
                </Link>
              )}
            </div>
            <div className="hero-stats">
              <div className="stat"><span className="stat-num">50+</span><span className="stat-label">Doctors</span></div>
              <div className="stat"><span className="stat-num">1000+</span><span className="stat-label">Patients</span></div>
              <div className="stat"><span className="stat-num">24/7</span><span className="stat-label">Emergency</span></div>
            </div>
          </div>
          <div className="hero-weather">
            <p className="weather-title"><Clock size={14} /> Current Hospital Weather</p>
            <WeatherCard />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="container">
          <h2 className="section-title">Why Choose MediCare HMS?</h2>
          <div className="grid-4">
            {features.map((f, i) => (
              <div key={i} className="feature-card card">
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container cta-inner">
          <div>
            <h2>Ready to book your appointment?</h2>
            <p>Join thousands of patients who trust MediCare HMS for their healthcare needs.</p>
          </div>
          <Link to={user ? '/book' : '/register'} className="btn btn-primary btn-lg">
            {user ? 'Book Now' : 'Sign Up Free'} <ChevronRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
