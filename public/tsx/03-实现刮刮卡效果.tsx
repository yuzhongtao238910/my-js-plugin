const canvas = document.getElementById('root') as HTMLCanvasElement;

const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;


const devicePixelRatio = window.devicePixelRatio;

const WIDTH = 400;
const HEIGHT = 100;
// 设置宽度+高度
canvas.width = WIDTH * devicePixelRatio;
canvas.height = HEIGHT * devicePixelRatio;



ctx.fillStyle = "darkgray";
ctx.fillRect(0, 0, WIDTH, HEIGHT);
ctx.font = "20px Arial";
ctx.fillStyle = "#fff";
ctx.fillText("刮刮卡", 180, 40);


var isDraw = false;

// 设置isDraw = true 允许绘制了
canvas.onmousedown = (e) => {
    isDraw = true;


    let startX = e.offsetX;
    let startY = e.offsetY;

    // 移动的时候绘制圆形哈 将原图形的目标内容清除掉哈
    canvas.onmousemove = (evt) => {
        // destination-out
        ctx.globalCompositeOperation = "destination-out";
        // ctx.beginPath();
        ctx.arc(evt.offsetX, evt.offsetY, 10, 0, 2 * Math.PI);
        ctx.fill();
        // ctx.closePath();
    }


    canvas.onmouseup = (evt) => {

        isDraw = false;
        console.log('mouseup');

        canvas.onmouseup = null;
    }
}


// ctx.fillStyle = 'hotpink';

// ctx.fillRect(100, 100, 200, 200);

// // globalCompositeOperation 属性
// // 默认值： "source-over"
// // 这是默认设置，并在现有画布上绘制新图形。

// // "source-atop"
// // 只在与现有画布内容重叠的地方绘制新图形。
// ctx.globalCompositeOperation = "source-atop";

// // "source-in"
// // 仅在新形状和目标画布重叠的地方绘制新形状。其他的都是透明的。
// ctx.globalCompositeOperation = "source-in"; 

// // "source-out"
// // 在不与现有画布内容重叠的地方绘制新图形。/

// ctx.globalCompositeOperation = "source-out"; 

// // "destination-over"
// // 在现有画布内容的后面绘制新的图形。
// ctx.globalCompositeOperation = "destination-over"; 

// // "destination-atop"
// // 仅保留现有画布内容和新形状重叠的部分。新形状是在现有画布内容的后面绘制的。
// ctx.globalCompositeOperation = "destination-atop"; 


// // "destination-in"
// // 仅保留现有画布内容和新形状重叠的部分。其他的都是透明的。
// ctx.globalCompositeOperation = "destination-in"; 


// // destination-out"
// // 仅保留现有画布内容和新形状不重叠的部分。

// ctx.globalCompositeOperation = "destination-out"; 

// // "lighter"
// // 两个重叠图形的颜色是通过颜色值相加来确定的。

// ctx.globalCompositeOperation = "lighter"; 

// // "copy"
// // 只显示新图形。

// // "xor"
// // 形状在重叠处变为透明，并在其他地方正常绘制。


// // ctx.globalCompositeOperation = "copy"; 

// ctx.globalCompositeOperation = "xor"; 



// ctx.fillStyle = 'red';

// ctx.fillRect(200, 200, 200, 200);

// console.log(ctx);