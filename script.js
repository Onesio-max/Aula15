/**
 * @fileoverview Studio Musical Interativo - Aplicação web de síntese de áudio
 * Implementa um piano virtual, drum pads, sequenciador e visualizador de áudio
 * usando a Web Audio API
 * @author Seu Nome
 * @version 1.0.0
 */

// ===========================
// Audio Context Setup
// ===========================

/** @type {AudioContext} Contexto de áudio global para síntese de som */
let audioContext;

/** @type {AnalyserNode} Nó analisador para visualização de áudio */
let analyser;

/** @type {Uint8Array} Array de dados de frequência para visualização */
let dataArray;

/** @type {number} Tamanho do buffer de frequência */
let bufferLength;

/** @type {number} ID da animação do visualizador */
let animationId;

/** @type {boolean} Flag indicando se o áudio foi iniciado */
let isAudioStarted = false;

// ===========================
// Piano Variables
// ===========================

/** @type {number} Oitava atual do piano (2-6) */
let currentOctave = 4;

/** @type {number} Volume atual (0.0-1.0) */
let currentVolume = 0.5;

/** @type {string} Instrumento atualmente selecionado */
let currentInstrument = 'piano';

/** @type {number} Quantidade de reverb aplicado (0.0-1.0) */
let reverbAmount = 0.3;

/** @type {number} Quantidade de sustain aplicado (0.0-1.0) */
let sustainAmount = 0.5;

/** 
 * @type {Map<string, Object>} Mapa de osciladores ativos
 * Chave: nota com oitava (ex: "C_0")
 * Valor: objeto contendo osciladores, ganhos e configurações
 */
const activeOscillators = new Map();

// ===========================
// Sequencer Variables
// ===========================

/** @type {number} Intervalo do sequenciador */
let sequencerInterval;

/** @type {number} Passo atual do sequenciador (0-15) */
let currentStep = 0;

/** @type {boolean} Flag indicando se o sequenciador está tocando */
let isPlaying = false;

/** @type {number} Batidas por minuto do sequenciador */
let bpm = 120;

/**
 * @typedef {Object} SequencerData
 * @property {boolean[]} kick - Array de 16 passos para kick
 * @property {boolean[]} snare - Array de 16 passos para snare
 * @property {boolean[]} hihat - Array de 16 passos para hi-hat
 * @property {boolean[]} clap - Array de 16 passos para clap
 */

/** @type {SequencerData} Dados do sequenciador */
const sequencerData = {
    kick: Array(16).fill(false),
    snare: Array(16).fill(false),
    hihat: Array(16).fill(false),
    clap: Array(16).fill(false)
};

// ===========================
// Note Frequencies
// ===========================

/**
 * @typedef {Object.<string, number>} NoteFrequencies
 * Mapeamento de notas musicais para suas frequências em Hz
 */

/** @type {NoteFrequencies} Frequências das notas na 4ª oitava */
const noteFrequencies = {
    'C': 261.63,
    'C#': 277.18,
    'D': 293.66,
    'D#': 311.13,
    'E': 329.63,
    'F': 349.23,
    'F#': 369.99,
    'G': 392.00,
    'G#': 415.30,
    'A': 440.00,
    'A#': 466.16,
    'B': 493.88
};

// ===========================
// Drum Sounds (Synthesized)
// ===========================

/**
 * @typedef {Object} DrumSound
 * @property {number} freq - Frequência base do som de bateria em Hz
 * @property {number} decay - Tempo de decay em segundos
 */

/**
 * @type {Object.<string, DrumSound>}
 * Configurações de sons de bateria sintetizados
 */
const drumSounds = {
    kick: { freq: 150, decay: 0.5 },
    snare: { freq: 200, decay: 0.2 },
    hihat: { freq: 8000, decay: 0.05 },
    clap: { freq: 1000, decay: 0.15 },
    tom1: { freq: 300, decay: 0.3 },
    tom2: { freq: 200, decay: 0.3 },
    cymbal: { freq: 10000, decay: 0.8 },
    cowbell: { freq: 800, decay: 0.2 }
};

