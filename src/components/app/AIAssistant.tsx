// src/components/app/AIAssistant.tsx

"use client";

import { useState } from 'react';
import { Mic, X, Sparkles, Utensils, Wallet, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';

export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [response, setResponse] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAIRequest = async (action: 'recipe' | 'budget-shopping' | 'custom', budget?: number) => {
    setIsLoading(true);
    setResponse(null);

    try {
      const payload: any = { action };

      if (action === 'budget-shopping' && budget) {
        payload.budget = budget;
      } else if (action === 'custom' && input.trim()) {
        payload.query = input.trim();
      } else if (action === 'recipe' && input.trim()) {
        payload.query = input.trim();
      }

      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.result) {
        setResponse(data.result);
      } else {
        setResponse({ error: 'Üzgünüm, şu anda yardımcı olamıyorum. Lütfen tekrar deneyin.' });
      }
    } catch (error) {
      console.error('AI isteği hatası:', error);
      setResponse({ error: 'Bağlantı hatası. İnternet bağlantınızı kontrol edin.' });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <Button
        variant="outline"
        size="icon"
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-accent text-accent-foreground shadow-lg hover:bg-accent/90 z-50"
        onClick={() => setIsOpen(true)}
      >
        <Sparkles className="w-6 h-6" />
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-6 right-6 w-full max-w-md rounded-3xl border-border/50 shadow-xl z-50 animate-fade-in">
      <div className="p-4 border-b border-border/50 flex justify-between items-center">
        <h3 className="font-black text-foreground flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-accent" />
          AI Alışveriş Asistanı
        </h3>
        <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
          <X className="w-5 h-5" />
        </Button>
      </div>

      <div className="p-4 space-y-4">
        {/* Hızlı Eylemler */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            className="flex flex-col gap-1 h-auto py-3 text-xs font-black"
            onClick={() => handleAIRequest('recipe')}
            disabled={isLoading}
          >
            <Utensils className="w-5 h-5 mx-auto" />
            Tarif Öner
          </Button>
          <Button
            variant="outline"
            className="flex flex-col gap-1 h-auto py-3 text-xs font-black"
            onClick={() => handleAIRequest('budget-shopping', 100)}
            disabled={isLoading}
          >
            <Wallet className="w-5 h-5 mx-auto" />
            100 TL&apos;lik Liste
          </Button>
        </div>

        {/* Özel İstek */}
        <div className="space-y-2">
          <Textarea
            placeholder="Örn: Bugün ne pişireyim? / 50 TL'ye alışveriş listesi..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="text-sm"
            rows={2}
          />
          <Button
            className="w-full font-black"
            onClick={() => handleAIRequest('custom')}
            disabled={isLoading || !input.trim()}
          >
            {isLoading ? (
              'Düşünüyor...'
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Sor
              </>
            )}
          </Button>
        </div>

        {/* Yanıt */}
        {response && (
          <div className="bg-muted/50 p-3 rounded-2xl text-sm max-h-60 overflow-y-auto">
            {response.error ? (
              <p className="text-destructive">{response.error}</p>
            ) : response.recipes ? (
              <div className="space-y-3">
                {response.recipes.map((recipe: any, idx: number) => (
                  <div key={idx} className="border-b border-border pb-2 last:border-0">
                    <p className="font-black text-primary">{recipe.name}</p>
                    <p className="text-xs text-muted-foreground">⏱ {recipe.time}</p>
                    <p className="text-xs mt-1">{recipe.ingredients?.join(', ')}</p>
                  </div>
                ))}
              </div>
            ) : response.categories ? (
              <div className="space-y-2">
                {Object.entries(response.categories).map(([cat, items]: [string, any]) => (
                  <div key={cat}>
                    <p className="font-black text-xs uppercase text-muted-foreground">{cat.replace('_', ' ')}</p>
                    {items.map((item: any, idx: number) => (
                      <p key={idx} className="text-xs">• {item.name} - {item.price} TL</p>
                    ))}
                  </div>
                ))}
                <p className="font-black text-primary pt-2">Toplam: {response.total} TL</p>
              </div>
            ) : response.description ? (
              <p>{response.description}</p>
            ) : (
              <pre className="text-xs overflow-x-auto">{JSON.stringify(response, null, 2)}</pre>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
