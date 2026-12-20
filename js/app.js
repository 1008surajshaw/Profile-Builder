const root = document.documentElement;
const content = document.querySelector("#profile-content");
const previewContent = document.querySelector("#preview-content");
const templateList = document.querySelector("#template-list");
const toggle = document.querySelector(".theme-toggle");
const builderList = document.querySelector("#builder-list");
const profileSettings = document.querySelector("#profile-settings");
const modal = document.querySelector("#template-modal");
const modalContent = document.querySelector("#modal-content");

const saveState = document.querySelector("#save-state");
const storageKey = "profile-builder-data";
let profile = { theme: "light", blocks: [] };

const defaultProps = {
  intro: { name: "Your Name", role: "Your Professional Role", image: "", status: "Open to work" },
  bio: { title: "A little about me", text: "Add a short description about yourself." },
  skills: { title: "Things I work on", items: ["Skill One", "Skill Two", "Skill Three"] },
  links: { title: "Find me elsewhere", items: [{ label: "LinkedIn", url: "https://linkedin.com/" }, { label: "Instagram", url: "https://instagram.com/" }] },
  stats: { title: "Highlights", items: [{ value: "08", label: "Years creating" }, { value: "24", label: "Projects shipped" }] },
  status: { text: "Open to work" },
  education: { title: "Education", items: [{ name: "Your degree", detail: "University · 2020–2024" }] },
  experience: { title: "Experience", items: [{ name: "Your role", detail: "Company · 2022–Present" }] },
  projects: { title: "Selected projects", items: [{ name: "Project name", detail: "A short project description", url: "https://example.com/" }] },
  certificates: { title: "Certificates", items: [{ name: "Certificate name", detail: "Issuer · 2024" }] },
  techStack: { title: "Tech stack", items: ["HTML", "CSS", "JavaScript"] },
  languages: { title: "Languages", items: [{ name: "English", detail: "Fluent" }, { name: "Spanish", detail: "Conversational" }] },
  gallery: { title: "Gallery", items: [] },
  video: { title: "Featured video", url: "" },
  quote: { title: "A quote I come back to", text: "Great work grows from curiosity and care.", author: "Your name" },
  services: { title: "How I can help", items: ["Product design", "Front-end development"] },
  testimonial: { title: "Kind words", text: "Working together was thoughtful, focused, and rewarding.", author: "Client name · Role" },
  cta: { title: "Have a project in mind?", text: "I’d love to hear what you’re working on.", label: "Get in touch", url: "mailto:hello@example.com" }
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

const blockLabels = {
  intro: "Introduction", bio: "About me", skills: "Skills", links: "Links", stats: "Numbers", status: "Status",
  education: "Education", experience: "Experience", projects: "Projects", certificates: "Certificates", techStack: "Tech stack",
  languages: "Languages", gallery: "Gallery", video: "Video", quote: "Quote", services: "Services", testimonial: "Testimonial", cta: "Call to action"
};
const socialIcons = {
  github: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-4 1-4-2-6-2m12 4v-3.9a3.4 3.4 0 0 0-1-2.6c3.3-.4 6.8-1.6 6.8-7.3A5.7 5.7 0 0 0 19.3 3.3 5.3 5.3 0 0 0 19.2 0S17.9-.4 14 2.1a13.5 13.5 0 0 0-7 0C3.1-.4 1.8 0 1.8 0a5.3 5.3 0 0 0-.1 3.3A5.7 5.7 0 0 0 .2 7.2c0 5.7 3.5 6.9 6.8 7.3a3.4 3.4 0 0 0-1 2.6V21" transform="translate(2 1) scale(.83)"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9v10M5 5v.1M10 19v-6a4 4 0 0 1 8 0v6M10 9v10"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 21v-8h3l.5-4H14V7c0-1.2.4-2 2-2h2V1.5C17.3 1.3 16.3 1 15 1c-3.2 0-5 1.9-5 5v3H7v4h3v8"/></svg>',
  email: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
  website: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>'
};
function socialPlatform(value = "") {
  const text = String(value).toLowerCase();
  if (text.includes("github")) return "github";
  if (text.includes("linkedin")) return "linkedin";
  if (text.includes("instagram")) return "instagram";
  if (text.includes("facebook")) return "facebook";
  if (text.includes("mailto:") || text.includes("email")) return "email";
  return "website";
}
const avatarFallback = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 96'%3E%3Crect width='96' height='96' rx='48' fill='%23dce2ed'/%3E%3Ccircle cx='48' cy='37' r='17' fill='%238995aa'/%3E%3Cpath d='M16 91c4-21 16-31 32-31s28 10 32 31' fill='%238995aa'/%3E%3C/svg%3E";
let selectedBlockId = null;

const avatarStyles = [
  ["avataaars", "Cartoon"], ["adventurer-neutral", "Adventurer"], ["lorelei", "Lorelei"], ["notionists", "Sketch"],
  ["micah", "Micah"], ["fun-emoji", "Emoji"], ["bottts", "Robot"], ["pixel-art", "Pixel art"], ["initials", "Initials"]
];
const avatarStyleIds = new Set(avatarStyles.map(([id]) => id));
function dicebearUrl(style, seed) { return `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(String(seed || "profile").trim() || "profile")}`; }
function avatarSrc(props = {}) {
  if (avatarStyleIds.has(props.avatarStyle)) return dicebearUrl(props.avatarStyle, props.avatarSeed || props.name);
  return safeUrl(props.image, { allowImageData: true }) || avatarFallback;
}
function avatarMode(props = {}) {
  if (avatarStyleIds.has(props.avatarStyle)) return "generated";
  return safeUrl(props.image, { allowImageData: true }) ? "image" : "none";
}

// Only http(s) and mailto links are rendered; images may also be inline data:image URLs.
function safeUrl(url, { allowImageData = false } = {}) {
  const value = String(url ?? "").trim();
  if (!value) return "";
  if (allowImageData && /^data:image\//i.test(value)) return value;
  try {
    const parsed = new URL(value, window.location.href);
    if (["http:", "https:", "mailto:"].includes(parsed.protocol)) return parsed.href;
  } catch {}
  return "";
}

// Turns normal YouTube / Vimeo links into embeddable player URLs. Anything else is not embedded.
function videoEmbedUrl(url) {
  const value = safeUrl(url);
  if (!value || value.startsWith("mailto:")) return "";
  const parsed = new URL(value);
  const host = parsed.hostname.replace(/^(www|m)\./, "");
  let id = "";
  if (host === "youtu.be") id = parsed.pathname.slice(1).split("/")[0];
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (parsed.pathname === "/watch") id = parsed.searchParams.get("v") || "";
    else id = parsed.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]+)/)?.[1] || "";
  }
  if (/^[\w-]{6,}$/.test(id)) return `https://www.youtube.com/embed/${id}`;
  if (host === "vimeo.com") { const vimeoId = parsed.pathname.match(/^\/(\d+)/)?.[1]; if (vimeoId) return `https://player.vimeo.com/video/${vimeoId}`; }
  if (host === "player.vimeo.com" && /^\/video\/\d+/.test(parsed.pathname)) return parsed.href;
  return "";
}

// An item counts as empty when all of its visible text is empty (url/alt don't count).
function isBlankItem(item) {
  if (typeof item === "string") return !item.trim();
  if (!item || typeof item !== "object") return true;
  return !Object.entries(item).some(([key, value]) => key !== "url" && key !== "alt" && String(value ?? "").trim());
}
function blankLike(item) { return typeof item === "string" ? "" : Object.fromEntries(Object.keys(item || {}).map((key) => [key, ""])); }

