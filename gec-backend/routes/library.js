const express = require('express');
const router = express.Router();
const { Book, BookIssue } = require('../models/Book'); 
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const { verifyToken } = require('../middleware/auth');

// CLOUDINARY IMPORTS
const { uploadLibrary, cloudinary } = require('../middleware/cloudinaryConfig');

// ==========================================
// SMART FORMATTER: Mocks Faculty as Student for Frontend Compatibility
// ==========================================
function formatIssueForFrontend(issue) {
    const obj = issue.toObject ? issue.toObject() : issue;
    // Agar issue faculty ko hua hai, toh frontend crash na ho isliye usko as a 'student' object wrap kar do
    if (obj.faculty && !obj.student) {
        obj.student = {
            name: `${obj.faculty.name} (Faculty)`,
            regNo: obj.faculty.empId,
            branch: obj.faculty.department,
            mobile: obj.faculty.mobile || "N/A"
        };
    }
    return obj;
}

// ==========================================
// A. BOOK INVENTORY MANAGEMENT
// ==========================================
router.get('/books', verifyToken, async (req, res) => {
    try {
        const books = await Book.find().sort({ createdAt: -1 });
        res.status(200).json(books);
    } catch (error) { res.status(500).json({ message: "Error fetching books", error: error.message }); }
});

router.post('/add-book', verifyToken, async (req, res) => {
    try {
        const { title, author, isbn, totalCopies, pgCount, publication, publicationYear, cost, purchaseDate } = req.body;
        let book = await Book.findOne({ isbn });
        const copies = parseInt(totalCopies) || 1;

        if (book) {
            book.totalCopies += copies;
            book.availableCopies += copies;
            await book.save();
            return res.status(200).json({ message: "Book already existed. Increased total copies successfully!" });
        }
        
        book = new Book({ 
            title, author, isbn, 
            totalCopies: copies, availableCopies: copies,
            pgCount, publication, publicationYear, cost, purchaseDate 
        });
        await book.save();
        res.status(200).json({ message: "New book added successfully!" });
    } catch (error) { res.status(500).json({ message: "Error adding book", error: error.message }); }
});

router.delete('/book/:id', verifyToken, async (req, res) => {
    try {
        await Book.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Book deleted successfully" });
    } catch (error) { res.status(500).json({ message: "Error deleting book", error: error.message }); }
});

router.post('/upload-books', verifyToken, uploadLibrary.single('file'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: "No file uploaded" });
        
        // Fetch file content from Cloudinary URL
        const https = require('https');
        const fileUrl = req.file.path;
        
        let fileContent = '';
        
        await new Promise((resolve, reject) => {
            https.get(fileUrl, (response) => {
                response.on('data', (chunk) => { fileContent += chunk; });
                response.on('end', resolve);
            }).on('error', reject);
        });
        
        const lines = fileContent.split('\n');
        
        let newBooksAdded = 0;
        let existingBooksUpdated = 0;
        
        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            
            const delimiter = line.includes('\t') ? '\t' : ',';
            const rowData = line.split(delimiter);
            const [title, author, isbn, totalCopies, pgCount, publication, publicationYear, cost, purchaseDate] = rowData;
            
            if (title && author && isbn) {
                const copiesToAdd = parseInt(totalCopies) || 1;
                
                let finalDate = null;
                if (purchaseDate && purchaseDate.trim() !== "") {
                    let dateStr = purchaseDate.trim();
                    if (dateStr.includes('-')) {
                        const parts = dateStr.split('-');
                        if (parts[0].length <= 2 && parts.length === 3) dateStr = `${parts[2]}-${parts[1]}-${parts[0]}`; 
                    }
                    finalDate = new Date(dateStr);
                }

                let existingBook = await Book.findOne({ isbn: isbn.trim() });
                
                if (existingBook) {
                    existingBook.totalCopies += copiesToAdd;
                    existingBook.availableCopies += copiesToAdd;
                    await existingBook.save();
                    existingBooksUpdated++;
                } else {
                    const newBook = new Book({
                        title: title.trim(), author: author.trim(), isbn: isbn.trim(),
                        totalCopies: copiesToAdd, availableCopies: copiesToAdd,
                        pgCount: pgCount ? parseInt(pgCount) : null,
                        publication: publication ? publication.trim() : "",
                        publicationYear: publicationYear ? publicationYear.trim() : "",
                        cost: cost ? parseFloat(cost) : null,
                        purchaseDate: finalDate
                    });
                    await newBook.save();
                    newBooksAdded++;
                }
            }
        }
        
        res.status(200).json({ message: `Upload Success! ${newBooksAdded} new books added and ${existingBooksUpdated} existing books updated.` });
    } catch (error) {
        res.status(500).json({ message: "Error processing CSV file. Please ensure correct format.", error: error.message });
    }
});

