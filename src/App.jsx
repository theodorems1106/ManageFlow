import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AssetProvider } from './context/AssetContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import TeamPage from './pages/TeamPage';

const ProtectedRoute = ({ children }) => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" />;
    return children;
};

// Wrapper to handle role-based redirect for home route
const DashboardWrapper = () => {
    const { user } = useAuth();
    if (user.role === 'TEAM') {
        return <Navigate to={`/team/${user.teamName}`} replace />;
    }
    return <Dashboard />;
};

function App() {
    return (
        <Router>
            <AuthProvider>
                <AssetProvider>
                    <Layout>
                        <Routes>
                            <Route path="/login" element={<Login />} />
                            <Route path="/" element={
                                <ProtectedRoute>
                                    <DashboardWrapper />
                                </ProtectedRoute>
                            } />
                            <Route path="/dashboard" element={<Navigate to="/" replace />} />
                            <Route path="/team/:teamName" element={
                                <ProtectedRoute>
                                    <TeamPage />
                                </ProtectedRoute>
                            } />
                        </Routes>
                    </Layout>
                </AssetProvider>
            </AuthProvider>
        </Router>
    );
}

export default App;