// makeBlock(block)                      → read-only (profile page, templates)
// makeBlock(block, { editable: true })  → editor preview: text is inline-editable and empty fields show placeholders
function makeBlock(block, { editable = false } = {}) {
  const wrap = el("div", `profile-block size-${block.style?.size || "medium"} align-${block.style?.align || "left"} color-${block.style?.color || "default"}`);
  if (block.style?.textColor) wrap.style.setProperty("--block-text", block.style.textColor);
  wrap.dataset.blockId = block.id;
  if (editable && block.id === selectedBlockId) wrap.classList.add("is-selected");
  const props = block.props || {};
  const fallback = defaultProps[block.type] || {};
  const hideWhenEmpty = () => { if (!editable) wrap.hidden = true; };
  const editableText = (tag, className, value, field, placeholder, multiline = false) => {
    const node = el(tag, className, value || "");
    if (editable) {
      node.dataset.field = field;
      node.dataset.placeholder = placeholder || "Add text";
      node.dataset.empty = String(!value);
      if (multiline) node.dataset.multiline = "true";
    }
    return node;
  };
  const text = (tag, className, field, placeholder, multiline) => editableText(tag, className, props[field], field, placeholder, multiline);
  const heading = () => text("h3", "block-title", "title", fallback.title || "Add a heading");
  // Read-only: only filled items. Editor: all items, or faded sample placeholders when the list is empty.
  const listItems = () => {
    const items = Array.isArray(props.items) ? props.items : [];
    if (!editable) return items.filter((item) => !isBlankItem(item));
    return items.length ? items : (fallback.items || []).map(blankLike);
  };
  const placeholderFor = (index, key) => {
    const sample = fallback.items?.[index] ?? fallback.items?.[0];
    const value = key ? sample?.[key] : sample;
    return typeof value === "string" && value ? value : "Add text";
  };

  if (block.type === "intro") {
    const row = el("div", "intro-row");
    const image = el("img", "avatar");
    image.alt = props.name ? `${props.name}'s avatar` : "Profile avatar";
    image.src = avatarSrc(props);
    image.addEventListener("error", () => { image.src = avatarFallback; }, { once: true });
    let photo = image;
    if (editable) {
      photo = el("button", "avatar-button"); photo.type = "button";
      photo.setAttribute("aria-label", "Change profile photo"); photo.title = "Change profile photo";
      photo.append(image, el("span", "avatar-change", "Change"));
    }
    const copy = el("div", "intro-copy");
    copy.append(text("h2", "profile-name", "name", "Your name"), text("p", "role", "role", "Your role"));
    if (props.status || editable) copy.append(makeStatus(props.status, editable ? "status" : null, "Add a status (optional)"));
    row.append(photo, copy); wrap.append(row);
  } else if (block.type === "bio") {
    wrap.append(heading(), text("p", "bio-copy", "text", fallback.text, true));
    if (!props.text && !props.title) hideWhenEmpty();
  } else if (["skills", "techStack", "services"].includes(block.type)) {
    wrap.append(heading());
    const list = el("ul", "skill-list");
    const items = listItems();
    items.forEach((item, index) => list.append(editableText("li", "skill-chip", typeof item === "string" ? item : item?.name, `items.${index}`, placeholderFor(index))));
    wrap.append(list);
    if (!items.length) hideWhenEmpty();
  } else if (block.type === "links") {
    wrap.append(heading());
    const list = el("div", "link-list");
    listItems().slice(0, 5).forEach((item, index) => {
      const href = safeUrl(item.url);
      if (!editable && !href) return;
      const link = editableText("a", "profile-link", item.label, `items.${index}.label`, placeholderFor(index, "label"));
      const icon = el("span", "social-icon"); icon.innerHTML = socialIcons[item.platform || socialPlatform(item.label || item.url)] || socialIcons.website;
      link.prepend(icon);
      if (href) { link.href = href; link.target = "_blank"; link.rel = "noreferrer noopener"; }
      list.append(link);
    });
    wrap.append(list);
    if (!list.children.length) hideWhenEmpty();
  } else if (block.type === "stats") {
    wrap.append(heading());
    const list = el("div", "stat-list");
    const items = listItems();
    items.forEach((item, index) => {
      const stat = el("div", "stat-item");
      stat.append(editableText("strong", "stat-value", item.value, `items.${index}.value`, placeholderFor(index, "value")), editableText("span", "stat-label", item.label, `items.${index}.label`, placeholderFor(index, "label")));
      list.append(stat);
    });
    wrap.append(list);
    if (!items.length) hideWhenEmpty();
  } else if (block.type === "status") {
    wrap.append(makeStatus(props.text, editable ? "text" : null, "Add a status"));
    if (!props.text) hideWhenEmpty();
  } else if (["education", "experience", "projects", "certificates", "languages"].includes(block.type)) {
    wrap.append(heading());
    const list = el("div", "portfolio-list");
    const items = listItems();
    items.forEach((item, index) => {
      const row = el("article", "portfolio-item");
      const title = editableText("h4", "portfolio-item-title", item.name, `items.${index}.name`, placeholderFor(index, "name"));
      const href = block.type === "projects" ? safeUrl(item.url) : "";
      if (href && !editable) { const link = el("a", "portfolio-item-link", item.name); link.href = href; link.target = "_blank"; link.rel = "noreferrer noopener"; title.replaceChildren(link); }
      row.append(title, editableText("p", "portfolio-item-detail", item.detail, `items.${index}.detail`, placeholderFor(index, "detail")));
      list.append(row);
    });
    wrap.append(list);
    if (!items.length) hideWhenEmpty();
  } else if (["quote", "testimonial"].includes(block.type)) {
    wrap.append(heading(), text("blockquote", "feature-quote", "text", fallback.text, true), text("p", "feature-author", "author", fallback.author));
    if (!props.text) hideWhenEmpty();
  } else if (block.type === "cta") {
    wrap.append(heading(), text("p", "bio-copy", "text", fallback.text, true));
    if (editable || props.label) {
      const link = text("a", "cta-link", "label", fallback.label);
      const href = safeUrl(props.url);
      if (href) link.href = href;
      wrap.append(link);
    }
    if (!props.title && !props.text && !props.label) hideWhenEmpty();
  } else if (block.type === "gallery") {
    wrap.append(heading());
    const images = (props.items || []).map((item) => ({ src: safeUrl(item?.url, { allowImageData: true }), alt: item?.alt || "Portfolio image" })).filter((item) => item.src);
    if (images.length) {
      const gallery = el("div", "gallery-grid");
      images.forEach((item) => { const image = el("img", "gallery-image"); image.src = item.src; image.alt = item.alt; image.loading = "lazy"; gallery.append(image); });
      wrap.append(gallery);
    } else if (editable) wrap.append(el("p", "empty-note", "Add image URLs in the editor."));
    else hideWhenEmpty();
  } else if (block.type === "video") {
    wrap.append(heading());
    const embed = videoEmbedUrl(props.url);
    if (embed) {
      const frame = document.createElement("iframe");
      frame.src = embed; frame.title = props.title || "Featured video"; frame.loading = "lazy"; frame.allowFullscreen = true;
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      wrap.append(frame);
    } else if (editable) wrap.append(el("p", "empty-note", props.url ? "This link can't be embedded. Paste a YouTube or Vimeo link." : "Paste a YouTube or Vimeo link in the editor."));
    else hideWhenEmpty();
  }
  return wrap;
}

function makeStatus(text, field = null, placeholder = "Add a status") {
  const badge = el("span", "status-badge");
  const label = el("span", "status-text", text || "");
  if (field) { label.dataset.field = field; label.dataset.placeholder = placeholder; label.dataset.empty = String(!text); }
  badge.append(el("span", "status-dot"), label);
  return badge;
}

function renderSections(target, blocks, options = {}) {
  target.replaceChildren();
  ["header", "body", "footer"].forEach((name) => {
    const section = el("section", `profile-section section-${name}`);
    blocks.filter((block) => block.visible && block.section === name).forEach((block) => section.append(makeBlock(block, options)));
    if ([...section.children].some((child) => !child.hidden)) target.append(section);
  });
}

function renderPreview() {
  renderSections(content, profile.blocks);
  renderSections(previewContent, profile.blocks, { editable: true });
  updateDocumentMetadata();
  document.querySelectorAll(".profile-page .profile-card, .preview-stage .profile-card").forEach((card) => {
    if (profile.backgroundColor) card.style.setProperty("--profile-bg", profile.backgroundColor);
    else card.style.removeProperty("--profile-bg");
  });
  if (modal.open && activeTemplate) renderTemplateModal(activeTemplate);

  save();
}

function updateDocumentMetadata(view = document.querySelector(".page-view:not([hidden])")?.id?.replace("-view", "") || "profile") {
  const intro = profile.blocks.find((block) => block.type === "intro");
  const name = intro?.props?.name?.trim();
  const studio = "Profile Studio";
  if (view === "templates") document.title = `Templates | ${studio}`;
  else if (view === "editor") document.title = `Edit profile${name ? ` | ${name}` : ""} | ${studio}`;
  else document.title = name ? `${name} | Profile` : studio;
  const favicon = document.querySelector("#site-favicon");
  if (favicon) favicon.href = avatarSrc(intro?.props || {});
}

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(profile)); saveState.textContent = "Saved locally"; }
  catch { saveState.textContent = "Storage unavailable"; }
}

const URL_MAX = 2048; const IMAGE_MAX = 300000;
const MAX_LIST_ITEMS = 24;
const TEXT_LIMITS = {
  title: [2, 60], name: [2, 60], role: [2, 90], status: [2, 40], author: [2, 80], label: [1, 40],
  value: [1, 12], itemName: [2, 80], detail: [2, 160], item: [1, 40], alt: [0, 120], avatarSeed: [0, 60], avatarStyle: [0, 40]
};
function limitsFor(block, path) {
  const parts = String(path).split(".");
  let key = parts.at(-1);
  if (/^\d+$/.test(key)) key = "item";
  else if (parts[0] === "items" && key === "name") key = "itemName";
  if (key === "text") {
    if (block.type === "status") return { min: 2, max: 40 };
    if (block.type === "cta") return { min: 0, max: 200 };
    if (block.type === "bio") return { min: 20, max: 600 };
    return { min: 10, max: 300 };
  }
  if (key === "image" || (key === "url" && block.type === "gallery")) return { min: 0, max: IMAGE_MAX };
  if (key === "url") return { min: 0, max: URL_MAX };
  const [min, max] = TEXT_LIMITS[key] || [0, 200];
  return { min, max };
}
const clip = (value, max) => String(value ?? "").slice(0, max);

