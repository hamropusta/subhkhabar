<?php

namespace Database\Seeders;

use App\Models\Advertisement;
use App\Models\Article;
use App\Models\Author;
use App\Models\Category;
use App\Models\Culture;
use App\Models\MediaItem;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Admin Account (set ADMIN_SEED_EMAIL & ADMIN_SEED_PASSWORD in .env before seeding!)
        User::firstOrCreate(
            ['email' => env('ADMIN_SEED_EMAIL', 'admin@yourdomain.com')],
            [
                'name' => 'प्रमुख सम्पादक (Admin)',
                'password' => Hash::make(env('ADMIN_SEED_PASSWORD', 'ChangeMe#2025')),
                'role' => 'super_admin',
                'email_verified_at' => now(),
            ]
        );

        // 2. Site Settings
        SiteSetting::firstOrCreate(
            ['id' => 1],
            [
                'site_name' => 'Subhkhabar',
                'tagline' => 'नेपाली मल्टिमिडिया समाचार, गहन विश्लेषण र भिडियो पत्रकारिता',
                'address' => 'सिनामंगल–९, काठमाडौं, नेपाल',
                'phone1' => '(९७७) १ ५९१९८७६',
                'phone2' => '(९७७) १ ४५८७७५४',
                'editorial_email' => 'editor@subhkhabar.com',
                'ads_email' => 'info@subhkhabar.com',
                'director' => 'राजकुमार शर्मा',
                'editor_in_chief' => 'रबिन लामिछाने',
                'registration_no' => '७३४६ / ०८३–८४',
            ]
        );

        // 3. Categories (includes प्रदेश)
        $categories = [
            ['slug' => 'politics', 'name_np' => 'राजनीति', 'name_en' => 'Politics', 'sort_order' => 1],
            ['slug' => 'province', 'name_np' => 'प्रदेश', 'name_en' => 'Provinces', 'sort_order' => 2],
            ['slug' => 'society', 'name_np' => 'समाज', 'name_en' => 'Society', 'sort_order' => 3],
            ['slug' => 'economy', 'name_np' => 'अर्थतन्त्र', 'name_en' => 'Economy', 'sort_order' => 4],
            ['slug' => 'news', 'name_np' => 'समाचार', 'name_en' => 'News', 'sort_order' => 5],
            ['slug' => 'international', 'name_np' => 'अन्तर्राष्ट्रिय', 'name_en' => 'International', 'sort_order' => 6],
            ['slug' => 'sports', 'name_np' => 'खेलकुद', 'name_en' => 'Sports', 'sort_order' => 7],
            ['slug' => 'entertainment', 'name_np' => 'मनोरञ्जन', 'name_en' => 'Entertainment', 'sort_order' => 8],
            ['slug' => 'tech', 'name_np' => 'प्रविधि', 'name_en' => 'Technology', 'sort_order' => 9],
            ['slug' => 'health', 'name_np' => 'स्वास्थ्य', 'name_en' => 'Health', 'sort_order' => 10],
            ['slug' => 'education', 'name_np' => 'शिक्षा', 'name_en' => 'Education', 'sort_order' => 11],
            ['slug' => 'tourism', 'name_np' => 'पर्यटन', 'name_en' => 'Tourism', 'sort_order' => 12],
            ['slug' => 'opinion', 'name_np' => 'विचार', 'name_en' => 'Opinion', 'sort_order' => 13],
            ['slug' => 'literature', 'name_np' => 'साहित्य', 'name_en' => 'Literature', 'sort_order' => 14],
            ['slug' => 'diaspora', 'name_np' => 'प्रवास', 'name_en' => 'Diaspora', 'sort_order' => 15],
            ['slug' => 'culture', 'name_np' => 'संस्कृति', 'name_en' => 'Culture', 'sort_order' => 16],
            ['slug' => 'interview', 'name_np' => 'अन्तर्वार्ता', 'name_en' => 'Interview', 'sort_order' => 17],
            ['slug' => 'world', 'name_np' => 'विश्व', 'name_en' => 'World', 'sort_order' => 18],
        ];
        $catMap = [];
        foreach ($categories as $c) {
            $catMap[$c['slug']] = Category::updateOrCreate(['slug' => $c['slug']], $c + ['is_active' => true]);
        }

        // 4. Author
        $author = Author::firstOrCreate(
            ['name' => 'प्रित कुमार थापा'],
            ['role' => 'वरिष्ठ संवाददाता', 'initials' => 'प्रि', 'bio' => 'हिमाली क्षेत्र, विकास र प्रदेश मामिलामा कलम चलाउनुहुन्छ।']
        );

        // 5. Complete Seed Articles (all homepage sections + all 7 provinces + multi-category pivot)
        $articles = [
            [
                'slug' => 'mustang-byd-vehicle-released',
                'title' => 'मुस्ताङमा सशस्त्र प्रहरी बलले समातेको ‘बीवाईडी’ गाडी फुकुवा',
                'excerpt' => 'कागजात प्रमाणीकरण र भन्सार रुजु पूरा भएपछि सीमा नाकाबाट सवारी सञ्चालन अनुमति दिइएको छ।',
                'content' => "मुस्ताङको लोमन्थाङ तथा कोरोला नाका क्षेत्रमा सुरक्षा जाँचका क्रममा रोकिएको विद्युतीय सवारी आवश्यक कानुनी प्रक्रिया पूरा भएपछि फुकुवा गरिएको छ।\n\nनेपाल–चीन सीमा व्यापार तथा धार्मिक पर्यटन प्रवर्द्धनमा यो नाका महत्त्वपूर्ण मानिन्छ।",
                'province' => 'gandaki',
                'kicker' => 'ब्रेकिङ अपडेट',
                'section_placement' => 'hero',
                'is_breaking' => true,
                'is_featured' => true,
                'image_url' => '/images/hero_mustang.jpg',
                'video_url' => 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
                'cats' => ['news', 'province', 'economy'],
                'views' => 48290,
            ],
            [
                'slug' => 'kathmandu-heritage-smart-corridor',
                'title' => 'काठमाडौं उपत्यकामा सम्पदा पदमार्ग र हरित यातायात विस्तारको गुरुयोजना सार्वजनिक',
                'excerpt' => 'बसन्तपुर, पाटन र भक्तपुरलाई जोड्ने विद्युतीय शटल र पैदल मार्ग निर्माण गरिने।',
                'content' => "काठमाडौं महानगर र ललितपुर–भक्तपुरका नगरपालिकाले संयुक्त रूपमा ऐतिहासिक सम्पदा क्षेत्रलाई सवारीमुक्त बनाउँदै विद्युतीय यातायात विस्तार गर्ने घोषणा गरेका छन्।",
                'province' => 'bagmati',
                'kicker' => 'विशेष रिपोर्ट',
                'section_placement' => 'featured_banner',
                'is_featured' => true,
                'image_url' => '/images/featured_kathmandu.jpg',
                'cats' => ['news', 'society', 'tourism'],
                'views' => 29450,
            ],
            [
                'slug' => 'digital-nepal-ai-education',
                'title' => 'विद्यालय तहमा कोडिङ र एआई साक्षरता विस्तार गर्न नयाँ डिजिटल पाठ्यक्रम',
                'excerpt' => 'सातै प्रदेशका सामुदायिक विद्यालयमा कम्प्युटर प्रयोगशाला र शिक्षक तालिम सुरु।',
                'content' => "शिक्षा तथा विज्ञान मन्त्रालयले आगामी शैक्षिक सत्रदेखि प्रविधिमैत्री पठनपाठन विस्तार गर्न प्रदेश सरकारसँग सहकार्य गर्ने भएको छ।",
                'province' => null,
                'section_placement' => 'science',
                'image_url' => '/images/khumbu_mountain.jpg',
                'cats' => ['tech', 'education', 'news'],
                'views' => 14800,
            ],
            [
                'slug' => 'koshi-tea-export-boost',
                'title' => 'कोशी प्रदेशमा चिया तथा अलैंची निर्यात बढाउन विशेष कृषि प्याकेज',
                'excerpt' => 'इलाम, पाँचथर र ताप्लेजुङका किसानलाई प्रशोधन र अन्तर्राष्ट्रिय बजारमा जोडिने।',
                'content' => "कोशी प्रदेश सरकारले पूर्वी पहाडको चिया र अलैंची उत्पादनलाई प्रत्यक्ष निर्यातमा जोड्न सहुलियतपूर्ण ऋण र प्रशोधन केन्द्र स्थापनाको योजना अघि सारेको छ।",
                'province' => 'koshi',
                'section_placement' => 'province',
                'image_url' => '/images/province_koshi.jpg',
                'cats' => ['province', 'economy'],
                'views' => 9210,
            ],
            [
                'slug' => 'madhesh-irrigation-expansion',
                'title' => 'मधेश प्रदेशका आठ जिल्लामा सौर्य सिंचाइ आयोजना विस्तार',
                'excerpt' => 'धनुषा, महोत्तरी र सिरहाका किसानलाई बाह्रै महिना पानीको सुविधा।',
                'content' => "सुक्खा याममा खेतीपाती प्रभावित हुन नदिन मधेश प्रदेशले सौर्य ऊर्जामा आधारित सिंचाइ विस्तार सुरु गरेको छ।",
                'province' => 'madhesh',
                'section_placement' => 'province',
                'image_url' => '/images/province_madhesh.jpg',
                'cats' => ['province', 'society'],
                'views' => 7400,
            ],
            [
                'slug' => 'bagmati-heritage-corridor',
                'title' => 'बागमती प्रदेशले रामेछाप–दोलखा–सिन्धुली पर्यटन मार्ग सुदृढ बनाउने',
                'excerpt' => 'सांस्कृतिक सम्पदा र सुनुवार–तामाङ–नेवाः गाउँ पर्यटनलाई प्राथमिकता।',
                'content' => "बागमती प्रदेशले पूर्वी पहाडी जिल्लाका ऐतिहासिक मार्ग, सांस्कृतिक बस्ती र कृषि उत्पादनलाई एकीकृत पर्यटन सर्किटमा जोड्ने निर्णय गरेको छ।",
                'province' => 'bagmati',
                'section_placement' => 'province',
                'image_url' => '/images/featured_kathmandu.jpg',
                'cats' => ['province', 'tourism', 'culture'],
                'views' => 11890,
            ],
            [
                'slug' => 'lumbini-heritage-tourism',
                'title' => 'लुम्बिनी–तिलौराकोट पदमार्ग र डिजिटल गाइड सेवा सुरु',
                'excerpt' => 'बुद्ध जन्मस्थल क्षेत्रको भ्रमणलाई थप सहज र आधुनिक बनाइँदै।',
                'content' => "अन्तर्राष्ट्रिय पर्यटकलाई लक्षित गर्दै लुम्बिनी विकास कोषले बहुभाषिक डिजिटल गाइड सेवा सुरु गरेको छ।",
                'province' => 'lumbini',
                'section_placement' => 'province',
                'image_url' => '/images/province_lumbini.jpg',
                'cats' => ['province', 'tourism'],
                'views' => 6120,
            ],
            [
                'slug' => 'karnali-rara-connectivity',
                'title' => 'कर्णाली प्रदेशमा रारा र शे–फोक्सुण्डो पदमार्ग स्तरोन्नति',
                'excerpt' => 'पर्वतीय पर्यटनसँगै जडीबुटी प्रशोधन उद्योग प्रवर्द्धन गरिने।',
                'content' => "कर्णाली प्रदेश सरकारले सडक सुरक्षा, होमस्टे प्रवर्द्धन र स्थानीय जडीबुटी ब्रान्डिङका लागि बजेट छुट्याएको छ।",
                'province' => 'karnali',
                'section_placement' => 'province',
                'image_url' => '/images/khumbu_mountain.jpg',
                'cats' => ['province', 'tourism'],
                'views' => 5950,
            ],
            [
                'slug' => 'sudurpashchim-khaptad-trail',
                'title' => 'सुदूरपश्चिममा खप्तड–बडीमालिका धार्मिक पर्यटन अभियान',
                'excerpt' => 'हवाई सेवा र होमस्टे विस्तारसँगै आन्तरिक पर्यटक बढ्दै।',
                'content' => "सुदूरपश्चिम प्रदेश सरकारले खप्तड राष्ट्रिय निकुञ्ज र धार्मिक स्थलहरूलाई जोड्ने वार्षिक महोत्सव घोषणा गरेको छ।",
                'province' => 'sudurpashchim',
                'section_placement' => 'province',
                'image_url' => '/images/ocean_horizon.jpg',
                'cats' => ['province', 'culture'],
                'views' => 4820,
            ],
            [
                'slug' => 'sunuwar-shyandar-pidar-festival',
                'title' => 'सुनुवार (कोइँच) समुदायको श्याँदर पिदार पर्व र कोइँच भाषा संरक्षण अभियान',
                'excerpt' => 'रामेछाप, ओखलढुंगा र दोलखामा मुक्दुम दर्शन र जेन्तिचा लिपि प्रवर्द्धनका कार्यक्रम।',
                'content' => "वल्लो किराँत क्षेत्रका आदिम निवासी सुनुवार (कोइँच) समुदायले सामूहिक श्याँदर सिल नृत्य, ढोल–झ्याम्टा र पितृ–प्रकृतिपूजासहित श्याँदर पिदार पर्व भव्य रूपमा मनाएका छन्।\n\nनयाँ पुस्तालाई कोइँच भाषा र जेन्तिचा लिपिमा साक्षर बनाउन डिजिटल पाठशाला र प्रकाशन कार्य तीव्र पारिएको छ।",
                'province' => 'bagmati',
                'section_placement' => 'culture',
                'image_url' => '/images/province_koshi.jpg',
                'cats' => ['culture', 'society', 'province'],
                'views' => 12650,
            ],
            [
                'slug' => 'nepal-cricket-asia-cup-prep',
                'title' => 'नेपाली राष्ट्रिय क्रिकेट टोलीको विशेष बन्द प्रशिक्षण सुरु',
                'excerpt' => 'ब्याटिङ र डेथ ओभर बलिङ सुधारका लागि विदेशी प्रशिक्षक टोली काठमाडौंमा।',
                'content' => "आगामी अन्तर्राष्ट्रिय शृङ्खलालाई लक्षित गर्दै कीर्तिपुर र मूलपानी मैदानमा अभ्यास सत्र सुरु गरिएको छ।",
                'province' => 'bagmati',
                'section_placement' => 'sports_main',
                'image_url' => '/images/featured_kathmandu.jpg',
                'cats' => ['sports', 'news'],
                'views' => 18340,
            ],
            [
                'slug' => 'football-youth-league-launch',
                'title' => 'सातै प्रदेशबाट युथ फुटबल लिग सुरु गर्ने तयारी',
                'excerpt' => 'ग्रामीण प्रतिभा पहिचानका लागि जिल्ला छनोट प्रतियोगिता घोषणा।',
                'content' => "युवा खेलाडीलाई दीर्घकालीन प्रशिक्षण र खेल अनुभव दिन अखिल नेपाल फुटबल संघले प्रादेशिक लिगको खाका सार्वजनिक गरेको छ।",
                'province' => null,
                'section_placement' => 'sports_main',
                'image_url' => '/images/province_lumbini.jpg',
                'cats' => ['sports'],
                'views' => 8900,
            ],
            [
                'slug' => 'global-clean-energy-summit',
                'title' => 'अन्तर्राष्ट्रिय स्वच्छ ऊर्जा सम्मेलनमा नेपालको जलविद्युत सम्भावनाको चर्चा',
                'excerpt' => 'दक्षिण एसियाली ऊर्जा व्यापार र हरित लगानीमा सहकार्यको प्रतिबद्धता।',
                'content' => "विश्वव्यापी कार्बन न्यूनीकरण अभियानमा नेपालको स्वच्छ जलविद्युतले महत्त्वपूर्ण योगदान दिन सक्ने निष्कर्ष सम्मेलनले निकालेको छ।",
                'province' => null,
                'section_placement' => 'world',
                'image_url' => '/images/ocean_horizon.jpg',
                'cats' => ['world', 'international', 'economy'],
                'views' => 7640,
            ],
            [
                'slug' => 'editorial-local-governance-review',
                'title' => 'स्थानीय तहको सेवा प्रवाह र डिजिटल पारदर्शिता: अबको बाटो',
                'excerpt' => '७५३ वटै पालिकाले नागरिक सेवालाई अनलाइन प्रणालीमा जोड्दा भ्रष्टाचार न्यूनीकरण हुने।',
                'content' => "संघीयताको मुख्य आधार मानिने स्थानीय तहमा प्रविधिमैत्री सेवा, सार्वजनिक सुनुवाइ र वित्तीय अनुशासन सुदृढ बनाउनु आजको आवश्यकता हो।",
                'province' => null,
                'section_placement' => 'interview',
                'image_url' => '/images/province_madhesh.jpg',
                'cats' => ['opinion', 'interview', 'politics'],
                'views' => 6520,
            ],
        ];

        foreach ($articles as $a) {
            $catSlugs = $a['cats'];
            unset($a['cats']);
            $art = Article::updateOrCreate(
                ['slug' => $a['slug']],
                $a + [
                    'author_id' => $author->id,
                    'author_name' => $author->name,
                    'status' => 'published',
                    'published_date_np' => 'बिहिबार, असोज २, २०८२',
                    'tags' => ['नेपाल', 'ताजा समाचार'],
                    'seo_title' => $a['title'] . ' | Subhkhabar',
                    'seo_description' => $a['excerpt'],
                ]
            );
            $catIds = collect($catSlugs)->map(fn ($s) => $catMap[$s]->id ?? null)->filter()->all();
            $art->categories()->sync($catIds);
        }

        // 6. Bilingual Cultures (includes सुनुवार / कोइँच first & prominently)
        $cultures = [
            [
                'slug' => 'sunuwar-koinch',
                'name_np' => 'सुनुवार (कोइँच)',
                'name_en' => 'Sunuwar (Koinch)',
                'group_key' => 'janajati',
                'region_np' => 'रामेछाप, ओखलढुंगा, दोलखा, सिन्धुली, खोटाङ (वल्लो किराँत)',
                'region_en' => 'Ramechhap, Okhaldhunga, Dolakha, Sindhuli, Khotang (Wallo Kirat)',
                'language_np' => 'कोइँच (सुनुवार) भाषा — जेन्तिचा (कोइँच) लिपि तथा देवनागरी',
                'language_en' => 'Koinch (Sunuwar) language — Jenticha & Devanagari scripts',
                'festivals_np' => 'श्याँदर पिदार (उधौली र उभौली), मेसुवा, फोलष्याँदर',
                'festivals_en' => 'Shyandar Pidar (Udhauli & Ubhauli), Mesuwa, Pholshyandar',
                'tradition_np' => 'नासो (पुरोहित) परम्परा, मुक्दुम दर्शन, श्याँदर सिल नृत्य, ढोल–झ्याम्टा',
                'tradition_en' => 'Naso priesthood, Mukdum oral lore, Shyandar Sil dance, drums & cymbals',
                'description_np' => 'सुनुवार (मौलिक नाम: कोइँच) नेपालको वल्लो किराँत क्षेत्र—लिखु र सुनकोशी नदी आसपासका रामेछाप, ओखलढुंगा, दोलखा, सिन्धुली र खोटाङ—मा आदिम कालदेखि बसोबास गर्दै आएको समृद्ध आदिवासी जनजाति समुदाय हो। प्रकृतिपूजा र पितृपूजामा आधारित मुक्दुम दर्शन, नासो परम्परा, कोइँच भाषा र जेन्तिचा लिपि सुनुवार पहिचानका मूल आधार हुन्। बैशाखे पूर्णिमा र मंसिरे पूर्णिमामा मनाइने श्याँदर पिदार पर्वमा ढोल र झ्याम्टाको तालमा सामूहिक श्याँदर सिल नाचिन्छ।',
                'description_en' => 'The Sunuwar (endonym: Koinch) are an indigenous Kirat nationality native to the Wallo Kirat region along the Likhu and Sunkoshi river basins (Ramechhap, Okhaldhunga, Dolakha, Sindhuli, and Khotang). Grounded in Mukdum philosophy, Naso spiritual leadership, Koinch language, and Jenticha script, their heritage shines through Shyandar Pidar festivals and communal Shyandar Sil dances.',
            ],
            [
                'slug' => 'newar',
                'name_np' => 'नेवार (नेवाः)',
                'name_en' => 'Newar (Newa)',
                'group_key' => 'janajati',
                'region_np' => 'काठमाडौं उपत्यका तथा प्रमुख ऐतिहासिक सहरहरू',
                'region_en' => 'Kathmandu Valley & historic hill towns',
                'language_np' => 'नेपाल भाषा (रञ्जना तथा प्रचलित लिपि)',
                'language_en' => 'Nepal Bhasha (Ranjana & Prachalit scripts)',
                'festivals_np' => 'इन्द्रजात्रा, बिस्केट जात्रा, म्हः पूजा, गाईजात्रा, यमरी पुन्हि',
                'festivals_en' => 'Indra Jatra, Bisket Jatra, Mha Puja, Gai Jatra, Yomari Punhi',
                'tradition_np' => 'हाँकुपटासी, लाखे नाच, धिमे बाजा र समयबजी',
                'tradition_en' => 'Haku Patasi, Lakhe dance, Dhime drums, Samay Baji',
                'description_np' => 'नेवाः समुदाय काठमाडौं उपत्यकाको प्राचीन सभ्यता, वास्तुकला, काष्ठकला र जात्रा संस्कृतिको प्रमुख संवाहक हो।',
                'description_en' => 'Historical custodians of Kathmandu Valley civilization, pagoda architecture, and vibrant jatra heritage.',
            ],
            [
                'slug' => 'tamang',
                'name_np' => 'तामाङ',
                'name_en' => 'Tamang',
                'group_key' => 'janajati',
                'region_np' => 'बागमती वरिपरिका पहाडी जिल्लाहरू',
                'region_en' => 'Mid-hills surrounding Bagmati',
                'language_np' => 'तामाङ भाषा (ताम्यिग लिपि)',
                'language_en' => 'Tamang language (Tamyig script)',
                'festivals_np' => 'सोनाम ल्होछार, बुद्ध जयन्ती',
                'festivals_en' => 'Sonam Lhosar, Buddha Jayanti',
                'tradition_np' => 'डम्फु, तामाङ सेलो र म्हेन्दोमाया',
                'tradition_en' => 'Damphu drum, Tamang Selo, Mhendomaya dance',
                'description_np' => 'बौद्ध धर्म, डम्फु संगीत र सेलो गीतका लागि प्रसिद्ध तामाङ समुदायको विशिष्ट सांस्कृतिक पहिचान छ।',
                'description_en' => 'Renowned for Himalayan Buddhism, Damphu percussion, and expressive Tamang Selo folk traditions.',
            ],
            [
                'slug' => 'tharu',
                'name_np' => 'थारु',
                'name_en' => 'Tharu',
                'group_key' => 'janajati',
                'region_np' => 'तराईका सम्पूर्ण जिल्ला',
                'region_en' => 'Across the Terai plains',
                'language_np' => 'थारु भाषा',
                'language_en' => 'Tharu language',
                'festivals_np' => 'माघी, जितिया, अष्टिम्की',
                'festivals_en' => 'Maghi, Jitiya, Ashtimki',
                'tradition_np' => 'सखिया नाच, भित्ते चित्रकला र ढिक्री परिकार',
                'tradition_en' => 'Sakhiya dance, mud wall murals, Dhikri cuisine',
                'description_np' => 'तराईका प्राचीन आदिवासी थारु समुदाय प्राकृतिक सन्तुलन र बडघर नेतृत्व प्रणालीका लागि प्रसिद्ध छन्।',
                'description_en' => 'Indigenous to the Terai lowlands, preserving eco-friendly architecture and Badghar community leadership.',
            ],
            [
                'slug' => 'rai-kirat',
                'name_np' => 'राई (किराँत)',
                'name_en' => 'Rai (Kirat)',
                'group_key' => 'janajati',
                'region_np' => 'खोटाङ, भोजपुर, सोलुखुम्बु, संखुवासभा (माझ किराँत)',
                'region_en' => 'Khotang, Bhojpur, Solukhumbu, Sankhuwasabha',
                'language_np' => 'बान्तवा, चाम्लिङ, थुलुङ, बाहिङ लगायत २८+ मातृभाषा',
                'language_en' => 'Bantawa, Chamling, Thulung, Bahing & 28+ languages',
                'festivals_np' => 'साकेला उभौली र उधौली',
                'festivals_en' => 'Sakela Ubhauli & Udhauli',
                'tradition_np' => 'मुन्धुम, सिली नाच र ढोल–झ्याम्टा',
                'tradition_en' => 'Mundhum lore, Sili dance, drums & cymbals',
                'description_np' => 'माझ किराँतका आदिवासी राई समुदाय प्रकृतिपूजा, मुन्धुम र साकेला नृत्यमार्फत समृद्ध सांस्कृतिक परम्परा जोगाइरहेका छन्।',
                'description_en' => 'Rai communities preserve diverse Kirat languages, Mundhum oral traditions, and communal Sakela dances.',
            ],
            [
                'slug' => 'limbu-yakthung',
                'name_np' => 'लिम्बू (याक्थुङ)',
                'name_en' => 'Limbu (Yakthung)',
                'group_key' => 'janajati',
                'region_np' => 'ताप्लेजुङ, पाँचथर, इलाम, तेह्रथुम (पल्लो किराँत)',
                'region_en' => 'Taplejung, Panchthar, Ilam, Terhathum',
                'language_np' => 'लिम्बू भाषा (सिरिजंगा लिपि)',
                'language_en' => 'Limbu language (Sirijunga script)',
                'festivals_np' => 'चासोक तङनाम, कक्फेक्वा तङनाम',
                'festivals_en' => 'Chasok Tangnam, Kakphekwa Tangnam',
                'tradition_np' => 'च्याब्रुङ (केःलाङ), धान नाच (याःलाङ), पालाम',
                'tradition_en' => 'Chyabrung drum dance, Dhan Nach, Palam songs',
                'description_np' => 'पूर्वी नेपालको पल्लो किराँत क्षेत्रका याक्थुङ लिम्बू समुदाय सिरिजंगा लिपि र मुन्धुम दर्शनका धनी छन्।',
                'description_en' => 'The Yakthung Limbu maintain the Sirijunga script, Mundhum philosophy, and iconic Chyabrung dances.',
            ],
            [
                'slug' => 'magar',
                'name_np' => 'मगर',
                'name_en' => 'Magar',
                'group_key' => 'janajati',
                'region_np' => 'पाल्पा, रोल्पा, रुकुम, तनहुँ, स्याङ्जा लगायत मध्यपहाड',
                'region_en' => 'Palpa, Rolpa, Rukum, Tanahun & mid-hills',
                'language_np' => 'मगर ढुट, खाम र काइके भाषा (अक्खा लिपि)',
                'language_en' => 'Magar Dhut, Kham & Kaike languages',
                'festivals_np' => 'माघे संक्रान्ति, भूम्या पर्व',
                'festivals_en' => 'Maghe Sankranti, Bhumya festival',
                'tradition_np' => 'मारुनी, कौडा, हुर्रा र सालैजो',
                'tradition_en' => 'Maruni, Kauda, Hurra & Salaijo folk dances',
                'description_np' => 'नेपालको सबैभन्दा ठूलो आदिवासी जनजाति समुदायमध्येको मगर समुदाय वीरता, लोकसंगीत र सामाजिक एकताका लागि चिनिन्छ।',
                'description_en' => 'One of Nepal’s largest indigenous nationalities, celebrated for vibrant folk music and resilience.',
            ],
            [
                'slug' => 'gurung-tamu',
                'name_np' => 'गुरुङ (तमु)',
                'name_en' => 'Gurung (Tamu)',
                'group_key' => 'janajati',
                'region_np' => 'कास्की, लमजुङ, गोरखा, मनाङ, स्याङ्जा',
                'region_en' => 'Kaski, Lamjung, Gorkha, Manang, Syangja',
                'language_np' => 'तमु क्वाई (गुरुङ भाषा)',
                'language_en' => 'Tamu Kyi (Gurung language)',
                'festivals_np' => 'तमु ल्होसार',
                'festivals_en' => 'Tamu Lhosar',
                'tradition_np' => 'रोधी, घाँटु र सोरठी नाच',
                'tradition_en' => 'Rodhi tradition, Ghatu & Sorathi dances',
                'description_np' => 'अन्नपूर्ण र मनास्लु क्षेत्रका तमु समुदाय रोधी संस्कृति र अतिथि सत्कारका लागि विश्वप्रसिद्ध छन्।',
                'description_en' => 'Known across the Annapurna region for warm hospitality, Rodhi gatherings, and Ghatu dances.',
            ],
            [
                'slug' => 'maithil-madhesi',
                'name_np' => 'मैथिल / मधेशी समुदाय',
                'name_en' => 'Maithil / Madhesi Heritage',
                'group_key' => 'madhesi',
                'region_np' => 'मधेश प्रदेश तथा पूर्वी/मध्य तराई',
                'region_en' => 'Madhesh Province & eastern/central Terai',
                'language_np' => 'मैथिली, भोजपुरी, अवधी भाषा',
                'language_en' => 'Maithili, Bhojpuri, Awadhi languages',
                'festivals_np' => 'छठ, विवाह पञ्चमी, समा चकेवा, होली',
                'festivals_en' => 'Chhath, Bibaha Panchami, Sama Chakewa, Holi',
                'tradition_np' => 'मिथिला कला, लोकगीत र जट–जटिन',
                'tradition_en' => 'Mithila painting, folk music & Jat-Jatin',
                'description_np' => 'जनकपुरधामको प्राचीन मिथिला सभ्यता, कला, साहित्य र छठ पर्वले नेपालको सांस्कृतिक गौरव बढाएको छ।',
                'description_en' => 'Home to ancient Mithila art, classical literature, and the iconic Chhath solar festival.',
            ],
            [
                'slug' => 'khas-arya',
                'name_np' => 'खस–आर्य समुदाय',
                'name_en' => 'Khas-Arya Community',
                'group_key' => 'khas_arya',
                'region_np' => 'कर्णाली, सुदूरपश्चिम तथा देशभर',
                'region_en' => 'Karnali, Sudurpashchim & nationwide',
                'language_np' => 'नेपाली (खस भाषा)',
                'language_en' => 'Nepali (Khas language)',
                'festivals_np' => 'दशैं, तिहार, गौरा पर्व, तीज',
                'festivals_en' => 'Dashain, Tihar, Gaura Parva, Teej',
                'tradition_np' => 'देउडा, पञ्चेबाजा, भजन र बालन',
                'tradition_en' => 'Deuda, Panche Baja, Bhajan & Balan',
                'description_np' => 'कर्णाली उपत्यकाको सिंजा सभ्यताबाट विकसित खस भाषा र देउडा संस्कृति नेपाली साहित्यको आधारस्तम्भ हो।',
                'description_en' => 'Rooted in the historic Sinja Valley civilization, shaping Nepali literature, Deuda, and Panche Baja.',
            ],
        ];
        foreach ($cultures as $cul) {
            Culture::updateOrCreate(['slug' => $cul['slug']], $cul);
        }

        // 7. All Ad Slots
        $adSlots = [
            ['position' => 'header', 'title' => 'हेडर विज्ञापन', 'size_label' => '1320 × 90'],
            ['position' => 'banner_1320x100_a', 'title' => 'ब्यानर विज्ञापन A', 'size_label' => '1320 × 100'],
            ['position' => 'banner_1320x100_b', 'title' => 'ब्यानर विज्ञापन B', 'size_label' => '1320 × 100'],
            ['position' => 'banner_1320x100_c', 'title' => 'ब्यानर विज्ञापन C', 'size_label' => '1320 × 100'],
            ['position' => 'sidebar_360x480_science', 'title' => 'विज्ञान साइडबार विज्ञापन', 'size_label' => '360 × 480'],
            ['position' => 'sidebar_360x480_culture', 'title' => 'संस्कृति साइडबार विज्ञापन', 'size_label' => '360 × 480'],
            ['position' => 'square_400x410_sports_1', 'title' => 'खेलकुद विज्ञापन १', 'size_label' => '400 × 410'],
            ['position' => 'square_400x410_sports_2', 'title' => 'खेलकुद विज्ञापन २', 'size_label' => '400 × 410'],
            ['position' => 'footer', 'title' => 'फुटर विज्ञापन', 'size_label' => '1320 × 100'],
        ];
        foreach ($adSlots as $ad) {
            Advertisement::firstOrCreate(['position' => $ad['position']], $ad + ['is_active' => true]);
        }

        // 8. Rich Multimedia Samples (videos, shorts, podcasts, galleries)
        $media = [
            ['title' => 'नेपालको संघीयता र प्रदेश विकासको समीक्षा', 'kind' => 'video', 'group_key' => 'khula_bahas', 'group_label_np' => 'खुला बहस', 'thumbnail_url' => '/images/khumbu_mountain.jpg', 'media_url' => 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', 'duration' => '18:40'],
            ['title' => 'मुस्ताङ–कोरोला नाका: व्यापार र पर्यटनको भविष्य', 'kind' => 'video', 'group_key' => 'ground_report', 'group_label_np' => 'ग्राउन्ड रिपोर्ट', 'thumbnail_url' => '/images/hero_mustang.jpg', 'media_url' => 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', 'duration' => '12:15'],
            ['title' => 'सुनुवार (कोइँच) श्याँदर पिदार पर्वको सांस्कृतिक झलक', 'kind' => 'video', 'group_key' => 'culture_video', 'group_label_np' => 'संस्कृति फिचर', 'thumbnail_url' => '/images/province_koshi.jpg', 'media_url' => 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', 'duration' => '09:50'],
            ['title' => 'काठमाडौं सम्पदा पदमार्ग फोटो फिचर', 'kind' => 'gallery', 'group_key' => 'photo_gallery', 'group_label_np' => 'फोटो ग्यालरी', 'thumbnail_url' => '/images/featured_kathmandu.jpg', 'media_url' => null, 'duration' => '14 फोटो'],
            ['title' => 'नेपालको अर्थतन्त्र र डिजिटल बैंकिङ संवाद', 'kind' => 'podcast', 'group_key' => 'podcast', 'group_label_np' => 'पडकास्ट', 'thumbnail_url' => '/images/province_madhesh.jpg', 'media_url' => null, 'duration' => '26:10'],
            ['title' => 'लुम्बिनी पर्यटन पुनरुत्थान विशेष कुराकानी', 'kind' => 'podcast', 'group_key' => 'podcast', 'group_label_np' => 'पडकास्ट', 'thumbnail_url' => '/images/province_lumbini.jpg', 'media_url' => null, 'duration' => '21:05'],
            ['title' => '६० सेकेन्डमा आजका मुख्य ५ समाचार', 'kind' => 'short', 'group_key' => 'shorts', 'group_label_np' => 'शर्ट्स', 'thumbnail_url' => '/images/hero_mustang.jpg', 'media_url' => 'https://www.youtube.com/shorts/aqz-KE-bpKQ', 'duration' => '00:58'],
            ['title' => 'रारा तालको मनमोहक बिहानी दृश्य', 'kind' => 'short', 'group_key' => 'shorts', 'group_label_np' => 'शर्ट्स', 'thumbnail_url' => '/images/khumbu_mountain.jpg', 'media_url' => 'https://www.youtube.com/shorts/aqz-KE-bpKQ', 'duration' => '00:45'],
            ['title' => 'खप्तड राष्ट्रिय निकुञ्ज पदयात्रा रील', 'kind' => 'short', 'group_key' => 'shorts', 'group_label_np' => 'शर्ट्स', 'thumbnail_url' => '/images/ocean_horizon.jpg', 'media_url' => 'https://www.youtube.com/shorts/aqz-KE-bpKQ', 'duration' => '00:52'],
            ['title' => 'इलाम चियाबारीको शरद मौसम', 'kind' => 'short', 'group_key' => 'shorts', 'group_label_np' => 'शर्ट्स', 'thumbnail_url' => '/images/province_koshi.jpg', 'media_url' => 'https://www.youtube.com/shorts/aqz-KE-bpKQ', 'duration' => '00:40'],
        ];
        foreach ($media as $idx => $m) {
            MediaItem::firstOrCreate(
                ['title' => $m['title']],
                $m + ['published_date_np' => 'असोज २, २०८२', 'sort_order' => $idx + 1, 'is_active' => true]
            );
        }
    }
}
