import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { bookAppointment, getDoctors } from '../api.js';
import { TIME_SLOTS, VISIT_TYPES } from '../constants.js';
import { calculateFee, todayString } from '../utils/helpers.js';
import Spinner from '../components/Spinner.jsx';

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState('');

  // controlled form inputs
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState({ type: '', text: '' });

  useEffect(() => {
    getDoctors()
      .then((data) => setDoctors(data.doctors))
      .catch((err) => setDoctorsError(err.message))
      .finally(() => setLoadingDoctors(false));
  }, []);

  // DERIVED during render - deliberately NOT stored in its own state
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor ? calculateFee(selectedDoctor.consultationFee, visitType) : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResult({ type: '', text: '' });
    setSubmitting(true);
    try {
      // fee is NOT sent: the server computes it
      const data = await bookAppointment(token, { doctorId, date, timeSlot, visitType });
      setResult({ type: 'success', text: `Appointment booked! Your appointment number is ${data.appointment.appointmentNo}` });
      setTimeSlot('');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setResult({ type: 'error', text: err.message }); // e.g. "This time slot is already booked..."
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingDoctors) return <Spinner text="Loading doctors..." />;
  if (doctorsError) return <p className="msg error">{doctorsError}</p>;

  return (
    <div className="panel booking-panel">
      <h2>Book an Appointment</h2>
      <form onSubmit={handleSubmit} className="form">
        <div className="booking-grid">
          <label>Doctor
            <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
              <option value="">-- Select doctor --</option>
              {doctors.map((d) => (
                <option key={d._id} value={d._id} disabled={!d.isAvailable}>
                  {d.name} ({d.specialization}) - ₹{d.consultationFee}{!d.isAvailable ? ' - unavailable' : ''}
                </option>
              ))}
            </select>
          </label>
          <label>Date
            <input type="date" value={date} min={todayString()} onChange={(e) => setDate(e.target.value)} required />
          </label>
          <div className="field-group">
            <span className="field-title">Time slot</span>
            <input className="visually-hidden" type="text" value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} required aria-label="Select a time slot" />
            <div className="slot-grid" role="group" aria-label="Available time slots">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  className={`slot-button${timeSlot === slot ? ' selected' : ''}`}
                  type="button"
                  aria-pressed={timeSlot === slot}
                  onClick={() => setTimeSlot(slot)}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>
          <div className="field-group">
            <span className="field-title">Visit type</span>
            <div className="visit-options" role="group" aria-label="Visit type">
              {VISIT_TYPES.map((type) => (
                <button
                  key={type}
                  className={`visit-button${visitType === type ? ' selected' : ''}`}
                  type="button"
                  aria-pressed={visitType === type}
                  onClick={() => setVisitType(type)}
                >
                  {type === 'in-person' ? 'In-person' : 'Video'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="fee">Payable fee: ₹{payableFee ?? '___'}</p>

        {result.text && (
          <p className={`msg ${result.type}`} role={result.type === 'error' ? 'alert' : 'status'}>
            {result.type === 'success' && <span aria-hidden="true">✓ </span>}
            {result.text}
          </p>
        )}
        <button className="btn booking-submit" disabled={submitting}>{submitting ? 'Booking...' : 'Book Appointment'}</button>
      </form>
    </div>
  );
}
