/* =========================================================
   themes/christmas.js — ลูกเล่นเสริมธีมคริสต์มาส
   ไม่แก้ script.js เดิม ทำงานแยกต่างหาก
   ========================================================= */
(() => {
  const COLORS = ["#ff5a5a", "#ffd55a", "#6ee7a8", "#7dd3fc"];

  // ---------- 1. หิมะที่ตกด้วย Canvas ----------
  const initSnow = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = document.createElement("canvas");
    canvas.id = "snow";
    Object.assign(canvas.style, {
      position: "fixed",
      inset: "0",
      width: "100%",
      height: "100%",
      pointerEvents: "none",
      zIndex: "0"
    });
    document.body.prepend(canvas);

    const ctx = canvas.getContext("2d");
    let flakes = [];

    const createFlake = () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: Math.random() * 2.2 + 0.8,
      speedX: Math.random() * 0.4 - 0.2,
      speedY: Math.random() * 0.6 + 0.3,
      phase: Math.random() * Math.PI * 2 // ใช้ทำให้เกล็ดหิมะส่ายไปมา
    });

    const resize = () => {
      canvas.width = innerWidth;
      canvas.height = innerHeight;
      const count = Math.min(120, Math.floor(innerWidth / 12));
      flakes = Array.from({ length: count }, createFlake);
    };

    const update = flake => {
      flake.phase += 0.02;
      flake.x += flake.speedX + Math.sin(flake.phase) * 0.3;
      flake.y += flake.speedY;

      // หลุดขอบแล้ววนกลับอีกด้าน
      if (flake.y > canvas.height + 5) {
        flake.y = -5;
        flake.x = Math.random() * canvas.width;
      }
      if (flake.x < -5) flake.x = canvas.width + 5;
      if (flake.x > canvas.width + 5) flake.x = -5;
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "rgba(255,255,255,.85)";
      for (const flake of flakes) {
        update(flake);
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(draw);
    };

    addEventListener("resize", resize);
    resize();
    draw();
  };

  // ---------- 2. คลิกแล้วดาวกระจาย ----------
  const burst = (x, y) => {
    const total = 12;

    for (let i = 0; i < total; i++) {
      const star = document.createElement("span");
      star.textContent = "✦";
      Object.assign(star.style, {
        position: "fixed",
        left: `${x}px`,
        top: `${y}px`,
        color: COLORS[i % COLORS.length],
        fontSize: "14px",
        pointerEvents: "none",
        zIndex: "9999",
        transition: "transform .7s ease-out, opacity .7s ease-out",
        transform: "translate(-50%, -50%)"
      });
      document.body.append(star);

      const angle = (Math.PI * 2 * i) / total;
      const distance = 40 + Math.random() * 30;
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance;

      requestAnimationFrame(() => {
        star.style.transform =
          `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(180deg)`;
        star.style.opacity = "0";
      });
      setTimeout(() => star.remove(), 800);
    }
  };

  // ---------- 3. ลูกบอลเปลี่ยนสีเมื่อชี้การ์ด ----------
  // ผูกที่ #grid ครั้งเดียว จึงใช้ได้กับการ์ดที่สร้างใหม่ด้วย
  const initBaubles = () => {
    const grid = document.getElementById("grid");
    if (!grid) return;

    grid.addEventListener("mouseover", e => {
      e.target.closest("figure")?.style.setProperty("--bauble-hue", "40deg");
    });
    grid.addEventListener("mouseout", e => {
      const figure = e.target.closest("figure");
      if (figure && !figure.contains(e.relatedTarget)) {
        figure.style.removeProperty("--bauble-hue");
      }
    });
  };

  // ---------- 4. ช่องค้นหาเต้นเร็วขึ้นขณะพิมพ์ ----------
  const initTypingEffect = () => {
    const search = document.getElementById("search");
    if (!search) return;

    let timer;
    search.addEventListener("input", () => {
      document.documentElement.classList.add("typing");
      clearTimeout(timer);
      timer = setTimeout(() => document.documentElement.classList.remove("typing"), 600);
    });
  };

  initSnow();
  document.addEventListener("click", e => burst(e.clientX, e.clientY));
  initBaubles();
  initTypingEffect();
})();