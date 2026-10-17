/**
 * Equal-area country cartogram on a pointy-top, odd-row offset grid.
 * Mainland countries form continuous landmasses; sea cells separate islands.
 * Positions preserve regional silhouettes, not every bilateral land border:
 * a single hex has only six neighbours, fewer than some countries have.
 * Keep the topology checks in hexGridData.test.ts passing when moving tiles.
 */
export const hexGridData: Record<string, { name: string; x: number; y: number }> = {
  "AFG": {
    "name": "Afghanistan",
    "x": 21,
    "y": 6
  },
  "ALB": {
    "name": "Albania",
    "x": 15,
    "y": 9
  },
  "DZA": {
    "name": "Algeria",
    "x": 13,
    "y": 13
  },
  "AGO": {
    "name": "Angola",
    "x": 13,
    "y": 19
  },
  "ATA": {
    "name": "Antarctica",
    "x": 15,
    "y": 26
  },
  "ATG": {
    "name": "Antigua & Barbuda",
    "x": 9,
    "y": 5
  },
  "ARG": {
    "name": "Argentina",
    "x": 5,
    "y": 14
  },
  "ARM": {
    "name": "Armenia",
    "x": 20,
    "y": 7
  },
  "AUS": {
    "name": "Australia",
    "x": 26,
    "y": 20
  },
  "AUT": {
    "name": "Austria",
    "x": 15,
    "y": 6
  },
  "AZE": {
    "name": "Azerbaijan",
    "x": 20,
    "y": 8
  },
  "BHS": {
    "name": "Bahamas",
    "x": 6,
    "y": 4
  },
  "BHR": {
    "name": "Bahrain",
    "x": 21,
    "y": 13
  },
  "BGD": {
    "name": "Bangladesh",
    "x": 23,
    "y": 8
  },
  "BRB": {
    "name": "Barbados",
    "x": 10,
    "y": 8
  },
  "BLR": {
    "name": "Belarus",
    "x": 17,
    "y": 4
  },
  "BEL": {
    "name": "Belgium",
    "x": 13,
    "y": 5
  },
  "BLZ": {
    "name": "Belize",
    "x": 3,
    "y": 5
  },
  "BEN": {
    "name": "Benin",
    "x": 15,
    "y": 16
  },
  "BTN": {
    "name": "Bhutan",
    "x": 23,
    "y": 7
  },
  "BOL": {
    "name": "Bolivia",
    "x": 6,
    "y": 12
  },
  "BIH": {
    "name": "Bosnia & Herzegovina",
    "x": 15,
    "y": 7
  },
  "BWA": {
    "name": "Botswana",
    "x": 15,
    "y": 20
  },
  "BRA": {
    "name": "Brazil",
    "x": 7,
    "y": 11
  },
  "BRN": {
    "name": "Brunei Darussalam",
    "x": 25,
    "y": 14
  },
  "BGR": {
    "name": "Bulgaria",
    "x": 17,
    "y": 7
  },
  "BFA": {
    "name": "Burkina Faso",
    "x": 13,
    "y": 15
  },
  "BDI": {
    "name": "Burundi",
    "x": 15,
    "y": 18
  },
  "KHM": {
    "name": "Cambodia",
    "x": 24,
    "y": 10
  },
  "CMR": {
    "name": "Cameroon",
    "x": 14,
    "y": 17
  },
  "CAN": {
    "name": "Canada",
    "x": 3,
    "y": 2
  },
  "CPV": {
    "name": "Cabo Verde",
    "x": 9,
    "y": 15
  },
  "CAF": {
    "name": "Central African Republic",
    "x": 16,
    "y": 16
  },
  "TCD": {
    "name": "Chad",
    "x": 14,
    "y": 15
  },
  "CHL": {
    "name": "Chile",
    "x": 5,
    "y": 13
  },
  "CHN": {
    "name": "China",
    "x": 21,
    "y": 4
  },
  "COL": {
    "name": "Colombia",
    "x": 5,
    "y": 10
  },
  "COM": {
    "name": "Comoros",
    "x": 20,
    "y": 20
  },
  "COG": {
    "name": "Congo",
    "x": 14,
    "y": 18
  },
  "COD": {
    "name": "Congo (Democratic Republic of the)",
    "x": 15,
    "y": 17
  },
  "CRI": {
    "name": "Costa Rica",
    "x": 4,
    "y": 8
  },
  "CIV": {
    "name": "Côte d'Ivoire",
    "x": 12,
    "y": 17
  },
  "HRV": {
    "name": "Croatia",
    "x": 14,
    "y": 7
  },
  "CUB": {
    "name": "Cuba",
    "x": 6,
    "y": 5
  },
  "CYP": {
    "name": "Cyprus",
    "x": 15,
    "y": 11
  },
  "CZE": {
    "name": "Czech Republic",
    "x": 15,
    "y": 5
  },
  "DNK": {
    "name": "Denmark",
    "x": 14,
    "y": 3
  },
  "DJI": {
    "name": "Djibouti",
    "x": 17,
    "y": 15
  },
  "DMA": {
    "name": "Dominica",
    "x": 9,
    "y": 7
  },
  "DOM": {
    "name": "Dominican Republic",
    "x": 8,
    "y": 5
  },
  "ECU": {
    "name": "Ecuador",
    "x": 4,
    "y": 11
  },
  "EGY": {
    "name": "Egypt",
    "x": 16,
    "y": 13
  },
  "SLV": {
    "name": "El Salvador",
    "x": 2,
    "y": 6
  },
  "GNQ": {
    "name": "Equatorial Guinea",
    "x": 13,
    "y": 18
  },
  "ERI": {
    "name": "Eritrea",
    "x": 16,
    "y": 15
  },
  "EST": {
    "name": "Estonia",
    "x": 17,
    "y": 2
  },
  "ETH": {
    "name": "Ethiopia",
    "x": 17,
    "y": 16
  },
  "FJI": {
    "name": "Fiji",
    "x": 30,
    "y": 18
  },
  "FIN": {
    "name": "Finland",
    "x": 17,
    "y": 1
  },
  "FRA": {
    "name": "France",
    "x": 12,
    "y": 5
  },
  "GAB": {
    "name": "Gabon",
    "x": 14,
    "y": 19
  },
  "GMB": {
    "name": "Gambia",
    "x": 12,
    "y": 14
  },
  "GEO": {
    "name": "Georgia",
    "x": 19,
    "y": 6
  },
  "DEU": {
    "name": "Germany",
    "x": 14,
    "y": 4
  },
  "GHA": {
    "name": "Ghana",
    "x": 13,
    "y": 16
  },
  "GRC": {
    "name": "Greece",
    "x": 16,
    "y": 9
  },
  "GRL": {
    "name": "Greenland",
    "x": 7,
    "y": 1
  },
  "GRD": {
    "name": "Grenada",
    "x": 10,
    "y": 9
  },
  "GTM": {
    "name": "Guatemala",
    "x": 2,
    "y": 5
  },
  "GIN": {
    "name": "Guinea",
    "x": 11,
    "y": 16
  },
  "GNB": {
    "name": "Guinea-Bissau",
    "x": 11,
    "y": 15
  },
  "GUY": {
    "name": "Guyana",
    "x": 7,
    "y": 10
  },
  "HTI": {
    "name": "Haiti",
    "x": 7,
    "y": 5
  },
  "HND": {
    "name": "Honduras",
    "x": 3,
    "y": 6
  },
  "HUN": {
    "name": "Hungary",
    "x": 16,
    "y": 6
  },
  "ISL": {
    "name": "Iceland",
    "x": 10,
    "y": 1
  },
  "IND": {
    "name": "India",
    "x": 22,
    "y": 8
  },
  "IDN": {
    "name": "Indonesia",
    "x": 25,
    "y": 15
  },
  "IRN": {
    "name": "Iran (Islamic Republic of)",
    "x": 21,
    "y": 8
  },
  "IRQ": {
    "name": "Iraq",
    "x": 20,
    "y": 9
  },
  "IRL": {
    "name": "Ireland",
    "x": 10,
    "y": 3
  },
  "ISR": {
    "name": "Israel",
    "x": 17,
    "y": 12
  },
  "ITA": {
    "name": "Italy",
    "x": 13,
    "y": 7
  },
  "JAM": {
    "name": "Jamaica",
    "x": 6,
    "y": 6
  },
  "JPN": {
    "name": "Japan",
    "x": 25,
    "y": 4
  },
  "JOR": {
    "name": "Jordan",
    "x": 17,
    "y": 11
  },
  "KAZ": {
    "name": "Kazakhstan",
    "x": 18,
    "y": 3
  },
  "KEN": {
    "name": "Kenya",
    "x": 17,
    "y": 17
  },
  "KIR": {
    "name": "Kiribati",
    "x": 31,
    "y": 15
  },
  "PRK": {
    "name": "North Korea",
    "x": 22,
    "y": 4
  },
  "KOR": {
    "name": "South Korea",
    "x": 23,
    "y": 4
  },
  "XKX": {
    "name": "Kosovo",
    "x": 16,
    "y": 8
  },
  "KWT": {
    "name": "Kuwait",
    "x": 19,
    "y": 10
  },
  "KGZ": {
    "name": "Kyrgyzstan",
    "x": 19,
    "y": 4
  },
  "LAO": {
    "name": "Lao People's Democratic Republic",
    "x": 24,
    "y": 9
  },
  "LVA": {
    "name": "Latvia",
    "x": 17,
    "y": 3
  },
  "LBN": {
    "name": "Lebanon",
    "x": 18,
    "y": 9
  },
  "LSO": {
    "name": "Lesotho",
    "x": 17,
    "y": 21
  },
  "LBR": {
    "name": "Liberia",
    "x": 12,
    "y": 16
  },
  "LBY": {
    "name": "Libya",
    "x": 15,
    "y": 13
  },
  "LTU": {
    "name": "Lithuania",
    "x": 16,
    "y": 4
  },
  "LUX": {
    "name": "Luxembourg",
    "x": 13,
    "y": 6
  },
  "MKD": {
    "name": "Macedonia",
    "x": 17,
    "y": 8
  },
  "MDG": {
    "name": "Madagascar",
    "x": 21,
    "y": 21
  },
  "MWI": {
    "name": "Malawi",
    "x": 15,
    "y": 19
  },
  "MYS": {
    "name": "Malaysia",
    "x": 23,
    "y": 11
  },
  "MDV": {
    "name": "Maldives",
    "x": 21,
    "y": 15
  },
  "MLI": {
    "name": "Mali",
    "x": 14,
    "y": 14
  },
  "MLT": {
    "name": "Malta",
    "x": 12,
    "y": 10
  },
  "MHL": {
    "name": "Marshall Islands",
    "x": 31,
    "y": 14
  },
  "MRT": {
    "name": "Mauritania",
    "x": 11,
    "y": 14
  },
  "MUS": {
    "name": "Mauritius",
    "x": 21,
    "y": 22
  },
  "MEX": {
    "name": "Mexico",
    "x": 3,
    "y": 4
  },
  "FSM": {
    "name": "Micronesia (Federated States of)",
    "x": 30,
    "y": 14
  },
  "MDA": {
    "name": "Moldova (Republic of)",
    "x": 18,
    "y": 5
  },
  "MNG": {
    "name": "Mongolia",
    "x": 20,
    "y": 3
  },
  "MNE": {
    "name": "Montenegro",
    "x": 15,
    "y": 8
  },
  "MAR": {
    "name": "Morocco",
    "x": 12,
    "y": 13
  },
  "MOZ": {
    "name": "Mozambique",
    "x": 16,
    "y": 19
  },
  "MMR": {
    "name": "Myanmar",
    "x": 24,
    "y": 8
  },
  "NAM": {
    "name": "Namibia",
    "x": 15,
    "y": 21
  },
  "NRU": {
    "name": "Nauru",
    "x": 30,
    "y": 15
  },
  "NPL": {
    "name": "Nepal",
    "x": 22,
    "y": 7
  },
  "NLD": {
    "name": "Netherlands",
    "x": 13,
    "y": 4
  },
  "NZL": {
    "name": "New Zealand",
    "x": 29,
    "y": 22
  },
  "NIC": {
    "name": "Nicaragua",
    "x": 3,
    "y": 7
  },
  "NER": {
    "name": "Niger",
    "x": 15,
    "y": 14
  },
  "NGA": {
    "name": "Nigeria",
    "x": 13,
    "y": 17
  },
  "NOR": {
    "name": "Norway",
    "x": 15,
    "y": 1
  },
  "OMN": {
    "name": "Oman",
    "x": 19,
    "y": 12
  },
  "PAK": {
    "name": "Pakistan",
    "x": 21,
    "y": 7
  },
  "PLW": {
    "name": "Palau",
    "x": 29,
    "y": 14
  },
  "PAN": {
    "name": "Panama",
    "x": 4,
    "y": 9
  },
  "PNG": {
    "name": "Papua New Guinea",
    "x": 28,
    "y": 16
  },
  "PRY": {
    "name": "Paraguay",
    "x": 6,
    "y": 13
  },
  "PER": {
    "name": "Peru",
    "x": 5,
    "y": 12
  },
  "PHL": {
    "name": "Philippines",
    "x": 28,
    "y": 12
  },
  "POL": {
    "name": "Poland",
    "x": 15,
    "y": 4
  },
  "PRT": {
    "name": "Portugal",
    "x": 11,
    "y": 6
  },
  "QAT": {
    "name": "Qatar",
    "x": 20,
    "y": 11
  },
  "ROU": {
    "name": "Romania",
    "x": 17,
    "y": 6
  },
  "RUS": {
    "name": "Russian Federation",
    "x": 18,
    "y": 2
  },
  "RWA": {
    "name": "Rwanda",
    "x": 16,
    "y": 18
  },
  "KNA": {
    "name": "St. Kitts & Nevis",
    "x": 9,
    "y": 6
  },
  "LCA": {
    "name": "St. Lucia",
    "x": 9,
    "y": 8
  },
  "VCT": {
    "name": "St. Vincent & the Grenadines",
    "x": 8,
    "y": 8
  },
  "WSM": {
    "name": "Samoa",
    "x": 32,
    "y": 18
  },
  "STP": {
    "name": "Sao Tome and Principe",
    "x": 9,
    "y": 18
  },
  "SAU": {
    "name": "Saudi Arabia",
    "x": 18,
    "y": 11
  },
  "SEN": {
    "name": "Senegal",
    "x": 13,
    "y": 14
  },
  "SRB": {
    "name": "Serbia",
    "x": 16,
    "y": 7
  },
  "SYC": {
    "name": "Seychelles",
    "x": 20,
    "y": 19
  },
  "SLE": {
    "name": "Sierra Leone",
    "x": 12,
    "y": 15
  },
  "SGP": {
    "name": "Singapore",
    "x": 24,
    "y": 14
  },
  "SVK": {
    "name": "Slovakia",
    "x": 16,
    "y": 5
  },
  "SVN": {
    "name": "Slovenia",
    "x": 14,
    "y": 6
  },
  "SLB": {
    "name": "Solomon Islands",
    "x": 29,
    "y": 17
  },
  "SOL": {
    "name": "Somaliland",
    "x": 19,
    "y": 16
  },
  "SOM": {
    "name": "Somalia",
    "x": 18,
    "y": 16
  },
  "ZAF": {
    "name": "South Africa",
    "x": 16,
    "y": 22
  },
  "SSD": {
    "name": "South Sudan",
    "x": 15,
    "y": 15
  },
  "ESP": {
    "name": "Spain",
    "x": 12,
    "y": 6
  },
  "LKA": {
    "name": "Sri Lanka",
    "x": 23,
    "y": 14
  },
  "SDN": {
    "name": "Sudan",
    "x": 16,
    "y": 14
  },
  "SUR": {
    "name": "Suriname",
    "x": 8,
    "y": 10
  },
  "SWZ": {
    "name": "Swaziland",
    "x": 16,
    "y": 21
  },
  "SWE": {
    "name": "Sweden",
    "x": 16,
    "y": 1
  },
  "CHE": {
    "name": "Switzerland",
    "x": 14,
    "y": 5
  },
  "SYR": {
    "name": "Syria",
    "x": 19,
    "y": 8
  },
  "TJK": {
    "name": "Tajikistan",
    "x": 20,
    "y": 6
  },
  "TZA": {
    "name": "Tanzania",
    "x": 17,
    "y": 18
  },
  "THA": {
    "name": "Thailand",
    "x": 23,
    "y": 10
  },
  "TLS": {
    "name": "Timor-Leste",
    "x": 26,
    "y": 16
  },
  "TGO": {
    "name": "Togo",
    "x": 14,
    "y": 16
  },
  "TON": {
    "name": "Tonga",
    "x": 31,
    "y": 19
  },
  "TTO": {
    "name": "Trinidad & Tobago",
    "x": 9,
    "y": 9
  },
  "TUN": {
    "name": "Tunisia",
    "x": 14,
    "y": 13
  },
  "TUR": {
    "name": "Turkey",
    "x": 18,
    "y": 7
  },
  "TKM": {
    "name": "Turkmenistan",
    "x": 20,
    "y": 5
  },
  "TUV": {
    "name": "Tuvalu",
    "x": 31,
    "y": 17
  },
  "UGA": {
    "name": "Uganda",
    "x": 16,
    "y": 17
  },
  "UKR": {
    "name": "Ukraine",
    "x": 17,
    "y": 5
  },
  "ARE": {
    "name": "United Arab Emirates",
    "x": 19,
    "y": 11
  },
  "GBR": {
    "name": "Great Britain and Northern Ireland",
    "x": 11,
    "y": 3
  },
  "USA": {
    "name": "United States of America",
    "x": 3,
    "y": 3
  },
  "URY": {
    "name": "Uruguay",
    "x": 7,
    "y": 13
  },
  "UZB": {
    "name": "Uzbekistan",
    "x": 19,
    "y": 5
  },
  "VUT": {
    "name": "Vanuatu",
    "x": 29,
    "y": 18
  },
  "VEN": {
    "name": "Venezuela",
    "x": 6,
    "y": 10
  },
  "VNM": {
    "name": "Viet Nam",
    "x": 25,
    "y": 9
  },
  "YEM": {
    "name": "Yemen",
    "x": 18,
    "y": 12
  },
  "ZMB": {
    "name": "Zambia",
    "x": 14,
    "y": 20
  },
  "ZWE": {
    "name": "Zimbabwe",
    "x": 16,
    "y": 20
  },
  "TWN": {
    "name": "Taiwan",
    "x": 28,
    "y": 9
  },
  "HKG": {
    "name": "Hong Kong",
    "x": 25,
    "y": 8
  },
  "MAC": {
    "name": "Macau",
    "x": 26,
    "y": 8
  }
};
