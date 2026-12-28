"use client";

import { useState } from "react";
import { FaHeartbeat, FaUser, FaUserTie, FaUserMd } from "react-icons/fa";
import { authClient } from "@/lib/auth-client";
import { ui } from "@/lib/ui";

const home = { PATIENT: "/patient", RECEPTIONIST: "/reception", DOCTOR: "/doctor" };

const demos = [
  { label: "Patient", icon: FaUser, email: "patient@test.com", password: "Patient@123" },
  { label: "Reception", icon: FaUserTie, email: "reception@test.com", password: "Reception@123" },
  { label: "Doctor", icon: FaUserMd, email: "doctor@test.com", password: "Doctor@123" },
];

export default function LoginForm() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const signIn = async (credentials) => {
    setError("");
    setLoading(true);
    const { data, error } = await authClient.signIn.email(credentials);
    if (error) {
      setError(error.message || "Login failed");
      setLoading(false);
      return;
    }
   window.location.assign(home[data.user.role]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    signIn(Object.fromEntries(new FormData(e.currentTarget)));
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-teal-500/10 to-transparent p-5">
      <div className={`${ui.card} w-full max-w-sm`}>
        <div className="mb-6 text-center">
          <FaHeartbeat className="mx-auto mb-2 text-4xl text-teal-500" />
          <h1 className="text-2xl font-bold">CareQueue</h1>
          <p className="text-sm opacity-60">Book a doctor and follow your serial live</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input name="email" type="email" required placeholder="Email" className={ui.input} />
          <input name="password" type="password" required placeholder="Password" className={ui.input} />
          {error && <p role="alert" className="text-sm text-red-500">{error}</p>}
          <button disabled={loading} className={ui.primary}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="my-4 text-center text-xs uppercase tracking-wide opacity-50">Try a demo account</p>
        <div className="grid grid-cols-3 gap-2">
          {demos.map(({ label, icon: Icon, email, password }) => (
            <button key={label} disabled={loading} onClick={() => signIn({ email, password })} className={`${ui.ghost} flex flex-col items-center gap-1`}>
              <Icon />
              {label}
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}