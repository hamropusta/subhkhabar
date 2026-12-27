# Subhkhabar (शुभखबर) — पूर्ण Laravel 11 + MySQL समाचार पोर्टल

यो फोल्डर (`laravel-portal/`) पूर्ण रूपमा **PHP 8.2+ / Laravel 11 / MySQL / Blade / Bootstrap 5** मा बनाइएको स्ट्यान्डअलोन समाचार पोर्टल हो। यसलाई सिधै लोकल कम्प्युटर वा cPanel मा होस्ट गर्न सकिन्छ।

---

## १. पहिले किन पेज खाली देखियो? (समाधान)

यदि `http://127.0.0.1:8000` मा केवल **`गृहपृष्ठ`** र खाली पेज देखियो भने यसको कारण **डाटाबेस Migrate भयो तर Seed गरिएको थिएन** भन्ने हो।

तुरन्त सबै समाचार, १८ श्रेणी, ७ प्रदेश, सुनुवार सहित १० संस्कृति, मल्टिमिडिया, शर्ट्स, पडकास्ट र विज्ञापन भर्न टर्मिनलमा यी कमान्ड चलाउनुहोस्:

```bash
cd laravel-portal
composer install
cp .env.example .env
php artisan key:generate
# .env मा DB_DATABASE, DB_USERNAME, DB_PASSWORD, ADMIN_SEED_EMAIL र ADMIN_SEED_PASSWORD मिलाउनुहोस्
php artisan migrate --seed
php artisan serve
```

> यदि `migrate` पहिले नै चलाइसक्नुभएको छ भने केवल यो चलाउनुहोस्:
> ```bash
> php artisan db:seed
> ```

---

## २. पुरानो **Hamropusta (Voyager)** MySQL डाटाबेसबाट ४३५+ वास्तविक समाचार आयात गर्ने तरिका

तपाईंको पुरानो `hamropustacom_pusta.sql` (Voyager) फाइलबाट सबै प्रकाशित समाचारहरू सिधै नयाँ Laravel पोर्टलमा ल्याउन **विशेष Artisan कमान्ड** बनाइएको छ:

1. पुरानो `.sql` फाइललाई यहाँ राख्नुहोस्:
   ```text
   laravel-portal/database/sql/hamropustacom_pusta.sql
   ```
   *(`.gitignore` ले `.sql` फाइललाई Git मा पुग्नबाट रोक्छ।)*

2. पहिले जाँच (`--dry-run`) गर्नुहोस्:
   ```bash
   php artisan portal:import-legacy database/sql/hamropustacom_pusta.sql --dry-run
   ```

3. अब वास्तविक आयात चलाउनुहोस् (बहु–श्रेणी `article_category`, प्रदेश म्यापिङ, पुराना विज्ञापन र साइट सेटिङ सहित):
   ```bash
   php artisan portal:import-legacy database/sql/hamropustacom_pusta.sql --import-settings --import-ads --image-base=https://hamropusta.com.np/storage/
   ```

   **फोटोहरू देखाउन २ विकल्प:**
   - **विकल्प A (छिटो):** माथिको `--image-base=https://hamropusta.com.np/storage/` प्रयोग गर्नुहोस्।
   - **विकल्प B (लोकल/cPanel):** पुरानो साइटको `storage/app/public/news/` फोल्डरलाई नयाँ प्रोजेक्टको `public/storage/news/` मा कपी गर्नुहोस् र `--image-base=` नदिनुहोस्।

> **सुरक्षा नोट:**
> - पुरानो समाचारको HTML (`description`) स्वतः `App\Support\HtmlSanitizer` बाट सफा भएर सुरक्षित रूपमा देखिन्छ।
> - पुरानो `users` पासवर्ड ह्यास र व्यक्तिगत `newsletters` इमेल सुरक्षाका लागि स्वतः स्किप गरिन्छन्।

---

## ३. यसमा समावेश मुख्य फिचरहरू

- **News Design 11 होमपेज:** Hero + Side Stack, Secondary Banner, समाचार + लोकप्रिय/पडकास्ट, **७ प्रदेशका ट्याब (रातो सक्रिय डिजाइन)**, डार्क मल्टिमिडिया, विज्ञान, डार्क शर्ट्स, संस्कृति, खेलकुद, विचार/अन्तर्वार्ता, विश्व र सबै विज्ञापन स्थानहरू।
- **बायाँ–बाट–दायाँ चल्ने ब्रेकिङ टिकर (LTR Ticker)**
- **बहु–श्रेणी समाचार पोस्टिङ (`article_category` pivot table)**
- **स्थानीय तह निर्देशिका (`/local-bodies`):** ७ प्रदेश, ७७ जिल्ला र पालिकाहरूको खोजमूलक सूची
- **द्विभाषी जनजाति र संस्कृति ज्ञानकोष (`/cultures`):** **सुनुवार (कोइँच / Sunuwar)** सहित १०+ समुदाय (Admin बाट थप्न/अद्यावधिक गर्न मिल्ने)
- **Unicode ↔ Preeti रूपान्तरक (`/unicode`):** ह्रस्व इकार (`ि`) र रेफ (`र्`) सहित सही रूपान्तरण
- **नेपाली/English क्यालेन्डर (`/calendar`):** मासिक क्यालेन्डर ग्रिड र लगइन प्रयोगकर्ताका व्यक्तिगत इभेन्ट/रिमाइन्डर CRUD
- **Games (`/games`):** खेल्न मिल्ने **लुडो (Ludo)**, **बाघचाल (Bagh-Chal 5×5)** र **चेस (Chess 8×8)**
- **नीति पृष्ठहरू:** हाम्रो बारेमा, गोपनीयता नीति, सम्पादकीय आचारसंहिता
- **पूर्ण Admin CMS (`/admin`):** समाचार (बहु–श्रेणी), श्रेणी, जनजाति/संस्कृति, विज्ञापन, मल्टिमिडिया, सेटिङ, सब्स्क्राइबर र पुरानो SQL आयात गाइड।

---

## ४. cPanel मा Live गर्नुअघि ध्यान दिनुपर्ने कुराहरू

1. `.env` मा **`APP_ENV=production`** र **`APP_DEBUG=false`** राख्नुहोस्।
2. **`ADMIN_SEED_PASSWORD`** मा बलियो पासवर्ड सेट गरेर मात्र `php artisan db:seed` चलाउनुहोस्।
3. MySQL डाटाबेस **utf8mb4_unicode_ci** collation मा बनाउनुहोस् (नेपाली युनिकोड सुरक्षित राख्न)।
4. cPanel मा Domain Document Root लाई **`laravel-portal/public`** मा पोइन्ट गर्नुहोस् (वा `public_html` सुरक्षापूर्वक कन्फिगर गर्नुहोस्)।
5. Live पछि टर्मिनलमा यी कमान्ड चलाउनुहोस्:
   ```bash
   php artisan route:list
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```
6. `storage/` र `bootstrap/cache/` फोल्डरमा लेख्न मिल्ने permission (`775`) सुनिश्चित गर्नुहोस्।
