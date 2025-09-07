const toPlayBtn = document.getElementById("how_to_play");
const instructionsDiv = document.getElementById("instructions");

const quitBtn = document.getElementById("quit_game");


toPlayBtn.addEventListener("click", function(event) {
    event.preventDefault(); // prevent default link behavior
    instructionsDiv.classList.toggle("hidden"); // show/hide instructions
});

const newGameBtn = document.getElementById("new_game");
const gameBoard = document.getElementById("game_board");
const timerDisplay = document.getElementById("timer");

let emptyIndex = null;
let gridSize = 0;
let timerInterval;
let timerElapsed = 0;

// Utility functions
function getRow(index, gridSize) {
  return Math.floor(index / gridSize);
}

function getCol(index, gridSize) {
  return index % gridSize;
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function startTimer() {
    timerElapsed = 0;
    timerDisplay.textContent = "Time: 00:00";
    clearInterval(timerInterval);
    timerInterval = setInterval(function () {
        timerElapsed++;
        let minutes = Math.floor(timerElapsed / 60);
        let seconds = timerElapsed % 60;

        // Format with leading zeros (e.g. 01:05 instead of 1:5)
        let formattedTime =
            String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");

        timerDisplay.textContent = "Time: " + formattedTime;
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
}

function checkWin() {
  const tiles = Array.from(gameBoard.children);
  const totalTiles = tiles.length;

  for (let i = 0; i < totalTiles - 1; i++) {
    const expectedValue = i + 1;
    if (tiles[i].textContent != expectedValue) {
      return false;
    }
  }
  return tiles[totalTiles - 1].textContent === "";
}

function handleTileClick(event) {
  const tile = event.target;
  const clickedIndex = Array.from(gameBoard.children).indexOf(tile);

  const clickedRow = getRow(clickedIndex, gridSize);
  const clickedCol = getCol(clickedIndex, gridSize);
  const emptyRow = getRow(emptyIndex, gridSize);
  const emptyCol = getCol(emptyIndex, gridSize);

  const isAdjacent =
    (clickedRow === emptyRow && Math.abs(clickedCol - emptyCol) === 1) ||
    (clickedCol === emptyCol && Math.abs(clickedRow - emptyRow) === 1);

  if (isAdjacent) {
    // Swap tile with empty
    const emptyTile = gameBoard.children[emptyIndex];
    emptyTile.textContent = tile.textContent;
    emptyTile.style.backgroundColor = "sandybrown";

    tile.textContent = "";
    tile.style.backgroundColor = "lightgreen";

    emptyIndex = clickedIndex;

    if (checkWin()) {
      stopTimer();
      alert("🎉 You solved the puzzle!");
    }
  }
}

function createBoard(size) {
  gridSize = size;
  gameBoard.style.setProperty("--grid-size", gridSize);
  gameBoard.innerHTML = "";

  let numbers = [];
  for (let i = 1; i <= gridSize * gridSize - 1; i++) {
    numbers.push(i);
  }
  numbers.push(""); // blank tile
  numbers = shuffle(numbers);

  emptyIndex = numbers.indexOf("");

  for (let i = 0; i < numbers.length; i++) {
    const tile = document.createElement("div");
    tile.classList.add("tile");
    tile.textContent = numbers[i];

    if (numbers[i] === "") {
      tile.style.backgroundColor = "lightgreen";
    } else {
      tile.style.backgroundColor = "sandybrown";
    }
    
    tile.addEventListener("click", handleTileClick);
    gameBoard.appendChild(tile);
  }
}

// Event listeners
newGameBtn.addEventListener("click", (event) => {
  event.preventDefault();
  let size = parseInt(prompt("Enter board size (e.g. 3 for 3x3)"));

  if (isNaN(size) || size < 2 || size > 6) {
    alert("Please enter a number between 3 and 6");
    return;
  }

  createBoard(size);
  startTimer();
});

quitBtn.addEventListener("click", function(event) {
    event.preventDefault();

    // Stop the timer
    stopTimer();

    // Clear the game board
    gameBoard.innerHTML = "";

    // Reset timer display
    timerDisplay.textContent = "Time: 00:00";

    // Optionally, reset variables
    emptyIndex = null;
    gridSize = 0;

    alert("Game quit. The board has been cleared.");
});

