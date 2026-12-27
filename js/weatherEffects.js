const canvas = document.getElementById('weather-canvas');
const ctx = canvas.getContext('2d');

let currentWeatherCode = null;
let isDay = true;

let stars = [];

// набор координат звезд
for (let i = 0; i < 200; i++) {
    stars.push({
        x: Math.random(),
        y: Math.random() * 0.5,
        radius: Math.random() * 1.2 + 0.3,
        opacity: Math.random() * 0.7 + 0.3
    });
}

let clouds = [];

function createClouds(count) {
    clouds.length = 0;

    for (let i = 0; i < count; i++) {
        clouds.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height * 0.35,
            radius: Math.random() * 80 + 60,
            speed: Math.random() * 0.3 + 0.1,
        });
    }
}

// форма окружностей облака
let cloudShape = [
    [-1.4, 0.1, 0.7],
    [-0.8, -0.2, 0.9],
    [0, -0.4, 1],
    [0.8, -0.1, 0.85],
    [1.4, 0.1, 0.65],
    [0, 0.2, 0.9]
];

function drawSun() {
    let x = canvas.width * 0.75;
    let y = canvas.height * 0.15;
    let radius = Math.min(canvas.width, canvas.height) * 0.05;

    // градиент свечения
    let glowRadius = radius * 5;

    let glow = ctx.createRadialGradient(
        x, y, radius,
        x, y, glowRadius
    );

    glow.addColorStop(0, 'rgba(255, 190, 60, 0.7)');
    glow.addColorStop(0.4, 'rgba(255, 170, 50, 0.25)');
    glow.addColorStop(1, 'rgba(255, 150, 40, 0)');

    ctx.beginPath();
    ctx.fillStyle = glow;
    ctx.arc(x, y, glowRadius, 0, Math.PI * 2);
    ctx.fill();

    // градиент солнечного диска
    let sun = ctx.createRadialGradient(
        x, y, 0,
        x, y, radius
    );

    sun.addColorStop(0, '#fffef0');
    sun.addColorStop(0.6, '#fff5a0');
    sun.addColorStop(1, '#ffdc50');

    ctx.save();
    // небольшое размытие солнца
    ctx.filter = 'blur(3px)';

    ctx.beginPath();
    ctx.fillStyle = sun;
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

function drawMoon() {
    let x = canvas.width * 0.75;
    let y = canvas.height * 0.15;
    let radius = Math.min(canvas.width, canvas.height) * 0.04;

    // свечение
    let glowRadius = radius * 3;

    let glow = ctx.createRadialGradient(
        x, y, radius,
        x, y, glowRadius
    );

    glow.addColorStop(0, 'rgba(190, 215, 255, 0.25)');
    glow.addColorStop(1, 'rgba(190, 215, 255, 0)');

    ctx.beginPath();
    ctx.fillStyle = glow;
    ctx.arc(x, y, glowRadius, 0, Math.PI * 2);
    ctx.fill();

    // градиент луны
    let moon = ctx.createRadialGradient(
        x - radius * 0.3,
        y - radius * 0.3,
        0,
        x, y, radius
    );

    moon.addColorStop(0, '#ffffff');
    moon.addColorStop(0.6, '#e1e9fa');
    moon.addColorStop(1, '#b8c9e6');

    ctx.beginPath();
    ctx.fillStyle = moon;
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    // кратеры
    const craters = [
        [-0.35, -0.25, 0.18],
        [0.35, -0.4, 0.12],
        [0.25, 0.35, 0.22],
        [-0.45, 0.3, 0.09],
        [0.55, 0.05, 0.08],
        [-0.05, -0.55, 0.07],
        [-0.1, 0.55, 0.1]
    ];

    ctx.fillStyle = 'rgba(100, 125, 165, 0.2)';

    for (const [dx, dy, size] of craters) {
        ctx.beginPath();

        ctx.arc( // смещение внутри самой луны
            x + dx * radius,
            y + dy * radius,
            size * radius,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }
}

function drawStars() {
    ctx.save();

    ctx.shadowColor = '#dceaff';
    ctx.shadowBlur = 4;

    for (const star of stars) {
        ctx.beginPath();

        ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;

        ctx.arc(
            star.x * canvas.width,
            star.y * canvas.height,
            star.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }

    ctx.restore();
}

function drawClouds() {
    for (let cloud of clouds) {
        for (let [dx, dy, size] of cloudShape) {
            let x = cloud.x + dx * cloud.radius;
            let y = cloud.y + dy * cloud.radius;
            let radius = cloud.radius * size;

            let gradient = ctx.createRadialGradient(
                x, y, 0,
                x, y, radius
            );

            gradient.addColorStop(0, 'rgba(255, 255, 255, 0.15)');
            gradient.addColorStop(1, 'rgba(220, 235, 255, 0)');

            ctx.fillStyle = gradient;

            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }

        cloud.x += cloud.speed;

        if (cloud.x > canvas.width + cloud.radius * 2.1) {
            cloud.x = -cloud.radius * 2.1;
            cloud.y = Math.random() * canvas.height * 0.35;
        }
    }
}

let fogX = 0;
let fogSpeed = 0.2;

function drawFog() {
    let fog = ctx.createRadialGradient( // будет большой градиент двигающийся по туману медленно
        fogX, canvas.height / 2, 0,
        fogX, canvas.height / 2, canvas.width
    );

    fog.addColorStop(0, 'rgba(220, 230, 240, 0.7)');
    fog.addColorStop(1, 'rgba(220, 230, 240, 0.4)');

    ctx.fillStyle = fog;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    fogX += fogSpeed;

    if (fogX >= canvas.width || fogX <= 0) {
        fogSpeed *= -1;
    }
}

function drawRain() {
    for (let particle of particles) {
        ctx.beginPath();

        ctx.strokeStyle = `rgba(255, 255, 255, ${particle.opacity})`;
        ctx.lineWidth = 1;

        ctx.moveTo(particle.x, particle.y);

        ctx.lineTo(
            particle.x + particle.speedX * 2,
            particle.y + particle.speedY * 2
        );

        ctx.stroke();

        particle.x += particle.speedX;
        particle.y += particle.speedY;

        if (particle.y > canvas.height) {
            particle.y = -particle.speedY * 2;
            particle.x = Math.random() * canvas.width;
        }

        if (particle.x > canvas.width) {
            particle.x = -particle.speedX * 2;
        }
    }
}

function drawSnow() {
    for (let particle of particles) {
        ctx.beginPath();
        ctx.fillStyle = `rgba(255, 255, 255, ${particle.opacity})`;
        ctx.arc(
            particle.x,
            particle.y,
            particle.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

        particle.x += particle.speedX;
        particle.y += particle.speedY;

        if (particle.y > canvas.height + particle.radius) {
            particle.y = -particle.radius;
            particle.x = Math.random() * canvas.width;
        }

        if (particle.x > canvas.width + particle.radius) {
            particle.x = -particle.radius;
        }
    }
}

function drawHail() {
    for (let particle of particles) {
        ctx.beginPath();

        ctx.fillStyle = `rgba(200, 225, 255, ${particle.opacity})`;

        ctx.arc(
            particle.x,
            particle.y,
            particle.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

        particle.x += particle.speedX;
        particle.y += particle.speedY;

        if (particle.y > canvas.height + particle.radius) {
            particle.y = -particle.radius;
            particle.x = Math.random() * canvas.width;
        }

        if (particle.x > canvas.width + particle.radius) {
            particle.x = -particle.radius;
        }
    }
}

let lightning = [];
let branches = [];
let lastLightning = 0;

function drawLightning() {
    let time = performance.now();

    // создаем новую молнию каждые 5 сек
    if (time - lastLightning > 5000) {
        lightning.length = 0;
        branches.length = 0;

        let x = Math.random() * canvas.width;
        let y = 0;

        lightning.push({ x, y });

        while (y < canvas.height * 0.6) {
            x += Math.random() * 60 - 30;
            y += Math.random() * 30 + 15;

            lightning.push({ x, y });

            // создаем ответвление
            if (Math.random() < 0.2) {
                let branch = [{ x, y }];

                let branchX = x;
                let branchY = y;

                // направление ответвления
                let direction = Math.random() < 0.5 ? -1 : 1;
                let length = Math.floor(Math.random() * 5) + 3;

                for (let i = 0; i < length; i++) {
                    branchX += Math.random() * 25 * direction;
                    branchY += Math.random() * 20 + 5;

                    branch.push({ x: branchX, y: branchY });
                }

                branches.push(branch);
            }
        }

        lastLightning = time;
    }

    // показываем молнию
    if (time - lastLightning < 350 && lightning.length > 0) {
        ctx.save();

        // основной разряд
        ctx.beginPath();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#b4c8ff';
        ctx.shadowBlur = 20;

        ctx.moveTo(lightning[0].x, lightning[0].y);

        for (const point of lightning) {
            ctx.lineTo(point.x, point.y);
        }

        ctx.stroke();

        // ответвления
        ctx.lineWidth = 1;

        for (const branch of branches) {
            ctx.beginPath();

            ctx.moveTo(branch[0].x, branch[0].y);

            for (const point of branch) {
                ctx.lineTo(point.x, point.y);
            }

            ctx.stroke();
        }

        ctx.restore();
    }
}

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

let particles = [];

function createParticles(type, count) {
    particles.length = 0;

    for (let i = 0; i < count; i++) {
        const particle = {
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height
        };

        switch (type) {
            case 'snow':
                particle.radius = Math.random() * 2 + 1;
                particle.speedY = Math.random() * 1.5 + 0.5;
                particle.speedX = Math.random() * 0.5 + 0.3;
                particle.opacity = Math.random() * 0.7 + 0.3;
                break;

            case 'rain':
                particle.speedY = Math.random() * 6 + 6;
                particle.speedX = particle.speedY * 0.25;
                particle.opacity = Math.random() * 0.4 + 0.15;
                break;

            case 'drizzle':
                particle.speedY = Math.random() * 3 + 3;
                particle.speedX = particle.speedY * 0.25;
                particle.opacity = Math.random() * 0.2 + 0.1;
                break;

            case 'hail':
                particle.radius = Math.random() * 2 + 1;
                particle.speedY = Math.random() * 6 + 8;
                particle.speedX = particle.speedY * 0.15;
                particle.opacity = Math.random() * 0.5 + 0.5;
                break;
        }

        particles.push(particle);
    }
}

export function setWeatherEffect(weatherCode, day) {
    currentWeatherCode = weatherCode;
    isDay = day === 1;

    document.body.classList.toggle('night', !isDay && weatherCode !== null);

    particles.length = 0;
    clouds.length = 0;

    switch (currentWeatherCode) {
        // малооблачно
        case 1:
            createClouds(4);
            break;

        // переменная облачность
        case 2:
            createClouds(10);
            break;

        // пасмурно
        case 3:
            createClouds(25);
            break;

        // морось
        case 51:
        case 56:
            createClouds(12);
            createParticles('drizzle', 150);
            break;

        case 53:
            createClouds(15);
            createParticles('drizzle', 300);
            break;

        case 55:
        case 57:
            createClouds(18);
            createParticles('drizzle', 450);
            break;

        // слабый дождь
        case 61:
        case 66:
        case 80:
            createClouds(15);
            createParticles('rain', 200);
            break;

        // умеренный дождь
        case 63:
        case 81:
            createClouds(20);
            createParticles('rain', 500);
            break;

        // сильный дождь
        case 65:
        case 67:
        case 82:
            createClouds(25);
            createParticles('rain', 1000);
            break;

        // слабый снег и снежные зерна
        case 71:
        case 77:
        case 85:
            createClouds(10);
            createParticles('snow', 150);
            break;

        // умеренный снег
        case 73:
            createClouds(15);
            createParticles('snow', 300);
            break;

        // сильный снег
        case 75:
        case 86:
            createClouds(20);
            createParticles('snow', 700);
            break;

        // гроза
        case 95:
            createClouds(25);
            createParticles('rain', 700);
            break;

        // сильная гроза
        case 97:
            createClouds(30);
            createParticles('rain', 1200);
            break;

        // гроза с градом
        case 96:
            createClouds(25);
            createParticles('hail', 300);
            break;

        case 99:
            createClouds(30);
            createParticles('hail', 600);
            break;
    }
}


function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (currentWeatherCode !== null) {
        if (isDay) {
            drawSun();
        } else {
            drawStars();
            drawMoon();
        }
    }

    switch (currentWeatherCode) {
        // ясно
        case 0:
            break;

        // облачность
        case 1:
        case 2:
        case 3:
            drawClouds();
            break;

        // туман
        case 45:
        case 48:
            drawFog();
            break;

        // морось и дождь
        case 51:
        case 53:
        case 55:
        case 56:
        case 57:
        case 61:
        case 63:
        case 65:
        case 66:
        case 67:
        case 80:
        case 81:
        case 82:
            drawClouds();
            drawRain();
            break;

        // снег
        case 71:
        case 73:
        case 75:
        case 77:
        case 85:
        case 86:
            drawClouds();
            drawSnow();
            break;

        // гроза
        case 95:
        case 97:
            drawClouds();
            drawLightning();
            drawRain();
            break;

        // гроза с градом
        case 96:
        case 99:
            drawClouds();
            drawLightning();
            drawHail();
            break;
    }

    requestAnimationFrame(animate);
}

resizeCanvas();
animate();

window.addEventListener('resize', () => {
    resizeCanvas();
    setWeatherEffect(currentWeatherCode, Number(isDay));
});