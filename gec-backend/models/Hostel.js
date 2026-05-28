const mongoose = require('mongoose'); // Import Mongoose to interact with the MongoDB database

// -----------------------------------------------------------------------------
// HOSTEL SCHEMA: Defines the structure for storing Hostel Admin/Staff data in the database
// -----------------------------------------------------------------------------
const hostelSchema = new mongoose.Schema({
    
    // Full name of the hostel staff or warden
    name: { type: String, required: true },
    
    // Unique Employee ID (e.g., 'HST001'). No two hostel staff can have the same ID.
    empId: { type: String, required: true, unique: true },
    
    // Official email address for the hostel staff. Must be unique.
    email: { type: String, required: true, unique: true },
    
    // The department they belong to. By default, it is set to 'Hostel'.
    department: { type: String, default: 'Hostel' },
    
    // The job role. This ensures the system recognizes them specifically as hostel staff.
    role: { type: String, default: 'hostel' },
    
    
    mobile: { type: String, default: "" },
    qualification: { type: String, default: "" },
    profilePhoto: { type: String, default: null },
    joiningDate: { type: Date, default: Date.now },

    // Encrypted (hashed) password for secure login
    password: { type: String, required: true }

}, { timestamps: true }); // Automatically adds 'createdAt' and 'updatedAt' timestamps

// Export the Hostel model so it can be used across the application.
// The third argument 'hostel' explicitly names the MongoDB collection as "hostel" instead of the default "hostels".
module.exports = mongoose.model('Hostel', hostelSchema, 'hostel');