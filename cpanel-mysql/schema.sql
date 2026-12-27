-- =====================================================================
-- Subhkhabar — Nepali Multimedia News Portal (MySQL 8 / MariaDB)
-- Character Set: utf8mb4 (Full Nepali Devanagari Unicode support)
-- Ready to import in cPanel -> phpMyAdmin
-- =====================================================================

SET NAMES utf8mb4;
SET time_zone = '+05:45';

CREATE TABLE IF NOT EXISTS `site_settings` (
  `id` VARCHAR(64) NOT NULL PRIMARY KEY,
  `site_name` VARCHAR(120) NOT NULL,
  `tagline` VARCHAR(220) DEFAULT '',
  `address` VARCHAR(220) DEFAULT '',
  `phone1` VARCHAR(60) DEFAULT '',
  `phone2` VARCHAR(60) DEFAULT '',
  `editorial_email` VARCHAR(160) NOT NULL,
  `ads_email` VARCHAR(160) DEFAULT '',
  `director` VARCHAR(120) NOT NULL,
  `editor_in_chief` VARCHAR(120) NOT NULL,
  `registration_no` VARCHAR(120) NOT NULL,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(128) NOT NULL PRIMARY KEY,
  `display_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(200) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `photo_url` VARCHAR(600) DEFAULT '',
  `role` ENUM('reader','author','reporter','editor','admin','super_admin') NOT NULL DEFAULT 'reader',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `categories` (
  `id` VARCHAR(128) NOT NULL PRIMARY KEY,
  `slug` VARCHAR(80) NOT NULL UNIQUE,
  `name_np` VARCHAR(80) NOT NULL,
  `name_en` VARCHAR(80) NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `description` VARCHAR(300) DEFAULT '',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `authors` (
  `id` VARCHAR(128) NOT NULL PRIMARY KEY,
  `name` VARCHAR(120) NOT NULL,
  `role` VARCHAR(80) NOT NULL,
  `bio` VARCHAR(600) DEFAULT '',
  `avatar_url` VARCHAR(600) DEFAULT '',
  `initials` VARCHAR(8) NOT NULL,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `articles` (
  `id` VARCHAR(128) NOT NULL PRIMARY KEY,
  `title` VARCHAR(240) NOT NULL,
  `subtitle` VARCHAR(320) DEFAULT '',
  `slug` VARCHAR(140) NOT NULL UNIQUE,
  `excerpt` VARCHAR(600) NOT NULL,
  `content` LONGTEXT NOT NULL,
  `primary_category_slug` VARCHAR(80) NOT NULL,
  `primary_category_name_np` VARCHAR(80) NOT NULL,
  `province` VARCHAR(40) DEFAULT '',
  `kicker` VARCHAR(80) DEFAULT '',
  `author_id` VARCHAR(128) DEFAULT '',
  `author_name` VARCHAR(120) NOT NULL,
  `author_avatar` VARCHAR(600) DEFAULT '',
  `image_url` VARCHAR(600) NOT NULL,
  `image_caption` VARCHAR(300) DEFAULT '',
  `video_url` VARCHAR(600) DEFAULT '',
  `audio_url` VARCHAR(600) DEFAULT '',
  `tags_json` JSON NULL,
  `status` ENUM('published','draft','scheduled') NOT NULL DEFAULT 'published',
  `section_placement` VARCHAR(60) NOT NULL DEFAULT 'news_list',
  `is_breaking` TINYINT(1) NOT NULL DEFAULT 0,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `is_popular` TINYINT(1) NOT NULL DEFAULT 0,
  `published_date_np` VARCHAR(80) NOT NULL,
  `views` INT UNSIGNED NOT NULL DEFAULT 0,
  `seo_title` VARCHAR(180) DEFAULT '',
  `seo_description` VARCHAR(360) DEFAULT '',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_articles_status` (`status`),
  INDEX `idx_articles_province` (`province`),
  INDEX `idx_articles_placement` (`section_placement`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Multi-Category Pivot Table (supports assigning one article to multiple categories)
CREATE TABLE IF NOT EXISTS `article_categories` (
  `article_id` VARCHAR(128) NOT NULL,
  `category_slug` VARCHAR(80) NOT NULL,
  `category_name_np` VARCHAR(80) NOT NULL,
  PRIMARY KEY (`article_id`, `category_slug`),
  CONSTRAINT `fk_ac_article` FOREIGN KEY (`article_id`) REFERENCES `articles`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ac_category` FOREIGN KEY (`category_slug`) REFERENCES `categories`(`slug`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `media_items` (
  `id` VARCHAR(128) NOT NULL PRIMARY KEY,
  `title` VARCHAR(220) NOT NULL,
  `kind` ENUM('video','short','podcast','playlist','gallery','audio') NOT NULL,
  `group_key` VARCHAR(60) NOT NULL,
  `group_label_np` VARCHAR(80) NOT NULL,
  `description` TEXT,
  `thumbnail_url` VARCHAR(600) NOT NULL,
  `media_url` VARCHAR(600) DEFAULT '',
  `duration` VARCHAR(20) DEFAULT '',
  `published_date_np` VARCHAR(80) NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `gallery_images_json` JSON NULL,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `advertisements` (
  `id` VARCHAR(128) NOT NULL PRIMARY KEY,
  `title` VARCHAR(120) NOT NULL,
  `position` VARCHAR(60) NOT NULL,
  `size_label` VARCHAR(40) NOT NULL,
  `image_url` VARCHAR(600) DEFAULT '',
  `target_url` VARCHAR(600) DEFAULT '',
  `start_date` VARCHAR(40) DEFAULT '',
  `expiry_date` VARCHAR(40) DEFAULT '',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `impressions` INT UNSIGNED NOT NULL DEFAULT 0,
  `clicks` INT UNSIGNED NOT NULL DEFAULT 0,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `comments` (
  `id` VARCHAR(128) NOT NULL PRIMARY KEY,
  `article_id` VARCHAR(128) NOT NULL,
  `author_uid` VARCHAR(128) NOT NULL,
  `author_name` VARCHAR(120) NOT NULL,
  `body` VARCHAR(1200) NOT NULL,
  `status` ENUM('approved','pending','hidden') NOT NULL DEFAULT 'approved',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_comment_article` FOREIGN KEY (`article_id`) REFERENCES `articles`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `subscribers` (
  `id` VARCHAR(128) NOT NULL PRIMARY KEY,
  `email` VARCHAR(200) NOT NULL UNIQUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cultures` (
  `id` VARCHAR(128) NOT NULL PRIMARY KEY,
  `name_np` VARCHAR(120) NOT NULL,
  `name_en` VARCHAR(120) NOT NULL,
  `group_key` ENUM('janajati','khas_arya','madhesi','other') NOT NULL DEFAULT 'janajati',
  `region_np` VARCHAR(200) NOT NULL,
  `region_en` VARCHAR(200) NOT NULL,
  `language_np` VARCHAR(200) NOT NULL,
  `language_en` VARCHAR(200) NOT NULL,
  `festivals_np` VARCHAR(300) NOT NULL,
  `festivals_en` VARCHAR(300) NOT NULL,
  `tradition_np` VARCHAR(400) NOT NULL,
  `tradition_en` VARCHAR(400) NOT NULL,
  `description_np` TEXT NOT NULL,
  `description_en` TEXT NOT NULL,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `calendar_events` (
  `id` VARCHAR(128) NOT NULL PRIMARY KEY,
  `owner_uid` VARCHAR(128) NOT NULL,
  `title` VARCHAR(180) NOT NULL,
  `date_str` CHAR(10) NOT NULL,
  `time_str` VARCHAR(20) DEFAULT '',
  `note` VARCHAR(600) DEFAULT '',
  `category` ENUM('personal','reminder','meeting','festival') NOT NULL DEFAULT 'reminder',
  `completed` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_events_owner_date` (`owner_uid`, `date_str`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Default Site Settings
INSERT IGNORE INTO `site_settings`
(`id`,`site_name`,`tagline`,`address`,`phone1`,`phone2`,`editorial_email`,`ads_email`,`director`,`editor_in_chief`,`registration_no`)
VALUES
('site','Subhkhabar','नेपाली मल्टिमिडिया समाचार, गहन विश्लेषण र भिडियो पत्रकारिता','सिनामंगल–९, काठमाडौं, नेपाल','(९७७) १ ५९१९८७६','(९७७) १ ४५८७७५४','editor@subhkhabar.com','info@subhkhabar.com','राजकुमार शर्मा','रबिन लामिछाने','७३४६ / ०८३–८४');

-- Default Categories
INSERT IGNORE INTO `categories` (`id`,`slug`,`name_np`,`name_en`,`sort_order`,`is_active`,`description`) VALUES
('cat-politics','politics','राजनीति','Politics',1,1,'राष्ट्रिय राजनीति, संसद र दलगत गतिविधि।'),
('cat-province','province','प्रदेश','Provinces',2,1,'सातै प्रदेशका ताजा समाचार, बजेट र स्थानीय विकास।'),
('cat-society','society','समाज','Society',3,1,'सामाजिक जीवन, विकास र नागरिक सवाल।'),
('cat-economy','economy','अर्थतन्त्र','Economy',4,1,'बजेट, व्यापार, बैंकिङ र शेयर बजार।'),
('cat-news','news','समाचार','News',5,1,'देशभरका ताजा तथा प्रमुख समाचार।'),
('cat-international','international','अन्तर्राष्ट्रिय','International',6,1,'विश्व घटनाक्रम र कूटनीति।'),
('cat-sports','sports','खेलकुद','Sports',7,1,'क्रिकेट, फुटबल र अन्तर्राष्ट्रिय खेलकुद।'),
('cat-entertainment','entertainment','मनोरञ्जन','Entertainment',8,1,'सिनेमा, संगीत र कला क्षेत्र।'),
('cat-tech','tech','प्रविधि','Technology',9,1,'विज्ञान, एआई, स्टार्टअप र डिजिटल नवप्रवर्तन।'),
('cat-health','health','स्वास्थ्य','Health',10,1,'जनस्वास्थ्य, चिकित्सा र जीवनशैली।'),
('cat-education','education','शिक्षा','Education',11,1,'विद्यालय, विश्वविद्यालय र नीतिगत बहस।'),
('cat-tourism','tourism','पर्यटन','Tourism',12,1,'हिमाल, पदयात्रा र गन्तव्य प्रवर्द्धन।'),
('cat-opinion','opinion','विचार','Opinion',13,1,'सम्पादकीय, टिप्पणी र विशेष लेख।'),
('cat-literature','literature','साहित्य','Literature',14,1,'कथा, कविता, समीक्षा र स्रष्टा संवाद।'),
('cat-diaspora','diaspora','प्रवास','Diaspora',15,1,'प्रवासी नेपाली र वैश्विक समुदाय।'),
('cat-culture','culture','संस्कृति','Culture',16,1,'सम्पदा, जात्रा, परम्परा र कला।'),
('cat-interview','interview','अन्तर्वार्ता','Interview',17,1,'प्रमुख व्यक्तित्वहरूसँग विशेष संवाद।'),
('cat-world','world','विश्व','World',18,1,'अन्तर्राष्ट्रिय विशेष रिपोर्ट र विज्ञान।');

-- Seed Sunuwar (Koinch) Culture Record
INSERT IGNORE INTO `cultures`
(`id`,`name_np`,`name_en`,`group_key`,`region_np`,`region_en`,`language_np`,`language_en`,`festivals_np`,`festivals_en`,`tradition_np`,`tradition_en`,`description_np`,`description_en`)
VALUES
('cul-sunuwar','सुनुवार (कोइँच)','Sunuwar (Koinch)','janajati',
'रामेछाप, ओखलढुंगा, दोलखा, सिन्धुली, खोटाङ तथा पूर्वी पहाडी जिल्ला (वल्लो किराँत)',
'Ramechhap, Okhaldhunga, Dolakha, Sindhuli, Khotang (Wallo Kirat region)',
'कोइँच (सुनुवार) भाषा — जेन्तिचा (कोइँच) लिपि तथा देवनागरी',
'Koinch (Sunuwar) language — Jenticha (Koinch) & Devanagari scripts',
'श्याँदर पिदार (उधौली र उभौली), मेसुवा, साकेला, गिल/फोलष्याँदर',
'Shyandar Pidar (Udhauli & Ubhauli), Mesuwa, Pholshyandar',
'नासो (पुरोहित) परम्परा, मुक्दुम (ओखल–मुन्धुम), श्याँदर सिल नृत्य, ढोल–झ्याम्टा, कालो टोपी, कोथुर्की र गुन्युचोली',
'Naso priesthood, Mukdum oral lore, Shyandar Sil dance, drums & cymbals, traditional Koinch attire',
'सुनुवार (मौलिक नाम: कोइँच) नेपालको वल्लो किराँत क्षेत्र—विशेषगरी लिखु र सुनकोशी नदी आसपासका रामेछाप, ओखलढुंगा, दोलखा, सिन्धुली र खोटाङ—मा आदिम कालदेखि बसोबास गर्दै आएको समृद्ध आदिवासी जनजाति समुदाय हो। प्रकृतिपूजा र पितृपूजामा आधारित मुक्दुम दर्शन, नासो तथा प्वोइबो धार्मिक परम्परा, कोइँच भाषा र जेन्तिचा लिपि सुनुवार पहिचानका मूल आधार हुन्। बैशाखे पूर्णिमा र मंसिरे पूर्णिमामा मनाइने फोलष्याँदर / रापष्याँदर (श्याँदर पिदार) पर्वमा ढोल र झ्याम्टाको तालमा सामूहिक श्याँदर सिल नाचेर अन्नबाली, सुख–शान्ति र प्रकृतिको संरक्षणको कामना गरिन्छ।',
'The Sunuwar (endonym: Koinch) are an indigenous Kirat nationality native to the Wallo Kirat region along the Likhu and Sunkoshi river basins, primarily in Ramechhap, Okhaldhunga, Dolakha, Sindhuli, and Khotang districts. Grounded in the oral Mukdum philosophy of nature and ancestor reverence, Koinch heritage thrives through Naso spiritual leadership, the Koinch language and its Jenticha script, and the vibrant Shyandar Pidar festivals (Pholshyandar and Rapshyandar) marked by communal Shyandar Sil circle dances to the beat of traditional drums and cymbals.');
