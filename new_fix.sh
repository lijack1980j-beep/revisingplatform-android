#!/bin/bash
# 1. Ensure the assets folder exists
mkdir -p android/app/src/main/assets

# 2. Re-create the Capacitor configuration as JSON for the Android app
cat <<EOF > android/app/src/main/assets/capacitor.config.json
{
  "appId": "com.medrev.app",
  "appName": "Med Revision OS",
  "webDir": "out",
  "server": {
    "url": "http://10.0.2.2:3000",
    "cleartext": true
  }
}
EOF

# 3. Create a dummy plugins file so Capacitor doesn't error out
echo "[]" > android/app/src/main/assets/capacitor.plugins.json

# 4. Sync the project
npx cap sync android
