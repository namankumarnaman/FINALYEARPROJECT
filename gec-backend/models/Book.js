const mongoose = require('mongoose');

// ---------------------------------
// 1. BOOK SCHEMA & MODEL
// ---------------------------------
const BookSchema = new mongoose.Schema({
    title: { type: String, required: true },
    author: { type: String, required: true },
    isbn: { type: String, required: true, unique: true },
    totalCopies: { type: Number, required: true, default: 1 },
    availableCopies: { type: Number, required: true, default: 1 },
    pgCount: { type: Number, default: null },
    publication: { type: String, default: "" },
    publicationYear: { type: String, default: "" },
    cost: { type: Number, default: null },
    purchaseDate: { type: Date, default: null }
}, { timestamps: true });

const Book = mongoose.model('Book', BookSchema);

// ---------------------------------
// 2. ISSUE SCHEMA & MODEL
// ---------------------------------
const IssueSchema = new mongoose.Schema({
    // Ab book kisi bhi ek ko issue ho sakti hai (Student ya Faculty)
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' }, 
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty' }, 
    book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    issueDate: { type: Date, default: Date.now },
    dueDate: { type: Date, required: true },
    returnDate: { type: Date },
    status: { type: String, enum: ['Issued', 'Returned'], default: 'Issued' },
    fine: { type: Number, default: 0 }
}, { timestamps: true });

const BookIssue = mongoose.model('BookIssue', IssueSchema);

// ---------------------------------
// 3. EXPORT BOTH MODELS
// ---------------------------------
module.exports = { Book, BookIssue };