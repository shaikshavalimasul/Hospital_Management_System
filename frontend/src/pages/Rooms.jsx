import { useEffect, useState } from 'react';
import api from '../api/axios';
import { BedDouble, CheckCircle, XCircle } from 'lucide-react';
import './Rooms.css';

const ROOM_INFO = {
  General: { color: 'badge-gray', icon: '🛏️', desc: 'Shared ward with basic amenities. Suitable for standard recovery.' },
  'Semi-Private': { color: 'badge-blue', icon: '🏥', desc: 'Two-bed room with AC and attached bathroom.' },
  Private: { color: 'badge-purple', icon: '⭐', desc: 'Fully private room with premium amenities and sofa.' },
  ICU: { color: 'badge-red', icon: '🚨', desc: 'Intensive Care Unit with 24/7 monitoring and dedicated nursing.' },
};

export default function Rooms() {
  const [availability, setAvailability] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/rooms/availability'),
      api.get('/rooms/'),
    ]).then(([avail, roomsRes]) => {
      setAvailability(avail.data);
      setRooms(roomsRes.data);
    }).finally(() => setLoading(false));
  }, []);

  const filtered = filterType ? rooms.filter(r => r.room_type === filterType) : rooms;

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div className="rooms-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Room & Bed Management</h1>
          <p className="page-subtitle">Real-time availability of hospital rooms and beds</p>
        </div>

        {/* Summary Cards */}
        <div className="rooms-summary">
          {availability.map(a => {
            const info = ROOM_INFO[a.room_type] || {};
            return (
              <div key={a.room_type} className="summary-stat card">
                <div className="stat-header">
                  <span className="stat-icon">{info.icon}</span>
                  <span className={`badge ${info.color}`}>{a.room_type}</span>
                </div>
                <div className="stat-numbers">
                  <span className="stat-available">{a.available}</span>
                  <span className="stat-total">/ {a.total} available</span>
                </div>
                <div className="stat-bar">
                  <div className="stat-bar-fill" style={{ width: `${(a.available / a.total) * 100}%`, background: a.available > 0 ? '#10b981' : '#ef4444' }} />
                </div>
                <p className="stat-cost">₹{a.cost_per_day}/day</p>
              </div>
            );
          })}
        </div>

        {/* Filter */}
        <div className="rooms-filter">
          <select className="form-input" value={filterType} onChange={e => setFilterType(e.target.value)} style={{ maxWidth: '200px' }}>
            <option value="">All Room Types</option>
            {Object.keys(ROOM_INFO).map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        {/* Room List */}
        <div className="rooms-grid">
          {filtered.map(room => {
            const info = ROOM_INFO[room.room_type] || {};
            return (
              <div key={room.id} className={`room-item card ${!room.is_available ? 'occupied' : ''}`}>
                <div className="room-item-header">
                  <div>
                    <span className="room-number">Room {room.room_number}</span>
                    <span className={`badge ${info.color}`} style={{ marginLeft: '0.5rem' }}>{room.room_type}</span>
                  </div>
                  <div className="room-status">
                    {room.is_available
                      ? <><CheckCircle size={16} color="#10b981" /><span className="available-text">Available</span></>
                      : <><XCircle size={16} color="#ef4444" /><span className="occupied-text">Occupied</span></>
                    }
                  </div>
                </div>
                <p className="room-item-desc">{info.desc}</p>
                <div className="room-amenities">
                  {room.amenities?.map((a, i) => <span key={i} className="amenity-tag">{a}</span>)}
                </div>
                <div className="room-item-footer">
                  <span className="room-floor">Floor {room.floor}</span>
                  <span className="room-price">₹{room.cost_per_day}/day</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
