from datetime import datetime

import requests

WEATHER_CODE_MAP = {
  0: "Céu limpo",
  1: "Predominantemente limpo",
  2: "Parcialmente nublado",
  3: "Nublado",
  45: "Neblina",
  48: "Neblina com geada",
  51: "Garoa fraca",
  53: "Garoa moderada",
  55: "Garoa intensa",
  61: "Chuva fraca",
  63: "Chuva moderada",
  65: "Chuva forte",
  80: "Pancadas fracas",
  81: "Pancadas moderadas",
  82: "Pancadas fortes",
  95: "Tempestade",
  96: "Tempestade com granizo",
  99: "Tempestade forte com granizo",
}


def calculate_weather_risk(precipitation: float, wind_speed: float, weather_code: int) -> str:
  points = 0
  if precipitation >= 8:
    points += 35
  elif precipitation >= 3:
    points += 24
  elif precipitation > 0:
    points += 12

  if wind_speed >= 55:
    points += 30
  elif wind_speed >= 35:
    points += 18
  elif wind_speed >= 20:
    points += 8

  if weather_code in {65, 80, 81, 82, 95, 96, 99}:
    points += 30
  elif weather_code in {51, 53, 55, 61, 63}:
    points += 12

  if points >= 55:
    return "Alto"
  if points >= 25:
    return "Moderado"
  return "Baixo"


def fetch_weather():
  endpoint = (
    "https://api.open-meteo.com/v1/forecast?latitude=-22.2171&longitude=-49.9501&"
    "current=temperature_2m,precipitation,weather_code,wind_speed_10m&timezone=America%2FSao_Paulo"
  )
  response = requests.get(endpoint, timeout=15)
  response.raise_for_status()
  current = response.json().get("current", {})
  weather_code = int(current.get("weather_code", 0))
  precipitation = float(current.get("precipitation", 0))
  wind_speed = float(current.get("wind_speed_10m", 0))
  return {
    "temperature": float(current.get("temperature_2m", 0)),
    "precipitation": precipitation,
    "wind_speed": wind_speed,
    "weather_code": weather_code,
    "description": WEATHER_CODE_MAP.get(weather_code, "Condição variável"),
    "weather_risk": calculate_weather_risk(precipitation, wind_speed, weather_code),
    "updated_at": datetime.now().isoformat(),
  }
