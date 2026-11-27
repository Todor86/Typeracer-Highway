// ENTRY POINT AND REGISTRATION OF EVENT HANDLERS (MAIN)

function initHandlers() {
    // OVERLOAD PROTECTION
    if (keyboardInput) {
        keyboardInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault(); // We prevent the Enter key from submitting the form and refreshing the page
                return false;
            }
            handleTyping(e);
        });
    }
    
    if (keyboardInput) keyboardInput.addEventListener('keydown', handleTyping); 
    if (document.getElementById('game-screen')) {
        document.getElementById('game-screen').addEventListener('click', () => {
            if (gameState.isGameActive && keyboardInput) keyboardInput.focus(); 
        });
    }

    diffButtons.forEach(button => {
        button.addEventListener('click', () => {
            diffButtons.forEach(btn => btn.classList.remove('active')); 
            button.classList.add('active'); 
            const diffType = button.getAttribute('data-diff'); 
            gameState.difficulty = diffType; 
            updateDifficultyUI();
            if (menuTimeSelector) {
                if (diffType === 'practice') menuTimeSelector.classList.remove('show-fade'); 
                else menuTimeSelector.classList.add('show-fade'); 
            }
        });
    });

    if (practiceTimerCheckbox) {
        practiceTimerCheckbox.addEventListener('change', (e) => {
            gameState.practiceTimerEnabled = e.target.checked; 
            stopAllIntervals(); gameState.currentCharIndex = 0; gameState.startTime = null; setupGameHUD(); renderTextToType(); 
        });
    }

    if (goGarageBtn) goGarageBtn.addEventListener('click', () => changeScreen('garage')); 
    if (backToMenuBtn) backToMenuBtn.addEventListener('click', () => changeScreen('menu')); 

    if (prevCarBtn) {
        prevCarBtn.addEventListener('click', () => {
            gameState.carIndex = (gameState.carIndex - 1 + carsDatabase.length) % carsDatabase.length; updateCarDisplay(); 
        });
    }
    if (nextCarBtn) {
        nextCarBtn.addEventListener('click', () => {
            gameState.carIndex = (gameState.carIndex + 1) % carsDatabase.length; updateCarDisplay(); 
        });
    }

    colorButtons.forEach(button => {
        button.addEventListener('click', () => {
            colorButtons.forEach(btn => btn.classList.remove('active')); 
            button.classList.add('active'); 
            gameState.carColor = button.getAttribute('data-color'); 
            updateCarDisplay(); 
        });
    });

    if (settingsToggleBtn) {
        settingsToggleBtn.addEventListener('click', () => {
            gameState.tempSettings.language = gameState.settings.language;
            gameState.tempSettings.musicVolume = gameState.settings.musicVolume;

            const musicVolInput = document.getElementById('music-volume');
            if (musicVolInput) {
                musicVolInput.value = gameState.tempSettings.musicVolume;
            }
            
            const langButtons = document.querySelectorAll('.lang-btn');
            langButtons.forEach(btn => {
                btn.classList.remove('active');
                if (btn.getAttribute('data-lang') === gameState.tempSettings.language) {
                    btn.classList.add('active');
                }
            });

            if (settingsModal) settingsModal.classList.remove('hidden');
        });
    }

    const langButtons = document.querySelectorAll('.lang-btn');
    langButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            langButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            gameState.tempSettings.language = btn.getAttribute('data-lang');
        });
    });

    if (applySettingsBtn) {
        applySettingsBtn.addEventListener('click', () => {
            gameState.settings.language = gameState.tempSettings.language;
            
            const musicVolInput = document.getElementById('music-volume');
            if (musicVolInput) {
                gameState.settings.musicVolume = parseInt(musicVolInput.value);
            }

            applyLocalization(gameState.settings.language);
            updateDifficultyUI();

            if (typeof gameAudio !== 'undefined') {
                gameAudio.updateVolumes();
                gameAudio.unlockAudio();
            }

            if (settingsModal) settingsModal.classList.add('hidden');
        });
    }

    if (closeSettingsBtn) {
        closeSettingsBtn.addEventListener('click', () => {
            if (settingsModal) settingsModal.classList.add('hidden');
        });
    }

    modeRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            gameState.gameMode = e.target.value; 
            if (gameState.gameMode === 'custom') {
                if (customTimerContainer) customTimerContainer.classList.remove('hidden'); calculateCustomDuration(); 
            } else {
                if (customTimerContainer) customTimerContainer.classList.add('hidden'); gameState.duration = parseInt(gameState.gameMode); 
            }
        });
    });

    if (startBtn) {
        startBtn.addEventListener('click', () => {
            if (typeof gameAudio !== 'undefined') {
                gameAudio.unlockAudio();
            }
            if (gameState.gameMode === 'custom' && gameState.difficulty !== 'practice') calculateCustomDuration(); 
            gameState.currentCharIndex = 0; gameState.totalErrors = 0; gameState.totalTyped = 0; gameState.startTime = null; gameState.isGameActive = true; 
            stopAllIntervals(); setupGameHUD(); updateCarDisplay(); renderTextToType(); changeScreen('game'); 
        });
    }

    if (restartBtn) {
        restartBtn.addEventListener('click', () => { 
            gameState.isGameActive = false; 
            stopAllIntervals(); 
            if (typeof gameAudio !== 'undefined') {
                gameAudio.playMenuMusic();
            }
            changeScreen('menu'); 
        }); 
    }

    // ОБРОБНИКИ ДЛЯ НОВОГО ВІКНА ФІНІШУ
    const mMenuBtn = document.getElementById('modal-menu-btn');
    const mResBtn = document.getElementById('modal-results-btn');
    const endModal = document.getElementById('race-end-modal');

    if (mMenuBtn) {
        mMenuBtn.addEventListener('click', () => {
            if (endModal) endModal.classList.add('hidden');
            gameState.isGameActive = false; 
            stopAllIntervals(); 
            if (typeof gameAudio !== 'undefined') {
                gameAudio.playMenuMusic();
            }
            changeScreen('menu');
        });
    }

    if (mResBtn) {
        mResBtn.addEventListener('click', () => {
            if (endModal) endModal.classList.add('hidden');
            changeScreen('results');
        });
    }

    // LOGIC FOR THE “HOW TO PLAY” WINDOW
    const howToPlayBtn = document.getElementById('how-to-play-btn'); 
    const howToPlayModal = document.getElementById('how-to-play-modal'); 
    const closeHowToPlayBtn = document.getElementById('close-how-to-play-btn');

    if (howToPlayBtn && howToPlayModal) {
        howToPlayBtn.addEventListener('click', () => {
            howToPlayModal.classList.remove('hidden'); 
        });
    }

    if (closeHowToPlayBtn && howToPlayModal) {
        closeHowToPlayBtn.addEventListener('click', () => {
            howToPlayModal.classList.add('hidden');
        });
    }
}

