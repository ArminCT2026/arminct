
const content = document.getElementById("game-content");
const gameArea = document.getElementById("game-area");

let snakeTimer = null;
let reactionTimer = null;
let reactionStart = 0;
let reactionState = "idle";
let snakeRunning = false;
let board2048 = null;
let score2048 = 0;

function showHome() {
  clearInterval(snakeTimer);
  clearTimeout(reactionTimer);
  snakeRunning = false;

  gameArea.classList.add("hidden");

  document.querySelectorAll(".hero,.stats,.games-section,.about")
    .forEach(el => el.classList.remove("hidden"));

  window.scrollTo({top: 0, behavior: "smooth"});
}

function openGame(name) {
  clearInterval(snakeTimer);
  clearTimeout(reactionTimer);
  snakeRunning = false;
  board2048 = null;

  document.querySelectorAll(".hero,.stats,.games-section,.about")
    .forEach(el => el.classList.add("hidden"));

  gameArea.classList.remove("hidden");

  document.getElementById("game-label").textContent =
    "ARMIN CT / " + name.toUpperCase();

  const games = {
    rps: rockPaperScissors,
    tic: ticTacToe,
    snake: snakeGame,
    memory: memoryGame,
    "2048": game2048,
    reaction: reactionGame
  };

  if (games[name]) games[name]();

  window.scrollTo({top: 0, behavior: "smooth"});
}

// ROCK PAPER SCISSORS

function rockPaperScissors() {
  content.innerHTML = `
    <h2>✊ سنگ کاغذ قیچی</h2>
    <p>انتخاب کن و با کامپیوتر رقابت کن!</p>
    <button class="game-button" onclick="playRPS('سنگ')">✊ سنگ</button>
    <button class="game-button" onclick="playRPS('کاغذ')">✋ کاغذ</button>
    <button class="game-button" onclick="playRPS('قیچی')">✌️ قیچی</button>
    <div class="result" id="rps-result">منتظر انتخاب تو هستیم!</div>
    <div id="rps-score">برد: ۰ | باخت: ۰ | مساوی: ۰</div>
  `;

  window.rpsScore = [0,0,0];
}

function playRPS(user) {
  const choices = ["سنگ","کاغذ","قیچی"];
  const computer = choices[Math.floor(Math.random()*3)];

  let result;

  if (user === computer) {
    result = "مساوی شد!";
    rpsScore[2]++;
  } else if (
    (user==="سنگ" && computer==="قیچی") ||
    (user==="کاغذ" && computer==="سنگ") ||
    (user==="قیچی" && computer==="کاغذ")
  ) {
    result = "🎉 تو برنده شدی!";
    rpsScore[0]++;
  } else {
    result = "کامپیوتر برنده شد!";
    rpsScore[1]++;
  }

  document.getElementById("rps-result").innerHTML =
    `${user} در برابر ${computer}<br>${result}`;

  document.getElementById("rps-score").textContent =
    `برد: ${rpsScore[0]} | باخت: ${rpsScore[1]} | مساوی: ${rpsScore[2]}`;
}

// TIC TAC TOE

function ticTacToe() {
  content.innerHTML = `
    <h2>⭕ بازی دوز</h2>
    <p>تو X هستی و کامپیوتر O است.</p>
    <div class="board" id="tic-board"></div>
    <div class="result" id="tic-result">نوبت توست!</div>
    <button class="game-button" onclick="ticTacToe()">شروع دوباره</button>
  `;

  window.ticCells = Array(9).fill("");
  window.ticOver = false;

  drawTic();
}

function drawTic() {
  const board = document.getElementById("tic-board");
  if (!board) return;

  board.innerHTML = "";

  ticCells.forEach((v,i) => {
    const b = document.createElement("button");
    b.className = "cell";
    b.textContent = v;
    b.onclick = () => ticMove(i);
    board.appendChild(b);
  });
}

const winLines = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

function ticWinner(cells, mark) {
  return winLines.some(line =>
    line.every(i => cells[i] === mark)
  );
}

