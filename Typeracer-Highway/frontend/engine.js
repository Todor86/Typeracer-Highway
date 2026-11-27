// GAME SIMULATION ENGINE — INTEGRATION WITH THE BACKEND

const BACKEND_URL = 'http://localhost:3000';

function calculateCustomDuration() {
    const minEl = document.getElementById('custom-minutes');
    const secEl = document.getElementById('custom-seconds');
    const mins = minEl ? (parseInt(minEl.value) || 0) : 1;
    const secs = secEl ? (parseInt(secEl.value) || 0) : 0;
    let totalSecs = (mins * 60) + secs;
    if (totalSecs < 60) totalSecs = 60;
    if (totalSecs > 300) totalSecs = 300;
    gameState.duration = totalSecs;
}

function setupGameHUD() {
    if (trafficLayer) trafficLayer.innerHTML = '';
    if (nitroContainer) nitroContainer.innerHTML = '';
    gameState.trafficCars = [];
    if (highwayTrack) highwayTrack.style.setProperty('--highway-speed', '0.6s');

    const playerCarContainer = document.querySelector('.car-container');
    if (playerCarContainer) {
        playerCarContainer.style.left = "0%";
        playerCarContainer.style.top = `${lanesY.lane2}px`; 
    }

    if (botCar) {
        botCar.style.left = "0%";
        botCar.style.top = `${lanesY.lane3}px`; // Opponent is strictly on lane 3 (134px)
    }
    gameState.botPosition = 0;

    const currentLang = gameState.settings.language;

    if (gameState.difficulty === 'practice') {
        if (botCar) botCar.classList.add('hidden'); 
        if (practiceTimerToggleContainer) practiceTimerToggleContainer.classList.remove('hidden'); 
        if (gameState.practiceTimerEnabled) {
            if (timeLeftDisplay) timeLeftDisplay.textContent = gameState.duration;
            if (timeUnitDisplay) timeUnitDisplay.textContent = translations[currentLang].unit_sec;
        } else {
            if (timeLeftDisplay) timeLeftDisplay.textContent = "INF";
            if (timeUnitDisplay) timeUnitDisplay.textContent = "";
        }
    } else {
        if (botCar) {
            botCar.classList.remove('hidden'); 
            botCar.style.left = "0%"; 
            botCar.style.top = `${lanesY.lane3}px`; 
        }
        if (practiceTimerToggleContainer) practiceTimerToggleContainer.classList.add('hidden'); 
        if (timeLeftDisplay) timeLeftDisplay.textContent = gameState.duration;
        if (timeUnitDisplay) timeUnitDisplay.textContent = translations[currentLang].unit_sec;
    }
    if (highwayTrack) {
        highwayTrack.style.animationPlayState = "paused";
        highwayTrack.className = "";
    }
}

async function renderTextToType() {
    const textDisplay = document.getElementById('text-to-type');
    if (!textDisplay) return;
    
    const currentLang = gameState.settings.language || 'en';
    textDisplay.innerHTML = `<span style="color: #6c6f81;">${translations[currentLang].loading_text || 'Loading...'}</span>`;

    try {
        const response = await fetch(`${BACKEND_URL}/api/text/${currentLang}`);
        const data = await response.json();
        
        textDisplay.innerHTML = '';
        
        data.text.split('').forEach((char, index) => {
            const charSpan = document.createElement('span');
            charSpan.textContent = char;
            charSpan.classList.add('type-char');
            if (index === 0) charSpan.classList.add('current-char');
            textDisplay.appendChild(charSpan);
        });
    } catch (error) {
        console.error("Не вдалося отримати текст із сервера:", error);
        textDisplay.innerHTML = `<span style="color: #ff2222;">Error connecting to server. Check backend!</span>`;
    }
}

