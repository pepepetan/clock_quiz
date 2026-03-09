/**
 * app.js 遯ｶ繝ｻ郢晢ｽ｡郢ｧ・､郢晢ｽｳ郢晢ｽｭ郢ｧ・ｸ郢昴・繝ｻ・ｽ繝ｻ・ｽ郢晢ｽｻ騾包ｽｻ鬮ｱ・｢鬩包ｽｷ驕假ｽｻ驍ゑｽ｡騾・・ */

// ===== 霑･・ｶ隲ｷ迢暦ｽｮ・｡騾・・=====
const State = {
  mode: null,       // 'A' | 'B'
  difficulty: null, // 'easy' | 'normal' | 'hard' | 'random'
  option: null,     // 'A': '10q'|'20q'|'30q' / 'B': '1m'|'3m'|'5m'

  questions: [],
  currentIndex: 0,
  score: 0,
  inputDigits: '',

  // 郢晢ｽ｢郢晢ｽｼ郢晞國騾包ｽｨ
  timerHandle: null,
  startTime: null,
  timeLimitMs: 0,

  // 陷茨ｽ･陷牙ｸ幢ｽｮ蠕｡・ｺ繝ｻ繝ｻ・ｽ繝ｻ・ｽ繝ｻ・ｽE髢ｾ・ｪ陷榊供諢幄楜螢ｹ縺｡郢ｧ・､郢晄ｩｸ・ｿ・ｽE
  // 陋ｻ・､陞ｳ螟ｲ・ｿ・ｽE騾・・繝ｻ・ｽ繝ｻ・ｽ郢晁ｼ釆帷ｹｧ・ｰ繝ｻ・ｽE繝ｻ・ｽ闔遒√裟陞ｳ貅ｯ・｡遒∽ｺ溯ｱ・ｽ｢繝ｻ・ｽE繝ｻ・ｽE  submitting: false,
  // 郢ｧ・ｲ郢晢ｽｼ郢晢｣ｰ驍ｨ繧・ｽｺ繝ｻ繝ｻ・ｽ繝ｻ・ｽ郢晢ｽｩ郢ｧ・ｰ繝ｻ・ｽE繝ｻ・ｽ郢ｧ・ｿ郢ｧ・､郢晢｣ｰ郢ｧ・｢郢昴・繝ｻ・ｽE邵ｺ・ｨ鬩輔・繝ｻ・ｽ繝ｻ・ｽ郢ｧ・ｳ郢晢ｽｼ郢晢ｽｫ郢晁・繝｣郢ｧ・ｯ邵ｺ・ｮ驕ｶ・ｶ陷ｷ逎ｯ莠溯ｱ・ｽ｢繝ｻ・ｽE繝ｻ・ｽE  gameEnded: false,
};

// ===== 郢ｧ・ｯ郢ｧ・､郢ｧ・ｺ邵ｺ・ｮ郢ｧ・ｯ郢晢ｽｪ郢晢ｽｼ郢晢ｽｳ郢ｧ・｢郢昴・繝ｻ・ｽE =====
function cleanupQuiz() {
  if (State.timerHandle) {
    clearTimeout(State.timerHandle);
    State.timerHandle = null;
  }
  State.submitting = false;
  State.gameEnded = true;
}

