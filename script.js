// HTML element variables
const gameContainer = document.querySelector(".game-container");
const game_board = document.querySelector(".game-board")
const scoreBoard = document.querySelector(".score-board");
const bestScoreBoard = document.querySelector(".best-score-board");
const newGameBtn = document.querySelector(".new-game-btn");
const gameOverOverlay = document.querySelector(".game-over-overlay");
const gameOverMsg = document.querySelector(".game-over-msg");
const tryAgainBtn = document.querySelector(".try-again-btn");
const gameWinOverlay = document.querySelector(".game-win-overlay");
const gameWinMsg = document.querySelector(".game-win-msg");
const playAgainBtn = document.querySelector(".play-again-btn");

// Game variables
let gameBoard;
let cellSize = 96;
let cellGap = 12;
let bestScore;
let score = 0;
let rows = 4;
let columns = 4;
let gameActive = true;  // Enable game

// On reload start a new game and reset best score
window.onload = function () {
    startGame();
    bestScore = localStorage.getItem("bestScore") || 0;
    document.querySelector(".best-score").innerText = bestScore;
}

// Create initial tiles on board
function startGame() {
    gameBoard = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
    ];
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < columns; c++) {
            let tile = document.createElement("div");
            tile.id = `${r}-${c}`;
            tile.style.setProperty("--r", r);
            tile.style.setProperty("--c", c);
            let num = gameBoard[r][c];
            updateTile(tile, num);
            game_board.append(tile);
        }
    }
    addNewTile();
    addNewTile();
}

// Check for any empty tile
function hasEmptyTile() {
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < columns; c++) {
            if (gameBoard[r][c] == 0) {
                return true;
            }
        }
    }
    return false;
}

// Set initial values (2 or 4) randomly on empty tiles
function addNewTile() {
    if (!hasEmptyTile()) {
        return;
    }
    let found = false;
    while (!found) {
        let r = Math.floor(Math.random() * rows);
        let c = Math.floor(Math.random() * columns);
        if (gameBoard[r][c] == 0) {
            const value = Math.random() < 0.9 ? 2 : 4;  // 90% chance for 2, 10% chance for 4
            gameBoard[r][c] = value;
            const tile = document.getElementById(`${r}-${c}`);
            tile.innerText = value;
            tile.className = "tile";
            tile.classList.add(`tile-${value}`);
            found = true;

            // New tile animation
            tile.classList.add("tile-new");
            setTimeout(() => {
                tile.classList.remove("tile-new");
            }, 200);
        }
    }
}

// Update tile value and appearance
function updateTile(tile, num) {
    tile.innerText = "";
    tile.className = "tile";
    if (num > 0) {
        tile.innerText = num;
        tile.classList.add(`tile-${num}`);
    }
}

// Event listener for arrow buttons
document.addEventListener('keyup', (e) => {
    if (!gameActive) return;
    switch (e.code) {
        case "ArrowLeft":
            slideLeft();
            break;
        case "ArrowRight":
            slideRight();
            break;
        case "ArrowUp":
            slideUp();
            break;
        case "ArrowDown":
            slideDown();
            break;
    }
    document.querySelector(".score").innerText = score;
    document.querySelector(".best-score").innerText = bestScore;
});


// Slide and merge tiles in row or column
function tileMerge(rowOrColumn) {
    rowOrColumn = rowOrColumn.filter(num => num != 0);  // Remove zeros (empty tiles)
    let mergedIndices = [];
    let mergedTiles = [];
    for (let i = 0; i < rowOrColumn.length - 1; i++) {
        if (rowOrColumn[i] === rowOrColumn[i + 1]) {
            rowOrColumn[i] *= 2;
            updateScore(rowOrColumn[i]);
            rowOrColumn[i + 1] = 0;
            mergedIndices.push(i); // Track the index where merging occurred
            mergedTiles.push(i);   // Track both tiles involved in the merge
            mergedTiles.push(i + 1);
        }
    }
    rowOrColumn = rowOrColumn.filter(num => num != 0);  // Remove zeros after merging
    while (rowOrColumn.length < 4) {
        rowOrColumn.push(0);   // Append zeros to match the original length
    }
    return { rowOrColumn, mergedIndices, mergedTiles };
}

