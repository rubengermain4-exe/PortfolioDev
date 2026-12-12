import { useCallback, useEffect, useRef, useState } from "react";
import { Minus, Plus, Settings2, X } from "lucide-react";
import "./shimeji.css";

const PREF_KEY = "ruben-mahoraga-shimeji-v1";
const SPRITES = {
  walk: "/manus-storage/public/async-images/CqVOSa6SFeJsiI1Zew726E/image-1.webp",
  idle: "/manus-storage/public/async-images/CqVOSa6SFeJsiI1Zew726E/image-2.webp",
  sleep: "/manus-storage/public/async-images/CqVOSa6SFeJsiI1Zew726E/image-3.webp",
  jump: "/manus-storage/public/async-images/CqVOSa6SFeJsiI1Zew726E/image-4.webp",
  interact: "/manus-storage/public/async-images/CqVOSa6SFeJsiI1Zew726E/image-5.webp",
  angry: "/manus-storage/public/async-images/HZ54tS0I5LD4RsHzZHAgrF/image-1.webp",
  surprise: "/manus-storage/public/async-images/HZ54tS0I5LD4RsHzZHAgrF/image-2.webp",
};

function readPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(PREF_KEY) || "{}");
    return {
      enabled: typeof saved.enabled === "boolean" ? saved.enabled : true,
      size: Number.isFinite(saved.size) ? Math.min(128, Math.max(56, saved.size)) : 80,
    };
  } catch {
    return { enabled: true, size: 80 };
  }
}

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const randomBetween = (min, max) => min + Math.random() * (max - min);

function visiblePerch(size) {
  const selectors = ".project-card, .skill-card, .service-row, .about-motto, .services-aside";
  const candidates = [...document.querySelectorAll(selectors)].filter((element) => {
    const rect = element.getBoundingClientRect();
    const style = window.getComputedStyle(element);
    return rect.width > 48 && rect.height > 24 && rect.top > 64 && rect.bottom < window.innerHeight - 30 && style.visibility !== "hidden" && style.display !== "none";
  });
  if (!candidates.length || Math.random() < 0.35) return null;
  const rect = candidates[Math.floor(Math.random() * candidates.length)].getBoundingClientRect();
  const width = size * 0.68;
  return {
    x: clamp(randomBetween(rect.left + 8, Math.max(rect.left + 9, rect.right - width - 8)), 4, window.innerWidth - width - 4),
    y: clamp(rect.top - size + 14, 58, window.innerHeight - size - 10),
  };
}

