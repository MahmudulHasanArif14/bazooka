// src/lib/sylhet-wards.ts

/**
 * Ward → Area mapping for Sylhet City Corporation.
 *
 * Keep in sync with `delivery_ward_mahallas` table in Supabase.
 * DB is authoritative; this is UI-only.
 */

export const SYLHET_WARD_AREAS: Record<number, string[]> = {
  // Ward 1
  1: [
    "Chowhatta",
    "Dargah Gate",
    "Dargah Mahalla",
    "Darshan Deuri",
    "Jhornar Par",
    "Mia Fazil Chist",
    "Mirer Maydan",
    "Rajargali",
    "West Ambarkhana",
    "Purba Subid Bazar",
  ],

  // Ward 2
  2: [
    "Barai Para",
    "Chowhatta Old Medical",
    "Dariapara",
    "Jallar Par",
    "Kazi Elias",
    "Khetripara",
    "Kuritola",
    "Mirza Jangal",
    "Puler Par",
    "Saraspur",
    "Zindabazar",
  ],

  // Ward 3
  3: [
    "Kajal Shah Medical",
    "Kajal Shah R/A",
    "Munshipara R/A",
    "West Kajal Shah",
    "Police Line",
    "Subid Bazar",
  ],

  // Ward 4
  4: [
    "Ambarkhana (Part)",
    "Dattapara",
    "Housing Estate",
    "Lichu Bagan",
    "Mazumdari",
  ],

  // Ward 5
  5: [
    "Borobazar",
    "Electric Supply",
    "Goyai Tula",
    "Khasdobir",
    "Shahi Eidgah",
  ],

  // Ward 6
  6: ["Badam Bagicha", "Chowkidighi", "Eliaskandi", "Syedmogni"],

  // Ward 7
  7: [
    "Jalalabad",
    "West Pir Moholla",
    "Fazil Chisht",
    "Mitali R/A",
    "Bon Kolapara",
    "Sayef Khan Road",
    "Subid Bazar (North Part)",
  ],

  // Ward 8
  8: [
    "Brahman Shashan",
    "Hauldar Para",
    "Kalibari",
    "Kucharpara",
    "Chatibohor",
    "Panitula",
    "Pathantula",
    "Uttar Pir Moholla",
  ],

  // Ward 9
  9: [
    "Akhalia Ghat (Less than Half)",
    "Tapoban",
    "Khuliapara",
    "Surma",
    "Dhanukhata",
    "Baghbari",
    "Narsing Tila",
    "Madina Market",
    "Nehari Para",
    "Pathantula",
    "Sagardigir Par",
  ],

  // Ward 10
  10: [
    "Ghasitula",
    "Shamimabad",
    "Kalapara",
    "Majumder Para",
    "Molla Para",
    "Nawab Road",
    "Wapda",
    "Mokam Bari",
    "Betbazar",
    "Dohor",
    "Kanishail",
    "Ghaipara",
    "Lama Para",
  ],

  // Ward 11
  11: [
    "Bhatalia",
    "Bil Par",
    "Kajal Shah",
    "Lala Dighirpar",
    "Madhu Shahid",
    "Noapara",
    "Rekabi Bazar",
    "Kuarpar",
  ],

  // Ward 12
  12: ["Bhangatikar", "Itakhola", "Saudagartala", "Sheikhghat"],

  // Ward 13
  13: [
    "Mirza Jangal",
    "Tufkhana",
    "Jamtala",
    "Telihawor",
    "Taltola South",
    "Lamabazar",
    "Masudighir Par",
    "Ramer Dighir Par",
    "Dariapara",
  ],

  // Ward 14
  14: [
    "Bandar Bazar",
    "Brahmandi Bazar",
    "Chali Bandar West",
    "Chhararpar",
    "Hasan Market",
    "Dak Bangla Road",
    "Dhopa Dighirpar",
    "Jallar Par",
    "Jamtala",
    "Hawkers Market",
    "Kastagarh",
    "Kamal Garh",
    "Kalighat",
    "Lal Dighirpar",
    "Biponi",
    "Mirza Jangal",
    "Shah Chatt Road",
    "Uttar Taltola",
    "Zindabazar",
  ],

  // Ward 15
  15: [
    "Bandar Bazar",
    "Baruth Khana",
    "Chali Bandar",
    "Churi Patti",
    "Hasan Market",
    "Jail Road",
    "Joynagar",
    "Jaiyar Pur",
    "Nayarpool",
    "Noapara",
    "Subhanighat",
    "Puran Lane",
    "Uttar Dhopa Dighirpar",
    "Zindabazar",
  ],

  // Ward 16
  16: [
    "Dhopa Dighirpar",
    "Kumarpara",
    "Saudagartula",
    "Charadighirpar",
    "Naya Sarak",
    "Mirbox Tula",
    "Hawapara",
    "Tantipara",
    "East Zindabazar",
    "Kahan Deuri",
  ],

  // Ward 17
  17: [
    "Kazir Tula",
    "Mirbox Tula",
    "Chandantula",
    "Ambarkhana (Part)",
    "Chowhatta",
    "Uncha Sarak",
    "Kazi Jalaluddin Mahalla",
  ],

  // Ward 18
  18: [
    "Mirabazar",
    "Agpara",
    "Raynagar (West Part)",
    "Jherjheri Para",
    "Rajbari (West Part)",
    "Sonatala",
    "Shahi Eidgah South-East Part",
    "Kumarpara East Part",
    "Jhornar Par",
    "Syed Mustakim Ali Laskar Road",
    "Sabujbag",
    "Khandakar Masjid Goli",
  ],

  // Ward 19
  19: [
    "Alam Tula (0196)",
    "Daptari Para (0197)",
    "Darjiband-2 (0202)",
    "Darji Para (0193)",
    "East Shahi Eidgah (0201)",
    "Khar Para (0200)",
    "East Raynagar (0198)",
    "Sonapara (0194)",
    "Darji Band-1 (0195)",
    "Muktar Khan Kirmani (0199)",
  ],

  // Ward 20
  20: [
    "Bhatatikar",
    "Brahman Para",
    "Gopal Tila",
    "Hatimbag",
    "Lakri Para",
    "Sadipur",
    "Shaplabag",
    "Rajpara",
    "Tilagarh",
    "Senpara",
    "Kharadipara",
  ],

  // Ward 21
  21: [
    "Baluchar South",
    "Kharadi Para",
    "Lama Para",
    "Mazumder Para",
    "Raynagar",
    "Sen Para",
    "Sonar Para",
    "Shibganj",
  ],

  // Ward 22
  22: [
    "Shahjalal Uposhohor - Block A",
    "Shahjalal Uposhohor - Block B",
    "Shahjalal Uposhohor - Block C",
    "Shahjalal Uposhohor - Block D",
    "Shahjalal Uposhohor - Block E",
    "Shahjalal Uposhohor - Block F",
    "Shahjalal Uposhohor - Block G",
    "Shahjalal Uposhohor - Block H",
    "Shahjalal Uposhohor - Block I",
    "Shahjalal Uposhohor - Block J",
    "Bangladesh Bank Colony",
  ],

  // Ward 23
  23: [
    "Machimpur",
    "Mendibag",
    "Dewanbag",
    "Sadipur",
    "Upokontho",
    "Dubri Haor",
  ],

  // Ward 24
  24: [
    "Hatimbag",
    "Kushighat",
    "Lama Para",
    "Mira Para",
    "Sadatikar",
    "Sadar Para",
    "Sabujbag",
    "Terraton",
    "Tultikar",
    "Soidanibag",
    "Naya Bazar",
  ],

  // Ward 25
  25: [
    "Kayesthorail",
    "Muchargaon",
    "Khojarkhola",
    "Momin Khola",
    "Barkhola",
    "Humayun Rashid Chattar",
  ],

  // Ward 26
  26: [
    "Bharthkhala North",
    "Chandnighat",
    "Jhalopara",
    "Kadamtali",
    "Sadhur Bazar",
    "Momin Khola East",
    "Gangu North",
  ],

  // Ward 27
  27: [
    "Alampur",
    "Gotatikor East Para",
    "Ganganagar",
    "Gotatikor",
    "Pathanpara",
    "Hobinondi",
    "Poityapara",
  ],

  // Ward 28
  28: [
    "Gangu",
    "Kazirkhola",
    "Riasotpur",
    "Boroikandi",
    "Sunampur",
    "Rayergaon",
    "Kamushuna",
  ],

  // Ward 29
  29: ["Kadamtoli (Part)", "Technical Road", "Bongobir Road"],

  // Ward 30
  30: [
    "Chandai",
    "Chandai Pashchimpara",
    "Chandai Majhpara",
    "Chandai Tiorgaon",
    "Chandai Telipara",
    "Chandai Talukdarpara",
    "Chandai Nazarpur",
    "Jainpur",
    "Bokshipur",
    "Galimpur",
    "Daudpur",
  ],

  // Ward 31
  31: [
    "Sonapur",
    "Naya Basti (Kushighat Nayabasti)",
    "Kuituk (Kushirtuk/Kasba Kuituk)",
    "Mirerchok",
    "Muktirchok",
    "Muradpur",
    "Pirerchok",
  ],

  // Ward 32
  32: [
    "Kalyanpur",
    "Betar Kendra",
    "Islampur (Major Tila)",
    "Islampur Colony",
    "Muslimnagar",
    "Mukirpara",
    "Murila",
    "Noorpur",
    "Nathpara",
    "Atalu",
    "East Bhatpara",
    "West Bhatpara",
    "Kandihuta",
    "Mirapara",
    "East Shaplabhag",
    "Dipika R/A",
    "Tultikar Residential Area",
    "East Kushighat",
    "Shahporan Residential Area (Half)",
    "Islampur South-Falguni",
    "Malua House R/A",
    "Uttara R/A",
    "Evergreen Mirapara",
  ],

  // Ward 33
  33: [
    "Khadimpara",
    "Kalatiker",
    "Monipuripara Basti",
    "Bahar Daspara",
    "Dhanakandi",
    "Panchagari",
    "Lalkhatangi",
    "Shahporan",
    "Bahar Residential Area",
    "ATI",
    "Bhawal Tila",
    "Islamabad",
    "Kallagram",
  ],

  // Ward 34
  34: [
    "Khadimpara",
    "Mir Mahalla",
    "Shahporan Uposhohor Residential Area",
    "Bahar Colony",
    "Bahubal Residential Area",
    "Uddin Tila and Kalatikar",
  ],

  // Ward 35
  35: [
    "Islampur (Major Tila)",
    "Bagmara",
    "Tilagarh Ecopark (Part)",
    "Alutal",
    "Jahanpur",
    "North Jahanpur",
    "Syedpur",
    "Mohammadpur",
    "North Mohammadpur",
    "Purabi",
    "Chamelibag",
    "Shyamoli R/A",
    "Sylhet Government College (Part)",
  ],

  // Ward 36
  36: [
    "North Baluchar",
    "Tilagarh Ecopark",
    "Al-Islah",
    "Jonaki",
    "Focus",
    "Baluchar Point",
    "Shib Bari Point",
  ],

  // Ward 37
  37: [
    "Dolia",
    "Tilar Gaon",
    "SUST-PRB",
    "Bargul",
    "Duski",
    "Barabari",
    "Noapara",
    "Karipara",
    "Khalapara",
    "Chandiyala",
    "Mohammadi R/A",
    "Dhamalipara",
    "Jogipara",
    "Khadra Model Town",
  ],

  // Ward 38
  38: [
    "Tiorbari",
    "Khaligaon",
    "Haydarpur",
    "Charugaon",
    "Saheber Gaon",
    "Sheikhpara",
    "Nazirer Gaon",
    "Kumar Gaon",
    "Akhalia Ghat",
  ],

  // Ward 39
  39: [
    "Shahapur",
    "Naya Khuruma Khala",
    "Khuruma Khala",
    "Pirpur",
    "Tukergaon",
    "Noapara",
    "Talukdarpara",
    "Moiarchar",
    "Noagaon",
    "Tuker Para",
    "Gauripur Area",
  ],

  // Ward 40
  40: [
    "Kuchai",
    "Palpur",
    "South Kushighat",
    "Chhita Srirampur",
    "Ruganpur",
    "Samal Hasan",
    "Majlishpur",
    "Ganganagar",
    "Monipur",
    "Alampur",
    "Chhita Gotatikor",
    "Gangaramer Chak",
  ],

  // Ward 41
  41: ["Paschim Bhag", "Paschim Bhag R/A", "Sarping"],

  // Ward 42
  42: [
    "Tayyab Kamal",
    "Sheikhpara",
    "Sultanpur",
    "South Sultanpur",
    "Srirampur",
    "East Srirampur",
    "South Srirampur",
    "North Srirampur",
    "West Srirampur",
    "Ulakipara",
    "Baraya Northbhag",
  ],
};

