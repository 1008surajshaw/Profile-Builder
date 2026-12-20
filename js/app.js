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
  bio: { text: "Add a short description about yourself." },
  skills: { items: ["Skill One", "Skill Two", "Skill Three"] },
  links: { items: [{ label: "LinkedIn", url: "https://linkedin.com/" }, { label: "Instagram", url: "https://instagram.com/" }] },
  stats: { items: [{ value: "08", label: "Years creating" }, { value: "24", label: "Projects shipped" }] },
  status: { text: "Open to work" }
};

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function makeBlock(block) {
  const wrap = el("div", `profile-block size-${block.style?.size || "medium"} align-${block.style?.align || "left"} color-${block.style?.color || "default"}`);
  if (block.style?.textColor) wrap.style.setProperty("--block-text", block.style.textColor);
  wrap.dataset.blockId = block.id;
  const props = block.props || {};
  if (block.type === "intro") {
    const row = el("div", "intro-row");
    const image = el("img", "avatar");
    image.alt = "Profile avatar";
    image.src = props.image || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 96'%3E%3Crect width='96' height='96' rx='48' fill='%23dce2ed'/%3E%3Ccircle cx='48' cy='37' r='17' fill='%238995aa'/%3E%3Cpath d='M16 91c4-21 16-31 32-31s28 10 32 31' fill='%238995aa'/%3E%3C/svg%3E";
    image.addEventListener("error", () => { image.src = defaultProps.intro.image || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 96'%3E%3Crect width='96' height='96' rx='48' fill='%23dce2ed'/%3E%3Ccircle cx='48' cy='37' r='17' fill='%238995aa'/%3E%3Cpath d='M16 91c4-21 16-31 32-31s28 10 32 31' fill='%238995aa'/%3E%3C/svg%3E"; }, { once: true });
    const copy = el("div", "intro-copy");
    copy.append(el("h2", "profile-name", props.name || "Your Name"), el("p", "role", props.role || "Your Professional Role"));
    if (props.status) copy.append(makeStatus(props.status));
    row.append(image, copy); wrap.append(row);
  } else if (block.type === "bio") {
    wrap.append(el("h3", "block-title", "A little about me"), el("p", "bio-copy", props.text || defaultProps.bio.text));
  } else if (block.type === "skills") {
    wrap.append(el("h3", "block-title", "Things I work with"));
    const chips = el("ul", "skill-list");
    (props.items?.length ? props.items : defaultProps.skills.items).forEach((item) => chips.append(el("li", "skill-chip", item)));
    wrap.append(chips);
  } else if (block.type === "links") {
    wrap.append(el("h3", "block-title", "Find me elsewhere"));
    const links = el("div", "link-list");
    (props.items || []).filter((item) => item.label && item.url).forEach((item) => {
      const link = el("a", "profile-link", item.label); link.href = item.url; link.target = "_blank"; link.rel = "noreferrer"; links.append(link);
    });
    if (!links.children.length) links.append(el("p", "empty-note", "Add a link in the editor."));
    wrap.append(links);
  } else if (block.type === "stats") {
    const stats = el("div", "stat-list");
    (props.items || []).forEach((item) => { const stat = el("div", "stat-item"); stat.append(el("strong", "stat-value", item.value || "0"), el("span", "stat-label", item.label || "Stat")); stats.append(stat); });
    wrap.append(stats);
  } else if (block.type === "status") wrap.append(makeStatus(props.text || "Open to work"));
  return wrap;
}

function makeStatus(text) { const badge = el("span", "status-badge"); badge.append(el("span", "status-dot"), document.createTextNode(text)); return badge; }

function renderPreview() {
  content.replaceChildren();
  ["header", "body", "footer"].forEach((name) => {
    const section = el("section", `profile-section section-${name}`);
    profile.blocks.filter((block) => block.visible && block.section === name).forEach((block) => section.append(makeBlock(block)));
    if (section.children.length) content.append(section);
  });
  previewContent.replaceChildren(...content.cloneNode(true).childNodes);
  document.querySelectorAll(".profile-page .profile-card, .preview-stage .profile-card").forEach((card) => {
    card.style.setProperty("--profile-bg", profile.backgroundColor || "var(--surface)");
  });
  if (modal.open && activeTemplate) renderTemplateModal(activeTemplate);

  save();
}

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(profile)); saveState.textContent = "Saved locally"; }
  catch { saveState.textContent = "Storage unavailable"; }
}

