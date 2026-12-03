// Birth places: [city, country, latitude, longitude (east +), IANA time zone].
// The time zone lets the browser apply the correct historical clock offset and daylight saving.
export const CITIES = [
  // Iraq
  ["Baghdad", "Iraq", 33.315, 44.366, "Asia/Baghdad"], ["Basra", "Iraq", 30.508, 47.783, "Asia/Baghdad"], ["Mosul", "Iraq", 36.34, 43.13, "Asia/Baghdad"],
  ["Erbil", "Iraq", 36.191, 44.009, "Asia/Baghdad"], ["Sulaymaniyah", "Iraq", 35.557, 45.435, "Asia/Baghdad"], ["Kirkuk", "Iraq", 35.468, 44.392, "Asia/Baghdad"],
  ["Najaf", "Iraq", 32.0, 44.336, "Asia/Baghdad"], ["Karbala", "Iraq", 32.616, 44.024, "Asia/Baghdad"], ["Nasiriyah", "Iraq", 31.052, 46.261, "Asia/Baghdad"],
  ["Hillah", "Iraq", 32.464, 44.42, "Asia/Baghdad"], ["Ramadi", "Iraq", 33.42, 43.3, "Asia/Baghdad"], ["Duhok", "Iraq", 36.867, 42.988, "Asia/Baghdad"],
  ["Amarah", "Iraq", 31.836, 47.145, "Asia/Baghdad"], ["Kut", "Iraq", 32.513, 45.818, "Asia/Baghdad"], ["Diwaniyah", "Iraq", 31.99, 44.925, "Asia/Baghdad"],
  ["Samarra", "Iraq", 34.198, 43.874, "Asia/Baghdad"], ["Baqubah", "Iraq", 33.746, 44.643, "Asia/Baghdad"], ["Fallujah", "Iraq", 33.35, 43.783, "Asia/Baghdad"],
  // Arab world and Middle East
  ["Riyadh", "Saudi Arabia", 24.713, 46.675, "Asia/Riyadh"], ["Jeddah", "Saudi Arabia", 21.485, 39.192, "Asia/Riyadh"], ["Mecca", "Saudi Arabia", 21.389, 39.858, "Asia/Riyadh"],
  ["Medina", "Saudi Arabia", 24.467, 39.6, "Asia/Riyadh"], ["Dammam", "Saudi Arabia", 26.392, 49.977, "Asia/Riyadh"], ["Kuwait City", "Kuwait", 29.376, 47.977, "Asia/Kuwait"],
  ["Doha", "Qatar", 25.285, 51.531, "Asia/Qatar"], ["Manama", "Bahrain", 26.228, 50.586, "Asia/Bahrain"], ["Dubai", "United Arab Emirates", 25.205, 55.271, "Asia/Dubai"],
  ["Abu Dhabi", "United Arab Emirates", 24.454, 54.377, "Asia/Dubai"], ["Sharjah", "United Arab Emirates", 25.346, 55.421, "Asia/Dubai"], ["Muscat", "Oman", 23.588, 58.383, "Asia/Muscat"],
  ["Sana'a", "Yemen", 15.369, 44.191, "Asia/Aden"], ["Aden", "Yemen", 12.786, 45.018, "Asia/Aden"], ["Amman", "Jordan", 31.954, 35.911, "Asia/Amman"],
  ["Irbid", "Jordan", 32.556, 35.85, "Asia/Amman"], ["Damascus", "Syria", 33.513, 36.292, "Asia/Damascus"], ["Aleppo", "Syria", 36.202, 37.134, "Asia/Damascus"],
  ["Homs", "Syria", 34.733, 36.717, "Asia/Damascus"], ["Beirut", "Lebanon", 33.894, 35.502, "Asia/Beirut"], ["Tripoli (Lebanon)", "Lebanon", 34.437, 35.85, "Asia/Beirut"],
  ["Jerusalem", "Palestine / Israel", 31.769, 35.216, "Asia/Jerusalem"], ["Gaza", "Palestine", 31.502, 34.467, "Asia/Gaza"], ["Ramallah", "Palestine", 31.903, 35.204, "Asia/Hebron"],
  ["Tel Aviv", "Israel", 32.085, 34.782, "Asia/Jerusalem"], ["Haifa", "Israel", 32.794, 34.99, "Asia/Jerusalem"], ["Cairo", "Egypt", 30.044, 31.236, "Africa/Cairo"],
  ["Alexandria", "Egypt", 31.2, 29.919, "Africa/Cairo"], ["Giza", "Egypt", 30.013, 31.209, "Africa/Cairo"], ["Luxor", "Egypt", 25.687, 32.639, "Africa/Cairo"],
  ["Khartoum", "Sudan", 15.501, 32.56, "Africa/Khartoum"], ["Tripoli", "Libya", 32.887, 13.191, "Africa/Tripoli"], ["Benghazi", "Libya", 32.115, 20.068, "Africa/Tripoli"],
  ["Tunis", "Tunisia", 36.806, 10.181, "Africa/Tunis"], ["Algiers", "Algeria", 36.754, 3.059, "Africa/Algiers"], ["Oran", "Algeria", 35.697, -0.633, "Africa/Algiers"],
  ["Casablanca", "Morocco", 33.573, -7.59, "Africa/Casablanca"], ["Rabat", "Morocco", 34.021, -6.841, "Africa/Casablanca"], ["Marrakesh", "Morocco", 31.629, -7.981, "Africa/Casablanca"],
  ["Fez", "Morocco", 34.033, -5.0, "Africa/Casablanca"], ["Nouakchott", "Mauritania", 18.079, -15.965, "Africa/Nouakchott"], ["Mogadishu", "Somalia", 2.047, 45.318, "Africa/Mogadishu"],
  ["Djibouti", "Djibouti", 11.589, 43.145, "Africa/Djibouti"], ["Tehran", "Iran", 35.689, 51.389, "Asia/Tehran"], ["Mashhad", "Iran", 36.297, 59.606, "Asia/Tehran"],
  ["Isfahan", "Iran", 32.654, 51.668, "Asia/Tehran"], ["Shiraz", "Iran", 29.592, 52.584, "Asia/Tehran"], ["Tabriz", "Iran", 38.08, 46.292, "Asia/Tehran"],
  ["Ahvaz", "Iran", 31.318, 48.671, "Asia/Tehran"], ["Kabul", "Afghanistan", 34.555, 69.207, "Asia/Kabul"], ["Herat", "Afghanistan", 34.352, 62.204, "Asia/Kabul"],
  ["Istanbul", "Turkey", 41.008, 28.978, "Europe/Istanbul"], ["Ankara", "Turkey", 39.934, 32.86, "Europe/Istanbul"], ["Izmir", "Turkey", 38.424, 27.143, "Europe/Istanbul"],
  ["Diyarbakir", "Turkey", 37.914, 40.23, "Europe/Istanbul"], ["Gaziantep", "Turkey", 37.066, 37.383, "Europe/Istanbul"], ["Baku", "Azerbaijan", 40.409, 49.867, "Asia/Baku"],
  ["Yerevan", "Armenia", 40.179, 44.499, "Asia/Yerevan"], ["Tbilisi", "Georgia", 41.716, 44.783, "Asia/Tbilisi"], ["Nicosia", "Cyprus", 35.186, 33.382, "Asia/Nicosia"],
  // India and South Asia
  ["Delhi", "India", 28.704, 77.102, "Asia/Kolkata"], ["New Delhi", "India", 28.614, 77.209, "Asia/Kolkata"], ["Mumbai", "India", 19.076, 72.878, "Asia/Kolkata"],
  ["Kolkata", "India", 22.573, 88.364, "Asia/Kolkata"], ["Chennai", "India", 13.083, 80.271, "Asia/Kolkata"], ["Bengaluru", "India", 12.972, 77.595, "Asia/Kolkata"],
  ["Hyderabad", "India", 17.385, 78.487, "Asia/Kolkata"], ["Ahmedabad", "India", 23.023, 72.571, "Asia/Kolkata"], ["Pune", "India", 18.52, 73.857, "Asia/Kolkata"],
  ["Jaipur", "India", 26.912, 75.787, "Asia/Kolkata"], ["Lucknow", "India", 26.847, 80.947, "Asia/Kolkata"], ["Kanpur", "India", 26.449, 80.332, "Asia/Kolkata"],
  ["Nagpur", "India", 21.146, 79.088, "Asia/Kolkata"], ["Indore", "India", 22.72, 75.858, "Asia/Kolkata"], ["Bhopal", "India", 23.26, 77.413, "Asia/Kolkata"],
  ["Patna", "India", 25.594, 85.138, "Asia/Kolkata"], ["Varanasi", "India", 25.318, 82.974, "Asia/Kolkata"], ["Surat", "India", 21.17, 72.831, "Asia/Kolkata"],
  ["Kochi", "India", 9.931, 76.267, "Asia/Kolkata"], ["Thiruvananthapuram", "India", 8.524, 76.937, "Asia/Kolkata"], ["Coimbatore", "India", 11.017, 76.956, "Asia/Kolkata"],
  ["Madurai", "India", 9.925, 78.12, "Asia/Kolkata"], ["Visakhapatnam", "India", 17.687, 83.218, "Asia/Kolkata"], ["Chandigarh", "India", 30.733, 76.779, "Asia/Kolkata"],
  ["Amritsar", "India", 31.634, 74.872, "Asia/Kolkata"], ["Guwahati", "India", 26.144, 91.736, "Asia/Kolkata"], ["Bhubaneswar", "India", 20.296, 85.825, "Asia/Kolkata"],
  ["Srinagar", "India", 34.084, 74.797, "Asia/Kolkata"], ["Goa (Panaji)", "India", 15.49, 73.828, "Asia/Kolkata"], ["Mysuru", "India", 12.296, 76.639, "Asia/Kolkata"],
  ["Karachi", "Pakistan", 24.861, 67.01, "Asia/Karachi"], ["Lahore", "Pakistan", 31.52, 74.359, "Asia/Karachi"], ["Islamabad", "Pakistan", 33.684, 73.048, "Asia/Karachi"],
  ["Peshawar", "Pakistan", 34.015, 71.525, "Asia/Karachi"], ["Dhaka", "Bangladesh", 23.81, 90.413, "Asia/Dhaka"], ["Chittagong", "Bangladesh", 22.357, 91.783, "Asia/Dhaka"],
  ["Kathmandu", "Nepal", 27.717, 85.324, "Asia/Kathmandu"], ["Colombo", "Sri Lanka", 6.927, 79.861, "Asia/Colombo"], ["Malé", "Maldives", 4.175, 73.509, "Indian/Maldives"],
  // Japan and East Asia
  ["Tokyo", "Japan", 35.69, 139.692, "Asia/Tokyo"], ["Yokohama", "Japan", 35.444, 139.638, "Asia/Tokyo"], ["Osaka", "Japan", 34.694, 135.502, "Asia/Tokyo"],
  ["Nagoya", "Japan", 35.181, 136.906, "Asia/Tokyo"], ["Sapporo", "Japan", 43.062, 141.354, "Asia/Tokyo"], ["Fukuoka", "Japan", 33.59, 130.402, "Asia/Tokyo"],
  ["Kobe", "Japan", 34.69, 135.196, "Asia/Tokyo"], ["Kyoto", "Japan", 35.012, 135.768, "Asia/Tokyo"], ["Kawasaki", "Japan", 35.531, 139.703, "Asia/Tokyo"],
  ["Saitama", "Japan", 35.862, 139.646, "Asia/Tokyo"], ["Hiroshima", "Japan", 34.385, 132.455, "Asia/Tokyo"], ["Sendai", "Japan", 38.268, 140.87, "Asia/Tokyo"],
  ["Chiba", "Japan", 35.607, 140.106, "Asia/Tokyo"], ["Kitakyushu", "Japan", 33.883, 130.875, "Asia/Tokyo"], ["Niigata", "Japan", 37.916, 139.036, "Asia/Tokyo"],
  ["Hamamatsu", "Japan", 34.711, 137.726, "Asia/Tokyo"], ["Kumamoto", "Japan", 32.803, 130.708, "Asia/Tokyo"], ["Okayama", "Japan", 34.655, 133.919, "Asia/Tokyo"],
  ["Shizuoka", "Japan", 34.976, 138.383, "Asia/Tokyo"], ["Kagoshima", "Japan", 31.597, 130.557, "Asia/Tokyo"], ["Kanazawa", "Japan", 36.561, 136.656, "Asia/Tokyo"],
  ["Naha", "Japan", 26.212, 127.681, "Asia/Tokyo"], ["Nagasaki", "Japan", 32.75, 129.878, "Asia/Tokyo"], ["Nara", "Japan", 34.685, 135.805, "Asia/Tokyo"],
  ["Beijing", "China", 39.904, 116.407, "Asia/Shanghai"], ["Shanghai", "China", 31.23, 121.474, "Asia/Shanghai"], ["Guangzhou", "China", 23.129, 113.264, "Asia/Shanghai"],
  ["Shenzhen", "China", 22.543, 114.058, "Asia/Shanghai"], ["Chengdu", "China", 30.573, 104.066, "Asia/Shanghai"], ["Wuhan", "China", 30.593, 114.305, "Asia/Shanghai"],
  ["Xi'an", "China", 34.341, 108.94, "Asia/Shanghai"], ["Hong Kong", "China", 22.319, 114.169, "Asia/Hong_Kong"], ["Taipei", "Taiwan", 25.033, 121.565, "Asia/Taipei"],
  ["Seoul", "South Korea", 37.567, 126.978, "Asia/Seoul"], ["Busan", "South Korea", 35.18, 129.075, "Asia/Seoul"], ["Pyongyang", "North Korea", 39.039, 125.763, "Asia/Pyongyang"],
  ["Ulaanbaatar", "Mongolia", 47.886, 106.906, "Asia/Ulaanbaatar"],
  // Southeast Asia and Oceania
  ["Hanoi", "Vietnam", 21.028, 105.834, "Asia/Ho_Chi_Minh"], ["Ho Chi Minh City", "Vietnam", 10.823, 106.63, "Asia/Ho_Chi_Minh"], ["Bangkok", "Thailand", 13.756, 100.502, "Asia/Bangkok"],
  ["Singapore", "Singapore", 1.352, 103.82, "Asia/Singapore"], ["Kuala Lumpur", "Malaysia", 3.139, 101.687, "Asia/Kuala_Lumpur"], ["Jakarta", "Indonesia", -6.208, 106.846, "Asia/Jakarta"],
  ["Manila", "Philippines", 14.6, 120.984, "Asia/Manila"], ["Sydney", "Australia", -33.869, 151.209, "Australia/Sydney"], ["Melbourne", "Australia", -37.814, 144.963, "Australia/Melbourne"],
  ["Perth", "Australia", -31.95, 115.86, "Australia/Perth"], ["Auckland", "New Zealand", -36.849, 174.763, "Pacific/Auckland"],
  // Europe
  ["London", "United Kingdom", 51.507, -0.128, "Europe/London"], ["Manchester", "United Kingdom", 53.481, -2.243, "Europe/London"], ["Birmingham", "United Kingdom", 52.486, -1.89, "Europe/London"],
  ["Dublin", "Ireland", 53.35, -6.26, "Europe/Dublin"], ["Paris", "France", 48.857, 2.352, "Europe/Paris"], ["Marseille", "France", 43.296, 5.37, "Europe/Paris"],
  ["Berlin", "Germany", 52.52, 13.405, "Europe/Berlin"], ["Hamburg", "Germany", 53.551, 9.994, "Europe/Berlin"], ["Munich", "Germany", 48.135, 11.582, "Europe/Berlin"],
  ["Frankfurt", "Germany", 50.111, 8.682, "Europe/Berlin"], ["Amsterdam", "Netherlands", 52.368, 4.904, "Europe/Amsterdam"], ["Brussels", "Belgium", 50.85, 4.352, "Europe/Brussels"],
  ["Madrid", "Spain", 40.417, -3.704, "Europe/Madrid"], ["Barcelona", "Spain", 41.385, 2.173, "Europe/Madrid"], ["Lisbon", "Portugal", 38.722, -9.139, "Europe/Lisbon"],
  ["Rome", "Italy", 41.903, 12.496, "Europe/Rome"], ["Milan", "Italy", 45.464, 9.19, "Europe/Rome"], ["Vienna", "Austria", 48.208, 16.374, "Europe/Vienna"],
  ["Zurich", "Switzerland", 47.377, 8.542, "Europe/Zurich"], ["Stockholm", "Sweden", 59.329, 18.069, "Europe/Stockholm"], ["Oslo", "Norway", 59.914, 10.752, "Europe/Oslo"],
  ["Copenhagen", "Denmark", 55.676, 12.568, "Europe/Copenhagen"], ["Helsinki", "Finland", 60.17, 24.938, "Europe/Helsinki"], ["Warsaw", "Poland", 52.23, 21.012, "Europe/Warsaw"],
  ["Prague", "Czechia", 50.075, 14.438, "Europe/Prague"], ["Budapest", "Hungary", 47.498, 19.04, "Europe/Budapest"], ["Athens", "Greece", 37.984, 23.728, "Europe/Athens"],
  ["Thessaloniki", "Greece", 40.64, 22.944, "Europe/Athens"], ["Bucharest", "Romania", 44.427, 26.103, "Europe/Bucharest"], ["Sofia", "Bulgaria", 42.698, 23.322, "Europe/Sofia"],
  ["Belgrade", "Serbia", 44.787, 20.457, "Europe/Belgrade"], ["Kyiv", "Ukraine", 50.45, 30.523, "Europe/Kyiv"], ["Moscow", "Russia", 55.756, 37.617, "Europe/Moscow"],
  ["Saint Petersburg", "Russia", 59.931, 30.361, "Europe/Moscow"], ["Kazan", "Russia", 55.796, 49.106, "Europe/Moscow"], ["Novosibirsk", "Russia", 55.008, 82.935, "Asia/Novosibirsk"],
  ["Minsk", "Belarus", 53.904, 27.562, "Europe/Minsk"], ["Almaty", "Kazakhstan", 43.222, 76.851, "Asia/Almaty"], ["Tashkent", "Uzbekistan", 41.299, 69.24, "Asia/Tashkent"],
  // Africa
  ["Lagos", "Nigeria", 6.524, 3.379, "Africa/Lagos"], ["Abuja", "Nigeria", 9.076, 7.399, "Africa/Lagos"], ["Kano", "Nigeria", 12.002, 8.592, "Africa/Lagos"],
  ["Accra", "Ghana", 5.603, -0.187, "Africa/Accra"], ["Nairobi", "Kenya", -1.292, 36.822, "Africa/Nairobi"], ["Addis Ababa", "Ethiopia", 9.03, 38.74, "Africa/Addis_Ababa"],
  ["Dar es Salaam", "Tanzania", -6.792, 39.208, "Africa/Dar_es_Salaam"], ["Kampala", "Uganda", 0.347, 32.582, "Africa/Kampala"], ["Kinshasa", "DR Congo", -4.441, 15.266, "Africa/Kinshasa"],
  ["Johannesburg", "South Africa", -26.204, 28.047, "Africa/Johannesburg"], ["Cape Town", "South Africa", -33.925, 18.424, "Africa/Johannesburg"], ["Dakar", "Senegal", 14.716, -17.467, "Africa/Dakar"],
  // Americas
  ["New York", "United States", 40.713, -74.006, "America/New_York"], ["Los Angeles", "United States", 34.052, -118.244, "America/Los_Angeles"], ["Chicago", "United States", 41.878, -87.63, "America/Chicago"],
  ["Houston", "United States", 29.76, -95.37, "America/Chicago"], ["Phoenix", "United States", 33.448, -112.074, "America/Phoenix"], ["Philadelphia", "United States", 39.953, -75.165, "America/New_York"],
  ["San Francisco", "United States", 37.775, -122.419, "America/Los_Angeles"], ["Seattle", "United States", 47.606, -122.332, "America/Los_Angeles"], ["Miami", "United States", 25.762, -80.192, "America/New_York"],
  ["Detroit", "United States", 42.331, -83.046, "America/Detroit"], ["Dallas", "United States", 32.777, -96.797, "America/Chicago"], ["Washington, D.C.", "United States", 38.907, -77.037, "America/New_York"],
  ["Toronto", "Canada", 43.653, -79.383, "America/Toronto"], ["Montreal", "Canada", 45.502, -73.567, "America/Toronto"], ["Vancouver", "Canada", 49.283, -123.121, "America/Vancouver"],
  ["Mexico City", "Mexico", 19.433, -99.133, "America/Mexico_City"], ["Bogotá", "Colombia", 4.711, -74.072, "America/Bogota"], ["Lima", "Peru", -12.046, -77.043, "America/Lima"],
  ["Santiago", "Chile", -33.449, -70.669, "America/Santiago"], ["Buenos Aires", "Argentina", -34.604, -58.382, "America/Argentina/Buenos_Aires"], ["São Paulo", "Brazil", -23.551, -46.633, "America/Sao_Paulo"],
  ["Rio de Janeiro", "Brazil", -22.907, -43.173, "America/Sao_Paulo"], ["Caracas", "Venezuela", 10.48, -66.904, "America/Caracas"], ["Havana", "Cuba", 23.113, -82.366, "America/Havana"]
];

export const cityLabel = c => `${c[0]}, ${c[1]}`;
export function findCity(label) {
  const l = (label || "").trim().toLowerCase();
  return CITIES.find(c => cityLabel(c).toLowerCase() === l) || CITIES.find(c => c[0].toLowerCase() === l) || null;
}
