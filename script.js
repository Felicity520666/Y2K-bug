const facts = [
  {
    topic: "Why two digits?",
    title: "Memory used to be expensive.",
    text: "Early programmers often stored 1998 as “98.” It saved precious space, but left computers unable to tell whether “00” meant 1900 or 2000.",
  },
  {
    topic: "What could break?",
    title: "Anything that relied on dates.",
    text: "Bank interest, airline bookings, payroll, power monitoring, and medical systems all used date calculations that could behave unpredictably.",
  },
  {
    topic: "Why was it a concern?",
    title: "The technical risk was real.",
    text: "Serious failures were possible in uncorrected systems. Public predictions ranged from small date errors to bigger disruptions in daily services.",
  },
  {
    topic: "What did it cost?",
    title: "An estimated $300–600 billion.",
    text: "Organizations worldwide audited old code, replaced equipment, tested backups, and hired armies of programmers before the deadline.",
  },
  {
    topic: "Did anything fail?",
    title: "Yes, but failures were limited.",
    text: "Some systems displayed wrong dates, rejected cards, or generated errors. Essential services largely continued without major disruption.",
  },
  {
    topic: "Was Y2K overhyped?",
    title: "Its quiet ending was the result.",
    text: "The lack of catastrophe is often credited to years of expensive preparation. Y2K became a classic lesson in preventing a crisis that then looks imaginary.",
  },
];

const broadcastScript = [
  "Welcome to the Y2K Bug Archive, an educational overview of the Year 2000 computer problem.",
  "Near the end of 1999, programmers around the world prepared computer systems for a change in how dates would be read.",
  "For decades, many computers stored a year using only its final two numbers. Nineteen ninety nine became ninety nine. This saved memory when every byte was costly.",
  "But when zero zero arrived, some systems might interpret it as nineteen hundred. A simple shortcut had become a global deadline.",
  "Banks checked interest calculations. Airlines checked reservations. Hospitals, power companies, and governments tested old systems line by line.",
  "The work cost hundreds of billions of dollars. Public concern also grew as people tried to understand how much daily life depended on computers.",
  "When the year changed, there were scattered glitches, but essential systems continued to operate.",
  "Was the Year 2000 bug overhyped? Or did one of history's largest technology repairs work exactly as intended?",
  "Y2K left us with a strange lesson: when prevention succeeds, the disaster can look as though it was never real.",
  "This concludes the Y2K Bug Archive audio overview.",
];

const cardGrid = document.querySelector("#cardGrid");
const cardCounter = document.querySelector("#cardCounter");
const resetCards = document.querySelector("#resetCards");
const playButton = document.querySelector("#playButton");
const audioUpload = document.querySelector("#audioUpload");
const audioPlayer = document.querySelector("#audioPlayer");
const trackTitle = document.querySelector("#trackTitle");
const progress = document.querySelector("#progress");
const progressFill = document.querySelector("#progressFill");
const timeDisplay = document.querySelector("#timeDisplay");
const checkScriptButton = document.querySelector("#checkScriptButton");
const scriptDialog = document.querySelector("#scriptDialog");
const closeScriptButton = document.querySelector("#closeScriptButton");
const scriptLines = document.querySelector("#scriptLines");
const scriptWordCount = document.querySelector("#scriptWordCount");
const scriptReadTime = document.querySelector("#scriptReadTime");
const scriptReviewCount = document.querySelector("#scriptReviewCount");
const resetScriptReview = document.querySelector("#resetScriptReview");
const finishScriptReview = document.querySelector("#finishScriptReview");

let speech;
let speechStart = 0;
let speechElapsed = 0;
let speechTimer;
const demoDuration = 135;

function renderBroadcastScript() {
  const wordCount = broadcastScript.join(" ").trim().split(/\s+/).length;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 130));

  scriptLines.innerHTML = broadcastScript
    .map(
      (line, index) => `
        <li>
          <label>
            <input type="checkbox" data-script-check="${index}" />
            <span class="script-line-number">${String(index + 1).padStart(2, "0")}</span>
            <span>${line}</span>
          </label>
        </li>
      `,
    )
    .join("");

  scriptWordCount.textContent = `${wordCount} words`;
  scriptReadTime.textContent = `${readMinutes} minute read`;
  updateScriptReviewCount();
}

function updateScriptReviewCount() {
  const checked = scriptLines.querySelectorAll("input:checked").length;
  scriptReviewCount.textContent = `${checked} / ${broadcastScript.length} checked`;
  finishScriptReview.textContent =
    checked === broadcastScript.length ? "Review complete" : "Finish review";
}

