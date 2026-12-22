// Copie l'appli (sans le site vitrine) dans www/, le dossier que Capacitor embarque dans les versions iOS et Android.
import { cpSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
rmSync('www', { recursive: true, force: true });
mkdirSync('www');
for (const d of ['app', 'js', 'css', 'assets', 'confidentialite.html']) cpSync(d, `www/${d}`, { recursive: true });
rmSync('www/assets/vitrine', { recursive: true });
writeFileSync('www/index.html', '<!doctype html><meta charset="utf-8"><title>Front Row</title><body style="background:#1c1b21"><script>location.replace("app/index.html")</script>');
