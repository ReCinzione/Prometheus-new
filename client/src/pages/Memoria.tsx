import { trpc } from '@/lib/trpc';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, BookOpen, Sparkles } from 'lucide-react';
import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { getLoginUrl } from '@/const';

export default function Memoria() {
  const { user, loading: authLoading } = useAuth();
  const { data: syntheses, isLoading } = trpc.narrative.getSyntheses.useQuery(
    undefined,
    { enabled: !!user }
  );
  const { data: profile } = trpc.narrative.getProfile.useQuery(
    undefined,
    { enabled: !!user }
  );
  const { data: archetipi = [] } = trpc.narrative.getArchetipi.useQuery();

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
              Effettua l'accesso per visualizzare la tua memoria narrativa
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

  const getDominantArchetype = () => {
    if (!profile?.dominantArchetype) return null;
    return archetipi.find((a: any) => a.nome === profile.dominantArchetype);
  };

  const dominantArchetype = getDominantArchetype();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="container py-8">
          <div className="flex items-center gap-3 mb-2">
            <BookOpen className="w-8 h-8 text-primary" />
            <h1 className="text-4xl font-semibold">Memoria Narrativa</h1>
          </div>
          <p className="text-muted-foreground narrative-text max-w-2xl">
            La tua storia si svela attraverso sintesi poetiche che emergono ogni dieci conversazioni,
            rivelando temi ricorrenti e archetipi dominanti del tuo percorso.
          </p>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Profilo Archetipico */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5" />
                  Profilo Archetipico
                </CardTitle>
                <CardDescription>
                  Gli archetipi che emergono dalla tua narrazione
                </CardDescription>
              </CardHeader>
              <CardContent>
                {dominantArchetype ? (
                  <div className="space-y-4">
                    <div className="text-center p-6 bg-accent rounded-lg">
                      <div className="text-5xl mb-3">{dominantArchetype.badge}</div>
                      <h3 className="font-semibold text-lg mb-2">
                        {dominantArchetype.nome}
                      </h3>
                      <p className="text-sm text-muted-foreground narrative-text">
                        {dominantArchetype.descrizione}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-sm font-medium mb-3">Distribuzione Archetipi</h4>
                      {Object.entries(profile?.archetypeCounts || {})
                        .sort(([, a], [, b]) => (b as number) - (a as number))
                        .map(([name, count]) => {
                          const archetype = archetipi.find((a: any) => a.nome === name);
                          return (
                            <div key={name} className="flex items-center justify-between text-sm">
                              <span className="flex items-center gap-2">
                                <span>{archetype?.badge}</span>
                                <span>{name}</span>
                              </span>
                              <Badge variant="secondary">{count as number}</Badge>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    Il tuo profilo archetipico emergerà man mano che condividi la tua storia.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Timeline Sintesi */}
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-semibold mb-6">Timeline delle Sintesi</h2>
            
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : syntheses && syntheses.length > 0 ? (
              <ScrollArea className="h-[600px] pr-4 custom-scrollbar">
                <div className="space-y-6">
                  {syntheses.map((synthesis: any, index: number) => (
                    <Card key={synthesis.id} className="relative">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-xl mb-2">
                              Capitolo {syntheses.length - index}
                            </CardTitle>
                            <CardDescription>
                              Conversazioni {synthesis.conversationRangeStart} - {synthesis.conversationRangeEnd}
                              {' · '}
                              {new Date(synthesis.generatedAt).toLocaleDateString('it-IT', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric'
                              })}
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <h4 className="text-sm font-medium mb-2">Storia Utente</h4>
                          <p className="narrative-text text-foreground/90 italic">
                            "{synthesis.userStory}"
                          </p>
                        </div>

                        <div>
                          <h4 className="text-sm font-medium mb-2">Sintesi Narrativa</h4>
                          <p className="narrative-text text-foreground/80 leading-relaxed">
                            {synthesis.synthesisText}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <h4 className="text-sm font-medium w-full mb-1">Temi Ricorrenti</h4>
                          {synthesis.themes.map((theme: string) => (
                            <Badge key={theme} variant="outline">
                              {theme}
                            </Badge>
                          ))}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <h4 className="text-sm font-medium w-full mb-1">Archetipi Dominanti</h4>
                          {synthesis.dominantArchetypes.map((archName: string) => {
                            const arch = archetipi.find((a: any) => a.nome === archName);
                            return (
                              <Badge key={archName} variant="secondary">
                                {arch?.badge} {archName}
                              </Badge>
                            );
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <BookOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">Nessuna Sintesi Ancora</h3>
                  <p className="text-muted-foreground narrative-text max-w-md mx-auto">
                    Le sintesi narrative emergeranno automaticamente ogni dieci conversazioni,
                    rivelando i fili conduttori della tua storia.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
