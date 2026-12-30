// Realtime Vision Studio, Personal Lab demo by Manav Shrivastava.
// Real in-browser computer vision. MediaPipe Tasks Vision models run on-device
// (WebAssembly plus GPU delegate, CPU fallback). Camera frames, uploaded images
// and uploaded videos never leave the browser. No simulation, no fake detections:
// if a model fails to load, the exact error is shown and nothing is drawn.

const $ = id => document.getElementById(id);
const video = $('visVideo'), img = $('visImg'), canvas = $('visCanvas'), ctx = canvas.getContext('2d');
const statusEl = $('visStatus'), outEl = $('visOut'), labelsEl = $('visLabels'), sessionEl = $('visSession');

const MP_VERSION = '0.10.14';
const MP_BUNDLE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VERSION}/vision_bundle.mjs`;
const MP_WASM = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VERSION}/wasm`;

const MODES = {
  objects: {
    label: 'Object detection', task: 'ObjectDetector', sizeMb: '7.3 MB',
    model: 'https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite',
    options: { scoreThreshold: 0.1, maxResults: 20 }
  },
  face: {
    label: 'Face detection', task: 'FaceDetector', sizeMb: '0.2 MB',
    model: 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite',
    options: { minDetectionConfidence: 0.1 }
  },
  hand: {
    label: 'Hand tracking', task: 'HandLandmarker', sizeMb: '7.8 MB',
    model: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
    options: { numHands: 2, minHandDetectionConfidence: 0.3, minHandPresenceConfidence: 0.3, minTrackingConfidence: 0.3 }
  },
  pose: {
    label: 'Pose tracking', task: 'PoseLandmarker', sizeMb: '5.8 MB',
    model: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
    options: { numPoses: 1, minPoseDetectionConfidence: 0.3, minPosePresenceConfidence: 0.3, minTrackingConfidence: 0.3 }
  }
};

// Hand landmark connections (21 points) and pose connections (33 points), MediaPipe topology.
const HAND_LINKS = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
const POSE_LINKS = [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28],[27,29],[29,31],[28,30],[30,32],[15,17],[16,18],[0,1],[1,2],[2,3],[3,7],[0,4],[4,5],[5,6],[6,8],[9,10]];

let mp = null;              // MediaPipe module namespace, loaded lazily
let visionFileset = null;   // WASM fileset
const tasks = {};           // mode -> { instance, delegate }
let stream = null;          // camera MediaStream
let source = null;          // 'camera' | 'video' | 'image' | null
let rafId = null;
let lastVideoTime = -1;
let busy = false;           // a model load or image inference is in flight
const stats = { frames: 0, inferMsTotal: 0, fpsEma: 0, lastTs: 0, seen: new Map(), gestures: new Map(), startedAt: null };

const mode = () => $('visMode').value;
const threshold = () => Number($('visThresh').value) / 100;
const mirrored = () => $('visMirror').checked && source === 'camera';

function setStatus(text) { statusEl.textContent = text; }
function showError(title, err) {
  const msg = err && err.message ? err.message : String(err);
  outEl.innerHTML = `<div class="nudge"><b>${title}</b><br>${msg}<br><span class="note">No detections are faked. Check your network connection, then retry. Model and runtime files load from jsDelivr and Google storage.</span></div>`;
  $('visRetry').style.display = '';
}
function clearError() { outEl.innerHTML = ''; $('visRetry').style.display = 'none'; }

