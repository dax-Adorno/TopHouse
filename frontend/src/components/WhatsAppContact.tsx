import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { buildGeneralContactHref } from "../lib/contact";
import "../styles/whatsapp.css";

const storageKey = "tophouse:whatsapp:next-open";
const cooldownMs = 30_000;
const captions = [
  "¡Hola! ¡Bienvenido a TopHouse!",
  "¿Necesitás comunicarte con un asesor?",
  "Hacé clic para realizar tu consulta",
];

function nextAllowedTime() {
  try {
    const saved = Number(localStorage.getItem(storageKey));
    return Number.isFinite(saved)
      ? Math.min(saved, Date.now() + cooldownMs)
      : 0;
  } catch {
    return 0;
  }
}

export function WhatsAppContact() {
  const { pathname } = useLocation();
  const [nextOpen, setNextOpen] = useState(nextAllowedTime);
  const [now, setNow] = useState(Date.now);
  const seconds = Math.max(0, Math.ceil((nextOpen - now) / 1000));

  useEffect(() => {
    const sync = () => {
      setNextOpen(nextAllowedTime());
      setNow(Date.now());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    if (nextOpen <= Date.now()) return;
    const timer = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [nextOpen]);

  if (pathname === "/admin" || pathname.startsWith("/admin/")) return null;

  return (
    <aside className="whatsapp-contact" aria-label="Asesoramiento por WhatsApp">
      <span className="whatsapp-caption" aria-hidden="true">
        {captions.map((caption) => (
          <span key={caption}>{caption}</span>
        ))}
      </span>
      <a
        className="whatsapp-button"
        href={buildGeneralContactHref()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Hacé tu consulta con un asesor por WhatsApp"
        aria-describedby="whatsapp-status"
        aria-disabled={seconds > 0}
        onClick={(event) => {
          const timestamp = Date.now();
          if (timestamp < Math.max(nextOpen, nextAllowedTime())) {
            event.preventDefault();
            return;
          }
          const next = timestamp + cooldownMs;
          setNow(timestamp);
          setNextOpen(next);
          try {
            localStorage.setItem(storageKey, String(next));
          } catch {
            // Keep the in-memory cooldown when storage is unavailable.
          }
        }}
      >
        <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
          <path
            d="M16 3a12.7 12.7 0 0 0-11 19l-2 7 7.2-1.9A12.8 12.8 0 1 0 16 3Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M12 9c-.4-.9-.8-.8-1.2-.8-.8 0-2 1.2-2 2.7 0 3.4 5.4 9.4 9.9 10.3 1.8.4 3.3-.7 3.8-1.9.2-.5.2-1 0-1.1l-3-1.5c-.4-.2-.6-.1-.9.3l-1.1 1.3c-.3.3-.5.3-.9.1-1.7-.8-3.4-2.2-4.3-3.8-.2-.3-.2-.6.1-.9l.9-1.1c.2-.3.2-.5.1-.8Z"
            fill="currentColor"
          />
        </svg>
      </a>
      <span id="whatsapp-status" className="whatsapp-status" role="status">
        {seconds > 0 ? `Podés volver a abrir WhatsApp en ${seconds} s` : ""}
      </span>
    </aside>
  );
}
