import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, History, MessageSquare, Calendar, Filter, X, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAuth } from '@/_core/hooks/useAuth';
import { getLoginUrl } from '@/const';
import { Link } from 'wouter';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Cronologia() {
  const { user, loading: authLoading } = useAuth();
  const [selectedSeed, setSelectedSeed] = useState<string>('all');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [conversationToDelete, setConversationToDelete] = useState<string | null>(null);
  
  const { data: conversations = [], isLoading, refetch } = trpc.conversation.list.useQuery(
    undefined,
    { enabled: !!user }
  );

  const deleteConversation = trpc.conversation.delete.useMutation({
    onSuccess: () => {
      toast.success('Conversazione eliminata con successo');
      refetch();
      setDeleteDialogOpen(false);
      setConversationToDelete(null);
    },
    onError: (error) => {
      toast.error('Errore nell\'eliminazione della conversazione');
      console.error(error);
    }
  });

  const handleDeleteClick = (conversationId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setConversationToDelete(conversationId);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (conversationToDelete) {
      deleteConversation.mutate({ conversationId: conversationToDelete });
    }
  };
  const { data: semi = [] } = trpc.narrative.getSemi.useQuery();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Accesso Richiesto</CardTitle>
            <CardDescription>
              Effettua l'accesso per visualizzare la cronologia delle conversazioni
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <a href={getLoginUrl()}>Accedi</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Filtra le conversazioni per Seme
  const filteredConversations = selectedSeed === 'all'
    ? conversations
    : conversations.filter(conv => conv.seedId === selectedSeed);

  const getSemeById = (seedId: string | null) => {
    if (!seedId) return null;
    return semi.find((s: any) => s.id === seedId);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('it-IT', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getConversationStats = (conv: any) => {
    // Conta i messaggi dalla conversazione
    return {
      messageCount: 0, // Verrà aggiornato quando carichiamo i messaggi
      lastUpdate: formatDate(conv.updatedAt)
    };
  };

  // Raggruppa conversazioni per mese
  const groupByMonth = (convs: any[]) => {
    const groups: Record<string, any[]> = {};
    
    convs.forEach(conv => {
      const date = new Date(conv.createdAt);
      const monthKey = date.toLocaleDateString('it-IT', { 
        month: 'long', 
        year: 'numeric' 
      });
      
      if (!groups[monthKey]) {
        groups[monthKey] = [];
      }
      groups[monthKey].push(conv);
    });
    
    return groups;
  };

  const groupedConversations = groupByMonth(filteredConversations);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card sticky top-0 z-10">
        <div className="container py-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <History className="w-8 h-8 text-primary" />
                <h1 className="text-4xl font-semibold">Cronologia</h1>
              </div>
              <p className="text-muted-foreground">
                Esplora tutte le tue conversazioni e ritrova i momenti significativi del tuo percorso
              </p>
            </div>
            <Link href="/">
              <Button variant="outline">
                Torna alla Chat
              </Button>
            </Link>
          </div>

          {/* Filtri */}
          <div className="mt-6 flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Filtra per Seme:</span>
            </div>
            <Select value={selectedSeed} onValueChange={setSelectedSeed}>
              <SelectTrigger className="w-[300px]">
                <SelectValue placeholder="Tutti i Semi" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tutti i Semi</SelectItem>
                <SelectItem value="none">Senza Seme</SelectItem>
                {semi.map((seme: any) => (
                  <SelectItem key={seme.id} value={seme.id}>
                    {seme.icona} {seme.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedSeed !== 'all' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelectedSeed('all')}
              >
                <X className="w-4 h-4 mr-1" />
                Rimuovi filtro
              </Button>
            )}
            <div className="ml-auto text-sm text-muted-foreground">
              {filteredConversations.length} {filteredConversations.length === 1 ? 'conversazione' : 'conversazioni'}
            </div>
          </div>
        </div>
      </div>

      <div className="container py-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filteredConversations.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <MessageSquare className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">
                {selectedSeed === 'all' 
                  ? 'Nessuna Conversazione'
                  : 'Nessuna Conversazione con questo Seme'}
              </h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                {selectedSeed === 'all'
                  ? 'Inizia una nuova conversazione per cominciare il tuo viaggio narrativo.'
                  : 'Prova a selezionare un altro Seme o rimuovi il filtro.'}
              </p>
              <Link href="/">
                <Button className="mt-4">
                  Inizia una Conversazione
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedConversations).map(([month, convs]) => (
              <div key={month}>
                <h2 className="text-2xl font-semibold mb-4 capitalize">{month}</h2>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {convs.map((conv: any) => {
                    const seme = getSemeById(conv.seedId);
                    const stats = getConversationStats(conv);
                    
                    return (
                      <div key={conv.id} className="relative group">
                        <Link href={`/?conversation=${conv.conversationId}`}>
                          <Card className="hover:bg-accent/50 transition-colors cursor-pointer h-full">
                            <CardHeader>
                              <div className="flex items-start justify-between gap-2">
                                <CardTitle className="text-lg line-clamp-2">
                                  {conv.title}
                                </CardTitle>
                                <div className="flex items-center gap-2">
                                  {seme && (
                                    <span className="text-2xl shrink-0" title={seme.nome}>
                                      {seme.icona}
                                    </span>
                                  )}
                                </div>
                              </div>
                            <CardDescription className="flex items-center gap-2 text-xs">
                              <Calendar className="w-3 h-3" />
                              {stats.lastUpdate}
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            {seme && (
                              <Badge variant="outline" className="mb-3">
                                {seme.nome}
                              </Badge>
                            )}
                            <p className="text-sm text-muted-foreground narrative-text line-clamp-3">
                              {seme?.prompt_base || 'Conversazione libera'}
                            </p>
                          </CardContent>
                        </Card>
                      </Link>
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                        onClick={(e) => handleDeleteClick(conv.conversationId, e)}
                        title="Elimina conversazione"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Dialog di conferma eliminazione */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Conferma Eliminazione</AlertDialogTitle>
            <AlertDialogDescription>
              Sei sicuro di voler eliminare questa conversazione? Questa azione non può essere annullata.
              Tutti i messaggi associati verranno eliminati permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annulla</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Elimina
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
