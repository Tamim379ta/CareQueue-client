"use client";

import { useCallback, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { api } from "@/lib/api";
import StatusBadge from "./StatusBadge";
import { ui } from "@/lib/ui";
export default function LiveQueueCard({ appointment, doctorName, onChange }) {
  const { id, doctorId, appointmentDate: date, slotTime, serialNo, status } = appointment;
  const [queue, setQueue] = useState(null);

  const load = useCallback(
    () => api(`/queue/${doctorId}?date=${date}`).then(setQueue).catch(() => setQueue(null)),
    [doctorId, date]
  );

  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL);
    socket.on("connect", () => {
      socket.emit("join", { doctorId, date });
      load();
    });
    socket.on("queue:changed", () => {
      load();
      onChange();
    });
    return () => socket.disconnect();
  }, [doctorId, date, load, onChange]);

  const cancel = async () => {
    await api(`/appointments/${id}/cancel`, { method: "PATCH" }).catch(() => {});
    onChange();
  };

 return (
  <article className={ui.card}>
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="font-semibold">{doctorName}</p>
        <p className="text-sm opacity-60">{date} at {slotTime.slice(0, 5)}</p>
      </div>
      <StatusBadge status={status} />
    </div>

    <div className="my-5 text-center">
      <p className="text-xs uppercase tracking-widest opacity-50">Your serial</p>
      <p className="text-6xl font-bold text-teal-500">{serialNo}</p>
    </div>

    <div className="grid grid-cols-2 gap-3 text-center text-sm">
      <p className="rounded-xl bg-teal-500/10 p-3"><b className="block text-2xl">{queue?.currentSerial ?? "-"}</b>Now serving</p>
      <p className="rounded-xl bg-teal-500/10 p-3"><b className="block text-2xl">{queue?.ahead ?? "-"}</b>Ahead of you</p>
    </div>

    {status === "BOOKED" && (
      <button onClick={cancel} className="mt-4 text-sm text-red-500 hover:underline">Cancel booking</button>
    )}
  </article>
);
}