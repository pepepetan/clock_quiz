/**
 * app.js — メインロジック・画面遷移管理
 */

// ===== BGM =====
const Bgm = (() => {
  const audio = new Audio('assets/sounds/2_23_AM.mp3');
  audio.loop = true;
  audio.volume = 0.2; // 控えめな音量

  function play() {
    audio.muted = !soundEnabled;
    audio.currentTime = 0;
    audio.play().catch(() => {}); // autoplay policy 対策
  }

  function stop() {
    audio.pause();
    audio.currentTime = 0;
  }

  function setMuted(muted) {
    audio.muted = muted;
  }

  return { play, stop, setMuted };
})();

// ===== 状態管理 =====
const State = {
  mode: null,       // 'A' | 'B'
  difficulty: null, // 'easy' | 'normal' | 'hard' | 'random'
  option: null,     // 'A': '10q'|'20q'|'30q' / 'B': '1m'|'3m'|'5m'

  questions: [],
  currentIndex: 0,
  score: 0,
  inputDigits: '',

  // モードB用
  timerHandle: null,
  startTime: null,
  timeLimitMs: 0,

  // 判定処理中フラグ（二重実行防止）
  submitting: false,
  // ゲーム終了フラグ（タイムアップと遅延コールバックの競合防止）
  gameEnded: false,
};

// ===== クイズのクリーンアップ =====
function cleanupQuiz() {
  if (State.timerHandle) {
    clearTimeout(State.timerHandle);
    State.timerHandle = null;
  }
  State.submitting = false;
  State.gameEnded = true;
  Bgm.stop();
}

// ===== 画面切り替え =====
function showScreen(id) {
  // クイズ画面を離れるときは必ずクリーンアップ
  const current = document.querySelector('.screen.active');
  if (current && current.id === 'screen-quiz') {
    cleanupQuiz();
  }
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// ===== タイトル画面 =====

/** localStorage の内容をタイトル画面に反映 */
function refreshTitleScreen() {
  const data = Storage.load();

  // 現在の称号
  const titleEl = document.getElementById('title-current-title');
  if (data.currentTitle) {
    const t = Trains.getTitles().find(t => t.name === data.currentTitle);
    titleEl.innerHTML = t
      ? `いまのしょうごう：${renderIconHTML(t.icon, 'height:1.2em;vertical-align:middle;')} ${t.name}`
      : `いまのしょうごう：${data.currentTitle}`;
  } else {
    titleEl.textContent = '';
  }

  // 累計正解数
  const statsEl = document.getElementById('title-stats');
  statsEl.textContent = data.totalCorrect > 0
    ? `ぜんぶで ${data.totalCorrect}もん せいかい`
    : '';
}

// 起動時に反映
refreshTitleScreen();

// ===== 音量トグル =====
let soundEnabled = Storage.getSoundEnabled();
const _soundBtn = document.getElementById('btn-sound-toggle');
_soundBtn.textContent = soundEnabled ? '🔊' : '🔇';
_soundBtn.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  Storage.setSoundEnabled(soundEnabled);
  _soundBtn.textContent = soundEnabled ? '🔊' : '🔇';
  Bgm.setMuted(!soundEnabled);
});

document.getElementById('btn-start').addEventListener('click', () => showScreen('screen-mode'));
document.getElementById('btn-zukan').addEventListener('click', () => {
  renderZukan('titles');
  showScreen('screen-zukan');
});

// ===== モード選択 =====
document.querySelectorAll('[data-mode]').forEach(btn => {
  btn.addEventListener('click', () => {
    State.mode = btn.dataset.mode;
    showScreen('screen-difficulty');
  });
});
document.getElementById('btn-mode-back').addEventListener('click', () => showScreen('screen-title'));

// ===== 難易度選択 =====
document.querySelectorAll('[data-difficulty]').forEach(btn => {
  btn.addEventListener('click', () => {
    State.difficulty = btn.dataset.difficulty;
    buildOptionScreen();
    showScreen('screen-option');
  });
});
document.getElementById('btn-difficulty-back').addEventListener('click', () => showScreen('screen-mode'));

// ===== オプション（問題数/時間）選択 =====
function buildOptionScreen() {
  const title = document.getElementById('option-title');
  const container = document.getElementById('option-buttons');
  container.innerHTML = '';

  const data = Storage.load();

  if (State.mode === 'A') {
    title.textContent = 'もんだいすうをえらんでね';
    [
      { label: '10もん', value: '10q', total: 10 },
      { label: '20もん', value: '20q', total: 20 },
      { label: '30もん', value: '30q', total: 30 },
    ].forEach(opt => {
      const best = data.bestScores.modeA[opt.value] || 0;
      const bestText = best > 0 ? `さいこう：${best} / ${opt.total}もん` : 'きろくなし';
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.innerHTML = `<span class="option-btn-label">${opt.label}</span><span class="option-btn-best">${bestText}</span>`;
      btn.addEventListener('click', () => startQuizA(opt.value));
      container.appendChild(btn);
    });
  } else {
    title.textContent = '時間をえらんでね';
    [
      { label: '1分', value: '1m' },
      { label: '3分', value: '3m' },
      { label: '5分', value: '5m' },
    ].forEach(opt => {
      const best = data.bestScores.modeB[opt.value] || 0;
      const bestText = best > 0 ? `さいこう：${best}もん` : 'きろくなし';
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.innerHTML = `<span class="option-btn-label">${opt.label}</span><span class="option-btn-best">${bestText}</span>`;
      btn.addEventListener('click', () => startQuizB(opt.value));
      container.appendChild(btn);
    });
  }
}
document.getElementById('btn-option-back').addEventListener('click', () => showScreen('screen-difficulty'));

