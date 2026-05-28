import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { 
    Clock, MapPin, User, CalendarDays, CalendarSync, 
    Coffee, AlertCircle, Loader, Briefcase, LayoutGrid, List, X, BookOpen
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

//  SMART TIME PARSER FOR SORTING AND LIVE TRACKING
const parseTimeStr = (tStr) => {
    if (!tStr || tStr === "TBA") return 0;
    const [time, modifier] = tStr.split(' ');
    let [hours, minutes] = time.split(':');
    hours = parseInt(hours, 10);
    if (hours === 12) hours = 0;
    if (modifier === 'PM') hours += 12;
    return hours * 60 + parseInt(minutes, 10);
};

//  SMART TIMING MAPPER
const getPeriodInfo = (periodId) => {
    const strId = String(periodId).replace("P", ""); 
    const slots = {
        "1": { start: "10:00 AM", end: "11:00 AM" },
        "2": { start: "11:00 AM", end: "12:00 PM" },
        "3": { start: "12:00 PM", end: "01:00 PM" },
        "LUNCH": { start: "01:00 PM", end: "02:00 PM" }, // Lunch explicitly mapped
        "4": { start: "02:00 PM", end: "03:00 PM" },
        "5": { start: "03:00 PM", end: "04:00 PM" },
        "6": { start: "03:00 PM", end: "04:00 PM" },
        "7": { start: "04:00 PM", end: "05:00 PM" },
    };
    return slots[strId] || slots[periodId] || { start: "TBA", end: "TBA" };
};

const isClassLive = (day, periodId) => {
    const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const now = new Date();
    const todayStr = daysOfWeek[now.getDay()];
    if (todayStr !== day) return false;

    const periodInfo = getPeriodInfo(periodId);
    if(periodInfo.start === "TBA") return false;

    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const startMins = parseTimeStr(periodInfo.start);
    const endMins = parseTimeStr(periodInfo.end);

    return currentTime >= startMins && currentTime <= endMins;
};

const TimeTable = () => {
    const { token, user } = useAuth();
    
    const [fullTimetable, setFullTimetable] = useState([]);
    const [periodKeys, setPeriodKeys] = useState([]); //  Dynamic Period Headers
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [viewMode, setViewMode] = useState("daily"); 

    const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const currentDayName = daysOfWeek[new Date().getDay()];
    const [selectedDay, setSelectedDay] = useState(currentDayName === "Sunday" ? "Monday" : currentDayName);

    // Modal state for weekly class click
    const [selectedClassDetails, setSelectedClassDetails] = useState(null);

    //  FETCH DYNAMIC DATA
    const fetchTimetable = useCallback(async () => {
        if (!token || !user) return;
        setLoading(true);
        setError("");
        
        try {
            const branch = user.branch || user.department;
            const semester = user.semester;

            if (!branch || !semester) {
                setError("Your profile is missing branch or semester information.");
                setLoading(false);
                return;
            }

            const headers = { Authorization: `Bearer ${token}` };

            const [timetableRes, syllabusRes] = await Promise.all([
                axios.get(`http://127.0.0.1:5000/api/academic/timetable/student`, { headers }),
                axios.get(`http://127.0.0.1:5000/api/academic/student-syllabus?branch=${branch}&semester=${semester}`, { headers }).catch(() => ({ data: [] }))
            ]);
            
            let rawTimetable = timetableRes.data || [];
            const syllabusAssignments = syllabusRes.data || [];
            
            // Filter classes meant for this student's Branch and Semester
            rawTimetable = rawTimetable.filter(c => c.department === branch && String(c.semester) === String(semester));
            
            const enrichedData = rawTimetable.map(slot => {
                if (!slot.subject || slot.subject === "GAP") return slot;

                const assignment = syllabusAssignments.find(alloc => 
                    alloc.subject && (
                        String(alloc.subject._id) === String(slot.subject._id || slot.subject) ||
                        alloc.subject.subjectCode === slot.subject.subjectCode
                    )
                );

                if (assignment && assignment.faculty) {
                    return { ...slot, faculty: assignment.faculty };
                }
                return slot;
            });

            //  EXTRACT DYNAMIC PERIODS FROM DATABASE DATA
            const uniquePeriods = [...new Set(enrichedData.map(item => String(item.periodId).replace("P", "")))];
            
            // Sort Periods by actual Time
            uniquePeriods.sort((a, b) => {
                return parseTimeStr(getPeriodInfo(a).start) - parseTimeStr(getPeriodInfo(b).start);
            });

            setPeriodKeys(uniquePeriods);
            setFullTimetable(enrichedData);

        } catch (err) {
            console.error("Failed to load timetable:", err);
            setError("Unable to load the timetable. Please try again later.");
        } finally {
            setLoading(false);
        }
    }, [token, user]);

    useEffect(() => {
        fetchTimetable();
    }, [fetchTimetable]);

    //  PROCESSING DAILY VIEW
    let activeClasses = fullTimetable.filter(cls => cls.day === selectedDay);
    
    // Sort logic: LIVE class at top, then chronologically by actual Time
    activeClasses.sort((a, b) => {
        const aLive = isClassLive(a.day, a.periodId);
        const bLive = isClassLive(b.day, b.periodId);
        if (aLive && !bLive) return -1;
        if (!aLive && bLive) return 1;
        
        return parseTimeStr(getPeriodInfo(a.periodId).start) - parseTimeStr(getPeriodInfo(b.periodId).start);
    });

    const isToday = selectedDay === currentDayName;
    const isSunday = selectedDay === "Sunday";

    const getClassColor = (type) => {
        const lowerType = (type || "").toLowerCase();
        if (lowerType === "break") return { bg: "#f8fafc", border: "#94a3b8", text: "#475569" }; 
        if (lowerType === "other" || lowerType.includes("library")) return { bg: "#f0fdf4", border: "#4ade80", text: "#16a34a" }; 
        if (lowerType === "lab" || lowerType.includes("practical")) return { bg: "#fff7ed", border: "#fbbf24", text: "#d97706" }; 
        return { bg: "#e0f2fe", border: "#0ea5e9", text: "#0369a1" }; 
    };

    return (
        <DashboardLayout title="Class Time Table" role="student">
            
            <style>{`
                @keyframes pulse { 0% { transform: scale(1); } 50% { transform: scale(1.05); } 100% { transform: scale(1); } }
                .live-pulse { width: 8px; height: 8px; background: #10b981; border-radius: 50%; display: inline-block; margin-right: 6px; box-shadow: 0 0 8px #10b981; animation: pulse 1s infinite; }
                .weekly-cell:hover { transform: scale(1.02); box-shadow: 0 4px 12px rgba(0,0,0,0.1); z-index: 10; }
            `}</style>

            <div className="card" style={{ background: 'white', borderRadius: '12px', padding: '25px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                
                {/* Header Section */}
                <div className="card-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '15px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                    <h4 style={{ margin: 0, color: '#1e293b', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        Schedule 
                        <span style={{ fontSize: '0.85rem', color: '#0284c7', background: '#e0f2fe', padding: '4px 10px', borderRadius: '20px', fontWeight: '600' }}>
                            {user?.branch || user?.department || 'N/A'} • Sem {user?.semester || 'N/A'}
                        </span>
                    </h4>
                    
                    <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', background: '#f1f5f9', borderRadius: '8px', padding: '4px' }}>
                            <button 
                                onClick={() => setViewMode("daily")} 
                                style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '6px', border: 'none', background: viewMode === "daily" ? 'white' : 'transparent', color: viewMode === "daily" ? '#0284c7' : '#64748b', fontWeight: 'bold', cursor: 'pointer', boxShadow: viewMode === "daily" ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', transition: '0.2s' }}
                            >
                                <List size={16}/> Daily
                            </button>
                            <button 
                                onClick={() => setViewMode("weekly")} 
                                style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '6px', border: 'none', background: viewMode === "weekly" ? 'white' : 'transparent', color: viewMode === "weekly" ? '#0284c7' : '#64748b', fontWeight: 'bold', cursor: 'pointer', boxShadow: viewMode === "weekly" ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', transition: '0.2s' }}
                            >
                                <LayoutGrid size={16}/> Weekly
                            </button>
                        </div>

                        {viewMode === "daily" && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#f8fafc', padding: '6px 12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                <CalendarDays size={18} color="#64748b" />
                                <select 
                                    value={selectedDay} 
                                    onChange={(e) => setSelectedDay(e.target.value)}
                                    style={{ border: 'none', background: 'transparent', outline: 'none', color: '#0284c7', fontWeight: '700', cursor: 'pointer', fontSize: '0.95rem' }}
                                >
                                    {daysOfWeek.map((day, i) => (
                                        <option key={i} value={day}>
                                            {day} {day === currentDayName ? "(Today)" : ""} {day === "Sunday" ? "(Holiday)" : ""}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>
                </div>

                {error && (
                    <div style={{ marginBottom: '20px', padding: '12px', background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '8px', color: '#dc2626', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}>
                        <AlertCircle size={18} /> {error}
                    </div>
                )}
                
                {loading ? (
                    <div style={{ padding: '60px 20px', textAlign: 'center', color: '#64748b', background: '#f8fafc', borderRadius: '10px' }}>
                        <Loader size={40} style={{ animation: 'spin 2s linear infinite', margin: '0 auto 10px auto', display: 'block', color: '#0284c7' }} />
                        Fetching your schedule...
                    </div>
                ) : viewMode === "weekly" ? (
                    
                    /* ========================================== */
                    /*  WEEKLY GRID VIEW WITH CLICK MODAL       */
                    /* ========================================== */
                    <div style={{ overflowX: 'auto', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', position: 'relative' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center', minWidth: '1000px' }}>
                            <thead>
                                <tr style={{ background: '#0f172a', color: 'white' }}>
                                    <th style={{ padding: '15px', border: '1px solid #334155', width: '110px', position: 'sticky', left: 0, zIndex: 2, background: '#0f172a' }}>Day / Time</th>
                                    {periodKeys.map(p => {
                                        const tInfo = getPeriodInfo(p);
                                        return (
                                            <th key={p} style={{ padding: '10px', border: '1px solid #334155', fontSize: '0.85rem', fontWeight: '600', minWidth: '130px' }}>
                                                {p === "LUNCH" ? "LUNCH BREAK" : (
                                                    <>
                                                        <div style={{ color: '#94a3b8', fontSize: '0.75rem', marginBottom: '2px' }}>Period {p}</div>
                                                        <div style={{ whiteSpace: 'nowrap' }}>{tInfo.start} - {tInfo.end}</div>
                                                    </>
                                                )}
                                            </th>
                                        )
                                    })}
                                </tr>
                            </thead>
                            <tbody>
                                {daysOfWeek.filter(d => d !== "Sunday").map(day => (
                                    <tr key={day}>
                                        <td style={{ padding: '15px', fontWeight: 'bold', background: '#f8fafc', border: '1px solid #cbd5e1', color: '#334155', position: 'sticky', left: 0, zIndex: 1 }}>{day}</td>
                                        
                                        {periodKeys.map(p => {
                                            const cellData = fullTimetable.find(t => t.day === day && (String(t.periodId) === p || String(t.periodId) === `P${p}`));

                                            if (!cellData) {
                                                return <td key={p} style={{ padding: '10px', border: '1px solid #e2e8f0', color: '#cbd5e1' }}>-</td>;
                                            }

                                            if (cellData.type === "Break" || cellData.periodId === "LUNCH") {
                                                return <td key={p} style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', color: '#94a3b8', fontSize: '0.85rem', fontWeight: 'bold', letterSpacing: '2px' }}>BREAK</td>;
                                            }

                                            const isLibrary = cellData.type === "Other" || !cellData.subject;
                                            const subjectName = isLibrary ? "Library" : (cellData.subject?.acronym || cellData.subject?.subjectName || cellData.subjectName || "Unknown");
                                            const room = isLibrary ? "Library" : (cellData.roomNumber || "TBA");
                                            const colors = getClassColor(cellData.type);
                                            const facultyName = cellData.faculty?.name ? cellData.faculty.name.split(" ")[0] : "TBA";

                                            return (
                                                <td 
                                                    key={p} 
                                                    onClick={() => !isLibrary && setSelectedClassDetails(cellData)} 
                                                    className={!isLibrary ? "weekly-cell" : ""}
                                                    style={{ 
                                                        padding: '10px', border: '1px solid #cbd5e1', background: colors.bg, 
                                                        verticalAlign: 'top', minWidth: '130px', 
                                                        cursor: isLibrary ? 'default' : 'pointer', transition: '0.2s' 
                                                    }}
                                                >
                                                    <div style={{ fontWeight: '800', color: colors.text, fontSize: '0.9rem', marginBottom: '6px' }}>{subjectName}</div>
                                                    <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '600', display: 'flex', justifyContent: 'center', gap: '5px', alignItems: 'center' }}>
                                                        <MapPin size={10}/> Room: {room}
                                                    </div>
                                                    {!isLibrary && (
                                                        <div style={{ fontSize: '0.7rem', color: colors.text, opacity: 0.85, marginTop: '6px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                                                            <User size={10} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '2px' }}/>
                                                            {facultyName}
                                                        </div>
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    
                    /* ========================================== */
                    /*  DAILY VIEW                              */
                    /* ========================================== */
                    <div style={{ border: isToday && !isSunday ? '2px solid #86efac' : '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', transition: '0.3s' }}>
                        
                        <div style={{ background: isToday && !isSunday ? '#dcfce7' : '#f8fafc', padding: '12px 20px', fontWeight: '800', color: isToday && !isSunday ? '#16a34a' : '#334155', borderBottom: isToday && !isSunday ? '1px solid #bbf7d0' : '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <CalendarSync size={20} /> {selectedDay}'s Routine
                            </span>
                            {isToday && !isSunday && (
                                <span style={{ background: '#16a34a', color: 'white', padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                    Today's Classes
                                </span>
                            )}
                        </div>
                        
                        {isSunday ? (
                            <div style={{ padding: '50px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px', background: '#f8fafc', textAlign: 'center' }}>
                                <div style={{ background: '#e0f2fe', color: '#0284c7', padding: '20px', borderRadius: '50%' }}>
                                    <Coffee size={40} />
                                </div>
                                <div>
                                    <h3 style={{ margin: '0 0 10px 0', color: '#1e293b' }}>It's Sunday!</h3>
                                    <p style={{ margin: 0, color: '#64748b', fontSize: '0.95rem' }}>Enjoy your day off. No classes scheduled for today.</p>
                                </div>
                            </div>
                        ) : activeClasses.length === 0 ? (
                            <div style={{ padding: '50px 20px', textAlign: 'center', background: '#ffffff' }}>
                                <h4 style={{ color: '#475569', margin: '0 0 5px 0' }}>No classes scheduled</h4>
                                <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: 0 }}>There are no classes generated for {selectedDay} yet.</p>
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '15px', padding: '20px', background: 'white' }}>
                                {activeClasses.map((cls, cIdx) => {
                                    
                                    if (cls.type === "Break" || cls.periodId === "LUNCH") {
                                        const tInfo = getPeriodInfo("LUNCH");
                                        return (
                                            <div key={cls._id || "lunch"} style={{ gridColumn: '1 / -1', background: '#f8fafc', padding: '15px', borderRadius: '10px', border: '1px dashed #cbd5e1', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '15px', color: '#475569' }}>
                                                <Coffee size={24} color="#64748b" />
                                                <div>
                                                    <h4 style={{ margin: 0, fontSize: '1.1rem', letterSpacing: '2px', fontWeight: '800' }}>LUNCH BREAK</h4>
                                                    <div style={{ fontSize: '0.85rem', fontWeight: '600', color: '#94a3b8' }}>{tInfo.start} - {tInfo.end}</div>
                                                </div>
                                            </div>
                                        );
                                    }

                                    const isLibrary = cls.type === "Other" || !cls.subject;
                                    const subjectName = isLibrary ? "Library / Self Study" : (cls.subject?.subjectName || cls.subjectName || "Unknown Subject");
                                    const classType = cls.type || "Theory";
                                    
                                    const tInfo = getPeriodInfo(cls.periodId);
                                    const liveNow = isClassLive(cls.day, cls.periodId);

                                    const facultyName = cls.faculty?.name || "Pending Assignment";
                                    const facultyDept = cls.faculty?.department || "";
                                    
                                    const colors = getClassColor(classType);

                                    return (
                                        <div key={cls._id || cIdx} style={{ 
                                            background: liveNow ? '#ecfdf5' : colors.bg, 
                                            padding: '18px', 
                                            borderRadius: '10px', 
                                            borderLeft: `5px solid ${liveNow ? '#10b981' : colors.border}`,
                                            border: liveNow ? '2px solid #10b981' : 'none',
                                            position: 'relative',
                                            boxShadow: liveNow ? '0 4px 12px rgba(16,185,129,0.2)' : 'none'
                                        }}>
                                            {liveNow && (
                                                <div style={{ position: 'absolute', top: 0, right: 0, background: '#10b981', color: 'white', padding: '4px 12px', fontSize: '0.75rem', fontWeight: 'bold', borderBottomLeftRadius: '10px' }}>
                                                    <span className="live-pulse"></span> LIVE NOW
                                                </div>
                                            )}

                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                                                <h4 style={{ margin: 0, color: liveNow ? '#059669' : colors.text, fontSize: '1.05rem', fontWeight: '800', lineHeight: '1.3' }}>{subjectName}</h4>
                                                {!liveNow && (
                                                    <span style={{ fontSize: '0.75rem', padding: '3px 10px', borderRadius: '12px', background: 'rgba(255,255,255,0.8)', color: colors.text, border: `1px solid ${colors.border}`, fontWeight: '700', whiteSpace: 'nowrap', marginLeft: '10px' }}>
                                                        {classType}
                                                    </span>
                                                )}
                                            </div>
                                            
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: liveNow ? '#059669' : '#475569', marginBottom: '10px', fontWeight: '800' }}>
                                                <Clock size={16} /> {tInfo.start} - {tInfo.end}
                                            </div>
                                            
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem', color: '#64748b', fontWeight: '500' }}>
                                                <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#334155', fontWeight: '700' }}>
                                                    <MapPin size={16} color={isLibrary ? "#16a34a" : "#ef4444"}/> 
                                                    {isLibrary ? "Library Room" : `Room ${cls.roomNumber || "TBA"}`}
                                                </span>

                                                {!isLibrary && (
                                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', background: liveNow ? 'white' : 'rgba(255,255,255,0.6)', padding: '8px', borderRadius: '6px', border: '1px solid rgba(0,0,0,0.05)' }}>
                                                        <User size={16} color="#475569" style={{ marginTop: '2px' }}/>
                                                        <div>
                                                            <div style={{ color: cls.faculty ? '#334155' : '#dc2626', fontWeight: '700' }}>{facultyName}</div>
                                                            {facultyDept && (
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', color: '#94a3b8', marginTop: '2px' }}>
                                                                    <Briefcase size={12}/> {facultyDept} Dept
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/*  MODAL: Click on Weekly Table Cell */}
            {selectedClassDetails && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px' }}>
                    <div style={{ background: 'white', width: '100%', maxWidth: '400px', borderRadius: '12px', overflow: 'hidden', animation: 'fadeIn 0.2s ease-out' }}>
                        <div style={{ background: '#f8fafc', padding: '20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <BookOpen size={20} color="#0284c7"/> Class Details
                            </h3>
                            <button onClick={() => setSelectedClassDetails(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}>
                                <X size={20} color="#64748b"/>
                            </button>
                        </div>
                        
                        <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div>
                                <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Subject Name</label>
                                <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#1e293b', marginTop: '4px' }}>
                                    {selectedClassDetails.subject?.subjectName || "Subject TBA"}
                                </div>
                                <div style={{ display: 'inline-block', marginTop: '6px', fontSize: '0.75rem', background: '#f1f5f9', color: '#475569', padding: '2px 8px', borderRadius: '4px', fontWeight: '600' }}>
                                    Code: {selectedClassDetails.subject?.subjectCode || "N/A"} • {selectedClassDetails.type || "Theory"}
                                </div>
                            </div>
                            
                            <hr style={{ border: 'none', borderTop: '1px dashed #e2e8f0', margin: '5px 0' }}/>

                            <div style={{ display: 'flex', gap: '15px' }}>
                                <div style={{ flex: 1 }}>
                                    <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Day & Time</label>
                                    <div style={{ fontSize: '0.9rem', fontWeight: '700', color: '#0f172a', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <CalendarDays size={14} color="#0284c7"/> {selectedClassDetails.day}
                                    </div>
                                    <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '4px' }}>
                                        {getPeriodInfo(selectedClassDetails.periodId).start} - {getPeriodInfo(selectedClassDetails.periodId).end}
                                    </div>
                                </div>
                                <div style={{ flex: 1 }}>
                                    <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Location</label>
                                    <div style={{ fontSize: '0.9rem', fontWeight: '700', color: '#0f172a', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <MapPin size={14} color="#ef4444"/> Room {selectedClassDetails.roomNumber || "TBA"}
                                    </div>
                                </div>
                            </div>

                            <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0', marginTop: '5px' }}>
                                <label style={{ fontSize: '0.75rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px', display: 'block' }}>Assigned Faculty</label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div style={{ background: '#e0f2fe', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', color: '#0284c7', fontWeight: 'bold' }}>
                                        {selectedClassDetails.faculty?.name ? selectedClassDetails.faculty.name.charAt(0) : <User size={18}/>}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: '700', color: selectedClassDetails.faculty ? '#1e293b' : '#dc2626', fontSize: '0.95rem' }}>
                                            {selectedClassDetails.faculty?.name || "Pending Assignment"}
                                        </div>
                                        {selectedClassDetails.faculty?.department && (
                                            <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px', fontWeight: '600' }}>
                                                {selectedClassDetails.faculty.department} Department
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <button onClick={() => setSelectedClassDetails(null)} style={{ background: '#0f172a', color: 'white', padding: '12px', border: 'none', borderRadius: '8px', width: '100%', fontWeight: 'bold', fontSize: '0.9rem', cursor: 'pointer', marginTop: '5px' }}>
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default TimeTable;