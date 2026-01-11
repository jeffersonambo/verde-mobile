import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

interface WeatherData {
  city: string;
  country: string;
  region: string;
  temp: number;
  feelsLike: number;
  humidity: number;
  wind: number;
  pressure: number;
  visibility: number;
  description: string;
  icon: any;
  weatherCode: number;
  sunrise: number;
  sunset: number;
}

interface EnvData {
  aqi: number;
  co2: number;
  uv: number;
  pm25: number;
  pm10: number;
  rainfall: number;
}

interface City {
  name: string;
  region: string;
  lat: number;
  lng: number;
}

interface HourlyForecast {
  time: string;
  temp: number;
  icon: any;
}

interface DailyForecast {
  day: string;
  maxTemp: number;
  minTemp: number;
  icon: any;
}

interface Alert {
  type: 'warning' | 'danger';
  icon: any;
  message: string;
}

const philippineCities = {
  metroManila: [
    { name: 'Quezon City', region: 'NCR', lat: 14.6760, lng: 121.0437 },
    { name: 'Makati', region: 'NCR', lat: 14.5794, lng: 121.0359 },
    { name: 'Manila', region: 'NCR', lat: 14.5995, lng: 120.9842 },
    { name: 'Taguig', region: 'NCR', lat: 14.4792, lng: 121.0509 },
    { name: 'Pasig', region: 'NCR', lat: 14.5764, lng: 121.0851 },
    { name: 'Mandaluyong', region: 'NCR', lat: 14.5794, lng: 121.0359 },
    { name: 'Caloocan', region: 'NCR', lat: 14.6635, lng: 120.9830 },
    { name: 'Valenzuela', region: 'NCR', lat: 14.6950, lng: 120.9833 },
    { name: 'Marikina', region: 'NCR', lat: 14.6500, lng: 121.1029 },
    { name: 'San Juan', region: 'NCR', lat: 14.6012, lng: 121.0366 }
  ],
  luzon: [
    { name: 'Baguio', region: 'CAR', lat: 16.4023, lng: 120.5940 },
    { name: 'Angeles City', region: 'Pampanga', lat: 15.1400, lng: 120.5921 },
    { name: 'Clark', region: 'Pampanga', lat: 15.1850, lng: 120.5350 },
    { name: 'Olongapo', region: 'Zambales', lat: 14.8350, lng: 120.2825 },
    { name: 'Batangas City', region: 'Batangas', lat: 13.7566, lng: 121.0584 },
    { name: 'Lipa', region: 'Batangas', lat: 13.9423, lng: 121.1620 },
    { name: 'Lucena', region: 'Quezon', lat: 13.9373, lng: 121.6170 },
    { name: 'Naga', region: 'Camarines Sur', lat: 13.6192, lng: 123.1946 },
    { name: 'Legazpi', region: 'Albay', lat: 13.1421, lng: 123.7336 },
    { name: 'Iriga', region: 'Camarines Sur', lat: 13.4181, lng: 122.4100 },
    { name: 'San Fernando', region: 'La Union', lat: 16.6156, lng: 120.3167 },
    { name: 'Vigan', region: 'Ilocos Sur', lat: 17.5648, lng: 120.3864 },
    { name: 'Laoag', region: 'Ilocos Norte', lat: 18.1980, lng: 120.5931 },
    { name: 'Tarlac City', region: 'Tarlac', lat: 15.4802, lng: 120.5971 },
    { name: 'Cabanatuan', region: 'Nueva Ecija', lat: 15.4833, lng: 120.9742 },
    { name: 'San Jose', region: 'Nueva Ecija', lat: 15.7800, lng: 120.9722 }
  ],
  visayas: [
    { name: 'Cebu City', region: 'Cebu', lat: 10.3157, lng: 123.8854 },
    { name: 'Lapu-Lapu', region: 'Cebu', lat: 10.2429, lng: 123.9846 },
    { name: 'Mandaue', region: 'Cebu', lat: 10.3236, lng: 123.9425 },
    { name: 'Iloilo City', region: 'Iloilo', lat: 10.7202, lng: 122.5621 },
    { name: 'Bacolod', region: 'Negros Occidental', lat: 10.6402, lng: 122.9689 },
    { name: 'Tacloban', region: 'Leyte', lat: 11.2443, lng: 125.0038 },
    { name: 'Ormoc', region: 'Leyte', lat: 11.0060, lng: 124.6067 },
    { name: 'Dumaguete', region: 'Negros Oriental', lat: 9.3066, lng: 123.3016 },
    { name: 'Roxas', region: 'Capiz', lat: 11.5853, lng: 122.7500 },
    { name: 'Kalibo', region: 'Aklan', lat: 11.7081, lng: 122.3643 },
    { name: 'Catbalogan', region: 'Samar', lat: 11.7753, lng: 124.8828 },
    { name: 'Tagbilaran', region: 'Bohol', lat: 9.6655, lng: 123.8546 }
  ],
  mindanao: [
    { name: 'Davao City', region: 'Davao del Sur', lat: 7.0731, lng: 125.6128 },
    { name: 'Digos', region: 'Davao del Sur', lat: 6.7434, lng: 125.3550 },
    { name: 'Cagayan de Oro', region: 'Misamis Oriental', lat: 8.4542, lng: 124.6318 },
    { name: 'Iligan', region: 'Lanao del Norte', lat: 8.2289, lng: 124.2411 },
    { name: 'Zamboanga City', region: 'Zamboanga del Sur', lat: 6.9214, lng: 122.0790 },
    { name: 'General Santos', region: 'South Cotabato', lat: 6.1161, lng: 125.1717 },
    { name: 'Koronadal', region: 'South Cotabato', lat: 6.5033, lng: 124.8461 },
    { name: 'Cotabato City', region: 'Maguindanao', lat: 7.2167, lng: 124.2500 },
    { name: 'Kidapawan', region: 'North Cotabato', lat: 7.0083, lng: 125.1128 },
    { name: 'Malaybalay', region: 'Bukidnon', lat: 8.1313, lng: 125.1336 },
    { name: 'Surigao', region: 'Surigao del Norte', lat: 9.7864, lng: 125.4928 },
    { name: 'Tagum', region: 'Davao del Norte', lat: 7.4478, lng: 125.8047 }
  ]
};