function field(labelText, value, onChange, type = "text") {
  const label = el("label", "field-label", labelText);
  const input = document.createElement("input"); input.type = type; input.value = value ?? ""; input.addEventListener("input", () => onChange(input.value));
  label.append(input); return label;
}

function selectField(labelText, value, options, onChange) {
  const label = el("label", "field-label", labelText); const select = document.createElement("select");
  options.forEach((option) => { const opt = el("option", "", option); opt.value = option; select.append(opt); });
  select.value = value; select.addEventListener("change", () => onChange(select.value)); label.append(select); return label;
}

function renderEditor() {
  builderList.replaceChildren();
  profileSettings.replaceChildren();
  profileSettings.append(colorField("Profile background", profile.backgroundColor || "#ffffff", (value) => {
    profile.backgroundColor = value;
    renderPreview();
  }));
  if (!profile.blocks.length) builderList.append(el("p", "empty-editor", "No blocks yet. Add one to start building your profile."));
  profile.blocks.forEach((block, index) => {
    const card = el("article", "builder-card");
    const head = el("div", "builder-card-head"); const title = el("strong", "builder-type", block.type); const actions = el("div", "card-actions");
    const moveUp = el("button", "icon-button", "↑"); moveUp.type = "button"; moveUp.setAttribute("aria-label", "Move block up"); moveUp.disabled = index === 0; moveUp.onclick = () => moveBlock(index, -1);
    const moveDown = el("button", "icon-button", "↓"); moveDown.type = "button"; moveDown.setAttribute("aria-label", "Move block down"); moveDown.disabled = index === profile.blocks.length - 1; moveDown.onclick = () => moveBlock(index, 1);
    const remove = el("button", "icon-button", "×"); remove.type = "button"; remove.setAttribute("aria-label", "Remove block"); remove.onclick = () => { profile.blocks.splice(index, 1); refresh(); };
    actions.append(moveUp, moveDown, remove); head.append(title, actions); card.append(head);
    const controls = el("div", "field-grid");
    controls.append(selectField("Section", block.section, ["header", "body", "footer"], (value) => { block.section = value; renderPreview(); }));
    controls.append(selectField("Size", block.style.size, ["small", "medium", "large"], (value) => { block.style.size = value; renderPreview(); }));
    controls.append(selectField("Alignment", block.style.align, ["left", "center", "right"], (value) => { block.style.align = value; renderPreview(); }));
    controls.append(selectField("Color", block.style.color, ["default", "accent", "muted"], (value) => { block.style.color = value; renderPreview(); }));
    controls.append(colorField("Text color", block.style.textColor || "#252b36", (value) => { block.style.textColor = value; renderPreview(); }));
    const visibleLabel = el("label", "check-label", "Visible"); const visible = document.createElement("input"); visible.type = "checkbox"; visible.checked = block.visible; visible.onchange = () => { block.visible = visible.checked; renderPreview(); }; visibleLabel.prepend(visible); controls.append(visibleLabel); card.append(controls);
    const props = block.props;
    if (block.type === "intro") {
      card.append(field("Name", props.name, (v) => { props.name = v; renderPreview(); }), field("Role", props.role, (v) => { props.role = v; renderPreview(); }), field("Image URL", props.image, (v) => { props.image = v; renderPreview(); }), field("Status (optional)", props.status, (v) => { props.status = v; renderPreview(); }));
    } else if (block.type === "bio") card.append(field("Description", props.text, (v) => { props.text = v; renderPreview(); }));
    else if (block.type === "skills") card.append(field("Skills (comma separated)", (props.items || []).join(", "), (v) => { props.items = v.split(",").map((part) => part.trim()).filter(Boolean); renderPreview(); }));
    else if (block.type === "status") card.append(field("Status text", props.text, (v) => { props.text = v; renderPreview(); }));
    else if (block.type === "links") card.append(field("Links (Label|URL, comma separated)", (props.items || []).map((item) => `${item.label}|${item.url}`).join(", "), (v) => { props.items = v.split(",").map((part) => { const [label, ...url] = part.trim().split("|"); return { label: label?.trim(), url: url.join("|").trim() }; }).filter((item) => item.label && item.url); renderPreview(); }));
    else if (block.type === "stats") card.append(field("Stats (Value|Label, comma separated)", (props.items || []).map((item) => `${item.value}|${item.label}`).join(", "), (v) => { props.items = v.split(",").map((part) => { const [value, ...label] = part.trim().split("|"); return { value: value?.trim(), label: label.join("|").trim() }; }).filter((item) => item.value); renderPreview(); }));
    builderList.append(card);
  });
}