router.get('/book-history/:bookId', verifyToken, async (req, res) => {
    try {
        const issues = await BookIssue.find({ book: req.params.bookId })
            .populate('student', 'name regNo branch')
            .populate('faculty', 'name empId department')
            .sort({ issueDate: -1 });

        const formattedIssues = issues.map(formatIssueForFrontend);
        res.status(200).json(formattedIssues);
    } catch (error) { res.status(500).json({ message: "Error fetching history", error: error.message }); }
});

// =========================================================================
// VERIFY USER (STUDENT OR FACULTY) & BOOK DETAILS 
// =========================================================================
router.get('/verify-student/:regNo', verifyToken, async (req, res) => {
    try {
        // 1. Try finding Student
        const student = await Student.findOne({ regNo: req.params.regNo }).select('name branch semester');
        if (student) return res.status(200).json(student);

        // 2. Try finding Faculty if student not found
        const faculty = await Faculty.findOne({ empId: req.params.regNo }).select('name department');
        if (faculty) {
            return res.status(200).json({
                name: `${faculty.name}`,
                branch: faculty.department,
                semester: 'Faculty' // This replaces semester in the UI beautifully
            });
        }

        res.status(404).json({ message: "Member (Student/Faculty) not found in database." });
    } catch (error) { res.status(500).json({ message: "Server error while verifying user." }); }
});

router.get('/verify-book/:isbn', verifyToken, async (req, res) => {
    try {
        const book = await Book.findOne({ isbn: req.params.isbn }).select('title author availableCopies');
        if (!book) return res.status(404).json({ message: "Book not found in database." });
        res.status(200).json(book);
    } catch (error) { res.status(500).json({ message: "Server error while verifying book." }); }
});

// ==========================================
// B. ISSUE & RETURN MANAGEMENT
// ==========================================
router.post('/issue', verifyToken, async (req, res) => {
    try {
        const { regNo, isbn, days } = req.body; 
        
        // Find Borrower (Student or Faculty)
        const student = await Student.findOne({ regNo });
        const faculty = await Faculty.findOne({ empId: regNo });
        
        if (!student && !faculty) return res.status(404).json({ message: "Member not found" });

        const book = await Book.findOne({ isbn });
        if (!book) return res.status(404).json({ message: "Book not found" });
        if (book.availableCopies < 1) return res.status(400).json({ message: "Book out of stock" });

        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + parseInt(days)); 

        const newIssue = new BookIssue({ 
            student: student ? student._id : undefined, 
            faculty: faculty ? faculty._id : undefined,
            book: book._id, 
            dueDate: dueDate 
        });
        await newIssue.save();

        book.availableCopies -= 1; 
        await book.save();
        res.status(200).json({ message: "Book issued successfully!" });
    } catch (error) { res.status(500).json({ message: "Error issuing book", error: error.message }); }
});

router.put('/return/:id', verifyToken, async (req, res) => {
    try {
        const issue = await BookIssue.findById(req.params.id);
        if (!issue || issue.status === 'Returned') return res.status(400).json({ message: "Invalid or already returned record" });

        issue.status = 'Returned';
        issue.returnDate = new Date();
        await issue.save();

        const book = await Book.findById(issue.book);
        if(book) { book.availableCopies += 1; await book.save(); }
        res.status(200).json({ message: "Book returned successfully!" });
    } catch (error) { res.status(500).json({ message: "Error returning book", error: error.message }); }
});

