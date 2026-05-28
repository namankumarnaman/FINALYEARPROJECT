import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DashboardLayout from '../../layouts/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { Image, Trash2, AlertCircle, CheckCircle, Video, PlayCircle, Newspaper, FileText } from 'lucide-react';

const WebsiteCMS = () => {
    const { token } = useAuth();
    const [activeTab, setActiveTab] = useState('slider'); 

    const [sliders, setSliders] = useState([]);
    const [gallery, setGallery] = useState([]);
    const [videos, setVideos] = useState([]);
    const [mediaCoverages, setMediaCoverages] = useState([]);
    
    const [loading, setLoading] = useState(false);
    const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

    const [sliderForm, setSliderForm] = useState({ title: '', subtitle: '', image: null });
    // ALBUM STATE ADDED HERE
    const [galleryForm, setGalleryForm] = useState({ image: null, album: 'General Campus' });
    const [videoForm, setVideoForm] = useState({ title: '', youtubeId: '' });
    const [mediaForm, setMediaForm] = useState({ title: '', description: '', date: '', publisher: '', link: '' });

    useEffect(() => {
        const fetchCMSData = async () => {
            try {
                const [slideRes, galleryRes, videoRes, mediaRes] = await Promise.all([
                    axios.get('http://127.0.0.1:5000/api/cms/sliders'),
                    axios.get('http://127.0.0.1:5000/api/cms/gallery/images'),
                    axios.get('http://127.0.0.1:5000/api/cms/gallery/videos'),
                    axios.get('http://127.0.0.1:5000/api/cms/gallery/media-coverages')
                ]);
                setSliders(slideRes.data);
                setGallery(galleryRes.data);
                setVideos(videoRes.data);
                setMediaCoverages(mediaRes.data);
            } catch (err) {
                console.error("Failed to fetch CMS Data");
            }
        };
        fetchCMSData();
    }, []);

    const showMsg = (type, text) => {
        setStatusMsg({ type, text });
        setTimeout(() => setStatusMsg({ type: '', text: '' }), 4000);
    };

    // ==========================================
    // HANDLERS FOR SLIDER
    // ==========================================
    const handleSliderSubmit = async (e) => {
        e.preventDefault();
        if (!sliderForm.image) return showMsg('error', 'Please select an image for the slider.');
        
        setLoading(true);
        const formData = new FormData();
        formData.append('title', sliderForm.title);
        formData.append('subtitle', sliderForm.subtitle);
        formData.append('sliderImage', sliderForm.image); 

        try {
            const res = await axios.post('http://127.0.0.1:5000/api/cms/sliders', formData, { 
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
            });
            setSliders([...sliders, res.data.slider]);
            showMsg('success', 'Slider uploaded to Cloudinary successfully!');
            setSliderForm({ title: '', subtitle: '', image: null });
            document.getElementById('sliderFileInput').value = ""; 
        } catch (err) {
            showMsg('error', 'Failed to upload slider image.');
        } finally { setLoading(false); }
    };

    const handleDeleteSlider = async (id) => {
        if (!window.confirm('Delete this slider image from website?')) return;
        try {
            await axios.delete(`http://127.0.0.1:5000/api/cms/sliders/${id}`, { headers: { Authorization: `Bearer ${token}` }});
            setSliders(sliders.filter(s => s._id !== id));
            showMsg('success', 'Slider deleted.');
        } catch(err) { showMsg('error', 'Failed to delete slider.'); }
    };

    // ==========================================
    // UPDATED HANDLER FOR IMAGE GALLERY
    // ==========================================
    const handleGallerySubmit = async (e) => {
        e.preventDefault();
        if (!galleryForm.image) return showMsg('error', 'Please select an image for gallery.');

        setLoading(true);
        const formData = new FormData();
        formData.append('galleryImage', galleryForm.image);
        formData.append('album', galleryForm.album); // SENDING ALBUM TO BACKEND

        try {
            const res = await axios.post('http://127.0.0.1:5000/api/cms/gallery', formData, { 
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }
            });
            setGallery([res.data.image, ...gallery]);
            showMsg('success', 'Image added to Gallery!');
            setGalleryForm({ ...galleryForm, image: null }); // Keep album name for next upload
            document.getElementById('galleryFileInput').value = "";
        } catch(err) {
            showMsg('error', 'Failed to upload to gallery.');
        } finally { setLoading(false); }
    };

    const handleDeleteGallery = async (id) => {
        if (!window.confirm('Remove this photo from gallery and Cloudinary?')) return;
        try {
            await axios.delete(`http://127.0.0.1:5000/api/cms/gallery/${id}`, { headers: { Authorization: `Bearer ${token}` }});
            setGallery(gallery.filter(g => g._id !== id));
            showMsg('success', 'Image deleted completely.');
        } catch(err){ showMsg('error', 'Failed to delete from gallery.'); }
    };

    // ==========================================
    // HANDLERS FOR VIDEOS (YOUTUBE)
    // ==========================================
    const handleVideoSubmit = async (e) => {
        e.preventDefault();
        if (!videoForm.title || !videoForm.youtubeId) return showMsg('error', 'Title and YouTube ID are required.');
        setLoading(true);
        try {
            const res = await axios.post('http://127.0.0.1:5000/api/cms/gallery/videos', videoForm, { 
                headers: { Authorization: `Bearer ${token}` }
            });
            setVideos([res.data.video, ...videos]);
            showMsg('success', 'Video published successfully!');
            setVideoForm({ title: '', youtubeId: '' });
        } catch(err) { showMsg('error', 'Failed to publish video.'); } 
        finally { setLoading(false); }
    };

    const handleDeleteVideo = async (id) => {
        if (!window.confirm('Delete this video?')) return;
        try {
            await axios.delete(`http://127.0.0.1:5000/api/cms/gallery/videos/${id}`, { headers: { Authorization: `Bearer ${token}` }});
            setVideos(videos.filter(v => v._id !== id));
            showMsg('success', 'Video removed.');
        } catch(err){ showMsg('error', 'Failed to delete video.'); }
    };

    // ==========================================
    // HANDLERS FOR MEDIA COVERAGES
    // ==========================================
    const handleMediaSubmit = async (e) => {
        e.preventDefault();
        if (!mediaForm.title || !mediaForm.date) return showMsg('error', 'Title and Date are required.');
        setLoading(true);
        try {
            const res = await axios.post('http://127.0.0.1:5000/api/cms/gallery/media-coverages', mediaForm, { 
                headers: { Authorization: `Bearer ${token}` }
            });
            setMediaCoverages([res.data.mediaCoverage, ...mediaCoverages]);
            showMsg('success', 'Media coverage published!');
            setMediaForm({ title: '', description: '', date: '', publisher: '', link: '' });
        } catch(err) { showMsg('error', 'Failed to publish media coverage.'); } 
        finally { setLoading(false); }
    };

    const handleDeleteMedia = async (id) => {
        if (!window.confirm('Delete this media coverage?')) return;
        try {
            await axios.delete(`http://127.0.0.1:5000/api/cms/gallery/media-coverages/${id}`, { headers: { Authorization: `Bearer ${token}` }});
            setMediaCoverages(mediaCoverages.filter(m => m._id !== id));
            showMsg('success', 'Media coverage removed.');
        } catch(err){ showMsg('error', 'Failed to delete media coverage.'); }
    };

    return (
        <DashboardLayout title="Website Content Management" role="principal">
            
            {statusMsg.text && (
                <div style={{ padding: '12px 15px', marginBottom: '20px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', background: statusMsg.type === 'error' ? '#fef2f2' : '#f0fdf4', color: statusMsg.type === 'error' ? '#ef4444' : '#16a34a', border: `1px solid ${statusMsg.type === 'error' ? '#fca5a5' : '#bbf7d0'}` }}>
                    {statusMsg.type === 'error' ? <AlertCircle size={20} /> : <CheckCircle size={20} />}
                    {statusMsg.text}
                </div>
            )}

            {/* MAIN TAB NAVIGATION */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '25px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
                <button onClick={() => setActiveTab('slider')} style={{ background: activeTab === 'slider' ? '#0284c7' : '#f1f5f9', color: activeTab === 'slider' ? 'white' : '#64748b', border: 'none', padding: '10px 15px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Image size={18} /> Home Sliders
                </button>
                <button onClick={() => setActiveTab('gallery')} style={{ background: activeTab === 'gallery' ? '#0284c7' : '#f1f5f9', color: activeTab === 'gallery' ? 'white' : '#64748b', border: 'none', padding: '10px 15px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Image size={18} /> Photo Gallery
                </button>
                <button onClick={() => setActiveTab('videos')} style={{ background: activeTab === 'videos' ? '#0284c7' : '#f1f5f9', color: activeTab === 'videos' ? 'white' : '#64748b', border: 'none', padding: '10px 15px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Video size={18} /> Video Gallery
                </button>
                <button onClick={() => setActiveTab('media')} style={{ background: activeTab === 'media' ? '#0284c7' : '#f1f5f9', color: activeTab === 'media' ? 'white' : '#64748b', border: 'none', padding: '10px 15px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Newspaper size={18} /> Media Coverages
                </button>
            </div>

            {/* ======================================================== */}
            {/* 1. SLIDER MANAGEMENT TAB */}
            {/* ======================================================== */}
            {activeTab === 'slider' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px', alignItems: 'start' }}>
                    <div className="card" style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <h4 style={{ margin: '0 0 15px 0', color: '#1e293b', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>Upload New Slider Image</h4>
                        <form onSubmit={handleSliderSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <input type="text" value={sliderForm.title} onChange={e => setSliderForm({...sliderForm, title: e.target.value})} placeholder="Main Title (Optional)" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                            <textarea value={sliderForm.subtitle} onChange={e => setSliderForm({...sliderForm, subtitle: e.target.value})} placeholder="Subtitle / Caption (Optional)" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', minHeight: '60px' }}></textarea>
                            <input type="file" id="sliderFileInput" accept="image/*" onChange={e => setSliderForm({...sliderForm, image: e.target.files[0]})} required style={{ padding: '8px', border: '1px dashed #cbd5e1', borderRadius: '6px' }} />
                            <button type="submit" disabled={loading} style={{ background: '#10b981', color: 'white', border: 'none', padding: '12px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                                {loading ? 'Uploading...' : 'Publish Slider'}
                            </button>
                        </form>
                    </div>

                    <div className="card" style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <h4 style={{ margin: '0 0 15px 0', color: '#1e293b' }}>Active Sliders</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                            {sliders.map((s, idx) => (
                                <div key={s._id} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden', position: 'relative' }}>
                                    <div style={{ height: '120px', background: '#f1f5f9' }}><img src={s.imageUrl} alt="Slider" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
                                    <div style={{ padding: '10px' }}>
                                        <p style={{ margin: '0 0 5px 0', fontWeight: 'bold', fontSize: '0.9rem' }}>{s.title || `Slider ${idx+1}`}</p>
                                    </div>
                                    <button onClick={() => handleDeleteSlider(s._id)} style={{ position: 'absolute', top: '5px', right: '5px', background: '#ef4444', color: 'white', border: 'none', padding: '6px', borderRadius: '4px', cursor: 'pointer' }}><Trash2 size={14} /></button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* ======================================================== */}
            {/* 2. PHOTO GALLERY TAB (UPDATED WITH ALBUM INPUT) */}
            {/* ======================================================== */}
            {activeTab === 'gallery' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px', alignItems: 'start' }}>
                     <div className="card" style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <h4 style={{ margin: '0 0 15px 0', color: '#1e293b', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>Upload Gallery Image</h4>
                        <form onSubmit={handleGallerySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div>
                                <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>Event / Album Name <span style={{color:'red'}}>*</span></label>
                                <input type="text" value={galleryForm.album} onChange={e => setGalleryForm({...galleryForm, album: e.target.value})} placeholder="e.g. Freshers 2026" required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', marginTop: '5px' }} />
                            </div>
                            <input type="file" id="galleryFileInput" accept="image/*" onChange={e => setGalleryForm({...galleryForm, image: e.target.files[0]})} required style={{ padding: '8px', border: '1px dashed #cbd5e1', borderRadius: '6px' }} />
                            <button type="submit" disabled={loading} style={{ background: '#8b5cf6', color: 'white', border: 'none', padding: '12px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                                {loading ? 'Uploading...' : 'Add to Album'}
                            </button>
                        </form>
                    </div>

                    <div className="card" style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <h4 style={{ margin: '0 0 15px 0', color: '#1e293b' }}>Gallery Images</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px' }}>
                            {gallery.map((g) => (
                                <div key={g._id} style={{ position: 'relative', height: '120px', border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
                                    <img src={g.url} alt="Gallery item" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    <div style={{ position: 'absolute', bottom: 0, width: '100%', background: 'rgba(0,0,0,0.6)', color: 'white', padding: '4px', fontSize: '0.75rem', textAlign: 'center' }}>
                                        {g.album || 'General Campus'}
                                    </div>
                                    <button onClick={() => handleDeleteGallery(g._id)} style={{ position: 'absolute', top: '5px', right: '5px', background: '#ef4444', color: 'white', border: 'none', padding: '4px', borderRadius: '4px', cursor: 'pointer' }}><Trash2 size={12} /></button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* ======================================================== */}
            {/* 3. VIDEO GALLERY TAB (YOUTUBE) */}
            {/* ======================================================== */}
            {activeTab === 'videos' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px', alignItems: 'start' }}>
                    <div className="card" style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <h4 style={{ margin: '0 0 15px 0', color: '#1e293b', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>Add YouTube Video</h4>
                        <form onSubmit={handleVideoSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div>
                                <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>Video Title <span style={{color:'red'}}>*</span></label>
                                <input type="text" value={videoForm.title} onChange={e => setVideoForm({...videoForm, title: e.target.value})} placeholder="e.g. Annual Fest 2026 Highlight" required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', marginTop: '5px' }} />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>YouTube Video ID <span style={{color:'red'}}>*</span></label>
                                <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: '2px 0 5px 0' }}>Example: For youtube.com/watch?v=<b>nU8ZbrBetgc</b>, enter <b>nU8ZbrBetgc</b></p>
                                <input type="text" value={videoForm.youtubeId} onChange={e => setVideoForm({...videoForm, youtubeId: e.target.value})} placeholder="e.g. nU8ZbrBetgc" required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                            </div>
                            
                            <button type="submit" disabled={loading} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '12px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                                {loading ? 'Saving...' : <><PlayCircle size={18}/> Publish Video</>}
                            </button>
                        </form>
                    </div>

                    <div className="card" style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <h4 style={{ margin: '0 0 15px 0', color: '#1e293b' }}>Published Videos</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                            {videos.map((vid) => (
                                <div key={vid._id} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden', position: 'relative' }}>
                                    <div style={{ height: '120px', background: '#000', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <img src={`https://img.youtube.com/vi/${vid.youtubeId}/hqdefault.jpg`} alt="Thumbnail" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: '0.7' }} />
                                        <PlayCircle size={30} color="white" style={{ position: 'absolute' }} />
                                    </div>
                                    <div style={{ padding: '10px' }}>
                                        <p style={{ margin: '0', fontWeight: 'bold', fontSize: '0.85rem', color: '#0f172a' }}>{vid.title}</p>
                                    </div>
                                    <button onClick={() => handleDeleteVideo(vid._id)} style={{ position: 'absolute', top: '5px', right: '5px', background: '#ef4444', color: 'white', border: 'none', padding: '6px', borderRadius: '4px', cursor: 'pointer' }} title="Delete">
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* ======================================================== */}
            {/* 4. MEDIA COVERAGES (NEWS) TAB */}
            {/* ======================================================== */}
            {activeTab === 'media' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px', alignItems: 'start' }}>
                    <div className="card" style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <h4 style={{ margin: '0 0 15px 0', color: '#1e293b', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>Post Media Coverage</h4>
                        <form onSubmit={handleMediaSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div>
                                <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>Headline / Title <span style={{color:'red'}}>*</span></label>
                                <input type="text" value={mediaForm.title} onChange={e => setMediaForm({...mediaForm, title: e.target.value})} placeholder="e.g. Excellent Placement Record at GEC Sheohar" required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', marginTop: '5px' }} />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>Publisher / Newspaper <span style={{color:'red'}}>*</span></label>
                                <input type="text" value={mediaForm.publisher} onChange={e => setMediaForm({...mediaForm, publisher: e.target.value})} placeholder="e.g. Dainik Jagran" required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', marginTop: '5px' }} />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>Date of Publication <span style={{color:'red'}}>*</span></label>
                                <input type="date" value={mediaForm.date} onChange={e => setMediaForm({...mediaForm, date: e.target.value})} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', marginTop: '5px' }} />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>Short Description</label>
                                <textarea value={mediaForm.description} onChange={e => setMediaForm({...mediaForm, description: e.target.value})} placeholder="Write a short summary..." style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', marginTop: '5px', minHeight: '60px' }}></textarea>
                            </div>
                            <div>
                                <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#64748b' }}>External Link (URL)</label>
                                <input type="url" value={mediaForm.link} onChange={e => setMediaForm({...mediaForm, link: e.target.value})} placeholder="https://..." style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', marginTop: '5px' }} />
                            </div>
                            
                            <button type="submit" disabled={loading} style={{ background: '#f59e0b', color: 'white', border: 'none', padding: '12px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                                {loading ? 'Saving...' : <><FileText size={18}/> Publish Media</>}
                            </button>
                        </form>
                    </div>

                    <div className="card" style={{ background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                        <h4 style={{ margin: '0 0 15px 0', color: '#1e293b' }}>Recent Media Coverages</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            {mediaCoverages.map((item) => (
                                <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', border: '1px solid #e2e8f0', borderRadius: '8px', background: '#f8fafc' }}>
                                    <div>
                                        <h4 style={{ margin: '0 0 5px 0', color: '#0f172a', fontSize: '1rem' }}>{item.title}</h4>
                                        <p style={{ margin: '0 0 8px 0', fontSize: '0.85rem', color: '#475569' }}>{item.description}</p>
                                        <div style={{ display: 'flex', gap: '15px', fontSize: '0.8rem', color: '#64748b', fontWeight: 'bold' }}>
                                            <span>📰 {item.publisher}</span>
                                            <span>📅 {new Date(item.date).toLocaleDateString()}</span>
                                            {item.link && <a href={item.link} target="_blank" rel="noreferrer" style={{color: '#0284c7'}}>Read More</a>}
                                        </div>
                                    </div>
                                    <button onClick={() => handleDeleteMedia(item._id)} style={{ background: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca', padding: '10px', borderRadius: '6px', cursor: 'pointer' }} title="Delete">
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

        </DashboardLayout>
    );
};

export default WebsiteCMS;