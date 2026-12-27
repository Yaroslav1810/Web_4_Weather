import { searchCities, getWeather } from './api.js';
import { setWeatherEffect } from './weatherEffects.js';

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

let cities = [null, null, null];
let weatherData = [null, null, null];

const savedState = localStorage.getItem('state');

if (savedState !== null) {
    const state = JSON.parse(savedState);

    cities = state.cities;
    currentIndex = state.currentIndex;
}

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

    saveState();
    loadWeather(index);
}

// загружаем погоду и обновляем карточку
async function loadWeather(index) {
    const city = cities[index];
    const card = cityCards[index];

    if (!city) {
        return;
    }

    card.replaceChildren();

    const message = document.createElement('p');
    message.className = 'status-message';
    message.textContent = 'Загрузка...';

    card.append(message);

    try {
        const weather = await getWeather(city.latitude, city.longitude);

        weatherData[index] = weather;

        renderWeatherCard(card, city, weather, index);

        if (index === currentIndex) {
            setWeatherEffect(weather.current.weather_code, weather.current.is_day);
        }
    } catch (error) {
        weatherData[index] = null;

        if (index === currentIndex) {
            setWeatherEffect(null, null);
        }

        message.textContent = 'Ошибка загрузки погоды';
        message.classList.add('error');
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

function renderWeatherCard(card, city, weather, index) {
    card.replaceChildren();

    let daily = weather.daily;
    let current = weather.current;

    let title = document.createElement('h2');
    title.className = 'city-title';
    title.textContent = city.name;

    let deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete-city-button';
    deleteButton.textContent = '✕';

    let cityHeader = document.createElement('div');
    cityHeader.className = 'city-header';

    cityHeader.append(title, deleteButton);

    deleteButton.addEventListener('click', () => {
        cities[index] = null;
        weatherData[index] = null;

        if (index == currentIndex) {
            setWeatherEffect(null, null);
        }

        saveState();
        renderEmptyCard(card, index);
    });

    // недельный прогноз
    let forecast = document.createElement('div');
    forecast.className = 'weekly-forecast';

    for (let i = 0; i < daily.time.length; i++) {
        let day = document.createElement('div');
        day.className = 'forecast-day';

        // дата и день недели
        let date = document.createElement('h3');
        let dayDate = new Date(daily.time[i] + 'T00:00:00'); // подготовка для форматирования

        let formattedDate = dayDate.toLocaleDateString('ru-RU', {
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
        let icon = document.createElement('div');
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

    card.append(cityHeader, forecast, currentWeather);
}

// запрос автолокации
function getUserLocation() {
    const card = cityCards[0];

    card.replaceChildren();

    const message = document.createElement('p');
    message.className = 'status-message';
    message.textContent = 'Определяется местоположение...';

    card.append(message);

    // если навигатор недоступен то сразу форму
    if (!navigator.geolocation) {
        renderSearchForm(card, 0);
        return;
    }

    navigator.geolocation.getCurrentPosition((position) => {
        const city = {
            id: null,
            name: 'Моё местоположение',
            country: null,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
        };

        selectCity(city, 0);
    }, (error) => {
        renderSearchForm(card, 0);
    });
}

// сохранение состояния
function saveState() {
    const state = {
        cities,
        currentIndex
    };

    localStorage.setItem('state', JSON.stringify(state));
}

// переключение города на карусели
function switchCity(index) {
    currentIndex = index;

    carouselTrack.style.transform = `translateX(${-100 * index}%)`;

    indicators.forEach((indicator, i) => {
        indicator.classList.toggle('active', i === index); // если условие верно, добавит, иначе удалит
    });

    let weather = weatherData[index];

    if (weather) {
        setWeatherEffect(weather.current.weather_code, weather.current.is_day);
    } else {
        setWeatherEffect(null, null);
    }

    saveState();
}

prevButton.addEventListener('click', () => {
    if (currentIndex > 0) {
        switchCity(currentIndex - 1);
    }
});

nextButton.addEventListener('click', () => {
    if (currentIndex < cityCards.length - 1) {
        switchCity(currentIndex + 1);
    }
});

indicators.forEach((indicator, index) => {
    indicator.addEventListener('click', () => {
        switchCity(index);
    });
});

if (savedState === null) {
    getUserLocation();
} else {
    cities.forEach((city, index) => {
        if (city) {
            loadWeather(index);
        }
    });
    switchCity(currentIndex);
}

// свайпы
let startX = null;
let startY = null;

carouselWindow.addEventListener('touchstart', (event) => {
    if (event.touches.length != 1) {
        startX = null;
        startY = null;
        return;
    }

    startX = event.touches[0].clientX;
    startY = event.touches[0].clientY;
});

carouselWindow.addEventListener('touchend', (event) => {
    if (startX == null || startY == null) {
        return;
    }

    const endX = event.changedTouches[0].clientX;
    const endY = event.changedTouches[0].clientY;

    const deltaX = endX - startX;
    const deltaY = endY - startY;

    startX = null;
    startY = null;

    // короткие и вертикальные движения
    if (Math.abs(deltaX) < 50 || Math.abs(deltaX) <= Math.abs(deltaY)) {
        return;
    }

    // свайп влево
    if (deltaX < 0 && currentIndex < cityCards.length - 1) {
        switchCity(currentIndex + 1);
    }

    // свайп вправо
    if (deltaX > 0 && currentIndex > 0) {
        switchCity(currentIndex - 1);
    }
});

carouselWindow.addEventListener('touchcancel', () => {
    startX = null;
    startY = null;
});