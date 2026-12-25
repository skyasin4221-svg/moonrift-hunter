set -e; cd /home/claude/game/android; BT=/home/claude/sdk/x_build-tools_r35_linux/android-15; JAR=/home/claude/sdk/x_platform-35_r02/android-35/android.jar; unset JAVA_TOOL_OPTIONS
rm -rf out/cls; mkdir -p out/cls; javac -nowarn --release 11 -cp $JAR -d out/cls src/app/moonrift/hunter/MainActivity.java; $BT/d8 --release --min-api 26 --lib $JAR --output out $(find out/cls -name '*.class')
