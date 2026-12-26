import { searchCities, getWeather } from './api.js';

// кнопки управления
const refreshButton = document.getElementById('refresh-button');
const prevButton = document.getElementById('prev-button');
const nextButton = document.getElementById('next-button');

// карусель
const carousel = document.querySelector('.carousel');
const carouselWindow = document.querySelector('.carousel-window');
const carouselTrack = document.querySelector('.carousel-track');

// карточки городов
const cityCards = document.querySelectorAll('.city-card');

// индикаторы
const indicators = document.querySelectorAll('.indicator');

let currentIndex = 0;

const cities = [null, null, null];

// соответствия кода по апи и иконки
const weatherIcons = {
    0: '☀️',
    1: '🌤️',
    2: '⛅',
    3: '☁️',
    45: '🌫️',
    48: '🌫️',
    51: '🌦️',
    53: '🌦️',
    55: '🌦️',
    56: '🌧️',
    57: '🌧️',
    61: '🌧️',
    63: '🌧️',
    65: '🌧️',
    66: '🌧️',
    67: '🌧️',
    71: '🌨️',
    73: '🌨️',
    75: '🌨️',
    77: '❄️',
    80: '🌧️',
    81: '🌧️',
    82: '🌧️',
    85: '🌨️',
    86: '🌨️',
    95: '⛈️',
    96: '⛈️',
    97: '⛈️',
    99: '⛈️'
};

// пустая карточка города будет с кнопкой добавления
function renderEmptyCard(card, index) {
    card.replaceChildren();

    let addButton = document.createElement('button');
    addButton.type = 'button';
    addButton.className = 'add-city-button';
    addButton.textContent = '+ Добавить город';

    card.append(addButton);

    addButton.addEventListener('click', () => {
        renderSearchForm(card, index);
    });
}

cityCards.forEach((card, index) => {
    renderEmptyCard(card, index);
});

// показывает форму для добавления города
function renderSearchForm(card, index) {
    card.replaceChildren();

    let div = document.createElement('div');
    div.className = 'city-search';

    let input = document.createElement('input');
    input.type = 'search';
    input.placeholder = 'Введите название города';
    input.autocomplete = 'off';

    let list = document.createElement('ul');
    list.className = 'search-results';

    let error = document.createElement('p');
    error.className = 'search-error';

    div.append(input, list, error);
    card.append(div);

    input.addEventListener('input', async () => {
        const query = input.value.trim();

        list.replaceChildren();
        error.textContent = '';

        try {
            const results = await searchCities(query);

            if (input.value.trim() != query) { // проверка что ответ относится к актуальному запросу
                return;
            }

            if (results.length == 0) {
                error.textContent = 'Город не найден';
                return;
            }

            results.forEach(city => {
                let item = document.createElement('li');

                let button = document.createElement('button');
                button.type = 'button';
                button.textContent = `${city.name}, ${city.country}, ${city.admin1}`;

                button.addEventListener('click', () => {
                    selectCity(city, index);
                });

                item.append(button);
                list.append(item);
            });
        } catch (err) {
            if (input.value.trim() == query) {
                error.textContent = 'Ошибка при поиске города';
            }
        }
    });
}

// выбираем город и сохраняем его карточку
function selectCity(city, index) {
    cities[index] = {
        id: city.id,
        name: city.name,
        country: city.country,
        latitude: city.latitude,
        longitude: city.longitude
    };

    loadWeather(index);
}

// загружаем погоду и обновляем карточку
async function loadWeather(index) {
    const city = cities[index];
    const card = cityCards[index];

    if (!city) {
        return;
    }

    card.textContent = 'Загрузка...';

    try {
        const weather = await getWeather(city.latitude, city.longitude);

        renderWeatherCard(card, city, weather);
    } catch (error) {
        card.textContent = 'Ошибка загрузки погоды';
        console.error(error);
    }
}

refreshButton.addEventListener('click', () => {
    cities.forEach((city, index) => {
        if (city) {
            loadWeather(index);
        }
    });
});

function renderWeatherCard(card, city, weather) {
    card.replaceChildren();

    const daily = weather.daily;
    const current = weather.current;

    const title = document.createElement('h2');
    title.className = 'city-title';
    title.textContent = city.name;

    // недельный прогноз
    const forecast = document.createElement('div');
    forecast.className = 'weekly-forecast';

    for (let i = 0; i < daily.time.length; i++) {
        const day = document.createElement('div');
        day.className = 'forecast-day';

        // дата и день недели
        const date = document.createElement('h3');
        const dayDate = new Date(daily.time[i] + 'T00:00:00'); // подготовка для форматирования

        const formattedDate = dayDate.toLocaleDateString('ru-RU', {
            weekday: 'short',
            day: 'numeric',
            month: 'short'
        });

        if (i == 0) {
            date.textContent = `Сегодня, ${formattedDate}`;
            day.classList.add('today');
        } else {
            date.textContent = formattedDate;
        }

        // иконка погоды
        const icon = document.createElement('div');
        icon.className = 'weather-icon';
        icon.textContent = weatherIcons[daily.weather_code[i]];

        day.append(date, icon);

        // характеристики погоды на день
        const parameters = [
            ['Макс. температура', `${Math.round(daily.temperature_2m_max[i])}°`],
            ['Мин. температура', `${Math.round(daily.temperature_2m_min[i])}°`],
            ['Ветер до', `${Math.round(daily.wind_speed_10m_max[i])} м/с`],
            ['Вероятность осадков', `${daily.precipitation_probability_max[i]}%`]
        ];

        for (let [label, value] of parameters) {
            let row = document.createElement('p');
            row.className = 'forecast-row';

            if (i == 0) {
                row.textContent = `${label} ${value}`;
            } else {
                row.textContent = value;
            }

            day.append(row);
        }

        forecast.append(day);
    }

    // нижняя карточка актуальной погоды
    let currentWeather = document.createElement('div');
    currentWeather.className = 'current-weather';

    let details = [
        ['Сейчас', `${Math.round(current.temperature_2m)}°C`],
        ['Ощущается как', `${Math.round(current.apparent_temperature)}°C`],
        ['Влажность', `${current.relative_humidity_2m}%`],
        ['Ветер', `${Math.round(current.wind_speed_10m)} м/с`],
        ['Вероятность осадков', `${current.precipitation_probability ?? '—'}%`]
    ];

    for (let [label, value] of details) {
        let detail = document.createElement('div');
        detail.className = 'weather-detail';

        let name = document.createElement('p');
        name.className = 'detail-title';
        name.textContent = label;

        let data = document.createElement('p');
        data.className = 'detail-value';
        data.textContent = value;

        detail.append(name, data);
        currentWeather.append(detail);
    }

    card.append(title, forecast, currentWeather);
}