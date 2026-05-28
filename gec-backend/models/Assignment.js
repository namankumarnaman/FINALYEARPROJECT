const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty', required: true },
    classData: { type: mongoose.Schema.Types.ObjectId, ref: 'SubjectAllocation', required: true }, // Link to branch/semester/subject
    title: { type: String, required: true },
    description: { type: String, required: true },
    deadline: { type: Date, required: true },
    maxMarks: { type: Number, required: true },
    fileUrl: { type: String }, // Agar faculty koi PDF question paper upload kare
}, { timestamps: true });

module.exports = mongoose.model('Assignment', assignmentSchema);