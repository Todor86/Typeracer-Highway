// GAME STATE AND TELEMETRY OBJECTS

let gameState = {
    currentScreen: 'menu',
    carIndex: 0,
    carColor: 'white', 
    difficulty: 'practice',
    duration: 30,
    gameMode: '30',
    practiceTimerEnabled: false,
    isGameActive: false,
    currentCharIndex: 0,
    totalErrors: 0,
    totalTyped: 0,
    startTime: null,
    botPosition: 0,
    timerInterval: null,
    botInterval: null,
    trafficInterval: null,
    trafficMoveInterval: null,
    collisionInterval: null,
    trafficCars: [],
    playerY: 52,
    botY: 134,
    settings: { musicVolume: 50, sfxVolume: 50, language: 'en' },
    tempSettings: { musicVolume: 50, sfxVolume: 50, language: 'en' }
};

const lanesY = { lane1: -8, lane2: 52, lane3: 134, lane4: 194 };
let telemetry = { wpmHistory: [], errorLetters: {}, trackingInterval: null };
const trafficColors = ['#516373', '#78828c', '#464c52', '#8c763e', '#395743'];

// Global references to DOM elements
let screens, goGarageBtn, menuCarImg, menuCarName, startBtn, diffButtons, diffTitle, diffText, menuTimeSelector;
let backToMenuBtn, garageCarImg, garageCarName, prevCarBtn, nextCarBtn, colorButtons;
let highwayTrack, gamePlayerCarImg, timeLeftDisplay, timeUnitDisplay, botCar, restartBtn;
let practiceTimerToggleContainer, practiceTimerCheckbox, keyboardInput, trafficLayer, nitroContainer;
let settingsToggleBtn, closeSettingsBtn, applySettingsBtn, settingsModal, modeRadios, customTimerContainer;
let howToggleBtn, closeHowBtn, howModal;
