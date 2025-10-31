# Prometheus - Specchio Narrativo

**Guida Utente**

## Cos'è Prometheus

Prometheus è uno specchio narrativo che costruisce la memoria della tua storia nel tempo attraverso conversazioni significative. L'applicazione utilizza intelligenza artificiale locale per riflettere i tuoi pensieri attraverso immagini poetiche e metafore, aiutandoti a esplorare il tuo percorso interiore.

## Powered by Manus

Prometheus è costruito con tecnologie all'avanguardia che garantiscono prestazioni eccellenti e scalabilità:

**Frontend**: React 19 con TypeScript per un'interfaccia utente moderna e reattiva, Tailwind CSS 4 per uno stile elegante e personalizzabile, tRPC 11 per comunicazioni type-safe tra client e server.

**Backend**: Express 4 con tRPC per API robuste e type-safe, integrazione con Ollama per elaborazione AI locale, Drizzle ORM per gestione efficiente del database.

**Database**: MySQL/TiDB per storage affidabile e scalabile delle conversazioni, messaggi e sintesi narrative.

**Autenticazione**: Sistema OAuth Manus integrato per accesso sicuro e gestione utenti.

**Deployment**: Infrastruttura auto-scaling con CDN globale per prestazioni ottimali ovunque tu sia.

## Prerequisiti: Installazione di Ollama

Prima di utilizzare Prometheus, devi installare Ollama sul tuo computer locale. Ollama è il motore AI che alimenta le risposte narrative di Prometheus.

### Installazione su macOS/Linux

Apri il terminale ed esegui:

```bash
curl -fsSL https://ollama.com/install.sh | sh
```

### Installazione su Windows

Scarica l'installer da [ollama.com](https://ollama.com) e segui le istruzioni.

### Scaricare il modello richiesto

Dopo aver installato Ollama, scarica il modello necessario:

```bash
ollama pull qwen2.5:7b-instruct
```

Questo comando scaricherà il modello AI (circa 4.7 GB). Il download potrebbe richiedere alcuni minuti a seconda della tua connessione internet.

### Verificare l'installazione

Per verificare che Ollama sia installato correttamente:

```bash
ollama list
```

Dovresti vedere `qwen2.5:7b-instruct` nell'elenco dei modelli disponibili.

## Usare Prometheus

### Iniziare una conversazione

Clicca "Nuova Chat" nella barra laterale per avviare una nuova conversazione. Puoi iniziare condividendo un pensiero, un ricordo o una riflessione personale.

### Esplorare con i Semi Narrativi

Clicca l'icona "✨" accanto a "Nuova Chat" per scegliere uno dei 24 Semi Narrativi. Ogni seme rappresenta un tema specifico per guidare la tua esplorazione interiore, come "La Radice Dimenticata" o "Il Sogno che Ti Insegue".

### Conversare con Prometheus

Scrivi i tuoi pensieri nell'area di testo in basso. Prometheus risponderà con riflessioni poetiche che rispecchiano ciò che condividi, senza giudicare o consigliare. Ogni risposta viene analizzata per identificare l'archetipo dominante che emerge dalla narrazione.

### Scoprire la tua Memoria Narrativa

Clicca l'icona del libro "📖" nell'intestazione della sidebar per accedere alla pagina Memoria. Qui troverai:

**Profilo Archetipico**: Gli archetipi che emergono dalle tue conversazioni (Il Viandante, Il Custode, L'Alchimista, La Sentinella, Il Sognatore, Il Guaritore, Il Ribelle, Il Saggio).

**Timeline delle Sintesi**: Ogni dieci conversazioni, Prometheus genera automaticamente una sintesi narrativa poetica che cattura l'essenza del tuo percorso, identificando temi ricorrenti e archetipi dominanti.

## Gestire Prometheus

### Impostazioni e Personalizzazione

Accedi al pannello Management UI (icona nell'intestazione) per:

**Settings → General**: Modificare il nome e il logo dell'applicazione.

**Database**: Visualizzare e gestire i dati delle conversazioni direttamente nel database.

**Dashboard**: Monitorare lo stato dell'applicazione e le statistiche d'uso.

### Privacy e Sicurezza

Tutte le conversazioni sono memorizzate nel database cloud sicuro. L'elaborazione AI avviene localmente sul tuo computer tramite Ollama, garantendo che i tuoi pensieri rimangano privati.

## Prossimi Passi

Inizia la tua prima conversazione condividendo un pensiero o un ricordo significativo. Lascia che Prometheus rifletta le tue parole e scopri quali archetipi emergono dalla tua narrazione. Man mano che continui a conversare, la tua memoria narrativa si arricchirà, rivelando pattern e temi ricorrenti del tuo percorso interiore.
