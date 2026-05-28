import React, { useState, useEffect } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { BarChart2, Download, TrendingUp, FileText, DollarSign, BookOpen, Loader2 } from "lucide-react";

const LibraryReports = () => {
    const { token } = useAuth();
    
    // States
    const [reportType, setReportType] = useState("monthly_issues");
    const [reportMonth, setReportMonth] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    
    const [analytics, setAnalytics] = useState({ topBook: "Loading...", monthlyIssues: 0, totalFines: 0 });
    const [reportHistory, setReportHistory] = useState([]); // Local session history

    // Fetch Analytics on Load
    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const res = await axios.get("http://127.0.0.1:5000/api/library/analytics", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setAnalytics(res.data);
            } catch (error) {
                console.error("Failed to load analytics", error);
                setAnalytics({ topBook: "Data Error", monthlyIssues: 0, totalFines: 0 });
            }
        };
        if (token) fetchAnalytics();
    }, [token]);

    // CSV Downloader Utility
    const downloadCSV = (data, filename) => {
        const csvContent = "data:text/csv;charset=utf-8," + data.map(e => e.join(",")).join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // GENERATE REPORT LOGIC
    const handleGenerateReport = async (e) => {
        e.preventDefault();
        setIsGenerating(true);

        try {
            const config = { headers: { Authorization: `Bearer ${token}` } };
            let csvData = [];
            let fileName = "";
            let reportNameForHistory = "";

            if (reportType === "inventory_status") {
                const res = await axios.get("http://127.0.0.1:5000/api/library/books", config);
                csvData.push(["ISBN", "Book Title", "Author", "Total Copies", "Available Copies"]);
                res.data.forEach(b => csvData.push([b.isbn || "N/A", `"${b.title || "N/A"}"`, `"${b.author || "N/A"}"`, b.totalCopies || 0, b.availableCopies || 0]));
                fileName = "Inventory_Status_Report.csv";
                reportNameForHistory = "Complete Inventory Stock";

            } else if (reportType === "defaulters_list") {
                const res = await axios.get("http://127.0.0.1:5000/api/library/defaulters", config);
                csvData.push(["Reg No", "Student Name", "Book Title", "Due Date", "Overdue Days", "Fine Amount"]);
                
                res.data.forEach(d => {
                    const today = new Date(); today.setHours(0,0,0,0);
                    const due = new Date(d.dueDate); due.setHours(0,0,0,0);
                    const diffDays = Math.ceil((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
                    const fine = diffDays > 0 ? diffDays * 5 : 0;
                    
                    const regNo = d.student ? d.student.regNo : "N/A";
                    const studentName = d.student ? d.student.name : "Unknown Student";
                    const bookTitle = d.book ? d.book.title : "Unknown Book";

                    csvData.push([regNo, `"${studentName}"`, `"${bookTitle}"`, due.toLocaleDateString(), diffDays, fine]);
                });
                fileName = "Current_Defaulters_Report.csv";
                reportNameForHistory = "Current Defaulters List";

            } else {
                // For Monthly Issues & Fines
                const res = await axios.get("http://127.0.0.1:5000/api/library/all-issues", config);
                let filteredData = res.data;

                // Filter by Month if selected
                if (reportMonth) {
                    const [year, month] = reportMonth.split('-');
                    filteredData = filteredData.filter(d => {
                        const date = new Date(d.issueDate);
                        return date.getFullYear() === parseInt(year) && (date.getMonth() + 1) === parseInt(month);
                    });
                }

                if (reportType === "monthly_issues") {
                    csvData.push(["Issue Date", "Reg No", "Student Name", "Book Title", "Status", "Due Date"]);
                    filteredData.forEach(d => {
                        const regNo = d.student ? d.student.regNo : "N/A";
                        const studentName = d.student ? d.student.name : "Unknown";
                        const bookTitle = d.book ? d.book.title : "Unknown Book";
                        
                        csvData.push([new Date(d.issueDate).toLocaleDateString(), regNo, `"${studentName}"`, `"${bookTitle}"`, d.status, new Date(d.dueDate).toLocaleDateString()]);
                    });
                    fileName = reportMonth ? `Issues_${reportMonth}.csv` : "All_Issues_Report.csv";
                    reportNameForHistory = reportMonth ? `Issue Log (${reportMonth})` : "Complete Issue Log";
                } 
                else if (reportType === "fine_collection") {
                    csvData.push(["Reg No", "Student Name", "Book Title", "Issue Date", "Fine/Dues", "Status"]);
                    filteredData.forEach(d => {
                        const due = new Date(d.dueDate);
                        let fine = 0;
                        if(d.status === 'Issued' && due < new Date()) {
                            const diffDays = Math.ceil((new Date() - due) / (1000 * 60 * 60 * 24));
                            fine = diffDays * 5;
                        }
                        
                        if (fine > 0 || (d.fine && d.fine > 0)) { 
                            const regNo = d.student ? d.student.regNo : "N/A";
                            const studentName = d.student ? d.student.name : "Unknown";
                            const bookTitle = d.book ? d.book.title : "Unknown Book";

                            csvData.push([regNo, `"${studentName}"`, `"${bookTitle}"`, new Date(d.issueDate).toLocaleDateString(), fine > 0 ? fine : d.fine, d.status]);
                        }
                    });
                    fileName = "Fine_Collection_Report.csv";
                    reportNameForHistory = "Pending Fine Dues Report";
                }
            }

            if(csvData.length <= 1) {
                alert("No data found for the selected criteria. Report is empty.");
                setIsGenerating(false);
                return;
            }

            downloadCSV(csvData, fileName);
            
            // Add to session history
            setReportHistory([{ name: reportNameForHistory, date: new Date().toLocaleDateString(), format: "Excel/CSV", data: csvData, fileName }, ...reportHistory]);

        } catch (error) {
            console.error("Error generating report:", error);
            alert("Failed to generate report. Make sure backend APIs are running.");
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <DashboardLayout title="Reports & Analytics" role="library">
            
            {/* Top Quick Analytics (DYNAMIC NOW) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '25px' }}>
                
                <div className="stat-mini-box" style={{ borderLeft: '4px solid #8b5cf6', background: 'white', padding: '20px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '15px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <div style={{ background: '#ede9fe', color: '#8b5cf6', padding: '15px', borderRadius: '10px' }}><TrendingUp size={28} /></div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#0f172a' }}>{analytics.topBook}</h3>
                        <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>Most Issued Book</span>
                    </div>
                </div>

                <div className="stat-mini-box" style={{ borderLeft: '4px solid #0284c7', background: 'white', padding: '20px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '15px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <div style={{ background: '#e0f2fe', color: '#0284c7', padding: '15px', borderRadius: '10px' }}><BookOpen size={28} /></div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1.5rem', color: '#0f172a', fontWeight: 'bold' }}>{analytics.monthlyIssues}</h3>
                        <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>Issues This Month</span>
                    </div>
                </div>

                <div className="stat-mini-box" style={{ borderLeft: '4px solid #10b981', background: 'white', padding: '20px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '15px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                    <div style={{ background: '#dcfce7', color: '#10b981', padding: '15px', borderRadius: '10px' }}><DollarSign size={28} /></div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1.5rem', color: '#0f172a', fontWeight: 'bold' }}>₹ {analytics.totalFines}</h3>
                        <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: '600' }}>Pending Fines Value</span>
                    </div>
                </div>

            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '25px' }}>
                
                {/* Generate Report Form */}
                <div className="card" style={{ padding: '30px', background: 'white', borderRadius: '15px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                    <h4 style={{ margin: '0 0 25px 0', display: 'flex', alignItems: 'center', gap: '10px', color: '#0f172a', fontSize: '1.3rem' }}>
                        <FileText size={24} color="#0284c7" /> Extract Library Data
                    </h4>
                    
                    <form onSubmit={handleGenerateReport} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div>
                            <label style={{ fontSize: '0.9rem', fontWeight: '700', color: '#334155', display: 'block', marginBottom: '8px' }}>Select Report Type</label>
                            <select 
                                value={reportType} 
                                onChange={(e) => setReportType(e.target.value)} 
                                style={{ width: '100%', padding: '12px 15px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc', fontSize: '1rem', cursor: 'pointer' }}
                            >
                                <option value="monthly_issues">Book Issues Log</option>
                                <option value="fine_collection">Pending Fine Dues Report</option>
                                <option value="defaulters_list">Current Defaulters List</option>
                                <option value="inventory_status">Current Inventory Stock</option>
                            </select>
                        </div>
                        
                        {(reportType === "monthly_issues" || reportType === "fine_collection") && (
                            <div>
                                <label style={{ fontSize: '0.9rem', fontWeight: '700', color: '#334155', display: 'block', marginBottom: '8px' }}>Filter by Month (Optional)</label>
                                <input 
                                    type="month" 
                                    value={reportMonth} 
                                    onChange={(e) => setReportMonth(e.target.value)} 
                                    style={{ width: '100%', padding: '12px 15px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', background: '#f8fafc', fontSize: '1rem' }} 
                                />
                            </div>
                        )}
                        
                        <button type="submit" disabled={isGenerating} style={{ background: '#0284c7', color: 'white', border: 'none', padding: '15px', borderRadius: '8px', fontWeight: 'bold', fontSize: '1.05rem', cursor: isGenerating ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginTop: '10px', transition: '0.2s', opacity: isGenerating ? 0.7 : 1 }}>
                            {isGenerating ? <Loader2 size={20} className="animate-spin"/> : <Download size={20} />} 
                            {isGenerating ? "Processing Data..." : "Generate & Download CSV"}
                        </button>
                    </form>
                </div>

                {/* Previous Reports History */}
                <div className="card" style={{ padding: '30px', background: 'white', borderRadius: '15px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '15px', marginBottom: '20px' }}>
                        <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.3rem', color: '#0f172a' }}>
                            <BarChart2 size={24} color="#10b981" /> Current Session Downloads
                        </h4>
                    </div>
                    
                    {reportHistory.length > 0 ? (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ background: '#f8fafc', color: '#475569', fontSize: '0.85rem' }}>
                                        <th style={{ padding: '12px', borderBottom: '2px solid #e2e8f0' }}>Report Name</th>
                                        <th style={{ padding: '12px', borderBottom: '2px solid #e2e8f0' }}>Generated On</th>
                                        <th style={{ padding: '12px', borderBottom: '2px solid #e2e8f0', textAlign: 'right' }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reportHistory.map((report, idx) => (
                                        <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                            <td style={{ padding: '15px', fontWeight: '600', color: '#1e293b' }}>{report.name}</td>
                                            <td style={{ padding: '15px', color: '#64748b', fontSize: '0.9rem' }}>{report.date}</td>
                                            <td style={{ padding: '15px', textAlign: 'right' }}>
                                                <button onClick={() => downloadCSV(report.data, report.fileName)} style={{ border: '1px solid #bae6fd', background: '#f0f9ff', color: '#0284c7', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                                    <Download size={14}/> Re-Download
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div style={{ padding: '40px 20px', textAlign: 'center', background: '#f8fafc', borderRadius: '10px', border: '2px dashed #cbd5e1', color: '#64748b' }}>
                            <FileText size={30} style={{ opacity: 0.4, margin: '0 auto 10px' }} />
                            <p style={{ margin: 0, fontSize: '0.95rem' }}>Reports downloaded during this session will appear here.</p>
                        </div>
                    )}
                </div>

            </div>
        </DashboardLayout>
    );
};

export default LibraryReports;