import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Loader2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Streamdown } from 'streamdown';

interface Message {
  id: number;
  messageId: string;
  role: 'user' | 'assistant';
  content: string;
  archetypeDetected?: string | null;
  timestamp: Date;
}

interface Conversation {
  id: number;
  conversationId: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

interface ChatAreaProps {
  conversation: Conversation | null | undefined;
  onSend: (message: string) => void;
  isLoading: boolean;
}

export default function ChatArea({ conversation, onSend, isLoading }: ChatAreaProps) {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll quando arrivano nuovi messaggi
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [conversation?.messages]);

  const handleSend = () => {
    if (!input.trim() || isLoading) return;
    
    onSend(input);
    setInput('');
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Auto-resize textarea
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  if (!conversation) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center max-w-md px-4">
          <Sparkles className="w-16 h-16 mx-auto mb-4 text-primary" />
          <h2 className="text-2xl font-semibold mb-2">Benvenuto in Prometheus</h2>
          <p className="text-muted-foreground narrative-text">
            Uno specchio narrativo che costruisce la memoria della tua storia nel tempo.
            Inizia una nuova conversazione per esplorare il tuo percorso interiore.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-background">
      {/* Area messaggi */}
      <ScrollArea className="flex-1 custom-scrollbar" ref={scrollRef}>
        <div className="max-w-3xl mx-auto px-4 py-8">
          {conversation.messages.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground narrative-text">
                Inizia la conversazione condividendo un pensiero, un ricordo, o semplicemente ciò che senti in questo momento.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {conversation.messages.map((message, index) => (
                <div
                  key={message.messageId}
                  className={cn(
                    "message-fade-in",
                    message.role === 'user' ? 'ml-auto' : 'mr-auto'
                  )}
                >
                  <div
                    className={cn(
                      "rounded-2xl px-6 py-4 max-w-[85%]",
                      message.role === 'user'
                        ? "bg-primary text-primary-foreground ml-auto"
                        : "bg-card border border-border"
                    )}
                  >
                    <div className={cn(
                      message.role === 'assistant' && "narrative-text"
                    )}>
                      <Streamdown>{message.content}</Streamdown>
                    </div>
                    
                    {message.archetypeDetected && (
                      <div className="mt-3 pt-3 border-t border-border/50">
                        <span className="text-xs text-muted-foreground">
                          Archetipo: {message.archetypeDetected}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Prometheus sta riflettendo...</span>
                </div>
              )}
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Area input */}
      <div className="border-t border-border bg-card">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex gap-3 items-end">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Condividi un pensiero, un ricordo, una riflessione..."
              className="min-h-[60px] max-h-[200px] resize-none"
              disabled={isLoading}
            />
            <Button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              size="icon"
              className="h-[60px] w-[60px] shrink-0"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