// Slide functions for different directions
// Slide left (mapped to left arrow key)
function slideLeft() {
    if (!gameActive) return;
    let tileMoved = false;
    for (let r = 0; r < rows; r++) {
        let row = gameBoard[r];
        let { rowOrColumn: newRow, mergedIndices, mergedTiles } = tileMerge(row);

        // Check if any tile moved
        if (!boardsEqual(row, newRow)) {
            tileMoved = true;
        }

        // Update game board and handle merged effects
        for (let c = 0; c < columns; c++) {
            let tile = document.getElementById(`${r}-${c}`);
            let num = newRow[c];
            gameBoard[r][c] = num;
            updateTile(tile, num);
            if (mergedIndices.includes(c) || mergedTiles.includes(c)) {
                animateMerged(tile);
            }
        }
    }
    if (tileMoved) {
        addNewTile();
    }
    checkGameStatus();
}

// Slide right (mapped to right arrow key)
function slideRight() {
    if (!gameActive) return;
    let tileMoved = false;
    for (let r = 0; r < rows; r++) {
        let row = gameBoard[r].slice().reverse();
        let { rowOrColumn: newRow, mergedIndices, mergedTiles } = tileMerge(row);
        newRow = newRow.reverse();

        // Check if any tile moved
        if (!boardsEqual(gameBoard[r], newRow)) {
            tileMoved = true;
        }

        // Update game board and handle merged effects
        for (let c = 0; c < columns; c++) {
            let tile = document.getElementById(`${r}-${c}`);
            let num = newRow[c];
            gameBoard[r][c] = num;
            updateTile(tile, num);
            if (mergedIndices.includes(columns - 1 - c) || mergedTiles.includes(columns - 1 - c)) {
                animateMerged(tile);
            }
        }
    }
    if (tileMoved) {
        addNewTile();
    }
    checkGameStatus();
}

// Slide up (mapped to up arrow key)
function slideUp() {
    if (!gameActive) return;
    let tileMoved = false;
    for (let c = 0; c < columns; c++) {
        let column = [];
        for (let r = 0; r < rows; r++) {
            column.push(gameBoard[r][c]);
        }
        let { rowOrColumn: newColumn, mergedIndices, mergedTiles } = tileMerge(column);

        // Check if any tile moved
        if (!boardsEqual(column, newColumn)) {
            tileMoved = true;
        }

        // Update game board and handle merged effects
        for (let r = 0; r < rows; r++) {
            let tile = document.getElementById(`${r}-${c}`);
            let num = newColumn[r];
            gameBoard[r][c] = num;
            updateTile(tile, num);
            if (mergedIndices.includes(r) || mergedTiles.includes(r)) {
                animateMerged(tile);
            }
        }
    }
    if (tileMoved) {
        addNewTile();
    }
    checkGameStatus();
}

// Slide down (mapped to down arrow key)
function slideDown() {
    if (!gameActive) return;
    let tileMoved = false;
    for (let c = 0; c < columns; c++) {
        let column = [];
        for (let r = 0; r < rows; r++) {
            column.push(gameBoard[r][c]);
        }
        let { rowOrColumn: newColumn, mergedIndices, mergedTiles } = tileMerge(column.reverse());
        newColumn = newColumn.reverse();

        // Check if any tile moved
        if (!boardsEqual(column, newColumn)) {
            tileMoved = true;
        }

        // Update game board and handle merged effects
        for (let r = 0; r < rows; r++) {
            let tile = document.getElementById(`${r}-${c}`);
            let num = newColumn[r];
            gameBoard[r][c] = num;
            updateTile(tile, num);
            if (mergedIndices.includes(rows - 1 - r) || mergedTiles.includes(rows - 1 - r)) {
                animateMerged(tile);
            }
        }
    }
    if (tileMoved) {
        addNewTile();
    }
    checkGameStatus();
}

// Merged tile animation
function animateMerged(tile) {
    tile.classList.add("tile-merged");
    setTimeout(() => {
        tile.classList.remove("tile-merged");
    }, 200);
}

// Utility function to compare boards
function boardsEqual(board1, board2) {
    if (board1.length !== board2.length) return false;
    for (let i = 0; i < board1.length; i++) {
        if (board1[i] !== board2[i]) return false;
    }
    return true;
}

// Event listeners for swipe gestures (mobile)
let swipeStartX, swipeStartY, swipeEndX, swipeEndY;
let swipeX, swipeY;
let isSwipe = false;
const swipeThreshold = 20; // Minimum distance for a swipe to be valid

game_board.addEventListener('touchstart', handleTouchStart, false);
game_board.addEventListener('touchmove', handleTouchMove, false);
game_board.addEventListener('touchend', handleTouchEnd, false);

