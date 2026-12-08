import { useEffect, useState } from "react";

const CACHE_KEY = "discord-profile-cache";
const REFRESH_MS = 30_000; // vérifie le profil Discord toutes les 30 s

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) || null;
  } catch {
    return null;
  }
}

function buildAvatarUrl(user) {
  if (!user) return "";
  if (user.avatar) {
    const ext = user.avatar.startsWith("a_") ? "gif" : "png";
    return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=256`;
  }
  // Avatar par défaut de Discord si aucune photo n'est définie
  const index = Number((BigInt(user.id) >> 22n) % 6n);
  return `https://cdn.discordapp.com/embed/avatars/${index}.png`;
}

/**
 * Récupère la photo de profil Discord (via l'API publique Lanyard)
 * et la met à jour automatiquement quand elle change.
 */
export function useDiscordProfile(userId) {
  const [profile, setProfile] = useState(() => (userId ? readCache() : null));

  useEffect(() => {
    if (!userId) return undefined;
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch(`https://api.lanyard.rest/v1/users/${userId}`);
        const json = await res.json();
        if (!json.success || cancelled) return;
        const user = json.data.discord_user;
        const next = {
          avatarUrl: buildAvatarUrl(user),
          username: user.global_name || user.username,
          status: json.data.discord_status,
        };
        setProfile(next);
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(next)); } catch { /* ignoré */ }
      } catch {
        /* hors-ligne : on garde la dernière valeur connue */
      }
    }

    load();
    const timer = window.setInterval(load, REFRESH_MS);
    const onVisible = () => { if (document.visibilityState === "visible") load(); };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [userId]);

  return profile;
}
