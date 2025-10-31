import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus, MessageSquare, Sparkles, BookOpen, History } from 'lucide-react';
import { Link } from 'wouter';
import { trpc } from '@/lib/trpc';
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from '@/lib/utils';

interface SidebarProps {
  conversations: any[];
  currentId: string | null;
  onSelect: (id: string) => void;
  onNew: (seedId?: string) => void;
}

export default function Sidebar({ conversations, currentId, onSelect, onNew }: SidebarProps) {
  const [showSeedDialog, setShowSeedDialog] = useState(false);
  const { data: semi = [] } = trpc.narrative.getSemi.useQuery();

  const handleNewWithSeed = (seedId: string) => {
    onNew(seedId);
    setShowSeedDialog(false);
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Oggi';
    if (days === 1) return 'Ieri';
    if (days < 7) return `${days} giorni fa`;
    return new Date(date).toLocaleDateString('it-IT', { 
      day: 'numeric', 
      month: 'short' 
    });
  };

  return (
    <div className="w-80 border-r border-border bg-card flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-semibold">Prometheus</h1>
          <div className="flex gap-1">
            <Link href="/cronologia">
              <Button variant="ghost" size="icon" title="Cronologia">
                <History className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/memoria">
              <Button variant="ghost" size="icon" title="Memoria Narrativa">
                <BookOpen className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={() => onNew()} 
            className="flex-1"
            size="sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nuova Chat
          </Button>
          <Dialog open={showSeedDialog} onOpenChange={setShowSeedDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Sparkles className="w-4 h-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh]">
              <DialogHeader>
                <DialogTitle>Scegli un Seme Narrativo</DialogTitle>
                <DialogDescription>
                  Inizia una conversazione esplorando uno dei 24 temi narrativi
                </DialogDescription>
              </DialogHeader>
              <ScrollArea className="h-[500px] pr-4">
                <div className="grid gap-3">
                  {semi.map((seme: any) => (
                    <button
                      key={seme.id}
                      onClick={() => handleNewWithSeed(seme.id)}
                      className="text-left p-4 rounded-lg border border-border hover:bg-accent transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-2xl">{seme.icona}</span>
                        <div className="flex-1">
                          <h3 className="font-semibold mb-1">{seme.nome}</h3>
                          <p className="text-sm text-muted-foreground narrative-text">
                            {seme.prompt_base}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Conversazioni */}
      <ScrollArea className="flex-1 custom-scrollbar">
        <div className="p-2">
          {conversations.length === 0 ? (
            <div className="text-center py-8 px-4">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Nessuna conversazione ancora.
                <br />
                Inizia una nuova chat!
              </p>
            </div>
          ) : (
            conversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => onSelect(conv.conversationId)}
                className={cn(
                  "w-full text-left p-3 rounded-lg mb-1 transition-colors",
                  currentId === conv.conversationId
                    ? "bg-accent text-accent-foreground"
                    : "hover:bg-accent/50"
                )}
              >
                <div className="font-medium truncate mb-1">
                  {conv.title}
                </div>
                <div className="text-xs text-muted-foreground">
                  {formatDate(conv.updatedAt)}
                </div>
              </button>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
