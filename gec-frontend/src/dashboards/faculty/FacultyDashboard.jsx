import React, { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import {
  Briefcase, CheckSquare, MessageCircle,
  Bell, User, Clock, ChevronRight, CheckCircle2, PlayCircle, Timer, AlertCircle
} from "lucide-react";

// ==========================================
// PURE HELPER FUNCTIONS
// ==========================================
const getPeriodInfo = (periodId) => {
    const strId = String(periodId).replace("P", ""); 
    const slots = {
        "1": { start: "10:00 AM", end: "11:00 AM" },
        "2": { start: "11:00 AM", end: "12:00 PM" },
        "3": { start: "12:00 PM", end: "01:00 PM" },
        "4": { start: "01:00 PM", end: "02:00 PM" },
        "5": { start: "02:00 PM", end: "03:00 PM" },
        "6": { start: "03:00 PM", end: "04:00 PM" },
        "7": { start: "04:00 PM", end: "05:00 PM" },
        "8": { start: "05:00 PM", end: "06:00 PM" },
        "LUNCH": { start: "01:00 PM", end: "02:00 PM" }
    };
    return slots[strId] || slots[periodId] || { start: "TBA", end: "TBA" };
};

const parseTimeStr = (tStr) => {
    if (!tStr || tStr === "TBA") return 0;
    const [time, modifier] = tStr.split(' ');
    let [hours, minutes] = time.split(':');
    hours = parseInt(hours, 10);
    if (hours === 12) hours = 0;
    if (modifier === 'PM') hours += 12;
    return hours * 60 + parseInt(minutes, 10);
};

const getSlotStatus = (periodId) => {
    const info = getPeriodInfo(periodId);
    if (info.start === "TBA") return { state: 'UNKNOWN', text: '' };

    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();
    const startMins = parseTimeStr(info.start);
    const endMins = parseTimeStr(info.end);

    if (currentMins >= startMins && currentMins <= endMins) {
        return { state: 'LIVE', text: 'LIVE NOW' };
    } else if (currentMins < startMins) {
        const diff = startMins - currentMins;
        const hrs = Math.floor(diff / 60);
        const mins = diff % 60;
        let text = 'Starts in ';
        if (hrs > 0) text += `${hrs} hr `;
        text += `${mins} min`;
        return { state: 'UPCOMING', text };
    } else {
        return { state: 'COMPLETED', text: 'Completed' };
    }
};

const getTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const diffDays = Math.floor((new Date() - date) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
};

// ==========================================
// MAIN DASHBOARD COMPONENT
// ==========================================
const FacultyDashboard = () => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const noticeContainerRef = useRef(null);
  const noticeContentRef = useRef(null);
  const [isScrollable, setIsScrollable] = useState(false);

  const [loading, setLoading] = useState(true);
  const [notices, setNotices] = useState([]);
  const [todaysClasses, setTodaysClasses] = useState([]);
  const [studentDoubts, setStudentDoubts] = useState([]);
  
  const [stats, setStats] = useState({
    attendanceMarkedToday: 0,
    totalClassesToday: 0
  });

  const fetchDashboardData = useCallback(async () => {
    if (!token) return;
    setLoading(true);

    try {
      const headers = { Authorization: `Bearer ${token}` };

      // 🌟 API calls: Fixed timetable endpoint to Master Incharge Timetable to bypass backend bug
      const [noticesRes, doubtsRes, assignmentsRes, masterTimetableRes] = await Promise.all([
        axios.get(`http://127.0.0.1:5000/api/notice/faculty`, { headers }).catch(() => ({ data: [] })),
        axios.get(`http://127.0.0.1:5000/api/query/faculty-queries`, { headers }).catch(() => ({ data: [] })),
        axios.get("http://127.0.0.1:5000/api/academic/my-assignments", { headers }).catch(() => ({ data: [] })),
        axios.get("http://127.0.0.1:5000/api/incharge/timetable", { headers }).catch(() => ({ data: [] }))
      ]);

      // Map Notices
      const formattedNotices = (noticesRes.data || []).map(notice => ({
        ...notice,
        issuedBy: notice.issuedByRole || "Principal"
      })).slice(0, 10);
      setNotices(formattedNotices);

      // Map Student Queries
      const pendingDoubts = (doubtsRes.data || []).filter(q => q.status === 'Pending');
      setStudentDoubts(pendingDoubts);

      // 🌟 STEP 1: Smart Timetable Merge for TODAY
      const todayStr = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][new Date().getDay()];
      const todayDate = new Date().toISOString().split('T')[0];

      const assignments = assignmentsRes.data || [];
      const masterTimetable = masterTimetableRes.data || [];
      
      const myTodaySlots = [];

      masterTimetable.forEach(slot => {
          if (slot.day !== todayStr) return; // Fetch only today's classes
          if (!slot.subjectId || slot.subjectId === "GAP") return;

          const slotBranch = slot.branch || slot.department;

          const match = assignments.find(a => 
              a.subject && 
              (String(a.subject._id) === String(slot.subjectId) || String(a.subject) === String(slot.subjectId)) &&
              String(a.semester) === String(slot.semester) &&
              String(a.branch).toLowerCase() === String(slotBranch).toLowerCase()
          );

          // We push even if status is Pending so faculty can see they have a class waiting for acceptance
          if (match) {
              myTodaySlots.push({
                  _id: slot.id || slot._id || Math.random().toString(),
                  periodId: slot.periodId,
                  department: slotBranch,
                  semester: slot.semester,
                  roomNumber: slot.roomNumber || "TBA",
                  type: slot.type || 'Theory',
                  subject: {
                      subjectName: match.subject?.subjectName || "Unknown Subject",
                      subjectCode: match.subject?.subjectCode || "N/A",
                  },
                  assignmentStatus: match.status,
                  attendanceMarked: false // Default, will update next
              });
          }
      });

      // 🌟 STEP 2: Dynamically Check Attendance for Today's Classes
      let markedCount = 0;
      await Promise.all(myTodaySlots.map(async (slot) => {
          try {
              const checkRes = await axios.get(`http://127.0.0.1:5000/api/attendance/check-existing?subject=${encodeURIComponent(slot.subject.subjectName)}&date=${todayDate}&semester=${slot.semester}`, { headers });
              if (checkRes.data && checkRes.data.length > 0) {
                  markedCount++;
                  slot.attendanceMarked = true;
              }
          } catch (e) {
              console.log("No attendance found for", slot.subject.subjectName);
          }
      }));

      // 🌟 STEP 3: Sort chronologically (morning to evening)
      myTodaySlots.sort((a, b) => {
          const infoA = getPeriodInfo(a.periodId);
          const infoB = getPeriodInfo(b.periodId);
          return parseTimeStr(infoA.start) - parseTimeStr(infoB.start);
      });

      setTodaysClasses(myTodaySlots);

      // Update Top Stats
      setStats({
        attendanceMarkedToday: markedCount,
        totalClassesToday: myTodaySlots.length
      });

    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Notice scroll logic
  useEffect(() => {
    const checkScroll = () => {
      if (noticeContainerRef.current && noticeContentRef.current) {
        if (noticeContentRef.current.scrollHeight > noticeContainerRef.current.clientHeight) {
          setIsScrollable(true);
        } else {
          setIsScrollable(false);
        }
      }
    };
    const timeoutId = setTimeout(checkScroll, 500);
    window.addEventListener('resize', checkScroll);
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', checkScroll);
    };
  }, [notices]);

  const getNoticeBadgeStyle = (issuedBy) => {
    if (issuedBy === "Principal") return { bg: '#1e293b', color: '#ffffff' };
    if (issuedBy === "HOD") return { bg: '#ea580c', color: '#ffffff' };
    return { bg: '#4f46e5', color: '#ffffff' };
  };

  const getBranchColor = (index) => {
    const colors = ['#4f46e5', '#16a34a', '#ea580c', '#0284c7', '#9333ea'];
    return colors[index % colors.length];
  };

  return (
    <DashboardLayout title="Faculty Dashboard" role="faculty">

      <style>{`
        .dashboard-grid { display: grid; gap: 24px; grid-template-columns: 1fr; }
        @media (min-width: 1024px) { .dashboard-grid { grid-template-columns: 2fr 1fr; } }
        
        .stats-grid { display: grid; gap: 10px; grid-template-columns: repeat(3, 1fr); }
        @media (min-width: 768px) { .stats-grid { gap: 16px; } }

        .pro-card { background: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03); padding: 24px; transition: box-shadow 0.3s ease; }
        
        .stat-mini-box { background: #ffffff; border-radius: 12px; padding: 12px; border: 1px solid #e2e8f0; box-shadow: 0 2px 4px rgba(0,0,0,0.02); transition: transform 0.2s ease, box-shadow 0.2s ease; position: relative; overflow: hidden; display: flex; flex-direction: column; justify-content: center; }
        @media (min-width: 768px) { .stat-mini-box { padding: 20px; } }
        .stat-mini-box:hover { transform: translateY(-3px); box-shadow: 0 8px 12px rgba(0,0,0,0.06); }
        .stat-mini-box::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; }
        .border-blue::before { background-color: #4f46e5; }
        .border-green::before { background-color: #16a34a; }
        .border-orange::before { background-color: #ea580c; }

        .stat-title { font-size: 0.65rem; color: #64748b; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase; }
        .stat-value { font-size: 1.3rem; color: #0f172a; margin: 0; font-weight: 700; line-height: 1; }
        .stat-sub-value { font-size: 0.75rem; color: #94a3b8; font-weight: 600; }
        @media (min-width: 768px) { .stat-title { font-size: 0.8rem; } .stat-value { font-size: 1.8rem; } .stat-sub-value { font-size: 0.9rem; } }

        .schedule-item { padding: 16px; border-radius: 8px; border: 1px solid #f1f5f9; transition: all 0.2s ease; display: flex; justify-content: space-between; align-items: center; position: relative; overflow: hidden; }
        
        .query-box { padding: 16px; border: 1px solid #e2e8f0; border-radius: 10px; display: flex; gap: 16px; align-items: flex-start; transition: background 0.2s ease; }
        .query-box:hover { background: #f8fafc; }

        @keyframes scrollUp { 0% { transform: translateY(0); } 100% { transform: translateY(-100%); } }
        .notice-container { flex: 1; position: relative; overflow: hidden; padding: 0 24px; }
        .mask-active { -webkit-mask-image: linear-gradient(to bottom, transparent, black 2%, black 98%, transparent); mask-image: linear-gradient(to bottom, transparent, black 2%, black 98%, transparent); }
        .notice-content { display: flex; flex-direction: column; gap: 16px; padding-top: 16px; padding-bottom: 24px; }
        .animate-scroll { animation: scrollUp 25s linear infinite; }
        .animate-scroll:hover { animation-play-state: paused; }
        .notice-card { padding: 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; transition: transform 0.2s ease, box-shadow 0.2s ease; cursor: pointer;}
        .notice-card:hover { transform: scale(1.02); box-shadow: 0 4px 12px rgba(0,0,0,0.05); background: #ffffff; }

        .view-all-link { color: #4f46e5; text-decoration: none; transition: color 0.2s ease, transform 0.2s ease; cursor: pointer; }
        .view-all-link:hover { color: #3730a3; }
        .view-all-link:hover svg { transform: translateX(4px); transition: transform 0.2s ease; }
        
        @keyframes blink { 0% { opacity: 1; } 50% { opacity: 0.5; } 100% { opacity: 1; } }
      `}</style>

      <div className="dashboard-grid">

        {/* LEFT COLUMN - Stats, Schedule & Doubts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* Top Key Metrics */}
          <div className="stats-grid">
            <div className="stat-mini-box border-blue">
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                <Briefcase size={16} color="#4f46e5" />
                <span className="stat-title">Today's Classes</span>
              </div>
              <h3 className="stat-value">{stats.totalClassesToday} <span className="stat-sub-value">Scheduled</span></h3>
            </div>

            <div className="stat-mini-box border-green">
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                <CheckSquare size={16} color="#16a34a" />
                <span className="stat-title">Today's Attendance</span>
              </div>
              <h3 className="stat-value">{stats.attendanceMarkedToday}<span className="stat-sub-value">Marked</span></h3>
            </div>

            <div className="stat-mini-box border-orange">
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                <MessageCircle size={16} color="#ea580c" />
                <span className="stat-title">Pending Doubts</span>
              </div>
              <h3 className="stat-value">{studentDoubts.length} <span className="stat-sub-value">Students</span></h3>
            </div>
          </div>

          {/* Today's Class Schedule - SMART RENDERING */}
          <div className="pro-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ padding: '8px', background: '#f1f5f9', borderRadius: '8px' }}>
                  <Clock size={20} color="#334155" />
                </div>
                <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1.2rem', fontWeight: '700' }}>Today's Class Schedule</h4>
              </div>
              <span
                onClick={() => navigate('/faculty/FacultyTimeTable')}
                className="view-all-link"
                style={{ display: 'flex', alignItems: 'center', fontSize: '0.85rem', fontWeight: '700' }}
              >
                View Details <ChevronRight size={16} />
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {loading ? (
                <p style={{ textAlign: 'center', color: '#64748b', padding: '10px 0' }}>Syncing Schedule...</p>
              ) : todaysClasses.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                  <p style={{ margin: 0, color: '#64748b', fontWeight: '600' }}>No classes scheduled for today! 🎉</p>
                </div>
              ) : (
                todaysClasses.map((cls, index) => {
                  // 🌟 Calculate Status
                  const status = getSlotStatus(cls.periodId);
                  const timings = getPeriodInfo(cls.periodId);
                  const branchColor = getBranchColor(index);

                  // 🌟 Define Styling based on Status
                  let bgStyle = '#f8fafc'; // Default
                  let badge = null;

                  if (status.state === 'LIVE') {
                      bgStyle = '#ecfdf5'; // Light Green
                      badge = (
                        <div style={{ position: 'absolute', top: 0, right: 0, background: '#10b981', color: 'white', padding: '4px 10px', fontSize: '0.7rem', fontWeight: 'bold', borderBottomLeftRadius: '8px', display: 'flex', alignItems: 'center', gap: '4px', boxShadow: '0 2px 4px rgba(16,185,129,0.3)' }}>
                          <PlayCircle size={12} style={{ animation: 'blink 1.5s infinite' }} /> {status.text}
                        </div>
                      );
                  } else if (status.state === 'UPCOMING') {
                      bgStyle = '#f0f9ff'; // Light Blue
                      badge = (
                        <div style={{ position: 'absolute', top: 0, right: 0, background: '#0ea5e9', color: 'white', padding: '4px 10px', fontSize: '0.7rem', fontWeight: 'bold', borderBottomLeftRadius: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Timer size={12} /> {status.text}
                        </div>
                      );
                  } else if (status.state === 'COMPLETED') {
                      bgStyle = '#f8fafc'; // Greyed out
                      badge = (
                        <div style={{ position: 'absolute', top: 0, right: 0, background: '#cbd5e1', color: '#334155', padding: '4px 10px', fontSize: '0.7rem', fontWeight: 'bold', borderBottomLeftRadius: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <CheckCircle2 size={12} /> {status.text}
                        </div>
                      );
                  }

                  return (
                    <div key={cls._id} className="schedule-item" style={{ borderLeft: `4px solid ${status.state === 'COMPLETED' ? '#cbd5e1' : branchColor}`, background: bgStyle, opacity: status.state === 'COMPLETED' ? 0.8 : 1 }}>
                      {badge}
                      
                      <div style={{ paddingTop: '8px', flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <strong style={{ fontSize: '1.05rem', color: '#0f172a', fontWeight: '800' }}>{cls.subject?.subjectName}</strong>
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#cbd5e1' }}></span> {cls.department} - {cls.semester}th Sem • {cls.type}
                        </div>
                        
                        {/* 🌟 Attendance & Approval Tracker */}
                        <div style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
                            {cls.attendanceMarked ? (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', background: '#dcfce7', color: '#16a34a', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold' }}>
                                    <CheckCircle2 size={12}/> Attendance Marked
                                </span>
                            ) : (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', background: '#fee2e2', color: '#dc2626', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold' }}>
                                    <AlertCircle size={12}/> Pending Attendance
                                </span>
                            )}
                            
                            {cls.assignmentStatus === 'Pending' && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', background: '#fffbeb', color: '#d97706', padding: '2px 8px', borderRadius: '4px', fontWeight: 'bold' }}>
                                    Subject Unaccepted
                                </span>
                            )}
                        </div>
                      </div>
                      
                      <div style={{ textAlign: 'right', paddingTop: '8px', paddingLeft: '15px' }}>
                        <span style={{ background: status.state === 'LIVE' ? '#d1fae5' : '#e0e7ff', color: status.state === 'LIVE' ? '#059669' : '#4338ca', padding: '6px 10px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: '700', display: 'inline-block' }}>
                            {timings.start} - {timings.end}
                        </span>
                        <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '6px', fontWeight: '700' }}>
                            Room {cls.roomNumber || 'TBD'}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Student Doubts & Queries */}
          <div className="pro-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ padding: '8px', background: '#f1f5f9', borderRadius: '8px' }}>
                  <MessageCircle size={20} color="#334155" />
                </div>
                <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1.2rem', fontWeight: '800' }}>Student Queries</h4>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                {studentDoubts.length > 0 && (
                  <span style={{ background: '#fee2e2', color: '#dc2626', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700', letterSpacing: '0.5px' }}>{studentDoubts.length} New</span>
                )}
                <span
                  onClick={() => navigate('/faculty/FacultyQueries')}
                  className="view-all-link"
                  style={{ display: 'flex', alignItems: 'center', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer' }}
                >
                  View All <ChevronRight size={16} />
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {loading ? (
                <p style={{ textAlign: 'center', color: '#64748b', padding: '10px 0' }}>Loading Queries...</p>
              ) : studentDoubts.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px', background: '#f8fafc', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                  <p style={{ margin: 0, color: '#64748b', fontWeight: '600' }}>You have no pending queries.</p>
                </div>
              ) : (
                studentDoubts.slice(0, 3).map(doubt => (
                  <div
                    key={doubt._id}
                    onClick={() => navigate('/faculty/FacultyQueries')} 
                    className="query-box"
                    style={{ cursor: 'pointer' }}
                  >
                    <div style={{ background: '#f1f5f9', padding: '10px', borderRadius: '50%', border: '1px solid #e2e8f0' }}>
                      <User size={18} color="#475569" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ fontSize: '0.95rem', color: '#0f172a', fontWeight: '700' }}>
                          {doubt.student?.name || "Student"} <span style={{ color: '#64748b', fontWeight: 'normal', fontSize: '0.85rem' }}>({doubt.student?.branch || "Unknown"})</span>
                        </strong>
                        <small style={{ color: '#94a3b8', fontWeight: '600' }}>{getTimeAgo(doubt.createdAt)}</small>
                      </div>
                      <p style={{ margin: '6px 0 0 0', fontSize: '0.9rem', color: '#475569', lineHeight: '1.5' }}>{doubt.title}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN - Circulars */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>

          <div className="pro-card" style={{
            display: 'flex',
            flexDirection: 'column',
            height: 'calc(100vh - 120px)',
            maxHeight: '750px',
            minHeight: '500px',
            padding: '0'
          }}>

            <div style={{
              padding: '20px 24px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              borderBottom: '1px solid #e2e8f0',
              background: '#ffffff',
              borderTopLeftRadius: '12px',
              borderTopRightRadius: '12px',
              zIndex: 10
            }}>
              <div style={{ padding: '6px', background: '#f1f5f9', borderRadius: '6px' }}>
                <Bell size={18} color="#4f46e5" />
              </div>
              <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1.2rem', fontWeight: '700' }}>Notice / Circular</h4>
            </div>

            <div className={`notice-container ${isScrollable ? 'mask-active' : ''}`} ref={noticeContainerRef}>
              <div className={`notice-content ${isScrollable ? 'animate-scroll' : ''}`} ref={noticeContentRef}>

                {loading ? (
                  <p style={{ textAlign: 'center', color: '#64748b', padding: '30px 0' }}>Loading Notices...</p>
                ) : notices.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8' }}>
                    <Bell size={40} style={{ opacity: 0.2, margin: '0 auto 10px auto' }} />
                    <p style={{ margin: 0, fontWeight: '600' }}>No recent notices.</p>
                  </div>
                ) : (
                  notices.map(notice => {
                    const badgeStyle = getNoticeBadgeStyle(notice.issuedBy);
                    return (
                      <div key={notice._id} className="notice-card" onClick={() => navigate('/faculty/FacultyNotice')}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                          <span style={{ background: badgeStyle.bg, color: badgeStyle.color, padding: '4px 10px', borderRadius: '20px', fontSize: '0.7rem', letterSpacing: '0.5px', fontWeight: '800' }}>
                            {notice.issuedBy.toUpperCase()}
                          </span>
                          <small style={{ color: '#64748b', fontSize: '0.8rem', fontWeight: '600' }}>{getTimeAgo(notice.date || notice.createdAt)}</small>
                        </div>
                        <strong style={{ fontSize: '1rem', color: '#0f172a', display: 'block', marginBottom: '8px', fontWeight: '700' }}>{notice.title}</strong>
                        <p style={{ margin: 0, fontSize: '0.85rem', color: '#475569', lineHeight: '1.6', display: '-webkit-box', WebkitLineClamp: '3', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {notice.description}
                        </p>
                      </div>
                    )
                  })
                )}

              </div>
            </div>

            <div style={{
              padding: '16px 24px',
              borderTop: '1px solid #e2e8f0',
              background: '#f8fafc',
              borderBottomLeftRadius: '12px',
              borderBottomRightRadius: '12px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              zIndex: 10
            }}>
              <span onClick={() => navigate('/faculty/FacultyNotice')} className="view-all-link" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.9rem',
                fontWeight: '700'
              }}>
                View All Updates <ChevronRight size={16} />
              </span>
            </div>

          </div>

        </div>

      </div>
    </DashboardLayout>
  );
};

export default FacultyDashboard;