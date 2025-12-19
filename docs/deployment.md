# Deployment Guide

KitchenWiz is a mobile application built with Expo. Deployment involves building native binaries (APK/IPA) using Expo Application Services (EAS).

## 1. Environment Configuration
The app requires a Google Gemini API Key.
- **Local Development**: Ensure `process.env.API_KEY` is available in your environment.
- **EAS Build**:
  1. Install EAS CLI: `npm install -g eas-cli`
  2. Log in: `eas login`
  3. Create secret: `eas secret:create --name API_KEY --value your_key_here`

## 2. Mobile App Deployment (Frontend)

### Preview Builds (Internal Testing)
Generate an installable APK for Android or a build for iOS Simulators:
```bash
# Android
eas build -p android --profile preview

# iOS
eas build -p ios --profile preview
```

### App Store Submission
To build for public release:
```bash
eas build -p all --profile production
```
Once the build finishes, you can use `eas submit` to send the binaries to App Store Connect or Google Play Console.

## 3. Backend (Optional Sync)
If using the Node.js backend (found in `backend/` folder):
1. **Host**: Deploy to Render, Railway, or Heroku.
2. **Database**: Use a managed PostgreSQL instance (e.g., Supabase or Neon).
3. **Environment**: Set `DB_HOST`, `DB_USER`, `DB_PASSWORD`, and `API_KEY` in the hosting provider's dashboard.

## 4. Updates (OTA)
KitchenWiz supports Over-The-Air updates via Expo Updates. You can push UI changes without a full App Store re-submission:
```bash
eas update --branch production --message "Update chat UI"
```