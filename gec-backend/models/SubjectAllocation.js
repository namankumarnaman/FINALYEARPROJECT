const mongoose = require('mongoose');

const subjectAllocationSchema = new mongoose.Schema({
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', required: true },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
    branch: { type: String, required: true },
    semester: { type: Number, required: true },
    assignedByHod: { type: mongoose.Schema.Types.ObjectId, required: true },
    
    status: { type: String, default: 'Pending', enum: ['Pending', 'Accepted', 'Rejected'] }
}, { timestamps: true });

// Taki ek teacher ko ek hi semester me wahi subject dubara assign na ho
subjectAllocationSchema.index({ faculty: 1, subject: 1, branch: 1, semester: 1 }, { unique: true });

module.exports = mongoose.model('SubjectAllocation', subjectAllocationSchema);