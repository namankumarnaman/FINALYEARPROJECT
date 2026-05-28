const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
    student: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Student', 
        required: true 
    },
    roomNo: { 
        type: String, 
        required: true 
    },
    category: { 
        type: String, 
        enum: ['Electrical', 'Plumbing', 'Cleaning', 'Other'], 
        required: true 
    },
    description: { 
        type: String, 
        required: true 
    },
    status: { 
        type: String, 
        enum: ['Pending', 'Resolved'], 
        default: 'Pending' 
    },
    createdAt: { 
        type: Date, 
        default: Date.now 
    }
});

module.exports = mongoose.model('Complaint', complaintSchema);