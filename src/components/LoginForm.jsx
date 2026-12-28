"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const home = { PATIENT: "/patient", RECEPTIONIST: "/reception", DOCTOR: "/doctor" };

export default function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const form = Object.fromEntries(new FormData(e.currentTarget));
    const { data, error } = await authClient.signIn.email(form);

    if (error) {
      setError(error.message || "Login failed");
      setLoading(false);
      return;
    }
    router.push(home[data.user.role]);
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto mt-24 flex w-full max-w-sm flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">CareQueue</h1>
      <input name="email" type="email" required placeholder="Email" className="rounded-lg border px-3 py-2" />
      <input name="password" type="password" required placeholder="Password" className="rounded-lg border px-3 py-2" />
      {error && <p className="text-sm text-red-500">{error}</p>}
      <button disabled={loading} className="rounded-lg bg-teal-600 py-2 text-white disabled:opacity-50">
        {loading ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}