function ticMove(i) {
  if (ticOver || ticCells[i]) return;

  ticCells[i] = "X";
  drawTic();

  if (ticWinner(ticCells,"X")) {
    ticFinish("🎉 تو برنده شدی!");
    return;
  }

  if (!ticCells.includes("")) {
    ticFinish("مساوی شد!");
    return;
  }

  document.getElementById("tic-result").textContent =
    "نوبت کامپیوتر...";

  setTimeout(() => {
    if (ticOver || !gameArea.contains(document.getElementById("tic-board"))) return;

    const available = ticCells
      .map((v,i) => v === "" ? i : -1)
      .filter(i => i !== -1);

    let choice = available.find(i => {
      const t = [...ticCells];
      t[i] = "O";
      return ticWinner(t,"O");
    });

    if (choice === undefined) {
      choice = available.find(i => {
        const t = [...ticCells];
        t[i] = "X";
        return ticWinner(t,"X");
      });
    }

    if (choice === undefined) {
      choice = available[Math.floor(Math.random()*available.length)];
    }

    ticCells[choice] = "O";
    drawTic();

    if (ticWinner(ticCells,"O")) {
      ticFinish("کامپیوتر برنده شد!");
    } else if (!ticCells.includes("")) {
      ticFinish("مساوی شد!");
    } else {
      document.getElementById("tic-result").textContent =
        "نوبت توست!";
    }
  },400);
}

function ticFinish(message) {
  ticOver = true;
  document.getElementById("tic-result").textContent = message;
}

// SNAKE

function snakeGame() {
  content.innerHTML = `
    <h2>🐍 بازی مار</h2>
    <p>با کلیدهای جهت‌دار حرکت کن و غذا بخور.</p>
    <h3 id="snake-score">امتیاز: ۰</h3>
    <canvas id="snake-canvas" width="400" height="400"></canvas>
    <p id="snake-message">برای شروع دکمه شروع رو بزن.</p>
    <button class="game-button" onclick="startSnake()">شروع / شروع مجدد</button>
    <div>
      <button class="game-button" onclick="changeSnake(0,-1)">⬆️</button><br>
      <button class="game-button" onclick="changeSnake(-1,0)">⬅️</button>
      <button class="game-button" onclick="changeSnake(0,1)">⬇️</button>
      <button class="game-button" onclick="changeSnake(1,0)">➡️</button>
    </div>
  `;
}

let snake, food, direction, nextDirection, snakeScore;

function startSnake() {
  clearInterval(snakeTimer);

  snake = [
    {x:10,y:10},
    {x:9,y:10},
    {x:8,y:10}
  ];

  food = {x:15,y:15};
  direction = {x:1,y:0};
  nextDirection = {x:1,y:0};
  snakeScore = 0;
  snakeRunning = true;

  document.getElementById("snake-message").textContent =
    "بازی شروع شد!";

  drawSnake();
  snakeTimer = setInterval(updateSnake,130);
}

function drawSnake() {
  const canvas = document.getElementById("snake-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#07140f";
  ctx.fillRect(0,0,400,400);

  ctx.fillStyle = "#ff5353";
  ctx.fillRect(food.x*20,food.y*20,18,18);

  snake.forEach((p,i) => {
    ctx.fillStyle = i===0 ? "#65ffb5" : "#20a879";
    ctx.fillRect(p.x*20,p.y*20,18,18);
  });

  document.getElementById("snake-score").textContent =
    "امتیاز: " + snakeScore;
}

function changeSnake(x,y) {
  if (!snakeRunning) return;

  if (x === -direction.x && y === -direction.y) return;

  nextDirection = {x,y};
}

function updateSnake() {
  if (!snakeRunning) return;

  direction = nextDirection;

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y
  };

  const eating = head.x===food.x && head.y===food.y;

  const bodyToCheck = eating ? snake : snake.slice(0,-1);

  if (
    head.x<0 || head.x>=20 ||
    head.y<0 || head.y>=20 ||
    bodyToCheck.some(p=>p.x===head.x && p.y===head.y)
  ) {
    snakeRunning = false;
    clearInterval(snakeTimer);

    document.getElementById("snake-message").textContent =
      "بازی تموم شد! امتیاز: " + snakeScore;

    return;
  }

  snake.unshift(head);

  if (eating) {
    snakeScore += 10;

    do {
      food = {
        x:Math.floor(Math.random()*20),
        y:Math.floor(Math.random()*20)
      };
    } while (snake.some(p=>p.x===food.x && p.y===food.y));
  } else {
    snake.pop();
  }

  drawSnake();
}

// MEMORY

