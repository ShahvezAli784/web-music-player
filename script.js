// grabbing stuff from html
let audio = document.getElementById("audio");
let fileInput = document.getElementById("audioFile");
let songName = document.getElementById("songName");
let playlist = document.getElementById("playlist");
let volumeSlider = document.getElementById("volume");

let seekSlider = document.getElementById("seekSlider");
let currentTimeEl = document.getElementById("currentTime");
let durationEl = document.getElementById("duration");
let visualizer = document.getElementById("visualizer");

// all btns
let playBtn = document.getElementById("playBtn");
let pauseBtn = document.getElementById("pauseBtn");
let stopBtn = document.getElementById("stopBtn");
let nextBtn = document.getElementById("nextBtn");
let prevBtn = document.getElementById("prevBtn");
let repeatBtn = document.getElementById("repeatBtn");
let shuffleBtn = document.getElementById("shuffleBtn");

let songs = [];
let index = 0;
let repeat = false;
let shuffle = false;

// stuff for visualizer
let audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let analyser = audioCtx.createAnalyser();
let source;
let started = false;

// when user selects songs
fileInput.addEventListener("change", function () {
    songs = Array.from(this.files);

    if (songs.length > 0) {
        index = 0;
        loadSong();
    }

    showPlaylist();
});

playBtn.addEventListener("click", playSong);
pauseBtn.addEventListener("click", pauseSong);
stopBtn.addEventListener("click", stopSong);
nextBtn.addEventListener("click", nextSong);
prevBtn.addEventListener("click", prevSong);

repeatBtn.addEventListener("click", function () {
    repeat = !repeat;
    repeatBtn.innerText = repeat ? "Repeat On" : "Repeat Off";
});

shuffleBtn.addEventListener("click", function () {
    shuffle = !shuffle;
    shuffleBtn.innerText = shuffle ? "Shuffle On" : "Shuffle Off";
});

function loadSong() {
    audio.src = URL.createObjectURL(songs[index]);
    songName.innerText = "Playing: " + songs[index].name;
    highlightSong();
}

// play 
function playSong() {
    if (audioCtx.state === "suspended") {
        audioCtx.resume();
    }
    audio.play();
}

// pause 
function pauseSong() {
    audio.pause();
}

// stop 
function stopSong() {
    audio.pause();
    audio.currentTime = 0;
}

// next song 
function nextSong() {
    if (shuffle) {
        index = Math.floor(Math.random() * songs.length);
    } else {
        index++;
        if (index >= songs.length) {
            index = repeat ? 0 : songs.length - 1;
        }
    }
    loadSong();
    playSong();
}

// previous song 
function prevSong() {
    if (shuffle) {
        index = Math.floor(Math.random() * songs.length);
    } else {
        index--;
        if (index < 0) {
            index = repeat ? songs.length - 1 : 0;
        }
    }
    loadSong();
    playSong();
}

// volume 
volumeSlider.addEventListener("input", function () {
    audio.volume = this.value;
});

// convert seconds to mm:ss
function formatTime(t) {
    let m = Math.floor(t / 60);
    let s = Math.floor(t % 60);
    return m + ":" + (s < 10 ? "0" + s : s);
}

// update seek bar
audio.addEventListener("timeupdate", function () {
    if (!audio.duration) return;

    seekSlider.value = (audio.currentTime / audio.duration) * 100;
    currentTimeEl.innerText = formatTime(audio.currentTime);
    durationEl.innerText = formatTime(audio.duration);
});

// manual seek
seekSlider.addEventListener("input", function () {
    if (audio.duration) {
        audio.currentTime = (this.value / 100) * audio.duration;
    }
});

// auto next 
audio.addEventListener("ended", nextSong);

// showing playlist
function showPlaylist() {
    playlist.innerHTML = "";

    songs.forEach(function (song, i) {
        let li = document.createElement("li");
        li.innerText = song.name;

        li.addEventListener("click", function () {
            index = i;
            loadSong();
            playSong();
        });

        playlist.appendChild(li);
    });

    highlightSong();
}

// highlighting current song
function highlightSong() {
    let items = playlist.querySelectorAll("li");
    items.forEach(li => li.classList.remove("active"));
    if (items[index]) items[index].classList.add("active");
}

// visualizer bars
let bars = [];
for (let i = 0; i < 40; i++) {
    let bar = document.createElement("div");
    bar.className = "bar";
    visualizer.appendChild(bar);
    bars.push(bar);
}

// start visualizer when song plays
audio.addEventListener("play", function () {
    if (!source) {
        source = audioCtx.createMediaElementSource(audio);
        source.connect(analyser);
        analyser.connect(audioCtx.destination);
    }

    if (!started) {
        started = true;
        animate();
    }
});

// visualizer animation
function animate() {
    requestAnimationFrame(animate);
    let data = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(data);

    bars.forEach(function (bar, i) {
        bar.style.height = (data[i] || 0) / 2 + "px";
    });
}
