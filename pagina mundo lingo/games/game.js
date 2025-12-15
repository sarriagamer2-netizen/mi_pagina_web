// ============================================
// ENGLISH CHALLENGE - JUEGOS COMPLETOS
// ============================================

// Variables globales
let gameData = {};
let currentGameType = 'quiz';
let currentAgeGroup = 'kids';
let currentLevel = 'basic';

let score = 0;
let streak = 0;
let bestStreak = 0;
let timer = 900;
let selectedTimeLimit = 900;
let timerInterval = null;
let gameActive = false;

// Para cada juego
let quizQuestions = [];
let currentQuestionIndex = 0;
let totalQuestions = 100;

// Variables específicas para cada juego
let memoryCards = [];
let memoryFlippedCards = [];
let memoryMatchedPairs = 0;
let memoryCanFlip = true;

let dragItems = [];
let dragMatchedItems = 0;
let draggedElement = null;

let orderWords = [];
let orderCurrentSentence = [];
let orderCorrectSentence = [];

// Sistema de medallas
let unlockedBadges = {
    bronze: false,
    silver: false,
    gold: false,
    cup: false
};

// Elementos DOM
const elements = {
    gameContent: null,
    scoreElement: null,
    streakElement: null,
    timerElement: null,
    progressElement: null,
    startGameBtn: null,
    nextBtn: null,
    newGameBtn: null,
    hintBtn: null,
    ageGroupSelect: null,
    levelSelect: null,
    gameTypeSelect: null,
    correctFeedback: null,
    incorrectFeedback: null
};

// ============================================
// INICIALIZACIÓN
// ============================================

document.addEventListener('DOMContentLoaded', async function() {
    console.log('🎮 Inicializando English Challenge...');
    
    try {
        // Inicializar elementos DOM
        initElements();
        
        // Cargar datos del juego
        await loadGameData();
        
        // Configurar eventos
        setupEventListeners();
        
        // Mostrar pantalla de bienvenida
        showWelcomeScreen();
        
        // Cargar medallas guardadas
        loadBadgesFromStorage();
        
        // Actualizar medallas
        checkBadges();
        
        console.log('✅ Juego listo!');
    } catch (error) {
        console.error('❌ Error en inicialización:', error);
        showMessage('Error al inicializar el juego. Por favor, recarga la página.');
    }
});

