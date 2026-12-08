const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const API_PREFIX = `${BASE_URL}/api/v1`;

/**
 * Shared fetch wrapper that handles JSON parsing, Authorization headers, and HTTP errors.
 */
const request = async (endpoint, { method = 'GET', body, token } = {}) => {
  const headers = {
    'Content-Type': 'application/json'
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_PREFIX}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return data;
};

export const loginUser = (credentials) =>
  request('/auth/login', { method: 'POST', body: credentials });

export const registerUser = (payload) =>
  request('/auth/register', { method: 'POST', body: payload });

export const fetchDoctors = () => request('/doctors');

export const updateDoctorAvailability = (doctorId, isAvailable, token) =>
  request(`/doctors/${doctorId}`, {
    method: 'PATCH',
    body: { isAvailable },
    token
  });

export const bookAppointment = (payload, token) =>
  request('/appointments', {
    method: 'POST',
    body: payload,
    token
  });

export const fetchMyAppointments = (token) =>
  request('/appointments/my', { token });

export const cancelAppointment = (appointmentId, token) =>
  request(`/appointments/${appointmentId}/cancel`, {
    method: 'PATCH',
    token
  });

export const updateAppointmentStatus = (appointmentId, status, token) =>
  request(`/appointments/${appointmentId}/status`, {
    method: 'PATCH',
    body: { status },
    token
  });
