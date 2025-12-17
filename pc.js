var boxes = Array.from(document.querySelectorAll(".tabBtn"));
var resetBtn = document.getElementById("resetBtn");
var res = document.getElementById("heading");
var HUMAN = "O";
var COMPUTER = "X";
var winpat = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];
var board = Array(9).fill("");
var startGame = false;
var currentPlayer = HUMAN;
var winnerFound = false;
resetBtn.textContent = "Start Game";
res.textContent = "TIC-TAC-TOE";
boxes.forEach(b => {
  b.disabled = true;
  b.textContent = "";
  b.classList.remove("sym", "winBox");
});
resetBtn.addEventListener("click", () => {
  if (!startGame) {
    startGame = true;
    resetBtn.textContent = "Reset Game";
    res.textContent = "Your Turn";
    enableAllBoxes();
  } else {
    resetGame();
  }
});
// =================== PLAYING STARTED ===================
boxes.forEach((box, i) => {
  box.addEventListener("click", () => {
    if (!startGame || box.disabled || currentPlayer === COMPUTER) return;

    // Human move
    board[i] = HUMAN;
    box.textContent = HUMAN;
    box.classList.add("sym");
    box.disabled = true;

    var winnerPat = checkWinnerFromBoard();
    if (winnerPat) {
      res.classList.add("winHead");
      res.textContent = "You Win!";
      highlightBoxes(winnerPat);
      disableAllBoxes();
      startGame = false;
      return;
    }
    if (board.every(cell => cell !== "")) {
      res.textContent = "It is a TIE!";
      disableAllBoxes();
      startGame = false;
      return;
    }

    // Computer turn
    currentPlayer = COMPUTER;
    res.classList.add("computer-turn");
    res.textContent = "Computer's Turn";
    setTimeout(computerMove, 900);
  });
});


//Functions used - from the earlier mode
function checkWinnerFromBoard() {
  for (var pat of winpat) {
    var [a, b, c] = pat;
    if (board[a] !== "" && board[a] === board[b] && board[b] === board[c]) {
      return pat;
    }
  }
  return null;
}
function highlightBoxes(pat) {
  pat.forEach(i => boxes[i].classList.add("winBox"));
}
function enableAllBoxes() {
  boxes.forEach(b => b.disabled = false);
}
function disableAllBoxes() {
  boxes.forEach(b => b.disabled = true);
}
function resetGame() {
  board = Array(9).fill("");
  startGame = false;
  winnerFound = false;
  currentPlayer = HUMAN;
  res.textContent = "TIC-TAC-TOE";
  res.classList.remove("winHead");
  resetBtn.textContent = "Start Game";
  boxes.forEach(b => {
    b.textContent = "";
    b.classList.remove("sym", "winBox");
    b.disabled = true;
  });
}

// =================== COMPUTER MOVE ===================
function computerMove() {
  if (!startGame) return;
  var emptyCells = board
    .map((val, idx) => val === "" ? idx : null)
    .filter(v => v !== null);
  if (emptyCells.length === 0) return;
  var move = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  board[move] = COMPUTER;
  boxes[move].textContent = COMPUTER;
  boxes[move].classList.add("sym");
  boxes[move].disabled = true;
  var winnerPat = checkWinnerFromBoard();
  if (winnerPat) {
    res.classList.add("winHead");
    res.textContent = "Computer Wins!";
    highlightBoxes(winnerPat);
    disableAllBoxes();
    startGame = false;
    return;
  }
  if (board.every(cell => cell !== "")) {
    res.textContent = "It is a TIE!";
    disableAllBoxes();
    startGame = false;
    return;
  }
  currentPlayer = HUMAN;
  res.textContent = "Your Turn";
}
