import { questionData } from "./data.js";

const ui = {
  loadingSection: document.querySelector(".loading"),
  startQuizButton: document.querySelector(".start-quiz-button"),
  quizPlaySection: document.querySelector(".quiz-play-section"),
  workingQuestion: document.querySelector(".working-question"),
  totalNumQuestion: document.querySelector(".total-num-question"),
  questionShow: document.querySelector(".question-show"),
  answerHolder: document.querySelector(".answer-holder"),
  answerShowOuter: [...document.querySelectorAll(".answer")],
  answerShow: [...document.querySelectorAll(".answer-show")],
  nextBtn: document.querySelector(".next"),
  workingQues: document.querySelector(".working-ques"),
  tNumQuestion: document.querySelector(".t-num-question"),
  remainingTime: document.querySelector(".remainingTime").children[0],
  chartSection: document.querySelector(".chart-section"),
};

let currentQuestion = 0;
let isQuizCompleted = false;

let localData;
if (localStorage.solvedQuestionData) {
  localData = JSON.parse(localStorage.solvedQuestionData);
  ui.workingQues.textContent = localData.solved;
  currentQuestion = localData.solved;
}
ui.tNumQuestion.textContent = questionData.length;

let timer = 30;
let counter;

ui.startQuizButton.addEventListener("click", () => {
  if (
    typeof localData === "object" &&
    localData.solved === questionData.length
  ) {
    loadChartSection();
    showChartSection();
  } else {
    // ui.loadingSection.classList.add("hide-loading-section");
    ui.loadingSection.style.display = "none";
    ui.quizPlaySection.classList.remove("hide-quiz-play-section");

    counter = setInterval(() => {
      --timer;
      ui.remainingTime.textContent = timer;
      if (timer === 30) {
        ui.quizPlaySection.style.backgroundColor = "#cce2c2";
      }
      if (timer === 15) {
        ui.quizPlaySection.style.backgroundColor = "#E4E5C7";
      }
      if (timer === 5) {
        ui.quizPlaySection.style.backgroundColor = "#DBADAD";
      }
      if (timer === 0) {
        canGoNext = true;
        stopTimer(true);
        answerToggle(true);
        preventClick(true);
        saveLocalStorage(currentQuestion, false);
      }
    }, 1000);
  }
});

function stopTimer(bool) {
  if (bool) {
    clearInterval(counter);
  }
}

let canGoNext = false;

function renderUi() {
  ui.questionShow.textContent = questionData[currentQuestion].question;
  ui.answerShow.forEach((ans, i) => {
    ans.textContent = questionData[currentQuestion].showSug[i];
  });

  ui.totalNumQuestion.textContent = questionData.length;
  ui.workingQuestion.textContent = currentQuestion + 1;
}
renderUi();

function preventClick(val) {
  if (val) {
    ui.answerHolder.style.pointerEvents = "none";
  } else {
    ui.answerHolder.style.pointerEvents = "";
  }
}

let correctAnswer = questionData[currentQuestion].answer;

function showChartSection() {
  ui.loadingSection.style.display = "none";
  ui.quizPlaySection.classList.add("hide-quiz-play-section");
  ui.chartSection.classList.remove("hide-chart-section");
}

ui.quizPlaySection.addEventListener("click", (e) => {
  function nextBtnClicked(removeBorder) {
    if (e.target.classList.contains("next") && canGoNext) {
      ui.answerShow.forEach((ans) => {
        ans.parentElement.classList.remove("answer-correct");
        ans.parentElement.classList.remove("answer-wrong");
      });
      if (currentQuestion < questionData.length - 1) {
        ++currentQuestion;
        correctAnswer = questionData[currentQuestion].answer;
      } else {
        isQuizCompleted = true;
        loadChartSection();
        showChartSection();
      }
      preventClick(false);
      renderUi();
      canGoNext = false;

      timer = 30;
      counter = setInterval(() => {
        --timer;
        ui.remainingTime.textContent = timer;
        ui.quizPlaySection.style.backgroundColor = "#cce2c2";
        if (timer <= 15) {
          ui.quizPlaySection.style.backgroundColor = "#E4E5C7";
        }
        if (timer <= 5) {
          ui.quizPlaySection.style.backgroundColor = "#DBADAD";
        }
        if (timer === 0) {
          canGoNext = true;
          stopTimer(true);
          answerToggle(true);
          preventClick(true);
          saveLocalStorage(currentQuestion, false);
        }
      }, 1000);
    }
  }
  nextBtnClicked();

  const selectedAnswer = e.target.textContent
    .replace(/</, "")
    .replace(/>/, "")
    .trim();
  if (e.target.classList.contains("answer")) {
    canGoNext = true;
    if (selectedAnswer === correctAnswer) {
      e.target.classList.add("answer-correct");
      preventClick(true);
      stopTimer(true);
      saveLocalStorage(currentQuestion, true);
    } else {
      e.target.classList.add("answer-wrong");
      answerToggle(true);
      saveLocalStorage(currentQuestion, false);
      preventClick(true);
      stopTimer(true);
    }
  }
});

function saveLocalStorage(curr, bool) {
  const existingData = JSON.parse(
    localStorage.getItem("solvedQuestionData"),
  ) || {
    solved: 0,
    details: {},
    isQuizCompleted: isQuizCompleted,
  };

  existingData.solved = curr + 1;
  existingData.details[curr] = bool;

  localStorage.setItem("solvedQuestionData", JSON.stringify(existingData));
}

function answerToggle(bool) {
  if (bool) {
    ui.answerShow.forEach((ans) => {
      if (ans.textContent === correctAnswer) {
        ans.parentElement.classList.add("answer-correct");
      } else {
        ans.parentElement.classList.add("answer-wrong");
      }
    });
  }
}

function loadChartSection() {
  const uiChart = {
    barSuccess: document.querySelector(".bar-success"),
    successPercent: document.querySelector(".success-percent"),
    failPercent: document.querySelector(".fail-percent"),
    retry: document.querySelector(".retry"),
  };

  if (localStorage.solvedQuestionData) {
    const localStorageData = JSON.parse(localStorage.solvedQuestionData);
    let successPercentDataArr = Object.values(localStorageData.details);
    let successPercentData = 0;
    successPercentDataArr.forEach((data) => {
      if (data) {
        successPercentData++;
      }
    });
    let percentResult = Number(
      ((successPercentData / questionData.length) * 100).toFixed(2),
    );
    uiChart.successPercent.textContent = `${percentResult}%`;
    uiChart.failPercent.textContent = `${100 - percentResult}%`;
    uiChart.barSuccess.style.width = `${percentResult}%`;
  }

  uiChart.retry.addEventListener("click", () => {
    localStorage.clear();
    window.location.reload();
  });
}
