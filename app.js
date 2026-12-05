
const form = document.getElementById("form");
const cityInput = document.getElementById("city");
const statusText = document.getElementById("status");
const searchBtn = document.getElementById("searchBtn");
const currentWeather = document.getElementById("currentWeather");
const forecast = document.getElementById("forecast");
const forecastTitle = document.getElementById("forecastTitle");

// Weather descriptions
const weatherCodes = {
    0: "Clear Sky ☀️",
    1: "Mainly Clear 🌤️",
    2: "Partly Cloudy ⛅",
    3: "Overcast ☁️",
    45: "Fog 🌫️",
    48: "Fog 🌫️",
    51: "Light Drizzle 🌦️",
    53: "Drizzle 🌦️",
    55: "Heavy Drizzle 🌧️",
    61: "Light Rain 🌧️",
    63: "Rain 🌧️",
    65: "Heavy Rain 🌧️",
    71: "Light Snow 🌨️",
    73: "Snow ❄️",
    75: "Heavy Snow ❄️",
    80: "Rain Showers 🌦️",
    81: "Rain Showers 🌧️",
    82: "Heavy Showers ⛈️",
    95: "Thunderstorm ⛈️",
    96: "Thunderstorm with Hail ⛈️",
    99: "Heavy Thunderstorm ⛈️"
};

function getWeatherDescription(code) {
    return weatherCodes[code] || "Weather conditions unavailable";
}

// Find city using geocoding API
async function findCity(name) {
    const url =
        "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" +
        encodeURIComponent(name);

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("The search service is not responding.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please try another city.");
    }

    const city = data.results[0];

    return {
        name: city.name,
        country: city.country,
        lat: city.latitude,
        lon: city.longitude
    };
}

// Fetch weather data
async function getWeather(lat, lon) {
    const url =
        "https://api.open-meteo.com/v1/forecast?latitude=" +
        lat +
        "&longitude=" +
        lon +
        "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m" +
        "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
        "&forecast_days=5&timezone=auto";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Could not load the weather forecast.");
    }

    return await response.json();
}

// Display current weather
function displayCurrentWeather(city, weather) {
    const current = weather.current;

    currentWeather.innerHTML = `
        <div class="weather-card">
            <h2>${city.name}, ${city.country}</h2>
            <p>${getWeatherDescription(current.weather_code)}</p>
            <div class="temperature">
                ${current.temperature_2m}°C
            </div>
            <p>Feels Like: ${current.apparent_temperature}°C</p>
            <p>Humidity: ${current.relative_humidity_2m}%</p>
            <p>Wind Speed: ${current.wind_speed_10m} km/h</p>
            <p>Updated: ${new Date(current.time).toLocaleString()}</p>
        </div>
    `;
}

// Display five-day forecast
function displayForecast(weather) {
    const daily = weather.daily;

    forecast.innerHTML = "";

    forecastTitle.textContent = "5-Day Weather Forecast";

    for (let i = 0; i < daily.time.length; i++) {
        const date = new Date(daily.time[i] + "T12:00:00");

        const card = document.createElement("div");
        card.className = "forecast-card";

        const heading = document.createElement("h3");
        heading.textContent = date.toLocaleDateString("en-IN", {
            weekday: "short",
            day: "numeric",
            month: "short"
        });

        const description = document.createElement("p");
        description.textContent =
            getWeatherDescription(daily.weather_code[i]);

        const maxTemp = document.createElement("p");
        maxTemp.textContent = "Max: " + daily.temperature_2m_max[i] + "°C";

        const minTemp = document.createElement("p");
        minTemp.textContent = "Min: " + daily.temperature_2m_min[i] + "°C";

        card.append(heading, description, maxTemp, minTemp);
        forecast.appendChild(card);
    }
}

// Search form
form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const cityName = cityInput.value.trim();

    if (!cityName) {
        statusText.textContent = "Please enter a city name.";
        return;
    }

    statusText.textContent = "Loading weather...";
    searchBtn.disabled = true;
    currentWeather.innerHTML = "";
    forecast.innerHTML = "";
    forecastTitle.textContent = "";

    try {
        const city = await findCity(cityName);
        const weather = await getWeather(city.lat, city.lon);

        displayCurrentWeather(city, weather);
        displayForecast(weather);

        statusText.textContent = "Weather loaded successfully!";

        localStorage.setItem("lastCity", city.name);

    } catch (error) {
        statusText.textContent =
            error instanceof TypeError
                ? "Network problem. Please check your internet connection."
                : error.message;

    } finally {
        searchBtn.disabled = false;
    }
});

// Load last searched city
window.addEventListener("DOMContentLoaded", function() {
    const lastCity = localStorage.getItem("lastCity");

    if (lastCity) {
        cityInput.value = lastCity;
        form.requestSubmit();
    }
});
  