// ===========================
// Instrument Configurations
// ===========================

/**
 * @typedef {Object} InstrumentConfig
 * @property {string} waveform - Tipo de forma de onda (sine, square, sawtooth, triangle)
 * @property {number} attack - Tempo de ataque em segundos
 * @property {number} decay - Tempo de decay em segundos
 * @property {number} sustain - Nível de sustain (0.0-1.0)
 * @property {number} release - Tempo de release em segundos
 * @property {number[]} harmonics - Array de amplitudes de harmônicos
 */

/**
 * @type {Object.<string, InstrumentConfig>}
 * Configurações ADSR e harmônicos para cada instrumento
 */
const instrumentConfigs = {
    piano: {
        waveform: 'sine',
        attack: 0.01,
        decay: 0.3,
        sustain: 0.7,
        release: 0.5,
        harmonics: [1, 0.5, 0.25, 0.125]
    },
    guitar: {
        waveform: 'sawtooth',
        attack: 0.005,
        decay: 0.1,
        sustain: 0.3,
        release: 0.8,
        harmonics: [1, 0.7, 0.4, 0.2]
    },
    bass: {
        waveform: 'triangle',
        attack: 0.01,
        decay: 0.2,
        sustain: 0.6,
        release: 0.4,
        harmonics: [1, 0.3, 0.1]
    },
    flute: {
        waveform: 'sine',
        attack: 0.05,
        decay: 0.1,
        sustain: 0.8,
        release: 0.3,
        harmonics: [1, 0.2, 0.1, 0.05]
    },
    drums: {
        waveform: 'square',
        attack: 0.001,
        decay: 0.1,
        sustain: 0.1,
        release: 0.2,
        harmonics: [1]
    }
};

// ===========================
// Initialize Audio Context
// ===========================

/**
 * Inicializa o contexto de áudio e o analisador
 * Cria um novo AudioContext se não existir e configura o analisador para visualização
 * @returns {void}
 */
function initAudioContext() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 2048;
        bufferLength = analyser.frequencyBinCount;
        dataArray = new Uint8Array(bufferLength);
        analyser.connect(audioContext.destination);
    }
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
}

// ===========================
// Piano Functions
// ===========================

/**
 * Cria o teclado do piano com 2 oitavas (24 teclas)
 * Gera elementos HTML para cada tecla e adiciona event listeners
 * @returns {void}
 */
function createPiano() {
    const keyboard = document.getElementById('pianoKeyboard');
    keyboard.innerHTML = '';

    const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

    // Create 2 octaves
    for (let octave = 0; octave < 2; octave++) {
        for (let i = 0; i < 12; i++) {
            const note = notes[i];
            const noteWithOctave = `${note}_${octave}`;
            const key = document.createElement('button');
            key.className = note.includes('#') ? 'piano-key black' : 'piano-key white';
            key.dataset.note = note;
            key.dataset.octaveOffset = octave;
            key.title = `${note}${currentOctave + octave}`;

            key.addEventListener('mousedown', () => playNote(note, octave));
            key.addEventListener('mouseup', () => stopNote(noteWithOctave));
            key.addEventListener('mouseleave', () => stopNote(noteWithOctave));
            key.addEventListener('touchstart', (e) => {
                e.preventDefault();
                playNote(note, octave);
            });
            key.addEventListener('touchend', (e) => {
                e.preventDefault();
                stopNote(noteWithOctave);
            });
            keyboard.appendChild(key);
        }
    }
}

/**
 * Toca uma nota musical com o instrumento atual
 * Cria osciladores com harmônicos e aplica envelope ADSR
 * @param {string} note - Nome da nota (ex: "C", "C#", "D")
 * @param {number} [octaveOffset=0] - Offset de oitava (0 ou 1)
 * @returns {void}
 */
