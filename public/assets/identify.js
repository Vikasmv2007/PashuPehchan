const photo = document.querySelector("#photo");
const breed = document.querySelector("#breed");
const status = document.querySelector("#prediction");
const initialText = status.textContent;
let engine;
let revision = 0;

async function loadEngine() {
  const ort = await import("./inference/ort.wasm.min.mjs");
  const base = new URL("./inference/", import.meta.url).href;
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmPaths = base;
  const [session, labels] = await Promise.all([
    ort.InferenceSession.create(base + "breeds.onnx", {
      executionProviders: ["wasm"],
    }),
    fetch(base + "labels.json").then((response) => {
      if (!response.ok) throw Error("Label download failed");
      return response.json();
    }),
  ]);
  return { ort, session, labels };
}

async function pixels(file, fullFrame = false) {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 224;
    const ctx = canvas.getContext("2d");
    const side = (Math.min(bitmap.width, bitmap.height) * 224) / 256;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      bitmap,
      fullFrame ? 0 : (bitmap.width - side) / 2,
      fullFrame ? 0 : (bitmap.height - side) / 2,
      fullFrame ? bitmap.width : side,
      fullFrame ? bitmap.height : side,
      0,
      0,
      224,
      224,
    );
    return ctx.getImageData(0, 0, 224, 224).data;
  } finally {
    bitmap.close();
  }
}

async function infer(rgba, ort, session, labels) {
  const area = 224 * 224;
  const input = new Float32Array(3 * area);
  for (let channel = 0; channel < 3; channel++)
    for (let i = 0; i < area; i++)
      input[channel * area + i] =
        (rgba[i * 4 + channel] / 255 - labels.mean[channel]) /
        labels.std[channel];
  const outputs = await session.run({
    [session.inputNames[0]]: new ort.Tensor("float32", input, [1, 3, 224, 224]),
  });
  return Array.from(outputs[session.outputNames[0]].data);
}

breed.addEventListener("change", () => {
  delete breed.dataset.score;
  delete breed.dataset.animalType;
  revision++;
  status.textContent = "Breed selected manually.";
});
photo.form.addEventListener("reset", () => {
  delete breed.dataset.score;
  delete breed.dataset.animalType;
  revision++;
  status.textContent = initialText;
});
photo.addEventListener("change", async () => {
  delete breed.dataset.score;
  delete breed.dataset.animalType;
  const current = ++revision;
  const file = photo.files[0];
  breed.value = "Unknown breed";
  status.textContent = initialText;
  if (!file) return;
  if (
    file.size > 5000000 ||
    !["image/jpeg", "image/png", "image/webp"].includes(file.type)
  ) {
    status.textContent = "Choose a JPEG, PNG or WebP photo under 5 MB.";
    return;
  }
  try {
    status.textContent = "Preparing the photo and loading the breed model…";
    const rgba = await pixels(file);
    if (current !== revision) return;
    engine ??= loadEngine().catch((error) => {
      engine = null;
      throw error;
    });
    const { ort, session, labels } = await engine;
    if (current !== revision) return;
    status.textContent = "Identifying the breed…";
    const logits = await infer(rgba, ort, session, labels);
    if (current !== revision) return;
    if (labels.classes[logits.indexOf(Math.max(...logits))] === "gir") {
      const fullFrame = await pixels(file, true);
      if (current !== revision) return;
      const second = await infer(fullFrame, ort, session, labels);
      if (current !== revision) return;
      for (let i = 0; i < logits.length; i++)
        logits[i] = (logits[i] + second[i]) / 2;
    }
    const max = Math.max(...logits);
    const sum = logits.reduce(
      (total, value) => total + Math.exp(value - max),
      0,
    );
    const score = 1 / sum;
    const key = labels.classes[logits.indexOf(max)];
    const name = labels.names[key];
    if (
      score < (labels.suggestion_thresholds?.[key] ?? labels.unsure_threshold)
    ) {
      status.textContent =
        "Unsure. Closest match: " +
        name +
        ". Try a clearer side view or choose a breed manually.";
      return;
    }
    const selection = key === "jafarabadi" ? "Jaffarabadi" : name;
    if (![...breed.options].some((option) => option.value === selection))
      breed.add(new Option(selection, selection));
    breed.value = selection;
    breed.dataset.score = String(score);
    breed.dataset.animalType =
      labels.types[key] === "cow" ? "cattle" : "buffalo";
    status.textContent =
      "Suggested breed: " +
      name +
      " (" +
      labels.types[key] +
      "). Model score: " +
      Math.round(score * 100) +
      "%. Confirm before saving; other breeds and unrelated images can produce misleading matches.";
  } catch (error) {
    if (current === revision)
      status.textContent =
        "Identification unavailable. Try the photo again or choose a breed manually.";
    console.warn("Breed identification failed", error);
  }
});
