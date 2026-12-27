// ===== 설정 =====
const GRID = 20; // 가로·세로 칸 수
const CELL = 20; // 한 칸의 크기(px) → 20칸 x 20px = 400px
const LEVEL_SCORE = 50; // 레벨업에 필요한 점수
const LEVEL_SPEEDUP = 10; // 레벨업마다 줄어드는 이동 간격(ms)
const MIN_SPEED = 30; // 이동 간격의 하한(ms), 이보다 빨라지지 않음
const FOOD_SCORE = 10;
const BEST_KEY = "snakeBestScore";

const DIRECTIONS = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
};

// ===== 화면 요소 =====
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const levelEl = document.getElementById("level");
const difficultyEl = document.getElementById("difficulty");
const pauseBtn = document.getElementById("pauseBtn");
const pauseScreen = document.getElementById("pauseScreen");
const startScreen = document.getElementById("startScreen");
const overScreen = document.getElementById("overScreen");
const overTitle = document.getElementById("overTitle");
const overMessage = document.getElementById("overMessage");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");

// ===== 게임 상태 =====
let snake; // 뱀의 몸통 칸 목록 (0번이 머리)
let direction; // 현재 이동 방향
let inputQueue; // 아직 반영되지 않은 방향 입력
let food;
let score;
let level;
let baseSpeed; // 선택한 난이도의 이동 간격(ms)
let best = loadBest();
let timer = null;
let running = false;
let paused = false;

// ===== 최고 점수 저장 =====
function loadBest() {
  // 저장소를 쓸 수 없는 환경에서도 게임은 되도록 예외 처리
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest() {
  try {
    localStorage.setItem(BEST_KEY, String(best));
  } catch {
    // 저장에 실패하면 이번 접속 동안만 최고 점수를 유지
  }
}

// ===== 게임 진행 =====
function resetGame() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  direction = DIRECTIONS.ArrowRight;
  inputQueue = [];
  score = 0;
  level = 1;
  food = createFood();
  updateScore();
}

// 현재 레벨에 맞는 이동 간격(ms)
function currentSpeed() {
  return Math.max(MIN_SPEED, baseSpeed - (level - 1) * LEVEL_SPEEDUP);
}

function startTimer() {
  clearInterval(timer);
  timer = setInterval(step, currentSpeed());
}

function setPaused(value) {
  paused = value;
  pauseBtn.textContent = paused ? "계속하기" : "일시정지";
  pauseScreen.hidden = !paused;
}

function togglePause() {
  if (!running) return;
  setPaused(!paused);
  if (paused) {
    clearInterval(timer);
  } else {
    startTimer();
  }
}

function startGame() {
  resetGame();
  baseSpeed = Number(difficultyEl.value);
  setPaused(false);
  difficultyEl.disabled = true; // 게임 중에는 난이도를 바꿀 수 없음
  pauseBtn.disabled = false;
  startScreen.hidden = true;
  overScreen.hidden = true;
  running = true;
  draw();
  startTimer();
}

function endGame(title) {
  clearInterval(timer);
  running = false;
  difficultyEl.disabled = false;
  pauseBtn.disabled = true;
  overTitle.textContent = title;
  overMessage.textContent = `점수: ${score}점 (레벨 ${level})`;
  overScreen.hidden = false;
  restartBtn.focus();
}

// 뱀이 없는 빈칸 중 한 곳에 먹이를 만든다 (빈칸이 없으면 null)
function createFood() {
  const empty = [];
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      if (!snake.some((part) => part.x === x && part.y === y)) {
        empty.push({ x, y });
      }
    }
  }
  return empty[Math.floor(Math.random() * empty.length)] || null;
}

// 뱀을 한 칸 움직인다
function step() {
  if (inputQueue.length > 0) {
    direction = inputQueue.shift();
  }

  const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
  const ate = head.x === food.x && head.y === food.y;

  const hitWall = head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID;
  // 먹이를 먹지 않으면 꼬리 칸은 이번에 비워지므로 충돌 검사에서 제외
  const body = ate ? snake : snake.slice(0, -1);
  const hitSelf = body.some((part) => part.x === head.x && part.y === head.y);

  if (hitWall || hitSelf) {
    endGame("게임 오버");
    return;
  }

  snake.unshift(head);
  if (ate) {
    score += FOOD_SCORE;
    const newLevel = Math.floor(score / LEVEL_SCORE) + 1;
    if (newLevel > level) {
      level = newLevel;
      startTimer(); // 빨라진 속도로 다시 시작
    }
    updateScore();
    food = createFood();
  } else {
    snake.pop();
  }

  draw();

  // 화면을 뱀으로 가득 채운 경우
  if (!food) {
    endGame("축하합니다! 모두 채웠어요");
  }
}

function updateScore() {
  if (score > best) {
    best = score;
    saveBest();
  }
  scoreEl.textContent = score;
  levelEl.textContent = level;
  bestEl.textContent = best;
}

// ===== 그리기 =====
function draw() {
  ctx.fillStyle = "#1f2338";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 격자선
  ctx.strokeStyle = "#2b3050";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 1; i < GRID; i++) {
    const pos = i * CELL + 0.5;
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, canvas.height);
    ctx.moveTo(0, pos);
    ctx.lineTo(canvas.width, pos);
  }
  ctx.stroke();

  // 먹이
  if (food) {
    ctx.fillStyle = "#ff6b6b";
    ctx.beginPath();
    ctx.arc((food.x + 0.5) * CELL, (food.y + 0.5) * CELL, CELL / 2 - 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // 뱀 (머리는 더 밝은 색)
  snake.forEach((part, index) => {
    ctx.fillStyle = index === 0 ? "#c3ccff" : "#667eea";
    ctx.fillRect(part.x * CELL + 1, part.y * CELL + 1, CELL - 2, CELL - 2);
  });
}

// ===== 입력 =====
document.addEventListener("keydown", (event) => {
  const next = DIRECTIONS[event.key];
  if (!next || !running || paused) return;
  event.preventDefault(); // 방향키로 페이지가 스크롤되는 것을 방지

  // 빠르게 연속 입력해도 순서대로 반영되도록 최대 2개까지 저장
  const last = inputQueue[inputQueue.length - 1] || direction;
  const sameAxis = (next.x !== 0) === (last.x !== 0); // 같은 방향이거나 정반대 방향
  if (!sameAxis && inputQueue.length < 2) {
    inputQueue.push(next);
  }
});

pauseBtn.addEventListener("click", togglePause);
startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);

// 첫 화면 준비
resetGame();
draw();
