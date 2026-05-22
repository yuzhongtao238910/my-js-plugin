const canvas = document.getElementById('root') as HTMLCanvasElement;

const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;


const devicePixelRatio = window.devicePixelRatio;

const WIDTH = 800;
const HEIGHT = 600;
// 设置宽度+高度
canvas.width = WIDTH * devicePixelRatio;
canvas.height = HEIGHT * devicePixelRatio;

// 绘制矩形
ctx.fillStyle = '#ccc';
ctx.fillRect(0, 0, 800, 600);




const shapes = []


class Rectangle {
    constructor(
        private color: string, private startX: number, private startY: number
    ) {
        this.color = color;
        this.startX = startX;
        this.startY = startY;

        this.endX = startX;
        this.endY = startY;
    }


    get minX() { 
        return Math.min(this.startX, this.endX) * devicePixelRatio;
    }

    get maxX() { 
        return Math.max(this.startX, this.endX) * devicePixelRatio;
    }

    get minY() { 
        return Math.min(this.startY, this.endY) * devicePixelRatio;
    }

    get maxY() { 
        return Math.max(this.startY, this.endY) * devicePixelRatio;
    }

    draw () {
        ctx.beginPath();
        ctx.fillStyle = this.color;
        ctx.lineCap = "square";
        ctx.strokeStyle = "#ffffff";
        ctx.moveTo(this.minX, this.minY);
        ctx.lineTo(this.maxX, this.minY);
        ctx.lineTo(this.maxX, this.maxY);
        ctx.lineTo(this.minX, this.maxY);
        ctx.lineTo(this.minX, this.minY);
        
        ctx.lineWidth = 10;
        ctx.stroke();
        ctx.fillRect(this.minX, this.minY, this.maxX - this.minX, this.maxY - this.minY);
        ctx.closePath();
    }
}

class Circle {

}




canvas.onmousedown = (e) => {
    let rect = new Rectangle('red', e.clientX, e.clientY);
    
    if (getShape(e.clientX, e.clientY)) {
        // 拖动
        rect = getShape(e.clientX, e.clientY);

        const startX = rect.startX;
        const startY = rect.startY;

        const endX = rect.endX;
        const endY = rect.endY;


        canvas.onmousemove = (evt) => {
            const offsetX = evt.offsetX - e.offsetX;
            const offsetY = evt.offsetY - e.offsetY;

            rect.startX = offsetX + startX;
            rect.startY = offsetY + startY;

            rect.endX = offsetX + endX;
            rect.endY = offsetY + endY;

            // rect.draw()
        }
    
        canvas.onmouseup = () => {
            
            canvas.onmouseup = null;
            canvas.onmousemove = null;
        }
        
    } else {
        shapes.push(rect);

        canvas.onmousemove = (e) => {
            rect.endX = e.clientX;
            rect.endY = e.clientY;
        }
    
        canvas.onmouseup = () => {
            
            canvas.onmouseup = null;
            canvas.onmousemove = null;
        }
    }
    
}

function Drawer() {
    requestAnimationFrame(Drawer);
    ctx.clearRect(0, 0, WIDTH * devicePixelRatio, HEIGHT * devicePixelRatio);
    // 绘制矩形
ctx.fillStyle = '#ccc';
ctx.fillRect(0, 0, 800, 600);
    shapes.forEach(shape => shape.draw());
}

Drawer()


function getShape(x, y) {
    for (let i = shapes.length - 1; i >= 0; i--) {
        const shape = shapes[i];
        if (shape.minX <= x && shape.maxX >= x && shape.minY <= y && shape.maxY >= y) {
            return shape;
        }
    }
    return null;
}