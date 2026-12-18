import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import { config } from "../experience.config";
import { createSkyDateCalendar } from "../lib/skyDate";
import { Modal } from "./Modal";

export function SkyDateInvitation({ onClose }: { onClose: () => void }) {
  const [calendarUrl, setCalendarUrl] = useState("");
  const [opened, setOpened] = useState(false);
  const past = Date.now() >= new Date(config.skyDate.endsAt).getTime();
  useEffect(() => {
    const url = URL.createObjectURL(new Blob([createSkyDateCalendar()], { type: "text/calendar;charset=utf-8" }));
    setCalendarUrl(url);
    return () => URL.revokeObjectURL(url);
  }, []);
  return <Modal title="Nuestra cita con el cielo" onClose={onClose} className="sky-date-modal">
    <p className="eyebrow">23 DE DICIEMBRE DE 2026 · SANTA MARTA</p>
    <h2>{config.skyDate.title}</h2>
    <p className="sky-date-time">5:30 p. m. · hora de Colombia</p>
    <div className="sky-date-body">{config.skyDate.paragraphs.map(text => <p key={text}>{text}</p>)}</div>
    <p className="sky-date-closing">{config.skyDate.closing}</p>
    {!past && calendarUrl && <>
      <a className="primary-button wide" href={calendarUrl} download="cita-con-la-luna-23-diciembre.ics" onClick={() => setOpened(true)}><CalendarDays size={17} />Recordármelo</a>
      <p className="privacy-note">Guarda el evento en tu calendario. Incluye un aviso 30 minutos antes, a las 5:00 p. m. La notificación depende de los ajustes de tu calendario.</p>
      {opened && <p className="calendar-feedback" role="status">Abre el archivo descargado y confirma «Añadir» en tu calendario para guardar la cita.</p>}
    </>}
    <button className="text-button sky-date-return" onClick={onClose}>Volver a mi universo</button>
  </Modal>;
}
