import React, { useState, useEffect, useRef } from 'react';
import { useApp } from './AppContext';
import { Send, FileText, Image as ImageIcon, CheckCheck, Paperclip, Smile } from 'lucide-react';
import { UserRole } from '../types';

export const ChatSystem: React.FC = () => {
  const { chatMessages, currentUser, sendChatMessage } = useApp();
  const [activeChannel, setActiveChannel] = useState<string>('usr-patient-1_usr-doc-1');
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingPartner, setTypingPartner] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const channels = [
    {
      id: 'usr-patient-1_usr-doc-1',
      name: 'Dr. Anandakrishnan Swamy (Cardiology)',
      role: 'Doctor' as UserRole,
      avatar: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=150',
      online: true
    },
    {
      id: 'usr-patient-1_usr-reception-1',
      name: 'Front Desk / Reception Desk (Latha)',
      role: 'Receptionist' as UserRole,
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=150',
      online: true
    },
    {
      id: 'usr-patient-1_usr-pharma-1',
      name: 'PondiCare Main Pharmacy (Karthik)',
      role: 'Pharmacist' as UserRole,
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=150',
      online: true
    }
  ];

  // Adjust channel based on active role. If user is Doctor, Pharmacist or Receptionist, they converse with Arun Kumar
  useEffect(() => {
    if (currentUser.role === 'Doctor') {
      setActiveChannel('usr-patient-1_usr-doc-1');
    } else if (currentUser.role === 'Pharmacist') {
      setActiveChannel('usr-patient-1_usr-pharma-1');
    } else if (currentUser.role === 'Receptionist') {
      setActiveChannel('usr-patient-1_usr-reception-1');
    }
  }, [currentUser]);

  const activeChannelMessages = chatMessages.filter((m) => m.channelId === activeChannel);
  const activePartner = channels.find((c) => c.id === activeChannel) || channels[0];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, activeChannel]);

  // Simulate typing indicator when user sends a message
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    sendChatMessage(activeChannel, inputText.trim());
    setInputText('');

    // Trigger typing simulation
    setIsTyping(true);
    setTypingPartner(activePartner.name);

    setTimeout(() => {
      setIsTyping(false);
    }, 2500);
  };

  const handleFileUploadMock = (type: 'pdf' | 'image') => {
    const fileName = type === 'pdf' ? 'Prescription_Revised_July.pdf' : 'Skin_Rash_Scan.jpg';
    const fileUrl = 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';

    sendChatMessage(activeChannel, `Sent a file attachment: ${fileName}`, {
      name: fileName,
      url: fileUrl
    });

    setIsTyping(true);
    setTypingPartner(activePartner.name);
    setTimeout(() => {
      setIsTyping(false);
    }, 2500);
  };

  // Switch labels if viewing as professional
  const professionalRoleLabel = (role: string) => {
    if (currentUser.role === 'Patient') return role;
    return 'Patient (Arun Kumar)';
  };

  return (
    <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden flex flex-col md:flex-row h-[550px]" id="chat-system-panel">
      {/* Sidebar of Chats - only fully relevant for Patient or viewable by other roles */}
      <div className="w-full md:w-80 border-r border-slate-100 flex flex-col bg-slate-50/50">
        <div className="p-4 border-b border-slate-100 bg-white">
          <h3 className="text-sm font-semibold text-slate-800">Direct Medical Consult Channels</h3>
          <p className="text-[11px] text-slate-500">Fully encrypted clinical messaging</p>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {currentUser.role === 'Patient' ? (
            channels.map((chan) => {
              const isSelected = activeChannel === chan.id;
              const lastMsg = chatMessages
                .filter((m) => m.channelId === chan.id)
                .slice(-1)[0]?.text || 'No messages yet';

              return (
                <button
                  id={`chat-channel-${chan.id.replace('_', '-')}`}
                  key={chan.id}
                  onClick={() => setActiveChannel(chan.id)}
                  className={`w-full flex items-start gap-3 p-3 rounded-xl transition-all text-left ${
                    isSelected ? 'bg-blue-50/70 border border-blue-100' : 'hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <div className="relative shrink-0">
                    <img src={chan.avatar} alt={chan.name} className="w-10 h-10 rounded-xl object-cover" />
                    {chan.online && (
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-800 truncate">{chan.name}</span>
                    </div>
                    <span className="text-[10px] font-medium text-blue-600 block">{chan.role}</span>
                    <p className="text-[11px] text-slate-500 truncate mt-1">{lastMsg}</p>
                  </div>
                </button>
              );
            })
          ) : (
            <div className="p-4 text-center">
              <div className="relative inline-block mb-2">
                <img
                  src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150"
                  alt="Arun Kumar"
                  className="w-12 h-12 rounded-xl object-cover mx-auto"
                />
                <span className="absolute bottom-0 right-3 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
              </div>
              <h4 className="text-xs font-semibold text-slate-800">Arun Kumar</h4>
              <p className="text-[10px] text-slate-500">Patient - ID: usr-patient-1</p>
              <div className="mt-4 p-2.5 bg-blue-50/50 rounded-xl border border-blue-50 text-left text-[11px] text-slate-600">
                Logged in as <strong>{currentUser.role}</strong>. You are chatting directly with Patient <strong>Arun Kumar</strong>.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-white">
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <img
              src={currentUser.role === 'Patient' ? activePartner.avatar : 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150'}
              alt="Partner"
              className="w-10 h-10 rounded-xl object-cover"
            />
            <div>
              <h4 className="text-xs font-bold text-slate-800">
                {currentUser.role === 'Patient' ? activePartner.name : 'Arun Kumar (Patient)'}
              </h4>
              <p className="text-[10px] text-slate-500 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span> Active Now
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleFileUploadMock('pdf')}
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-700 transition-colors"
              title="Attach Prescription PDF"
            >
              <FileText size={16} />
            </button>
            <button
              onClick={() => handleFileUploadMock('image')}
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-700 transition-colors"
              title="Attach Scan Image"
            >
              <ImageIcon size={16} />
            </button>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 bg-slate-50/30 space-y-4">
          {activeChannelMessages.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              No conversations yet. Type below to start consulting.
            </div>
          ) : (
            activeChannelMessages.map((msg) => {
              const isMe = msg.senderId === currentUser.id;
              return (
                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] rounded-2xl p-3 shadow-3xs ${
                    isMe
                      ? 'bg-blue-600 text-white rounded-tr-none'
                      : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                  }`}>
                    <div className="flex items-center justify-between gap-4 mb-0.5">
                      <span className={`text-[9px] font-bold ${isMe ? 'text-blue-200' : 'text-blue-600'}`}>
                        {msg.senderName}
                      </span>
                      <span className={`text-[8px] ${isMe ? 'text-blue-200' : 'text-slate-400'}`}>
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs whitespace-pre-wrap leading-normal font-sans">{msg.text}</p>

                    {msg.attachmentUrl && (
                      <div className={`mt-2 p-2 rounded-lg border flex items-center gap-2 ${
                        isMe ? 'bg-blue-700/50 border-blue-500 text-white' : 'bg-slate-50 border-slate-100 text-slate-700'
                      }`}>
                        <Paperclip size={14} className="shrink-0 text-blue-300" />
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold truncate">{msg.attachmentName}</p>
                          <a
                            href={msg.attachmentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[9px] underline text-blue-300 hover:text-blue-100 block mt-0.5"
                          >
                            View Attachment
                          </a>
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end items-center gap-0.5 mt-1">
                      <CheckCheck size={11} className={isMe ? 'text-blue-300' : 'text-slate-400'} />
                      <span className={`text-[8px] ${isMe ? 'text-blue-200' : 'text-slate-400'}`}>Read</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-none p-3 shadow-3xs text-slate-500">
                <span className="text-[9px] font-bold text-blue-600 mb-0.5 block">{typingPartner}</span>
                <div className="flex items-center gap-1.5 py-1">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input area */}
        <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 flex items-center gap-2 bg-white">
          <input
            id="chat-text-input"
            type="text"
            placeholder="Type your secure message (e.g., medical query, attach prescriptions)..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 bg-slate-50 focus:bg-white text-xs border border-slate-200/60 rounded-xl px-4 py-2.5 outline-none focus:border-blue-500 transition-all"
          />
          <button
            type="submit"
            className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-xs transition-colors cursor-pointer"
            id="chat-send-btn"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};
