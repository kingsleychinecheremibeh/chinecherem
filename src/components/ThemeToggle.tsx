"use client";

// The theme is set before paint by the script in layout.tsx; this only flips it.
export function ThemeToggle() {
  const toggle = () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark theme"
      className="transition-colors hover:text-foreground"
    >
      <span className="theme-label-dark">light</span>
      <span className="theme-label-light">dark</span>
    </button>
  );
}
