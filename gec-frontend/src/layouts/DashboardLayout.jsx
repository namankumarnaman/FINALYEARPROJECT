import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { Bell, ChevronDown, User, LogOut, Menu, RefreshCw } from 'lucide-react'; 
import { useAuth } from '../context/AuthContext';
import '../styles/Dashboard.css';

const DashboardLayout = ({ children, title, role = 'student' }) => {
  const navigate = useNavigate();
  const { user, switchRole } = useAuth();

  const [showProfile, setShowProfile] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  
  const [liveProfilePic, setLiveProfilePic] = useState(localStorage.getItem('userProfilePic') || null);

  useEffect(() => {
    
    const handleStorageChange = () => {
      setLiveProfilePic(localStorage.getItem('userProfilePic'));
    };
    window.addEventListener('profilePicUpdated', handleStorageChange);
    return () => window.removeEventListener('profilePicUpdated', handleStorageChange);
  }, []);

  const formatSemester = (sem) => {
    if (!sem) return "";
    const s = String(sem);
    if (s === "1") return "1st Sem";
    if (s === "2") return "2nd Sem";
    if (s === "3") return "3rd Sem";
    return `${s}th Sem`;
  };

  const getUserInfo = (currentPortalRole, dbUser) => {
    const name = dbUser?.name || "Loading...";
    let activeIdentity = currentPortalRole; 

    if (dbUser?.roles?.includes('technical_assistant') || dbUser?.role === 'technical_assistant') {
        activeIdentity = 'technical_assistant';
    }

    let label = "";
    let dynamicTitle = title;

    switch (activeIdentity) {
      case 'technical_assistant':
        label = dbUser?.department ? `Tech Assistant - ${dbUser.department}` : "Technical Assistant";
        dynamicTitle = dbUser?.department ? `Tech Assistant Dashboard (${dbUser.department})` : "Tech Assistant Dashboard";
        break;
      case 'faculty':
        label = dbUser?.department ? `Faculty - ${dbUser.department}` : "Faculty";
        dynamicTitle = dbUser?.department ? `Faculty Dashboard (${dbUser.department})` : "Faculty Dashboard";
        break;
      case 'hod':
        label = dbUser?.department ? `HOD - ${dbUser.department}` : "HOD";
        dynamicTitle = dbUser?.department ? `HOD Dashboard (${dbUser.department})` : "HOD Dashboard";
        break;
      case 'academic_incharge':
        label = "Academic Incharge";
        dynamicTitle = "Academic Dashboard";
        break;
      case 'library':
        label = "Library-Incharge";
        dynamicTitle = "Library Dashboard";
        break;
      case 'hostel':
        label = "Hostel-Incharge";
        dynamicTitle = "Hostel Dashboard";
        break;
      case 'principal':
        label = "Principal";
        dynamicTitle = "Principal Dashboard";
        break;
      case 'student':
      default:
        const dept = dbUser?.department || "";
        const sem = formatSemester(dbUser?.semester);
        if (dept && sem) label = `${dept} - ${sem}`;
        else if (dept) label = dept;
        else label = "Student";
        dynamicTitle = dept ? `Student Dashboard (${dept})` : "Student Dashboard";
        break;
    }

    // 🌟 FIX: Pehle liveProfilePic check karega, nahi toh purana, nahi toh letter
    const photoUrl = liveProfilePic || dbUser?.profilePic || dbUser?.profilePhoto || dbUser?.profilePicUrl;
    const avatar = photoUrl ? (
        <img src={`http://127.0.0.1:5000${photoUrl}`} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
    ) : (
        dbUser?.name ? dbUser.name.charAt(0).toUpperCase() : "U"
    );

    return { name, label, avatar, dynamicTitle };
  };

  const userInfo = getUserInfo(role, user);

  const formatRoleName = (r) => {
    const roles = {
      'faculty': 'Faculty Dashboard',
      'hod': 'HOD Dashboard'
    };
    return roles[r] || r.toUpperCase();
  };

  const closeAll = () => { setShowProfile(false); setShowNotif(false); };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
    window.location.reload();
  };

  let switchableRoles = [];
  const allUserRoles = [user?.role, ...(user?.additionalRoles || [])].filter(Boolean);

  if (allUserRoles.includes('hod') && allUserRoles.includes('faculty')) {
    if (role === 'hod') {
      switchableRoles = ['faculty'];
    } else if (role === 'faculty') {
      switchableRoles = ['hod'];    
    }
  }

  const handleRoleSwitchClick = (newRole) => {
    switchRole(newRole); 
    navigate(`/${newRole}/dashboard`); 
    window.location.reload(); 
  };

  const handleProfileNavigation = (tabName) => {
      const routesMap = {
          'principal': '/principal/PrincipalProfile',
          'hod': '/hod/HodProfile',
          'faculty': '/faculty/FacultyProfile',
          'academic_incharge': '/academic_incharge/AcademicProfile',
          'technical_assistant': '/technical/TechnicalProfile',
          'library': '/library/LibraryProfile',
          'hostel': '/hostel/HostelProfile',
          'student': '/student/MyProfile'
      };

      const targetRoute = routesMap[role] || `/${role}/profile`;
      navigate(targetRoute, { state: { activeTab: tabName } });
      setShowProfile(false);
  };

  return (
    <div className="dashboard-container">
      {isSidebarOpen && <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 999 }} onClick={() => setIsSidebarOpen(false)}></div>}
      <Sidebar role={role} isOpen={isSidebarOpen} closeSidebar={() => setIsSidebarOpen(false)} />

      <div className="main-content-wrapper">
        <header className="dashboard-header" onClick={closeAll}>

          <div className="header-left" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <button className="mobile-menu-btn" onClick={(e) => { e.stopPropagation(); setIsSidebarOpen(true); }}>
              <Menu size={26} color="var(--primary)" />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
              <h2 className="page-title" style={{ margin: 0 }}>{userInfo.dynamicTitle}</h2>
            </div>
          </div>

          <div className="header-right">
            <div style={{ position: 'relative' }}>
              <div className="icon-btn" onClick={(e) => { e.stopPropagation(); setShowNotif(!showNotif); setShowProfile(false); }}>
                <Bell size={22} />
                <span className="badge-dot"></span>
              </div>
              {showNotif && (
                <div className="dropdown-menu" onClick={e => e.stopPropagation()}>
                  <div className="dropdown-header-box"><span>System Alerts</span></div>
                  <div className="notif-item">
                    <span className="notif-title">Welcome to GEC Sheohar Portal</span>
                    <span className="notif-desc">Logged in as {userInfo.name} successfully.</span>
                    <span className="notif-time">Just now</span>
                  </div>
                </div>
              )}
            </div>

            <div style={{ position: 'relative' }}>
              <div className="user-profile" onClick={(e) => { e.stopPropagation(); setShowProfile(!showProfile); setShowNotif(false); }}>
                <div className="u-text">
                  <span className="u-name" style={{ textTransform: 'capitalize' }}>{userInfo.name}</span>
                  <span className="u-role">{userInfo.label}</span>
                </div>
                <div className="avatar-circle" style={{ overflow: 'hidden', padding: 0 }}>
                    {userInfo.avatar}
                </div>
                <ChevronDown size={18} color="#94a3b8" />
              </div>

              {showProfile && (
                <div className="dropdown-menu" style={{ width: '240px' }} onClick={e => e.stopPropagation()}>

                  {switchableRoles.length > 0 && (
                    <>
                      {switchableRoles.map((switchRoleItem) => (
                        <div 
                          key={switchRoleItem} 
                          className="dropdown-item" 
                          onClick={() => handleRoleSwitchClick(switchRoleItem)} 
                          style={{ color: '#0284c7', background: '#f0f9ff', fontWeight: '600' }}
                        >
                          <RefreshCw size={18} /> Switch to {formatRoleName(switchRoleItem)}
                        </div>
                      ))}
                      <hr style={{ margin: '5px 0', border: 'none', borderTop: '1px solid #e2e8f0' }} />
                    </>
                  )}

                  <div className="dropdown-item" onClick={() => handleProfileNavigation('profile')}>
                    <User size={18} /> My Profile
                  </div>
                  
                  <hr style={{ margin: '5px 0', border: 'none', borderTop: '1px solid #f1f5f9' }} />
                  <div className="dropdown-item text-red" onClick={handleLogout}>
                    <LogOut size={18} /> Logout Securely
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="dashboard-content" onClick={closeAll}>
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;