router.put('/renew/:id', verifyToken, async (req, res) => {
    try {
        const issue = await BookIssue.findById(req.params.id);
        if (!issue || issue.status === 'Returned') return res.status(400).json({ message: "Cannot renew returned book" });

        const newDueDate = new Date(issue.dueDate);
        newDueDate.setDate(newDueDate.getDate() + 15); 
        issue.dueDate = newDueDate;
        await issue.save();
        res.status(200).json({ message: "Book renewed for 15 days!" });
    } catch (error) { res.status(500).json({ message: "Error renewing book", error: error.message }); }
});

router.get('/my-books', verifyToken, async (req, res) => {
    try {
        // Find books for either logged in Student OR logged in Faculty
        const issues = await BookIssue.find({ 
            $or: [{ student: req.user.id }, { faculty: req.user.id }], 
            status: 'Issued' 
        }).populate('book', 'title author isbn');
        res.status(200).json(issues);
    } catch (error) { res.status(500).json({ message: "Error fetching books", error: error.message }); }
});

router.get('/search-issues', verifyToken, async (req, res) => {
    try {
        const { query } = req.query; 
        if (!query) return res.status(400).json({ message: "Search query is required." });

        const student = await Student.findOne({ regNo: query });
        const faculty = await Faculty.findOne({ empId: query });
        const book = await Book.findOne({ isbn: query });

        let filter = { status: 'Issued' };
        if (student) filter.student = student._id;
        else if (faculty) filter.faculty = faculty._id;
        else if (book) filter.book = book._id;
        else return res.status(404).json({ message: "No active records found for this ID / ISBN." });

        const issues = await BookIssue.find(filter)
            .populate('book', 'title author isbn')
            .populate('student', 'name regNo')
            .populate('faculty', 'name empId department');

        const formattedIssues = issues.map(formatIssueForFrontend);
        res.status(200).json(formattedIssues);
    } catch (error) { res.status(500).json({ message: "Error searching issues", error: error.message }); }
});

// =========================================================================
// C. MEMBER DIRECTORY & HISTORY 
// =========================================================================
router.get('/members', verifyToken, async (req, res) => {
    try {
        const students = await Student.find().select('name regNo branch semester');
        const faculties = await Faculty.find().select('name empId department');
        const issues = await BookIssue.find({ status: 'Issued' }).populate('book', 'title'); 

        const calculateFine = (dueDate) => {
            const today = new Date(); today.setHours(0,0,0,0);
            const due = new Date(dueDate); due.setHours(0,0,0,0);
            const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
            return diffDays < 0 ? Math.abs(diffDays) * 15 : 0;
        };

        const membersData = [];
        
        students.forEach(student => {
            const studentIssues = issues.filter(i => i.student && i.student.toString() === student._id.toString());
            const totalFine = studentIssues.reduce((sum, issue) => sum + calculateFine(issue.dueDate), 0);
            membersData.push({
                _id: student._id, regNo: student.regNo, name: student.name, branch: student.branch, semester: student.semester,
                currentBooks: studentIssues.map(i => i.book ? i.book.title : 'Unknown Book'), 
                issuedCount: studentIssues.length, fineDues: totalFine,
                status: totalFine > 300 ? 'Blocked' : 'Active' 
            });
        });

        faculties.forEach(fac => {
            const facultyIssues = issues.filter(i => i.faculty && i.faculty.toString() === fac._id.toString());
            const totalFine = facultyIssues.reduce((sum, issue) => sum + calculateFine(issue.dueDate), 0);
            membersData.push({
                _id: fac._id, regNo: fac.empId, name: `${fac.name} (Faculty)`, branch: fac.department, semester: "-",
                currentBooks: facultyIssues.map(i => i.book ? i.book.title : 'Unknown Book'), 
                issuedCount: facultyIssues.length, fineDues: totalFine,
                status: totalFine > 300 ? 'Blocked' : 'Active' 
            });
        });

        res.status(200).json(membersData);
    } catch (err) { res.status(500).json({ message: "Error fetching members", error: err.message }); }
});