function memoryGame() {
  content.innerHTML = `
    <h2>🧠 بازی حافظه</h2>
    <p>کارت‌های مشابه رو پیدا کن!</p>
    <div id="memory-score">جفت‌های پیدا شده: ۰ از ۸</div>
    <div class="memory-grid" id="memory-grid"></div>
    <button class="game-button" onclick="memoryGame()">بازی جدید</button>
  `;

  const symbols = [
    "🚀","🎮","⚽","👑",
    "🔥","💎","🌟","🎯"
  ];

  window.memoryCards = [...symbols,...symbols]
    .sort(()=>Math.random()-.5);

  window.memoryOpen = [];
  window.memoryMatched = [];
  window.memoryLocked = false;

  drawMemory();
}

function drawMemory() {
  const grid = document.getElementById("memory-grid");
  if (!grid) return;

  grid.innerHTML = "";

  memoryCards.forEach((symbol,i) => {
    const b = document.createElement("button");
    b.className = "memory-card";

    if (memoryMatched.includes(i)) {
      b.classList.add("matched");
      b.textContent = symbol;
    } else if (memoryOpen.includes(i)) {
      b.classList.add("opened");
      b.textContent = symbol;
    } else {
      b.textContent = "?";
    }

    b.onclick = () => flipMemory(i);
    grid.appendChild(b);
  });
}

function flipMemory(i) {
  if (
    memoryLocked ||
    memoryMatched.includes(i) ||
    memoryOpen.includes(i)
  ) return;

  memoryOpen.push(i);
  drawMemory();

  if (memoryOpen.length === 2) {
    memoryLocked = true;

    const [a,b] = memoryOpen;

    setTimeout(() => {
      if (memoryCards[a] === memoryCards[b]) {
        memoryMatched.push(a,b);
      }

      memoryOpen = [];
      memoryLocked = false;
      drawMemory();

      document.getElementById("memory-score").textContent =
        `جفت‌های پیدا شده: ${memoryMatched.length/2} از ۸`;

      if (memoryMatched.length === 16) {
        document.getElementById("memory-score").textContent =
          "🏆 آفرین! همه کارت‌ها رو پیدا کردی!";
      }
    },650);
  }
}

// 2048

function game2048() {
  content.innerHTML = `
    <h2>🔢 بازی 2048</h2>
    <p>اعداد مشابه رو ترکیب کن و به 2048 برس!</p>
    <div id="score2048" class="result">امتیاز: ۰</div>
    <div id="grid2048"></div>
    <p>با کلیدهای جهت‌دار یا کشیدن انگشت حرکت کن.</p>
    <button class="game-button" onclick="game2048()">شروع دوباره</button>
    <div id="status2048"></div>
  `;

  board2048 = Array(16).fill(0);
  score2048 = 0;

  addTile();
  addTile();
  draw2048();
}

function addTile() {
  const empty = board2048
    .map((v,i)=>v===0?i:-1)
    .filter(i=>i!==-1);

  if (!empty.length) return;

  const i = empty[Math.floor(Math.random()*empty.length)];

  board2048[i] = Math.random()<.9 ? 2 : 4;
}

function draw2048() {
  const grid = document.getElementById("grid2048");
  if (!grid) return;

  grid.innerHTML = "";

  board2048.forEach(v => {
    const tile = document.createElement("div");

    tile.className = "tile" + (v===0?" empty":"");
    tile.dataset.value = v;
    tile.textContent = v || "";

    grid.appendChild(tile);
  });

  document.getElementById("score2048").textContent =
    "امتیاز: " + score2048;
}

function move2048(direction) {
  if (!board2048) return;

  const old = [...board2048];
  let totalGain = 0;

  for (let n=0;n<4;n++) {
    let line = [];

    for (let k=0;k<4;k++) {
      let i;

      if (direction==="left") i=n*4+k;
      if (direction==="right") i=n*4+(3-k);
      if (direction==="up") i=k*4+n;
      if (direction==="down") i=(3-k)*4+n;

      line.push(board2048[i]);
    }

    line = line.filter(v=>v!==0);

    for (let j=0;j<line.length-1;j++) {
      if (line[j]===line[j+1]) {
        line[j]*=2;
        totalGain += line[j];
        line.splice(j+1,1);
      }
    }

    while (line.length<4) line.push(0);

    for (let k=0;k<4;k++) {
      let i;

      if (direction==="left") i=n*4+k;
      if (direction==="right") i=n*4+(3-k);
      if (direction==="up") i=k*4+n;
      if (direction==="down") i=(3-k)*4+n;

      board2048[i]=line[k];
    }
  }

  const changed = old.some((v,i)=>v!==board2048[i]);

  if (changed) {
    score2048 += totalGain;
    addTile();
  }

  draw2048();

  if (board2048.includes(2048)) {
    document.getElementById("status2048").textContent =
      "🏆 تبریک! به 2048 رسیدی!";
  } else if (!canMove2048()) {
    document.getElementById("status2048").textContent =
      "بازی تمام شد! دوباره تلاش کن.";
  }
}

