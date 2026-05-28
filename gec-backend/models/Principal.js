const mongoose = require('mongoose'); // Import Mongoose to interact with the MongoDB database

// -----------------------------------------------------------------------------
// PRINCIPAL SCHEMA: Defines the data structure for the Principal's account.
// This table is separate because the Principal has unique administrative powers.
// -----------------------------------------------------------------------------
const principalSchema = new mongoose.Schema({
    
    // Full name of the Principal
    name: { type: String, required: true },
    
    // Unique Employee ID. No other staff member can use this ID.
    empId: { type: String, required: true, unique: true },
    
    // Official email address for login and communication. Must be unique.
    email: { type: String, required: true, unique: true },
    
    // Contact number (Optional, defaults to an empty string)
    mobile: { type: String, default: "" },
    
    // Educational degrees or background (Optional)
    qualification: { type: String, default: "" },
    
    // The date the Principal joined the college. Defaults to the registration date.
    joiningDate: { type: Date, default: Date.now },
    
    // 👇 NAME CHANGED: API se match karne ke liye 'profilePicUrl' ko 'profilePhoto' kiya gaya hai 👇
    profilePhoto: { type: String, default: null },
    
    // The department they lead. Set to 'Administration' by default.
    department: { type: String, default: 'Administration' },
    
    // The primary role, which identifies them as the 'principal' for system permissions.
    role: { type: String, default: 'principal' },
    
    // Encrypted (hashed) password for secure login
    password: { type: String, required: true },

    // -------------------------------------------------------------------------
    // ACTIVITY LOGS: Keeps track of actions performed by the Principal
    // -------------------------------------------------------------------------
    activityLogs: [{
        action: String, // Description of what was done
        date: { type: Date, default: Date.now } // When it was done
    }]

}, { timestamps: true }); // Automatically adds 'createdAt' and 'updatedAt' time records

// Export the Principal model. 
module.exports = mongoose.model('Principal', principalSchema, 'principal');