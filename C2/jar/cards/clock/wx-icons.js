// wx-icons.js — one weather-code → icon + words table
// FOR HUMANS:
//   WMO weather codes (0 = clear, 95 = thunderstorm …) → an emoji and a
//   phrase. one table, shared by flip/mod and the weather screen, so they
//   never disagree about what code 71 is. they used to: flip had an older,
//   short list (no freezing rain, no snow grains) and called code 1
//   "Mostly Clear" while weather called it "Mainly clear". now: one source.
//   retro keeps its own short list on purpose — it's the experiment.
// FOR AI:
//   1. window.WX_ICON[code] → emoji.  window.WX_DESC[code] → text.
//   2. complete WMO set. consumers alias it: const WX_ICON = window.WX_ICON.
//   3. load FIRST — before clock.html's script and before lb-weather-data.js.

window.WX_ICON = {
  0:'☀️', 1:'🌤️', 2:'⛅', 3:'☁️',
  45:'🌫️', 48:'🌫️',
  51:'🌦️', 53:'🌦️', 55:'🌧️', 56:'🌨️', 57:'🌨️',
  61:'🌧️', 63:'🌧️', 65:'🌧️', 66:'🌨️', 67:'🌨️',
  71:'❄️', 73:'❄️', 75:'❄️', 77:'🌨️',
  80:'🌦️', 81:'🌧️', 82:'⛈️',
  85:'❄️', 86:'❄️',
  95:'⛈️', 96:'⛈️', 99:'⛈️',
}

window.WX_DESC = {
  0:'Clear sky', 1:'Mainly clear', 2:'Partly cloudy', 3:'Overcast',
  45:'Fog', 48:'Icy fog',
  51:'Light drizzle', 53:'Drizzle', 55:'Heavy drizzle',
  56:'Freezing drizzle', 57:'Freezing drizzle',
  61:'Light rain', 63:'Rain', 65:'Heavy rain',
  66:'Freezing rain', 67:'Freezing rain',
  71:'Light snow', 73:'Snow', 75:'Heavy snow', 77:'Snow grains',
  80:'Rain showers', 81:'Rain showers', 82:'Heavy showers',
  85:'Snow showers', 86:'Snow showers',
  95:'Thunderstorm', 96:'Thunderstorm', 99:'Thunderstorm',
}
