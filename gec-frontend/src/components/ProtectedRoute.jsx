import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, token, loading } = useAuth();

    // 1. Loading handle karein (Jab tak Auth verify ho raha ho)
    if (loading) return null; 

    // 2. Auth Check: Agar login nahi hai toh seedha Login page
    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    // 3. Role Matching Logic (Clean & Fast)
    const userRoles = (user.roles || [user.role]).map(r => r.toLowerCase());
    const requiredRoles = allowedRoles.map(r => r.toLowerCase());

    // Check 1: Kya user ka koi role allowed list me hai?
    const hasDirectAccess = userRoles.some(role => requiredRoles.includes(role));

    // Check 2: Academic Staff Bypass (HOD/TA/Academic Incharge can access Faculty pages)
    const isAcademicStaff = userRoles.some(r => 
        ['hod', 'technical_assistant', 'academic_incharge'].includes(r)
    );
    const canAccessFacultyPage = requiredRoles.includes('faculty') && isAcademicStaff;

    // Final Decision
    if (hasDirectAccess || canAccessFacultyPage) {
        return children;
    }

    // Agar koi access match nahi hua toh usko uske pehle (primary) role ke dashboard pe bhej do
    // Jaise agar HOD galti se student route pe gaya, toh wapas '/hod/dashboard' pe aa jayega
    const primaryRole = userRoles[0] || 'student';
    return <Navigate to={`/${primaryRole}/dashboard`} replace />;
};

export default ProtectedRoute;