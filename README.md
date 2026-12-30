# PashuPehchan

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
