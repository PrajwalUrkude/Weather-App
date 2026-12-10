import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [city, setCity] = useState("Nagpur");
  const [search, setSearch] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

  const [forecast, setForecast] = useState([]);

  const getWeather = async (cityName) => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cityName)}&appid=${API_KEY}&units=metric`,
      );

      if (!response.ok) {
        throw new Error("City not found!");
      }

      const data = await response.json();

      setWeather(data);
      setCity(data.name);
      getForecast(data.name);
    } catch (err) {
      setError(err.message);
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  const submitHandler = (e) => {
    e.preventDefault();
    if (search.trim()) {
      getWeather(search.trim());
      setSearch("");
    }
  };

  useEffect(() => {
    getWeather("Nagpur");
  }, []);

  const getWeatherIcon = (condition) => {
    switch (condition?.toLowerCase()) {
      case "clear":
        return "☀️";
      case "clouds":
        return "☁️";
      case "rain":
        return "🌧️";
      case "drizzle":
        return "🌦️";
      case "thunderstorm":
        return "⛈️";
      case "snow":
        return "❄️";
      case "mist":
      case "fog":
      case "haze":
        return "🌫️";
      default:
        return "🌤️";
    }
  };

  const formatTime = (timestamp, timezone) => {
    if (!timestamp || timezone === undefined) return "--:--";

    return new Date((timestamp + timezone) * 1000).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "UTC",
    });
  };

  const getForecast = async (cityName) => {
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(cityName)}&appid=${API_KEY}&units=metric`,
      );

      if (!response.ok) {
        throw new Error("Forecast not available");
      }

      const data = await response.json();

      const dailyData = {};

      data.list.forEach((item) => {
        const date = new Date((item.dt + data.city.timezone) * 1000)
          .toISOString()
          .split("T")[0];

        const hour = new Date(
          (item.dt + data.city.timezone) * 1000,
        ).getUTCHours();

        if (
          !dailyData[date] ||
          Math.abs(hour - 12) < Math.abs(dailyData[date].hour - 12)
        ) {
          dailyData[date] = { ...item, hour };
        }
      });

      const updatedForecast = Object.entries(dailyData)
        .slice(0, 5)
        .map(([date, item]) => ({
          day: new Date(date + "T12:00:00Z").toLocaleDateString("en-US", {
            weekday: "short",
            timeZone: "UTC",
          }),
          icon: getWeatherIcon(item.weather[0].main),
          temp: `${Math.round(item.main.temp)}°`,
        }));

      setForecast(updatedForecast);
    } catch (err) {
      console.log("Forecast error:", err.message);
    }
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <h2 className="logo">☁️ Weatherly</h2>

        <nav>
          <a className="active" href="#weather">
            ⌂ Dashboard
          </a>
          <a href="#forecast">☀ Forecast</a>
          <a href="#details">◈ Weather Details</a>
        </nav>

        <div className="sidebar-bottom">
          <span>Made with ❤️ by Prajwal</span>
          <p>Weather Dashboard</p>
        </div>
      </aside>

      <main className="main" id="weather">
        <header className="topbar">
          <div>
            <h1>Weather Dashboard</h1>
            <p>Check your city's weather today.</p>
          </div>

          <form className="search" onSubmit={submitHandler}>
            <span>⌕</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search city..."
            />
            <button type="submit">Search</button>
          </form>
          {loading && <p>Loading weather...</p>}
          {error && <p className="error">{error}</p>}
        </header>

        <section className="hero">
          <div className="hero-info">
            <span className="eyebrow">CURRENT WEATHER</span>
            <h2>{city}</h2>
            <p className="date">
              {weather
                ? new Date(
                    Date.now() + weather.timezone * 1000,
                  ).toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    timeZone: "UTC",
                  })
                : "Loading date..."}
            </p>

            <div className="temperature">
              <span>
                {" "}
                {weather ? getWeatherIcon(weather.weather[0].main) : "🌤️"}
              </span>
              <h1>{weather ? Math.round(weather.main.temp) : "--"}°</h1>
            </div>

            <h3>{weather?.weather[0].description || "Loading..."}</h3>
            <p className="feels">
              Feels like {weather ? Math.round(weather.main.feels_like) : "--"}°
            </p>
          </div>

          <div className="sun-art">
            {" "}
            {weather ? getWeatherIcon(weather.weather[0].main) : "🌤️"}
          </div>

          <div className="hero-bottom">
            <span>
              🌅 Sunrise{" "}
              <b>
                {weather
                  ? formatTime(weather.sys.sunrise, weather.timezone)
                  : "--:--"}
              </b>
            </span>

            <span>
              🌇 Sunset{" "}
              <b>
                {weather
                  ? formatTime(weather.sys.sunset, weather.timezone)
                  : "--:--"}
              </b>
            </span>
          </div>
        </section>

        <section className="details" id="details">
          <div className="section-heading">
            <h2>Today's Highlights</h2>
            <span>Live overview · Demo data</span>
          </div>

          <div className="detail-grid">
            <div className="detail-card">
              <span>💧</span>
              <p>Humidity</p>
              <h2>{weather ? weather.main.humidity : "--"}%</h2>
              <small>Normal level</small>
            </div>

            <div className="detail-card">
              <span>💨</span>
              <p>Wind Speed</p>
              <h2>
                {weather ? (weather.wind.speed * 3.6).toFixed(1) : "--"} km/h
              </h2>
              <small>Light breeze</small>
            </div>

            <div className="detail-card">
              <span>☀️</span>
              <p>UV Index</p>
              <h2>6</h2>
              <small>High</small>
            </div>

            <div className="detail-card">
              <span>👁️</span>
              <p>Visibility</p>
              <h2>10 km</h2>
              <small>Very clear</small>
            </div>
          </div>
        </section>

        <section className="forecast" id="forecast">
          <div className="section-heading">
            <h2>5 Days Forecast</h2>
            <span>Upcoming weather</span>
          </div>

          <div className="forecast-grid">
            {forecast.map((item) => (
              <div className="forecast-card" key={item.day}>
                <p>{item.day}</p>
                <span>{item.icon}</span>
                <h2>{item.temp}</h2>
                <small>Day temperature</small>
              </div>
            ))}
          </div>
        </section>

        <footer>
          <p>Weatherly © 2026 · Built with React.js</p>
        </footer>
      </main>
    </div>
  );
}

export default App;
