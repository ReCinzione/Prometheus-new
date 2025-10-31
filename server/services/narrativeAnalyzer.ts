import { ARCHETIPI } from '../../shared/narrative';
import { ollamaService } from './ollamaService';
import type { Message } from '../../drizzle/schema';

interface SynthesisResult {
  themes: string[];
  dominantArchetypes: string[];
  synthesisText: string;
  userStory: string;
}

/**
 * Analizzatore narrativo per rilevare archetipi e generare sintesi
 */
export class NarrativeAnalyzer {
  /**
   * Rileva l'archetipo dominante da un testo
   */
  async detectArchetype(text: string): Promise<string> {
    // Analisi semplificata basata su parole chiave
    // In produzione, si potrebbe usare Ollama per un'analisi più sofisticata
    
    const keywords = {
      'Il Viandante': ['ricerca', 'esplorare', 'viaggio', 'scoprire', 'cammino', 'strada'],
      'Il Custode': ['proteggere', 'custodire', 'preservare', 'cura', 'guida'],
      'L\'Alchimista': ['trasformare', 'cambiare', 'trasmutare', 'evoluzione', 'metamorfosi'],
      'La Sentinella': ['osservare', 'vigilare', 'consapevole', 'attento', 'guardare'],
      'Il Sognatore': ['immaginare', 'sogno', 'visione', 'possibilità', 'fantasia'],
      'Il Guaritore': ['guarire', 'rinascita', 'dolore', 'crescita', 'comprensione'],
      'Il Ribelle': ['sfidare', 'rompere', 'cambiamento', 'ribellione', 'nuovo'],
      'Il Saggio': ['saggezza', 'conoscenza', 'comprendere', 'introspezione', 'profondo']
    };

    const lowerText = text.toLowerCase();
    const scores: Record<string, number> = {};

    for (const [archetype, words] of Object.entries(keywords)) {
      scores[archetype] = 0;
      for (const word of words) {
        if (lowerText.includes(word)) {
          scores[archetype]++;
        }
      }
    }

    // Trova l'archetipo con il punteggio più alto
    let maxScore = 0;
    let dominantArchetype = 'Il Viandante'; // default

    for (const [archetype, score] of Object.entries(scores)) {
      if (score > maxScore) {
        maxScore = score;
        dominantArchetype = archetype;
      }
    }

    return dominantArchetype;
  }

  /**
   * Genera una sintesi narrativa da un insieme di conversazioni
   */
  async generateSynthesis(
    conversationMessages: Message[][]
  ): Promise<SynthesisResult> {
    // Estrai tutto il testo dalle conversazioni
    const allText = conversationMessages
      .flat()
      .map(msg => msg.content)
      .join('\n\n');

    const prompt = `Analizza queste conversazioni e genera una sintesi narrativa poetica.

CONVERSAZIONI:
${allText}

COMPITO:
1. Identifica 3-5 temi ricorrenti
2. Determina archetipi dominanti (tra: Il Viandante, Il Custode, L'Alchimista, La Sentinella, Il Sognatore, Il Guaritore, Il Ribelle, Il Saggio)
3. Scrivi una sintesi poetica di 150-200 parole che catturi l'essenza del percorso
4. Estrai una "user story" in una frase

Rispondi in formato JSON:
{
  "themes": ["tema1", "tema2", "tema3"],
  "dominant_archetypes": ["archetipo1", "archetipo2"],
  "synthesis_text": "testo poetico della sintesi...",
  "user_story": "frase che riassume il viaggio"
}`;

    try {
      const response = await ollamaService.generateResponse(prompt, [], '');
      
      // Prova a parsare la risposta JSON
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          themes: parsed.themes || [],
          dominantArchetypes: parsed.dominant_archetypes || [],
          synthesisText: parsed.synthesis_text || '',
          userStory: parsed.user_story || ''
        };
      }

      // Fallback se il parsing JSON fallisce
      return {
        themes: ['Esplorazione interiore', 'Trasformazione', 'Consapevolezza'],
        dominantArchetypes: ['Il Viandante', 'L\'Alchimista'],
        synthesisText: response.substring(0, 500),
        userStory: 'Un percorso di scoperta e trasformazione personale'
      };
    } catch (error) {
      console.error('[NarrativeAnalyzer] Error generating synthesis:', error);
      throw error;
    }
  }

  /**
   * Aggiorna il profilo archetipico con un nuovo archetipo rilevato
   */
  updateArchetypeProfile(
    currentCounts: Record<string, number>,
    newArchetype: string
  ): { counts: Record<string, number>; dominant: string } {
    const counts = { ...currentCounts };
    counts[newArchetype] = (counts[newArchetype] || 0) + 1;

    // Trova l'archetipo dominante
    let maxCount = 0;
    let dominant = newArchetype;

    for (const [archetype, count] of Object.entries(counts)) {
      if (count > maxCount) {
        maxCount = count;
        dominant = archetype;
      }
    }

    return { counts, dominant };
  }
}

export const narrativeAnalyzer = new NarrativeAnalyzer();
