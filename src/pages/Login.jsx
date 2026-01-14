import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { TEAMS } from '../data/mockData';
import './Login.css';

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [selectedTeam, setSelectedTeam] = useState(TEAMS[0]);

    const handleManagerLogin = () => {
        login('MANAGER');
        navigate('/');
    };

    const handleTeamLogin = () => {
        login('TEAM', selectedTeam);
        navigate(`/team/${selectedTeam}`);
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <h1 className="login-title">ManageFlow</h1>
                <p className="login-subtitle">Industrial Asset Tracking System</p>

                <div className="login-section">
                    <h2>Manager Access</h2>
                    <button className="btn btn-primary w-full" onClick={handleManagerLogin}>
                        Login as Manager
                    </button>
                </div>

                <div className="divider">OR</div>

                <div className="login-section">
                    <h2>Team Access</h2>
                    <div className="form-group">
                        <label>Select Station</label>
                        <select
                            value={selectedTeam}
                            onChange={(e) => setSelectedTeam(e.target.value)}
                            className="form-select"
                        >
                            {TEAMS.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                    <button className="btn btn-secondary w-full" onClick={handleTeamLogin}>
                        Login as Station Team
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Login;
