// Virtual Cloth Try-On, Personal Lab demo by Manav Shrivastava.
// Realtime 2D garment overlay: MediaPipe Pose Landmarker tracks torso landmarks
// on-device, garment mesh is warped onto the torso quadrilateral each frame.
// Honest scope: pose-driven overlay, not diffusion virtual try-on.
// Camera frames, photos and cloth images never leave the browser.

const $ = id => document.getElementById(id);
const video = $('fitVideo'), img = $('fitImg'), canvas = $('fitCanvas'), ctx = canvas.getContext('2d');
const statusEl = $('fitStatus'), outEl = $('fitOut');

const MP_VERSION = '0.10.14';
const MP_BUNDLE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VERSION}/vision_bundle.mjs`;
const MP_WASM = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VERSION}/wasm`;
const POSE_MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

let poseTask = null, delegate = '-';
let stream = null, source = null, rafId = null, lastVideoTime = -1, busy = false;
let smooth = null;            // smoothed torso landmarks in pixels
let lastLandmarks = null;     // for photo redraw on control change
let garmentCanvas = null;     // current garment with alpha, offscreen canvas
let uploadedCloth = null;     // original uploaded cloth image element
const stats = { frames: 0, fpsEma: 0, lastTs: 0 };

const mirrored = () => $('fitMirror').checked && source === 'camera';
function setStatus(t) { statusEl.textContent = t; }
function showError(title, err) {
  outEl.innerHTML = `<div class="nudge"><b>${title}</b><br>${err && err.message ? err.message : err}<br><span class="note">Nothing is faked. Check network and camera permission, then retry.</span></div>`;
  $('fitRetry').style.display = '';
}
function clearError() { outEl.innerHTML = ''; $('fitRetry').style.display = 'none'; }

