const jwt = require('jsonwebtoken'); 

const verifyToken = (req, res, next) => {
    try {
        const token = req.header('Authorization');
        if (!token) {
            return res.status(401).json({ message: "Access Denied. No token provided." });
        }
        const cleanToken = token.startsWith('Bearer ') ? token.slice(7, token.length) : token;
        const verified = jwt.verify(cleanToken, process.env.JWT_SECRET);
        req.user = verified; 
        next(); 
    } catch (error) {
        res.status(400).json({ message: "Invalid or Expired Token." });
    }
};

const verifyPrincipal = (req, res, next) => {
    try {
        const token = req.header('Authorization');
        if (!token) {
            return res.status(401).json({ message: "Access Denied. No token provided." });
        }
        const cleanToken = token.startsWith('Bearer ') ? token.slice(7, token.length) : token;
        const verified = jwt.verify(cleanToken, process.env.JWT_SECRET);
        
        if (verified.role !== 'principal') {
            return res.status(403).json({ message: "Access Denied. Only the Principal can perform this action." });
        }
        req.user = verified;
        next();
    } catch (error) {
        res.status(400).json({ message: "Invalid or Expired Token." });
    }
};

// -----------------------------------------------------------------------------
// 3. STRICT ACTIVE ROLE MIDDLEWARE: Blocks access if user is in the wrong mode
// -----------------------------------------------------------------------------
const verifyActiveRole = (requiredRole) => {
    return (req, res, next) => {
        try {
            const token = req.header('Authorization');
            if (!token) return res.status(401).json({ message: "Access Denied. No token provided." });
            
            const cleanToken = token.startsWith('Bearer ') ? token.slice(7, token.length) : token;
            const decoded = jwt.verify(cleanToken, process.env.JWT_SECRET);
            
            // Check kya user ne apna 'mask/mode' bheja hai. Agar nahi, to token wala default role maan lo.
            const activeRole = req.header('X-Active-Role') || decoded.role;

            // 1. Check karein ki is ID ke paas ye role hai bhi ya nahi (HOD/Faculty)
            if (!decoded.roles.includes(activeRole)) {
                return res.status(403).json({ message: "Access Denied. You do not hold this role." });
            }

            // 2. Check karein ki jo API hit ho rahi hai, kya wo is mode mein allowed hai?
            if (activeRole !== requiredRole) {
                return res.status(403).json({ message: `Access Denied. Please switch to ${requiredRole.toUpperCase()} Dashboard to perform this action.` });
            }

            req.user = decoded;
            next();
        } catch (error) {
            res.status(400).json({ message: "Invalid or Expired Token." });
        }
    };
};

// Teeno middleware ko export karein taaki routes mein use kar sakein
module.exports = { verifyToken, verifyPrincipal, verifyActiveRole };