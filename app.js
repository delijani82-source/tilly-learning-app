/* =======================================================
   TILLY'S MAGICAL WORLD — app.js
   Full vanilla JS — no frameworks, no build tools
   ======================================================= */

'use strict';

// =====================================================
// CONSTANTS
// =====================================================

const STORAGE_KEY = 'tillyAppData';
const XP_PER_CORRECT = 10;
const XP_PER_LEVEL = 100;
const WORD_SHOW_SECONDS = 3;
const WORDS_BEFORE_SUMMARY = 5;

const LEVEL_TITLES = [
  '',                       // 0 (unused)
  'Apprentice Fairy',       // 1
  'Flower Keeper',          // 2
  'Forest Friend',          // 3
  'Star Collector',         // 4
  'Moon Dancer',            // 5
  'Rainbow Rider',          // 6
  'Crystal Mage',           // 7
  'Dragon Tamer',           // 8
  'Unicorn Knight',         // 9
  'Princess (Max Level!)',  // 10
];

const CORRECT_MESSAGES = [
  'MAGICAL TILLY!',
  'SPARKLE POWER!',
  'YOU\'RE A PRINCESS PRODIGY!',
  'UNICORN APPROVED!',
  'ENCHANTING SPELLING!',
  'PURE MAGIC TILLY!',
  'THAT\'S ROYALLY BRILLIANT!',
  'YOUR UNICORN IS PROUD!',
  'WIZARD LEVEL MATHS!',
  'THAT ANSWER WAS PURE GOLD!',
  'YOUR UNICORN IS DANCING WITH JOY!',
  'THAT WAS ENCHANTING WORK!',
  'EVEN DRAGONS COULDN\'T STOP YOU!',
  'A TRUE PRINCESS ALWAYS SHINES!',
];

const WRONG_MESSAGES = [
  'A TRUE PRINCESS NEVER GIVES UP!',
  'A TRUE PRINCESS ALWAYS TRIES AGAIN!',
  'ALMOST! YOUR MAGIC IS GROWING!',
  'NOT QUITE — YOU\'VE GOT THIS, TILLY!',
  'KEEP SPARKLING — YOU\'RE DOING GREAT!',
  'EVEN DRAGONS COULDN\'T STOP YOU!',
];

const ASCII_ART = [
  // Unicorn
  `  /\\_/\\
 ( o.o )
  > ^ <
🦄 UNICORN!`,

  // Shooting star
  `    *
   ***
  *****
 *******
  *****
   ***
SHOOTING STAR!`,

  // Princess crown
  `  ♛ ♛ ♛
 PRINCESS
  ♛ ♛ ♛`,

  // Magic sparkles
  `  ✨✨✨
  MAGIC!
  ✨✨✨`,
];

// =====================================================
// WORD LISTS
// =====================================================

const WORD_LISTS = {
  tier1: ['bed','big','bit','bun','but','can','cap','cup','cut','did',
          'dig','dog','dot','dug','fan','fat','fit','fun','get','got',
          'gum','gun','gut','had','ham'],
  tier2: ['bake','came','cape','cave','cute','daze','dime','dive','dome','dune',
          'face','fade','fake','fame','fare','fate','file','fine','game','gate',
          'give','hike','hole','hope','huge'],
  tier3: ['chair','check','chest','chief','child','chill','china','chips','choir','chose',
          'chunk','clamp','clang','clank','clash','clasp','class','clean','clear','clerk',
          'click','cliff','climb','cling','clip'],
  tier4: ['about','above','again','allow','angel','any','below','bring','build','class',
          'climb','close','could','earth','eight','enjoy','every','fault','field','float',
          'floor','found','front','fruit','ghost'],
};

function getWordListForLevel(level) {
  if (level <= 2) return WORD_LISTS.tier1;
  if (level <= 4) return WORD_LISTS.tier2;
  if (level <= 6) return WORD_LISTS.tier3;
  return WORD_LISTS.tier4;
}

// =====================================================
// MATHS QUESTION GENERATOR
// =====================================================

