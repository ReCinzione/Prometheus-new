import { useState, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import Sidebar from './Sidebar';
import ChatArea from './ChatArea';
import { toast } from 'sonner';
import { useLocation } from 'wouter';

export default function ChatLayout() {
  const [location] = useLocation();
  const [currentConvId, setCurrentConvId] = useState<string | null>(null);
  
  // Gestisci apertura conversazione da URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const convId = params.get('conversation');
    if (convId) {
      setCurrentConvId(convId);
    }
  }, [location]);
  
  const { data: conversations = [], refetch: refetchConversations } = trpc.conversation.list.useQuery();
  const { data: currentConversation, refetch: refetchMessages } = trpc.conversation.get.useQuery(
    { conversationId: currentConvId! },
    { enabled: !!currentConvId }
  );

  const createConversation = trpc.conversation.create.useMutation({
    onSuccess: (data) => {
      setCurrentConvId(data.conversationId);
      refetchConversations();
    },
    onError: (error) => {
      toast.error('Errore nella creazione della conversazione');
      console.error(error);
    }
  });

  const sendMessage = trpc.chat.send.useMutation({
    onSuccess: () => {
      refetchMessages();
      refetchConversations();
    },
    onError: (error) => {
      toast.error('Errore nell\'invio del messaggio');
      console.error(error);
    }
  });

  // Controlla se è necessario generare una sintesi
  const { data: synthesisTrigger } = trpc.chat.checkSynthesisTrigger.useQuery(
    undefined,
    { refetchInterval: 30000 } // Controlla ogni 30 secondi
  );

  const generateSynthesis = trpc.narrative.generateSynthesis.useMutation({
    onSuccess: () => {
      toast.success('È emerso un nuovo capitolo della tua storia', {
        description: 'Visita la pagina Memoria per scoprirlo'
      });
    }
  });

  useEffect(() => {
    if (synthesisTrigger?.shouldTrigger && conversations.length >= 10) {
      // Prendi le ultime 10 conversazioni
      const last10 = conversations.slice(0, 10).map(c => c.conversationId);
      generateSynthesis.mutate({ conversationIds: last10 });
    }
  }, [synthesisTrigger]);

  const handleNewConversation = (seedId?: string) => {
    createConversation.mutate({
      title: 'Nuova conversazione',
      seedId
    });
  };

  const handleSendMessage = async (message: string) => {
    if (!currentConvId) return;
    
    sendMessage.mutate({
      conversationId: currentConvId,
      message
    });
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar 
        conversations={conversations}
        currentId={currentConvId}
        onSelect={setCurrentConvId}
        onNew={handleNewConversation}
      />
      <ChatArea 
        conversation={currentConversation}
        onSend={handleSendMessage}
        isLoading={sendMessage.isPending}
      />
    </div>
  );
}
