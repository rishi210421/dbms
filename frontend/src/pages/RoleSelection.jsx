import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const RoleSelection = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Redirect if already logged in
  if (user) {
    if (user.role === 'applicant') navigate('/applicant/dashboard');
    else if (user.role === 'faculty') navigate('/faculty/dashboard');
    else if (user.role === 'administrator' || user.role === 'admin') navigate('/admin/dashboard');
    return null;
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white'
      }}
    >
      {/* Top Right Login Button */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          padding: '1.5rem 2rem'
        }}
      >
        <button
          onClick={() => navigate('/login')}
          style={{
            backgroundColor: 'white',
            color: '#2563eb',
            border: 'none',
            padding: '0.75rem 1.5rem',
            borderRadius: '8px',
            fontSize: '1rem',
            fontWeight: 'bold',
            cursor: 'pointer'
          }}
        >
          Login
        </button>
      </div>

      {/* Center Text */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          textAlign: 'center',
          padding: '2rem'
        }}
      >
        <h1
          style={{
            fontSize: '4rem',
            marginBottom: '1rem',
            fontWeight: 'bold'
          }}
        >
          Examination System
        </h1>

        <p
          style={{
            fontSize: '1.25rem',
            opacity: 0.9
          }}
        >
          Secure and simple online examination platform
        </p>
      </div>
    </div>
  );
};

export default RoleSelection;