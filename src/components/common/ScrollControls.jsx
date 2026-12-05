import { useCallback, useEffect, useState } from "react";
import { cn } from "@/utils/cn";

const UP_SRC = "/images/up.png";
const DOWN_SRC = "/images/down.png";

export function ScrollControls() {
  const [atTop, setAtTop] = useState(true);
  const [atBottom, setAtBottom] = useState(false);

  useEffect(() => {
    function update() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const viewport = window.innerHeight;
      const height = document.documentElement.scrollHeight;
      setAtTop(scrollTop <= 4);
      setAtBottom(scrollTop + viewport >= height - 4);
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const scrollTo = useCallback((top) => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
  }, []);

  return (
    <div className="fixed bottom-5 right-4 z-50 flex flex-col gap-2 sm:bottom-6 sm:right-6">
      <ScrollButton
        src={UP_SRC}
        label="Scroll to top"
        disabled={atTop}
        onClick={() => scrollTo(0)}
      />
      <ScrollButton
        src={DOWN_SRC}
        label="Scroll to bottom"
        disabled={atBottom}
        onClick={() => scrollTo(document.documentElement.scrollHeight)}
      />
    </div>
  );
}

function ScrollButton({ src, label, disabled, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card shadow-soft transition-all duration-200",
        "hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-lift active:translate-y-0",
        "disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:border-border disabled:hover:shadow-soft"
      )}
    >
      <img src={src} alt="" aria-hidden="true" className="h-6 w-6 object-contain" />
    </button>
  );
}