function playNote(note, octaveOffset = 0) {
    if (!audioContext) initAudioContext();

    const noteWithOctave = `${note}_${octaveOffset}`;
    const key = document.querySelector(`[data-note="${note}"][data-octave-offset="${octaveOffset}"]`);
    if (key) key.classList.add('active');

    if (activeOscillators.has(noteWithOctave)) return;

    const config = instrumentConfigs[currentInstrument];
    const frequency = noteFrequencies[note] * Math.pow(2, currentOctave + octaveOffset - 4);

    const oscillators = [];
    const gainNodes = [];
    const masterGain = audioContext.createGain();

    // Add reverb
    const delay = audioContext.createDelay();
    const delayGain = audioContext.createGain();
    delay.delayTime.value = 0.03 * reverbAmount;
    delayGain.gain.value = 0.3 * reverbAmount;

    // Create harmonics
    config.harmonics.forEach((amplitude, index) => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();

        osc.frequency.setValueAtTime(frequency * (index + 1), audioContext.currentTime);
        osc.type = config.waveform;

        gain.gain.setValueAtTime(0, audioContext.currentTime);

        osc.connect(gain);
        gain.connect(masterGain);

        oscillators.push(osc);
        gainNodes.push({ gain, amplitude });
    });

    // ADSR Envelope
    const attackTime = config.attack;
    const decayTime = config.decay;
    const sustainLevel = config.sustain * sustainAmount;
    const now = audioContext.currentTime;

    gainNodes.forEach(({ gain, amplitude }) => {
        const targetVolume = currentVolume * 0.3 * amplitude;
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(targetVolume, now + attackTime);
        gain.gain.linearRampToValueAtTime(targetVolume * sustainLevel, now + attackTime + decayTime);
    });

    // Connect with reverb
    masterGain.connect(analyser);
    masterGain.connect(delay);
    delay.connect(delayGain);
    delayGain.connect(analyser);

    oscillators.forEach(osc => osc.start());

    activeOscillators.set(noteWithOctave, {
        oscillators,
        gainNodes,
        masterGain,
        delay,
        delayGain,
        config
    });
}

/**
 * Para de tocar uma nota musical
 * Aplica o envelope de release e remove os osciladores
 * @param {string} noteWithOctave - Nota com oitava (ex: "C_0")
 * @returns {void}
 */
function stopNote(noteWithOctave) {
    const [note, octaveOffset] = noteWithOctave.split('_');
    const key = document.querySelector(`[data-note="${note}"][data-octave-offset="${octaveOffset}"]`);
    if (key) key.classList.remove('active');

    const nodes = activeOscillators.get(noteWithOctave);
    if (nodes) {
        const { oscillators, gainNodes, config } = nodes;
        const releaseTime = config.release * sustainAmount;

        gainNodes.forEach(({ gain }) => {
            gain.gain.linearRampToValueAtTime(0, audioContext.currentTime + releaseTime);
        });

        setTimeout(() => {
            oscillators.forEach(osc => osc.stop());
            activeOscillators.delete(noteWithOctave);
        }, releaseTime * 1000);
    }
}

// ===========================
// Drum Pad Functions
// ===========================

/**
 * Cria os pads de bateria na interface
 * Gera 8 pads com diferentes sons de percussão
 * @returns {void}
 */
function createDrumPads() {
    const drumGrid = document.getElementById('drumGrid');
    const drums = [
        { name: 'kick', icon: '🥁', label: 'Kick' },
        { name: 'snare', icon: '🎵', label: 'Snare' },
        { name: 'hihat', icon: '🎶', label: 'Hi-Hat' },
        { name: 'clap', icon: '👏', label: 'Clap' },
        { name: 'tom1', icon: '🎪', label: 'Tom 1' },
        { name: 'tom2', icon: '🎭', label: 'Tom 2' },
        { name: 'cymbal', icon: '⭐', label: 'Cymbal' },
        { name: 'cowbell', icon: '🔔', label: 'Cowbell' }
    ];

    drums.forEach(drum => {
        const pad = document.createElement('button');
        pad.className = 'drum-pad';
        pad.innerHTML = `
            <div class="drum-pad-icon">${drum.icon}</div>
            <div class="drum-pad-label">${drum.label}</div>
        `;
        pad.addEventListener('click', () => playDrum(drum.name, pad));
        drumGrid.appendChild(pad);
    });
}

