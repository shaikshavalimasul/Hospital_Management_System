import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import WeatherCard from '../components/WeatherCard';
import toast from 'react-hot-toast';
import { ChevronRight, ChevronLeft, AlertCircle, CheckCircle, BedDouble } from 'lucide-react';
import './BookAppointment.css';

const STEPS = ['Select Doctor', 'Weather & Date', 'Time Slot', 'Admission', 'Confirm'];

const ROOM_TYPES = [
  { type: 'General', desc: 'Shared ward, basic amenities', color: 'badge-gray' },
  { type: 'Semi-Private', desc: '2-bed room with AC', color: 'badge-blue' },
  { type: 'Private', desc: 'Private room with all amenities', color: 'badge-purple' },
  { type: 'ICU', desc: '24/7 intensive monitoring', color: 'badge-red' },
];

export default function BookAppointment() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [step, setStep] = useState(0);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [isEmergency, setIsEmergency] = useState(false);
  const [needsAdmission, setNeedsAdmission] = useState(false);
  const [selectedRoomType, setSelectedRoomType] = useState('');
  const [admissionDays, setAdmissionDays] = useState(1);
  const [roomAvailability, setRoomAvailability] = useState([]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    api.get('/doctors/').then(r => {
      setDoctors(r.data);
      const preselect = searchParams.get('doctor');
      if (preselect) {
        const doc = r.data.find(d => d.id === preselect);
        if (doc) { setSelectedDoctor(doc); setStep(1); }
      }
    });
    api.get('/rooms/availability').then(r => setRoomAvailability(r.data));
  }, [user]);

  useEffect(() => {
    if (selectedDoctor && date) {
      setSlotsLoading(true);
      api.get(`/appointments/slots/${selectedDoctor.id}`, { params: { date } })
        .then(r => setSlots(r.data.slots || []))
        .catch(() => setSlots([]))
        .finally(() => setSlotsLoading(false));
    }
  }, [selectedDoctor, date]);

  const totalCost = () => {
    let cost = selectedDoctor?.consultation_fee || 0;
    if (needsAdmission && selectedRoomType) {
      const room = roomAvailability.find(r => r.room_type === selectedRoomType);
      if (room) cost += room.cost_per_day * admissionDays;
    }
    return cost;
  };

  const handleBook = async () => {
    setLoading(true);
    try {
      const payload = {
        doctor_id: selectedDoctor.id,
        date,
        time_slot: selectedSlot,
        is_emergency: isEmergency,
        notes,
        admission: needsAdmission
          ? { required: true, room_type: selectedRoomType, days: admissionDays }
          : { required: false },
      };
      const { data } = await api.post('/appointments/', payload);
      setBooking(data);
      setStep(5);
      toast.success('Appointment booked successfully!');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  const minDate = new Date().toISOString().split('T')[0];

  if (step === 5 && booking) {
    return (
      <div className="book-page">
        <div className="container">
          <div className="confirmation-card card">
            <div className="confirm-icon"><CheckCircle size={56} color="#10b981" /></div>
            <h2>Booking Confirmed!</h2>
            <p className="confirm-id">Booking ID: <strong>{booking.id}</strong></p>
            <div className="confirm-details">
              <div className="confirm-row"><span>Doctor</span><strong>{booking.doctor_name}</strong></div>
              <div className="confirm-row"><span>Specialization</span><strong>{booking.doctor_specialization}</strong></div>
              <div className="confirm-row"><span>Date</span><strong>{booking.date}</strong></div>
              <div className="confirm-row"><span>Time</span><strong>{booking.time_slot}</strong></div>
              <div className="confirm-row"><span>Type</span><strong>{booking.is_emergency ? '🚨 Emergency' : 'Regular'}</strong></div>
              {booking.admission?.required && (
                <>
                  <div className="confirm-row"><span>Room Type</span><strong>{booking.admission.room_type}</strong></div>
                  <div className="confirm-row"><span>Room No.</span><strong>{booking.admission.room_number}</strong></div>
                  <div className="confirm-row"><span>Days</span><strong>{booking.admission.days}</strong></div>
                </>
              )}
              <div className="confirm-row total"><span>Total Cost</span><strong>₹{booking.total_cost}</strong></div>
            </div>
            <div className="confirm-actions">
              <button className="btn btn-primary" onClick={() => navigate('/my-appointments')}>View My Appointments</button>
              <button className="btn btn-secondary" onClick={() => { setStep(0); setBooking(null); setSelectedDoctor(null); setDate(''); setSelectedSlot(''); setNeedsAdmission(false); setSelectedRoomType(''); }}>Book Another</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="book-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Book Appointment</h1>
        </div>

        {/* Stepper */}
        <div className="stepper">
          {STEPS.map((s, i) => (
            <div key={i} className={`step ${i === step ? 'active' : i < step ? 'done' : ''}`}>
              <div className="step-circle">{i < step ? '✓' : i + 1}</div>
              <span className="step-label">{s}</span>
              {i < STEPS.length - 1 && <div className="step-line" />}
            </div>
          ))}
        </div>

        <div className="book-content">
          {/* Step 0: Select Doctor */}
          {step === 0 && (
            <div className="step-panel">
              <h3 className="step-title">Select a Doctor</h3>
              <div className="emergency-toggle">
                <label className="toggle-label">
                  <input type="checkbox" checked={isEmergency} onChange={e => setIsEmergency(e.target.checked)} />
                  <AlertCircle size={16} color={isEmergency ? '#ef4444' : '#94a3b8'} />
                  <span>Emergency Appointment</span>
                  {isEmergency && <span className="badge badge-red">EMERGENCY</span>}
                </label>
              </div>
              <div className="doctor-select-grid">
                {doctors.map(d => (
                  <div
                    key={d.id}
                    className={`doctor-select-card card ${selectedDoctor?.id === d.id ? 'selected' : ''}`}
                    onClick={() => setSelectedDoctor(d)}
                  >
                    <img src={d.image_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(d.name)}&background=2563eb&color=fff`} alt={d.name} />
                    <div>
                      <p className="ds-name">{d.name}</p>
                      <p className="ds-spec">{d.specialization}</p>
                      <p className="ds-fee">₹{d.consultation_fee}</p>
                    </div>
                    {selectedDoctor?.id === d.id && <div className="selected-check">✓</div>}
                  </div>
                ))}
              </div>
              <div className="step-nav">
                <div />
                <button className="btn btn-primary" disabled={!selectedDoctor} onClick={() => setStep(1)}>
                  Next <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* Step 1: Weather & Date */}
          {step === 1 && (
            <div className="step-panel">
              <h3 className="step-title">Check Weather & Choose Date</h3>
              <div className="weather-date-grid">
                <WeatherCard />
                <div className="date-picker card">
                  <h4>Select Appointment Date</h4>
                  <p className="date-hint">Doctor available on: <strong>{selectedDoctor?.availability.days.join(', ')}</strong></p>
                  <input
                    type="date"
                    className="form-input"
                    min={minDate}
                    value={date}
                    onChange={e => { setDate(e.target.value); setSelectedSlot(''); }}
                  />
                </div>
              </div>
              <div className="step-nav">
                <button className="btn btn-secondary" onClick={() => setStep(0)}><ChevronLeft size={16} /> Back</button>
                <button className="btn btn-primary" disabled={!date} onClick={() => setStep(2)}>
                  Next <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Time Slot */}
          {step === 2 && (
            <div className="step-panel">
              <h3 className="step-title">Choose Time Slot</h3>
              <p className="step-subtitle">Available slots for {date}</p>
              {slotsLoading ? (
                <div className="loading-center"><div className="spinner" /></div>
              ) : slots.length === 0 ? (
                <div className="no-slots">No available slots for this date. Please choose another date.</div>
              ) : (
                <div className="slots-grid">
                  {slots.map(s => (
                    <button
                      key={s}
                      className={`slot-btn ${selectedSlot === s ? 'selected' : ''}`}
                      onClick={() => setSelectedSlot(s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
              <div className="step-nav">
                <button className="btn btn-secondary" onClick={() => setStep(1)}><ChevronLeft size={16} /> Back</button>
                <button className="btn btn-primary" disabled={!selectedSlot} onClick={() => setStep(3)}>
                  Next <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Admission */}
          {step === 3 && (
            <div className="step-panel">
              <h3 className="step-title">Admission Required?</h3>
              <div className="admission-toggle">
                <button className={`admission-btn ${!needsAdmission ? 'active' : ''}`} onClick={() => setNeedsAdmission(false)}>No, Outpatient</button>
                <button className={`admission-btn ${needsAdmission ? 'active' : ''}`} onClick={() => setNeedsAdmission(true)}><BedDouble size={16} /> Yes, Admit Me</button>
              </div>

              {needsAdmission && (
                <div className="room-selection">
                  <h4>Select Room Type</h4>
                  <div className="room-grid">
                    {ROOM_TYPES.map(rt => {
                      const avail = roomAvailability.find(r => r.room_type === rt.type);
                      const isAvail = avail && avail.available > 0;
                      return (
                        <div
                          key={rt.type}
                          className={`room-card card ${selectedRoomType === rt.type ? 'selected' : ''} ${!isAvail ? 'unavailable' : ''}`}
                          onClick={() => isAvail && setSelectedRoomType(rt.type)}
                        >
                          <div className="room-header">
                            <span className={`badge ${rt.color}`}>{rt.type}</span>
                            {!isAvail && <span className="badge badge-red">Full</span>}
                          </div>
                          <p className="room-desc">{rt.desc}</p>
                          <p className="room-cost">₹{avail?.cost_per_day || '—'}/day</p>
                          <p className="room-avail">{avail?.available || 0} of {avail?.total || 0} available</p>
                        </div>
                      );
                    })}
                  </div>
                  {selectedRoomType && (
                    <div className="form-group" style={{ marginTop: '1rem', maxWidth: '200px' }}>
                      <label className="form-label">Number of Days</label>
                      <input type="number" className="form-input" min={1} max={30} value={admissionDays} onChange={e => setAdmissionDays(Number(e.target.value))} />
                    </div>
                  )}
                </div>
              )}

              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label className="form-label">Additional Notes (optional)</label>
                <textarea className="form-input" rows={3} placeholder="Any symptoms or special requirements..." value={notes} onChange={e => setNotes(e.target.value)} />
              </div>

              <div className="step-nav">
                <button className="btn btn-secondary" onClick={() => setStep(2)}><ChevronLeft size={16} /> Back</button>
                <button
                  className="btn btn-primary"
                  disabled={needsAdmission && !selectedRoomType}
                  onClick={() => setStep(4)}
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Confirm */}
          {step === 4 && (
            <div className="step-panel">
              <h3 className="step-title">Confirm Booking</h3>
              <div className="summary-card card">
                <h4>Booking Summary</h4>
                <div className="summary-rows">
                  <div className="summary-row"><span>Doctor</span><strong>{selectedDoctor?.name}</strong></div>
                  <div className="summary-row"><span>Specialization</span><strong>{selectedDoctor?.specialization}</strong></div>
                  <div className="summary-row"><span>Date</span><strong>{date}</strong></div>
                  <div className="summary-row"><span>Time</span><strong>{selectedSlot}</strong></div>
                  <div className="summary-row"><span>Type</span><strong>{isEmergency ? '🚨 Emergency' : 'Regular'}</strong></div>
                  <div className="summary-row"><span>Consultation Fee</span><strong>₹{selectedDoctor?.consultation_fee}</strong></div>
                  {needsAdmission && selectedRoomType && (
                    <>
                      <div className="summary-row"><span>Room Type</span><strong>{selectedRoomType}</strong></div>
                      <div className="summary-row"><span>Days</span><strong>{admissionDays}</strong></div>
                      <div className="summary-row">
                        <span>Room Cost</span>
                        <strong>₹{(roomAvailability.find(r => r.room_type === selectedRoomType)?.cost_per_day || 0) * admissionDays}</strong>
                      </div>
                    </>
                  )}
                  <div className="summary-row total"><span>Total Cost</span><strong>₹{totalCost()}</strong></div>
                </div>
              </div>
              <div className="step-nav">
                <button className="btn btn-secondary" onClick={() => setStep(3)}><ChevronLeft size={16} /> Back</button>
                <button className="btn btn-success btn-lg" onClick={handleBook} disabled={loading}>
                  {loading ? 'Booking...' : '✓ Confirm Booking'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