function field(labelText, value, onChange, { multiline = false, rows = 4, min = 0, max = 300, hint = null, count = true, placeholder = "" } = {}) {
  const label = el("label", "field-label", labelText);
  const read = typeof value === "function" ? value : () => value;
  const input = document.createElement(multiline ? "textarea" : "input");
  if (multiline) input.rows = rows; else input.type = "text";
  input.value = read() ?? "";
  input.maxLength = max;
  if (placeholder) input.placeholder = placeholder;
  const footer = el("span", "field-footer");
  const hintText = hint ?? (min ? `${min}–${max} characters` : `Up to ${max} characters`);
  const hintNode = el("span", "field-limit", hintText);
  hintNode.id = `hint-${Math.random().toString(36).slice(2)}`;
  input.setAttribute("aria-describedby", hintNode.id);
  const counter = el("span", "field-count", `${input.value.length} / ${max}`);
  footer.append(hintNode);
  if (count) footer.append(counter);
  const check = () => {
    counter.textContent = `${input.value.length} / ${max}`;
    label.classList.toggle("below-minimum", Boolean(input.value.trim()) && input.value.trim().length < min);
  };
  input.addEventListener("input", () => {
    if (input.value.length > max) input.value = input.value.slice(0, max);
    check(); onChange(input.value);
  });
  check();
  label.append(input, footer);
  return label;
}
function textareaField(labelText, value, onChange, rows = 4) { return field(labelText, value, onChange, { multiline: true, rows }); }

function selectField(labelText, value, options, onChange) {
  const label = el("label", "field-label", labelText); const select = document.createElement("select");
  options.forEach((option) => { const opt = el("option", "", option); opt.value = option; select.append(opt); });
  select.value = value; select.addEventListener("change", () => onChange(select.value)); label.append(select); return label;
}

// Helpers for the "one item per line" text areas.
const lines = (value) => value.split("\n").map((line) => line.trim()).filter(Boolean);
const cells = (line) => line.split("|").map((cell) => cell.trim());
const looksLikeUrl = (value) => /^(https?:\/\/|mailto:|www\.)/i.test(value);
const filledItems = (items) => (items || []).filter((item) => !isBlankItem(item));

// Inputs in the left panel that must be refreshed after an inline edit in the preview.
let editorSyncers = [];
function syncEditorFields(blockId) {
  editorSyncers.filter((sync) => sync.blockId === blockId && sync.input !== document.activeElement).forEach((sync) => { sync.input.value = sync.read() ?? ""; });
  updateCardSummary(blockId);
}

// ---------- Editor panel: collapsible block cards ----------
const iconSvg = (path) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
const blockIcons = {
  intro: iconSvg("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0"),
  bio: iconSvg("M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"),
  skills: iconSvg("M4 7h16M4 12h11M4 17h7"),
  links: iconSvg("M10 13a5 5 0 0 0 7.1 0l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1M14 11a5 5 0 0 0-7.1 0l-2 2a5 5 0 0 0 7.1 7.1l1.1-1.1"),
  stats: iconSvg("M4 19V5M4 19h17M8 16v-4M13 16V8M18 16v-7"),
  status: iconSvg("M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM8 12l2.5 2.5L16 9"),
  education: iconSvg("M2 9l10-5 10 5-10 5L2 9ZM5 11v5c4 3 10 3 14 0v-5M22 9v6"),
  experience: iconSvg("M3 8h18v12H3zM8 8V5h8v3M3 13h18M10 13v2h4v-2"),
  projects: iconSvg("M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"),
  certificates: iconSvg("M6 3h9l4 4v14H6zM15 3v5h4M9 12h7M9 16h5"),
  techStack: iconSvg("m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"),
  languages: iconSvg("M3 5h12M9 3v2c0 6-3 10-7 12M5 9c1 3 4 6 7 7M14 20l4-10 4 10M15.5 17h5"),
  gallery: iconSvg("M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 6M8 8h.01"),
  video: iconSvg("M3 5h13v14H3zM16 10l5-3v10l-5-3z"),
  quote: iconSvg("M10 11H5V7h6v6l-4 4M20 11h-5V7h6v6l-4 4"),
  services: iconSvg("M4 7h16v13H4zM8 7V4h8v3M4 12h16M10 12v2h4v-2"),
  testimonial: iconSvg("M4 5h16v12H9l-5 4zM8 10h8M8 13h5"),
  cta: iconSvg("M4 12h15M13 6l6 6-6 6")
};
const svgIcon = {
  eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7c1.9 0 3.6-.6 5-1.5"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
  up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
  down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>',
  trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
};
function iconButton(icon, label, onClick, className = "") {
  const button = el("button", `icon-button ${className}`.trim()); button.type = "button";
  button.innerHTML = svgIcon[icon]; button.setAttribute("aria-label", label); button.title = label;
  button.addEventListener("click", (event) => { event.stopPropagation(); onClick(button); });
  return button;
}

// One short line shown in a collapsed card, so the user can tell blocks apart.
function blockSummary(block) {
  const props = block.props || {};
  const shorten = (value) => { const text = String(value || "").replace(/\s+/g, " ").trim(); return text.length > 48 ? `${text.slice(0, 47)}…` : text; };
  const items = filledItems(props.items);
  const firstItem = (item) => {
    if (typeof item === "string") return item;
    if (block.type === "stats") return [item?.value, item?.label].filter(Boolean).join(" ");
    return item?.name || item?.label || item?.value || "";
  };
  if (block.type === "intro") return shorten([props.name, props.role].filter(Boolean).join(" · ")) || "Add your name";
  if (["bio", "status"].includes(block.type)) return shorten(props.text) || "Empty";
  if (["quote", "testimonial"].includes(block.type)) return shorten(props.text ? `“${props.text}”` : "") || "Empty";
  if (block.type === "cta") return shorten(props.label || props.title) || "Empty";
  if (block.type === "video") return props.url ? shorten(props.url) : "No video yet";
  if (block.type === "gallery") return items.length ? `${items.length} image${items.length === 1 ? "" : "s"}` : "No images yet";
  if (!items.length) return "Empty";
  const names = items.slice(0, 3).map(firstItem).filter(Boolean).join(", ");
  return shorten(items.length > 3 ? `${names} +${items.length - 3}` : names);
}
function updateCardSummary(blockId) {
  const block = profile.blocks.find((item) => item.id === blockId);
  const summary = builderList.querySelector(`.builder-card[data-block-id="${blockId}"] .builder-summary`);
  if (block && summary) summary.textContent = blockSummary(block);
}

// Row of one-click buttons (used instead of dropdowns for short option lists).
function segmentedField(labelText, value, options, onChange) {
  const wrap = el("div", "field-label segmented-field");
  wrap.append(el("span", "segmented-title", labelText));
  const group = el("div", "segmented"); group.setAttribute("role", "group"); group.setAttribute("aria-label", labelText);
  options.forEach(([optionValue, optionLabel]) => {
    const button = el("button", "segment", optionLabel); button.type = "button";
    button.setAttribute("aria-pressed", String(optionValue === value));
    button.addEventListener("click", () => {
      group.querySelectorAll(".segment").forEach((segment) => segment.setAttribute("aria-pressed", String(segment === button)));
      onChange(optionValue);
    });
    group.append(button);
  });
  wrap.append(group);
  return wrap;
}

let styleGroupOpen = false; // remembers whether "Style" is unfolded while switching between blocks

