
import { Heart, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { supabase } from "../supabaseClient";
import "./Login.css";

function Login({ onRegister, onLoginSuccess }) {

    const [showPassword, setShowPassword] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email,
                password: password
            });

            if (error) {
                throw error;
            }

            if (data.user) {
                if (onLoginSuccess) {
                    onLoginSuccess();
                }
            }

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container">

            <div className="login-card">

                <div className="login-icon">
                    <Heart size={35} fill="#ec4899" color="#ec4899" />
                </div>

                <h1>Welcome Back!</h1>

                <p className="subtitle">
                    Login to your Pinkie account 💗
                </p>

                <form onSubmit={handleLogin}>

                    <div className="input-group">
                        <Mail size={20} />
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <Lock size={20} />
                        <input
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />

                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? <EyeOff /> : <Eye />}
                        </button>
                    </div>

                    {error && (
                        <p style={{ color: "red" }}>{error}</p>
                    )}

                    <button
                        type="submit"
                        className="login-button"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login to Pinkie 💗"}
                    </button>

                </form>

                <p className="signup-text">
                    Don't have an account?{" "}
                    <a href="#" onClick={(e) => {
                        e.preventDefault();
                        onRegister();
                    }}>
                        Sign Up
                    </a>
                </p>

            </div>

        </div>
    );
}

export default Login;
