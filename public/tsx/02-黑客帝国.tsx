const canvas = document.getElementById('root') as HTMLCanvasElement;

const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;


const devicePixelRatio = window.devicePixelRatio;

// const WIDTH = 800;
// const HEIGHT = 600;
// 设置宽度+高度
canvas.width = window.innerWidth * devicePixelRatio;
canvas.height = window.innerHeight * devicePixelRatio;

// 绘制矩形
ctx.fillStyle = '#ccc';

const STR = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";



// 
const fontSize = 12 * devicePixelRatio;

// 设置字体
ctx.font = `${fontSize}px Arial`;


const columnCount = Math.floor(window.innerWidth / fontSize);


const charIndex = new Array(columnCount).fill(0);

function draw() {




    ctx.fillStyle = "rgba(0, 0, 0, 0.2)";

    ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);


    ctx.fillStyle = '#6be445';

    ctx.textBaseline = 'top';


    for (let i = 0; i < columnCount; i++) {
        const text = getRandomChar();
        const x = i * fontSize;
        const y = charIndex[i] * fontSize;
        ctx.fillText(text, x, y);
        charIndex[i]++;

        if (y > canvas.height && Math.random() > 0.88) {
            charIndex[i] = 0;
        } else {
            console.log("111")
            charIndex[i]++;
        }
    }



}

function getRandomChar() {
    return STR[Math.floor(Math.random() * STR.length)];
}

// requestAnimationFrame(draw)


setInterval(() => {
    draw()
}, 100)