// ---------- Built-in garments, drawn with alpha in page ----------
function drawGarment(kind) {
  const c = document.createElement('canvas'); c.width = 640; c.height = 640;
  const g = c.getContext('2d');
  const body = () => { // torso silhouette with sleeves, neckline cut by destination-out later
    g.beginPath();
    g.moveTo(210, 70);            // left neck
    g.lineTo(120, 110);           // left shoulder
    g.lineTo(40, 250);            // left sleeve outer
    g.lineTo(150, 300);           // left sleeve inner
    g.lineTo(165, 600);           // left hem
    g.lineTo(475, 600);           // right hem
    g.lineTo(490, 300);
    g.lineTo(600, 250);
    g.lineTo(520, 110);
    g.lineTo(430, 70);
    g.quadraticCurveTo(320, 150, 210, 70); // neckline scoop
    g.closePath();
  };
  if (kind === 'tee-teal') {
    body(); const grad = g.createLinearGradient(0, 0, 0, 640);
    grad.addColorStop(0, '#14b8a6'); grad.addColorStop(1, '#0f766e');
    g.fillStyle = grad; g.fill();
    g.fillStyle = 'rgba(255,255,255,.92)'; g.font = 'bold 54px system-ui'; g.textAlign = 'center';
    g.fillText('AI', 320, 330); g.font = 'bold 26px system-ui'; g.fillText('LIVE DEMO LAB', 320, 375);
  } else if (kind === 'shirt-stripe') {
    body(); g.save(); g.clip();
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#e0e7ff' : '#3b82f6'; g.fillRect(i * 40, 0, 40, 640); }
    g.restore(); body(); g.strokeStyle = 'rgba(30,41,59,.35)'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#1e3a8a'; for (let y = 190; y < 580; y += 64) { g.beginPath(); g.arc(320, y, 7, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(30,58,138,.6)'; g.beginPath(); g.moveTo(320, 150); g.lineTo(320, 600); g.stroke();
  } else if (kind === 'hoodie') {
    body(); const grad = g.createLinearGradient(0, 0, 640, 640);
    grad.addColorStop(0, '#6366f1'); grad.addColorStop(1, '#3730a3');
    g.fillStyle = grad; g.fill();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(285, 165); g.lineTo(275, 265); g.moveTo(355, 165); g.lineTo(365, 265); g.stroke();
    g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath();
    g.moveTo(225, 470); g.lineTo(415, 470); g.lineTo(445, 585); g.lineTo(195, 585); g.closePath(); g.fill();
  } else if (kind === 'blazer') {
    body(); g.fillStyle = '#1f2937'; g.fill();
    g.fillStyle = '#f8fafc'; g.beginPath(); // shirt triangle
    g.moveTo(255, 95); g.lineTo(385, 95); g.lineTo(320, 430); g.closePath(); g.fill();
    g.fillStyle = '#111827';
    g.beginPath(); g.moveTo(210, 70); g.lineTo(320, 430); g.lineTo(255, 95); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(430, 70); g.lineTo(320, 430); g.lineTo(385, 95); g.closePath(); g.fill();
    g.fillStyle = '#b91c1c'; g.beginPath(); // tie
    g.moveTo(308, 130); g.lineTo(332, 130); g.lineTo(326, 330); g.lineTo(320, 360); g.lineTo(314, 330); g.closePath(); g.fill();
  } else { // kurta
    body(); const grad = g.createLinearGradient(0, 0, 0, 640);
    grad.addColorStop(0, '#9f1239'); grad.addColorStop(1, '#881337');
    g.fillStyle = grad; g.fill();
    g.strokeStyle = '#fbbf24'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(320, 150); g.lineTo(320, 600); g.stroke();
    g.fillStyle = '#fbbf24';
    for (let y = 200; y < 590; y += 52) { g.beginPath(); g.arc(320, y, 6, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(251,191,36,.55)'; g.lineWidth = 10;
    g.beginPath(); g.moveTo(165, 585); g.lineTo(475, 585); g.stroke();
  }
  // soft shading so it reads as cloth, not a flat sticker
  const shade = g.createLinearGradient(0, 0, 640, 0);
  shade.addColorStop(0, 'rgba(0,0,0,.28)'); shade.addColorStop(.5, 'rgba(255,255,255,.10)'); shade.addColorStop(1, 'rgba(0,0,0,.28)');
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = shade; g.fillRect(0, 0, 640, 640);
  g.globalCompositeOperation = 'source-over';
  return c;
}
garmentCanvas = drawGarment('tee-teal');

// ---------- Uploaded cloth, alpha kept or chroma key background removal ----------
function processUploadedCloth() {
  if (!uploadedCloth) return;
  const maxSide = 800;
  const scale = Math.min(1, maxSide / Math.max(uploadedCloth.naturalWidth, uploadedCloth.naturalHeight));
  const w = Math.round(uploadedCloth.naturalWidth * scale), h = Math.round(uploadedCloth.naturalHeight * scale);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(uploadedCloth, 0, 0, w, h);
  const data = g.getImageData(0, 0, w, h), px = data.data;
  let hasAlpha = false;
  for (let i = 3; i < px.length; i += 16) if (px[i] < 250) { hasAlpha = true; break; }
  if (!hasAlpha) {
    // Key out the corner colour, tolerance and feather from sliders.
    const tol = Number($('keyTol').value), feather = Math.max(1, Number($('keyFeather').value));
    const corners = [0, (w - 1) * 4, (h - 1) * w * 4, ((h - 1) * w + w - 1) * 4];
    const key = [0, 1, 2].map(ch => corners.reduce((s, i) => s + px[i + ch], 0) / 4);
    for (let i = 0; i < px.length; i += 4) {
      const d = Math.hypot(px[i] - key[0], px[i + 1] - key[1], px[i + 2] - key[2]);
      px[i + 3] = d <= tol ? 0 : d >= tol + feather ? 255 : Math.round(255 * (d - tol) / feather);
    }
    g.putImageData(data, 0, 0);
    setStatus('Cloth background keyed out locally. Tune tolerance and feather if edges halo or cloth gets eaten.');
  } else {
    setStatus('Cloth alpha channel kept. Garment ready.');
  }
  garmentCanvas = c;
  redrawPhoto();
}

// ---------- Pose model, lazy load, GPU with CPU fallback ----------
async function loadPose() {
  if (poseTask) return poseTask;
  setStatus('Loading MediaPipe runtime and pose model, 5.8 MB, cached after first load...');
  const mp = await import(MP_BUNDLE);
  const vision = await mp.FilesetResolver.forVisionTasks(MP_WASM);
  const opts = d => ({ baseOptions: { modelAssetPath: POSE_MODEL, delegate: d }, runningMode: 'VIDEO', numPoses: 1, minPoseDetectionConfidence: 0.3, minPosePresenceConfidence: 0.3, minTrackingConfidence: 0.3 });
  try { poseTask = await mp.PoseLandmarker.createFromOptions(vision, opts('GPU')); delegate = 'GPU'; }
  catch (e) { poseTask = await mp.PoseLandmarker.createFromOptions(vision, opts('CPU')); delegate = 'CPU'; }
  $('stDelegate').textContent = delegate;
  setStatus(`Pose model ready on ${delegate} delegate. Step back so shoulders and hips are visible.`);
  return poseTask;
}

// ---------- Torso quad and mesh warp ----------
function torsoQuad(lm, W, H) {
  // MediaPipe pose indices: 11 left shoulder, 12 right shoulder, 23 left hip, 24 right hip.
  const P = i => ({ x: lm[i].x * W, y: lm[i].y * H, v: lm[i].visibility ?? 1 });
  let ls = P(11), rs = P(12), lh = P(23), rh = P(24);
  const conf = (ls.v + rs.v + lh.v + rh.v) / 4;
  // Hips out of frame: estimate from shoulder width and torso proportion.
  if (lh.v < 0.3 || rh.v < 0.3 || lh.y > H * 1.02) {
    const sw = Math.hypot(rs.x - ls.x, rs.y - ls.y);
    lh = { x: ls.x + (rs.x - ls.x) * 0.12, y: ls.y + sw * 1.55, v: lh.v };
    rh = { x: rs.x - (rs.x - ls.x) * 0.12, y: rs.y + sw * 1.55, v: rh.v };
  }
  const pts = { ls, rs, lh, rh };
  if (!smooth) smooth = JSON.parse(JSON.stringify(pts));
  else for (const k of ['ls', 'rs', 'lh', 'rh']) { smooth[k].x += (pts[k].x - smooth[k].x) * 0.55; smooth[k].y += (pts[k].y - smooth[k].y) * 0.55; }
  const s = smooth;
  const shoulderMid = { x: (s.ls.x + s.rs.x) / 2, y: (s.ls.y + s.rs.y) / 2 };
  const hipMid = { x: (s.lh.x + s.rh.x) / 2, y: (s.lh.y + s.rh.y) / 2 };
  const axis = { x: s.rs.x - s.ls.x, y: s.rs.y - s.ls.y };
  const shoulderHalf = Math.hypot(axis.x, axis.y) / 2 || 1;
  const u = { x: axis.x / (shoulderHalf * 2), y: axis.y / (shoulderHalf * 2) };
  const v = { x: hipMid.x - shoulderMid.x, y: hipMid.y - shoulderMid.y };
  const scale = Number($('fitScale').value) / 100;
  const offset = Number($('fitOffset').value) / 100;
  // Grid point: s across 0..1, t down 0..1. Garment wider at shoulders, hem below hips.
  const point = (sx, t) => {
    const cy = shoulderMid.y + v.y * (t * 1.22 - 0.10 + offset);
    const cx = shoulderMid.x + v.x * (t * 1.22 - 0.10 + offset);
    const halfW = shoulderHalf * scale * (1.42 - 0.34 * t);
    const side = (sx - 0.5) * 2;
    return { x: cx + u.x * halfW * side, y: cy + u.y * halfW * side };
  };
  return { point, conf, raw: pts };
}

function warpGarment(point, flip, W) {
  const N = 8, gw = garmentCanvas.width, gh = garmentCanvas.height;
  ctx.save();
  ctx.globalAlpha = Number($('fitOpacity').value) / 100;
  const X = p => flip ? { x: W - p.x, y: p.y } : p;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const s0 = i / N, s1 = (i + 1) / N, t0 = j / N, t1 = (j + 1) / N;
    const dst = [X(point(s0, t0)), X(point(s1, t0)), X(point(s1, t1)), X(point(s0, t1))];
    const src = [{ x: s0 * gw, y: t0 * gh }, { x: s1 * gw, y: t0 * gh }, { x: s1 * gw, y: t1 * gh }, { x: s0 * gw, y: t1 * gh }];
    drawTriangle(src[0], src[1], src[2], dst[0], dst[1], dst[2]);
    drawTriangle(src[0], src[2], src[3], dst[0], dst[2], dst[3]);
  }
  ctx.restore();
}

// Affine warp of one source triangle onto one destination triangle.
function drawTriangle(s0, s1, s2, d0, d1, d2) {
  const u = { x: s0.x - s2.x, y: s0.y - s2.y }, v = { x: s1.x - s2.x, y: s1.y - s2.y };
  const du = { x: d0.x - d2.x, y: d0.y - d2.y }, dv = { x: d1.x - d2.x, y: d1.y - d2.y };
  const det = u.x * v.y - v.x * u.y;
  if (!det) return;
  const a = (du.x * v.y - dv.x * u.y) / det;
  const b = (-du.x * v.x + dv.x * u.x) / det;
  const c = d2.x - a * s2.x - b * s2.y;
  const d = (du.y * v.y - dv.y * u.y) / det;
  const e = (-du.y * v.x + dv.y * u.x) / det;
  const f = d2.y - d * s2.x - e * s2.y;
  // Expand the clip triangle by 1px from its centroid so neighbouring
  // triangles overlap slightly and no hairline seams show between cells.
  const cx = (d0.x + d1.x + d2.x) / 3, cy = (d0.y + d1.y + d2.y) / 3;
  const grow = p => { const dx = p.x - cx, dy = p.y - cy, m = Math.hypot(dx, dy) || 1; return { x: p.x + dx / m, y: p.y + dy / m }; };
  const g0 = grow(d0), g1 = grow(d1), g2 = grow(d2);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(g0.x, g0.y); ctx.lineTo(g1.x, g1.y); ctx.lineTo(g2.x, g2.y); ctx.closePath(); ctx.clip();
  ctx.transform(a, d, b, e, c, f);
  ctx.drawImage(garmentCanvas, 0, 0);
  ctx.restore();
}

function drawFrame(result, W, H, flip) {
  ctx.clearRect(0, 0, W, H);
  const lm = result.landmarks && result.landmarks[0];
  if (!lm) { $('stConf').textContent = 'no pose'; return; }
  lastLandmarks = lm;
  const { point, conf } = torsoQuad(lm, W, H);
  warpGarment(point, flip, W);
  if ($('showPose').checked) {
    ctx.fillStyle = '#5eead4';
    for (const p of lm) {
      if ((p.visibility ?? 1) < 0.5) continue;
      ctx.beginPath(); ctx.arc(flip ? W - p.x * W : p.x * W, p.y * H, Math.max(3, W / 300), 0, 7); ctx.fill();
    }
  }
  $('stConf').textContent = Math.round(conf * 100) + '%';
}

// ---------- Sources: camera, photo ----------
async function startCamera() {
  clearError();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showError('Camera API unavailable.', new Error('Camera needs a modern browser on HTTPS or localhost. Upload your photo instead.'));
    return;
  }
  stopSource();
  setStatus('Requesting camera permission...');
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
  } catch (err) {
    const hints = { NotAllowedError: 'Permission denied. Allow camera access in the address bar, or upload your photo.', NotFoundError: 'No camera found. Upload your photo instead.', NotReadableError: 'Camera is busy in another app or tab.' };
    showError('Camera could not start.', new Error(hints[err.name] || err.message || err.name));
    setStatus('Camera off.');
    return;
  }
  source = 'camera'; smooth = null;
  img.style.display = 'none'; video.style.display = 'block'; $('fitPlaceholder').style.display = 'none';
  video.srcObject = stream; applyMirror();
  await video.play();
  $('fitStop').disabled = false; $('fitSnap').disabled = false;
  try { await loadPose(); startLoop(); }
  catch (err) { showError('Pose model failed to load.', err); }
}

