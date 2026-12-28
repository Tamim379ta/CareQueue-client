"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { io } from "socket.io-client";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import StatusBadge from "./StatusBadge";
import { ui, today } from "@/lib/ui";

const actions = {
  RECEPTIONIST: {
    BOOKED: [
      ["CHECKED_IN", "Check in"],
      ["NO_SHOW", "No show"],
    ],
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
      const visible =
        role === "DOCTOR"
          ? list.filter((d) => d.userId === data.user.id)
          : list;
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
    setDate(today());
  }, []);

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
      await api(`/queue/appointments/${id}`, {
        method: "PATCH",
        body: { status },
      });
    } catch (err) {
      setMessage(err.message);
    }
    load();
  };

  const signOut = async () => {
    await authClient.signOut();
    window.location.assign("/login");
  };

  const count = (...statuses) =>
    rows.filter((r) => statuses.includes(r.status)).length;
  const stats = [
    ["Waiting", count("BOOKED", "CHECKED_IN")],
    ["In room", count("IN_CONSULTATION")],
    ["Done", count("COMPLETED")],
  ];

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-5">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {role === "DOCTOR" ? "My queue" : "Reception"}
          </h1>
          <p className="text-sm opacity-60">Live appointment list</p>
        </div>
        <button onClick={signOut} className={ui.ghost}>
          Sign out
        </button>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        <select
          value={doctorId}
          onChange={(e) => {
            setDoctorId(e.target.value);
            setRows([]);
          }}
          className={ui.input}
        >
          {doctors.map((d) => (
            <option key={d.id} value={d.id} className="bg-white text-black">
              {d.name} - {d.specialty}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setRows([]);
          }}
          className={ui.input}
        />
      </div>

      <div className="grid grid-cols-3 gap-3 text-center text-sm">
        {stats.map(([label, value]) => (
          <p key={label} className="rounded-xl bg-teal-500/10 p-3">
            <b className="block text-2xl">{value}</b>
            {label}
          </p>
        ))}
      </div>

      {message && (
        <p role="alert" className="text-sm text-red-500">
          {message}
        </p>
      )}

      {rows.map((row) => (
        <article
          key={row.id}
          className={`${ui.card} flex flex-wrap items-center justify-between gap-3`}
        >
          <div className="flex items-center gap-4">
            <span className="flex size-12 items-center justify-center rounded-full bg-teal-500/15 text-lg font-bold text-teal-500">
              {row.serialNo}
            </span>
            <div>
              <p className="font-semibold">{row.patientName}</p>
              <p className="text-sm opacity-60">{row.slotTime.slice(0, 5)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={row.status} />
            {actions[role][row.status]?.map(([status, label]) => (
              <button
                key={status}
                onClick={() => update(row.id, status)}
                className={ui.ghost}
              >
                {label}
              </button>
            ))}
          </div>
        </article>
      ))}
      {!rows.length && (
        <p className="py-8 text-center opacity-60">
          No appointments for this date.
        </p>
      )}
    </main>
  );
}
