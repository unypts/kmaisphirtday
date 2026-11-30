
/* =====================================================================
   SIMPLE BIRTHDAY SITE — script.js
   Everything you want to customize is in the CONFIG section.
   ===================================================================== */

/* ★★★ CUSTOMIZATION AREA ★★★ */

const CONFIG = {

  /* PAGE 1 */
  page1: {
    title: "HABBY BHIRTDAY KAMILOCHKA",
    button: "Open the gift"
  },

  /* PAGE 2 — CASSETTES */
  page2: {
    title: "Tvoy vibe songs",
    subtitle: "choose a tape",
    nextButton: "Next ✦"
  },

  /* SONGS — ALL FILES ARE IN THE MAIN GITHUB FOLDER */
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

  /* BACKGROUNDS — filenames without extensions */
  backgrounds: {
    page1: "background1",
    page3: "background2"
  },

  /* PICTURES — filenames without extensions */
  pics: [
    { file: "pic1", caption: "" },
    { file: "pic2", caption: "" },
    { file: "pic3", caption: "" }
  ],

  /* LETTER */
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

/* ★★★ END OF CUSTOMIZATION AREA ★★★ */


/* ======================= WEBSITE ENGINE ======================= */

(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);

  const esc = (str) => String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));

  /* Supported image extensions */
  const EXTS = [
    "jpg", "jpeg", "png", "webp",
    "JPG", "JPEG", "PNG", "WEBP"
  ];


  /* ================= IMAGE LOADER ================= */

  /* All images are in the SAME folder as index.html */

  function findImage(base, done) {

    let i = 0;

    function next() {

      if (i >= EXTS.length) {
        console.warn("Image not found:", base);
        done(null);
        return;
      }

      const url = base + "." + EXTS[i++];

      const img = new Image();

      img.onload = () => done(url);

      img.onerror = next;

      img.src = url;
    }

    next();
  }


  /* ================= TEXT CONTENT ================= */

  $("#p1Title").textContent = CONFIG.page1.title;

  $("#openGift").textContent = CONFIG.page1.button;

  $("#p2Title").textContent = CONFIG.page2.title;

  $("#p2Sub").textContent = CONFIG.page2.subtitle;

  $("#toPage3").textContent = CONFIG.page2.nextButton;

  $("#letterTo").textContent = CONFIG.letter.to;

  $("#letterBody").innerHTML = CONFIG.letter.paragraphs
    .map((p) => "<p>" + esc(p) + "</p>")
    .join("");

  $("#letterSign").textContent = CONFIG.letter.signature;


  /* ================= BACKGROUNDS ================= */

  [
    ["#page1", CONFIG.backgrounds.page1],
    ["#page3", CONFIG.backgrounds.page3]
  ].forEach(([selector, base]) => {

    findImage(base, (url) => {

      if (!url) return;

      const element = $(selector);

      element.style.backgroundImage = `url("${url}")`;

      element.classList.add("has-bg");

    });

  });


  /* ================= PICTURES ================= */

  CONFIG.pics.forEach((picture, index) => {

    const figure = document.createElement("figure");

    figure.className = "pic pic-" + (index + 1);

    figure.innerHTML =
      '<div class="pic-img"><span>pic' +
      (index + 1) +
      "</span></div>" +
      (picture.caption
        ? "<figcaption>" + esc(picture.caption) + "</figcaption>"
        : "");

    $("#pics").appendChild(figure);

    findImage(picture.file, (url) => {

      if (!url) return;

      const image = figure.querySelector(".pic-img");

      image.style.backgroundImage = `url("${url}")`;

      image.classList.add("filled");

    });

  });


  /* ================= PAGE NAVIGATION ================= */

  const pages = [
    "#page1",
    "#page2",
    "#page3"
  ].map((selector) => $(selector));


  function showPage(number) {

    pages.forEach((page, index) => {

      page.classList.toggle("active", index === number);

    });

    window.scrollTo(0, 0);

    document.body.dataset.page = number + 1;

  }


  $("#openGift").addEventListener("click", () => showPage(1));

  $("#toPage3").addEventListener("click", () => showPage(2));


  /* ================= AUDIO PLAYER ================= */

  const audio = new Audio();

  audio.preload = "auto";

  let current = -1;

  const player = $("#player");


  function updateUI() {

    const playing = !audio.paused && current >= 0;

    player.classList.toggle("playing", playing);

    $("#ppBtn").textContent = playing ? "❚❚" : "▶";

    document.querySelectorAll(".tape").forEach((tape, index) => {

      tape.classList.toggle("selected", index === current);

      tape.classList.toggle(
        "spin",
        index === current && playing
      );

    });

  }


  /* PLAY SONG */

  function play(index) {

    current = (index + CONFIG.songs.length) % CONFIG.songs.length;

    const song = CONFIG.songs[current];

    audio.src = song.file;

    $("#nowPlaying").textContent =
      song.title + " — " + song.artist;

    player.hidden = false;

    $("#toPage3").hidden = false;

    audio.play().catch((error) => {

      console.error("Audio playback failed:", error);

      $("#nowPlaying").textContent =
        "Unable to play: " + song.file;

    });

    updateUI();

  }


  /* AUDIO EVENTS */

  audio.addEventListener("play", updateUI);

  audio.addEventListener("pause", updateUI);

  audio.addEventListener("ended", () => {

    play(current + 1);

  });


  audio.addEventListener("error", () => {

    if (current >= 0) {

      $("#nowPlaying").textContent =
        "Song unavailable: " + CONFIG.songs[current].file;

    }

    updateUI();

  });


  audio.addEventListener("timeupdate", () => {

    $("#bar").style.width =
      (audio.duration
        ? (audio.currentTime / audio.duration) * 100
        : 0) + "%";

  });


  /* PLAYER BUTTONS */

  $("#ppBtn").addEventListener("click", () => {

    if (audio.paused) {

      if (current === -1) {
        play(0);
      } else {
        audio.play().catch(() => {});
      }

    } else {

      audio.pause();

    }

  });


  $("#prevBtn").addEventListener("click", () => {

    play(current <= 0 ? CONFIG.songs.length - 1 : current - 1);

  });


  $("#nextBtn").addEventListener("click", () => {

    play(current + 1);

  });


  /* ================= CASSETTES ================= */

  CONFIG.songs.forEach((song, index) => {

    const button = document.createElement("button");

    button.className = "tape tape-" + song.color;

    button.setAttribute(
      "aria-label",
      "Play " + song.title + " by " + song.artist
    );

    button.innerHTML =

      '<span class="t-top">' +
        '<i class="screw"></i>' +
        '<i class="screw"></i>' +
      '</span>' +

      '<span class="t-label">' +
        '<b>' + esc(song.title) + '</b>' +
        '<em>' + esc(song.artist) + '</em>' +
        '<u>side A · ' + (index + 1) + '</u>' +
      '</span>' +

      '<span class="t-window">' +
        '<i class="reel"></i>' +
        '<i class="tape-line"></i>' +
        '<i class="reel"></i>' +
      '</span>' +

      '<span class="t-bottom">' +
        '<i></i>' +
        '<i></i>' +
      '</span>';


    button.addEventListener("click", () => {

      if (index === current && !audio.paused) {

        audio.pause();

      } else if (index === current) {

        audio.play().catch(() => {});

      } else {

        play(index);

      }

    });

    $("#tapes").appendChild(button);

  });


})();
