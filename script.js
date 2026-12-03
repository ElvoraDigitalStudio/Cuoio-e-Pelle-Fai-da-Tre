"use strict";

const audio = document.querySelector("#musica");
const audioToggle = document.querySelector("#audio-toggle");
const audioLabel = document.querySelector("#audio-label");
const audioPanel = document.querySelector("#audio-panel");
const audioStatus = document.querySelector("#audio-status");
const filters = document.querySelector(".filters");
const filterButtons = [...filters.querySelectorAll("button")];
const cards = [...document.querySelectorAll("#prodotti [data-media]")];
const catalogStatus = document.querySelector("#catalog-status");
const videos = [...document.querySelectorAll("#prodotti video")];
let waitingForInteraction = false;

function updateAudioToggle() {
  const playing = !audio.paused && !audio.ended;
  audioToggle.setAttribute("aria-pressed", String(playing));
  audioLabel.textContent = playing ? "Audio attivo" : "Audio spento";
}

async function startMusic(automatic = false) {
  audioPanel.hidden = true;
  audioStatus.textContent = "";
  try {
    // Una nuova richiesta permette di riprovare dopo un errore di caricamento.
    if (audio.error) audio.load();
    await audio.play();
  } catch (error) {
    if (error.name === "AbortError") return;
    if (automatic && error.name === "NotAllowedError") {
      waitingForInteraction = true;
      return;
    }
    audioPanel.hidden = false;
    audioStatus.textContent = error.name === "NotAllowedError"
      ? "Il browser ha bloccato la riproduzione dell’audio."
      : "L’audio sul sito non è disponibile.";
  } finally {
    updateAudioToggle();
  }
}

audioToggle.addEventListener("click", () => {
  waitingForInteraction = false;
  if (audio.paused) {
    void startMusic();
  } else {
    audio.pause();
  }
});

// Se l'autoplay è bloccato, il primo clic utile può sbloccare il brano.
document.addEventListener("click", (event) => {
  if (!waitingForInteraction || event.defaultPrevented || event.target.closest?.(".audio-control, video")) return;
  waitingForInteraction = false;
  void startMusic();
});

audioPanel.parentElement.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !audioPanel.hidden) {
    audioPanel.hidden = true;
    audioToggle.focus();
  }
});

audio.addEventListener("playing", () => {
  videos.forEach((video) => video.pause());
  updateAudioToggle();
});

for (const event of ["play", "pause", "ended", "error"]) {
  audio.addEventListener(event, updateAudioToggle);
}
audioToggle.hidden = false;

function filterCatalog(activeButton) {
  const filter = activeButton.dataset.filter;
  let visibleCount = 0;

  for (const card of cards) {
    const visible = filter === "tutti" || card.dataset.media === filter;
    card.hidden = !visible;
    if (visible) {
      visibleCount++;
    } else {
      card.querySelector("video")?.pause();
    }
  }

  for (const button of filterButtons) {
    button.setAttribute("aria-pressed", String(button === activeButton));
  }
  catalogStatus.textContent = visibleCount === 1
    ? "1 scheda visibile."
    : `${visibleCount} schede visibili.`;
}

for (const button of filterButtons) {
  button.addEventListener("click", () => filterCatalog(button));
}
filters.hidden = false;

for (const video of videos) {
  const errorMessage = video.parentElement.querySelector(".video-error");
  video.addEventListener("play", () => {
    waitingForInteraction = false;
    audio.pause();
    updateAudioToggle();
    videos.filter((otherVideo) => otherVideo !== video).forEach((otherVideo) => otherVideo.pause());
  });
  video.addEventListener("error", () => {
    errorMessage.hidden = false;
  });
  video.addEventListener("playing", () => {
    errorMessage.hidden = true;
  });
}

void startMusic(true);