function renderCards() {
  cardGrid.innerHTML = facts
    .map(
      (fact, index) => `
        <button class="fact-card" type="button" aria-label="Open card ${index + 1}: ${fact.topic}" aria-pressed="false">
          <span class="card-inner">
            <span class="card-face card-front">
              <span class="card-index">File / 0${index + 1}</span>
              <strong class="card-topic">${fact.topic}</strong>
              <span class="card-action"><span>Reveal answer</span><span>↗</span></span>
            </span>
            <span class="card-face card-back">
              <span class="card-index">Archive note / 0${index + 1}</span>
              <strong>${fact.title}</strong>
              <p>${fact.text}</p>
              <span class="card-action"><span>Flip back</span><span>↙</span></span>
            </span>
          </span>
        </button>
      `,
    )
    .join("");

  document.querySelectorAll(".fact-card").forEach((card) => {
    card.addEventListener("click", () => {
      card.classList.toggle("is-open");
      card.setAttribute("aria-pressed", card.classList.contains("is-open"));
      updateCardCount();
    });
  });
}

function updateCardCount() {
  const count = document.querySelectorAll(".fact-card.is-open").length;
  cardCounter.textContent = `${count} of ${facts.length} cards opened`;
}

function formatTime(seconds) {
  const safeSeconds = Math.max(0, Math.floor(seconds || 0));
  return `${String(Math.floor(safeSeconds / 60)).padStart(2, "0")}:${String(safeSeconds % 60).padStart(2, "0")}`;
}

function setProgress(current, duration) {
  const percent = duration ? Math.min(100, (current / duration) * 100) : 0;
  progressFill.style.width = `${percent}%`;
  progress.setAttribute("aria-valuenow", Math.round(percent));
  timeDisplay.textContent = `${formatTime(current)} / ${formatTime(duration)}`;
}

function stopDemo() {
  window.speechSynthesis.cancel();
  clearInterval(speechTimer);
  speech = null;
  speechElapsed = 0;
  playButton.classList.remove("is-playing");
  playButton.setAttribute("aria-label", "Play audio overview");
  setProgress(0, demoDuration);
}

function playDemo() {
  speech = new SpeechSynthesisUtterance(broadcastScript.join(" "));
  speech.rate = 0.93;
  speech.pitch = 0.9;
  speech.onend = stopDemo;
  speech.onerror = stopDemo;
  speechStart = Date.now();
  window.speechSynthesis.speak(speech);
  playButton.classList.add("is-playing");
  playButton.setAttribute("aria-label", "Pause audio overview");

  speechTimer = setInterval(() => {
    speechElapsed = Math.min(demoDuration, (Date.now() - speechStart) / 1000);
    setProgress(speechElapsed, demoDuration);
  }, 250);
}

function togglePlayback() {
  if (audioPlayer.src) {
    if (audioPlayer.paused) audioPlayer.play();
    else audioPlayer.pause();
    return;
  }

  if (speech) stopDemo();
  else playDemo();
}

playButton.addEventListener("click", togglePlayback);

audioUpload.addEventListener("change", () => {
  const file = audioUpload.files[0];
  if (!file) return;
  stopDemo();
  audioPlayer.src = URL.createObjectURL(file);
  trackTitle.textContent = file.name.replace(/\.[^/.]+$/, "");
  audioPlayer.play();
});

audioPlayer.addEventListener("play", () => {
  playButton.classList.add("is-playing");
  playButton.setAttribute("aria-label", "Pause audio overview");
});

audioPlayer.addEventListener("pause", () => {
  playButton.classList.remove("is-playing");
  playButton.setAttribute("aria-label", "Play audio overview");
});

audioPlayer.addEventListener("timeupdate", () => {
  setProgress(audioPlayer.currentTime, audioPlayer.duration);
});

progress.addEventListener("click", (event) => {
  if (!audioPlayer.src || !audioPlayer.duration) return;
  const ratio = (event.clientX - progress.getBoundingClientRect().left) / progress.clientWidth;
  audioPlayer.currentTime = ratio * audioPlayer.duration;
});

resetCards.addEventListener("click", () => {
  document.querySelectorAll(".fact-card").forEach((card) => {
    card.classList.remove("is-open");
    card.setAttribute("aria-pressed", "false");
  });
  updateCardCount();
});

checkScriptButton.addEventListener("click", () => scriptDialog.showModal());
closeScriptButton.addEventListener("click", () => scriptDialog.close());
finishScriptReview.addEventListener("click", () => scriptDialog.close());

scriptDialog.addEventListener("click", (event) => {
  if (event.target === scriptDialog) scriptDialog.close();
});

scriptLines.addEventListener("change", updateScriptReviewCount);

resetScriptReview.addEventListener("click", () => {
  scriptLines.querySelectorAll("input").forEach((checkbox) => {
    checkbox.checked = false;
  });
  updateScriptReviewCount();
});

renderCards();
renderBroadcastScript();
setProgress(0, demoDuration);
