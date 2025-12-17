console.log("THE GAME HAS BEEN LOADED SUCCESSFULLY");
// TODO: Improve turn status updates (UI only, gameplay unaffected)


const socket = io();

let currentRoom = null;
let mySymbol = null;
let myTurn = false;
let gameOver = false;
let sessionEnded = false;
const boxes = Array.from(document.querySelectorAll(".tabBtn"));
const roomDisplay = document.getElementById("roomDisplay");
roomDisplay.classList.add("codeInput");
const resetBtn = document.getElementById("resetBtn");
resetBtn.textContent = "Reset Game";
const endGameBtn = document.getElementById("endGameBtn");
endGameBtn.classList.add("endgame");

// board state
let board = Array(9).fill("");

const winPatterns = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

// disable board initially
disableBoard();

/* ---------------- ROOM BUTTONS ---------------- */
const creator = document.getElementById("createRoom");
creator.classList.add("userbtns");
creator.addEventListener("click", () => {
  socket.emit("create-room");
});

const joiner = document.getElementById("joinRoom");
const pass=document.getElementById("roomInput");
joiner.classList.add("userbtns");
joiner.addEventListener("click", () => {
    const code = pass.value.trim();
    socket.emit("join-room", code);
});

/* ---------------- SOCKET EVENTS ---------------- */

// creator (O)
socket.on("room-created", (code) => {
    sessionEnded = false;
    gameOver = false;
    myTurn = false;              
    currentRoom = code;
    mySymbol = "O";
    roomDisplay.textContent =`Room Code: ${code}\n(You are O) — waiting for opponent`;
});

// joiner (X)
socket.on("joined-room", (code) => {
    sessionEnded = false;
    gameOver = false;
    myTurn = false;             
    currentRoom = code;
    mySymbol = "X";
    roomDisplay.textContent =`Joined Room: ${code}\n(You are X) — waiting for turn`;
});


// notify creator
socket.on("player-joined", () => {
    myTurn = true; // O starts
    roomDisplay.textContent += " | Opponent joined!";
    enableBoard();
});

// receive opponent move
socket.on("move", ({ index, symbol }) => {
    boxes[index].textContent = symbol;
    boxes[index].classList.add("sym");
    boxes[index].disabled = true;
    board[index] = symbol;
    if (symbol !== mySymbol && !gameOver) {
      myTurn = true;
      enableBoard();
    }

    checkWinner();
});

//reset the entire game
socket.on("reset-game", () => {
    resetGameState();
});

//end the entire game
socket.on("end-game", () => {
    if (sessionEnded) return;
    sessionEnded = true;
    endGameCleanup();
});




/* ---------------- GAME CLICKS ---------------- */
boxes.forEach((box, i) => {
  box.addEventListener("click", () => {
    if (!myTurn || box.disabled || !currentRoom || gameOver) return;
    box.textContent = mySymbol;
    box.classList.add("sym");
    box.disabled = true;
    board[i] = mySymbol;
    myTurn = false;
    disableBoard();

    socket.emit("move", {
      index: i,
      symbol: mySymbol
    });

    checkWinner();
  });
});

resetBtn.addEventListener("click", () => {
    if (!currentRoom) return;
    socket.emit("reset-game", currentRoom);
});


document.addEventListener("DOMContentLoaded", () => {
    const resetBtn = document.getElementById("resetBtn");
    resetBtn.textContent = "Reset Game";
});

endGameBtn.addEventListener("click", () => {
    if (!currentRoom) return;
    socket.emit("end-game");
});


/* ---------------- WIN LOGIC ---------------- */

function checkWinner() {
  for (let pat of winPatterns) {
    const [a, b, c] = pat;
    if (
      board[a] !== "" &&
      board[a] === board[b] &&
      board[b] === board[c]
    ) {
      gameOver = true;
      alert(`Winner is ${board[a]} 🎉`);
      disableBoard();
      return;
    }
  }

  if (board.every(cell => cell !== "") && !gameOver) {
    gameOver = true;
    alert("It is a TIE!");
    disableBoard();
  }
}

/* ---------------- HELPERS  FUNCTIONS---------------- */

function enableBoard() {
    boxes.forEach(b => {
      if (!b.textContent) b.disabled = false;
    });
}
function disableBoard() {
    boxes.forEach(b => b.disabled = true);
    resetBtn.disabled = false; // NEVER disable reset
}

window.forceReset = function () {
    console.log("FORCE RESET CLICKED");
    socket.emit("reset-game");
};

function resetGameState() {
  board = Array(9).fill("");
  gameOver = false;
  boxes.forEach((box) => {
    box.textContent = "";
    box.classList.remove("sym");
    box.disabled = true;
  });
  // O always starts after reset
  if (mySymbol === "O") {
    myTurn = true;
    enableBoard();
    roomDisplay.textContent = "New Game — You are O (Your turn)";
  } else {
    myTurn = false;
    roomDisplay.textContent = "New Game — You are X (Waiting for O)";
  }
}


function endGameCleanup() {
    sessionEnded = true;   // session is over
    gameOver = true;       // stop gameplay safely
    myTurn = false;

    board = Array(9).fill("");

    boxes.forEach((box) => {
      box.textContent = "";
      box.classList.remove("sym");
      box.disabled = true;
    });

    currentRoom = null;
    mySymbol = null;

    alert("Game ended. Create or join a new room.");
    resetBtn.textContent = "Reset Game";
}

