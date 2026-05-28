const mongoose = require('mongoose');

// ============================================================================
// HOSTEL APPLICATION SCHEMA
// Defines the structure for storing student hostel requests and allocations.
// ============================================================================
const applicationSchema = new mongoose.Schema({
    student: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Student', 
        required: true 
    },
    distance: { 
        type: Number, 
        required: true 
    },
    roomPref: { 
        type: String, 
        enum: ['Single Bed', 'Triple Bed (Shared)'], 
        required: true 
    },
    status: { 
        type: String, 
        enum: ['Pending', 'Approved', 'Rejected', 'Waitlist', 'Evicted'], 
        default: 'Pending' 
    },
    allocatedRoom: { 
        type: Number 
    },
    // NAYI FIELD ADD KI GAYI HAI YAHAN 👇
    allocatedFloor: { 
        type: Number 
    },
    allocationReason: { 
        type: String, 
        default: '' 
    },
    appliedAt: { 
        type: Date, 
        default: Date.now 
    }
});

module.exports = mongoose.model('HostelApplication', applicationSchema);