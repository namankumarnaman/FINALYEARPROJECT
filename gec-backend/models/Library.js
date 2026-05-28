const mongoose = require('mongoose'); 

// -----------------------------------------------------------------------------
// LIBRARY SCHEMA: Defines the structure for storing Library Admin/Staff data
// -----------------------------------------------------------------------------
const librarySchema = new mongoose.Schema({
    
    // Full name of the librarian or library staff
    name: { type: String, required: true },
    
    // Unique Employee ID (e.g., 'LIB001'). No two library staff can have the same ID.
    empId: { type: String, required: true, unique: true },
    
    // Official email address for the library staff. Must be unique.
    email: { type: String, required: true, unique: true },
    
    // The department they belong to. By default, it is set to 'Library'.
    department: { type: String, default: 'Library' },
    
    // The job role. This ensures the system recognizes them specifically as library staff.
    role: { type: String, default: 'library' },
    
    // Encrypted (hashed) password for secure login
    password: { type: String, required: true },

    mobile: { type: String, default: "" },
    qualification: { type: String, default: "" },
    joiningDate: { type: Date, default: null },
    profilePhoto: { type: String, default: "" },
    profilePicUrl: { type: String, default: "" } // Fallback for profile photo

}, { timestamps: true }); // Automatically adds 'createdAt' and 'updatedAt' timestamps

// Export the Library model
module.exports = mongoose.model('Library', librarySchema, 'library');