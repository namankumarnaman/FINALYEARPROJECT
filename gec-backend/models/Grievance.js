const mongoose = require('mongoose');

const grievanceSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true }, 
    
    senderId: { type: mongoose.Schema.Types.ObjectId, required: true },
    senderName: { type: String, required: true },
    senderRole: { type: String, enum: ['student', 'faculty', 'hod'], required: true },
    senderDepartment: { type: String, required: true }, 
    senderRegNo: { type: String, default: 'N/A' },  
    senderSemester: { type: String, default: 'N/A' }, 

    receiverRole: { type: String, enum: ['hod', 'principal', 'library', 'hostel'], required: true },

    status: { type: String, enum: ['Pending', 'In Progress', 'Resolved', 'Rejected', 'Open'], default: 'Pending' },
    resolutionRemark: { type: String, default: '' },
    resolvedBy: { type: mongoose.Schema.Types.ObjectId }, 

    replies: [{
        sender: { type: String }, 
        text: { type: String },
        time: { type: Date, default: Date.now }
    }]

}, { timestamps: true });

module.exports = mongoose.model('Grievance', grievanceSchema);