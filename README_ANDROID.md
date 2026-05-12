# Namma Homestay - Android Setup

You can open this project in Android Studio by following these steps:

## Prerequisites
1. Install [Android Studio](https://developer.android.com/studio)
2. Install [Node.js](https://nodejs.org/)

## Steps to Open in Android Studio

1. **Build the Web Project**
   ```bash
   npm run build
   ```

2. **Initialize/Update Android Platform**
   ```bash
   npx cap add android   # (If first time)
   npx cap sync android  # (To sync latest web code)
   ```

3. **Open in Android Studio**
   ```bash
   npx cap open android
   ```

Alternatively, you can open the `./android` folder directly in Android Studio once items are generated.

## Technical Details
- Built with **React 19** and **Vite**
- Mobile bridge via **Capacitor 6**
- Backend powered by **Firebase** (Firestore & Storage)
