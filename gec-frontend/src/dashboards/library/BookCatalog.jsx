import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { BookMarked, Plus, Search, Upload, Download, Trash2, Loader2, Eye, X, BookOpen, User, Hash, Layers, Calendar, DollarSign, AlertCircle } from "lucide-react";

const BookCatalog = () => {
    const { token } = useAuth();
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [message, setMessage] = useState({ text: "", type: "" });
    const [uploading, setUploading] = useState(false);
    
    const [showAddModal, setShowAddModal] = useState(false);
    const [newBook, setNewBook] = useState({ title: "", author: "", isbn: "", totalCopies: 1, pgCount: "", publication: "", publicationYear: "", cost: "", purchaseDate: "" });
    
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [historyData, setHistoryData] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);

    const fileInputRef = useRef(null);

    const showMessage = (text, type) => {
        setMessage({ text, type });
        setTimeout(() => setMessage({ text: "", type: "" }), 5000);
    };

    const fetchBooks = async () => {
        setLoading(true);
        try {
            const res = await axios.get("http://127.0.0.1:5000/api/library/books", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setBooks(res.data);
        } catch (error) {
            showMessage("Failed to load books from database.", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchBooks();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    const handleDownloadTemplate = () => {
        const headers = "title,author,isbn,totalCopies,pgCount,publication,publicationYear,cost,purchaseDate(DD-MM-YYYY)\n";
        const blob = new Blob([headers], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", "Library_Upload_Format.csv");
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showMessage("Clean CSV Format downloaded successfully.", "success");
    };

    const handleFileUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;
        setUploading(true);
        const formData = new FormData();
        formData.append("file", file);
        try {
            const res = await axios.post("http://127.0.0.1:5000/api/library/upload-books", formData, {
                headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" }
            });
            showMessage(res.data.message, "success");
            fetchBooks(); 
        } catch (error) {
            showMessage("Upload failed. Please check your CSV format.", "error");
        } finally {
            setUploading(false);
            if(fileInputRef.current) fileInputRef.current.value = ""; 
        }
    };

    const handleAddBook = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post("http://127.0.0.1:5000/api/library/add-book", newBook, {
                headers: { Authorization: `Bearer ${token}` }
            });
            showMessage(res.data.message, "success");
            setShowAddModal(false);
            setNewBook({ title: "", author: "", isbn: "", totalCopies: 1, pgCount: "", publication: "", publicationYear: "", cost: "", purchaseDate: "" });
            fetchBooks();
        } catch (error) {
            alert(error.response?.data?.message || "Error saving book.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Confirm deletion of this book?")) return;
        try {
            await axios.delete(`http://127.0.0.1:5000/api/library/book/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            showMessage("Book removed from catalog.", "success");
            setBooks(books.filter(book => book._id !== id));
        } catch (error) {
            showMessage("Error deleting book.", "error");
        }
    };

    const handleViewHistory = async (bookId) => {
        setShowHistoryModal(true);
        setHistoryLoading(true);
        try {
            const res = await axios.get(`http://127.0.0.1:5000/api/library/book-history/${bookId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setHistoryData(res.data);
        } catch (error) {
            console.error("Failed to fetch history.");
        } finally {
            setHistoryLoading(false);
        }
    };

    const filteredBooks = books.filter(book => 
        (book.title?.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (book.isbn?.includes(searchQuery)) ||
        (book.author?.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (book.publication?.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <DashboardLayout title="Book Catalog" role="library">
            
            {message.text && (
                <div style={{ padding: '12px 20px', marginBottom: '20px', borderRadius: '8px', fontWeight: '700', fontSize: '0.9rem',
                    background: message.type === 'success' ? '#ecfdf5' : '#fef2f2', color: message.type === 'success' ? '#059669' : '#dc2626', borderLeft: `5px solid ${message.type === 'success' ? '#059669' : '#dc2626'}`, boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                }}>
                    {message.text}
                </div>
            )}

            <div className="card" style={{ background: 'white', borderRadius: '15px', padding: '30px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}>
                
                {/* Restored Header: Title on Left, Buttons on Right */}
                <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', borderBottom: '1px solid #f1f5f9', paddingBottom: '20px', marginBottom: '20px' }}>
                    <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px', color: '#0f172a', fontSize: '1.4rem' }}>
                        <BookMarked size={26} color="#0284c7"/> Library Inventory
                    </h4>
                    
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        <button onClick={handleDownloadTemplate} style={{ background: '#fff', color: '#475569', border: '1px solid #cbd5e1', padding: '10px 18px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', transition: '0.2s' }} onMouseEnter={e => e.target.style.background='#f8fafc'} onMouseLeave={e => e.target.style.background='#fff'}>
                            <Download size={18} /> Get Upload Format
                        </button>
                        
                        <input type="file" accept=".csv" style={{ display: 'none' }} ref={fileInputRef} onChange={handleFileUpload} />
                        
                        <button onClick={() => fileInputRef.current.click()} disabled={uploading} style={{ background: '#10b981', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '700' }}>
                            {uploading ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />} Bulk CSV Upload
                        </button>

                        <button onClick={() => setShowAddModal(true)} style={{ background: '#0284c7', color: 'white', border: 'none', padding: '10px 18px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '700' }}>
                            <Plus size={18} /> Add Single Book
                        </button>
                    </div>
                </div>

                {/* Professional Warning Note (Moved below the header line) */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', background: '#fffbeb', padding: '12px 15px', borderRadius: '8px', borderLeft: '4px solid #f59e0b', marginBottom: '25px' }}>
                    <AlertCircle size={18} color="#d97706" style={{ marginTop: '2px', flexShrink: 0 }} />
                    <p style={{ margin: 0, fontSize: '0.85rem', color: '#92400e', lineHeight: '1.5' }}>
                        <strong>Important Note for CSV Uploads:</strong> Please do not alter, rename, or delete any column headers in the downloaded template. Modifying the structure may result in data synchronization failures and database errors.
                    </p>
                </div>

                {/* Search Bar */}
                <div style={{ display: 'flex', gap: '12px', marginBottom: '25px' }}>
                    <div style={{ position: 'relative', flex: 1 }}>
                        <Search size={20} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                        <input 
                            type="text" 
                            placeholder="Quick search by ISBN, Title, Author, Publication..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{ width: '100%', padding: '12px 12px 12px 42px', borderRadius: '10px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '1rem', transition: '0.2s' }} 
                            onFocus={e => e.target.style.borderColor = '#0284c7'}
                            onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                        />
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '1000px' }}>
                        <thead>
                            <tr style={{ background: '#f8fafc', color: '#475569', borderBottom: '2px solid #e2e8f0', whiteSpace: 'nowrap' }}>
                                <th style={{ padding: '15px' }}>Sl No.</th>
                                <th style={{ padding: '15px' }}>ISBN / Accession</th>
                                <th style={{ padding: '15px' }}>Book Details</th>
                                <th style={{ padding: '15px' }}>Publication Info</th>
                                <th style={{ padding: '15px', textAlign: 'center' }}>Cost (₹)</th>
                                <th style={{ padding: '15px', textAlign: 'center' }}>Total Copies</th>
                                <th style={{ padding: '15px', textAlign: 'center' }}>Available</th>
                                <th style={{ padding: '15px', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="8" style={{ textAlign: 'center', padding: '50px' }}><Loader2 size={40} className="animate-spin" style={{ margin: '0 auto 10px', color: '#0284c7' }} /><p style={{color:'#64748b', fontWeight:'600'}}>Syncing Inventory...</p></td></tr>
                            ) : filteredBooks.length === 0 ? (
                                <tr><td colSpan="8" style={{ textAlign: 'center', padding: '50px', color: '#94a3b8', fontStyle: 'italic' }}>No records found matching your query.</td></tr>
                            ) : (
                                filteredBooks.map((book, index) => (
                                    <tr key={book._id} style={{ borderBottom: '1px solid #f1f5f9', transition: '0.2s' }} onMouseEnter={e => e.currentTarget.style.background='#fcfdfe'} onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                                        <td style={{ padding: '15px', color: '#94a3b8', fontWeight: 'bold' }}>{index + 1}</td>
                                        <td style={{ padding: '15px', color: '#0284c7', fontWeight: '700' }}>{book.isbn}</td>
                                        <td style={{ padding: '15px' }}>
                                            <div style={{ color: '#1e293b', fontWeight: '700', fontSize: '1rem', marginBottom: '4px' }}>{book.title}</div>
                                            <div style={{ color: '#64748b', fontSize: '0.85rem' }}>By {book.author}</div>
                                            {book.pgCount && <div style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '2px' }}>Pages: {book.pgCount}</div>}
                                        </td>
                                        <td style={{ padding: '15px' }}>
                                            <div style={{ color: '#475569', fontSize: '0.9rem', fontWeight: '600' }}>{book.publication || "N/A"}</div>
                                            {book.publicationYear && <div style={{ color: '#64748b', fontSize: '0.8rem' }}>Year: {book.publicationYear}</div>}
                                        </td>
                                        <td style={{ padding: '15px', textAlign: 'center', color: '#1e293b', fontWeight: '600' }}>
                                            {book.cost ? `₹${book.cost}` : "-"}
                                        </td>
                                        <td style={{ padding: '15px', textAlign: 'center', fontWeight: '700', color: '#1e293b', fontSize: '1.05rem' }}>
                                            {book.totalCopies}
                                        </td>
                                        <td style={{ padding: '15px', textAlign: 'center' }}>
                                            <span style={{ 
                                                background: book.availableCopies > 0 ? '#dcfce7' : '#fee2e2', 
                                                color: book.availableCopies > 0 ? '#16a34a' : '#dc2626', 
                                                padding: '5px 12px', 
                                                borderRadius: '12px', 
                                                fontSize: '0.9rem', 
                                                fontWeight: '800',
                                                display: 'inline-block',
                                                minWidth: '35px'
                                            }}>
                                                {book.availableCopies}
                                            </span>
                                        </td>
                                        <td style={{ padding: '15px', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                                                <button onClick={() => handleViewHistory(book._id)} style={{ background: '#f0f9ff', color: '#0284c7', border: '1px solid #bae6fd', padding: '8px', borderRadius: '8px', cursor: 'pointer', transition: '0.2s' }} title="View Issue History">
                                                    <Eye size={18} />
                                                </button>
                                                <button onClick={() => handleDelete(book._id)} style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca', padding: '8px', borderRadius: '8px', cursor: 'pointer', transition: '0.2s' }} title="Remove Book">
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* UPGRADED ADD BOOK MODAL */}
            {showAddModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.7)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', backdropFilter: 'blur(4px)' }}>
                    <div style={{ background: 'white', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '650px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3 style={{ margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '10px' }}><Plus size={22} color="#0284c7"/> Register New Book</h3>
                            <button onClick={() => setShowAddModal(false)} style={{ border: 'none', background: '#f1f5f9', color: '#64748b', padding: '5px', borderRadius: '50%', cursor: 'pointer' }}><X size={20}/></button>
                        </div>
                        <form onSubmit={handleAddBook} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label style={{ fontSize: '0.85rem', fontWeight: '700', color: '#475569' }}>Book Title *</label>
                                    <div style={{ position: 'relative' }}>
                                        <BookOpen size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                                        <input type="text" placeholder="e.g. Let Us C" required value={newBook.title} onChange={e => setNewBook({...newBook, title: e.target.value})} style={{ width: '100%', padding: '10px 10px 10px 38px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}/>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label style={{ fontSize: '0.85rem', fontWeight: '700', color: '#475569' }}>Author Name *</label>
                                    <div style={{ position: 'relative' }}>
                                        <User size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                                        <input type="text" placeholder="e.g. Yashavant Kanetkar" required value={newBook.author} onChange={e => setNewBook({...newBook, author: e.target.value})} style={{ width: '100%', padding: '10px 10px 10px 38px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}/>
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label style={{ fontSize: '0.85rem', fontWeight: '700', color: '#475569' }}>ISBN / Accession Number *</label>
                                    <div style={{ position: 'relative' }}>
                                        <Hash size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                                        <input type="text" placeholder="Unique ISBN ID" required value={newBook.isbn} onChange={e => setNewBook({...newBook, isbn: e.target.value})} style={{ width: '100%', padding: '10px 10px 10px 38px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}/>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label style={{ fontSize: '0.85rem', fontWeight: '700', color: '#475569' }}>Total Copies *</label>
                                    <div style={{ position: 'relative' }}>
                                        <Layers size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                                        <input type="number" required min="1" value={newBook.totalCopies} onChange={e => setNewBook({...newBook, totalCopies: e.target.value})} style={{ width: '100%', padding: '10px 10px 10px 38px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}/>
                                    </div>
                                    <small style={{ color: '#64748b', fontSize: '0.75rem' }}>*If ISBN exists, copies will be added to the old stock.</small>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label style={{ fontSize: '0.85rem', fontWeight: '700', color: '#475569' }}>Publication</label>
                                    <input type="text" placeholder="e.g. BPB Pub" value={newBook.publication} onChange={e => setNewBook({...newBook, publication: e.target.value})} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}/>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label style={{ fontSize: '0.85rem', fontWeight: '700', color: '#475569' }}>Pub. Year</label>
                                    <input type="text" placeholder="e.g. 2021" value={newBook.publicationYear} onChange={e => setNewBook({...newBook, publicationYear: e.target.value})} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}/>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label style={{ fontSize: '0.85rem', fontWeight: '700', color: '#475569' }}>Pg Count</label>
                                    <input type="number" placeholder="e.g. 450" value={newBook.pgCount} onChange={e => setNewBook({...newBook, pgCount: e.target.value})} style={{ padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}/>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label style={{ fontSize: '0.85rem', fontWeight: '700', color: '#475569' }}>Cost (₹)</label>
                                    <div style={{ position: 'relative' }}>
                                        <DollarSign size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                                        <input type="number" placeholder="e.g. 600" value={newBook.cost} onChange={e => setNewBook({...newBook, cost: e.target.value})} style={{ width: '100%', padding: '10px 10px 10px 38px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none' }}/>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label style={{ fontSize: '0.85rem', fontWeight: '700', color: '#475569' }}>Purchase Date</label>
                                    <div style={{ position: 'relative' }}>
                                        <Calendar size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                                        <input type="date" value={newBook.purchaseDate} onChange={e => setNewBook({...newBook, purchaseDate: e.target.value})} style={{ width: '100%', padding: '10px 10px 10px 38px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontFamily: 'inherit' }}/>
                                    </div>
                                </div>
                            </div>

                            <button type="submit" style={{ padding: '12px', background: '#0284c7', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '700', fontSize: '1rem', marginTop: '10px', boxShadow: '0 4px 6px -1px rgba(2, 132, 199, 0.3)' }}>
                                Add Book Data
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* ISSUE HISTORY MODAL */}
            {showHistoryModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(15, 23, 42, 0.7)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', backdropFilter: 'blur(4px)' }}>
                    <div style={{ background: 'white', padding: '30px', borderRadius: '16px', width: '90%', maxWidth: '650px', maxHeight: '85vh', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3 style={{ margin: 0, color: '#0f172a' }}>Issue History Details</h3>
                            <button onClick={() => setShowHistoryModal(false)} style={{ border: 'none', background: '#f1f5f9', color: '#64748b', padding: '5px', borderRadius: '50%', cursor: 'pointer' }}><X size={20}/></button>
                        </div>
                        {historyLoading ? <div style={{textAlign:'center', padding:'30px'}}><Loader2 className="animate-spin" size={30} style={{margin:'0 auto', color:'#0284c7'}}/><p>Fetching logs...</p></div> : historyData.length === 0 ? <div style={{textAlign:'center', padding:'30px', background:'#f8fafc', borderRadius:'10px', color:'#94a3b8'}}>This specific book has no recorded issue transactions.</div> : (
                            <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: '2px solid #f1f5f9', color: '#64748b', fontSize: '0.85rem' }}>
                                        <th style={{ padding: '12px' }}>Student Name</th>
                                        <th style={{ padding: '12px' }}>Reg No.</th>
                                        <th style={{ padding: '12px' }}>Issued On</th>
                                        <th style={{ padding: '12px', textAlign: 'center' }}>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {historyData.map((h, i) => (
                                        <tr key={i} style={{ borderBottom: '1px solid #f8fafc' }}>
                                            <td style={{ padding: '12px', fontWeight: '600', color: '#1e293b' }}>{h.student?.name || '---'}</td>
                                            <td style={{ padding: '12px', color: '#64748b' }}>{h.student?.regNo || '---'}</td>
                                            <td style={{ padding: '12px', color: '#64748b' }}>{new Date(h.issueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                                            <td style={{ padding: '12px', textAlign: 'center' }}>
                                                <span style={{ 
                                                    padding: '3px 10px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold',
                                                    background: h.status === 'Issued' ? '#fff7ed' : '#f0fdf4',
                                                    color: h.status === 'Issued' ? '#ea580c' : '#16a34a'
                                                }}>{h.status}</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            )}

        </DashboardLayout>
    );
};

export default BookCatalog;