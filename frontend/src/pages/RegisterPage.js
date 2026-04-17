import React, { useState } from 'react';
import { registerUser } from '../services/api';

function RegisterPage({ goToLogin }) {
    const [form, setForm]   = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); setSuccess('');
        try {
            await registerUser(form);
            setSuccess('Registered! Please login now.');
            setTimeout(goToLogin, 1500);   // auto-redirect to login after 1.5s
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed');
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2 style={styles.title}>Stock Simulator</h2>
                <h3 style={{ textAlign: 'center', marginBottom: 24 }}>Create Account</h3>
                {error   && <p style={styles.error}>{error}</p>}
                {success && <p style={styles.success}>{success}</p>}
                <form onSubmit={handleSubmit}>
                    <label style={styles.label}>Full Name</label>
                    <input style={styles.input} name="name" value={form.name} onChange={handleChange} required />

                    <label style={styles.label}>Email</label>
                    <input style={styles.input} type="email" name="email" value={form.email} onChange={handleChange} required />

                    <label style={styles.label}>Password</label>
                    <input style={styles.input} type="password" name="password" value={form.password} onChange={handleChange} required />

                    <button style={styles.btn} type="submit">Register</button>
                </form>
                <p style={{ textAlign: 'center', marginTop: 16 }}>
                    Have an account?{' '}
                    <span style={styles.link} onClick={goToLogin}>Login</span>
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
    success: { color: '#2e7d32', background: '#e8f5e9', padding: '10px', borderRadius: 6, marginBottom: 12, fontSize: 14 },
    link: { color: '#1a73e8', cursor: 'pointer', fontWeight: 600 }
};

export default RegisterPage;