import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { 
  Book, Users, Clock, ArrowRight, 
  Building, Calendar, CheckCircle, XCircle, 
  AlertCircle, MapPin, Loader2, ChevronDown, ChevronUp, CalendarDays
} from "lucide-react";

// Added API_URL for consistency
const API_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:5000/api";

const FacultySubjects = () => {
  const { token } = useAuth();
  
  const [allocations, setAllocations] = useState([]);
  const [timetable, setTimetable] = useState([]); 
  const [syllabiList, setSyllabiList] = useState([]); // New state for storing syllabi
  const [loading, setLoading] = useState(true);
  const [selectedSem, setSelectedSem] = useState("All");
  const [message, setMessage] = useState({ text: "", type: "" });
  
  const [expandedCards, setExpandedCards] = useState({});

  const toggleTimetable = (id) => {
    setExpandedCards(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const getOrdinal = (n) => {
    if (!n) return "";
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  // HELPER FUNCTION: Convert P1, P2 into actual standard timings
  const getPeriodTiming = (periodId) => {
    const timings = {
      "P1": "10:00 AM - 11:00 AM",
      "P2": "11:00 AM - 12:00 PM",
      "P3": "12:00 PM - 01:00 PM",
      "P4": "02:00 PM - 03:00 PM",
      "P5": "03:00 PM - 04:00 PM",
      "P6": "04:00 PM - 05:00 PM",
    };
    return timings[periodId] || "Time TBA";
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const headers = { Authorization: `Bearer ${token}` };

      // 1. Fetch Assignments
      const assignRes = await axios.get(`${API_URL}/academic/my-assignments`, { headers });
      const allocationsData = assignRes.data;
      setAllocations(allocationsData);

      // 2. Fetch Syllabus list to map with subjects
      try {
        const syllabusRes = await axios.get(`${API_URL}/incharge/syllabus`, { headers });
        setSyllabiList(syllabusRes.data || []);
      } catch (err) {
        console.error("Failed to fetch syllabus data", err);
      }

      // 3. Fetch Timetable
      const uniqueBranches = [...new Set(allocationsData.map(a => a.branch))];
      if (uniqueBranches.length > 0) {
        const timetablePromises = uniqueBranches.map(branch => 
          axios.get(`${API_URL}/academic/timetable?branch=${branch}`, { headers })
        );
        
        const timetableResponses = await Promise.all(timetablePromises);
        const combinedTimetable = timetableResponses.flatMap(res => res.data);
        setTimetable(combinedTimetable);
      } else {
        setTimetable([]);
      }

    } catch (err) {
      console.error("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleResponse = async (id, status) => {
    try {
      await axios.put(`${API_URL}/academic/allocation-response/${id}`, 
        { response: status }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setMessage({ text: `Subject ${status} successfully!`, type: "success" });
      setTimeout(() => setMessage({ text: "", type: "" }), 3000);
      
      setAllocations(prev => prev.map(alloc => alloc._id === id ? { ...alloc, status } : alloc));
    } catch (err) {
      setMessage({ text: "Failed to update response.", type: "error" });
    }
  };

  const groupedData = {};
  
  allocations.forEach((alloc, index) => {
    const semBranchKey = `${getOrdinal(alloc.semester)} Semester - ${alloc.branch}`;
    const colors = ["#4f46e5", "#ea580c", "#0ea5e9", "#8b5cf6", "#16a34a", "#eab308"];
    const themeColor = colors[index % colors.length];

    // Find schedule
    const subjectSchedule = timetable.filter(t => {
      const timeTableSubId = String(t.subject?._id || t.subjectId || t.subject || "");
      const allocSubId = String(alloc.subject?._id || alloc.subject || "");
      const deptMatch = String(t.department || t.branch || "").trim().toLowerCase() === String(alloc.branch).trim().toLowerCase();
      const semMatch = String(t.semester).trim() === String(alloc.semester).trim();
      return timeTableSubId === allocSubId && deptMatch && semMatch;
    });

    // Find corresponding syllabus PDF URL
    const matchedSyllabus = syllabiList.find(
        s => String(s.branch).trim() === String(alloc.branch).trim() && 
             String(s.semester).trim() === String(alloc.semester).trim()
    );

    if (!groupedData[semBranchKey]) groupedData[semBranchKey] = [];
    
    groupedData[semBranchKey].push({
      _id: alloc._id,
      code: alloc.subject?.subjectCode || "N/A",
      name: alloc.subject?.subjectName || "Unknown Subject",
      department: alloc.branch,
      branch: `${alloc.branch} - ${getOrdinal(alloc.semester)} Sem`,
      students: alloc.totalStudents || 0, 
      lectures: alloc.subject?.credits ? `${alloc.subject.credits} Lectures / Week` : "Not Defined", 
      type: alloc.subject?.type || "Theory",
      color: themeColor,
      status: alloc.status,
      schedule: subjectSchedule,
      syllabusUrl: matchedSyllabus ? matchedSyllabus.fileUrl : null // Append syllabus URL
    });
  });

  const semesters = Object.keys(groupedData);
  const currentSubjects = selectedSem === "All" ? Object.values(groupedData).flat() : groupedData[selectedSem] || [];

  return (
    <DashboardLayout title="Subjects Allocated" role="faculty">
      
      <style>{`
        .subject-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 24px; align-items: start; }
        .subject-card { background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); overflow: hidden; transition: all 0.3s ease; display: flex; flex-direction: column; }
        .subject-card:hover { transform: translateY(-4px); box-shadow: 0 12px 20px -8px rgba(0,0,0,0.12); border-color: #cbd5e1; }
        
        .card-header-bg { padding: 24px; border-bottom: 1px solid #f1f5f9; position: relative; }
        .badge-type { font-size: 0.75rem; font-weight: 800; letter-spacing: 0.5px; text-transform: uppercase; padding: 6px 12px; border-radius: 20px; }
        
        .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }
        .info-item { display: flex; flex-direction: column; gap: 4px; }
        .info-label { display: flex; align-items: center; gap: 6px; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.5px; color: #64748b; font-weight: 700; }
        .info-value { font-size: 0.95rem; font-weight: 700; color: #0f172a; }
        
        .toggle-btn { width: 100%; padding: 12px; display: flex; justify-content: space-between; align-items: center; background: #f8fafc; border: 1px solid #e2e8f0; color: #334155; font-weight: 700; font-size: 0.9rem; border-radius: 8px; cursor: pointer; transition: 0.2s; }
        .toggle-btn:hover { background: #f1f5f9; color: #0f172a; }
        
        .schedule-drawer { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-top: 12px; animation: slideDown 0.3s ease-out forwards; }
        .schedule-row { display: flex; justify-content: space-between; align-items: flex-start; padding: 10px 0; border-bottom: 1px dashed #cbd5e1; font-size: 0.9rem; }
        .schedule-row:last-child { border-bottom: none; padding-bottom: 0; }
        
        .action-btn-primary { flex: 1; padding: 12px; display: flex; justify-content: center; align-items: center; gap: 8px; background: #ffffff; border: 1px solid #e2e8f0; color: #0f172a; font-weight: 700; font-size: 0.9rem; border-radius: 8px; cursor: pointer; transition: 0.2s; text-decoration: none; }
        .action-btn-primary:hover { border-color: #0f172a; background: #f8fafc; }
        
        .btn-accept { flex: 1; padding: 12px; background: #16a34a; color: white; border: none; border-radius: 8px; font-weight: bold; cursor: pointer; display: flex; justify-content: center; align-items: center; gap: 6px; transition: 0.2s; }
        .btn-accept:hover { background: #15803d; box-shadow: 0 4px 12px rgba(22, 163, 74, 0.2); }
        .btn-reject { flex: 1; padding: 12px; background: #ffffff; color: #dc2626; border: 1px solid #fca5a5; border-radius: 8px; font-weight: bold; cursor: pointer; display: flex; justify-content: center; align-items: center; gap: 6px; transition: 0.2s; }
        .btn-reject:hover { background: #fef2f2; }
        
        @keyframes slideDown { from { opacity: 0; transform: translateY(-5px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {message.text && (
            <div style={{ padding: '16px', borderRadius: '12px', background: message.type === 'success' ? '#f0fdf4' : '#fef2f2', color: message.type === 'success' ? '#16a34a' : '#dc2626', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '12px', border: `1px solid ${message.type === 'success' ? '#bbf7d0' : '#fca5a5'}`, boxShadow: '0 4px 6px rgba(0,0,0,0.02)' }}>
                {message.type === 'success' ? <CheckCircle size={22}/> : <AlertCircle size={22}/>}
                {message.text}
            </div>
        )}

        {/* HEADER CONTROLS */}
        <div style={{ background: '#ffffff', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
          <div>
            <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.5rem', fontWeight: '800', letterSpacing: '-0.5px' }}>Allocated Subjects</h3>
            <p style={{ margin: '6px 0 0 0', color: '#64748b', fontSize: '0.95rem', fontWeight: '500' }}>Manage your classes, view schedules, and access syllabi.</p>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: '#f8fafc', padding: '6px 16px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <Calendar size={18} color="#64748b" />
            <select style={{ background: 'transparent', border: 'none', outline: 'none', fontSize: '0.95rem', fontWeight: '700', color: '#0f172a', cursor: 'pointer', padding: '4px 0' }} value={selectedSem} onChange={(e) => setSelectedSem(e.target.value)}>
              <option value="All">All Semesters</option>
              {semesters.map((sem, idx) => <option key={idx} value={sem}>{sem}</option>)}
            </select>
          </div>
        </div>

        {loading && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 20px', color: '#64748b', gap: '16px' }}>
            <Loader2 className="animate-spin" size={36} color="#4f46e5" />
            <span style={{ fontWeight: '600', fontSize: '1.1rem' }}>Syncing Faculty Workspace...</span>
          </div>
        )}

        {/* SUBJECT CARDS GRID */}
        {!loading && (
            <div className="subject-grid">
            {currentSubjects.map((sub, idx) => {
              const isExpanded = expandedCards[sub._id] || false;
              
              return (
                <div key={idx} className="subject-card" style={{ opacity: sub.status === 'Rejected' ? 0.6 : 1 }}>
                
                {/* CARD HEADER */}
                <div className="card-header-bg" style={{ background: `${sub.color}0A` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <span style={{ background: sub.color, color: 'white', padding: '6px 12px', borderRadius: '8px', fontSize: '0.85rem', fontWeight: '800', boxShadow: `0 4px 10px ${sub.color}40` }}>{sub.code}</span>
                      <span className="badge-type" style={{ color: sub.color, background: `${sub.color}15` }}>{sub.type}</span>
                    </div>
                    <h3 style={{ margin: '0 0 10px 0', color: '#0f172a', fontSize: '1.3rem', lineHeight: '1.4', fontWeight: '800', letterSpacing: '-0.5px' }}>{sub.name}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#475569', fontSize: '0.9rem', fontWeight: '600' }}>
                      <Building size={16} /> {sub.department} Department
                    </div>
                </div>

                {/* CARD BODY */}
                <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    
                    <div className="info-grid">
                      <div className="info-item">
                        <span className="info-label"><Book size={14} /> Branch & Sem</span>
                        <span className="info-value">{sub.branch}</span>
                      </div>
                      <div className="info-item">
                        <span className="info-label"><Users size={14} /> Audience</span>
                        <span className="info-value">{sub.students} Students</span>
                      </div>
                      <div className="info-item" style={{ gridColumn: '1 / -1' }}>
                        <span className="info-label"><Clock size={14} /> Weekly Workload</span>
                        <span className="info-value">{sub.lectures}</span>
                      </div>
                    </div>

                    {/* VIEW SCHEDULE TOGGLE BUTTON */}
                    {sub.status === 'Accepted' && (
                      <div style={{ marginTop: 'auto', paddingTop: '10px' }}>
                        <button className="toggle-btn" onClick={() => toggleTimetable(sub._id)}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <CalendarDays size={18} color={sub.color} /> View Schedule & Venue
                          </span>
                          {isExpanded ? <ChevronUp size={20} color="#64748b" /> : <ChevronDown size={20} color="#64748b" />}
                        </button>

                        {/* EXPANDED SCHEDULE CONTENT */}
                        {isExpanded && (
                          <div className="schedule-drawer">
                            {sub.schedule && sub.schedule.length > 0 ? (
                              <div style={{ display: 'flex', flexDirection: 'column' }}>
                                {sub.schedule.map((slot, sIdx) => (
                                  <div key={sIdx} className="schedule-row">
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                      {/* DAY AND PERIOD */}
                                      <span style={{ fontWeight: '700', color: '#334155', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: sub.color }}></div>
                                        {slot.day} <span style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: '600' }}>({slot.periodId})</span>
                                      </span>
                                      {/* EXACT TIMINGS */}
                                      <span style={{ fontSize: '0.8rem', color: '#64748b', marginLeft: '12px', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '600' }}>
                                        <Clock size={12} color={sub.color} /> 
                                        {slot.startTime && slot.endTime ? `${slot.startTime} - ${slot.endTime}` : getPeriodTiming(slot.periodId)}
                                      </span>
                                    </div>
                                    {/* ROOM NUMBER */}
                                    <span style={{ fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px', background: '#e2e8f0', padding: '4px 8px', borderRadius: '6px', fontSize: '0.8rem' }}>
                                      <MapPin size={14} color="#475569"/> Room {slot.roomNumber || 'TBA'}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div style={{ fontSize: '0.85rem', color: '#94a3b8', fontStyle: 'italic', textAlign: 'center', padding: '10px 0' }}>
                                Timetable mapping pending from Academic Incharge.
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* ACTION BUTTONS */}
                    <div style={{ marginTop: sub.status === 'Pending' ? 'auto' : '16px', paddingTop: sub.status === 'Pending' ? '10px' : '0' }}>
                      {sub.status === 'Pending' ? (
                          <div style={{ display: 'flex', gap: '12px' }}>
                              <button className="btn-accept" onClick={() => handleResponse(sub._id, 'Accepted')}><CheckCircle size={18}/> Accept</button>
                              <button className="btn-reject" onClick={() => handleResponse(sub._id, 'Rejected')}><XCircle size={18}/> Reject</button>
                          </div>
                      ) : (
                          <div style={{ display: 'flex', gap: '12px' }}>
                            {sub.status === 'Rejected' ? (
                                <button className="action-btn-primary" disabled style={{ opacity: 0.5, cursor: 'not-allowed' }}>
                                  Access Full Syllabus <ArrowRight size={18} />
                                </button>
                            ) : sub.syllabusUrl ? (
                                <a href={sub.syllabusUrl} target="_blank" rel="noopener noreferrer" className="action-btn-primary">
                                  Access Full Syllabus <ArrowRight size={18} />
                                </a>
                            ) : (
                                <button 
                                  className="action-btn-primary" 
                                  style={{ opacity: 0.8 }} 
                                  onClick={() => setMessage({ text: "Syllabus has not been uploaded by Academic Incharge yet.", type: "error" })}
                                >
                                  Syllabus Not Available <AlertCircle size={18} />
                                </button>
                            )}
                          </div>
                      )}
                    </div>

                </div>
                </div>
              );
            })}

            {/* EMPTY STATE */}
            {currentSubjects.length === 0 && (
                <div style={{ gridColumn: '1 / -1', padding: '80px 20px', textAlign: 'center', background: '#ffffff', borderRadius: '16px', border: '2px dashed #cbd5e1' }}>
                  <div style={{ width: '80px', height: '80px', background: '#f1f5f9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px auto' }}>
                    <Book size={40} color="#94a3b8" />
                  </div>
                  <h4 style={{ margin: '0 0 8px 0', color: '#0f172a', fontSize: '1.4rem', fontWeight: '800' }}>No Subjects Allocated</h4>
                  <p style={{ margin: 0, color: '#64748b', fontSize: '1.05rem', maxWidth: '400px', marginInline: 'auto' }}>Your Head of Department hasn't assigned any subjects to you yet. Please check back later.</p>
                </div>
            )}
            </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default FacultySubjects;