function renderEditor() {
  builderList.replaceChildren();
  profileSettings.replaceChildren();
  editorSyncers = [];
  profileSettings.append(colorField("Profile background", profile.backgroundColor, (value) => {
    if (value) profile.backgroundColor = value;
    else delete profile.backgroundColor;
    renderPreview();
  }));
  const count = el("p", "builder-count", profile.blocks.length ? `${profile.blocks.length} block${profile.blocks.length === 1 ? "" : "s"} · click one to edit it` : "");
  builderList.append(count);
  if (!profile.blocks.length) builderList.append(el("p", "empty-editor", "No blocks yet. Add one to start building your profile."));

  profile.blocks.forEach((block, index) => {
    const selected = block.id === selectedBlockId;
    const card = el("article", "builder-card");
    card.dataset.blockId = block.id;
    card.classList.toggle("is-selected", selected);
    card.classList.toggle("is-hidden", !block.visible);
    const bodyId = `block-body-${index}`;

    // Header: always visible. Clicking it opens / closes the card.
    const head = el("div", "builder-card-head");
    const toggleButton = el("button", "builder-toggle"); toggleButton.type = "button";
    toggleButton.setAttribute("aria-expanded", String(selected)); toggleButton.setAttribute("aria-controls", bodyId);
    const titles = el("span", "builder-titles");
    titles.append(el("strong", "builder-type", blockLabels[block.type] || block.type), el("span", "builder-summary", blockSummary(block)));
    const chevron = el("span", "builder-chevron"); chevron.innerHTML = svgIcon.chevron;
    const blockIcon = el("span", "block-icon"); blockIcon.innerHTML = blockIcons[block.type] || iconSvg("M5 5h14v14H5z");
    toggleButton.append(blockIcon, titles, chevron);
    toggleButton.addEventListener("click", () => selectBlock(selectedBlockId === block.id ? null : block.id));

    const actions = el("div", "card-actions");
    const visibility = iconButton(block.visible ? "eye" : "eyeOff", block.visible ? "Hide block" : "Show block", (button) => {
      block.visible = !block.visible;
      button.innerHTML = svgIcon[block.visible ? "eye" : "eyeOff"];
      button.setAttribute("aria-label", block.visible ? "Hide block" : "Show block"); button.title = button.getAttribute("aria-label");
      card.classList.toggle("is-hidden", !block.visible);
      renderPreview();
    }, "visibility-button");
    const moveUp = iconButton("up", "Move block up", () => moveBlock(index, -1)); moveUp.disabled = index === 0;
    const moveDown = iconButton("down", "Move block down", () => moveBlock(index, 1)); moveDown.disabled = index === profile.blocks.length - 1;
    const remove = iconButton("trash", "Remove block", () => removeBlock(index), "danger");
    actions.append(visibility, moveUp, moveDown, remove);
    head.append(toggleButton, actions);

    const body = el("div", "builder-card-body"); body.id = bodyId;
    const props = block.props;
    // Every content field reads its value through a function so it can be re-synced after inline edits.
    const bind = (labelText, key, read, onChange, options = {}) => {
      const node = field(labelText, read, (value) => {
        onChange(value);
        renderPreview();
        updateCardSummary(block.id);
        card.updatePhoto?.();
        updateDocumentMetadata();
      }, { ...limitsFor(block, key), ...options });
      editorSyncers.push({ blockId: block.id, input: node.querySelector("input, textarea"), read });
      return node;
    };
    const area = (labelText, key, read, onChange, rows = 4, options = {}) => bind(labelText, key, read, onChange, { multiline: true, rows, ...options });
    const listArea = (labelText, read, onChange, hint, rows = 5) => area(labelText, "list", read, onChange, rows, { min: 0, max: 6000, count: false, hint: `${hint} · up to ${MAX_LIST_ITEMS} lines` });
    const L = (key) => limitsFor(block, key).max;
    const listLines = (value) => lines(value).slice(0, MAX_LIST_ITEMS);

    const contentFields = el("div", "content-fields");
    if (defaultProps[block.type]?.title !== undefined) contentFields.append(bind("Heading", "title", () => props.title, (v) => { props.title = v; }));
    if (block.type === "intro") {
      contentFields.append(
        bind("Name", "name", () => props.name, (v) => { props.name = v; }),
        bind("Role", "role", () => props.role, (v) => { props.role = v; }),
        photoField(block, card, bind),
        bind("Status (optional)", "status", () => props.status, (v) => { props.status = v; })
      );
    } else if (block.type === "bio") contentFields.append(area("Description", "text", () => props.text, (v) => { props.text = v; }, 5));
    else if (["skills", "techStack", "services"].includes(block.type)) contentFields.append(bind("Items (comma separated)", "list", () => filledItems(props.items).join(", "), (v) => {
      props.items = v.split(",").map((part) => clip(part.trim(), L("items.0"))).filter(Boolean).slice(0, MAX_LIST_ITEMS);
    }, { min: 0, max: 1200, count: false, hint: `Up to ${L("items.0")} characters per item` }));
    else if (block.type === "status") contentFields.append(bind("Status text", "text", () => props.text, (v) => { props.text = v; }));
    else if (block.type === "links") contentFields.append(listArea("Social links (Platform | Label | URL, max 5)", () => filledItems(props.items).slice(0, 5).map((item) => `${item.platform || socialPlatform(item.label || item.url)} | ${item.label} | ${item.url || ""}`).join("\n"), (v) => {
      props.items = listLines(v).slice(0, 5).map((line) => {
        const parts = cells(line);
        const withPlatform = parts.length >= 3 && ["github", "linkedin", "instagram", "facebook", "email", "website"].includes(parts[0].toLowerCase());
        const platform = withPlatform ? parts.shift().toLowerCase() : socialPlatform(parts[0] || parts[1]);
        const label = withPlatform ? parts.shift() : parts.shift();
        return { platform, label: clip(label, L("items.0.label")), url: clip(parts.join("|"), URL_MAX) };
      }).filter((item) => item.label);
    }, `Up to 5 links · label up to ${L("items.0.label")} characters`, 5));
    else if (block.type === "stats") contentFields.append(listArea("Stats (Value | Label, one per line)", () => filledItems(props.items).map((item) => `${item.value} | ${item.label}`).join("\n"), (v) => {
      props.items = listLines(v).map((line) => { const [value, ...label] = cells(line); return { value: clip(value, L("items.0.value")), label: clip(label.join(" | "), L("items.0.label")) }; }).filter((item) => item.value || item.label);
    }, `Value up to ${L("items.0.value")}, label up to ${L("items.0.label")} characters`, 4));
    else if (block.type === "projects") contentFields.append(listArea("Projects (Title | Details | URL, one per line)", () => filledItems(props.items).map((item) => [item.name, item.detail, item.url].filter((part, i) => i < 2 || part).join(" | ")).join("\n"), (v) => {
      props.items = listLines(v).map((line) => {
        const [name, ...rest] = cells(line);
        let url = "";
        if (rest.length >= 2 || (rest.length === 1 && looksLikeUrl(rest[0]))) url = rest.pop();
        return { name: clip(name, L("items.0.name")), detail: clip(rest.join(" | "), L("items.0.detail")), url: clip(url, URL_MAX) };
      }).filter((item) => item.name);
    }, `Title up to ${L("items.0.name")}, details up to ${L("items.0.detail")} characters`));
    else if (["education", "experience", "certificates", "languages"].includes(block.type)) contentFields.append(listArea("Items (Title | Details, one per line)", () => filledItems(props.items).map((item) => `${item.name} | ${item.detail}`).join("\n"), (v) => {
      props.items = listLines(v).map((line) => { const [name, ...detail] = cells(line); return { name: clip(name, L("items.0.name")), detail: clip(detail.join(" | "), L("items.0.detail")) }; }).filter((item) => item.name);
    }, `Title up to ${L("items.0.name")}, details up to ${L("items.0.detail")} characters`));
    else if (["quote", "testimonial"].includes(block.type)) contentFields.append(area("Quote", "text", () => props.text, (v) => { props.text = v; }, 3), bind("Attribution", "author", () => props.author, (v) => { props.author = v; }));
    else if (block.type === "cta") contentFields.append(area("Text", "text", () => props.text, (v) => { props.text = v; }, 2), bind("Button label", "label", () => props.label, (v) => { props.label = v; }), bind("Link (https:// or mailto:)", "url", () => props.url, (v) => { props.url = v; }, { count: false, hint: "A web address or mailto: link" }));
    else if (block.type === "gallery") contentFields.append(listArea("Image URLs (one per line)", () => (props.items || []).map((item) => item.url).join("\n"), (v) => {
      const alts = new Map((props.items || []).map((item) => [item.url, item.alt]));
      props.items = listLines(v).map((url) => ({ url: clip(url, IMAGE_MAX), alt: alts.get(url) || "Portfolio image" }));
    }, "One image address per line", 4));
    else if (block.type === "video") contentFields.append(bind("YouTube or Vimeo link", "url", () => props.url, (v) => { props.url = v; }, { count: false, hint: "Paste a normal YouTube or Vimeo link" }));

    // Style options, folded away by default.
    const style = el("details", "style-group"); style.open = styleGroupOpen;
    style.addEventListener("toggle", () => { styleGroupOpen = style.open; });
    const styleSummary = el("summary", "style-summary", "Style");
    styleSummary.append(el("span", "style-hint", `${block.section} · ${block.style.size} · ${block.style.align}`));
    const updateHint = () => { styleSummary.querySelector(".style-hint").textContent = `${block.section} · ${block.style.size} · ${block.style.align}`; };
    const styleFields = el("div", "style-fields");
    styleFields.append(
      segmentedField("Section", block.section, [["header", "Header"], ["body", "Body"], ["footer", "Footer"]], (value) => { block.section = value; updateHint(); renderPreview(); }),
      segmentedField("Size", block.style.size, [["small", "S"], ["medium", "M"], ["large", "L"]], (value) => { block.style.size = value; updateHint(); renderPreview(); }),
      segmentedField("Alignment", block.style.align, [["left", "Left"], ["center", "Center"], ["right", "Right"]], (value) => { block.style.align = value; updateHint(); renderPreview(); }),
      segmentedField("Color", block.style.color, [["default", "Default"], ["accent", "Accent"], ["muted", "Muted"]], (value) => { block.style.color = value; renderPreview(); }),
      colorField("Custom text color", block.style.textColor, (value) => { if (value) block.style.textColor = value; else delete block.style.textColor; renderPreview(); })
    );
    style.append(styleSummary, styleFields);

    body.append(contentFields, style);
    card.append(head, body);
    builderList.append(card);
  });

  const addAtEnd = el("button", "add-block-inline", "＋ Add block"); addAtEnd.type = "button";
  addAtEnd.addEventListener("click", () => openBlockPicker());
  builderList.append(addAtEnd);
}