/**
 * Toca um som de bateria sintetizado
 * Usa osciladores e filtros para criar sons percussivos realistas
 * @param {string} drumName - Nome do som de bateria
 * @param {HTMLElement} element - Elemento do pad para feedback visual
 * @returns {void}
 */
function playDrum(drumName, element) {
    if (!audioContext) initAudioContext();

    element.classList.add('active');
    setTimeout(() => element.classList.remove('active'), 100);

    const drum = drumSounds[drumName];
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();

    if (drumName === 'hihat' || drumName === 'cymbal') {
        oscillator.type = 'square';
        filter.type = 'highpass';
        filter.frequency.value = drum.freq;
    } else {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(drum.freq, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(0.01, audioContext.currentTime + drum.decay);
    }

    gainNode.gain.setValueAtTime(currentVolume * 0.5, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + drum.decay);

    oscillator.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(analyser);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + drum.decay);
}

// ===========================
// Sequencer Functions
// ===========================

/**
 * Cria a grade do sequenciador de batidas
 * Gera 4 linhas de 16 passos para diferentes instrumentos de percussão
 * @returns {void}
 */
function createSequencer() {
    const grid = document.getElementById('sequencerGrid');
    const instruments = ['kick', 'snare', 'hihat', 'clap'];
    const labels = ['🥁 Kick', '🎵 Snare', '🎶 Hi-Hat', '👏 Clap'];

    instruments.forEach((instrument, idx) => {
        const row = document.createElement('div');
        row.className = 'sequencer-row';

        const label = document.createElement('div');
        label.className = 'sequencer-label';
        label.textContent = labels[idx];
        row.appendChild(label);

        for (let i = 0; i < 16; i++) {
            const step = document.createElement('button');
            step.className = 'sequencer-step';
            step.dataset.instrument = instrument;
            step.dataset.step = i;
            step.addEventListener('click', () => toggleStep(instrument, i, step));
            row.appendChild(step);
        }

        grid.appendChild(row);
    });
}

/**
 * Alterna o estado de um passo no sequenciador
 * @param {string} instrument - Nome do instrumento
 * @param {number} step - Número do passo (0-15)
 * @param {HTMLElement} element - Elemento do passo para feedback visual
 * @returns {void}
 */
function toggleStep(instrument, step, element) {
    sequencerData[instrument][step] = !sequencerData[instrument][step];
    element.classList.toggle('active');
}

/**
 * Inicia a reprodução do sequenciador
 * Toca os sons de bateria nos passos ativos de acordo com o BPM
 * @returns {void}
 */
function playSequence() {
    if (!audioContext) initAudioContext();

    if (isPlaying) return;
    isPlaying = true;
    currentStep = 0;

    const stepDuration = (60 / bpm) * 250;

    sequencerInterval = setInterval(() => {
        document.querySelectorAll('.sequencer-step').forEach(step => {
            if (parseInt(step.dataset.step) === (currentStep - 1 + 16) % 16) {
                step.classList.remove('playing');
            }
        });

        document.querySelectorAll(`.sequencer-step[data-step="${currentStep}"]`).forEach(step => {
            step.classList.add('playing');
        });

        Object.keys(sequencerData).forEach(instrument => {
            if (sequencerData[instrument][currentStep]) {
                const pad = document.querySelector(`.drum-pad:nth-child(${Object.keys(drumSounds).indexOf(instrument) + 1})`);
                if (pad) playDrum(instrument, pad);
            }
        });

        currentStep = (currentStep + 1) % 16;
    }, stepDuration);
}

/**
 * Para a reprodução do sequenciador
 * @returns {void}
 */
