/**
 * GAME.JS - Speed Match Conveyor Logic
 * =======================================
 * Core: Băng chuyền cards, mỗi card có timer đếm ngược.
 * Học sinh bấm ✓ (Match) hoặc ✗ (No Match).
 * SAI hoặc HẾT GIỜ → card đó quay lại ngẫu nhiên trong queue.
 * Tốc độ tăng dần. Scoring + streak system.
 *
 * Phụ thuộc: data.js
 */

// ══════════════════════════════════
//  GAME STATE
// ══════════════════════════════════
let queue = [];          // Queue các pair objects (sai thì chèn lại)
let totalCards = 0;      // Tổng ban đầu (20)
let completed = 0;       // Số cards đã trả lời đúng
let totalAnswered = 0;   // Tổng câu đã trả lời (kể cả retry)
let score = 0;
let streak = 0;
let bestStreak = 0;
let correctCount = 0;
let answered = false;
let timerStart = 0;
let timerDuration = 0;
let timerRAF = null;
let mistakeMap = {};     // Đếm số lần sai mỗi từ

// ══════════════════════════════════
//  GAME FLOW
// ══════════════════════════════════

function startGame() {
  queue = generatePairs();
  totalCards = queue.length;
  completed = 0;
  totalAnswered = 0;
  score = 0;
  streak = 0;
  bestStreak = 0;
  correctCount = 0;
  answered = false;
  mistakeMap = {};

  document.getElementById('start-screen').style.display = 'none';
  document.getElementById('end-screen').style.display = 'none';
  document.getElementById('game-screen').style.display = 'block';

  updateScoreDisplay();
  updateStreakDisplay();
  showCard();
}

function updateScoreDisplay() {
  const el = document.getElementById('score-value');
  el.textContent = score;
  el.classList.remove('bump');
  void el.offsetHeight;
  el.classList.add('bump');
}

function updateStreakDisplay() {
  const el = document.getElementById('streak-display');
  if (streak >= 3) {
    el.textContent = `\uD83D\uDD25 x${streak}`;
    el.className = 'streak-display hot';
  } else if (streak > 0) {
    el.textContent = `x${streak}`;
    el.className = 'streak-display';
  } else {
    el.textContent = '';
    el.className = 'streak-display';
  }
}

function updateProgress() {
  document.getElementById('card-count').textContent =
    `${completed} / ${totalCards} completed`;
  document.getElementById('progress-fill').style.width =
    `${(completed / totalCards) * 100}%`;
}

// ══════════════════════════════════
//  CARD RENDERING
// ══════════════════════════════════

function showCard() {
  answered = false;
  updateProgress();

  const pair = queue[0]; // Lấy card đầu queue
  const card = document.getElementById('match-card');
  const lane = document.getElementById('conveyor-lane');

  card.className = 'match-card slide-in';

  document.getElementById('card-word').textContent = pair.word;
  document.getElementById('card-def').textContent = pair.def;
  document.getElementById('card-sentence').textContent = pair.sentence;

  // Clear flash elements
  const oldFlash = lane.querySelector('.flash-text');
  if (oldFlash) oldFlash.remove();
  const oldPop = lane.querySelector('.score-pop');
  if (oldPop) oldPop.remove();

  // Enable buttons
  document.querySelectorAll('.action-btn').forEach(b => b.classList.remove('disabled'));

  startTimer();
}

// ══════════════════════════════════
//  TIMER
// ══════════════════════════════════

function startTimer() {
  stopTimer();

  // Tốc độ dựa trên số cards đã hoàn thành (không phải index)
  timerDuration = getTimeByCompleted(completed);
  timerStart = performance.now();

  const fill = document.getElementById('timer-fill');
  fill.style.transition = 'none';
  fill.style.width = '100%';
  fill.className = 'timer-bar-fill';

  function tick(now) {
    if (answered) return;

    const elapsed = now - timerStart;
    const remaining = Math.max(0, 1 - elapsed / timerDuration);
    fill.style.width = (remaining * 100) + '%';

    if (remaining <= 0.2) {
      fill.className = 'timer-bar-fill danger';
    } else if (remaining <= 0.4) {
      fill.className = 'timer-bar-fill warn';
    }

    if (remaining <= 0) {
      handleTimeout();
      return;
    }

    timerRAF = requestAnimationFrame(tick);
  }

  timerRAF = requestAnimationFrame(tick);
}

/**
 * Tốc độ dựa trên số cards đã hoàn thành (completed).
 * 0-6 completed: 5s, 7-13: 4s, 14+: 3s
 */
function getTimeByCompleted(c) {
  if (c < 7)  return 5000;
  if (c < 14) return 4000;
  return 3000;
}

function stopTimer() {
  if (timerRAF) {
    cancelAnimationFrame(timerRAF);
    timerRAF = null;
  }
}

