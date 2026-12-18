// LOVE VINYL
// Reproductor musical para Noemí


const audio = document.getElementById("audio");
const playBtn = document.getElementById("playBtn");
const nextBtn = document.getElementById("nextBtn");
const prevBtn = document.getElementById("prevBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const repeatBtn = document.getElementById("repeatBtn");
const progress = document.getElementById("progress");
const currentTimeText = document.getElementById("currentTime");
const durationText = document.getElementById("duration");
const songTitle = document.getElementById("songTitle");
const songArtist = document.getElementById("songArtist");
const songCounter = document.getElementById("songCounter");
const songInfo = document.getElementById("songInfo");
const currentVinyl = document.getElementById("currentVinyl");
const nextVinyl = document.getElementById("nextVinyl");
const currentCover = document.getElementById("currentCover");
const nextCover = document.getElementById("nextCover");
const currentShell = document.getElementById("currentShell");
const nextShell = document.getElementById("nextShell");
const statusText = document.getElementById("statusText");
const playingStatus = document.querySelector(".playing-status");
const welcome = document.getElementById("welcome");
const musicApp = document.getElementById("musicApp");
const enterBtn = document.getElementById("enterBtn");
const modal = document.getElementById("dedicationModal");
const dedicationText = document.getElementById("dedicationText");
const dedicationBtn = document.getElementById("dedicationBtn");
const closeModal = document.getElementById("closeModal");

let currentSong = 0;
let isPlaying = false;
let shuffle = false;
let repeat = false;
let changingSong = false;
let changeToken = 0;
let lastFocusedElement = null;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getNextIndex() {
  return (currentSong + 1) % songs.length;
}

function getPreviousIndex() {
  return (currentSong - 1 + songs.length) % songs.length;
}

function randomIndex() {
  if (songs.length <= 1) {
    return currentSong;
  }

  let index;
  do {
    index = Math.floor(Math.random() * songs.length);
  } while (index === currentSong);

  return index;
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return "0:00";
  }

  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${minutes}:${String(secs).padStart(2, "0")}`;
}

function updateProgress(value) {
  const safeValue = Math.max(0, Math.min(100, value || 0));
  progress.value = safeValue;
  progress.style.setProperty("--progress", `${safeValue}%`);
}

function updatePlaybackUI() {
  playBtn.textContent = isPlaying ? "⏸" : "▶";
  playBtn.setAttribute("aria-label", isPlaying ? "Pausar" : "Reproducir");

  currentVinyl.classList.toggle("playing", isPlaying);
  nextVinyl.classList.toggle("playing", isPlaying);
  playingStatus.classList.toggle("active", isPlaying);
  statusText.textContent = isPlaying
    ? "Reproduciendo para ti ♡"
    : "En pausa ♡";
}

function updateSongInfo() {
  const song = songs[currentSong];

  songTitle.textContent = song.title;
  songArtist.textContent = song.artist;
  songCounter.textContent = `Canción ${currentSong + 1} de ${songs.length}`;

  currentCover.src = song.cover;
  currentCover.alt = `Portada de ${song.title}`;

  const upcoming = songs[getNextIndex()];
  nextCover.src = upcoming.cover;
  nextCover.alt = `Portada de ${upcoming.title}`;

  dedicationText.textContent = song.dedication;
  audio.src = song.src;
  audio.load();

  updateProgress(0);
  currentTimeText.textContent = "0:00";
  durationText.textContent = "0:00";
}

async function playMusic() {
  if (changingSong) return;

  try {
    await audio.play();
    isPlaying = true;
    updatePlaybackUI();
  } catch (error) {
    isPlaying = false;
    updatePlaybackUI();
    statusText.textContent = "No se pudo reproducir el audio";
    console.error("Comprueba que existe el archivo:", songs[currentSong].src, error);
  }
}

function pauseMusic() {
  audio.pause();
  isPlaying = false;
  updatePlaybackUI();
}

function togglePlay() {
  if (changingSong) return;
  if (audio.paused) {
    playMusic();
  } else {
    pauseMusic();
  }
}

async function changeSong(index, direction = "next") {
  if (changingSong || songs.length === 0) return;
  if (!Number.isInteger(index)) return;

  changingSong = true;
  const token = ++changeToken;
  const shouldPlay = isPlaying;

  audio.pause();
  isPlaying = false;
  updatePlaybackUI();

  songInfo.classList.add("changing");
  currentShell.classList.add("leaving");
  nextShell.classList.add("leaving");

  await sleep(650);
  if (token !== changeToken) return;

  currentSong = (index + songs.length) % songs.length;
  updateSongInfo();

  currentShell.classList.remove("leaving");
  nextShell.classList.remove("leaving");
  currentShell.classList.add("entering");
  nextShell.classList.add("entering");

  void currentShell.offsetWidth;
  await sleep(50);

  if (token !== changeToken) return;
  currentShell.classList.remove("entering");
  nextShell.classList.remove("entering");
  songInfo.classList.remove("changing");

  await sleep(550);
  changingSong = false;

  if (shouldPlay) {
    await playMusic();
  } else {
    updatePlaybackUI();
  }
}

function nextSong() {
  if (changingSong) return;
  const nextIndex = shuffle ? randomIndex() : getNextIndex();
  changeSong(nextIndex, "next");
}

function previousSong() {
  if (changingSong) return;

  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }

  changeSong(getPreviousIndex(), "previous");
}

audio.addEventListener("timeupdate", () => {
  if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;

  const percentage = (audio.currentTime / audio.duration) * 100;
  updateProgress(percentage);
  currentTimeText.textContent = formatTime(audio.currentTime);
});

audio.addEventListener("loadedmetadata", () => {
  durationText.textContent = formatTime(audio.duration);
});

progress.addEventListener("input", () => {
  if (!Number.isFinite(audio.duration) || audio.duration <= 0) {
    updateProgress(0);
    return;
  }

  const newTime = (Number(progress.value) / 100) * audio.duration;
  audio.currentTime = newTime;
  updateProgress(Number(progress.value));
});

audio.addEventListener("ended", () => {
  if (changingSong) return;

  if (repeat) {
    audio.currentTime = 0;
    playMusic();
    return;
  }

  isPlaying = true;
  const nextIndex = shuffle ? randomIndex() : getNextIndex();
  changeSong(nextIndex, "next");
});

audio.addEventListener("error", () => {
  if (changingSong) return;

  isPlaying = false;
  updatePlaybackUI();
  statusText.textContent = "Archivo de música no disponible";
});

shuffleBtn.addEventListener("click", () => {
  shuffle = !shuffle;
  shuffleBtn.classList.toggle("selected", shuffle);
  shuffleBtn.setAttribute("aria-pressed", String(shuffle));
});

repeatBtn.addEventListener("click", () => {
  repeat = !repeat;
  repeatBtn.classList.toggle("selected", repeat);
  repeatBtn.setAttribute("aria-pressed", String(repeat));
});

playBtn.addEventListener("click", togglePlay);
nextBtn.addEventListener("click", nextSong);
prevBtn.addEventListener("click", previousSong);

enterBtn.addEventListener("click", async () => {
  welcome.classList.add("hide");
  musicApp.classList.add("visible");
  await playMusic();
});

dedicationBtn.addEventListener("click", () => {
  lastFocusedElement = document.activeElement;
  modal.classList.add("open");
  closeModal.focus();
});

function closeDedication() {
  modal.classList.remove("open");
  if (lastFocusedElement) {
    lastFocusedElement.focus();
  }
}

closeModal.addEventListener("click", closeDedication);

modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    closeDedication();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("open")) {
    closeDedication();
  }

  if (modal.classList.contains("open") && event.key === "Tab") {
    event.preventDefault();
    closeModal.focus();
  }
});

function createStars() {
  const starsContainer = document.getElementById("stars");
  if (!starsContainer) return;

  for (let i = 0; i < 35; i++) {
    const star = document.createElement("span");
    star.classList.add("star");
    star.textContent = "✦";
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 100}%`;
    star.style.fontSize = `${Math.random() * 8 + 5}px`;
    star.style.animationDelay = `${Math.random() * 5}s`;
    starsContainer.appendChild(star);
  }
}

function initializePlayer() {
  createStars();
  if (songs.length > 0) {
    updateSongInfo();
    updatePlaybackUI();
  }
}

initializePlayer();
