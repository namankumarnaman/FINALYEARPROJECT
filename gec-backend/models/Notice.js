const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: {
        type: String,
        enum: ['Notice', 'Tender', 'Placement', 'Award', 'Meeting', 'News', 'Circular'],
        default: 'Notice'
    },
    audience: { type: String, required: true },
    department: { type: String, default: 'Global' },
    issuedByRole: { 
        type: String, 
        enum: ['Principal', 'HOD', 'Admin', 'Academic_Incharge'], 
        required: true 
    },
    fileUrl: { type: String, default: null }, 
    isNewBadge: { type: Boolean, default: false }, // 🌟 NAYA: Home page ke liye 'New' badge
    publishedBy: { type: mongoose.Schema.Types.ObjectId, required: true },
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Notice', noticeSchema);