"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface AuthFormProps {
  supabaseEnabled: boolean;
}

export default function AuthForm({ supabaseEnabled }: AuthFormProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!supabaseEnabled) {
      enterDemo("student");
      return;
    }

    setLoading(true);
    const supabase = createClient();

    if (mode === "login") {
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (loginError) {
        setError(loginError.message);
        setLoading(false);
        return;
      }
    } else {
      const { error: registerError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      if (registerError) {
        setError(registerError.message);
        setLoading(false);
        return;
      }
    }

    router.push("/roadmap");
    router.refresh();
  }

  function enterDemo(role: "student" | "admin") {
    window.localStorage.setItem("codequest:demo-role", role);
    router.push(role === "admin" ? "/admin" : "/roadmap");
    router.refresh();
  }

  return (
    <section className="auth-panel">
      <div className="segmented-control" aria-label="Choose auth mode">
        <button
          type="button"
          className={mode === "login" ? "active" : ""}
          onClick={() => setMode("login")}
        >
          Login
        </button>
        <button
          type="button"
          className={mode === "register" ? "active" : ""}
          onClick={() => setMode("register")}
        >
          Register
        </button>
      </div>

      {!supabaseEnabled ? (
        <div className="demo-callout">
          <strong>Demo mode</strong>
          <span>
            Add Supabase environment variables to enable real accounts and saved
            server progress.
          </span>
        </div>
      ) : null}

      <form className="form-stack" onSubmit={handleSubmit}>
        {mode === "register" ? (
          <label>
            <span>Full name</span>
            <input
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Student name"
              required
            />
          </label>
        ) : null}

        <label>
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="student@example.com"
            required={supabaseEnabled}
          />
        </label>

        <label>
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Minimum 6 characters"
            minLength={6}
            required={supabaseEnabled}
          />
        </label>

        {error ? <p className="form-error">{error}</p> : null}

        <button className="primary-button" type="submit" disabled={loading}>
          {loading ? "Working..." : mode === "login" ? "Login" : "Create account"}
        </button>
      </form>

      {!supabaseEnabled ? (
        <div className="demo-buttons">
          <button type="button" onClick={() => enterDemo("student")}>
            Student demo
          </button>
          <button type="button" onClick={() => enterDemo("admin")}>
            Admin demo
          </button>
        </div>
      ) : null}
    </section>
  );
}
