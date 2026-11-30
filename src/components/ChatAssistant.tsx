import { FormEvent, useEffect, useRef, useState } from 'react';
import { MessageSquare, Send, Trash2, X } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user' | 'error';
  text: string;
  timestamp: string;
}

const INITIAL_GREETING: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Selamat datang di Lestari Sale. Ada yang bisa saya bantu seputar varian keripik pisang sale, harga kemasan, atau pemesanan hampers?',
  timestamp: 'Sekarang',
};

const QUICK_PROMPTS = [
  'Apa varian best seller?',
  'Info harga & ukuran toples',
  'Cara pesan untuk reseller',
];

function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={index} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

function getTimeLabel(): string {
  return new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getOrCreateSessionId(): string {
  const storageKey = 'lestari_sale_chat_session';
  try {
    const existing = window.sessionStorage.getItem(storageKey);
    if (existing) return existing;
    const created = `lestari-${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(storageKey, created);
    return created;
  } catch {
    return `lestari-${Date.now()}`;
  }
}

export function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_GREETING]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const sessionIdRef = useRef<string>('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    sessionIdRef.current = getOrCreateSessionId();
  }, []);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [isOpen, messages, isLoading]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const sendMessage = async (textToSend: string) => {
    const cleanText = textToSend.trim();
    if (!cleanText || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: cleanText,
      timestamp: getTimeLabel(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setLastFailedPrompt(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: cleanText,
          sessionId: sessionIdRef.current,
        }),
      });

      const rawText = await response.text();
      let data: { reply?: string; error?: string } = {};

      if (rawText.trim().length > 0) {
        try {
          data = JSON.parse(rawText) as { reply?: string; error?: string };
        } catch {
          if (response.ok) {
            data = { reply: rawText.trim() };
          }
        }
      }

      if (!response.ok || data.error) {
        setLastFailedPrompt(cleanText);
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'error',
            text:
              data.error ||
              `Layanan asisten sedang tidak tersedia (HTTP ${response.status}). Silakan coba beberapa saat lagi.`,
            timestamp: getTimeLabel(),
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: 'assistant',
          text:
            data.reply ||
            'Terima kasih atas pesan Anda. Tim kami akan segera menindaklanjuti.',
          timestamp: getTimeLabel(),
        },
      ]);
    } catch {
      setLastFailedPrompt(cleanText);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'error',
          text: 'Koneksi terputus saat menghubungi asisten. Pastikan koneksi internet Anda stabil.',
          timestamp: getTimeLabel(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(inputValue);
  };

  const handleReset = () => {
    const newId = `lestari-${Math.random().toString(36).slice(2, 10)}`;
    sessionIdRef.current = newId;
    try {
      window.sessionStorage.setItem('lestari_sale_chat_session', newId);
    } catch {
      // ignore storage errors
    }
    setMessages([INITIAL_GREETING]);
    setLastFailedPrompt(null);
    setInputValue('');
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
      {isOpen ? (
        <section
          role="dialog"
          aria-label="Asisten Chat Lestari Sale"
          className="w-[calc(100vw-2rem)] sm:w-[390px] h-[520px] max-h-[82vh] flex flex-col bg-[#FAF9F6] border border-[#E7E2D8] rounded-xl shadow-2xl overflow-hidden"
        >
          {/* Chat Header */}
          <div className="px-5 py-4 bg-[#1C1917] text-white flex items-center justify-between gap-4 shrink-0">
            <div className="min-w-0">
              <h2 className="font-serif text-xl font-semibold leading-tight text-white">
                Asisten Lestari Sale
              </h2>
              <p className="text-xs text-[#E7D3B8] truncate mt-0.5">
                Layanan produk & pemesanan
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                disabled={isLoading}
                title="Clear Chat"
                aria-label="Clear Chat"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] text-xs font-medium rounded-lg text-[#E7D3B8] hover:text-white bg-white/10 hover:bg-white/15 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Chat</span>
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Tutup jendela chat"
                className="w-9 h-9 flex items-center justify-center rounded-lg text-[#D6D3D1] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Message List */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-[#FAF9F6]">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const isError = msg.role === 'error';

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] px-4 py-3 rounded-xl text-sm leading-relaxed whitespace-pre-wrap break-words ${
                      isUser
                        ? 'bg-[#1C1917] text-[#FAF9F6] rounded-br-sm'
                        : isError
                          ? 'bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] rounded-bl-sm'
                          : 'bg-white border border-[#E7E2D8] text-[#1C1917] rounded-bl-sm'
                    }`}
                  >
                    {renderFormattedText(msg.text)}
                  </div>
                  <span className="mt-1 px-1 text-[11px] text-[#78716C] tabular-nums">
                    {msg.timestamp}
                  </span>
                </div>
              );
            })}

            {messages.length === 1 && !isLoading && (
              <div className="pt-2 space-y-2">
                <p className="text-[11px] font-medium text-[#57534E]">
                  Pertanyaan cepat
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="px-3 py-1.5 text-xs font-medium text-[#1C1917] bg-white border border-[#E7E2D8] hover:border-[#8C5A2B] hover:text-[#8C5A2B] rounded-lg transition-colors text-left cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isLoading && (
              <div className="flex items-start">
                <div className="px-4 py-3 rounded-xl rounded-bl-sm bg-white border border-[#E7E2D8] text-xs text-[#57534E]">
                  Sedang menyiapkan jawaban...
                </div>
              </div>
            )}

            {lastFailedPrompt && !isLoading && (
              <div className="flex justify-start">
                <button
                  type="button"
                  onClick={() => void sendMessage(lastFailedPrompt)}
                  className="px-3 py-1.5 text-xs font-medium text-[#8C5A2B] border border-[#E7E2D8] bg-white hover:border-[#8C5A2B] rounded-lg transition-colors cursor-pointer"
                >
                  Coba kirim ulang
                </button>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white border-t border-[#E7E2D8] flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Tulis pertanyaan Anda..."
              aria-label="Tulis pesan untuk asisten"
              disabled={isLoading}
              className="flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-[#E7E2D8] rounded-lg text-[#1C1917] placeholder:text-[#A8A29E] disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || inputValue.trim().length === 0}
              aria-label="Kirim pesan"
              className="w-11 h-11 flex items-center justify-center rounded-lg bg-[#1C1917] hover:bg-[#332E2A] text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Buka asisten chat Lestari Sale"
          className="inline-flex items-center gap-2.5 px-4 py-3 min-h-[44px] bg-[#1C1917] hover:bg-[#332E2A] text-white border border-[#8C5A2B]/40 rounded-xl shadow-lg transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap cursor-pointer"
        >
          <MessageSquare className="w-4 h-4 text-[#E7D3B8]" strokeWidth={1.75} />
          <span className="text-sm font-medium">Tanya Asisten</span>
        </button>
      )}
    </div>
  );
}
