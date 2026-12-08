// Default export is REQUIRED for React.lazy().
export default function DoctorPanel() {
  return (
    <div className="panel">
      <h2>Doctor Panel</h2>
      <div className="placeholder">
        <span className="placeholder-icon" aria-hidden="true">🩺</span>
        Status update tools will appear here (booked → checked-in → in-consultation → completed).
      </div>
    </div>
  );
}
