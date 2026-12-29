import { CurrencyOption } from '../types/travel';

interface RawCurrencyEntry {
  code: string;
  symbol: string;
  name: string;
  keywords: string;
  rate: number;
  decimals?: number;
}

export const POPULAR_CURRENCY_CODES: string[] = [
  'USD',
  'EUR',
  'GBP',
  'BDT',
  'INR',
  'AED',
  'SAR',
  'JPY',
  'CAD',
  'AUD',
  'SGD',
  'MYR',
];

// Comprehensive 160+ ISO 4217 world currencies with realistic fallback rates from USD.
// Live rates overwrite these at runtime from https://open.er-api.com/v6/latest/USD.
const RAW_WORLD_CURRENCIES: RawCurrencyEntry[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar', keywords: 'united states america usa dollar', rate: 1 },
  { code: 'EUR', symbol: '€', name: 'Euro', keywords: 'europe germany france italy spain netherlands eurozone', rate: 0.92 },
  { code: 'GBP', symbol: '£', name: 'British Pound', keywords: 'united kingdom uk england scotland london pound sterling', rate: 0.79 },
  { code: 'BDT', symbol: '৳', name: 'Bangladeshi Taka', keywords: 'bangladesh dhaka taka', rate: 119.5 },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', keywords: 'india delhi mumbai kolkata rupee', rate: 84.2 },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham', keywords: 'united arab emirates dubai abu dhabi dirham', rate: 3.6725 },
  { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal', keywords: 'saudi arabia riyadh jeddah makkah riyal', rate: 3.75 },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen', keywords: 'japan tokyo kyoto yen', rate: 154, decimals: 0 },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar', keywords: 'canada toronto vancouver dollar', rate: 1.39 },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', keywords: 'australia sydney melbourne dollar', rate: 1.53 },
  { code: 'CHF', symbol: 'CHF', name: 'Swiss Franc', keywords: 'switzerland zurich geneva franc', rate: 0.88 },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan', keywords: 'china beijing shanghai yuan renminbi rmb', rate: 7.24 },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar', keywords: 'singapore dollar', rate: 1.34 },
  { code: 'MYR', symbol: 'RM', name: 'Malaysian Ringgit', keywords: 'malaysia kuala lumpur ringgit', rate: 4.46 },
  { code: 'THB', symbol: '฿', name: 'Thai Baht', keywords: 'thailand bangkok phuket baht', rate: 34.5 },
  { code: 'PKR', symbol: '₨', name: 'Pakistani Rupee', keywords: 'pakistan karachi lahore islamabad rupee', rate: 278 },
  { code: 'NPR', symbol: 'रू', name: 'Nepalese Rupee', keywords: 'nepal kathmandu rupee', rate: 134.5 },
  { code: 'LKR', symbol: 'Rs', name: 'Sri Lankan Rupee', keywords: 'sri lanka colombo rupee', rate: 292 },
  { code: 'AFN', symbol: '؋', name: 'Afghan Afghani', keywords: 'afghanistan kabul afghani', rate: 68 },
  { code: 'ALL', symbol: 'L', name: 'Albanian Lek', keywords: 'albania tirana lek', rate: 92 },
  { code: 'AMD', symbol: '֏', name: 'Armenian Dram', keywords: 'armenia yerevan dram', rate: 388 },
  { code: 'ANG', symbol: 'ƒ', name: 'Netherlands Antillean Guilder', keywords: 'curacao sint maarten guilder', rate: 1.79 },
  { code: 'AOA', symbol: 'Kz', name: 'Angolan Kwanza', keywords: 'angola luanda kwanza', rate: 912 },
  { code: 'ARS', symbol: '$', name: 'Argentine Peso', keywords: 'argentina buenos aires peso', rate: 995 },
  { code: 'AWG', symbol: 'ƒ', name: 'Aruban Florin', keywords: 'aruba florin', rate: 1.79 },
  { code: 'AZN', symbol: '₼', name: 'Azerbaijani Manat', keywords: 'azerbaijan baku manat', rate: 1.7 },
  { code: 'BAM', symbol: 'KM', name: 'Bosnia Convertible Mark', keywords: 'bosnia herzegovina sarajevo mark', rate: 1.8 },
  { code: 'BBD', symbol: 'Bds$', name: 'Barbadian Dollar', keywords: 'barbados dollar', rate: 2 },
  { code: 'BGN', symbol: 'лв', name: 'Bulgarian Lev', keywords: 'bulgaria sofia lev', rate: 1.8 },
  { code: 'BHD', symbol: 'BD', name: 'Bahraini Dinar', keywords: 'bahrain manama dinar', rate: 0.376, decimals: 3 },
  { code: 'BIF', symbol: 'FBu', name: 'Burundian Franc', keywords: 'burundi franc', rate: 2900, decimals: 0 },
  { code: 'BMD', symbol: '$', name: 'Bermudian Dollar', keywords: 'bermuda dollar', rate: 1 },
  { code: 'BND', symbol: 'B$', name: 'Brunei Dollar', keywords: 'brunei dollar', rate: 1.34 },
  { code: 'BOB', symbol: 'Bs.', name: 'Bolivian Boliviano', keywords: 'bolivia boliviano', rate: 6.91 },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real', keywords: 'brazil rio sao paulo real', rate: 5.78 },
  { code: 'BSD', symbol: '$', name: 'Bahamian Dollar', keywords: 'bahamas nassau dollar', rate: 1 },
  { code: 'BTN', symbol: 'Nu.', name: 'Bhutanese Ngultrum', keywords: 'bhutan thimphu ngultrum', rate: 84.2 },
  { code: 'BWP', symbol: 'P', name: 'Botswanan Pula', keywords: 'botswana pula', rate: 13.5 },
  { code: 'BYN', symbol: 'Br', name: 'Belarusian Ruble', keywords: 'belarus minsk ruble', rate: 3.27 },
  { code: 'BZD', symbol: 'BZ$', name: 'Belize Dollar', keywords: 'belize dollar', rate: 2 },
  { code: 'CDF', symbol: 'FC', name: 'Congolese Franc', keywords: 'congo kinshasa franc', rate: 2850, decimals: 0 },
  { code: 'CLP', symbol: '$', name: 'Chilean Peso', keywords: 'chile santiago peso', rate: 970, decimals: 0 },
  { code: 'COP', symbol: '$', name: 'Colombian Peso', keywords: 'colombia bogota medellin peso', rate: 4380, decimals: 0 },
  { code: 'CRC', symbol: '₡', name: 'Costa Rican Colón', keywords: 'costa rica colon', rate: 510, decimals: 0 },
  { code: 'CUP', symbol: '$', name: 'Cuban Peso', keywords: 'cuba havana peso', rate: 24 },
  { code: 'CVE', symbol: '$', name: 'Cape Verdean Escudo', keywords: 'cape verde escudo', rate: 101 },
  { code: 'CZK', symbol: 'Kč', name: 'Czech Koruna', keywords: 'czech republic prague koruna', rate: 23.4 },
  { code: 'DJF', symbol: 'Fdj', name: 'Djiboutian Franc', keywords: 'djibouti franc', rate: 177.7, decimals: 0 },
  { code: 'DKK', symbol: 'kr', name: 'Danish Krone', keywords: 'denmark copenhagen krone', rate: 6.86 },
  { code: 'DOP', symbol: 'RD$', name: 'Dominican Peso', keywords: 'dominican republic peso', rate: 60.2 },
  { code: 'DZD', symbol: 'DA', name: 'Algerian Dinar', keywords: 'algeria algiers dinar', rate: 133.5 },
  { code: 'EGP', symbol: 'E£', name: 'Egyptian Pound', keywords: 'egypt cairo pound', rate: 49.3 },
  { code: 'ERN', symbol: 'Nfk', name: 'Eritrean Nakfa', keywords: 'eritrea nakfa', rate: 15 },
  { code: 'ETB', symbol: 'Br', name: 'Ethiopian Birr', keywords: 'ethiopia addis ababa birr', rate: 121 },
  { code: 'FJD', symbol: 'FJ$', name: 'Fijian Dollar', keywords: 'fiji dollar', rate: 2.26 },
  { code: 'FKP', symbol: '£', name: 'Falkland Islands Pound', keywords: 'falkland islands pound', rate: 0.79 },
  { code: 'FOK', symbol: 'kr', name: 'Faroese Króna', keywords: 'faroe islands krona', rate: 6.86 },
  { code: 'GEL', symbol: '₾', name: 'Georgian Lari', keywords: 'georgia tbilisi lari', rate: 2.73 },
  { code: 'GGP', symbol: '£', name: 'Guernsey Pound', keywords: 'guernsey pound', rate: 0.79 },
  { code: 'GHS', symbol: 'GH₵', name: 'Ghanaian Cedi', keywords: 'ghana accra cedi', rate: 16.3 },
  { code: 'GIP', symbol: '£', name: 'Gibraltar Pound', keywords: 'gibraltar pound', rate: 0.79 },
  { code: 'GMD', symbol: 'D', name: 'Gambian Dalasi', keywords: 'gambia dalasi', rate: 71 },
  { code: 'GNF', symbol: 'FG', name: 'Guinean Franc', keywords: 'guinea franc', rate: 8600, decimals: 0 },
  { code: 'GTQ', symbol: 'Q', name: 'Guatemalan Quetzal', keywords: 'guatemala quetzal', rate: 7.72 },
  { code: 'GYD', symbol: 'G$', name: 'Guyanese Dollar', keywords: 'guyana dollar', rate: 209 },
  { code: 'HKD', symbol: 'HK$', name: 'Hong Kong Dollar', keywords: 'hong kong dollar', rate: 7.78 },
  { code: 'HNL', symbol: 'L', name: 'Honduran Lempira', keywords: 'honduras lempira', rate: 25.1 },
  { code: 'HRK', symbol: 'kn', name: 'Croatian Kuna', keywords: 'croatia zagreb kuna', rate: 6.94 },
  { code: 'HTG', symbol: 'G', name: 'Haitian Gourde', keywords: 'haiti gourde', rate: 131 },
  { code: 'HUF', symbol: 'Ft', name: 'Hungarian Forint', keywords: 'hungary budapest forint', rate: 378, decimals: 0 },
  { code: 'IDR', symbol: 'Rp', name: 'Indonesian Rupiah', keywords: 'indonesia bali jakarta rupiah', rate: 15850, decimals: 0 },
  { code: 'ILS', symbol: '₪', name: 'Israeli New Shekel', keywords: 'israel tel aviv jerusalem shekel', rate: 3.74 },
  { code: 'IMP', symbol: '£', name: 'Isle of Man Pound', keywords: 'isle of man pound', rate: 0.79 },
  { code: 'IQD', symbol: 'ع.د', name: 'Iraqi Dinar', keywords: 'iraq baghdad dinar', rate: 1310, decimals: 0 },
  { code: 'IRR', symbol: '﷼', name: 'Iranian Rial', keywords: 'iran tehran rial', rate: 42000, decimals: 0 },
  { code: 'ISK', symbol: 'kr', name: 'Icelandic Króna', keywords: 'iceland reykjavik krona', rate: 138, decimals: 0 },
  { code: 'JEP', symbol: '£', name: 'Jersey Pound', keywords: 'jersey pound', rate: 0.79 },
  { code: 'JMD', symbol: 'J$', name: 'Jamaican Dollar', keywords: 'jamaica kingston dollar', rate: 157 },
  { code: 'JOD', symbol: 'JD', name: 'Jordanian Dinar', keywords: 'jordan amman dinar', rate: 0.709, decimals: 3 },
  { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling', keywords: 'kenya nairobi shilling', rate: 129 },
  { code: 'KGS', symbol: 'с', name: 'Kyrgyzstani Som', keywords: 'kyrgyzstan bishkek som', rate: 86 },
  { code: 'KHR', symbol: '៛', name: 'Cambodian Riel', keywords: 'cambodia phnom penh siem reap riel', rate: 4060, decimals: 0 },
  { code: 'KID', symbol: '$', name: 'Kiribati Dollar', keywords: 'kiribati dollar', rate: 1.53 },
  { code: 'KMF', symbol: 'CF', name: 'Comorian Franc', keywords: 'comoros franc', rate: 452, decimals: 0 },
  { code: 'KRW', symbol: '₩', name: 'South Korean Won', keywords: 'south korea seoul busan won', rate: 1395, decimals: 0 },
  { code: 'KWD', symbol: 'KD', name: 'Kuwaiti Dinar', keywords: 'kuwait dinar', rate: 0.307, decimals: 3 },
  { code: 'KYD', symbol: '$', name: 'Cayman Islands Dollar', keywords: 'cayman islands dollar', rate: 0.83 },
  { code: 'KZT', symbol: '₸', name: 'Kazakhstani Tenge', keywords: 'kazakhstan almaty astana tenge', rate: 492 },
  { code: 'LAK', symbol: '₭', name: 'Laotian Kip', keywords: 'laos vientiane luang prabang kip', rate: 21900, decimals: 0 },
  { code: 'LBP', symbol: 'L£', name: 'Lebanese Pound', keywords: 'lebanon beirut pound', rate: 89500, decimals: 0 },
  { code: 'LRD', symbol: '$', name: 'Liberian Dollar', keywords: 'liberia monrovia dollar', rate: 192 },
  { code: 'LSL', symbol: 'L', name: 'Lesotho Loti', keywords: 'lesotho loti', rate: 18 },
  { code: 'LYD', symbol: 'LD', name: 'Libyan Dinar', keywords: 'libya tripoli dinar', rate: 4.85 },
  { code: 'MAD', symbol: 'MAD', name: 'Moroccan Dirham', keywords: 'morocco marrakech casablanca dirham', rate: 9.95 },
  { code: 'MDL', symbol: 'L', name: 'Moldovan Leu', keywords: 'moldova chisinau leu', rate: 18 },
  { code: 'MGA', symbol: 'Ar', name: 'Malagasy Ariary', keywords: 'madagascar ariary', rate: 4620, decimals: 0 },
  { code: 'MKD', symbol: 'ден', name: 'Macedonian Denar', keywords: 'north macedonia skopje denar', rate: 56.6 },
  { code: 'MMK', symbol: 'K', name: 'Myanmar Kyat', keywords: 'myanmar burma yangon kyat', rate: 2100, decimals: 0 },
  { code: 'MNT', symbol: '₮', name: 'Mongolian Tugrik', keywords: 'mongolia ulaanbaatar tugrik', rate: 3420, decimals: 0 },
  { code: 'MOP', symbol: 'MOP$', name: 'Macanese Pataca', keywords: 'macau pataca', rate: 8.01 },
  { code: 'MRU', symbol: 'UM', name: 'Mauritanian Ouguiya', keywords: 'mauritania ouguiya', rate: 39.8 },
  { code: 'MUR', symbol: '₨', name: 'Mauritian Rupee', keywords: 'mauritius rupee', rate: 46.5 },
  { code: 'MVR', symbol: 'Rf', name: 'Maldivian Rufiyaa', keywords: 'maldives male rufiyaa', rate: 15.4 },
  { code: 'MWK', symbol: 'MK', name: 'Malawian Kwacha', keywords: 'malawi kwacha', rate: 1735 },
  { code: 'MXN', symbol: 'MX$', name: 'Mexican Peso', keywords: 'mexico cancun mexico city peso', rate: 20.1 },
  { code: 'MZN', symbol: 'MT', name: 'Mozambican Metical', keywords: 'mozambique maputo metical', rate: 63.9 },
  { code: 'NAD', symbol: 'N$', name: 'Namibian Dollar', keywords: 'namibia windhoek dollar', rate: 18 },
  { code: 'NGN', symbol: '₦', name: 'Nigerian Naira', keywords: 'nigeria lagos abuja naira', rate: 1650 },
  { code: 'NIO', symbol: 'C$', name: 'Nicaraguan Córdoba', keywords: 'nicaragua cordoba', rate: 36.8 },
  { code: 'NOK', symbol: 'kr', name: 'Norwegian Krone', keywords: 'norway oslo bergen krone', rate: 10.95 },
  { code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar', keywords: 'new zealand auckland queenstown dollar', rate: 1.69 },
  { code: 'OMR', symbol: 'OMR', name: 'Omani Rial', keywords: 'oman muscat rial', rate: 0.385, decimals: 3 },
  { code: 'PAB', symbol: 'B/.', name: 'Panamanian Balboa', keywords: 'panama balboa', rate: 1 },
  { code: 'PEN', symbol: 'S/', name: 'Peruvian Sol', keywords: 'peru lima cusco sol', rate: 3.77 },
  { code: 'PGK', symbol: 'K', name: 'Papua New Guinean Kina', keywords: 'papua new guinea kina', rate: 3.96 },
  { code: 'PHP', symbol: '₱', name: 'Philippine Peso', keywords: 'philippines manila cebu palawan peso', rate: 58.6 },
  { code: 'PLN', symbol: 'zł', name: 'Polish Złoty', keywords: 'poland warsaw krakow zloty', rate: 4.02 },
  { code: 'PYG', symbol: '₲', name: 'Paraguayan Guarani', keywords: 'paraguay guarani', rate: 7780, decimals: 0 },
  { code: 'QAR', symbol: 'QR', name: 'Qatari Riyal', keywords: 'qatar doha riyal', rate: 3.64 },
  { code: 'RON', symbol: 'lei', name: 'Romanian Leu', keywords: 'romania bucharest leu', rate: 4.58 },
  { code: 'RSD', symbol: 'din', name: 'Serbian Dinar', keywords: 'serbia belgrade dinar', rate: 108 },
  { code: 'RUB', symbol: '₽', name: 'Russian Ruble', keywords: 'russia moscow ruble', rate: 98 },
  { code: 'RWF', symbol: 'FRw', name: 'Rwandan Franc', keywords: 'rwanda kigali franc', rate: 1360, decimals: 0 },
  { code: 'SBD', symbol: 'SI$', name: 'Solomon Islands Dollar', keywords: 'solomon islands dollar', rate: 8.4 },
  { code: 'SCR', symbol: '₨', name: 'Seychellois Rupee', keywords: 'seychelles rupee', rate: 13.7 },
  { code: 'SDG', symbol: 'SDG', name: 'Sudanese Pound', keywords: 'sudan khartoum pound', rate: 601 },
  { code: 'SEK', symbol: 'kr', name: 'Swedish Krona', keywords: 'sweden stockholm krona', rate: 10.72 },
  { code: 'SHP', symbol: '£', name: 'Saint Helena Pound', keywords: 'saint helena pound', rate: 0.79 },
  { code: 'SLE', symbol: 'Le', name: 'Sierra Leonean Leone', keywords: 'sierra leone leone', rate: 22.8 },
  { code: 'SOS', symbol: 'Sh', name: 'Somali Shilling', keywords: 'somalia mogadishu shilling', rate: 571 },
  { code: 'SRD', symbol: '$', name: 'Surinamese Dollar', keywords: 'suriname dollar', rate: 35 },
  { code: 'SSP', symbol: '£', name: 'South Sudanese Pound', keywords: 'south sudan pound', rate: 3200 },
  { code: 'STN', symbol: 'Db', name: 'São Tomé Dobra', keywords: 'sao tome principe dobra', rate: 22.5 },
  { code: 'SYP', symbol: '£', name: 'Syrian Pound', keywords: 'syria damascus pound', rate: 13000, decimals: 0 },
  { code: 'SZL', symbol: 'L', name: 'Eswatini Lilangeni', keywords: 'eswatini swaziland lilangeni', rate: 18 },
  { code: 'TJS', symbol: 'SM', name: 'Tajikistani Somoni', keywords: 'tajikistan somoni', rate: 10.6 },
  { code: 'TMT', symbol: 'm', name: 'Turkmenistani Manat', keywords: 'turkmenistan manat', rate: 3.5 },
  { code: 'TND', symbol: 'DT', name: 'Tunisian Dinar', keywords: 'tunisia tunis dinar', rate: 3.11, decimals: 3 },
  { code: 'TOP', symbol: 'T$', name: 'Tongan Paʻanga', keywords: 'tonga paanga', rate: 2.34 },
  { code: 'TRY', symbol: '₺', name: 'Turkish Lira', keywords: 'turkey istanbul cappadocia lira', rate: 34.3 },
  { code: 'TTD', symbol: 'TT$', name: 'Trinidad & Tobago Dollar', keywords: 'trinidad tobago dollar', rate: 6.78 },
  { code: 'TVD', symbol: '$', name: 'Tuvaluan Dollar', keywords: 'tuvalu dollar', rate: 1.53 },
  { code: 'TWD', symbol: 'NT$', name: 'New Taiwan Dollar', keywords: 'taiwan taipei dollar', rate: 32.3 },
  { code: 'TZS', symbol: 'TSh', name: 'Tanzanian Shilling', keywords: 'tanzania zanzibar dar es salaam shilling', rate: 2700, decimals: 0 },
  { code: 'UAH', symbol: '₴', name: 'Ukrainian Hryvnia', keywords: 'ukraine kyiv hryvnia', rate: 41.3 },
  { code: 'UGX', symbol: 'USh', name: 'Ugandan Shilling', keywords: 'uganda kampala shilling', rate: 3680, decimals: 0 },
  { code: 'UYU', symbol: '$U', name: 'Uruguayan Peso', keywords: 'uruguay montevideo peso', rate: 42.1 },
  { code: 'UZS', symbol: 'soʻm', name: 'Uzbekistani Som', keywords: 'uzbekistan tashkent samarkand som', rate: 12800, decimals: 0 },
  { code: 'VES', symbol: 'Bs.', name: 'Venezuelan Bolívar', keywords: 'venezuela caracas bolivar', rate: 44 },
  { code: 'VND', symbol: '₫', name: 'Vietnamese Dong', keywords: 'vietnam hanoi ho chi minh da nang dong', rate: 25350, decimals: 0 },
  { code: 'VUV', symbol: 'VT', name: 'Vanuatu Vatu', keywords: 'vanuatu vatu', rate: 119, decimals: 0 },
  { code: 'WST', symbol: 'T', name: 'Samoan Tala', keywords: 'samoa tala', rate: 2.74 },
  { code: 'XAF', symbol: 'FCFA', name: 'Central African CFA Franc', keywords: 'cameroon gabon chad congo cfa franc', rate: 603, decimals: 0 },
  { code: 'XCD', symbol: 'EC$', name: 'East Caribbean Dollar', keywords: 'caribbean antigua saint lucia grenada dollar', rate: 2.7 },
  { code: 'XOF', symbol: 'CFA', name: 'West African CFA Franc', keywords: 'senegal ivory coast mali benin cfa franc', rate: 603, decimals: 0 },
  { code: 'XPF', symbol: '₣', name: 'CFP Franc', keywords: 'french polynesia tahiti bora bora franc', rate: 110, decimals: 0 },
  { code: 'YER', symbol: '﷼', name: 'Yemeni Rial', keywords: 'yemen sanaa rial', rate: 250, decimals: 0 },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand', keywords: 'south africa cape town johannesburg rand', rate: 18 },
  { code: 'ZMW', symbol: 'ZK', name: 'Zambian Kwacha', keywords: 'zambia lusaka kwacha', rate: 26.8 },
  { code: 'ZWL', symbol: 'Z$', name: 'Zimbabwean Dollar', keywords: 'zimbabwe harare dollar', rate: 26 },
  { code: 'XDR', symbol: 'SDR', name: 'Special Drawing Rights', keywords: 'imf special drawing rights', rate: 0.75 },
  { code: 'VES', symbol: 'Bs.', name: 'Venezuelan Bolívar', keywords: 'venezuela bolivar', rate: 44 },
  { code: 'CLF', symbol: 'UF', name: 'Chilean Unit of Account', keywords: 'chile unit account', rate: 0.025 },
  { code: 'CNH', symbol: '¥', name: 'Chinese Yuan (Offshore)', keywords: 'china offshore yuan', rate: 7.24 },
  { code: 'SSP', symbol: '£', name: 'South Sudanese Pound', keywords: 'south sudan pound', rate: 3200 },
  { code: 'ZWL', symbol: 'Z$', name: 'Zimbabwean Dollar', keywords: 'zimbabwe dollar', rate: 26 },
  { code: 'SLE', symbol: 'Le', name: 'Sierra Leonean Leone', keywords: 'sierra leone leone', rate: 22.8 },
  { code: 'CUC', symbol: '$', name: 'Cuban Convertible Peso', keywords: 'cuba convertible peso', rate: 1 },
  { code: 'SVC', symbol: '$', name: 'Salvadoran Colón', keywords: 'el salvador colon', rate: 8.75 },
];

// Deduplicate entries by code while preserving order
const seenCodes = new Set<string>();
export const WORLD_CURRENCIES: CurrencyOption[] = [];

for (const entry of RAW_WORLD_CURRENCIES) {
  if (seenCodes.has(entry.code)) continue;
  seenCodes.add(entry.code);
  WORLD_CURRENCIES.push({
    code: entry.code,
    symbol: entry.symbol,
    name: entry.name,
    label: `${entry.code} ${entry.symbol}`,
    keywords: `${entry.code} ${entry.name} ${entry.keywords}`.toLowerCase(),
    rateFromUSD: entry.rate,
    decimals: entry.decimals ?? 2,
  });
}

export const WORLD_CURRENCY_MAP: Map<string, CurrencyOption> = new Map(
  WORLD_CURRENCIES.map((c) => [c.code, c])
);

const displayNames =
  typeof Intl !== 'undefined' && 'DisplayNames' in Intl
    ? new Intl.DisplayNames(['en'], { type: 'currency' })
    : null;

export function getCurrencyMeta(code: string): CurrencyOption {
  const normalized = (code || 'USD').toUpperCase();
  const known = WORLD_CURRENCY_MAP.get(normalized);
  if (known) return known;

  const name = displayNames?.of(normalized) || normalized;
  return {
    code: normalized,
    symbol: normalized,
    name,
    label: normalized,
    keywords: `${normalized} ${name}`.toLowerCase(),
    rateFromUSD: 1,
    decimals: 2,
  };
}

/**
 * Merges any additional ISO 4217 codes returned live by ExchangeRate-API so
 * every currency in the API response becomes selectable and searchable.
 */
export function buildFullCurrencyList(
  liveRates: Record<string, number>
): CurrencyOption[] {
  const merged = [...WORLD_CURRENCIES];
  const existing = new Set(seenCodes);

  for (const code of Object.keys(liveRates)) {
    const upper = code.toUpperCase();
    if (existing.has(upper) || upper.length !== 3) continue;
    existing.add(upper);
    const meta = getCurrencyMeta(upper);
    merged.push({
      ...meta,
      rateFromUSD: liveRates[code] ?? 1,
    });
  }

  return merged;
}
