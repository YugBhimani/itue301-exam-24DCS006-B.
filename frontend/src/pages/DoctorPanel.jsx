import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  fetchDoctors,
  updateAppointmentStatus,
  updateDoctorAvailability
} from '../services/api';

const FORWARD_STATUS_OPTIONS = ['checked-in', 'in-consultation', 'completed'];

const DoctorPanel = () => {
  const { token } = useAuth();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [availabilityMessage, setAvailabilityMessage] = useState('');
  const [availabilityError, setAvailabilityError] = useState('');

  const [appointmentId, setAppointmentId] = useState('');
  const [nextStatus, setNextStatus] = useState('checked-in');
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusError, setStatusError] = useState('');

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const data = await fetchDoctors();
        setDoctors(data.doctors || []);
      } catch (err) {
        setAvailabilityError(err.message || 'Unable to load doctors.');
      } finally {
        setLoadingDoctors(false);
      }
    };

    loadDoctors();
  }, []);

  const handleToggleAvailability = async (doctor) => {
    setAvailabilityMessage('');
    setAvailabilityError('');
    try {
      const data = await updateDoctorAvailability(doctor._id, !doctor.isAvailable, token);
      const updated = data.doctor;
      setDoctors((prev) =>
        prev.map((d) => (d._id === updated._id ? updated : d))
      );
      setAvailabilityMessage(
        `${updated.name} is now ${updated.isAvailable ? 'Available' : 'Unavailable'}.`
      );
    } catch (err) {
      setAvailabilityError(err.message || 'Failed to update doctor availability.');
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setStatusMessage('');
    setStatusError('');
    setStatusLoading(true);

    try {
      const data = await updateAppointmentStatus(appointmentId.trim(), nextStatus, token);
      setStatusMessage(
        `Appointment ${data.appointment.appointmentNo} updated to "${data.appointment.status}".`
      );
      setAppointmentId('');
    } catch (err) {
      setStatusError(err.message || 'Failed to update appointment status.');
    } finally {
      setStatusLoading(false);
    }
  };

  const availableCount = doctors.filter((d) => d.isAvailable).length;

  return (
    <section className="page-container">
      <div className="page-header">
        <span className="page-eyebrow">Clinical Operations</span>
        <h1 className="page-title">Doctor Dashboard</h1>
        <p className="page-subtitle">
          Manage clinic availability and advance patient appointment statuses
        </p>
      </div>

      {!loadingDoctors && (
        <div className="stats-strip" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          <div className="stat-card">
            <div className="stat-label">Clinic Specialists</div>
            <div className="stat-value">{doctors.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Available Today</div>
            <div className="stat-value" style={{ color: 'var(--teal)' }}>{availableCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Unavailable</div>
            <div className="stat-value" style={{ color: 'var(--text-muted)' }}>
              {doctors.length - availableCount}
            </div>
          </div>
        </div>
      )}

      <div className="dashboard-grid">
        <div className="card">
          <h2 className="section-title">Update Appointment Status</h2>
          <p className="section-desc">Forward-only clinical workflow:</p>
          <div className="workflow-steps">
            <span className="workflow-step">booked</span>
            <span className="workflow-step">→ checked-in</span>
            <span className="workflow-step">→ in-consultation</span>
            <span className="workflow-step">→ completed</span>
          </div>

          {statusError && <div className="alert alert-error">{statusError}</div>}
          {statusMessage && <div className="alert alert-success">{statusMessage}</div>}

          <form onSubmit={handleStatusUpdate} className="form-stack">
            <div className="form-group">
              <label htmlFor="appointmentId">Appointment ID or Number</label>
              <input
                id="appointmentId"
                type="text"
                value={appointmentId}
                onChange={(e) => setAppointmentId(e.target.value)}
                placeholder="Paste _id or Appointment No (e.g. MS1796...)"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="nextStatus">Select Next Status</label>
              <div className="visit-cards-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                {FORWARD_STATUS_OPTIONS.map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={`slot-pill ${nextStatus === status ? 'selected' : ''}`}
                    onClick={() => setNextStatus(status)}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={statusLoading}>
              {statusLoading ? 'Updating...' : 'Update Status'}
            </button>
          </form>
        </div>

        <div className="card">
          <h2 className="section-title">Doctor Availability</h2>
          <p className="section-desc">
            Toggling availability invalidates the server doctor cache (doctors:all).
          </p>

          {availabilityError && <div className="alert alert-error">{availabilityError}</div>}
          {availabilityMessage && <div className="alert alert-success">{availabilityMessage}</div>}

          {loadingDoctors ? (
            <p className="loading-text">Loading doctors...</p>
          ) : (
            <div className="doctor-list">
              {doctors.map((doc) => (
                <div key={doc._id} className="doctor-row">
                  <div>
                    <strong>{doc.name}</strong>
                    <div className="doctor-meta">
                      {doc.specialization} • ₹{doc.consultationFee}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn ${doc.isAvailable ? 'btn-teal' : 'btn-outline'}`}
                    onClick={() => handleToggleAvailability(doc)}
                  >
                    {doc.isAvailable ? 'Available' : 'Unavailable'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default DoctorPanel;