// ===== クイズ開始 =====
function startQuizA(option) {
  State.option = option;
  const count = parseInt(option, 10); // '10q' → 10
  State.questions = Quiz.generateQuestionList(State.difficulty, count);
  State.currentIndex = 0;
  State.score = 0;
  State.inputDigits = '';
  State.submitting = false;
  State.gameEnded = false;

  ClockSVG.resetClock();
  showScreen('screen-quiz');
  Bgm.play();
  renderQuestion();
}

function startQuizB(option) {
  State.option = option;
  const minutes = parseInt(option, 10); // '1m' → 1
  State.timeLimitMs = minutes * 60 * 1000;
  State.questions = Quiz.generateQuestionList(State.difficulty, 300); // 大量に用意
  State.currentIndex = 0;
  State.score = 0;
  State.inputDigits = '';
  State.submitting = false;
  State.gameEnded = false;

  ClockSVG.resetClock();
  showScreen('screen-quiz');
  Bgm.play();
  renderQuestion();

  // タイマー開始
  State.startTime = Date.now();
  State.timerHandle = setTimeout(endQuizB, State.timeLimitMs);
}

// ===== 問題表示 =====
function renderQuestion() {
  const q = State.questions[State.currentIndex];
  ClockSVG.drawClock(q.hour, q.minute);

  // ヘッダー更新
  if (State.mode === 'A') {
    document.getElementById('quiz-progress').textContent =
      `${State.currentIndex + 1} / ${State.questions.length}`;
  } else {
    document.getElementById('quiz-progress').textContent = `もんだい ${State.currentIndex + 1}`;
  }
  document.getElementById('quiz-score').textContent = `せいかい：${State.score}`;

  // 入力リセット
  State.inputDigits = '';
  updateAnswerDisplay();
}

function updateAnswerDisplay() {
  const el = document.getElementById('answer-display');
  el.innerHTML = Quiz.formatInputDisplay(State.inputDigits);
  el.classList.remove('flash-error', 'flash-correct');

  // 「こたえる」ボタンの活性/非活性
  const complete = Quiz.isInputComplete(State.inputDigits);
  document.getElementById('btn-answer').disabled = !complete;
}

// ===== テンキー =====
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

// ===== クイズ中断（やめる）=====
document.getElementById('btn-quiz-quit').addEventListener('click', () => {
  // cleanupQuiz は showScreen 内で呼ばれる
  showScreen('screen-option');
});

// ===== 「こたえる」ボタン =====
document.getElementById('btn-answer').addEventListener('click', submitAnswer);

