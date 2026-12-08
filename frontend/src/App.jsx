import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import NavBar from './components/NavBar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Spinner from './components/Spinner.jsx';
import LoginPage from './pages/LoginPage.jsx';
import BookAppointmentPage from './pages/BookAppointmentPage.jsx';
import MyAppointmentsPage from './pages/MyAppointmentsPage.jsx';

// Lazy: this page becomes its own JS chunk, downloaded only when /doctor is visited.
const DoctorPanel = lazy(() => import('./pages/DoctorPanel.jsx'));

export default function App() {
  return (
    <>
      <NavBar />
      <main className="container">
        {/* Suspense wraps only <Routes>, so only the page area shows the fallback */}
        <Suspense fallback={<Spinner text="Loading doctor tools…" />}>
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/book" element={<ProtectedRoute><BookAppointmentPage /></ProtectedRoute>} />
            <Route path="/my-appointments" element={<ProtectedRoute><MyAppointmentsPage /></ProtectedRoute>} />
            <Route
              path="/doctor"
              element={<ProtectedRoute role="doctor" redirectTo="/my-appointments"><DoctorPanel /></ProtectedRoute>}
            />
            <Route path="*" element={<p className="msg error">404 - Page not found</p>} />
          </Routes>
        </Suspense>
      </main>
    </>
  );
}
