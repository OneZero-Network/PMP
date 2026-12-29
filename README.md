# Fieldwork 2030

Offline career simulator and field journal. Android 7 or newer with an up-to-date Android System WebView. No network permission or accounts. This repository contains the native Java activity, game and build workflow. No course PDF, API token or external assets are required.

## First session

1. Edit the five sample tasks in Audit. Add real weekly hours and adjust the percentages. Adoption rates and game weights are illustrative inputs.
2. Play four representative weeks. Each has five decisions and 15 hours. The game reserves one hour per remaining decision. Compare results with your previous completed run under each scenario.
3. Use Today or Field log to pick At work or Paid pilot. Assign one anonymous project alias to one problem and buyer. Log only completed activity. Each entry represents a separate block of time. Avoid counting hours or payments twice.
4. In Money, enter monthly amounts. The top worksheet excludes journal receipts. The bottom shows all paid pilots combined. Do not include an income stream twice. Net per hour excludes taxes and unlogged costs.
5. Export a private JSON backup in Settings before clearing data or changing builds. Backups are unencrypted. Never enter confidential employer or customer data. Follow-up alerts appear inside the app only. Use approved or fictional examples for AI checks. No AI service runs inside the app.

## GitHub build

Extract the project and open PowerShell in the directory that contains build.sh and .github. Create an empty private repository. Replace YOUR_USERNAME below.

    git init -b main
    git add .
    git commit -m "Build Fieldwork 2030"
    git remote add origin https://github.com/YOUR_USERNAME/Fieldwork-2030.git
    git push -u origin main

Open Actions, select Build Fieldwork 2030, open the completed run and download its artifact. Extract the APK. The default CI signing key is temporary. For consistent future builds, set FIELDWORK_KEYSTORE_BASE64 to the base64 contents of your own single-key PKCS12 keystore and FIELDWORK_STORE_PASS to its password in Actions repository secrets. Use identical store and key passwords. Never commit keys.

## Local build

Use Linux or WSL with JDK 17, Python 3, Node, OpenSSL, Android SDK platform 35 and Build Tools 35.0.0. Export ANDROID_HOME and run bash build.sh. The output is out/Fieldwork-2030.apk. Keep build/local.p12 and build/pass safe outside Git if you want to sign updates. Different signers cannot install over one another. Export notes before uninstalling. The supplied APK signing key is excluded.

## Assumptions

This app operationalizes the user's scenario brief. It does not forecast future wages, jobs, GDP, business performance or investment returns. Game points are not an assessment of the user. Real-world logs are user reports, not verified income or transaction records.
