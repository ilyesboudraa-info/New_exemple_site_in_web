// ===========================
// GAME STATE
// ===========================
let secretNumber = 0;
let maxNumber = 100;
let attempts = 0;
let gameOver = false;
let guesses = [];

// Best score is stored per difficulty (e.g. best-50, best-100, best-200)
function bestScoreKey() {
  return 'guess-best-' + maxNumber;
}

function getBestScore() {
  const value = localStorage.getItem(bestScoreKey());
  return value ? Number(value) : null;
}

function setBestScore(score) {
  localStorage.setItem(bestScoreKey(), String(score));
}

// ===========================
// DOM ELEMENTS
// ===========================
const difficultySelect = document.getElementById('difficulty');
const attemptsEl = document.getElementById('attempts');
const bestScoreEl = document.getElementById('bestScore');
const mysteryNumberEl = document.getElementById('mysteryNumber');
const rangeHintEl = document.getElementById('rangeHint');
const messageEl = document.getElementById('message');
const messageIconEl = document.getElementById('messageIcon');
const messageTextEl = document.getElementById('messageText');
const guessInput = document.getElementById('guessInput');
const guessBtn = document.getElementById('guessBtn');
const newGameBtn = document.getElementById('newGameBtn');
const hintBtn = document.getElementById('hintBtn');
const hintTextEl = document.getElementById('hintText');
const historyListEl = document.getElementById('historyList');

// ===========================
// GAME FUNCTIONS
// ===========================
function createSecretNumber() {
  // Random integer between 1 and maxNumber (inclusive)
  return Math.floor(Math.random() * maxNumber) + 1;
}

function setMessage(text, type, icon) {
  messageTextEl.textContent = text;
  messageIconEl.textContent = icon;
  messageEl.className = 'message ' + (type || '');
}

function updateBestScoreDisplay() {
  const best = getBestScore();
  bestScoreEl.textContent = best === null ? '-' : best;
}

function renderHistory() {
  if (guesses.length === 0) {
    historyListEl.innerHTML = '<span class="history-empty">No guesses yet.</span>';
    return;
  }

  historyListEl.innerHTML = guesses.map(g => {
    let className = 'guess-chip';
    let arrow = '';
    if (g.status === 'low') { className += ' low'; arrow = ' &uarr;'; }
    if (g.status === 'high') { className += ' high'; arrow = ' &darr;'; }
    if (g.status === 'correct') { className += ' correct'; arrow = ' &#10003;'; }
    return `<span class="${className}">${g.value}${arrow}</span>`;
  }).join('');
}

function startNewGame() {
  maxNumber = Number(difficultySelect.value);
  secretNumber = createSecretNumber();
  attempts = 0;
  gameOver = false;
  guesses = [];

  attemptsEl.textContent = '0';
  mysteryNumberEl.textContent = '?';
  mysteryNumberEl.classList.remove('revealed');
  rangeHintEl.textContent = `Between 1 and ${maxNumber}`;
  guessInput.value = '';
  guessInput.min = '1';
  guessInput.max = String(maxNumber);
  guessInput.placeholder = `Enter a number (1-${maxNumber})`;
  guessInput.disabled = false;
  guessBtn.disabled = false;
  hintTextEl.textContent = '';

  setMessage('Make your first guess!', '', '\u{1F914}'); // thinking face
  updateBestScoreDisplay();
  renderHistory();
  guessInput.focus();
}

