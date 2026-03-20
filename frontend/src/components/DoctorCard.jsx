import { Link } from 'react-router-dom';
import { Clock, DollarSign, Star, Briefcase } from 'lucide-react';
import './DoctorCard.css';

const typeColors = {
  'Full-time': 'badge-green',
  'Visiting': 'badge-blue',
  'On-call': 'badge-yellow',
};

export default function DoctorCard({ doctor }) {
  return (
    <div className="doctor-card card">
      <div className="doctor-card-header">
        <img
          src={doctor.image_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.name)}&background=2563eb&color=fff&size=80`}
          alt={doctor.name}
          className="doctor-avatar"
        />
        <div className="doctor-info">
          <h3 className="doctor-name">{doctor.name}</h3>
          <p className="doctor-spec">{doctor.specialization}</p>
          <span className={`badge ${typeColors[doctor.doctor_type] || 'badge-gray'}`}>
            {doctor.doctor_type}
          </span>
        </div>
      </div>

      <div className="doctor-card-body">
        {doctor.bio && <p className="doctor-bio">{doctor.bio}</p>}

        <div className="doctor-meta">
          <div className="meta-item">
            <Star size={14} className="meta-icon" />
            <span>{doctor.experience_years} yrs experience</span>
          </div>
          <div className="meta-item">
            <Clock size={14} className="meta-icon" />
            <span>{doctor.availability.start_time} – {doctor.availability.end_time}</span>
          </div>
          <div className="meta-item">
            <Briefcase size={14} className="meta-icon" />
            <span>{doctor.availability.days.slice(0, 3).join(', ')}{doctor.availability.days.length > 3 ? '...' : ''}</span>
          </div>
          <div className="meta-item fee">
            <DollarSign size={14} className="meta-icon" />
            <span>₹{doctor.consultation_fee} consultation</span>
          </div>
        </div>
      </div>

      <div className="doctor-card-footer">
        <Link to={`/book?doctor=${doctor.id}`} className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
          Book Appointment
        </Link>
      </div>
    </div>
  );
}
