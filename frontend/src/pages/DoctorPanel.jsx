import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getDoctorAppointments, updateAppointmentStatus } from '../api.js';
import { formatDate } from '../utils/helpers.js';
import Spinner from '../components/Spinner.jsx';

const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

const ACTION_LABELS = {
  booked: 'Mark checked-in',
  'checked-in': 'Start consultation',
  'in-consultation': 'Mark completed',
};

const STATUS_COLORS = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#6b7280',
};

export default function DoctorPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  useEffect(() => {
    let active = true;

    getDoctorAppointments(token)
      .then((data) => {
        if (active) setAppointments(data.appointments);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleStatusUpdate = async (appointment) => {
    const nextStatus = NEXT_STATUS[appointment.status];
    if (!nextStatus) return;

    setActionError('');
    setUpdatingId(appointment._id);
    try {
      const data = await updateAppointmentStatus(token, appointment._id, nextStatus);
      setAppointments((current) =>
        current.map((item) => (item._id === data.appointment._id ? data.appointment : item))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
      } else {
        setActionError(err.message);
      }
    } finally {
      setUpdatingId('');
    }
  };

  if (loading) return <Spinner text="Loading appointments..." />;
  if (error) return <p className="msg error" role="alert">{error}</p>;

  return (
    <section className="panel doctor-panel">
      <div className="doctor-panel-heading">
        <div>
          <p className="doctor-kicker">Clinic workspace</p>
          <h2>Doctor Panel</h2>
          <p className="doctor-description">Review appointments and move each visit through its next status.</p>
        </div>
        <span className="doctor-count">
          {appointments.length} {appointments.length === 1 ? 'appointment' : 'appointments'}
        </span>
      </div>

      {actionError && <p className="msg error" role="alert">{actionError}</p>}

      {appointments.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">🩺</span>
          <h3>No appointments yet</h3>
          <p>New patient bookings will appear here.</p>
        </div>
      ) : (
        <div className="grid doctor-grid">
          {appointments.map((appointment) => {
            const nextStatus = NEXT_STATUS[appointment.status];
            const statusColor = STATUS_COLORS[appointment.status] || '#6b7280';

            return (
              <article
                className="appointment-card doctor-appointment-card"
                key={appointment._id}
                style={{ borderLeftColor: statusColor }}
              >
                <div className="card-head">
                  <strong className="appointment-number">{appointment.appointmentNo}</strong>
                  <span className="pill" style={{ backgroundColor: statusColor }}>{appointment.status}</span>
                </div>
                <dl className="appointment-details">
                  <div className="detail-row">
                    <dt>Doctor</dt>
                    <dd>{appointment.doctorId?.name ?? 'Unknown'}</dd>
                  </div>
                  <div className="detail-row">
                    <dt>Date</dt>
                    <dd>{formatDate(appointment.date)}</dd>
                  </div>
                  <div className="detail-row">
                    <dt>Time</dt>
                    <dd>{appointment.timeSlot}</dd>
                  </div>
                  <div className="detail-row">
                    <dt>Visit</dt>
                    <dd className="visit-value">
                      {appointment.visitType === 'video' ? '🎥 Video' : '🏥 In-person'}
                    </dd>
                  </div>
                  <div className="detail-row">
                    <dt>Fee</dt>
                    <dd>₹{appointment.fee}</dd>
                  </div>
                </dl>
                {nextStatus ? (
                  <button
                    className="btn doctor-status-button"
                    type="button"
                    disabled={updatingId !== ''}
                    aria-label={`${ACTION_LABELS[appointment.status]} for ${appointment.appointmentNo}`}
                    onClick={() => handleStatusUpdate(appointment)}
                  >
                    {updatingId === appointment._id ? 'Updating...' : ACTION_LABELS[appointment.status]}
                  </button>
                ) : (
                  <p className="doctor-final-note">
                    {appointment.status === 'cancelled' ? 'This appointment was cancelled.' : 'Visit completed.'}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
