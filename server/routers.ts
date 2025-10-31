import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { systemRouter } from "./_core/systemRouter";
import { z } from "zod";
import * as db from "./db";
import { ollamaService } from "./services/ollamaService";
import { narrativeAnalyzer } from "./services/narrativeAnalyzer";
import { SEMI, ARCHETIPI } from "../shared/narrative";

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Router per i dati narrativi (Semi e Archetipi)
  narrative: router({
    getSemi: publicProcedure.query(() => {
      return SEMI;
    }),

    getArchetipi: publicProcedure.query(() => {
      return ARCHETIPI;
    }),

    getProfile: protectedProcedure.query(async ({ ctx }) => {
      const profile = await db.getArchetypeProfile(ctx.user.id);
      return profile || {
        archetypeCounts: {},
        dominantArchetype: null,
        lastUpdated: new Date()
      };
    }),

    getSyntheses: protectedProcedure.query(async ({ ctx }) => {
      return await db.getSynthesesByUserId(ctx.user.id);
    }),

    generateSynthesis: protectedProcedure
      .input(z.object({
        conversationIds: z.array(z.string())
      }))
      .mutation(async ({ ctx, input }) => {
        // Recupera i messaggi per ogni conversazione
        const conversationMessages = await Promise.all(
          input.conversationIds.map(id => db.getMessagesByConversationId(id))
        );

        // Genera la sintesi
        const synthesis = await narrativeAnalyzer.generateSynthesis(conversationMessages);

        // Salva la sintesi nel database
        const conversationCount = await db.getConversationCount(ctx.user.id);
        const rangeEnd = conversationCount;
        const rangeStart = Math.max(1, rangeEnd - 9);

        const saved = await db.createNarrativeSynthesis({
          synthesisId: crypto.randomUUID(),
          userId: ctx.user.id,
          conversationRangeStart: rangeStart,
          conversationRangeEnd: rangeEnd,
          themes: synthesis.themes,
          dominantArchetypes: synthesis.dominantArchetypes,
          synthesisText: synthesis.synthesisText,
          userStory: synthesis.userStory
        });

        return saved;
      })
  }),

  // Router per le conversazioni
  conversation: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getConversationsByUserId(ctx.user.id);
    }),

    get: protectedProcedure
      .input(z.object({ conversationId: z.string() }))
      .query(async ({ input }) => {
        const conversation = await db.getConversationById(input.conversationId);
        if (!conversation) return null;

        const messages = await db.getMessagesByConversationId(input.conversationId);
        return {
          ...conversation,
          messages
        };
      }),

    create: protectedProcedure
      .input(z.object({
        title: z.string(),
        seedId: z.string().optional()
      }))
      .mutation(async ({ ctx, input }) => {
        const conversationId = crypto.randomUUID();
        
        const conversation = await db.createConversation({
          userId: ctx.user.id,
          conversationId,
          title: input.title,
          seedId: input.seedId
        });

        return conversation;
      }),

    updateTitle: protectedProcedure
      .input(z.object({
        conversationId: z.string(),
        title: z.string()
      }))
      .mutation(async ({ input }) => {
        await db.updateConversation(input.conversationId, {
          title: input.title
        });
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({
        conversationId: z.string()
      }))
      .mutation(async ({ ctx, input }) => {
        // Verifica che la conversazione appartenga all'utente
        const conversation = await db.getConversationById(input.conversationId);
        if (!conversation) {
          throw new Error('Conversazione non trovata');
        }
        if (conversation.userId !== ctx.user.id) {
          throw new Error('Non autorizzato');
        }

        // Elimina la conversazione e i messaggi associati
        await db.deleteConversation(input.conversationId);
        return { success: true };
      })
  }),

  // Router per i messaggi e la chat
  chat: router({
    send: protectedProcedure
      .input(z.object({
        conversationId: z.string(),
        message: z.string()
      }))
      .mutation(async ({ ctx, input }) => {
        // Recupera la conversazione e i messaggi precedenti
        const conversation = await db.getConversationById(input.conversationId);
        if (!conversation) {
          throw new Error('Conversazione non trovata');
        }

        const previousMessages = await db.getMessagesByConversationId(input.conversationId);

        // Salva il messaggio dell'utente
        const userMessage = await db.createMessage({
          messageId: crypto.randomUUID(),
          conversationId: input.conversationId,
          role: 'user',
          content: input.message
        });

        // Costruisci la storia della conversazione per Ollama
        const history = previousMessages.map(msg => ({
          role: msg.role,
          content: msg.content
        }));

        // Recupera il contesto narrativo (ultime 3 conversazioni)
        const recentConversations = await db.getConversationsByUserId(ctx.user.id);
        const recentConvIds = recentConversations.slice(0, 3).map(c => c.conversationId);
        
        let narrativeContext = '';
        if (recentConvIds.length > 0) {
          const recentMessages = await Promise.all(
            recentConvIds.map(id => db.getMessagesByConversationId(id))
          );
          narrativeContext = recentMessages
            .flat()
            .slice(-10)
            .map(m => `${m.role}: ${m.content}`)
            .join('\n');
        }

        // Genera risposta con Ollama
        const response = await ollamaService.generateResponse(
          input.message,
          history,
          narrativeContext
        );

        // Rileva archetipo
        const archetype = await narrativeAnalyzer.detectArchetype(response);

        // Salva la risposta dell'assistente
        const assistantMessage = await db.createMessage({
          messageId: crypto.randomUUID(),
          conversationId: input.conversationId,
          role: 'assistant',
          content: response,
          archetypeDetected: archetype
        });

        // Aggiorna il profilo archetipico
        const currentProfile = await db.getArchetypeProfile(ctx.user.id);
        const currentCounts = currentProfile?.archetypeCounts || {};
        const updated = narrativeAnalyzer.updateArchetypeProfile(currentCounts, archetype);

        await db.upsertArchetypeProfile({
          userId: ctx.user.id,
          archetypeCounts: updated.counts,
          dominantArchetype: updated.dominant
        });

        // Aggiorna timestamp conversazione
        await db.updateConversation(input.conversationId, {
          updatedAt: new Date()
        });

        return {
          userMessage,
          assistantMessage
        };
      }),

    checkSynthesisTrigger: protectedProcedure.query(async ({ ctx }) => {
      const count = await db.getConversationCount(ctx.user.id);
      const syntheses = await db.getSynthesesByUserId(ctx.user.id);
      
      // Trigger ogni 10 conversazioni
      const shouldTrigger = count > 0 && count % 10 === 0;
      const lastSynthesisCount = syntheses.length > 0 
        ? syntheses[0].conversationRangeEnd 
        : 0;
      
      return {
        shouldTrigger: shouldTrigger && count > lastSynthesisCount,
        conversationCount: count
      };
    })
  }),

  // Router per verificare lo stato di Ollama
  ollama: router({
    checkStatus: publicProcedure.query(async () => {
      return await ollamaService.checkAvailability();
    })
  })
});

export type AppRouter = typeof appRouter;
