import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginUser, registerUser } from '../services/api';

const LoginPage = () => {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const fillDemo = (demoEmail, demoPassword) => {
    setIsRegisterMode(false);
    setError('');
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (isRegisterMode) {
        await registerUser({ name, email, password, phone });
        setSuccessMsg('Registration successful! Please sign in with your credentials.');
        setIsRegisterMode(false);
        setPassword('');
      } else {
        const data = await loginUser({ email, password });
        login(data.user, data.token);
        if (data.role === 'doctor') {
          navigate('/doctor');
        } else {
          navigate('/my-appointments');
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-container">
      <div className="auth-shell">
        <div className="auth-showcase">
          <div>
            <span className="showcase-badge">MediSlot Care Portal</span>
            <h1 className="showcase-title">Private Clinic Scheduling, Elevated.</h1>
            <p className="showcase-text">
              Book specialist consultations, track real-time visit status, and manage your
              appointments from one unified healthcare dashboard.
            </p>
          </div>

          <div className="showcase-features">
            <div className="showcase-item">✓ Instant slot-clash protection &amp; confirmation</div>
            <div className="showcase-item">✓ 20% savings on live Video Consultations</div>
            <div className="showcase-item">✓ Real-time status updates from clinic doctors</div>
          </div>
        </div>

        <div className="auth-form-pane">
          <h2 className="page-title" style={{ fontSize: '1.55rem' }}>
            {isRegisterMode ? 'Create Patient Account' : 'Welcome Back'}
          </h2>
          <p className="page-subtitle">
            {isRegisterMode
              ? 'Register with your 10-digit mobile number to start booking'
              : 'Sign in with your MediSlot credentials'}
          </p>

          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${!isRegisterMode ? 'active' : ''}`}
              onClick={() => {
                setIsRegisterMode(false);
                setError('');
                setSuccessMsg('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`auth-tab ${isRegisterMode ? 'active' : ''}`}
              onClick={() => {
                setIsRegisterMode(true);
                setError('');
                setSuccessMsg('');
              }}
            >
              New Patient
            </button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}
          {successMsg && <div className="alert alert-success">{successMsg}</div>}

          <form onSubmit={handleSubmit} className="form-stack">
            {isRegisterMode && (
              <>
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Mehta"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Phone Number (10 digits)</label>
                  <input
                    id="phone"
                    type="tel"
                    pattern="\d{10}"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    required
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-with-action">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  className="input-inline-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading
                ? 'Please wait...'
                : isRegisterMode
                ? 'Create Patient Account'
                : 'Login to MediSlot'}
            </button>
          </form>

          {!isRegisterMode && (
            <div className="demo-fill-row">
              <button
                type="button"
                className="demo-chip-btn"
                onClick={() => fillDemo('patient@medislot.com', 'Patient@123')}
              >
                Demo Patient
              </button>
              <button
                type="button"
                className="demo-chip-btn"
                onClick={() => fillDemo('doctor@medislot.com', 'Doctor@123')}
              >
                Demo Doctor
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default LoginPage;
