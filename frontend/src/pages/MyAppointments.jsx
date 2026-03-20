import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Calendar, Clock, User, BedDouble, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import './MyAppointments.css';

const statusConfig = {
  confirmed: { color: 'badge-green', icon: <CheckCircle size={14} /> },
  pending: { color: 'badge-yellow', icon: <Clock size={14} /> },
  cancelled: { color: 'badge-red', icon: <XCircle size={14} /> },
  completed: { color: 'badge-blue', icon: <CheckCircle size={14} /> },
};

export default function MyAppointments() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    api.get('/appointments/my').then(r => setAppointments(r.data)).finally(() => setLoading(false));
  }, [user]);

  const cancel = async (id) => {
    if (!confirm('Cancel this appointment?')) return;
    try {
      await api.put(`/appointments/${id}/cancel`);
      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'cancelled' } : a));
      toast.success('Appointment cancelled');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to cancel');
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div className="my-appts-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">My Appointments</h1>
          <p className="page-subtitle">{appointments.length} appointment{appointments.length !== 1 ? 's' : ''} total</p>
        </div>

        {appointments.length === 0 ? (
          <div className="empty-state card">
            <Calendar size={48} color="#94a3b8" />
            <p>No appointments yet</p>
            <button className="btn btn-primary" onClick={() => navigate('/book')}>Book Appointment</button>
          </div>
        ) : (
          <div className="appts-list">
            {appointments.map(a => {
              const sc = statusConfig[a.status] || statusConfig.pending;
              return (
                <div key={a.id} className={`appt-card card ${a.status}`}>
                  <div className="appt-header">
                    <div className="appt-doctor">
                      <User size={16} />
                      <div>
                        <p className="appt-doctor-name">{a.doctor_name}</p>
                        <p className="appt-spec">{a.doctor_specialization}</p>
                      </div>
                    </div>
                    <div className="appt-badges">
                      {a.is_emergency && <span className="badge badge-red"><AlertCircle size={12} />Emergency</span>}
                      <span className={`badge ${sc.color}`}>{sc.icon}{a.status}</span>
                    </div>
                  </div>

                  <div className="appt-details">
                    <div className="appt-detail"><Calendar size={14} /><span>{a.date}</span></div>
                    <div className="appt-detail"><Clock size={14} /><span>{a.time_slot}</span></div>
                    {a.admission?.required && (
                      <div className="appt-detail"><BedDouble size={14} /><span>{a.admission.room_type} – Room {a.admission.room_number}</span></div>
                    )}
                  </div>

                  <div className="appt-footer">
                    <span className="appt-cost">Total: ₹{a.total_cost}</span>
                    {a.status === 'confirmed' && (
                      <button className="btn btn-danger btn-sm" onClick={() => cancel(a.id)}>Cancel</button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