function handleTouchStart(event) {
    swipeStartX = event.touches[0].clientX;
    swipeStartY = event.touches[0].clientY;
    isSwipe = false; // Reset swipe flag
}

function handleTouchMove(event) {
    event.preventDefault(); // Prevent scrolling during swipe
    swipeEndX = event.touches[0].clientX;
    swipeEndY = event.touches[0].clientY;

    swipeX = swipeEndX - swipeStartX;
    swipeY = swipeEndY - swipeStartY;

    // Check if the touch has moved significantly
    if (Math.abs(swipeX) > swipeThreshold || Math.abs(swipeY) > swipeThreshold) {
        isSwipe = true; // Mark as a swipe
    }
}

function handleTouchEnd(event) {
    if (!gameActive || !isSwipe) {
        return; // Ignore if not a swipe or game not active
    }

    // Determine direction of swipe
    if (Math.abs(swipeX) > Math.abs(swipeY)) {
        if (swipeX > 0) {
            slideRight();
        } else {
            slideLeft();
        }
    } else {
        if (swipeY > 0) {
            slideDown();
        } else {
            slideUp();
        }
    }
    document.querySelector(".score").innerText = score;
}

// Score increment animation
let scoreIncrementTimeout;
let accumulatedScoreIncrement = 0;

function updateScore(scoreIncrement) {
    score += scoreIncrement;
    accumulatedScoreIncrement += scoreIncrement;
    clearTimeout(scoreIncrementTimeout);
    scoreIncrementTimeout = setTimeout(() => {
        const scoreAdd = document.createElement("div");
        scoreAdd.className = "score-add";
        scoreAdd.innerText = `+${accumulatedScoreIncrement}`;
        scoreBoard.append(scoreAdd);
        accumulatedScoreIncrement = 0;

        setTimeout(() => {
            scoreAdd.style.transform = "translateY(-50px)";
            scoreAdd.style.opacity = "0.4";
        }, 100);

        setTimeout(() => {
            scoreAdd.remove();
        }, 600);
    }, 50);
    updateBestScore();
}

// Function to update and store best score
function updateBestScore() {
    if (score > bestScore) {
        bestScore = score;
        localStorage.setItem("bestScore", bestScore);
        document.querySelector(".best-score").innerText = bestScore;
    }
}

// Check game status
function checkGameStatus() {
    if (isGameWin()) {
        displayGameWin();
    }
    else if (isGameOver()) {
        displayGameOver();
    }
}

// Check for game won
function isGameWin() {
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < columns; c++) {
            if (gameBoard[r][c] === 2048) {
                return true;
            }
        }
    }
    return false;
}

// Check for game over
function isGameOver() {
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < columns; c++) {
            if (gameBoard[r][c] === 0) {
                return false;
            }
            if (r > 0 && gameBoard[r][c] === gameBoard[r - 1][c]) {
                return false;
            }
            if (c > 0 && gameBoard[r][c] === gameBoard[r][c - 1]) {
                return false;
            }
        }
    }
    return true;
}

// Display game over message
function displayGameOver() {
    gameActive = false;  // Disable game
    document.querySelector(".game-over-score").innerText = `Your Score: ${score}`;
    setTimeout(() => {
        gameOverOverlay.style.display = "flex";
        gameOverOverlay.classList.add("fadeIn");
    }, 1500);
}

// Display game won message
function displayGameWin() {
    gameActive = false;  // Disable game
    document.querySelector(".game-win-score").innerText = `Your Score: ${score}`;
    setTimeout(() => {
        gameWinOverlay.style.display = "flex";
        gameWinOverlay.classList.add("fadeIn");
    }, 1500);
}

// Restart the game
function restartGame() {
    gameBoard = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
    ];
    gameActive = true;  // Enable game
    score = 0;
    document.querySelector(".score").innerText = score;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < columns; c++) {
            let tile = document.getElementById(`${r}-${c}`);
            let num = gameBoard[r][c];
            updateTile(tile, num);
        }
    }
    addNewTile();
    addNewTile();
}

// Event listeners for game buttons
newGameBtn.addEventListener('click', () => {
    restartGame();
    gameOverOverlay.style.display = "none";
    gameWinOverlay.style.display = "none";
});

tryAgainBtn.addEventListener('click', () => {
    gameOverOverlay.style.display = "none";
    restartGame();
});

playAgainBtn.addEventListener('click', () => {
    gameWinOverlay.style.display = "none";
    restartGame();
});
