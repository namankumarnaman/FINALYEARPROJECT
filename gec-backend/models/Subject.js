const mongoose = require('mongoose'); // Import Mongoose to talk to the MongoDB database

// -----------------------------------------------------------------------------
// SUBJECT SCHEMA: This defines how subject information is stored.
// These subjects are used for syllabus management and class assignments.
// -----------------------------------------------------------------------------
const subjectSchema = new mongoose.Schema({
    
    // Official code given by the university (e.g., 'PCC-CS-501')
    subjectCode: { type: String, required: true },
    
    // Short name or abbreviation (e.g., 'DSA' for Data Structures)
    acronym: { type: String },
    
    // Full official name of the subject (e.g., 'Discrete Mathematics')
    subjectName: { type: String, required: true },
    
    // The credit value or weightage of the subject (e.g., 3 or 4)
    credits: { type: Number, required: true },
    
    // The academic branch this subject belongs to (e.g., 'Civil', 'ME', 'CSE(DS)')
    branch: { type: String, required: true }, 
    
    // The specific semester in which this subject is taught
    semester: { type: String, required: true }

}, { timestamps: true }); // Automatically creates 'createdAt' and 'updatedAt' fields

// -----------------------------------------------------------------------------
// UNIQUE RULE (INDEX)
// This rule ensures that you cannot add the same Subject Code for the same 
// branch more than once. This prevents duplicate subject entries in the database.
// -----------------------------------------------------------------------------
subjectSchema.index({ subjectCode: 1, branch: 1 }, { unique: true });

// Export the Subject model so it can be used in your academic and HOD routes
module.exports = mongoose.model('Subject', subjectSchema);