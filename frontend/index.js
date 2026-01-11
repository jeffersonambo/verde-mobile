// Verde - Urban Climate Monitoring System
// Environmental Analysis Platform
// Using Open-Meteo Free Weather API

// DOM Elements
const input = document.getElementById('input');
const cityElement = document.querySelector('.city');
const countryElement = document.querySelector('.country');
const celsiusElement = document.querySelector('.celsius');
const fahrenElement = document.querySelector('.fahren');
const feelsLikeElement = document.querySelector('.feels-like');
const humidityElement = document.querySelector('.humidity');
const windElement = document.querySelector('.wind');
const descriptionElement = document.querySelector('.description');
const alertsList = document.getElementById('alertsList');
const lastUpdateElement = document.getElementById('lastUpdate');

// Initialize Chart
let tempChart = null;
const chartContext = document.getElementById('tempChart').getContext('2d');

// Historical data storage
let historicalData = {
    labels: [],
    temperatures: [],
    timestamps: []
};

// Philippine Cities Data with Coordinates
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
        { name: 'San Jose', region: 'Nueva Ecija', lat: 15.7800, lng: 120.9722 },
        { name: 'Palayan', region: 'Nueva Ecija', lat: 15.5394, lng: 121.0833 },
        { name: 'Gapan', region: 'Nueva Ecija', lat: 15.2994, lng: 120.9444 }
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
        { name: 'Caticlan', region: 'Aklan', lat: 11.9178, lng: 121.9519 },
        { name: 'Catbalogan', region: 'Samar', lat: 11.7753, lng: 124.8828 },
        { name: 'Borongan', region: 'Eastern Samar', lat: 11.6122, lng: 125.4311 },
        { name: 'Maasin', region: 'Southern Leyte', lat: 10.1333, lng: 124.8500 },
        { name: 'Tagbilaran', region: 'Bohol', lat: 9.6655, lng: 123.8546 },
        { name: 'Carcar', region: 'Cebu', lat: 10.1025, lng: 123.6408 },
        { name: 'Toledo', region: 'Cebu', lat: 10.3747, lng: 123.6375 },
        { name: 'San Carlos', region: 'Negros Occidental', lat: 10.4919, lng: 123.4156 }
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
        { name: 'Valencia', region: 'Bukidnon', lat: 7.9034, lng: 125.0925 },
        { name: 'Surigao', region: 'Surigao del Norte', lat: 9.7864, lng: 125.4928 },
        { name: 'Bislig', region: 'Surigao del Sur', lat: 8.1842, lng: 126.3189 },
        { name: 'Tagum', region: 'Davao del Norte', lat: 7.4478, lng: 125.8047 },
        { name: 'Panabo', region: 'Davao del Norte', lat: 7.3067, lng: 125.6833 },
        { name: 'Mati', region: 'Davao Oriental', lat: 6.9581, lng: 126.2167 },
        { name: 'Jolo', region: 'Sulu', lat: 5.9711, lng: 121.1022 },
        { name: 'Isabela', region: 'Basilan', lat: 6.7019, lng: 121.9753 }
    ]
};

// Current region for major cities
let currentMajorRegion = 'luzon';

// Current weather data for display
let currentWeatherData = null;

// Initialize featured cities
function initializeFeaturedCities() {
    populateMetroManilaCities();
    populateMajorCities(currentMajorRegion);
    setupTabListeners();
}

// Populate Metro Manila cities
function populateMetroManilaCities() {
    const container = document.getElementById('metroManilaCities');
    container.innerHTML = '';
    
    philippineCities.metroManila.forEach(city => {
        const cityCard = createCityCard(city);
        container.appendChild(cityCard);
    });
}

// Populate major cities based on selected region
function populateMajorCities(region) {
    const container = document.getElementById('majorCities');
    container.innerHTML = '';
    
    const cities = philippineCities[region];
    if (cities) {
        cities.forEach(city => {
            const cityCard = createCityCard(city);
            container.appendChild(cityCard);
        });
    }
}

