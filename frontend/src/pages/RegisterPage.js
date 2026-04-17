import React, { useState } from "react";
import { registerUser } from "../services/api";
import { THEMES } from "../themes";
import ThemeSwitcher from "../components/ThemeSwitcher";

function RegisterPage({ goToLogin, theme = "light", onThemeChange }) {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await registerUser(form);
      setSuccess("Registered! Please login now.");
      setTimeout(goToLogin, 1500); // auto-redirect to login after 1.5s
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed");
    }
  };

  // ── Get theme colors ────────────────────────────────────────────────────
  const themeObj = THEMES[theme] || THEMES.light;
  const styles = {
    container: {
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      minHeight: "100vh",
      background: themeObj.bg,
    },
    card: {
      background: themeObj.surface,
      padding: "40px",
      borderRadius: "12px",
      width: "360px",
      boxShadow: themeObj.shadow,
    },
    title: { textAlign: "center", color: themeObj.primary, marginBottom: 8 },
    label: {
      display: "block",
      marginBottom: 4,
      fontWeight: 600,
      fontSize: 14,
      color: themeObj.text,
    },
    input: {
      width: "100%",
      padding: "10px",
      marginBottom: 16,
      border: `1px solid ${themeObj.inputBorder}`,
      borderRadius: 8,
      fontSize: 14,
      boxSizing: "border-box",
      background: themeObj.inputBg,
      color: themeObj.text,
    },
    btn: {
      width: "100%",
      padding: "12px",
      background: themeObj.btnPrimary,
      color: themeObj.btnPrimaryText,
      border: "none",
      borderRadius: 8,
      fontSize: 16,
      cursor: "pointer",
    },
    error: {
      color: themeObj.redText,
      background: themeObj.redLight,
      padding: "10px",
      borderRadius: 6,
      marginBottom: 12,
      fontSize: 14,
    },
    success: {
      color: themeObj.greenText,
      background: themeObj.greenLight,
      padding: "10px",
      borderRadius: 6,
      marginBottom: 12,
      fontSize: 14,
    },
    link: { color: themeObj.primary, cursor: "pointer", fontWeight: 600 },
  };

  return (
    <div style={styles.container}>
      {onThemeChange && (
        <div style={{ position: "absolute", top: 20, right: 20 }}>
          <ThemeSwitcher currentTheme={theme} onThemeChange={onThemeChange} />
        </div>
      )}
      <div style={styles.card}>
        <h2 style={styles.title}>Stock Simulator</h2>
        <h3 style={{ textAlign: "center", marginBottom: 24 }}>
          Create Account
        </h3>
        {error && <p style={styles.error}>{error}</p>}
        {success && <p style={styles.success}>{success}</p>}
        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Full Name</label>
          <input
            style={styles.input}
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <label style={styles.label}>Email</label>
          <input
            style={styles.input}
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label style={styles.label}>Password</label>
          <input
            style={styles.input}
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            required
          />

          <button style={styles.btn} type="submit">
            Register
          </button>
        </form>
        <p style={{ textAlign: "center", marginTop: 16 }}>
          Have an account?{" "}
          <span style={styles.link} onClick={goToLogin}>
            Login
          </span>
        </p>
      </div>
    </div>
  );
}

export default RegisterPage;
