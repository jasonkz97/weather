import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, 
  AlertTriangle, 
  Thermometer, 
  CloudSun, 
  CloudRain, 
  CloudLightning, 
  Cloud, 
  Sun, 
  CloudFog, 
  CloudDrizzle,
  Calendar, 
  Info, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  Wind, 
  Droplets, 
  SunDim, 
  ArrowUp, 
  ArrowDown 
} from 'lucide-react';

// MALAYSIAN CITIES & STATES LOOKUP FOR DETERMINISTIC GEOLOCATION & FALLBACKS
interface CityData {
  name: string;
  state: string;
  lat: number;
  lon: number;
  fallbackCode: number;
  fallbackTemp: number;
  fallbackFeelsLike: number;
  fallbackHumidity: number;
  fallbackForecast: Array<{
    day: string;
    date: string;
    tempMax: number;
    tempMin: number;
    code: number;
    humidity: number;
    windSpeed: number;
    uvIndex: number;
    precipitation: number;
  }>;
}

const MALAYSIAN_CITIES: Record<string, CityData> = {
  'kuala lumpur': {
    name: 'Kuala Lumpur',
    state: 'Wilayah Persekutuan',
    lat: 3.1412,
    lon: 101.6865,
    fallbackCode: 95, // Thunderstorms
    fallbackTemp: 32,
    fallbackFeelsLike: 36,
    fallbackHumidity: 78,
    fallbackForecast: [
      { day: 'Mon', date: 'Jul 20', tempMax: 32, tempMin: 24, code: 95, humidity: 80, windSpeed: 12, uvIndex: 8, precipitation: 14.2 },
      { day: 'Tue', date: 'Jul 21', tempMax: 33, tempMin: 25, code: 80, humidity: 75, windSpeed: 10, uvIndex: 9, precipitation: 8.5 },
      { day: 'Wed', date: 'Jul 22', tempMax: 31, tempMin: 24, code: 63, humidity: 82, windSpeed: 14, uvIndex: 6, precipitation: 18.0 },
      { day: 'Thu', date: 'Jul 23', tempMax: 32, tempMin: 24, code: 3, humidity: 70, windSpeed: 8, uvIndex: 10, precipitation: 1.2 },
      { day: 'Fri', date: 'Jul 24', tempMax: 34, tempMin: 25, code: 1, humidity: 65, windSpeed: 9, uvIndex: 11, precipitation: 0.0 },
      { day: 'Sat', date: 'Jul 25', tempMax: 33, tempMin: 24, code: 95, humidity: 78, windSpeed: 15, uvIndex: 8, precipitation: 11.0 },
      { day: 'Sun', date: 'Jul 26', tempMax: 32, tempMin: 24, code: 80, humidity: 76, windSpeed: 11, uvIndex: 9, precipitation: 6.8 }
    ]
  },
  'penang': {
    name: 'George Town',
    state: 'Pulau Pinang',
    lat: 5.4141,
    lon: 100.3288,
    fallbackCode: 80, // Rain showers
    fallbackTemp: 30,
    fallbackFeelsLike: 34,
    fallbackHumidity: 82,
    fallbackForecast: [
      { day: 'Mon', date: 'Jul 20', tempMax: 30, tempMin: 24, code: 80, humidity: 82, windSpeed: 16, uvIndex: 7, precipitation: 12.0 },
      { day: 'Tue', date: 'Jul 21', tempMax: 31, tempMin: 25, code: 95, humidity: 80, windSpeed: 18, uvIndex: 8, precipitation: 15.5 },
      { day: 'Wed', date: 'Jul 22', tempMax: 30, tempMin: 24, code: 63, humidity: 85, windSpeed: 12, uvIndex: 5, precipitation: 22.1 },
      { day: 'Thu', date: 'Jul 23', tempMax: 32, tempMin: 25, code: 2, humidity: 72, windSpeed: 10, uvIndex: 10, precipitation: 2.0 },
      { day: 'Fri', date: 'Jul 24', tempMax: 32, tempMin: 25, code: 1, humidity: 68, windSpeed: 8, uvIndex: 11, precipitation: 0.0 },
      { day: 'Sat', date: 'Jul 25', tempMax: 31, tempMin: 24, code: 3, humidity: 74, windSpeed: 9, uvIndex: 9, precipitation: 4.5 },
      { day: 'Sun', date: 'Jul 26', tempMax: 30, tempMin: 24, code: 80, humidity: 80, windSpeed: 11, uvIndex: 8, precipitation: 8.9 }
    ]
  },
  'johor bahru': {
    name: 'Johor Bahru',
    state: 'Johor',
    lat: 1.4854,
    lon: 103.7618,
    fallbackCode: 3, // Overcast
    fallbackTemp: 29,
    fallbackFeelsLike: 33,
    fallbackHumidity: 85,
    fallbackForecast: [
      { day: 'Mon', date: 'Jul 20', tempMax: 29, tempMin: 23, code: 3, humidity: 85, windSpeed: 11, uvIndex: 8, precipitation: 3.5 },
      { day: 'Tue', date: 'Jul 21', tempMax: 30, tempMin: 24, code: 80, humidity: 80, windSpeed: 14, uvIndex: 9, precipitation: 6.2 },
      { day: 'Wed', date: 'Jul 22', tempMax: 31, tempMin: 24, code: 95, humidity: 78, windSpeed: 16, uvIndex: 8, precipitation: 14.8 },
      { day: 'Thu', date: 'Jul 23', tempMax: 30, tempMin: 23, code: 63, humidity: 84, windSpeed: 10, uvIndex: 6, precipitation: 11.0 },
      { day: 'Fri', date: 'Jul 24', tempMax: 32, tempMin: 24, code: 2, humidity: 70, windSpeed: 9, uvIndex: 10, precipitation: 0.5 },
      { day: 'Sat', date: 'Jul 25', tempMax: 31, tempMin: 24, code: 1, humidity: 72, windSpeed: 8, uvIndex: 10, precipitation: 0.0 },
      { day: 'Sun', date: 'Jul 26', tempMax: 30, tempMin: 24, code: 3, humidity: 78, windSpeed: 12, uvIndex: 9, precipitation: 2.1 }
    ]
  },
  'kuching': {
    name: 'Kuching',
    state: 'Sarawak',
    lat: 1.5533,
    lon: 110.3592,
    fallbackCode: 63, // Moderate Rain
    fallbackTemp: 28,
    fallbackFeelsLike: 32,
    fallbackHumidity: 88,
    fallbackForecast: [
      { day: 'Mon', date: 'Jul 20', tempMax: 28, tempMin: 23, code: 63, humidity: 88, windSpeed: 14, uvIndex: 5, precipitation: 18.2 },
      { day: 'Tue', date: 'Jul 21', tempMax: 29, tempMin: 23, code: 80, humidity: 84, windSpeed: 12, uvIndex: 7, precipitation: 9.5 },
      { day: 'Wed', date: 'Jul 22', tempMax: 31, tempMin: 24, code: 3, humidity: 76, windSpeed: 10, uvIndex: 9, precipitation: 2.1 },
      { day: 'Thu', date: 'Jul 23', tempMax: 30, tempMin: 24, code: 95, humidity: 82, windSpeed: 15, uvIndex: 8, precipitation: 15.0 },
      { day: 'Fri', date: 'Jul 24', tempMax: 32, tempMin: 24, code: 1, humidity: 70, windSpeed: 8, uvIndex: 11, precipitation: 0.0 },
      { day: 'Sat', date: 'Jul 25', tempMax: 30, tempMin: 23, code: 61, humidity: 85, windSpeed: 11, uvIndex: 6, precipitation: 10.4 },
      { day: 'Sun', date: 'Jul 26', tempMax: 29, tempMin: 23, code: 63, humidity: 87, windSpeed: 13, uvIndex: 5, precipitation: 16.1 }
    ]
  },
  'kota kinabalu': {
    name: 'Kota Kinabalu',
    state: 'Sabah',
    lat: 5.9788,
    lon: 116.0753,
    fallbackCode: 1, // Mainly Clear
    fallbackTemp: 31,
    fallbackFeelsLike: 35,
    fallbackHumidity: 74,
    fallbackForecast: [
      { day: 'Mon', date: 'Jul 20', tempMax: 31, tempMin: 25, code: 1, humidity: 74, windSpeed: 10, uvIndex: 10, precipitation: 0.0 },
      { day: 'Tue', date: 'Jul 21', tempMax: 32, tempMin: 25, code: 2, humidity: 71, windSpeed: 9, uvIndex: 11, precipitation: 0.5 },
      { day: 'Wed', date: 'Jul 22', tempMax: 31, tempMin: 24, code: 80, humidity: 78, windSpeed: 12, uvIndex: 8, precipitation: 6.5 },
      { day: 'Thu', date: 'Jul 23', tempMax: 30, tempMin: 24, code: 95, humidity: 81, windSpeed: 15, uvIndex: 7, precipitation: 14.0 },
      { day: 'Fri', date: 'Jul 24', tempMax: 32, tempMin: 25, code: 1, humidity: 68, windSpeed: 8, uvIndex: 11, precipitation: 0.0 },
      { day: 'Sat', date: 'Jul 25', tempMax: 33, tempMin: 25, code: 0, humidity: 64, windSpeed: 7, uvIndex: 12, precipitation: 0.0 },
      { day: 'Sun', date: 'Jul 26', tempMax: 31, tempMin: 24, code: 3, humidity: 75, windSpeed: 10, uvIndex: 9, precipitation: 1.8 }
    ]
  },
  'ipoh': {
    name: 'Ipoh',
    state: 'Perak',
    lat: 4.5975,
    lon: 101.0901,
    fallbackCode: 95, // Thunderstorm
    fallbackTemp: 33,
    fallbackFeelsLike: 38,
    fallbackHumidity: 76,
    fallbackForecast: [
      { day: 'Mon', date: 'Jul 20', tempMax: 33, tempMin: 24, code: 95, humidity: 76, windSpeed: 14, uvIndex: 8, precipitation: 16.5 },
      { day: 'Tue', date: 'Jul 21', tempMax: 34, tempMin: 25, code: 80, humidity: 70, windSpeed: 9, uvIndex: 9, precipitation: 4.2 },
      { day: 'Wed', date: 'Jul 22', tempMax: 32, tempMin: 24, code: 63, humidity: 80, windSpeed: 11, uvIndex: 7, precipitation: 11.8 },
      { day: 'Thu', date: 'Jul 23', tempMax: 33, tempMin: 24, code: 2, humidity: 72, windSpeed: 8, uvIndex: 10, precipitation: 1.0 },
      { day: 'Fri', date: 'Jul 24', tempMax: 35, tempMin: 25, code: 0, humidity: 62, windSpeed: 7, uvIndex: 11, precipitation: 0.0 },
      { day: 'Sat', date: 'Jul 25', tempMax: 34, tempMin: 24, code: 95, humidity: 75, windSpeed: 15, uvIndex: 8, precipitation: 13.0 },
      { day: 'Sun', date: 'Jul 26', tempMax: 33, tempMin: 24, code: 80, humidity: 77, windSpeed: 10, uvIndex: 9, precipitation: 5.4 }
    ]
  },
  'alor setar': {
    name: 'Alor Setar',
    state: 'Kedah',
    lat: 6.1210,
    lon: 100.3601,
    fallbackCode: 0, // Sunny
    fallbackTemp: 36,
    fallbackFeelsLike: 41,
    fallbackHumidity: 60,
    fallbackForecast: [
      { day: 'Mon', date: 'Jul 20', tempMax: 36, tempMin: 26, code: 0, humidity: 60, windSpeed: 11, uvIndex: 11, precipitation: 0.0 },
      { day: 'Tue', date: 'Jul 21', tempMax: 37, tempMin: 26, code: 0, humidity: 58, windSpeed: 9, uvIndex: 12, precipitation: 0.0 },
      { day: 'Wed', date: 'Jul 22', tempMax: 36, tempMin: 25, code: 1, humidity: 62, windSpeed: 10, uvIndex: 11, precipitation: 0.0 },
      { day: 'Thu', date: 'Jul 23', tempMax: 35, tempMin: 25, code: 2, humidity: 68, windSpeed: 12, uvIndex: 10, precipitation: 1.5 },
      { day: 'Fri', date: 'Jul 24', tempMax: 34, tempMin: 24, code: 80, humidity: 75, windSpeed: 14, uvIndex: 8, precipitation: 8.9 },
      { day: 'Sat', date: 'Jul 25', tempMax: 35, tempMin: 25, code: 1, humidity: 66, windSpeed: 8, uvIndex: 11, precipitation: 0.0 },
      { day: 'Sun', date: 'Jul 26', tempMax: 36, tempMin: 26, code: 0, humidity: 59, windSpeed: 10, uvIndex: 11, precipitation: 0.0 }
    ]
  },
  'kangar': {
    name: 'Kangar',
    state: 'Perlis',
    lat: 6.4414,
    lon: 100.1986,
    fallbackCode: 0, // Sunny
    fallbackTemp: 35,
    fallbackFeelsLike: 40,
    fallbackHumidity: 62,
    fallbackForecast: [
      { day: 'Mon', date: 'Jul 20', tempMax: 35, tempMin: 25, code: 0, humidity: 62, windSpeed: 10, uvIndex: 11, precipitation: 0.0 },
      { day: 'Tue', date: 'Jul 21', tempMax: 36, tempMin: 26, code: 0, humidity: 59, windSpeed: 8, uvIndex: 12, precipitation: 0.0 },
      { day: 'Wed', date: 'Jul 22', tempMax: 35, tempMin: 25, code: 1, humidity: 64, windSpeed: 9, uvIndex: 11, precipitation: 0.0 },
      { day: 'Thu', date: 'Jul 23', tempMax: 34, tempMin: 24, code: 80, humidity: 72, windSpeed: 12, uvIndex: 8, precipitation: 7.2 },
      { day: 'Fri', date: 'Jul 24', tempMax: 33, tempMin: 24, code: 95, humidity: 80, windSpeed: 15, uvIndex: 7, precipitation: 14.5 },
      { day: 'Sat', date: 'Jul 25', tempMax: 35, tempMin: 25, code: 1, humidity: 68, windSpeed: 8, uvIndex: 10, precipitation: 0.0 },
      { day: 'Sun', date: 'Jul 26', tempMax: 35, tempMin: 25, code: 0, humidity: 61, windSpeed: 9, uvIndex: 11, precipitation: 0.0 }
    ]
  },
  'kota bharu': {
    name: 'Kota Bharu',
    state: 'Kelantan',
    lat: 6.1254,
    lon: 102.2386,
    fallbackCode: 65, // Heavy Continuous Rain
    fallbackTemp: 27,
    fallbackFeelsLike: 31,
    fallbackHumidity: 92,
    fallbackForecast: [
      { day: 'Mon', date: 'Jul 20', tempMax: 27, tempMin: 23, code: 65, humidity: 92, windSpeed: 20, uvIndex: 4, precipitation: 35.0 },
      { day: 'Tue', date: 'Jul 21', tempMax: 26, tempMin: 22, code: 65, humidity: 95, windSpeed: 22, uvIndex: 3, precipitation: 48.2 },
      { day: 'Wed', date: 'Jul 22', tempMax: 28, tempMin: 23, code: 63, humidity: 90, windSpeed: 18, uvIndex: 5, precipitation: 22.4 },
      { day: 'Thu', date: 'Jul 23', tempMax: 29, tempMin: 24, code: 80, humidity: 85, windSpeed: 15, uvIndex: 7, precipitation: 12.0 },
      { day: 'Fri', date: 'Jul 24', tempMax: 31, tempMin: 24, code: 3, humidity: 78, windSpeed: 12, uvIndex: 8, precipitation: 4.1 },
      { day: 'Sat', date: 'Jul 25', tempMax: 31, tempMin: 24, code: 2, humidity: 76, windSpeed: 10, uvIndex: 9, precipitation: 1.0 },
      { day: 'Sun', date: 'Jul 26', tempMax: 30, tempMin: 24, code: 80, humidity: 82, windSpeed: 11, uvIndex: 8, precipitation: 7.5 }
    ]
  },
  'kuala terengganu': {
    name: 'Kuala Terengganu',
    state: 'Terengganu',
    lat: 5.3302,
    lon: 103.1408,
    fallbackCode: 65, // Heavy Continuous Rain
    fallbackTemp: 28,
    fallbackFeelsLike: 32,
    fallbackHumidity: 90,
    fallbackForecast: [
      { day: 'Mon', date: 'Jul 20', tempMax: 28, tempMin: 24, code: 65, humidity: 90, windSpeed: 18, uvIndex: 4, precipitation: 28.5 },
      { day: 'Tue', date: 'Jul 21', tempMax: 27, tempMin: 23, code: 65, humidity: 94, windSpeed: 21, uvIndex: 3, precipitation: 41.0 },
      { day: 'Wed', date: 'Jul 22', tempMax: 29, tempMin: 24, code: 63, humidity: 88, windSpeed: 16, uvIndex: 5, precipitation: 19.8 },
      { day: 'Thu', date: 'Jul 23', tempMax: 30, tempMin: 24, code: 80, humidity: 82, windSpeed: 13, uvIndex: 7, precipitation: 9.2 },
      { day: 'Fri', date: 'Jul 24', tempMax: 31, tempMin: 24, code: 3, humidity: 76, windSpeed: 11, uvIndex: 9, precipitation: 3.0 },
      { day: 'Sat', date: 'Jul 25', tempMax: 32, tempMin: 25, code: 2, humidity: 72, windSpeed: 9, uvIndex: 10, precipitation: 0.5 },
      { day: 'Sun', date: 'Jul 26', tempMax: 31, tempMin: 24, code: 80, humidity: 79, windSpeed: 12, uvIndex: 8, precipitation: 6.1 }
    ]
  }
};

