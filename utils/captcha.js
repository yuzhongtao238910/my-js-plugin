/**
 * 滑动拼图验证码 - 服务端核心逻辑
 *
 * 职责：
 * 1. 生成背景图 + 可拖动拼图块（SVG，不暴露正确 x 坐标）
 * 2. 用 token 在内存中保存缺口位置，供校验使用
 * 3. 校验用户提交的滑动距离是否在容差范围内
 */

const crypto = require('crypto');

// 画布尺寸
const WIDTH = 320;
const HEIGHT = 160;
// 拼图块边长
const PIECE_SIZE = 42;
// 校验容差：用户滑动 x 与真实 x 允许的最大像素差
const TOLERANCE = 6;
// 验证码有效期（毫秒）
const EXPIRE_MS = 5 * 60 * 1000;
// 最短滑动耗时，低于此值视为机器操作
const MIN_SLIDE_MS = 300;

/** token -> { x, y, createdAt, used }，生产环境建议换 Redis */
const sessions = new Map();

/** 清理已过期的 session，避免内存泄漏 */
function cleanupSessions() {
  const now = Date.now();
  for (const [token, data] of sessions) {
    if (now - data.createdAt > EXPIRE_MS) {
      sessions.delete(token);
    }
  }
}

/**
 * 生成拼图块的 SVG 路径（右侧凸起，类似腾讯滑块）
 * @param {number} x - 路径左上角 x
 * @param {number} y - 路径左上角 y
 * @param {number} size - 拼图块尺寸
 */
function piecePath(x, y, size) {
  const r = size / 4;
  const s = size;
  
  return `
    M ${x} ${y + r}
    Q ${x} ${y} ${x + r} ${y}
    L ${x + s - r} ${y}
    Q ${x + s} ${y} ${x + s} ${y + r}
    L ${x + s} ${y + s / 2 - r}
    Q ${x + s + r} ${y + s / 2} ${x + s} ${y + s / 2 + r}
    L ${x + s} ${y + s - r}
    Q ${x + s} ${y + s} ${x + s - r} ${y + s}
    L ${x + r} ${y + s}
    Q ${x} ${y + s} ${x} ${y + s - r}
    Z
  `.replace(/\s+/g, ' ').trim();
}

/** 随机 HSL 颜色，用于背景装饰 */
function randomColor() {
  const h = Math.floor(Math.random() * 360);
  return `hsl(${h}, 65%, 55%)`;
}

/**
 * 创建背景底层（渐变 + 随机圆点）
 * 背景与拼图块共用同一份 baseLayer，保证缺口处图案一致
 */
function createScene() {
  const gradId = crypto.randomBytes(4).toString('hex');
  const color1 = randomColor();
  const color2 = randomColor();
  const shapes = [];
  for (let i = 0; i < 12; i++) {
    const cx = Math.random() * WIDTH;
    const cy = Math.random() * HEIGHT;
    const cr = 8 + Math.random() * 24;
    shapes.push(
      `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${cr.toFixed(1)}" fill="${randomColor()}" opacity="0.35"/>`
    );
  }
  const baseLayer = `
    <defs>
      <linearGradient id="g${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${color1}"/>
        <stop offset="100%" stop-color="${color2}"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#g${gradId})"/>

  `;


  //     ${shapes.join('')}
  return baseLayer;
}

/**
 * 生成带缺口的背景图（base64 SVG）
 * 缺口位置 (x, y) 即用户需要滑动到的目标坐标
 */
function buildBackground(baseLayer, x, y) {
  const hole = piecePath(x, y, PIECE_SIZE);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
      ${baseLayer}
      <path d="${hole}" fill="rgba(0,0,0,0.45)"/>
    </svg>
  `.trim();
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

/**
 * 生成可拖动的拼图块图片
 * 通过 clipPath 从 baseLayer 中裁切 (x,y) 处的图案，与背景缺口对齐
 */
function buildPuzzlePiece(baseLayer, x, y) {
  const path = piecePath(0, 0, PIECE_SIZE);
  const pad = 4; // 拼图块图片内边距，前端定位时需加上 offsetX
  const w = PIECE_SIZE + pad * 2 + 6; // +6 为右侧凸起留出空间
  const h = PIECE_SIZE + pad * 2;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      <defs>
        <clipPath id="clip">
          <path d="${path}" transform="translate(${pad}, ${pad})"/>
        </clipPath>
      </defs>
      <g clip-path="url(#clip)">
        <svg x="${pad - x}" y="${pad - y}" width="${WIDTH}" height="${HEIGHT}">
          ${baseLayer}
        </svg>
      </g>
      <path d="${path}" transform="translate(${pad}, ${pad})"
        fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="2"/>
      <path d="${path}" transform="translate(${pad}, ${pad})"
        fill="none" stroke="rgba(0,0,0,0.15)" stroke-width="1"/>
    </svg>
  `.trim();

  return {
    image: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`,
    offsetX: pad,
    offsetY: pad,
    width: w,
    height: h,
  };
}

/**
 * 生成一轮验证码
 * @returns 前端所需图片与布局参数（不含真实 x，x 仅存于 session）
 */
function generate() {
  cleanupSessions();

  const x = Math.floor(Math.random() * (WIDTH - PIECE_SIZE - 80)) + 50;
  const y = Math.floor(Math.random() * (HEIGHT - PIECE_SIZE - 30)) + 15;
  const token = crypto.randomBytes(16).toString('hex');
  const baseLayer = createScene();
  const puzzle = buildPuzzlePiece(baseLayer, x, y);

  sessions.set(token, {
    x, // 缺口在背景上的目标 x，校验时与用户提交的 slideX 比对
    y,
    createdAt: Date.now(),
    used: false,
  });

  return {
    token,
    bgImage: buildBackground(baseLayer, x, y),
    puzzleImage: puzzle.image,
    puzzleY: y - puzzle.offsetY, // 拼图块在面板上的 top 值
    puzzleWidth: puzzle.width,
    puzzleHeight: puzzle.height,
    puzzleOffsetX: puzzle.offsetX, // 前端：slideX + puzzleOffsetX === 背景缺口 x
    canvasWidth: WIDTH,
    canvasHeight: HEIGHT,
    pieceSize: PIECE_SIZE,
  };
}

/**
 * 校验滑动结果
 * @param {string} token - 生成接口返回的 token
 * @param {number} slideX - 用户滑动后的 x（前端已加上 puzzleOffsetX）
 * @param {number} durationMs - 从按下到松手的耗时
 */
function verify(token, slideX, durationMs) {
  cleanupSessions();

  const session = sessions.get(token);
  if (!session) {
    return { success: false, message: '验证码已过期，请刷新重试' };
  }

  if (session.used) {
    return { success: false, message: '验证码已使用，请刷新重试' };
  }

  if (Date.now() - session.createdAt > EXPIRE_MS) {
    sessions.delete(token);
    return { success: false, message: '验证码已过期，请刷新重试' };
  }

  if (typeof durationMs === 'number' && durationMs < MIN_SLIDE_MS) {
    return { success: false, message: '操作过快，请重试' };
  }

  const diff = Math.abs(slideX - session.x);
  if (diff <= TOLERANCE) {
    session.used = true;
    sessions.delete(token); // 一次性 token，防止重复提交
    return { success: true, message: '验证成功' };
  }

  return { success: false, message: '验证失败，请重试' };
}

module.exports = { generate, verify, WIDTH, HEIGHT };
