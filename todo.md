# Prometheus - Specchio Narrativo TODO

## Struttura Dati
- [x] Implementare i 24 Semi narrativi con icone e colori
- [x] Implementare gli 8 Archetipi con badge e descrizioni
- [x] Creare modelli TypeScript per Message, Conversation, NarrativeSynthesis, ArchetypeProfile, UserNarrative

## Backend
- [x] Creare schema database per conversazioni, messaggi, sintesi narrative
- [x] Implementare servizio di integrazione con Ollama locale
- [x] Implementare analizzatore narrativo per rilevamento archetipi
- [x] Implementare endpoint tRPC per invio messaggi chat
- [x] Implementare endpoint tRPC per generazione sintesi narrative
- [x] Implementare sistema MCP per gestione contesto memoria

## Frontend
- [x] Creare interfaccia chat principale (stile ChatGPT)
- [x] Implementare sidebar con lista conversazioni
- [x] Implementare area chat con messaggi
- [x] Implementare storage database per persistenza
- [x] Implementare logica trigger sintesi ogni 10 conversazioni
- [x] Creare pagina timeline sintesi narrative
- [x] Implementare visualizzazione profilo archetipico
- [x] Implementare selezione Semi per nuove conversazioni

## Integrazione
- [x] Configurare chiamate a Ollama locale (qwen2.5:7b-instruct)
- [x] Implementare costruzione prompt con contesto MCP
- [x] Implementare sistema di notifiche per nuove sintesi

## Documentazione
- [x] Creare guida utente per installazione Ollama
- [x] Documentare processo di avvio applicazione
- [x] Documentare architettura e flusso dati

## Nuove Funzionalità
- [x] Creare pagina Cronologia per visualizzare tutte le conversazioni
- [x] Implementare filtri per Seme tematico nella Cronologia
- [x] Aggiungere navigazione alla pagina Cronologia
- [x] Mostrare dettagli conversazione (data, numero messaggi, Seme associato)

## Eliminazione Conversazioni
- [x] Implementare endpoint tRPC per eliminare conversazioni
- [x] Implementare endpoint tRPC per eliminare messaggi associati
- [x] Aggiungere pulsante elimina nelle card della Cronologia
- [x] Implementare dialog di conferma prima dell'eliminazione
- [x] Aggiornare la lista dopo l'eliminazione