function generateMathsQuestion(level) {
  // Pick operation weighted by variety
  const ops = ['+', '-', '×', '÷'];
  const op = ops[Math.floor(Math.random() * ops.length)];

  let a, b, answer, opName;

  if (level <= 4) {
    // Single digit only
    switch (op) {
      case '+':
        a = rand(1, 9); b = rand(1, 9);
        answer = a + b; opName = 'addition'; break;
      case '-':
        a = rand(2, 9); b = rand(1, a);
        answer = a - b; opName = 'subtraction'; break;
      case '×':
        a = rand(1, 5); b = rand(1, 5);
        answer = a * b; opName = 'multiplication'; break;
      case '÷':
        b = rand(1, 5); answer = rand(1, 5); a = b * answer;
        opName = 'division'; break;
    }
  } else if (level <= 7) {
    // Mix of single and 2-digit (up to 50)
    switch (op) {
      case '+':
        a = rand(1, 50); b = rand(1, 50);
        answer = a + b; opName = 'addition'; break;
      case '-':
        a = rand(10, 50); b = rand(1, a);
        answer = a - b; opName = 'subtraction'; break;
      case '×':
        a = rand(1, 9); b = rand(1, 9);
        answer = a * b; opName = 'multiplication'; break;
      case '÷':
        b = rand(1, 9); answer = rand(1, 9); a = b * answer;
        opName = 'division'; break;
    }
  } else {
    // 2-digit addition/subtraction up to 99, times tables up to 10×10
    switch (op) {
      case '+':
        a = rand(10, 99); b = rand(1, 99 - a);
        answer = a + b; opName = 'addition'; break;
      case '-':
        a = rand(20, 99); b = rand(1, a - 1);
        answer = a - b; opName = 'subtraction'; break;
      case '×':
        a = rand(1, 10); b = rand(1, 10);
        answer = a * b; opName = 'multiplication'; break;
      case '÷':
        b = rand(1, 10); answer = rand(1, 10); a = b * answer;
        opName = 'division'; break;
    }
  }

  return {
    a, b, op, answer, opName,
    display: `${a} ${op} ${b} = ?`
  };
}

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// =====================================================
// DATA / PERSISTENCE
// =====================================================

function defaultData() {
  return {
    xp: 0,
    level: 1,
    spelling: {
      attempted: 0,
      correct: 0,
      wrongWords: [],
    },
    maths: {
      attempted: 0,
      correct: 0,
      byOperation: {
        addition:       { attempted: 0, correct: 0 },
        subtraction:    { attempted: 0, correct: 0 },
        multiplication: { attempted: 0, correct: 0 },
        division:       { attempted: 0, correct: 0 },
      },
    },
    sessions: [],
  };
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultData();
    const parsed = JSON.parse(raw);
    // Merge to ensure all keys exist (forward-compat)
    const def = defaultData();
    return deepMerge(def, parsed);
  } catch {
    return defaultData();
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(App.data));
}

function deepMerge(target, source) {
  const out = Object.assign({}, target);
  for (const key of Object.keys(source)) {
    if (
      source[key] !== null &&
      typeof source[key] === 'object' &&
      !Array.isArray(source[key]) &&
      key in target &&
      typeof target[key] === 'object' &&
      !Array.isArray(target[key])
    ) {
      out[key] = deepMerge(target[key], source[key]);
    } else {
      out[key] = source[key];
    }
  }
  return out;
}

// =====================================================
// LEVEL / XP HELPERS
// =====================================================

function levelFromXP(xp) {
  const lvl = Math.floor(xp / XP_PER_LEVEL) + 1;
  return Math.min(lvl, 10);
}

function xpIntoCurrentLevel(xp) {
  return xp % XP_PER_LEVEL;
}

function xpProgressPct(xp) {
  return xpIntoCurrentLevel(xp);  // out of 100
}

function getLevelTitle(level) {
  return LEVEL_TITLES[Math.min(level, 10)] || LEVEL_TITLES[10];
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// =====================================================
// DOM HELPERS
// =====================================================

function $(id) { return document.getElementById(id); }

function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const el = $(`screen-${name}`);
  if (el) el.classList.add('active');
  window.scrollTo(0, 0);
}

function flashElement(el, type) {
  el.classList.remove('flash-green', 'flash-red');
  // Force reflow
  void el.offsetWidth;
  el.classList.add(type === 'correct' ? 'flash-green' : 'flash-red');
}