function stopSource() {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = null; lastVideoTime = -1;
  if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
  if (video.srcObject) video.srcObject = null;
  source = null;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}
function stopAll() {
  stopSource();
  video.style.display = 'none'; img.style.display = 'none'; $('fitPlaceholder').style.display = '';
  $('fitStop').disabled = true; $('fitSnap').disabled = true;
  setStatus('Stopped. Camera released.');
}
function applyMirror() { video.classList.toggle('mirror', mirrored()); }

function startLoop() {
  if (rafId) cancelAnimationFrame(rafId);
  const step = ts => {
    rafId = requestAnimationFrame(step);
    if (source !== 'camera' || busy || !poseTask) return;
    if (video.readyState < 2 || video.videoWidth === 0 || video.currentTime === lastVideoTime) return;
    lastVideoTime = video.currentTime;
    if (canvas.width !== video.videoWidth) { canvas.width = video.videoWidth; canvas.height = video.videoHeight; }
    const t0 = performance.now();
    let result;
    try { result = poseTask.detectForVideo(video, performance.now()); }
    catch (err) { cancelAnimationFrame(rafId); rafId = null; showError('Inference failed mid-stream.', err); return; }
    const ms = performance.now() - t0;
    if (stats.lastTs) { const fps = 1000 / Math.max(ts - stats.lastTs, 1); stats.fpsEma = stats.fpsEma ? stats.fpsEma * 0.9 + fps * 0.1 : fps; }
    stats.lastTs = ts; stats.frames += 1;
    drawFrame(result, video.videoWidth, video.videoHeight, mirrored());
    $('stFps').textContent = Math.round(stats.fpsEma);
    $('stMs').textContent = ms.toFixed(0) + ' ms';
    $('stFrames').textContent = stats.frames.toLocaleString();
  };
  rafId = requestAnimationFrame(step);
}

