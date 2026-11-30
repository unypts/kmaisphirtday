
/* =====================================================================
   BIRTHDAY WEBSITE — FINAL SCRIPT
   All images and music are stored in the ROOT directory.
   No assets folder required.
   ===================================================================== */

const CONFIG = {

  page1: {
    title: "HABBY BHIRTDAY KAMILOCHKA",
    button: "Open the gift"
  },

  page2: {
    title: "Tvoy vibe songs",
    subtitle: "choose a tape",
    nextButton: "Next ✦"
  },

  songs: [
    {
      file: "song1.mp3",
      title: "track10",
      artist: "Charli XCX",
      color: "pink"
    },
    {
      file: "song2.mp3",
      title: "Cigarette Smoke",
      artist: "Olivia Rodrigo",
      color: "lilac"
    },
    {
      file: "song3.mp3",
      title: "Take Me Home 4Christmas",
      artist: "Olivia Rodrigo",
      color: "wine"
    }
  ],

  backgrounds: {
    page1: "background1",
    page3: "background2"
  },

  pics: [
    { file: "pic1", caption: "" },
    { file: "pic2", caption: "" },
    { file: "pic3", caption: "" }
  ],

  letter: {
    to: "Dear Kamilochka,",

    paragraphs: [
      "Happy birthday! qez amenalav banery kami jan, chtob vsyo bilo xorosho asf, du shat unique u lavn es u shat lav mard es",

      "Misht senc lavy lines u hasnes qo bolor eeazanqnerin u cnakutyunnerin, qez lavaguynn em cankanum coz u arjani es",

      "Tox esor lini qo lavaguyn oreric meky, qez lavaguyny, CNUDD SHNORHAVORORO POPCORN UNICORN"
    ],

    signature: "with love, ✦"
  }
};


/* ======================= ENGINE ======================= */