// =====================================================
// HOME SCREEN
// =====================================================

function updateHomeScreen() {
  const d = App.data;
  $('home-xp').textContent = d.xp;
  $('home-level-title').textContent = `Level ${d.level} — ${getLevelTitle(d.level)}`;
  const pct = xpProgressPct(d.xp);
  $('home-xp-bar').style.width = `${pct}%`;
  $('home-xp-next').textContent = (Math.floor(d.xp / XP_PER_LEVEL) + 1) * XP_PER_LEVEL;
}

// =====================================================
// XP + LEVEL-UP
// =====================================================

function awardXP(amount) {
  const d = App.data;
  const oldLevel = d.level;
  d.xp += amount;
  d.level = levelFromXP(d.xp);
  saveData();
  return d.level > oldLevel ? d.level : null;  // return new level if levelled up
}

function spawnParticles() {
  const container = $('pixel-particles');
  container.innerHTML = '';
  const colors = ['#FFD700', '#E91E8C', '#9B59B6', '#87CEEB', '#ffffff', '#FF69B4'];
  for (let i = 0; i < 40; i++) {
    const p = document.createElement('div');
    p.className = 'pixel-particle';
    const x = rand(10, 90);
    const y = rand(10, 90);
    const tx = (rand(0, 200) - 100) + 'px';
    const ty = (rand(0, 200) - 100) + 'px';
    p.style.cssText = `
      left:${x}%;
      top:${y}%;
      background:${pickRandom(colors)};
      --tx:${tx};
      --ty:${ty};
      animation-duration:${(Math.random() * 0.8 + 0.6).toFixed(2)}s;
      animation-delay:${(Math.random() * 0.4).toFixed(2)}s;
    `;
    container.appendChild(p);
  }
}

function showLevelUp(newLevel) {
  $('levelup-new-level').textContent = getLevelTitle(newLevel);
  $('levelup-level-num').textContent = `Level ${newLevel}`;
  $('levelup-ascii').textContent = pickRandom(ASCII_ART);
  spawnParticles();
  App._levelUpPendingScreen = App._currentScreen;
  showScreen('levelup');
}

// =====================================================
// SPELLING MODULE
// =====================================================

