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
      card.append(
        element("p", breed.type, "eyebrow"),
        element("h3", breed.name),
        element("p", breed.region),
        details,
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
  for (const record of records) {
    const card = element("article", "");
    card.append(
      element("p", new Date(record.date).toLocaleDateString(), "meta"),
      element("h3", record.breed),
    );
    if (record.location) card.append(element("p", record.location, "meta"));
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
  })
  .catch(() => {
    byId("count").textContent =
      "Could not load the library. Reload the page to try again.";
  });
