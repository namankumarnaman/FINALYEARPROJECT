const mongoose = require('mongoose');

const marksSchema = new mongoose.Schema({
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    subject: { type: String, required: true },
    subjectCode: { type: String, default: "N/A" },
    semester: { type: String, required: true },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', required: true },
    
    // Changed from Number to String to support "TBA" for unassigned marks
    midTerm: { type: String, default: "TBA" },
    assignment: { type: String, default: "TBA" },
    attendanceMarks: { type: String, default: "TBA" },
    total: { type: String, default: "TBA" }
}, { timestamps: true });

// Ensure one student gets only one marksheet per subject in a semester
marksSchema.index({ student: 1, subject: 1, semester: 1 }, { unique: true });

module.exports = mongoose.model('Marks', marksSchema);