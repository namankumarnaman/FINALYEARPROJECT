import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { Clock, Calendar, AlertTriangle, X, BookKey, UserX, Coffee, CheckCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const DepartmentTimeTable = () => {
    const { token, user } = useAuth();
    const [schedule, setSchedule] = useState([]);
    const [clashAlerts, setClashAlerts] = useState([]); 
    const [selectedSem, setSelectedSem] = useState("1");
    const [loading, setLoading] = useState(true);
    
    const [showClashModal, setShowClashModal] = useState(false);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [clashReason, setClashReason] = useState("");

    const hodDept = user?.department === 'CECA' ? 'CECA' : user?.department || 'CE';
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    // 1. LUNCH mapping and fixed times
    const periodTimings = {
        "P1": "10:00 AM - 11:00 AM",
        "P2": "11:00 AM - 12:00 PM",
        "P3": "12:00 PM - 01:00 PM",
        "LUNCH": "01:00 PM - 02:00 PM", 
        "P4": "02:00 PM - 03:00 PM",
        "P5": "03:00 PM - 04:00 PM",
        "P6": "04:00 PM - 05:00 PM",
        "P7": "04:00 PM - 05:00 PM",
        "P8": "05:00 PM - 06:00 PM",
        "1": "10:00 AM - 11:00 AM",
        "2": "11:00 AM - 12:00 PM",
        "3": "12:00 PM - 01:00 PM",
        "4": "01:00 PM - 02:00 PM",
        "5": "02:00 PM - 03:00 PM"
    };

    // 2. Sorting Order Dictionary for Ascending Order
    const periodOrder = {
        "P1": 1, "1": 1,
        "P2": 2, "2": 2,
        "P3": 3, "3": 3,
        "LUNCH": 3.5, 
        "P4": 4, "4": 4,
        "P5": 5, "5": 5,
        "P6": 6, "6": 6,
        "P7": 7, "7": 7,
        "P8": 8, "8": 8
    };

    const fetchTimeTableAndClashes = useCallback(async () => {
        if (!token) return;
        setLoading(true);
        try {
            const headers = { Authorization: `Bearer ${token}` };

            // Fetch Timetable & Faculty Assignments
            const [scheduleRes, assignRes] = await Promise.all([
                axios.get(`http://127.0.0.1:5000/api/academic/timetable?branch=${hodDept}&semester=${selectedSem}`, { headers }),
                axios.get(`http://127.0.0.1:5000/api/academic/department-assignments?branch=${hodDept}`, { headers })
            ]);

            const rawSchedule = scheduleRes.data;
            const allocations = assignRes.data;

            // Enrich Timetable with assigned faculty
            const enrichedSchedule = rawSchedule.map(slot => {
                if (!slot.subject || slot.subjectId === "GAP" || slot.type === "Break") {
                    return slot;
                }

                const assignment = allocations.find(a => 
                    String(a.semester) === String(slot.semester || selectedSem) && 
                    (a.subject?._id === slot.subject?._id || a.subject?.subjectCode === slot.subject?.subjectCode)
                );

                if (assignment) {
                    return { ...slot, faculty: assignment.faculty, assignmentStatus: assignment.status };
                }
                return slot;
            });

            setSchedule(enrichedSchedule);

            //   FETCH ALL CLASHES FOR THIS DEPT (Removed status=Pending to show history)
            try {
                const clashRes = await axios.get(`http://127.0.0.1:5000/api/academic/timetable/clashes?branch=${hodDept}`, { headers });
                // Sort to show latest first
                const sortedClashes = (clashRes.data || []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                setClashAlerts(sortedClashes);
            } catch (clashErr) {
                console.log("No clash data found.");
            }

        } catch (err) {
            console.error("Error fetching timetable:", err);
        } finally {
            setLoading(false);
        }
    }, [token, selectedSem, hodDept]);

    useEffect(() => {
        fetchTimeTableAndClashes();
    }, [fetchTimeTableAndClashes]);

    const handleReportClash = async () => {
        if (!clashReason) return alert("Please enter a reason.");
        try {
            await axios.post("http://127.0.0.1:5000/api/academic/timetable/clash", {
                timeTableId: selectedSlot._id,
                reason: clashReason
            }, { headers: { Authorization: `Bearer ${token}` } });
            
            alert("Clash reported successfully! Academic Incharge has been notified.");
            setShowClashModal(false);
            setClashReason("");
            
            // Immediately re-fetch to show the newly reported clash in the UI
            fetchTimeTableAndClashes();
        } catch (err) {
            alert(err.response?.data?.message || "Error reporting clash.");
        }
    };

    return (
        <DashboardLayout title={`Timetable: ${hodDept} Department`} role="hod">
            
            {/*   NEW: DETAILED CLASH REPORTS & STATUS SECTION */}
            {clashAlerts.length > 0 && (
                <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', padding: '20px', marginBottom: '25px', border: '1px solid #e2e8f0' }}>
                    <h3 style={{ margin: '0 0 15px 0', display: 'flex', alignItems: 'center', gap: '8px', color: '#0f172a', fontSize: '1.2rem' }}>
                        <AlertTriangle color="#ef4444" /> My Clash Reports & Status
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '15px', maxHeight: '300px', overflowY: 'auto', paddingRight: '10px' }}>
                        {clashAlerts.map(clash => (
                            <div key={clash._id} style={{ borderLeft: `4px solid ${clash.status === 'Resolved' ? '#16a34a' : '#ef4444'}`, background: '#f8fafc', padding: '15px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                                    <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        <Calendar size={12}/> {new Date(clash.createdAt).toLocaleDateString()}
                                    </span>
                                    <span style={{ 
                                        fontSize: '0.75rem', fontWeight: 'bold', padding: '4px 10px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '4px',
                                        background: clash.status === 'Resolved' ? '#dcfce7' : '#fef2f2', 
                                        color: clash.status === 'Resolved' ? '#16a34a' : '#ef4444' 
                                    }}>
                                        {clash.status === 'Resolved' ? <CheckCircle size={12}/> : <Clock size={12}/>}
                                        {clash.status || 'Pending'}
                                    </span>
                                </div>
                                <p style={{ margin: 0, fontSize: '0.9rem', color: '#334155', lineHeight: '1.4' }}>
                                    <strong>Reason:</strong> {clash.reason}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ background: 'var(--primary)', color: 'white', padding: '10px', borderRadius: '10px' }}>
                        <Calendar size={24} />
                    </div>
                    <div>
                        <h3 style={{ margin: 0 }}>Class Schedule</h3>
                        <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>Semester-wise academic planning for {hodDept}</p>
                    </div>
                </div>

                <div style={{ display: 'flex', background: '#f1f5f9', padding: '5px', borderRadius: '12px', gap: '5px', overflowX: 'auto', maxWidth: '100%' }}>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                        <button 
                            key={sem}
                            onClick={() => setSelectedSem(sem.toString())}
                            style={{ 
                                padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem',
                                background: selectedSem === sem.toString() ? 'white' : 'transparent',
                                color: selectedSem === sem.toString() ? 'var(--primary)' : '#64748b',
                                boxShadow: selectedSem === sem.toString() ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
                                transition: '0.2s', minWidth: '80px'
                            }}
                        >
                            Sem {sem}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <p style={{ textAlign: 'center', padding: '50px', color: '#64748b', fontWeight: 'bold' }}>Loading Dynamic Schedule...</p>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {days.map(day => {
                        // 3. Fetching and SORTING slots in Ascending Order
                        const daySlots = schedule
                            .filter(s => s.day === day)
                            .sort((a, b) => (periodOrder[a.periodId] || 99) - (periodOrder[b.periodId] || 99));

                        return (
                            <div key={day} className="card" style={{ padding: '0', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                                <div style={{ background: '#f8fafc', padding: '12px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <h5 style={{ margin: 0, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '1px' }}>{day}</h5>
                                    <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 'bold' }}>{daySlots.length} Slots</span>
                                </div>
                                
                                <div style={{ padding: '15px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '15px' }}>
                                    {daySlots.length === 0 ? (
                                        <p style={{ color: '#94a3b8', fontSize: '0.85rem', fontStyle: 'italic', margin: '10px' }}>No classes scheduled for this day.</p>
                                    ) : (
                                        daySlots.map(slot => {
                                            const isLunch = slot.periodId === "LUNCH" || slot.type === "Break";
                                            const isGapPeriod = !isLunch && (!slot.subject || slot.subjectId === "GAP");
                                            
                                            const mappedTime = periodTimings[slot.periodId] || `Period ${slot.periodId}`;
                                            const subjectName = isLunch ? "LUNCH BREAK" : (isGapPeriod ? "Library / Self Study" : slot.subject?.subjectName || slot.subjectName);
                                            const subjectCode = isGapPeriod || isLunch ? "GAP" : slot.subject?.subjectCode;
                                            const roomNumber = slot.roomNumber || (isGapPeriod ? "Library" : "TBA");

                                            // Different UI specifically for LUNCH
                                            if (isLunch) {
                                                return (
                                                    <div key={slot._id || slot.id} style={{ border: '1px solid #fde68a', borderRadius: '10px', padding: '15px', background: '#fffbeb', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
                                                        <Coffee size={24} color="#d97706" style={{ marginBottom: '8px' }}/>
                                                        <h4 style={{ margin: '0 0 5px 0', color: '#b45309', fontSize: '1rem', letterSpacing: '1px' }}>LUNCH BREAK</h4>
                                                        <span style={{ background: '#fef3c7', color: '#92400e', padding: '4px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: '800' }}>
                                                            <Clock size={10} style={{ display: 'inline', marginRight: '4px' }}/>{mappedTime}
                                                        </span>
                                                    </div>
                                                );
                                            }

                                            // UI for Theory, Lab, or Gap
                                            return (
                                                <div key={slot._id || slot.id} style={{ border: '1px solid #f1f5f9', borderRadius: '10px', padding: '15px', position: 'relative', background: isGapPeriod ? '#fafafa' : '#fff' }}>
                                                    
                                                    {/* TIME HEADER & REPORT CLASH */}
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                                        <span style={{ background: 'var(--primary-light)', color: 'var(--primary)', padding: '4px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                            <Clock size={12}/> {mappedTime}
                                                        </span>
                                                        
                                                        {!isGapPeriod && (
                                                            <button 
                                                                onClick={() => { setSelectedSlot(slot); setShowClashModal(true); }}
                                                                style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.7rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '3px' }}
                                                            >
                                                                <AlertTriangle size={12}/> Report Clash
                                                            </button>
                                                        )}
                                                    </div>

                                                    {/* SUBJECT DETAILS */}
                                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '10px' }}>
                                                        {isGapPeriod && <BookKey size={20} color="#16a34a" style={{marginTop:'2px'}} />}
                                                        <div>
                                                            <h4 style={{ margin: '0 0 2px 0', color: isGapPeriod ? '#16a34a' : 'var(--text-dark)', fontSize: '0.95rem', lineHeight: '1.3' }}>
                                                                {subjectName}
                                                            </h4>
                                                            <p style={{ margin: '0', fontSize: '0.75rem', color: '#64748b', fontWeight: '600' }}>
                                                                {isGapPeriod ? 'Self-Monitored Period' : `Code: ${subjectCode} • ${slot.type || 'Theory'}`}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    
                                                    <hr style={{ margin: '10px 0', border: 'none', borderTop: '1px dashed #e2e8f0' }} />
                                                    
                                                    {/* FACULTY & ROOM DISPLAY */}
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                        {isGapPeriod ? (
                                                            <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontStyle: 'italic', fontWeight: 'bold' }}>No Faculty Needed</span>
                                                        ) : slot.faculty ? (
                                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                                    <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#e2e8f0', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '0.7rem', fontWeight: 'bold', color: '#475569' }}>
                                                                        {slot.faculty.name?.charAt(0) || "U"}
                                                                    </div>
                                                                    <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#334155' }}>{slot.faculty.name}</span>
                                                                </div>
                                                                {slot.assignmentStatus === 'Pending' && (
                                                                    <span style={{ fontSize: '0.65rem', color: '#d97706', fontWeight: 'bold', marginTop: '2px' }}>(Pending Acceptance)</span>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#ef4444', fontSize: '0.8rem', fontWeight: 'bold' }}>
                                                                <UserX size={14} /> Not Assigned
                                                            </div>
                                                        )}
                                                        <span style={{ fontSize: '0.75rem', background: '#f1f5f9', padding: '4px 8px', borderRadius: '6px', fontWeight: 'bold', color: '#475569' }}>
                                                            Room: {roomNumber}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* CLASH REPORT MODAL */}
            {showClashModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div style={{ background: 'white', width: '90%', maxWidth: '450px', borderRadius: '12px', padding: '25px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px', color: '#0f172a' }}><AlertTriangle color="#ef4444"/> Report Scheduling Clash</h3>
                            <button onClick={() => setShowClashModal(false)} style={{ background: '#f1f5f9', border: 'none', cursor: 'pointer', padding: '5px', borderRadius: '50%', display: 'flex' }}><X size={18} color="#64748b" /></button>
                        </div>
                        
                        <div style={{ background: '#fef2f2', padding: '15px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #fee2e2' }}>
                            <p style={{ margin: 0, fontSize: '0.9rem', color: '#b91c1c' }}>
                                Reporting clash for <strong>{selectedSlot?.subject ? selectedSlot.subject.subjectName : "this class"}</strong> on <strong>{selectedSlot?.day}</strong>.
                            </p>
                        </div>
                        
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#475569', marginBottom: '8px' }}>Detailed Reason for Clash</label>
                        <textarea 
                            value={clashReason}
                            onChange={(e) => setClashReason(e.target.value)}
                            placeholder="Explain why this class clashes (e.g., 'Assigned Faculty already has a 3rd Sem lecture at this time', or 'Lab Room 201 is occupied')."
                            style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', height: '110px', resize: 'none', fontSize: '0.9rem', fontFamily: 'inherit' }}
                        />
                        <button onClick={handleReportClash} style={{ width: '100%', marginTop: '20px', background: '#ef4444', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                            <AlertTriangle size={18}/> Submit Clash to Academic Incharge
                        </button>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default DepartmentTimeTable;