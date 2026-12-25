(() => {
  const COLORS = ["#ff5a5a", "#ffd55a", "#6ee7a8", "#7dd3fc"];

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
      phase: Math.random() * Math.PI * 2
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

  const createTree = side => {
    const balls = [
      [60, 52], [48, 78], [73, 82], [38, 108], [62, 112],
      [84, 106], [28, 136], [52, 140], [78, 134], [96, 140]
    ];
    const lights = balls
      .map(([x, y], i) =>
        `<circle cx="${x}" cy="${y}" r="4.5" fill="${COLORS[i % COLORS.length]}" style="animation-delay:${i * 0.2}s"/>`)
      .join("");

    const tree = document.createElement("div");
    tree.className = `xmas-tree ${side}`;
    tree.setAttribute("aria-hidden", "true");
    tree.innerHTML = `
      <svg viewBox="0 0 120 180">
        <rect x="52" y="150" width="16" height="22" fill="#7a4a24"/>
        <path d="M60 70 L112 154 H8 Z" fill="#0f6b3f"/>
        <path d="M60 44 L102 120 H18 Z" fill="#158a50"/>
        <path d="M60 20 L90 84 H30 Z" fill="#1ea862"/>
        <path d="M60 4 L64 15 L76 16 L67 23 L70 34 L60 28 L50 34 L53 23 L44 16 L56 15 Z" fill="#ffd55a"/>
        ${lights}
        <rect x="24" y="162" width="22" height="16" fill="#c81e1e"/>
        <rect x="33" y="162" width="4" height="16" fill="#ffd55a"/>
        <rect x="76" y="158" width="24" height="20" fill="#2563a8"/>
        <rect x="86" y="158" width="4" height="20" fill="#fff"/>
      </svg>`;
    document.body.append(tree);
  };

  const initLightCurtain = () => {
    const curtain = document.createElement("div");
    curtain.id = "light-curtain";
    curtain.setAttribute("aria-hidden", "true");

    const perSide = 5;

    for (const side of ["left"]) {
      for (let k = 0; k < perSide; k++) {
        const strand = document.createElement("span");
        strand.className = `strand-${k}`;
        strand.style[side] = `${6 + k * 15}px`;
        strand.style.animationDelay = `${-k * 0.7}s`;

        const bulbs = 11 - k * 2;
        for (let j = 0; j < bulbs; j++) {
          const bulb = document.createElement("i");
          bulb.style.color = COLORS[(k + j) % COLORS.length];
          bulb.style.animationDelay = `${j * 0.18 + k * 0.25}s`;
          strand.append(bulb);
        }

        const star = document.createElement("b");
        star.textContent = "★";
        strand.append(star);
        curtain.append(strand);
      }
    }
    document.body.append(curtain);
  };

  const initMusic = () => {
    const NOTES = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99 };
    const verse = "E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 ";
    const melody = (verse + "E1 D1 D1 E1 D2 G2 " + verse + "G1 G1 F1 D1 C4")
      .split(" ")
      .map(note => [NOTES[note[0]], Number(note.slice(1))]);
    const BEAT = 0.28;

    const audio = new AudioContext();
    let started = false;
    let endTime = 0; // เวลาที่เพลงรอบปัจจุบันจะจบ

    const playMelody = () => {
      const left = endTime - audio.currentTime;
      if (audio.state !== "running" || left > 0.1) {
        setTimeout(playMelody, left > 0.1 ? left * 1000 : 1000);
        return;
      }
      let time = audio.currentTime + 0.05;
      for (const [frequency, beats] of melody) {
        const length = beats * BEAT;
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = "triangle";
        osc.frequency.value = frequency;
        gain.gain.setValueAtTime(0.15, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + length);
        osc.connect(gain).connect(audio.destination);
        osc.start(time);
        osc.stop(time + length);
        time += length;
      }
      endTime = time;
      setTimeout(playMelody, (time - audio.currentTime) * 1000);
    };

    const start = () => {
      if (started || audio.state !== "running") return;
      started = true;
      playMelody();
    };

    const unlock = () => {
      if (!document.hidden) audio.resume().then(start);
    };
    ["pointerdown", "keydown", "touchend"].forEach(type => addEventListener(type, unlock));

    // ปิดเสียงเมื่อออกจากเว็บ และเล่นต่อเมื่อกลับมา
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) audio.suspend();
      else unlock();
    });
    addEventListener("blur", () => audio.suspend());
    addEventListener("focus", unlock);

    start();
    unlock();
  };

  initSnow();
  document.addEventListener("click", e => burst(e.clientX, e.clientY));
  initBaubles();
  initTypingEffect();
  createTree("right");
  initLightCurtain();
  initMusic();
})();