function handleTyping(e) {
    if (!gameState.isGameActive) return;
    const charSpans = document.querySelectorAll('.type-char');
    if (charSpans.length === 0) return;

    const pressedKey = e.key; 
    const expectedChar = charSpans[gameState.currentCharIndex]?.textContent; 

    if (!expectedChar || pressedKey.length > 1) return;

    if (gameState.startTime === null) {
        gameState.startTime = performance.now();
        telemetry.wpmHistory = [];
        telemetry.errorLetters = {};
        
        startInGameTimer();
        startBotRacer(); 
        spawnTrafficSystem(); 
        startCollisionDetection(); 
        startTelemetryTracking();
        
        if (highwayTrack) highwayTrack.style.animationPlayState = "running";
        createSmokeEffect(false); 
        
        if (typeof gameAudio !== 'undefined') {
            gameAudio.playRaceMusic();
        }
    }

    gameState.totalTyped++;

    if (pressedKey === expectedChar) {
        charSpans[gameState.currentCharIndex].classList.remove('char-incorrect');
        charSpans[gameState.currentCharIndex].classList.add('char-correct');
        charSpans[gameState.currentCharIndex].classList.remove('current-char');
        gameState.currentCharIndex++;

        updatePlayerCarPosition();
        updateLiveStats();

        if (gameState.currentCharIndex >= charSpans.length) {
            gameState.isGameActive = false;
            
            if (keyboardInput) {
                keyboardInput.blur();
            }
            
            setTimeout(() => { finishGame(false); }, 100); 
            return;
        }
        
        charSpans[gameState.currentCharIndex].classList.add('current-char');
    } else {
        charSpans[gameState.currentCharIndex].classList.add('char-incorrect');
        gameState.totalErrors++;
        
        if (expectedChar !== ' ') {
            telemetry.errorLetters[expectedChar] = (telemetry.errorLetters[expectedChar] || 0) + 1;
        }
        createSmokeEffect(false); 
        updateLiveStats();
    }
}

function updateLiveStats() {
    if (gameState.startTime === null) return;
    const timePassedMinutes = (performance.now() - gameState.startTime) / 60000;

    let currentWPM = timePassedMinutes > 0 ? Math.floor((gameState.currentCharIndex / 5) / timePassedMinutes) : 0;
    const wpmEl = document.getElementById('current-wpm');
    if (wpmEl) wpmEl.textContent = currentWPM;

    if (typeof gameAudio !== 'undefined') {
        gameAudio.adjustMusicSpeed(currentWPM);
    }

    if (highwayTrack) {
        if (currentWPM > 0) {
            let animDuration = Math.max(0.08, 0.6 - (currentWPM * 0.006));
            highwayTrack.style.setProperty('--highway-speed', `${animDuration}s`);
        } else {
            highwayTrack.style.setProperty('--highway-speed', '0.6s');
        }
    }

    if (currentWPM > 60) {
        toggleNitroLines(true); 
    } else {
        toggleNitroLines(false); 
    }

    let accuracy = gameState.totalTyped > 0 ? Math.floor(((gameState.totalTyped - gameState.totalErrors) / gameState.totalTyped) * 100) : 100;
    const accEl = document.getElementById('accuracy');
    if (accEl) accEl.textContent = accuracy < 0 ? 0 : accuracy;
}

function startTelemetryTracking() {
    telemetry.trackingInterval = setInterval(() => {
        if (!gameState.isGameActive) return clearInterval(telemetry.trackingInterval); 
        const wpmEl = document.getElementById('current-wpm'); 
        const wpm = wpmEl ? (parseInt(wpmEl.textContent) || 0) : 0; 
        if (wpm > 0) telemetry.wpmHistory.push(wpm); 
    }, 1000);
}