export default function HomeScreen() {
  const [searchInput, setSearchInput] = useState('');
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [envData, setEnvData] = useState<EnvData | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hourlyForecast, setHourlyForecast] = useState<HourlyForecast[]>([]);
  const [dailyForecast, setDailyForecast] = useState<DailyForecast[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [selectedRegion, setSelectedRegion] = useState<keyof typeof philippineCities>('luzon');
  const [lastUpdate, setLastUpdate] = useState('');

  useEffect(() => {
    fetchWeatherByCoords(14.5995, 120.9842, 'Manila', 'PH', 'NCR');
  }, []);

  const getWeatherInfoFromCode = (code: number) => {
    const weatherCodes: { [key: number]: { main: string; description: string; icon: any } } = {
      0: { main: 'Clear', description: 'Clear sky', icon: 'sunny' },
      1: { main: 'Clear', description: 'Mainly clear', icon: 'sunny' },
      2: { main: 'Clouds', description: 'Partly cloudy', icon: 'partly-sunny' },
      3: { main: 'Clouds', description: 'Overcast', icon: 'cloudy' },
      45: { main: 'Fog', description: 'Fog', icon: 'cloudy' },
      48: { main: 'Fog', description: 'Depositing rime fog', icon: 'cloudy' },
      51: { main: 'Drizzle', description: 'Light drizzle', icon: 'rainy' },
      53: { main: 'Drizzle', description: 'Moderate drizzle', icon: 'rainy' },
      55: { main: 'Drizzle', description: 'Dense drizzle', icon: 'rainy' },
      56: { main: 'Drizzle', description: 'Light freezing drizzle', icon: 'rainy' },
      57: { main: 'Drizzle', description: 'Dense freezing drizzle', icon: 'rainy' },
      61: { main: 'Rain', description: 'Slight rain', icon: 'rainy' },
      63: { main: 'Rain', description: 'Moderate rain', icon: 'rainy' },
      65: { main: 'Rain', description: 'Heavy rain', icon: 'rainy' },
      66: { main: 'Rain', description: 'Light freezing rain', icon: 'rainy' },
      67: { main: 'Rain', description: 'Heavy freezing rain', icon: 'rainy' },
      71: { main: 'Snow', description: 'Slight snow', icon: 'snow' },
      73: { main: 'Snow', description: 'Moderate snow', icon: 'snow' },
      75: { main: 'Snow', description: 'Heavy snow', icon: 'snow' },
      77: { main: 'Snow', description: 'Snow grains', icon: 'snow' },
      80: { main: 'Rain', description: 'Slight rain showers', icon: 'rainy' },
      81: { main: 'Rain', description: 'Moderate rain showers', icon: 'rainy' },
      82: { main: 'Rain', description: 'Violent rain showers', icon: 'thunderstorm' },
      85: { main: 'Snow', description: 'Slight snow showers', icon: 'snow' },
      86: { main: 'Snow', description: 'Heavy snow showers', icon: 'snow' },
      95: { main: 'Thunderstorm', description: 'Thunderstorm', icon: 'thunderstorm' },
      96: { main: 'Thunderstorm', description: 'Thunderstorm with slight hail', icon: 'thunderstorm' },
      99: { main: 'Thunderstorm', description: 'Thunderstorm with heavy hail', icon: 'thunderstorm' }
    };
    return weatherCodes[code] || { main: 'Unknown', description: 'Unknown', icon: 'cloudy' };
  };

  const generateEnvironmentalData = (weather: any, apiData: any): EnvData => {
    const baseTemp = weather.temp;
    return {
      aqi: apiData?.current?.us_aqi || Math.floor(Math.random() * 150) + 20,
      co2: Math.floor(Math.random() * 200) + 380,
      uv: apiData?.daily?.uv_index_max?.[0] || Math.max(0, Math.min(11, Math.floor((baseTemp + 10) / 3))),
      pm25: apiData?.current?.pm2_5 || Math.floor(Math.random() * 50) + 5,
      pm10: apiData?.current?.pm10 || Math.floor(Math.random() * 80) + 10,
      rainfall: apiData?.current?.rain || 0
    };
  };

  const checkAlerts = (weather: WeatherData, env: EnvData) => {
    const newAlerts: Alert[] = [];
    const tempCelsius = weather.temp;

    if (tempCelsius > 33) {
      newAlerts.push({
        type: tempCelsius > 37 ? 'danger' : 'warning',
        icon: 'thermometer',
        message: `Heat Advisory: ${tempCelsius.toFixed(1)}°C - Stay hydrated and avoid outdoor activities`
      });
    }

    if (env.rainfall > 5) {
      newAlerts.push({
        type: 'danger',
        icon: 'rainy',
        message: `Heavy Rainfall: ${env.rainfall.toFixed(1)}mm - Flood risk in low-lying areas`
      });
    }

    if (weather.weatherCode >= 95) {
      newAlerts.push({
        type: 'danger',
        icon: 'thunderstorm',
        message: `Severe Weather Alert: ${weather.description} - Stay indoors`
      });
    }

    if (weather.wind > 60) {
      newAlerts.push({
        type: 'danger',
        icon: 'alert-circle',
        message: `Typhoon-force Winds: ${weather.wind.toFixed(0)} km/h - Seek shelter immediately`
      });
    } else if (weather.wind > 50) {
      newAlerts.push({
        type: 'warning',
        icon: 'alert',
        message: `Strong Wind Warning: ${weather.wind.toFixed(1)} km/h`
      });
    }

    if (env.aqi > 150) {
      newAlerts.push({
        type: 'danger',
        icon: 'cloudy',
        message: `Unhealthy Air Quality: AQI ${env.aqi} - Limit outdoor exposure`
      });
    } else if (env.aqi > 100) {
      newAlerts.push({
        type: 'warning',
        icon: 'cloudy',
        message: `Moderate Air Quality: AQI ${env.aqi} - Sensitive groups should limit prolonged outdoor activities`
      });
    }

    if (env.uv > 8) {
      newAlerts.push({
        type: 'warning',
        icon: 'sunny',
        message: `Very High UV: Index ${env.uv} - Use SPF 50+ sunscreen and protective clothing`
      });
    }

    setAlerts(newAlerts);
  };

  const fetchWeatherByCoords = async (lat: number, lng: number, cityName: string, country: string = 'PH', region: string = '') => {
    try {
      setLoading(true);
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,us_aqi,pm10,pm2_5&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&timezone=auto&forecast_days=7`
      );

      const data = await response.json();
      const weatherCode = data.current.weather_code;
      const weatherInfo = getWeatherInfoFromCode(weatherCode);

      const weather: WeatherData = {
        city: cityName,
        country: country,
        region: region,
        temp: data.current.temperature_2m,
        feelsLike: data.current.apparent_temperature,
        humidity: data.current.relative_humidity_2m,
        wind: data.current.wind_speed_10m * 3.6,
        pressure: data.current.surface_pressure || data.current.pressure_msl,
        visibility: Math.max(2, 10 - (data.current.cloud_cover / 10)),
        description: weatherInfo.description,
        icon: weatherInfo.icon,
        weatherCode: weatherCode,
        sunrise: new Date(data.daily.sunrise[0]).getTime() / 1000,
        sunset: new Date(data.daily.sunset[0]).getTime() / 1000
      };

      const env = generateEnvironmentalData(weather, data);

      setWeatherData(weather);
      setEnvData(env);
      processHourlyForecast(data);
      processDailyForecast(data);
      checkAlerts(weather, env);
      setLastUpdate(new Date().toLocaleString());
    } catch (error) {
      console.error('Error fetching weather:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const searchCity = async () => {
    if (!searchInput.trim()) return;

    try {
      setLoading(true);
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchInput)}&count=1&language=en&format=json`
      );
      const geoData = await geoResponse.json();

      if (geoData.results?.[0]) {
        const loc = geoData.results[0];
        await fetchWeatherByCoords(
          loc.latitude,
          loc.longitude,
          loc.name,
          loc.country || 'Unknown',
          loc.admin1 || ''
        );
        setSearchInput('');
      }
    } catch (error) {
      console.error('Error searching city:', error);
      setLoading(false);
    }
  };

  const processHourlyForecast = (data: any) => {
    const times = data.hourly.time;
    const temps = data.hourly.temperature_2m;
    const codes = data.hourly.weather_code;

    const now = new Date();
    let startIndex = 0;
    for (let i = 0; i < times.length; i++) {
      if (new Date(times[i]) >= now) {
        startIndex = i;
        break;
      }
    }

    const forecast: HourlyForecast[] = [];
    for (let i = 0; i < Math.min(24, times.length - startIndex); i++) {
      const index = startIndex + i;
      const hourTime = new Date(times[index]);
      forecast.push({
        time: i === 0 ? 'Now' : hourTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        temp: Math.round(temps[index]),
        icon: getWeatherInfoFromCode(codes[index]).icon
      });
    }
    setHourlyForecast(forecast);
  };

  const processDailyForecast = (data: any) => {
    const dates = data.daily.time;
    const tMax = data.daily.temperature_2m_max;
    const tMin = data.daily.temperature_2m_min;
    const codes = data.daily.weather_code;

    const forecast: DailyForecast[] = [];
    for (let i = 0; i < Math.min(7, dates.length); i++) {
      const forecastDate = new Date(dates[i]);
      forecast.push({
        day: i === 0 ? 'Today' : forecastDate.toLocaleDateString([], { weekday: 'short' }),
        maxTemp: Math.round(tMax[i]),
        minTemp: Math.round(tMin[i]),
        icon: getWeatherInfoFromCode(codes[i]).icon
      });
    }
    setDailyForecast(forecast);
  };

  const getAQIStatus = (aqi: number) => {
    if (aqi <= 50) return { status: 'Good - Air quality is satisfactory', color: '#22c55e', width: 20 };
    if (aqi <= 100) return { status: 'Moderate - Acceptable', color: '#eab308', width: 40 };
    if (aqi <= 150) return { status: 'Unhealthy for Sensitive Groups', color: '#f97316', width: 60 };
    if (aqi <= 200) return { status: 'Unhealthy - Everyone may experience effects', color: '#ef4444', width: 80 };
    return { status: 'Very Unhealthy - Health alert', color: '#dc2626', width: 100 };
  };

  const onRefresh = () => {
    setRefreshing(true);
    if (weatherData) {
      fetchWeatherByCoords(14.5995, 120.9842, weatherData.city, weatherData.country, weatherData.region);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
      
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh} 
            tintColor="#22c55e"
            colors={['#22c55e']}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Ionicons name="leaf" size={36} color="#22c55e" />
            <Text style={styles.logoText}>VERDE</Text>
          </View>
          <Text style={styles.tagline}>Urban Climate Monitoring System</Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search City"
              placeholderTextColor="#64748b"
              value={searchInput}
              onChangeText={setSearchInput}
              onSubmitEditing={searchCity}
            />
            <TouchableOpacity style={styles.searchButton} onPress={searchCity}>
              <Ionicons name="search" size={20} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Featured Cities */}
        <View style={styles.featuredCities}>
          <View style={styles.sectionHeader}>
            <Ionicons name="business" size={20} color="#22c55e" />
            <Text style={styles.sectionTitle}>URBAN Philippines</Text>
          </View>

          {/* Metro Manila */}
          <View style={styles.cityCategory}>
            <View style={styles.categoryHeader}>
              <Ionicons name="business" size={16} color="#22c55e" />
              <Text style={styles.categoryTitle}>METRO MANILA</Text>
            </View>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.cityScrollContainer}
            >
              <View style={styles.cityGrid}>
                {philippineCities.metroManila.map((city) => (
                  <TouchableOpacity
                    key={city.name}
                    style={styles.cityCard}
                    onPress={() => fetchWeatherByCoords(city.lat, city.lng, city.name, 'PH', city.region)}
                  >
                    <Ionicons name="location" size={18} color="#22c55e" />
                    <Text style={styles.cityName}>{city.name}</Text>
                    <Text style={styles.cityRegion}>{city.region}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Major Urban Areas */}
          <View style={styles.cityCategory}>
            <View style={styles.categoryHeader}>
              <Ionicons name="map" size={16} color="#22c55e" />
              <Text style={styles.categoryTitle}>MAJOR URBAN AREAS</Text>
            </View>
            <View style={styles.tabs}>
              {(['luzon', 'visayas', 'mindanao'] as const).map((region) => (
                <TouchableOpacity
                  key={region}
                  style={[styles.tab, selectedRegion === region && styles.tabActive]}
                  onPress={() => setSelectedRegion(region)}
                >
                  <Text style={[styles.tabText, selectedRegion === region && styles.tabTextActive]}>
                    {region.charAt(0).toUpperCase() + region.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.cityScrollContainer}
            >
              <View style={styles.cityGrid}>
                {philippineCities[selectedRegion].map((city) => (
                  <TouchableOpacity
                    key={city.name}
                    style={styles.cityCard}
                    onPress={() => fetchWeatherByCoords(city.lat, city.lng, city.name, 'PH', city.region)}
                  >
                    <Ionicons name="location" size={18} color="#22c55e" />
                    <Text style={styles.cityName}>{city.name}</Text>
                    <Text style={styles.cityRegion}>{city.region}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>

        {loading && !weatherData ? (
          <ActivityIndicator size="large" color="#22c55e" style={styles.loader} />
        ) : weatherData && envData ? (
          <>
            {/* Primary Weather Card */}
            <View style={styles.primaryCard}>
              <View style={styles.topBorder} />
              <View style={styles.cityContainer}>
                <Text style={styles.city}>{weatherData.city}</Text>
                <Text style={styles.country}>{weatherData.country}</Text>
              </View>
              <View style={styles.tempContainer}>
                <Text style={styles.celsius}>{Math.round(weatherData.temp)}°C</Text>
                <Text style={styles.fahrenheit}>
                  {Math.round(weatherData.temp * 9/5 + 32)}°F
                </Text>
                <Text style={styles.feelsLike}>
                  Feels like {Math.round(weatherData.feelsLike)}°C
                </Text>
              </View>
              <View style={styles.weatherIconContainer}>
                <Ionicons name={weatherData.icon} size={64} color="#22c55e" />
              </View>
              <Text style={styles.description}>{weatherData.description}</Text>
            </View>

            {/* Metrics Grid */}
            <View style={styles.metricsGrid}>
              {/* Air Quality */}
              <View style={styles.metricCard}>
                <View style={styles.metricHeader}>
                  <Ionicons name="cloudy" size={20} color="#22c55e" />
                  <Text style={styles.metricLabel}>AIR QUALITY INDEX</Text>
                </View>
                <Text style={styles.metricValueLarge}>{envData.aqi}</Text>
                <Text style={styles.metricSubtext}>AQI</Text>
                <View style={styles.aqiBar}>
                  <View style={[
                    styles.aqiLevel,
                    { 
                      width: `${getAQIStatus(envData.aqi).width}%`, 
                      backgroundColor: getAQIStatus(envData.aqi).color 
                    }
                  ]} />
                </View>
                <Text style={[styles.aqiStatus, { color: getAQIStatus(envData.aqi).color }]}>
                  {getAQIStatus(envData.aqi).status}
                </Text>
              </View>

              {/* Humidity */}
              <View style={styles.metricCard}>
                <View style={styles.metricHeader}>
                  <Ionicons name="water" size={20} color="#22c55e" />
                  <Text style={styles.metricLabel}>HUMIDITY</Text>
                </View>
                <Text style={styles.metricValue}>{weatherData.humidity}%</Text>
                <Text style={styles.metricSubtext}>Relative Humidity</Text>
              </View>

              {/* Wind Speed */}
              <View style={styles.metricCard}>
                <View style={styles.metricHeader}>
                  <Ionicons name="speedometer" size={20} color="#22c55e" />
                  <Text style={styles.metricLabel}>WIND SPEED</Text>
                </View>
                <Text style={styles.metricValue}>{weatherData.wind.toFixed(1)}</Text>
                <Text style={styles.metricSubtext}>km/h</Text>
              </View>

              {/* UV Index */}
              <View style={styles.metricCard}>
                <View style={styles.metricHeader}>
                  <Ionicons name="sunny" size={20} color="#22c55e" />
                  <Text style={styles.metricLabel}>UV INDEX</Text>
                </View>
                <Text style={styles.metricValue}>{envData.uv}</Text>
                <Text style={styles.metricSubtext}>UV Radiation</Text>
              </View>

              {/* Pressure */}
              <View style={styles.metricCard}>
                <View style={styles.metricHeader}>
                  <Ionicons name="speedometer-outline" size={20} color="#22c55e" />
                  <Text style={styles.metricLabel}>PRESSURE</Text>
                </View>
                <Text style={styles.metricValue}>{weatherData.pressure}</Text>
                <Text style={styles.metricSubtext}>hPa</Text>
              </View>

              {/* CO2 */}
              <View style={[styles.metricCard, styles.co2Card]}>
                <View style={styles.metricHeader}>
                  <Ionicons name="cloud" size={20} color="#eab308" />
                  <Text style={styles.metricLabel}>CO2 LEVEL</Text>
                </View>
                <Text style={[styles.metricValue, styles.co2Value]}>{envData.co2}</Text>
                <Text style={styles.metricSubtext}>ppm</Text>
              </View>

              {/* Visibility */}
              <View style={styles.metricCard}>
                <View style={styles.metricHeader}>
                  <Ionicons name="eye" size={20} color="#22c55e" />
                  <Text style={styles.metricLabel}>VISIBILITY</Text>
                </View>
                <Text style={styles.metricValue}>{weatherData.visibility.toFixed(1)}</Text>
                <Text style={styles.metricSubtext}>km</Text>
              </View>

              {/* Sun Cycle */}
              <View style={styles.metricCard}>
                <View style={styles.metricHeader}>
                  <Ionicons name="sunny-outline" size={20} color="#22c55e" />
                  <Text style={styles.metricLabel}>SUN CYCLE</Text>
                </View>
                <View style={styles.sunTimes}>
                  <View style={styles.sunTime}>
                    <Ionicons name="arrow-up" size={20} color="#eab308" />
                    <Text style={styles.sunValue}>
                      {new Date(weatherData.sunrise * 1000).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </Text>
                    <Text style={styles.sunLabel}>SUNRISE</Text>
                  </View>
                  <View style={styles.sunTime}>
                    <Ionicons name="arrow-down" size={20} color="#eab308" />
                    <Text style={styles.sunValue}>
                      {new Date(weatherData.sunset * 1000).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </Text>
                    <Text style={styles.sunLabel}>SUNSET</Text>
                  </View>
                </View>
              </View>

              {/* Hourly Forecast */}
              <View style={[styles.metricCard, styles.forecastCard]}>
                <View style={styles.metricHeader}>
                  <Ionicons name="time" size={20} color="#22c55e" />
                  <Text style={styles.metricLabel}>HOURLY FORECAST</Text>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.forecastScroll}>
                  {hourlyForecast.map((hour, index) => (
                    <View key={index} style={styles.hourCard}>
                      <Text style={styles.hourTime}>{hour.time}</Text>
                      <Ionicons name={hour.icon} size={28} color="#22c55e" />
                      <Text style={styles.hourTemp}>{hour.temp}°C</Text>
                    </View>
                  ))}
                </ScrollView>
              </View>

              {/* Daily Forecast */}
              <View style={[styles.metricCard, styles.forecastCard]}>
                <View style={styles.metricHeader}>
                  <Ionicons name="calendar" size={20} color="#22c55e" />
                  <Text style={styles.metricLabel}>7-DAY FORECAST</Text>
                </View>
                <View style={styles.dailyForecastContainer}>
                  {dailyForecast.map((day, index) => (
                    <View key={index} style={styles.dayCard}>
                      <Text style={styles.dayName}>{day.day}</Text>
                      <Ionicons name={day.icon} size={24} color="#22c55e" />
                      <Text style={styles.dayTemp}>
                        {day.maxTemp}° / {day.minTemp}°C
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>

            {/* Alerts Panel */}
            <View style={styles.alertsPanel}>
              <View style={styles.alertsHeader}>
                <Ionicons name="notifications" size={20} color="#eab308" />
                <Text style={styles.alertsTitle}>Environmental Alerts</Text>
              </View>
              {alerts.length === 0 ? (
                <Text style={styles.noAlerts}>No active alerts</Text>
              ) : (
                alerts.map((alert, index) => (
                  <View 
                    key={index} 
                    style={[
                      styles.alertItem,
                      alert.type === 'warning' ? styles.alertWarning : styles.alertDanger
                    ]}
                  >
                    <Ionicons 
                      name={alert.icon} 
                      size={20} 
                      color={alert.type === 'warning' ? '#eab308' : '#ef4444'} 
                    />
                    <Text style={styles.alertMessage}>{alert.message}</Text>
                  </View>
                ))
              )}
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Verde Urban Climate Monitoring System</Text>
              <Text style={styles.lastUpdate}>
                Last updated: <Text style={styles.lastUpdateTime}>{lastUpdate}</Text>
              </Text>
            </View>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(34, 197, 94, 0.2)',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  logoText: {
    fontSize: 48,
    fontWeight: '800',
    color: '#22c55e',
    letterSpacing: 4,
  },
  tagline: {
    color: '#94a3b8',
    fontSize: 14,
  },
  searchContainer: {
    padding: 20,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(34, 197, 94, 0.2)',
    paddingLeft: 20,
    paddingRight: 8,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    color: '#f8fafc',
    fontSize: 16,
    paddingVertical: 8,
    textAlign: 'center',
    fontWeight: '500',
  },
  searchButton: {
    backgroundColor: '#22c55e',
    borderRadius: 12,
    padding: 12,
    width: 45,
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featuredCities: {
    padding: 20,
    paddingTop: 0,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(34, 197, 94, 0.2)',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 25,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(34, 197, 94, 0.2)',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#f8fafc',
  },
  cityCategory: {
    marginBottom: 25,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 15,
  },
  categoryTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94a3b8',
    letterSpacing: 1,
  },
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 15,
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.2)',
  },
  tabActive: {
    backgroundColor: '#22c55e',
    borderColor: 'transparent',
  },
  tabText: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '500',
  },
  tabTextActive: {
    color: 'white',
  },
  cityGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  cityScrollContainer: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  cityCard: {
    width: 110,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.2)',
    padding: 15,
    alignItems: 'center',
  },
  cityName: {
    color: '#f8fafc',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  cityRegion: {
    color: '#64748b',
    fontSize: 10,
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  loader: {
    marginTop: 50,
  },
  primaryCard: {
    margin: 20,
    backgroundColor: 'rgba(34, 197, 94, 0.15)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.2)',
    padding: 30,
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  topBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: '#22c55e',
  },
  cityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 15,
    marginTop: 5,
  },
  city: {
    fontSize: 32,
    fontWeight: '700',
    color: '#f8fafc',
  },
  country: {
    fontSize: 14,
    fontWeight: '500',
    color: '#22c55e',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  tempContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  celsius: {
    fontSize: 72,
    fontWeight: '800',
    color: '#22c55e',
    lineHeight: 80,
  },
  fahrenheit: {
    fontSize: 20,
    fontWeight: '500',
    color: '#94a3b8',
    marginTop: 5,
  },
  feelsLike: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 8,
  },
  weatherIconContainer: {
    marginVertical: 20,
  },
  description: {
    fontSize: 18,
    fontWeight: '500',
    color: '#94a3b8',
    textTransform: 'capitalize',
  },
  metricsGrid: {
    paddingHorizontal: 20,
    gap: 15,
  },
  metricCard: {
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.2)',
    padding: 20,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  metricLabel: {
    fontSize: 11,
    color: '#94a3b8',
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  metricValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#f8fafc',
    marginBottom: 4,
  },
  metricValueLarge: {
    fontSize: 40,
    fontWeight: '700',
    color: '#f8fafc',
    marginBottom: 4,
  },
  metricSubtext: {
    fontSize: 12,
    color: '#64748b',
  },
  aqiBar: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    marginVertical: 12,
    overflow: 'hidden',
  },
  aqiLevel: {
    height: '100%',
    borderRadius: 4,
  },
  aqiStatus: {
    fontSize: 13,
    fontWeight: '500',
  },
  co2Card: {
    borderColor: 'rgba(234, 179, 8, 0.3)',
  },
  co2Value: {
    color: '#eab308',
  },
  sunTimes: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
  sunTime: {
    alignItems: 'center',
    gap: 5,
  },
  sunValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#f8fafc',
  },
  sunLabel: {
    fontSize: 10,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  forecastCard: {
    width: width - 40,
  },
  forecastScroll: {
    marginTop: 10,
    marginHorizontal: -10,
  },
  hourCard: {
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.2)',
    padding: 15,
    marginHorizontal: 5,
    minWidth: 80,
    alignItems: 'center',
  },
  hourTime: {
    fontSize: 13,
    color: '#94a3b8',
    marginBottom: 8,
    fontWeight: '600',
  },
  hourTemp: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f8fafc',
    marginTop: 8,
  },
  dailyForecastContainer: {
    marginTop: 10,
  },
  dayCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.2)',
    padding: 15,
    marginBottom: 8,
  },
  dayName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#94a3b8',
    width: 70,
  },
  dayTemp: {
    fontSize: 15,
    fontWeight: '600',
    color: '#f8fafc',
  },
  alertsPanel: {
    margin: 20,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.2)',
    padding: 25,
  },
  alertsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  alertsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#f8fafc',
  },
  noAlerts: {
    textAlign: 'center',
    color: '#64748b',
    padding: 20,
    fontStyle: 'italic',
  },
  alertItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },
  alertWarning: {
    backgroundColor: 'rgba(234, 179, 8, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(234, 179, 8, 0.3)',
  },
  alertDanger: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  alertMessage: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#f8fafc',
  },
  footer: {
    padding: 25,
    borderTopWidth: 1,
    borderTopColor: 'rgba(34, 197, 94, 0.2)',
    alignItems: 'center',
    gap: 8,
  },
  footerText: {
    color: '#64748b',
    fontSize: 13,
  },
  lastUpdate: {
    color: '#64748b',
    fontSize: 12,
  },
  lastUpdateTime: {
    color: '#22c55e',
    fontWeight: '500',
  },
});