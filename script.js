/* =====================================================================
   SIMPLE BIRTHDAY SITE — script.js
   Everything you might want to change is in the CUSTOMIZATION AREA.
   Keep the "quotes" and the commas.
   ===================================================================== */

/* ★★★ CUSTOMIZATION AREA ★★★ */
const CONFIG = {

  /* PAGE 1 */
  page1: {
    title: "HABBY BHIRTDAY KAMILOCHKA",   // the big text (spelled exactly as you wrote it)
    button: "Open the gift"
  },

  /* PAGE 2 — cassettes */
  page2: {
    title: "Tvoy vibe songs",
    subtitle: "choose a tape",
    nextButton: "Next ✦"        // appears after she picks a song
  },

  /* THE 3 SONGS. Put the mp3 files in the assets folder with these file names. */
  songs: [
    { file: "assets/song1.mp3", title: "track10",                    artist: "Charli XCX",     color: "pink"  },
    { file: "assets/song2.mp3", title: "Cigarette Smoke",            artist: "Olivia Rodrigo", color: "lilac" },
    { file: "assets/song3.mp3", title: "Take Me Home 4Christmas",    artist: "Olivia Rodrigo", color: "wine"  }
  ],

  /* IMAGES — write the name WITHOUT the extension. The site finds .jpg / .jpeg / .png / .webp by itself. */
  backgrounds: {
    page1: "assets/background1",
    page3: "assets/background2"
  },

  /* PAGE 3 — three little pictures (names without extension) + optional tiny captions */
  pics: [
    { file: "assets/pic1", caption: "" },
    { file: "assets/pic2", caption: "" },
    { file: "assets/pic3", caption: "" }
  ],

  /* PAGE 3 — the letter. One line = one paragraph. */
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


/* ======================= ENGINE (no need to edit) ======================= */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const EXTS = ["jpg", "jpeg", "png", "webp", "JPG", "PNG"];

  /* find the first existing file: base + each extension */
  function findImage(base, done) {
    let i = 0;
    (function next() {
      if (i >= EXTS.length) return done(null);
      const url = base + "." + EXTS[i++];
      const img = new Image();
      img.onload = () => done(url);
      img.onerror = next;
      img.src = url;
    })();
  }

  /* ---------- text ---------- */
  $("#p1Title").textContent = CONFIG.page1.title;
  $("#openGift").textContent = CONFIG.page1.button;
  $("#p2Title").textContent = CONFIG.page2.title;
  $("#p2Sub").textContent = CONFIG.page2.subtitle;
  $("#toPage3").textContent = CONFIG.page2.nextButton;
  $("#letterTo").textContent = CONFIG.letter.to;
  $("#letterBody").innerHTML = CONFIG.letter.paragraphs.map((p) => "<p>" + esc(p) + "</p>").join("");
  $("#letterSign").textContent = CONFIG.letter.signature;

  /* ---------- backgrounds (if a file is missing, a soft colour shows instead) ---------- */
  [["#page1", CONFIG.backgrounds.page1], ["#page3", CONFIG.backgrounds.page3]].forEach(([sel, base]) =>
    findImage(base, (url) => { if (url) { const el = $(sel); el.style.backgroundImage = "url('" + url + "')"; el.classList.add("has-bg"); } }));

  /* ---------- pictures ---------- */
  CONFIG.pics.forEach((p, i) => {
    const f = document.createElement("figure");
    f.className = "pic pic-" + (i + 1);
    f.innerHTML = '<div class="pic-img"><span>pic' + (i + 1) + "</span></div>" + (p.caption ? "<figcaption>" + esc(p.caption) + "</figcaption>" : "");
    $("#pics").appendChild(f);
    findImage(p.file, (url) => { if (url) { const d = f.querySelector(".pic-img"); d.style.backgroundImage = "url('" + url + "')"; d.classList.add("filled"); } });
  });

  /* ---------- pages ---------- */
  const pages = ["#page1", "#page2", "#page3"].map((s) => $(s));
  function show(n) {
    pages.forEach((p, i) => p.classList.toggle("active", i === n));
    window.scrollTo(0, 0);
    document.body.dataset.page = n + 1;
  }
  $("#openGift").addEventListener("click", () => show(1));
  $("#toPage3").addEventListener("click", () => show(2));

  /* ---------- audio ---------- */
  const audio = new Audio();
  audio.preload = "auto";
  let current = -1;
  const player = $("#player");

  function updateUI() {
    const playing = !audio.paused && current >= 0;
    player.classList.toggle("playing", playing);
    $("#ppBtn").textContent = playing ? "❚❚" : "▶";
    document.querySelectorAll(".tape").forEach((t, i) => {
      t.classList.toggle("selected", i === current);
      t.classList.toggle("spin", i === current && playing);
    });
  }
  function play(i) {
    current = (i + CONFIG.songs.length) % CONFIG.songs.length;
    const s = CONFIG.songs[current];
    audio.src = s.file;
    $("#nowPlaying").textContent = s.title + " — " + s.artist;
    player.hidden = false;
    $("#toPage3").hidden = false;
    audio.play().catch(() => { $("#nowPlaying").textContent = "add " + s.file.split("/").pop() + " to the assets folder"; });
    updateUI();
  }
  audio.addEventListener("play", updateUI);
  audio.addEventListener("pause", updateUI);
  audio.addEventListener("ended", () => play(current + 1));
  audio.addEventListener("error", () => { $("#nowPlaying").textContent = "add " + CONFIG.songs[current].file.split("/").pop() + " to the assets folder"; updateUI(); });
  audio.addEventListener("timeupdate", () => { $("#bar").style.width = (audio.duration ? (audio.currentTime / audio.duration) * 100 : 0) + "%"; });
  $("#ppBtn").addEventListener("click", () => { if (audio.paused) audio.play().catch(() => {}); else audio.pause(); });
  $("#prevBtn").addEventListener("click", () => play(current - 1));
  $("#nextBtn").addEventListener("click", () => play(current + 1));

  /* ---------- cassettes ---------- */
  CONFIG.songs.forEach((s, i) => {
    const b = document.createElement("button");
    b.className = "tape tape-" + s.color;
    b.setAttribute("aria-label", "Play " + s.title + " by " + s.artist);
    b.innerHTML =
      '<span class="t-top"><i class="screw"></i><i class="screw"></i></span>' +
      '<span class="t-label"><b>' + esc(s.title) + "</b><em>" + esc(s.artist) + "</em><u>side A · " + (i + 1) + "</u></span>" +
      '<span class="t-window"><i class="reel"></i><i class="tape-line"></i><i class="reel"></i></span>' +
      '<span class="t-bottom"><i></i><i></i></span>';
    b.addEventListener("click", () => { if (i === current && !audio.paused) audio.pause(); else if (i === current) audio.play(); else play(i); });
    $("#tapes").appendChild(b);
  });
})();
