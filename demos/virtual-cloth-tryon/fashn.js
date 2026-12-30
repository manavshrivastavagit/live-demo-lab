// Real FASHN VTON v1.5 integration via the official Hugging Face Space Gradio API.
// Space: https://huggingface.co/spaces/fashn-ai/fashn-vton-1.5 (Apache-2.0)
// Flow: upload files to /gradio_api/upload, POST /gradio_api/call/try_on,
// then stream GET /gradio_api/call/try_on/{event_id} (SSE) until complete.
const SPACE = "https://fashn-ai-fashn-vton-1-5.hf.space";
const SAMPLE_PERSON = "https://huggingface.co/spaces/fashn-ai/fashn-vton-1.5/resolve/main/assets/examples/person1.png";
const SAMPLE_GARMENT = "https://huggingface.co/spaces/fashn-ai/fashn-vton-1.5/resolve/main/assets/examples/garment1.jpeg";
const $ = id => document.getElementById(id);
let personBlob = null, garmentBlob = null, personName = "person.png", garmentName = "garment.jpg";
let personPreviewUrl = SAMPLE_PERSON, resultUrl = null, running = false;

function setStatus(msg) { $("fashnStatus").textContent = msg; }
function preview(which, url) { const el = $(which); el.src = url; el.style.display = "block"; }

async function fetchBlob(url, name) {
  const r = await fetch(url);
  if (!r.ok) throw new Error("Sample download failed, HTTP " + r.status);
  return { blob: await r.blob(), name };
}

$("fashnPersonFile").addEventListener("change", e => {
  const f = e.target.files[0]; if (!f) return;
  personBlob = f; personName = f.name;
  personPreviewUrl = URL.createObjectURL(f); preview("fashnPersonImg", personPreviewUrl);
  setStatus("Person photo ready: " + f.name);
});
$("fashnGarmentFile").addEventListener("change", e => {
  const f = e.target.files[0]; if (!f) return;
  garmentBlob = f; garmentName = f.name;
  preview("fashnGarmentImg", URL.createObjectURL(f));
  setStatus("Garment photo ready: " + f.name);
});
$("fashnSamplePerson").addEventListener("click", async () => {
  try { setStatus("Loading sample person from the official Space assets..."); const s = await fetchBlob(SAMPLE_PERSON, "person1.png"); personBlob = s.blob; personName = s.name; personPreviewUrl = SAMPLE_PERSON; preview("fashnPersonImg", SAMPLE_PERSON); setStatus("Sample person ready."); }
  catch (err) { setStatus("Error: " + err.message); }
});
$("fashnSampleGarment").addEventListener("click", async () => {
  try { setStatus("Loading sample garment from the official Space assets..."); const s = await fetchBlob(SAMPLE_GARMENT, "garment1.jpeg"); garmentBlob = s.blob; garmentName = s.name; preview("fashnGarmentImg", SAMPLE_GARMENT); setStatus("Sample garment ready."); }
  catch (err) { setStatus("Error: " + err.message); }
});
$("fashnWebcamSnap").addEventListener("click", () => {
  const video = $("fitVideo"), img = $("fitImg");
  const src = (video && video.style.display !== "none" && video.videoWidth) ? video
    : (img && img.style.display !== "none" && img.naturalWidth) ? img : null;
  if (!src) { setStatus("Start the camera above first, or upload a photo, then capture."); return; }
  const w = src.videoWidth || src.naturalWidth, h = src.videoHeight || src.naturalHeight;
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  c.getContext("2d").drawImage(src, 0, 0, w, h);
  c.toBlob(b => {
    if (!b) { setStatus("Snapshot failed in this browser."); return; }
    personBlob = b; personName = "webcam-person.png";
    personPreviewUrl = URL.createObjectURL(b); preview("fashnPersonImg", personPreviewUrl);
    setStatus("Webcam snapshot captured as person image. Nothing sent yet, generation starts only when you click Generate.");
  }, "image/png");
});

async function upload(blob, name) {
  const form = new FormData();
  form.append("files", blob, name);
  const r = await fetch(SPACE + "/gradio_api/upload", { method: "POST", body: form });
  if (!r.ok) throw new Error("Upload failed, HTTP " + r.status + ": " + (await r.text()).slice(0, 300));
  const paths = await r.json();
  if (!paths || !paths[0]) throw new Error("Upload returned no file path.");
  return paths[0];
}

