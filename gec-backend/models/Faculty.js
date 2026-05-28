const mongoose = require('mongoose'); // Import Mongoose to interact with MongoDB

// -----------------------------------------------------------------------------
// FACULTY SCHEMA: Defines the structure for storing staff/faculty data in the database
// -----------------------------------------------------------------------------
const facultySchema = new mongoose.Schema({
    name: { type: String, required: true },
    empId: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    department: { type: String, required: true },
    role: { 
        type: String, 
        enum: ['faculty', 'hod', 'academic_incharge', 'technical_assistant'], 
        required: true 
    },
    
    additionalRoles: { type: [String], default: [] },
    secondaryDepartment: { type: String, default: "" }, 
    
    profilePhoto: { type: String, default: null },
    qualification: { type: String, default: "" },

    mobile: { type: String, default: "" },
    joiningDate: { type: Date, default: Date.now },
    activityLogs: [{
        action: String, 
        date: { type: Date, default: Date.now } 
    }],
    
    
    password: { type: String, required: true }

}, { timestamps: true }); 

module.exports = mongoose.model('Faculty', facultySchema);