function submitAnswer() {
  // 二重実行防止・入力未完了は無視
  if (State.submitting) return;
  if (!Quiz.isInputComplete(State.inputDigits)) return;

  // 自動判定タイマーをキャンセル
  if (State.autoSubmitTimer) {
    clearTimeout(State.autoSubmitTimer);
    State.autoSubmitTimer = null;
  }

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
    // タイムアップや「やめる」で既に終了していたら何もしない
    if (State.gameEnded) return;
    State.submitting = false;
    State.currentIndex++;
    if (State.mode === 'A' && State.currentIndex >= State.questions.length) {
      endQuizA();
    } else if (State.mode === 'B' && State.currentIndex >= State.questions.length) {
      // モードBで問題が尽きた場合（通常は起こらない）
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

// ===== 正解エフェクト =====
function showCorrectOverlay() {
  const overlay = document.createElement('div');
  overlay.className = 'correct-overlay';
  overlay.innerHTML = '<div class="correct-text">⭕</div>';

  // 紙吹雪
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

// ===== 不正解エフェクト =====
function showWrongOverlay() {
  const overlay = document.createElement('div');
  overlay.className = 'wrong-overlay';
  overlay.innerHTML = '<div class="wrong-text">ちがうよ！</div>';
  document.body.appendChild(overlay);
  setTimeout(() => overlay.remove(), 800);
}

// ===== クイズ終了 =====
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
  // 既に終了済みなら二重呼び出しを防ぐ
  if (State.gameEnded) return;
  cleanupQuiz();

  const total = State.currentIndex; // 出題数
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

// ===== ヘルパー関数 =====
function renderIconHTML(icon, customStyle = 'height: 1.2em; vertical-align: middle; object-fit: contain;') {
  if (icon && typeof icon === 'string' && icon.endsWith('.png')) {
    return `<img src="${icon}" alt="icon" style="${customStyle}">`;
  }
  return icon;
}

// ===== 称号解放アニメーション =====
function showTitleUnlockAnimation(titleName) {
  playSound('titleUnlock');
  return new Promise(resolve => {
    const t = Trains.getTitles().find(t => t.name === titleName);
    const overlay = document.createElement('div');
    overlay.className = 'title-unlock-overlay';
    overlay.innerHTML = `
      <div class="title-unlock-train">🚃</div>
      <div class="title-unlock-badge">
        <div class="title-unlock-label">🎉 しょうごう かいじょ！</div>
        <div class="title-unlock-name">${t ? renderIconHTML(t.icon, 'height:1.4em;vertical-align:middle;') + ' ' + t.name : titleName}</div>
        <div class="title-unlock-tap">タップしてとじる</div>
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
    // 3.5秒で自動消去
    setTimeout(dismiss, 3500);
  });
}

async function showTitleUnlockSequence(newTitles) {
  for (const titleName of newTitles) {
    await showTitleUnlockAnimation(titleName);
  }
}

// ===== 結果画面 =====
function showResult(result) {
  // 称号・スタンプ解放処理
  const { newTitles, newStamps, highestTitle } = Trains.processUnlocks(result);

  // スコア表示
  if (result.mode === 'A') {
    document.getElementById('result-score').textContent =
      `${result.score} / ${result.total}もん`;
  } else {
    document.getElementById('result-score').textContent =
      `${result.score}もん せいかい！`;
  }

  // 称号表示（最高位の解放済み称号を常時表示）
  const titleEl = document.getElementById('result-title');
  if (highestTitle) {
    const t = Trains.getTitles().find(t => t.name === highestTitle);
    titleEl.innerHTML = t ? `${renderIconHTML(t.icon)} ${t.name}` : highestTitle;
  } else {
    titleEl.innerHTML = '';
  }

  // スタンプ表示（順次ポップイン）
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

  // 称号解放アニメーションを結果画面表示後に順次再生
  if (newTitles.length > 0) {
    setTimeout(() => showTitleUnlockSequence(newTitles), 600);
  }
}

document.getElementById('btn-retry').addEventListener('click', () => {
  // 同じモード・難易度・設定でリスタート
  if (State.mode === 'A') {
    startQuizA(State.option);
  } else {
    startQuizB(State.option);
  }
});

document.getElementById('btn-result-home').addEventListener('click', () => {
  showScreen('screen-title');
});

// ===== 図鑑画面 =====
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
          <div class="zukan-item-icon"><span style="font-size:32px">❓</span></div>
          <div><div class="zukan-item-name">？？？？</div>
          <div class="zukan-item-cond">なぞのじょうけん…</div></div>`;
      } else {
        div.innerHTML = `
          <div class="zukan-item-icon">${renderIconHTML(t.icon, 'width: 100%; height: 100%; object-fit: contain;')}</div>
          <div><div class="zukan-item-name">${t.name}</div>
          <div class="zukan-item-cond">
            モードA：${t.condText.A}<br>
            モードB：${t.condText.B}
          </div></div>`;
      }
      content.appendChild(div);
    });
    const hint = document.createElement('div');
    hint.className = 'zukan-secret';
    hint.textContent = 'まだみぬしょうごうがある…？';
    content.appendChild(hint);

  } else {
    const stamps = Trains.getStamps();

    // スタンプ進捗バー
    const nonSecretStamps = stamps.filter(s => !s.secret);
    const unlockedCount = nonSecretStamps.filter(s => data.stamps.includes(s.name)).length;
    const progressPct = nonSecretStamps.length > 0
      ? Math.round((unlockedCount / nonSecretStamps.length) * 100) : 0;
    const progressEl = document.createElement('div');
    progressEl.className = 'zukan-progress';
    progressEl.innerHTML = `
      <div class="zukan-progress-label">
        <span>スタンプ</span>
        <span>${unlockedCount} / ${nonSecretStamps.length}駅</span>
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
          <div class="zukan-item-icon zukan-item-stamp"><span style="font-size:24px">❓</span></div>
          <div><div class="zukan-item-name">？？駅</div>
          <div class="zukan-item-cond">${s.condText}</div></div>`;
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
    hint.textContent = 'まだみぬスタンプがある…？';
    content.appendChild(hint);
  }
}

// ===== 効果音（Web Audio API）=====
const AudioCtx = (() => {
  let ctx = null;
  function getCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    return ctx;
  }
  return { getCtx };
})();

function playSound(type) {
  if (!soundEnabled) return;
  try {
    const ctx = AudioCtx.getCtx();

    if (type === 'correct') {
      // 明るい5音ファンファーレ: C5-E5-G5-C6-E6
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
    } else if (type === 'wrong') {
      // 2音ブザー
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.setValueAtTime(180, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.45);
    } else if (type === 'titleUnlock') {
      // 称号解放ジングル: ド・ミ・ソ・ド・ミ・ソ・ド（上昇ファンファーレ）
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093];
      notes.forEach((freq, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        o.frequency.value = freq;
        o.type = 'sine';
        const t = ctx.currentTime + i * 0.12;
        g.gain.setValueAtTime(0.2, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        o.start(t);
        o.stop(t + 0.22);
      });
    }
  } catch {
    // AudioContext未サポート環境では無視
  }
}