// ---------- Model loading, lazy per mode, GPU delegate with CPU fallback ----------
async function loadTask(m) {
  if (tasks[m]) return tasks[m];
  const cfg = MODES[m];
  if (!mp) {
    setStatus('Loading MediaPipe Tasks Vision runtime from CDN...');
    mp = await import(MP_BUNDLE);
    visionFileset = await mp.FilesetResolver.forVisionTasks(MP_WASM);
  }
  setStatus(`Downloading ${cfg.label} model (${cfg.sizeMb}, cached after first load)...`);
  const TaskClass = mp[cfg.task];
  let instance = null, delegate = 'GPU';
  try {
    instance = await TaskClass.createFromOptions(visionFileset, {
      baseOptions: { modelAssetPath: cfg.model, delegate: 'GPU' },
      runningMode: 'VIDEO', ...cfg.options
    });
  } catch (gpuErr) {
    delegate = 'CPU';
    setStatus('GPU delegate unavailable, falling back to CPU...');
    instance = await TaskClass.createFromOptions(visionFileset, {
      baseOptions: { modelAssetPath: cfg.model, delegate: 'CPU' },
      runningMode: 'VIDEO', ...cfg.options
    });
  }
  tasks[m] = { instance, delegate };
  $('stDelegate').textContent = delegate;
  setStatus(`${cfg.label} model ready on ${delegate} delegate. Inference is running locally.`);
  return tasks[m];
}

// ---------- Camera ----------
async function listCameras() {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const cams = devices.filter(d => d.kind === 'videoinput');
    const sel = $('visDevice');
    const current = sel.value;
    sel.innerHTML = '<option value="">Default camera</option>' +
      cams.map((c, i) => `<option value="${c.deviceId}">${c.label || 'Camera ' + (i + 1)}</option>`).join('');
    if (current) sel.value = current;
  } catch (e) { /* device labels need permission, selector stays default */ }
}

async function startCamera() {
  clearError();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showError('Camera API unavailable.', new Error('This browser does not expose getUserMedia. Camera needs a modern browser on HTTPS or localhost. Upload an image or video instead.'));
    return;
  }
  stopSource();
  const deviceId = $('visDevice').value;
  const constraints = { video: { width: { ideal: 1280 }, height: { ideal: 720 }, ...(deviceId ? { deviceId: { exact: deviceId } } : {}) }, audio: false };
  setStatus('Requesting camera permission...');
  try {
    stream = await navigator.mediaDevices.getUserMedia(constraints);
  } catch (err) {
    const hints = {
      NotAllowedError: 'Permission denied. Allow camera access in the browser address bar, then click Start Camera again. Or upload an image or video below.',
      NotFoundError: 'No camera found on this device. Upload an image or video below, the same models will run on it.',
      NotReadableError: 'Camera is busy in another app or tab. Close it there, then try again.',
      OverconstrainedError: 'Selected camera cannot meet the requested settings. Pick the default camera and retry.'
    };
    showError('Camera could not start.', new Error((hints[err.name] || err.message || err.name)));
    setStatus('Camera off.');
    return;
  }
  source = 'camera';
  img.style.display = 'none';
  video.style.display = 'block';
  $('visPlaceholder').style.display = 'none';
  video.srcObject = stream;
  applyMirror();
  await video.play();
  listCameras();
  $('visStop').disabled = false;
  $('visSnap').disabled = false;
  stats.startedAt = stats.startedAt || Date.now();
  try {
    await loadTask(mode());
    startLoop();
  } catch (err) {
    showError('Model failed to load.', err);
    setStatus('Camera on, model not loaded. Retry the model load.');
  }
}

