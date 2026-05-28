import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { 
    Calendar, Clock, MapPin, BookOpen, 
    Users, AlertCircle, Loader2, CheckCircle2, LayoutGrid, List
} from "lucide-react";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const FacultyTimeTable = () => {
    const { token } = useAuth();
    
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [timetable, setTimetable] = useState([]);
    
    const [viewMode, setViewMode] = useState("daily");
    
    const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const currentDayName = daysOfWeek[new Date().getDay()];
    const [selectedDay, setSelectedDay] = useState(currentDayName === "Sunday" ? "Monday" : currentDayName);

    //   SMART TIMING MAPPER: Supports both "P1" and "1" formats cleanly
    const getPeriodInfo = (periodId) => {
        const strId = String(periodId).replace("P", ""); // Convert "P1" to "1"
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

    const getTimings = (periodId) => {
        const info = getPeriodInfo(periodId);
        return info.start === "TBA" ? `Period ${periodId}` : `${info.start} - ${info.end}`;
    };

    const periodKeys = ["P1", "P2", "P3", "LUNCH", "P4", "P5", "P6"];

    //   THE ULTIMATE FIX: Fetch assignments & master timetable separately and merge them via Subject ID
    const fetchTimetable = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const headers = { Authorization: `Bearer ${token}` };

            // Fetching Master Schedule (All Departments) and Faculty's specific Assignments
            // Ensure you are using the correct endpoints from your backend
            const [assignmentsRes, masterTimetableRes] = await Promise.all([
                axios.get("http://127.0.0.1:5000/api/academic/my-assignments", { headers }),
                axios.get("http://127.0.0.1:5000/api/incharge/timetable", { headers }) // Adjust to your actual master timetable route if different
            ]);

            const assignments = assignmentsRes.data || [];
            const masterTimetable = masterTimetableRes.data || [];

            const mySlots = [];

            // Merging Logic: Match Master Timetable Subject ID with Assigned Subject ID
            masterTimetable.forEach(slot => {
                if (!slot.subjectId || slot.subjectId === "GAP") return;

                // Safely handle department/branch naming from backend
                const slotBranch = slot.branch || slot.department;

                const match = assignments.find(a => 
                    a.subject && 
                    (String(a.subject._id) === String(slot.subjectId) || String(a.subject) === String(slot.subjectId)) &&
                    String(a.semester) === String(slot.semester) &&
                    String(a.branch).toLowerCase() === String(slotBranch).toLowerCase()
                );

                if (match) {
                    mySlots.push({
                        _id: slot.id || slot._id || Math.random().toString(),
                        day: slot.day,
                        periodId: slot.periodId,
                        department: slotBranch,
                        semester: slot.semester,
                        roomNumber: slot.roomNumber || "TBA",
                        type: slot.type || 'Theory',
                        subject: {
                            subjectName: match.subject?.subjectName || "Unknown Subject",
                            subjectCode: match.subject?.subjectCode || "N/A",
                        },
                        assignmentStatus: match.status // Accepted / Pending
                    });
                }
            });

            setTimetable(mySlots);
        } catch (err) {
            console.error("Error fetching timetable:", err);
            setError("Failed to load your timetable. Please try again.");
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (token) fetchTimetable();
    }, [token, fetchTimetable]);

    //   REAL-TIME LIVE LOGIC
    const isLive = (day, periodId) => {
        const now = new Date();
        const todayStr = daysOfWeek[now.getDay()];
        if (todayStr !== day) return false;

        const periodInfo = getPeriodInfo(periodId);
        if(periodInfo.start === "TBA") return false;

        const currentTime = now.getHours() * 60 + now.getMinutes();
        
        const parseTime = (tStr) => {
            const [time, modifier] = tStr.split(' ');
            let [hours, minutes] = time.split(':');
            hours = parseInt(hours, 10);
            if (hours === 12) hours = 0;
            if (modifier === 'PM') hours += 12;
            return hours * 60 + parseInt(minutes, 10);
        };

        const startMins = parseTime(periodInfo.start);
        const endMins = parseTime(periodInfo.end);

        return currentTime >= startMins && currentTime <= endMins;
    };

    const filteredClasses = timetable
        .filter(cls => cls.day === selectedDay)
        .sort((a, b) => {
            const aLive = isLive(a.day, a.periodId);
            const bLive = isLive(b.day, b.periodId);
            if (aLive && !bLive) return -1;
            if (!aLive && bLive) return 1;
            const aNum = parseInt(String(a.periodId).replace("P", "")) || 0;
            const bNum = parseInt(String(b.periodId).replace("P", "")) || 0;
            return aNum - bNum;
        });

    const getClassColor = (type) => {
        const lowerType = (type || "").toLowerCase();
        if (lowerType === "lab" || lowerType.includes("practical")) return { bg: "#fff7ed", border: "#fbbf24", text: "#d97706" }; 
        return { bg: "#e0f2fe", border: "#0ea5e9", text: "#0369a1" }; 
    };

    return (
        <DashboardLayout title="My Academic Schedule" role="faculty">
            <style>{`
                .day-btn { padding: 10px 20px; border-radius: 8px; font-weight: 700; cursor: pointer; transition: 0.2s; border: 1px solid #e2e8f0; background: white; color: #64748b; }
                .day-btn.active { background: #0284c7; color: white; border-color: #0284c7; box-shadow: 0 4px 12px rgba(2, 132, 199, 0.2); }
                @keyframes pulse { 0% { transform: scale(1); } 50% { transform: scale(1.05); } 100% { transform: scale(1); } }
                .live-pulse { width: 8px; height: 8px; background: #10b981; border-radius: 50%; display: inline-block; margin-right: 6px; box-shadow: 0 0 8px #10b981; animation: pulse 1s infinite; }
            `}</style>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                
                {/* Header Info */}
                <div style={{ background: 'white', padding: '20px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <div>
                        <h2 style={{ margin: 0, color: '#0f172a', fontSize: '1.5rem' }}>Faculty Timetable</h2>
                        <p style={{ margin: '5px 0 0 0', color: '#64748b' }}>Manage and view your assigned lecture sessions</p>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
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
                        
                        <div style={{ background: '#f0f9ff', padding: '8px 12px', borderRadius: '8px', color: '#0284c7', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <CheckCircle2 size={18} /> Verified Schedule
                        </div>
                    </div>
                </div>

                {error && (
                    <div style={{ background: '#fef2f2', color: '#dc2626', padding: '15px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <AlertCircle size={20} /> {error}
                    </div>
                )}

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '50px' }}>
                        <Loader2 size={40} className="animate-spin" color="#0284c7" style={{ margin: '0 auto' }} />
                        <p style={{ color: '#64748b', marginTop: '10px' }}>Syncing your schedule...</p>
                    </div>
                ) : viewMode === "weekly" ? (
                    
                    /* WEEKLY GRID VIEW */
                    <div style={{ overflowX: 'auto', background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center', minWidth: '900px' }}>
                            <thead>
                                <tr style={{ background: '#0f172a', color: 'white' }}>
                                    <th style={{ padding: '15px', border: '1px solid #334155', width: '100px' }}>Day / Time</th>
                                    {periodKeys.map(p => (
                                        <th key={p} style={{ padding: '10px', border: '1px solid #334155', fontSize: '0.85rem', fontWeight: '600' }}>
                                            {p === "LUNCH" ? "LUNCH BREAK" : (
                                                <>
                                                    <div style={{ color: '#94a3b8', fontSize: '0.75rem', marginBottom: '2px' }}>{p}</div>
                                                    <div>{getPeriodInfo(p).start} - {getPeriodInfo(p).end}</div>
                                                </>
                                            )}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {DAYS.map(day => (
                                    <tr key={day}>
                                        <td style={{ padding: '15px', fontWeight: 'bold', background: '#f8fafc', border: '1px solid #cbd5e1', color: '#334155' }}>{day}</td>
                                        
                                        {periodKeys.map(p => {
                                            if (p === "LUNCH") {
                                                return <td key={p} style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', color: '#94a3b8', fontSize: '0.85rem', fontWeight: 'bold', letterSpacing: '2px' }}>BREAK</td>;
                                            }

                                            const dbPeriodId = p.replace("P", ""); 
                                            const cellData = timetable.find(t => t.day === day && (t.periodId === p || String(t.periodId) === dbPeriodId));

                                            if (!cellData) {
                                                return <td key={p} style={{ padding: '10px', border: '1px solid #e2e8f0', color: '#cbd5e1' }}>-</td>;
                                            }

                                            const subjectName = cellData.subject?.subjectName || "Subject TBA";
                                            const room = cellData.roomNumber || "TBA";
                                            const colors = getClassColor(cellData.type);
                                            const audience = `${cellData.department || 'Dept'} Sem ${cellData.semester || '-'}`;

                                            return (
                                                <td key={p} style={{ padding: '10px', border: '1px solid #cbd5e1', background: colors.bg, verticalAlign: 'top', minWidth: '120px' }}>
                                                    <div style={{ fontWeight: '800', color: colors.text, fontSize: '0.9rem', marginBottom: '4px', lineHeight: '1.2' }}>{subjectName}</div>
                                                    <div style={{ fontSize: '0.75rem', color: '#475569', fontWeight: '700', marginBottom: '2px' }}>{audience}</div>
                                                    <div style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: '700', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '3px' }}>
                                                        <MapPin size={10} /> Room {room}
                                                    </div>
                                                    {cellData.assignmentStatus === 'Pending' && (
                                                        <div style={{ fontSize: '0.65rem', background: '#fee2e2', color: '#dc2626', padding: '2px', borderRadius: '4px', marginTop: '4px', fontWeight: 'bold' }}>Unaccepted</div>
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
                    
                    /* DAILY CARDS VIEW */
                    <>
                        <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '5px' }}>
                            {DAYS.map(day => (
                                <button 
                                    key={day} 
                                    className={`day-btn ${selectedDay === day ? 'active' : ''}`}
                                    onClick={() => setSelectedDay(day)}
                                >
                                    {day} {currentDayName === day && "(Today)"}
                                </button>
                            ))}
                        </div>

                        {filteredClasses.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '60px', background: 'white', borderRadius: '12px', border: '2px dashed #e2e8f0' }}>
                                <Calendar size={48} color="#cbd5e1" style={{ margin: '0 auto 15px' }} />
                                <h3 style={{ color: '#1e293b', margin: 0 }}>No Classes Assigned</h3>
                                <p style={{ color: '#64748b' }}>You don't have any lectures scheduled for {selectedDay}.</p>
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                                {filteredClasses.map((cls) => {
                                    const live = isLive(cls.day, cls.periodId);
                                    return (
                                        <div key={cls._id} style={{ 
                                            background: live ? '#ecfdf5' : 'white', 
                                            borderRadius: '12px', 
                                            padding: '20px', 
                                            border: live ? '2px solid #10b981' : '1px solid #e2e8f0',
                                            boxShadow: live ? '0 4px 15px rgba(16, 185, 129, 0.15)' : '0 4px 6px -1px rgba(0,0,0,0.05)',
                                            position: 'relative',
                                            overflow: 'hidden',
                                            transition: '0.2s'
                                        }}>
                                            {live && (
                                                <div style={{ position: 'absolute', top: 0, right: 0, background: '#10b981', color: 'white', padding: '4px 12px', fontSize: '0.75rem', fontWeight: 'bold', borderBottomLeftRadius: '10px' }}>
                                                    <span className="live-pulse"></span> LIVE NOW
                                                </div>
                                            )}

                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: live ? '#059669' : '#0284c7', fontWeight: '800', marginBottom: '15px' }}>
                                                <Clock size={18} /> {getTimings(cls.periodId)}
                                            </div>

                                            <div style={{ marginBottom: '18px' }}>
                                                <h3 style={{ margin: '0 0 5px 0', color: '#0f172a', display: 'flex', alignItems: 'flex-start', gap: '8px', lineHeight: '1.3' }}>
                                                    <BookOpen size={20} color={live ? "#10b981" : "#0284c7"} style={{ marginTop: '3px' }} /> 
                                                    {cls.subject?.subjectName || "Subject TBA"}
                                                </h3>
                                                <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                                                    <span style={{ fontSize: '0.85rem', color: '#64748b', background: live ? '#d1fae5' : '#f1f5f9', padding: '2px 8px', borderRadius: '4px', fontWeight: '600' }}>
                                                        Code: {cls.subject?.subjectCode || "N/A"} • {cls.type || 'Theory'}
                                                    </span>
                                                    {cls.assignmentStatus === 'Pending' && (
                                                        <span style={{ fontSize: '0.85rem', color: '#dc2626', background: '#fee2e2', padding: '2px 8px', borderRadius: '4px', fontWeight: '600' }}>
                                                            Unaccepted
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', paddingTop: '15px', borderTop: `1px solid ${live ? '#a7f3d0' : '#f1f5f9'}` }}>
                                                <div>
                                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase' }}>Audience</div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#334155', fontWeight: '700' }}>
                                                        <Users size={14} /> {cls.department || 'Dept'} • Sem {cls.semester || '-'}
                                                    </div>
                                                </div>
                                                <div style={{ textAlign: 'right' }}>
                                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 'bold', textTransform: 'uppercase' }}>Location</div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', justifyContent: 'flex-end', color: '#0f172a', fontWeight: '700' }}>
                                                        <MapPin size={14} color="#ef4444" /> Room {cls.roomNumber || "TBA"}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </>
                )}
            </div>
        </DashboardLayout>
    );
};

export default FacultyTimeTable;