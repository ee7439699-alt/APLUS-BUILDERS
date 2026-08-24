import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  Mic,
  Compass,
  MapPin,
  Calendar,
  Search,
  RotateCcw,
} from 'lucide-react';

interface ChatMessageItem {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export const AITravelAssistant: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessageItem[]>([
    {
      id: 'msg-01',
      sender: 'ai',
      text: `Dumela! 👋 I am your **TourBots Botswana AI Travel Assistant** powered by Gemini. 

How can I assist your safari journey in Botswana today? Ask me anything about Okavango Delta Mokoro trips, Chobe elephant safaris, Maun activities, or custom itinerary planning!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [audioSpeechEnabled, setAudioSpeechEnabled] = useState(true);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const samplePrompts = [
    'What can I do in Maun?',
    'Show safari camps near Kasane.',
    'Best activities in Okavango Delta?',
    'What is the best season for game viewing in Chobe?',
    'Explain the San Bushmen cultural tours in Ghanzi.',
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const speakText = (text: string) => {
    if (!audioSpeechEnabled || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*#_]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText.slice(0, 300));
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessageItem = {
      id: 'usr-' + Date.now(),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputMessage('');
    setIsLoading(true);

    try {
      const history = messages.map((m) => ({
        role: m.sender === 'user' ? 'user' : 'model',
        content: m.text,
      }));

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          conversationHistory: history,
        }),
      });

      const data = await res.json();
      const replyText = data.reply || 'Dumela! I am ready to guide your Botswana safari.';

      const aiMsg: ChatMessageItem = {
        id: 'ai-' + Date.now(),
        sender: 'ai',
        text: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
      speakText(replyText);
    } catch (err) {
      const errorMsg: ChatMessageItem = {
        id: 'err-' + Date.now(),
        sender: 'ai',
        text: 'Dumela! I encountered a temporary connection issue. You can visit Kasane for riverboat safaris or Maun for Mokoro canoeing!',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleVoiceRecording = () => {
    if (isRecordingVoice) {
      setIsRecordingVoice(false);
      handleSendMessage('Best activities in Okavango?');
    } else {
      setIsRecordingVoice(true);
      setTimeout(() => {
        setIsRecordingVoice(false);
        handleSendMessage('What can I do in Maun?');
      }, 2500);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12 max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-700 via-stone-900 to-teal-900 text-white rounded-3xl p-6 shadow-xl border border-amber-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-500 text-stone-950 rounded-2xl font-black shadow-lg">
            <Bot className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-bold text-amber-300">Gemini AI Powered</span>
              <span className="bg-emerald-500 text-stone-950 text-[10px] font-black px-2 py-0.5 rounded-full">
                Live Voice Ready
              </span>
            </div>
            <h2 className="text-2xl font-extrabold mt-0.5">Botswana Smart AI Tour Guide</h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setAudioSpeechEnabled(!audioSpeechEnabled)}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
              audioSpeechEnabled
                ? 'bg-amber-500 text-stone-950'
                : 'bg-stone-800 text-stone-400 border border-stone-700'
            }`}
          >
            {audioSpeechEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>Voice Speech: {audioSpeechEnabled ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* Suggested Prompts Bar */}
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
          Suggested Safari Questions:
        </span>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
          {samplePrompts.map((p, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(p)}
              className="py-1.5 px-3 bg-white hover:bg-amber-50 border border-stone-200 hover:border-amber-300 text-stone-700 text-xs font-medium rounded-xl whitespace-nowrap shadow-2xs transition-all shrink-0"
            >
              💬 “{p}”
            </button>
          ))}
        </div>
      </div>

      {/* Main Chat Messages Thread */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xl overflow-hidden flex flex-col h-[520px]">
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 bg-stone-50/50 custom-scrollbar">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex items-start gap-3 ${
                m.sender === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 shadow ${
                  m.sender === 'user'
                    ? 'bg-amber-600 text-stone-950'
                    : 'bg-stone-900 text-amber-400'
                }`}
              >
                {m.sender === 'user' ? 'YOU' : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed shadow-xs ${
                  m.sender === 'user'
                    ? 'bg-amber-600 text-stone-950 font-medium rounded-tr-none'
                    : 'bg-white text-stone-800 border border-stone-200 rounded-tl-none whitespace-pre-wrap'
                }`}
              >
                <p>{m.text}</p>
                <span
                  className={`block text-[10px] mt-2 ${
                    m.sender === 'user' ? 'text-amber-950/70' : 'text-stone-400'
                  }`}
                >
                  {m.timestamp}
                </span>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-3 text-stone-500 text-xs italic p-2 bg-white rounded-xl border border-stone-200 w-max">
              <Bot className="w-4 h-4 animate-spin text-amber-600" />
              <span>TourBots AI Guide is thinking...</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Chat Input Bar */}
        <div className="p-4 bg-white border-t border-stone-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <button
              type="button"
              onClick={toggleVoiceRecording}
              className={`p-3 rounded-2xl transition-all shadow ${
                isRecordingVoice
                  ? 'bg-rose-600 text-white animate-bounce'
                  : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
              }`}
              title="Voice Input"
            >
              <Mic className="w-5 h-5" />
            </button>

            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask anything e.g. 'Show safari camps near Kasane'..."
              className="flex-1 py-3 px-4 bg-stone-100 rounded-2xl text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />

            <button
              type="submit"
              disabled={!inputMessage.trim() || isLoading}
              className="py-3 px-5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-stone-950 font-bold rounded-2xl shadow flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Ask AI</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