(() => {
  "use strict";

  const $ = selector => document.querySelector(selector);

  const esc = value =>
    String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char]));

  const EXTENSIONS = [
    "jpg", "jpeg", "png", "webp",
    "JPG", "JPEG", "PNG", "WEBP"
  ];


  /* ---------- IMAGE LOADER ---------- */

  // Searches directly in the root directory.

  function findImage(filename, callback) {
    let index = 0;

    function tryNext() {
      if (index >= EXTENSIONS.length) {
        callback(null);
        return;
      }

      const url = filename + "." + EXTENSIONS[index++];

      const img = new Image();

      img.onload = () => callback(url);
      img.onerror = tryNext;

      img.src = url;
    }

    tryNext();
  }


  /* ---------- TEXT ---------- */

  $("#p1Title").textContent = CONFIG.page1.title;
  $("#openGift").textContent = CONFIG.page1.button;

  $("#p2Title").textContent = CONFIG.page2.title;
  $("#p2Sub").textContent = CONFIG.page2.subtitle;
  $("#toPage3").textContent = CONFIG.page2.nextButton;

  $("#letterTo").textContent = CONFIG.letter.to;

  $("#letterBody").innerHTML =
    CONFIG.letter.paragraphs
      .map(paragraph => `<p>${esc(paragraph)}</p>`)
      .join("");

  $("#letterSign").textContent = CONFIG.letter.signature;


  /* ---------- BACKGROUNDS ---------- */

  const backgrounds = [
    ["#page1", CONFIG.backgrounds.page1],
    ["#page3", CONFIG.backgrounds.page3]
  ];

  backgrounds.forEach(([selector, filename]) => {
    findImage(filename, url => {
      if (!url) {
        console.warn("Background not found:", filename);
        return;
      }

      const element = $(selector);

      element.style.backgroundImage = `url("${url}")`;
      element.classList.add("has-bg");
    });
  });


  /* ---------- PICTURES ---------- */

  CONFIG.pics.forEach((picture, index) => {

    const figure = document.createElement("figure");

    figure.className = `pic pic-${index + 1}`;

    figure.innerHTML = `
      <div class="pic-img">
        <span>pic${index + 1}</span>
      </div>

      ${picture.caption
        ? `<figcaption>${esc(picture.caption)}</figcaption>`
        : ""}
    `;

    $("#pics").appendChild(figure);

    findImage(picture.file, url => {

      const imageContainer = figure.querySelector(".pic-img");

      if (!url) {
        console.warn("Picture not found:", picture.file);
        return;
      }

      imageContainer.style.backgroundImage = `url("${url}")`;
      imageContainer.classList.add("filled");

    });

  });


  /* ---------- PAGE NAVIGATION ---------- */

  const pages = [
    $("#page1"),
    $("#page2"),
    $("#page3")
  ];

  function showPage(index) {

    pages.forEach((page, i) => {
      page.classList.toggle("active", i === index);
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

    document.body.dataset.page = index + 1;
  }

  $("#openGift").addEventListener("click", () => {
    showPage(1);
  });

  $("#toPage3").addEventListener("click", () => {
    showPage(2);
  });


  /* ---------- AUDIO PLAYER ---------- */

  const audio = new Audio();

  audio.preload = "metadata";

  let current = -1;

  const player = $("#player");

  const nowPlaying = $("#nowPlaying");
  const progressBar = $("#bar");
  const playPauseButton = $("#ppBtn");


  function updateUI() {

    const playing = !audio.paused && current >= 0;

    player.classList.toggle("playing", playing);

    playPauseButton.textContent = playing ? "❚❚" : "▶";

    document.querySelectorAll(".tape").forEach((tape, index) => {

      tape.classList.toggle("selected", index === current);

      tape.classList.toggle(
        "spin",
        index === current && playing
      );

    });

  }


  function playSong(index) {

    if (!CONFIG.songs.length) return;

    current =
      (index + CONFIG.songs.length) % CONFIG.songs.length;

    const song = CONFIG.songs[current];

    audio.pause();

    audio.src = song.file;
    audio.load();

    nowPlaying.textContent =
      `${song.title} — ${song.artist}`;

    player.hidden = false;

    $("#toPage3").hidden = false;

    progressBar.style.width = "0%";

    audio.play()
      .then(updateUI)
      .catch(error => {

        console.error("Audio playback error:", error);

        nowPlaying.textContent =
          `Unable to play ${song.file}`;

        updateUI();

      });

    updateUI();

  }


  /* Audio events */

  audio.addEventListener("play", updateUI);

  audio.addEventListener("pause", updateUI);

  audio.addEventListener("ended", () => {
    playSong(current + 1);
  });

  audio.addEventListener("error", () => {

    if (current < 0) return;

    nowPlaying.textContent =
      `File not found: ${CONFIG.songs[current].file}`;

    updateUI();

    console.error(
      "Check that the MP3 file exists in the repository root."
    );

  });


  audio.addEventListener("timeupdate", () => {

    const progress = audio.duration
      ? (audio.currentTime / audio.duration) * 100
      : 0;

    progressBar.style.width = `${progress}%`;

  });


  /* Player controls */

  playPauseButton.addEventListener("click", () => {

    if (current < 0) return;

    if (audio.paused) {
      audio.play().catch(console.error);
    } else {
      audio.pause();
    }

  });


  $("#prevBtn").addEventListener("click", () => {

    if (current >= 0) {
      playSong(current - 1);
    }

  });


  $("#nextBtn").addEventListener("click", () => {

    if (current >= 0) {
      playSong(current + 1);
    }

  });


  /* ---------- CASSETTES ---------- */

  CONFIG.songs.forEach((song, index) => {

    const button = document.createElement("button");

    button.className = `tape tape-${song.color}`;

    button.setAttribute(
      "aria-label",
      `Play ${song.title} by ${song.artist}`
    );

    button.innerHTML = `
      <span class="t-top">
        <i class="screw"></i>
        <i class="screw"></i>
      </span>

      <span class="t-label">
        <b>${esc(song.title)}</b>
        <em>${esc(song.artist)}</em>
        <u>side A · ${index + 1}</u>
      </span>

      <span class="t-window">
        <i class="reel"></i>
        <i class="tape-line"></i>
        <i class="reel"></i>
      </span>

      <span class="t-bottom">
        <i></i>
        <i></i>
      </span>
    `;


    button.addEventListener("click", () => {

      if (index === current && !audio.paused) {

        audio.pause();

      } else if (index === current) {

        audio.play().catch(console.error);

      } else {

        playSong(index);

      }

    });

    $("#tapes").appendChild(button);

  });


  /* ---------- INITIAL STATE ---------- */

  document.body.dataset.page = "1";

})();
