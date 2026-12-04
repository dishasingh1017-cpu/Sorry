// ============================================================================
// Change the background song file name or path here (inside the assets folder):
const SONG_SRC = "assets/song.mp3";
// Hearable low background volume (0.0 = silent, 1.0 = full volume):
const BACKGROUND_VOLUME = 0.1;
// ============================================================================

document.addEventListener("DOMContentLoaded", () => {
  const card = document.getElementById("apology-card");
  const cardFront = document.getElementById("card-front");
  const closeCardBtn = document.getElementById("close-card-btn");
  const muteBtn = document.getElementById("mute-toggle");
  const paperSheet = document.getElementById("paper-sheet");
  const letterLines = Array.from(document.querySelectorAll(".letter-line"));
  const cardActions = document.getElementById("card-actions");
  const audio = document.getElementById("bg-music");

  const ambientLayer = document.getElementById("ambient-layer");
  const frontHearts = document.getElementById("front-hearts");
  const frontSparkles = document.getElementById("front-sparkles");
  const risingHeartsLayer = document.getElementById("rising-hearts-layer");

  let isOpen = false;
  let isMuted = false;
  let audioAvailable = true;
  let revealTimers = [];

  // Configure audio safely
  if (audio) {
    audio.src = SONG_SRC;
    audio.volume = BACKGROUND_VOLUME;
    audio.loop = true;

    audio.addEventListener("error", () => {
      // Missing or unreadable song.mp3 must never break the card
      audioAvailable = false;
    });
  }

  function clearRevealTimers() {
    revealTimers.forEach((timerId) => window.clearTimeout(timerId));
    revealTimers = [];
  }

  function resetLetterState() {
    clearRevealTimers();
    letterLines.forEach((line) => line.classList.remove("is-visible"));
    cardActions.classList.remove("is-visible");
    if (paperSheet) {
      paperSheet.scrollTop = 0;
    }
  }

  function spawnRisingHearts(count = 10) {
    if (!risingHeartsLayer) return;
    const heartSymbols = ["💗", "💖", "💕", "🩷", "♥"];

    for (let i = 0; i < count; i++) {
      const heart = document.createElement("span");
      heart.className = "rising-heart";
      heart.textContent = heartSymbols[i % heartSymbols.length];

      const leftPercent = 12 + Math.random() * 76;
      const sizePx = 18 + Math.random() * 14;
      const durationSec = 2.9 + Math.random() * 1.4;
      const delaySec = i * 0.16;
      const swayPx = (Math.random() - 0.5) * 60;

      heart.style.left = `${leftPercent}%`;
      heart.style.setProperty("--heart-size", `${sizePx}px`);
      heart.style.setProperty("--rise-duration", `${durationSec}s`);
      heart.style.setProperty("--rise-sway", `${swayPx}px`);
      heart.style.animationDelay = `${delaySec}s`;

      risingHeartsLayer.appendChild(heart);

      const cleanupMs = (durationSec + delaySec + 0.4) * 1000;
      window.setTimeout(() => {
        heart.remove();
      }, cleanupMs);
    }
  }

  function startLineByLineReveal() {
    resetLetterState();

    // Start shortly after the 3D flip gets underway, then ~1 second between lines
    const initialDelayMs = 450;
    const stepMs = 1050;

    letterLines.forEach((line, index) => {
      const timerId = window.setTimeout(() => {
        if (!isOpen) return;
        line.classList.add("is-visible");

        // Keep newly revealed line comfortably in view on smaller screens
        if (paperSheet && index >= 2) {
          line.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      }, initialDelayMs + index * stepMs);

      revealTimers.push(timerId);
    });

    // Show "Close card" button and float a few hearts up at the end
    const endDelayMs = initialDelayMs + letterLines.length * stepMs - 150;
    const endTimerId = window.setTimeout(() => {
      if (!isOpen) return;
      cardActions.classList.add("is-visible");
      spawnRisingHearts(9);
      if (paperSheet) {
        cardActions.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }, endDelayMs);

    revealTimers.push(endTimerId);
  }

  function tryPlayMusic() {
    if (!audio || !audioAvailable) return;
    try {
      audio.volume = BACKGROUND_VOLUME;
      audio.muted = isMuted;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Silently handle missing file or browser policy without throwing errors
          audioAvailable = false;
        });
      }
    } catch {
      audioAvailable = false;
    }
  }

  function openCard() {
    if (isOpen) return;
    isOpen = true;
    card.classList.add("is-open");
    cardFront.setAttribute("aria-expanded", "true");

    // Play audio synchronously inside the user tap/click handler
    tryPlayMusic();
    startLineByLineReveal();
  }

  function closeCard() {
    if (!isOpen) return;
    isOpen = false;
    card.classList.remove("is-open");
    cardFront.setAttribute("aria-expanded", "false");
    clearRevealTimers();

    // Reset reveal state cleanly after the flip finishes
    const resetTimer = window.setTimeout(() => {
      if (!isOpen) {
        resetLetterState();
      }
    }, 650);
    revealTimers.push(resetTimer);
  }

  function toggleMute() {
    isMuted = !isMuted;
    if (audio) {
      audio.muted = isMuted;
      // If unmuting while open and audio hasn't started yet, try playing
      if (!isMuted && isOpen && audio.paused && audioAvailable) {
        tryPlayMusic();
      }
    }
    muteBtn.classList.toggle("is-muted", isMuted);
    muteBtn.setAttribute("aria-pressed", String(isMuted));
    muteBtn.setAttribute(
      "aria-label",
      isMuted ? "Unmute background music" : "Mute background music"
    );
  }

  // Event Listeners
  cardFront.addEventListener("click", openCard);
  cardFront.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openCard();
    }
  });

  closeCardBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    closeCard();
  });

  muteBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleMute();
  });

  // Create softly floating hearts and subtle sparkles for the front & stage
  function populateDecorations() {
    if (frontHearts) {
      const heartChars = ["♥", "♡", "💗"];
      for (let i = 0; i < 10; i++) {
        const el = document.createElement("span");
        el.className = "floating-heart";
        el.textContent = heartChars[i % heartChars.length];
        el.style.left = `${8 + Math.random() * 84}%`;
        el.style.fontSize = `${12 + Math.random() * 14}px`;
        el.style.setProperty("--heart-opacity", (0.22 + Math.random() * 0.25).toFixed(2));
        el.style.setProperty("--float-distance", `${420 + Math.random() * 180}px`);
        el.style.setProperty("--drift-x", `${(Math.random() - 0.5) * 34}px`);
        el.style.animationDuration = `${6.5 + Math.random() * 5}s`;
        el.style.animationDelay = `${-Math.random() * 8}s`;
        frontHearts.appendChild(el);
      }
    }

    if (frontSparkles) {
      for (let i = 0; i < 14; i++) {
        const sp = document.createElement("span");
        sp.className = "sparkle";
        sp.style.left = `${8 + Math.random() * 84}%`;
        sp.style.top = `${8 + Math.random() * 84}%`;
        sp.style.setProperty("--sparkle-size", `${6 + Math.random() * 7}px`);
        sp.style.setProperty("--twinkle-duration", `${2.4 + Math.random() * 2.4}s`);
        sp.style.setProperty("--twinkle-delay", `${Math.random() * 3.5}s`);
        frontSparkles.appendChild(sp);
      }
    }

    if (ambientLayer) {
      for (let i = 0; i < 8; i++) {
        const el = document.createElement("span");
        el.className = "floating-heart";
        el.textContent = "♥";
        el.style.left = `${5 + Math.random() * 90}%`;
        el.style.fontSize = `${14 + Math.random() * 16}px`;
        el.style.setProperty("--heart-opacity", "0.16");
        el.style.setProperty("--float-distance", "105dvh");
        el.style.setProperty("--drift-x", `${(Math.random() - 0.5) * 45}px`);
        el.style.animationDuration = `${9 + Math.random() * 6}s`;
        el.style.animationDelay = `${-Math.random() * 10}s`;
        ambientLayer.appendChild(el);
      }
    }
  }

  populateDecorations();
});
