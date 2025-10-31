import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

/**
 * Servizio per interagire con Ollama locale
 * Modello: qwen2.5:7b-instruct
 */
export class OllamaService {
  private model = 'qwen2.5:7b-instruct';

  /**
   * Genera una risposta usando Ollama con contesto narrativo
   */
  async generateResponse(
    userMessage: string,
    conversationHistory: Message[] = [],
    narrativeContext: string = ''
  ): Promise<string> {
    const prompt = this.buildPrompt(userMessage, conversationHistory, narrativeContext);
    
    try {
      const response = await this.callOllama(prompt);
      return response;
    } catch (error) {
      console.error('[Ollama] Error generating response:', error);
      throw new Error('Impossibile generare una risposta. Assicurati che Ollama sia in esecuzione.');
    }
  }

  /**
   * Costruisce il prompt completo con sistema, contesto e storia
   */
  private buildPrompt(
    message: string,
    history: Message[],
    context: string
  ): string {
    const systemPrompt = `Tu sei Prometheus, uno specchio narrativo.
Non consigli, non interpreti, non giudichi.
Rifletti ciò che l'utente condivide attraverso immagini poetiche,
metafore, domande che aprono spazi di riflessione.

Non dare soluzioni. Evoca. Rifletti. Domanda.`;

    let fullPrompt = systemPrompt + '\n\n';

    if (context) {
      fullPrompt += `MEMORIA NARRATIVA DELL'UTENTE:\n${context}\n\n---\n\n`;
    }

    if (history.length > 0) {
      fullPrompt += 'CONVERSAZIONE ATTUALE:\n';
      // Prendi gli ultimi 5 messaggi per contesto
      const recentHistory = history.slice(-5);
      for (const msg of recentHistory) {
        const role = msg.role === 'user' ? 'Utente' : 'Tu';
        fullPrompt += `${role}: ${msg.content}\n`;
      }
      fullPrompt += '\n---\n\n';
    }

    fullPrompt += `NUOVO MESSAGGIO UTENTE:\n${message}\n`;

    return fullPrompt;
  }

  /**
   * Chiama Ollama CLI per generare una risposta
   */
  private async callOllama(prompt: string): Promise<string> {
    // Escape delle virgolette nel prompt
    const escapedPrompt = prompt.replace(/"/g, '\\"').replace(/\n/g, '\\n');
    
    const command = `echo "${escapedPrompt}" | ollama run ${this.model}`;
    
    try {
      const { stdout, stderr } = await execAsync(command, {
        timeout: 60000, // 60 secondi di timeout
        maxBuffer: 1024 * 1024 * 10 // 10MB buffer
      });

      if (stderr && !stderr.includes('pulling')) {
        console.warn('[Ollama] Warning:', stderr);
      }

      return stdout.trim();
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        throw new Error('Ollama non è installato o non è nel PATH');
      }
      throw error;
    }
  }

  /**
   * Verifica se Ollama è disponibile e il modello è scaricato
   */
  async checkAvailability(): Promise<{ available: boolean; message: string }> {
    try {
      const { stdout } = await execAsync('ollama list');
      
      if (stdout.includes(this.model)) {
        return {
          available: true,
          message: `Ollama è disponibile con il modello ${this.model}`
        };
      } else {
        return {
          available: false,
          message: `Il modello ${this.model} non è installato. Esegui: ollama pull ${this.model}`
        };
      }
    } catch (error) {
      return {
        available: false,
        message: 'Ollama non è installato o non è in esecuzione'
      };
    }
  }
}

export const ollamaService = new OllamaService();
