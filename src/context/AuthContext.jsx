import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    useEffect(() => {
        // Check localStorage on mount
        const stored = localStorage.getItem('manageflow_user');
        if (stored) {
            setUser(JSON.parse(stored));
        }
    }, []);

    const login = (role, teamName = null) => {
        const newUser = {
            id: Date.now().toString(),
            name: role === 'MANAGER' ? 'Alice Manager' : `Team ${teamName}`,
            role, // 'MANAGER' or 'TEAM'
            teamName,
        };
        setUser(newUser);
        localStorage.setItem('manageflow_user', JSON.stringify(newUser));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('manageflow_user');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
