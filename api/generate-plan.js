// File: api/generate-plan.js

export default async function handler(request, response) {
  // 1. Accetta solo richieste POST
  if (request.method !== 'POST') {
    return response.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    // 2. Prendi i dati inviati dal frontend
    const { age, gender, height, weight, goal, trainingDays, equipment } = request.body;
    const geminiApiKey = process.env.GEMINI_API_KEY;

    if (!geminiApiKey) {
      return response.status(500).json({ message: "La chiave API non è configurata sul server." });
    }

    // 3. Costruisci il prompt (lo stesso di prima)
    const prompt = `
      Sei un esperto personal trainer. Crea un piano di allenamento settimanale dettagliato e bilanciato per una persona con queste caratteristiche:
      - Età: ${age}
      - Sesso: ${gender}
      - Altezza: ${height} cm
      - Peso: ${weight} kg
      - Obiettivo principale: ${goal}
      - Giorni di allenamento desiderati: ${trainingDays} giorni a settimana
      - Attrezzatura disponibile: ${equipment}. Se l'attrezzatura è 'nessuna attrezzatura, solo corpo libero', crea un piano di allenamento esclusivamente a corpo libero. Altrimenti, integra l'attrezzatura menzionata in modo intelligente.

      Il piano deve includere esattamente ${trainingDays} giorni di allenamento e i restanti giorni devono essere di riposo attivo o completo.
      La risposta DEVE essere un oggetto JSON con una singola chiave "piano_allenamento". Questa chiave deve contenere un array di oggetti, dove ogni oggetto rappresenta un giorno e ha le seguenti proprietà:
      - "giorno": Il giorno della settimana (es. "Lunedì").
      - "focus": Il focus dell'allenamento di quel giorno (es. "Total Body", "Gambe e Glutei", "Riposo").
      - "esercizi": Un array di oggetti, dove ogni oggetto rappresenta un esercizio e contiene:
          - "nome": Il nome dell'esercizio (es. "Squat a corpo libero").
          - "descrizione": Una breve ma chiara descrizione di come eseguire l'esercizio correttamente.
          - "serie_ripetizioni_durata": Indicazioni precise su serie, ripetizioni o durata (es. "3 serie da 12 ripetizioni", "30 secondi di esercizio, 30 di riposo").

      Se un giorno è di riposo, l'array "esercizi" può essere vuoto o contenere suggerimenti per il riposo attivo come "Camminata leggera per 30 minuti".
      Fornisci una risposta che sia ESCLUSIVAMENTE il JSON, senza testo introduttivo o conclusivo.
    `;

    // 4. Chiama l'API di Gemini
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiApiKey}`;
    const geminiResponse = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
        }
      })
    });

    if (!geminiResponse.ok) {
      const errorBody = await geminiResponse.text();
      console.error("Errore da API Gemini:", errorBody);
      throw new Error(`Errore API Gemini: ${geminiResponse.status}`);
    }

    const result = await geminiResponse.json();
    const jsonText = result.candidates[0].content.parts[0].text;
    const parsedData = JSON.parse(jsonText);

    // 5. Invia il risultato al frontend
    return response.status(200).json(parsedData);

  } catch (error) {
    console.error('Errore nella serverless function:', error);
    return response.status(500).json({ message: 'Errore interno del server.', details: error.message });
  }
}