import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Users, Calendar, BedDouble, TrendingUp, Plus, Trash2, Edit } from 'lucide-react';
import './Admin.css';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const emptyDoctor = {
  name: '', specialization: '', doctor_type: 'Full-time', consultation_fee: 500,
  experience_years: 5, bio: '', image_url: '',
  availability: { days: [], start_time: '09:00', end_time: '17:00' },
};

const emptyRoom = { room_number: '', room_type: 'General', cost_per_day: 1500, floor: 1, is_available: true, amenities: [] };

export default function Admin() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('analytics');
  const [analytics, setAnalytics] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [showDoctorForm, setShowDoctorForm] = useState(false);
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [doctorForm, setDoctorForm] = useState(emptyDoctor);
  const [roomForm, setRoomForm] = useState(emptyRoom);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [editingRoom, setEditingRoom] = useState(null);

  useEffect(() => {
    if (!user || user.role !== 'admin') { navigate('/'); return; }
    loadAll();
  }, [user]);

  const loadAll = () => {
    api.get('/appointments/analytics/summary').then(r => setAnalytics(r.data));
    api.get('/doctors/').then(r => setDoctors(r.data));
    api.get('/rooms/').then(r => setRooms(r.data));
  };

  const saveDoctor = async (e) => {
    e.preventDefault();
    try {
      if (editingDoctor) {
        await api.put(`/doctors/${editingDoctor}`, doctorForm);
        toast.success('Doctor updated');
      } else {
        await api.post('/doctors/', doctorForm);
        toast.success('Doctor added');
      }
      setShowDoctorForm(false); setDoctorForm(emptyDoctor); setEditingDoctor(null);
      api.get('/doctors/').then(r => setDoctors(r.data));
    } catch (err) { toast.error(err.response?.data?.detail || 'Failed'); }
  };

  const deleteDoctor = async (id) => {
    if (!confirm('Delete this doctor?')) return;
    await api.delete(`/doctors/${id}`);
    setDoctors(prev => prev.filter(d => d.id !== id));
    toast.success('Doctor deleted');
  };

  const saveRoom = async (e) => {
    e.preventDefault();
    try {
      if (editingRoom) {
        await api.put(`/rooms/${editingRoom}`, roomForm);
        toast.success('Room updated');
      } else {
        await api.post('/rooms/', roomForm);
        toast.success('Room added');
      }
      setShowRoomForm(false); setRoomForm(emptyRoom); setEditingRoom(null);
      api.get('/rooms/').then(r => setRooms(r.data));
    } catch (err) { toast.error(err.response?.data?.detail || 'Failed'); }
  };

  const deleteRoom = async (id) => {
    if (!confirm('Delete this room?')) return;
    await api.delete(`/rooms/${id}`);
    setRooms(prev => prev.filter(r => r.id !== id));
    toast.success('Room deleted');
  };

  const toggleDay = (day) => {
    const days = doctorForm.availability.days;
    setDoctorForm({ ...doctorForm, availability: { ...doctorForm.availability, days: days.includes(day) ? days.filter(d => d !== day) : [...days, day] } });
  };

  return (
    <div className="admin-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Admin Dashboard</h1>
        </div>

        <div className="admin-tabs">
          {['analytics', 'doctors', 'rooms'].map(t => (
            <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t === 'analytics' && <TrendingUp size={16} />}
              {t === 'doctors' && <Users size={16} />}
              {t === 'rooms' && <BedDouble size={16} />}
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* Analytics */}
        {tab === 'analytics' && analytics && (
          <div className="analytics-section">
            <div className="analytics-stats">
              {[
                { label: 'Total Appointments', value: analytics.total, icon: <Calendar size={20} />, color: 'blue' },
                { label: 'Confirmed', value: analytics.confirmed, icon: <Calendar size={20} />, color: 'green' },
                { label: 'Cancelled', value: analytics.cancelled, icon: <Calendar size={20} />, color: 'red' },
                { label: 'Emergency', value: analytics.emergency, icon: <Calendar size={20} />, color: 'yellow' },
              ].map((s, i) => (
                <div key={i} className={`analytics-stat card stat-${s.color}`}>
                  <div className="as-icon">{s.icon}</div>
                  <div className="as-value">{s.value}</div>
                  <div className="as-label">{s.label}</div>
                </div>
              ))}
            </div>
            <div className="card daily-chart">
              <h3>Appointments by Date (Last 30 days)</h3>
              <div className="chart-bars">
                {analytics.daily_counts.slice(0, 14).reverse().map((d, i) => (
                  <div key={i} className="chart-bar-wrap">
                    <div className="chart-bar" style={{ height: `${Math.max(8, (d.count / Math.max(...analytics.daily_counts.map(x => x.count))) * 120)}px` }} title={`${d.date}: ${d.count}`} />
                    <span className="chart-label">{d.date?.slice(5)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Doctors */}
        {tab === 'doctors' && (
          <div>
            <div className="section-actions">
              <button className="btn btn-primary" onClick={() => { setShowDoctorForm(true); setDoctorForm(emptyDoctor); setEditingDoctor(null); }}>
                <Plus size={16} /> Add Doctor
              </button>
            </div>

            {showDoctorForm && (
              <div className="form-card card">
                <h3>{editingDoctor ? 'Edit Doctor' : 'Add Doctor'}</h3>
                <form onSubmit={saveDoctor} className="admin-form">
                  <div className="form-row">
                    <div className="form-group"><label className="form-label">Name</label><input className="form-input" value={doctorForm.name} onChange={e => setDoctorForm({ ...doctorForm, name: e.target.value })} required /></div>
                    <div className="form-group"><label className="form-label">Specialization</label><input className="form-input" value={doctorForm.specialization} onChange={e => setDoctorForm({ ...doctorForm, specialization: e.target.value })} required /></div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Type</label>
                      <select className="form-input" value={doctorForm.doctor_type} onChange={e => setDoctorForm({ ...doctorForm, doctor_type: e.target.value })}>
                        {['Full-time', 'Visiting', 'On-call'].map(t => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                    <div className="form-group"><label className="form-label">Consultation Fee (₹)</label><input type="number" className="form-input" value={doctorForm.consultation_fee} onChange={e => setDoctorForm({ ...doctorForm, consultation_fee: Number(e.target.value) })} required /></div>
                    <div className="form-group"><label className="form-label">Experience (years)</label><input type="number" className="form-input" value={doctorForm.experience_years} onChange={e => setDoctorForm({ ...doctorForm, experience_years: Number(e.target.value) })} required /></div>
                  </div>
                  <div className="form-row">
                    <div className="form-group"><label className="form-label">Start Time</label><input type="time" className="form-input" value={doctorForm.availability.start_time} onChange={e => setDoctorForm({ ...doctorForm, availability: { ...doctorForm.availability, start_time: e.target.value } })} /></div>
                    <div className="form-group"><label className="form-label">End Time</label><input type="time" className="form-input" value={doctorForm.availability.end_time} onChange={e => setDoctorForm({ ...doctorForm, availability: { ...doctorForm.availability, end_time: e.target.value } })} /></div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Available Days</label>
                    <div className="days-picker">
                      {DAYS.map(d => (
                        <button type="button" key={d} className={`day-btn ${doctorForm.availability.days.includes(d) ? 'active' : ''}`} onClick={() => toggleDay(d)}>{d.slice(0, 3)}</button>
                      ))}
                    </div>
                  </div>
                  <div className="form-group"><label className="form-label">Bio</label><textarea className="form-input" rows={2} value={doctorForm.bio} onChange={e => setDoctorForm({ ...doctorForm, bio: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Image URL</label><input className="form-input" value={doctorForm.image_url} onChange={e => setDoctorForm({ ...doctorForm, image_url: e.target.value })} /></div>
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary">Save</button>
                    <button type="button" className="btn btn-secondary" onClick={() => setShowDoctorForm(false)}>Cancel</button>
                  </div>
                </form>
              </div>
            )}

            <div className="admin-table card">
              <table>
                <thead><tr><th>Name</th><th>Specialization</th><th>Type</th><th>Fee</th><th>Actions</th></tr></thead>
                <tbody>
                  {doctors.map(d => (
                    <tr key={d.id}>
                      <td>{d.name}</td>
                      <td>{d.specialization}</td>
                      <td><span className="badge badge-blue">{d.doctor_type}</span></td>
                      <td>₹{d.consultation_fee}</td>
                      <td className="table-actions">
                        <button className="btn btn-secondary btn-sm" onClick={() => { setDoctorForm({ ...d, availability: d.availability }); setEditingDoctor(d.id); setShowDoctorForm(true); }}><Edit size={14} /></button>
                        <button className="btn btn-danger btn-sm" onClick={() => deleteDoctor(d.id)}><Trash2 size={14} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Rooms */}
        {tab === 'rooms' && (
          <div>
            <div className="section-actions">
              <button className="btn btn-primary" onClick={() => { setShowRoomForm(true); setRoomForm(emptyRoom); setEditingRoom(null); }}>
                <Plus size={16} /> Add Room
              </button>
            </div>

            {showRoomForm && (
              <div className="form-card card">
                <h3>{editingRoom ? 'Edit Room' : 'Add Room'}</h3>
                <form onSubmit={saveRoom} className="admin-form">
                  <div className="form-row">
                    <div className="form-group"><label className="form-label">Room Number</label><input className="form-input" value={roomForm.room_number} onChange={e => setRoomForm({ ...roomForm, room_number: e.target.value })} required /></div>
                    <div className="form-group">
                      <label className="form-label">Room Type</label>
                      <select className="form-input" value={roomForm.room_type} onChange={e => setRoomForm({ ...roomForm, room_type: e.target.value })}>
                        {['General', 'Semi-Private', 'Private', 'ICU'].map(t => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                    <div className="form-group"><label className="form-label">Cost/Day (₹)</label><input type="number" className="form-input" value={roomForm.cost_per_day} onChange={e => setRoomForm({ ...roomForm, cost_per_day: Number(e.target.value) })} required /></div>
                    <div className="form-group"><label className="form-label">Floor</label><input type="number" className="form-input" value={roomForm.floor} onChange={e => setRoomForm({ ...roomForm, floor: Number(e.target.value) })} /></div>
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary">Save</button>
                    <button type="button" className="btn btn-secondary" onClick={() => setShowRoomForm(false)}>Cancel</button>
                  </div>
                </form>
              </div>
            )}

            <div className="admin-table card">
              <table>
                <thead><tr><th>Room No.</th><th>Type</th><th>Floor</th><th>Cost/Day</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {rooms.map(r => (
                    <tr key={r.id}>
                      <td>{r.room_number}</td>
                      <td>{r.room_type}</td>
                      <td>{r.floor}</td>
                      <td>₹{r.cost_per_day}</td>
                      <td><span className={`badge ${r.is_available ? 'badge-green' : 'badge-red'}`}>{r.is_available ? 'Available' : 'Occupied'}</span></td>
                      <td className="table-actions">
                        <button className="btn btn-secondary btn-sm" onClick={() => { setRoomForm(r); setEditingRoom(r.id); setShowRoomForm(true); }}><Edit size={14} /></button>
                        <button className="btn btn-danger btn-sm" onClick={() => deleteRoom(r.id)}><Trash2 size={14} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
