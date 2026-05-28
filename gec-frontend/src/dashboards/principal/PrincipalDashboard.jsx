import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import {
  Users, Briefcase, Activity, ArrowRight, Home, BookOpen, Clock, ShieldAlert, MessageSquareWarning
} from "lucide-react";

const PrincipalDashboard = () => {
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  const API_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:5000/api";

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const headers = { Authorization: `Bearer ${token}` };

        // FIX: Added Hostel Stats API Call here
        const [studentRes, staffRes, attendanceRes, grievanceRes, todayAttRes, libraryRes, hostelStatsRes] = await Promise.allSettled([
          axios.get(`${API_URL}/student/approved`, { headers }),
          axios.get(`${API_URL}/staff/all`, { headers }),
          axios.get(`${API_URL}/attendance/monitor`, { headers }),
          axios.get(`${API_URL}/grievance/principal/all`, { headers }), 
          axios.get(`${API_URL}/attendance/today-summary`, { headers }),
          axios.get(`${API_URL}/library/dashboard-stats`, { headers }), 
          axios.get(`${API_URL}/hostel/stats`, { headers }) // New Hostel Call
        ]);

        // 1. ACTIVE STUDENTS
        const students = studentRes.status === 'fulfilled'
          ? (studentRes.value.data.data || studentRes.value.data || [])
          : [];

        const totalActiveStudents = students.length;

        // 2. ONE-TIME COUNT FACULTY & STAFF
        const staffArray = staffRes.status === 'fulfilled'
          ? (Array.isArray(staffRes.value.data) ? staffRes.value.data : [])
          : [];

        const uniqueStaff = new Set();
        staffArray.forEach(staff => {
          if (staff.email) uniqueStaff.add(staff.email);
          else if (staff._id) uniqueStaff.add(staff._id.toString());
        });
        const totalUniqueStaff = uniqueStaff.size;

        // 3. ATTENDANCE LOGIC
        let attendanceDefaultersCount = 0;
        let criticalStudentsCount = 0;
        let todaysAttendancePercent = 0;

        if (attendanceRes.status === 'fulfilled') {
          const studentStats = attendanceRes.value.data || [];

          studentStats.forEach(stat => {
            if (stat.totalClasses > 0) {
              if (stat.percentage < 60) {
                criticalStudentsCount++;
                attendanceDefaultersCount++;
              } else if (stat.percentage < 75) {
                attendanceDefaultersCount++;
              }
            }
          });
        }

        if (todayAttRes.status === 'fulfilled') {
          todaysAttendancePercent = todayAttRes.value.data.percentage || 0;
        }

        // 4. RECENT GRIEVANCES LOGIC
        let dynamicGrievances = [];
        if (grievanceRes.status === 'fulfilled') {
          const fetchedGrievances = grievanceRes.value.data || [];
          const activeGrievances = fetchedGrievances.filter(g =>
            g.status === 'Pending' || g.status === 'Open' || g.status === 'In Progress'
          );
          dynamicGrievances = activeGrievances.slice(0, 3).map(g => ({
            id: g._id,
            title: g.subject || g.title || "No Subject",
            category: g.category || g.type || "General",
            status: g.status || "Pending",
            date: g.createdAt || g.date,
            senderRole: g.senderRole || "Unknown",
            senderName: g.senderName || "User"
          }));
        }

        // 5. LIBRARY LOGIC
        let liveLibraryIssued = "N/A";
        if (libraryRes.status === 'fulfilled') {
            liveLibraryIssued = libraryRes.value.data.issuedBooks || 0; 
        }

        // 6. HOSTEL STATS LOGIC (Boys & Girls)
        let totalHostelCapacity = 0;
        let totalHostelOccupied = 0;
        let boysHostelOcc = 0;
        let boysHostelCap = 0;
        let girlsHostelOcc = 0;
        let girlsHostelCap = 0;

        if (hostelStatsRes.status === 'fulfilled' && hostelStatsRes.value.data) {
            const hData = hostelStatsRes.value.data;
            
            boysHostelCap = hData.boys?.totalCapacity || 0;
            boysHostelOcc = hData.boys?.occupied || 0;
            
            girlsHostelCap = hData.girls?.totalCapacity || 0;
            girlsHostelOcc = hData.girls?.occupied || 0;

            totalHostelCapacity = boysHostelCap + girlsHostelCap;
            totalHostelOccupied = boysHostelOcc + girlsHostelOcc;
        }

        // Setting State with Real Data
        setDashboardData({
          kpis: {
            totalStudents: totalActiveStudents,
            totalFaculty: totalUniqueStaff,
            todaysAttendance: todaysAttendancePercent
          },
          alerts: {
            attendanceDefaulters: attendanceDefaultersCount,
            criticalStudents: criticalStudentsCount,
            unassignedClasses: "N/A"
          },
          recentGrievances: dynamicGrievances, 
          infra: {
            hostelOccupancy: totalHostelOccupied,
            hostelCapacity: totalHostelCapacity,
            boysOcc: boysHostelOcc,
            boysCap: boysHostelCap,
            girlsOcc: girlsHostelOcc,
            girlsCap: girlsHostelCap,
            libraryIssued: liveLibraryIssued
          }
        });
      } catch (error) {
        console.error("Failed to load real dashboard data", error);
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchDashboardData();
  }, [token, API_URL]);

  return (
    <DashboardLayout title="Principal Dashboard" role="principal">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>

        {/* Welcome Banner */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '15px' }}>
          <div>
            <h2 style={{ margin: 0, color: '#0f172a', fontSize: '1.8rem', fontWeight: '800' }}>
              Welcome back, {user?.name || 'Principal'}!
            </h2>
            <p style={{ margin: '5px 0 0 0', color: '#64748b', fontSize: '1rem', fontWeight: '500' }}>
              Here is the live overview of GEC Sheohar for {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.
            </p>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px', color: '#64748b' }}>Syncing live campus data from database...</div>
        ) : dashboardData ? (
          <>
            {/* ---------- ROW 1: PRIMARY KPIs ---------- */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>

              {/* Students */}
              <div style={{ background: 'white', padding: '20px', borderRadius: '12px', borderBottom: '4px solid #0284c7', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase' }}>Total Students</p>
                    <h3 style={{ margin: '5px 0 0 0', fontSize: '2.2rem', color: '#0f172a', fontWeight: '800' }}>
                      {dashboardData.kpis.totalStudents}
                    </h3>
                  </div>
                  <div style={{ background: '#e0f2fe', padding: '10px', borderRadius: '50%' }}><Users size={24} color="#0284c7" /></div>
                </div>
              </div>

              {/* Faculty */}
              <div style={{ background: 'white', padding: '20px', borderRadius: '12px', borderBottom: '4px solid #8b5cf6', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase' }}>Faculty & Staff</p>
                    <h3 style={{ margin: '5px 0 0 0', fontSize: '2.2rem', color: '#0f172a', fontWeight: '800' }}>{dashboardData.kpis.totalFaculty}</h3>
                  </div>
                  <div style={{ background: '#ede9fe', padding: '10px', borderRadius: '50%' }}><Briefcase size={24} color="#8b5cf6" /></div>
                </div>
              </div>

              {/* Attendance */}
              <div style={{ background: 'white', padding: '20px', borderRadius: '12px', borderBottom: '4px solid #16a34a', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem', fontWeight: '700', textTransform: 'uppercase' }}>Avg. Attendance Today</p>
                    <h3 style={{ margin: '5px 0 0 0', fontSize: '2.2rem', color: '#0f172a', fontWeight: '800' }}>{dashboardData.kpis.todaysAttendance}%</h3>
                  </div>
                  <div style={{ background: '#dcfce7', padding: '10px', borderRadius: '50%' }}><Activity size={24} color="#16a34a" /></div>
                </div>
              </div>
            </div>

            {/* ---------- ROW 2: ALERTS & GRIEVANCES ---------- */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}>

              {/* Academic Alerts */}
              <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <div style={{ padding: '20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ShieldAlert size={20} color="#dc2626" /> Academic Alerts
                  </h4>
                </div>
                <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fffbeb', border: '1px solid #fde68a', padding: '15px', borderRadius: '8px' }}>
                    <div>
                      <h5 style={{ margin: 0, color: '#92400e', fontSize: '1rem' }}>Low Attendance (Warning)</h5>
                      <p style={{ margin: '2px 0 0 0', color: '#b45309', fontSize: '0.85rem' }}>Students below 75% attendance</p>
                    </div>
                    <span style={{ fontSize: '1.5rem', fontWeight: '800', color: '#d97706' }}>{dashboardData.alerts.attendanceDefaulters}</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#fef2f2', border: '1px solid #fca5a5', padding: '15px', borderRadius: '8px' }}>
                    <div>
                      <h5 style={{ margin: 0, color: '#991b1b', fontSize: '1rem' }}>Critical Attendance (Debarred)</h5>
                      <p style={{ margin: '2px 0 0 0', color: '#b91c1c', fontSize: '0.85rem' }}>Students below 60% attendance</p>
                    </div>
                    <span style={{ fontSize: '1.5rem', fontWeight: '800', color: '#dc2626' }}>{dashboardData.alerts.criticalStudents}</span>
                  </div>
                </div>
                <div style={{ padding: '15px 20px', background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
                  <button onClick={() => navigate('/principal/AttendanceMonitoring')} style={{ background: 'transparent', border: 'none', color: '#0284c7', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer', padding: 0 }}>
                    Review Attendance Monitor <ArrowRight size={16} />
                  </button>
                </div>
              </div>

              {/* RECENT GRIEVANCES SECTION */}
              <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <div style={{ padding: '20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <MessageSquareWarning size={20} color="#8b5cf6" /> Active Grievances
                  </h4>
                </div>
                <div style={{ padding: '0 20px', flex: 1 }}>
                  {dashboardData.recentGrievances.length === 0 ? (
                    <p style={{ textAlign: 'center', color: '#64748b', marginTop: '20px' }}>No active grievances at the moment.</p>
                  ) : (
                    dashboardData.recentGrievances.map((grievance, idx) => (
                      <div key={grievance.id} style={{ padding: '15px 0', borderBottom: idx !== dashboardData.recentGrievances.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '5px' }}>
                          <h5 style={{ margin: 0, color: '#334155', fontSize: '0.95rem' }}>{grievance.title}</h5>
                          {/* Status Badge */}
                          <span style={{
                            fontSize: '0.75rem',
                            background: grievance.status === 'Pending' ? '#fef3c7' : '#dcfce7',
                            color: grievance.status === 'Pending' ? '#d97706' : '#16a34a',
                            padding: '2px 8px', borderRadius: '4px', fontWeight: '700'
                          }}>
                            {grievance.status}
                          </span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '500', textTransform: 'capitalize' }}>
                            Raised by: {grievance.senderRole}
                          </span>
                          <span style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Clock size={12} /> {new Date(grievance.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div style={{ padding: '15px 20px', background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
                  <button onClick={() => navigate('/principal/AllGrievances')} style={{ background: 'transparent', border: 'none', color: '#0284c7', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer', padding: 0 }}>
                    Manage Grievance Cell <ArrowRight size={16} />
                  </button>
                </div>
              </div>

            </div>

            {/* ---------- ROW 3: INFRASTRUCTURE (Hostel & Library) ---------- */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}>

              {/* Live Hostel Occupancy (NOW WITH BOYS/GIRLS SPLIT) */}
              <div style={{ background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', display: 'flex', alignItems: 'flex-start', gap: '15px' }}>
                <div style={{ background: '#fffbeb', padding: '15px', borderRadius: '50%' }}>
                  <Home size={28} color="#d97706" />
                </div>
                <div style={{ flex: 1 }}>
                  <h4 style={{ margin: '0 0 15px 0', color: '#1e293b', fontSize: '1.1rem' }}>Hostel Capacity</h4>
                  
                  {/* Boys Hostel Row */}
                  <div style={{ marginBottom: '15px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#64748b', fontWeight: '600', marginBottom: '6px' }}>
                      <span style={{ color: '#0284c7' }}>Boys Hostel</span>
                      <span>{dashboardData.infra.boysOcc} / {dashboardData.infra.boysCap} Beds</span>
                    </div>
                    <div style={{ width: '100%', background: '#e0f2fe', borderRadius: '10px', height: '8px' }}>
                      <div style={{ width: `${dashboardData.infra.boysCap > 0 ? Math.round((dashboardData.infra.boysOcc / dashboardData.infra.boysCap) * 100) : 0}%`, background: '#0284c7', height: '100%', borderRadius: '10px' }}></div>
                    </div>
                  </div>

                  {/* Girls Hostel Row */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#64748b', fontWeight: '600', marginBottom: '6px' }}>
                      <span style={{ color: '#ec4899' }}>Girls Hostel</span>
                      <span>{dashboardData.infra.girlsOcc} / {dashboardData.infra.girlsCap} Beds</span>
                    </div>
                    <div style={{ width: '100%', background: '#fce7f3', borderRadius: '10px', height: '8px' }}>
                      <div style={{ width: `${dashboardData.infra.girlsCap > 0 ? Math.round((dashboardData.infra.girlsOcc / dashboardData.infra.girlsCap) * 100) : 0}%`, background: '#ec4899', height: '100%', borderRadius: '10px' }}></div>
                    </div>
                  </div>
                  
                </div>
              </div>

              {/* Library (Now fully dynamic) */}
              <div style={{ background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ background: '#f3e8ff', padding: '15px', borderRadius: '50%' }}>
                  <BookOpen size={28} color="#7c3aed" />
                </div>
                <div style={{ flex: 1 }}>
                  <h4 style={{ margin: '0 0 5px 0', color: '#1e293b', fontSize: '1.1rem' }}>Library Operations</h4>
                  <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
                    <strong style={{ color: '#0f172a' }}>{dashboardData.infra.libraryIssued}</strong> Books currently issued to students.
                  </p>
                </div>
              </div>

            </div>
          </>
        ) : null}

      </div>
    </DashboardLayout>
  );
};

export default PrincipalDashboard;