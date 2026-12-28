"use client";

import { useCallback, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { api } from "@/lib/api";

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
    <article className="rounded-xl border p-5">
      <p className="font-semibold">{doctorName}</p>
      <p className="text-sm opacity-70">{date} at {slotTime.slice(0, 5)} · {status}</p>
      <div className="mt-3 grid grid-cols-3 text-center">
        <p><b className="block text-2xl">{serialNo}</b>Your serial</p>
        <p><b className="block text-2xl">{queue?.currentSerial ?? "-"}</b>Now serving</p>
        <p><b className="block text-2xl">{queue?.ahead ?? "-"}</b>Ahead of you</p>
      </div>
      {status === "BOOKED" && (
        <button onClick={cancel} className="mt-3 text-sm text-red-500">Cancel booking</button>
      )}
    </article>
  );
}