const SpellingModule = (function () {
  let currentWord = '';
  let countdownTimer = null;
  let sessionCorrect = 0;
  let sessionAttempted = 0;
  let sessionXP = 0;
  let wordQueue = [];
  let wordsThisRound = 0;  // counter toward summary

  function getWordQueue() {
    const list = getWordListForLevel(App.data.level);
    // Shuffle a copy
    const shuffled = [...list].sort(() => Math.random() - 0.5);
    return shuffled;
  }

  function start() {
    sessionCorrect = 0;
    sessionAttempted = 0;
    sessionXP = 0;
    wordsThisRound = 0;
    wordQueue = getWordQueue();
    $('spell-session-xp').textContent = '0';
    updateProgressBar();
    showNextWord();
  }

  function showNextWord() {
    if (wordQueue.length === 0) {
      wordQueue = getWordQueue();
    }
    currentWord = wordQueue.shift();

    // Update progress display
    updateProgressText();

    // Phase: Show word
    showPhase('show');
    $('spell-word-display').textContent = currentWord.toUpperCase();

    let count = WORD_SHOW_SECONDS;
    $('spell-countdown').textContent = count;

    clearInterval(countdownTimer);
    countdownTimer = setInterval(() => {
      count--;
      if (count <= 0) {
        clearInterval(countdownTimer);
        showPhase('input');
        $('spell-input').value = '';
        $('spell-input').focus();
        // Show blank letter placeholders
        $('spell-hint-area').textContent = '_ '.repeat(currentWord.length).trim();
      } else {
        $('spell-countdown').textContent = count;
      }
    }, 1000);
  }

  function submitAnswer() {
    const typed = $('spell-input').value.trim().toLowerCase();
    if (!typed) return;

    const correct = typed === currentWord.toLowerCase();
    sessionAttempted++;
    wordsThisRound++;
    App.data.spelling.attempted++;

    let xpEarned = 0;
    if (correct) {
      sessionCorrect++;
      App.data.spelling.correct++;
      xpEarned = XP_PER_CORRECT;
      sessionXP += xpEarned;
      $('spell-session-xp').textContent = sessionXP;
    } else {
      // Track wrong words (avoid duplicates)
      if (!App.data.spelling.wrongWords.includes(currentWord)) {
        App.data.spelling.wrongWords.push(currentWord);
      }
    }

    updateProgressBar();

    // Show feedback
    showPhase('feedback');
    const panel = $('spell-feedback-panel');
    panel.className = 'mc-panel feedback-panel ' + (correct ? 'correct' : 'wrong');
    $('spell-feedback-icon').textContent = correct ? '✅' : '❌';
    $('spell-feedback-message').textContent = correct
      ? pickRandom(CORRECT_MESSAGES)
      : pickRandom(WRONG_MESSAGES);
    $('spell-feedback-xp').textContent = correct ? `+${xpEarned} XP` : '+0 XP';
    $('spell-feedback-word').textContent = correct
      ? currentWord.toUpperCase()
      : `Correct: ${currentWord.toUpperCase()}`;

    flashElement(panel, correct ? 'correct' : 'wrong');

    // Award XP and check level up
    if (xpEarned > 0) {
      const newLevel = awardXP(xpEarned);
      if (newLevel) {
        App._pendingLevelUp = newLevel;
      }
    } else {
      saveData();
    }
  }

  function nextWord() {
    // Check pending level up first
    if (App._pendingLevelUp) {
      const lvl = App._pendingLevelUp;
      App._pendingLevelUp = null;
      App._currentScreen = 'spelling';
      showLevelUp(lvl);
      return;
    }

    // Show summary every N words
    if (wordsThisRound > 0 && wordsThisRound % WORDS_BEFORE_SUMMARY === 0) {
      showSummary();
      return;
    }
    showNextWord();
  }

  function showSummary() {
    showPhase('summary');
    const acc = sessionAttempted > 0
      ? Math.round((sessionCorrect / sessionAttempted) * 100)
      : 0;
    $('spell-summary-stats').innerHTML = `
      Words answered: <strong>${sessionAttempted}</strong><br>
      Correct: <strong style="color:var(--mint)">${sessionCorrect}</strong><br>
      XP earned: <strong style="color:var(--gold)">${sessionXP} XP</strong><br>
      Accuracy: <strong style="color:var(--sky)">${acc}%</strong>
    `;
  }

  function continueSessions() {
    showNextWord();
  }

  function showPhase(phase) {
    ['show', 'input', 'feedback', 'summary'].forEach(p => {
      const el = $(`spell-phase-${p}`);
      if (el) el.classList.add('hidden');
    });
    const target = $(`spell-phase-${phase}`);
    if (target) target.classList.remove('hidden');
  }

  function updateProgressText() {
    $('spell-progress-text').textContent = `Level ${App.data.level} — ${getLevelTitle(App.data.level)}`;
  }

  function updateProgressBar() {
    const pct = xpProgressPct(App.data.xp);
    $('spell-mini-xp-bar').style.width = `${pct}%`;
  }

  function saveSession() {
    if (sessionAttempted === 0) return;
    const acc = Math.round((sessionCorrect / sessionAttempted) * 100);
    App.data.sessions.unshift({
      date: new Date().toLocaleDateString('en-GB'),
      subject: 'Spelling',
      score: `${sessionCorrect}/${sessionAttempted}`,
      accuracy: acc,
      xp: sessionXP,
    });
    if (App.data.sessions.length > 5) App.data.sessions = App.data.sessions.slice(0, 5);
    saveData();
  }

  return { start, submitAnswer, nextWord, continueSessions, saveSession };
})();

// =====================================================
// MATHS MODULE
// =====================================================

