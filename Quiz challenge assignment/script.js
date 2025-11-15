/* script.js — Gradient Candy Quiz
   - Put questions in the QUESTIONS array below
   - Features: next per question, timer, keyboard shortcuts, progress, high score (localStorage)
*/

/* ========== CONFIG ========== */
const PER_QUESTION_TIME = 20; // seconds
const QUESTIONS = [
  { q: "What is the capital of India?", choices: ["Delhi","Mumbai","Chennai","Kolkata"], answer: 0 },
  { q: "Which planet is known as the Red Planet?", choices: ["Earth","Mars","Venus","Jupiter"], answer: 1 },
  { q: "Who wrote the Ramayana?", choices: ["Valmiki","Vyasa","Kalidas","Tulsidas"], answer: 0 },
  { q: "HTML stands for?", choices: ["HyperText Markup Language","Home Tool Markup","Hyperlinks Text","HighText"], answer: 0 },
  { q: "Which loop executes at least once?", choices: ["for","while","do...while","none"], answer: 2 },
  { q: "Which keyword declares a constant in JS?", choices: ["var","let","const","immutable"], answer: 2 },
  { q: "Which method sorts arrays in JS?", choices: ["arrange()","order()","sort()","sortArray()"], answer: 2 }
];
/* ============================ */

/* DOM */
const startScreen = document.getElementById('startScreen');
const gameScreen = document.getElementById('gameScreen');
const endScreen = document.getElementById('endScreen');
const startBtn = document.getElementById('startBtn');
const playAgainBtn = document.getElementById('playAgainBtn');
const backBtn = document.getElementById('backBtn');
const playerNameInput = document.getElementById('playerName');
const playerLabel = document.getElementById('playerLabel');

const questionText = document.getElementById('questionText');
const choicesWrap = document.getElementById('choices');
const nextBtn = document.getElementById('nextBtn');
const scoreEl = document.getElementById('score');
const qcountEl = document.getElementById('qcount');
const timeEl = document.getElementById('time');
const timerBar = document.getElementById('timerBar');
const feedbackEl = document.getElementById('feedback');
const progressGrid = document.getElementById('progressGrid');
const finalScoreEl = document.getElementById('finalScore');

/* State */
let shuffled = [];
let currentIndex = 0;
let score = 0;
let timeLeft = PER_QUESTION_TIME;
let timerId = null;
let answered = false;

/* Highscore */
const HS_KEY = 'gc_quiz_highscore';

