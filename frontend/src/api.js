// Central place for all backend calls (one base URL, one error shape).
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, { method = 'GET', body, token } = {}) {
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Is the backend running?', 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data.errors?.length ? data.errors.join(', ') : data.message || 'Request failed';
    throw new ApiError(message, res.status);
  }
  return data;
}

export const loginUser = (email, password) => request('/auth/login', { method: 'POST', body: { email, password } });
export const registerUser = (form) => request('/auth/register', { method: 'POST', body: form });
export const getDoctors = () => request('/doctors');
export const bookAppointment = (token, payload) => request('/appointments', { method: 'POST', body: payload, token });
export const getMyAppointments = (token) => request('/appointments/my', { token });
export const getDoctorAppointments = (token) => request('/appointments/doctor', { token });
export const updateAppointmentStatus = (token, id, status) => request(`/appointments/${id}/status`, { method: 'PATCH', body: { status }, token });
export const cancelAppointment = (token, id) => request(`/appointments/${id}/cancel`, { method: 'PATCH', token });