async function handlePhoto(file) {
  if (!file) return;
  clearError(); stopSource(); smooth = null;
  $('fitPlaceholder').style.display = 'none';
  try {
    await loadPose();
    source = 'image';
    video.style.display = 'none'; img.style.display = 'block';
    img.src = URL.createObjectURL(file);
    await img.decode();
    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
    busy = true;
    await poseTask.setOptions({ runningMode: 'IMAGE' });
    const t0 = performance.now();
    const result = poseTask.detect(img);
    const ms = performance.now() - t0;
    await poseTask.setOptions({ runningMode: 'VIDEO' });
    busy = false;
    stats.frames += 1;
    drawFrame(result, img.naturalWidth, img.naturalHeight, false);
    $('stMs').textContent = ms.toFixed(0) + ' ms';
    $('stFps').textContent = '-';
    $('stFrames').textContent = stats.frames.toLocaleString();
    $('fitStop').disabled = false; $('fitSnap').disabled = false;
    setStatus(result.landmarks && result.landmarks[0]
      ? 'Photo fitted. Adjust scale, offset and opacity, or change garment, overlay redraws instantly.'
      : 'No pose found in that photo. Use a front facing photo with shoulders and hips visible.');
  } catch (err) { busy = false; showError('Could not process that photo.', err); }
}

