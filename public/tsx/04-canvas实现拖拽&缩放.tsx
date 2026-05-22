const canvas = document.getElementById('cvs') as HTMLCanvasElement;

const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;


const devicePixelRatio = window.devicePixelRatio;

const WIDTH = 800;
const HEIGHT = 600;
// 设置宽度+高度
canvas.width = WIDTH * devicePixelRatio;
canvas.height = HEIGHT * devicePixelRatio;

// 绘制矩形
ctx.fillStyle = '#ccc';
ctx.fillRect(100, 100, 100, 100);


const offset = {
    x: 0,
    y: 0
}

let scale = 1.0


// canvas.onclick = evt => {
//     evt.preventDefault();
//     evt.stopPropagation();
//     const screenX = evt.offsetX;
//     const screenY = evt.offsetY;
//     if (evt.button === 0) {

//         const worldX = (screenX - offset.x) / scale
//         const worldY = (screenY - offset.y) / scale



//         scale = scale + 0.05;
//         const newOffsetX = screenX - scale * worldX;
//         const newOffsetY = screenY - scale * worldY;






//         offset.x = newOffsetX;
//         offset.y = newOffsetY;


//         draw()
//     } else {
//     }
// }

canvas.addEventListener('wheel', (evt) => {
    evt.preventDefault();
    evt.stopPropagation();
    if (evt.deltaY > 0) {
        const screenX = evt.offsetX;
        const screenY = evt.offsetY;
        const worldX = (screenX - offset.x) / scale
        const worldY = (screenY - offset.y) / scale



        scale = scale + 0.05;
        const newOffsetX = screenX - scale * worldX;
        const newOffsetY = screenY - scale * worldY;






        offset.x = newOffsetX;
        offset.y = newOffsetY;


        draw()
    } else {
        const screenX = evt.offsetX;
        const screenY = evt.offsetY;
        const worldX = (screenX - offset.x) / scale
        const worldY = (screenY - offset.y) / scale



        scale = scale - 0.05;
        const newOffsetX = screenX - scale * worldX;
        const newOffsetY = screenY - scale * worldY;






        offset.x = newOffsetX;
        offset.y = newOffsetY;


        draw()
    }
})

canvas.onmousedown = (e) => {
    console.log(e);

    const startX = e.offsetX;
    const startY = e.offsetY;


    let offsetX = 0;
    let offsetY = 0;
    canvas.onmousemove = (evt) => {
        offsetX = evt.offsetX - startX;
        offsetY = evt.offsetY - startY;
        // offset.x = offsetX;
        // offset.y = offsetY;
        draw(offsetX, offsetY)
    }

    canvas.onmouseup = (evt) => {
        offset.x = offset.x + offsetX;
        offset.y = offset.y + offsetY;
        canvas.onmouseup = null;
        canvas.onmousemove = null;
        draw()
    }
}


function draw(offsetX = 0, offsetY = 0) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, WIDTH * devicePixelRatio, HEIGHT * devicePixelRatio);

    ctx.setTransform(scale, 0, 0, scale, offset.x + offsetX, offset.y + offsetY);
    // 绘制矩形
    ctx.fillStyle = '#ccc';
    ctx.fillRect(100, 100, 100, 100);
}

draw(0, 0)