function refresh() { renderEditor(); renderPreview(); }
function moveBlock(index, direction) {
  const target = index + direction;
  if (target < 0 || target >= profile.blocks.length) return;
  const [block] = profile.blocks.splice(index, 1);
  profile.blocks.splice(target, 0, block);
  refresh();
  const card = builderList.querySelector(`.builder-card[data-block-id="${block.id}"]`);
  card?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  card?.querySelector(`[aria-label="${direction < 0 ? "Move block up" : "Move block down"}"]`)?.focus({ preventScroll: true });
}
function colorField(labelText, value, onChange) {
  const field = el("div", "field-label color-field");
  field.append(el("span", "color-field-title", labelText));
  const controls = el("div", "color-controls");
  const input = document.createElement("input"); input.type = "color"; input.value = value || "#ffffff"; input.setAttribute("aria-label", labelText);
  const state = el("span", value ? "color-value" : "color-value is-auto", value || "Auto");
  const reset = el("button", "color-reset", "Reset"); reset.type = "button"; reset.disabled = !value;
  input.addEventListener("input", () => { state.textContent = input.value; state.classList.remove("is-auto"); reset.disabled = false; onChange(input.value); });
  reset.addEventListener("click", () => { input.value = "#ffffff"; state.textContent = "Auto"; state.classList.add("is-auto"); reset.disabled = true; onChange(null); });
  controls.append(input, state, reset); field.append(controls); return field;
}
function newBlock(type) {
  const props = structuredClone(defaultProps[type]);
  // New blocks start empty (the editor shows faded placeholders), but keep their default heading.
  Object.keys(props).forEach((key) => { if (typeof props[key] === "string" && key !== "title") props[key] = ""; });
  if (Array.isArray(props.items)) props.items = [];
  return { id: `${type}-${Date.now()}`, type, section: type === "intro" ? "header" : ["links", "cta"].includes(type) ? "footer" : "body", visible: true, props, style: { size: type === "intro" ? "large" : "medium", align: "left", color: type === "intro" || type === "skills" ? "accent" : "default" } };
}
function setTheme(theme, persist = true) { const safe = theme === "dark" ? "dark" : "light"; root.dataset.theme = safe; const themeIcon = el("span", "theme-icon"); themeIcon.setAttribute("aria-hidden", "true"); themeIcon.innerHTML = safe === "dark" ? '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>'; toggle.replaceChildren(themeIcon, el("span", "theme-text", safe === "dark" ? "Switch to light mode" : "Switch to dark mode")); toggle.setAttribute("aria-label", safe === "dark" ? "Switch to light mode" : "Switch to dark mode"); toggle.setAttribute("aria-pressed", String(safe === "dark")); if (persist) { try { localStorage.setItem("profile-theme", safe); } catch {} } }

toggle.addEventListener("click", () => setTheme(root.dataset.theme === "dark" ? "light" : "dark"));

function showView(name) {
  
  if (!document.getElementById(`${name}-view`)) {
    console.error(`showView: no section with id "${name}-view"; showing the profile instead.`);
    name = "profile";
  }
  const viewId = `${name}-view`;
  document.querySelectorAll(".page-view").forEach((view) => { view.hidden = view.id !== viewId; });
  document.querySelectorAll(".topbar .nav-button").forEach((button) => {
    const selected = button.dataset.view === name;
    button.classList.toggle("is-active", selected);
    if (selected) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  if (name === "editor") refresh();
  if (name === "templates") renderTemplates();
  updateDocumentMetadata(name);
}
document.querySelectorAll(".nav-button").forEach((button) => button.addEventListener("click", () => showView(button.dataset.view)));
document.querySelector("#home-link").addEventListener("click", (event) => { event.preventDefault(); showView("profile"); });

let templates = [];
let activeTemplate = null;
// Template previews (cards + modal) always show the template's own sample person.
// Applying a template: the template decides which blocks exist and their layout.
//  - If the user already has a block of that type, the user's content is kept in the new layout.
//  - Otherwise the template's sample block is added so the user can edit it.
//  - User blocks the template doesn't use are kept but hidden (visible: false), so nothing is lost.
function sampleBlocks(template) { return template.profile.blocks; }
function blocksForTemplate(template) {
  const userBlocks = profile.blocks || [];
  const used = new Set();
  const stamp = Date.now();
  const laidOut = template.profile.blocks.map((layout, position) => {
    const index = userBlocks.findIndex((block, i) => !used.has(i) && block.type === layout.type);
    if (index === -1) return { ...structuredClone(layout), id: `${layout.type}-${stamp}-${position}` };
    used.add(index);
    const block = structuredClone(userBlocks[index]);
    const { textColor } = block.style || {};
    block.section = layout.section;
    block.visible = true;
    block.style = structuredClone(layout.style || {});
    if (textColor) block.style.textColor = textColor;
    return block;
  });
  const kept = userBlocks.filter((_, i) => !used.has(i)).map((block) => ({ ...structuredClone(block), visible: false }));
  return [...laidOut, ...kept];
}
function renderTemplateModal(template) {
  document.querySelector("#modal-title").textContent = template.name;
  modalContent.replaceChildren();
  const blocks = sampleBlocks(template);
  ["header", "body", "footer"].forEach((name) => {
    const section = el("section", `profile-section section-${name}`);
    blocks.filter((block) => block.visible && block.section === name).forEach((block) => section.append(makeBlock(block)));
    if (section.children.length) modalContent.append(section);
  });
}
function renderTemplates() {
  templateList.replaceChildren();
  if (!templates.length) {
    const location = window.location.protocol === "file:" ? " Open the app through a local server (for example: npx serve .) instead of opening index.html directly." : "";
    templateList.append(el("p", "empty-note template-error", `Templates couldn't be loaded.${location}`));
  }
  templates.forEach((template) => {
    const card = el("article", "template-card");
    const miniature = el("div", "template-mini");
    const sample = el("div", "template-sample profile-card");
    sampleBlocks(template).filter((block) => block.visible).slice(0, 3).forEach((block) => sample.append(makeBlock(block)));
    miniature.append(sample);
    const preview = el("button", "template-eye", "◉"); preview.type = "button"; preview.setAttribute("aria-label", `Preview ${template.name}`); preview.title = "Preview template";
    preview.onclick = () => { activeTemplate = template; renderTemplateModal(template); modal.showModal(); };
    miniature.append(preview);
    const copy = el("div", "template-copy"); copy.append(el("h2", "", template.name), el("p", "", template.note));
    const choose = el("button", "button button-quiet", "Use template"); choose.type = "button";
    choose.onclick = () => applyTemplate(template);
    card.append(miniature, copy, choose); templateList.append(card);
  });
  const custom = el("button", "button button-primary", "Build my own profile"); custom.type = "button";
  custom.onclick = () => { if (!profile.blocks.length) profile.blocks = [newBlock("intro"), newBlock("bio")]; refresh(); showView("editor"); };
  templateList.append(custom);
}
function applyTemplate(template) {
  profile = { ...profile, blocks: blocksForTemplate(template) };
  refresh();
  renderTemplates();
  showView("profile");
}
document.querySelector("#close-modal").addEventListener("click", () => modal.close());
document.querySelector("#modal-use").addEventListener("click", () => { if (activeTemplate) applyTemplate(activeTemplate); modal.close(); });
modal.addEventListener("click", (event) => { if (event.target === modal) modal.close(); });
// ---------- "Add block" window ----------
// A centered dialog that always fits the screen (its list scrolls), grouped and searchable.
const blockGroups = [
  ["Basics", ["intro", "bio", "status", "links"]],
  ["Skills & numbers", ["skills", "techStack", "stats", "languages"]],
  ["Career", ["experience", "education", "projects", "certificates"]],
  ["Showcase", ["gallery", "video", "quote", "testimonial"]],
  ["Business", ["services", "cta"]]
];
const blockDescriptions = {
  intro: "Photo, name, role and status", bio: "A short paragraph about you", status: "A small availability badge", links: "Buttons to your profiles and sites",
  skills: "Skills shown as chips", techStack: "Tools and technologies you use", stats: "Big numbers with labels", languages: "Languages and your level",
  experience: "Jobs, roles and dates", education: "Schools, degrees and years", projects: "Work with a description and link", certificates: "Courses and certifications",
  gallery: "A grid of images", video: "A YouTube or Vimeo video", quote: "A motto or favourite quote", testimonial: "Kind words from a client",
  services: "What you offer", cta: "A big button, like “Book a call”"
};
let blockPicker = null;

function buildBlockPicker() {
  const dialog = el("dialog", "block-picker"); dialog.setAttribute("aria-labelledby", "block-picker-title");
  const head = el("div", "block-picker-head");
  const heading = el("div"); heading.append(el("p", "kicker", "ADD TO YOUR PAGE"), el("h2", "", "Choose a block")); heading.querySelector("h2").id = "block-picker-title";
  const close = el("button", "icon-button", "×"); close.type = "button"; close.setAttribute("aria-label", "Close"); close.addEventListener("click", () => dialog.close());
  head.append(heading, close);
  const search = document.createElement("input"); search.type = "search"; search.className = "block-picker-search"; search.placeholder = "Search blocks…"; search.setAttribute("aria-label", "Search blocks");
  const list = el("div", "block-picker-list");
  const empty = el("p", "empty-note block-picker-empty", "No block matches your search."); empty.hidden = true;
  dialog.append(head, search, list, empty);
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); }); // click on the backdrop
  search.addEventListener("input", () => filterBlockPicker());
  search.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    list.querySelector(".block-tile:not([hidden]):not(:disabled)")?.click();
  });
  document.body.append(dialog);
  return dialog;
}
function filterBlockPicker() {
  const query = blockPicker.querySelector(".block-picker-search").value.trim().toLowerCase();
  let shown = 0;
  blockPicker.querySelectorAll(".block-group").forEach((group) => {
    let groupShown = 0;
    group.querySelectorAll(".block-tile").forEach((tile) => {
      const match = !query || tile.dataset.search.includes(query);
      tile.hidden = !match; if (match) groupShown++;
    });
    group.hidden = !groupShown; shown += groupShown;
  });
  blockPicker.querySelector(".block-picker-empty").hidden = shown > 0;
}
function openBlockPicker() {
  blockPicker ||= buildBlockPicker();
  const list = blockPicker.querySelector(".block-picker-list");
  list.replaceChildren();
  const hasIntro = profile.blocks.some((block) => block.type === "intro");
  blockGroups.forEach(([groupName, types]) => {
    const group = el("section", "block-group");
    group.append(el("h3", "block-group-title", groupName));
    const grid = el("div", "block-grid");
    types.forEach((type) => {
      const tile = el("button", "block-tile"); tile.type = "button";
      tile.dataset.search = `${blockLabels[type]} ${blockDescriptions[type]} ${type}`.toLowerCase();
      const copy = el("span", "block-tile-copy");
      copy.append(el("strong", "", blockLabels[type]), el("span", "", type === "intro" && hasIntro ? "Already on your page" : blockDescriptions[type]));
      const blockIcon = el("span", "block-icon"); blockIcon.innerHTML = blockIcons[type] || iconSvg("M5 5h14v14H5z");
      tile.append(blockIcon, copy);
      tile.disabled = type === "intro" && hasIntro; // one introduction per profile
      tile.addEventListener("click", () => addBlock(type));
      grid.append(tile);
    });
    group.append(grid); list.append(group);
  });
  const search = blockPicker.querySelector(".block-picker-search");
  search.value = ""; filterBlockPicker();
  blockPicker.showModal();
  search.focus();
}
// New blocks go right after the selected block (or at the end), and open straight away.
function addBlock(type) {
  const block = newBlock(type);
  const selectedIndex = profile.blocks.findIndex((item) => item.id === selectedBlockId);
  profile.blocks.splice(selectedIndex === -1 ? profile.blocks.length : selectedIndex + 1, 0, block);
  selectedBlockId = block.id;
  blockPicker?.close();
  refresh();
  const card = builderList.querySelector(`.builder-card[data-block-id="${block.id}"]`);
  card?.scrollIntoView({ block: "center", behavior: "smooth" });
  card?.querySelector(".content-fields input, .content-fields textarea")?.focus({ preventScroll: true });
}
document.querySelector("#add-block").addEventListener("click", () => openBlockPicker());

