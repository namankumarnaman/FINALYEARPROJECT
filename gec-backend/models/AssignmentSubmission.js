const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
    assignment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    fileUrl: { type: String, required: true }, // Student ka answer PDF
    status: { type: String, enum: ['Submitted', 'Graded', 'Rejected'], default: 'Submitted' },
    marks: { type: Number, default: 0 },
    feedback: { type: String }, // Faculty ka comment (e.g., "Good", ya "Resubmit")
}, { timestamps: true });

module.exports = mongoose.model('AssignmentSubmission', submissionSchema);