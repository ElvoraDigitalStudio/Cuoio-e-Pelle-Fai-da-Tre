(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const root = new URL(".", document.currentScript.src);

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        revealObserver.unobserve(entry.target);
        if (reducedMotion.matches) continue;
        entry.target.animate([
          { opacity: 0.3, transform: "translateY(22px)" },
          { opacity: 1, transform: "translateY(0)" },
        ], { duration: 620, easing: "cubic-bezier(.2,.7,.25,1)" });
      }
    }, { threshold: 0.08 });

    document.querySelectorAll("[data-reveal]").forEach((element) => revealObserver.observe(element));
  }

  function loadScript(file) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = new URL(file, root).href;
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }

  async function loadWorkshop() {
    try {
      await loadScript("assets/vendor/three.min.js");
      await loadScript("bottega.js");
    } catch {
      // Il campione statico rimane visibile se la libreria non si carica.
    }
  }

  const workshop = document.querySelector("#campione");
  if ("IntersectionObserver" in window) {
    const loader = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      loader.disconnect();
      void loadWorkshop();
    }, { rootMargin: "350px" });
    loader.observe(workshop);
  } else {
    void loadWorkshop();
  }
})();
