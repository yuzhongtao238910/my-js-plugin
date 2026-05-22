const canvas = document.getElementById("root");
const ctx = canvas.getContext("2d");

const circles = [
  { x: 150, y: 200, r: 50 },
  { x: 450, y: 200, r: 50 }
];

const anchors = circles.map(c => ({
  get x() { return c.x; },
  get y() { return c.y; },
  r: 6,
  hoverR: 10
}));

let draggingAnchor = false;
let startAnchor = null;
let draggingCircle = null;
let mousePos = { x: 0, y: 0 };
let connections = [];

// 绘制函数
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 画圆
  circles.forEach(c => {
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // 画锚点
  anchors.forEach(a => {
    const hovered = isPointInCircle(mousePos, a);
    ctx.beginPath();
    ctx.arc(a.x, a.y, hovered ? a.hoverR : a.r, 0, Math.PI * 2);
    ctx.fillStyle = hovered ? "red" : "blue";
    ctx.fill();
  });

  // 已完成的连线
  connections.forEach(([a1, a2]) => {
    ctx.beginPath();
    ctx.moveTo(a1.x, a1.y);
    ctx.lineTo(a2.x, a2.y);
    ctx.strokeStyle = "green";
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // 正在拖拽的连线
  if (draggingAnchor && startAnchor) {
    ctx.beginPath();
    ctx.moveTo(startAnchor.x, startAnchor.y);
    ctx.lineTo(mousePos.x, mousePos.y);
    ctx.strokeStyle = "red";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

// 工具函数：检测点是否在圆内
function isPointInCircle(p, c) {
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  return Math.sqrt(dx*dx + dy*dy) <= c.r;
}

// 鼠标移动
canvas.addEventListener("mousemove", e => {
  const prevMouse = { ...mousePos };
  mousePos = { x: e.offsetX, y: e.offsetY };

  // 拖动圆
  if (draggingCircle) {
    draggingCircle.x += mousePos.x - prevMouse.x;
    draggingCircle.y += mousePos.y - prevMouse.y;
  }

  draw();
});

// 鼠标按下
canvas.addEventListener("mousedown", e => {
  // 先检测锚点
  for (const a of anchors) {
    if (isPointInCircle(mousePos, a)) {
      draggingAnchor = true;
      startAnchor = a;
      return;
    }
  }
  // 再检测圆
  for (const c of circles) {
    if (isPointInCircle(mousePos, c)) {
      draggingCircle = c;
      return;
    }
  }
});

// 鼠标抬起
canvas.addEventListener("mouseup", e => {
  if (draggingAnchor && startAnchor) {
    for (const a of anchors) {
      if (a !== startAnchor && isPointInCircle(mousePos, a)) {
        // 连接成功
        connections.push([startAnchor, a]);
      }
    }
  }
  draggingAnchor = false;
  startAnchor = null;
  draggingCircle = null;
  draw();
});

draw();