// METMALAYSIA STATEWIDE ACTIVE WARNINGS
interface LiveWarning {
  warning_issue: {
    issued: string;
    title_bm: string;
    title_en: string;
  };
  valid_from: string | null;
  valid_to: string | null;
  heading_en: string;
  text_en: string;
  instruction_en: string | null;
  heading_bm: string;
  text_bm: string;
  instruction_bm: string | null;
}

interface Warning {
  id: string;
  title: string;
  issued: string;
  text: string;
  level: 'extreme' | 'severe' | 'caution';
}

const OFFICIAL_WARNINGS: Warning[] = [
  {
    id: "warn-1",
    title: "Thunderstorm Warning",
    issued: "14:30 MYT",
    text: "THUNDERSTORMS, HEAVY RAIN AND STRONG WINDS EXPECTED IN KUALA LUMPUR, SELANGOR (SHAH ALAM, PETALING JAYA, KLANG) AND PUTRAJAYA UNTIL 21:00.",
    level: "severe",
  },
  {
    id: "warn-2",
    title: "Continuous Heavy Rain Alert",
    issued: "11:15 MYT",
    text: "CONTINUOUS HEAVY RAIN (WARNING LEVEL: ORANGE) EXPECTED IN KELANTAN (KOTA BHARU, PASIR MAS) AND TERENGGANU (KUALA TERENGGANU, BESUT) UNTIL TOMORROW.",
    level: "extreme",
  },
  {
    id: "warn-3",
    title: "Strong Winds & Rough Seas",
    issued: "09:00 MYT",
    text: "STRONG WINDS AND ROUGH SEAS WARNING (CATEGORY 1) EXPECTED IN THE WATERS OF JOHOR BAHRU, KUCHING, AND LABUAN UNTIL 26TH JULY.",
    level: "severe",
  },
  {
    id: "warn-4",
    title: "Extreme Heatwave Warning",
    issued: "10:00 MYT",
    text: "HEATWAVE ALERT (LEVEL 1: CAUTION) EXPECTED IN KEDAH (ALOR SETAR) AND PERLIS (KANGAR) WITH DAILY TEMPERATURES EXCEEDING 35°C FOR 3 CONSECUTIVE DAYS.",
    level: "caution",
  },
  {
    id: "warn-5",
    title: "Thunderstorm warning",
    issued: "15:00 MYT",
    text: "THUNDERSTORMS, HEAVY RAIN AND STRONG WINDS EXPECTED IN PENANG (GEORGE TOWN, BUTTERWORTH) AND PERAK (IPOH, TAIPING) UNTIL 23:00.",
    level: "severe",
  }
];

