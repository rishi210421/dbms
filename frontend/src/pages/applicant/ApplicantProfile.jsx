import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { useNavigate, useLocation } from 'react-router-dom';

const ApplicantProfile = () => {
  const { user, fetchUser } = useAuth();
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const isSetupMode = new URLSearchParams(location.search).get('setup') === 'true';

  const [departments, setDepartments] = useState([]);
  useEffect(() => {
  fetchDepartments();
}, []);

const fetchDepartments = async () => {
  try {
    const response = await api.get('/admin/departments');
    setDepartments(response.data.departments || []);
  } catch (error) {
    console.error('Error fetching departments:', error);
  }
};


useEffect(() => {
  loadProfile();
}, []);

const loadProfile = async () => {
  try {
    const response = await api.get('/auth/me');
    console.log('AUTH ME RESPONSE = ', response.data);
    const profile = response.data.user.profile || {};

setFormData({
  ...profile,
  dob: profile?.dob ? profile.dob.split('T')[0] : ''
});
  } catch (error) {
    console.error('Error loading profile:', error);
  } finally {
    setLoading(false);
  }
};

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!/^[0-9]{10}$/.test(formData.phone || '')) {
    alert('Phone number must be exactly 10 digits');
    return;
  }

  if (formData.emergency_contact && !/^[0-9]{10}$/.test(formData.emergency_contact)) {
    alert('Emergency contact must be exactly 10 digits');
    return;
  }

  try {
    setSaving(true);
    await api.put('/auth/applicant/profile', formData);
    await fetchUser();
    setMessage('Profile saved successfully');

    if (isSetupMode) {
      navigate('/applicant/dashboard');
    }
  } catch (error) {
    setMessage(error.response?.data?.error || 'Failed to save profile');
  } finally {
    setSaving(false);
  }
};

  if (loading) {
    return <Layout role="applicant"><div>Loading...</div></Layout>;
  }

  return (
    <Layout role="applicant">
      <h1 style={{ marginBottom: '2rem', fontSize: '2rem', color: '#1f2937' }}>{isSetupMode ? 'Complete Your Profile' : 'My Profile'}</h1>

      <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', maxWidth: '800px' }}>
        {message && (
          <div style={{
            padding: '1rem',
            marginBottom: '1rem',
            borderRadius: '6px',
            backgroundColor: message.includes('success') ? '#d1fae5' : '#fee2e2',
            color: message.includes('success') ? '#065f46' : '#991b1b'
          }}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Date of Birth</label>
              <input
                type="date"
                name="dob"
                value={formData.dob || ''}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Phone</label>
              <input
  type="text"
  name="phone"
  value={formData.phone || ''}
  onChange={(e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
    setFormData({ ...formData, phone: value });
  }}
  required
  maxLength="10"
  style={{
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #d1d5db',
    borderRadius: '6px'
  }}
/>
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Address</label>
            <textarea
              name="address"
              value={formData.address || ''}
              onChange={handleChange}
              rows="3"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '6px'
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>City</label>
              <input
                type="text"
                name="city"
                value={formData.city || ''}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>State</label>
              <input
                type="text"
                name="state"
                value={formData.state || ''}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>ZIP</label>
              <input
                type="text"
                name="zip"
                value={formData.zip || ''}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px'
                }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Preferred Department</label>
              <select
  name="preferred_department"
  value={formData.preferred_department || ''}
  onChange={handleChange}
  required
  style={{
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #d1d5db',
    borderRadius: '6px'
  }}
>
  <option value="">Select Department</option>
  {departments.map((dept) => (
    <option key={dept.id} value={dept.id}>
      {dept.department_name}
    </option>
  ))}
</select>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Highest Qualification</label>
              <select
  name="highest_qualification"
  value={formData.highest_qualification || ''}
  onChange={handleChange}
  required
  style={{
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #d1d5db',
    borderRadius: '6px'
  }}
>
  <option value="">Select Qualification</option>
  <option value="10th">10th</option>
  <option value="12th">12th</option>
  <option value="Diploma">Diploma</option>
  <option value="UG">UG</option>
  <option value="PG">PG</option>
  <option value="PhD">PhD</option>
</select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Institution</label>
              <input
                type="text"
                name="institution"
                value={formData.institution || ''}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Graduation Year</label>
              <select
  name="graduation_year"
  value={formData.graduation_year || ''}
  onChange={handleChange}
  required
  style={{
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #d1d5db',
    borderRadius: '6px'
  }}
>
  <option value="">Select Graduation Year</option>
  {Array.from({ length: 15 }, (_, i) => {
    const year = new Date().getFullYear() + i;
    return (
      <option key={year} value={year}>
        {year}
      </option>
    );
  })}
</select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>10th Marks (%)</label>
              <input
                type="number"
                name="marks_10th"
                value={formData.marks_10th || ''}
                onChange={handleChange}
                step="0.01"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Emergency Contact</label>
              <input
  type="text"
  name="emergency_contact"
  value={formData.emergency_contact || ''}
  onChange={(e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
    setFormData({ ...formData, emergency_contact: value });
  }}
  maxLength="10"
  style={{
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #d1d5db',
    borderRadius: '6px'
  }}
/>
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Emergency Email</label>
            <input
              type="email"
              name="emergency_email"
              value={formData.emergency_email || ''}
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '6px'
              }}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            style={{
              width: '100%',
              padding: '0.75rem',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '1rem',
              fontWeight: 'bold',
              cursor: saving ? 'not-allowed' : 'pointer',
              opacity: saving ? 0.6 : 1
            }}
          >
             {isSetupMode ? 'Save and Continue' : 'Save Profile'}
          </button>
        </form>
      </div>
    </Layout>
  );
};

export default ApplicantProfile;