// Create a city card element
function createCityCard(city) {
    const card = document.createElement('div');
    card.className = 'city-card';
    card.innerHTML = `
        <i class="fa-solid fa-location-dot"></i>
        <span class="city-name">${city.name}</span>
        <span class="city-region">${city.region}</span>
    `;
    
    card.addEventListener('click', () => {
        checkWeatherByCoords(city.lat, city.lng, city.name, 'PH', city.region);
        document.querySelector('.dashboard').scrollIntoView({ 
            behavior: 'smooth' 
        });
    });
    
    return card;
}

// Setup tab listeners for major cities regions
function setupTabListeners() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            tabButtons.forEach(tab => tab.classList.remove('active'));
            btn.classList.add('active');
            const region = btn.dataset.region;
            currentMajorRegion = region;
            populateMajorCities(region);
        });
    });
}

// Initialize with default city (Manila)
checkWeatherByCoords(14.5995, 120.9842, 'Manila');

// Search event listener
document.getElementById('search').addEventListener('click', () => {
    const searchValue = input.value.trim();
    if (searchValue) {
        geocodeAndFetchWeather(searchValue);
        input.value = '';
    }
});

// Enter key support
input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const searchValue = input.value.trim();
        if (searchValue) {
            geocodeAndFetchWeather(searchValue);
            input.value = '';
        }
    }
});

