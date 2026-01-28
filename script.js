// Elementos del DOM
const moodButtons = document.querySelectorAll('.mood-btn');
const currentDateElement = document.getElementById('currentDate');
const weeklySummary = document.getElementById('weeklySummary');
const summaryContent = document.getElementById('summaryContent');
const resetBtn = document.getElementById('resetBtn');
const historyList = document.getElementById('historyList');
const notification = document.getElementById('notification');
const notificationText = document.getElementById('notificationText');

// Configuración de emojis
const moodConfig = {
    happy: { emoji: '😊', label: 'Feliz', color: 'happy-week' },
    neutral: { emoji: '😐', label: 'Neutral', color: 'neutral-week' },
    sad: { emoji: '😢', label: 'Triste', color: 'sad-week' }
};

// Inicializar la aplicación
function init() {
    updateCurrentDate();
    loadHistory();
    checkWeeklySummary();
    updateBackgroundColor();
}

// Actualizar fecha actual
function updateCurrentDate() {
    const today = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateElement.textContent = today.toLocaleDateString('es-ES', options);
}

// Obtener datos del localStorage
function getMoodData() {
    const data = localStorage.getItem('moodTracker');
    return data ? JSON.parse(data) : [];
}

// Guardar datos en localStorage
function saveMoodData(data) {
    localStorage.setItem('moodTracker', JSON.stringify(data));
}

// Verificar si ya se registró el ánimo hoy
function hasRegisteredToday() {
    const moodData = getMoodData();
    const today = new Date().toDateString();
    return moodData.some(entry => new Date(entry.date).toDateString() === today);
}

// Registrar ánimo
function registerMood(mood) {
    if (hasRegisteredToday()) {
        showNotification('Ya registraste tu ánimo hoy 😊', '#ffc107');
        return;
    }

    const moodData = getMoodData();
    const newEntry = {
        date: new Date().toISOString(),
        mood: mood
    };

    moodData.push(newEntry);
    saveMoodData(moodData);

    showNotification(`¡Ánimo registrado! ${moodConfig[mood].emoji}`, '#28a745');
    loadHistory();
    checkWeeklySummary();
    updateBackgroundColor();
}

// Mostrar notificación
function showNotification(message, color = '#28a745') {
    notificationText.textContent = message;
    notification.style.background = color;
    notification.classList.add('show');

    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Cargar historial
function loadHistory() {
    const moodData = getMoodData();
    const recentEntries = moodData.slice(-7).reverse(); // Últimas 7 entradas

    historyList.innerHTML = '';

    if (recentEntries.length === 0) {
        historyList.innerHTML = '<p style="color: #999; text-align: center;">Aún no hay registros</p>';
        return;
    }

    recentEntries.forEach(entry => {
        const date = new Date(entry.date);
        const dateStr = date.toLocaleDateString('es-ES', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        });

        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `
            <span>${dateStr}</span>
            <span class="emoji">${moodConfig[entry.mood].emoji}</span>
        `;
        historyList.appendChild(historyItem);
    });
}

// Verificar resumen semanal
function checkWeeklySummary() {
    const weekData = getWeekData();

    if (weekData.length >= 7) {
        displayWeeklySummary(weekData);
    } else {
        weeklySummary.classList.remove('show');
    }
}

// Obtener datos de la semana actual
function getWeekData() {
    const moodData = getMoodData();
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    return moodData.filter(entry => {
        const entryDate = new Date(entry.date);
        return entryDate >= sevenDaysAgo;
    });
}

// Mostrar resumen semanal
function displayWeeklySummary(weekData) {
    const moodCounts = {
        happy: 0,
        neutral: 0,
        sad: 0
    };

    weekData.forEach(entry => {
        moodCounts[entry.mood]++;
    });

    summaryContent.innerHTML = '';

    Object.entries(moodCounts).forEach(([mood, count]) => {
        const statDiv = document.createElement('div');
        statDiv.className = 'mood-stat';
        statDiv.innerHTML = `
            <div class="mood-info">
                <span class="emoji">${moodConfig[mood].emoji}</span>
                <span>${moodConfig[mood].label}</span>
            </div>
            <span class="count">${count} ${count === 1 ? 'día' : 'días'}</span>
        `;
        summaryContent.appendChild(statDiv);
    });

    weeklySummary.classList.add('show');
}

// Actualizar color de fondo según ánimo predominante
function updateBackgroundColor() {
    const weekData = getWeekData();

    if (weekData.length === 0) {
        document.body.className = '';
        return;
    }

    const moodCounts = {
        happy: 0,
        neutral: 0,
        sad: 0
    };

    weekData.forEach(entry => {
        moodCounts[entry.mood]++;
    });

    // Encontrar el ánimo predominante
    const predominantMood = Object.entries(moodCounts).reduce((a, b) =>
        moodCounts[a[0]] > moodCounts[b[0]] ? a : b
    )[0];

    // Aplicar la clase de color correspondiente
    document.body.className = moodConfig[predominantMood].color;
}

// Reiniciar semana
function resetWeek() {
    if (confirm('¿Estás seguro de que quieres reiniciar los datos de la semana?')) {
        localStorage.removeItem('moodTracker');
        loadHistory();
        weeklySummary.classList.remove('show');
        document.body.className = '';
        showNotification('Datos reiniciados correctamente', '#6c757d');
    }
}

// Event Listeners
moodButtons.forEach(button => {
    button.addEventListener('click', () => {
        const mood = button.dataset.mood;
        registerMood(mood);
    });
});

resetBtn.addEventListener('click', resetWeek);

// Inicializar al cargar la página
init();