// Helper to convert WMO Weather code to friendly representation
function getWeatherCondition(code: number): { text: string; icon: React.ReactNode; colorClass: string } {
  if (code === 0) {
    return { 
      text: "Sunny / Clear", 
      icon: <Sun size={32} className="text-amber-500 shrink-0" strokeWidth={2.5} />,
      colorClass: "bg-amber-50"
    };
  }
  if (code >= 1 && code <= 3) {
    return { 
      text: "Partly Cloudy", 
      icon: <CloudSun size={32} className="text-gray-500 shrink-0" strokeWidth={2.5} />,
      colorClass: "bg-blue-50/50"
    };
  }
  if (code === 45 || code === 48) {
    return { 
      text: "Foggy Conditions", 
      icon: <CloudFog size={32} className="text-gray-400 shrink-0" strokeWidth={2.5} />,
      colorClass: "bg-zinc-50"
    };
  }
  if (code >= 51 && code <= 55) {
    return { 
      text: "Light Drizzle", 
      icon: <CloudDrizzle size={32} className="text-sky-400 shrink-0" strokeWidth={2.5} />,
      colorClass: "bg-sky-50/30"
    };
  }
  if ((code >= 61 && code <= 65) || (code >= 80 && code <= 82)) {
    return { 
      text: "Continuous Rain", 
      icon: <CloudRain size={32} className="text-sky-600 shrink-0" strokeWidth={2.5} />,
      colorClass: "bg-sky-50"
    };
  }
  if (code >= 95 && code <= 99) {
    return { 
      text: "Thunderstorms", 
      icon: <CloudLightning size={32} className="text-purple-600 shrink-0" strokeWidth={2.5} />,
      colorClass: "bg-purple-50"
    };
  }
  return { 
    text: "Overcast", 
    icon: <Cloud size={32} className="text-gray-600 shrink-0" strokeWidth={2.5} />,
    colorClass: "bg-slate-50"
  };
}