// Enter key support
input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const searchValue = input.value.trim();
        if (searchValue) {
            geocodeAndFetchWeather(searchValue);
            input.value = '';
        }
    }
});
// Geocode city name using Open-Meteo Geocoding API
async function geocodeAndFetchWeather(cityName) {
    try {
        updateLoadingState(true);
        
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`
        );
        
        if (!geoResponse.ok) {
            throw new Error('City not found');
        }
        
        const geoData = await geoResponse.json();
        
        if (!geoData.results || geoData.results.length === 0) {
            throw new Error('City not found');
        }
        
        const location = geoData.results[0];
        const lat = location.latitude;
        const lng = location.longitude;
        const country = location.country || '';
        const admin1 = location.admin1 || '';
        
        await checkWeatherByCoords(lat, lng, location.name, country, admin1);
        
    } catch (err) {
        console.error('Error fetching location:', err);
        updateDashboardError(err.message);
    } finally {
        updateLoadingState(false);
    }
}

// Fetch weather data using coordinates (Open-Meteo API)
async function checkWeatherByCoords(lat, lng, cityName = null, countryCode = null, admin1 = null) {
    try {
        updateLoadingState(true);
        
        const response = await fetch(
           `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,european_aqi,us_aqi,pm10,pm2_5&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum&timezone=auto&forecast_days=7`
        );

        if (!response.ok) {
            throw new Error('Weather data not available');
        }

        const data = await response.json();
        
        const weatherCode = data.current.weather_code;
        const weatherInfo = getWeatherInfoFromCode(weatherCode);
        
        const weatherData = {
            city: cityName || data.latitude.toFixed(2) + ', ' + data.longitude.toFixed(2),
            country: countryCode || 'PH',
            region: admin1 || '',
            temp: data.current.temperature_2m + 273.15,
            feelsLike: data.current.apparent_temperature + 273.15,
            humidity: data.current.relative_humidity_2m,
            pressure: data.current.surface_pressure || data.current.pressure_msl,
            wind: data.current.wind_speed_10m * 3.6,
            visibility: Math.max(2, 10 - (data.current.cloud_cover / 10)),
            description: weatherInfo.description,
            mainCondition: weatherInfo.main,
            icon: weatherInfo.icon,
            weatherCode: weatherCode,
            sunrise: new Date(data.daily.sunrise[0]).getTime() / 1000,
            sunset: new Date(data.daily.sunset[0]).getTime() / 1000
        };

        currentWeatherData = weatherData;

        const envData = generateEnvironmentalData(weatherData, data);

        updateDashboard(weatherData, envData);
        updateHistoricalData(weatherData.temp);
        updateChart();
        renderHourlyForecast(data);
        renderDailyForecast(data);
        checkAlerts(weatherData, envData);
        updateLastUpdateTime();

        console.log('Verde - Weather Data:', weatherData);
        console.log('Verde - Environmental Data:', envData);

    } catch (err) {
        console.error('Error fetching weather data:', err);
        updateDashboardError(err.message);
    } finally {
        updateLoadingState(false);
    }
}

// Convert WMO weather code to human-readable info
function getWeatherInfoFromCode(code) {
    const weatherCodes = {
        0: { main: 'Clear', description: 'Clear sky', icon: 'fa-sun' },
        1: { main: 'Clear', description: 'Mainly clear', icon: 'fa-sun' },
        2: { main: 'Clouds', description: 'Partly cloudy', icon: 'fa-cloud-sun' },
        3: { main: 'Clouds', description: 'Overcast', icon: 'fa-cloud' },
        45: { main: 'Fog', description: 'Fog', icon: 'fa-smog' },
        48: { main: 'Fog', description: 'Depositing rime fog', icon: 'fa-smog' },
        51: { main: 'Drizzle', description: 'Light drizzle', icon: 'fa-cloud-drizzle' },
        53: { main: 'Drizzle', description: 'Moderate drizzle', icon: 'fa-cloud-drizzle' },
        55: { main: 'Drizzle', description: 'Dense drizzle', icon: 'fa-cloud-drizzle' },
        56: { main: 'Drizzle', description: 'Light freezing drizzle', icon: 'fa-cloud-drizzle' },
        57: { main: 'Drizzle', description: 'Dense freezing drizzle', icon: 'fa-cloud-drizzle' },
        61: { main: 'Rain', description: 'Slight rain', icon: 'fa-cloud-rain' },
        63: { main: 'Rain', description: 'Moderate rain', icon: 'fa-cloud-rain' },
        65: { main: 'Rain', description: 'Heavy rain', icon: 'fa-cloud-showers-heavy' },
        66: { main: 'Rain', description: 'Light freezing rain', icon: 'fa-cloud-rain' },
        67: { main: 'Rain', description: 'Heavy freezing rain', icon: 'fa-cloud-showers-heavy' },
        71: { main: 'Snow', description: 'Slight snow', icon: 'fa-snowflake' },
        73: { main: 'Snow', description: 'Moderate snow', icon: 'fa-snowflake' },
        75: { main: 'Snow', description: 'Heavy snow', icon: 'fa-snowflake' },
        77: { main: 'Snow', description: 'Snow grains', icon: 'fa-snowflake' },
        80: { main: 'Rain', description: 'Slight rain showers', icon: 'fa-cloud-rain' },
        81: { main: 'Rain', description: 'Moderate rain showers', icon: 'fa-cloud-rain' },
        82: { main: 'Rain', description: 'Violent rain showers', icon: 'fa-cloud-showers-heavy' },
        85: { main: 'Snow', description: 'Slight snow showers', icon: 'fa-snowflake' },
        86: { main: 'Snow', description: 'Heavy snow showers', icon: 'fa-snowflake' },
        95: { main: 'Thunderstorm', description: 'Thunderstorm', icon: 'fa-cloud-bolt' },
        96: { main: 'Thunderstorm', description: 'Thunderstorm with slight hail', icon: 'fa-cloud-bolt' },
        99: { main: 'Thunderstorm', description: 'Thunderstorm with heavy hail', icon: 'fa-cloud-bolt' }
    };
    
    return weatherCodes[code] || { main: 'Unknown', description: 'Unknown', icon: 'fa-cloud' };
}

// Generate environmental sensor data
function generateEnvironmentalData(weatherData, apiData = null) {
    const baseTemp = weatherData.temp - 273.15;
    
    return {
        aqi: apiData?.current?.us_aqi || Math.floor(Math.random() * 150) + 20,
        co2: Math.floor(Math.random() * 200) + 380,
        uv: apiData?.daily?.uv_index_max?.[0] || Math.max(0, Math.min(11, Math.floor((baseTemp + 10) / 3))),
        pm25: apiData?.current?.pm2_5 || Math.floor(Math.random() * 50) + 5,
        pm10: apiData?.current?.pm10 || Math.floor(Math.random() * 80) + 10,
        ozone: Math.floor(Math.random() * 100) + 20,
        noise: Math.floor(Math.random() * 40) + 40,
        rainfall: apiData?.current?.rain || 0
    };
}

// Render hourly forecast
function renderHourlyForecast(apiData) {
    const container = document.getElementById('hourlyForecast');
    if (!apiData?.hourly) { 
        container.innerHTML = '<p style="color: var(--text-muted)">No hourly data</p>'; 
        return; 
    }
    
    const times = apiData.hourly.time;
    const temps = apiData.hourly.temperature_2m;
    const codes = apiData.hourly.weather_code;
    
    // Find current hour index
    const now = new Date();
    let startIndex = 0;
    for (let i = 0; i < times.length; i++) {
        const hourTime = new Date(times[i]);
        if (hourTime >= now) {
            startIndex = i;
            break;
        }
    }
    
    const items = [];
    const count = Math.min(24, times.length - startIndex);

    for (let i = 0; i < count; i++) {
        const index = startIndex + i;
        const hourTime = new Date(times[index]);
        const isNow = i === 0;
        const timeLabel = isNow ? 'Now' : hourTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const tempC = Math.round(temps[index]);
        const info = getWeatherInfoFromCode(codes[index]);
        items.push(`
            <div class="hour-item${isNow ? ' now' : ''}">
                <div class="hour-time">${timeLabel}</div>
                <div class="hour-icon"><i class="fa-solid ${info.icon}"></i></div>
                <div class="hour-temp">${tempC}°C</div>
            </div>
        `);
    }
    container.innerHTML = items.join('');
}

// Render daily forecast
function renderDailyForecast(apiData) {
    const container = document.getElementById('dailyForecast');
    if (!apiData?.daily) { 
        container.innerHTML = '<p style="color: var(--text-muted)">No daily data</p>'; 
        return; 
    }
    
    const dates = apiData.daily.time;
    const tMax = apiData.daily.temperature_2m_max;
    const tMin = apiData.daily.temperature_2m_min;
    const codes = apiData.daily.weather_code;
    
    // Find today's date index
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let startIndex = 0;
    
    for (let i = 0; i < dates.length; i++) {
        const forecastDate = new Date(dates[i]);
        forecastDate.setHours(0, 0, 0, 0);
        if (forecastDate >= today) {
            startIndex = i;
            break;
        }
    }
    
    const items = [];
    const count = Math.min(7, dates.length - startIndex);

    for (let i = 0; i < count; i++) {
        const index = startIndex + i;
        const forecastDate = new Date(dates[index]);
        const isToday = i === 0;
        const dayName = isToday ? 'Today' : forecastDate.toLocaleDateString([], { weekday: 'short' });
        const info = getWeatherInfoFromCode(codes[index]);
        items.push(`
            <div class="day-item${isToday ? ' today' : ''}">
                <div class="day-name">${dayName}</div>
                <div class="day-icon"><i class="fa-solid ${info.icon}"></i></div>
                <div class="day-temps">${Math.round(tMax[index])}° / ${Math.round(tMin[index])}°C</div>
            </div>
        `);
    }
    container.innerHTML = items.join('');
}

// Update dashboard with weather data
function updateDashboard(weatherData, envData) {
    cityElement.textContent = weatherData.city;
    countryElement.textContent = weatherData.country || 'PH';
    
    const celsius = Math.round(weatherData.temp - 273.15);
    const fahrenheit = Math.round((weatherData.temp - 273.15) * 9/5 + 32);
    const feelsLikeCelsius = Math.round(weatherData.feelsLike - 273.15);
    
    celsiusElement.textContent = `${celsius}°C`;
    fahrenElement.textContent = `${fahrenheit}°F`;
    feelsLikeElement.textContent = `Feels like ${feelsLikeCelsius}°C`;
    
    descriptionElement.textContent = weatherData.description;
    
    humidityElement.textContent = `${weatherData.humidity}%`;
    windElement.textContent = `${weatherData.wind.toFixed(1)} km/h`;
    
    document.querySelector('.aqi').textContent = envData.aqi;
    document.querySelector('.uv').textContent = envData.uv;
    document.querySelector('.pressure').textContent = `${weatherData.pressure} hPa`;
    document.querySelector('.co2-value').textContent = `${envData.co2} ppm`;
    document.querySelector('.visibility').textContent = `10.0 km`;
    
    const sunriseTime = new Date(weatherData.sunrise * 1000).toLocaleTimeString([], 
        { hour: '2-digit', minute: '2-digit' });
    const sunsetTime = new Date(weatherData.sunset * 1000).toLocaleTimeString([], 
        { hour: '2-digit', minute: '2-digit' });
    
    document.querySelector('.sunrise').textContent = sunriseTime;
    document.querySelector('.sunset').textContent = sunsetTime;
    
    updateAQIDisplay(envData.aqi);
    updateWeatherIcon(weatherData.icon);
}

// Update AQI display with color coding
function updateAQIDisplay(aqi) {
    const aqiStatus = document.querySelector('.aqi-status');
    const aqiLevel = document.querySelector('.aqi-level');
    
    let status = '';
    let color = '';
    let width = '0%';
    
    if (aqi <= 50) {
        status = 'Good - Air quality is satisfactory';
        color = '#22c55e';
        width = '20%';
    } else if (aqi <= 100) {
        status = 'Moderate - Acceptable';
        color = '#eab308';
        width = '40%';
    } else if (aqi <= 150) {
        status = 'Unhealthy for Sensitive Groups';
        color = '#f97316';
        width = '60%';
    } else if (aqi <= 200) {
        status = 'Unhealthy - Everyone may experience effects';
        color = '#ef4444';
        width = '80%';
    } else {
        status = 'Very Unhealthy - Health alert';
        color = '#dc2626';
        width = '100%';
    }
    
    aqiStatus.textContent = status;
    aqiStatus.style.color = color;
    aqiLevel.style.backgroundColor = color;
    aqiLevel.style.width = width;
}

// Update weather icon based on condition
function updateWeatherIcon(iconClass) {
    const iconElement = document.querySelector('.weather-icon i');
    iconElement.className = `fa-solid ${iconClass}`;
}

// Update historical data storage
function updateHistoricalData(temperature) {
    const now = new Date();
    const timeLabel = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const tempCelsius = Math.round(temperature - 273.15);
    
    historicalData.labels.push(timeLabel);
    historicalData.temperatures.push(tempCelsius);
    
    if (historicalData.labels.length > 24) {
        historicalData.labels.shift();
        historicalData.temperatures.shift();
    }
}

// Initialize and update chart
function initializeChart() {
    tempChart = new Chart(chartContext, {
        type: 'line',
        data: {
            labels: historicalData.labels,
            datasets: [{
                label: 'Temperature (°C)',
                data: historicalData.temperatures,
                borderColor: '#22c55e',
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: '#22c55e'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: {
                    display: true,
                    grid: { color: 'rgba(255, 255, 255, 0.1)' },
                    ticks: { color: '#9ca3af' }
                },
                y: {
                    display: true,
                    grid: { color: 'rgba(255, 255, 255, 0.1)' },
                    ticks: { color: '#9ca3af' }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        }
    });
}

// Update chart with new data
function updateChart() {
    if (tempChart) {
        tempChart.data.labels = historicalData.labels;
        tempChart.data.datasets[0].data = historicalData.temperatures;
        tempChart.update('none');
    }
}

// Check for environmental alerts
function checkAlerts(weatherData, envData) {
    const alerts = [];
    const tempCelsius = weatherData.temp - 273.15;
    
    if (tempCelsius > 33) {
        alerts.push({
            type: tempCelsius > 37 ? 'danger' : 'warning',
            icon: 'fa-temperature-high',
            message: `Heat Advisory: ${tempCelsius.toFixed(1)}°C - Stay hydrated and avoid outdoor activities`
        });
    }
    
    if (envData.rainfall > 5) {
        alerts.push({
            type: 'danger',
            icon: 'fa-cloud-showers-heavy',
            message: `Heavy Rainfall: ${envData.rainfall.toFixed(1)}mm - Flood risk in low-lying areas`
        });
    }
    
    const weatherCode = weatherData.weatherCode || 0;
    if (weatherCode >= 95) {
        alerts.push({
            type: 'danger',
            icon: 'fa-cloud-bolt',
            message: `Severe Weather Alert: ${weatherData.description} - Stay indoors`
        });
    }
    
    if (weatherData.wind > 60) {
        alerts.push({
            type: 'danger',
            icon: 'fa-hurricane',
            message: `Typhoon-force Winds: ${weatherData.wind.toFixed(0)} km/h - Seek shelter immediately`
        });
    } else if (weatherData.wind > 50) {
        alerts.push({
            type: 'warning',
            icon: 'fa-wind',
            message: `Strong Wind Warning: ${weatherData.wind.toFixed(1)} km/h`
        });
    }
    
    if (envData.aqi > 150) {
        alerts.push({
            type: 'danger',
            icon: 'fa-smog',
            message: `Unhealthy Air Quality: AQI ${envData.aqi} - Limit outdoor exposure`
        });
    } else if (envData.aqi > 100) {
        alerts.push({
            type: 'warning',
            icon: 'fa-smog',
            message: `Moderate Air Quality: AQI ${envData.aqi} - Sensitive groups should limit prolonged outdoor activities`
        });
    }
    
    if (envData.uv > 8) {
        alerts.push({
            type: 'warning',
            icon: 'fa-sun',
            message: `Very High UV: Index ${envData.uv} - Use SPF 50+ sunscreen and protective clothing`
        });
    }
    
    updateAlertsDisplay(alerts);
}

// Update alerts display
function updateAlertsDisplay(alerts) {
    if (alerts.length === 0) {
        alertsList.innerHTML = '<p class="no-alerts">No active alerts</p>';
        return;
    }
    
    alertsList.innerHTML = alerts.map(alert => `
        <div class="alert-item ${alert.type}">
            <i class="fa-solid ${alert.icon}"></i>
            <span>${alert.message}</span>
        </div>
    `).join('');
}

// Update last update timestamp
function updateLastUpdateTime() {
    const now = new Date();
    lastUpdateElement.textContent = now.toLocaleString();
}

// Update loading state
function updateLoadingState(loading) {
    const mainElement = document.querySelector('.main');
    if (loading) {
        mainElement.classList.add('loading');
    } else {
        mainElement.classList.remove('loading');
    }
}

// Update dashboard error state
function updateDashboardError(message) {
    cityElement.textContent = 'Not Found';
    countryElement.textContent = '';
    celsiusElement.textContent = '--°C';
    fahrenElement.textContent = '--°F';
    feelsLikeElement.textContent = 'Feels like --°C';
    descriptionElement.textContent = 'Unable to fetch data';
    
    document.querySelector('.aqi').textContent = '--';
    document.querySelector('.humidity').textContent = '--%';
    document.querySelector('.wind').textContent = '-- km/h';
    document.querySelector('.uv').textContent = '--';
    document.querySelector('.pressure').textContent = '-- hPa';
    document.querySelector('.co2-value').textContent = '-- ppm';
    document.querySelector('.visibility').textContent = '-- km';
    document.querySelector('.sunrise').textContent = '--:--';
    document.querySelector('.sunset').textContent = '--:--';
}

// Real-time data polling (every 30 seconds)
setInterval(() => {
    if (currentWeatherData && currentWeatherData.city !== 'Not Found') {
        geocodeAndFetchWeather(currentWeatherData.city);
    }
}, 30000);

// Initialize chart on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeChart();
    initializeFeaturedCities();
});

// Export functions for potential external use
window.Verde = {
    checkWeatherByCoords,
    generateEnvironmentalData,
    checkAlerts,
    updateDashboard
};

console.log('Verde - Urban Climate Monitoring System initialized');
console.log('API: Open-Meteo (Free, No API Key)');
console.log('Real-time polling: Enabled (30s interval)');