function updatePlayerCarPosition() {
    const charSpans = document.querySelectorAll('.type-char'); 
    if (charSpans.length === 0) return; 

    const progressPercent = gameState.currentCharIndex / charSpans.length; 
    const newLeft = progressPercent * 85; 
    
    const playerCarContainer = document.querySelector('.car-container'); 
    if (playerCarContainer) {
        playerCarContainer.style.left = `${newLeft}%`; 
        
        const playerPixelLeft = playerCarContainer.offsetLeft; 
        let obstacleAhead = false; 
        
        gameState.trafficCars.forEach(car => {
            if (car.lane === 'lane2') {
                const distance = car.element.offsetLeft - playerPixelLeft; 
                if (distance > 0 && distance < 240) obstacleAhead = true; 
            }
        });

        if (obstacleAhead) {
            gameState.playerY = -8; 
        } else {
            gameState.playerY = lanesY.lane2; 
        }
        playerCarContainer.style.top = `${gameState.playerY}px`; 
    }
}

function startBotRacer() {
    if (gameState.difficulty === 'practice') return; 
    const botSpeeds = { easy: 18, medium: 42, hard: 68 }; 
    const botWPM = botSpeeds[gameState.difficulty] || 30; 

    gameState.botPosition = 0; 
    if (botCar) botCar.style.left = "0%"; 

    const totalChars = document.querySelectorAll('.type-char').length; 
    const charsPerSecond = (botWPM * 5) / 60; 

    gameState.botInterval = setInterval(() => {
        if (!gameState.isGameActive) return clearInterval(gameState.botInterval); 

        const botCharsTyped = charsPerSecond * ((performance.now() - gameState.startTime) / 1000); 
        let botProgress = (botCharsTyped / totalChars) * 85; 
        if (botProgress > 85) botProgress = 85; 

        gameState.botPosition = botProgress; 
        if (botCar) {
            botCar.style.left = `${botProgress}%`; 

            const botPixelLeft = botCar.offsetLeft; 
            let obstacleAhead = false; 

            gameState.trafficCars.forEach(car => {
                if (car.lane === 'lane3') {
                    const distance = car.element.offsetLeft - botPixelLeft; 
                    if (distance > 0 && distance < 180) obstacleAhead = true; 
                }
            });

            if (obstacleAhead) {
                gameState.botY = 194; 
            } else {
                gameState.botY = lanesY.lane3; 
            }
            botCar.style.top = `${gameState.botY}px`; 
        }

        if (botProgress >= 85 && gameState.isGameActive) {
            clearInterval(gameState.botInterval);
            gameState.isGameActive = false;
            setTimeout(() => { finishGame(false); }, 100); 
        }
    }, 100); 
}

function spawnTrafficSystem() {
    // PART 1: TRAFFIC SPAM
    gameState.trafficInterval = setInterval(() => {
        if (!gameState.isGameActive) return clearInterval(gameState.trafficInterval); 

        const carEl = document.createElement('div'); 
        carEl.classList.add('traffic-car'); 
        
        const trafficImages = ['traffic1.jpg', 'traffic2.jpg', 'traffic3.jpg', 'traffic4.jpg'];
        const randomImage = trafficImages[Math.floor(Math.random() * trafficImages.length)];
        
        carEl.style.setProperty('--traffic-img', `url('images/${randomImage}')`);
        
        const allLanes = ['lane2', 'lane3']; 
        const targetLane = allLanes[Math.floor(Math.random() * allLanes.length)]; 
        
        const trafficTop = (targetLane === 'lane2') ? 74 : lanesY.lane3; 
        
        carEl.style.top = `${trafficTop}px`; 
        carEl.style.left = '105%'; 

        if (trafficLayer) trafficLayer.appendChild(carEl); 

        const carObject = { element: carEl, lane: targetLane, leftPercent: 105, speed: 0.35 + Math.random() * 0.25 }; 
        gameState.trafficCars.push(carObject); 
    }, 2400); 

    // PART 2: TRAFFIC MOVEMENT 
    gameState.trafficMoveInterval = setInterval(() => {
        if (!gameState.isGameActive) return clearInterval(gameState.trafficMoveInterval); 

        gameState.trafficCars.forEach((car, index) => {
            car.leftPercent -= car.speed;
            car.element.style.left = `${car.leftPercent}%`;

            if (car.leftPercent < -15) {
                car.element.remove();
                gameState.trafficCars.splice(index, 1);
            }
        });
    }, 20);
}