function canMove2048() {
  for (let i=0;i<16;i++) {
    if (board2048[i]===0) return true;

    if (i%4!==3 && board2048[i]===board2048[i+1]) return true;

    if (i<12 && board2048[i]===board2048[i+4]) return true;
  }

  return false;
}

// REACTION TEST

function reactionGame() {
  reactionState = "idle";

  content.innerHTML = `
    <h2>⚡ تست سرعت واکنش</h2>
    <p>وقتی صفحه سبز شد سریع کلیک کن!</p>

    <div class="reaction-box" id="reaction-box"
      onclick="reactionClick()">
      برای شروع کلیک کن
    </div>

    <div class="result" id="reaction-result">
      رکوردت رو ثبت کن!
    </div>

    <button class="game-button" onclick="startReaction()">
      شروع مجدد
    </button>
  `;
}

function startReaction() {
  clearTimeout(reactionTimer);

  reactionState = "waiting";

  const box = document.getElementById("reaction-box");

  box.className = "reaction-box waiting";
  box.textContent = "صبر کن...";

  document.getElementById("reaction-result").textContent = "";

  reactionTimer = setTimeout(() => {
    if (reactionState !== "waiting") return;

    reactionState = "ready";
    reactionStart = performance.now();

    box.className = "reaction-box ready";
    box.textContent = "حالا کلیک کن!";
  },1500+Math.random()*3500);
}

function reactionClick() {
  const box = document.getElementById("reaction-box");

  if (reactionState==="idle" || reactionState==="done") {
    startReaction();
    return;
  }

  if (reactionState==="waiting") {
    clearTimeout(reactionTimer);
    reactionState = "done";

    box.className = "reaction-box";
    box.textContent = "زود بود! دوباره امتحان کن.";

    document.getElementById("reaction-result").textContent =
      "قبل از سبز شدن کلیک کردی!";

    return;
  }

  if (reactionState==="ready") {
    const time = Math.round(performance.now()-reactionStart);

    reactionState = "done";
    box.className = "reaction-box";
    box.textContent = "عالی بود!";

    document.getElementById("reaction-result").textContent =
      `زمان واکنش تو: ${time} میلی‌ثانیه`;
  }
}

// KEYBOARD CONTROLS

document.addEventListener("keydown", e => {
  const active = !gameArea.classList.contains("hidden");

  if (!active) return;

  const keys = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right"
  };

  if (keys[e.key]) {
    e.preventDefault();

    if (snakeRunning) {
      const dirs = {
        ArrowUp:[0,-1],
        ArrowDown:[0,1],
        ArrowLeft:[-1,0],
        ArrowRight:[1,0]
      };

      changeSnake(...dirs[e.key]);
    } else if (board2048) {
      move2048(keys[e.key]);
    }
  }
});

// MOBILE SWIPE FOR 2048

let touchStart = null;

document.addEventListener("touchstart", e => {
  if (e.target.closest("#grid2048")) {
    const t = e.touches[0];

    touchStart = {
      x:t.clientX,
      y:t.clientY
    };
  }
},{passive:true});

document.addEventListener("touchend", e => {
  if (!touchStart) return;

  const t = e.changedTouches[0];

  const dx = t.clientX-touchStart.x;
  const dy = t.clientY-touchStart.y;

  if (Math.max(Math.abs(dx),Math.abs(dy))>25) {
    if (Math.abs(dx)>Math.abs(dy)) {
      move2048(dx>0?"right":"left");
    } else {
      move2048(dy>0?"down":"up");
    }
  }

  touchStart = null;
},{passive:true});
