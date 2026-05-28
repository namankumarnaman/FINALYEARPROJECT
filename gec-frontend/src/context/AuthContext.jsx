import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('gec_user');
        return savedUser ? JSON.parse(savedUser) : null;
    });

    const [token, setToken] = useState(() => localStorage.getItem('gec_token') || null);
    
    // 🌟 NAYA: Active Role State
    const [activeRole, setActiveRole] = useState(() => localStorage.getItem('activeRole') || (user ? user.role : null));

    const API_URL = 'http://127.0.0.1:5000/api/auth';

    // 🌟 NAYA: Axios Default Headers Set Karna
    // Ye magic karega! Ab aapko har API mein manually token ya activeRole nahi bhejna padega.
    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } else {
            delete axios.defaults.headers.common['Authorization'];
        }
        
        if (activeRole) {
            axios.defaults.headers.common['X-Active-Role'] = activeRole;
        }
    }, [token, activeRole]);

    const register = async (userData) => {
        try {
            const response = await axios.post(`${API_URL}/register`, userData);
            return response.data; 
        } catch (error) {
            if (error.response && error.response.data) throw new Error(error.response.data.message);
            throw new Error("Server not responding. Please try again.");
        }
    };

    const login = async (email, password, requestedRole) => {
        try {
            const response = await axios.post(`${API_URL}/login`, { email, password });
            
            const loggedInUser = response.data.user;
            const authToken = response.data.token;

            const primaryRole = loggedInUser.role; 
            const additionalRoles = loggedInUser.additionalRoles || []; 
            let allowedRoles = [primaryRole, ...additionalRoles];

            if (primaryRole !== 'student' && !allowedRoles.includes('faculty')) {
                allowedRoles.push('faculty');
            }

            if (!allowedRoles.includes(requestedRole)) {
                throw new Error(`Access Denied: You don't have permission to login as ${requestedRole.toUpperCase()}.`);
            }

            localStorage.setItem('gec_token', authToken);
            localStorage.setItem('gec_user', JSON.stringify(loggedInUser));
            localStorage.setItem('activeRole', requestedRole); // Login karte waqt jo role chuna tha, wahi save hoga

            setUser(loggedInUser);
            setToken(authToken);
            setActiveRole(requestedRole);

            return loggedInUser;
        } catch (error) {
            if (error.response && error.response.data) throw new Error(error.response.data.message);
            throw new Error(error.message || "Server not responding. Please try again.");
        }
    };

    // 🌟 NAYA: Role Switch karne ka function
    const switchRole = (newRole) => {
        setActiveRole(newRole);
        localStorage.setItem('activeRole', newRole);
    };

    const logout = () => {
        localStorage.removeItem('gec_token');
        localStorage.removeItem('gec_user');
        localStorage.removeItem('activeRole');
        setUser(null);
        setToken(null);
        setActiveRole(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, activeRole, login, register, logout, switchRole }}>
            {children}
        </AuthContext.Provider>
    );
};