/* Utilities */
function shuffleArray(arr){
  const a = arr.slice();
  for(let i=a.length-1;i>0;i--){
    const j = Math.floor(Math.random()* (i+1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* Build progress grid */
function buildProgress(n){
  progressGrid.innerHTML = '';
  for(let i=0;i<n;i++){
    const cell = document.createElement('div');
    cell.className = 'progress-cell';
    progressGrid.appendChild(cell);
  }
}

/* Start game */
function startGame(){
  const name = playerNameInput.value.trim();
  playerLabel.textContent = name || 'Guest';
  startScreen.classList.add('hidden');
  endScreen.classList.add('hidden');
  gameScreen.classList.remove('hidden');

  shuffled = shuffleArray(QUESTIONS);
  currentIndex = 0;
  score = 0;
  updateHUD();
  buildProgress(shuffled.length);
  renderQuestion();
}

/* Render current question */
function renderQuestion(){
  answered = false;
  feedbackEl.textContent = '';
  nextBtn.classList.remove('hidden'); // present for every question (skip or continue)
  const qobj = shuffled[currentIndex];
  if(!qobj){ endGame('No questions'); return; }
  questionText.textContent = qobj.q;
  choicesWrap.innerHTML = '';
  // create choices (for loop)
  for(let i=0;i<qobj.choices.length;i++){
    const b = document.createElement('button');
    b.className = 'choice';
    b.innerHTML = `<span class="opt-index">${i+1}.</span> ${qobj.choices[i]}`;
    b.dataset.index = i;
    b.addEventListener('click', () => handleChoice(i, b));
    choicesWrap.appendChild(b);
  }
  qcountEl.textContent = `${currentIndex+1} / ${shuffled.length}`;
  resetTimer();
}

/* Handle choice */
function handleChoice(idx, btnEl){
  if(answered) return;
  answered = true;
  stopTimer();
  const qobj = shuffled[currentIndex];
  const correct = qobj.answer === idx;
  const optionButtons = choicesWrap.querySelectorAll('.choice');

  if(correct){
    const bonus = Math.max(0, Math.round(timeLeft));
    score += 10 + bonus;
    btnEl.classList.add('correct');
    feedbackEl.textContent = `Nice! +${10+bonus} (includes ${bonus}s bonus)`;
    markProgress(currentIndex, true);
  } else {
    score = Math.max(0, score - 5);
    btnEl.classList.add('wrong');
    // highlight correct
    optionButtons[qobj.answer].classList.add('correct');
    feedbackEl.textContent = `Oops! -5. Correct: ${qobj.choices[qobj.answer]}`;
    markProgress(currentIndex, false);
  }
  updateHUD();
}

/* Next or Skip */
function nextQuestion(){
  stopTimer();
  // allow skip penalty? currently no penalty; you could add if you wish
  if(!answered){
    // skipping counts as attempted wrong lightly
    score = Math.max(0, score - 2);
    updateHUD();
    markProgress(currentIndex, false);
  }
  currentIndex++;
  if(currentIndex >= shuffled.length){
    endGame();
  } else {
    renderQuestion();
  }
}

/* Timer functions */
function resetTimer(){
  stopTimer();
  timeLeft = PER_QUESTION_TIME;
  updateTimerUI();
  timerId = setInterval(() => {
    timeLeft -= 0.2;
    if(timeLeft <= 0){
      timeLeft = 0;
      updateTimerUI();
      stopTimer();
      // time out handling
      feedbackEl.textContent = 'Time up! -2 points.';
      score = Math.max(0, score - 2);
      updateHUD();
      markProgress(currentIndex, false);
      answered = true;
      // auto next after small pause
      setTimeout(() => {
        currentIndex++;
        if(currentIndex >= shuffled.length) endGame();
        else renderQuestion();
      }, 900);
      return;
    }
    updateTimerUI();
  }, 200);
}

function stopTimer(){
  if(timerId){ clearInterval(timerId); timerId = null; }
}

function updateTimerUI(){
  timeEl.textContent = Math.ceil(timeLeft);
  const pct = (timeLeft / PER_QUESTION_TIME) * 100;
  timerBar.style.width = pct + '%';
}

/* HUD */
function updateHUD(){
  scoreEl.textContent = score;
  qcountEl.textContent = `${Math.min(shuffled.length, currentIndex+1)} / ${shuffled.length}`;
}

/* progress mark */
function markProgress(i, ok){
  const cells = progressGrid.querySelectorAll('.progress-cell');
  if(cells[i]){
    cells[i].style.background = ok ? 'linear-gradient(90deg,#7ef7c2,#6ec8ff)' : 'linear-gradient(90deg,#ffd1d1,#ff9a9a)';
  }
}

/* End game */
function endGame(note){
  stopTimer();
  gameScreen.classList.add('hidden');
  endScreen.classList.remove('hidden');
  finalScoreEl.textContent = score;
  // update high score
  const prev = Number(localStorage.getItem(HS_KEY) || 0);
  if(score > prev){
    localStorage.setItem(HS_KEY, score);
    finalScoreEl.innerHTML = `${score} <small style="display:block;color:var(--muted);font-weight:600">New High Score!</small>`;
  } else {
    finalScoreEl.innerHTML = `${score} <small style="display:block;color:var(--muted)">High score: ${prev}</small>`;
  }
}

/* Keyboard support (1-4 to answer, N to skip) */
document.addEventListener('keydown', (e) => {
  if(gameScreen.classList.contains('hidden')) return;
  if(['1','2','3','4'].includes(e.key)){
    const idx = Number(e.key) - 1;
    const btns = choicesWrap.querySelectorAll('.choice');
    if(btns[idx]) btns[idx].click();
  } else if(e.key.toLowerCase() === 'n'){
    nextBtn.click();
  }
});

/* Buttons */
startBtn.addEventListener('click', startGame);
nextBtn.addEventListener('click', nextQuestion);
playAgainBtn.addEventListener('click', () => {
  startScreen.classList.add('hidden');
  endScreen.classList.add('hidden');
  startGame();
});
backBtn.addEventListener('click', () => {
  endScreen.classList.add('hidden');
  gameScreen.classList.add('hidden');
  startScreen.classList.remove('hidden');
});

/* Initialize UI */
(function init(){
  scoreEl.textContent = '0';
  qcountEl.textContent = `0 / ${QUESTIONS.length}`;
  timeEl.textContent = '--';
  timerBar.style.width = '100%';
  buildProgress(QUESTIONS.length);
})();