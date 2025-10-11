// Calling HTML elements into JS as variables
const toPlayBtn = document.getElementById("how_to_play");
const instructionsDiv = document.getElementById("instructions");
const quitBtn = document.getElementById("quit_game");
const newGameBtn = document.getElementById("new_game");
const gameBoard = document.getElementById("game_board");
const timerDisplay = document.getElementById("timer");
const highScoresBtn = document.getElementById("high_scores");
const leaderboardDiv = document.getElementById("leaderboard");

// Game states
let emptyIndex = null;
let gridSize = 0;
let timerInterval;
let timerElapsed = 0;
let formattedTime = "00:00"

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

    formattedTime =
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
      //get player name for saving score
      let playerName = prompt(`🎉 You solved the puzzle in ${formattedTime}!\nEnter your name:`, "Player");
      loadHighScores(gridSize);
      submitScore(playerName, gridSize, formattedTime);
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

//jQUery AJAX
function submitScore(name, size, time) {
  $.ajax({
    url: "highscores.asp",  // ✅ correct file name
    type: "POST",
    data: {
      name: name,
      gridSize: size,
      time: time
    },
    dataType: "json",
    success: function (res) {
      alert("✅ " + res.message);
      loadHighScores(size); // show updated leaderboard immediately
    },
    error: function (xhr, status, error) {
      console.error("❌ Failed to save score:", xhr.responseText || status);
      alert("Could not save score! (check console)");
    }
  });
}


function loadHighScores(size, limit = 10) {
  $.getJSON('highscores.asp', { gridSize: size, limit: limit })
    .done(function (data) {
      console.log("Raw data:", data);
      renderLeaderboard(data, size);
    })

    .fail(function (xhr) {
      console.error("Failed:", xhr.status, xhr.responseText);
      alert("AJAX failed: " + xhr.status);
    });
}

function renderLeaderboard(rows, size) {
  // Filter by current board size
  const filteredRows = rows.filter(r => r.gridSize == size);

  let html = `<h4>High Scores: ${size}x${size}</h4>`;

  if (!filteredRows || filteredRows.length === 0) {
    html += `<p>No scores yet for this board size - be the first!</p>`;
  } else {
    html += `<ol>`;
    filteredRows.forEach((r, idx) => {
      html += `<li>${r.name}:  ${r.formattedTime}</li>`;
    });
    html += `</ol>`;
  }

  // Add a close button
  html += `<div style="margin-top: 8px;">
                <button id="close_leaderboard">Close</button>
             </div>`;

  leaderboardDiv.innerHTML = html;
  leaderboardDiv.classList.remove("hidden");

  // Close button listener
  $("#close_leaderboard").on("click", function () {
    leaderboardDiv.classList.add("hidden");
  });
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

toPlayBtn.addEventListener("click", function (event) {
  event.preventDefault(); // prevent default link behavior
  instructionsDiv.classList.toggle("hidden"); // show/hide instructions
});


quitBtn.addEventListener("click", function (event) {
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

highScoresBtn.addEventListener("click", function (event) {
  event.preventDefault();

  //default to the active board size
  let defaultSize = (gridSize % gridSize >= 3) ? gridSize : 3;
  let size = parseInt(prompt("Which board size highscore?", defaultSize))
  if (isNaN(size) || size < 3 || size > 10) {
    alert("Please enter a valid size e.g. 3 for 3x3 board");
    return;
  }
  loadHighScores(size);
});

