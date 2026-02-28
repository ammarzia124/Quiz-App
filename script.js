const QUIZ_DATABASE = {
  Tech: [
    {
      question: "What does 'CPU' stand for?",
      options: [
        "Central Processing Unit",
        "Computer Personal Unit",
        "Central Program Utility",
        "Core Performance Unit",
      ],
      correct: "Central Processing Unit",
    },
    {
      question: "Which company developed JavaScript?",
      options: ["Microsoft", "Netscape", "Google", "Apple"],
      correct: "Netscape",
    },
    {
      question: "What year was the first iPhone released?",
      options: ["2005", "2007", "2008", "2010"],
      correct: "2007",
    },
    {
      question: "Which language runs in a web browser?",
      options: ["Python", "Java", "JavaScript", "C++"],
      correct: "JavaScript",
    },
    {
      question: "What does 'HTTP' stand for?",
      options: [
        "HyperText Transfer Protocol",
        "High Tech Transfer Process",
        "Hyperlink Transmission Text",
        "Home Tool Transfer Protocol",
      ],
      correct: "HyperText Transfer Protocol",
    },
  ],
  Science: [
    {
      question: "What planet is closest to the sun?",
      options: ["Venus", "Mercury", "Earth", "Mars"],
      correct: "Mercury",
    },
    {
      question: "H2O is the chemical formula for ...",
      options: ["Salt", "Water", "Oxygen", "Hydrogen Peroxide"],
      correct: "Water",
    },
    {
      question: "What is the hardest natural substance?",
      options: ["Gold", "Iron", "Diamond", "Platinum"],
      correct: "Diamond",
    },
    {
      question: "Which gas do plants absorb from the atmosphere?",
      options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"],
      correct: "Carbon Dioxide",
    },
    {
      question: "What is the speed of light approx? (km/s)",
      options: ["300,000", "150,000", "1 million", "3 million"],
      correct: "300,000",
    },
  ],
  History: [
    {
      question: "Who was the first US president?",
      options: ["Adams", "Jefferson", "Washington", "Lincoln"],
      correct: "Washington",
    },
    {
      question: "In which year did WW2 end?",
      options: ["1944", "1945", "1946", "1947"],
      correct: "1945",
    },
    {
      question: "Ancient pyramids are located in?",
      options: ["Rome", "Egypt", "Sudan", "Mexico"],
      correct: "Egypt",
    },
    {
      question: "Who discovered America in 1492?",
      options: ["Columbus", "Magellan", "Vespucci", "Cook"],
      correct: "Columbus",
    },
    {
      question: "The French Revolution started in?",
      options: ["1789", "1776", "1804", "1689"],
      correct: "1789",
    },
  ],
};

const QuizState = {
  activeCategory: null,
  questions: [],
  currentIndex: 0,
  score: 0,
  userAnswers: [],
  selectedOption: null,
  timeLeft: 15,
  timerInterval: null,
  questionStartTime: null,
  answerTimes: [],
};

const categoryScreen = document.getElementById("category-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");
const categoryGrid = document.getElementById("category-grid");
const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");
const nextBtn = document.getElementById("next-btn");
const quitBtn = document.getElementById("quit-btn");
const questionCounter = document
  .getElementById("question-counter")
  .querySelector("span");
const timerDisplaySpan = document
  .getElementById("timer-display")
  .querySelector("span");
const scoreBadgeSpan = document
  .getElementById("score-badge")
  .querySelector("span");
const progressFill = document.getElementById("progress-fill");
const finalScore = document.getElementById("final-score");
const finalPercentage = document.getElementById("final-percentage");
const highscoreDisplay = document.getElementById("highscore-display");
const restartBtn = document.getElementById("restart-btn");
const shareBtn = document.getElementById("share-btn");
const highScoreMini = document.getElementById("high-score-mini");
const correctCountSpan = document.getElementById("correct-count");
const wrongCountSpan = document.getElementById("wrong-count");
const avgTimeSpan = document.getElementById("avg-time");
const fastestAnswerSpan = document.getElementById("fastest-answer");
const answerBreakdown = document.getElementById("answer-breakdown");

let highScore = 0;
function loadHighScore() {
  const saved = localStorage.getItem("quizHighScore");
  highScore = saved ? parseInt(saved, 10) : 0;
  highscoreDisplay.textContent = highScore;
  if (highScoreMini) highScoreMini.textContent = highScore;
}
function updateHighScore(score) {
  if (score > highScore) {
    highScore = score;
    localStorage.setItem("quizHighScore", highScore);
    highscoreDisplay.textContent = highScore;
    if (highScoreMini) highScoreMini.textContent = highScore;
  }
}
loadHighScore();

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildCategoryUI() {
  categoryGrid.innerHTML = "";
  for (let cat in QUIZ_DATABASE) {
    const btn = document.createElement("button");
    btn.classList.add("category-btn");
    btn.innerHTML = `<i class="fas fa-folder"></i> ${cat}`;
    btn.addEventListener("click", () => startQuizWithCategory(cat));
    categoryGrid.appendChild(btn);
  }
}
buildCategoryUI();

function startQuizWithCategory(category) {
  QuizState.activeCategory = category;
  QuizState.questions = shuffleArray([...QUIZ_DATABASE[category]]);
  QuizState.currentIndex = 0;
  QuizState.score = 0;
  QuizState.userAnswers = [];
  QuizState.answerTimes = [];

  categoryScreen.classList.add("hidden");
  quizScreen.classList.remove("hidden");
  resultScreen.classList.add("hidden");

  renderQuestion();
  startTimerForCurrent();
}