function refresh() { renderEditor(); renderPreview(); }
function moveBlock(index, direction) {
  const target = index + direction;
  if (target < 0 || target >= profile.blocks.length) return;
  const [block] = profile.blocks.splice(index, 1);
  profile.blocks.splice(target, 0, block);
  refresh();
  builderList.children[target]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
}
function colorField(labelText, value, onChange) {
  const label = el("label", "field-label color-field", labelText);
  const input = document.createElement("input"); input.type = "color"; input.value = value;
  input.addEventListener("input", () => onChange(input.value)); label.append(input); return label;
}
function newBlock(type) { return { id: `${type}-${Date.now()}`, type, section: type === "intro" ? "header" : type === "links" ? "footer" : "body", visible: true, props: structuredClone(defaultProps[type]), style: { size: type === "intro" ? "large" : "medium", align: "left", color: type === "intro" || type === "skills" ? "accent" : "default" } }; }
function setTheme(theme, persist = true) { const safe = theme === "dark" ? "dark" : "light"; root.dataset.theme = safe; toggle.textContent = safe === "dark" ? "Switch to light mode" : "Switch to dark mode"; toggle.setAttribute("aria-pressed", String(safe === "dark")); if (persist) { try { localStorage.setItem("profile-theme", safe); } catch {} } }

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
}
document.querySelectorAll(".nav-button").forEach((button) => button.addEventListener("click", () => showView(button.dataset.view)));
document.querySelector("#home-link").addEventListener("click", (event) => { event.preventDefault(); showView("profile"); });

let templates = [];
let activeTemplate = null;
// A template supplies only the layout (section, order, size, alignment, color preset).
// The content always comes from the user's own blocks; the template's sample content
// is used only when the user has no blocks at all, so previews are never empty.
function blocksForTemplate(template) {
  const userBlocks = profile.blocks || [];
  if (!userBlocks.length) return structuredClone(template.profile.blocks);
  const used = new Set();
  const laidOut = template.profile.blocks.map((layout) => {
    const index = userBlocks.findIndex((block, i) => !used.has(i) && block.type === layout.type);
    if (index === -1) return null;
    used.add(index);
    const block = structuredClone(userBlocks[index]);
    const { textColor, bgColor } = block.style || {};
    block.section = layout.section;
    block.style = { ...structuredClone(layout.style || {}) };
    if (textColor) block.style.textColor = textColor;
    if (bgColor) block.style.bgColor = bgColor;
    return block;
  }).filter(Boolean);
  const kept = userBlocks.filter((_, i) => !used.has(i)).map((block) => structuredClone(block));
  return [...laidOut, ...kept];
}
function renderTemplateModal(template) {
  document.querySelector("#modal-title").textContent = template.name;
  modalContent.replaceChildren();
  const blocks = blocksForTemplate(template);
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
    blocksForTemplate(template).filter((block) => block.visible).slice(0, 3).forEach((block) => sample.append(makeBlock(block)));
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
document.querySelector("#add-block").addEventListener("click", () => {
  const chooser = document.createElement("select"); chooser.className = "add-picker"; chooser.setAttribute("aria-label", "Choose block type");
  ["intro", "bio", "skills", "links", "stats", "status"].forEach((type) => { const option = el("option", "", type); option.value = type; chooser.append(option); });
  const button = document.querySelector("#add-block"); button.replaceWith(chooser); chooser.focus();
  chooser.addEventListener("change", () => { profile.blocks.push(newBlock(chooser.value)); refresh(); chooser.replaceWith(button); });
  chooser.addEventListener("blur", () => chooser.replaceWith(button), { once: true });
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

async function init() {
  await loadTemplates();
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) profile = JSON.parse(saved);
    else { const response = await fetch("profile.json"); profile = await response.json(); }
    if (!Array.isArray(profile.blocks)) profile.blocks = [];
  } catch { profile = { theme: "light", blocks: [] }; }
  let theme = profile.theme || "light";
  try { theme = localStorage.getItem("profile-theme") || theme; } catch {}
  setTheme(theme, false); refresh(); renderTemplates(); showView("profile");
}
init();