function stopSequence() {
    isPlaying = false;
    clearInterval(sequencerInterval);
    document.querySelectorAll('.sequencer-step').forEach(step => {
        step.classList.remove('playing');
    });
    currentStep = 0;
}

/**
 * Limpa todos os passos do sequenciador
 * @returns {void}
 */
function clearSequencer() {
    Object.keys(sequencerData).forEach(instrument => {
        sequencerData[instrument] = Array(16).fill(false);
    });
    document.querySelectorAll('.sequencer-step').forEach(step => {
        step.classList.remove('active');
    });
}

// ===========================
// Visualizer Functions
// ===========================

/**
 * Inicia o visualizador de áudio
 * Cria uma animação que desenha a forma de onda ou espectro de frequência
 * @returns {void}
 */
function startVisualizer() {
    if (!audioContext) initAudioContext();

    if (!isAudioStarted) {
        isAudioStarted = true;
        document.getElementById('startAudio').textContent = 'Áudio Ativo';
    }

    const canvas = document.getElementById('visualizer');
    const ctx = canvas.getContext('2d');
    const visualizerType = document.getElementById('visualizerType').value;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    function draw() {
        animationId = requestAnimationFrame(draw);

        analyser.getByteTimeDomainData(dataArray);

        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--bg-secondary');
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        if (visualizerType === 'bars') {
            drawBars(ctx, canvas);
        } else if (visualizerType === 'wave') {
            drawWave(ctx, canvas);
        } else if (visualizerType === 'circle') {
            drawCircle(ctx, canvas);
        }
    }

    draw();
}

/**
 * Desenha visualização em barras de frequência
 * @param {CanvasRenderingContext2D} ctx - Contexto do canvas
 * @param {HTMLCanvasElement} canvas - Elemento canvas
 * @returns {void}
 */
function drawBars(ctx, canvas) {
    analyser.getByteFrequencyData(dataArray);

    const barWidth = (canvas.width / bufferLength) * 2.5;
    let barHeight;
    let x = 0;

    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#8b5cf6');
    gradient.addColorStop(1, '#6366f1');

    for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] / 255) * canvas.height * 0.8;

        ctx.fillStyle = gradient;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

        x += barWidth + 1;
    }
}

/**
 * Desenha visualização de forma de onda
 * @param {CanvasRenderingContext2D} ctx - Contexto do canvas
 * @param {HTMLCanvasElement} canvas - Elemento canvas
 * @returns {void}
 */
function drawWave(ctx, canvas) {
    ctx.lineWidth = 3;
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
    gradient.addColorStop(0, '#6366f1');
    gradient.addColorStop(0.5, '#8b5cf6');
    gradient.addColorStop(1, '#6366f1');
    ctx.strokeStyle = gradient;
    ctx.beginPath();

    const sliceWidth = canvas.width / bufferLength;
    let x = 0;

    for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * canvas.height) / 2;

        if (i === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }

        x += sliceWidth;
    }

    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
}

/**
 * Desenha visualização circular de frequência
 * @param {CanvasRenderingContext2D} ctx - Contexto do canvas
 * @param {HTMLCanvasElement} canvas - Elemento canvas
 * @returns {void}
 */
function drawCircle(ctx, canvas) {
    analyser.getByteFrequencyData(dataArray);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 50;

    ctx.lineWidth = 2;

    for (let i = 0; i < bufferLength; i++) {
        const angle = (i / bufferLength) * Math.PI * 2;
        const amplitude = (dataArray[i] / 255) * 50;

        const x1 = centerX + Math.cos(angle) * radius;
        const y1 = centerY + Math.sin(angle) * radius;
        const x2 = centerX + Math.cos(angle) * (radius + amplitude);
        const y2 = centerY + Math.sin(angle) * (radius + amplitude);

        const hue = (i / bufferLength) * 360;
        ctx.strokeStyle = `hsl(${hue}, 70%, 60%)`;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }
}

// ===========================
// Theme Toggle
// ===========================