function redrawPhoto() {
  if (source === 'image' && lastLandmarks) {
    smooth = null;
    drawFrame({ landmarks: [lastLandmarks] }, img.naturalWidth, img.naturalHeight, false);
  }
}

function snapshot() {
  const W = canvas.width, H = canvas.height;
  const out = document.createElement('canvas'); out.width = W; out.height = H;
  const o = out.getContext('2d');
  if (mirrored()) { o.translate(W, 0); o.scale(-1, 1); }
  o.drawImage(source === 'image' ? img : video, 0, 0, W, H);
  o.setTransform(1, 0, 0, 1, 0, 0);
  o.drawImage(canvas, 0, 0);
  const a = document.createElement('a');
  a.download = `virtual-tryon-${Date.now()}.png`;
  a.href = out.toDataURL('image/png');
  a.click();
  setStatus('Snapshot saved locally. Nothing was uploaded.');
}

// ---------- Wiring ----------
$('garmentBtns').addEventListener('click', e => {
  const btn = e.target.closest('button[data-garment]');
  if (!btn) return;
  document.querySelectorAll('#garmentBtns button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
  uploadedCloth = null;
  garmentCanvas = drawGarment(btn.dataset.garment);
  setStatus(`Garment changed to ${btn.textContent}.`);
  redrawPhoto();
});
$('clothFile').addEventListener('change', async e => {
  const file = e.target.files[0];
  if (!file) return;
  document.querySelectorAll('#garmentBtns button').forEach(b => b.setAttribute('aria-pressed', 'false'));
  uploadedCloth = new Image();
  uploadedCloth.src = URL.createObjectURL(file);
  try { await uploadedCloth.decode(); processUploadedCloth(); }
  catch (err) { showError('Could not read that cloth image.', err); }
});
$('photoFile').addEventListener('change', e => handlePhoto(e.target.files[0]));
$('fitStart').addEventListener('click', startCamera);
$('fitStop').addEventListener('click', stopAll);
$('fitSnap').addEventListener('click', snapshot);
$('fitRetry').addEventListener('click', async () => {
  clearError(); poseTask = null;
  try { await loadPose(); if (source === 'camera') startLoop(); }
  catch (err) { showError('Pose model failed to load.', err); }
});
for (const [id, label, fmt] of [['fitScale', 'fitScaleVal', v => v + '%'], ['fitOffset', 'fitOffsetVal', v => v], ['fitOpacity', 'fitOpacityVal', v => v + '%'], ['keyTol', 'keyTolVal', v => v], ['keyFeather', 'keyFeatherVal', v => v]]) {
  $(id).addEventListener('input', e => {
    $(label).textContent = fmt(e.target.value);
    if ((id === 'keyTol' || id === 'keyFeather') && uploadedCloth) processUploadedCloth();
    else redrawPhoto();
  });
}
$('fitMirror').addEventListener('change', applyMirror);
$('showPose').addEventListener('change', redrawPhoto);
window.addEventListener('pagehide', stopSource);
if (!window.isSecureContext) setStatus('Note: camera needs HTTPS or localhost. Upload your photo to try on here.');

// Exported for the Node logic harness, unused in the browser.
export { torsoQuad, drawGarment };
