import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { cancelAppointment, getMyAppointments } from '../api.js';
import { STATUSES, VISIT_TYPES } from '../constants.js';
import AppointmentCard from '../components/AppointmentCard.jsx';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    getMyAppointments(token)
      .then((data) => setAppointments(data.appointments))
      .catch((err) => {
        if (err.status === 401) {
          logout(); // token expired/invalid
          navigate('/');
        } else {
          setError('Unable to load your appointments. Please try again.');
        }
      })
      .finally(() => setLoading(false)); // always stop the spinner
  }, [token, logout, navigate]);

  // Filters combine on the already-fetched array - no new API request
  const visible = appointments.filter(
    (a) => (statusFilter === 'All' || a.status === statusFilter) && (typeFilter === 'All' || a.visitType === typeFilter)
  );

  // Card gives us appointmentNo; the API route needs the Mongo _id
  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target || !window.confirm(`Cancel appointment ${appointmentNo}?`)) return;
    setActionError('');
    try {
      const data = await cancelAppointment(token, target._id);
      // update just this item from the server response - no full re-fetch
      setAppointments((prev) => prev.map((a) => (a._id === target._id ? data.appointment : a)));
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
      } else {
        setActionError(err.message);
      }
    }
  };

  if (loading) {
    return (
      <div className="grid skeleton-grid" role="status" aria-label="Loading your appointments">
        {[1, 2, 3].map((card) => (
          <div className="skeleton-card" key={card} aria-hidden="true">
            <span className="skeleton-line heading" />
            <span className="skeleton-line medium" />
            <span className="skeleton-line" />
            <span className="skeleton-line short" />
          </div>
        ))}
      </div>
    );
  }
  if (error) return <p className="msg error">{error}</p>;

  return (
    <div className="panel">
      <h2>My Appointments</h2>
      <div className="filters">
        <label>Status
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            {['All', ...STATUSES].map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>Visit type
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            {['All', ...VISIT_TYPES].map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
      </div>
      {actionError && <p className="msg error">{actionError}</p>}

      {visible.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">🗓️</span>
          <h3>No appointments found</h3>
          <p>Try changing your filters or book a visit to get started.</p>
          <Link className="btn" to="/book">Book an appointment</Link>
        </div>
      ) : (
        <div className="grid">
          {visible.map((a) => (
            <AppointmentCard
              key={a._id}
              appointmentNo={a.appointmentNo}
              doctorName={a.doctorId?.name ?? 'Unknown'}
              date={a.date}
              timeSlot={a.timeSlot}
              visitType={a.visitType}
              status={a.status}
              fee={a.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