function startCollisionDetection() {
    const playerCarContainer = document.querySelector('.car-container'); 
    
    gameState.collisionInterval = setInterval(() => {
        if (!gameState.isGameActive) return clearInterval(gameState.collisionInterval); 
        if (!playerCarContainer) return; 

        const pRect = playerCarContainer.getBoundingClientRect(); 
        let currentPlayerLane = (gameState.playerY === -8) ? 'lane1' : 'lane2'; 

        gameState.trafficCars.forEach(car => {
            if (car.lane !== currentPlayerLane) return; 

            const tRect = car.element.getBoundingClientRect(); 

            const isColliding = !(
                pRect.right < tRect.left + 10 || 
                pRect.left > tRect.right - 10 || 
                pRect.bottom < tRect.top + 4 || 
                pRect.top > tRect.bottom - 4
            );

            if (isColliding) {
                clearInterval(gameState.collisionInterval); 
                gameState.isGameActive = false;
                createSmokeEffect(true); 
                setTimeout(() => { finishGame(true); }, 100); 
            }
        });
    }, 30); 
}

function toggleNitroLines(enable) {
    if (!nitroContainer) return; 
    if (enable) {
        if (nitroContainer.childElementCount < 10) {
            for (let i = 0; i < 6; i++) {
                const line = document.createElement('div'); 
                line.classList.add('nitro-line'); 
                line.style.top = `${Math.random() * 220}px`; 
                line.style.animationDelay = `${Math.random() * 0.3}s`; 
                nitroContainer.appendChild(line); 
            }
        }
    } else {
        nitroContainer.innerHTML = ''; 
    }
}

function createSmokeEffect(isCrash) {
    const smokeGen = document.querySelector('.smoke-generator'); 
    if (!smokeGen) return; 
    const particleCount = isCrash ? 3 : 12; 
    for (let i = 0; i < particleCount; i++) {
        setTimeout(() => {
            const particle = document.createElement('div'); 
            particle.classList.add('smoke-particle'); 
            if (isCrash) particle.classList.add('crash-smoke'); 
            const randomY = isCrash ? (Math.random() - 0.5) * 6 : (Math.random() - 0.5) * 35; 
            particle.style.setProperty('--smoke-y', `${randomY}px`); 
            const size = isCrash ? 2 : 5 + Math.random() * 8; 
            particle.style.width = `${size}px`; 
            particle.style.height = `${size}px`; 
            smokeGen.appendChild(particle); 
            setTimeout(() => particle.remove(), 400); 
        }, i * 25); 
    }
}

function startInGameTimer() {
    if (gameState.difficulty === 'practice' && !gameState.practiceTimerEnabled) return; 
    let timeLeft = gameState.duration; 
    gameState.timerInterval = setInterval(() => {
        timeLeft--; 
        if (timeLeftDisplay) timeLeftDisplay.textContent = timeLeft; 
        if (timeLeft <= 0) {
            clearInterval(gameState.timerInterval); 
            gameState.isGameActive = false;
            setTimeout(() => { finishGame(false); }, 100); 
        }
    }, 1000); 
}

function stopAllIntervals() {
    if (gameState.timerInterval) clearInterval(gameState.timerInterval); 
    if (gameState.botInterval) clearInterval(gameState.botInterval); 
    if (gameState.trafficInterval) clearInterval(gameState.trafficInterval); 
    if (gameState.trafficMoveInterval) clearInterval(gameState.trafficMoveInterval); 
    if (gameState.collisionInterval) clearInterval(gameState.collisionInterval); 
    if (telemetry.trackingInterval) clearInterval(telemetry.trackingInterval); 
}

