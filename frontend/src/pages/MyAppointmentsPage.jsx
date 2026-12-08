import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';
import { cancelAppointment, fetchMyAppointments } from '../services/api';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled'
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

const MyAppointmentsPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const loadAppointments = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await fetchMyAppointments(token);
        setAppointments(data.appointments || []);
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError('Unable to load your appointments. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadAppointments();
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    setActionError('');
    setActionSuccess('');
    const target = appointments.find((item) => item.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const data = await cancelAppointment(target._id, token);
      const updated = data.appointment;
      setAppointments((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      setActionSuccess(`Appointment ${updated.appointmentNo} has been cancelled.`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setActionError(err.message || 'Failed to cancel appointment.');
    }
  };

  // Combine status, visit type, and search filters on already-fetched appointments array
  const filteredAppointments = appointments.filter((appt) => {
    const matchesStatus = statusFilter === 'All' || appt.status === statusFilter;
    const matchesVisitType =
      visitTypeFilter === 'All' || appt.visitType === visitTypeFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (appt.appointmentNo && appt.appointmentNo.toLowerCase().includes(q)) ||
      (appt.doctorId?.name && appt.doctorId.name.toLowerCase().includes(q));
    return matchesStatus && matchesVisitType && matchesSearch;
  });

  const bookedCount = appointments.filter((a) => a.status === 'booked').length;
  const videoCount = appointments.filter((a) => a.visitType === 'video').length;
  const totalFee = appointments
    .filter((a) => a.status !== 'cancelled')
    .reduce((sum, a) => sum + (a.fee || 0), 0);

  const hasActiveFilters =
    statusFilter !== 'All' || visitTypeFilter !== 'All' || searchQuery.trim() !== '';

  return (
    <section className="page-container">
      <div className="page-header-row">
        <div>
          <span className="page-eyebrow">Patient Portal</span>
          <h1 className="page-title">My Appointments</h1>
          <p className="page-subtitle">View, filter, and manage your scheduled clinic visits</p>
        </div>
        <Link to="/book" className="btn btn-primary">
          + Book New Appointment
        </Link>
      </div>

      {!loading && !error && (
        <div className="stats-strip">
          <div className="stat-card">
            <div className="stat-label">Total Visits</div>
            <div className="stat-value">{appointments.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Upcoming Booked</div>
            <div className="stat-value">{bookedCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Video Consults</div>
            <div className="stat-value">{videoCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Active Fees</div>
            <div className="stat-value">₹{totalFee}</div>
          </div>
        </div>
      )}

      <div className="filter-bar card">
        <div className="filter-group">
          <label htmlFor="searchQuery">Search Doctor / Ref</label>
          <input
            id="searchQuery"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="e.g. Dr. Rahul or MS..."
          />
        </div>

        <div className="filter-group">
          <label htmlFor="statusFilter">Status</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="visitTypeFilter">Visit Type</label>
          <select
            id="visitTypeFilter"
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            {VISIT_TYPE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setStatusFilter('All');
              setVisitTypeFilter('All');
              setSearchQuery('');
            }}
          >
            Reset
          </button>
        )}
      </div>

      {actionError && <div className="alert alert-error">{actionError}</div>}
      {actionSuccess && <div className="alert alert-success">{actionSuccess}</div>}

      {loading ? (
        <div className="state-box">Loading your appointments...</div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : filteredAppointments.length === 0 ? (
        <div className="state-box">
          No appointments match your selected filters.
        </div>
      ) : (
        <div className="appointments-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id || appt.appointmentNo}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || 'Doctor'}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default MyAppointmentsPage;
