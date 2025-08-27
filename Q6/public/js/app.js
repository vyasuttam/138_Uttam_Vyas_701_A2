document.addEventListener("DOMContentLoaded", () => {
  const API_URL = "/weather";

  const cityInput = document.getElementById("cityName");
  const getWeatherBtn = document.getElementById("getWeatherBtn");
  const weatherInfo = document.getElementById("weatherInfo");
  const temperature = document.getElementById("temperature");
  const description = document.getElementById("description");

  getWeatherBtn.addEventListener("click", async () => {
    const cityName = cityInput.value.trim();

    if (!cityName) {
      alert("Please enter a city name");
      return;
    }

    try {
      const response = await fetch(`${API_URL}?city=${cityName}`);
      if (!response.ok) throw new Error("Weather data not found");

      const data = await response.json();

      weatherInfo.style.display = "block";
      temperature.textContent = `Temperature: ${data.temperature}°C`;
      description.textContent = `Description: ${data.description}`;
    } catch (error) {
      alert("Error fetching weather data.");
    }
  });
});
