import React, { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Check, Download, ImagePlus, LogOut, Pencil, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { CATEGORIES, TAG_COLORS, normalizeTags } from "../categories.js";
import { newId, prepareImage, verifyPassword } from "./projectsStore.js";

/* ───────────── Fenêtre de connexion ───────────── */
export function AdminLogin({ mode, onSuccess, onClose }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);
  useEffect(() => {
    const onKey = (event) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (await verifyPassword(password, mode)) onSuccess();
      else { setError("Mot de passe incorrect."); setPassword(""); }
    } catch (err) {
      setError(err.message || "Connexion impossible, réessayez.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="adm-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <form className="adm-login" onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="adm-login-title">
        <button type="button" className="adm-icon-btn adm-login-close" onClick={onClose} aria-label="Fermer"><X size={16} /></button>
        <span className="adm-kicker">ACCÈS PRIVÉ</span>
        <h2 id="adm-login-title">Espace admin</h2>
        <label className="adm-field">
          <span>Mot de passe</span>
          <input ref={inputRef} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="adm-error" role="alert">{error}</p>}
        <button className="adm-btn adm-btn--primary" type="submit" disabled={busy || !password}>{busy ? "Vérification…" : "Entrer"}</button>
      </form>
    </div>
  );
}

/* ───────────── Formulaire d'un projet ───────────── */
function NewTagForm({ onCreate }) {
  const [label, setLabel] = useState("");
  const [color, setColor] = useState(TAG_COLORS[0]);
  async function add() {
    const clean = label.trim();
    if (!clean) return;
    await onCreate({ label: clean, color });
    setLabel("");
  }
  return (
    <div className="adm-tag-new">
      <input value={label} placeholder="Nouveau tag (ex. Éducation)" onChange={(e) => setLabel(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} />
      <div className="adm-swatches" role="radiogroup" aria-label="Couleur du tag">
        {TAG_COLORS.map((c) => <button type="button" key={c} role="radio" aria-checked={color === c} className={color === c ? "is-on" : ""} style={{ background: c }} onClick={() => setColor(c)} aria-label={c} />)}
        <input type="color" value={color} onChange={(e) => setColor(e.target.value)} aria-label="Couleur personnalisée" />
      </div>
      <button type="button" className="adm-btn" onClick={add} disabled={!label.trim()}><Plus size={14} /> Créer</button>
    </div>
  );
}

/** Choix des tags d'un projet : on clique sur les tags déjà créés (partagés par toutes les cartes). */
function TagPicker({ selected, library, onToggle, onCreate }) {
  return (
    <div className="adm-field adm-field--wide adm-tags">
      <span>Étiquettes (cliquez pour ajouter ou retirer)</span>
      <div className="adm-tag-list">
        {library.length === 0 && <small>Aucun tag créé pour l'instant : créez-en un ci-dessous.</small>}
        {library.map((tag) => (
          <button type="button" key={tag.label} className={`adm-tag-chip adm-tag-pick ${selected.includes(tag.label) ? "is-on" : ""}`} style={{ "--tag": tag.color }} aria-pressed={selected.includes(tag.label)} onClick={() => onToggle(tag.label)}>
            {selected.includes(tag.label) && <Check size={12} />} {tag.label}
          </button>
        ))}
      </div>
      <NewTagForm onCreate={onCreate} />
    </div>
  );
}

/** Onglet « Tags » : couleur et suppression, valables pour toutes les cartes. */
function TagsManager({ library, projects, onCreate, onColor, onDelete }) {
  const [confirm, setConfirm] = useState(null);
  const uses = (label) => projects.filter((p) => p.tags.includes(label)).length;
  return (
    <>
      <h3 className="adm-section-title">Mes tags ({library.length})</h3>
      <p className="adm-notice">Un tag créé ici est disponible sur toutes les cartes. Changer sa couleur la change partout.</p>
      <ul className="adm-list">
        {library.map((tag) => (
          <li className="adm-row" key={tag.label}>
            <span className="adm-tag-chip" style={{ "--tag": tag.color }}>
              <input type="color" value={tag.color} aria-label={`Couleur de ${tag.label}`} onChange={(e) => onColor(tag.label, e.target.value)} />
              {tag.label}
            </span>
            <div className="adm-row-info"><span>Utilisé sur {uses(tag.label)} carte{uses(tag.label) > 1 ? "s" : ""}</span></div>
            <div className="adm-row-actions">
              {confirm === tag.label ? (
                <button className="adm-btn adm-btn--danger" onClick={async () => { await onDelete(tag.label); setConfirm(null); }}>Confirmer</button>
              ) : (
                <button className="adm-icon-btn adm-icon-btn--danger" onClick={() => setConfirm(tag.label)} onBlur={() => setConfirm(null)} aria-label={`Supprimer ${tag.label}`}><Trash2 size={15} /></button>
              )}
            </div>
          </li>
        ))}
        {library.length === 0 && <li className="adm-empty">Aucun tag pour l'instant.</li>}
      </ul>
      <NewTagForm onCreate={onCreate} />
    </>
  );
}

function ProjectForm({ initial, library, onCreateTag, mode, onCancel, onSubmit }) {
  const [draft, setDraft] = useState({ ...initial, tags: normalizeTags(initial.tags).map((t) => t.label) });
  const toggleTag = (label) => setDraft((d) => ({ ...d, tags: d.tags.includes(label) ? d.tags.filter((t) => t !== label) : [...d.tags, label] }));
  async function createTag(tag) { await onCreateTag(tag); setDraft((d) => ({ ...d, tags: d.tags.includes(tag.label) ? d.tags : [...d.tags, tag.label] })); }
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const set = (key) => (event) => setDraft((d) => ({ ...d, [key]: event.target.value }));

  async function onFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const image = await prepareImage(file, mode);
      setDraft((d) => ({ ...d, image }));
    } catch (err) {
      setError(err.message || "Impossible de charger l'image.");
    } finally {
      setUploading(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    if (!draft.title.trim()) { setError("Le titre est obligatoire."); return; }
    let url = draft.url.trim();
    if (url && !/^https?:\/\//i.test(url)) url = `https://${url}`;
    const { ...rest } = draft;
    onSubmit({
      ...rest,
      title: draft.title.trim(),
      category: draft.category || "Web",
      type: draft.type.trim(),
      description: draft.description.trim(),
      tags: draft.tags,
      url,
    });
  }

  return (
    <form className="adm-form" onSubmit={submit}>
      <div className="adm-form-grid">
        <label className="adm-field"><span>Titre</span><input value={draft.title} onChange={set("title")} required /></label>
        <label className="adm-field"><span>Catégorie</span>
          <select value={draft.category} onChange={set("category")}>
            {CATEGORIES.map((c) => <option key={c.key} value={c.label}>{c.label}</option>)}
          </select>
        </label>
        <label className="adm-field"><span>Type de projet</span><input value={draft.type} onChange={set("type")} placeholder="Ex. Plateforme éducative" /></label>
        <label className="adm-field"><span>Lien de redirection</span><input type="text" inputMode="url" value={draft.url} onChange={set("url")} placeholder="https://… (vide = carte non cliquable)" /></label>
        <label className="adm-field adm-field--wide"><span>Description</span><textarea rows={3} value={draft.description} onChange={set("description")} /></label>
        <TagPicker selected={draft.tags} library={library} onToggle={toggleTag} onCreate={createTag} />
      </div>

      <div className="adm-image-box">
        <div className="adm-image-preview">
          {draft.image ? <img src={draft.image} alt="Aperçu" /> : <span>Aucune image</span>}
        </div>
        <div className="adm-image-actions">
          <label className="adm-btn">
            <ImagePlus size={15} /> {uploading ? "Chargement…" : draft.image ? "Remplacer l'image" : "Téléverser une image"}
            <input type="file" accept="image/*" onChange={onFile} hidden disabled={uploading} />
          </label>
          {draft.image && <button type="button" className="adm-btn adm-btn--ghost" onClick={() => setDraft((d) => ({ ...d, image: "" }))}><Trash2 size={14} /> Retirer</button>}
          <small>Redimensionnée automatiquement (1200 px max).</small>
        </div>
      </div>

      {error && <p className="adm-error" role="alert">{error}</p>}
      <div className="adm-form-actions">
        <button type="button" className="adm-btn adm-btn--ghost" onClick={onCancel}>Annuler</button>
        <button type="submit" className="adm-btn adm-btn--primary" disabled={uploading}><Check size={15} /> Enregistrer</button>
      </div>
    </form>
  );
}

/* ───────────── Panneau admin ───────────── */
export function AdminPanel({ projects, tags: library, mode, onSave, onReset, onLogout, onClose }) {
  const [editing, setEditing] = useState(null); // { project, isNew }
  const [confirmId, setConfirmId] = useState(null);
  const [status, setStatus] = useState({ type: "", text: "" });

  useEffect(() => {
    const onKey = (event) => { if (event.key === "Escape" && !editing) onClose(); };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [editing, onClose]);

  const [tab, setTab] = useState("projects");

  async function persist(list, message, lib) {
    setStatus({ type: "", text: "Enregistrement…" });
    try {
      await onSave(list, lib);
      setStatus({ type: "ok", text: message });
      return true;
    } catch (err) {
      setStatus({ type: "error", text: err.message || "Échec de l'enregistrement." });
      return false;
    }
  }

  async function createTag(tag) {
    if (library.some((t) => t.label.toLowerCase() === tag.label.toLowerCase())) return;
    await persist(projects, "Tag créé.", [...library, tag]);
  }
  const changeTagColor = (label, color) => persist(projects, "Couleur mise à jour.", library.map((t) => (t.label === label ? { ...t, color } : t)));
  const deleteTag = (label) => persist(projects.map((p) => ({ ...p, tags: p.tags.filter((t) => t !== label) })), "Tag supprimé.", library.filter((t) => t.label !== label));

  async function submitProject(project) {
    const exists = projects.some((p) => p.id === project.id);
    const list = exists ? projects.map((p) => (p.id === project.id ? project : p)) : [...projects, project];
    if (await persist(list, exists ? "Projet mis à jour." : "Projet créé.")) setEditing(null);
  }

  function move(index, delta) {
    const list = [...projects];
    const target = index + delta;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    persist(list, "Ordre mis à jour.");
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(projects, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "projets.json";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  const blank = { id: newId(), title: "", category: "Web", type: "", description: "", tags: [], url: "", image: "" };

  return (
    <div className="adm-overlay" role="dialog" aria-modal="true" aria-label="Espace admin">
      <header className="adm-header">
        <div className="adm-header-title">
          <span className="adm-kicker">ESPACE ADMIN</span>
          <h2>Gérer mon portfolio</h2>
        </div>
        <span className={`adm-badge adm-badge--${mode}`} title={mode === "remote" ? "Les modifications sont visibles par tous les visiteurs." : "Les modifications restent dans ce navigateur uniquement."}>
          {mode === "remote" ? "● Synchronisé en ligne" : "● Local à ce navigateur"}
        </span>
        <div className="adm-header-actions">
          <button className="adm-btn adm-btn--ghost" onClick={onLogout}><LogOut size={14} /> Déconnexion</button>
          <button className="adm-icon-btn" onClick={onClose} aria-label="Fermer l'espace admin"><X size={18} /></button>
        </div>
      </header>

      <div className="adm-body">
        <nav className="adm-tabs" aria-label="Sections admin">
          <button className={`adm-tab ${tab === "projects" ? "is-active" : ""}`} type="button" onClick={() => { setTab("projects"); setEditing(null); }}>Projets réalisés</button>
          <button className={`adm-tab ${tab === "tags" ? "is-active" : ""}`} type="button" onClick={() => { setTab("tags"); setEditing(null); }}>Tags</button>
        </nav>

        <main className="adm-main">
          {mode === "local" && (
            <p className="adm-notice">Mode local : les changements ne sont visibles que sur cet appareil. Pour les publier pour tous les visiteurs, activez l'API en ligne (voir <code>README-ADMIN.md</code>).</p>
          )}

          {tab === "tags" ? (
            <TagsManager library={library} projects={projects} onCreate={createTag} onColor={changeTagColor} onDelete={deleteTag} />
          ) : editing ? (
            <>
              <h3 className="adm-section-title">{editing.isNew ? "Nouveau projet" : `Modifier « ${editing.project.title} »`}</h3>
              <ProjectForm initial={editing.project} library={library} onCreateTag={createTag} mode={mode} onCancel={() => setEditing(null)} onSubmit={submitProject} />
            </>
          ) : (
            <>
              <div className="adm-toolbar">
                <h3 className="adm-section-title">{projects.length} projet{projects.length > 1 ? "s" : ""}</h3>
                <div className="adm-toolbar-actions">
                  <button className="adm-btn adm-btn--ghost" onClick={exportJson}><Download size={14} /> Exporter</button>
                  <button className="adm-btn adm-btn--primary" onClick={() => setEditing({ project: blank, isNew: true })}><Plus size={15} /> Nouveau projet</button>
                </div>
              </div>

              <ul className="adm-list">
                {projects.map((project, index) => (
                  <li className="adm-row" key={project.id}>
                    <div className="adm-thumb">{project.image ? <img src={project.image} alt="" /> : <span>{project.category.slice(0, 2).toUpperCase()}</span>}</div>
                    <div className="adm-row-info">
                      <strong>{project.title}</strong>
                      <span>{project.category}{project.type ? ` · ${project.type}` : ""}</span>
                      <em className={project.url ? "has-url" : ""}>{project.url || "Pas de lien — carte non cliquable"}</em>
                    </div>
                    <div className="adm-row-actions">
                      <button className="adm-icon-btn" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Monter"><ArrowUp size={15} /></button>
                      <button className="adm-icon-btn" onClick={() => move(index, 1)} disabled={index === projects.length - 1} aria-label="Descendre"><ArrowDown size={15} /></button>
                      <button className="adm-icon-btn" onClick={() => setEditing({ project, isNew: false })} aria-label={`Modifier ${project.title}`}><Pencil size={15} /></button>
                      {confirmId === project.id ? (
                        <button className="adm-btn adm-btn--danger" onClick={async () => { await persist(projects.filter((p) => p.id !== project.id), "Projet supprimé."); setConfirmId(null); }}>Confirmer</button>
                      ) : (
                        <button className="adm-icon-btn adm-icon-btn--danger" onClick={() => setConfirmId(project.id)} onBlur={() => setConfirmId(null)} aria-label={`Supprimer ${project.title}`}><Trash2 size={15} /></button>
                      )}
                    </div>
                  </li>
                ))}
                {projects.length === 0 && <li className="adm-empty">Aucun projet pour l'instant. Créez le premier !</li>}
              </ul>

              <button className="adm-btn adm-btn--ghost adm-reset" onClick={async () => { await onReset(); setStatus({ type: "ok", text: "Projets d'origine restaurés." }); }}><RotateCcw size={14} /> Restaurer les projets d'origine</button>
            </>
          )}

          <p className={`adm-status ${status.type ? `adm-status--${status.type}` : ""}`} role="status">{status.text}</p>
        </main>
      </div>
    </div>
  );
}
