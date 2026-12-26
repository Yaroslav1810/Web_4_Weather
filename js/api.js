export async function searchCities(name) {
    const params = new URLSearchParams({
        name,
        count: 5,
        language: 'ru'
    });

    const url = `https://geocoding-api.open-meteo.com/v1/search?${params}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Ошибка: ${response.status}`);
    }

    const data = await response.json();

    return data.results ?? [];
}

export async function getWeather(latitude, longitude) {
    const params = new URLSearchParams({
        latitude,
        longitude,
        current: [
            'temperature_2m',          // температура
            'apparent_temperature',    // ощущается как
            'relative_humidity_2m',    // влажность
            'wind_speed_10m',          // скорость ветра
            'precipitation_probability', // вероятность осадков
            'weather_code',            // тип погоды
            'is_day'                   // день или ночь - 1 или 0
        ].join(','),

        daily: [
            'temperature_2m_max',           // максимальная температура
            'temperature_2m_min',           // минимальная температура
            'wind_speed_10m_max',           // максимальная скорость ветра
            'precipitation_probability_max', // максимальная вероятность осадков
            'weather_code'                  // тип погоды
        ].join(','),
        forecast_days: 7,
        timezone: 'auto',
        wind_speed_unit: 'ms'
    });

    const url = `https://api.open-meteo.com/v1/forecast?${params}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Ошибка: ${response.status}`);
    }

    return await response.json();
}