import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { bookAppointment, fetchDoctors } from '../services/api';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30'
];

const VISIT_TYPES = ['in-person', 'video'];

const BookAppointmentPage = () => {
  const { token } = useAuth();

  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);

  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedAppointment, setBookedAppointment] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const data = await fetchDoctors();
        const list = data.doctors || [];
        setDoctors(list);
        if (list.length > 0) {
          const firstAvailable = list.find((d) => d.isAvailable) || list[0];
          setDoctorId(firstAvailable._id);
        }
      } catch (err) {
        setError(err.message || 'Unable to load doctors list.');
      } finally {
        setDoctorsLoading(false);
      }
    };

    loadDoctors();
  }, []);

  // Derive payable fee dynamically during render (never stored in separate state)
  const selectedDoctor = doctors.find((doc) => doc._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;
  const savings = selectedDoctor && visitType === 'video'
    ? selectedDoctor.consultationFee - payableFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedAppointment(null);
    setCopied(false);
    setSubmitting(true);

    try {
      const data = await bookAppointment(
        { doctorId, date, timeSlot, visitType },
        token
      );
      setBookedAppointment(data.appointment);
    } catch (err) {
      setError(err.message || 'Failed to book appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyNo = () => {
    if (!bookedAppointment) return;
    navigator.clipboard?.writeText(bookedAppointment.appointmentNo);
    setCopied(true);
  };

  return (
    <section className="page-container">
      <div className="page-header-row">
        <div>
          <span className="page-eyebrow">Concierge Scheduling</span>
          <h1 className="page-title">Book Appointment</h1>
          <p className="page-subtitle">
            Select a specialist, choose your time slot, and confirm your visit
          </p>
        </div>
        <Link to="/my-appointments" className="btn btn-outline">
          View My Appointments
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {bookedAppointment && (
        <div className="alert alert-success">
          <div>
            <strong>Appointment Confirmed!</strong> Appointment No:{' '}
            <span className="highlight-code">{bookedAppointment.appointmentNo}</span>{' '}
            • Fee: ₹{bookedAppointment.fee}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="button" className="btn btn-outline" onClick={handleCopyNo}>
              {copied ? 'Copied!' : 'Copy No'}
            </button>
            <Link to="/my-appointments" className="btn btn-teal">
              Go to My Appointments
            </Link>
          </div>
        </div>
      )}

      <div className="booking-layout">
        <div className="card">
          {doctorsLoading && <p className="loading-text">Loading available doctors...</p>}

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-group">
              <label htmlFor="doctor">1. Choose Specialist</label>
              <div className="doctor-picker-grid">
                {doctors.map((doc) => (
                  <button
                    key={doc._id}
                    type="button"
                    className={`doctor-pick-card ${doctorId === doc._id ? 'selected' : ''}`}
                    onClick={() => setDoctorId(doc._id)}
                  >
                    <div className="doctor-pick-name">{doc.name}</div>
                    <div className="doctor-pick-spec">{doc.specialization}</div>
                    <div className="doctor-pick-footer">
                      <span>₹{doc.consultationFee}</span>
                      <span className={`avail-tag ${doc.isAvailable ? 'avail-yes' : 'avail-no'}`}>
                        {doc.isAvailable ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
              <select
                id="doctor"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                disabled={doctorsLoading || doctors.length === 0}
                required
                style={{ marginTop: '0.35rem' }}
              >
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                    {!doc.isAvailable ? ' [Unavailable]' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="date">2. Select Date</label>
              <input
                id="date"
                type="date"
                value={date}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="timeSlot">3. Select Time Slot</label>
              <div className="slot-pills-grid">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`slot-pill ${timeSlot === slot ? 'selected' : ''}`}
                    onClick={() => setTimeSlot(slot)}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="visitType">4. Visit Type</label>
              <div className="visit-cards-grid">
                {VISIT_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={`visit-card ${visitType === type ? 'selected' : ''}`}
                    onClick={() => setVisitType(type)}
                  >
                    <div className="visit-card-title">
                      {type === 'in-person' ? 'In-Person Clinic Visit' : 'Video Consultation'}
                    </div>
                    <div className="visit-card-sub">
                      {type === 'in-person'
                        ? 'Standard consultation fee'
                        : 'Save 20% with online video'}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={submitting || doctorsLoading || !doctorId}
            >
              {submitting ? 'Confirming Reservation...' : 'Confirm & Book Appointment'}
            </button>
          </form>
        </div>

        <aside className="summary-card">
          <h2 className="section-title">Consultation Summary</h2>
          <p className="section-desc">Real-time fee preview before server confirmation.</p>

          <div className="summary-list">
            <div className="summary-row">
              <span>Specialist</span>
              <strong>{selectedDoctor ? selectedDoctor.name : '—'}</strong>
            </div>
            <div className="summary-row">
              <span>Department</span>
              <strong>{selectedDoctor ? selectedDoctor.specialization : '—'}</strong>
            </div>
            <div className="summary-row">
              <span>Date &amp; Time</span>
              <strong>{date} • {timeSlot}</strong>
            </div>
            <div className="summary-row">
              <span>Visit Mode</span>
              <strong>{visitType}</strong>
            </div>
            {savings > 0 && (
              <div className="summary-row">
                <span>Video Savings (20%)</span>
                <strong style={{ color: 'var(--teal)' }}>−₹{savings}</strong>
              </div>
            )}
          </div>

          <div className="fee-banner">
            <span>Payable fee:</span>
            <strong>₹{payableFee}</strong>
          </div>

          {visitType === 'video' && (
            <p className="discount-note">20% video consultation discount applied.</p>
          )}
        </aside>
      </div>
    </section>
  );
};

export default BookAppointmentPage;
