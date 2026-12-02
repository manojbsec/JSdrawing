const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const colorInput = document.getElementById("color");
const widthInput = document.getElementById("width");
const widthValue = document.getElementById("widthValue");
const toolButtons = document.querySelectorAll(".tool");

let tool = "line";
let drawing = false;
let startX, startY, snapshot;

// Select a tool
toolButtons.forEach(button => {
  button.addEventListener("click", () => {
    toolButtons.forEach(b => b.classList.remove("active"));
    button.classList.add("active");
    tool = button.dataset.tool;
  });
});

widthInput.addEventListener("input", () => {
  widthValue.textContent = widthInput.value;
});

// Convert mouse position to canvas coordinates
function getPosition(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (canvas.width / rect.width),
    y: (e.clientY - rect.top) * (canvas.height / rect.height)
  };
}

canvas.addEventListener("pointerdown", e => {
  const { x, y } = getPosition(e);
  drawing = true;
  startX = x;
  startY = y;
  canvas.setPointerCapture(e.pointerId);

  ctx.lineWidth = Number(widthInput.value);
  ctx.lineCap = "round";
  ctx.strokeStyle = tool === "eraser" ? "#ffffff" : colorInput.value;

  // Save the canvas for live preview
  snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);

  if (tool === "eraser") {
    ctx.beginPath();
    ctx.moveTo(x, y);
  }
});

canvas.addEventListener("pointermove", e => {
  if (!drawing) return;
  const { x, y } = getPosition(e);

  if (tool === "eraser") {
    ctx.lineTo(x, y);
    ctx.stroke();
    return;
  }

  drawShape(x, y);
});

canvas.addEventListener("pointerup", e => {
  if (!drawing) return;
  const { x, y } = getPosition(e);
  if (tool !== "eraser") drawShape(x, y);
  drawing = false;
});

canvas.addEventListener("pointercancel", () => drawing = false);

function drawShape(x, y) {
  ctx.putImageData(snapshot, 0, 0);
  ctx.beginPath();

  if (tool === "line") {
    ctx.moveTo(startX, startY);
    ctx.lineTo(x, y);
  } else if (tool === "rectangle") {
    ctx.rect(startX, startY, x - startX, y - startY);
  } else if (tool === "circle") {
    const radius = Math.hypot(x - startX, y - startY);
    ctx.arc(startX, startY, radius, 0, Math.PI * 2);
  }

  ctx.stroke();
}

document.getElementById("clear").addEventListener("click", () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
});