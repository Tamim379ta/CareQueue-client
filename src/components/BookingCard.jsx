"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { ui, today } from "@/lib/ui";

export default function BookingCard({ doctors, onBooked }) {
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState([]);
  const [message, setMessage] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!doctorId || !date) return;
    api(`/doctors/${doctorId}/slots?date=${date}`)
      .then(setSlots)
      .catch((err) => setMessage(err.message));
  }, [doctorId, date, version]);
  useEffect(() => {
    setDate(today());
  }, []);

  const change = (setter) => (e) => {
    setter(e.target.value);
    setSlots([]);
    setMessage("");
  };

  const book = async (slotTime) => {
    try {
      const created = await api("/appointments", {
        method: "POST",
        body: { doctorId, date, slotTime },
      });
      setMessage(`Booked. Your serial is ${created.serialNo}.`);
      onBooked();
    } catch (err) {
      setMessage(err.message);
    }
    setVersion((v) => v + 1);
  };

  return (
    <section className={`${ui.card} flex flex-col gap-3`}>
      <h2 className="text-lg font-semibold">Book an appointment</h2>
      <select
        value={doctorId}
        onChange={change(setDoctorId)}
        className={ui.input}
      >
        <option className="bg-white text-black" value="">
          Select a doctor
        </option>
        {doctors.map((d) => (
          <option className="bg-white text-black" key={d.id} value={d.id}>
            {d.name} - {d.specialty} ({d.fee} BDT)
          </option>
        ))}
      </select>
      <input
        type="date"
        value={date}
        onChange={change(setDate)}
        className={ui.input}
      />
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {slots.map((slot) => (
          <button key={slot} onClick={() => book(slot)} className={ui.ghost}>
            {slot}
          </button>
        ))}
      </div>
      {doctorId && date && !slots.length && (
        <p className="text-sm opacity-70">No free slots to show.</p>
      )}
      {message && <p className="text-sm">{message}</p>}
    </section>
  );
}