// ============================================================
// Site settings keys
// ============================================================
export const SETTING_KEY_DELIVERY_CHARGE = "delivery_charge";
export const SETTING_KEY_FREE_DELIVERY_THRESHOLD = "free_delivery_threshold";
export const SETTING_KEY_SYLHET_FREE_DELIVERY = "sylhet_free_delivery_enabled";

/**
 * All Sylhet City Corporation wards.
 */
export const SYLHET_WARDS = Array.from({ length: 42 }, (_, i) => i + 1);

/**
 * UI-only check.
 * Server RPC is the source of truth.
 */
export function isFreeDeliveryEligible(
  city: string,
  ward: number | "" | null | undefined,
  mahalla: string | null | undefined,
): boolean {
  if (city !== "Sylhet") return false;
  if (ward === "" || ward === null || ward === undefined) return false;
  if (!mahalla) return false;

  const areas = SYLHET_WARD_AREAS[ward];
  return areas ? areas.includes(mahalla) : false;
}

/**
 * Compute the delivery fee for checkout.
 * Rules (in order):
 *   1. If subtotal >= freeDeliveryThreshold → 0
 *   2. If City=Sylhet AND Ward+Area eligible AND sylhetFreeEnabled → 0
 *   3. Else → baseDeliveryCharge
 *
 * UI-only. Server RPC is the source of truth.
 */
export function computeDeliveryFee(opts: {
  city: string;
  ward: number | "" | null | undefined;
  mahalla: string | null | undefined;
  subtotal: number;
  baseDeliveryCharge: number;
  freeDeliveryThreshold: number;
  sylhetFreeEnabled: boolean;
}): number {
  const {
    city,
    ward,
    mahalla,
    subtotal,
    baseDeliveryCharge,
    freeDeliveryThreshold,
    sylhetFreeEnabled,
  } = opts;

  if (freeDeliveryThreshold > 0 && subtotal >= freeDeliveryThreshold) {
    return 0;
  }

  if (sylhetFreeEnabled && isFreeDeliveryEligible(city, ward, mahalla)) {
    return 0;
  }

  return baseDeliveryCharge;
}