function initElements() {
    elements.gameContent = document.getElementById('gameContent');
    elements.scoreElement = document.getElementById('score');
    elements.streakElement = document.getElementById('streak');
    elements.timerElement = document.getElementById('timer');
    elements.progressElement = document.getElementById('progress');
    elements.startGameBtn = document.getElementById('startGame');
    elements.nextBtn = document.getElementById('nextBtn');
    elements.newGameBtn = document.getElementById('newGameBtn');
    elements.hintBtn = document.getElementById('hintBtn');
    elements.ageGroupSelect = document.getElementById('ageGroup');
    elements.levelSelect = document.getElementById('level');
    elements.gameTypeSelect = document.getElementById('gameType');
    elements.correctFeedback = document.getElementById('correctFeedback');
    elements.incorrectFeedback = document.getElementById('incorrectFeedback');
    
    // === AGREGAR AQUÍ EL BOTÓN DE DEBUG ===
    // Crear botón de debug
    const debugBtn = document.createElement('button');
    debugBtn.textContent = '🔧 Debug';
    debugBtn.id = 'debugBtn';
    debugBtn.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 1000;
        padding: 10px 15px;
        background: #ff4444;
        color: white;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        font-family: Arial, sans-serif;
        font-size: 14px;
        box-shadow: 0 2px 5px rgba(0,0,0,0.3);
    `;
    
    debugBtn.onclick = function() {
        console.log('=== DEBUG INFO ===');
        console.log('Configuración actual:', {
            ageGroup: currentAgeGroup,
            level: currentLevel,
            gameType: currentGameType,
            score: score,
            gameActive: gameActive
        });
        
        console.log('Estructura de datos:');
        console.log('1. Quiz data disponible:');
        ['kids', 'teens', 'adults'].forEach(age => {
            if (gameData.quiz && gameData.quiz[age]) {
                console.log(`   ${age}:`, Object.keys(gameData.quiz[age]));
                Object.keys(gameData.quiz[age]).forEach(level => {
                    console.log(`     ${level}:`, gameData.quiz[age][level].length, 'preguntas');
                });
            } else {
                console.log(`   ${age}: No disponible`);
            }
        });
        
        console.log('2. Datos actuales para selección:');
        if (gameData.quiz && gameData.quiz[currentAgeGroup] && gameData.quiz[currentAgeGroup][currentLevel]) {
            console.log(`   ${currentAgeGroup} - ${currentLevel}:`, 
                gameData.quiz[currentAgeGroup][currentLevel].length, 'preguntas encontradas');
            
            // Mostrar primeras 3 preguntas como ejemplo
            const questions = gameData.quiz[currentAgeGroup][currentLevel];
            if (questions.length > 0) {
                console.log('   Ejemplos de preguntas:');
                questions.slice(0, 3).forEach((q, i) => {
                    console.log(`     ${i+1}. ${q.question} (${q.language || 'mixed'})`);
                });
            }
        } else {
            console.log(`   ${currentAgeGroup} - ${currentLevel}: NO ENCONTRADO`);
            
            // Sugerir niveles disponibles
            if (gameData.quiz && gameData.quiz[currentAgeGroup]) {
                const availableLevels = Object.keys(gameData.quiz[currentAgeGroup]);
                console.log(`   Niveles disponibles para ${currentAgeGroup}:`, availableLevels);
            }
        }
        
        console.log('=== FIN DEBUG ===');
        
        // Mostrar alerta con info básica
        alert(`Debug Info:\n\nConfig: ${currentAgeGroup} - ${currentLevel}\nQuiz disponible: ${gameData.quiz && gameData.quiz[currentAgeGroup] && gameData.quiz[currentAgeGroup][currentLevel] ? 'SÍ' : 'NO'}\n\nRevisa la consola (F12) para más detalles.`);
    };
    
    document.body.appendChild(debugBtn);
}

function setupEventListeners() {
    console.log('⚙️ Configurando eventos...');
    
    if (elements.startGameBtn) {
        elements.startGameBtn.addEventListener('click', startGame);
    }
    
    if (elements.nextBtn) {
        elements.nextBtn.addEventListener('click', nextQuestion);
    }
    
    if (elements.newGameBtn) {
        elements.newGameBtn.addEventListener('click', resetGame);
    }
    
    if (elements.hintBtn) {
        elements.hintBtn.addEventListener('click', showHint);
    }
    
    if (elements.ageGroupSelect) {
        elements.ageGroupSelect.addEventListener('change', function() {
            currentAgeGroup = this.value;
            updateLevelsBasedOnAge();
        });
    }
    
    if (elements.levelSelect) {
        elements.levelSelect.addEventListener('change', function() {
            currentLevel = this.value;
            updateInstructions();
        });
    }
    
    if (elements.gameTypeSelect) {
        elements.gameTypeSelect.addEventListener('change', function() {
            currentGameType = this.value;
        });
    }
    
    const timeLimitSelect = document.getElementById('timeLimit');
    if (timeLimitSelect) {
        timeLimitSelect.addEventListener('change', function() {
            selectedTimeLimit = parseInt(this.value);
            timer = selectedTimeLimit;
            updateTimer();
        });
    }
}

async function loadGameData() {
    try {
        console.log('📥 Intentando cargar data.json...');
        
        // Intentar diferentes rutas para el archivo JSON
        const possiblePaths = [
            'data.json',
            './data.json',
            '../data.json',
            'game/data.json'
        ];
        
        let response = null;
        for (const path of possiblePaths) {
            try {
                console.log(`Intentando cargar desde: ${path}`);
                response = await fetch(path);
                if (response.ok) break;
            } catch (e) {
                console.log(`Fallo en ruta: ${path}`);
                continue;
            }
        }
        
        if (!response || !response.ok) {
            throw new Error('No se pudo cargar data.json desde ninguna ruta');
        }
        
        gameData = await response.json();
        console.log('✅ JSON cargado exitosamente desde:', response.url);
        
        // Verificar estructura básica
        if (!gameData.quiz) {
            console.error('❌ ERROR CRÍTICO: El JSON no tiene propiedad "quiz"');
            alert('ERROR: El archivo data.json no tiene la propiedad "quiz". Verifica el formato.');
        } else {
            console.log('📊 Estructura del quiz encontrada:');
            Object.keys(gameData.quiz).forEach(ageGroup => {
                console.log(`   ${ageGroup}:`, Object.keys(gameData.quiz[ageGroup]));
            });
        }
        
        // Inicializar niveles disponibles
        updateLevelsBasedOnAge();
        
    } catch (error) {
        console.error('❌ Error crítico cargando datos:', error);
        
        // Datos de emergencia con niveles diferenciados
        gameData = getEmergencyData();
        
        alert('⚠️ Se cargaron datos de prueba. Si ves esto, hay un problema con data.json');
    }
}

function getEmergencyData() {
    return {
        quiz: { 
            kids: { 
                basic: [
                    {
                        "question": "¿Qué color es el sol?",
                        "options": ["Red", "Yellow", "Blue", "Green"],
                        "correct": 1,
                        "type": "colors",
                        "language": "es",
                        "hint": "El sol es amarillo"
                    },
                    {
                        "question": "¿Qué animal dice 'miau'?",
                        "options": ["Dog", "Cat", "Cow", "Bird"],
                        "correct": 1,
                        "type": "animals",
                        "language": "es",
                        "hint": "El gato dice miau"
                    }
                ],
                intermediate: [
                    {
                        "question": "The sun is yellow. ¿Qué significa 'yellow'?",
                        "options": ["Rojo", "Amarillo", "Azul", "Verde"],
                        "correct": 1,
                        "type": "colors",
                        "language": "mixed"
                    },
                    {
                        "question": "I have a pet that says 'meow'. ¿Qué animal es?",
                        "options": ["Perro", "Gato", "Vaca", "Pájaro"],
                        "correct": 1,
                        "type": "animals",
                        "language": "mixed"
                    }
                ],
                advanced: [
                    {
                        "question": "What is the color of the sun?",
                        "options": ["Red", "Yellow", "Blue", "Green"],
                        "correct": 1,
                        "type": "colors",
                        "language": "en"
                    },
                    {
                        "question": "Which animal makes the sound 'meow'?",
                        "options": ["Dog", "Cat", "Cow", "Bird"],
                        "correct": 1,
                        "type": "animals",
                        "language": "en"
                    }
                ]
            },
            teens: { 
                basic: [],
                intermediate: [],
                advanced: []
            },
            adults: { 
                basic: [],
                intermediate: [],
                advanced: []
            }
        },
        memory: { 
            kids: { 
                basic: [
                    {"word": "Apple", "image": "🍎", "translation": "Manzana"},
                    {"word": "Cat", "image": "🐱", "translation": "Gato"}
                ],
                intermediate: [
                    {"word": "Red", "image": "🔴", "translation": "Rojo"},
                    {"word": "Blue", "image": "🔵", "translation": "Azul"}
                ],
                advanced: [
                    {"word": "Computer", "image": "💻", "translation": "Computadora"},
                    {"word": "Book", "image": "📖", "translation": "Libro"}
                ]
            },
            teens: { basic: [], intermediate: [], advanced: [] },
            adults: { basic: [], intermediate: [], advanced: [] }
        },
        drag: { 
            kids: { 
                basic: [
                    {
                        "question": "Une las palabras con las imágenes:",
                        "items": [
                            {"text": "Apple", "target": "🍎", "translation": "Manzana"},
                            {"text": "Cat", "target": "🐱", "translation": "Gato"}
                        ]
                    }
                ],
                intermediate: [],
                advanced: []
            },
            teens: { basic: [], intermediate: [], advanced: [] },
            adults: { basic: [], intermediate: [], advanced: [] }
        },
        order: { 
            kids: { 
                basic: [
                    {
                        "question": "Ordena: 'Yo manzana tengo una' (en inglés)",
                        "words": ["I", "have", "a", "apple"],
                        "correct": ["I", "have", "a", "apple"],
                        "translation": "Tengo una manzana",
                        "language": "es"
                    }
                ],
                intermediate: [],
                advanced: []
            },
            teens: { basic: [], intermediate: [], advanced: [] },
            adults: { basic: [], intermediate: [], advanced: [] }
        }
    };
}

function updateLevelsBasedOnAge() {
    if (!elements.levelSelect) return;
    
    const levelSelect = elements.levelSelect;
    const previousValue = levelSelect.value;
    
    // Limpiar opciones actuales
    levelSelect.innerHTML = '';
    
    // Verificar qué niveles están disponibles para esta edad
    if (gameData.quiz && gameData.quiz[currentAgeGroup]) {
        const availableLevels = Object.keys(gameData.quiz[currentAgeGroup]);
        
        const levelOptions = [
            { value: 'basic', label: 'Básico (Preguntas en español)' },
            { value: 'intermediate', label: 'Intermedio (Mezcla español/inglés)' },
            { value: 'advanced', label: 'Avanzado (Todo en inglés)' }
        ];
        
        // Agregar solo los niveles disponibles
        levelOptions.forEach(option => {
            if (availableLevels.includes(option.value)) {
                const optionElement = document.createElement('option');
                optionElement.value = option.value;
                optionElement.textContent = option.label;
                levelSelect.appendChild(optionElement);
            }
        });
        
        // Si el nivel anterior no está disponible, seleccionar el primero disponible
        if (!availableLevels.includes(previousValue) && levelSelect.options.length > 0) {
            levelSelect.value = levelSelect.options[0].value;
            currentLevel = levelSelect.value;
        }
    }
}

function loadBadgesFromStorage() {
    try {
        const savedBadges = localStorage.getItem('englishChallengeBadges');
        if (savedBadges) {
            unlockedBadges = JSON.parse(savedBadges);
        }
    } catch (error) {
        console.error('Error cargando medallas:', error);
    }
}

function saveBadgesToStorage() {
    try {
        localStorage.setItem('englishChallengeBadges', JSON.stringify(unlockedBadges));
    } catch (error) {
        console.error('Error guardando medallas:', error);
    }
}

// ============================================
// FUNCIONES PRINCIPALES DEL JUEGO
// ============================================

function startGame() {
    console.log('🚀 Iniciando juego...');
    
    try {
        // Obtener configuración actual
        currentAgeGroup = elements.ageGroupSelect ? elements.ageGroupSelect.value : 'kids';
        currentLevel = elements.levelSelect ? elements.levelSelect.value : 'basic';
        currentGameType = elements.gameTypeSelect ? elements.gameTypeSelect.value : 'quiz';

        // Debug
        debugDataStructure();
        
        // Obtener tiempo seleccionado
        const timeLimitSelect = document.getElementById('timeLimit');
        selectedTimeLimit = timeLimitSelect ? parseInt(timeLimitSelect.value) : 900;
        timer = selectedTimeLimit;
        
        console.log(`⚙️ Configuración: ${currentGameType} | ${currentAgeGroup} | ${currentLevel}`);
        
        // Reiniciar estado
        resetGameState();
        
        // Verificar que haya contenido
        if (!gameData[currentGameType] || !gameData[currentGameType][currentAgeGroup]) {
            showMessage('No hay contenido para esta configuración.');
            return;
        }
        
        // Obtener niveles disponibles
        const availableLevels = Object.keys(gameData[currentGameType][currentAgeGroup]);
        if (!availableLevels.includes(currentLevel) && availableLevels.length > 0) {
            currentLevel = availableLevels[0];
            if (elements.levelSelect) {
                elements.levelSelect.value = currentLevel;
            }
        }
        
        // Cargar juego según el tipo
        switch(currentGameType) {
            case 'quiz':
                loadQuizGame();
                break;
            case 'memory':
                loadMemoryGame();
                break;
            case 'drag':
                loadDragGame();
                break;
            case 'order':
                loadOrderGame();
                break;
            default:
                showMessage('Tipo de juego no reconocido.');
                return;
        }
        
        // Iniciar temporizador
        startTimer();
        
        // Actualizar instrucciones
        updateInstructions();
        
        gameActive = true;
        
    } catch (error) {
        console.error('❌ Error al iniciar juego:', error);
        showMessage('Error al iniciar el juego.');
    }
}

function nextQuestion() {
    if (elements.nextBtn) {
        elements.nextBtn.disabled = true;
    }
    
    switch(currentGameType) {
        case 'quiz':
            if (currentQuestionIndex < totalQuestions - 1) {
                currentQuestionIndex++;
                showQuizQuestion();
                updateProgress();
            } else {
                endGame();
            }
            break;
            
        case 'memory':
        case 'drag':
        case 'order':
            // Reiniciar el mismo juego
            startGame();
            break;
    }
}

// ============================================
// QUIZ GAME (100 PREGUNTAS)
// ============================================

function loadQuizGame() {
    try {
        let questions = [];
        
        console.log('🔍 Intentando acceder a:', `gameData.quiz.${currentAgeGroup}.${currentLevel}`);
        
        if (!gameData.quiz) {
            console.error('❌ gameData.quiz no existe');
            showMessage('Error: Los datos del juego no se cargaron correctamente.');
            return;
        }
        
        if (!gameData.quiz[currentAgeGroup]) {
            console.error(`❌ gameData.quiz.${currentAgeGroup} no existe`);
            console.log('Grupos de edad disponibles:', Object.keys(gameData.quiz));
            showMessage(`No hay contenido para ${currentAgeGroup}. Intenta con otra edad.`);
            return;
        }
        
        if (!gameData.quiz[currentAgeGroup][currentLevel]) {
            console.error(`❌ gameData.quiz.${currentAgeGroup}.${currentLevel} no existe`);
            console.log(`Niveles disponibles para ${currentAgeGroup}:`, Object.keys(gameData.quiz[currentAgeGroup]));
            showMessage(`No hay contenido para nivel ${currentLevel}. Intenta con otro nivel.`);
            return;
        }
        
        questions = gameData.quiz[currentAgeGroup][currentLevel];
        
        console.log(`✅ Preguntas encontradas: ${questions.length} para ${currentAgeGroup} - ${currentLevel}`);
        
        if (questions.length === 0) {
            showMessage(`No hay preguntas para ${currentAgeGroup} - ${currentLevel}. Hay ${questions.length} preguntas.`);
            return;
        }
        
        // Crear 100 preguntas
        quizQuestions = [];
        totalQuestions = 100;
        
        // Si hay menos de 100 preguntas, repetirlas
        if (questions.length < totalQuestions) {
            const repetitions = Math.ceil(totalQuestions / questions.length);
            for (let i = 0; i < repetitions; i++) {
                const shuffled = shuffleArray([...questions]);
                quizQuestions = quizQuestions.concat(shuffled);
            }
            quizQuestions = quizQuestions.slice(0, totalQuestions);
        } else {
            // Si hay más de 100 preguntas, tomar 100 aleatorias
            quizQuestions = shuffleArray([...questions]).slice(0, totalQuestions);
        }
        
        currentQuestionIndex = 0;
        
        console.log(`📝 Quiz: ${quizQuestions.length} preguntas cargadas de ${questions.length} disponibles`);
        
        showQuizQuestion();
        updateProgress();
        
        if (elements.nextBtn) {
            elements.nextBtn.disabled = false;
        }
        
    } catch (error) {
        console.error('❌ Error cargando quiz:', error);
        showMessage('Error al cargar las preguntas. Por favor, verifica la configuración.');
    }
}

function showQuizQuestion() {
    if (currentQuestionIndex >= quizQuestions.length) {
        endGame();
        return;
    }
    
    try {
        const question = quizQuestions[currentQuestionIndex];
        const options = [...question.options];
        const shuffledOptions = shuffleArray(options);
        const correctIndex = shuffledOptions.indexOf(options[question.correct]);
        
        // Determinar idioma de la pregunta
        const language = question.language || 'es';
        const languageBadge = getLanguageBadge(language);
        
        const html = `
            <div class="quiz-container">
                <div class="quiz-header">
                    <div class="question-counter">
                        Pregunta ${currentQuestionIndex + 1} de ${totalQuestions}
                    </div>
                    <div class="level-display">
                        <span class="level-badge ${currentLevel}">${currentLevel}</span>
                        ${languageBadge}
                    </div>
                    <div class="points-info">
                        <span class="points-display">Puntos: ${score} / 100</span>
                    </div>
                </div>
                <div class="quiz-question">
                    <h3>${question.question}</h3>
                    ${question.type ? `<div class="question-type">${question.type}</div>` : ''}
                    ${question.hint && currentLevel === 'basic' ? `<div class="question-hint">💡 ${question.hint}</div>` : ''}
                </div>
                <div class="quiz-options">
                    ${shuffledOptions.map((option, index) => `
                        <div class="quiz-option" data-index="${index}" data-correct="${index === correctIndex}">
                            <span class="option-letter">${String.fromCharCode(65 + index)}</span>
                            <span class="option-text">${option}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="quiz-help">
                    <p>🎯 Objetivo: 100 puntos - Cada acierto: +1 punto</p>
                    <div class="progress-container">
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${(score/100)*100}%"></div>
                        </div>
                        <div class="progress-text">${score} / 100 puntos</div>
                    </div>
                </div>
            </div>
        `;
        
        elements.gameContent.innerHTML = html;
        
        // Agregar eventos a las opciones
        document.querySelectorAll('.quiz-option').forEach(option => {
            option.addEventListener('click', function() {
                if (!gameActive) return;
                
                const isCorrect = this.dataset.correct === 'true';
                
                // Marcar todas las opciones
                document.querySelectorAll('.quiz-option').forEach(opt => {
                    opt.style.pointerEvents = 'none';
                    if (opt.dataset.correct === 'true') {
                        opt.classList.add('correct');
                    }
                    if (opt === this && !isCorrect) {
                        opt.classList.add('incorrect');
                    }
                });
                
                // Actualizar puntuación
                if (isCorrect) {
                    score += 1;
                    streak += 1;
                    if (streak > bestStreak) bestStreak = streak;
                    
                    // Verificar medallas
                    checkBadgeUnlocks();
                    
                    showFeedback(true, "¡Correcto! +1 punto");
                    
                    // Si alcanzó 100 puntos, terminar el juego
                    if (score >= 100) {
                        setTimeout(() => {
                            endGame();
                        }, 1500);
                    }
                } else {
                    streak = 0;
                    showFeedback(false, "Incorrecto. Intenta la siguiente.");
                }
                
                updateScore();
                updateStreak();
                
                // Habilitar botón siguiente después de un tiempo
                setTimeout(() => {
                    if (elements.nextBtn) {
                        elements.nextBtn.disabled = false;
                    }
                }, 1500);
            });
        });
        
    } catch (error) {
        console.error('❌ Error mostrando pregunta:', error);
        showMessage('Error al mostrar la pregunta.');
    }
}

function getLanguageBadge(language) {
    const badges = {
        'es': '<span class="language-badge spanish">ES</span>',
        'en': '<span class="language-badge english">EN</span>',
        'mixed': '<span class="language-badge mixed">ES/EN</span>'
    };
    return badges[language] || badges['es'];
}

// ============================================
// MEMORY GAME
// ============================================

function loadMemoryGame() {
    try {
        let memoryData = [];
        
        if (gameData.memory && 
            gameData.memory[currentAgeGroup] && 
            gameData.memory[currentAgeGroup][currentLevel]) {
            memoryData = gameData.memory[currentAgeGroup][currentLevel];
        }
        
        console.log(`🎴 Memory data encontrada: ${memoryData.length} para ${currentAgeGroup} - ${currentLevel}`);
        
        if (memoryData.length === 0) {
            showMessage(`No hay cartas para Memory Game en ${currentAgeGroup} - ${currentLevel}. Intenta otra configuración.`);
            return;
        }
        
        // Usar 8 pares (16 cartas) máximo
        const pairs = Math.min(8, memoryData.length);
        let selectedCards = memoryData.slice(0, pairs);
        
        // Crear pares (2 de cada carta)
        memoryCards = [];
        selectedCards.forEach(card => {
            memoryCards.push({...card, id: card.word + "_1"});
            memoryCards.push({...card, id: card.word + "_2"});
        });
        
        memoryCards = shuffleArray(memoryCards);
        memoryFlippedCards = [];
        memoryMatchedPairs = 0;
        memoryCanFlip = true;
        
        console.log(`🎴 Memory Game: ${pairs} pares de cartas`);
        
        showMemoryGame();
        updateMemoryInstructions();
        
    } catch (error) {
        console.error('❌ Error cargando Memory Game:', error);
        showMessage('Error al cargar Memory Game.');
    }
}

function showMemoryGame() {
    // Determinar qué información mostrar según el nivel
    let showTranslation = currentLevel === 'basic';
    let showWord = currentLevel !== 'basic';
    
    const html = `
        <div class="memory-game">
            <div class="memory-header">
                <h3>🎴 Memory Game - ${getLevelName(currentLevel)}</h3>
                <div class="memory-stats">
                    <span>Puntos: ${score} | Pares: ${memoryMatchedPairs} de ${memoryCards.length / 2}</span>
                </div>
            </div>
            <div class="memory-instructions">
                <p>Encuentra todas las parejas de cartas iguales</p>
                <p class="hint">💡 Cada par encontrado vale 2 puntos</p>
                ${currentLevel === 'basic' ? '<p>Nivel Básico: Cartas con traducción</p>' : ''}
                ${currentLevel === 'advanced' ? '<p>Nivel Avanzado: Solo palabras en inglés</p>' : ''}
            </div>
            <div class="memory-grid">
                ${memoryCards.map((card, index) => `
                    <div class="memory-card" data-index="${index}" data-id="${card.id}">
                        <div class="card-front">?</div>
                        <div class="card-back">
                            <div class="card-image">${card.image || '📄'}</div>
                            ${showWord ? `<div class="card-word">${card.word}</div>` : ''}
                            ${showTranslation && card.translation ? `<div class="card-translation">${card.translation}</div>` : ''}
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="memory-controls">
                <button id="memoryHintBtn" class="btn btn-secondary">
                    <i class="fas fa-lightbulb"></i> Mostrar Todas (3s)
                </button>
                <button id="memoryNextBtn" class="btn btn-primary">
                    <i class="fas fa-forward"></i> Siguiente Juego
                </button>
            </div>
        </div>
    `;
    
    elements.gameContent.innerHTML = html;
    
    // Configurar eventos de las cartas
    document.querySelectorAll('.memory-card').forEach(card => {
        card.addEventListener('click', handleMemoryCardClick);
    });
    
    // Configurar botón de pista
    document.getElementById('memoryHintBtn').addEventListener('click', showAllMemoryCards);
    
    // Configurar botón siguiente
    document.getElementById('memoryNextBtn').addEventListener('click', startGame);
}

function handleMemoryCardClick() {
    if (!memoryCanFlip || this.classList.contains('flipped') || this.classList.contains('matched')) {
        return;
    }
    
    // Voltear la carta
    this.classList.add('flipped');
    memoryFlippedCards.push(this);
    
    // Si hay dos cartas volteadas
    if (memoryFlippedCards.length === 2) {
        memoryCanFlip = false;
        
        const card1 = memoryFlippedCards[0];
        const card2 = memoryFlippedCards[1];
        
        // Extraer el ID base
        const id1 = card1.dataset.id.split('_')[0];
        const id2 = card2.dataset.id.split('_')[0];
        const isMatch = id1 === id2;
        
        setTimeout(() => {
            if (isMatch) {
                // ¡Pareja encontrada!
                card1.classList.add('matched');
                card2.classList.add('matched');
                memoryMatchedPairs++;
                
                // Actualizar puntuación (2 puntos por par)
                score += 2;
                streak += 1;
                if (streak > bestStreak) bestStreak = streak;
                
                // Verificar medallas
                checkBadgeUnlocks();
                
                showFeedback(true, "¡Par encontrado! +2 puntos");
                
                updateScore();
                updateStreak();
                
                // Verificar si se completó el juego
                if (memoryMatchedPairs === memoryCards.length / 2) {
                    showFeedback(true, "¡Encontraste todos los pares!");
                }
            } else {
                // No es pareja, voltear de nuevo
                card1.classList.remove('flipped');
                card2.classList.remove('flipped');
                streak = 0;
                showFeedback(false, "No es pareja. ¡Sigue intentando!");
                updateStreak();
            }
            
            memoryFlippedCards = [];
            memoryCanFlip = true;
        }, 1000);
    }
}

function showAllMemoryCards() {
    if (!memoryCanFlip) return;
    
    memoryCanFlip = false;
    
    // Mostrar todas las cartas
    document.querySelectorAll('.memory-card').forEach(card => {
        if (!card.classList.contains('matched')) {
            card.classList.add('flipped');
        }
    });
    
    // Ocultar después de 2 segundos
    setTimeout(() => {
        document.querySelectorAll('.memory-card').forEach(card => {
            if (!card.classList.contains('matched')) {
                card.classList.remove('flipped');
            }
        });
        memoryCanFlip = true;
    }, 2000);
}

function updateMemoryInstructions() {
    const instructions = document.getElementById('instructions');
    if (!instructions) return;
    
    instructions.innerHTML = `
        <h3>🎴 Memory Game - ${getLevelName(currentLevel)}</h3>
        <p>Encuentra ${memoryCards.length / 2} pares de cartas iguales</p>
        <p class="hint">💡 Cada par encontrado te da 2 puntos</p>
        ${currentLevel === 'basic' ? '<p>Cartas mostradas con traducción al español</p>' : ''}
        ${currentLevel === 'intermediate' ? '<p>Cartas mostradas en inglés con traducción</p>' : ''}
        ${currentLevel === 'advanced' ? '<p>Cartas mostradas solo en inglés</p>' : ''}
    `;
}

// ============================================
// DRAG & DROP GAME
// ============================================

function loadDragGame() {
    try {
        let dragData = [];
        if (gameData.drag[currentAgeGroup] && gameData.drag[currentAgeGroup][currentLevel]) {
            dragData = gameData.drag[currentAgeGroup][currentLevel];
        }
        
        if (dragData.length === 0) {
            showMessage('No hay ejercicios para Drag & Drop.');
            return;
        }
        
        // Seleccionar un ejercicio aleatorio
        const exercise = dragData[Math.floor(Math.random() * dragData.length)];
        dragItems = shuffleArray([...exercise.items]);
        dragMatchedItems = 0;
        
        console.log(`🖱️ Drag Game: ${dragItems.length} elementos para arrastrar`);
        
        showDragGame(exercise);
        updateDragInstructions(exercise);
        
    } catch (error) {
        console.error('❌ Error cargando Drag Game:', error);
        showMessage('Error al cargar Drag & Drop.');
    }
}

function showDragGame(exercise) {
    // Determinar qué mostrar según el nivel
    let showTranslation = currentLevel === 'basic';
    
    const html = `
        <div class="drag-game">
            <div class="drag-header">
                <h3>🖱️ ${exercise.question}</h3>
                <div class="drag-stats">
                    <span>Emparejados: ${dragMatchedItems} de ${dragItems.length}</span>
                </div>
            </div>
            <div class="drag-instructions">
                <p>Arrastra cada palabra a su imagen correspondiente</p>
                <p class="hint">💡 Cada emparejamiento correcto vale 2 puntos</p>
                ${showTranslation ? '<p>Nivel Básico: Palabras en español</p>' : ''}
            </div>
            
            <div class="drag-container">
                <div class="drop-zones">
                    ${exercise.items.map((item, index) => `
                        <div class="drop-zone" data-target="${item.target}" id="zone-${index}">
                            <div class="zone-image">${item.target}</div>
                            <div class="zone-label">Suelta aquí</div>
                        </div>
                    `).join('')}
                </div>
                
                <div class="drag-items">
                    ${dragItems.map((item, index) => `
                        <div class="drag-item" draggable="true" data-text="${showTranslation ? item.translation || item.text : item.text}" data-target="${item.target}" id="item-${index}">
                            <div class="item-text">${showTranslation ? item.translation || item.text : item.text}</div>
                            <div class="drag-hint">⇄ Arrastrar</div>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="drag-controls">
                <button id="dragHintBtn" class="btn btn-secondary">
                    <i class="fas fa-lightbulb"></i> Mostrar Respuestas
                </button>
                <button id="dragNextBtn" class="btn btn-primary">
                    <i class="fas fa-forward"></i> Siguiente Juego
                </button>
            </div>
        </div>
    `;
    
    elements.gameContent.innerHTML = html;
    
    // Configurar eventos drag & drop
    setupDragAndDrop();
    
    // Configurar botón de pista
    document.getElementById('dragHintBtn').addEventListener('click', showDragHints);
    
    // Configurar botón siguiente
    document.getElementById('dragNextBtn').addEventListener('click', startGame);
}

function setupDragAndDrop() {
    // Elementos arrastrables
    document.querySelectorAll('.drag-item').forEach(item => {
        item.addEventListener('dragstart', function(e) {
            draggedElement = this;
            this.classList.add('dragging');
            e.dataTransfer.setData('text/plain', this.dataset.text);
        });
        
        item.addEventListener('dragend', function() {
            this.classList.remove('dragging');
            draggedElement = null;
        });
    });
    
    // Zonas de destino
    document.querySelectorAll('.drop-zone').forEach(zone => {
        zone.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.classList.add('drag-over');
        });
        
        zone.addEventListener('dragleave', function() {
            this.classList.remove('drag-over');
        });
        
        zone.addEventListener('drop', function(e) {
            e.preventDefault();
            this.classList.remove('drag-over');
            
            if (!draggedElement) return;
            
            // Verificar si es correcto
            if (draggedElement.dataset.target === this.dataset.target) {
                // ¡Correcto!
                draggedElement.style.opacity = '0.3';
                draggedElement.style.pointerEvents = 'none';
                
                this.innerHTML = `
                    <div class="zone-image">${this.dataset.target}</div>
                    <div class="zone-label correct">${draggedElement.dataset.text} ✓</div>
                `;
                this.classList.add('correct');
                
                dragMatchedItems++;
                
                // Actualizar puntuación (2 puntos por emparejamiento)
                score += 2;
                streak += 1;
                if (streak > bestStreak) bestStreak = streak;
                showFeedback(true, "¡Correcto! +2 puntos");
                checkBadgeUnlocks();
                updateScore();
                updateStreak();
                
                // Verificar si se completó el juego
                if (dragMatchedItems === dragItems.length) {
                    showFeedback(true, "¡Completaste el Drag & Drop!");
                }
            } else {
                // Incorrecto
                streak = 0;
                updateStreak();
                showFeedback(false, "Intenta con otra imagen");
            }
            
            draggedElement = null;
        });
    });
}

function showDragHints() {
    // Mostrar todas las correspondencias brevemente
    document.querySelectorAll('.drop-zone').forEach(zone => {
        if (!zone.classList.contains('correct')) {
            const original = zone.innerHTML;
            
            // Encontrar el texto correcto para esta zona
            const correctItem = dragItems.find(item => item.target === zone.dataset.target);
            if (correctItem) {
                const showTranslation = currentLevel === 'basic';
                const textToShow = showTranslation ? correctItem.translation || correctItem.text : correctItem.text;
                
                zone.innerHTML = `
                    <div class="zone-image">${zone.dataset.target}</div>
                    <div class="zone-label hint">${textToShow}</div>
                `;
                
                setTimeout(() => {
                    if (!zone.classList.contains('correct')) {
                        zone.innerHTML = original;
                    }
                }, 2000);
            }
        }
    });
}

function updateDragInstructions(exercise) {
    const instructions = document.getElementById('instructions');
    if (!instructions) return;
    
    instructions.innerHTML = `
        <h3>🖱️ Drag & Drop - ${getLevelName(currentLevel)}</h3>
        <p>${exercise.question}</p>
        <p class="hint">💡 Arrastra cada palabra sobre su imagen correspondiente</p>
        ${currentLevel === 'basic' ? '<p>Nivel Básico: Palabras en español</p>' : ''}
        ${currentLevel === 'intermediate' ? '<p>Nivel Intermedio: Palabras en inglés</p>' : ''}
        ${currentLevel === 'advanced' ? '<p>Nivel Avanzado: Solo palabras en inglés</p>' : ''}
    `;
}

// ============================================
// ORDER GAME
// ============================================

function loadOrderGame() {
    try {
        let orderData = [];
        if (gameData.order[currentAgeGroup] && gameData.order[currentAgeGroup][currentLevel]) {
            orderData = gameData.order[currentAgeGroup][currentLevel];
        }
        
        if (orderData.length === 0) {
            showMessage('No hay frases para ordenar.');
            return;
        }
        
        // Seleccionar una frase aleatoria
        const exercise = orderData[Math.floor(Math.random() * orderData.length)];
        orderWords = shuffleArray([...exercise.words]);
        orderCurrentSentence = [];
        orderCorrectSentence = exercise.correct;
        
        console.log(`📝 Order Game: Ordenar "${exercise.correct.join(' ')}"`);
        
        showOrderGame(exercise);
        updateOrderInstructions(exercise);
        
    } catch (error) {
        console.error('❌ Error cargando Order Game:', error);
        showMessage('Error al cargar Ordenar Frases.');
    }
}

function showOrderGame(exercise) {
    const html = `
        <div class="order-game">
            <div class="order-header">
                <h3>📝 Ordenar Frases - ${getLevelName(currentLevel)}</h3>
                <div class="order-stats">
                    <span>Ordena las palabras para formar una oración</span>
                </div>
            </div>
            <div class="order-instructions">
                <p>${exercise.question}</p>
                ${exercise.translation ? `<p class="translation">Traducción: ${exercise.translation}</p>` : ''}
                <p class="hint">💡 Cada oración correcta vale 5 puntos</p>
                ${exercise.language === 'es' ? '<p>Instrucciones en español</p>' : ''}
                ${exercise.language === 'en' ? '<p>Instructions in English</p>' : ''}
            </div>
            
            <div class="order-container">
                <div class="word-pool" id="wordPool">
                    <p>Palabras disponibles:</p>
                    <div class="pool-words">
                        ${orderWords.map((word, index) => `
                            <div class="pool-word" draggable="true" data-word="${word}" id="pool-${index}">
                                ${word}
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <div class="sentence-area" id="sentenceArea">
                    <p>Tu oración:</p>
                    <div class="sentence-words" id="sentenceWords">
                        <div class="empty-message">Arrastra las palabras aquí para formar la oración</div>
                    </div>
                </div>
            </div>
            
            <div class="order-controls">
                <button id="checkOrderBtn" class="btn btn-primary">
                    <i class="fas fa-check"></i> Verificar
                </button>
                <button id="orderHintBtn" class="btn btn-secondary">
                    <i class="fas fa-lightbulb"></i> Pista
                </button>
                <button id="orderNextBtn" class="btn btn-primary">
                    <i class="fas fa-forward"></i> Siguiente Juego
                </button>
            </div>
            
            <div class="order-feedback" id="orderFeedback"></div>
        </div>
    `;
    
    elements.gameContent.innerHTML = html;
    
    // Configurar eventos drag & drop para ordenar
    setupOrderDragAndDrop();
    
    // Configurar botón de verificar
    document.getElementById('checkOrderBtn').addEventListener('click', checkOrder);
    
    // Configurar botón de pista
    document.getElementById('orderHintBtn').addEventListener('click', showOrderHint);
    
    // Configurar botón siguiente
    document.getElementById('orderNextBtn').addEventListener('click', startGame);
}

function setupOrderDragAndDrop() {
    // Palabras en el pool
    document.querySelectorAll('.pool-word').forEach(word => {
        word.addEventListener('dragstart', function(e) {
            e.dataTransfer.setData('text/plain', this.dataset.word);
            this.classList.add('dragging');
        });
        
        word.addEventListener('dragend', function() {
            this.classList.remove('dragging');
        });
    });
    
    // Área de la oración
    const sentenceArea = document.getElementById('sentenceWords');
    
    sentenceArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.classList.add('drag-over');
    });
    
    sentenceArea.addEventListener('dragleave', function() {
        this.classList.remove('drag-over');
    });
    
    sentenceArea.addEventListener('drop', function(e) {
        e.preventDefault();
        this.classList.remove('drag-over');
        
        const word = e.dataTransfer.getData('text/plain');
        
        // Agregar palabra a la oración
        orderCurrentSentence.push(word);
        updateSentenceDisplay();
        
        // Remover palabra del pool
        const poolWord = document.querySelector(`.pool-word[data-word="${word}"]`);
        if (poolWord) {
            poolWord.style.display = 'none';
        }
    });
}

function updateSentenceDisplay() {
    const sentenceWords = document.getElementById('sentenceWords');
    
    if (orderCurrentSentence.length === 0) {
        sentenceWords.innerHTML = '<div class="empty-message">Arrastra las palabras aquí para formar la oración</div>';
        return;
    }
    
    sentenceWords.innerHTML = orderCurrentSentence.map((word, index) => `
        <div class="sentence-word" data-index="${index}">
            ${word}
            <button class="remove-word" onclick="removeFromSentence(${index})">×</button>
        </div>
    `).join('');
}

function removeFromSentence(index) {
    const removedWord = orderCurrentSentence.splice(index, 1)[0];
    updateSentenceDisplay();
    
    // Mostrar la palabra nuevamente en el pool
    const poolWord = document.querySelector(`.pool-word[data-word="${removedWord}"]`);
    if (poolWord) {
        poolWord.style.display = 'block';
    }
}

function checkOrder() {
    const isCorrect = JSON.stringify(orderCurrentSentence) === JSON.stringify(orderCorrectSentence);
    
    if (isCorrect) {
        // ¡Correcto! (5 puntos por oración)
        score += 5;
        streak += 1;
        if (streak > bestStreak) bestStreak = streak;
        
        showFeedback(true, "¡Frase correcta! +5 puntos");
        checkBadgeUnlocks();
        updateScore();
        updateStreak();
        
        // Mostrar mensaje de éxito
        const feedback = document.getElementById('orderFeedback');
        feedback.innerHTML = `
            <div class="feedback-hint">
                <i class="fas fa-check-circle"></i>
                <span>¡Perfecto! La oración es correcta</span>
            </div>
        `;
    } else {
        // Incorrecto
        streak = 0;
        updateStreak();
        showFeedback(false, "El orden no es correcto");
        
        // Mostrar pista
        const feedback = document.getElementById('orderFeedback');
        feedback.innerHTML = `
            <div class="feedback-hint">
                <i class="fas fa-lightbulb"></i>
                <span>Inténtalo de nuevo. Recuerda: "${orderCorrectSentence.join(' ')}"</span>
            </div>
        `;
    }
}

function showOrderHint() {
    // Mostrar la primera palabra correcta
    const firstCorrectWord = orderCorrectSentence[0];
    
    const feedback = document.getElementById('orderFeedback');
    feedback.innerHTML = `
        <div class="feedback-hint">
            <i class="fas fa-lightbulb"></i>
            <span>💡 Pista: La oración comienza con la palabra "${firstCorrectWord}"</span>
        </div>
    `;
    
    // Resaltar la palabra en el pool
    const poolWord = document.querySelector(`.pool-word[data-word="${firstCorrectWord}"]`);
    if (poolWord) {
        poolWord.classList.add('hint-highlight');
        setTimeout(() => {
            poolWord.classList.remove('hint-highlight');
        }, 2000);
    }
    
    setTimeout(() => {
        feedback.innerHTML = '';
    }, 3000);
}

function updateOrderInstructions(exercise) {
    const instructions = document.getElementById('instructions');
    if (!instructions) return;
    
    instructions.innerHTML = `
        <h3>📝 Ordenar Frases - ${getLevelName(currentLevel)}</h3>
        <p>${exercise.question}</p>
        ${exercise.translation ? `<p>Traducción: ${exercise.translation}</p>` : ''}
        <p class="hint">💡 Cada oración correcta te da 5 puntos</p>
    `;
}

// ============================================
// SISTEMA DE MEDALLAS SIMPLIFICADO
// ============================================

function checkBadgeUnlocks() {
    const badges = [
        { points: 10, name: "Bronce", icon: "🥉", type: "bronze", color: "#CD7F32" },
        { points: 25, name: "Plata", icon: "🥈", type: "silver", color: "#C0C0C0" },
        { points: 50, name: "Oro", icon: "🥇", type: "gold", color: "#FFD700" },
        { points: 100, name: "Copa Mundo Lingo", icon: "🏆", type: "cup", color: "#FF6B00" }
    ];
    
    badges.forEach(badge => {
        if (score >= badge.points && !unlockedBadges[badge.type]) {
            unlockedBadges[badge.type] = true;
            saveBadgesToStorage();
            showBadgeNotification(badge);
        }
    });
    
    checkBadges();
}

function showBadgeNotification(badge) {
    // Crear notificación
    const notification = document.createElement('div');
    notification.className = 'badge-notification';
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: linear-gradient(135deg, rgba(0,0,0,0.9), rgba(0,0,0,0.8));
        border-left: 5px solid ${badge.color};
        color: white;
        padding: 15px;
        border-radius: 10px;
        z-index: 10000;
        animation: slideInRight 0.5s ease, fadeOut 0.5s ease 4.5s forwards;
        max-width: 300px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
    `;
    
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 15px;">
            <div style="font-size: 3rem;">${badge.icon}</div>
            <div>
                <h4 style="margin: 0; color: ${badge.color};">¡Nueva Medalla!</h4>
                <p style="margin: 5px 0 0 0; font-size: 0.9em; opacity: 0.9;">
                    ${badge.name} - ${badge.points} puntos
                </p>
            </div>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto-eliminar después de 5 segundos
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

// ============================================
// FUNCIONES AUXILIARES
// ============================================

function showFeedback(isCorrect, message) {
    const correctFeedback = document.getElementById('correctFeedback');
    const incorrectFeedback = document.getElementById('incorrectFeedback');
    
    if (!correctFeedback || !incorrectFeedback) return;
    
    correctFeedback.classList.remove('show');
    incorrectFeedback.classList.remove('show');
    
    if (isCorrect) {
        correctFeedback.querySelector('span').textContent = message;
        correctFeedback.classList.add('show');
        setTimeout(() => correctFeedback.classList.remove('show'), 2000);
    } else {
        incorrectFeedback.querySelector('span').textContent = message;
        incorrectFeedback.classList.add('show');
        setTimeout(() => incorrectFeedback.classList.remove('show'), 2000);
    }
}

function endGame() {
    clearInterval(timerInterval);
    gameActive = false;
    
    const percentage = Math.round((score/100)*100);
    const isPerfect = score >= 100;
    
    const html = `
        <div class="game-results">
            <div class="results-header">
                <div class="results-icon">
                    ${isPerfect ? '🏆' : '🎯'}
                </div>
                <h3>${isPerfect ? '¡CAMPEÓN MUNDO LINGO!' : '¡Juego Terminado!'}</h3>
            </div>
            
            <div class="results-stats">
                <div class="result-item">
                    <span class="result-label">Puntuación final:</span>
                    <span class="result-value">${score} / 100</span>
                </div>
                <div class="result-item">
                    <span class="result-label">Mejor Racha:</span>
                    <span class="result-value">${bestStreak}</span>
                </div>
                <div class="result-item">
                    <span class="result-label">Tiempo restante:</span>
                    <span class="result-value">${formatTime(timer)}</span>
                </div>
                <div class="result-item">
                    <span class="result-label">Nivel jugado:</span>
                    <span class="result-value">${getLevelName(currentLevel)}</span>
                </div>
            </div>
            
            <div class="performance">
                <h4>Tu Desempeño:</h4>
                <div class="stars">
                    ${getStars(percentage)}
                </div>
                <p>${getPerformanceMessage(percentage)}</p>
            </div>
            
            <div class="results-actions">
                <button id="playAgainBtn" class="btn btn-primary">
                    <i class="fas fa-redo"></i> Jugar Otra Vez
                </button>
                <button id="mainMenuBtn" class="btn btn-secondary">
                    <i class="fas fa-home"></i> Menú Principal
                </button>
            </div>
        </div>
    `;
    
    elements.gameContent.innerHTML = html;
    
    document.getElementById('playAgainBtn').addEventListener('click', startGame);
    document.getElementById('mainMenuBtn').addEventListener('click', showWelcomeScreen);
    
    checkBadges();
}

function showWelcomeScreen() {
    elements.gameContent.innerHTML = `
        <div class="game-welcome">
            <div class="welcome-icon">🎮</div>
            <h3>¡Bienvenido a English Challenge!</h3>
            <p>Configura tu juego y haz clic en "Comenzar Juego" para empezar.</p>
            <div class="welcome-features">
                <div class="feature">
                    <div class="feature-icon">❓</div>
                    <h4>Quiz</h4>
                    <p>100 preguntas de selección múltiple</p>
                    <small>Niveles: Español → Mixto → Inglés</small>
                </div>
                <div class="feature">
                    <div class="feature-icon">🎴</div>
                    <h4>Memory</h4>
                    <p>Encuentra pares de cartas iguales</p>
                    <small>Progresión por niveles</small>
                </div>
                <div class="feature">
                    <div class="feature-icon">🖱️</div>
                    <h4>Drag & Drop</h4>
                    <p>Arrastra palabras a sus imágenes</p>
                    <small>Español → Inglés</small>
                </div>
                <div class="feature">
                    <div class="feature-icon">📝</div>
                    <h4>Ordenar</h4>
                    <p>Ordena palabras para formar frases</p>
                    <small>Instrucciones progresivas</small>
                </div>
            </div>
        </div>
    `;
}

function updateInstructions() {
    const instructions = document.getElementById('instructions');
    if (!instructions) return;
    
    const ageNames = {
        kids: 'Niños (6-11 años)',
        teens: 'Jóvenes (12-17 años)', 
        adults: 'Adultos (18+ años)'
    };
    
    const levelDescriptions = {
        basic: 'Preguntas en español • Respuestas en inglés',
        intermediate: 'Mezcla español/inglés • Progresivo',
        advanced: 'Todo en inglés • Nivel avanzado'
    };
    
    const gameNames = {
        quiz: 'Quiz Interactivo',
        memory: 'Memory Game',
        drag: 'Drag & Drop',
        order: 'Ordenar Frases'
    };
    
    const timeMinutes = Math.floor(selectedTimeLimit / 60);
    
    instructions.innerHTML = `
        <h3>${gameNames[currentGameType]} - ${getLevelName(currentLevel)}</h3>
        <p><strong>Configuración:</strong> ${ageNames[currentAgeGroup]} • ${getLevelName(currentLevel)}</p>
        <p><strong>Características:</strong> ${levelDescriptions[currentLevel]}</p>
        <p><strong>Tiempo límite:</strong> ${timeMinutes} minutos</p>
    `;
}

function getLevelName(level) {
    const names = {
        'basic': 'Básico',
        'intermediate': 'Intermedio',
        'advanced': 'Avanzado'
    };
    return names[level] || level;
}

function updateProgress() {
    if (elements.progressElement) {
        if (currentGameType === 'quiz') {
            elements.progressElement.textContent = `${currentQuestionIndex + 1}/${totalQuestions}`;
        } else {
            elements.progressElement.textContent = 'Juego activo';
        }
    }
}

function updateScore() {
    if (elements.scoreElement) {
        elements.scoreElement.textContent = score;
    }
    
    const currentPointsEl = document.getElementById('currentPoints');
    if (currentPointsEl) {
        currentPointsEl.textContent = score;
    }
}

function updateStreak() {
    if (elements.streakElement) {
        elements.streakElement.textContent = streak;
    }
}

function showMessage(message) {
    elements.gameContent.innerHTML = `
        <div class="game-message">
            <div class="message-icon">⚠️</div>
            <h3>Información</h3>
            <p>${message}</p>
            <button class="btn btn-primary" onclick="showWelcomeScreen()">
                <i class="fas fa-home"></i> Volver al Menú
            </button>
        </div>
    `;
}

function showHint() {
    if (!gameActive) return;
    
    const hints = {
        quiz: ["💡 Lee cuidadosamente cada pregunta"],
        memory: ["💡 Memoriza la posición de las cartas"],
        drag: ["💡 Observa bien las imágenes antes de arrastrar"],
        order: ["💡 Piensa en la estructura básica de la oración"]
    };
    
    const gameHints = hints[currentGameType] || hints.quiz;
    const hint = gameHints[Math.floor(Math.random() * gameHints.length)];
    showFeedback(true, hint);
}

// ============================================
// TEMPORIZADOR
// ============================================

function startTimer() {
    clearInterval(timerInterval);
    updateTimer();
    
    timerInterval = setInterval(() => {
        timer--;
        updateTimer();
        
        if (timer <= 0) {
            clearInterval(timerInterval);
            showMessage('⏰ ¡Tiempo agotado!');
            setTimeout(() => endGame(), 2000);
        }
    }, 1000);
}

function updateTimer() {
    if (!elements.timerElement) return;
    
    const minutes = Math.floor(timer / 60);
    const seconds = timer % 60;
    elements.timerElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    
    if (timer <= 30) {
        elements.timerElement.style.color = '#ff4444';
    } else if (timer <= 60) {
        elements.timerElement.style.color = '#ffaa00';
    } else {
        elements.timerElement.style.color = '#FFD700';
    }
}

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

// ============================================
// SISTEMA DE MEDALLAS
// ============================================

function checkBadges() {
    const badges = document.querySelectorAll('.badge');
    const nextBadgeText = document.getElementById('nextBadgeText');
    
    badges.forEach(badge => {
        const required = parseInt(badge.dataset.points);
        const progressFill = badge.querySelector('.badge-progress-fill');
        
        if (score >= required) {
            badge.classList.add('unlocked');
            if (progressFill) progressFill.style.width = '100%';
        } else {
            const progress = Math.min((score / required) * 100, 100);
            if (progressFill) progressFill.style.width = `${progress}%`;
        }
    });
    
    let nextPoints = 10;
    let nextName = "Bronce";
    
    if (score < 10) {
        nextPoints = 10;
        nextName = "Bronce";
    } else if (score < 25) {
        nextPoints = 25;
        nextName = "Plata";
    } else if (score < 50) {
        nextPoints = 50;
        nextName = "Oro";
    } else if (score < 100) {
        nextPoints = 100;
        nextName = "Copa Mundo Lingo";
    } else {
        nextPoints = 0;
        nextName = "¡Todas desbloqueadas!";
    }
    
    if (nextBadgeText) {
        if (nextPoints > 0) {
            const needed = nextPoints - score;
            nextBadgeText.textContent = `Faltan ${needed} puntos para ${nextName}`;
        } else {
            nextBadgeText.textContent = "¡Has desbloqueado todas las medallas! 🎊";
        }
    }
}

// ============================================
// FUNCIONES DE RESET
// ============================================

function resetGameState() {
    clearInterval(timerInterval);
    
    score = 0;
    streak = 0;
    currentQuestionIndex = 0;
    timer = selectedTimeLimit;
    gameActive = false;
    
    // Resetear variables de juegos
    quizQuestions = [];
    memoryCards = [];
    memoryFlippedCards = [];
    memoryMatchedPairs = 0;
    dragItems = [];
    dragMatchedItems = 0;
    orderWords = [];
    orderCurrentSentence = [];
    
    updateScore();
    updateStreak();
    updateProgress();
    updateTimer();
    
    if (elements.nextBtn) {
        elements.nextBtn.disabled = true;
    }
    
    const correctFeedback = document.getElementById('correctFeedback');
    const incorrectFeedback = document.getElementById('incorrectFeedback');
    if (correctFeedback) correctFeedback.classList.remove('show');
    if (incorrectFeedback) incorrectFeedback.classList.remove('show');
}

function resetGame() {
    if (confirm('¿Reiniciar juego completo? Se perderá el progreso de esta sesión.')) {
        score = 0;
        resetGameState();
        checkBadges();
        showWelcomeScreen();
    }
}

function debugDataStructure() {
    console.log('🔍 DEBUG - Estructura de datos cargada:');
    console.log('Quiz:', {
        kids: gameData.quiz?.kids ? Object.keys(gameData.quiz.kids) : 'No disponible',
        teens: gameData.quiz?.teens ? Object.keys(gameData.quiz.teens) : 'No disponible',
        adults: gameData.quiz?.adults ? Object.keys(gameData.quiz.adults) : 'No disponible'
    });
    
    console.log('Configuración actual:', {
        ageGroup: currentAgeGroup,
        level: currentLevel,
        gameType: currentGameType
    });
}

// ============================================
// FUNCIONES DE UTILIDAD
// ============================================

function getStars(percentage) {
    const starCount = Math.min(5, Math.floor(percentage / 20));
    return '⭐'.repeat(starCount) + '☆'.repeat(5 - starCount);
}

function getPerformanceMessage(percentage) {
    if (percentage >= 90) return "¡Excelente! Eres un experto en inglés 🎓";
    if (percentage >= 70) return "¡Muy bien! Tienes buen nivel de inglés 👍";
    if (percentage >= 50) return "¡Bien hecho! Sigue practicando 💪";
    if (percentage >= 30) return "¡Sigue intentando! La práctica hace al maestro 📚";
    return "¡No te rindas! Cada intento te hace mejor 🌟";
}

function shuffleArray(array) {
    if (!array) return [];
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
}

// Exportar funciones globales
window.removeFromSentence = removeFromSentence;
window.showWelcomeScreen = showWelcomeScreen;