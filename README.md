# Prometheus - Specchio Narrativo

Un'applicazione web che funziona come uno "specchio narrativo" - un sistema di chat persistente che costruisce memoria narrativa dell'utente nel tempo, usando archetipi come lenti interpretative.

## Caratteristiche Principali

- **24 Semi Narrativi**: Temi per esplorare la propria storia
- **8 Archetipi**: Lenti interpretative (Il Viandante, Il Custode, L'Alchimista, La Sentinella, Il Sognatore, Il Guaritore, Il Ribelle, Il Saggio)
- **Sintesi Automatiche**: Ogni 10 conversazioni viene generata una sintesi narrativa poetica
- **Profilo Archetipico**: Tracciamento degli archetipi dominanti nel tempo
- **AI Locale**: Utilizza Ollama con il modello qwen2.5:7b-instruct

## Stack Tecnologico

### Frontend
- React 19 + TypeScript
- Tailwind CSS 4
- shadcn/ui components
- tRPC 11 per type-safe API calls
- Wouter per routing

### Backend
- Express 4 + tRPC
- Drizzle ORM
- MySQL/TiDB database
- Integrazione con Ollama locale

### AI
- Ollama (locale)
- Modello: qwen2.5:7b-instruct

## Prerequisiti

### 1. Installare Ollama

**macOS/Linux:**
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

**Windows:**
Scarica da [ollama.com](https://ollama.com)

### 2. Scaricare il modello

```bash
ollama pull qwen2.5:7b-instruct
```

### 3. Verificare l'installazione

```bash
ollama list
```

Dovresti vedere `qwen2.5:7b-instruct` nell'elenco.

## Installazione e Avvio

### 1. Installare le dipendenze

```bash
pnpm install
```

### 2. Configurare il database

```bash
pnpm db:push
```

### 3. Avviare il server di sviluppo

```bash
pnpm dev
```

L'applicazione sarà disponibile su `http://localhost:3000`

## Struttura del Progetto

```
prometheus/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── components/
│   │   │   └── chat/      # Componenti chat (ChatLayout, Sidebar, ChatArea)
│   │   ├── pages/         # Pagine (Home, Memoria)
│   │   └── lib/           # Utilities e configurazione tRPC
├── server/                # Backend Express + tRPC
│   ├── services/          # Servizi (OllamaService, NarrativeAnalyzer)
│   ├── routers.ts         # Router tRPC
│   └── db.ts              # Helper database
├── drizzle/               # Schema database
│   └── schema.ts
└── shared/                # Codice condiviso
    └── narrative.ts       # Definizioni Semi e Archetipi
```

## API Endpoints (tRPC)

### Narrative
- `narrative.getSemi` - Ottieni i 24 Semi Narrativi
- `narrative.getArchetipi` - Ottieni gli 8 Archetipi
- `narrative.getProfile` - Ottieni il profilo archetipico dell'utente
- `narrative.getSyntheses` - Ottieni le sintesi narrative
- `narrative.generateSynthesis` - Genera una nuova sintesi

### Conversation
- `conversation.list` - Lista tutte le conversazioni
- `conversation.get` - Ottieni una conversazione specifica
- `conversation.create` - Crea una nuova conversazione
- `conversation.updateTitle` - Aggiorna il titolo di una conversazione

### Chat
- `chat.send` - Invia un messaggio e ricevi risposta da Ollama
- `chat.checkSynthesisTrigger` - Verifica se è necessaria una sintesi

### Ollama
- `ollama.checkStatus` - Verifica lo stato di Ollama

## Schema Database

### Tabelle Principali

- **users**: Utenti autenticati
- **conversations**: Sessioni di chat
- **messages**: Messaggi individuali (user/assistant)
- **narrativeSyntheses**: Sintesi narrative generate ogni 10 conversazioni
- **archetypeProfiles**: Profili archetipici degli utenti

## Funzionamento

### 1. Conversazione

Quando l'utente invia un messaggio:
1. Il messaggio viene salvato nel database
2. Viene recuperato il contesto dalle ultime 3 conversazioni
3. OllamaService costruisce un prompt con sistema, contesto e storia
4. Ollama genera una risposta poetica
5. NarrativeAnalyzer rileva l'archetipo dominante
6. La risposta viene salvata con l'archetipo rilevato
7. Il profilo archetipico dell'utente viene aggiornato

### 2. Sintesi Narrativa

Ogni 10 conversazioni:
1. Viene triggerato automaticamente il processo di sintesi
2. NarrativeAnalyzer analizza le ultime 10 conversazioni
3. Ollama genera una sintesi poetica con temi e archetipi
4. La sintesi viene salvata e mostrata nella pagina Memoria

### 3. Profilo Archetipico

Il profilo archetipico viene aggiornato ad ogni messaggio:
- Conta le occorrenze di ogni archetipo
- Determina l'archetipo dominante
- Visualizza la distribuzione nella pagina Memoria

## Personalizzazione

### Modificare i Semi Narrativi

Edita `shared/narrative.ts` per aggiungere o modificare i Semi.

### Modificare gli Archetipi

Edita `shared/narrative.ts` per aggiungere o modificare gli Archetipi.

### Modificare il Prompt di Sistema

Edita `server/services/ollamaService.ts` nella funzione `buildPrompt`.

### Modificare la Logica di Rilevamento Archetipi

Edita `server/services/narrativeAnalyzer.ts` nella funzione `detectArchetype`.

## Note Tecniche

### Integrazione Ollama

L'applicazione comunica con Ollama tramite CLI usando `child_process.exec`. Assicurati che Ollama sia in esecuzione e accessibile dal PATH.

### Gestione Errori

Se Ollama non è disponibile, l'applicazione mostrerà un errore chiaro all'utente. Verifica lo stato con l'endpoint `ollama.checkStatus`.

### Performance

Il modello qwen2.5:7b-instruct richiede circa 4.7 GB di RAM. Le risposte impiegano tipicamente 5-15 secondi a seconda dell'hardware.

## Troubleshooting

### Ollama non risponde

```bash
# Verifica che Ollama sia in esecuzione
ollama list

# Riavvia Ollama se necessario
ollama serve
```

### Errori di database

```bash
# Rigenera lo schema
pnpm db:push
```

### Errori TypeScript

```bash
# Rigenera i tipi tRPC
pnpm dev
```

## Licenza

Questo progetto è stato creato come parte del sistema Manus.

## Supporto

Per domande o problemi, consulta la documentazione Manus o contatta il supporto.
