import React, { useState, useEffect } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { Shield, Key, Bell, Smartphone, Lock } from "lucide-react";
// import authAPI from "../../services/authService";

const Settings = () => {
  const [pwdData, setPwdData] = useState({ current: '', new: '', confirm: '' });
  const [notif, setNotif] = useState({ email: true, sms: false, attendance: true });
  const [message, setMessage] = useState({ text: '', type: '' });

  const handlePwdChange = (e) => setPwdData({ ...pwdData, [e.target.name]: e.target.value });

  useEffect(() => {
    // Load default settings
    setNotif({ email: true, sms: false, attendance: true });
  }, []);

  const showMessage = (text, type = 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 4000);
  };

  const saveSettings = async () => {
    // Simulate save
    setTimeout(() => {
      showMessage('Notification preferences updated.', 'success');
    }, 500);
  };

  // NAYA ADD KIYA: Password submit handle karne ke liye
  const submitPassword = async (e) => {
    e.preventDefault();
    if (pwdData.new !== pwdData.confirm) {
      showMessage("New password and confirm password do not match!", "error");
      return;
    }
    // Simulate password change
    setTimeout(() => {
      showMessage("Password changed successfully!", "success");
      setPwdData({ current: '', new: '', confirm: '' }); // Clear input fields
    }, 500);
  };

  // Custom Toggle Switch Component
  const ToggleSwitch = ({ checked, onChange, label, desc }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 0', borderBottom: '1px solid #f1f5f9' }}>
      <div>
        <strong style={{ display: 'block', color: 'var(--text-dark)' }}>{label}</strong>
        <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{desc}</span>
      </div>
      <div onClick={onChange} style={{ width: '44px', height: '24px', background: checked ? 'var(--primary)' : '#cbd5e1', borderRadius: '12px', position: 'relative', cursor: 'pointer', transition: '0.3s' }}>
        <div style={{ width: '20px', height: '20px', background: 'white', borderRadius: '50%', position: 'absolute', top: '2px', left: checked ? '22px' : '2px', transition: '0.3s', boxShadow: '0 2px 4px rgba(0,0,0,0.2)' }}></div>
      </div>
    </div>
  );

  return (
    <DashboardLayout title="Account Settings" role="student">
      {message.text && (
        <div style={{
          padding: '12px 20px', marginBottom: '20px', borderRadius: '8px', color: 'white',
          background: message.type === 'success' ? '#10b981' : '#ef4444',
          display: 'flex', alignItems: 'center', fontWeight: '500', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
        }}>
          {message.text}
        </div>
      )}
      <div className="dashboard-grid">

        {/* Change Password Section */}
        <div className="left-col">
          <div className="card">
            <div className="card-header">
              <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Key size={18} /> Change Password</h4>
            </div>
            <form onSubmit={submitPassword} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Current Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                  <input type="password" name="current" value={pwdData.current} onChange={handlePwdChange} required className="standard-input" placeholder="Enter current password" style={{ paddingLeft: '35px' }} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>New Password</label>
                <div style={{ position: 'relative' }}>
                  <Shield size={16} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                  <input type="password" name="new" value={pwdData.new} onChange={handlePwdChange} required className="standard-input" placeholder="Create new password" style={{ paddingLeft: '35px' }} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b', marginBottom: '5px' }}>Confirm New Password</label>
                <div style={{ position: 'relative' }}>
                  <Shield size={16} color="#94a3b8" style={{ position: 'absolute', left: '10px', top: '12px' }} />
                  <input type="password" name="confirm" value={pwdData.confirm} onChange={handlePwdChange} required className="standard-input" placeholder="Confirm new password" style={{ paddingLeft: '35px' }} />
                </div>
              </div>
              <button type="submit" className="login-submit-btn" style={{ marginTop: '10px' }}>Update Password</button>
            </form>
          </div>
        </div>

        {/* Preferences Section */}
        <div className="right-col">
          <div className="card">
            <div className="card-header">
              <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Bell size={18} /> Notification Preferences</h4>
            </div>
            <div>
              <ToggleSwitch
                label="Email Notifications"
                desc="Receive academic updates & notices via email."
                checked={notif.email}
                onChange={() => setNotif({ ...notif, email: !notif.email })}
              />
              <ToggleSwitch
                label="SMS Alerts"
                desc="Get important alerts via SMS on registered mobile."
                checked={notif.sms}
                onChange={() => setNotif({ ...notif, sms: !notif.sms })}
              />
              <ToggleSwitch
                label="Daily Attendance Alert"
                desc="Notify me if marked absent in any class."
                checked={notif.attendance}
                onChange={() => setNotif({ ...notif, attendance: !notif.attendance })}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '15px' }}>
                <button onClick={saveSettings} style={{ background: '#0284c7', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '8px', cursor: 'pointer' }}>
                  Save Preferences
                </button>
              </div>
            </div>
          </div>

          <div className="card" style={{ marginTop: '20px' }}>
            <div className="card-header">
              <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#e74c3c' }}><Smartphone size={18} /> Session Details</h4>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', background: '#f8fafc', borderRadius: '8px' }}>
              <div>
                <strong style={{ display: 'block', fontSize: '0.9rem' }}>Current Session</strong>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Windows • Chrome Browser</span>
              </div>
              <span style={{ fontSize: '0.8rem', background: '#dcfce7', color: '#16a34a', padding: '4px 8px', borderRadius: '12px', fontWeight: 'bold' }}>Active Now</span>
            </div>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default Settings;