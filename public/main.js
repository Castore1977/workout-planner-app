// File: public/main.js

// Riferimenti agli elementi del DOM
const form = document.getElementById('workout-form');
const formSection = document.getElementById('form-section');
const resultsSection = document.getElementById('results-section');
const loadingIndicator = document.getElementById('loading-indicator');
const planOutput = document.getElementById('plan-output');
const errorMessage = document.getElementById('error-message');
const errorText = document.getElementById('error-text');
const resetButton = document.getElementById('reset-button');

// Event listener per l'invio del form
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Raccogli i dati dal form
    const formData = new FormData(form);
    const age = formData.get('age');
    const gender = formData.get('gender');
    const height = formData.get('height');
    const weight = formData.get('weight');
    const goal = formData.get('goal');
    const trainingDays = formData.get('training-days');
    const equipment = formData.get('equipment') || 'nessuna attrezzatura, solo corpo libero';

    // Validazione
    if (!age || !gender || !height || !weight || !goal || !trainingDays) {
        errorText.textContent = 'Per favore, compila tutti i campi richiesti.';
        errorMessage.classList.remove('hidden');
        errorMessage.scrollIntoView({ behavior: 'smooth' });
        return;
    }

    // Mostra la sezione dei risultati e il caricamento
    formSection.classList.add('hidden');
    resultsSection.classList.remove('hidden');
    loadingIndicator.classList.remove('hidden');
    errorMessage.classList.add('hidden');
    planOutput.innerHTML = '';

    try {
        const payload = { age, gender, height, weight, goal, trainingDays, equipment };

        // Chiama la nostra funzione serverless sicura
        const response = await fetch('/api/generate-plan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || `Errore HTTP: ${response.status}`);
        }

        const parsedData = await response.json();

        loadingIndicator.classList.add('hidden');
        renderPlan(parsedData.piano_allenamento);

    } catch (err) {
        console.error("Errore durante la generazione del piano:", err);
        loadingIndicator.classList.add('hidden');
        errorText.textContent = `Si è verificato un problema. Dettagli: ${err.message}. Riprova.`;
        errorMessage.classList.remove('hidden');
    }
});

// Funzione per renderizzare il piano di allenamento nel DOM
function renderPlan(plan) {
    planOutput.innerHTML = `
        <h2 class="text-3xl font-bold text-center mb-2 text-cyan-700">Ecco il Tuo Piano Settimanale!</h2>
        <p class="text-center text-slate-600 mb-8">Segui questo schema per raggiungere il tuo obiettivo. Buon allenamento!</p>
    `;

    const grid = document.createElement('div');
    grid.className = 'space-y-6';

    plan.forEach(day => {
        const dayCard = document.createElement('div');
        dayCard.className = 'bg-white p-6 rounded-xl shadow-md border border-slate-100';

        const isRestDay = day.focus.toLowerCase().includes('riposo');
        const headerColor = isRestDay ? 'bg-emerald-100 text-emerald-800' : 'bg-cyan-100 text-cyan-800';

        let exercisesHtml = '';
        if (day.esercizi && day.esercizi.length > 0) {
            exercisesHtml = '<ul class="mt-4 space-y-4">';
            day.esercizi.forEach(exercise => {
                exercisesHtml += `
                    <li class="p-4 bg-slate-50 rounded-lg">
                        <h4 class="font-semibold text-slate-800">${exercise.nome}</h4>
                        <p class="text-sm text-slate-600 mt-1">${exercise.descrizione}</p>
                        <p class="text-sm font-semibold text-cyan-700 mt-2">${exercise.serie_ripetizioni_durata}</p>
                    </li>
                `;
            });
            exercisesHtml += '</ul>';
        } else if (!isRestDay) {
             exercisesHtml = '<p class="mt-4 text-slate-500">Nessun esercizio specificato per oggi.</p>';
        }

        dayCard.innerHTML = `
            <div class="flex justify-between items-center">
                <h3 class="text-xl font-bold text-slate-800">${day.giorno}</h3>
                <span class="px-3 py-1 text-sm font-medium rounded-full ${headerColor}">${day.focus}</span>
            </div>
            ${exercisesHtml}
        `;

        grid.appendChild(dayCard);
    });
    planOutput.appendChild(grid);
}

// Event listener per il pulsante di reset
resetButton.addEventListener('click', () => {
    resultsSection.classList.add('hidden');
    formSection.classList.remove('hidden');
    planOutput.innerHTML = '';
    form.reset();
});