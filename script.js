const $ = (id) => document.getElementById(id);
const form = $("search");

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("The weather service didn't respond. Try again.");
  return res.json();
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const city = $("city").value.trim();
  if (!city) return;

  const button = form.querySelector("button");
  button.disabled = true;
  $("status").textContent = "Loading...";
  $("result").hidden = true;

  try {
    // Step 1: city name -> coordinates
    const geo = await getJSON(
      `https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(city)}`
    );
    if (!geo.results) throw new Error("City not found. Check the spelling.");
    const { latitude, longitude, name, country } = geo.results[0];

    // Step 2: coordinates -> current weather
    const { current } = await getJSON(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`
    );

    $("place").textContent = country ? `${name}, ${country}` : name;
    $("temp").textContent = `${Math.round(current.temperature_2m)}°C`;
    $("details").textContent =
      `Humidity ${current.relative_humidity_2m}%, wind ${current.wind_speed_10m} km/h`;
    $("result").hidden = false;
    $("status").textContent = "";
  } catch (err) {
    // fetch throws a TypeError when the network is down
    $("status").textContent =
      err instanceof TypeError ? "Can't connect. Check your internet." : err.message;
  } finally {
    button.disabled = false;
  }
});
