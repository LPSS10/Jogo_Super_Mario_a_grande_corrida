const board = document.querySelector('.game-board');
const mario = document.querySelector('.mario');
const pipe = document.querySelector('.pipe');
const cloud = document.querySelector('.cloud');

const startScreen = document.querySelector('#start-screen');
const gameOverScreen = document.querySelector('#game-over-screen');

const diffButtons = document.querySelectorAll('.diff-btn');
const startButton = document.querySelector('#start-btn');
const restartButton = document.querySelector('#restart-btn');
const menuButton = document.querySelector('#menu-btn');
const soundButton = document.querySelector('#sound-btn');

const difficultyLabel = document.querySelector('#difficulty-label');
const scoreEl = document.querySelector('#score');
const bestEl = document.querySelector('#best');
const weatherLabel = document.querySelector('#weather-label');

const finalDifficultyEl = document.querySelector('#final-difficulty');
const finalScoreEl = document.querySelector('#final-score');
const finalBestEl = document.querySelector('#final-best');

const DIFFICULTIES = {
    easy: {
        label: 'Fácil',
        durationDesktop: '2.05s',
        durationMobile: '1.55s',
        scoreMultiplier: 0.8
    },
    medium: {
        label: 'Médio',
        durationDesktop: '1.6s',
        durationMobile: '1.2s',
        scoreMultiplier: 1.0
    },
    hard: {
        label: 'Difícil',
        durationDesktop: '1.15s',
        durationMobile: '0.9s',
        scoreMultiplier: 1.4
    }
};

const WEATHER_MODES = [
    { id: 'day',    label: 'Dia',            className: '' },
    { id: 'sunset', label: 'Final de tarde', className: 'weather-sunset' },
    { id: 'night',  label: 'Noite',          className: 'weather-night' },
    { id: 'rain',   label: 'Chuva',          className: 'weather-rain' }
];

const WEATHER_FIRST_THRESHOLD = 600;
const WEATHER_STEP = 600;

const BEST_KEY = 'mario_runner_best_v1';
const SOUND_KEY = 'mario_runner_sound_v1';

let bestScore = Math.floor(Number(localStorage.getItem(BEST_KEY) || 0));
let soundEnabled = localStorage.getItem(SOUND_KEY) !== 'false';
let currentDifficulty = 'medium';
let currentWeather = 'day';
let nextWeatherThreshold = WEATHER_FIRST_THRESHOLD;

let gameState = 'menu'; // 'menu' | 'playing' | 'gameover'
let score = 0;
let elapsed = 0;
let isJumping = false;
let jumpTimeout = null;
let rafId = null;
let lastTime = 0;
let pipePassed = false;
let gameOverAt = 0;

// --- Sistema de áudio (Web Audio API, sem ficheiros externos) ---
let audioCtx = null;
let bgmInterval = null;
let bgmStep = 0;

const BGM_NOTES = [
    330, 330, 0, 330, 0, 262, 330, 0,
    392, 0, 0, 0, 196, 0, 0, 0
];

const ensureAudioContext = () => {
    if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) {
            audioCtx = new AudioContextClass();
        }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
    }
    return audioCtx;
};

const playTone = (freq, duration, type = 'square', volume = 0.08, delay = 0, slideTo = null) => {
    if (!soundEnabled) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
};

const sfxJump = () => playTone(260, 0.16, 'square', 0.07, 0, 620);
const sfxScore = () => {
    playTone(987.77, 0.07, 'square', 0.06, 0);
    playTone(1318.51, 0.14, 'square', 0.06, 0.07);
};
const sfxRecord = () => {
    playTone(523.25, 0.08, 'triangle', 0.09, 0);
    playTone(659.25, 0.08, 'triangle', 0.09, 0.08);
    playTone(783.99, 0.08, 'triangle', 0.09, 0.16);
    playTone(1046.5, 0.22, 'triangle', 0.09, 0.24);
};
const sfxGameOver = () => {
    playTone(392, 0.12, 'sawtooth', 0.08, 0);
    playTone(349.23, 0.12, 'sawtooth', 0.08, 0.12);
    playTone(329.63, 0.12, 'sawtooth', 0.08, 0.24);
    playTone(261.63, 0.35, 'sawtooth', 0.08, 0.36, 130);
};

const startBgm = () => {
    stopBgm();
    if (!soundEnabled || gameState !== 'playing') return;

    bgmStep = 0;
    bgmInterval = setInterval(() => {
        if (!soundEnabled || gameState !== 'playing') return;
        const note = BGM_NOTES[bgmStep % BGM_NOTES.length];
        if (note > 0) {
            playTone(note, 0.11, 'triangle', 0.03);
        }
        bgmStep += 1;
    }, 180);
};

const stopBgm = () => {
    clearInterval(bgmInterval);
    bgmInterval = null;
};

const updateSoundButton = () => {
    if (!soundButton) return;
    soundButton.textContent = soundEnabled ? 'Som: ON' : 'Som: OFF';
};

const toggleSound = () => {
    soundEnabled = !soundEnabled;
    localStorage.setItem(SOUND_KEY, String(soundEnabled));
    updateSoundButton();

    if (soundEnabled) {
        ensureAudioContext();
        startBgm();
    } else {
        stopBgm();
    }
};

// --- Clima dinâmico ---
const setWeather = (weatherId) => {
    const mode = WEATHER_MODES.find((w) => w.id === weatherId) || WEATHER_MODES[0];
    currentWeather = mode.id;

    if (board) {
        board.classList.remove('weather-sunset', 'weather-night', 'weather-rain');
        if (mode.className) {
            board.classList.add(mode.className);
        }
        void board.offsetWidth;
    }
    if (weatherLabel) {
        weatherLabel.textContent = mode.label;
    }
};

const randomizeWeather = () => {
    const pool = WEATHER_MODES.filter((w) => w.id !== 'day' && w.id !== currentWeather);
    if (!pool.length) return;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    setWeather(chosen.id);
};

window.setWeather = setWeather;
window.randomizeWeather = randomizeWeather;

// --- Lógica do jogo ---
localStorage.setItem(BEST_KEY, String(bestScore));
if (bestEl) bestEl.textContent = String(bestScore);
updateSoundButton();

const getPipeDuration = () => {
    const cfg = DIFFICULTIES[currentDifficulty];
    return window.innerWidth <= 620 ? cfg.durationMobile : cfg.durationDesktop;
};

const applyDifficulty = (difficulty) => {
    if (!DIFFICULTIES[difficulty]) return;
    currentDifficulty = difficulty;
    if (difficultyLabel) difficultyLabel.textContent = DIFFICULTIES[difficulty].label;

    diffButtons.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.difficulty === difficulty);
    });

    if (board) board.style.setProperty('--pipe-duration', getPipeDuration());
};

const resetPipeAnimation = (pauseAfterReset = false) => {
    if (!pipe || !board) return;
    pipe.classList.remove('paused');
    pipe.style.animation = 'none';
    pipe.style.left = '';
    pipe.style.right = '';
    void pipe.offsetWidth;
    pipe.style.animation = '';
    board.style.setProperty('--pipe-duration', getPipeDuration());

    if (pauseAfterReset) {
        pipe.classList.add('paused');
    }
};

const resetMarioVisuals = () => {
    clearTimeout(jumpTimeout);
    isJumping = false;
    if (!mario) return;
    mario.classList.remove('jump');
    mario.src = 'assets/imgs/mario.gif';
    mario.style.width = '';
    mario.style.bottom = '0px';
    mario.style.marginLeft = '';
};

const triggerJump = () => {
    if (gameState !== 'playing' || isJumping || !mario) return;

    isJumping = true;
    mario.classList.add('jump');
    sfxJump();

    jumpTimeout = setTimeout(() => {
        mario.classList.remove('jump');
        isJumping = false;
    }, 550);
};

const rectsOverlap = (a, b, padX = 28, padY = 14) => (
    a.right - padX > b.left + padX &&
    a.left + padX < b.right - padX &&
    a.bottom - padY > b.top + padY &&
    a.top + padY < b.bottom - padY
);

const startGame = () => {
    cancelAnimationFrame(rafId);
    ensureAudioContext();

    gameState = 'playing';
    score = 0;
    elapsed = 0;
    lastTime = 0;
    pipePassed = false;
    nextWeatherThreshold = WEATHER_FIRST_THRESHOLD;
    if (scoreEl) scoreEl.textContent = '0';

    setWeather('day');
    startScreen?.classList.remove('active');
    gameOverScreen?.classList.remove('active');

    resetMarioVisuals();
    cloud?.classList.remove('paused');
    resetPipeAnimation(false);

    startBgm();
    rafId = requestAnimationFrame(update);
};

