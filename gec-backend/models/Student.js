const mongoose = require('mongoose'); // Import Mongoose to interact with the MongoDB database

// -----------------------------------------------------------------------------
// STUDENT SCHEMA: Defines the structure for storing student data.
// -----------------------------------------------------------------------------
const studentSchema = new mongoose.Schema({

    // Full name of the student
    name: { type: String, required: true },

    // College Registration Number. This must be unique for every student.
    regNo: { type: String, required: true, unique: true },

    // Personal or college email address. Used for login and must be unique.
    email: { type: String, required: true, unique: true },

    // Contact mobile number
    mobile: { type: String, required: true },

    // Date of Birth (stored as a string)
    dob: { type: String, required: true },

    // Academic branch (e.g., 'CSE(DS)', 'ME', 'EE')
    branch: { type: String, required: true },

    // Current semester (e.g., '1', '4', '8')
    semester: { type: String, required: true },

    // Academic session (e.g., '2022-2026')
    session: { type: String, required: true },

    // Gender of the student
    gender: { type: String, required: true },

    // Encrypted (hashed) password for secure login
    password: { type: String, required: true },

    // Fixed role to identify the user type as a 'student' in the system
    role: { type: String, default: 'student' },

    // for medical 15% attendance exemption, if approved by the HOD
    medicalLeave: { type: Number, default: 0, max: 15 },

    // APPROVAL SYSTEM
    isApproved: { type: Boolean, default: false },
    cgpa: { type: Number, default: 0 },

    // =========================================================
    // PROFILE DETAILS
    // =========================================================
    rollNo: { type: String, default: 'N/A' },
    fathersName: { type: String, default: '' },
    mothersName: { type: String, default: '' },
    parentMobile: { type: String, default: '' },
    address: { type: String, default: '' },
    profilePic: { type: String, default: '' }, // To store photo URL

    // =========================================================
    // HOSTEL MANAGEMENT FIELDS (Required for Hostel APIs to work)
    // =========================================================
    hostelStatus: { 
        type: String, 
        enum: ['Non-Hosteller', 'Pending', 'Waitlist', 'Hosteller', 'Rejected', 'Day Scholar'], 
        default: 'Non-Hosteller' 
    },
    roomId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'HostelRoom' 
    }

}, { timestamps: true });

// Export the Student model so it can be used in your auth and academic routes
module.exports = mongoose.model('Student', studentSchema);