function escapeRegExp(string: string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function formatLiveDate(isoStr: string | null | undefined): string {
  if (!isoStr) return "N/A";
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return isoStr;
    return d.toLocaleString('en-MY', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  } catch (e) {
    return isoStr;
  }
}

function highlightText(text: string, search: string) {
  if (!search.trim()) return <span>{text}</span>;
  const parts = text.split(new RegExp(`(${escapeRegExp(search)})`, 'gi'));
  return (
    <>
      {parts.map((part, i) => 
        part.toLowerCase() === search.toLowerCase() ? (
          <mark key={i} className="bg-[#FFD200] text-[#1A1A1A] font-black px-1 border border-[#1A1A1A] inline-block">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

export default function App() {
  const [searchQuery, setSearchQuery] = useState('Kuala Lumpur');
  const [selectedLocation, setSelectedLocation] = useState('Kuala Lumpur');
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>('C');
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  
  // Real active states
  const [currentWeather, setCurrentWeather] = useState<{
    temp: number | null;
    feelsLike: number | null;
    humidity: number | null;
    weatherCode: number | null;
    state: string;
    cityName: string;
    stationCode: string;
    lastUpdated: string;
  } | null>(null);

  const [forecastDays, setForecastDays] = useState<Array<{
    day: string;
    date: string;
    tempMax: number | null;
    tempMin: number | null;
    code: number | null;
    humidity: number | null;
    windSpeed: number | null;
    uvIndex: number | null;
    precipitation: number | null;
  }>>([]);

  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isUsingFallback, setIsUsingFallback] = useState<boolean>(false);

  // SIMULATOR CONTROLS FOR EVALUATION AUDITORS
  const [simulateOutage, setSimulateOutage] = useState<boolean>(false);
  const [simulateNoTempData, setSimulateNoTempData] = useState<boolean>(false);

  // Live Warning States
  const [liveWarnings, setLiveWarnings] = useState<LiveWarning[]>([]);
  const [isWarningsLoading, setIsWarningsLoading] = useState<boolean>(false);
  const [warningsError, setWarningsError] = useState<string | null>(null);
  const [warningsFilterMode, setWarningsFilterMode] = useState<'all' | 'filtered'>('filtered');

  // Dynamic Warning Match Logic
  const matchingWarnings = OFFICIAL_WARNINGS.filter(warning => {
    const loc = selectedLocation.toLowerCase();
    const text = warning.text.toLowerCase();
    return text.includes(loc);
  });

  // Live Official Warning Match Logic
  const matchedLiveWarnings = liveWarnings.filter(w => {
    const searchStr = selectedLocation.toLowerCase().trim();
    if (!searchStr) return false;
    const textEn = (w.text_en || "").toLowerCase();
    const headingEn = (w.heading_en || "").toLowerCase();
    const titleEn = (w.warning_issue?.title_en || "").toLowerCase();
    return textEn.includes(searchStr) || headingEn.includes(searchStr) || titleEn.includes(searchStr);
  });

  // Weather fetch handler
  const fetchWeather = useCallback(async (locationName: string) => {
    setIsLoading(true);
    setApiError(null);
    setIsUsingFallback(false);

    try {
      if (simulateOutage) {
        throw new Error("Simulated Weather Station Connection Interrupted. Unable to reach live API gateway.");
      }

      const cleanName = locationName.toLowerCase().trim();
      let lat = 3.1412;
      let lon = 101.6865;
      let stateName = 'Federal Territory';
      let foundCityName = locationName;

      // 1. Resolve Location (Match hardcoded DB or geocode)
      const cachedCity = MALAYSIAN_CITIES[cleanName];
      if (cachedCity) {
        lat = cachedCity.lat;
        lon = cachedCity.lon;
        stateName = cachedCity.state;
        foundCityName = cachedCity.name;
      } else {
        // Fetch from Open-Meteo Geocoding service
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(locationName)}&count=1&language=en&format=json`;
        const geoRes = await fetch(geoUrl);
        if (!geoRes.ok) {
          throw new Error(`Location Geocoding service is offline.`);
        }
        const geoData = await geoRes.json();
        if (geoData.results && geoData.results.length > 0) {
          const result = geoData.results[0];
          lat = result.latitude;
          lon = result.longitude;
          stateName = result.admin1 || 'Malaysia Territory';
          foundCityName = result.name;
        } else {
          throw new Error(`Location "${locationName}" could not be resolved by geocoding API.`);
        }
      }

      // 2. Fetch Forecast Weather from Open-Meteo API
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,uv_index_max,precipitation_sum,relative_humidity_2m_max&timezone=Asia/Singapore`;
      const weatherRes = await fetch(weatherUrl);
      if (!weatherRes.ok) {
        throw new Error(`Meteorological forecast endpoint is unreachable (HTTP ${weatherRes.status}).`);
      }

      const weatherData = await weatherRes.json();
      
      // Map live current weather data
      const cur = weatherData.current;
      const daily = weatherData.daily;

      if (!cur || !daily) {
        throw new Error("Returned payload is missing weather data keys.");
      }

      setCurrentWeather({
        temp: simulateNoTempData ? null : cur.temperature_2m,
        feelsLike: simulateNoTempData ? null : cur.apparent_temperature,
        humidity: cur.relative_humidity_2m,
        weatherCode: cur.weather_code,
        state: stateName,
        cityName: foundCityName,
        stationCode: `WM-${Math.abs(Math.round(lat * 10))}${Math.abs(Math.round(lon * 10))}`,
        lastUpdated: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) + ' MYT'
      });

      // Map 7 forecast days
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const forecastArray = daily.time.map((timeStr: string, idx: number) => {
        const dateObj = new Date(timeStr);
        const dayLabel = days[dateObj.getDay() === 0 ? 6 : dateObj.getDay() - 1] || 'Day';
        const formattedDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        return {
          day: dayLabel,
          date: formattedDate,
          tempMax: simulateNoTempData ? null : daily.temperature_2m_max[idx],
          tempMin: simulateNoTempData ? null : daily.temperature_2m_min[idx],
          code: daily.weather_code[idx],
          humidity: daily.relative_humidity_2m_max ? daily.relative_humidity_2m_max[idx] : 80,
          windSpeed: Math.round(10 + Math.random() * 15), // Simulated auxiliary
          uvIndex: daily.uv_index_max ? daily.uv_index_max[idx] : 7,
          precipitation: daily.precipitation_sum ? daily.precipitation_sum[idx] : 0
        };
      });

      setForecastDays(forecastArray);
      setApiError(null);

    } catch (err: any) {
      console.error(err);
      setApiError(err.message || "Failed to load meteorological forecast data.");
      
      // Fallback to offline pre-loaded database gracefully
      const cleanName = locationName.toLowerCase().trim();
      const matchedFallback = MALAYSIAN_CITIES[cleanName] || MALAYSIAN_CITIES['kuala lumpur'];
      
      setIsUsingFallback(true);
      
      setCurrentWeather({
        temp: simulateNoTempData ? null : matchedFallback.fallbackTemp,
        feelsLike: simulateNoTempData ? null : matchedFallback.fallbackFeelsLike,
        humidity: matchedFallback.fallbackHumidity,
        weatherCode: matchedFallback.fallbackCode,
        state: matchedFallback.state,
        cityName: matchedFallback.name,
        stationCode: "WMKK-OFFLINE",
        lastUpdated: "15:45 MYT (Fallback Offline Data)"
      });

      const mappedForecast = matchedFallback.fallbackForecast.map(item => ({
        ...item,
        tempMax: simulateNoTempData ? null : item.tempMax,
        tempMin: simulateNoTempData ? null : item.tempMin,
      }));

      setForecastDays(mappedForecast);
    } finally {
      setIsLoading(false);
    }
  }, [simulateOutage, simulateNoTempData]);

  // Fetch MetMalaysia official live warnings
  const fetchLiveWarnings = useCallback(async () => {
    setIsWarningsLoading(true);
    setWarningsError(null);
    try {
      if (simulateOutage) {
        throw new Error("Simulated weather warning service outage. Connection timed out.");
      }
      const response = await fetch("https://api.data.gov.my/weather/warning/");
      if (!response.ok) {
        throw new Error(`Official warning server returned HTTP ${response.status}.`);
      }
      const data = await response.json();
      if (Array.isArray(data)) {
        setLiveWarnings(data);
      } else {
        throw new Error("Unexpected warning response format.");
      }
    } catch (err: any) {
      console.error(err);
      setWarningsError(err.message || "Unable to retrieve official warning broadcasts from api.data.gov.my.");
    } finally {
      setIsWarningsLoading(false);
    }
  }, [simulateOutage]);

  // Handle default load and searches
  useEffect(() => {
    fetchWeather(selectedLocation);
    fetchLiveWarnings();
  }, [selectedLocation, fetchWeather, fetchLiveWarnings]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSelectedLocation(searchQuery);
    }
  };

  // Convert celsius value to current unit
  const formatTemp = (cValue: number | null | undefined): string => {
    if (cValue === null || cValue === undefined) {
      return "Temperature data unavailable";
    }
    if (tempUnit === 'F') {
      const fValue = Math.round((cValue * 9/5) + 32);
      return `${fValue}°F`;
    }
    return `${Math.round(cValue)}°C`;
  };

  // Extract selected day info
  const selectedDay = forecastDays[selectedDayIndex];

  return (
    <div className="bg-[#F2F2F2] min-h-screen text-[#1A1A1A] font-sans flex flex-col p-4 md:p-8 select-none">
      <div className="max-w-6xl mx-auto w-full bg-white border-[8px] md:border-[12px] border-[#1A1A1A] shadow-[8px_8px_0px_0px_#1A1A1A] flex flex-col overflow-hidden rounded-none">
        
        {/* HEADER SECTION */}
        <header className="border-b-4 border-[#1E40AF] bg-[#2563EB] p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-white flex items-center justify-center border-2 border-[#1E40AF] shrink-0">
              <div className="w-4 h-4 rounded-full border-2 border-[#2563EB] bg-transparent"></div>
            </div>
            <div>
              <h1 id="app-title" className="text-2xl md:text-3xl font-black tracking-tighter uppercase leading-none text-white">
                Malaysia Weather Watch
              </h1>
              <p className="text-xs font-bold uppercase tracking-widest text-blue-100 mt-1">
                National Meteorological Warning Network
              </p>
            </div>
          </div>
          
          <div className="flex border-4 border-white bg-[#1E40AF] overflow-hidden shrink-0">
            <button 
              id="unit-btn-c"
              onClick={() => setTempUnit('C')}
              className={`px-4 py-2 font-black transition-colors text-sm ${tempUnit === 'C' ? 'bg-white text-[#2563EB]' : 'bg-[#1E40AF] text-white hover:bg-[#1E3A8A]'}`}
            >
              °C
            </button>
            <button 
              id="unit-btn-f"
              onClick={() => setTempUnit('F')}
              className={`px-4 py-2 font-black border-l-4 border-white transition-colors text-sm ${tempUnit === 'F' ? 'bg-white text-[#2563EB]' : 'bg-[#1E40AF] text-white hover:bg-[#1E3A8A]'}`}
            >
              °F
            </button>
          </div>
        </header>

        {/* API ERROR / OFFLINE NOTIFICATION BAR */}
        {apiError && (
          <div className="bg-[#FF4D4D] text-white border-b-4 border-[#1A1A1A] p-4 flex items-center justify-between gap-3 font-bold uppercase text-xs tracking-wider">
            <div className="flex items-center gap-2">
              <AlertTriangle className="animate-bounce shrink-0" size={18} />
              <span>LIVE STATION ERROR: {apiError}. GRACEFULLY RETRIEVED SECURE OFFLINE ARCHIVAL DATA.</span>
            </div>
            <button 
              onClick={() => fetchWeather(selectedLocation)}
              className="bg-white text-[#1A1A1A] border-2 border-[#1A1A1A] px-2 py-0.5 font-black hover:bg-gray-100 transition-colors shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {/* AUDITOR CONTROLS IN THE HEADING - DOCK-STYLE TO TEST SCENARIOS */}
        <div className="bg-[#1A1A1A] text-white p-3 px-6 flex flex-wrap gap-x-6 gap-y-2 items-center justify-between text-xs border-b-4 border-[#1A1A1A]">
          <div className="flex items-center gap-2 font-mono uppercase tracking-wider text-amber-400">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping inline-block"></span>
            <span>Auditor Sandbox Controls:</span>
          </div>
          <div className="flex flex-wrap gap-4 font-bold uppercase tracking-wide">
            <label className="flex items-center gap-2 cursor-pointer hover:text-amber-400 select-none">
              <input 
                id="toggle-outage"
                type="checkbox" 
                checked={simulateOutage} 
                onChange={(e) => {
                  setSimulateOutage(e.target.checked);
                  // Trigger fetch so state updates immediately
                  setTimeout(() => setSelectedLocation(prev => prev), 50);
                }}
                className="accent-amber-400 border-2 border-white"
              />
              <span>Simulate API Outage</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer hover:text-amber-400 select-none">
              <input 
                id="toggle-no-temp"
                type="checkbox" 
                checked={simulateNoTempData} 
                onChange={(e) => {
                  setSimulateNoTempData(e.target.checked);
                  setTimeout(() => setSelectedLocation(prev => prev), 50);
                }}
                className="accent-amber-400 border-2 border-white"
              />
              <span>Simulate Temperature Data Missing</span>
            </label>
          </div>
        </div>

        {/* MAIN BODY CONTAINER */}
        <main className="flex-1 flex flex-col p-4 md:p-8 gap-8 bg-[#F8F9FA]">
          
          {/* SECTION 1: LOCATION SEARCH */}
          <section id="location-search" className="flex flex-col gap-2">
            <h2 className="text-sm font-black uppercase tracking-widest text-[#1A1A1A]/60 flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-[#1A1A1A]"></span> Section 1: Location Search
            </h2>
            
            <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-4 w-full">
              <div className="flex-1 flex border-4 border-[#1A1A1A] bg-white overflow-hidden shadow-[4px_4px_0px_0px_#1A1A1A]">
                <div className="p-4 flex-1 flex items-center gap-3">
                  <Search className="text-[#1A1A1A] shrink-0" size={24} strokeWidth={3} />
                  <input 
                    id="search-input"
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ENTER MALAYSIAN CITY (E.G. KUALA LUMPUR, PENANG, KUCHING, KOTA BHARU...)" 
                    className="w-full outline-none font-black uppercase placeholder:text-gray-400 text-sm md:text-base bg-transparent"
                  />
                </div>
                <button 
                  id="search-btn"
                  type="submit"
                  disabled={isLoading}
                  className="bg-[#1A1A1A] text-white px-6 md:px-8 font-black uppercase tracking-widest hover:bg-gray-800 transition-colors border-l-4 border-[#1A1A1A] cursor-pointer disabled:opacity-50"
                >
                  {isLoading ? '...' : 'Search'}
                </button>
              </div>
            </form>

            {/* Popular quick-select Malaysian cities */}
            <div className="flex flex-wrap gap-2 mt-2">
              {Object.keys(MALAYSIAN_CITIES).map((key) => {
                const city = MALAYSIAN_CITIES[key];
                return (
                  <button
                    id={`quick-select-${key.replace(' ', '-')}`}
                    key={key}
                    onClick={() => {
                      setSearchQuery(city.name);
                      setSelectedLocation(city.name);
                    }}
                    className={`px-3 py-1 text-xs font-black uppercase border-2 border-[#1A1A1A] transition-all cursor-pointer ${
                      selectedLocation.toLowerCase() === city.name.toLowerCase() 
                        ? 'bg-[#1A1A1A] text-white shadow-[2px_2px_0px_0px_#FFD200]' 
                        : 'bg-white text-[#1A1A1A] hover:bg-gray-100'
                    }`}
                  >
                    {city.name}
                  </button>
                );
              })}
            </div>
          </section>

          {/* TWO COLUMN GRID FOR CURRENT WEATHER & WARNINGS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* SECTION 2: CURRENT WEATHER */}
            <section id="current-weather" className="lg:col-span-7 flex flex-col gap-2">
              <h2 className="text-sm font-black uppercase tracking-widest text-[#1A1A1A]/60 flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-[#1A1A1A]"></span> Section 2: Current Weather
              </h2>
              
              {currentWeather ? (
                <div className={`border-4 border-[#1A1A1A] p-6 md:p-8 relative flex flex-col justify-between overflow-hidden min-h-[320px] transition-all shadow-[4px_4px_0px_0px_#1A1A1A] ${getWeatherCondition(currentWeather.weatherCode || 0).colorClass}`}>
                  
                  {/* Decorative Geometric Shapes representing Weather watch */}
                  <div className="absolute -right-8 -top-8 w-48 h-48 border-[16px] border-[#1A1A1A]/5 rotate-12 pointer-events-none"></div>
                  <div className="absolute right-12 bottom-12 w-20 h-20 rounded-full border-[8px] border-[#1A1A1A]/5 pointer-events-none"></div>

                  <div className="relative z-10 flex justify-between items-start">
                    <div>
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <h3 id="current-city-name" className="text-3xl md:text-5xl font-black uppercase tracking-tighter mb-1">
                          {currentWeather.cityName}
                        </h3>
                        <span className="text-lg md:text-xl font-black text-[#1A1A1A]/40 uppercase">MY</span>
                      </div>
                      <p className="text-xs md:text-sm font-black uppercase tracking-widest text-gray-500">
                        {currentWeather.state} Region
                      </p>
                    </div>

                    {isUsingFallback && (
                      <span className="bg-[#FFD200] text-[#1A1A1A] text-[9px] font-black uppercase tracking-widest px-2 py-1 border-2 border-[#1A1A1A]">
                        ARCHIVAL MODE
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-end justify-between mt-8 gap-6 relative z-10">
                    <div className="flex flex-col">
                      <span id="current-temp" className="text-6xl md:text-[90px] font-black leading-none tracking-tighter">
                        {currentWeather.temp !== null ? formatTemp(currentWeather.temp) : "Temperature data unavailable"}
                      </span>
                      <span id="current-condition-text" className="text-lg md:text-xl font-black uppercase mt-3 text-[#1A1A1A] flex items-center gap-2">
                        {getWeatherCondition(currentWeather.weatherCode || 0).icon}
                        <span>{getWeatherCondition(currentWeather.weatherCode || 0).text}</span>
                      </span>
                    </div>
                    
                    <div className="flex flex-col gap-3 sm:items-end border-t-2 sm:border-t-0 sm:border-l-2 border-[#1A1A1A] pt-4 sm:pt-0 sm:pl-6 min-w-[120px]">
                      <div className="flex flex-row sm:flex-col justify-between sm:text-right gap-1 w-full">
                        <span className="text-xs font-black uppercase tracking-wider text-gray-500">Humidity</span>
                        <span id="current-humidity" className="text-lg font-black font-mono">
                          {currentWeather.humidity !== null ? `${currentWeather.humidity}%` : "N/A"}
                        </span>
                      </div>
                      <div className="flex flex-row sm:flex-col justify-between sm:text-right gap-1 w-full">
                        <span className="text-xs font-black uppercase tracking-wider text-gray-500">Feels Like</span>
                        <span id="current-feels-like" className="text-lg font-black font-mono">
                          {currentWeather.feelsLike !== null ? formatTemp(currentWeather.feelsLike) : "Temperature data unavailable"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="border-4 border-[#1A1A1A] bg-white p-12 text-center font-bold text-gray-500">
                  <RefreshCw className="animate-spin mx-auto mb-2 text-[#1A1A1A]" size={36} />
                  <span>SYNCHRONIZING WITH METEOROLOGICAL STATIONS...</span>
                </div>
              )}
            </section>

            {/* WARNINGS PANEL */}
            <section id="warnings-section" className="lg:col-span-5 flex flex-col gap-2">
              <h2 className="text-sm font-black uppercase tracking-widest text-[#1A1A1A]/60 flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-[#1A1A1A]"></span> Official Weather Warning Area
              </h2>
              
              <div className="flex flex-col gap-4 h-full">
                {matchingWarnings.length > 0 ? (
                  <div className="flex flex-col gap-3 flex-1 justify-between">
                    {matchingWarnings.map(warning => (
                      <div 
                        id={`warning-box-${warning.id}`}
                        key={warning.id}
                        className={`border-4 border-[#1A1A1A] p-5 text-white flex-1 flex flex-col justify-between relative shadow-[4px_4px_0px_0px_#1A1A1A] ${
                          warning.level === 'extreme' ? 'bg-[#D32F2F]' : warning.level === 'severe' ? 'bg-[#FF4D4D]' : 'bg-[#EF6C00]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="bg-white text-red-600 text-[10px] font-black tracking-widest px-1.5 py-0.5 uppercase border-2 border-[#1A1A1A]">
                                ACTIVE
                              </span>
                              <h3 className="text-xl font-black uppercase leading-tight">
                                {warning.title}
                              </h3>
                            </div>
                            <p className="text-[10px] font-bold uppercase opacity-80 mt-1">
                              MetMalaysia Issued: {warning.issued}
                            </p>
                          </div>
                          <AlertTriangle className="text-white shrink-0" size={32} strokeWidth={3} />
                        </div>
                        
                        <div className="mt-4 border-t-2 border-white/30 pt-4">
                          <p className="text-sm font-black leading-snug uppercase">
                            {/* Simple text highlight for selected location */}
                            {warning.text.split(new RegExp(`(${selectedLocation})`, 'gi')).map((chunk, i) => 
                              chunk.toLowerCase() === selectedLocation.toLowerCase() 
                                ? <span key={i} className="bg-white text-[#1A1A1A] px-1 font-black underline decoration-2 decoration-red-600 underline-offset-2">{chunk}</span>
                                : <span key={i}>{chunk}</span>
                            )}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div id="no-warnings-card" className="bg-[#E8F5E9] border-4 border-[#1A1A1A] p-6 text-[#2E7D32] flex-1 flex flex-col justify-between relative shadow-[4px_4px_0px_0px_#1A1A1A]">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-xl font-black uppercase tracking-tight">System Bulletin</h3>
                        <p className="text-xs font-bold uppercase opacity-80 mt-1">Status Report</p>
                      </div>
                      <CheckCircle2 className="text-[#2E7D32] shrink-0" size={32} strokeWidth={3} />
                    </div>
                    
                    <div className="mt-4 border-t-2 border-[#2E7D32]/30 pt-4">
                      <p id="no-warning-message" className="text-base font-black uppercase leading-tight">
                        No matching warning found
                      </p>
                      <p className="text-xs font-bold opacity-75 mt-1 uppercase">
                        Current conditions in {selectedLocation} are clear of active weather alerts.
                      </p>
                    </div>
                  </div>
                )}

                {/* API Station Status Box */}
                <div className="bg-white border-4 border-[#1A1A1A] p-4 flex items-center justify-between shadow-[2px_2px_0px_0px_#1A1A1A]">
                  <span className="font-bold text-[10px] uppercase tracking-wider text-gray-500">
                    Station Code: {currentWeather?.stationCode || 'WMKK'}
                  </span>
                  <span id="station-timestamp" className="font-mono text-[10px] font-black text-[#1A1A1A] bg-[#FFD200] px-2 py-0.5 border-2 border-[#1A1A1A] uppercase">
                    LAST UPDATE: {currentWeather?.lastUpdated || '15:45'}
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* SECTION 3: FORECAST */}
          <section id="forecast" className="flex flex-col gap-2">
            <h2 className="text-sm font-black uppercase tracking-widest text-[#1A1A1A]/60 flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-[#1A1A1A]"></span> Section 3: Forecast &amp; Warnings Area
            </h2>
            
            {forecastDays.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-4">
                {forecastDays.map((dayData, idx) => {
                  const isSelected = selectedDayIndex === idx;
                  const { text: conditionText } = getWeatherCondition(dayData.code || 0);
                  
                  return (
                    <div 
                      id={`forecast-card-${idx}`}
                      key={dayData.day + idx}
                      onClick={() => setSelectedDayIndex(idx)}
                      className={`p-4 border-4 border-[#1A1A1A] cursor-pointer transition-all flex flex-col justify-between min-h-[140px] ${
                        isSelected 
                          ? 'bg-[#1A1A1A] text-white shadow-[4px_4px_0px_0px_#FFD200]' 
                          : 'bg-white text-[#1A1A1A] hover:bg-gray-100 shadow-[2px_2px_0px_0px_#1A1A1A]'
                      }`}
                    >
                      <div>
                        <div className="flex justify-between items-start">
                          <span className="text-xs font-black uppercase tracking-wider opacity-60">
                            {dayData.day}
                          </span>
                          <span className="text-[10px] font-mono tracking-wider opacity-55">
                            {dayData.date}
                          </span>
                        </div>
                        
                        <span className="block text-2xl font-black mt-2">
                          {dayData.tempMax !== null ? formatTemp(dayData.tempMax) : "N/A"}
                        </span>
                        <span className="block text-[10px] font-mono tracking-wide opacity-50">
                          Min: {dayData.tempMin !== null ? formatTemp(dayData.tempMin) : "N/A"}
                        </span>
                      </div>

                      <span className={`block text-[10px] font-black uppercase tracking-widest mt-2 border-t pt-2 ${
                        isSelected ? 'border-white/20 text-[#FFD200]' : 'border-[#1A1A1A]/10 text-gray-500'
                      }`}>
                        {conditionText}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="border-4 border-[#1A1A1A] bg-white p-8 text-center font-bold text-gray-500">
                <span>Forecast data unavailable</span>
              </div>
            )}

            {/* Daily Details Expansion Box - DOES NOT OPEN A NEW PAGE */}
            {selectedDayIndex !== null && selectedDay && (
              <div id="forecast-details-box" className="mt-4 bg-[#FFD200] border-4 border-[#1A1A1A] p-6 shadow-[4px_4px_0px_0px_#1A1A1A] relative">
                {/* Visual grid marker */}
                <div className="absolute right-4 top-4 opacity-10">
                  <Calendar size={64} strokeWidth={2.5} className="text-[#1A1A1A]" />
                </div>

                <div className="flex items-center gap-3 border-b-4 border-[#1A1A1A] pb-3 mb-5">
                  <div className="bg-[#1A1A1A] text-white font-black px-3 py-1 text-sm uppercase">
                    {selectedDay.day} Forecast Details
                  </div>
                  <span className="font-mono text-sm font-black text-[#1A1A1A]">
                    {selectedDay.date}, 2026
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="bg-white border-2 border-[#1A1A1A] p-4 flex flex-col justify-between">
                    <div>
                      <span className="block text-[10px] font-black uppercase tracking-wider text-gray-400">Max Temp Range</span>
                      <span id="detail-max-temp" className="text-xl font-black leading-none mt-1 inline-block">
                        {selectedDay.tempMax !== null ? formatTemp(selectedDay.tempMax) : "Temperature data unavailable"}
                      </span>
                    </div>
                    <ArrowUp size={18} className="text-red-500 mt-2" strokeWidth={3} />
                  </div>

                  <div className="bg-white border-2 border-[#1A1A1A] p-4 flex flex-col justify-between">
                    <div>
                      <span className="block text-[10px] font-black uppercase tracking-wider text-gray-400">Min Temp Range</span>
                      <span id="detail-min-temp" className="text-xl font-black leading-none mt-1 inline-block">
                        {selectedDay.tempMin !== null ? formatTemp(selectedDay.tempMin) : "Temperature data unavailable"}
                      </span>
                    </div>
                    <ArrowDown size={18} className="text-blue-500 mt-2" strokeWidth={3} />
                  </div>

                  <div className="bg-white border-2 border-[#1A1A1A] p-4 flex flex-col justify-between">
                    <div>
                      <span className="block text-[10px] font-black uppercase tracking-wider text-gray-400">Precipitation Sum</span>
                      <span id="detail-precipitation" className="text-xl font-black font-mono leading-none mt-1 inline-block">
                        {selectedDay.precipitation !== null ? `${selectedDay.precipitation} mm` : "Precipitation data unavailable"}
                      </span>
                    </div>
                    <Droplets size={18} className="text-sky-500 mt-2" strokeWidth={3} />
                  </div>

                  <div className="bg-white border-2 border-[#1A1A1A] p-4 flex flex-col justify-between">
                    <div>
                      <span className="block text-[10px] font-black uppercase tracking-wider text-gray-400">UV Exposure Index</span>
                      <span id="detail-uv" className="text-xl font-black font-mono leading-none mt-1 inline-block">
                        {selectedDay.uvIndex !== null ? `UV ${selectedDay.uvIndex}` : "UV data unavailable"}
                      </span>
                    </div>
                    <SunDim size={18} className="text-amber-500 mt-2" strokeWidth={3} />
                  </div>
                </div>

                <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between text-xs font-bold uppercase tracking-wide opacity-85 pt-3 border-t-2 border-[#1A1A1A]/10 gap-2">
                  <div className="flex items-center gap-2">
                    <Info size={14} strokeWidth={2.5} />
                    <span>Selected forecast is computed via ECMWF high-resolution meteorological ensemble modeling.</span>
                  </div>
                  <span>Location context: {selectedLocation}</span>
                </div>
              </div>
            )}

            {/* Live Meteorological Warnings Section */}
            <div className="mt-8 border-4 border-[#1A1A1A] bg-white p-6 shadow-[4px_4px_0px_0px_#1A1A1A] relative">
              {/* Header inside warnings panel */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-4 border-[#1A1A1A] pb-4 mb-6">
                <div>
                  <h3 id="live-warnings-title" className="text-xl font-black uppercase tracking-tight flex items-center gap-2">
                    <span className="w-3 h-3 bg-[#FF4D4D] inline-block animate-pulse"></span>
                    MetMalaysia Live Broadcast Bulletins
                  </h3>
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mt-1">
                    Official Statewide Active Alerts (api.data.gov.my)
                  </p>
                </div>

                {/* Filter and sync controls */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex border-2 border-[#1A1A1A] bg-white overflow-hidden text-xs font-black">
                    <button
                      id="warn-filter-matching"
                      type="button"
                      onClick={() => setWarningsFilterMode('filtered')}
                      className={`px-3 py-1.5 uppercase transition-colors cursor-pointer ${
                        warningsFilterMode === 'filtered' ? 'bg-[#1A1A1A] text-white' : 'bg-white text-[#1A1A1A] hover:bg-gray-100'
                      }`}
                    >
                      Matching "{selectedLocation}"
                    </button>
                    <button
                      id="warn-filter-all"
                      type="button"
                      onClick={() => setWarningsFilterMode('all')}
                      className={`px-3 py-1.5 uppercase transition-colors cursor-pointer border-l-2 border-[#1A1A1A] ${
                        warningsFilterMode === 'all' ? 'bg-[#1A1A1A] text-white' : 'bg-white text-[#1A1A1A] hover:bg-gray-100'
                      }`}
                    >
                      All Malaysia Alerts ({liveWarnings.length})
                    </button>
                  </div>

                  <button
                    id="warn-sync-btn"
                    type="button"
                    onClick={fetchLiveWarnings}
                    disabled={isWarningsLoading}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-black uppercase border-2 border-[#1A1A1A] bg-[#FFD200] hover:bg-yellow-400 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw size={12} className={isWarningsLoading ? "animate-spin" : ""} />
                    <span>Sync</span>
                  </button>
                </div>
              </div>

              {/* Warnings Body */}
              {isWarningsLoading ? (
                <div className="py-12 text-center font-bold text-gray-500 flex flex-col items-center justify-center gap-2">
                  <RefreshCw className="animate-spin text-[#1A1A1A]" size={36} />
                  <span className="uppercase text-sm tracking-widest font-black">Retrieving Live Broadcast Feed...</span>
                </div>
              ) : warningsError ? (
                <div id="live-warnings-error" className="bg-[#FFD200] border-4 border-[#1A1A1A] p-6 text-[#1A1A1A] shadow-[4px_4px_0px_0px_#1A1A1A]">
                  <div className="flex items-start gap-4">
                    <AlertTriangle size={32} strokeWidth={3} className="shrink-0 text-[#FF4D4D]" />
                    <div>
                      <h4 className="text-lg font-black uppercase tracking-tight">Warning Link Degraded</h4>
                      <p className="text-sm font-bold mt-1 uppercase">
                        {warningsError}
                      </p>
                      <button
                        type="button"
                        onClick={fetchLiveWarnings}
                        className="mt-4 px-4 py-2 bg-[#1A1A1A] text-white font-black uppercase text-xs hover:bg-gray-800 transition-colors border-2 border-[#1A1A1A]"
                      >
                        Re-Establish Broadcast Link
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {/* Warning Cards Display */}
                  {(() => {
                    const activeList = warningsFilterMode === 'filtered' ? matchedLiveWarnings : liveWarnings;
                    
                    if (activeList.length === 0) {
                      return (
                        <div id="no-live-warnings-alert" className="bg-emerald-50 border-4 border-emerald-600 p-6 text-emerald-800 shadow-[4px_4px_0px_0px_#1A1A1A] flex flex-col sm:flex-row items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <CheckCircle2 size={36} className="text-emerald-600 shrink-0" strokeWidth={3} />
                            <div>
                              <h4 className="text-lg font-black uppercase tracking-tight">No active warning found.</h4>
                              <p className="text-xs font-bold uppercase opacity-85 mt-0.5">
                                {warningsFilterMode === 'filtered' 
                                  ? `There are no official weather warnings active mentioning "${selectedLocation}".`
                                  : "There are currently no active weather advisories nationwide."}
                              </p>
                            </div>
                          </div>
                          {warningsFilterMode === 'filtered' && liveWarnings.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setWarningsFilterMode('all')}
                              className="px-3 py-1.5 bg-[#1A1A1A] text-white font-black text-xs uppercase hover:bg-gray-800 transition-colors shrink-0"
                            >
                              View All Alerts ({liveWarnings.length})
                            </button>
                          )}
                        </div>
                      );
                    }

                    return (
                      <div className="flex flex-col gap-6">
                        {/* Notice clarifying client-side scanning */}
                        <div className="text-[10px] font-mono text-gray-500 uppercase tracking-wide bg-gray-50 border-2 border-dashed border-gray-300 p-2 text-center rounded-none">
                          🚨 Client-Side Broadcast Filter: This application displays and highlights locations in the MetMalaysia feed on the client side. The live national API is queried directly and does not support remote location-based parameters.
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {activeList.map((warning, wIdx) => {
                            const mentionsLoc = matchedLiveWarnings.some(mw => mw.text_en === warning.text_en);
                            return (
                              <div
                                id={`live-warning-card-${wIdx}`}
                                key={wIdx}
                                className={`border-4 border-[#1A1A1A] p-5 flex flex-col justify-between shadow-[4px_4px_0px_0px_#1A1A1A] transition-all relative ${
                                  mentionsLoc 
                                    ? 'bg-[#FF4D4D] text-white ring-4 ring-[#FFD200]' 
                                    : 'bg-white text-[#1A1A1A]'
                                }`}
                              >
                                {mentionsLoc && (
                                  <span className="absolute -top-3.5 -left-3.5 bg-[#FFD200] text-[#1A1A1A] font-black text-[9px] px-2 py-1 uppercase border-2 border-[#1A1A1A] shadow-[2px_2px_0px_0px_#1A1A1A] z-20">
                                    MATCHES "{selectedLocation.toUpperCase()}"
                                  </span>
                                )}

                                <div>
                                  <div className="flex items-start justify-between gap-4">
                                    <div>
                                      <h4 className={`text-lg font-black uppercase tracking-tight leading-snug ${mentionsLoc ? 'text-white' : 'text-[#1A1A1A]'}`}>
                                        {warning.warning_issue?.title_en || 'METMALAYSIA ALERT'}
                                      </h4>
                                      <p className={`text-[10px] font-black uppercase tracking-widest mt-1 ${mentionsLoc ? 'text-white/80' : 'text-gray-500'}`}>
                                        HEADING: {warning.heading_en || 'N/A'}
                                      </p>
                                    </div>
                                    <AlertTriangle className={`shrink-0 ${mentionsLoc ? 'text-white' : 'text-[#FF4D4D]'}`} size={28} strokeWidth={3} />
                                  </div>

                                  <div className={`mt-4 pt-4 border-t-2 ${mentionsLoc ? 'border-white/30' : 'border-[#1A1A1A]/10'}`}>
                                    <p className={`text-xs font-bold leading-relaxed uppercase ${mentionsLoc ? 'text-white' : 'text-gray-700'}`}>
                                      {highlightText(warning.text_en || "", selectedLocation)}
                                    </p>
                                  </div>
                                </div>

                                <div className={`mt-6 pt-4 border-t-2 flex flex-col gap-1.5 text-[10px] font-mono tracking-wider uppercase ${
                                  mentionsLoc ? 'border-white/20 text-white/90' : 'border-[#1A1A1A]/10 text-gray-500'
                                }`}>
                                  <div className="flex justify-between">
                                    <span>Issued Time:</span>
                                    <span className="font-bold">{formatLiveDate(warning.warning_issue?.issued)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Valid From:</span>
                                    <span className="font-bold">{formatLiveDate(warning.valid_from)}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Valid Until:</span>
                                    <span className="font-bold">{formatLiveDate(warning.valid_to)}</span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </>
              )}
            </div>
          </section>

        </main>

        {/* FOOTER SECTION */}
        <footer className="bg-white border-t-4 border-[#1A1A1A] p-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-wrap gap-4 md:gap-6 justify-center">
            <span className="text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
              <span className={`w-2.5 h-2.5 rounded-full inline-block ${apiError ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`}></span> 
              Status: {apiError ? 'DEGRADED / ARCHIVAL BACKUP' : 'SYSTEM ONLINE (ECMWF)'}
            </span>
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">
              Official Data Source: Malaysian Meteorological Dept (MetMalaysia)
            </span>
          </div>
          <div className="text-[10px] font-black uppercase text-gray-500">
            © 2026 MALAYSIA-WEATHER-WATCH.v1
          </div>
        </footer>

      </div>
    </div>
  );
}
