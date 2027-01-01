"use strict";
const byId = (id) => document.getElementById(id);
const storageKey = "pashupehchan.observations.v1";
let breeds = [];
function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

function showBreeds() {
  const query = byId("query").value.trim().toLowerCase();
  const group = byId("group").value;
  const matches = breeds.filter(
    (breed) =>
      (!group || breed.type === group) &&
      [breed.name, breed.region, breed.traits]
        .join(" ")
        .toLowerCase()
        .includes(query),
  );
  byId("count").textContent = matches.length
    ? matches.length + " breed profiles"
    : "No matching breeds. Try another region or clear the filters.";
  byId("profiles").replaceChildren(
    ...matches.map((breed) => {
      const card = element("article", "");
      const details = element("details", "");
      details.append(
        element("summary", "Visible traits"),
        element("p", breed.traits),
      );
      const reference = element("details", "");
      reference.append(
        element("summary", "Milk yield, care and value"),
        element("p", "Typical milk yield: " + breed.milk),
        element("p", breed.care),
        element(
          "p",
          "Indicative value from the project dataset: " + breed.value,
        ),
      );
      card.append(
        element("p", breed.type, "eyebrow"),
        element("h3", breed.name),
        element("p", breed.region),
        details,
        reference,
      );
      return card;
    }),
  );
}

function readEntries() {
  return JSON.parse(localStorage.getItem(storageKey) || "[]");
}

function showEntries() {
  const records = readEntries();
  const container = byId("entries");
  container.replaceChildren();
  if (!records.length)
    container.append(
      element("p", "Your first saved observation will appear here."),
    );
  const query = byId("record-query").value.trim().toLowerCase();
  const matches = records.filter((r) =>
    [r.breed, r.location, r.notes].join(" ").toLowerCase().includes(query),
  );
  const animalGroup = (r) =>
    r.animalType || breeds.find((b) => b.name === r.breed)?.type;
  const scores = records.map((r) => r.modelScore).filter(Number.isFinite);
  byId("record-summary").textContent = [
    records.length + " total",
    records.filter((r) => animalGroup(r) === "cattle").length + " cattle",
    records.filter((r) => animalGroup(r) === "buffalo").length + " buffalo",
    ...(scores.length
      ? [
          "Average saved model score: " +
            Math.round(
              (100 * scores.reduce((a, b) => a + b, 0)) / scores.length,
            ) +
            "%",
        ]
      : []),
  ].join(" · ");
  if (records.length && !matches.length)
    container.append(element("p", "No matching observations."));
  for (const record of matches) {
    const card = element("article", "");
    card.append(
      element("p", new Date(record.date).toLocaleDateString(), "meta"),
      element("h3", record.breed),
    );
    if (record.location) card.append(element("p", record.location, "meta"));
    if (record.age != null)
      card.append(element("p", "Age: " + record.age + " years"));
    if (Number.isFinite(record.modelScore))
      card.append(
        element(
          "p",
          "Model score: " + Math.round(record.modelScore * 100) + "%",
        ),
      );
    card.append(element("p", record.notes));
    if (record.photo) {
      const image = new Image();
      image.className = "entry-photo";
      image.src = record.photo;
      image.alt = "Photo saved with this observation";
      card.append(image);
    }
    const remove = element("button", "Delete observation");
    remove.onclick = () => {
      if (!confirm("Delete this observation and its photo?")) return;
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify(readEntries().filter((item) => item.id !== record.id)),
        );
        showEntries();
      } catch {
        byId("message").textContent = "Could not delete the observation.";
      }
    };
    card.append(remove);
    container.append(card);
  }
}

async function preview(file) {
  if (!file) return "";
  if (
    file.size > 5000000 ||
    !["image/jpeg", "image/png", "image/webp"].includes(file.type)
  )
    throw Error("Choose a JPEG, PNG or WebP photo under 5 MB.");
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw Error("This photo could not be opened.");
  }
  const scale = Math.min(1, 640 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.75);
}

byId("entry").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = event.submitter;
  button.disabled = true;
  try {
    const notes = byId("notes").value.trim();
    if (!notes) throw Error("Enter an observation before saving.");
    const record = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      breed: byId("breed").value,
      age: byId("age").value === "" ? null : byId("age").valueAsNumber,
      animalType:
        byId("breed").dataset.animalType ||
        breeds.find((b) => b.name === byId("breed").value)?.type,
      modelScore: byId("breed").dataset.score
        ? Number(byId("breed").dataset.score)
        : null,
      location: byId("location").value.trim(),
      notes,
      photo: await preview(byId("photo").files[0]),
    };
    localStorage.setItem(
      storageKey,
      JSON.stringify([record, ...readEntries()]),
    );
    byId("entry").reset();
    showEntries();
    byId("message").textContent = "Observation saved on this device.";
  } catch (error) {
    byId("message").textContent =
      error instanceof DOMException
        ? "Browser storage unavailable or full. Your entry is still in the form."
        : error.message;
  } finally {
    button.disabled = false;
  }
});
let previewUrl;
function updatePreview(file) {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  const image = byId("upload-preview");
  image.hidden = true;
  image.removeAttribute("src");
  previewUrl = null;
  if (
    file &&
    file.size <= 5000000 &&
    ["image/png", "image/jpeg", "image/webp"].includes(file.type)
  ) {
    previewUrl = URL.createObjectURL(file);
    image.src = previewUrl;
    image.hidden = false;
  }
}
byId("photo").addEventListener("change", () =>
  updatePreview(byId("photo").files[0]),
);
byId("entry").addEventListener("reset", () => updatePreview(null));
byId("record-query").oninput = showEntries;
byId("group").onchange = showBreeds;
byId("query").oninput = showBreeds;
window.addEventListener("storage", (event) => {
  if (event.key === storageKey) showEntries();
});
try {
  showEntries();
} catch {
  byId("entries").textContent =
    "Saved observations could not be read in this browser.";
}
fetch("assets/breeds.json")
  .then((response) => {
    if (!response.ok) throw Error();
    return response.json();
  })
  .then((data) => {
    breeds = data;
    for (const breed of breeds)
      byId("breed").add(new Option(breed.name, breed.name));
    showBreeds();
    showEntries();
  })
  .catch(() => {
    byId("count").textContent =
      "Could not load the library. Reload the page to try again.";
  });
