import React, { useState } from 'react';
import { loginUser } from '../services/api';

function LoginPage({ onLogin, goToRegister }) {
    const [form, setForm]     = useState({ email: '', password: '' });
    const [error, setError]   = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();   // prevent page reload
        setLoading(true);
        setError('');
        try {
            const res = await loginUser(form);
            // Save token in localStorage so it persists after refresh
            localStorage.setItem('token', res.data.token);
            onLogin(res.data.user);
        } catch (err) {
            setError(err.response?.data?.error || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2 style={styles.title}>Stock Simulator</h2>
                <h3 style={{ textAlign: 'center', marginBottom: 24 }}>Login</h3>
                {error && <p style={styles.error}>{error}</p>}
                <form onSubmit={handleSubmit}>
                    <label style={styles.label}>Email</label>
                    <input style={styles.input} type="email" name="email"
                        value={form.email} onChange={handleChange} required />

                    <label style={styles.label}>Password</label>
                    <input style={styles.input} type="password" name="password"
                        value={form.password} onChange={handleChange} required />

                    <button style={styles.btn} type="submit" disabled={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>
                <p style={{ textAlign: 'center', marginTop: 16 }}>
                    No account?{' '}
                    <span style={styles.link} onClick={goToRegister}>Register here</span>
                </p>
            </div>
        </div>
    );
}

const styles = {
    container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: '#f0f2f5' },
    card: { background: '#fff', padding: '40px', borderRadius: '12px', width: '360px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' },
    title: { textAlign: 'center', color: '#1a73e8', marginBottom: 8 },
    label: { display: 'block', marginBottom: 4, fontWeight: 600, fontSize: 14 },
    input: { width: '100%', padding: '10px', marginBottom: 16, border: '1px solid #ddd', borderRadius: 8, fontSize: 14, boxSizing: 'border-box' },
    btn: { width: '100%', padding: '12px', background: '#1a73e8', color: '#fff', border: 'none', borderRadius: 8, fontSize: 16, cursor: 'pointer' },
    error: { color: '#d32f2f', background: '#fdecea', padding: '10px', borderRadius: 6, marginBottom: 12, fontSize: 14 },
    link: { color: '#1a73e8', cursor: 'pointer', fontWeight: 600 }
};

export default LoginPage;