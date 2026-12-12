import { useCallback, useEffect, useState } from "react";
import { projects as defaultProjects } from "../content.js";
import { getCategory, normalizeTags } from "../categories.js";

const LOCAL_KEY = "portfolio-projects-v1";
const LOCAL_TAGS_KEY = "portfolio-tags-v1";
// Empreinte SHA-256 du mot de passe admin (mode local uniquement — voir README-ADMIN.md)
const LOCAL_PASSWORD_HASH = "d60e0e259a7efbb65f887b4cc8993e0ab78ced1fb25aa38ab633681cd32bcd90";

let adminPassword = ""; // gardé en mémoire uniquement, le temps de la session

const slug = (text) => String(text).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function withIds(list) {
  return list.map((project, index) => ({ ...project, category: getCategory(project.category).label, tags: normalizeTags(project.tags).map((t) => t.label), id: project.id || `${slug(project.title) || "projet"}-${index}` }));
}

export function newId() {
  return `p-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function readLocal() {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_KEY));
    return Array.isArray(raw) ? withIds(raw) : null;
  } catch {
    return null;
  }
}

function readLocalTags() {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_TAGS_KEY));
    return Array.isArray(raw) ? raw : null;
  } catch {
    return null;
  }
}

/** Bibliothèque de tags partagée : tags enregistrés + tous ceux trouvés dans les projets (anciens tags inclus). */
function buildLibrary(rawProjects, stored) {
  const map = new Map();
  normalizeTags(stored).forEach((t) => map.set(t.label.toLowerCase(), t));
  (rawProjects || []).forEach((p) => normalizeTags(p.tags).forEach((t) => { if (!map.has(t.label.toLowerCase())) map.set(t.label.toLowerCase(), t); }));
  return [...map.values()];
}

async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function fetchRemote() {
  try {
    const res = await fetch("/api/projects", { cache: "no-store" });
    if (!res.ok || !(res.headers.get("content-type") || "").includes("json")) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/** Liste des projets : API en ligne si elle existe, sinon stockage local du navigateur. */
export function usePortfolioProjects() {
  const [projects, setProjects] = useState(() => readLocal() || withIds(defaultProjects));
  const [tags, setTags] = useState(() => buildLibrary(readLocal() || defaultProjects, readLocalTags()));
  const [mode, setMode] = useState("local"); // "local" | "remote"

  useEffect(() => {
    let cancelled = false;
    fetchRemote().then((data) => {
      if (cancelled || !data) return;
      setMode("remote");
      if (Array.isArray(data.projects)) setProjects(withIds(data.projects));
      setTags(buildLibrary(Array.isArray(data.projects) ? data.projects : [], data.tags));
    });
    return () => { cancelled = true; };
  }, []);

  const saveProjects = useCallback(async (list, tagList) => {
    const clean = withIds(list);
    const library = tagList || tags;
    if (mode === "remote") {
      const res = await fetch("/api/projects", {
        method: "PUT",
        headers: { "Content-Type": "application/json", "x-admin-password": adminPassword },
        body: JSON.stringify({ projects: clean, tags: library }),
      });
      if (!res.ok) throw new Error(res.status === 401 ? "Session expirée : reconnectez-vous." : "Échec de l'enregistrement.");
    } else {
      try {
        localStorage.setItem(LOCAL_KEY, JSON.stringify(clean));
        localStorage.setItem(LOCAL_TAGS_KEY, JSON.stringify(library));
      } catch {
        throw new Error("Stockage du navigateur plein : utilisez des images plus légères.");
      }
    }
    setProjects(clean);
    setTags(library);
  }, [mode, tags]);

  const resetProjects = useCallback(async () => {
    if (mode === "remote") {
      await saveProjects(defaultProjects, buildLibrary(defaultProjects, []));
    } else {
      try { localStorage.removeItem(LOCAL_KEY); localStorage.removeItem(LOCAL_TAGS_KEY); } catch { /* ignoré */ }
      setProjects(withIds(defaultProjects));
      setTags(buildLibrary(defaultProjects, []));
    }
  }, [mode, saveProjects]);

  return { projects, tags, mode, saveProjects, resetProjects };
}

export async function verifyPassword(password, mode) {
  const value = password.trim();
  if (!value) return false;
  if (mode === "remote") {
    const res = await fetch("/api/login", { method: "POST", headers: { "x-admin-password": value } });
    if (res.status === 503) throw new Error("Le secret ADMIN_PASSWORD n'est pas encore configuré sur Cloudflare.");
    if (res.ok) adminPassword = value;
    return res.ok;
  }
  const ok = (await sha256(value)) === LOCAL_PASSWORD_HASH;
  if (ok) adminPassword = value;
  return ok;
}

export function clearAdminSession() {
  adminPassword = "";
}

/** Redimensionne l'image, puis l'envoie à l'API (mode en ligne) ou la convertit en data-URL (mode local). */
export async function prepareImage(file, mode) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.85));
  if (!blob) throw new Error("Image illisible.");

  if (mode === "remote") {
    const res = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": blob.type, "x-admin-password": adminPassword },
      body: blob,
    });
    if (!res.ok) throw new Error("Échec de l'envoi de l'image.");
    return (await res.json()).url;
  }
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Image illisible."));
    reader.readAsDataURL(blob);
  });
}
