console.log("Let's write JavaScript");

// Fetch list of songs from backend
async function getSongs() {
  let a = await fetch("http://127.0.0.1:3000/songs/");
  let response = await a.text();
  let div = document.createElement("div");
  div.innerHTML = response;
  let as = div.getElementsByTagName("a");
  let songs = [];
  for (let index = 0; index < as.length; index++) {
    const element = as[index];
    if (element.href.endsWith(".mp3")) {
      songs.push(element.href.split("%5Csongs%5C")[1]);
    }
  }
  return songs;
}

// Convert seconds into mm:ss format
function formatTime(seconds) {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(Math.floor(seconds % 60)).padStart(2, "0");
  return `${m}:${s}`;
}

let currentAudio = null;
// Play a selected track

const playMusic = (track) => {
  if (currentAudio) {
    currentAudio.pause(); // stop any previous song
  }
  currentAudio = new Audio(track);
  currentAudio.play();
  play.src = "pause.svg";

  document.querySelector(".songinfo").innerHTML = decodeURIComponent(
    track.split("/").pop().replace(".mp3", "")
  );
  document.querySelector(".songtime").innerHTML = "00:00/00:00";

  // time + duration + circle movement
  currentAudio.addEventListener("timeupdate", () => {
    const current = Math.floor(currentAudio.currentTime);
    const duration = Math.floor(currentAudio.duration) || 0;

    document.querySelector(".songtime").innerHTML = `${formatTime(
      current
    )} / ${formatTime(duration)}`;

    if (duration > 0) {
      const progress = (current / duration) * 100;
      document.querySelector(".circle").style.left = progress + "%";
    }
  });
};

async function main() {
  let songs = await getSongs();
  console.log(songs);

  let songUL = document
    .querySelector(".songlist")
    .getElementsByTagName("ul")[0];
  songUL.innerHTML = "";

  for (const song of songs) {
    const songName = song
      .replaceAll("%20", " ")
      .replace(".mp3", "")
      .split("-")[1]
      ?.trim();
    const songAuthor = song.replaceAll("%20", " ").split("-")[0]?.trim();
    const songUrl = `http://127.0.0.1:3000/songs/${song}`;

    const li = document.createElement("li");
    li.innerHTML = `
      <img class="invert" src="music.svg" alt="">
      <div class="info">
        <div class="songname">${songName}</div>
        <div class="songauthor">${songAuthor}</div>
      </div>
      <div class="playnow">
        <span>Play Now </span>
        <img class="invert" src="img/play.svg" alt="">
      </div>
    `;
    li.setAttribute("data-song-url", songUrl);
    songUL.appendChild(li);
  }

  // Default load first song
  if (songs.length > 0) {
    const firstSongUrl = `http://127.0.0.1:3000/songs/${songs[0]}`;
    currentAudio = new Audio(firstSongUrl);
    document.querySelector(".songinfo").innerHTML = songs[0]
      .replaceAll("%20", " ")
      .split("/songs/")[0];
    document.querySelector(".songtime").innerHTML = "00:00/00:00";
  }

  // Song click event
  Array.from(songUL.getElementsByTagName("li")).forEach((li) => {
    li.addEventListener("click", () => {
      const url = li.getAttribute("data-song-url");
      playMusic(url);
    });
  });

  // Play / Pause toggle
  play.addEventListener("click", () => {
    if (!currentAudio) return;
    if (currentAudio.paused) {
      currentAudio.play();
      play.src = "img/pause.svg";
    } else {
      currentAudio.pause();
      play.src = "img/play.svg";
    }
  });

  // previous button
  previous.addEventListener("click", () => {
    let index = songs.indexOf(currentAudio.src.split("/").slice(-1)[0]);
    if (index - 1 >= 0) {
      playMusic(`http://127.0.0.1:3000/songs/${songs[index - 1]}`);
    }
  });

  // next button
  next.addEventListener("click", () => {
    let index = songs.indexOf(currentAudio.src.split("/").slice(-1)[0]);
    if (index + 1 < songs.length) {
      playMusic(`http://127.0.0.1:3000/songs/${songs[index + 1]}`);
    }
  });

  // seekbar
  document.querySelector(".seekbar").addEventListener("click", (e) => {
    if (!currentAudio || !currentAudio.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    currentAudio.currentTime = percent * currentAudio.duration;
    document.querySelector(".circle").style.left = percent * 100 + "%";
  });

  // hamburger menu
  document.querySelector(".hamburger").addEventListener("click", () => {
    document.querySelector(".left").style.left = "0";
  });
  document.querySelector(".close").addEventListener("click", () => {
    document.querySelector(".left").style.left = "-120%";
  });

  // volume control
  document.querySelector(".range input").addEventListener("input", (e) => {
    if (currentAudio) {
      currentAudio.volume = parseInt(e.target.value) / 100;
    }
  });
}

main();