// ---------- Remove with Undo ----------
let undoToast = null;
let undoTimer = null;
function removeBlock(index) {
  const [removed] = profile.blocks.splice(index, 1);
  if (!removed) return;
  if (selectedBlockId === removed.id) selectedBlockId = null;
  refresh();
  showUndo(`${blockLabels[removed.type] || "Block"} removed`, () => {
    profile.blocks.splice(Math.min(index, profile.blocks.length), 0, removed);
    selectedBlockId = removed.id;
    refresh();
    builderList.querySelector(`.builder-card[data-block-id="${removed.id}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });
}
function showUndo(message, undo) {
  if (!undoToast) {
    undoToast = el("div", "undo-toast"); undoToast.setAttribute("role", "status");
    document.body.append(undoToast);
  }
  clearTimeout(undoTimer);
  const button = el("button", "undo-button", "Undo"); button.type = "button";
  button.addEventListener("click", () => { clearTimeout(undoTimer); undoToast.classList.remove("is-visible"); undo(); });
  undoToast.replaceChildren(el("span", "", message), button);
  undoToast.classList.add("is-visible");
  undoTimer = setTimeout(() => undoToast.classList.remove("is-visible"), 6000);
}

// ---------- Inline editing in the editor preview (#preview-content) ----------
// Typing updates `profile` and saves, but does not rebuild the preview (that would move the caret).
// When the field loses focus, the profile page and the left-panel fields are brought up to date.
let inlineEdit = null; // { node, block, original }

function readInlineValue(node) {
  const value = node.innerText.replace(/\n$/, "");
  return node.dataset.multiline ? value : value.replace(/\s*\n\s*/g, " ");
}
function setFieldValue(block, path, value) {
  const parts = path.split(".");
  if (parts[0] !== "items") { block.props[parts[0]] = value; return; }
  // Editing a placeholder in an empty list creates empty items first, never sample data.
  if (!Array.isArray(block.props.items) || !block.props.items.length) block.props.items = (defaultProps[block.type]?.items || []).map(blankLike);
  const index = Number(parts[1]);
  if (parts.length === 2) block.props.items[index] = value;
  else if (block.props.items[index] && typeof block.props.items[index] === "object") block.props.items[index][parts[2]] = value;
}
function applyInlineValue(node) {
  const limits = inlineLimits(inlineEdit.block, node.dataset.field);
  let value = readInlineValue(node);
  if (value.length > limits.max) {
    value = value.slice(0, limits.max);
    node.textContent = value;
  }
  setFieldValue(inlineEdit.block, node.dataset.field, value);
  node.dataset.empty = String(!value);
  node.classList.toggle("below-minimum", Boolean(value.trim()) && value.trim().length < limits.min);
  updateDocumentMetadata();
  save();
}
// Selecting a block highlights it in the preview and opens its card (only one card is open at a time).
function selectBlock(blockId) {
  selectedBlockId = blockId;
  previewContent.querySelectorAll(".profile-block").forEach((node) => node.classList.toggle("is-selected", node.dataset.blockId === blockId));
  builderList.querySelectorAll(".builder-card").forEach((card) => {
    const selected = card.dataset.blockId === blockId;
    card.classList.toggle("is-selected", selected);
    card.querySelector(".builder-toggle")?.setAttribute("aria-expanded", String(selected));
  });
  if (blockId) requestAnimationFrame(() => builderList.querySelector(`.builder-card[data-block-id="${blockId}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
}
function startInlineEdit(node, block) {
  const limits = inlineLimits(block, node.dataset.field);
  node.dataset.max = String(limits.max);
  node.dataset.min = String(limits.min);
  node.title = `Min ${limits.min} · Max ${limits.max} characters`;
  inlineEdit = { node, block, original: readInlineValue(node) };
  node.contentEditable = "plaintext-only";
  if (node.contentEditable !== "plaintext-only") node.contentEditable = "true";
  node.focus();
  const range = document.createRange(); range.selectNodeContents(node); range.collapse(false);
  const selection = window.getSelection(); selection.removeAllRanges(); selection.addRange(range);
}
function inlineLimits(block, path) { return limitsFor(block, path); }

previewContent.addEventListener("click", (event) => {
  if (document.querySelector("#editor-view").hidden) return;
  if (event.target.closest(".avatar-button")) { openAvatarPicker(); return; }
  if (event.target.closest("a")) event.preventDefault(); // links in the editor are edited, not followed
  const blockNode = event.target.closest("[data-block-id]");
  if (!blockNode) return;
  const block = profile.blocks.find((item) => item.id === blockNode.dataset.blockId);
  if (!block) return;
  if (selectedBlockId !== block.id) selectBlock(block.id);
  const fieldNode = event.target.closest("[data-field]");
  if (fieldNode && inlineEdit?.node !== fieldNode) startInlineEdit(fieldNode, block);
});
previewContent.addEventListener("keydown", (event) => {
  if (!inlineEdit || event.target !== inlineEdit.node) return;
  const node = inlineEdit.node;
  if (event.key === "Escape") {
    event.preventDefault();
    node.textContent = inlineEdit.original;
    applyInlineValue(node);
    node.blur();
  } else if (event.key === "Enter" && (!node.dataset.multiline || event.ctrlKey || event.metaKey)) {
    event.preventDefault(); // Enter finishes the edit; in multi-line text Ctrl/Cmd+Enter does
    node.blur();
  }
});
previewContent.addEventListener("beforeinput", (event) => {
  if (!inlineEdit || event.target !== inlineEdit.node || !event.data) return;
  const node = inlineEdit.node;
  const selection = window.getSelection();
  const selectedLength = selection?.toString().length || 0;
  if (readInlineValue(node).length - selectedLength + event.data.length > Number(node.dataset.max)) event.preventDefault();
});
previewContent.addEventListener("paste", (event) => {
  if (!inlineEdit || !inlineEdit.node.contains(event.target)) return;
  event.preventDefault();
  let pasted = event.clipboardData?.getData("text/plain") || "";
  if (!inlineEdit.node.dataset.multiline) pasted = pasted.replace(/\s*\n\s*/g, " ");
  const selection = window.getSelection();
  const selectedLength = selection?.toString().length || 0;
  const remaining = Number(inlineEdit.node.dataset.max) - (readInlineValue(inlineEdit.node).length - selectedLength);
  pasted = pasted.slice(0, Math.max(remaining, 0));
  document.execCommand("insertText", false, pasted);
});
previewContent.addEventListener("input", (event) => {
  if (!inlineEdit || !inlineEdit.node.contains(event.target)) return;
  applyInlineValue(inlineEdit.node);
});
previewContent.addEventListener("focusout", (event) => {
  if (!inlineEdit || event.target !== inlineEdit.node) return;
  const { node, block, original } = inlineEdit;
  inlineEdit = null;
  node.contentEditable = "false";
  const value = readInlineValue(node);
  node.classList.toggle("below-minimum", Boolean(value.trim()) && value.trim().length < Number(node.dataset.min));
  if (!value) node.textContent = ""; // let the placeholder show again
  if (value !== original) {
    renderSections(content, profile.blocks); // profile page
    syncEditorFields(block.id);              // left panel
    save();
  }
});


async function loadTemplates() {
  try {
    const response = await fetch("templates/profiles.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    templates = Array.isArray(data) ? data.filter((template) => Array.isArray(template?.profile?.blocks) && template.profile.blocks.length) : [];
  } catch (error) {
    console.error("Could not load templates/profiles.json", error);
    templates = [];
  }
}

const jsonDialog = document.querySelector("#profile-json-dialog");
const jsonInput = document.querySelector("#profile-json-input");
const jsonErrors = document.querySelector("#profile-json-errors");
function validateProfileData(value) {
  const errors = [];
  const fail = (path, message) => errors.push(`${path}: ${message}`);
  if (!value || typeof value !== "object" || Array.isArray(value)) return ["$: expected a profile object"];
  if (value.theme !== undefined && !["light", "dark"].includes(value.theme)) fail("theme", "expected light or dark");
  if (value.backgroundColor !== undefined && !/^#[\da-f]{6}$/i.test(value.backgroundColor)) fail("backgroundColor", "expected a six-digit hex color");
  if (!Array.isArray(value.blocks)) { fail("blocks", "expected an array"); return errors; }
  const ids = new Set();
  const supported = new Set(Object.keys(defaultProps));
  value.blocks.forEach((block, index) => {
    const path = `blocks[${index}]`;
    if (!block || typeof block !== "object" || Array.isArray(block)) { fail(path, "expected a block object"); return; }
    if (typeof block.id !== "string" || !block.id.trim()) fail(`${path}.id`, "required non-empty string");
    else if (ids.has(block.id)) fail(`${path}.id`, "duplicate block id"); else ids.add(block.id);
    if (!supported.has(block.type)) fail(`${path}.type`, `unsupported type; use ${[...supported].join(", ")}`);
    if (!["header", "body", "footer"].includes(block.section)) fail(`${path}.section`, "expected header, body, or footer");
    if (typeof block.visible !== "boolean") fail(`${path}.visible`, "expected true or false");
    if (!block.props || typeof block.props !== "object" || Array.isArray(block.props)) fail(`${path}.props`, "expected an object");
    if (!block.style || typeof block.style !== "object" || Array.isArray(block.style)) fail(`${path}.style`, "expected a style object");
    else {
      if (!["small", "medium", "large"].includes(block.style.size)) fail(`${path}.style.size`, "expected small, medium, or large");
      if (!["left", "center", "right"].includes(block.style.align)) fail(`${path}.style.align`, "expected left, center, or right");
      if (!["default", "accent", "muted"].includes(block.style.color)) fail(`${path}.style.color`, "expected default, accent, or muted");
      for (const key of ["textColor", "bgColor"]) if (block.style[key] && !/^#[\da-f]{6}$/i.test(block.style[key])) fail(`${path}.style.${key}`, "expected a six-digit hex color");
    }
    const props = block.props;
    if (!props || typeof props !== "object") return;
    const checkMax = (fieldPath, propPath, text) => {
      const { max } = limitsFor(block, propPath);
      if (text.length > max) fail(fieldPath, `too long (${text.length} characters, maximum ${max})`);
    };
    if (props.items !== undefined && !Array.isArray(props.items)) fail(`${path}.props.items`, "expected an array");
    if (Array.isArray(props.items)) {
      if (props.items.length > MAX_LIST_ITEMS) fail(`${path}.props.items`, `too many items (${props.items.length}, maximum ${MAX_LIST_ITEMS})`);
      if (block.type === "links" && props.items.length > 5) fail(`${path}.props.items`, `social links are limited to 5 (received ${props.items.length})`);
      props.items.forEach((item, itemIndex) => {
        const itemPath = `${path}.props.items[${itemIndex}]`;
        if (typeof item === "string") { checkMax(itemPath, `items.${itemIndex}`, item); return; }
        if (!item || typeof item !== "object" || Array.isArray(item)) { fail(itemPath, "expected text or an item object"); return; }
        Object.entries(item).forEach(([key, itemValue]) => {
          if (typeof itemValue !== "string") { fail(`${itemPath}.${key}`, "expected text"); return; }
          checkMax(`${itemPath}.${key}`, `items.${itemIndex}.${key}`, itemValue);
          if (key === "platform" && !["github", "linkedin", "instagram", "facebook", "email", "website"].includes(itemValue)) fail(`${itemPath}.platform`, "expected github, linkedin, instagram, facebook, email, or website");
          if (key === "url" && itemValue && !safeUrl(itemValue, { allowImageData: block.type === "gallery" })) fail(`${itemPath}.${key}`, "expected a valid http(s) or mailto link");
        });
      });
    }
    Object.entries(props).forEach(([key, propValue]) => {
      if (key === "items") return;
      if (typeof propValue !== "string") { fail(`${path}.props.${key}`, "expected text"); return; }
      checkMax(`${path}.props.${key}`, key, propValue);
      if (key === "url" && propValue && !safeUrl(propValue)) fail(`${path}.props.url`, "expected a valid http(s) or mailto link");
      if (key === "image" && propValue && !safeUrl(propValue, { allowImageData: true })) fail(`${path}.props.image`, "expected a valid image link");
      if (key === "avatarStyle" && propValue && !avatarStyleIds.has(propValue)) fail(`${path}.props.avatarStyle`, `unknown avatar style; use ${[...avatarStyleIds].join(", ")}`);
    });
  });
  return errors;
}
function openJsonDialog() {
  jsonInput.value = JSON.stringify(profile, null, 2);
  jsonErrors.replaceChildren(); jsonErrors.hidden = true;
  jsonDialog.showModal();
}
document.querySelector("#profile-json-open").addEventListener("click", openJsonDialog);
document.querySelector("#profile-json-close").addEventListener("click", () => jsonDialog.close());
document.querySelector("#profile-json-export").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(profile, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a"); link.href = url; link.download = "profile.json"; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
function showJsonErrors(errors) {
  const shown = errors.slice(0, 12).map((error) => el("div", "", error));
  if (errors.length > 12) shown.push(el("div", "", `…and ${errors.length - 12} more`));
  jsonErrors.replaceChildren(el("strong", "", `Can't import: ${errors.length} problem${errors.length === 1 ? "" : "s"} found`), ...shown);
  jsonErrors.hidden = false;
}
document.querySelector("#profile-json-import").addEventListener("click", () => {
  let imported;
  if (!jsonInput.value.trim()) { showJsonErrors(["Paste a profile JSON or upload a .json file first."]); return; }
  try { imported = JSON.parse(jsonInput.value); }
  catch (error) { showJsonErrors([`This isn't valid JSON (${error.message}).`]); return; }
  const errors = validateProfileData(imported);
  if (errors.length) { showJsonErrors(errors); return; }
  profile = normalizeProfile(imported);
  selectedBlockId = null;
  if (imported.theme) setTheme(imported.theme);
  save(); refresh(); jsonDialog.close(); showView("editor");
});
const jsonFile = document.querySelector("#profile-json-file");
document.querySelector("#profile-json-upload").addEventListener("click", () => jsonFile.click());
jsonFile.addEventListener("change", async () => {
  const file = jsonFile.files?.[0];
  jsonFile.value = "";
  if (!file) return;
  if (file.size > 1024 * 1024) { showJsonErrors([`${file.name} is larger than 1 MB.`]); return; }
  jsonInput.value = await file.text();
  jsonErrors.replaceChildren(); jsonErrors.hidden = true;
  jsonInput.focus();
});
jsonDialog.addEventListener("click", (event) => { if (event.target === jsonDialog) jsonDialog.close(); });

const avatarDialog = document.querySelector("#avatar-dialog");
const avatarGrid = document.querySelector("#avatar-grid");
const avatarSeed = document.querySelector("#avatar-seed");
const introBlock = () => profile.blocks.find((block) => block.type === "intro");
function updateAvatarGrid() {
  const intro = introBlock();
  const seed = avatarSeed.value.trim() || intro?.props.name || "profile";
  avatarGrid.querySelectorAll(".avatar-option").forEach((option) => { option.querySelector("img").src = dicebearUrl(option.dataset.style, seed); });
}
function openAvatarPicker() {
  const intro = introBlock();
  if (!intro) return;
  avatarSeed.value = intro.props.avatarSeed || "";
  avatarSeed.placeholder = intro.props.name ? `Uses your name: ${intro.props.name}` : "Uses your name";
  avatarGrid.replaceChildren();
  avatarStyles.forEach(([style, label]) => {
    const option = el("button", "avatar-option"); option.type = "button"; option.dataset.style = style;
    option.setAttribute("aria-label", `Use the ${label} avatar`);
    option.setAttribute("aria-pressed", String(intro.props.avatarStyle === style));
    const image = el("img", "avatar-option-image"); image.alt = ""; image.loading = "lazy";
    image.addEventListener("error", () => { image.src = avatarFallback; }, { once: true });
    option.append(image, el("span", "", label));
    option.addEventListener("click", () => {
      intro.props.avatarStyle = style;
      const seed = clip(avatarSeed.value.trim(), TEXT_LIMITS.avatarSeed[1]);
      if (seed) intro.props.avatarSeed = seed; else delete intro.props.avatarSeed;
      intro.props.image = "";
      avatarDialog.close();
      refresh();
    });
    avatarGrid.append(option);
  });
  updateAvatarGrid();
  avatarDialog.showModal();
}
avatarSeed.addEventListener("input", updateAvatarGrid);
avatarDialog.addEventListener("click", (event) => { if (event.target === avatarDialog) avatarDialog.close(); });
document.querySelector("#avatar-close").addEventListener("click", () => avatarDialog.close());
document.querySelector("#avatar-reset").addEventListener("click", () => {
  const intro = introBlock();
  if (intro) { intro.props.image = ""; delete intro.props.avatarStyle; delete intro.props.avatarSeed; refresh(); }
  avatarDialog.close();
});

function photoField(block, card, bind) {
  const props = block.props;
  const wrap = el("div", "photo-field");
  wrap.append(el("span", "photo-field-title", "Profile photo"));
  const row = el("div", "photo-row");
  const thumb = el("img", "photo-thumb"); thumb.alt = "";
  thumb.addEventListener("error", () => { thumb.src = avatarFallback; });
  const info = el("div", "photo-info");
  const title = el("strong", "photo-title"); const hint = el("span", "photo-hint");
  info.append(title, hint);
  row.append(thumb, info);

  const actions = el("div", "photo-actions");
  const action = (text, className, onClick) => { const button = el("button", `button ${className}`, text); button.type = "button"; button.addEventListener("click", onClick); return button; };
  const urlField = bind("Image URL", "image", () => props.image, (v) => {
    props.image = v;
    if (v.trim()) { delete props.avatarStyle; delete props.avatarSeed; }
  }, { count: false, hint: "Paste a link to a photo (https://…)", placeholder: "https://example.com/photo.jpg" });
  urlField.classList.add("photo-url");
  const generate = action("Generate avatar", "button-primary", () => openAvatarPicker());
  const useUrl = action("Use image URL", "button-quiet", () => { urlField.hidden = false; urlField.querySelector("input").focus(); });
  const remove = action("Remove", "button-quiet", () => { props.image = ""; delete props.avatarStyle; delete props.avatarSeed; refresh(); });
  actions.append(generate, useUrl, remove);

  const update = () => {
    const mode = avatarMode(props);
    thumb.src = avatarSrc(props);
    const styleName = avatarStyles.find(([id]) => id === props.avatarStyle)?.[1];
    if (mode === "generated") { title.textContent = `${styleName} avatar`; hint.textContent = props.avatarSeed ? `Made from “${props.avatarSeed}”` : "Changes with your name"; generate.textContent = "Change style"; }
    else if (mode === "image") { title.textContent = "Your photo"; hint.textContent = "From an image URL"; generate.textContent = "Generate avatar"; }
    else { title.textContent = "No photo yet"; hint.textContent = "Generate an avatar from your name, or add a photo link."; generate.textContent = "Generate avatar"; }
    remove.disabled = mode === "none";
    if (mode === "image") urlField.hidden = false;
    useUrl.hidden = !urlField.hidden;
  };
  urlField.hidden = avatarMode(props) !== "image";
  card.updatePhoto = update;
  update();
  wrap.append(row, actions, urlField);
  return wrap;
}

function normalizeProfile(data) {
  const result = data && typeof data === "object" ? data : {};
  result.blocks = (Array.isArray(result.blocks) ? result.blocks : []).filter((block) => block && defaultProps[block.type]);
  const ids = new Set();
  result.blocks.forEach((block, index) => {
    if (typeof block.id !== "string" || !block.id || ids.has(block.id)) block.id = `${block.type}-${Date.now()}-${index}`;
    ids.add(block.id);
    if (!["header", "body", "footer"].includes(block.section)) block.section = "body";
    if (typeof block.visible !== "boolean") block.visible = true;
    block.style = { size: "medium", align: "left", color: "default", ...(block.style || {}) };
    const props = block.props = block.props && typeof block.props === "object" ? block.props : {};
    if (defaultProps[block.type].title !== undefined && props.title === undefined) props.title = defaultProps[block.type].title;
    Object.keys(props).forEach((key) => { if (key !== "items" && typeof props[key] === "string") props[key] = clip(props[key], limitsFor(block, key).max); });
    if (Array.isArray(props.items)) {
      props.items = props.items.slice(0, MAX_LIST_ITEMS).map((item, i) => {
        if (typeof item === "string") return clip(item, limitsFor(block, `items.${i}`).max);
        if (!item || typeof item !== "object") return null;
        return Object.fromEntries(Object.entries(item).map(([key, value]) => [key, clip(value, limitsFor(block, `items.${i}.${key}`).max)]));
      }).filter((item) => item !== null);
    }
    if (block.type === "intro") {
      const legacy = /^https:\/\/api\.dicebear\.com\/[\w.]+\/([\w-]+)\/svg/.exec(props.image || "");
      if (legacy && !props.avatarStyle && avatarStyleIds.has(legacy[1])) props.avatarStyle = legacy[1];
      if (props.avatarStyle && !avatarStyleIds.has(props.avatarStyle)) delete props.avatarStyle;
      if (props.avatarStyle && legacy) props.image = "";
    }
  });
  return result;
}

async function init() {
  await loadTemplates();
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) profile = JSON.parse(saved);
    else { const response = await fetch("profile.json"); profile = await response.json(); }
    if (!Array.isArray(profile.blocks)) profile.blocks = [];
  } catch { profile = { theme: "light", blocks: [] }; }
  profile = normalizeProfile(profile);
  let theme = profile.theme || "light";
  try { theme = localStorage.getItem("profile-theme") || theme; } catch {}
  setTheme(theme, false); refresh(); renderTemplates(); showView("profile");
}
init();






