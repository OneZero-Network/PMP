# PMP Quest 4.3

Private, offline Android study app for the supplied PMBOK 8 edition. Keep this project and its build artifacts private. Only upload your material to a service where you have permission to store it. There are no signing keys in Git.

## Windows to GitHub

Create an **empty private repository** named PMP-Quest. Leave README, license and gitignore unchecked. Install Git for Windows if needed. Choose one route.

### Full Git bundle

Open PowerShell in the folder containing the bundle and run

```powershell
git clone .\PMP-Quest-4.3.bundle PMP-Quest
Set-Location PMP-Quest
git remote set-url origin https://github.com/YOUR_USERNAME/PMP-Quest.git
git push -u origin main
```

The full checkout already includes the rendered pages. No PDF or Android Studio is needed.

### Small source ZIP

Extract the archive and open the folder containing this README. Copy your original 401-page PMBOK 8 PDF into that folder under the name **PMBOK.pdf**. Confirm that the hidden .github folder is present. Run these commands in PowerShell from the same folder.

```powershell
git init -b main
git add .
git commit -m "Build full offline PMP Quest"
git remote add origin https://github.com/YOUR_USERNAME/PMP-Quest.git
git push -u origin main
```

Replace YOUR_USERNAME with your GitHub username. The small checkout renders the PDF in the build job. A missing PDF or wrong page count stops the build. Keeping the PDF in this private repo makes future runs self-contained. If you prefer to keep the PDF off GitHub, use the full bundle locally or build the ZIP locally without pushing.

## Get the APK

1. Open Actions, then Build PMP Quest. The first main push starts a run. Use Run workflow to repeat it.
2. Open the completed run and download PMP-Quest-4.3 under Artifacts. Extract the ZIP and transfer the APK to Android. The ZIP also includes SHA256SUMS for that build.
3. The workflow keeps artifacts for seven days. You can regenerate them from the private repository.

## Signing and progress

The directly supplied 4.3 APK uses the same signing certificate as the directly supplied 4.1 APK. GitHub cannot use that private key. The workflow generates a temporary personal key by default. A new temporary key cannot update a previous installation in place. Before switching keys, use Backup and restore in the app, save the exported text separately and confirm you have it before uninstalling. Restore after installing the new build. Uninstalling erases local app data.

For repeat builds with one key, generate your own single-entry RSA PKCS12 keystore with keytool. Keep the key and its password private and backed up. Under Settings, Secrets and variables, Actions, create two repository secrets before the first run.

- PMP_KEYSTORE_BASE64 holds the base64 contents of that keystore.
- PMP_STORE_PASS holds its password. Use the same password for the key and store.

Never commit the key or password. Do not run untrusted changes with signing secrets.

## Local build

On Linux or WSL with Python 3.12, Node 20+, JDK 17+, OpenSSL, unzip, and Android SDK Build Tools installed, set ANDROID_HOME to your SDK root or ANDROID_BUILD_TOOLS to the specific build-tools version directory.

```bash
python3 -m venv ../quest-venv
source ../quest-venv/bin/activate
python3 -m pip install -r requirements.txt
bash build.sh
```

Output is out/PMP-Quest-4.3.apk. The local default signing key and password stay in out/personal.p12 and out/password. Preserve them for updates. The SDK packaging step uses zipalign and apksigner. Signing and compression can change file size and checksums between builds.

## What is editable

- assets/www contains the HTML, CSS, JavaScript, course data, exam simulator and offline reader. The full checkout includes the page index and all 401 WebP images at the original 1200-pixel render resolution.
- android contains the compiled WebView host, binary manifest and Android resources adapted from the supplied APK. The original native Java/Kotlin sources were unavailable. This is a packaging project, not a Gradle source tree. The host supports local progress, PDF import, backups and notifications.
- tools/render.py converts the supplied PDF. To regenerate pages after replacing a PDF, remove the generated pages.json before running the build.
- tools/test.cjs checks 100 full practice runs and 100 sprint mixes. tools/package.py verifies the lesson counts and decodes every page before assembly.

## Practice design

The full practice mode uses 180 items over 240 minutes, 10 practice items excluded from scoring, 40 linked case questions, two additional 70-item sections, two optional breaks, flags and an answer review. The 40/70/70 split is a training choice. The sprint uses 16 questions in 22 minutes. Matching uses taps. The game retains 26 decision missions, 7 skills labs, 94 topics, 1,401 inherited practice items, search, bookmarks, XP and reviews. Practice results are independent estimates and do not predict an official pass. The full text and reader work offline. Optional external links still require internet.
