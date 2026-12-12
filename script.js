/* ============================================================
   PLAYLIST
   Apne gaane yahan add/change karo.
   Local file ke liye: src: "songs/mysong.mp3"
   (index.html ke saath "songs" folder bana kar mp3 rakh do)
   ============================================================ */
const songs = [
  { title: "Dreamy Night",   artist: "SoundHelix", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { title: "Golden Hour",    artist: "SoundHelix", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { title: "Midnight Drive", artist: "SoundHelix", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
  { title: "Lost in Waves",  artist: "SoundHelix", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3" },
  { title: "Slow Sunrise",   artist: "SoundHelix", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3" }
];

/* ---------- Elements ---------- */
const player     = document.getElementById("player");
const audio      = new Audio();
const titleEl    = document.getElementById("title");
const artistEl   = document.getElementById("artist");
const progress   = document.getElementById("progress");
const curTimeEl  = document.getElementById("currentTime");
const durTimeEl  = document.getElementById("duration");
const playBtn    = document.getElementById("playBtn");
const prevBtn    = document.getElementById("prev");
const nextBtn    = document.getElementById("next");
const volume     = document.getElementById("volume");
const muteBtn    = document.getElementById("muteBtn");
const volIcon    = document.getElementById("volIcon");
const autoToggle = document.getElementById("autoplayToggle");
const playlistEl = document.getElementById("playlist");

let index = 0;
let autoplay = true;
let lastVolume = 0.7;

audio.preload = "metadata";
audio.volume = 0.7;

/* ---------- Helpers ---------- */
function formatTime(sec){
  if (isNaN(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, "0");
  return m + ":" + s;
}
function setFill(input){
  const pct = ((input.value - input.min) / (input.max - input.min)) * 100;
  input.style.setProperty("--fill", pct + "%");
}

/* ---------- Build playlist ---------- */
songs.forEach((song, i) => {
  const li = document.createElement("li");
  li.innerHTML = `
    <span class="num">${i + 1}</span>
    <div class="info"><b>${song.title}</b><small>${song.artist}</small></div>
    <span class="dur">--:--</span>`;
  li.addEventListener("click", () => { loadSong(i); playSong(); });
  playlistEl.appendChild(li);

  // song ki duration pehle se load karo
  const temp = new Audio();
  temp.preload = "metadata";
  temp.src = song.src;
  temp.addEventListener("loadedmetadata", () => {
    li.querySelector(".dur").textContent = formatTime(temp.duration);
  });
});

/* ---------- Load / Play / Pause ---------- */
function loadSong(i){
  index = i;
  const song = songs[i];
  audio.src = song.src;
  titleEl.textContent  = song.title;
  artistEl.textContent = song.artist;
  progress.value = 0;
  setFill(progress);
  curTimeEl.textContent = "0:00";
  durTimeEl.textContent = "0:00";
  [...playlistEl.children].forEach((li, n) => li.classList.toggle("active", n === i));
}
function playSong(){ audio.play().catch(() => {}); }
function pauseSong(){ audio.pause(); }

function nextSong(){
  loadSong((index + 1) % songs.length);
  playSong();
}
function prevSong(){
  // 3 second se zyada chal chuka ho to usi gaane ko dobara shuru karo
  if (audio.currentTime > 3){ audio.currentTime = 0; return; }
  loadSong((index - 1 + songs.length) % songs.length);
  playSong();
}

/* ---------- Button events ---------- */
playBtn.addEventListener("click", () => audio.paused ? playSong() : pauseSong());
nextBtn.addEventListener("click", nextSong);
prevBtn.addEventListener("click", prevSong);

/* Record + tonearm animation audio ke state se chalta hai */
audio.addEventListener("play",  () => player.classList.add("playing"));
audio.addEventListener("pause", () => player.classList.remove("playing"));

/* ---------- Progress bar ---------- */
audio.addEventListener("loadedmetadata", () => {
  durTimeEl.textContent = formatTime(audio.duration);
});
audio.addEventListener("timeupdate", () => {
  if (!audio.duration) return;
  progress.value = (audio.currentTime / audio.duration) * 100;
  curTimeEl.textContent = formatTime(audio.currentTime);
  setFill(progress);
});
progress.addEventListener("input", () => {
  if (!audio.duration) return;
  audio.currentTime = (progress.value / 100) * audio.duration;
  setFill(progress);
});

/* ---------- Volume ---------- */
const volOn  = '<path d="M3 9v6h4l5 5V4L7 9zM16.5 12a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z"/>';
const volOff = '<path d="M3 9v6h4l5 5V4L7 9zM16 9.5l5 5m0-5-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';

function updateVolIcon(){
  volIcon.innerHTML = audio.volume === 0 ? volOff : volOn;
}
volume.addEventListener("input", () => {
  audio.volume = volume.value / 100;
  if (audio.volume > 0) lastVolume = audio.volume;
  setFill(volume);
  updateVolIcon();
});
muteBtn.addEventListener("click", () => {
  if (audio.volume > 0){
    lastVolume = audio.volume;
    audio.volume = 0;
    volume.value = 0;
  } else {
    audio.volume = lastVolume;
    volume.value = lastVolume * 100;
  }
  setFill(volume);
  updateVolIcon();
});

/* ---------- Autoplay (bonus) ---------- */
autoToggle.addEventListener("click", () => {
  autoplay = !autoplay;
  autoToggle.classList.toggle("on", autoplay);
});
audio.addEventListener("ended", () => {
  if (autoplay){
    nextSong();
  } else {
    audio.currentTime = 0;
    progress.value = 0;
    setFill(progress);
  }
});

/* ---------- Start ---------- */
setFill(volume);
loadSong(0);