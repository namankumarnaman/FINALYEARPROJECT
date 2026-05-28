const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema({
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', required: true },
    classData: { type: mongoose.Schema.Types.ObjectId, ref: 'SubjectAllocation', required: true },
    branch: { type: String, required: true },
    semester: { type: String, required: true },
    subjectName: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String },
    fileUrl: { type: String, required: true },
    documentType: { type: String, enum: ['Notes', 'Mid-Term PYQ', 'End-Term PYQ'], default: 'Notes' }
}, { timestamps: true });

module.exports = mongoose.model('StudyMaterial', materialSchema);