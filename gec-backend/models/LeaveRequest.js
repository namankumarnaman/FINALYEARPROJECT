const mongoose = require('mongoose');

const leaveSchema = new mongoose.Schema({
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', required: true },
    department: { type: String, required: true },
    leaveType: { type: String, required: true },
    fromDate: { type: Date, required: true },
    toDate: { type: Date, required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
    
    // HOD Action Details
    actionType: { type: String, enum: ['Substitute', 'CancelClasses', 'Pending'], default: 'Pending' },
    substituteFaculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', default: null },
    hodRemarks: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('LeaveRequest', leaveSchema);