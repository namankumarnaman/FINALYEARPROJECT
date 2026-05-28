const mongoose = require('mongoose'); // Import Mongoose to interact with the MongoDB database

// -----------------------------------------------------------------------------
// ATTENDANCE SCHEMA: Defines how attendance data is structured and saved in the database
// -----------------------------------------------------------------------------
const attendanceSchema = new mongoose.Schema({
    
    // Link to the specific student whose attendance is being marked
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    
    // Name of the subject being taught (e.g., "Data Structure", "Basic Electrical")
    subject: { type: String, required: true }, 
    
    // Date of the class, usually formatted as "YYYY-MM-DD"
    date: { type: String, required: true },    
    
    // The actual attendance result. It is strictly limited to either 'Present' or 'Absent'
    status: { type: String, enum: ['Present', 'Absent'], required: true },
    
    // Link to the specific Faculty member who took this attendance
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty' }, 
    
    // The semester for which this attendance is recorded
    semester: { type: String, required: true }

}, { timestamps: true }); // Automatically adds 'createdAt' and 'updatedAt' time records

// -----------------------------------------------------------------------------
// UNIQUE RULE (INDEX)
// This rule ensures that a student cannot be marked twice for the same subject on the exact same date.
// It prevents duplicate attendance errors in the database.
// -----------------------------------------------------------------------------
attendanceSchema.index({ student: 1, subject: 1, date: 1 }, { unique: true });

// Export the Attendance model so it can be used in your API routes to save or read data
module.exports = mongoose.model('Attendance', attendanceSchema);