const MathsModule = (function () {
  let currentQuestion = null;
  let sessionCorrect = 0;
  let sessionAttempted = 0;
  let sessionXP = 0;

  function start() {
    sessionCorrect = 0;
    sessionAttempted = 0;
    sessionXP = 0;
    $('math-session-xp').textContent = '0';
    updateProgressBar();
    showNextQuestion();
  }

  function showNextQuestion() {
    currentQuestion = generateMathsQuestion(App.data.level);
    $('math-equation').textContent = currentQuestion.display;
    $('math-input').value = '';
    showPhase('question');
    $('math-progress-text').textContent = `Q${sessionAttempted + 1} — Level ${App.data.level}`;
    setTimeout(() => $('math-input').focus(), 50);
  }

  function submitAnswer() {
    const raw = $('math-input').value.trim();
    if (raw === '') return;
    const typed = parseInt(raw, 10);
    if (isNaN(typed)) return;

    const correct = typed === currentQuestion.answer;
    sessionAttempted++;
    App.data.maths.attempted++;
    App.data.maths.byOperation[currentQuestion.opName].attempted++;

    let xpEarned = 0;
    if (correct) {
      sessionCorrect++;
      App.data.maths.correct++;
      App.data.maths.byOperation[currentQuestion.opName].correct++;
      xpEarned = XP_PER_CORRECT;
      sessionXP += xpEarned;
      $('math-session-xp').textContent = sessionXP;
    }

    updateProgressBar();
    $('math-progress-text').textContent = `Q${sessionAttempted} — ${sessionCorrect} correct`;

    // Show feedback
    showPhase('feedback');
    const panel = $('math-feedback-panel');
    panel.className = 'mc-panel feedback-panel ' + (correct ? 'correct' : 'wrong');
    $('math-feedback-icon').textContent = correct ? '✅' : '❌';
    $('math-feedback-message').textContent = correct
      ? pickRandom(CORRECT_MESSAGES)
      : pickRandom(WRONG_MESSAGES);
    $('math-feedback-xp').textContent = correct ? `+${xpEarned} XP` : '+0 XP';

    const fullEq = currentQuestion.display.replace('?', currentQuestion.answer);
    $('math-feedback-equation').textContent = correct
      ? fullEq
      : `Answer: ${fullEq}`;

    flashElement(panel, correct ? 'correct' : 'wrong');

    if (xpEarned > 0) {
      const newLevel = awardXP(xpEarned);
      if (newLevel) App._pendingLevelUp = newLevel;
    } else {
      saveData();
    }
  }

  function nextQuestion() {
    if (App._pendingLevelUp) {
      const lvl = App._pendingLevelUp;
      App._pendingLevelUp = null;
      App._currentScreen = 'maths';
      showLevelUp(lvl);
      return;
    }
    showNextQuestion();
  }

  function showPhase(phase) {
    ['question', 'feedback'].forEach(p => {
      const el = $(`math-phase-${p}`);
      if (el) el.classList.add('hidden');
    });
    const target = $(`math-phase-${phase}`);
    if (target) target.classList.remove('hidden');
  }

  function updateProgressBar() {
    const pct = xpProgressPct(App.data.xp);
    $('math-mini-xp-bar').style.width = `${pct}%`;
  }

  function saveSession() {
    if (sessionAttempted === 0) return;
    const acc = Math.round((sessionCorrect / sessionAttempted) * 100);
    App.data.sessions.unshift({
      date: new Date().toLocaleDateString('en-GB'),
      subject: 'Maths',
      score: `${sessionCorrect}/${sessionAttempted}`,
      accuracy: acc,
      xp: sessionXP,
    });
    if (App.data.sessions.length > 5) App.data.sessions = App.data.sessions.slice(0, 5);
    saveData();
  }

  return { start, submitAnswer, nextQuestion, saveSession };
})();

// =====================================================
// PARENT DASHBOARD
// =====================================================