/**
 * Alterna entre tema claro e escuro
 * Salva a preferência no localStorage
 * @returns {void}
 */
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);

    const themeButton = document.getElementById('themeToggle');
    themeButton.textContent = newTheme === 'light' ? '☀️' : '🌙';

    localStorage.setItem('theme', newTheme);
}

// ===========================
// Event Listeners
// ===========================

/**
 * Inicializa a aplicação quando o DOM estiver carregado
 * Configura todos os event listeners e componentes
 */
document.addEventListener('DOMContentLoaded', () => {
    // Initialize components
    createPiano();
    createDrumPads();
    createSequencer();

    // Load saved theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    document.getElementById('themeToggle').textContent = savedTheme === 'light' ? '☀️' : '🌙';

    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);

    // Visualizer
    document.getElementById('startAudio').addEventListener('click', startVisualizer);
    document.getElementById('visualizerType').addEventListener('change', () => {
        if (isAudioStarted) {
            cancelAnimationFrame(animationId);
            startVisualizer();
        }
    });

    // Instrument selector
    document.getElementById('instrumentControl').addEventListener('change', (e) => {
        currentInstrument = e.target.value;
        const titles = {
            piano: 'Teclado Musical',
            guitar: 'Teclado Musical',
            bass: 'Teclado Musical',
            flute: 'Teclado Musical',
            drums: 'Teclado Musical'
        };
        document.querySelector('.piano-section .card-title').textContent = titles[currentInstrument];
    });

    // Piano controls
    document.getElementById('volumeControl').addEventListener('input', (e) => {
        currentVolume = e.target.value / 100;
        document.getElementById('volumeValue').textContent = e.target.value + '%';
    });

    document.getElementById('octaveControl').addEventListener('change', (e) => {
        currentOctave = parseInt(e.target.value);
        createPiano();
    });

    document.getElementById('reverbControl').addEventListener('input', (e) => {
        reverbAmount = e.target.value / 100;
        document.getElementById('reverbValue').textContent = e.target.value + '%';
    });

    document.getElementById('sustainControl').addEventListener('input', (e) => {
        sustainAmount = e.target.value / 100;
        document.getElementById('sustainValue').textContent = e.target.value + '%';
    });

    // Sequencer controls
    document.getElementById('playSequence').addEventListener('click', playSequence);
    document.getElementById('stopSequence').addEventListener('click', stopSequence);
    document.getElementById('clearSequence').addEventListener('click', clearSequencer);

    document.getElementById('bpmControl').addEventListener('input', (e) => {
        bpm = parseInt(e.target.value);
        document.getElementById('bpmValue').textContent = bpm;

        if (isPlaying) {
            stopSequence();
            playSequence();
        }
    });

    // Keyboard support for piano (first octave)
    const keyMap = {
        'a': 'C', 'w': 'C#', 's': 'D', 'e': 'D#', 'd': 'E', 'f': 'F',
        't': 'F#', 'g': 'G', 'y': 'G#', 'h': 'A', 'u': 'A#', 'j': 'B'
    };

    // Second octave mapping
    const keyMap2 = {
        'z': 'C', 'x': 'D', 'c': 'E', 'v': 'F', 'b': 'G', 'n': 'A', 'm': 'B'
    };

    document.addEventListener('keydown', (e) => {
        const key = e.key.toLowerCase();

        if (keyMap[key] && !e.repeat) {
            playNote(keyMap[key], 0);
        } else if (keyMap2[key] && !e.repeat) {
            playNote(keyMap2[key], 1);
        }
    });

    document.addEventListener('keyup', (e) => {
        const key = e.key.toLowerCase();

        if (keyMap[key]) {
            stopNote(`${keyMap[key]}_0`);
        } else if (keyMap2[key]) {
            stopNote(`${keyMap2[key]}_1`);
        }
    });
});

// ===========================
// Cleanup on page unload
// ===========================

/**
 * Limpa recursos de áudio ao descarregar a página
 */
window.addEventListener('beforeunload', () => {
    if (audioContext) {
        audioContext.close();
    }
});
