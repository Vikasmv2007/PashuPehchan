# PashuPehchan

A field guide to 14 Indian cattle and buffalo breeds. Search by name, region, or visible trait, then keep a photo and notes for animals you observe.

**[Open the public field guide](https://pashupehchan-three.vercel.app/)**

## Explore the guide

- Filter the eight cattle and six buffalo profiles by animal group, region, or a feature such as coat colour or horn shape.
- Open **Visible traits** to compare descriptions drawn from the project’s breed dataset.
- In **Field notebook**, select a breed or choose **Unknown breed**, add an observation, and optionally attach a JPEG, PNG, or WebP photo up to 5 MB. Uploading a photo runs the breed classifier locally. Review its suggestion or choose a breed manually.
- Photos are resized on the device. Entries persist in browser storage for that site and browser profile. You can delete individual entries. Clearing site data clears the notebook.

## Photo identification

Choose a JPEG, PNG, or WebP in the field notebook. On first use the browser downloads approximately 67 MB of model and runtime files. The photo stays on the device. The classifier compares 16 supported cattle and buffalo breeds. Predictions below the breed-specific cutoff (0.40 for the seven evaluated breeds and 0.45 elsewhere) appear as **Unsure**. Model scores can be high for unsupported animals, and accuracy on farm photos has not been established.

The public site uses the fine-tuned ConvNeXt-Tiny ONNX model from [thearyansingh/cattle-breed-classifier](https://huggingface.co/thearyansingh/cattle-breed-classifier/tree/bdd6c428dff0572d3e8b4e265af9279d4532751c) (MIT). Large weight tensors are stored in float16 and cast back to float32 for inference. The browser uses the published ImageNet normalisation and label order. A fitted adjustment refines seven breed scores, and an initial Gir result triggers a second, full-frame check. [Evaluation and per-photo results](evaluation/suggestions/README.md). Inference uses [ONNX Runtime Web 1.20.1](https://github.com/microsoft/onnxruntime/tree/v1.20.1) (MIT).

Photo smoke checks use the Gir bull pictured on this site and the [Bhadawari sample photo](https://huggingface.co/vishnuamar/cattle-breed-classifier/blob/main/Bhadawari_sample.jpg). These examples check the whole upload workflow; field accuracy requires a separate evaluation.

## Earlier project versions

This repository contains the public field guide and the local Flask prototype. The notebook supports photo previews, age, searchable observations and submission counts. Breed profiles include the original dataset’s milk yield, care notes and indicative value.

The original MySQL project is preserved in [the packaged snapshot](https://github.com/Vikasmv2007/PashuPehchan/tree/legacy/PashuPehchanFinal) and [the loose-file snapshot](https://github.com/Vikasmv2007/PashuPehchan/tree/legacy/PashuPehchan2).

## Run the public site

From the repository root, run `python -m http.server 8180 --directory public` and open <http://localhost:8180>. The site uses plain HTML, CSS, and JavaScript. Breed profiles are in `public/assets/breeds.json`.

For Vercel, import this repository with the **Other** framework preset. The checked-in configuration serves `public/` as static files. The Flask prototype below is available separately for local development.

## Test the main workflows

With the static server running, install Playwright in a Python virtual environment and run:

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/public_site.py
```

The smoke test checks mobile and desktop layouts, breed filtering, trait details, photo attachment, persistence after reload, and deletion. Set `PASHU_URL` to test a deployment or `CHROMIUM` to select an installed Chromium executable.

## Photograph

The Gir bull photograph is by Chovatiyahiren. The resized WebP is distributed under the same license. [Original photograph](https://commons.wikimedia.org/wiki/File:Gir_bull_2.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

# Local Flask prototype

PashuPehchan is a Flask app for exploring Indian cattle and buffalo breeds. Browse profiles by animal type, native region, physical traits, and milk productivity, or try the photo-to-record workflow built for a Smart India Hackathon prototype.

**How the demo works.** Choose cattle or buffalo and upload a photo. The app selects a sample breed at random from that group, displays its profile, and saves the submission. The photo is used for the preview. Breed names and scores are simulated. A trained image classifier would be needed to identify the animal in the photo.

## Run locally

Use Python 3.12 and run these commands from a terminal.

```sh
git clone https://github.com/Vikasmv2007/PashuPehchan.git
cd PashuPehchan
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python app.py
```

On Windows PowerShell, activate the environment with `.venv\Scripts\Activate.ps1`. Open <http://127.0.0.1:5000>.

## Try it

1. Open **Breed Library** and switch between cattle and buffalo. Each profile includes the breed’s region and traits.
2. Open **Upload demo**, select an animal type, and choose a JPEG, PNG, or WebP photo. The request limit is 10 MiB. Location, age, and notes are optional.
3. Submit the form to see a sample profile. Open **Records** to find the submission, then restart the app to see that the record persists.

## Storage and project layout

Flask creates `cattle_breed_db.sqlite3` in the project folder on first launch. Photos go in `static/uploads/`. Anyone who can reach the running app can view its records and uploaded photos. Use example photos and notes for demonstrations.

| Path | Purpose |
| --- | --- |
| `app.py` | Flask routes, SQLite storage, sample breed selection, and built-in breed profiles |
| `templates/` | Home, upload, library, and records pages with a shared layout |
| `static/css/style.css` | Page styles |
| `schema.sql` | Earlier MySQL schema and sample data, optional reference for developers |

The local app uses Python’s built-in SQLite support. There is no database service to configure.
