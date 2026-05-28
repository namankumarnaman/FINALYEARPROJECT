import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom"; 
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { 
    Trophy, TrendingUp, ChevronLeft, ChevronRight, User, ExternalLink, 
    BookOpen, Clock, Loader, PlayCircle, MapPin, CalendarSync 
} from "lucide-react"; 

ChartJS.register(ArcElement, Tooltip, Legend);

// 🌟 SMART TIMING & STATUS HELPERS
const getPeriodInfo = (periodId) => {
    if (!periodId) return { start: "TBA", end: "TBA" };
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

const checkClassStatus = (startStr, endStr) => {
    if (startStr === "TBA") return 'UPCOMING';
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    const startMins = parseTimeStr(startStr);
    const endMins = parseTimeStr(endStr);

    if (currentTime >= startMins && currentTime <= endMins) return 'LIVE';
    if (currentTime > endMins) return 'COMPLETED';
    return 'UPCOMING';
};

const StudentDashboard = () => {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  
  const [date, setDate] = useState(new Date());
  const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
      cgpa: 'N/A',
      rank: '-',
      totalStudents: '-',
      schedule: [],
      notices: [],
      libraryBooks: [] 
  });
  
  const [attendanceStats, setAttendanceStats] = useState({
      overall: 0,
      subjectWise: [],
      dailyLog: {} 
  });

  const fetchDashboardData = useCallback(async () => {
      try {
          const headers = { Authorization: `Bearer ${token}` };
          const branch = user?.branch || user?.department;
          const semester = user?.semester;

          const profileRes = await axios.get("http://127.0.0.1:5000/api/student/profile", { headers }).catch(() => ({ data: {} }));
          
          const attRes = await axios.get(`http://127.0.0.1:5000/api/attendance/my-attendance`, { headers }).catch(() => ({ data: { overall: null, subjectWise: [], dateWise: [] } }));

          const scheduleRes = await axios.get(`http://127.0.0.1:5000/api/academic/timetable/student`, { headers }).catch(() => ({ data: [] }));
          const syllabusRes = await axios.get(`http://127.0.0.1:5000/api/academic/student-syllabus?branch=${branch}&semester=${semester}`, { headers }).catch(() => ({ data: [] }));

          const noticeRes = await axios.get(`http://127.0.0.1:5000/api/notice/student`, { headers }).catch(() => ({ data: [] }));
          const libraryRes = await axios.get(`http://127.0.0.1:5000/api/library/my-books`, { headers }).catch(() => ({ data: [] }));

          const attData = attRes.data || {};
          const overallPerc = attData.overall?.percentage || 0;

          let dLog = {};
          if (attData.dateWise && Array.isArray(attData.dateWise)) {
              attData.dateWise.forEach(rec => {
                  const d = new Date(rec.date);
                  const recDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                  dLog[recDate] = rec.status;
              });
          }

          const colors = ['#003366', '#d35400', '#e74c3c', '#10b981', '#8e44ad', '#2980b9'];
          const subArr = (attData.subjectWise || []).map((sub, i) => ({
              name: sub.subject,
              perc: sub.percentage || 0,
              color: colors[i % colors.length]
          }));

          setAttendanceStats({
              overall: overallPerc,
              subjectWise: subArr,
              dailyLog: dLog
          });

          // 🌟 Smart Sorting & Merging for Today's Schedule (Excluding Library/GAP)
          let rawTimetable = scheduleRes.data || [];
          const syllabusAssignments = syllabusRes.data || [];
          const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
          const todayStr = daysOfWeek[new Date().getDay()];

          // Filter for branch, semester, today, AND exclude GAP/Break/Other
          let todaysClasses = rawTimetable.filter(c => 
              c.department === branch && 
              String(c.semester) === String(semester) && 
              c.day === todayStr &&
              c.subject && 
              c.subject !== "GAP" && 
              c.type !== "Other" && 
              c.type !== "Break" &&
              c.periodId !== "LUNCH"
          );

          // Merge assigned faculty
          todaysClasses = todaysClasses.map(slot => {
              const assignment = syllabusAssignments.find(alloc => 
                  alloc.subject && (String(alloc.subject._id) === String(slot.subject._id || slot.subject) || alloc.subject.subjectCode === slot.subject.subjectCode)
              );
              if (assignment && assignment.faculty) {
                  return { ...slot, faculty: assignment.faculty };
              }
              return slot;
          });

          // Sort classes chronologically
          todaysClasses.sort((a, b) => {
              const tA = getPeriodInfo(a.periodId);
              const tB = getPeriodInfo(b.periodId);
              return parseTimeStr(tA.start) - parseTimeStr(tB.start);
          });

          setDashboardData({
              cgpa: profileRes.data?.cgpa || 'N/A',
              rank: profileRes.data?.rank || '-', 
              totalStudents: profileRes.data?.totalStudentsInClass || '-',
              schedule: todaysClasses,
              notices: Array.isArray(noticeRes.data) ? noticeRes.data : [],
              libraryBooks: Array.isArray(libraryRes.data) ? libraryRes.data : [] 
          });

      } catch (error) {
          console.error("Error loading dashboard data", error);
      } finally {
          setLoading(false);
      }
  }, [token, user]);

  useEffect(() => {
      if (token) fetchDashboardData();
  }, [token, fetchDashboardData]);

  const prevMonth = () => setDate(new Date(date.getFullYear(), date.getMonth() - 1, 1));
  const nextMonth = () => setDate(new Date(date.getFullYear(), date.getMonth() + 1, 1));

  const getDayStatus = (d) => {
    const today = new Date();
    const currentYear = date.getFullYear();
    const currentMonth = date.getMonth();
    
    const isToday = d === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear();
    const cellDate = new Date(currentYear, currentMonth, d);
    
    if (cellDate > today && !isToday) return 'future';
    
    const formattedDate = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    
    const dayOfWeek = cellDate.getDay();
    if (dayOfWeek === 0) return 'holiday'; 

    const status = attendanceStats.dailyLog[formattedDate];
    if (status === "Present") return 'present';
    if (status === "Absent") return 'absent';
    
    if (isToday) return 'today';
    return 'none'; 
  };

  const formatNoticeTime = (dateString) => {
      if (!dateString) return "Recently"; 
      
      const d = new Date(dateString);
      if (isNaN(d.getTime())) return "Recently"; 

      const today = new Date();
      if (d.toDateString() === today.toDateString()) return "Today";
      
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
      
      return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  const getSenderRole = (notice) => {
      let role = notice.senderRole || notice.issuedByRole || 'Admin';
      if(role.toLowerCase() === 'hod') return 'HOD';
      if(role.toLowerCase() === 'principal') return 'Principal';
      return role.replace('_', ' '); 
  };

  if (loading) {
      return (
          <DashboardLayout title="Student Overview" role="student">
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', color: '#64748b' }}>
                  <Loader size={40} style={{ animation: 'spin 2s linear infinite', color: '#003366', marginRight: '10px' }} />
                  Loading Dashboard...
              </div>
          </DashboardLayout>
      );
  }

  const activeBooksCount = dashboardData.libraryBooks.length;

  return (
    <DashboardLayout title="Student Overview" role="student">
      
      <style>{`
          @keyframes pulse { 0% { transform: scale(1); } 50% { transform: scale(1.05); } 100% { transform: scale(1); } }
          .schedule-item { padding: 16px; border-radius: 10px; border: 1px solid #f1f5f9; transition: 0.3s; display: flex; justify-content: space-between; align-items: center; position: relative; overflow: hidden; margin-bottom: 12px;}
          .schedule-item:hover { transform: translateY(-2px); box-shadow: 0 5px 15px rgba(0,0,0,0.05); border-color: #e2e8f0; }
          @keyframes blink { 0% { opacity: 1; } 50% { opacity: 0.4; } 100% { opacity: 1; } }
          .cal-date.today { background: #003366; color: white; border-radius: 50%; }
          .status-dot { width: 5px; height: 5px; border-radius: 50%; display: block; margin: 2px auto; }
      `}</style>

      <div className="dashboard-grid">
        <div className="left-col">
           
           <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '15px' }}>
             
             <div className="stat-mini-box" style={{borderLeft: '4px solid var(--accent)'}}>
                <div className="icon-box orange"><Trophy size={20} /></div>
                <div>
                    <h3 style={{fontSize:'1.4rem', color:'var(--primary)', margin:0}}>
                        {dashboardData.rank} 
                        {dashboardData.totalStudents !== '-' && <span style={{fontSize:'0.9rem', color:'#94a3b8'}}> / {dashboardData.totalStudents}</span>}
                    </h3>
                    <span style={{fontSize:'0.8rem', color:'#64748b', fontWeight:'600'}}>Class Rank</span>
                </div>
             </div>

             <div className="stat-mini-box" style={{borderLeft: '4px solid var(--primary)'}}>
                <div className="icon-box blue"><TrendingUp size={20} /></div>
                <div>
                    <h3 style={{fontSize:'1.4rem', color:'var(--primary)', margin:0}}>
                        {dashboardData.cgpa}
                    </h3>
                    <span style={{fontSize:'0.8rem', color:'#64748b', fontWeight:'600'}}>Current CGPA</span>
                </div>
             </div>

             <div className="stat-mini-box" style={{borderLeft: '4px solid #10b981'}}>
                <div className="icon-box green" style={{ background: '#dcfce7', color: '#16a34a' }}><BookOpen size={20} /></div>
                <div>
                    <h3 style={{fontSize:'1.4rem', color:'#0f172a', margin:0}}>
                        {activeBooksCount}
                    </h3>
                    <span style={{fontSize:'0.8rem', color:'#64748b', fontWeight:'600'}}>Books Issued</span>
                </div>
             </div>

          </div>

          <div className="card">
             <div className="card-header"><h4>Attendance Overview</h4></div>
             <div style={{ display: 'flex', gap: '30px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ width: '150px', height: '150px', position: 'relative' }}>
                   <Doughnut 
                      data={{ 
                          labels: ['Present', 'Absent'], 
                          datasets: [{ 
                              data: [attendanceStats.overall, 100 - attendanceStats.overall], 
                              backgroundColor: ['#003366', '#e2e8f0'], 
                              borderWidth:0 
                          }] 
                      }} 
                      options={{ cutout: '75%', maintainAspectRatio:false, plugins:{legend:{display:false}} }} 
                   />
                   <div style={{position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', fontWeight:'800', fontSize:'1.5rem', color:'#003366'}}>
                       {attendanceStats.overall}%
                   </div>
                </div>
                <div style={{ flex: 1, display:'flex', flexDirection:'column', gap:'15px', minWidth: '200px' }}>
                   {attendanceStats.subjectWise.length > 0 ? (
                       attendanceStats.subjectWise.map((s,i) => (
                         <div key={i}>
                             <div style={{display:'flex', justifyContent:'space-between', fontSize:'0.85rem', fontWeight:'600', marginBottom:'5px', color:'#334155'}}>
                                 <span>{s.name}</span><span>{s.perc}%</span>
                             </div>
                             <div style={{height:'8px', background:'#f1f5f9', borderRadius:'4px'}}>
                                 <div style={{width:`${s.perc}%`, background: s.color, height:'100%', borderRadius:'4px'}}></div>
                             </div>
                         </div>
                       ))
                   ) : (
                       <p style={{color: '#94a3b8', fontSize: '0.9rem', textAlign: 'center'}}>No attendance data available.</p>
                   )}
                </div>
             </div>
          </div>
          
          {/* 🌟 TODAY'S SCHEDULE - FACULTY DASHBOARD STYLE DESIGN (Without Attendance Status) */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ padding: '8px', background: '#f1f5f9', borderRadius: '8px' }}><Clock size={20} color="#334155" /></div>
                <h4 style={{ margin: 0, fontWeight: '800', color: '#0f172a' }}>Today's Class Schedule</h4>
              </div>
              <span onClick={() => navigate('/student/timetable')} style={{ color: '#4f46e5', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>Full Routine <ChevronRight size={16} /></span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {dashboardData.schedule.length > 0 ? (
                dashboardData.schedule.map((item, index) => {
                  const tInfo = getPeriodInfo(item.periodId);
                  const status = checkClassStatus(tInfo.start, tInfo.end);
                  const isLive = status === 'LIVE';
                  const isCompleted = status === 'COMPLETED';
                  const isLibrary = item.type === "Other" || !item.subject;
                  const subjectName = isLibrary ? "Library / Self Study" : (item.subject?.subjectName || item.subjectName || "Subject TBA");
                  const facultyName = item.faculty?.name || item.facultyName || "Pending Faculty";

                  return (
                    <div key={index} className="schedule-item" style={{ 
                        borderLeft: `5px solid ${isLive ? '#10b981' : '#003366'}`, 
                        background: isLive ? '#ecfdf5' : '#f8fafc',
                        opacity: isCompleted ? 0.7 : 1 
                    }}>
                      {isLive && (
                        <div style={{ position: 'absolute', top: 0, right: 0, background: '#10b981', color: 'white', padding: '4px 12px', fontSize: '0.65rem', fontWeight: 'bold', borderBottomLeftRadius: '10px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <PlayCircle size={12} style={{ animation: 'blink 1.5s infinite' }} /> LIVE NOW
                        </div>
                      )}
                      
                      <div style={{ flex: 1 }}>
                        <strong style={{ fontSize: '1.05rem', color: '#0f172a', fontWeight: '800' }}>{subjectName} ({item.type || 'Theory'})</strong>
                        <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <span style={{display:'flex', alignItems:'center', gap:'4px', fontWeight: '600'}}><User size={14} color="#64748b"/> {facultyName}</span>
                          <span style={{display:'flex', alignItems:'center', gap:'4px', fontWeight: '600'}}><MapPin size={14} color="#ef4444"/> Room {item.roomNumber || 'TBA'}</span>
                        </div>
                      </div>
                      
                      <div style={{ textAlign: 'right', minWidth: '100px', borderLeft: '1px dashed #e2e8f0', paddingLeft: '15px' }}>
                        <div style={{ background: isLive ? '#10b981' : '#003366', color: 'white', padding: '4px 8px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: '800', display: 'inline-block' }}>
                            {tInfo.start}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: isLive ? '#059669' : '#64748b', marginTop: '6px', fontWeight: '700', textTransform: 'uppercase' }}>
                            {isLive ? 'LIVE' : isCompleted ? 'COMPLETED' : 'UPCOMING'}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div style={{ padding: '40px', textAlign: 'center', color: '#64748b', background: '#f8fafc', borderRadius: '12px', border: '1px dashed #cbd5e1' }}>
                  <CalendarSync size={40} style={{margin:'0 auto 10px', opacity:0.3}} />
                  <p style={{fontWeight:'700', margin:0}}>{new Date().getDay() === 0 ? "It's Sunday! Enjoy your holiday. 🎉" : "No classes scheduled for today."}</p>
                </div>
              )}
            </div>
          </div>

          <div className="card">
              <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                      <BookOpen size={18} color="#0284c7" /> Current Library Books
                  </h4>
                  {activeBooksCount > 0 && (
                      <span style={{ fontSize: '0.75rem', background: '#e0f2fe', color: '#0284c7', padding: '4px 10px', borderRadius: '20px', fontWeight: '700' }}>
                          {activeBooksCount} Issued
                      </span>
                  )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {activeBooksCount > 0 ? (
                      dashboardData.libraryBooks.map((item, idx) => {
                          const dueDateObj = new Date(item.dueDate);
                          const isOverdue = dueDateObj < new Date();
                          const dueText = isOverdue ? "Overdue" : "Due";
                          
                          return (
                              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '15px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', borderLeft: isOverdue ? '4px solid #ef4444' : '4px solid #10b981' }}>
                                  <div>
                                      <strong style={{ color: '#0f172a', fontSize: '0.95rem' }}>{item.book?.title || "Unknown Book"}</strong>
                                      <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>Author: {item.book?.author || "N/A"}</div>
                                  </div>
                                  <div style={{ textAlign: 'right' }}>
                                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', fontWeight: '700', color: isOverdue ? '#ef4444' : '#10b981', background: isOverdue ? '#fef2f2' : '#f0fdf4', padding: '4px 8px', borderRadius: '4px' }}>
                                          <Clock size={12} /> {dueText}: {dueDateObj.toLocaleDateString()}
                                      </span>
                                  </div>
                              </div>
                          );
                      })
                  ) : (
                      <div style={{ padding: '20px', textAlign: 'center', color: '#64748b', background: '#f8fafc', borderRadius: '8px', fontSize: '0.9rem' }}>
                          You have no library books issued currently.
                      </div>
                  )}
              </div>
          </div>

        </div>

        <div className="right-col">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', padding: 0 }}>
             <div className="card-header" style={{ padding: '20px' }}>
                 <h4 style={{ margin: 0 }}>📢 Notice Board</h4>
             </div>
             
             <div className="notice-board-wrapper" style={{ padding: '15px 20px', flex: 1, maxHeight: '400px', overflow: 'hidden' }}>
                <div className="notice-scroll-content" style={{ animationDuration: '15s' }}>
                   {dashboardData.notices.length > 0 ? (
                       dashboardData.notices.map((notice, idx) => {
                           const noticeDate = new Date(notice.createdAt || notice.date);
                           const isNew = !isNaN(noticeDate) && (new Date() - noticeDate) / (1000 * 60 * 60 * 24) <= 3;

                           return (
                               <div key={idx} className="notice-item" style={{ marginBottom: '15px', paddingBottom: '15px', borderBottom: '1px solid #f1f5f9' }}>
                                   <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                       <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                           <span style={{ fontSize: '0.7rem', fontWeight: '700', color: '#0284c7', background: '#e0f2fe', padding: '3px 8px', borderRadius: '12px', textTransform: 'capitalize' }}>
                                               From: {getSenderRole(notice)}
                                           </span>
                                           
                                           {isNew && (
                                               <span style={{ fontSize: '0.65rem', fontWeight: '800', color: 'white', background: '#ef4444', padding: '2px 6px', borderRadius: '4px', animation: 'pulse 1.5s infinite' }}>
                                                   NEW
                                               </span>
                                           )}
                                       </div>
                                       <small style={{fontWeight:'600', color: '#64748b', fontSize: '0.75rem'}}>{formatNoticeTime(notice.createdAt || notice.date)}</small>
                                   </div>
                                   <p style={{ margin: '0', color: '#1e293b', fontWeight: '600', fontSize: '0.95rem' }}>{notice.title}</p>
                               </div>
                           );
                       })
                   ) : (
                       <p style={{color: '#94a3b8', textAlign: 'center', margin: '20px 0'}}>No new notices.</p>
                   )}
                </div>
             </div>
             
             <div style={{ borderTop: '1px solid #e2e8f0', padding: '12px 20px', background: '#f8fafc', borderRadius: '0 0 12px 12px' }}>
                 <button 
                    onClick={() => navigate('/student/notices')}
                    style={{ width: '100%', background: 'none', border: 'none', color: '#0284c7', fontSize: '0.9rem', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                 >
                    View All Notices <ExternalLink size={16}/>
                 </button>
             </div>
          </div>

          <div className="card">
             <div className="calendar-header" style={{display:'flex', justifyContent:'space-between', margin:'0 0 15px 0', alignItems:'center'}}>
                <button onClick={prevMonth} style={{border:'none', background:'var(--primary-light)', color:'var(--primary)', padding:'5px', borderRadius:'6px', cursor:'pointer'}}><ChevronLeft size={18}/></button>
                <h4 style={{margin:0, color:'var(--primary)', fontSize:'1.1rem'}}>{date.toLocaleString('default', { month: 'long' })} {date.getFullYear()}</h4>
                <button onClick={nextMonth} style={{border:'none', background:'var(--primary-light)', color:'var(--primary)', padding:'5px', borderRadius:'6px', cursor:'pointer'}}><ChevronRight size={18}/></button>
             </div>
             
             <div className="cal-grid">
                {['S','M','T','W','T','F','S'].map((d, index)=><span key={`cal-head-${index}`} className="cal-head">{d}</span>)}
                {[...Array(firstDay)].map((_, i) => <div key={`empty-${i}`}></div>)}
                
                {[...Array(daysInMonth)].map((_, i) => {
                   const d = i + 1;
                   const status = getDayStatus(d);
                   return (
                      <div key={`date-${d}`} className={`cal-date ${status === 'today' ? 'today' : ''}`}>
                         {d}
                         
                         {status === 'present' && <span className="status-dot" style={{background:'#16a34a'}}></span>}
                         
                         {(status === 'absent' || status === 'holiday') && <span className="status-dot" style={{background:'#ef4444'}}></span>}
                      </div>
                   )
                })}
             </div>
             
             <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginTop: '15px', fontSize: '0.75rem', color: '#64748b' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#16a34a' }}></div> Present</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444' }}></div> Absent/Holiday</span>
             </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentDashboard;