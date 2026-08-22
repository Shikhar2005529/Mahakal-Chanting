// ==========================================
// 1. STATE MANAGEMENT & LOCAL STORAGE
// ==========================================
let appData = {
    date: new Date().toLocaleDateString(),
    dailyCount: 0,
    malaCount: 0,
    allTimeCount: 0,
    streak: 0,
    targetMala: 1,
    selectedMantra: "ॐ नमः शिवाय"
};

function loadData() {
    const savedData = localStorage.getItem('mahakalAppData');
    if (savedData) {
        let parsed = JSON.parse(savedData);
        const today = new Date().toLocaleDateString();
        if (parsed.date !== today) {
            let yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            if (parsed.date === yesterday.toLocaleDateString()) {
                parsed.streak = (parsed.streak || 0) + 1;
            } else {
                parsed.streak = 0;
            }
            parsed.date = today;
            parsed.dailyCount = 0;
            parsed.malaCount = 0;
        }
        appData = { ...appData, ...parsed };
    }
    document.getElementById('mantra-select').value = appData.selectedMantra;
    document.getElementById('displayed-mantra').innerText = appData.selectedMantra;
    updateUI();
    checkBadges();
}

function saveData() {
    localStorage.setItem('mahakalAppData', JSON.stringify(appData));
}

// ==========================================
// 2. UI UPDATES & GAMIFICATION BADGES
// ==========================================
const ui = {
    counter: document.getElementById('counter'),
    malaCounter: document.getElementById('mala-counter'),
    dailyTotal: document.getElementById('daily-total'),
    allTimeTotal: document.getElementById('all-time-total'),
    streakCount: document.getElementById('streak-count'),
    targetInput: document.getElementById('daily-target')
};

function updateUI() {
    ui.counter.innerText = appData.dailyCount % 108;
    ui.malaCounter.innerText = appData.malaCount;
    ui.dailyTotal.innerText = appData.dailyCount;
    ui.allTimeTotal.innerText = appData.allTimeCount;
    ui.streakCount.innerText = `${appData.streak} Days`;
    ui.targetInput.value = appData.targetMala;
    checkBadges();
}

function checkBadges() {
    if (appData.malaCount >= 1) {
        document.getElementById('badge-1').classList.remove('locked');
        document.getElementById('badge-1').classList.add('unlocked');
    }
    if (appData.streak >= 3) {
        document.getElementById('badge-2').classList.remove('locked');
        document.getElementById('badge-2').classList.add('unlocked');
    }
    if (appData.allTimeCount >= 500) {
        document.getElementById('badge-3').classList.remove('locked');
        document.getElementById('badge-3').classList.add('unlocked');
    }
}

// ==========================================
// 3. CORE LOGIC (JAAP & MANTRA SWITCHER)
// ==========================================
document.getElementById('jaap-btn').addEventListener('click', () => {
    appData.dailyCount++;
    appData.allTimeCount++;
    
    if (navigator.vibrate) navigator.vibrate(40);

    if (appData.dailyCount % 108 === 0 && appData.dailyCount !== 0) {
        appData.malaCount++;
        triggerCelebration();
    }
    
    saveData();
    updateUI();
});

document.getElementById('mantra-select').addEventListener('change', (e) => {
    appData.selectedMantra = e.target.value;
    document.getElementById('displayed-mantra').innerText = appData.selectedMantra;
    saveData();
});

ui.targetInput.addEventListener('change', (e) => {
    appData.targetMala = e.target.value;
    saveData();
});

document.getElementById('reset-today-btn').addEventListener('click', () => {
    if(confirm("Reset today's progress?")) {
        appData.allTimeCount -= appData.dailyCount;
        appData.dailyCount = 0;
        appData.malaCount = 0;
        saveData();
        updateUI();
    }
});

function triggerCelebration() {
    const overlay = document.getElementById('celebration-overlay');
    const bellSound = document.getElementById('bell-sound');
    overlay.classList.remove('hidden');
    bellSound.currentTime = 0;
    bellSound.play().catch(e => console.log(e));
    setTimeout(() => overlay.classList.add('hidden'), 3500);
}

// ==========================================
// 4. THEME & MUSIC
// ==========================================
document.getElementById('theme-toggle').addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
});

const bgMusic = document.getElementById('bg-music');
let isMusicPlaying = false;
document.getElementById('music-toggle').addEventListener('click', () => {
    if (isMusicPlaying) { bgMusic.pause(); } 
    else { bgMusic.play().catch(e => console.log(e)); }
    isMusicPlaying = !isMusicPlaying;
});

// ==========================================
// 5. ADDITIONAL MODULES (COUNTDOWN, QUOTES, QUIZ)
// ==========================================
// Sawan Countdown Timer
function updateCountdown() {
    // Target next Monday midnight
    const now = new Date();
    const resultDate = new Date();
    resultDate.setDate(now.getDate() + ((1 + 7 - now.getDay()) % 7 || 7));
    resultDate.setHours(0, 0, 0, 0);

    const diff = resultDate - now;
    if (diff > 0) {
        const d = Math.floor(diff / (1000 * 60 * 60 * 24));
        const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const m = Math.floor((diff / 1000 / 60) % 60);
        const s = Math.floor((diff / 1000) % 60);
        document.getElementById('timer-display').innerText = `${d}d ${h}h ${m}m ${s}s`;
    } else {
        document.getElementById('timer-display').innerText = "Har Har Mahadev! Today is Somwar 🔱";
    }
}
setInterval(updateCountdown, 1000);
updateCountdown();

// Daily Shiv Puran Quotes
const quotes = [
    "“The soul that is at peace with Shiva sees divinity in every atom of the universe.” — Shiv Puran",
    "“Surrender your ego to Mahakal, and experience true inner liberation and peace.”",
    "“In destruction lies creation; trust the cosmic cycle of Lord Shiva.”",
    "“Chanting the holy name with pure devotion cleanses lifetimes of karma.”"
];
document.getElementById('quote-text').innerText = quotes[Math.floor(Math.random() * quotes.length)];

// Cyber Safety Mini Quiz Logic
document.querySelectorAll('.quiz-opt').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const isCorrect = e.target.getAttribute('data-correct') === 'true';
        const feedback = document.getElementById('quiz-feedback');
        if (isCorrect) {
            feedback.style.color = '#00dd00';
            feedback.innerText = "✅ Correct! Always verify official temple handles before paying.";
        } else {
            feedback.style.color = '#ff3333';
            feedback.innerText = "❌ Incorrect! Never pay via unverified links or personal QR codes.";
        }
    });
});

// ==========================================
// 6. AI GESTURE TRACKER & VOICE AI
// ==========================================
const videoElement = document.getElementById('webcam');
const cameraBtn = document.getElementById('camera-btn');
let lastGestureTime = 0;

function onResults(results) {
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const now = Date.now();
        if (now - lastGestureTime > 1200) {
            document.getElementById('jaap-btn').click();
            lastGestureTime = now;
            cameraBtn.innerText = "✨ Gesture Counted!";
            setTimeout(() => cameraBtn.innerText = "📷 Camera AI Active", 800);
        }
    }
}

const hands = new Hands({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});
hands.setOptions({ maxNumHands: 1, modelComplexity: 1, minDetectionConfidence: 0.7, minTrackingConfidence: 0.7 });
hands.onResults(onResults);

cameraBtn.addEventListener('click', async () => {
    cameraBtn.innerText = "Loading AI Model...";
    const camera = new Camera(videoElement, {
        onFrame: async () => { await hands.send({ image: videoElement }); },
        width: 320, height: 240
    });
    await camera.start();
    cameraBtn.innerText = "📷 Camera AI Active";
});

// Voice Recognition
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.lang = 'hi-IN';

    const actionContainer = document.querySelector('.action-buttons');
    const micBtn = document.createElement('button');
    micBtn.className = 'btn btn-outline';
    micBtn.innerText = '🎙️ Start Voice Jaap';
    actionContainer.appendChild(micBtn);

    let isListening = false;
    micBtn.addEventListener('click', () => {
        if (!isListening) {
            recognition.start();
            micBtn.innerText = '🔴 Listening (Say "Om")';
            isListening = true;
        } else {
            recognition.stop();
            micBtn.innerText = '🎙️ Start Voice Jaap';
            isListening = false;
        }
    });

    recognition.onresult = (event) => {
        const current = event.resultIndex;
        const transcript = event.results[current][0].transcript.toLowerCase();
        if (['om', 'shiv', 'namah', 'ओम', 'शिव'].some(k => transcript.includes(k))) {
            document.getElementById('jaap-btn').click();
        }
    };
}

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && document.activeElement.id !== 'url-input') {
        e.preventDefault();
        document.getElementById('jaap-btn').click();
    }
});

// ==========================================
// 7. CYBER SEVA & RAIN
// ==========================================
document.getElementById('scan-btn').addEventListener('click', () => {
    const url = document.getElementById('url-input').value.trim().toLowerCase();
    const res = document.getElementById('scan-result');
    if (!url) return;
    res.className = ''; res.innerText = "Scanning link...";
    setTimeout(() => {
        if (url.includes('mahakaleshwar.nic.in') || url.includes('shrimahakaleshwar.com')) {
            res.classList.add('safe'); res.innerText = "✅ Official Temple Link";
        } else {
            res.classList.add('danger'); res.innerText = "⚠️ Unverified/Fake Donation Link Warning!";
        }
    }, 1000);
});

function createRain() {
    const rc = document.getElementById('rain-container');
    for (let i = 0; i < 50; i++) {
        const d = document.createElement('div');
        d.classList.add('drop');
        d.style.left = Math.random() * 100 + 'vw';
        d.style.animationDuration = (Math.random() * 1 + 0.5) + 's';
        rc.appendChild(d);
    }
}

createRain();
loadData();