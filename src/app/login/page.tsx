"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Lock, Mail, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      alert("Invalid email or password");
      setLoading(false);
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <div className="login-container fade-in">
      <div className="login-card glass">
        <div className="header">
          <h1>Welcome <span>Back</span></h1>
          <p>Login to manage your meetings</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <label>Email Address</label>
            <div className="input-wrapper">
              <Mail size={18} />
              <input
                type="email"
                placeholder="admin@office.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label>Password</label>
            <div className="input-wrapper">
              <Lock size={18} />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary login-btn">
            {loading ? "Authenticating..." : "Login Now"} <ArrowRight size={18} />
          </button>
        </form>
        
        <div className="footer">
          <p>Hint: use admin@office.com / admin123</p>
        </div>
      </div>

      <style jsx>{`
        .login-container {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background: #0a0f0a;
          background-image:
            linear-gradient(rgba(34, 197, 94, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(34, 197, 94, 0.04) 1px, transparent 1px);
          background-size: 40px 40px;
          padding: 1.5rem;
        }
        .login-card {
          max-width: 420px;
          width: 100%;
          padding: 2.5rem;
          border-radius: 2px;
          text-align: center;
          background: #0d140d;
          border: 1px solid rgba(34, 197, 94, 0.2);
          box-shadow: 0 0 40px rgba(34, 197, 94, 0.06);
        }
        .header h1 {
          font-size: 1.75rem;
          margin-bottom: 0.5rem;
          color: white;
          font-weight: 800;
          letter-spacing: -0.02em;
        }
        .header h1 span {
          color: #22c55e;
        }
        .header p {
          color: #7aad7a;
          margin-bottom: 2rem;
          font-size: 0.875rem;
        }
        .login-form {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          text-align: left;
        }
        .input-group label {
          font-size: 0.7rem;
          margin-bottom: 0.4rem;
          display: block;
          color: #7aad7a;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }
        .input-wrapper {
          display: flex;
          align-items: center;
          background: #0a0f0a;
          border: 1px solid rgba(34, 197, 94, 0.2);
          border-radius: 2px;
          padding: 0 0.875rem;
          transition: all 0.2s;
        }
        .input-wrapper:focus-within {
          border-color: #22c55e;
          box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.1);
        }
        .input-wrapper :global(svg) {
          color: #22c55e;
          opacity: 0.7;
        }
        input {
          background: transparent;
          border: none;
          padding: 0.875rem;
          color: white;
          width: 100%;
          outline: none;
          font-size: 0.9375rem;
        }
        input::placeholder {
          color: #4d7a4d;
        }
        .login-btn {
          margin-top: 0.5rem;
          height: 3rem;
        }
        .footer {
          margin-top: 1.75rem;
          font-size: 0.8rem;
          color: #4d7a4d;
          padding: 0.75rem;
          border: 1px dashed rgba(34, 197, 94, 0.15);
          border-radius: 2px;
        }
      `}</style>
    </div>
  );
}
