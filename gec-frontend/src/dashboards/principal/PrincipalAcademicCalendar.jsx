import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { Clock, Calendar as CalendarIcon, Info, Loader2 } from "lucide-react";

const PrincipalAcademicCalendar = () => {
    const { token } = useAuth();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentDate] = useState(new Date());

    const API_URL = "http://127.0.0.1:5000/api/incharge/calendar";

    //  FETCH REAL-TIME DATA FROM ACADEMIC INCHARGE DB
    useEffect(() => {
        const fetchCalendar = async () => {
            try {
                // Token bhejna zaroori hai for secure principal route
                const res = await axios.get(API_URL, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                
                // 🌟 FIX: Backend returns an object { events: [], pdfUrl: "" }
                // So we need to extract res.data.events. Added fallback to [] just in case.
                setEvents(res.data.events || res.data || []);
                
            } catch (err) {
                console.error("Error fetching calendar:", err);
            } finally {
                setLoading(false);
            }
        };

        if (token) fetchCalendar();
    }, [token]);

    // Filter out events/holidays that have already passed
    // Safely fallback to empty array if events is somehow undefined
    const upcomingHolidays = (Array.isArray(events) ? events : []).filter(holiday => {
        const holidayDate = new Date(holiday.date);
        holidayDate.setHours(23, 59, 59, 999); 
        return holidayDate >= currentDate;
    }).slice(0, 4); // Show only top 4 upcoming

    return (
        <DashboardLayout title="Academic Schedule & Calendar" role="principal">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                {/* Upcoming Holidays Highlight Cards */}
                {upcomingHolidays.length > 0 && (
                    <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '12px', padding: '20px' }}>
                        <h4 style={{ margin: '0 0 15px 0', color: '#0369a1', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem' }}>
                            <Clock size={20} /> Upcoming Events & Holidays
                        </h4>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px' }}>
                            {upcomingHolidays.map((holiday, i) => (
                                <div key={holiday._id || i} style={{ background: 'white', padding: '15px', borderRadius: '8px', borderLeft: `4px solid ${holiday.type === 'Holiday' ? '#ef4444' : '#0284c7'}`, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                                    <span style={{ fontSize: '0.8rem', fontWeight: '700', color: holiday.type === 'Holiday' ? '#ef4444' : '#0284c7', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        {holiday.displayDate || holiday.date}
                                    </span>
                                    <h5 style={{ margin: '5px 0', color: '#1e293b', fontSize: '1.05rem' }}>{holiday.title}</h5>
                                    <p style={{ margin: 0, color: '#64748b', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                        <CalendarIcon size={14} /> {holiday.day} ({holiday.duration})
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Main Data Table */}
                <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                    <div style={{ padding: '20px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Info size={18} color="#64748b" />
                        <span style={{ color: '#475569', fontSize: '0.9rem', fontWeight: '500' }}>Note: Dates of Muslim holidays are subject to visibility of the moon. Additional holidays will be as per government orders.</span>
                    </div>

                    <div style={{ overflowX: 'auto', padding: '20px' }}>
                        {loading ? (
                            <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                                <Loader2 className="animate-spin" size={30} style={{margin:'0 auto 10px auto'}}/> Loading Calendar...
                            </div>
                        ) : (
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ backgroundColor: '#f1f5f9', color: '#334155', borderBottom: '2px solid #cbd5e1' }}>
                                        <th style={{ padding: '15px', width: '60px' }}>Sl No.</th>
                                        <th style={{ padding: '15px' }}>Event / Holiday Name</th>
                                        <th style={{ padding: '15px' }}>Type</th>
                                        <th style={{ padding: '15px' }}>Date</th>
                                        <th style={{ padding: '15px' }}>Day</th>
                                        <th style={{ padding: '15px', textAlign: 'center' }}>Duration</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(!Array.isArray(events) || events.length === 0) ? (
                                        <tr><td colSpan="6" style={{textAlign:'center', padding:'30px', color:'#94a3b8'}}>No events scheduled.</td></tr>
                                    ) : (
                                        events.map((holiday, index) => {
                                            const isPassed = new Date(holiday.date).setHours(23, 59, 59, 999) < currentDate.getTime();
                                            return (
                                                <tr key={holiday._id || index} style={{ borderBottom: '1px solid #e2e8f0', background: isPassed ? '#f8fafc' : 'transparent', opacity: isPassed ? 0.7 : 1 }}>
                                                    <td style={{ padding: '15px', fontWeight: '600', color: '#94a3b8' }}>{index + 1}</td>
                                                    <td style={{ padding: '15px', fontWeight: '700', color: '#334155' }}>
                                                        {holiday.title}
                                                        {isPassed && <span style={{ marginLeft: '10px', fontSize: '0.7rem', background: '#e2e8f0', color: '#64748b', padding: '2px 6px', borderRadius: '4px' }}>Passed</span>}
                                                    </td>
                                                    <td style={{ padding: '15px' }}>
                                                        <span style={{ background: '#f1f5f9', color: '#64748b', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem' }}>{holiday.type}</span>
                                                    </td>
                                                    <td style={{ padding: '15px', color: '#0284c7', fontWeight: '600' }}>{holiday.displayDate || new Date(holiday.date).toLocaleDateString('en-GB')}</td>
                                                    <td style={{ padding: '15px', color: '#475569' }}>{holiday.day}</td>
                                                    <td style={{ padding: '15px', textAlign: 'center' }}>
                                                        <span style={{ background: holiday.type === 'Holiday' ? '#fef2f2' : '#f0fdf4', color: holiday.type === 'Holiday' ? '#ef4444' : '#16a34a', padding: '4px 10px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '700', border: `1px solid ${holiday.type === 'Holiday' ? '#fecaca' : '#bbf7d0'}` }}>
                                                            {holiday.duration}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

            </div>
        </DashboardLayout>
    );
};

export default PrincipalAcademicCalendar;