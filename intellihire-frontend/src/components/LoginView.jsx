import React, { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

function LoginView({ onLoginSuccess }) {
    const [isRegister, setIsRegister] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("RECRUITER");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        if (!username || !password) {
            toast.error("Please fill in all fields.");
            return;
        }

        setLoading(true);
        const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";

        try {
            const response = await axios.post(`http://localhost:8080${endpoint}`, {
                username,
                password,
                role
            });

            toast.success(isRegister ? "Registered successfully!" : "Logged in successfully!");
            onLoginSuccess(response.data);
        } catch (error) {
            console.error(error);
            const errMsg = error.response?.data || "Authentication failed";
            toast.error(typeof errMsg === "string" ? errMsg : "Authentication failed");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-card__header">
                    <span className="login-card__eyebrow">INTELLIHIRE AI</span>
                    <h2 className="login-card__title">
                        {isRegister ? "Create Recruiter Account" : "Access Candidate Intelligence"}
                    </h2>
                    <p className="login-card__description">
                        {isRegister 
                            ? "Sign up to start parsing, scoring, and matching talent." 
                            : "Provide your credentials to access the recruiter console."
                        }
                    </p>
                </div>

                <form className="login-form" onSubmit={handleSubmit}>
                    <div className="field">
                        <label className="field__label" htmlFor="login-username">
                            Username
                        </label>
                        <input
                            id="login-username"
                            type="text"
                            placeholder="Enter username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="field__input"
                        />
                    </div>

                    <div className="field">
                        <label className="field__label" htmlFor="login-password">
                            Password
                        </label>
                        <input
                            id="login-password"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="field__input"
                        />
                    </div>

                    {isRegister && (
                        <div className="field">
                            <label className="field__label" htmlFor="login-role">
                                System Role
                            </label>
                            <select
                                id="login-role"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                className="field__input"
                            >
                                <option value="RECRUITER">Recruiter</option>
                                <option value="ADMIN">System Administrator</option>
                            </select>
                        </div>
                    )}

                    <button type="submit" disabled={loading} className="action-button action-button--primary login-submit">
                        {loading ? "Authenticating..." : isRegister ? "Create Account" : "Sign In"}
                    </button>
                </form>

                <div className="login-card__footer">
                    <span>
                        {isRegister ? "Already have an account?" : "New to IntelliHire AI?"}
                    </span>
                    <button 
                        type="button" 
                        onClick={() => setIsRegister(!isRegister)} 
                        className="login-toggle-btn"
                    >
                        {isRegister ? "Sign In Instead" : "Create Account"}
                    </button>
                </div>
            </div>
        </div>
    );
}

export { LoginView };
