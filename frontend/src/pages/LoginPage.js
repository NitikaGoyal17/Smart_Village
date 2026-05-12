import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../utils/api';
import { saveAuth, isLoggedIn } from '../utils/auth';

export default function LoginPage({ notify }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isLoggedIn()) {
      navigate('/dashboard', { replace: true });
    }
  }, [navigate]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Username and password are required.');
      return;
    }

    setLoading(true);
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username: username.trim(), password: password.trim() }),
      });

      saveAuth(data.data);
      notify(`✓ Welcome, ${data.data.user.name}!`, 'success');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">🌾 Smart Village Dashboard</div>
        <div className="login-tagline">Digital Infrastructure Monitoring System</div>

        <div className="demo-box">
          <strong>Demo credentials</strong>
          <div>admin / Admin@123 · sarpanch / Sarpa@123 · villager / Villa@123</div>
        </div>

        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              className={`form-control ${error && !username ? 'err' : ''}`}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className={`form-control ${error && !password ? 'err' : ''}`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
          </div>

          {error ? <div className="err-msg show">❌ {error}</div> : null}

          <button type="submit" className="btn btn-primary btn-full mt-12" disabled={loading}>
            {loading ? '⏳ Logging in...' : '🔐 Login to Dashboard'}
          </button>
        </form>

        <div className="text-center mt-16">
          Don't have an account? <Link to="/register" className="lnk">Register as villager</Link>
        </div>
      </div>
    </div>
  );
}
