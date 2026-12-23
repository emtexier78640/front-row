#!/usr/bin/env bash
# Habille le projet Android généré par Capacitor (dossier android/, non versionné) : icône, écran de démarrage, couleurs, version, signature.
# À lancer après « npx cap add android » et « npm run mobile ». Demande ImageMagick.
# Signature : CLE_ANDROID = chemin d'un fichier cle.properties (storeFile, storePassword, keyAlias, keyPassword). Ne jamais le mettre dans le dépôt.
set -euo pipefail
cd "$(dirname "$0")/.."
R=android/app/src/main/res; I=assets/icones/icone-1024.png
for d in mdpi:1 hdpi:1.5 xhdpi:2 xxhdpi:3 xxxhdpi:4; do
  n=${d%:*}; k=${d#*:}; px() { awk "BEGIN{print int($1*$k+.5)}"; }
  convert "$I" -resize "$(px 48)x" "$R/mipmap-$n/ic_launcher.png"
  convert "$I" -resize "$(px 48)x" \( +clone -alpha extract -fill black -colorize 100 -fill white -draw "circle $(px 24),$(px 24) $(px 24),0" \) -alpha off -compose CopyOpacity -composite "$R/mipmap-$n/ic_launcher_round.png"
  # Icône adaptative : le visage tient dans le cercle visible, le jaune et la bande lilas débordent jusqu'aux bords
  t=$(px 108); v=$(px 66); o=$(( (t - v) / 2 ))
  convert "$I" -resize "${v}x$v" -virtual-pixel edge -set option:distort:viewport "${t}x$t-$o-$o" -distort SRT 0 +repage "$R/mipmap-$n/ic_launcher_foreground.png"
done
rm -f "$R"/drawable*/splash.png
cat > "$R/drawable/splash.xml" <<'X'
<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"><solid android:color="#1c1b21"/></shape>
X
cat > "$R/values/styles.xml" <<'X'
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme" parent="Theme.AppCompat.NoActionBar"/>
    <style name="AppTheme.NoActionBar" parent="Theme.AppCompat.NoActionBar">
        <item name="android:windowBackground">@drawable/splash</item>
        <item name="android:statusBarColor">#1c1b21</item>
        <item name="android:navigationBarColor">#1c1b21</item>
        <item name="android:windowLightStatusBar">false</item>
    </style>
    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="windowSplashScreenBackground">#1c1b21</item>
        <item name="windowSplashScreenAnimatedIcon">@mipmap/ic_launcher_foreground</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>
    </style>
</resources>
X
V=$(node -p "require('./package.json').version" 2>/dev/null || sed -n 's/.*"version": "\(.*\)".*/\1/p' package.json)
IFS=. read -r a b c <<<"$V"
sed -i.bak -E "s/versionCode [0-9]+/versionCode $((a * 10000 + b * 100 + c))/; s/versionName \".*\"/versionName \"$V\"/" android/app/build.gradle
grep -q cleAndroid android/app/build.gradle || cat >> android/app/build.gradle <<'X'

def cleAndroid = System.getenv('CLE_ANDROID')
if (cleAndroid) {
    def p = new Properties(); file(cleAndroid).withInputStream { p.load(it) }
    android.signingConfigs.create('front') { storeFile new File(file(cleAndroid).parentFile, p.storeFile); storePassword p.storePassword; keyAlias p.keyAlias; keyPassword p.keyPassword }
    android.buildTypes.release.signingConfig android.signingConfigs.front
}
X
rm -f android/app/build.gradle.bak