const showMenu = () => {
    cancelAnimationFrame(rafId);
    stopBgm();
    gameState = 'menu';
    nextWeatherThreshold = WEATHER_FIRST_THRESHOLD;

    setWeather('day');
    gameOverScreen?.classList.remove('active');
    startScreen?.classList.add('active');

    resetMarioVisuals();
    cloud?.classList.add('paused');
    resetPipeAnimation(true);
};

const endGame = () => {
    cancelAnimationFrame(rafId);
    stopBgm();
    gameState = 'gameover';
    gameOverAt = performance.now();

    if (pipe && board && mario) {
        const pipeRect = pipe.getBoundingClientRect();
        const boardRect = board.getBoundingClientRect();
        const marioBottom = parseFloat(getComputedStyle(mario).bottom) || 0;

        pipe.classList.add('paused');
        cloud?.classList.add('paused');

        pipe.style.right = 'auto';
        pipe.style.left = `${pipeRect.left - boardRect.left}px`;

        clearTimeout(jumpTimeout);
        isJumping = false;
        mario.classList.remove('jump');
        mario.style.bottom = `${marioBottom}px`;
        mario.src = 'assets/imgs/game-over.png';
        mario.style.width = '70px';
        mario.style.marginLeft = '35px';
    }

    const finalScore = Math.floor(score);
    const beatRecord = finalScore > bestScore;

    if (beatRecord) {
        bestScore = finalScore;
        localStorage.setItem(BEST_KEY, String(bestScore));
        if (bestEl) bestEl.textContent = String(bestScore);
        sfxRecord();
    } else {
        sfxGameOver();
    }

    if (finalDifficultyEl) finalDifficultyEl.textContent = DIFFICULTIES[currentDifficulty].label;
    if (finalScoreEl) finalScoreEl.textContent = String(finalScore);
    if (finalBestEl) finalBestEl.textContent = String(bestScore);

    gameOverScreen?.classList.add('active');
};

const update = (now) => {
    if (gameState !== 'playing') return;

    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0;
    lastTime = now;
    elapsed += dt;

    const mult = DIFFICULTIES[currentDifficulty].scoreMultiplier;
    score += dt * 10 * mult;

    const marioRect = mario?.getBoundingClientRect();
    const pipeRect = pipe?.getBoundingClientRect();

    if (marioRect && pipeRect) {
        if (!pipePassed && pipeRect.right < marioRect.left) {
            pipePassed = true;
            score += 25 * mult;
            sfxScore();
        }
        if (pipeRect.left > marioRect.right) {
            pipePassed = false;
        }
    }

    const currentIntScore = Math.floor(score);
    if (scoreEl) scoreEl.textContent = String(currentIntScore);

    if (currentIntScore >= nextWeatherThreshold) {
        randomizeWeather();
        while (currentIntScore >= nextWeatherThreshold) {
            nextWeatherThreshold += WEATHER_STEP;
        }
    }

    if (elapsed > 0.5 && marioRect && pipeRect && rectsOverlap(marioRect, pipeRect)) {
        endGame();
        return;
    }

    rafId = requestAnimationFrame(update);
};

// Eventos
diffButtons.forEach((btn) => {
    btn.addEventListener('click', () => applyDifficulty(btn.dataset.difficulty));
});

soundButton?.addEventListener('click', toggleSound);
startButton?.addEventListener('click', startGame);
restartButton?.addEventListener('click', startGame);
menuButton?.addEventListener('click', showMenu);

document.addEventListener('keydown', (e) => {
    if (gameState === 'playing') {
        if ((e.code === 'Space' || e.code === 'ArrowUp') && !e.repeat) {
            e.preventDefault();
            triggerJump();
        }
        return;
    }

    if (gameState === 'gameover') {
        if (e.repeat) return;
        if (performance.now() - gameOverAt < 450) return;
        e.preventDefault();
        startGame();
    }
});

document.addEventListener('touchstart', (e) => {
    if (e.target.closest('button')) return;

    if (gameState === 'playing') {
        triggerJump();
        return;
    }

    if (gameState === 'gameover') {
        if (performance.now() - gameOverAt < 450) return;
        startGame();
    }
}, { passive: true });

gameOverScreen?.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    if (performance.now() - gameOverAt < 450) return;
    startGame();
});

window.addEventListener('resize', () => {
    if (board) board.style.setProperty('--pipe-duration', getPipeDuration());
});

applyDifficulty('medium');
setWeather('day');