function stopSource() {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = null; lastVideoTime = -1;
  if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
  if (video.srcObject) video.srcObject = null;
  if (video.src && video.src.startsWith('blob:')) { URL.revokeObjectURL(video.src); video.removeAttribute('src'); }
  source = null;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function stopAll() {
  stopSource();
  video.style.display = 'none';
  img.style.display = 'none';
  $('visPlaceholder').style.display = '';
  $('visStop').disabled = true;
  $('visSnap').disabled = true;
  setStatus('Stopped. Camera released. Session summary below keeps your counts.');
  renderLabels([]);
}

function applyMirror() {
  video.classList.toggle('mirror', mirrored());
}

// ---------- Uploaded image or video, same models ----------
async function handleFile(file) {
  if (!file) return;
  clearError();
  stopSource();
  $('visPlaceholder').style.display = 'none';
  stats.startedAt = stats.startedAt || Date.now();
  const url = URL.createObjectURL(file);
  try {
    const task = await loadTask(mode());
    if (file.type.startsWith('image/')) {
      source = 'image';
      video.style.display = 'none';
      img.style.display = 'block';
      img.src = url;
      await img.decode();
      sizeCanvas(img.naturalWidth, img.naturalHeight);
      await runImageInference(task);
      $('visSnap').disabled = false;
      $('visStop').disabled = false;
    } else if (file.type.startsWith('video/')) {
      source = 'video';
      img.style.display = 'none';
      video.style.display = 'block';
      video.classList.remove('mirror');
      video.src = url; video.loop = true; video.muted = true;
      await video.play();
      $('visStop').disabled = false;
      $('visSnap').disabled = false;
      setStatus('Running live inference on your uploaded video, processed locally.');
      startLoop();
    } else {
      showError('Unsupported file.', new Error('Please choose an image or a video file.'));
    }
  } catch (err) {
    showError('Could not process that file.', err);
  }
}

async function runImageInference(task) {
  busy = true;
  try {
    await task.instance.setOptions({ runningMode: 'IMAGE' });
    const t0 = performance.now();
    let result;
    if (mode() === 'objects' || mode() === 'face') result = task.instance.detect(img);
    else result = task.instance.detect(img);
    const ms = performance.now() - t0;
    stats.frames += 1; stats.inferMsTotal += ms;
    drawResult(result, img.naturalWidth, img.naturalHeight, false);
    updateStats(ms, result);
    setStatus(`Image processed in ${ms.toFixed(0)} ms on ${task.delegate} delegate. Switch mode to re-run another model on this image.`);
  } finally {
    try { await task.instance.setOptions({ runningMode: 'VIDEO' }); } catch (e) { /* keep VIDEO default */ }
    busy = false;
  }
}

// ---------- Inference loop for camera and uploaded video ----------
function startLoop() {
  if (rafId) cancelAnimationFrame(rafId);
  const step = async ts => {
    rafId = requestAnimationFrame(step);
    if (!source || source === 'image' || busy) return;
    if (video.readyState < 2 || video.videoWidth === 0) return;
    if (video.currentTime === lastVideoTime) return;
    lastVideoTime = video.currentTime;
    const task = tasks[mode()];
    if (!task) return;
    sizeCanvas(video.videoWidth, video.videoHeight);
    const t0 = performance.now();
    let result;
    try {
      result = task.instance.detectForVideo(video, performance.now());
    } catch (err) {
      cancelAnimationFrame(rafId); rafId = null;
      showError('Inference failed mid-stream.', err);
      return;
    }
    const ms = performance.now() - t0;
    if (stats.lastTs) {
      const fps = 1000 / Math.max(ts - stats.lastTs, 1);
      stats.fpsEma = stats.fpsEma ? stats.fpsEma * 0.9 + fps * 0.1 : fps;
    }
    stats.lastTs = ts;
    stats.frames += 1; stats.inferMsTotal += ms;
    drawResult(result, video.videoWidth, video.videoHeight, mirrored());
    updateStats(ms, result);
  };
  rafId = requestAnimationFrame(step);
}

function sizeCanvas(w, h) {
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
}

// ---------- Drawing, real model output only ----------
function drawResult(result, W, H, flip) {
  ctx.clearRect(0, 0, W, H);
  const X = x => flip ? W - x : x;
  const labels = [];
  const th = threshold();
  ctx.lineWidth = Math.max(2, W / 420);
  ctx.font = `bold ${Math.max(14, W / 52)}px system-ui`;

  if (mode() === 'objects' || mode() === 'face') {
    for (const det of result.detections || []) {
      const cat = (det.categories || [])[0] || {};
      const score = cat.score || 0;
      if (score < th) continue;
      const name = mode() === 'face' ? 'face' : (cat.categoryName || 'object');
      const bb = det.boundingBox;
      const x = flip ? W - bb.originX - bb.width : bb.originX;
      ctx.strokeStyle = '#5eead4';
      ctx.strokeRect(x, bb.originY, bb.width, bb.height);
      const text = `${name} ${Math.round(score * 100)}%`;
      const tw = ctx.measureText(text).width + 12;
      ctx.fillStyle = 'rgba(4,32,26,.88)';
      ctx.fillRect(x, Math.max(0, bb.originY - 26), tw, 24);
      ctx.fillStyle = '#5eead4';
      ctx.fillText(text, x + 6, Math.max(17, bb.originY - 8));
      for (const kp of det.keypoints || []) {
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath(); ctx.arc(X(kp.x * W), kp.y * H, Math.max(3, W / 260), 0, 7); ctx.fill();
      }
      labels.push({ name, score });
      bumpSeen(name);
    }
  } else if (mode() === 'hand') {
    (result.landmarks || []).forEach((hand, hi) => {
      const handed = result.handedness && result.handedness[hi] && result.handedness[hi][0];
      const score = handed ? handed.score : 1;
      if (score < th) return;
      drawSkeleton(hand, HAND_LINKS, W, H, X, '#fbbf24');
      const gesture = classifyGesture(hand);
      const name = `${handed ? handed.categoryName : 'Hand'} hand, ${gesture}`;
      labels.push({ name, score });
      bumpSeen('hand');
      stats.gestures.set(gesture, (stats.gestures.get(gesture) || 0) + 1);
      const wrist = hand[0];
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(gesture, X(wrist.x * W) - 30, wrist.y * H + 30);
    });
  } else if (mode() === 'pose') {
    for (const pose of result.landmarks || []) {
      drawSkeleton(pose, POSE_LINKS, W, H, X, '#818cf8', 0.5);
      labels.push({ name: 'person pose, 33 landmarks', score: 1 });
      bumpSeen('person pose');
    }
  }
  renderLabels(labels);
  $('stCount').textContent = labels.length;
}

function drawSkeleton(points, links, W, H, X, color, minVis = 0) {
  ctx.strokeStyle = color;
  for (const [a, b] of links) {
    const pa = points[a], pb = points[b];
    if (!pa || !pb) continue;
    if ((pa.visibility ?? 1) < minVis || (pb.visibility ?? 1) < minVis) continue;
    ctx.beginPath(); ctx.moveTo(X(pa.x * W), pa.y * H); ctx.lineTo(X(pb.x * W), pb.y * H); ctx.stroke();
  }
  ctx.fillStyle = '#5eead4';
  for (const p of points) {
    if ((p.visibility ?? 1) < minVis) continue;
    ctx.beginPath(); ctx.arc(X(p.x * W), p.y * H, Math.max(3, W / 300), 0, 7); ctx.fill();
  }
}

// Gesture from landmark geometry only. A finger counts as extended when its tip
// is clearly farther from the wrist than its middle joint.
function classifyGesture(hand) {
  const dist = (a, b) => Math.hypot(hand[a].x - hand[b].x, hand[a].y - hand[b].y);
  const extended = [[8, 6], [12, 10], [16, 14], [20, 18]].map(([tip, pip]) => dist(tip, 0) > dist(pip, 0) * 1.08);
  const thumbOut = dist(4, 17) > dist(3, 17) * 1.15;
  const count = extended.filter(Boolean).length;
  if (count === 0 && thumbOut && hand[4].y < hand[0].y - 0.08) return 'thumbs up';
  if (count === 0) return 'fist';
  if (count >= 4) return 'open palm';
  if (extended[0] && count === 1) return 'pointing';
  if (extended[0] && extended[1] && count === 2) return 'peace';
  if (extended[0] && extended[3] && count === 2) return 'rock on';
  return `${count} fingers up`;
}

// ---------- Stats, labels, session summary ----------
function bumpSeen(name) { stats.seen.set(name, (stats.seen.get(name) || 0) + 1); }

let lastDomUpdate = 0;
function updateStats(ms, result) {
  const now = performance.now();
  if (now - lastDomUpdate < 200) return;
  lastDomUpdate = now;
  $('stFps').textContent = source === 'image' ? '-' : Math.round(stats.fpsEma);
  $('stMs').textContent = `${ms.toFixed(0)} ms`;
  $('stFrames').textContent = stats.frames.toLocaleString();
  const seen = [...stats.seen.entries()].sort((a, b) => b[1] - a[1])
    .map(([k, v]) => `<span class="chip"><b>${k}</b> seen in ${v.toLocaleString()} frames</span>`).join('');
  const gestures = [...stats.gestures.entries()].sort((a, b) => b[1] - a[1])
    .map(([k, v]) => `<span class="chip"><b>${k}</b> ${v.toLocaleString()} frames</span>`).join('');
  const avg = stats.frames ? (stats.inferMsTotal / stats.frames).toFixed(1) : '0';
  sessionEl.innerHTML = `<p class="note">${stats.frames.toLocaleString()} frames processed, average inference ${avg} ms per frame, all on this device.</p>` +
    (seen ? `<div class="chips">${seen}</div>` : '') + (gestures ? `<div class="chips">${gestures}</div>` : '');
}

function renderLabels(labels) {
  if (!labels.length) {
    labelsEl.innerHTML = '<span class="note">Nothing above the confidence threshold right now. Move closer, add light, or lower the threshold.</span>';
    return;
  }
  const grouped = new Map();
  for (const l of labels) {
    const g = grouped.get(l.name) || { count: 0, best: 0 };
    g.count += 1; g.best = Math.max(g.best, l.score);
    grouped.set(l.name, g);
  }
  labelsEl.innerHTML = [...grouped.entries()]
    .map(([name, g]) => `<span class="chip"><b>${name}</b>${g.count > 1 ? ' x' + g.count : ''} · ${Math.round(g.best * 100)}%</span>`).join('');
}

// ---------- Snapshot, frame plus overlay composited locally ----------
function snapshot() {
  const W = canvas.width, H = canvas.height;
  const out = document.createElement('canvas'); out.width = W; out.height = H;
  const octx = out.getContext('2d');
  const srcEl = source === 'image' ? img : video;
  if (mirrored()) { octx.translate(W, 0); octx.scale(-1, 1); }
  octx.drawImage(srcEl, 0, 0, W, H);
  octx.setTransform(1, 0, 0, 1, 0, 0);
  octx.drawImage(canvas, 0, 0);
  const a = document.createElement('a');
  a.download = `vision-studio-${mode()}-${Date.now()}.png`;
  a.href = out.toDataURL('image/png');
  a.click();
  setStatus('Snapshot saved to your downloads. It was created locally, nothing was uploaded.');
}

// ---------- Wiring ----------
$('visStart').addEventListener('click', startCamera);
$('visStop').addEventListener('click', stopAll);
$('visSnap').addEventListener('click', snapshot);
$('visRetry').addEventListener('click', async () => {
  clearError();
  delete tasks[mode()];
  try {
    await loadTask(mode());
    if (source === 'camera' || source === 'video') startLoop();
    if (source === 'image') await runImageInference(tasks[mode()]);
  } catch (err) { showError('Model failed to load.', err); }
});
$('visFile').addEventListener('change', e => handleFile(e.target.files[0]));
$('visThresh').addEventListener('input', e => { $('visThreshVal').textContent = e.target.value + '%'; });
$('visMirror').addEventListener('change', applyMirror);
$('visDevice').addEventListener('change', () => { if (source === 'camera') startCamera(); });
$('visMode').addEventListener('change', async () => {
  clearError();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  renderLabels([]);
  if (!source) { setStatus(`${MODES[mode()].label} selected. Start the camera or upload an image or video. The model downloads on first use.`); return; }
  try {
    const task = await loadTask(mode());
    $('stDelegate').textContent = task.delegate;
    if (source === 'image') await runImageInference(task);
    else setStatus(`${MODES[mode()].label} running live on ${task.delegate} delegate.`);
  } catch (err) {
    showError('Model failed to load.', err);
  }
});
window.addEventListener('pagehide', stopSource);
if (!window.isSecureContext) {
  setStatus('Note: camera needs HTTPS or localhost. On this page you can still upload an image or video and run the same models.');
}

// Exported for the Node logic harness, unused in the browser.
export { classifyGesture, MODES };
