import React, { useState, useEffect, useCallback, useMemo } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { 
    Loader2, X, AlertCircle, Building, 
    Layers, UserPlus, ArrowRightLeft, ShieldAlert, Info, Check
} from "lucide-react";

const RoomManagement = () => {
    const { token } = useAuth();
    
    // States for Data & Filters
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [hostelFilter, setHostelFilter] = useState("Boys Hostel");
    const [floorFilter, setFloorFilter] = useState(0);
    const [showVacantOnly, setShowVacantOnly] = useState(false);

    // Modal States
    const [generateModal, setGenerateModal] = useState(false);
    const [generating, setGenerating] = useState(false);
    
    const [assignModal, setAssignModal] = useState(null); 
    const [assignRegNo, setAssignRegNo] = useState("");
    const [assigning, setAssigning] = useState(false);

    const [changeModal, setChangeModal] = useState(null); 
    const [newRoomNo, setNewRoomNo] = useState("");
    const [changing, setChanging] = useState(false);

    // Floor Options based on Architecture wrapped in useMemo
    const availableFloors = useMemo(() => {
        return hostelFilter === "Boys Hostel" ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3];
    }, [hostelFilter]);

    // Fetch Rooms Data
    const fetchRooms = useCallback(async () => {
        setLoading(true);
        try {
            const res = await axios.get(`http://127.0.0.1:5000/api/hostel/rooms?hostelName=${hostelFilter}&floor=${floorFilter}`, { 
                headers: { Authorization: `Bearer ${token}` } 
            });
            setRooms(res.data);
        } catch (err) {
            console.error("Failed to fetch rooms:", err);
            setRooms([]); 
        } finally {
            setLoading(false);
        }
    }, [token, hostelFilter, floorFilter]);

    useEffect(() => {
        if (!availableFloors.includes(floorFilter)) {
            setFloorFilter(0);
        } else if (token) {
            fetchRooms();
        }
    }, [token, hostelFilter, floorFilter, fetchRooms, availableFloors]);

    // --- Handlers ---
    
    const handleGenerateRooms = async (e) => {
        e.preventDefault();
        setGenerating(true);
        try {
            const res = await axios.get("http://127.0.0.1:5000/api/hostel/generate-rooms", {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert(res.data || "Rooms generated successfully!");
            setGenerateModal(false);
            fetchRooms();
        } catch (err) {
            alert(err.response?.data?.message || "Failed to generate rooms.");
        } finally {
            setGenerating(false);
        }
    };

    // MANUAL ASSIGN API CALL
    const handleAssignStudent = async (e) => {
        e.preventDefault();
        if(!assignRegNo.trim()) return alert("Please enter Registration Number.");
        
        setAssigning(true);
        try {
            const res = await axios.post("http://127.0.0.1:5000/api/hostel/assign-room", {
                regNo: assignRegNo,
                roomId: assignModal._id
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            alert(res.data.message || "Student assigned to room successfully!");
            setAssignModal(null);
            setAssignRegNo("");
            fetchRooms(); 
        } catch (err) {
            alert(err.response?.data?.message || "Failed to assign student.");
        } finally {
            setAssigning(false);
        }
    };

    // CHANGE ROOM API CALL
    const handleChangeRoom = async (e) => {
        e.preventDefault();
        if(!newRoomNo.trim()) return alert("Please enter the New Room Number.");
        
        setChanging(true);
        try {
            const res = await axios.post("http://127.0.0.1:5000/api/hostel/change-room", {
                studentId: changeModal.student._id,
                newRoomNo: newRoomNo,
                hostelName: hostelFilter 
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            alert(res.data.message || "Student shifted to new room successfully!");
            setChangeModal(null);
            setNewRoomNo("");
            fetchRooms(); 
        } catch (err) {
            alert(err.response?.data?.message || "Failed to change room.");
        } finally {
            setChanging(false);
        }
    };

    const displayedRooms = showVacantOnly ? rooms.filter(room => !room.isFull) : rooms;

    // --- UI Components ---
    const TabButton = ({ id, label }) => (
        <button
            onClick={() => { setHostelFilter(id); setFloorFilter(0); }}
            style={{
                flex: 1, padding: '12px 20px', fontSize: '1rem', fontWeight: '700', cursor: 'pointer',
                background: hostelFilter === id ? (id === 'Boys Hostel' ? '#0284c7' : '#ec4899') : 'white',
                color: hostelFilter === id ? 'white' : '#64748b',
                border: 'none', borderBottom: hostelFilter === id ? 'none' : '2px solid #e2e8f0',
                transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                borderRadius: hostelFilter === id ? '8px 8px 0 0' : '0'
            }}
        >
            <Building size={20}/> {label}
        </button>
    );

    return (
        <DashboardLayout title="Room Management Matrix" role="hostel">
            
            {/* TOP LEVEL TABS */}
            <div style={{ display: 'flex', marginBottom: '20px', background: 'transparent' }}>
                <TabButton id="Boys Hostel" label="Boys Hostel" />
                <TabButton id="Girls Hostel" label="Girls Hostel" />
            </div>

            {/* DANGER ZONE */}
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', padding: '16px 20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <ShieldAlert size={28} color="#dc2626" />
                    <div>
                        <h4 style={{ margin: 0, color: '#991b1b', fontSize: '1.05rem' }}>Database Configuration Zone (1-Time Setup)</h4>
                        <p style={{ margin: '2px 0 0 0', fontSize: '0.85rem', color: '#b91c1c' }}>Warning: Initializes default structure (Boys G-5, Girls G-3). This deletes all existing configurations.</p>
                    </div>
                </div>
                <button onClick={() => setGenerateModal(true)} style={{ background: '#dc2626', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 2px 4px rgba(220, 38, 38, 0.2)' }}>
                    Generate Rooms
                </button>
            </div>

            <div className="card" style={{ background: 'white', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
                
                {/* Header & Professional Filters */}
                <div style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', padding: '24px' }}>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '15px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ background: hostelFilter === 'Boys Hostel' ? '#e0f2fe' : '#fce7f3', padding: '10px', borderRadius: '8px' }}>
                                <Layers size={24} color={hostelFilter === 'Boys Hostel' ? '#0284c7' : '#ec4899'} />
                            </div>
                            <div>
                                <h4 style={{ margin: 0, color: '#0f172a', fontSize: '1.25rem', fontWeight:'800' }}>Live Room Matrix - {hostelFilter}</h4>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', margin: '4px 0 0 0', fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>
                                    <Info size={14} /> Manually Assign vacant beds or Shift students between rooms here.
                                </div>
                            </div>
                        </div>

                        {/* Professional Vacant Toggle Button */}
                        <button 
                            onClick={() => setShowVacantOnly(!showVacantOnly)}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer',
                                background: showVacantOnly ? '#dcfce7' : 'white',
                                padding: '8px 16px', borderRadius: '20px',
                                border: `1px solid ${showVacantOnly ? '#16a34a' : '#cbd5e1'}`,
                                transition: 'all 0.2s ease', fontWeight: '700', fontSize: '0.9rem',
                                color: showVacantOnly ? '#166534' : '#475569',
                                boxShadow: showVacantOnly ? '0 2px 4px rgba(22, 163, 74, 0.1)' : 'none'
                            }}
                        >
                            <div style={{
                                width: '18px', height: '18px', borderRadius: '4px',
                                background: showVacantOnly ? '#16a34a' : '#f1f5f9',
                                border: `2px solid ${showVacantOnly ? '#16a34a' : '#94a3b8'}`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                transition: 'all 0.2s ease'
                            }}>
                                {showVacantOnly && <Check size={14} color="white" strokeWidth={4} />}
                            </div>
                            Show Vacant Only
                        </button>
                    </div>

                    {/* Floor Selection Pills */}
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '20px', paddingTop: '15px', borderTop: '1px dashed #cbd5e1' }}>
                        {availableFloors.map(f => (
                            <button
                                key={f}
                                onClick={() => setFloorFilter(f)}
                                style={{
                                    padding: '8px 20px', borderRadius: '20px', fontSize: '0.9rem', fontWeight: '700', 
                                    cursor: 'pointer', transition: 'all 0.2s',
                                    background: floorFilter === f ? (hostelFilter === 'Boys Hostel' ? '#0284c7' : '#ec4899') : 'white',
                                    color: floorFilter === f ? 'white' : '#475569',
                                    border: `1px solid ${floorFilter === f ? 'transparent' : '#cbd5e1'}`,
                                    boxShadow: floorFilter === f ? `0 2px 6px ${hostelFilter === 'Boys Hostel' ? 'rgba(2, 132, 199, 0.3)' : 'rgba(236, 72, 153, 0.3)'}` : 'none'
                                }}
                            >
                                {f === 0 ? 'Ground Floor' : `Floor ${f}`}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Matrix Grid Area */}
                <div style={{ padding: '24px', background: '#f1f5f9', minHeight: '400px' }}>
                    {loading ? (
                        <div style={{ padding: '60px 0', textAlign: 'center', color: '#64748b' }}>
                            <Loader2 className="animate-spin" size={32} style={{margin:'0 auto 10px auto', color: hostelFilter === 'Boys Hostel' ? '#0284c7' : '#ec4899'}}/>
                            <p>Loading matrix for {hostelFilter}...</p>
                        </div>
                    ) : displayedRooms.length === 0 ? (
                        <div style={{ padding: '60px 0', textAlign: 'center', color: '#94a3b8', background:'white', borderRadius:'12px', border:'1px dashed #cbd5e1' }}>
                            <Building size={40} style={{margin:'0 auto 10px auto', opacity:0.5}}/>
                            <p style={{fontSize:'1.1rem', margin:0}}>
                                {showVacantOnly ? "No vacant rooms found on this floor." : "No rooms configured for this floor."}
                            </p>
                            {!showVacantOnly && <p style={{fontSize:'0.9rem', marginTop:'5px'}}>Use 'Generate Rooms' to initialize.</p>}
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                            {displayedRooms.map((room) => {
                                const occupiedCount = room.occupants?.length || 0;
                                const vacantCount = room.capacity - occupiedCount;
                                
                                let borderColor = '#cbd5e1';
                                let headerBg = '#f8fafc';
                                let statusColor = '#64748b';
                                
                                if (room.isFull) {
                                    borderColor = '#fca5a5'; headerBg = '#fef2f2'; statusColor = '#dc2626';
                                } else if (occupiedCount > 0) {
                                    borderColor = '#fdba74'; headerBg = '#fff7ed'; statusColor = '#ea580c';
                                } else {
                                    borderColor = '#86efac'; headerBg = '#f0fdf4'; statusColor = '#16a34a';
                                }

                                return (
                                    <div key={room._id} style={{ background: 'white', border: `2px solid ${borderColor}`, borderRadius: '12px', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 2px 4px rgba(0,0,0,0.02)' }}>
                                        <div style={{ background: headerBg, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${borderColor}` }}>
                                            <div>
                                                <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                    Room {room.roomNumber}
                                                </h3>
                                                <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 'bold' }}>
                                                    {room.capacity === 1 ? 'Single Seater' : 'Triple Shared'}
                                                </span>
                                            </div>
                                            <div style={{ background: 'white', color: statusColor, padding: '4px 10px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '900', border: `1px solid ${borderColor}` }}>
                                                {occupiedCount}/{room.capacity}
                                            </div>
                                        </div>

                                        <div style={{ padding: '16px', flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                            {/* Filled Beds */}
                                            {room.occupants && room.occupants.map((student, idx) => (
                                                <div key={idx} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <div>
                                                        <p style={{ margin: 0, fontWeight: '700', color: '#334155', fontSize: '0.95rem' }}>{student.name || 'Student Name'}</p>
                                                        <p style={{ margin: 0, color: '#64748b', fontSize: '0.8rem' }}>Reg: {student.regNo || '---'}</p>
                                                    </div>
                                                    <button 
                                                        onClick={() => setChangeModal({ student, currentRoom: room.roomNumber })}
                                                        style={{ background: hostelFilter === 'Boys Hostel' ? '#e0f2fe' : '#fce7f3', color: hostelFilter === 'Boys Hostel' ? '#0284c7' : '#ec4899', border: 'none', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}
                                                        title="Shift Student to another Room"
                                                    >
                                                        <ArrowRightLeft size={16} />
                                                    </button>
                                                </div>
                                            ))}

                                            {/* Vacant Beds */}
                                            {Array.from({ length: vacantCount }).map((_, idx) => (
                                                <div key={`vacant-${idx}`} style={{ background: '#f1f5f9', border: '1px dashed #cbd5e1', borderRadius: '8px', padding: '10px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <span style={{ color: '#94a3b8', fontSize: '0.9rem', fontStyle: 'italic', fontWeight: '500' }}>Empty Bed</span>
                                                    <button 
                                                        onClick={() => setAssignModal(room)}
                                                        style={{ background: '#dcfce7', color: '#16a34a', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem' }}
                                                    >
                                                        <UserPlus size={14} /> Assign
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* MODAL 1: GENERATE ROOMS WARNING (Simple 1-Time Setup) */}
            {generateModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div style={{ background: 'white', width: '90%', maxWidth: '500px', borderRadius: '16px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', overflow: 'hidden', animation: 'fadeIn 0.2s ease-out' }}>
                        <div style={{ padding: '20px', background: '#fef2f2', borderBottom: '1px solid #fecaca', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <AlertCircle size={24} color="#dc2626" />
                            <h3 style={{ margin: 0, color: '#991b1b' }}>1-Time Database Setup</h3>
                        </div>
                        <div style={{ padding: '24px' }}>
                            <p style={{ color: '#334155', lineHeight: '1.6', margin: '0 0 20px 0' }}>
                                <strong>Warning:</strong> This will recreate the default hostel architecture (Boys: G-5, Girls: G-3). 
                                If you have existing data, it will be wiped clean. Only do this once at the start.
                            </p>
                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                                <button onClick={() => setGenerateModal(false)} style={{ background: '#f1f5f9', color: '#475569', border: 'none', padding: '10px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Cancel</button>
                                <button onClick={handleGenerateRooms} disabled={generating} style={{ background: '#dc2626', color: 'white', border: 'none', padding: '10px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display:'flex', gap:'8px', alignItems:'center' }}>
                                    {generating ? <Loader2 size={16} className="animate-spin"/> : <AlertCircle size={16}/>} Proceed
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL 2: MANUAL ASSIGNMENT */}
            {assignModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div style={{ background: 'white', width: '90%', maxWidth: '400px', borderRadius: '16px', overflow: 'hidden', animation: 'fadeIn 0.2s ease-out' }}>
                        <div style={{ padding: '20px', background: '#f0fdf4', borderBottom: '1px solid #bbf7d0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, color: '#16a34a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <UserPlus size={20} /> Assign Room {assignModal.roomNumber}
                            </h3>
                            <button onClick={() => setAssignModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleAssignStudent} style={{ padding: '24px' }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#334155', marginBottom: '8px' }}>Student Registration Number</label>
                            <input 
                                type="text" 
                                required
                                value={assignRegNo}
                                onChange={(e) => setAssignRegNo(e.target.value)}
                                placeholder="e.g. 22153145000"
                                style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', marginBottom: '24px', boxSizing:'border-box' }}
                            />
                            <button type="submit" disabled={assigning} style={{ width: '100%', background: '#16a34a', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display:'flex', justifyContent:'center', gap:'8px', alignItems:'center' }}>
                                {assigning ? <Loader2 size={16} className="animate-spin"/> : "Assign Student"}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 3: CHANGE ROOM */}
            {changeModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div style={{ background: 'white', width: '90%', maxWidth: '400px', borderRadius: '16px', overflow: 'hidden', animation: 'fadeIn 0.2s ease-out' }}>
                        <div style={{ padding: '20px', background: '#f0f9ff', borderBottom: '1px solid #bae6fd', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, color: '#0284c7', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <ArrowRightLeft size={20} /> Shift Student
                            </h3>
                            <button onClick={() => setChangeModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleChangeRoom} style={{ padding: '24px' }}>
                            <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem', color: '#475569', border: '1px solid #e2e8f0' }}>
                                Moving <strong style={{color:'#0f172a'}}>{changeModal.student.name}</strong> from Room <strong>{changeModal.currentRoom}</strong>
                            </div>
                            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: '#334155', marginBottom: '8px' }}>Enter Target Room Number</label>
                            <input 
                                type="number" 
                                required
                                value={newRoomNo}
                                onChange={(e) => setNewRoomNo(e.target.value)}
                                placeholder={`e.g. ${changeModal.currentRoom + 1}`}
                                style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', marginBottom: '24px', boxSizing:'border-box' }}
                            />
                            <button type="submit" disabled={changing} style={{ width: '100%', background: '#0284c7', color: 'white', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display:'flex', justifyContent:'center', gap:'8px', alignItems:'center' }}>
                                {changing ? <Loader2 size={16} className="animate-spin"/> : "Confirm Shift"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
            
            <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }`}</style>
        </DashboardLayout>
    );
};

export default RoomManagement;