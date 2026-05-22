// const canvas = document.getElementById('cvs') as HTMLCanvasElement;

// const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;


// const devicePixelRatio = window.devicePixelRatio;

// const WIDTH = 800;
// const HEIGHT = 600;
// // 设置宽度+高度
// canvas.width = WIDTH * devicePixelRatio;
// canvas.height = HEIGHT * devicePixelRatio;


// class Zhuang {
//     constructor(private x: number, private y: number, private color: string, radius: number, parent: any) {
//         this.x = x;
//         this.y = y;
//         this.color = color;
//         this.radius = radius;
//         this.parent = parent;
//     }

//     draw() {
//         ctx.beginPath();
//         ctx.fillStyle = this.color;
//         ctx.arc(this.x, this.y, this.radius, 0, 2 * Math.PI);
//         ctx.fill();
//         ctx.closePath();
//     }

//     ifInZhuang(x: number, y: number) {
//         return Math.sqrt(Math.pow(x - this.x, 2) + Math.pow(y - this.y, 2)) <= this.radius;
//     }
// }
// class Rectangle {
//     // points: Zhuang[] = [];

//     isShowPoints: boolean = false;
//     constructor(
//         private color: string, private startX: number, private startY: number, private endX: number, private endY: number,
//         private radius: number = 10
//     ) {
//         this.color = color;
//         this.startX = startX;
//         this.startY = startY;

//         this.endX = endX;
//         this.endY = endY;


//         this.isShowPoints = false;

//         // this.points = [
//         //     new Zhuang(this.startX, this.startY, this.color, this.radius, this),
//         //     new Zhuang(this.endX, this.startY, this.color, this.radius, this),
//         //     new Zhuang(this.endX, this.endY, this.color, this.radius, this),
//         //     new Zhuang(this.startX, this.endY, this.color, this.radius, this),
//         // ]


//         // this.initPoints();
//     }


//     get minX() { 
//         return Math.min(this.startX, this.endX) * devicePixelRatio;
//     }

//     get maxX() { 
//         return Math.max(this.startX, this.endX) * devicePixelRatio;
//     }

//     get minY() { 
//         return Math.min(this.startY, this.endY) * devicePixelRatio;
//     }

//     get maxY() { 
//         return Math.max(this.startY, this.endY) * devicePixelRatio;
//     }


//     get points() {
//         return [
//             new Zhuang(this.minX, this.minY, this.color, this.radius, this),
//             new Zhuang(this.maxX, this.minY, this.color, this.radius, this),
//             new Zhuang(this.maxX, this.maxY, this.color, this.radius, this),
//             new Zhuang(this.minX, this.maxY, this.color, this.radius, this),
//         ];
//     }

//     draw () {
//         ctx.beginPath();
//         ctx.fillStyle = this.color;
//         ctx.lineCap = "square";
//         ctx.strokeStyle = "#ffffff";
//         ctx.moveTo(this.minX, this.minY);
//         ctx.lineTo(this.maxX, this.minY);
//         ctx.lineTo(this.maxX, this.maxY);
//         ctx.lineTo(this.minX, this.maxY);
//         ctx.lineTo(this.minX, this.minY);
        
//         ctx.lineWidth = 10;
//         ctx.stroke();
//         ctx.fillRect(this.minX, this.minY, this.maxX - this.minX, this.maxY - this.minY);
//         ctx.closePath();

//         if (this.isShowPoints) {

//             this.points.forEach(point => point.draw());
//         }
//     }



//     ifInRectangle(x: number, y: number) {
//         console.log(x, y, this.minX, this.maxX, this.minY, this.maxY);
//         return x >= this.minX && x <= this.maxX && y >= this.minY && y <= this.maxY;
//     }
// }



// const shapes: any[] = [

// ]


// let dragging = false;
// let startX = 0;
// let startY = 0;


// const rect1 = new Rectangle('red', 100, 100, 200, 200);


// shapes.push(rect1);


// shapes.forEach(shape => shape.draw());


// canvas.addEventListener('click', (e) => {
//     const x = e.offsetX;
//     const y = e.offsetY;

//     const item = shapes.find(shape => {
//         if (shape instanceof Rectangle) {
//             return shape.ifInRectangle(x, y);
//         } 
//     });

//     if (item) {
//         // item..draw();
//         item.points.forEach(point => point.draw());


//         const result = item.points.some(point => point.ifInZhuang(x, y));

//         if (result) {
//             // item.points.forEach(point => point.draw());

//             console.log('在点位内', result);
//         }
//     }

// })

// let currentItem: any = null;


// canvas.addEventListener('mousedown', (e) => {
//     const x = e.offsetX;
//     const y = e.offsetY;

//     if (currentItem) {
//         dragging = true;
//         startX = x;
//         startY = y;

//         startParentEndX = currentItem.parent.endX;
//         startParentEndY = currentItem.parent.endY;
//     }

// })


// let startParentEndX: number, startParentEndY: number;

// canvas.addEventListener('mousemove', (e) => {
//     const x = e.offsetX;
//     const y = e.offsetY;

//     const item = shapes.find(shape => {
//         if (shape instanceof Rectangle) {
//             return shape.ifInRectangle(x, y);
//         } else if (shape instanceof Circle) {
//             return shape.ifInCircle(x, y);
//         }
//     });
    
//     if (item) {
//         // item.points.forEach(point => point.draw());
//         const result = item.points.find(point => point.ifInZhuang(x, y));

//         if (result) {
//             // item.points.forEach(point => point.draw());

