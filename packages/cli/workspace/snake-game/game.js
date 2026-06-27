// Canvas og game state
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const gameOverElement = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');
const restartBtn = document.getElementById('restartBtn');

// Spil konstanter
const GRID_SIZE = 20;
const GRID_WIDTH = canvas.width / GRID_SIZE;
const GRID_HEIGHT = canvas.height / GRID_SIZE;

// Spil variabler
let snake = [{ x: 10, y: 10 }];
let direction = { x: 0, y: 0 };
let food = generateFood();
let score = 0;
let gameRunning = true;

// Generer tilfældig mad position
function generateFood() {
    return {
        x: Math.floor(Math.random() * GRID_WIDTH),
        y: Math.floor(Math.random() * GRID_HEIGHT)
    };
}

// Tjek om mad er på slangen
function isFoodOnSnake() {
    return snake.some(segment => segment.x === food.x && segment.y === food.y);
}

// Generer ny mad position (ikke på slangen)
function spawnFood() {
    do {
        food = generateFood();
    } while (isFoodOnSnake());
}

// Tegn et grid segment
function drawRect(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * GRID_SIZE, y * GRID_SIZE, GRID_SIZE - 2, GRID_SIZE - 2);
}

// Tegn spillet
function draw() {
    // Ryd canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Tegn slangen
    snake.forEach((segment, index) => {
        // Hoved er lysere end kroppen
        const color = index === 0 ? '#4ade80' : '#22c55e';
        drawRect(segment.x, segment.y, color);
    });
    
    // Tegn mad
    drawRect(food.x, food.y, '#ef4444');
}

// Opdater spil logik
function update() {
    if (!gameRunning) return;
    
    // Beregn nyt hoved position
    const head = { ...snake[0] };
    head.x += direction.x;
    head.y += direction.y;
    
    // Tjek for kollision med vægge
    if (head.x < 0 || head.x >= GRID_WIDTH || head.y < 0 || head.y >= GRID_HEIGHT) {
        gameOver();
        return;
    }
    
    // Tjek for kollision med slangen selv
    if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
    }
    
    snake.unshift(head);
    
    // Tjek om slangen spiser mad
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = `Score: ${score}`;
        spawnFood();
    } else {
        // Fjern halen hvis ingen mad blev spist
        snake.pop();
    }
}

// Game over
function gameOver() {
    gameRunning = false;
    finalScoreElement.textContent = score;
    gameOverElement.style.display = 'block';
}

// Genstart spillet
function restart() {
    snake = [{ x: 10, y: 10 }];
    direction = { x: 0, y: 0 };
    score = 0;
    gameRunning = true;
    spawnFood();
    scoreElement.textContent = 'Score: 0';
    gameOverElement.style.display = 'none';
}

// Håndter tastatur input
document.addEventListener('keydown', (e) => {
    if (!gameRunning) return;
    
    switch (e.key) {
        case 'ArrowUp':
            if (direction.y !== 1) { // Forhindrer at gå bagud
                direction = { x: 0, y: -1 };
            }
            break;
        case 'ArrowDown':
            if (direction.y !== -1) {
                direction = { x: 0, y: 1 };
            }
            break;
        case 'ArrowLeft':
            if (direction.x !== 1) {
                direction = { x: -1, y: 0 };
            }
            break;
        case 'ArrowRight':
            if (direction.x !== -1) {
                direction = { x: 1, y: 0 };
            }
            break;
    }
});

// Restart knap event
restartBtn.addEventListener('click', restart);

// Spil loop
function gameLoop() {
    update();
    draw();
    setTimeout(gameLoop, 150); // Spil hastighed
}

// Start spillet
spawnFood();
gameLoop();