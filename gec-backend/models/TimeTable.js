const mongoose = require('mongoose');

const timeTableSchema = new mongoose.Schema({
    department: { type: String, required: true },
    semester: { type: String, required: true },
    day: { type: String, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], required: true },
    periodId: { type: String, required: true },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' }, 
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty' }, 
    
    roomNumber: { type: String, required: true },
    type: { type: String } // Theory, Lab, Other
}, { timestamps: true });

module.exports = mongoose.model('TimeTable', timeTableSchema);