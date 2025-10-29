let model;
let detecting = false;

async function loadModel() {
  if (!model) {
    model = await cocoSsd.load();
    console.log("✅ Model Loaded");
  }
}

// 🖼️ Image Detection
async function detectImage() {
  await loadModel();
  const file = document.getElementById('imageUpload').files[0];
  if (!file) return alert("Please upload an image first.");

  const img = new Image();
  img.src = URL.createObjectURL(file);
  img.onload = async () => {
    const canvas = document.getElementById('imageCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);

    const predictions = await model.detect(img);
    drawDetections(predictions, ctx, 'imageResult');
  };
}

// 🎥 Video Detection
async function detectVideo() {
  await loadModel();
  const file = document.getElementById('videoUpload').files[0];
  if (!file) return alert("Please upload a video first.");

  const video = document.getElementById('video');
  const canvas = document.getElementById('videoCanvas');
  const ctx = canvas.getContext('2d');

  video.src = URL.createObjectURL(file);
  video.onloadeddata = () => {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    video.play();
    startVideoDetection(video, canvas, ctx);
  };
}

function drawDetections(predictions, ctx, resultId) {
  let count = 0;
  ctx.lineWidth = 2;
  ctx.font = "18px Poppins";
  predictions.forEach(p => {
    if (p.class === "person") {
      count++;
      const [x, y, width, height] = p.bbox;
      ctx.strokeStyle = "#ff5252";
      ctx.strokeRect(x, y, width, height);
      ctx.fillStyle = "#ff5252";
      ctx.fillText("Person", x, y > 10 ? y - 5 : 10);
    }
  });
  document.getElementById(resultId).innerText = `People detected: ${count}`;
}

async function startVideoDetection(video, canvas, ctx) {
  if (detecting) return;
  detecting = true;

  async function frameLoop() {
    if (video.paused || video.ended) {
      detecting = false;
      return;
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const predictions = await model.detect(video);
    drawDetections(predictions, ctx, 'videoResult');
    requestAnimationFrame(frameLoop);
  }

  frameLoop();
}
