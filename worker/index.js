// API optionnelle (Cloudflare Workers + KV) : rend les modifications admin visibles par tous les visiteurs.
// Le mot de passe n'est JAMAIS dans le code : il est stocké comme secret (ADMIN_PASSWORD).

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

async function sha256(text) {
  return crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
}

async function isAdmin(request, env) {
  const given = (request.headers.get("x-admin-password") || "").trim();
  const expected = String(env.ADMIN_PASSWORD || "").trim(); // ignore les espaces collés par erreur
  if (!expected || !given) return false;
  const [a, b] = await Promise.all([sha256(given), sha256(expected)]);
  return crypto.subtle.timingSafeEqual(a, b);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method;

    if (!pathname.startsWith("/api/")) return env.ASSETS.fetch(request);

    if (pathname === "/api/projects" && method === "GET") {
      const stored = await env.PORTFOLIO.get("projects", "json");
      const tags = await env.PORTFOLIO.get("tags", "json");
      return json({ projects: stored, tags });
    }

    if (pathname.startsWith("/api/img/") && method === "GET") {
      const id = pathname.slice("/api/img/".length);
      const { value, metadata } = await env.PORTFOLIO.getWithMetadata(`img:${id}`, "arrayBuffer");
      if (!value) return new Response("Introuvable", { status: 404 });
      return new Response(value, {
        headers: { "content-type": metadata?.type || "image/webp", "cache-control": "public, max-age=31536000, immutable" },
      });
    }

    // Toutes les routes ci-dessous exigent le mot de passe admin
    if (!String(env.ADMIN_PASSWORD || "").trim()) return json({ error: "not_configured" }, 503);
    if (!(await isAdmin(request, env))) return json({ error: "Non autorisé" }, 401);

    if (pathname === "/api/login" && method === "POST") return json({ ok: true });

    if (pathname === "/api/projects" && method === "PUT") {
      const body = await request.json().catch(() => null);
      if (!body || !Array.isArray(body.projects) || body.projects.length > 100) return json({ error: "Données invalides" }, 400);
      await env.PORTFOLIO.put("projects", JSON.stringify(body.projects));
      if (Array.isArray(body.tags) && body.tags.length <= 200) {
        const tags = body.tags
          .filter((t) => t && typeof t.label === "string" && t.label.trim())
          .map((t) => ({ label: t.label.trim().slice(0, 40), color: /^#[0-9a-f]{6}$/i.test(t.color) ? t.color : "#9b62ff" }));
        await env.PORTFOLIO.put("tags", JSON.stringify(tags));
      }
      return json({ ok: true });
    }

    if (pathname === "/api/upload" && method === "POST") {
      const type = request.headers.get("content-type") || "";
      if (!type.startsWith("image/")) return json({ error: "Image requise" }, 400);
      const data = await request.arrayBuffer();
      if (data.byteLength > 3 * 1024 * 1024) return json({ error: "Image trop lourde" }, 413);
      const id = crypto.randomUUID();
      await env.PORTFOLIO.put(`img:${id}`, data, { metadata: { type } });
      return json({ url: `/api/img/${id}` });
    }

    return json({ error: "Introuvable" }, 404);
  },
};
