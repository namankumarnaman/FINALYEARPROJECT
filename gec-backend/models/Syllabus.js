// models/Syllabus.js
const mongoose = require('mongoose');

const syllabusSchema = new mongoose.Schema({
    branch: { type: String, required: true },
    semester: { type: Number, required: true },
    fileUrl: { type: String, required: true }, // Cloudinary URL
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Syllabus', syllabusSchema);