document.addEventListener("DOMContentLoaded", () => {
    if (typeof gameAudio !== 'undefined') {
        gameAudio.init();
    }

    screens = {
        menu: document.getElementById('main-menu'),
        garage: document.getElementById('garage-screen'),
        game: document.getElementById('game-screen'),
        results: document.getElementById('results-screen')
    };

    goGarageBtn = document.getElementById('go-to-garage-btn');
    menuCarImg = document.getElementById('menu-car-img');
    menuCarName = document.getElementById('menu-car-name');
    startBtn = document.getElementById('start-btn');
    diffButtons = document.querySelectorAll('.diff-btn');
    diffTitle = document.getElementById('diff-title');
    diffText = document.getElementById('diff-text');
    menuTimeSelector = document.getElementById('menu-time-selector');

    backToMenuBtn = document.getElementById('back-to-menu-btn');
    garageCarImg = document.getElementById('garage-car-img');
    garageCarName = document.getElementById('garage-car-name');
    prevCarBtn = document.getElementById('prev-car-btn');
    nextCarBtn = document.getElementById('next-car-btn');
    colorButtons = document.querySelectorAll('.color-card .color-btn');

    highwayTrack = document.getElementById('highway-track');
    gamePlayerCarImg = document.getElementById('game-player-car-img');
    timeLeftDisplay = document.getElementById('time-left');
    timeUnitDisplay = document.getElementById('time-unit');
    botCar = document.getElementById('bot-car');
    restartBtn = document.getElementById('restart-btn');
    practiceTimerToggleContainer = document.getElementById('practice-timer-toggle-container');
    practiceTimerCheckbox = document.getElementById('practice-timer-checkbox');
    keyboardInput = document.getElementById('keyboard-input');
    trafficLayer = document.getElementById('traffic-cars-layer');
    nitroContainer = document.getElementById('nitro-lines-container');

    settingsToggleBtn = document.getElementById('settings-toggle-btn');
    closeSettingsBtn = document.getElementById('close-settings-btn');
    applySettingsBtn = document.getElementById('apply-settings-btn');
    settingsModal = document.getElementById('settings-modal');
    modeRadios = document.querySelectorAll('input[name="game-mode"]');
    customTimerContainer = document.getElementById('custom-timer-container');

    initHandlers();
    updateCarDisplay();
    applyLocalization(gameState.settings.language);
    updateDifficultyUI();

    setTimeout(() => {
        if (typeof gameAudio !== 'undefined' && !gameState.isGameActive) {
            gameAudio.playMenuMusic();
        }
    }, 3000);

    const startPlay = () => {
        if (typeof gameAudio !== 'undefined' && !gameState.isGameActive) gameAudio.playMenuMusic();
        document.removeEventListener('click', startPlay);
    };
    document.addEventListener('click', startPlay);
});
