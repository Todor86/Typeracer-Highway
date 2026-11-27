// AUDIO ENGINE

const gameAudio = {
    menuMusic: null,
    raceMusic: null,
    isInitialized: false,

    // Sound Initialization (called once when the page loads)
    init() {
        if (this.isInitialized) return;

        this.menuMusic = new Audio('sounds/boa_duvet.mp3'); // bôa - Duvet
        this.raceMusic = new Audio('sounds/keraunos.mp3');  // PlayaPhonk - KERAUNOS

        this.menuMusic.loop = true;
        this.raceMusic.loop = true;

        this.updateVolumes();
        this.isInitialized = true;

        const unlock = () => {
            this.unlockAudio();
            document.removeEventListener('click', unlock);
        };
        document.addEventListener('click', unlock);
    },

    // A special feature to bypass audio blocking by browsers
    unlockAudio() {
        if (!this.menuMusic || !this.raceMusic) return;
        
        if (this.menuMusic.paused && this.raceMusic.paused) {
            this.menuMusic.play().then(() => this.menuMusic.pause()).catch(() => {});
            this.raceMusic.play().then(() => this.raceMusic.pause()).catch(() => {});
        }
    },

    updateVolumes() {
        const musicVolumeCoeff = gameState.settings.musicVolume / 100;

        if (this.menuMusic) this.menuMusic.volume = musicVolumeCoeff;
        if (this.raceMusic) this.raceMusic.volume = musicVolumeCoeff;
    },

    playMenuMusic() {
        if (!this.menuMusic) return;
        this.stopRaceMusic();
        
        if (this.menuMusic.paused) {
            this.menuMusic.currentTime = 0;
            this.menuMusic.play().catch(e => console.log("Браузер заблокував старт музики меню"));
        }
    },

    stopMenuMusic() {
        if (this.menuMusic) this.menuMusic.pause();
    },

    playRaceMusic() {
        if (!this.raceMusic) return;
        this.stopMenuMusic();
        
        if (this.raceMusic.paused) {
            this.raceMusic.currentTime = 0;
            this.raceMusic.playbackRate = 1.0;
            this.raceMusic.play().catch(e => console.log("Браузер заблокував старт музики заїзду"));
        }
    },

    stopRaceMusic() {
        if (this.raceMusic) this.raceMusic.pause();
    },

    adjustMusicSpeed(wpm) {
        if (!this.raceMusic || !gameState.isGameActive) return;
        if (wpm > 60) {
            this.raceMusic.playbackRate = Math.min(1.25, 1.0 + (wpm - 60) * 0.005);
        } else {
            this.raceMusic.playbackRate = 1.0;
        }
    }
};
