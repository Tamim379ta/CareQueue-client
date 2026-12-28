"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import BookingCard from "./BookingCard";
import LiveQueueCard from "./LiveQueueCard";
import { ui } from "@/lib/ui";

const active = ["BOOKED", "CHECKED_IN", "IN_CONSULTATION"];

export default function PatientDashboard() {
  const router = useRouter();
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);

  const loadMine = useCallback(
    () =>
      api("/appointments/mine")
        .then(setAppointments)
        .catch(() => router.push("/login")),
    [router],
  );

  useEffect(() => {
    api("/doctors")
      .then(setDoctors)
      .catch(() => router.push("/login"));
    loadMine();
  }, [loadMine, router]);

  const signOut = async () => {
    await authClient.signOut();
    window.location.assign("/login");
  };

  const upcoming = appointments.filter((a) => active.includes(a.status));

  return (
    <main className="mx-auto w-full flex max-w-2xl flex-col gap-5 p-5">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My appointments</h1>
          <p className="text-sm opacity-60">Your queue updates automatically</p>
        </div>
        <button onClick={signOut} className={ui.ghost}>
          Sign out
        </button>
      </header>
      {upcoming.map((a) => (
        <LiveQueueCard
          key={a.id}
          appointment={a}
          doctorName={doctors.find((d) => d.id === a.doctorId)?.name}
          onChange={loadMine}
        />
      ))}
      {!upcoming.length && (
        <p className="opacity-70">No upcoming appointments.</p>
      )}
      <BookingCard doctors={doctors} onBooked={loadMine} />
    </main>
  );
}
