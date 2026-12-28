"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { io } from "socket.io-client";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

const actions = {
  RECEPTIONIST: {
    BOOKED: [["CHECKED_IN", "Check in"], ["NO_SHOW", "No show"]],
  },
  DOCTOR: {
    CHECKED_IN: [["IN_CONSULTATION", "Call patient"]],
    IN_CONSULTATION: [["COMPLETED", "Complete"]],
  },
};

export default function StaffQueue({ role }) {
  const router = useRouter();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [rows, setRows] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const init = async () => {
      const { data } = await authClient.getSession();
      if (data?.user.role !== role) return router.push("/login");

      const list = await api("/doctors");
      const visible = role === "DOCTOR" ? list.filter((d) => d.userId === data.user.id) : list;
      setDoctors(visible);
      setDoctorId(visible[0]?.id ?? "");
    };
    init().catch((err) => setMessage(err.message));
  }, [role, router]);

  const load = useCallback(() => {
    if (!doctorId || !date) return;
    api(`/queue/${doctorId}?date=${date}`)
      .then((data) => setRows(data.appointments))
      .catch((err) => setMessage(err.message));
  }, [doctorId, date]);

  useEffect(() => {
    if (!doctorId || !date) return;
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL);
    socket.on("connect", () => {
      socket.emit("join", { doctorId, date });
      load();
    });
    socket.on("queue:changed", load);
    return () => socket.disconnect();
  }, [doctorId, date, load]);

  const update = async (id, status) => {
    setMessage("");
    try {
      await api(`/queue/appointments/${id}`, { method: "PATCH", body: { status } });
    } catch (err) {
      setMessage(err.message);
    }
    load();
  };

  const signOut = async () => {
    await authClient.signOut();
    router.push("/login");
  };

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-5">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{role === "DOCTOR" ? "My queue" : "Reception"}</h1>
        <button onClick={signOut} className="text-sm">Sign out</button>
      </header>
      <select value={doctorId} onChange={(e) => { setDoctorId(e.target.value); setRows([]); }} className="rounded-lg border bg-transparent px-3 py-2">
        {doctors.map((d) => (
          <option key={d.id} value={d.id}>{d.name} - {d.specialty}</option>
        ))}
      </select>
      <input type="date" value={date} onChange={(e) => { setDate(e.target.value); setRows([]); }} className="rounded-lg border bg-transparent px-3 py-2" />
      {message && <p className="text-sm text-red-500">{message}</p>}
      {rows.map((row) => (
        <article key={row.id} className="flex items-center justify-between rounded-xl border p-4">
          <div>
            <p className="font-semibold">{row.serialNo}. {row.patientName}</p>
            <p className="text-sm opacity-70">{row.slotTime.slice(0, 5)} · {row.status}</p>
          </div>
          <div className="flex gap-2">
            {actions[role][row.status]?.map(([status, label]) => (
              <button key={status} onClick={() => update(row.id, status)} className="rounded-lg border px-3 py-1 text-sm">
                {label}
              </button>
            ))}
          </div>
        </article>
      ))}
      {date && !rows.length && <p className="opacity-70">No appointments to show.</p>}
    </main>
  );
}