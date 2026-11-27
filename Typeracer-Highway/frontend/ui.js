// INTERFACE AND LOCALIZATION CONTROL MODULE - INTEGRATION WITH THE BACKEND

const UI_BACKEND_URL = 'http://localhost:3000';

function applyLocalization(lang) {
    const elementsToTranslate = document.querySelectorAll('[data-i18n]');
    elementsToTranslate.forEach(element => {
        const key = element.getAttribute('data-i18n');
        if (translations[lang] && translations[lang][key]) {
            element.textContent = translations[lang][key];
        }
    });
}

function updateDifficultyUI() {
    const currentLang = gameState.settings.language;
    const currentDiff = gameState.difficulty;
    if (diffTitle) diffTitle.textContent = difficultyData[currentLang][currentDiff].title;
    if (diffText) diffText.textContent = difficultyData[currentLang][currentDiff].text;
}

function updateCarDisplay() {
    const currentCar = carsDatabase[gameState.carIndex];
    if (!currentCar) return;

    let profileSrc = `images/${currentCar.whiteProfile}`;
    if (gameState.carColor !== 'white') {
        profileSrc = `images/${currentCar.baseName}-${gameState.carColor}.jpg`;
    }
    
    // 1. Scaling and Rendering a Car in a Garage
    if (garageCarImg) {
        garageCarImg.src = profileSrc;
        
        let finalGarageScale = 1.0;
        if (gameState.carColor === 'white') {
            finalGarageScale = currentCar.whiteScale || 1.0;
        } else {
            finalGarageScale = currentCar.colorScale || 1.0;
        }
        garageCarImg.style.transform = `scale(${finalGarageScale})`;
    }
    
    if (garageCarName) garageCarName.textContent = currentCar.name;
    
    // 2. Scaling and Rendering a Car on the main page
    if (menuCarImg) {
        menuCarImg.src = profileSrc;
        
        let finalMenuScale = 1.0;
        if (gameState.carColor === 'white') {
            finalMenuScale = currentCar.menuScaleWhite || 1.0;
        } else {
            finalMenuScale = currentCar.menuScaleColor || 1.0;
        }
        menuCarImg.style.transform = `scale(${finalMenuScale})`;
    }
    
    if (menuCarName) menuCarName.textContent = currentCar.name;
    
    // Dynamic podium lighting that matches the body color
    const garageDisplay = document.querySelector('.garage-car-display');
    if (garageDisplay) {
        const colorMap = {
            white: 'rgba(255, 255, 255, 0.3)',
            blue: 'rgba(0, 11, 255, 0.6)',
            red: 'rgba(255, 0, 0, 0.6)',
            yellow: 'rgba(255, 247, 0, 0.6)'
        };
        garageDisplay.style.setProperty('--neon-color', colorMap[gameState.carColor] || 'rgba(255,255,255,0.2)');
    }

    let topSrc = currentCar.defaultTop;
    if (gameState.carColor !== 'white') {
        topSrc = `images/${currentCar.topBaseName}_${gameState.carColor}_top-view.jpg`;
    }

    if (gamePlayerCarImg) {
        gamePlayerCarImg.src = topSrc;
        gamePlayerCarImg.className = ''; 
        gamePlayerCarImg.classList.add(currentCar.rotateClass);
    }
}

function changeScreen(screenName) {
    console.trace('changeScreen ->', screenName);
    Object.values(screens).forEach(screen => { if (screen) screen.classList.add('hidden'); });
    if (screens[screenName]) screens[screenName].classList.remove('hidden');
    gameState.currentScreen = screenName;
    if (screenName === 'game' && keyboardInput) keyboardInput.focus();
}

// Loading the Top 5 personal records from the backend server
async function renderLeaderboard() {
    const tbody = document.getElementById('leaderboard-body'); 
    if (!tbody) return; 
    tbody.innerHTML = ''; 
    
    const currentLang = gameState.settings.language || 'en';

    try {
        // Let's check out the top 5 leaders on our server
        const response = await fetch(`${UI_BACKEND_URL}/api/records`);
        const savedRecords = await response.json();

        if (!savedRecords || savedRecords.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#6c6f81; padding:20px;">${translations[currentLang].no_records}</td></tr>`; 
            return;
        }

        savedRecords.forEach((rec, idx) => {
            const tr = document.createElement('tr'); 
            tr.innerHTML = `
                <td>${idx + 1}</td>
                <td style="color: #00ff3c; font-weight:bold;">${rec.wpm} WPM</td>
                <td>${rec.acc}%</td>
                <td>OK</td>
            `; 
            tbody.appendChild(tr); 
        });
    } catch (error) {
        console.error("Не вдалося отримати рекорди з сервера:", error);
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#ff2222; padding:20px;">Failed to load server database.</td></tr>`;
    }
}
