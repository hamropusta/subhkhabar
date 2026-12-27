# Subhkhabar (शुभखबर) — Android `.APK` तयार गर्ने सरल तरिका

यो सर्भर (Linux/Node.js) भित्र Android SDK / Gradle नहुनाले `.apk` बाइनरी सिधै यहाँ कम्पाइल हुँदैन। तर **Subhkhabar** (लाइभ प्रिभ्यु र `laravel-portal` दुवै) लाई पूर्ण **PWA + Android APK-Ready** बनाइसकिएको छ — `manifest.webmanifest`, `sw.js` र `192×192`, `512×512`, `maskable 512×512`, `180×180` PNG आइकन सबै तयार छन्।

---

## तरिका १: २ मिनेटमा अनलाइन `.APK` बनाउने (सबैभन्दा सजिलो — सफ्टवेयर नचाहिने)

1. पहिले तपाईंको **Laravel (`laravel-portal`)** साइटलाई आफ्नो डोमेन (जस्तै `https://subhkhabar.com`, HTTPS सहित) मा लाइव गर्नुहोस्।
2. ब्राउजरमा **[https://www.pwabuilder.com](https://www.pwabuilder.com)** खोल्नुहोस्।
3. आफ्नो डोमेन URL (`https://subhkhabar.com`) राखेर **Start** थिच्नुहोस्।
4. **Package for Stores → Android → Generate Package** क्लिक गर्नुहोस्।
5. डाउनलोड भएको ZIP भित्र सिधै मोबाइलमा इन्स्टल गर्न मिल्ने **`.apk`** र Play Store को लागि **`.aab`** फाइल दुवै आउँछ।

---

## तरिका २: आफ्नै कम्प्युटरमा Bubblewrap (TWA) बाट `.APK` बनाउने

1. `android-apk/twa-manifest.json` भित्र `subhkhabar.com` को सट्टा आफ्नो वास्तविक डोमेन लेख्नुहोस्।
2. Terminal मा चलाउनुहोस् (Node.js + JDK 17 चाहिन्छ):
   ```bash
   npm install -g @bubblewrap/cli
   cd android-apk
   bubblewrap build
   ```
3. `app-release-signed.apk` तुरुन्तै बन्छ।

---

## तरिका ३: Android Studio (Capacitor) बाट `.APK` बनाउने

1. `android-apk/capacitor.config.json` मा `"url"` लाई आफ्नो वास्तविक डोमेनमा बदल्नुहोस्।
2. प्रोजेक्ट फोल्डरमा:
   ```bash
   npm install @capacitor/core @capacitor/cli @capacitor/android
   npx cap add android
   npx cap open android
   ```
3. Android Studio मा **Build → Build Bundle(s) / APK(s) → Build APK(s)** थिच्नुहोस्।
