set -e; cd /home/claude/game/android; unset JAVA_TOOL_OPTIONS; BT=/home/claude/sdk/x_build-tools_r35_linux/android-15; JAR=/home/claude/sdk/x_platform-35_r02/android-35/android.jar
sed -i 's/versionCode="[0-9]*" android:versionName="[^"]*"/versionCode="7" android:versionName="0.6.1"/' AndroidManifest.xml
rm -rf assets/www; cp -r ../www assets/www; $BT/aapt2 link -o out/a.apk -I $JAR --manifest AndroidManifest.xml -A assets out/res.zip; (cd out && zip -q a.apk classes.dex); $BT/zipalign -f 4 out/a.apk out/b.apk
$BT/apksigner sign --ks ../test.keystore --ks-pass pass:moonrift --out ../Moonrift-Hunter.apk out/b.apk; $BT/apksigner verify ../Moonrift-Hunter.apk && $BT/aapt2 dump badging ../Moonrift-Hunter.apk | head -1; ls -la ../Moonrift-Hunter.apk