function finishGame(isCrash) {
    gameState.isGameActive = false; 
    stopAllIntervals(); 
    if (highwayTrack) highwayTrack.style.animationPlayState = "paused"; 
    toggleNitroLines(false); 

    if (keyboardInput) keyboardInput.blur();

    if (typeof gameAudio !== 'undefined') {
        gameAudio.playMenuMusic();
    }

    const currentLang = gameState.settings.language;
    const wpmEl = document.getElementById('current-wpm'); 
    const accEl = document.getElementById('accuracy'); 
    const finalWPM = wpmEl ? (parseInt(wpmEl.textContent) || 0) : 0; 
    const finalAccuracy = accEl ? (parseInt(accEl.textContent) || 100) : 100; 

    let maxWpm = finalWPM; let minWpm = finalWPM; 
    if (telemetry.wpmHistory.length > 0) {
        maxWpm = Math.max(...telemetry.wpmHistory); 
        minWpm = Math.min(...telemetry.wpmHistory); 
    }

    let sortedErrors = Object.keys(telemetry.errorLetters).sort((a,b) => telemetry.errorLetters[b] - telemetry.errorLetters[a]); 
    let problemCharsDisplay = sortedErrors.length > 0 ? sortedErrors.slice(0, 3).map(c => `'${c}'`).join(', ') : translations[currentLang].problem_none; 

    const statusField = document.getElementById('race-status'); 
    let statusText = translations[currentLang].status_clean; 
    if (isCrash) {
        statusText = translations[currentLang].status_crash; 
        if (statusField) statusField.style.color = "#ff2222"; 
    } else {
        if (statusField) statusField.style.color = "#00ff3c"; 
    }

    let rank = translations[currentLang].rank_student; 
    if (!isCrash) {
        if (finalWPM >= 30) rank = translations[currentLang].rank_racer; 
        if (finalWPM >= 55) rank = translations[currentLang].rank_pro; 
        if (finalWPM >= 80) rank = translations[currentLang].rank_legend; 
    } else { rank = translations[currentLang].rank_annulled; }

    if (document.getElementById('race-status')) document.getElementById('race-status').textContent = statusText; 
    if (document.getElementById('final-wpm')) document.getElementById('final-wpm').textContent = finalWPM; 
    if (document.getElementById('max-wpm')) document.getElementById('max-wpm').textContent = maxWpm; 
    if (document.getElementById('min-wpm')) document.getElementById('min-wpm').textContent = minWpm; 
    if (document.getElementById('final-accuracy')) document.getElementById('final-accuracy').textContent = finalAccuracy; 
    if (document.getElementById('problem-chars')) document.getElementById('problem-chars').textContent = problemCharsDisplay; 
    if (document.getElementById('driver-rank')) document.getElementById('driver-rank').textContent = rank; 

    gameState.startTime = null;
    renderLeaderboard(); 

    if (!isCrash && finalWPM > 0) {
        fetch(`${BACKEND_URL}/api/records`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ wpm: finalWPM, acc: finalAccuracy })
        })
        .then(() => renderLeaderboard())
        .catch(error => console.error("Не вдалося зберегти рекорд на сервері:", error));
    }

    // OVERLAY LOGIC FOR THE HIGHWAY DRAFT STYLE
    const endModal = document.getElementById('race-end-modal');
    const modalTitle = document.getElementById('modal-race-title');
    const modalDesc = document.getElementById('modal-race-desc');
    const modalResBtn = document.getElementById('modal-results-btn');

    if (endModal) {
        if (isCrash) {
            if (modalTitle) {
                modalTitle.textContent = "💥 АВАРІЯ НА ШОСЕ";
                modalTitle.style.color = "#ff2222";
            }
            if (modalDesc) modalDesc.textContent = "Ваш автомобіль розбився об зустрічний трафік. Гонку анульовано!";
            if (modalResBtn) modalResBtn.classList.add('hidden');
        } else {
            if (modalTitle) {
                modalTitle.textContent = "🏁 ЧИСТИЙ ФІНІШ!";
                modalTitle.style.color = "#00ff3c";
            }
            if (modalDesc) modalDesc.textContent = `Вітаємо! Ви успішно завершили заїзд із швидкістю ${finalWPM} WPM.`;
            if (modalResBtn) modalResBtn.classList.remove('hidden');
        }
        endModal.classList.remove('hidden');
    }
}