function renderParentDashboard() {
  const d = App.data;

  $('p-level').textContent = d.level;
  $('p-level-title').textContent = getLevelTitle(d.level);
  $('p-xp').textContent = `${d.xp} XP`;

  // Spelling
  $('p-spell-attempted').textContent = d.spelling.attempted;
  $('p-spell-correct').textContent = d.spelling.correct;
  const spellAcc = d.spelling.attempted > 0
    ? Math.round((d.spelling.correct / d.spelling.attempted) * 100)
    : 0;
  $('p-spell-accuracy').textContent = `${spellAcc}%`;

  const wrongEl = $('p-spell-wrong');
  if (d.spelling.wrongWords.length === 0) {
    wrongEl.innerHTML = '<span style="color:var(--text-dim);font-size:18px;font-family:Nunito,sans-serif">None yet!</span>';
  } else {
    wrongEl.innerHTML = d.spelling.wrongWords
      .map(w => `<span class="wrong-word-tag">${w}</span>`)
      .join('');
  }

  // Maths
  $('p-math-attempted').textContent = d.maths.attempted;
  $('p-math-correct').textContent = d.maths.correct;
  const mathAcc = d.maths.attempted > 0
    ? Math.round((d.maths.correct / d.maths.attempted) * 100)
    : 0;
  $('p-math-accuracy').textContent = `${mathAcc}%`;

  const ops = d.maths.byOperation;
  $('p-op-add').textContent = `${ops.addition.correct}/${ops.addition.attempted}`;
  $('p-op-sub').textContent = `${ops.subtraction.correct}/${ops.subtraction.attempted}`;
  $('p-op-mul').textContent = `${ops.multiplication.correct}/${ops.multiplication.attempted}`;
  $('p-op-div').textContent = `${ops.division.correct}/${ops.division.attempted}`;

  // Sessions
  const sessEl = $('p-sessions');
  if (!d.sessions || d.sessions.length === 0) {
    sessEl.innerHTML = '<div class="no-sessions">No sessions yet — get learning!</div>';
  } else {
    sessEl.innerHTML = d.sessions.map(s => `
      <div class="session-item">
        <span class="session-date">${s.date}</span>
        <span class="session-subject">${s.subject.toUpperCase()}</span>
        <span class="session-score">${s.score} (${s.accuracy}%)</span>
        <span class="session-xp-earned">+${s.xp} XP</span>
      </div>
    `).join('');
  }
}

// =====================================================
// MAIN APP CONTROLLER
// =====================================================

const App = {
  data: null,
  spelling: SpellingModule,
  maths: MathsModule,
  _pendingLevelUp: null,
  _currentScreen: 'home',
  _levelUpPendingScreen: 'home',

  init() {
    this.data = loadData();
    // Ensure level is synced with XP
    this.data.level = levelFromXP(this.data.xp);
    updateHomeScreen();
    showScreen('home');
    this._bindEnterKeys();
  },

  goHome() {
    // Save current session before leaving
    if (this._currentScreen === 'spelling') SpellingModule.saveSession();
    if (this._currentScreen === 'maths') MathsModule.saveSession();
    this._currentScreen = 'home';
    updateHomeScreen();
    showScreen('home');
  },

  goTo(dest) {
    this._currentScreen = dest;
    showScreen(dest);

    if (dest === 'spelling') {
      SpellingModule.start();
    } else if (dest === 'maths') {
      MathsModule.start();
    } else if (dest === 'parent-auth') {
      $('parent-password-input').value = '';
      $('auth-error').classList.add('hidden');
      setTimeout(() => $('parent-password-input').focus(), 100);
    }
  },

  checkParentPassword() {
    const val = $('parent-password-input').value;
    if (val === 'parent123') {
      $('auth-error').classList.add('hidden');
      renderParentDashboard();
      showScreen('parent');
      this._currentScreen = 'parent';
    } else {
      $('auth-error').classList.remove('hidden');
      $('parent-password-input').value = '';
      $('parent-password-input').focus();
      // Re-animate
      const err = $('auth-error');
      err.style.animation = 'none';
      void err.offsetWidth;
      err.style.animation = '';
    }
  },

  dismissLevelUp() {
    updateHomeScreen();
    showScreen(this._levelUpPendingScreen || 'home');
  },

  resetProgress() {
    const confirmed = window.confirm(
      'Are you sure you want to reset ALL of Tilly\'s progress?\nThis cannot be undone!'
    );
    if (!confirmed) return;
    this.data = defaultData();
    saveData();
    renderParentDashboard();
    alert('Progress has been reset.');
  },

  _bindEnterKeys() {
    // Spelling input: Enter = submit
    const spellInput = $('spell-input');
    spellInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') SpellingModule.submitAnswer();
    });

    // Maths input: Enter = submit
    const mathInput = $('math-input');
    mathInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') MathsModule.submitAnswer();
    });
  },
};

// =====================================================
// BOOT
// =====================================================
document.addEventListener('DOMContentLoaded', () => App.init());