function handleTimeout() {
  if (answered) return;
  answered = true;
  stopTimer();

  document.querySelectorAll('.action-btn').forEach(b => b.classList.add('disabled'));

  const pair = queue[0];
  streak = 0;
  score = Math.max(0, score - 5);
  mistakeMap[pair.word] = (mistakeMap[pair.word] || 0) + 1;
  updateScoreDisplay();
  updateStreakDisplay();

  // Xóa khỏi đầu queue, chèn lại phía sau
  queue.shift();
  reinsertPair(pair);

  const card = document.getElementById('match-card');
  card.classList.add('flash-timeout');
  showFlashText("Time's up! It'll come back!", 'show-timeout');
  showScorePop(-5);

  totalAnswered++;
  setTimeout(() => advanceCard(), 1200);
}

// ══════════════════════════════════
//  RETRY: Chèn lại câu sai vào queue
// ══════════════════════════════════

/**
 * Chèn pair sai/timeout trở lại queue ở vị trí ngẫu nhiên phía sau.
 * Cách vị trí đầu ít nhất 2 chỗ (không xuất hiện ngay câu tiếp).
 */
function reinsertPair(pair) {
  const minPos = Math.min(2, queue.length);
  const maxPos = queue.length;
  const insertAt = minPos + Math.floor(Math.random() * (maxPos - minPos + 1));
  queue.splice(insertAt, 0, pair);
}

// ══════════════════════════════════
//  ANSWER HANDLER
// ══════════════════════════════════

function answer(playerSaysMatch) {
  if (answered) return;
  answered = true;
  stopTimer();

  const pair = queue[0];
  const isCorrect = (playerSaysMatch === pair.isMatch);
  const card = document.getElementById('match-card');

  document.querySelectorAll('.action-btn').forEach(b => b.classList.add('disabled'));

  totalAnswered++;

  if (isCorrect) {
    // Đúng: xóa khỏi queue vĩnh viễn
    queue.shift();
    correctCount++;
    completed++;
    streak++;
    if (streak > bestStreak) bestStreak = streak;

    const bonus = streak >= 3 ? 15 : 10;
    score += bonus;

    card.classList.add('flash-correct');
    showFlashText('Correct!', 'show-correct');
    showScorePop(bonus);
  } else {
    // Sai: xóa khỏi đầu, chèn lại phía sau
    queue.shift();
    reinsertPair(pair);
    mistakeMap[pair.word] = (mistakeMap[pair.word] || 0) + 1;

    streak = 0;
    score = Math.max(0, score - 5);

    card.classList.add('flash-wrong');
    showFlashText(pair.isMatch ? "It was a Match! Try again later!" : "Not a Match! Try again later!", 'show-wrong');
    showScorePop(-5);
  }

  updateScoreDisplay();
  updateStreakDisplay();

  setTimeout(() => advanceCard(), 1000);
}

function showFlashText(text, className) {
  const lane = document.getElementById('conveyor-lane');
  const el = document.createElement('div');
  el.className = 'flash-text ' + className;
  el.textContent = text;
  lane.appendChild(el);
}

function showScorePop(amount) {
  const lane = document.getElementById('conveyor-lane');
  const el = document.createElement('div');
  el.className = 'score-pop ' + (amount > 0 ? 'positive' : 'negative');
  el.textContent = (amount > 0 ? '+' : '') + amount;
  lane.appendChild(el);
}

// ══════════════════════════════════
//  NAVIGATION
// ══════════════════════════════════

function advanceCard() {
  const card = document.getElementById('match-card');
  card.classList.add('slide-out');

  setTimeout(() => {
    if (queue.length === 0) {
      endGame();
    } else {
      showCard();
    }
  }, 300);
}

// ══════════════════════════════════
//  END GAME
// ══════════════════════════════════

function endGame() {
  stopTimer();
  document.getElementById('game-screen').style.display = 'none';
  const endScreen = document.getElementById('end-screen');
  endScreen.style.display = 'flex';

  const accuracy = Math.round((correctCount / totalAnswered) * 100);
  document.getElementById('final-score').textContent = score;
  document.getElementById('final-streak').textContent = bestStreak;
  document.getElementById('final-accuracy').textContent = accuracy + '%';

  let emoji = '\uD83C\uDFC6';
  if (accuracy >= 90) emoji = '\uD83C\uDF1F';
  else if (accuracy >= 70) emoji = '\uD83D\uDCAA';
  else if (accuracy >= 50) emoji = '\uD83D\uDE0A';
  else emoji = '\uD83D\uDCAD';
  document.getElementById('end-emoji').textContent = emoji;

  renderVocabReview();
}

function renderVocabReview() {
  const tbody = document.getElementById('vocab-tbody');
  tbody.innerHTML = '';

  WORDS.forEach(w => {
    const mistakeCount = mistakeMap[w.word] || 0;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="vt-word">${w.word}</td>
      <td>${w.def}</td>
      <td class="vt-correct">${w.correct}</td>
      ${mistakeCount > 0
        ? `<td style="color:#FF8A65;">${mistakeCount}x</td>`
        : `<td style="color:#66BB6A;">&#10003;</td>`}
    `;
    tbody.appendChild(tr);
  });
}
