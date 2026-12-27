# cPanel + MySQL लाइभ डिप्लोय गाइड (Deployment Guide)

यो प्रोजेक्ट डाउनलोड गरेर आफ्नो **cPanel + MySQL** होस्टिङमा लाइभ गर्न तलका चरणहरू पालना गर्नुहोस्:

## १. प्रोडक्सन बिल्ड बनाउनुहोस् (Build Frontend)
आफ्नो कम्प्युटरमा प्रोजेक्ट डाउनलोड गरी फोल्डरभित्र टर्मिनलमा चलाउनुहोस्:
```bash
npm install
npm run build
```
यसले `dist/` फोल्डर भित्र पूर्ण तयार वेबसाइट (HTML/CSS/JS र तस्बिरहरू) बनाउँछ।

## २. cPanel मा MySQL Database र User बनाउनुहोस्
1. cPanel लगइन गरी **MySQL® Database Wizard** खोल्नुहोस्।
2. नयाँ डाटाबेस (जस्तै `newsportal_db`) र युजर बनाउनुहोस् र **ALL PRIVILEGES** दिनुहोस्।
3. **Database Name**, **Username**, र **Password** टिपोट गर्नुहोस्।

## ३. phpMyAdmin मा SQL Import गर्नुहोस्
1. cPanel मा **phpMyAdmin** खोल्नुहोस्।
2. भर्खर बनाएको डाटाबेस छान्नुहोस् → **Import** ट्याबमा जानुहोस्।
3. `cpanel-mysql/schema.sql` फाइल (वा Admin CMS बाट **SQL Export** गरी डाउनलोड गरेको फाइल) छानेर **Import / Go** क्लिक गर्नुहोस्।
   - यसमा **multi-category** समाचारको लागि `article_categories` pivot table, **प्रदेश**, **सुनुवार (कोइँच)** सहितका संस्कृति रेकर्ड र `calendar_events` सबै तयार छन्।

## ४. फाइलहरू `public_html/` मा अपलोड गर्नुहोस्
cPanel **File Manager** मार्फत `public_html/` भित्र अपलोड गर्नुहोस्:
- `dist/` फोल्डरभित्रका सबै फाइल र फोल्डरहरू
- `cpanel-mysql/api.php`
- `cpanel-mysql/config.php`
- `cpanel-mysql/.htaccess`

## ५. `config.php` अपडेट गर्नुहोस्
`public_html/config.php` फाइल एडिट गरी आफ्नो वास्तविक MySQL विवरण र बलियो `ADMIN_API_TOKEN` राख्नुहोस्।

> सुरक्षा सुझाव: `config.php` मा वास्तविक पासवर्ड सार्वजनिक रिपोजिटरीमा कहिल्यै अपलोड नगर्नुहोस् र सधैं बलियो `ADMIN_API_TOKEN` प्रयोग गर्नुहोस्।