router.get('/member-history/:regNo', verifyToken, async (req, res) => {
    try {
        let user = await Student.findOne({ regNo: req.params.regNo }).select('-password');
        let isStudent = true;
        
        if(!user) {
            user = await Faculty.findOne({ empId: req.params.regNo }).select('-password');
            isStudent = false;
        }
        
        if(!user) return res.status(404).json({ message: "Member not found" });

        const history = await BookIssue.find(isStudent ? { student: user._id } : { faculty: user._id })
            .populate('book', 'title author isbn').sort({ issueDate: -1 });

        // Format user object for frontend
        const userData = user.toObject();
        if (!isStudent) {
            userData.regNo = userData.empId;
            userData.name = `${userData.name} (Faculty)`;
        }

        res.status(200).json({ student: userData, history });
    } catch (err) { res.status(500).json({ message: "Error fetching history", error: err.message }); }
});

// =========================================================================
// D. DEFAULTERS & FINE MANAGEMENT
// =========================================================================
router.get('/defaulters', verifyToken, async (req, res) => {
    try {
        const today = new Date(); today.setHours(0,0,0,0);
        const defaulters = await BookIssue.find({ status: 'Issued', dueDate: { $lt: today } })
            .populate('student', 'name regNo branch mobile')
            .populate('faculty', 'name empId department mobile')
            .populate('book', 'title isbn');
            
        const formattedDefaulters = defaulters.map(formatIssueForFrontend);
        res.status(200).json(formattedDefaulters);
    } catch (error) { res.status(500).json({ message: "Error fetching defaulters", error: error.message }); }
});

router.put('/waive-fine/:id', verifyToken, async (req, res) => {
    try {
        const issue = await BookIssue.findById(req.params.id);
        if (!issue) return res.status(404).json({ message: "Record not found" });
        issue.dueDate = new Date();
        await issue.save();
        res.status(200).json({ message: "Fine waived successfully! Due date extended to today." });
    } catch (error) { res.status(500).json({ message: "Error waiving fine", error: error.message }); }
});

// =========================================================================
// E. REPORTS & ANALYTICS
// =========================================================================
router.get('/analytics', verifyToken, async (req, res) => {
    try {
        const today = new Date();
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

        const monthlyIssues = await BookIssue.countDocuments({ issueDate: { $gte: startOfMonth } });

        const defaulters = await BookIssue.find({ status: 'Issued', dueDate: { $lt: today } });
        let totalFines = 0;
        defaulters.forEach(d => {
            const diffDays = Math.ceil((today.getTime() - new Date(d.dueDate).getTime()) / (1000 * 60 * 60 * 24));
            totalFines += diffDays * 5; 
        });

        const topIssue = await BookIssue.aggregate([
            { $group: { _id: "$book", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 1 }
        ]);
        
        let topBookName = "No Issues Yet";
        if (topIssue.length > 0 && topIssue[0]._id) {
            const book = await Book.findById(topIssue[0]._id);
            if (book) topBookName = book.title;
        }

        res.status(200).json({ topBook: topBookName, monthlyIssues: monthlyIssues, totalFines: totalFines });
    } catch (error) {
        res.status(500).json({ message: "Error fetching analytics", error: error.message });
    }
});

router.get('/all-issues', verifyToken, async (req, res) => {
    try {
        const issues = await BookIssue.find()
            .populate('student', 'name regNo branch semester')
            .populate('faculty', 'name empId department')
            .populate('book', 'title isbn')
            .sort({ issueDate: -1 });
            
        const formattedIssues = issues.map(formatIssueForFrontend);
        res.status(200).json(formattedIssues);
    } catch (error) {
        res.status(500).json({ message: "Error fetching all issues", error: error.message });
    }
});

// Get Dashboard Summary (Live Stats)
router.get('/dashboard-stats', verifyToken, async (req, res) => {
    try {
        const totalBooksQuery = await Book.aggregate([
            { $group: { _id: null, total: { $sum: "$totalCopies" } } }
        ]);
        const totalBooks = totalBooksQuery.length > 0 ? totalBooksQuery[0].total : 0;
        const issuedBooks = await BookIssue.countDocuments({ status: 'Issued' });

        const today = new Date(); today.setHours(0,0,0,0);
        const overdueCount = await BookIssue.countDocuments({ status: 'Issued', dueDate: { $lt: today } });

        res.status(200).json({ totalBooks, issuedBooks, overdueCount });
    } catch (error) {
        res.status(500).json({ message: "Error fetching dashboard stats", error: error.message });
    }
});

module.exports = router;