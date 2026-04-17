import React, { useState, useEffect } from 'react';
import { getMe } from './services/api';
import LoginPage    from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard    from './pages/Dashboard';
import DBSchema     from './pages/DBSchema';

function App() {
    const [user, setUser]       = useState(null);
    const [page, setPage]       = useState('login');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            getMe()
                .then(res => { setUser(res.data); setPage('dashboard'); })
                .catch(() => localStorage.removeItem('token'))
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const handleLogin = (userData) => { setUser(userData); setPage('dashboard'); };
    const handleLogout = () => { localStorage.removeItem('token'); setUser(null); setPage('login'); };

    if (loading) return (
        <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'100vh',
            fontFamily:'DM Sans, sans-serif', color:'#6B7280', fontSize:16 }}>
            Loading...
        </div>
    );

    return (
        <div>
            {page === 'login'     && <LoginPage    onLogin={handleLogin} goToRegister={() => setPage('register')} />}
            {page === 'register'  && <RegisterPage goToLogin={() => setPage('login')} />}
            {page === 'dashboard' && (
                <Dashboard
                    user={user}
                    onLogout={handleLogout}
                    onShowSchema={() => setPage('schema')}
                />
            )}
            {page === 'schema'    && <DBSchema onBack={() => setPage('dashboard')} />}
        </div>
    );
}

export default App;
