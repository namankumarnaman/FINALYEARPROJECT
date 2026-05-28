import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { 
      Plus, Zap, Save, Loader2, Info, Settings, X, AlertTriangle
} from "lucide-react";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const AcademicTimetable = () => {
    const { token } = useAuth();
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    
    // --- TIMING SETTINGS (Easy Time Selection) ---
    const [showSettings, setShowSettings] = useState(false);
    const [timeConfig, setTimeConfig] = useState({
        start: "10:00",      // 10:00 AM
        end: "17:00",        // 05:00 PM
        lunchStart: "13:00", // 01:00 PM
        lunchEnd: "14:00"    // 02:00 PM
    });
    const [periods, setPeriods] = useState([]);

    // --- DATA STATES ---
    const [subjects, setSubjects] = useState([]);
    const [classrooms, setClassrooms] = useState([]);
    
    // Master Timetable stores ALL classes. 
    const [masterTimetable, setMasterTimetable] = useState([]); 

    // --- FILTERS ---
    const [branch, setBranch] = useState("CSE(DS)");
    const [semester, setSemester] = useState("1");
    const branches = ["CSE(DS)", "CE", "CECA", "EE", "ECE", "ME"];
    const semesters = ["1", "2", "3", "4", "5", "6", "7", "8"];

    // --- MODAL STATES ---
    const [showModal, setShowModal] = useState(false);
    const [activeSlot, setActiveSlot] = useState(null); 
    const [slotForm, setSlotForm] = useState({ subjectId: "", roomId: "", type: "Theory" });
    const [clashWarning, setClashWarning] = useState("");

    const API_URL = "http://127.0.0.1:5000/api/incharge";

    // 1. Generate Dynamic Periods based on TimeConfig
    useEffect(() => {
        let generatedPeriods = [];
        let pCount = 1;
        
        let startHr = parseInt(timeConfig.start.split(':')[0]);
        let endHr = parseInt(timeConfig.end.split(':')[0]);
        let lunchStartHr = parseInt(timeConfig.lunchStart.split(':')[0]);
        let lunchEndHr = parseInt(timeConfig.lunchEnd.split(':')[0]);

        for (let current = startHr; current < endHr; current++) {
            const formatAMPM = (hr) => {
                const ampm = hr >= 12 ? 'PM' : 'AM';
                const fHr = hr > 12 ? hr - 12 : (hr === 0 ? 12 : hr);
                return `${fHr < 10 ? '0'+fHr : fHr}:00 ${ampm}`;
            };
            
            const timeLabel = `${formatAMPM(current)} - ${formatAMPM(current + 1)}`;
            
            if (current >= lunchStartHr && current < lunchEndHr) {
                generatedPeriods.push({ id: "LUNCH", time: timeLabel, isBreak: true });
            } else {
                generatedPeriods.push({ id: `P${pCount}`, time: timeLabel, isBreak: false });
                pCount++;
            }
        }
        setPeriods(generatedPeriods);
    }, [timeConfig]);

    // 2. Fetch Subjects, Classrooms & Saved Timetable
    const fetchResources = useCallback(async () => {
        setLoading(true);
        try {
            const headers = { Authorization: `Bearer ${token}` };
            
            const subRes = await axios.get(`${API_URL}/subjects`, { headers });
            setSubjects(subRes.data);
            
            const roomRes = await axios.get(`${API_URL}/classrooms`, { headers });
            setClassrooms(roomRes.data.filter(r => r.status === "Active"));
            
            const timeRes = await axios.get(`${API_URL}/timetable`, { headers });
            
            //   SMART MAPPER: Handle LUNCH and GAP periods dynamically
            const fetchedTimetable = timeRes.data.map(t => {
                let sName = "Library / Self Study";
                
                if (t.type === "Break" || t.periodId === "LUNCH") {
                    sName = "LUNCH BREAK";
                } else if (t.subjectId && t.subjectId !== "GAP") {
                    const foundSub = subRes.data.find(s => s._id === t.subjectId);
                    if (foundSub) sName = foundSub.acronym || foundSub.subjectName;
                }
                return { ...t, subjectName: sName };
            });
            
            setMasterTimetable(fetchedTimetable);
            
        } catch (error) {
            console.error("Failed to load resources:", error);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (token) fetchResources();
    }, [fetchResources, token]);

    const isSubjectLab = (sub) => {
        const name = sub.subjectName.toLowerCase();
        const code = sub.subjectCode.toUpperCase();
        return name.includes("lab") || name.includes("practical") || code.endsWith("P");
    };

    // --- BALANCED VERTICAL AUTO-GENERATE ALGORITHM ---
    const autoGenerateTimetable = () => {
        const currentSubjects = subjects.filter(s => s.branch === branch && s.semester === semester);
        if (currentSubjects.length === 0) return alert(`No subjects found for ${branch} Sem ${semester}!`);
        if (classrooms.length === 0) return alert("No active classrooms available!");

        let newTimetable = masterTimetable.filter(t => !(t.branch === branch && t.semester === semester));

        const theoryRooms = classrooms.filter(r => !r.roomNumber.toLowerCase().includes("lab") && !r.roomNumber.toLowerCase().includes("computer"));
        const baseRoom = theoryRooms.length > 0 ? theoryRooms[(branch.length + parseInt(semester)) % theoryRooms.length] : classrooms[0];

        let subjectCredits = currentSubjects.map(s => ({ ...s, remaining: s.credits || 1 }));
        
        let dailyCount = { Monday: 0, Tuesday: 0, Wednesday: 0, Thursday: 0, Friday: 0, Saturday: 0 };

        for (let sub of subjectCredits) {
            const isLab = isSubjectLab(sub);
            
            while (sub.remaining > 0) {
                let sortedDays = [...DAYS].sort((a, b) => dailyCount[a] - dailyCount[b]);
                let placed = false;

                for (let day of sortedDays) {
                    if (newTimetable.some(t => t.day === day && t.subjectId === sub._id) && sub.credits <= 6) continue;

                    for (let p of periods.filter(per => !per.isBreak)) {
                        const isOccupied = newTimetable.some(t => t.day === day && t.periodId === p.id && t.branch === branch && t.semester === semester);
                        
                        if (!isOccupied) {
                            let targetRoomId = baseRoom._id;
                            let targetRoomNumber = baseRoom.roomNumber;

                            if (isLab) {
                                targetRoomId = "";
                                targetRoomNumber = "Assign Lab";
                            } else {
                                const roomClash = newTimetable.some(t => t.day === day && t.periodId === p.id && t.roomId === baseRoom._id);
                                if (roomClash) {
                                    const freeRoom = classrooms.find(r => !newTimetable.some(tx => tx.day === day && tx.periodId === p.id && tx.roomId === r._id));
                                    if (freeRoom) {
                                        targetRoomId = freeRoom._id;
                                        targetRoomNumber = freeRoom.roomNumber;
                                    } else {
                                        continue; 
                                    }
                                }
                            }

                            newTimetable.push({
                                id: Date.now() + Math.random(),
                                branch, semester, day, periodId: p.id,
                                subjectId: sub._id, subjectName: sub.acronym || sub.subjectName,
                                roomId: targetRoomId, roomNumber: targetRoomNumber,
                                isLab, type: isLab ? "Lab" : "Theory"
                            });
                            
                            sub.remaining--;
                            dailyCount[day]++;
                            placed = true;
                            break; 
                        }
                    }
                    if (placed) break; 
                }
                if (!placed) break; 
            }
        }

        //   GAP AND LUNCH FILLER LOGIC
        for (let day of DAYS) {
            for (let p of periods) {
                const isOccupied = newTimetable.some(t => t.day === day && t.periodId === p.id && t.branch === branch && t.semester === semester);
                if (!isOccupied) {
                    // Check if it's a break period to push LUNCH
                    if (p.isBreak) {
                        newTimetable.push({
                            id: Date.now() + Math.random(),
                            branch, semester, day, periodId: p.id,
                            subjectId: "GAP", // Bypasses MongoDB ObjectId Error
                            subjectName: "LUNCH BREAK",
                            roomId: "", 
                            roomNumber: "-",
                            isLab: false, type: "Break" // Sent as Break type
                        });
                    } else {
                        // Push regular empty GAP
                        newTimetable.push({
                            id: Date.now() + Math.random(),
                            branch, semester, day, periodId: p.id,
                            subjectId: "GAP", subjectName: "Library / Self Study",
                            roomId: "", 
                            roomNumber: "Library",
                            isLab: false, type: "Other"
                        });
                    }
                }
            }
        }

        setMasterTimetable(newTimetable);
        alert(`Balanced Timetable generated successfully for ${branch} Sem ${semester}!`);
    };

    // ==========================================
    // MANUAL OVERRIDE HANDLERS
    // ==========================================
    const openSlotModal = (day, periodId) => {
        setActiveSlot({ day, periodId });
        const existingData = masterTimetable.find(t => t.branch === branch && t.semester === semester && t.day === day && t.periodId === periodId);
        
        if (existingData) {
            setSlotForm({ subjectId: existingData.subjectId, roomId: existingData.roomId || "", type: existingData.type });
        } else {
            setSlotForm({ subjectId: "", roomId: "", type: "Theory" });
        }
        setClashWarning("");
        setShowModal(true);
    };

    const handleSubjectChange = (e) => {
        const selectedId = e.target.value;
        if (selectedId === "GAP") {
            setSlotForm({ ...slotForm, subjectId: selectedId, type: "Other", roomId: "" });
        } else {
            const sub = subjects.find(s => s._id === selectedId);
            if (sub) {
                const isLab = isSubjectLab(sub);
                setSlotForm({ ...slotForm, subjectId: selectedId, type: isLab ? "Lab" : "Theory", roomId: "" });
            } else {
                setSlotForm({ ...slotForm, subjectId: selectedId, roomId: "" });
            }
        }
        setClashWarning("");
    };

    const checkRoomClash = (roomId) => {
        if(!roomId || slotForm.subjectId === "GAP") {
            setClashWarning("");
            return;
        }
        const clash = masterTimetable.find(t => t.roomId === roomId && t.day === activeSlot.day && t.periodId === activeSlot.periodId && !(t.branch === branch && t.semester === semester));
        if (clash) {
            setClashWarning(`Warning: Room occupied by ${clash.branch} Sem ${clash.semester} for ${clash.subjectName}`);
        } else {
            setClashWarning("");
        }
    };

    const handleSaveSlot = (e) => {
        e.preventDefault();
        
        let subjectName = "";
        let isLab = false;
        let finalRoomId = "";
        let finalRoomNumber = "";
        
        if (slotForm.subjectId === "GAP") {
            subjectName = "Library / Self Study";
            finalRoomId = "";
            finalRoomNumber = "Library";
        } else {
            const selectedSub = subjects.find(s => s._id === slotForm.subjectId);
            subjectName = selectedSub ? (selectedSub.acronym || selectedSub.subjectName) : "";
            isLab = slotForm.type === "Lab";
            
            const selectedRoom = classrooms.find(r => r._id === slotForm.roomId);
            finalRoomId = selectedRoom ? selectedRoom._id : "";
            finalRoomNumber = selectedRoom ? selectedRoom.roomNumber : "Assign Room";
        }

        let updatedTimetable = masterTimetable.filter(t => !(t.branch === branch && t.semester === semester && t.day === activeSlot.day && t.periodId === activeSlot.periodId));

        updatedTimetable.push({
            id: Date.now() + Math.random(),
            branch, semester, day: activeSlot.day, periodId: activeSlot.periodId,
            subjectId: slotForm.subjectId, 
            subjectName: subjectName,
            roomId: finalRoomId, 
            roomNumber: finalRoomNumber,
            isLab: isLab, 
            type: slotForm.type
        });

        setMasterTimetable(updatedTimetable);
        setShowModal(false);
    };

    const clearSlot = (day, periodId, e) => {
        e.stopPropagation();
        setMasterTimetable(masterTimetable.filter(t => !(t.branch === branch && t.semester === semester && t.day === day && t.periodId === periodId)));
    };

    //   SMART SAVE TO DB: Forces Lunch to inject even if auto-generate wasn't used
    const saveMasterTimetableToDB = async () => {
        setSaving(true);
        try {
            let finalTimetable = [...masterTimetable];
            const combinations = [];
            
            // Find all active branch & semester combinations
            finalTimetable.forEach(t => {
                if (!combinations.some(c => c.branch === t.branch && c.semester === t.semester)) {
                    combinations.push({ branch: t.branch, semester: t.semester });
                }
            });

            const lunchPeriod = periods.find(p => p.isBreak);
            if (lunchPeriod) {
                combinations.forEach(combo => {
                    DAYS.forEach(day => {
                        const hasLunch = finalTimetable.some(t => t.branch === combo.branch && t.semester === combo.semester && t.day === day && t.periodId === lunchPeriod.id);
                        if (!hasLunch) {
                            finalTimetable.push({
                                branch: combo.branch,
                                semester: combo.semester,
                                day: day,
                                periodId: lunchPeriod.id,
                                subjectId: "GAP", // Mongoose Safe
                                subjectName: "LUNCH BREAK",
                                roomNumber: "-",
                                isLab: false,
                                type: "Break" // Flags to DB that it's a break
                            });
                        }
                    });
                });
            }

            await axios.post(`${API_URL}/timetable`, { timetable: finalTimetable }, { headers: { Authorization: `Bearer ${token}` } });
            setMasterTimetable(finalTimetable); // Sync state with saved data
            alert("Master Timetable Structure Saved Successfully! HODs can now assign faculties.");
        } catch (error) {
            console.error(error);
            alert("Failed to save timetable to database.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <DashboardLayout title="Create Master Timetable" role="academic_incharge">
            
            {/* INSTRUCTIONS & LEGEND */}
            <div style={{ padding: '10px 15px', background: '#fffbeb', border: '1px solid #fde68a', color: '#b45309', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'start', gap: '10px', fontSize: '0.9rem' }}>
                <Info size={18} style={{ marginTop: '2px', flexShrink: 0 }} />
                <div style={{ width: '100%' }}>
                    <strong>Structural Timetable Mode:</strong><br/>
                    1. Classes are automatically distributed evenly across Monday to Saturday.<br/>
                    2. Empty slots will automatically be filled with <strong>Library / Self Study</strong>.<br/>
                    3. For Lab classes, the room will show <strong>"Assign Lab"</strong>. Click on it to manually assign the specific Lab room.<br/>
                    
                    <div style={{ display: 'flex', gap: '15px', marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed #fde68a' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width: '12px', height: '12px', background: '#e0f2fe', borderRadius: '2px' }}></div> Theory</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width: '12px', height: '12px', background: '#fef3c7', borderRadius: '2px' }}></div> Lab (Manual Room)</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><div style={{ width: '12px', height: '12px', background: '#dcfce7', borderRadius: '2px' }}></div> Library</div>
                    </div>
                </div>
            </div>

            <div className="card" style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', padding: '20px' }}>
                
                {/* FILTERS & ACTIONS */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', paddingBottom: '20px', borderBottom: '1px solid #e2e8f0', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <select value={branch} onChange={(e) => setBranch(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontWeight: 'bold' }}>
                            {branches.map(b => <option key={b} value={b}>{b}</option>)}
                        </select>
                        <select value={semester} onChange={(e) => setSemester(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontWeight: 'bold' }}>
                            {semesters.map(s => <option key={s} value={s}>Semester {s}</option>)}
                        </select>
                        <button onClick={() => setShowSettings(!showSettings)} style={{ background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 'bold' }}>
                            <Settings size={16} /> Timings
                        </button>
                    </div>

                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <button onClick={autoGenerateTimetable} style={{ background: '#f59e0b', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Zap size={16} /> Auto-Generate
                        </button>
                        <button onClick={saveMasterTimetableToDB} disabled={saving} style={{ background: '#16a34a', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            {saving ? <Loader2 size={16} className="animate-spin"/> : <Save size={16} />} Save Master Timetable
                        </button>
                    </div>
                </div>

                {/* DYNAMIC TIMING SETTINGS */}
                {showSettings && (
                    <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px dashed #cbd5e1', marginBottom: '20px', display: 'flex', gap: '15px', alignItems: 'end', flexWrap: 'wrap' }}>
                        <div>
                            <label style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#64748b' }}>Start Time</label>
                            <input type="time" value={timeConfig.start} onChange={e=>setTimeConfig({...timeConfig, start: e.target.value})} style={{ display: 'block', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#64748b' }}>End Time</label>
                            <input type="time" value={timeConfig.end} onChange={e=>setTimeConfig({...timeConfig, end: e.target.value})} style={{ display: 'block', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#64748b' }}>Lunch Start</label>
                            <input type="time" value={timeConfig.lunchStart} onChange={e=>setTimeConfig({...timeConfig, lunchStart: e.target.value})} style={{ display: 'block', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#64748b' }}>Lunch End</label>
                            <input type="time" value={timeConfig.lunchEnd} onChange={e=>setTimeConfig({...timeConfig, lunchEnd: e.target.value})} style={{ display: 'block', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontFamily: 'inherit' }} />
                        </div>
                        <button onClick={() => setShowSettings(false)} style={{ background: '#0f172a', color: 'white', border: 'none', padding: '10px 15px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Apply Settings</button>
                    </div>
                )}

                {/* TIMETABLE GRID */}
                <div style={{ overflowX: 'auto' }}>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}><Loader2 className="animate-spin" size={30} style={{margin:'0 auto 10px auto'}}/> Loading Resources...</div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center', minWidth: '800px' }}>
                            <thead>
                                <tr style={{ background: '#0f172a', color: 'white' }}>
                                    <th style={{ padding: '15px', border: '1px solid #334155', width: '120px' }}>Day / Time</th>
                                    {periods.map(p => (
                                        <th key={p.id} style={{ padding: '10px', border: '1px solid #334155', fontSize: '0.85rem' }}>
                                            {p.isBreak ? "LUNCH BREAK" : p.time}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {DAYS.map(day => (
                                    <tr key={day}>
                                        <td style={{ padding: '15px', fontWeight: 'bold', background: '#f8fafc', border: '1px solid #cbd5e1', color: '#334155' }}>{day}</td>
                                        
                                        {periods.map(p => {
                                            if (p.isBreak) {
                                                return <td key={p.id} style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', color: '#94a3b8', fontSize: '0.85rem', fontWeight: 'bold', letterSpacing: '2px' }}>BREAK</td>;
                                            }

                                            const cellData = masterTimetable.find(t => t.branch === branch && t.semester === semester && t.day === day && t.periodId === p.id);

                                            return (
                                                <td 
                                                    key={p.id} 
                                                    onClick={() => openSlotModal(day, p.id)}
                                                    style={{ 
                                                        padding: '10px', border: '1px dashed #cbd5e1', cursor: 'pointer',
                                                        background: cellData ? (cellData.type === 'Lab' ? '#fef3c7' : cellData.type === 'Other' ? '#dcfce7' : '#e0f2fe') : 'transparent',
                                                        transition: '0.2s', position: 'relative'
                                                    }}
                                                    onMouseOver={(e) => e.currentTarget.style.background = cellData ? '' : '#f8fafc'}
                                                    onMouseOut={(e) => e.currentTarget.style.background = cellData ? (cellData.type === 'Lab' ? '#fef3c7' : cellData.type === 'Other' ? '#dcfce7' : '#e0f2fe') : 'transparent'}
                                                >
                                                    {cellData ? (
                                                        <>
                                                            <div style={{ fontWeight: 'bold', color: cellData.type === 'Lab' ? '#b45309' : cellData.type === 'Other' ? '#16a34a' : '#0369a1', fontSize: '0.9rem' }}>{cellData.subjectName}</div>
                                                            <div style={{ fontSize: '0.75rem', color: cellData.roomNumber === 'Assign Lab' || cellData.roomNumber === 'Assign Room' ? '#ef4444' : '#64748b', marginTop: '4px', fontWeight: 'bold' }}>Room: {cellData.roomNumber}</div>
                                                            <button 
                                                                onClick={(e) => clearSlot(day, p.id, e)}
                                                                style={{ position: 'absolute', top: '2px', right: '2px', background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '2px' }}
                                                            ><X size={14}/></button>
                                                        </>
                                                    ) : (
                                                        <Plus size={16} color="#cbd5e1" style={{ opacity: 0.5 }} />
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* MANUAL SLOT ASSIGNMENT MODAL */}
            {showModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px', backdropFilter: 'blur(2px)' }}>
                    <div style={{ background: 'white', width: '100%', maxWidth: '400px', borderRadius: '12px', overflow: 'hidden', animation: 'fadeIn 0.2s ease-out' }}>
                        <div style={{ background: '#f8fafc', padding: '20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.1rem' }}>Assign Class: {activeSlot?.day}</h3>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} color="#64748b"/></button>
                        </div>
                        <form onSubmit={handleSaveSlot} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            
                            <div>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#475569', marginBottom: '5px' }}>Select Subject*</label>
                                <select required value={slotForm.subjectId} onChange={handleSubjectChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none' }}>
                                    <option value="">-- Choose Subject --</option>
                                    <option value="GAP" style={{ color: '#16a34a', fontWeight: 'bold' }}>Library / Self Study</option>
                                    {subjects.filter(s => s.branch === branch && s.semester === semester).map(s => (
                                        <option key={s._id} value={s._id}>{s.subjectName} ({s.credits} Cr)</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#475569', marginBottom: '5px' }}>Assign Classroom/Lab*</label>
                                <select 
                                    required={slotForm.subjectId !== "GAP"} 
                                    disabled={slotForm.subjectId === "GAP" || !slotForm.subjectId}
                                    value={slotForm.subjectId === "GAP" ? "" : slotForm.roomId} 
                                    onChange={e => {
                                        setSlotForm({...slotForm, roomId: e.target.value});
                                        checkRoomClash(e.target.value);
                                    }} 
                                    style={{ width: '100%', padding: '10px', borderRadius: '6px', border: clashWarning ? '1px solid #ef4444' : '1px solid #cbd5e1', outline: 'none', background: (slotForm.subjectId === "GAP" || !slotForm.subjectId) ? '#f1f5f9' : 'white' }}
                                >
                                    <option value="">{slotForm.subjectId === "GAP" ? "Library" : "-- Select Room (Floor) --"}</option>
                                    {classrooms.filter(c => {
                                        if (slotForm.subjectId === "GAP") return false;
                                        const isLabRoom = c.roomNumber.toLowerCase().includes('lab') || c.roomNumber.toLowerCase().includes('computer');
                                        return slotForm.type === "Lab" ? isLabRoom : !isLabRoom;
                                    }).map(c => <option key={c._id} value={c._id}>{c.roomNumber} ({c.floor})</option>)}
                                </select>
                                
                                {clashWarning && slotForm.subjectId !== "GAP" && (
                                    <div style={{ marginTop: '8px', color: '#ef4444', fontSize: '0.8rem', display: 'flex', gap: '5px', alignItems: 'center' }}>
                                        <AlertTriangle size={14}/> {clashWarning}
                                    </div>
                                )}
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 'bold', color: '#475569', marginBottom: '5px' }}>Class Type</label>
                                <select value={slotForm.type} disabled style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', outline: 'none', background: '#f1f5f9' }}>
                                    <option value="Theory">Theory Lecture</option>
                                    <option value="Lab">Practical / Lab</option>
                                    <option value="Other">Other / Library</option>
                                </select>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ padding: '10px 20px', background: 'white', border: '1px solid #cbd5e1', color: '#475569', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>Cancel</button>
                                <button type="submit" disabled={!!clashWarning && clashWarning !== "" && slotForm.subjectId !== "GAP"} style={{ padding: '10px 20px', background: '#0284c7', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: (!!clashWarning && slotForm.subjectId !== "GAP") ? 'not-allowed' : 'pointer', opacity: (!!clashWarning && slotForm.subjectId !== "GAP") ? 0.6 : 1 }}>Save Slot</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }`}</style>
        </DashboardLayout>
    );
};

export default AcademicTimetable;