import { formatDate } from '../utils/helpers.js';

// colour-map object: status -> pill colour
const STATUS_COLORS = {
  booked: '#2563eb', // blue
  'checked-in': '#0d9488', // teal
  'in-consultation': '#ea580c', // orange
  completed: '#16a34a', // green
  cancelled: '#6b7280', // grey
};

// Presentational component: receives data + callback, never calls the API itself.
export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  return (
    <article className="appointment-card" style={{ borderLeftColor: STATUS_COLORS[status] || '#6b7280' }}>
      <div className="card-head">
        <strong className="appointment-number">{appointmentNo}</strong>
        <span className="pill" style={{ backgroundColor: STATUS_COLORS[status] || '#6b7280' }}>{status}</span>
      </div>
      <dl className="appointment-details">
        <div className="detail-row"><dt>Doctor</dt><dd>{doctorName}</dd></div>
        <div className="detail-row"><dt>Date</dt><dd>{formatDate(date)}</dd></div>
        <div className="detail-row"><dt>Time</dt><dd>{timeSlot}</dd></div>
        <div className="detail-row">
          <dt>Visit</dt>
          <dd className="visit-value">
            {visitType === 'video' ? '🎥' : '🏥'} {visitType === 'video' ? (
              <><span>Video</span><span className="tag-video">VIDEO</span></>
            ) : 'In-person'}
          </dd>
        </div>
        <div className="detail-row"><dt>Fee</dt><dd>₹{fee}</dd></div>
      </dl>
      {status === 'booked' && (
        <button className="btn btn-danger" onClick={() => onCancel(appointmentNo)}>Cancel</button>
      )}
    </article>
  );
}
