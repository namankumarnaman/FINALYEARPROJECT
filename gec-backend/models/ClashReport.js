const mongoose = require('mongoose');

const clashReportSchema = new mongoose.Schema({
    timeTableId: { type: mongoose.Schema.Types.ObjectId, ref: 'TimeTable', required: true },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ['Pending', 'Resolved'], default: 'Pending' }
}, { timestamps: true });

module.exports = mongoose.model('ClashReport', clashReportSchema);