async function generate() {
  if (running) return;
  if (!$("fashnConsent").checked) { setStatus("Please tick the consent box first. Generation sends both images to the Hugging Face Space GPU."); return; }
  running = true; $("fashnGenerate").disabled = true;
  const t0 = performance.now();
  try {
    if (!personBlob) { setStatus("Loading sample person..."); const s = await fetchBlob(SAMPLE_PERSON, "person1.png"); personBlob = s.blob; personName = s.name; preview("fashnPersonImg", SAMPLE_PERSON); }
    if (!garmentBlob) { setStatus("Loading sample garment..."); const s = await fetchBlob(SAMPLE_GARMENT, "garment1.jpeg"); garmentBlob = s.blob; garmentName = s.name; preview("fashnGarmentImg", SAMPLE_GARMENT); }
    setStatus("Uploading person and garment images to the official FASHN Space...");
    const [pPath, gPath] = await Promise.all([upload(personBlob, personName), upload(garmentBlob, garmentName)]);
    const fd = (path, name) => ({ path, orig_name: name, meta: { _type: "gradio.FileData" } });
    const payload = { data: [
      fd(pPath, personName), fd(gPath, garmentName),
      $("fashnCategory").value, $("fashnPhotoType").value,
      Number($("fashnSteps").value), Number($("fashnGuidance").value),
      Number($("fashnSeed").value), $("fashnSegFree").checked
    ]};
    setStatus("Joining the Space GPU queue...");
    const joinRes = await fetch(SPACE + "/gradio_api/call/try_on", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
    });
    if (!joinRes.ok) throw new Error("Queue join failed, HTTP " + joinRes.status + ": " + (await joinRes.text()).slice(0, 400));
    const { event_id } = await joinRes.json();
    setStatus("Queued on ZeroGPU. Generating with FASHN VTON v1.5, this usually takes 10 to 60 seconds...");
    const stream = await fetch(SPACE + "/gradio_api/call/try_on/" + event_id);
    if (!stream.ok || !stream.body) throw new Error("Result stream failed, HTTP " + stream.status);
    const reader = stream.body.getReader(), decoder = new TextDecoder();
    let buf = "", event = "", result = null, errorMsg = null;
    const deadline = Date.now() + 300000;
    while (true) {
      if (Date.now() > deadline) throw new Error("Timed out after 5 minutes waiting in queue. The free Space quota may be busy, try again later.");
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const lines = buf.split("\n"); buf = lines.pop();
      for (const line of lines) {
        const s = line.trim();
        if (s.startsWith("event:")) event = s.slice(6).trim();
        else if (s.startsWith("data:")) {
          const raw = s.slice(5).trim();
          if (event === "complete") { try { result = JSON.parse(raw); } catch (e) { /* keep waiting */ } }
          else if (event === "error") { errorMsg = raw && raw !== "null" ? raw : "The Space returned an error. Common causes: free GPU quota exhausted, image format, or person not clearly visible. Try the sample pair, or retry in a few minutes."; }
          else if (event === "heartbeat" || event === "generating") {
            setStatus("Generating on the Space GPU... " + Math.round((performance.now() - t0) / 1000) + "s elapsed");
          }
        }
      }
      if (result || errorMsg) break;
    }
    if (errorMsg) throw new Error(errorMsg);
    if (!result || !result[0]) throw new Error("No result image returned by the Space.");
    const out = result[0];
    resultUrl = out.url || (SPACE + "/gradio_api/file=" + out.path);
    const secs = ((performance.now() - t0) / 1000).toFixed(1);
    $("fashnBefore").src = personPreviewUrl;
    $("fashnAfter").src = resultUrl;
    $("fashnResultWrap").style.display = "block";
    $("fashnDownload").href = resultUrl;
    $("fashnTime").textContent = secs + " s";
    setStatus("Done in " + secs + " seconds. Real FASHN VTON v1.5 diffusion result below, drag the slider to compare before and after.");
  } catch (err) {
    setStatus("Error: " + err.message + " You can retry, the realtime overlay above keeps working on-device either way.");
  } finally {
    running = false; $("fashnGenerate").disabled = false;
  }
}
$("fashnGenerate").addEventListener("click", generate);
$("fashnCompare").addEventListener("input", e => {
  $("fashnAfterWrap").style.clipPath = "inset(0 " + (100 - Number(e.target.value)) + "% 0 0)";
});
preview("fashnPersonImg", SAMPLE_PERSON);
preview("fashnGarmentImg", SAMPLE_GARMENT);
