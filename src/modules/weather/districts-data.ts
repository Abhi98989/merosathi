export interface NepalDistrictSeed {
  code: string;
  nameEn: string;
  nameNe: string;
  provinceNumber: number;
  provinceEn: string;
  provinceNe: string;
  headquartersEn: string;
  latitude: number;
  longitude: number;
  isDefault?: boolean;
}

/**
 * Complete authoritative dataset of all 77 districts of Nepal across all 7 provinces.
 * Province counts:
 *  1 Koshi (14) + 2 Madhesh (8) + 3 Bagmati (13) + 4 Gandaki (11)
 *  + 5 Lumbini (12) + 6 Karnali (10) + 7 Sudurpashchim (9) = 77 districts.
 */
export const NEPAL_77_DISTRICTS: readonly NepalDistrictSeed[] = [
  // Province 1: Koshi Province (14)
  { code: "bhojpur", nameEn: "Bhojpur", nameNe: "भोजपुर", provinceNumber: 1, provinceEn: "Koshi", provinceNe: "कोशी", headquartersEn: "Bhojpur", latitude: 27.1715, longitude: 87.0494 },
  { code: "dhankuta", nameEn: "Dhankuta", nameNe: "धनकुटा", provinceNumber: 1, provinceEn: "Koshi", provinceNe: "कोशी", headquartersEn: "Dhankuta", latitude: 26.9833, longitude: 87.3333 },
  { code: "ilam", nameEn: "Ilam", nameNe: "इलाम", provinceNumber: 1, provinceEn: "Koshi", provinceNe: "कोशी", headquartersEn: "Ilam", latitude: 26.9094, longitude: 87.9282 },
  { code: "jhapa", nameEn: "Jhapa", nameNe: "झापा", provinceNumber: 1, provinceEn: "Koshi", provinceNe: "कोशी", headquartersEn: "Bhadrapur", latitude: 26.5455, longitude: 88.0942 },
  { code: "khotang", nameEn: "Khotang", nameNe: "खोटाङ", provinceNumber: 1, provinceEn: "Koshi", provinceNe: "कोशी", headquartersEn: "Diktel", latitude: 27.2139, longitude: 86.7897 },
  { code: "morang", nameEn: "Morang", nameNe: "मोरङ", provinceNumber: 1, provinceEn: "Koshi", provinceNe: "कोशी", headquartersEn: "Biratnagar", latitude: 26.4525, longitude: 87.2718 },
  { code: "okhaldhunga", nameEn: "Okhaldhunga", nameNe: "ओखलढुङ्गा", provinceNumber: 1, provinceEn: "Koshi", provinceNe: "कोशी", headquartersEn: "Siddhicharan", latitude: 27.3167, longitude: 86.5000 },
  { code: "panchthar", nameEn: "Panchthar", nameNe: "पाँचथर", provinceNumber: 1, provinceEn: "Koshi", provinceNe: "कोशी", headquartersEn: "Phidim", latitude: 27.1456, longitude: 87.7656 },
  { code: "sankhuwasabha", nameEn: "Sankhuwasabha", nameNe: "संखुवासभा", provinceNumber: 1, provinceEn: "Koshi", provinceNe: "कोशी", headquartersEn: "Khandbari", latitude: 27.3761, longitude: 87.2078 },
  { code: "solukhumbu", nameEn: "Solukhumbu", nameNe: "सोलुखुम्बु", provinceNumber: 1, provinceEn: "Koshi", provinceNe: "कोशी", headquartersEn: "Salleri", latitude: 27.5036, longitude: 86.5861 },
  { code: "sunsari", nameEn: "Sunsari", nameNe: "सुनसरी", provinceNumber: 1, provinceEn: "Koshi", provinceNe: "कोशी", headquartersEn: "Inaruwa", latitude: 26.6067, longitude: 87.1478 },
  { code: "taplejung", nameEn: "Taplejung", nameNe: "ताप्लेजुङ", provinceNumber: 1, provinceEn: "Koshi", provinceNe: "कोशी", headquartersEn: "Phungling", latitude: 27.3500, longitude: 87.6667 },
  { code: "terhathum", nameEn: "Terhathum", nameNe: "तेह्रथुम", provinceNumber: 1, provinceEn: "Koshi", provinceNe: "कोशी", headquartersEn: "Myanglung", latitude: 27.1292, longitude: 87.5394 },
  { code: "udayapur", nameEn: "Udayapur", nameNe: "उदयपुर", provinceNumber: 1, provinceEn: "Koshi", provinceNe: "कोशी", headquartersEn: "Triyuga", latitude: 26.7917, longitude: 86.6992 },

  // Province 2: Madhesh Province (8)
  { code: "bara", nameEn: "Bara", nameNe: "बारा", provinceNumber: 2, provinceEn: "Madhesh", provinceNe: "मधेश", headquartersEn: "Kalaiya", latitude: 27.0333, longitude: 85.0000 },
  { code: "dhanusha", nameEn: "Dhanusha", nameNe: "धनुषा", provinceNumber: 2, provinceEn: "Madhesh", provinceNe: "मधेश", headquartersEn: "Janakpur", latitude: 26.7288, longitude: 85.9263 },
  { code: "mahottari", nameEn: "Mahottari", nameNe: "महोत्तरी", provinceNumber: 2, provinceEn: "Madhesh", provinceNe: "मधेश", headquartersEn: "Jaleshwar", latitude: 26.6472, longitude: 85.8000 },
  { code: "parsa", nameEn: "Parsa", nameNe: "पर्सा", provinceNumber: 2, provinceEn: "Madhesh", provinceNe: "मधेश", headquartersEn: "Birgunj", latitude: 27.0104, longitude: 84.8770 },
  { code: "rautahat", nameEn: "Rautahat", nameNe: "रौतहट", provinceNumber: 2, provinceEn: "Madhesh", provinceNe: "मधेश", headquartersEn: "Gaur", latitude: 26.7644, longitude: 85.2783 },
  { code: "saptari", nameEn: "Saptari", nameNe: "सप्तरी", provinceNumber: 2, provinceEn: "Madhesh", provinceNe: "मधेश", headquartersEn: "Rajbiraj", latitude: 26.5400, longitude: 86.7450 },
  { code: "sarlahi", nameEn: "Sarlahi", nameNe: "सर्लाही", provinceNumber: 2, provinceEn: "Madhesh", provinceNe: "मधेश", headquartersEn: "Malangwa", latitude: 26.8567, longitude: 85.5594 },
  { code: "siraha", nameEn: "Siraha", nameNe: "सिराहा", provinceNumber: 2, provinceEn: "Madhesh", provinceNe: "मधेश", headquartersEn: "Siraha", latitude: 26.6542, longitude: 86.2081 },

  // Province 3: Bagmati Province (13)
  { code: "bhaktapur", nameEn: "Bhaktapur", nameNe: "भक्तपुर", provinceNumber: 3, provinceEn: "Bagmati", provinceNe: "बागमती", headquartersEn: "Bhaktapur", latitude: 27.6710, longitude: 85.4298 },
  { code: "chitwan", nameEn: "Chitwan", nameNe: "चितवन", provinceNumber: 3, provinceEn: "Bagmati", provinceNe: "बागमती", headquartersEn: "Bharatpur", latitude: 27.6833, longitude: 84.4333 },
  { code: "dhading", nameEn: "Dhading", nameNe: "धादिङ", provinceNumber: 3, provinceEn: "Bagmati", provinceNe: "बागमती", headquartersEn: "Nilkantha", latitude: 27.9114, longitude: 84.8925 },
  { code: "dolakha", nameEn: "Dolakha", nameNe: "दोलखा", provinceNumber: 3, provinceEn: "Bagmati", provinceNe: "बागमती", headquartersEn: "Bhimeshwar", latitude: 27.6644, longitude: 86.0500 },
  { code: "kathmandu", nameEn: "Kathmandu", nameNe: "काठमाडौं", provinceNumber: 3, provinceEn: "Bagmati", provinceNe: "बागमती", headquartersEn: "Kathmandu", latitude: 27.7172, longitude: 85.3240, isDefault: true },
  { code: "kavrepalanchok", nameEn: "Kavrepalanchok", nameNe: "काभ्रेपलाञ्चोक", provinceNumber: 3, provinceEn: "Bagmati", provinceNe: "बागमती", headquartersEn: "Dhulikhel", latitude: 27.6221, longitude: 85.5428 },
  { code: "lalitpur", nameEn: "Lalitpur", nameNe: "ललितपुर", provinceNumber: 3, provinceEn: "Bagmati", provinceNe: "बागमती", headquartersEn: "Lalitpur", latitude: 27.6644, longitude: 85.3188 },
  { code: "makwanpur", nameEn: "Makwanpur", nameNe: "मकवानपुर", provinceNumber: 3, provinceEn: "Bagmati", provinceNe: "बागमती", headquartersEn: "Hetauda", latitude: 27.4284, longitude: 85.0322 },
  { code: "nuwakot", nameEn: "Nuwakot", nameNe: "नुवाकोट", provinceNumber: 3, provinceEn: "Bagmati", provinceNe: "बागमती", headquartersEn: "Bidur", latitude: 27.9136, longitude: 85.1436 },
  { code: "ramechhap", nameEn: "Ramechhap", nameNe: "रामेछाप", provinceNumber: 3, provinceEn: "Bagmati", provinceNe: "बागमती", headquartersEn: "Manthali", latitude: 27.3944, longitude: 86.0600 },
  { code: "rasuwa", nameEn: "Rasuwa", nameNe: "रसुवा", provinceNumber: 3, provinceEn: "Bagmati", provinceNe: "बागमती", headquartersEn: "Dhunche", latitude: 28.1114, longitude: 85.2975 },
  { code: "sindhuli", nameEn: "Sindhuli", nameNe: "सिन्धुली", provinceNumber: 3, provinceEn: "Bagmati", provinceNe: "बागमती", headquartersEn: "Kamalamai", latitude: 27.2117, longitude: 85.9150 },
  { code: "sindhupalchok", nameEn: "Sindhupalchok", nameNe: "सिन्धुपाल्चोक", provinceNumber: 3, provinceEn: "Bagmati", provinceNe: "बागमती", headquartersEn: "Chautara", latitude: 27.7711, longitude: 85.7131 },

  // Province 4: Gandaki Province (11)
  { code: "baglung", nameEn: "Baglung", nameNe: "बागलुङ", provinceNumber: 4, provinceEn: "Gandaki", provinceNe: "गण्डकी", headquartersEn: "Baglung", latitude: 28.2719, longitude: 83.5898 },
  { code: "gorkha", nameEn: "Gorkha", nameNe: "गोरखा", provinceNumber: 4, provinceEn: "Gandaki", provinceNe: "गण्डकी", headquartersEn: "Gorkha", latitude: 28.0000, longitude: 84.6333 },
  { code: "kaski", nameEn: "Kaski", nameNe: "कास्की", provinceNumber: 4, provinceEn: "Gandaki", provinceNe: "गण्डकी", headquartersEn: "Pokhara", latitude: 28.2096, longitude: 83.9856 },
  { code: "lamjung", nameEn: "Lamjung", nameNe: "लमजुङ", provinceNumber: 4, provinceEn: "Gandaki", provinceNe: "गण्डकी", headquartersEn: "Besisahar", latitude: 28.2347, longitude: 84.3775 },
  { code: "manang", nameEn: "Manang", nameNe: "मनाङ", provinceNumber: 4, provinceEn: "Gandaki", provinceNe: "गण्डकी", headquartersEn: "Chame", latitude: 28.5522, longitude: 84.2367 },
  { code: "mustang", nameEn: "Mustang", nameNe: "मुस्ताङ", provinceNumber: 4, provinceEn: "Gandaki", provinceNe: "गण्डकी", headquartersEn: "Jomsom", latitude: 28.7806, longitude: 83.7236 },
  { code: "myagdi", nameEn: "Myagdi", nameNe: "म्याग्दी", provinceNumber: 4, provinceEn: "Gandaki", provinceNe: "गण्डकी", headquartersEn: "Beni", latitude: 28.3447, longitude: 83.5656 },
  { code: "nawalpur", nameEn: "Nawalparasi East", nameNe: "नवलपरासी (बर्दघाट सुस्ता पूर्व)", provinceNumber: 4, provinceEn: "Gandaki", provinceNe: "गण्डकी", headquartersEn: "Kawasoti", latitude: 27.6461, longitude: 84.1228 },
  { code: "parbat", nameEn: "Parbat", nameNe: "पर्वत", provinceNumber: 4, provinceEn: "Gandaki", provinceNe: "गण्डकी", headquartersEn: "Kusma", latitude: 28.2194, longitude: 83.6797 },
  { code: "syangja", nameEn: "Syangja", nameNe: "स्याङ्जा", provinceNumber: 4, provinceEn: "Gandaki", provinceNe: "गण्डकी", headquartersEn: "Putalibazar", latitude: 28.0969, longitude: 83.8711 },
  { code: "tanahun", nameEn: "Tanahun", nameNe: "तनहुँ", provinceNumber: 4, provinceEn: "Gandaki", provinceNe: "गण्डकी", headquartersEn: "Damauli", latitude: 27.9711, longitude: 84.2650 },

  // Province 5: Lumbini Province (12)
  { code: "arghakhanchi", nameEn: "Arghakhanchi", nameNe: "अर्घाखाँची", provinceNumber: 5, provinceEn: "Lumbini", provinceNe: "लुम्बिनी", headquartersEn: "Sandhikharka", latitude: 27.9681, longitude: 83.1333 },
  { code: "banke", nameEn: "Banke", nameNe: "बाँके", provinceNumber: 5, provinceEn: "Lumbini", provinceNe: "लुम्बिनी", headquartersEn: "Nepalgunj", latitude: 28.0500, longitude: 81.6167 },
  { code: "bardiya", nameEn: "Bardiya", nameNe: "बर्दिया", provinceNumber: 5, provinceEn: "Lumbini", provinceNe: "लुम्बिनी", headquartersEn: "Gulariya", latitude: 28.2067, longitude: 81.3450 },
  { code: "dang", nameEn: "Dang", nameNe: "दाङ", provinceNumber: 5, provinceEn: "Lumbini", provinceNe: "लुम्बिनी", headquartersEn: "Ghorahi", latitude: 28.0408, longitude: 82.4864 },
  { code: "gulmi", nameEn: "Gulmi", nameNe: "गुल्मी", provinceNumber: 5, provinceEn: "Lumbini", provinceNe: "लुम्बिनी", headquartersEn: "Tamghas", latitude: 28.0667, longitude: 83.2500 },
  { code: "kapilvastu", nameEn: "Kapilvastu", nameNe: "कपिलवस्तु", provinceNumber: 5, provinceEn: "Lumbini", provinceNe: "लुम्बिनी", headquartersEn: "Taulihawa", latitude: 27.5414, longitude: 83.0528 },
  { code: "parasi", nameEn: "Nawalparasi West", nameNe: "नवलपरासी (बर्दघाट सुस्ता पश्चिम)", provinceNumber: 5, provinceEn: "Lumbini", provinceNe: "लुम्बिनी", headquartersEn: "Ramgram", latitude: 27.5300, longitude: 83.6717 },
  { code: "palpa", nameEn: "Palpa", nameNe: "पाल्पा", provinceNumber: 5, provinceEn: "Lumbini", provinceNe: "लुम्बिनी", headquartersEn: "Tansen", latitude: 27.8667, longitude: 83.5500 },
  { code: "pyuthan", nameEn: "Pyuthan", nameNe: "प्यूठान", provinceNumber: 5, provinceEn: "Lumbini", provinceNe: "लुम्बिनी", headquartersEn: "Pyuthan", latitude: 28.1000, longitude: 82.8667 },
  { code: "rolpa", nameEn: "Rolpa", nameNe: "रोल्पा", provinceNumber: 5, provinceEn: "Lumbini", provinceNe: "लुम्बिनी", headquartersEn: "Liwang", latitude: 28.3017, longitude: 82.6347 },
  { code: "rukum-east", nameEn: "Rukum East", nameNe: "पूर्वी रुकुम", provinceNumber: 5, provinceEn: "Lumbini", provinceNe: "लुम्बिनी", headquartersEn: "Rukumkot", latitude: 28.6094, longitude: 82.6200 },
  { code: "rupandehi", nameEn: "Rupandehi", nameNe: "रुपन्देही", provinceNumber: 5, provinceEn: "Lumbini", provinceNe: "लुम्बिनी", headquartersEn: "Siddharthanagar", latitude: 27.5065, longitude: 83.4502 },

  // Province 6: Karnali Province (10)
  { code: "dailekh", nameEn: "Dailekh", nameNe: "दैलेख", provinceNumber: 6, provinceEn: "Karnali", provinceNe: "कर्णाली", headquartersEn: "Narayan", latitude: 28.8442, longitude: 81.7100 },
  { code: "dolpa", nameEn: "Dolpa", nameNe: "डोल्पा", provinceNumber: 6, provinceEn: "Karnali", provinceNe: "कर्णाली", headquartersEn: "Dunai", latitude: 28.9533, longitude: 82.8989 },
  { code: "humla", nameEn: "Humla", nameNe: "हुम्ला", provinceNumber: 6, provinceEn: "Karnali", provinceNe: "कर्णाली", headquartersEn: "Simikot", latitude: 29.9694, longitude: 81.8256 },
  { code: "jajarkot", nameEn: "Jajarkot", nameNe: "जाजरकोट", provinceNumber: 6, provinceEn: "Karnali", provinceNe: "कर्णाली", headquartersEn: "Khalanga", latitude: 28.7000, longitude: 82.2000 },
  { code: "jumla", nameEn: "Jumla", nameNe: "जुम्ला", provinceNumber: 6, provinceEn: "Karnali", provinceNe: "कर्णाली", headquartersEn: "Chandannath", latitude: 29.2747, longitude: 82.1838 },
  { code: "kalikot", nameEn: "Kalikot", nameNe: "कालिकोट", provinceNumber: 6, provinceEn: "Karnali", provinceNe: "कर्णाली", headquartersEn: "Manma", latitude: 29.1500, longitude: 81.6167 },
  { code: "mugu", nameEn: "Mugu", nameNe: "मुगु", provinceNumber: 6, provinceEn: "Karnali", provinceNe: "कर्णाली", headquartersEn: "Gamgadhi", latitude: 29.5500, longitude: 82.1500 },
  { code: "rukum-west", nameEn: "Rukum West", nameNe: "पश्चिम रुकुम", provinceNumber: 6, provinceEn: "Karnali", provinceNe: "कर्णाली", headquartersEn: "Musikot", latitude: 28.6333, longitude: 82.4667 },
  { code: "salyan", nameEn: "Salyan", nameNe: "सल्यान", provinceNumber: 6, provinceEn: "Karnali", provinceNe: "कर्णाली", headquartersEn: "Salyan", latitude: 28.3750, longitude: 82.1617 },
  { code: "surkhet", nameEn: "Surkhet", nameNe: "सुर्खेत", provinceNumber: 6, provinceEn: "Karnali", provinceNe: "कर्णाली", headquartersEn: "Birendranagar", latitude: 28.6000, longitude: 81.6333 },

  // Province 7: Sudurpashchim Province (9)
  { code: "achham", nameEn: "Achham", nameNe: "अछाम", provinceNumber: 7, provinceEn: "Sudurpashchim", provinceNe: "सुदूरपश्चिम", headquartersEn: "Mangalsen", latitude: 29.1417, longitude: 81.2514 },
  { code: "baitadi", nameEn: "Baitadi", nameNe: "बैतडी", provinceNumber: 7, provinceEn: "Sudurpashchim", provinceNe: "सुदूरपश्चिम", headquartersEn: "Dasharathchand", latitude: 29.5500, longitude: 80.4167 },
  { code: "bajhang", nameEn: "Bajhang", nameNe: "बझाङ", provinceNumber: 7, provinceEn: "Sudurpashchim", provinceNe: "सुदूरपश्चिम", headquartersEn: "Chainpur", latitude: 29.5500, longitude: 81.2000 },
  { code: "bajura", nameEn: "Bajura", nameNe: "बाजुरा", provinceNumber: 7, provinceEn: "Sudurpashchim", provinceNe: "सुदूरपश्चिम", headquartersEn: "Martadi", latitude: 29.4556, longitude: 81.4833 },
  { code: "dadeldhura", nameEn: "Dadeldhura", nameNe: "डडेल्धुरा", provinceNumber: 7, provinceEn: "Sudurpashchim", provinceNe: "सुदूरपश्चिम", headquartersEn: "Amargadhi", latitude: 29.3000, longitude: 80.5833 },
  { code: "darchula", nameEn: "Darchula", nameNe: "दार्चुला", provinceNumber: 7, provinceEn: "Sudurpashchim", provinceNe: "सुदूरपश्चिम", headquartersEn: "Mahakali", latitude: 29.8400, longitude: 80.5400 },
  { code: "doti", nameEn: "Doti", nameNe: "डोटी", provinceNumber: 7, provinceEn: "Sudurpashchim", provinceNe: "सुदूरपश्चिम", headquartersEn: "Dipayal Silgadhi", latitude: 29.2667, longitude: 80.9333 },
  { code: "kailali", nameEn: "Kailali", nameNe: "कैलाली", provinceNumber: 7, provinceEn: "Sudurpashchim", provinceNe: "सुदूरपश्चिम", headquartersEn: "Dhangadhi", latitude: 28.7014, longitude: 80.5898 },
  { code: "kanchanpur", nameEn: "Kanchanpur", nameNe: "कञ्चनपुर", provinceNumber: 7, provinceEn: "Sudurpashchim", provinceNe: "सुदूरपश्चिम", headquartersEn: "Bhimdatta", latitude: 28.9639, longitude: 80.1772 },
];
