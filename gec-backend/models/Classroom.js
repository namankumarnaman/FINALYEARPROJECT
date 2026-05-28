const mongoose = require('mongoose');

const classroomSchema = new mongoose.Schema({
    roomNumber: { type: String, required: true, unique: true, trim: true },
    floor: { type: String, required: true },
    status: { type: String, enum: ['Active', 'Maintenance'], default: 'Active' }
}, { timestamps: true });

module.exports = mongoose.model('Classroom', classroomSchema);