// ===== 騾包ｽｻ鬮ｱ・｢陋ｻ繝ｻ繝ｻ・ｽ繝ｻ・ｽ隴厄ｽｿ邵ｺ繝ｻ=====
function showScreen(id) {
  // 郢ｧ・ｯ郢ｧ・､郢ｧ・ｺ騾包ｽｻ鬮ｱ・｢郢ｧ蟶晏ｱｬ郢ｧ蠕鯉ｽ狗ｸｺ・ｨ邵ｺ謳ｾ・ｿ・ｽE陟｢繝ｻ繝ｻ・ｽ繝ｻ・ｽ郢ｧ・ｯ郢晢ｽｪ郢晢ｽｼ郢晢ｽｳ郢ｧ・｢郢昴・繝ｻ・ｽE
  const current = document.querySelector('.screen.active');
  if (current && current.id === 'screen-quiz') {
    cleanupQuiz();
  }
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// ===== 郢ｧ・ｿ郢ｧ・､郢晏現ﾎ晞包ｽｻ鬮ｱ・｢ =====

/** localStorage 邵ｺ・ｮ陷繝ｻ繝ｻ・ｽ繝ｻ・ｽ郢ｧ蛛ｵ縺｡郢ｧ・､郢晏現ﾎ晞包ｽｻ鬮ｱ・｢邵ｺ・ｫ陷ｿ閧ｴ荳・*/
function refreshTitleScreen() {
  const data = Storage.load();

  // 霑ｴ・ｾ陜ｨ・ｨ邵ｺ・ｮ驕假ｽｰ陷ｿ・ｷ
  const titleEl = document.getElementById('title-current-title');
  if (data.currentTitle) {
    const t = Trains.getTitles().find(t => t.name === data.currentTitle);
    titleEl.innerHTML = t
      ? `邵ｺ繝ｻ繝ｻ・ｽ繝ｻ・ｽ邵ｺ・ｮ邵ｺ蜉ｱ・・ｸｺ繝ｻ繝ｻ・ｽ繝ｻ・ｽ邵ｺ繝ｻ繝ｻ・ｽ繝ｻ・ｽE{renderIconHTML(t.icon, 'height:1.2em;vertical-align:middle;')} ${t.name}`
      : `邵ｺ繝ｻ繝ｻ・ｽ繝ｻ・ｽ邵ｺ・ｮ邵ｺ蜉ｱ・・ｸｺ繝ｻ繝ｻ・ｽ繝ｻ・ｽ邵ｺ繝ｻ繝ｻ・ｽ繝ｻ・ｽE{data.currentTitle}`;
  } else {
    titleEl.textContent = '';
  }

  // 驍擾ｽｯ髫ｪ蝓滂ｽｭ・｣髫暦ｽ｣隰ｨ・ｰ
  const statsEl = document.getElementById('title-stats');
  statsEl.textContent = data.totalCorrect > 0
    ? `郢ｧ荵晢ｼ樒ｸｺ莉｣・・${data.totalCorrect}郢ｧ繧・ｽ・邵ｺ蟶呻ｼ樒ｸｺ荵晢ｼ杼
    : '';
}

// 隘搾ｽｷ陷榊｢灘・邵ｺ・ｫ陷ｿ閧ｴ荳・
refreshTitleScreen();

document.getElementById('btn-start').addEventListener('click', () => showScreen('screen-mode'));
document.getElementById('btn-zukan').addEventListener('click', () => {
  renderZukan('titles');
  showScreen('screen-zukan');
});

// ===== 郢晢ｽ｢郢晢ｽｼ郢晁崟竏郁ｬ壹・=====
document.querySelectorAll('[data-mode]').forEach(btn => {
  btn.addEventListener('click', () => {
    State.mode = btn.dataset.mode;
    showScreen('screen-difficulty');
  });
});
document.getElementById('btn-mode-back').addEventListener('click', () => showScreen('screen-title'));

// ===== 鬮ｮ・｣隴冗§・ｺ・ｦ鬩包ｽｸ隰壹・=====
document.querySelectorAll('[data-difficulty]').forEach(btn => {
  btn.addEventListener('click', () => {
    State.difficulty = btn.dataset.difficulty;
    buildOptionScreen();
    showScreen('screen-option');
  });
});
document.getElementById('btn-difficulty-back').addEventListener('click', () => showScreen('screen-mode'));

// ===== 郢ｧ・ｪ郢晏干縺咏ｹ晢ｽｧ郢晢ｽｳ繝ｻ・ｽE繝ｻ・ｽ陜蝓趣ｽ｡譴ｧ辟・隴弱ｋ菫｣繝ｻ・ｽE繝ｻ・ｽ鬩包ｽｸ隰壹・=====
function buildOptionScreen() {
  const title = document.getElementById('option-title');
  const container = document.getElementById('option-buttons');
  container.innerHTML = '';

  if (State.mode === 'A') {
    title.textContent = '郢ｧ繧・ｽ鍋ｸｺ・ｰ邵ｺ繝ｻ繝ｻ・ｽ繝ｻ・ｽ邵ｺ繝ｻ繝ｻ・ｽ繝ｻ・ｽ邵ｺ蛹ｻ・臥ｹｧ阮吶堤ｸｺ・ｭ';
    [
      { label: '10郢ｧ繧・ｽ・, value: '10q' },
      { label: '20郢ｧ繧・ｽ・, value: '20q' },
      { label: '30郢ｧ繧・ｽ・, value: '30q' },
    ].forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.textContent = opt.label;
      btn.addEventListener('click', () => startQuizA(opt.value));
      container.appendChild(btn);
    });
  } else {
    title.textContent = '邵ｺ蛟･ﾂｰ郢ｧ阮呻ｽ堤ｸｺ蛹ｻ・臥ｹｧ阮吶堤ｸｺ・ｭ';
    [
      { label: '1ふん', value: '1m' },
      { label: '3ふん', value: '3m' },
      { label: '5ふん', value: '5m' },
    ].forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.textContent = opt.label;
      btn.addEventListener('click', () => startQuizB(opt.value));
      container.appendChild(btn);
    });
  }
}
document.getElementById('btn-option-back').addEventListener('click', () => showScreen('screen-difficulty'));

// ===== 郢ｧ・ｯ郢ｧ・､郢ｧ・ｺ鬮｢蜿･・ｧ繝ｻ=====
function startQuizA(option) {
  State.option = option;
  const count = parseInt(option, 10); // '10q' 遶翫・10
  State.questions = Quiz.generateQuestionList(State.difficulty, count);
  State.currentIndex = 0;
  State.score = 0;
  State.inputDigits = '';
  State.submitting = false;
  State.gameEnded = false;

  ClockSVG.resetClock();
  showScreen('screen-quiz');
  renderQuestion();
}

function startQuizB(option) {
  State.option = option;
  const minutes = parseInt(option, 10); // '1m' 遶翫・1
  State.timeLimitMs = minutes * 60 * 1000;
  State.questions = Quiz.generateQuestionList(State.difficulty, 300);
  State.currentIndex = 0;
  State.score = 0;
  State.inputDigits = '';
  State.submitting = false;
  State.gameEnded = false;

  ClockSVG.resetClock();
  showScreen('screen-quiz');
  renderQuestion();

  State.startTime = Date.now();
  State.timerHandle = setTimeout(endQuizB, State.timeLimitMs);
}

// ===== 陜蝓趣ｽ｡迹夲ｽ｡・ｨ驕会ｽｺ =====
function renderQuestion() {
  const q = State.questions[State.currentIndex];
  ClockSVG.drawClock(q.hour, q.minute);

  // 郢晏･繝｣郢敖郢晢ｽｼ隴厄ｽｴ隴・ｽｰ
  if (State.mode === 'A') {
    document.getElementById('quiz-progress').textContent =
      `${State.currentIndex + 1} / ${State.questions.length}`;
  } else {
    document.getElementById('quiz-progress').textContent = `郢ｧ繧・ｽ鍋ｸｺ・ｰ邵ｺ繝ｻ${State.currentIndex + 1}`;
  }
  document.getElementById('quiz-score').textContent = `邵ｺ蟶呻ｼ樒ｸｺ荵晢ｼ槭・・ｽE繝ｻ・ｽE{State.score}`;

  // 陷茨ｽ･陷牙ｸ厥懃ｹｧ・ｻ郢昴・繝ｻ・ｽ繝ｻ・ｽ
  State.inputDigits = '';
  updateAnswerDisplay();
}

function updateAnswerDisplay() {
  const el = document.getElementById('answer-display');
  el.innerHTML = Quiz.formatInputDisplay(State.inputDigits);
  el.classList.remove('flash-error', 'flash-correct');

  // 邵ｲ蠕鯉ｼ・ｸｺ貅倪斡郢ｧ荵敖謳ｾ・ｿ・ｽE郢ｧ・ｿ郢晢ｽｳ邵ｺ・ｮ雎｢・ｻ隲､・ｧ/鬮ｱ讓奇ｽｴ・ｻ隲､・ｧ
  const complete = Quiz.isInputComplete(State.inputDigits);
  document.getElementById('btn-answer').disabled = !complete;

}

// ===== 郢昴・繝ｻ・ｽ繝ｻ・ｽ郢ｧ・ｭ郢晢ｽｼ =====
document.querySelectorAll('.numpad-btn[data-num]').forEach(btn => {
  btn.addEventListener('click', () => {
    const num = btn.dataset.num;
    if (!Quiz.canAddDigit(State.inputDigits, num)) return;
    State.inputDigits += num;
    updateAnswerDisplay();
  });
});

document.getElementById('numpad-backspace').addEventListener('click', () => {
  State.inputDigits = State.inputDigits.slice(0, -1);
  updateAnswerDisplay();
});

// ===== 郢ｧ・ｯ郢ｧ・､郢ｧ・ｺ闕ｳ・ｭ隴・ｽｭ繝ｻ・ｽE繝ｻ・ｽ郢ｧ繝ｻ・∫ｹｧ蜈ｷ・ｿ・ｽE繝ｻ・ｽE====
document.getElementById('btn-quiz-quit').addEventListener('click', () => {
  // cleanupQuiz 邵ｺ・ｯ showScreen 陷繝ｻ繝ｻ・ｽ繝ｻ・ｽ陷ｻ・ｼ邵ｺ・ｰ郢ｧ蠕鯉ｽ・
  showScreen('screen-option');
});

// ===== 邵ｲ蠕鯉ｼ・ｸｺ貅倪斡郢ｧ荵敖謳ｾ・ｿ・ｽE郢ｧ・ｿ郢晢ｽｳ =====
document.getElementById('btn-answer').addEventListener('click', submitAnswer);

function submitAnswer() {
  if (State.submitting) return;
  if (!Quiz.isInputComplete(State.inputDigits)) return;

  // 髢ｾ・ｪ陷榊供諢幄楜螢ｹ縺｡郢ｧ・､郢晄ｩｸ・ｿ・ｽE郢ｧ蛛ｵ縺冗ｹ晢ｽ｣郢晢ｽｳ郢ｧ・ｻ郢晢ｽｫ
  State.submitting = true;
  const q = State.questions[State.currentIndex];
  if (Quiz.checkAnswer(q, State.inputDigits)) {
    onCorrect();
  } else {
    onWrong();
  }
}

function onCorrect() {
  State.score++;
  const el = document.getElementById('answer-display');
  el.classList.add('flash-correct');
  playSound('correct');
  showCorrectOverlay();

  setTimeout(() => {
    if (State.gameEnded) return;
    State.submitting = false;
    State.currentIndex++;
    if (State.mode === 'A' && State.currentIndex >= State.questions.length) {
      endQuizA();
    } else if (State.mode === 'B' && State.currentIndex >= State.questions.length) {
      endQuizB();
    } else {
      renderQuestion();
    }
  }, 700);
}

function onWrong() {
  const el = document.getElementById('answer-display');
  el.classList.add('flash-error');
  playSound('wrong');
  showWrongOverlay();

  setTimeout(() => {
    if (State.gameEnded) return;
    State.submitting = false;
    State.inputDigits = '';
    updateAnswerDisplay();
  }, 800);
}

// ===== 雎・ｽ｣髫暦ｽ｣郢ｧ・ｨ郢晁ｼ斐♂郢ｧ・ｯ郢昴・=====
function showCorrectOverlay() {
  const overlay = document.createElement('div');
  overlay.className = 'correct-overlay';
  overlay.innerHTML = '<div class="correct-text">邂昴・/div>';

  // 驍丞雀閨夜ｫｮ・ｪ
  const colors = ['#ff6b6b', '#feca57', '#48dbfb', '#ff9ff3', '#54a0ff', '#5f27cd', '#1dd1a1'];
  for (let i = 0; i < 24; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDelay = `${Math.random() * 0.2}s`;
    piece.style.animationDuration = `${0.5 + Math.random() * 0.3}s`;
    piece.style.width = `${6 + Math.random() * 7}px`;
    piece.style.height = `${6 + Math.random() * 7}px`;
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    overlay.appendChild(piece);
  }

  document.body.appendChild(overlay);
  setTimeout(() => overlay.remove(), 700);
}

// ===== 闕ｳ閧ｴ・ｭ・｣髫暦ｽ｣郢ｧ・ｨ郢晁ｼ斐♂郢ｧ・ｯ郢昴・=====
function showWrongOverlay() {
  const overlay = document.createElement('div');
  overlay.className = 'wrong-overlay';
  overlay.innerHTML = '<div class="wrong-text">邵ｺ・｡邵ｺ蠕娯鴬郢ｧ闌ｨ・ｼ繝ｻ/div>';
  document.body.appendChild(overlay);
  setTimeout(() => overlay.remove(), 800);
}

// ===== 郢ｧ・ｯ郢ｧ・､郢ｧ・ｺ驍ｨ繧・ｽｺ繝ｻ=====
function endQuizA() {
  cleanupQuiz();

  const total = State.questions.length;
  const accuracy = Math.round((State.score / total) * 100);
  const isAllCorrect = State.score === total;

  const result = {
    mode: 'A',
    option: State.option,
    difficulty: State.difficulty,
    score: State.score,
    total,
    accuracy,
    isAllCorrect,
  };

  showResult(result);
}

function endQuizB() {
  if (State.gameEnded) return;
  cleanupQuiz();

  const total = State.currentIndex; // 陷・ｽｺ鬯俶｢ｧ辟・
  const result = {
    mode: 'B',
    option: State.option,
    difficulty: State.difficulty,
    score: State.score,
    total,
    accuracy: total > 0 ? Math.round((State.score / total) * 100) : 0,
    isAllCorrect: false,
  };

  showResult(result);
}

// ===== 郢晏･ﾎ晉ｹ晄汚・ｿ・ｽE鬮｢・｢隰ｨ・ｰ =====
function renderIconHTML(icon, customStyle = 'height: 1.2em; vertical-align: middle; object-fit: contain;') {
  if (icon && typeof icon === 'string' && icon.endsWith('.png')) {
    return `<img src="${icon}" alt="icon" style="${customStyle}">`;
  }
  return icon;
}

// ===== 驕假ｽｰ陷ｿ・ｷ髫暦ｽ｣隰ｾ・ｾ郢ｧ・｢郢昜ｹ斟鍋ｹ晢ｽｼ郢ｧ・ｷ郢晢ｽｧ郢晢ｽｳ =====
function showTitleUnlockAnimation(titleName) {
  return new Promise(resolve => {
    const t = Trains.getTitles().find(t => t.name === titleName);
    const overlay = document.createElement('div');
    overlay.className = 'title-unlock-overlay';
    overlay.innerHTML = `
      <div class="title-unlock-train">﨟槫勳</div>
      <div class="title-unlock-badge">
        <div class="title-unlock-label">﨟櫁р 邵ｺ蜉ｱ・・ｸｺ繝ｻ繝ｻ・ｽ繝ｻ・ｽ邵ｺ繝ｻ邵ｺ荵晢ｼ樒ｸｺ蛟･・・・・ｽE繝ｻ・ｽE/div>
        <div class="title-unlock-name">${t ? renderIconHTML(t.icon, 'height:1.4em;vertical-align:middle;') + ' ' + t.name : titleName}</div>
        <div class="title-unlock-tap">郢ｧ・ｿ郢昴・繝ｻ・ｽE邵ｺ蜉ｱ窶ｻ邵ｺ・ｨ邵ｺ蛟･・・/div>
      </div>
    `;
    let done = false;
    function dismiss() {
      if (done) return;
      done = true;
      overlay.classList.add('fading');
      setTimeout(() => { overlay.remove(); resolve(); }, 300);
    }
    overlay.addEventListener('click', dismiss);
    document.body.appendChild(overlay);
    // 3.5驕伜・縲帝明・ｪ陷榊｢難ｽｶ莠･謔・
    setTimeout(dismiss, 3500);
  });
}

async function showTitleUnlockSequence(newTitles) {
  for (const titleName of newTitles) {
    await showTitleUnlockAnimation(titleName);
  }
}

// ===== 驍ｨ蜈域｣｡騾包ｽｻ鬮ｱ・｢ =====
function showResult(result) {
  const { newTitles, newStamps, highestTitle } = Trains.processUnlocks(result);

  // 郢ｧ・ｹ郢ｧ・ｳ郢ｧ・｢髯ｦ・ｨ驕会ｽｺ
  if (result.mode === 'A') {
    document.getElementById('result-score').textContent =
      ${result.score} / もん;
  } else {
    document.getElementById('result-score').textContent =
      ${result.score}もん せいかい;
  }

  const titleEl = document.getElementById('result-title');
  if (highestTitle) {
    const t = Trains.getTitles().find(t => t.name === highestTitle);
    titleEl.innerHTML = t ? `${renderIconHTML(t.icon)} ${t.name}` : highestTitle;
  } else {
    titleEl.innerHTML = '';
  }

  const stampsEl = document.getElementById('result-stamps');
  stampsEl.innerHTML = '';
  newStamps.forEach((name, i) => {
    const s = Trains.getStamps().find(s => s.name === name);
    if (!s) return;
    const div = document.createElement('div');
    div.className = 'new-stamp';
    div.style.animationDelay = `${i * 0.2}s`;
    div.innerHTML = `<span class="new-stamp-icon">${renderIconHTML(s.icon, 'width:44px;height:44px;object-fit:contain;')}</span><span>${s.name}</span>`;
    stampsEl.appendChild(div);
  });

  showScreen('screen-result');
  refreshTitleScreen();

  // 驕假ｽｰ陷ｿ・ｷ髫暦ｽ｣隰ｾ・ｾ郢ｧ・｢郢昜ｹ斟鍋ｹ晢ｽｼ郢ｧ・ｷ郢晢ｽｧ郢晢ｽｳ郢ｧ蝣､・ｵ蜈域｣｡騾包ｽｻ鬮ｱ・｢髯ｦ・ｨ驕会ｽｺ陟募ｾ娯・鬯・・繝ｻ・ｽ繝ｻ・ｽ陷蜥ｲ蜃ｽ
  if (newTitles.length > 0) {
    setTimeout(() => showTitleUnlockSequence(newTitles), 600);
  }
}

document.getElementById('btn-retry').addEventListener('click', () => {
  if (State.mode === 'A') {
    startQuizA(State.option);
  } else {
    startQuizB(State.option);
  }
});

document.getElementById('btn-result-home').addEventListener('click', () => {
  showScreen('screen-title');
});

// ===== 陜暦ｽｳ鬮鷹・蛻､鬮ｱ・｢ =====
document.querySelectorAll('.zukan-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.zukan-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    renderZukan(tab.dataset.tab);
  });
});
document.getElementById('btn-zukan-back').addEventListener('click', () => showScreen('screen-title'));

function renderZukan(tab) {
  const data = Storage.load();
  const content = document.getElementById('zukan-content');
  content.innerHTML = '';

  if (tab === 'titles') {
    const titles = Trains.getTitles();
    titles.forEach(t => {
      const unlocked = data.unlockedTitles.includes(t.name);
      const div = document.createElement('div');
      div.className = `zukan-item${unlocked ? '' : ' locked'}`;
      if (t.secret && !unlocked) {
        div.innerHTML = `
          <div class="zukan-item-icon">${renderIconHTML(t.icon, 'width: 100%; height: 100%; object-fit: contain;')}</div>
          <div><div class="zukan-item-name">繝ｻ・ｽE繝ｻ・ｽ繝ｻ貊ゑｽｼ貊ゑｽｼ繝ｻ/div>
          <div class="zukan-item-cond">邵ｺ・ｪ邵ｺ讖ｸ・ｿ・ｽE邵ｺ蛟･・・ｸｺ繝ｻ繝ｻ・ｽ繝ｻ・ｽ郢ｧ蜃ｪﾂ・ｦ</div></div>`;
      } else {
        div.innerHTML = `
          <div class="zukan-item-icon">${renderIconHTML(t.icon, 'width: 100%; height: 100%; object-fit: contain;')}</div>
          <div><div class="zukan-item-name">${t.name}</div>
          <div class="zukan-item-cond">
            郢ｧ繧托ｽｿ・ｽE邵ｺ・ｩA繝ｻ・ｽE繝ｻ・ｽE{t.condText.A}<br>
            郢ｧ繧托ｽｿ・ｽE邵ｺ・ｩB繝ｻ・ｽE繝ｻ・ｽE{t.condText.B}
          </div></div>`;
      }
      content.appendChild(div);
    });
    const hint = document.createElement('div');
    hint.className = 'zukan-secret';
    hint.textContent = '邵ｺ・ｾ邵ｺ・ｰ邵ｺ・ｿ邵ｺ・ｬ邵ｺ蜉ｱ・・ｸｺ繝ｻ繝ｻ・ｽ繝ｻ・ｽ邵ｺ繝ｻ繝ｻ・ｽ繝ｻ・ｽ邵ｺ繧・ｽ狗ｪｶ・ｦ繝ｻ・ｽE繝ｻ・ｽE;
    content.appendChild(hint);

  } else {
    const stamps = Trains.getStamps();

    // 郢ｧ・ｹ郢ｧ・ｿ郢晢ｽｳ郢晞斡ﾂ・ｲ隰仙干繝ｰ郢晢ｽｼ
    const nonSecretStamps = stamps.filter(s => !s.secret);
    const unlockedCount = nonSecretStamps.filter(s => data.stamps.includes(s.name)).length;
    const progressPct = nonSecretStamps.length > 0
      ? Math.round((unlockedCount / nonSecretStamps.length) * 100) : 0;
    const progressEl = document.createElement('div');
    progressEl.className = 'zukan-progress';
    progressEl.innerHTML = `
      <div class="zukan-progress-label">
        <span>郢ｧ・ｹ郢ｧ・ｿ郢晢ｽｳ郢昴・/span>
        <span>${unlockedCount} / ${nonSecretStamps.length}邵ｺ蛹ｻ窶ｳ</span>
      </div>
      <div class="zukan-progress-bar-track">
        <div class="zukan-progress-bar-fill" style="width:${progressPct}%"></div>
      </div>`;
    content.appendChild(progressEl);

    stamps.forEach(s => {
      const unlocked = data.stamps.includes(s.name);
      const div = document.createElement('div');
      div.className = `zukan-item${unlocked ? '' : ' locked'}`;
      const iconHTML = renderIconHTML(s.icon, 'max-width:100%;max-height:100%;object-fit:contain;');
      if (s.secret && !unlocked) {
        div.innerHTML = `
          <div class="zukan-item-icon zukan-item-stamp"><span style="font-size:24px">隨ｶ繝ｻ/span></div>
          <div><div class="zukan-item-name">繝ｻ・ｽE繝ｻ・ｽ繝ｻ貅倪斡邵ｺ繝ｻ/div>
          <div class="zukan-item-cond">邵ｺ・ｲ邵ｺ・ｿ邵ｺ・､遯ｶ・ｦ</div></div>`;
      } else {
        div.innerHTML = `
          <div class="zukan-item-icon zukan-item-stamp">${iconHTML}</div>
          <div><div class="zukan-item-name">${s.name}</div>
          <div class="zukan-item-cond">${s.condText}</div></div>`;
      }
      content.appendChild(div);
    });
    const hint = document.createElement('div');
    hint.className = 'zukan-secret';
    hint.textContent = '邵ｺ・ｾ邵ｺ・ｰ邵ｺ・ｿ邵ｺ・ｬ郢ｧ・ｹ郢ｧ・ｿ郢晢ｽｳ郢晏干窶ｲ邵ｺ繧・ｽ狗ｪｶ・ｦ繝ｻ・ｽE繝ｻ・ｽE;
    content.appendChild(hint);
  }
}

// ===== 陷会ｽｹ隴ｫ諞ｺ豬ｹ繝ｻ・ｽE繝ｻ・ｽEeb Audio API繝ｻ・ｽE繝ｻ・ｽE====
const AudioCtx = (() => {
  let ctx = null;
  function getCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    return ctx;
  }
  return { getCtx };
})();

function playSound(type) {
  try {
    const ctx = AudioCtx.getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'correct') {
      // 隴丞ｼｱ・狗ｸｺ繝ｻ鬮ｻ・ｳ郢晁ｼ斐＜郢晢ｽｳ郢晁ｼ斐＜郢晢ｽｼ郢晢ｽｬ: C5-E5-G5-C6-E6
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach((freq, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        o.frequency.value = freq;
        const t = ctx.currentTime + i * 0.1;
        g.gain.setValueAtTime(0.25, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        o.start(t);
        o.stop(t + 0.15);
      });
      // 隴崢陋ｻ譎｢・ｿ・ｽEosc邵ｺ・ｯconnect雋ょ現竏ｩ邵ｺ・ｪ邵ｺ・ｮ邵ｺ・ｧdisconnect
      osc.disconnect();
      gain.disconnect();
    } else if (type === 'wrong') {
      // 2鬮ｻ・ｳ郢晄じ縺倡ｹ晢ｽｼ
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.setValueAtTime(180, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.45);
    }
  } catch {
    // AudioContext隴幢ｽｪ郢ｧ・ｵ郢晄劼・ｿ・ｽE郢晁ご閻ｸ陟・・繝ｻ・ｽ繝ｻ・ｽ邵ｺ・ｯ霎滂ｽ｡髫輔・  }
}