function handleGuess() {
  if (gameOver) return;

  const raw = guessInput.value.trim();
  const guess = Number(raw);

  // Validate input
  if (raw === '' || !Number.isFinite(guess)) {
    setMessage('Please enter a number.', 'error', '\u{26A0}\u{FE0F}');
    guessInput.focus();
    return;
  }

  if (!Number.isInteger(guess) || guess < 1 || guess > maxNumber) {
    setMessage(`Please enter a whole number between 1 and ${maxNumber}.`, 'error', '\u{26A0}\u{FE0F}');
    guessInput.focus();
    return;
  }

  // Check for duplicate guess
  if (guesses.some(g => g.value === guess)) {
    setMessage(`You already guessed ${guess}. Try a different number!`, 'hint', '\u{1F440}');
    guessInput.value = '';
    guessInput.focus();
    return;
  }

  // Count the attempt
  attempts += 1;
  attemptsEl.textContent = String(attempts);

  // Compare guess to secret number
  if (guess === secretNumber) {
    // WIN
    gameOver = true;
    guesses.push({ value: guess, status: 'correct' });
    mysteryNumberEl.textContent = String(secretNumber);
    mysteryNumberEl.classList.add('revealed');
    guessInput.disabled = true;
    guessBtn.disabled = true;
    hintTextEl.textContent = '';

    const best = getBestScore();
    const isNewBest = best === null || attempts < best;
    if (isNewBest) {
      setBestScore(attempts);
      updateBestScoreDisplay();
    }

    const triesWord = attempts === 1 ? 'try' : 'tries';
    const bestMsg = isNewBest ? " That's a new best score!" : '';
    setMessage(
      `Correct! The number was ${secretNumber}. You got it in ${attempts} ${triesWord}!${bestMsg}`,
      'success',
      '\u{1F389}'
    );
  } else if (guess < secretNumber) {
    // Too low
    guesses.push({ value: guess, status: 'low' });
    const distance = secretNumber - guess;
    const closeness = getClosenessMessage(distance);
    setMessage(`Too low! ${closeness} Try a higher number.`, 'hint', '\u{2B06}\u{FE0F}');
    popMystery();
  } else {
    // Too high
    guesses.push({ value: guess, status: 'high' });
    const distance = guess - secretNumber;
    const closeness = getClosenessMessage(distance);
    setMessage(`Too high! ${closeness} Try a lower number.`, 'error', '\u{2B07}\u{FE0F}');
    popMystery();
  }

  renderHistory();
  guessInput.value = '';
  guessInput.focus();
}

function getClosenessMessage(distance) {
  // Give a small extra clue based on how far away the guess is
  const ratio = distance / maxNumber;
  if (ratio <= 0.05) return "You're very close!";
  if (ratio <= 0.15) return "Getting warm.";
  if (ratio <= 0.3) return "Not too far.";
  return "You're quite far away.";
}

function popMystery() {
  // Small animation to give feedback
  mysteryNumberEl.classList.remove('pop');
  // Force reflow so the animation can replay
  void mysteryNumberEl.offsetWidth;
  mysteryNumberEl.classList.add('pop');
}

function showHint() {
  if (gameOver) {
    hintTextEl.textContent = 'The round is over. Start a new game to play again!';
    return;
  }

  if (attempts === 0) {
    hintTextEl.textContent = `Hint: The number is between 1 and ${maxNumber}. Make a guess first!`;
    return;
  }

  // Give a range hint based on guesses so far
  let lowBound = 1;
  let highBound = maxNumber;

  guesses.forEach(g => {
    if (g.status === 'low' && g.value >= lowBound) lowBound = g.value + 1;
    if (g.status === 'high' && g.value <= highBound) highBound = g.value - 1;
  });

  // Also give an even/odd hint
  const evenOdd = secretNumber % 2 === 0 ? 'even' : 'odd';
  hintTextEl.textContent = `Hint: The number is between ${lowBound} and ${highBound}, and it is ${evenOdd}.`;
}

// ===========================
// EVENT LISTENERS
// ===========================
guessBtn.addEventListener('click', handleGuess);

guessInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    handleGuess();
  }
});

newGameBtn.addEventListener('click', startNewGame);

hintBtn.addEventListener('click', showHint);

// Changing difficulty starts a fresh game
difficultySelect.addEventListener('change', startNewGame);

// ===========================
// START THE GAME
// ===========================
startNewGame();