//             // console.log('1111', result);
//             // canvas.style.cursor = 'nesw-resize';
//             canvas.style.cursor = 'nwse-resize';
//             currentItem = result;
//             currentItem.parent.isShowPoints = true;

            
//         } else {
//             currentItem = null;
//             canvas.style.cursor = 'default';
//         }

//         if (dragging && currentItem) {
//             const dx = x - startX;
//             const dy = y - startY;
    
//             const parent = currentItem.parent;

//             console.log(dx, dy, "111");
    
//             // 假设拖动右下角桩子
//             parent.endX = startParentEndX + dx;
//             parent.endY = startParentEndY + dy;

//             console.log(parent, "111", currentItem);
    
//             // drawAll(); // 重绘所有
//             shapes.forEach(shape => shape.draw());
//         }
//     } else {
//         currentItem = null;
//         canvas.style.cursor = 'default';
//     }
// })


// canvas.addEventListener('mouseup', () => {
//     dragging = false;
//     currentItem = null;
//     canvas.style.cursor = 'default';
// })




const canvas = document.getElementById("cvs") as HTMLCanvasElement;
const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;

const devicePixelRatio = window.devicePixelRatio || 1;
const WIDTH = 800;
const HEIGHT = 600;

// 设置实际像素尺寸
canvas.width = WIDTH * devicePixelRatio;
canvas.height = HEIGHT * devicePixelRatio;

// 设置画布缩放，让绘制坐标还是用 800x600
canvas.style.width = WIDTH + "px";
canvas.style.height = HEIGHT + "px";
ctx.scale(devicePixelRatio, devicePixelRatio);

class Zhuang {
  constructor(
    public x: number,
    public y: number,
    public color: string,
    public radius: number,
    public parent: Rectangle
  ) {}

  draw() {
    ctx.beginPath();
    ctx.fillStyle = this.color;
    ctx.arc(this.x, this.y, this.radius, 0, 2 * Math.PI);
    ctx.fill();
    ctx.closePath();
  }

  ifInZhuang(x: number, y: number) {
    return Math.sqrt(Math.pow(x - this.x, 2) + Math.pow(y - this.y, 2)) <= this.radius;
  }
}

class Rectangle {
  isShowPoints = false;

  constructor(
    public color: string,
    public startX: number,
    public startY: number,
    public endX: number,
    public endY: number,
    public radius: number = 8
  ) {}

  get minX() {
    return Math.min(this.startX, this.endX);
  }
  get maxX() {
    return Math.max(this.startX, this.endX);
  }
  get minY() {
    return Math.min(this.startY, this.endY);
  }
  get maxY() {
    return Math.max(this.startY, this.endY);
  }

  // 每次调用动态计算四个桩子
  get points(): Zhuang[] {
    return [
      new Zhuang(this.minX, this.minY, "blue", this.radius, this),
      new Zhuang(this.maxX, this.minY, "blue", this.radius, this),
      new Zhuang(this.maxX, this.maxY, "blue", this.radius, this), // 右下角
      new Zhuang(this.minX, this.maxY, "blue", this.radius, this),
    ];
  }

  draw() {
    ctx.beginPath();
    ctx.fillStyle = this.color;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.rect(this.minX, this.minY, this.maxX - this.minX, this.maxY - this.minY);
    ctx.fill();
    ctx.stroke();
    ctx.closePath();

    if (this.isShowPoints) {
      this.points.forEach((p) => p.draw());
    }
  }

  ifInRectangle(x: number, y: number) {
    return x >= this.minX && x <= this.maxX && y >= this.minY && y <= this.maxY;
  }
}

const shapes: Rectangle[] = [];
const rect1 = new Rectangle("red", 100, 100, 200, 200);
shapes.push(rect1);

// 初始化绘制
drawAll();

function drawAll() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  shapes.forEach((shape) => shape.draw());
}

let dragging = false;
let startX = 0;
let startY = 0;
let startParentEndX = 0;
let startParentEndY = 0;
let currentItem: Zhuang | null = null;

canvas.addEventListener("click", (e) => {
  const x = e.offsetX;
  const y = e.offsetY;

  const item = shapes.find((shape) => shape.ifInRectangle(x, y));
  if (item) {
    item.isShowPoints = true;
    drawAll();
  }
});

canvas.addEventListener("mousedown", (e) => {
  const x = e.offsetX;
  const y = e.offsetY;

  if (currentItem) {
    dragging = true;
    startX = x;
    startY = y;
    startParentEndX = currentItem.parent.endX;
    startParentEndY = currentItem.parent.endY;
  }
});

canvas.addEventListener("mousemove", (e) => {
  const x = e.offsetX;
  const y = e.offsetY;

  let foundPoint: Zhuang | null = null;
  for (const shape of shapes) {
    for (const point of shape.points) {
      if (point.ifInZhuang(x, y)) {
        foundPoint = point;
        break;
      }
    }
    if (foundPoint) break;
  }

  if (foundPoint) {
    currentItem = foundPoint;
    canvas.style.cursor = "nwse-resize";
  } else {
    // currentItem = null;
    // canvas.style.cursor = "default";
  }

  if (dragging && currentItem) {
    const dx = x - startX;
    const dy = y - startY;

    console.log(dx, dy, "111");

    const parent = currentItem.parent;

    // 更新右下角 endX / endY
    parent.endX = startParentEndX + dx;
    parent.endY = startParentEndY + dy;

    drawAll();
  }
});

canvas.addEventListener("mouseup", () => {
  dragging = false;
  currentItem = null;
  canvas.style.cursor = "default";
});