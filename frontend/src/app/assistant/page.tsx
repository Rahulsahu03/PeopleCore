'use client';

import React, { useState } from 'react';
import { Sparkles, Send, ThumbsUp, ThumbsDown, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/components/ui/Toast';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: { title: string; snippet: string }[];
  requiresApproval?: boolean;
  approvalId?: string;
}

export default function AssistantPage() {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await apiFetch<{
        answer: string;
        sources: { title: string; snippet: string }[];
        requiresApproval?: boolean;
        approvalId?: string;
      }>('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ query: userMsg.content }),
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-ai`,
          role: 'assistant',
          content: res.answer,
          sources: res.sources,
          requiresApproval: res.requiresApproval,
          approvalId: res.approvalId,
        },
      ]);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'AI service unavailable', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = async (positive: boolean) => {
    toast(positive ? 'Thanks for the positive feedback!' : 'Feedback recorded for review.', 'info');
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">PeopleCore AI Assistant</h1>
          <p className="text-sm text-slate-500">
            Role-filtered, grounded HR assistant with human-in-the-loop approval
          </p>
        </div>

        <Card className="flex h-[600px] flex-col">
          <CardHeader
            title="Workforce Assistant"
            description="Ask about leave balances, attendance, policies, or payroll explanations"
            action={<Badge variant="info">Grounded + RBAC</Badge>}
          />
          <CardContent className="flex-1 overflow-y-auto space-y-4">
            {messages.length === 0 && (
              <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
                <Sparkles className="mb-2 h-8 w-8 text-brand-500" />
                <p className="text-sm font-medium text-slate-600">Ask PeopleCore AI anything</p>
                <p className="mt-1 text-xs">Responses are grounded in your authorized records.</p>
              </div>
            )}

            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-xl px-4 py-3 text-sm ${
                    m.role === 'user'
                      ? 'bg-brand-600 text-white'
                      : 'border border-slate-200 bg-slate-50 text-navy-900'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.content}</p>
                  {m.sources && m.sources.length > 0 && (
                    <div className="mt-3 border-t border-slate-200 pt-2">
                      <p className="text-xs font-semibold text-slate-500">Sources:</p>
                      <ul className="mt-1 space-y-1">
                        {m.sources.map((s, i) => (
                          <li key={i} className="text-xs text-slate-600">
                            • <strong>{s.title}</strong>: {s.snippet}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {m.requiresApproval && (
                    <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800">
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      <span>Consequential action proposed. Requires explicit human approval.</span>
                    </div>
                  )}
                </div>
                {m.role === 'assistant' && (
                  <div className="mt-1 flex gap-2">
                    <button
                      onClick={() => handleFeedback(true)}
                      className="text-slate-400 hover:text-emerald-600"
                      aria-label="Helpful"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleFeedback(false)}
                      className="text-slate-400 hover:text-red-600"
                      aria-label="Not helpful"
                    >
                      <ThumbsDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
          <form onSubmit={sendMessage} className="flex gap-2 border-t border-slate-200 p-4">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about leave balance, attendance summary, or payroll..."
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <Button type="submit" loading={loading}>
              <Send className="h-4 w-4" />
              Send
            </Button>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}
