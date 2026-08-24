import React, { useState } from 'react';
import { MessageSquare, Send, Building2, User, CheckCheck } from 'lucide-react';
import { BusinessListing } from '../../types';

interface MessagesViewProps {
  businesses: BusinessListing[];
  targetBusinessId?: string;
}

export const MessagesView: React.FC<MessagesViewProps> = ({
  businesses,
  targetBusinessId,
}) => {
  const [selectedBiz, setSelectedBiz] = useState<BusinessListing>(
    businesses.find((b) => b.id === targetBusinessId) || businesses[0]
  );

  const [chats, setChats] = useState([
    {
      id: 'c1',
      sender: 'biz',
      text: 'Dumela Teedzani! Thank you for inquiring about Chobe Riverfront Game Lodge. What dates are you planning your riverboat safari?',
      time: '10:15 AM',
    },
    {
      id: 'c2',
      sender: 'user',
      text: 'Dumela! We are looking at August 20-23 for 2 guests. Do you have luxury river view suites available?',
      time: '10:18 AM',
    },
    {
      id: 'c3',
      sender: 'biz',
      text: 'Yes! We have 2 Riverfront Suites remaining for August 20-23. Includes complimentary sunset boat cruise and 3 meals daily.',
      time: '10:22 AM',
    },
  ]);

  const [input, setInput] = useState('');

  const [isTyping, setIsTyping] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newMsg = {
      id: 'c-' + Date.now(),
      sender: 'user',
      text: input,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChats((prev) => [...prev, newMsg]);
    setInput('');

    // Check 10-second delay logic
    const delayMs = (selectedBiz.autoResponseDelaySeconds || 10) * 1000;
    const autoText =
      selectedBiz.autoResponseMessage ||
      `Dumela! Thank you for reaching out to ${selectedBiz.businessName}. An operator will follow up shortly on your query.`;

    if (selectedBiz.autoResponseEnabled !== false) {
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        setChats((prev) => [
          ...prev,
          {
            id: 'c-' + Date.now(),
            sender: 'biz',
            text: autoText,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }, delayMs);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="bg-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-800">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
          Operator Messenger
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-0.5">Real-time Operator Chat</h2>
        <p className="text-xs text-stone-400 mt-1">
          Direct messaging with verified safari camps, lodge managers, and tour guides.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-stone-200 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-3 min-h-[480px]">
        {/* Left Business Conversations List */}
        <div className="border-r border-stone-200 bg-stone-50/50 p-4 space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">
            Conversations
          </h3>
          {businesses.map((biz) => (
            <button
              key={biz.id}
              onClick={() => setSelectedBiz(biz)}
              className={`w-full p-3 rounded-2xl flex items-center gap-3 text-left transition-all ${
                selectedBiz.id === biz.id
                  ? 'bg-amber-600 text-stone-950 font-bold shadow'
                  : 'bg-white hover:bg-stone-100 text-stone-800 border border-stone-200/80'
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-stone-900 text-amber-400 font-bold flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold truncate">{biz.businessName}</p>
                <p
                  className={`text-[10px] truncate ${
                    selectedBiz.id === biz.id ? 'text-stone-900' : 'text-stone-500'
                  }`}
                >
                  {biz.category} • {biz.location.townVillage}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Right Chat Panel */}
        <div className="md:col-span-2 flex flex-col justify-between bg-white">
          {/* Chat Header */}
          <div className="p-4 border-b border-stone-200 flex items-center justify-between bg-stone-900 text-white">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-amber-500 text-stone-950 font-bold flex items-center justify-center text-xs">
                {selectedBiz.businessName.charAt(0)}
              </div>
              <div>
                <h4 className="font-bold text-sm text-stone-100">{selectedBiz.businessName}</h4>
                <p className="text-[10px] text-amber-300">
                  {selectedBiz.location.townVillage} • WhatsApp: {selectedBiz.whatsapp}
                </p>
              </div>
            </div>

            <span className="text-[10px] font-bold bg-emerald-500 text-stone-950 px-2 py-0.5 rounded-full">
              Online
            </span>
          </div>

          {/* Chat Messages */}
          <div className="p-4 space-y-3 flex-1 overflow-y-auto bg-stone-50/50">
            {chats.map((c) => (
              <div
                key={c.id}
                className={`flex items-start gap-2 ${
                  c.sender === 'user' ? 'flex-row-reverse' : ''
                }`}
              >
                <div
                  className={`p-3 rounded-2xl text-xs max-w-[80%] shadow-2xs leading-relaxed ${
                    c.sender === 'user'
                      ? 'bg-amber-600 text-stone-950 font-medium rounded-tr-none'
                      : 'bg-white text-stone-800 border border-stone-200 rounded-tl-none'
                  }`}
                >
                  <p>{c.text}</p>
                  <span
                    className={`block text-[9px] mt-1 text-right ${
                      c.sender === 'user' ? 'text-amber-950/70' : 'text-stone-400'
                    }`}
                  >
                    {c.time}
                  </span>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-stone-500 text-xs italic bg-white p-2.5 px-4 rounded-xl border border-stone-200 max-w-xs shadow-xs animate-pulse">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce"></span>
                <span>Operator auto-responding (10s system delay)...</span>
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form onSubmit={handleSend} className="p-3 border-t border-stone-200 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Message ${selectedBiz.businessName}...`}
              className="flex-1 py-2.5 px-4 bg-stone-100 rounded-xl text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <button
              type="submit"
              className="py-2.5 px-4 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold rounded-xl shadow text-xs flex items-center gap-1"
            >
              <Send className="w-3.5 h-3.5" />
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