export default function MahoragaShimeji() {
  const initial = readPreferences();
  const [enabled, setEnabled] = useState(initial.enabled);
  const [size, setSize] = useState(initial.size);
  const [menuOpen, setMenuOpen] = useState(false);
  const [action, setAction] = useState("idle");
  const [facing, setFacing] = useState("right");
  const [position, setPosition] = useState(() => ({ x: 14, y: Math.max(56, window.innerHeight - initial.size - 18) }));
  const positionRef = useRef(position);
  const draggingRef = useRef(false);
  const dragStartRef = useRef(null);
  const lastReactionRef = useRef(0);

  const place = useCallback((next) => {
    positionRef.current = next;
    setPosition(next);
  }, []);

  useEffect(() => {
    try { localStorage.setItem(PREF_KEY, JSON.stringify({ enabled, size })); } catch { /* Stockage indisponible : réglages de session uniquement. */ }
  }, [enabled, size]);

  useEffect(() => {
    if (!enabled) return undefined;
    let timer;
    let stopped = false;
    const planNext = () => {
      if (stopped) return;
      if (document.hidden || draggingRef.current) {
        timer = window.setTimeout(planNext, document.hidden ? 1200 : 500);
        return;
      }
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setAction("idle");
        timer = window.setTimeout(planNext, 5000);
        return;
      }
      const roll = Math.random();
      if (roll < 0.49) {
        const perch = visiblePerch(size);
        const atEdge = Math.random() < 0.26;
        const from = positionRef.current;
        const width = size * 0.68;
        const next = perch || (atEdge
          ? { x: Math.random() < 0.5 ? 3 : window.innerWidth - width - 3, y: randomBetween(65, Math.max(70, window.innerHeight - size - 30)) }
          : { x: randomBetween(8, Math.max(9, window.innerWidth - width - 8)), y: window.innerHeight - size - randomBetween(14, 38) });
        const climb = atEdge && !perch;
        setFacing(next.x < from.x ? "left" : "right");
        setAction(climb ? "climb" : "walk");
        place(next);
        const travel = Math.hypot(next.x - from.x, next.y - from.y);
        timer = window.setTimeout(() => {
          if (stopped) return;
          setAction(Math.random() < 0.15 ? "sleep" : "idle");
          timer = window.setTimeout(planNext, randomBetween(1400, 3900));
        }, clamp(travel * 9, 900, climb ? 2800 : 2600));
      } else {
        const nextAction = roll < 0.63 ? "idle" : roll < 0.73 ? "sleep" : roll < 0.82 ? "jump" : roll < 0.89 ? "surprise" : roll < 0.94 ? "angry" : "interact";
        setAction(nextAction);
        timer = window.setTimeout(() => {
          if (stopped) return;
          setAction("idle");
          timer = window.setTimeout(planNext, randomBetween(1200, 3300));
        }, nextAction === "sleep" ? randomBetween(2600, 4800) : randomBetween(650, 1300));
      }
    };
    timer = window.setTimeout(planNext, 700);
    const onVisibility = () => {
      window.clearTimeout(timer);
      if (document.hidden) setAction("idle");
      else timer = window.setTimeout(planNext, 500);
    };
    const onResize = () => {
      const width = size * 0.68;
      const maxX = Math.max(4, window.innerWidth - width - 4);
      const maxY = Math.max(58, window.innerHeight - size - 8);
      place({ x: clamp(positionRef.current.x, 4, maxX), y: clamp(positionRef.current.y, 58, maxY) });
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
    };
  }, [enabled, place, size]);

  useEffect(() => {
    if (!enabled) return undefined;
    const onPointerMove = (event) => {
      if (draggingRef.current || performance.now() - lastReactionRef.current < 1000) return;
      const centerX = positionRef.current.x + size * 0.34;
      const centerY = positionRef.current.y + size * 0.5;
      if (Math.hypot(event.clientX - centerX, event.clientY - centerY) < 76) {
        lastReactionRef.current = performance.now();
        setAction("surprise");
        window.setTimeout(() => setAction((current) => current === "surprise" ? "interact" : current), 620);
      }
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [enabled, size]);

  const handlePointerDown = (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    draggingRef.current = true;
    dragStartRef.current = { x: event.clientX, y: event.clientY, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
    setAction("interact");
  };

  const handlePointerMove = (event) => {
    if (!draggingRef.current || !dragStartRef.current) return;
    const start = dragStartRef.current;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 4) start.moved = true;
    const width = size * 0.68;
    place({
      x: clamp(event.clientX - width / 2, 2, window.innerWidth - width - 2),
      y: clamp(event.clientY - size / 2, 58, window.innerHeight - size - 5),
    });
  };

  const handlePointerUp = () => {
    if (!draggingRef.current) return;
    const wasDragged = dragStartRef.current?.moved;
    draggingRef.current = false;
    dragStartRef.current = null;
    setAction(wasDragged ? "idle" : "interact");
  };

  const triggerInteraction = () => {
    if (dragStartRef.current?.moved) return;
    setAction("interact");
    window.setTimeout(() => setAction((current) => current === "interact" ? "idle" : current), 1100);
  };

  return (
    <div className="shimeji-layer" aria-label="Compagnon Mahoraga">
      {enabled && (
        <button
          className={`shimeji-sprite is-${action} faces-${facing}`}
          style={{ left: position.x, top: position.y, "--shimeji-size": `${size}px` }}
          type="button"
          aria-label="Mahoraga, compagnon animé. Cliquez pour interagir ou faites-le glisser."
          title="Cliquez ou faites glisser Mahoraga"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onClick={triggerInteraction}
        >
          <img className="shimeji-art" src={SPRITES[action] || SPRITES.idle} alt="" draggable="false" />
          {action === "sleep" && <span className="shimeji-zs" aria-hidden="true">z<span>z</span></span>}
          {(action === "surprise" || action === "angry") && <span className="shimeji-mark" aria-hidden="true">{action === "angry" ? "!!" : "?"}</span>}
        </button>
      )}

      <div className="shimeji-controls">
        {menuOpen && (
          <div className="shimeji-panel" id="shimeji-panel">
            <div className="shimeji-panel-heading"><span>MAHORAGA / SHIMEJI</span><button type="button" className="shimeji-close" aria-label="Fermer le menu" onClick={() => setMenuOpen(false)}><X size={15} /></button></div>
            <button className={`shimeji-power ${enabled ? "is-on" : ""}`} type="button" aria-pressed={enabled} onClick={() => setEnabled((value) => !value)}>
              <span className="shimeji-power-dot" />{enabled ? "Compagnon activé" : "Compagnon désactivé"}
            </button>
            <label className="shimeji-size-label" htmlFor="shimeji-size">Taille <strong>{size} px</strong></label>
            <div className="shimeji-size-control">
              <button type="button" aria-label="Réduire la taille" onClick={() => setSize((value) => Math.max(56, value - 8))}><Minus size={14} /></button>
              <input id="shimeji-size" type="range" min="56" max="128" step="4" value={size} onChange={(event) => setSize(Number(event.target.value))} />
              <button type="button" aria-label="Agrandir la taille" onClick={() => setSize((value) => Math.min(128, value + 8))}><Plus size={14} /></button>
            </div>
            <p>Attrapez-le pour le déplacer. Il aime se poser près de vos projets.</p>
          </div>
        )}
        <button className="shimeji-menu-button" type="button" aria-expanded={menuOpen} aria-controls="shimeji-panel" onClick={() => setMenuOpen((value) => !value)}>
          <Settings2 size={15} /><span>Shimeji</span>
        </button>
      </div>
    </div>
  );
}