function renderQuestion() {
  const q = QuizState.questions[QuizState.currentIndex];
  questionText.textContent = q.question;
  optionsContainer.innerHTML = "";
  QuizState.selectedOption = null;
  nextBtn.disabled = true;

  q.options.forEach((opt) => {
    const optDiv = document.createElement("div");
    optDiv.classList.add("option");
    optDiv.innerHTML = `<i class="far fa-circle"></i> ${opt}`;
    optDiv.addEventListener("click", (e) => {
      document
        .querySelectorAll(".option")
        .forEach((el) => el.classList.remove("selected"));
      e.currentTarget.classList.add("selected");
      QuizState.selectedOption = opt;

      const currentQ = QuizState.questions[QuizState.currentIndex];
      if (opt === currentQ.correct) {
        e.currentTarget.classList.add("correct-feedback");
        setTimeout(
          () => e.currentTarget.classList.remove("correct-feedback"),
          400,
        );
      }
      nextBtn.disabled = false;
    });
    optionsContainer.appendChild(optDiv);
  });

  const total = QuizState.questions.length;
  const currentIdx = QuizState.currentIndex + 1;
  questionCounter.textContent = `${currentIdx}/${total}`;
  scoreBadgeSpan.textContent = QuizState.score;
  progressFill.style.width = `${(currentIdx / total) * 100}%`;

  QuizState.questionStartTime = Date.now();
}
function startTimerForCurrent() {
  if (QuizState.timerInterval) clearInterval(QuizState.timerInterval);
  QuizState.timeLeft = 15;
  timerDisplaySpan.textContent = `${QuizState.timeLeft}s`;

  QuizState.timerInterval = setInterval(() => {
    QuizState.timeLeft -= 1;
    timerDisplaySpan.textContent = `${QuizState.timeLeft}s`;

    if (QuizState.timeLeft <= 0) {
      clearInterval(QuizState.timerInterval);
      handleTimeout();
    }
  }, 1000);
}

function handleTimeout() {
  const timeSpent = 15;
  QuizState.answerTimes.push(timeSpent);

  const currentQ = QuizState.questions[QuizState.currentIndex];
  QuizState.userAnswers.push({
    question: currentQ.question,
    selected: null,
    correct: currentQ.correct,
    isCorrect: false,
    timeSpent,
  });

  moveToNextQuestion();
}

function handleNext() {
  if (!QuizState.selectedOption) return;

  const timeSpent = Math.min(
    15,
    Math.floor((Date.now() - QuizState.questionStartTime) / 1000),
  );
  QuizState.answerTimes.push(timeSpent);

  const currentQ = QuizState.questions[QuizState.currentIndex];
  const isCorrect = QuizState.selectedOption === currentQ.correct;
  if (isCorrect) QuizState.score++;

  QuizState.userAnswers.push({
    question: currentQ.question,
    selected: QuizState.selectedOption,
    correct: currentQ.correct,
    isCorrect,
    timeSpent,
  });

  moveToNextQuestion();
}

function moveToNextQuestion() {
  const isLast = QuizState.currentIndex === QuizState.questions.length - 1;
  if (isLast) {
    clearInterval(QuizState.timerInterval);
    finishQuiz();
  } else {
    QuizState.currentIndex++;
    renderQuestion();
    startTimerForCurrent();
  }
}

function finishQuiz() {
  quizScreen.classList.add("hidden");
  resultScreen.classList.remove("hidden");

  const total = QuizState.questions.length;
  const percent = Math.round((QuizState.score / total) * 100);
  finalScore.textContent = `${QuizState.score} / ${total}`;
  finalPercentage.textContent = `${percent}%`;

  const correctCount = QuizState.score;
  const wrongCount = total - correctCount;
  correctCountSpan.textContent = correctCount;
  wrongCountSpan.textContent = wrongCount;

  const avgTime = QuizState.answerTimes.length
    ? (
        QuizState.answerTimes.reduce((a, b) => a + b, 0) /
        QuizState.answerTimes.length
      ).toFixed(1)
    : 0;
  avgTimeSpan.textContent = `${avgTime}s`;
  const fastest = QuizState.answerTimes.length
    ? Math.min(...QuizState.answerTimes)
    : 0;
  fastestAnswerSpan.textContent = `${fastest}s`;

  answerBreakdown.innerHTML = "";
  QuizState.userAnswers.forEach((ans, idx) => {
    const item = document.createElement("div");
    item.classList.add(
      "breakdown-item",
      ans.isCorrect ? "correct-item" : "wrong-item",
    );
    item.innerHTML = `<i class="fas ${ans.isCorrect ? "fa-check" : "fa-times"}"></i> Q${idx + 1}: ${ans.isCorrect ? "✔" : "✘"} (${ans.timeSpent}s)`;
    answerBreakdown.appendChild(item);
  });

  updateHighScore(QuizState.score);
}

function quitToCategory() {
  clearInterval(QuizState.timerInterval);
  categoryScreen.classList.remove("hidden");
  quizScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
}

function restartQuiz() {
  clearInterval(QuizState.timerInterval);
  QuizState.activeCategory = null;
  categoryScreen.classList.remove("hidden");
  quizScreen.classList.add("hidden");
  resultScreen.classList.add("hidden");
}

function shareResult() {
  const text = `I scored ${QuizState.score}/${QuizState.questions.length} (${Math.round((QuizState.score / QuizState.questions.length) * 100)}%) in the Quiz Engine! 🏆`;
  if (navigator.share) {
    navigator.share({ title: "My quiz result", text });
  } else {
    navigator.clipboard
      ?.writeText(text)
      .then(() => alert("Result copied to clipboard!"));
  }
}

nextBtn.addEventListener("click", handleNext);
quitBtn.addEventListener("click", quitToCategory);
restartBtn.addEventListener("click", restartQuiz);
shareBtn.addEventListener("click", shareResult);
