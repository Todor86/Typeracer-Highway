const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Шлях до нашої JSON-бази даних
const DB_PATH = path.join(__dirname, 'database.json');

// Дозволяємо запити з інших портів (для роботи з Live Server) та роботу з JSON
app.use(cors());
app.use(express.json());

// 🔒 ТЕКСТИ ПЕРЕЇХАЛИ СЮДИ. Тепер вони в безпеці на сервері!
const internalGameTexts = {
    en: [
        "Fast driving on the night highway requires maximum concentration and lightning-fast reaction from the driver.",
        "Turbo clicker accelerates the sports car engine to incredible RPMs on the final straight line.",
        "Every accurate keystroke brings your vehicle closer to a complete and brilliant victory in this race.",
        "The movement speed of the asphalt entirely obeys the rhythm of your fingers on the burning keyboard.",
        "Oncoming traffic creates dangerous obstacles, demanding an immediate maneuver for successful overtaking."
    ],
    uk: [
        "Форсаж на нічному шосе вимагає максимальної концентрації та блискавичної реакції водія.",
        "Турбо клікер розганяє двигун спорткара до неймовірних обертів на фінішній прямій.",
        "Кожен точний натиск на клавішу наближає твій автомобіль до повної перемоги в гонці.",
        "Швидкість руху асфальту повністю підкоряється ритму твоїх пальців на розпеченій клавіатурі.",
        "Зустрічний трафік створює небезпечні перешкоди, вимагаючи негайного маневру для обгону."
    ],
    es: [
        "La conducción rápida en la autopista nocturna requiere la máxima concentración y la reacción del conductor.",
        "El turbo clicker acelera el motor del auto deportivo a RPM increíbles en la recta final.",
        "Cada pulsación precisa de una tecla acerca tu vehículo a una victoria completa en la carrera.",
        "La velocidad del asfalto obedece por completo al ritmo de tus dedos en el teclado ardiente.",
        "El tráfico en sentido contrario crea obstáculos peligrosos que exigen una maniobra de adelantamiento."
    ]
};

// =========================================================================
// API ENDPOINTS (МАРШРУТИ ЗАПИТІВ)
// =========================================================================

// 1. GET /api/text/:lang — Віддати випадковий текст залежно від мови гонки
app.get('/api/text/:lang', (req, res) => {
    const lang = req.params.lang || 'en';
    const texts = internalGameTexts[lang] || internalGameTexts['en'];
    const randomText = texts[Math.floor(Math.random() * texts.length)];
    res.json({ text: randomText });
});

// 2. GET /api/records — Віддати Топ-5 лідерів із файлу бази даних
app.get('/api/records', (req, res) => {
    try {
        if (!fs.existsSync(DB_PATH)) {
            return res.json([]);
        }
        const data = fs.readFileSync(DB_PATH, 'utf8');
        const records = JSON.parse(data || '[]');
        res.json(records.slice(0, 5)); // Повертаємо тільки найкращих 5 заїздів
    } catch (error) {
        console.error("Помилка читання бази даних:", error);
        res.status(500).json({ error: "Внутрішня помилка сервера" });
    }
});

// 3. POST /api/records — Зберегти новий рекорд у базу даних (БЕЗПЕЧНА ВЕРСІЯ)
app.post('/api/records', (req, res) => {
    try {
        const { wpm, acc } = req.body;
        
        if (typeof wpm !== 'number' || typeof acc !== 'number') {
            return res.status(400).json({ error: "Невалідні дані заїзду" });
        }

        let records = [];
        
        // Перевіряємо наявність файлу. Якщо немає — створюємо порожній масив
        if (!fs.existsSync(DB_PATH)) {
            fs.writeFileSync(DB_PATH, '[]', 'utf8');
        }

        // Читаємо файл та безпечно парсимо (якщо файл пустий, беремо '[]')
        const data = fs.readFileSync(DB_PATH, 'utf8').trim();
        try {
            records = JSON.parse(data || '[]');
        } catch (e) {
            records = []; // Якщо JSON зламався, просто скидаємо в масив
        }

        // Додаємо новий заїзд
        records.push({ wpm, acc, date: new Date().toISOString() });

        // Сортуємо за швидкістю (WPM) від більшої до меншої
        records.sort((a, b) => b.wpm - a.wpm);

        // Залишаємо лише топ-5
        const topRecords = records.slice(0, 5);

        // Перезаписуємо файл бази даних
        fs.writeFileSync(DB_PATH, JSON.stringify(topRecords, null, 2), 'utf8');
        
        // Відправляємо успішний статус
        return res.status(201).json({ success: true, data: topRecords });
        
    } catch (error) {
        console.error("Критична помилка запису рекорду:", error);
        return res.status(500).json({ error: "Внутрішня помилка сервера" });
    }
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`🚀 Сервер запрацював на адресі: http://localhost:${PORT}`);
});
