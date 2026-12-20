// Restore the saved theme before page styles load.
try {
  const saved = localStorage.getItem("profile-theme");
  document.documentElement.dataset.theme = saved === "dark" || saved === "light" ? saved : "light";
} catch {
  document.documentElement.dataset.theme = "light";
}
