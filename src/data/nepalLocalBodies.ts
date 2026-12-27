import type { ProvinceSlug } from '../types/portal';

export interface PalikaRecord {
  nameNp: string;
  nameEn: string;
  typeNp: 'महानगरपालिका' | 'उपमहानगरपालिका' | 'नगरपालिका' | 'गाउँपालिका';
  wards: number;
  highlightNp: string;
}

export interface DistrictRecord {
  nameNp: string;
  nameEn: string;
  hqNp: string;
  totalPalikas: number;
  palikas: PalikaRecord[];
}

export interface ProvinceRecord {
  slug: ProvinceSlug;
  nameNp: string;
  nameEn: string;
  capitalNp: string;
  districtsCount: number;
  palikasCount: number;
  summaryNp: string;
  districts: DistrictRecord[];
}

export const NEPAL_PROVINCES: ProvinceRecord[] = [
  {
    slug: 'koshi',
    nameNp: 'कोशी प्रदेश',
    nameEn: 'Koshi Province',
    capitalNp: 'विराटनगर',
    districtsCount: 14,
    palikasCount: 137,
    summaryNp: 'सगरमाथादेखि केचनासम्म फैलिएको कोशी प्रदेश कृषि, उद्योग, चिया र पर्वतीय पर्यटनको मुख्य केन्द्र हो।',
    districts: [
      {
        nameNp: 'मोरङ', nameEn: 'Morang', hqNp: 'विराटनगर', totalPalikas: 17,
        palikas: [
          { nameNp: 'विराटनगर', nameEn: 'Biratnagar', typeNp: 'महानगरपालिका', wards: 19, highlightNp: 'कोशी प्रदेशको राजधानी तथा पूर्वी नेपालको प्रमुख औद्योगिक र व्यापारिक सहर।' },
          { nameNp: 'बेलबारी', nameEn: 'Belbari', typeNp: 'नगरपालिका', wards: 11, highlightNp: 'पूर्व–पश्चिम राजमार्गमा अवस्थित कृषि, शिक्षा र सहरी विस्तारको केन्द्र।' },
          { nameNp: 'सुन्दरहरैंचा', nameEn: 'Sundarharaicha', typeNp: 'नगरपालिका', wards: 12, highlightNp: 'गोठगाउँ र आसपासको शैक्षिक तथा आवास क्षेत्र।' },
          { nameNp: 'पथरी शनिश्चरे', nameEn: 'Pathari Shanishchare', typeNp: 'नगरपालिका', wards: 10, highlightNp: 'बहुसांस्कृतिक बस्ती र कृषि व्यापारिक नाका।' },
          { nameNp: 'रंगेली', nameEn: 'Rangeli', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'ऐतिहासिक मोरङको पुरानो सदरमुकाम र संसारीमाई मन्दिर क्षेत्र।' },
          { nameNp: 'उर्लाबारी', nameEn: 'Urlabari', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'पूर्वी मोरङको व्यापारिक तथा शैक्षिक केन्द्र।' },
          { nameNp: 'लेटाङ', nameEn: 'Letang', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'चुरे फेदीमा अवस्थित हरियाली र सुन्तला खेती।' },
          { nameNp: 'रतुवामाई', nameEn: 'Ratuwamai', typeNp: 'नगरपालिका', wards: 10, highlightNp: 'कृषि उत्पादन र रतुवा नदी तटको बस्ती।' },
          { nameNp: 'सुनवर्षी', nameEn: 'Sunwarshi', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'दक्षिणी मोरङको धान र कृषि उत्पादन क्षेत्र।' },
          { nameNp: 'कटहरी', nameEn: 'Katahari', typeNp: 'गाउँपालिका', wards: 7, highlightNp: 'विराटनगर निकट औद्योगिक तथा तरकारी खेती क्षेत्र।' },
          { nameNp: 'बुढीगंगा', nameEn: 'Budhiganga', typeNp: 'गाउँपालिका', wards: 7, highlightNp: 'औद्योगिक कोरिडोर र चिकित्सा शिक्षालय क्षेत्र।' },
          { nameNp: 'कानेपोखरी', nameEn: 'Kanepokhari', typeNp: 'गाउँपालिका', wards: 7, highlightNp: 'जंगल किनारको शान्त कृषि तथा सिमसार क्षेत्र।' },
        ],
      },
      {
        nameNp: 'सुनसरी', nameEn: 'Sunsari', hqNp: 'इनरुवा', totalPalikas: 12,
        palikas: [
          { nameNp: 'धरान', nameEn: 'Dharan', typeNp: 'उपमहानगरपालिका', wards: 20, highlightNp: 'सुन्दर पहाडी फेदी, शिक्षा, स्वास्थ्य र बहुसांस्कृतिक सद्भावको सहर।' },
          { nameNp: 'इटहरी', nameEn: 'Itahari', typeNp: 'उपमहानगरपालिका', wards: 20, highlightNp: 'पूर्वी नेपालको मुख्य यातायात जंक्सन र तीव्र सहरी व्यापार केन्द्र।' },
          { nameNp: 'इनरुवा', nameEn: 'Inaruwa', typeNp: 'नगरपालिका', wards: 10, highlightNp: 'सुनसरीको सदरमुकाम तथा कृषि बजार।' },
          { nameNp: 'दुहबी', nameEn: 'Duhabi', typeNp: 'नगरपालिका', wards: 12, highlightNp: 'विराटनगर–इटहरी औद्योगिक कोरिडोर।' },
          { nameNp: 'रामधुनी', nameEn: 'Ramdhuni', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'धार्मिक रामधुनी वन र कृषि बस्ती।' },
          { nameNp: 'बराहक्षेत्र', nameEn: 'Barahakshetra', typeNp: 'नगरपालिका', wards: 11, highlightNp: 'प्रसिद्ध बराहक्षेत्र धाम र कोशी नदी किनार।' },
          { nameNp: 'कोशी', nameEn: 'Koshi', typeNp: 'गाउँपालिका', wards: 8, highlightNp: 'कोशी टप्पु वन्यजन्तु आरक्ष प्रवेश क्षेत्र।' },
        ],
      },
      {
        nameNp: 'झापा', nameEn: 'Jhapa', hqNp: 'भद्रपुर', totalPalikas: 15,
        palikas: [
          { nameNp: 'दमक', nameEn: 'Damak', typeNp: 'नगरपालिका', wards: 10, highlightNp: 'पश्चिम झापाको प्रमुख व्यापारिक तथा शैक्षिक केन्द्र।' },
          { nameNp: 'बिर्तामोड', nameEn: 'Birtamod', typeNp: 'नगरपालिका', wards: 10, highlightNp: 'पूर्वी झापाको व्यापार, बैंकिङ र स्वास्थ्य हब।' },
          { nameNp: 'मेचीनगर', nameEn: 'Mechinagar', typeNp: 'नगरपालिका', wards: 15, highlightNp: 'काँकडभिट्टा पूर्वी सीमा नाका र चिया बगान।' },
          { nameNp: 'भद्रपुर', nameEn: 'Bhadrapur', typeNp: 'नगरपालिका', wards: 10, highlightNp: 'सदरमुकाम, विमानस्थल र ऐतिहासिक व्यापार केन्द्र।' },
          { nameNp: 'कनकाई', nameEn: 'Kankai', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'जामुनखाडी सिमसार र माईधाम धार्मिक क्षेत्र।' },
          { nameNp: 'अर्जुनधारा', nameEn: 'Arjundhara', typeNp: 'नगरपालिका', wards: 11, highlightNp: 'पूर्वको पशुपतिनाथ मानिने अर्जुनधारा जलेश्वर धाम।' },
          { nameNp: 'शिवसताक्षी', nameEn: 'Shivasatakshi', typeNp: 'नगरपालिका', wards: 11, highlightNp: 'सताक्षीधाम र दोमुखा पर्यटकीय स्थल।' },
          { nameNp: 'कचनकवल', nameEn: 'Kachankawal', typeNp: 'गाउँपालिका', wards: 7, highlightNp: 'नेपालको सबैभन्दा होचो भूभाग केचना (५८ मिटर)।' },
        ],
      },
      {
        nameNp: 'इलाम', nameEn: 'Ilam', hqNp: 'इलाम', totalPalikas: 10,
        palikas: [
          { nameNp: 'इलाम', nameEn: 'Ilam', typeNp: 'नगरपालिका', wards: 12, highlightNp: 'विश्वप्रसिद्ध चिया बगान, हरियाली पहाड र माईपोखरी।' },
          { nameNp: 'सूर्योदय', nameEn: 'Suryodaya', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'कन्याम, अन्तु डाँडा सूर्योदय र नगदेबाली।' },
          { nameNp: 'देउमाई', nameEn: 'Deumai', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'कृषि, पशुपालन र रमणीय पहाडी भूभाग।' },
          { nameNp: 'माई', nameEn: 'Mai', typeNp: 'नगरपालिका', wards: 10, highlightNp: 'चुरे र माईखोला क्षेत्रको बस्ती।' },
        ],
      },
      {
        nameNp: 'ताप्लेजुङ', nameEn: 'Taplejung', hqNp: 'फुङलिङ', totalPalikas: 9,
        palikas: [
          { nameNp: 'फुङलिङ', nameEn: 'Phungling', typeNp: 'नगरपालिका', wards: 11, highlightNp: 'पाथीभरा देवी मन्दिर र कञ्चनजंघा पदमार्ग प्रवेशद्वार।' },
          { nameNp: 'फक्ताङलुङ', nameEn: 'Phaktanglung', typeNp: 'गाउँपालिका', wards: 7, highlightNp: 'कञ्चनजंघा हिमशृंखला र वालुङ संस्कृति।' },
        ],
      },
      {
        nameNp: 'पाँचथर', nameEn: 'Panchthar', hqNp: 'फिदिम', totalPalikas: 8,
        palikas: [
          { nameNp: 'फिदिम', nameEn: 'Phidim', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'लिम्बु सांस्कृतिक पहिचान र पाँचथरको व्यापारिक केन्द्र।' },
          { nameNp: 'हिलिहाङ', nameEn: 'Hilihang', typeNp: 'गाउँपालिका', wards: 7, highlightNp: 'ऐतिहासिक हिलिहाङ दरबार र अलैंची खेती।' },
        ],
      },
      {
        nameNp: 'सोलुखुम्बु', nameEn: 'Solukhumbu', hqNp: 'सल्लेरी', totalPalikas: 8,
        palikas: [
          { nameNp: 'सोलुदुधकुण्ड', nameEn: 'Solududhkunda', typeNp: 'नगरपालिका', wards: 11, highlightNp: 'सदरमुकाम सल्लेरी र दुधकुण्ड धार्मिक ताल।' },
          { nameNp: 'खुम्बु पासाङल्हामु', nameEn: 'Khumbu Pasanglhamu', typeNp: 'गाउँपालिका', wards: 5, highlightNp: 'विश्वको सर्वोच्च शिखर सगरमाथा, नाम्चे र शेर्पा संस्कृति।' },
        ],
      },
      {
        nameNp: 'संखुवासभा', nameEn: 'Sankhuwasabha', hqNp: 'खाँदबारी', totalPalikas: 10,
        palikas: [
          { nameNp: 'खाँदबारी', nameEn: 'Khandbari', typeNp: 'नगरपालिका', wards: 11, highlightNp: 'अरुण उपत्यका र मकालु बरुण प्रवेश क्षेत्र।' },
          { nameNp: 'मकालु', nameEn: 'Makalu', typeNp: 'गाउँपालिका', wards: 6, highlightNp: 'मकालु हिमाल र जलविद्युत सम्भावना।' },
        ],
      },
      {
        nameNp: 'भोजपुर', nameEn: 'Bhojpur', hqNp: 'भोजपुर', totalPalikas: 9,
        palikas: [
          { nameNp: 'भोजपुर', nameEn: 'Bhojpur', typeNp: 'नगरपालिका', wards: 12, highlightNp: 'प्रसिद्ध भोजपुरे खुकुरी र रुद्राक्ष उत्पादन।' },
          { nameNp: 'षडानन्द', nameEn: 'Shadananda', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'ऐतिहासिक दिङ्ला शिक्षा केन्द्र।' },
        ],
      },
      {
        nameNp: 'धनकुटा', nameEn: 'Dhankuta', hqNp: 'धनकुटा', totalPalikas: 7,
        palikas: [
          { nameNp: 'धनकुटा', nameEn: 'Dhankuta', typeNp: 'नगरपालिका', wards: 10, highlightNp: 'आठपहरिया संस्कृति, सुन्तला र सफा पहाडी सहर।' },
          { nameNp: 'महालक्ष्मी', nameEn: 'Mahalaxmi', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'चिया र ताजा तरकारी उत्पादन।' },
        ],
      },
      {
        nameNp: 'तेह्रथुम', nameEn: 'Tehrathum', hqNp: 'म्याङलुङ', totalPalikas: 6,
        palikas: [
          { nameNp: 'म्याङलुङ', nameEn: 'Myanglung', typeNp: 'नगरपालिका', wards: 10, highlightNp: 'ह्यात्रुङ झरना र लालीगुराँसको राजधानी तिनजुरे।' },
          { nameNp: 'लालीगुराँस', nameEn: 'Laligurans', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'वसन्तपुर र तिनजुरे–मिल्के–जलजले गुराँस क्षेत्र।' },
        ],
      },
      {
        nameNp: 'उदयपुर', nameEn: 'Udayapur', hqNp: 'गाईघाट', totalPalikas: 8,
        palikas: [
          { nameNp: 'त्रियुगा', nameEn: 'Triyuga', typeNp: 'नगरपालिका', wards: 16, highlightNp: 'गाईघाट सहर र उदयपुर सिमेन्ट उद्योग।' },
          { nameNp: 'कटारी', nameEn: 'Katari', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'सिद्धिचरण राजमार्गको प्रवेश नाका।' },
        ],
      },
      {
        nameNp: 'खोटाङ', nameEn: 'Khotang', hqNp: 'दिक्तेल', totalPalikas: 10,
        palikas: [
          { nameNp: 'दिक्तेल रुपाकोट मझुवागढी', nameEn: 'Diktel Rupakot Majhuwagadhi', typeNp: 'नगरपालिका', wards: 15, highlightNp: 'रुपाकोट डाँडा र किराँत ऐतिहासिक क्षेत्र।' },
          { nameNp: 'हलेसी तुवाचुङ', nameEn: 'Halesi Tuwachung', typeNp: 'नगरपालिका', wards: 11, highlightNp: 'त्रिधार्मिक आस्थाको केन्द्र हलेसी महादेव।' },
        ],
      },
      {
        nameNp: 'ओखलढुंगा', nameEn: 'Okhaldhunga', hqNp: 'सिद्धिचरण', totalPalikas: 8,
        palikas: [
          { nameNp: 'सिद्धिचरण', nameEn: 'Siddhicharan', typeNp: 'नगरपालिका', wards: 12, highlightNp: 'युगकवि सिद्धिचरण श्रेष्ठको जन्मभूमि र रुम्जाटार।' },
        ],
      },
    ],
  },
  {
    slug: 'madhesh',
    nameNp: 'मधेश प्रदेश',
    nameEn: 'Madhesh Province',
    capitalNp: 'जनकपुरधाम',
    districtsCount: 8,
    palikasCount: 136,
    summaryNp: 'मिथिला संस्कृति, उर्वर कृषि भूमि र औद्योगिक व्यापार नाकाले भरिएको तराईको समथर प्रदेश।',
    districts: [
      {
        nameNp: 'धनुषा', nameEn: 'Dhanusha', hqNp: 'जनकपुरधाम', totalPalikas: 18,
        palikas: [
          { nameNp: 'जनकपुरधाम', nameEn: 'Janakpurdham', typeNp: 'उपमहानगरपालिका', wards: 25, highlightNp: 'जानकी मन्दिर, मिथिला चित्रकला र मधेश प्रदेशको राजधानी।' },
          { nameNp: 'ढल्केबर', nameEn: 'Mithila', typeNp: 'नगरपालिका', wards: 11, highlightNp: 'पूर्व–पश्चिम राजमार्ग र ऊर्जा सबस्टेसन केन्द्र।' },
          { nameNp: 'क्षिरेश्वरनाथ', nameEn: 'Chhireshwarnath', typeNp: 'नगरपालिका', wards: 10, highlightNp: 'धार्मिक तथा कृषि व्यापार क्षेत्र।' },
        ],
      },
      {
        nameNp: 'पर्सा', nameEn: 'Parsa', hqNp: 'वीरगन्ज', totalPalikas: 14,
        palikas: [
          { nameNp: 'वीरगन्ज', nameEn: 'Birgunj', typeNp: 'महानगरपालिका', wards: 32, highlightNp: 'नेपालको मुख्य व्यापारिक प्रवेशद्वार र औद्योगिक महानगर।' },
          { nameNp: 'पोखरिया', nameEn: 'Pokhariya', typeNp: 'नगरपालिका', wards: 10, highlightNp: 'पर्साको पश्चिमी कृषि बजार।' },
        ],
      },
      {
        nameNp: 'बारा', nameEn: 'Bara', hqNp: 'कलैया', totalPalikas: 16,
        palikas: [
          { nameNp: 'जितपुरसिमरा', nameEn: 'Jitpursimara', typeNp: 'उपमहानगरपालिका', wards: 24, highlightNp: 'औद्योगिक कोरिडोर, विमानस्थल र पर्सा राष्ट्रिय निकुञ्ज निकट।' },
          { nameNp: 'कलैया', nameEn: 'Kalaiya', typeNp: 'उपमहानगरपालिका', wards: 27, highlightNp: 'सदरमुकाम र गढीमाई मेला क्षेत्र निकट।' },
          { nameNp: 'निजगढ', nameEn: 'Nijgadh', typeNp: 'नगरपालिका', wards: 13, highlightNp: 'केरा खेती र फास्ट ट्र्याक प्रवेश बिन्दु।' },
        ],
      },
      {
        nameNp: 'सप्तरी', nameEn: 'Saptari', hqNp: 'राजविराज', totalPalikas: 18,
        palikas: [
          { nameNp: 'राजविराज', nameEn: 'Rajbiraj', typeNp: 'नगरपालिका', wards: 16, highlightNp: 'ऐतिहासिक सहर र छिन्नमस्ता भगवती मन्दिर निकट।' },
          { nameNp: 'हनुमाननगर कंकालिनी', nameEn: 'Hanumannagar Kankalini', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'कंकालिनी मन्दिर र कोशी ब्यारेज क्षेत्र।' },
        ],
      },
      {
        nameNp: 'सिराहा', nameEn: 'Siraha', hqNp: 'सिराहा', totalPalikas: 17,
        palikas: [
          { nameNp: 'लहान', nameEn: 'Lahan', typeNp: 'नगरपालिका', wards: 24, highlightNp: 'सिराहाको प्रमुख व्यापारिक तथा सलहेश फूलबारी क्षेत्र।' },
          { nameNp: 'गोलबजार', nameEn: 'Golbazar', typeNp: 'नगरपालिका', wards: 13, highlightNp: 'कृषि र राजमार्ग व्यापार केन्द्र।' },
        ],
      },
      {
        nameNp: 'महोत्तरी', nameEn: 'Mahottari', hqNp: 'जलेश्वर', totalPalikas: 15,
        palikas: [
          { nameNp: 'जलेश्वर', nameEn: 'Jaleshwar', typeNp: 'नगरपालिका', wards: 12, highlightNp: 'जलेश्वरनाथ महादेव धाम र सदरमुकाम।' },
          { nameNp: 'बर्दिबास', nameEn: 'Bardibas', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'मधेश र पहाड जोड्ने मुख्य राजमार्ग केन्द्र।' },
        ],
      },
      {
        nameNp: 'सर्लाही', nameEn: 'Sarlahi', hqNp: 'मलंगवा', totalPalikas: 20,
        palikas: [
          { nameNp: 'मलंगवा', nameEn: 'Malangwa', typeNp: 'नगरपालिका', wards: 12, highlightNp: 'सीमावर्ती व्यापारिक सदरमुकाम।' },
          { nameNp: 'लालबन्दी', nameEn: 'Lalbandi', typeNp: 'नगरपालिका', wards: 17, highlightNp: 'गोलभेडा र ताजा तरकारीको राष्ट्रिय भण्डार।' },
        ],
      },
      {
        nameNp: 'रौतहट', nameEn: 'Rautahat', hqNp: 'गौर', totalPalikas: 18,
        palikas: [
          { nameNp: 'गौर', nameEn: 'Gaur', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'ऐतिहासिक सदरमुकाम र सीमावर्ती व्यापार।' },
          { nameNp: 'चन्द्रपुर', nameEn: 'Chandrapur', typeNp: 'नगरपालिका', wards: 10, highlightNp: 'चुरे फेदीको व्यापारिक सहर।' },
        ],
      },
    ],
  },
  {
    slug: 'bagmati',
    nameNp: 'बागमती प्रदेश',
    nameEn: 'Bagmati Province',
    capitalNp: 'हेटौंडा',
    districtsCount: 13,
    palikasCount: 119,
    summaryNp: 'संघीय राजधानी काठमाडौं, ऐतिहासिक सम्पदा, शिक्षा, प्रविधि र उद्योगको सर्वाधिक सक्रिय प्रदेश।',
    districts: [
      {
        nameNp: 'काठमाडौं', nameEn: 'Kathmandu', hqNp: 'काठमाडौं', totalPalikas: 11,
        palikas: [
          { nameNp: 'काठमाडौं', nameEn: 'Kathmandu', typeNp: 'महानगरपालिका', wards: 32, highlightNp: 'नेपालको राजधानी, पशुपतिनाथ, स्वयंभू, बौद्ध र बसन्तपुर दरबार क्षेत्र।' },
          { nameNp: 'कीर्तिपुर', nameEn: 'Kirtipur', typeNp: 'नगरपालिका', wards: 10, highlightNp: 'त्रिभुवन विश्वविद्यालय र नेवाः सम्पदा नगरी।' },
          { nameNp: 'बुढानीलकण्ठ', nameEn: 'Budhanilkantha', typeNp: 'नगरपालिका', wards: 13, highlightNp: 'शिवपुरी निकुञ्ज फेदी र बुढानीलकण्ठ नारायणस्थान।' },
          { nameNp: 'टोखा', nameEn: 'Tokha', typeNp: 'नगरपालिका', wards: 11, highlightNp: 'चाकु उद्योग र ऐतिहासिक नेवाः बस्ती।' },
          { nameNp: 'कागेश्वरी मनोहरा', nameEn: 'Kageshwari Manohara', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'पूर्वी काठमाडौंको हरियाली र धार्मिक स्थल।' },
          { nameNp: 'चन्द्रागिरि', nameEn: 'Chandragiri', typeNp: 'नगरपालिका', wards: 15, highlightNp: 'थानकोट नाका र चन्द्रागिरि केबलकार।' },
          { nameNp: 'गोकर्णेश्वर', nameEn: 'Gokarneshwar', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'गोकर्णेश्वर महादेव र बागमती उद्गम मार्ग।' },
          { nameNp: 'नागार्जुन', nameEn: 'Nagarjun', typeNp: 'नगरपालिका', wards: 10, highlightNp: 'इचंगु र नागार्जुन वन क्षेत्र।' },
          { nameNp: 'तारकेश्वर', nameEn: 'Tarakeshwar', typeNp: 'नगरपालिका', wards: 11, highlightNp: 'उत्तरी उपत्यकाको कृषि र बस्ती क्षेत्र।' },
          { nameNp: 'शंखरापुर', nameEn: 'Shankharapur', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'साँखु, शाली नदी र नगरकोट प्रवेश मार्ग।' },
          { nameNp: 'दक्षिणकाली', nameEn: 'Dakshinkali', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'दक्षिणकाली मन्दिर र फर्पिङ नास्पाती खेती।' },
        ],
      },
      {
        nameNp: 'ललितपुर', nameEn: 'Lalitpur', hqNp: 'ललितपुर', totalPalikas: 6,
        palikas: [
          { nameNp: 'ललितपुर', nameEn: 'Lalitpur', typeNp: 'महानगरपालिका', wards: 29, highlightNp: 'ललितकला, पाटन दरबार स्क्वायर र मूर्तिकला नगरी।' },
          { nameNp: 'गोदावरी', nameEn: 'Godawari', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'बोटानिकल गार्डेन र फूलचोकी पहाड।' },
          { nameNp: 'महालक्ष्मी', nameEn: 'Mahalaxmi', typeNp: 'नगरपालिका', wards: 10, highlightNp: 'लुभू कपडा उद्योग र आधुनिक आवास क्षेत्र।' },
        ],
      },
      {
        nameNp: 'भक्तपुर', nameEn: 'Bhaktapur', hqNp: 'भक्तपुर', totalPalikas: 4,
        palikas: [
          { nameNp: 'भक्तपुर', nameEn: 'Bhaktapur', typeNp: 'नगरपालिका', wards: 10, highlightNp: 'पाँचतल्ले मन्दिर, जुजु धौ र जीवन्त सांस्कृतिक सम्पदा।' },
          { nameNp: 'मध्यपुर थिमि', nameEn: 'Madhyapur Thimi', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'माटोका भाँडा, जिब्रो छेड्ने जात्रा र हस्तकला।' },
          { nameNp: 'सूर्यविनायक', nameEn: 'Suryabinayak', typeNp: 'नगरपालिका', wards: 10, highlightNp: 'सूर्यविनायक मन्दिर र हरित पहाड।' },
          { nameNp: 'चाँगुनारायण', nameEn: 'Changunarayan', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'विश्व सम्पदा सूचीकृत चाँगुनारायण र नगरकोट।' },
        ],
      },
      {
        nameNp: 'चितवन', nameEn: 'Chitwan', hqNp: 'भरतपुर', totalPalikas: 7,
        palikas: [
          { nameNp: 'भरतपुर', nameEn: 'Bharatpur', typeNp: 'महानगरपालिका', wards: 29, highlightNp: 'चितवन राष्ट्रिय निकुञ्ज, नारायणी नदी र मेडिकल सिटी।' },
          { nameNp: 'रत्ननगर', nameEn: 'Ratnanagar', typeNp: 'नगरपालिका', wards: 16, highlightNp: 'सौराहा पर्यटन क्षेत्र र थारु संस्कृति।' },
          { nameNp: 'खैरहनी', nameEn: 'Khairahani', typeNp: 'नगरपालिका', wards: 13, highlightNp: 'पूर्वी चितवनको कृषि र पोल्ट्री हब।' },
        ],
      },
      {
        nameNp: 'मकवानपुर', nameEn: 'Makwanpur', hqNp: 'हेटौंडा', totalPalikas: 10,
        palikas: [
          { nameNp: 'हेटौंडा', nameEn: 'Hetauda', typeNp: 'उपमहानगरपालिका', wards: 19, highlightNp: 'बागमती प्रदेशको राजधानी र हरित औद्योगिक सहर।' },
          { nameNp: 'थाहा', nameEn: 'Thaha', typeNp: 'नगरपालिका', wards: 12, highlightNp: 'दामन, पालुङ र तरकारी उत्पादन केन्द्र।' },
        ],
      },
      {
        nameNp: 'काभ्रेपलाञ्चोक', nameEn: 'Kavrepalanchok', hqNp: 'धुलिखेल', totalPalikas: 13,
        palikas: [
          { nameNp: 'धुलिखेल', nameEn: 'Dhulikhel', typeNp: 'नगरपालिका', wards: 12, highlightNp: 'काठमाडौं विश्वविद्यालय र हिमाली दृश्यावलोकन।' },
          { nameNp: 'बनेपा', nameEn: 'Banepa', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'काभ्रेको प्रमुख व्यापारिक तथा आईटी पार्क क्षेत्र।' },
          { nameNp: 'पनौती', nameEn: 'Panauti', typeNp: 'नगरपालिका', wards: 12, highlightNp: 'ऐतिहासिक इन्द्रेश्वर महादेव र मकर मेला।' },
        ],
      },
      { nameNp: 'धादिङ', nameEn: 'Dhading', hqNp: 'धादिङबेशी', totalPalikas: 13, palikas: [{ nameNp: 'नीलकण्ठ', nameEn: 'Nilkantha', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'सदरमुकाम र गणेश हिमाल क्षेत्रको प्रवेशद्वार।' }] },
      { nameNp: 'नुवाकोट', nameEn: 'Nuwakot', hqNp: 'विदुर', totalPalikas: 12, palikas: [{ nameNp: 'विदुर', nameEn: 'Bidur', typeNp: 'नगरपालिका', wards: 13, highlightNp: 'ऐतिहासिक साततल्ले दरबार र त्रिशूली उपत्यका।' }] },
      { nameNp: 'सिन्धुपाल्चोक', nameEn: 'Sindhupalchok', hqNp: 'चौतारा', totalPalikas: 12, palikas: [{ nameNp: 'चौतारा साँगाचोकगढी', nameEn: 'Chautara Sangachokgadhi', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'सदरमुकाम र जुगल हिमाल क्षेत्र।' }, { nameNp: 'मेलम्ची', nameEn: 'Melamchi', typeNp: 'नगरपालिका', wards: 13, highlightNp: 'मेलम्ची खानेपानी र हेलम्बु मार्ग।' }] },
      { nameNp: 'रसुवा', nameEn: 'Rasuwa', hqNp: 'धुन्चे', totalPalikas: 5, palikas: [{ nameNp: 'गोसाइँकुण्ड', nameEn: 'Gosaikunda', typeNp: 'गाउँपालिका', wards: 6, highlightNp: 'पवित्र गोसाइँकुण्ड ताल, लाङटाङ र रसुवागढी नाका।' }] },
      { nameNp: 'दोलखा', nameEn: 'Dolakha', hqNp: 'चरिकोट', totalPalikas: 9, palikas: [{ nameNp: 'भीमेश्वर', nameEn: 'Bhimeshwar', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'दोलखा भीमसेन मन्दिर र कालिञ्चोक क्षेत्र।' }] },
      { nameNp: 'रामेछाप', nameEn: 'Ramechhap', hqNp: 'मन्थली', totalPalikas: 8, palikas: [{ nameNp: 'मन्थली', nameEn: 'Manthali', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'लुक्ला उडान हब र तामाकोशी किनार।' }] },
      { nameNp: 'सिन्धुली', nameEn: 'Sindhuli', hqNp: 'सिन्धुलीमाढी', totalPalikas: 9, palikas: [{ nameNp: 'कमलामाई', nameEn: 'Kamalamai', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'ऐतिहासिक सिन्धुलीगढी र जुनार उत्पादन।' }] },
    ],
  },
  {
    slug: 'gandaki',
    nameNp: 'गण्डकी प्रदेश',
    nameEn: 'Gandaki Province',
    capitalNp: 'पोखरा',
    districtsCount: 11,
    palikasCount: 85,
    summaryNp: 'ताल, हिमाल र पदयात्रा पर्यटनको राजधानी गण्डकी प्रदेश प्राकृतिक सौन्दर्य र गुरुङ–थकाली–मगर संस्कृतिले धनी छ।',
    districts: [
      {
        nameNp: 'कास्की', nameEn: 'Kaski', hqNp: 'पोखरा', totalPalikas: 5,
        palikas: [
          { nameNp: 'पोखरा', nameEn: 'Pokhara', typeNp: 'महानगरपालिका', wards: 33, highlightNp: 'फेवा ताल, माछापुच्छ्रे हिमाल र नेपालको पर्यटन राजधानी महानगर।' },
          { nameNp: 'अन्नपूर्ण', nameEn: 'Annapurna', typeNp: 'गाउँपालिका', wards: 11, highlightNp: 'घान्द्रुक, एबीसी पदमार्ग र गुरुङ सांस्कृतिक गाउँ।' },
          { nameNp: 'माछापुच्छ्रे', nameEn: 'Machhapuchchhre', typeNp: 'गाउँपालिका', wards: 9, highlightNp: 'मार्दी हिमाल पदमार्ग र मर्दी खोला।' },
        ],
      },
      {
        nameNp: 'मुस्ताङ', nameEn: 'Mustang', hqNp: 'जोमसोम', totalPalikas: 5,
        palikas: [
          { nameNp: 'घरपझोङ', nameEn: 'Gharapjhong', typeNp: 'गाउँपालिका', wards: 5, highlightNp: 'जोमसोम, मार्फा स्याउ बगान र थकाली संस्कृति।' },
          { nameNp: 'लोमान्थाङ', nameEn: 'Lomanthang', typeNp: 'गाउँपालिका', wards: 5, highlightNp: 'उपल्लो मुस्ताङको प्राचीन पर्खाल सहर र कोरला नाका।' },
          { nameNp: 'वारागुङ मुक्तिक्षेत्र', nameEn: 'Baragung Muktichhetra', typeNp: 'गाउँपालिका', wards: 5, highlightNp: 'प्रसिद्ध मुक्तिनाथ धाम र कागबेनी।' },
        ],
      },
      { nameNp: 'मनाङ', nameEn: 'Manang', hqNp: 'चामे', totalPalikas: 4, palikas: [{ nameNp: 'चामे', nameEn: 'Chame', typeNp: 'गाउँपालिका', wards: 5, highlightNp: 'मनाङको सदरमुकाम र अन्नपूर्ण सर्किट मार्ग।' }] },
      { nameNp: 'तनहुँ', nameEn: 'Tanahun', hqNp: 'दमौली', totalPalikas: 10, palikas: [{ nameNp: 'व्यास', nameEn: 'Byas', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'महर्षि वेदव्यासको जन्मभूमि दमौली।' }, { nameNp: 'बन्दीपुर', nameEn: 'Bandipur', typeNp: 'गाउँपालिका', wards: 6, highlightNp: 'पहाडी रानी बन्दीपुर र नेवाः वास्तुकला।' }] },
      { nameNp: 'गोरखा', nameEn: 'Gorkha', hqNp: 'गोरखा', totalPalikas: 11, palikas: [{ nameNp: 'गोरखा', nameEn: 'Gorkha', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'ऐतिहासिक गोरखा दरबार र मनकामना क्षेत्र।' }] },
      { nameNp: 'लमजुङ', nameEn: 'Lamjung', hqNp: 'बेसीशहर', totalPalikas: 8, palikas: [{ nameNp: 'बेसीशहर', nameEn: 'Besishahar', typeNp: 'नगरपालिका', wards: 11, highlightNp: 'घलेगाउँ र अन्नपूर्ण पदमार्ग प्रवेश।' }] },
      { nameNp: 'स्याङ्जा', nameEn: 'Syangja', hqNp: 'पुतलीबजार', totalPalikas: 11, palikas: [{ nameNp: 'पुतलीबजार', nameEn: 'Putalibazar', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'सुन्तला खेती र कफी उत्पादन।' }] },
      { nameNp: 'बागलुङ', nameEn: 'Baglung', hqNp: 'बागलुङ', totalPalikas: 10, palikas: [{ nameNp: 'बागलुङ', nameEn: 'Baglung', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'कालिका भगवती मन्दिर र झोलुंगे पुलको जिल्ला।' }] },
      { nameNp: 'म्याग्दी', nameEn: 'Myagdi', hqNp: 'बेनी', totalPalikas: 6, palikas: [{ nameNp: 'बेनी', nameEn: 'Beni', typeNp: 'नगरपालिका', wards: 10, highlightNp: 'गलेश्वरधाम र कालीगण्डकी–म्याग्दी संगम।' }] },
      { nameNp: 'पर्वत', nameEn: 'Parbat', hqNp: 'कुश्मा', totalPalikas: 7, palikas: [{ nameNp: 'कुश्मा', nameEn: 'Kushma', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'अग्ला झोलुंगे पुल र बन्जी जम्प हब।' }] },
      { nameNp: 'नवलपुर', nameEn: 'Nawalparasi East', hqNp: 'कावासोती', totalPalikas: 8, palikas: [{ nameNp: 'कावासोती', nameEn: 'Kawasoti', typeNp: 'नगरपालिका', wards: 17, highlightNp: 'मध्यविन्दु व्यापारिक केन्द्र र चितवन निकुञ्ज बफर जोन।' }] },
    ],
  },
  {
    slug: 'lumbini',
    nameNp: 'लुम्बिनी प्रदेश',
    nameEn: 'Lumbini Province',
    capitalNp: 'देउखुरी (राप्ती)',
    districtsCount: 12,
    palikasCount: 109,
    summaryNp: 'गौतम बुद्धको जन्मस्थल लुम्बिनी, थारु संस्कृति, कृषि र पश्चिमी व्यापारको ऐतिहासिक प्रदेश।',
    districts: [
      {
        nameNp: 'रुपन्देही', nameEn: 'Rupandehi', hqNp: 'सिद्धार्थनगर', totalPalikas: 16,
        palikas: [
          { nameNp: 'बुटवल', nameEn: 'Butwal', typeNp: 'उपमहानगरपालिका', wards: 19, highlightNp: 'पश्चिम नेपालको प्रमुख आर्थिक, स्वास्थ्य र शिक्षा केन्द्र।' },
          { nameNp: 'सिद्धार्थनगर', nameEn: 'Siddharthanagar', typeNp: 'नगरपालिका', wards: 13, highlightNp: 'भैरहवा अन्तर्राष्ट्रिय विमानस्थल र बेलहिया नाका।' },
          { nameNp: 'लुम्बिनी सांस्कृतिक', nameEn: 'Lumbini Sanskritik', typeNp: 'नगरपालिका', wards: 13, highlightNp: 'भगवान बुद्धको जन्मस्थल र विश्व शान्ति स्तूप।' },
          { nameNp: 'तिलोत्तमा', nameEn: 'Tilottama', typeNp: 'नगरपालिका', wards: 17, highlightNp: 'बुटवल–भैरहवाबीच तीव्र विकासशील हरित सहर।' },
        ],
      },
      {
        nameNp: 'दाङ', nameEn: 'Dang', hqNp: 'घोराही', totalPalikas: 10,
        palikas: [
          { nameNp: 'घोराही', nameEn: 'Ghorahi', typeNp: 'उपमहानगरपालिका', wards: 19, highlightNp: 'दाङ उपत्यकाको प्रमुख प्रशासनिक र व्यावसायिक केन्द्र।' },
          { nameNp: 'तुलसीपुर', nameEn: 'Tulsipur', typeNp: 'उपमहानगरपालिका', wards: 19, highlightNp: 'पश्चिम दाङको व्यापारिक उपमहानगर।' },
          { nameNp: 'राप्ती', nameEn: 'Rapti', typeNp: 'गाउँपालिका', wards: 9, highlightNp: 'लुम्बिनी प्रदेशको स्थायी राजधानी देउखुरी क्षेत्र।' },
        ],
      },
      {
        nameNp: 'बाँके', nameEn: 'Banke', hqNp: 'नेपालगन्ज', totalPalikas: 8,
        palikas: [
          { nameNp: 'नेपालगन्ज', nameEn: 'Nepalgunj', typeNp: 'उपमहानगरपालिका', wards: 23, highlightNp: 'बागेश्वरी मन्दिर र पश्चिम नेपालको मुख्य व्यापारिक द्वार।' },
          { nameNp: 'कोहलपुर', nameEn: 'Kohalpur', typeNp: 'नगरपालिका', wards: 15, highlightNp: 'कर्णाली र सुदूरपश्चिम प्रवेश जंक्सन।' },
        ],
      },
      { nameNp: 'बर्दिया', nameEn: 'Bardiya', hqNp: 'गुलरिया', totalPalikas: 8, palikas: [{ nameNp: 'ठाकुरबाबा', nameEn: 'Thakurbaba', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'बर्दिया राष्ट्रिय निकुञ्ज र पाटेबाघ संरक्षण क्षेत्र।' }] },
      { nameNp: 'कपिलवस्तु', nameEn: 'Kapilvastu', hqNp: 'तौलिहवा', totalPalikas: 10, palikas: [{ nameNp: 'कपिलवस्तु', nameEn: 'Kapilvastu', typeNp: 'नगरपालिका', wards: 12, highlightNp: 'प्राचीन तिलौराकोट दरबार क्षेत्र।' }] },
      { nameNp: 'पाल्पा', nameEn: 'Palpa', hqNp: 'तानसेन', totalPalikas: 10, palikas: [{ nameNp: 'तानसेन', nameEn: 'Tansen', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'पाल्पाली ढाका, रानीमहल र श्रीनगर।' }] },
      { nameNp: 'गुल्मी', nameEn: 'Gulmi', hqNp: 'तम्घास', totalPalikas: 12, palikas: [{ nameNp: 'रेसुङ्गा', nameEn: 'Resunga', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'रेसुङ्गा धाम र कफी खेती।' }] },
      { nameNp: 'अर्घाखाँची', nameEn: 'Arghakhanchi', hqNp: 'सन्धिखर्क', totalPalikas: 6, palikas: [{ nameNp: 'सन्धिखर्क', nameEn: 'Sandhikharka', typeNp: 'नगरपालिका', wards: 12, highlightNp: 'सुपा देउराली मन्दिर र कृषि।' }] },
      { nameNp: 'प्यूठान', nameEn: 'Pyuthan', hqNp: 'खलंगा', totalPalikas: 9, palikas: [{ nameNp: 'स्वर्गद्वारी', nameEn: 'Swargadwari', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'प्रसिद्ध स्वर्गद्वारी आश्रम तीर्थस्थल।' }] },
      { nameNp: 'रोल्पा', nameEn: 'Rolpa', hqNp: 'लिवाङ', totalPalikas: 10, palikas: [{ nameNp: 'रोल्पा', nameEn: 'Rolpa', typeNp: 'नगरपालिका', wards: 10, highlightNp: 'जलजला र मगर सांस्कृतिक पहिचान।' }] },
      { nameNp: 'रुकुम पूर्व', nameEn: 'Rukum East', hqNp: 'रुकुमकोट', totalPalikas: 3, palikas: [{ nameNp: 'सिस्ने', nameEn: 'Sisne', typeNp: 'गाउँपालिका', wards: 8, highlightNp: 'कमलताल र हिमाली सौन्दर्य।' }] },
      { nameNp: 'पश्चिम नवलपरासी', nameEn: 'Nawalparasi West', hqNp: 'रामग्राम', totalPalikas: 7, palikas: [{ nameNp: 'रामग्राम', nameEn: 'Ramgram', typeNp: 'नगरपालिका', wards: 18, highlightNp: 'ऐतिहासिक रामग्राम स्तूप।' }] },
    ],
  },
  {
    slug: 'karnali',
    nameNp: 'कर्णाली प्रदेश',
    nameEn: 'Karnali Province',
    capitalNp: 'वीरेन्द्रनगर',
    districtsCount: 10,
    palikasCount: 79,
    summaryNp: 'रारा, शे–फोक्सुण्डो, यार्सागुम्बा र सिंजा खस सभ्यताको जन्मभूमि विशाल हिमाली प्रदेश।',
    districts: [
      {
        nameNp: 'सुर्खेत', nameEn: 'Surkhet', hqNp: 'वीरेन्द्रनगर', totalPalikas: 9,
        palikas: [
          { nameNp: 'वीरेन्द्रनगर', nameEn: 'Birendranagar', typeNp: 'नगरपालिका', wards: 16, highlightNp: 'कर्णाली प्रदेशको राजधानी, काँक्रेविहार र बुलबुले ताल।' },
          { nameNp: 'भेरीगंगा', nameEn: 'Bheriganga', typeNp: 'नगरपालिका', wards: 13, highlightNp: 'छिन्चु र रत्न राजमार्ग प्रवेश।' },
        ],
      },
      { nameNp: 'मुगु', nameEn: 'Mugu', hqNp: 'गमगढी', totalPalikas: 4, palikas: [{ nameNp: 'छायानाथ रारा', nameEn: 'Chhayanath Rara', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'नेपालको सबैभन्दा ठूलो ताल रारा (महेन्द्र ताल)।' }] },
      { nameNp: 'डोल्पा', nameEn: 'Dolpa', hqNp: 'दुनै', totalPalikas: 8, palikas: [{ nameNp: 'शे–फोक्सुण्डो', nameEn: 'Shey Phoksundo', typeNp: 'गाउँपालिका', wards: 9, highlightNp: 'नेपालको सबैभन्दा गहिरो ताल फोक्सुण्डो र बोन संस्कृति।' }] },
      { nameNp: 'जुम्ला', nameEn: 'Jumla', hqNp: 'खलंगा', totalPalikas: 8, palikas: [{ nameNp: 'चन्दननाथ', nameEn: 'Chandannath', typeNp: 'नगरपालिका', wards: 10, highlightNp: 'मार्सी धान, स्याउ र खस भाषाको उद्गम स्थल।' }] },
      { nameNp: 'हुम्ला', nameEn: 'Humla', hqNp: 'सिमकोट', totalPalikas: 7, palikas: [{ nameNp: 'सिमकोट', nameEn: 'Simkot', typeNp: 'गाउँपालिका', wards: 8, highlightNp: 'कैलाश मानसरोवर प्रवेश मार्ग।' }] },
      { nameNp: 'कालिकोट', nameEn: 'Kalikot', hqNp: 'मान्म', totalPalikas: 9, palikas: [{ nameNp: 'खाँडाचक्र', nameEn: 'Khandachakra', typeNp: 'नगरपालिका', wards: 11, highlightNp: 'पचाल झरना क्षेत्र र कर्णाली राजमार्ग।' }] },
      { nameNp: 'दैलेख', nameEn: 'Dailekh', hqNp: 'दैलेख', totalPalikas: 11, palikas: [{ nameNp: 'नारायण', nameEn: 'Narayan', typeNp: 'नगरपालिका', wards: 11, highlightNp: 'पञ्चकोशी ज्वाला क्षेत्र।' }] },
      { nameNp: 'जाजरकोट', nameEn: 'Jajarkot', hqNp: 'खलंगा', totalPalikas: 7, palikas: [{ nameNp: 'भेरी', nameEn: 'Bheri', typeNp: 'नगरपालिका', wards: 13, highlightNp: 'ऐतिहासिक जाजरकोट दरबार।' }] },
      { nameNp: 'सल्यान', nameEn: 'Salyan', hqNp: 'सल्यान', totalPalikas: 10, palikas: [{ nameNp: 'शारदा', nameEn: 'Sharada', typeNp: 'नगरपालिका', wards: 15, highlightNp: 'कुपिन्डे दह र अदुवा उत्पादन।' }] },
      { nameNp: 'रुकुम पश्चिम', nameEn: 'Rukum West', hqNp: 'मुसिकोट', totalPalikas: 6, palikas: [{ nameNp: 'मुसिकोट', nameEn: 'Musikot', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'डिग्रे साईकुमारी मन्दिर र पहाडी सौन्दर्य।' }] },
    ],
  },
  {
    slug: 'sudurpashchim',
    nameNp: 'सुदूरपश्चिम प्रदेश',
    nameEn: 'Sudurpashchim Province',
    capitalNp: 'गोदावरी',
    districtsCount: 9,
    palikasCount: 88,
    summaryNp: 'देउडा संस्कृति, खप्तड, शुक्लाफाँटा र रानाथारु पहिचानले भरिपूर्ण सुदूरपश्चिम प्रदेश।',
    districts: [
      {
        nameNp: 'कैलाली', nameEn: 'Kailali', hqNp: 'धनगढी', totalPalikas: 13,
        palikas: [
          { nameNp: 'धनगढी', nameEn: 'Dhangadhi', typeNp: 'उपमहानगरपालिका', wards: 19, highlightNp: 'सुदूरपश्चिमको प्रमुख व्यापारिक, शिक्षा र स्वास्थ्य सहर।' },
          { nameNp: 'गोदावरी', nameEn: 'Godawari', typeNp: 'नगरपालिका', wards: 12, highlightNp: 'अत्तरिया र प्रदेश राजधानी क्षेत्र।' },
          { nameNp: 'टीकापुर', nameEn: 'Tikapur', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'टीकापुर पार्क र योजनाबद्ध सहर।' },
        ],
      },
      {
        nameNp: 'कञ्चनपुर', nameEn: 'Kanchanpur', hqNp: 'भीमदत्त', totalPalikas: 9,
        palikas: [
          { nameNp: 'भीमदत्त', nameEn: 'Bhimdatta', typeNp: 'नगरपालिका', wards: 19, highlightNp: 'महेन्द्रनगर, दोधारा चाँदनी झोलुंगे पुल र शुक्लाफाँटा निकुञ्ज।' },
        ],
      },
      { nameNp: 'डोटी', nameEn: 'Doti', hqNp: 'दिपायल', totalPalikas: 9, palikas: [{ nameNp: 'दिपायल सिलगढी', nameEn: 'Dipayal Silgadhi', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'शैलेश्वरी मन्दिर र खप्तड प्रवेशद्वार।' }] },
      { nameNp: 'डडेल्धुरा', nameEn: 'Dadeldhura', hqNp: 'अमरगढी', totalPalikas: 7, palikas: [{ nameNp: 'अमरगढी', nameEn: 'Amargadhi', typeNp: 'नगरपालिका', wards: 11, highlightNp: 'ऐतिहासिक अमरगढी किल्ला र उग्रतारा मन्दिर।' }] },
      { nameNp: 'अछाम', nameEn: 'Achham', hqNp: 'मंगलसेन', totalPalikas: 10, palikas: [{ nameNp: 'मंगलसेन', nameEn: 'Mangalsen', typeNp: 'नगरपालिका', wards: 14, highlightNp: 'रामारोशन पर्यटन क्षेत्र निकट।' }] },
      { nameNp: 'बाजुरा', nameEn: 'Bajura', hqNp: 'मार्तडी', totalPalikas: 9, palikas: [{ nameNp: 'बडीमालिका', nameEn: 'Badimalika', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'बडीमालिका धार्मिक क्षेत्र र हिमाली पाटन।' }] },
      { nameNp: 'बझाङ', nameEn: 'Bajhang', hqNp: 'चैनपुर', totalPalikas: 12, palikas: [{ nameNp: 'जयपृथ्वी', nameEn: 'Jayaprithvi', typeNp: 'नगरपालिका', wards: 11, highlightNp: 'मानवतावादी राजा जयपृथ्वीबहादुर सिंहको भूमि।' }] },
      { nameNp: 'बैतडी', nameEn: 'Baitadi', hqNp: 'दशरथचन्द', totalPalikas: 10, palikas: [{ nameNp: 'दशरथचन्द', nameEn: 'Dasharathchand', typeNp: 'नगरपालिका', wards: 11, highlightNp: 'त्रिपुरासुन्दरी मन्दिर र सहिद दशरथचन्दको जन्मभूमि।' }] },
      { nameNp: 'दार्चुला', nameEn: 'Darchula', hqNp: 'खलंगा', totalPalikas: 9, palikas: [{ nameNp: 'महाकाली', nameEn: 'Mahakali', typeNp: 'नगरपालिका', wards: 9, highlightNp: 'अपी हिमाल र महाकाली नदी किनार।' }] },
    ],
  },
];

export const TOTAL_DISTRICTS = NEPAL_PROVINCES.reduce((sum, p) => sum + p.districtsCount, 0);
export const TOTAL_PALIKAS = NEPAL_PROVINCES.reduce((sum, p) => sum + p.palikasCount, 0);
