'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, X, Minimize2, Maximize2 } from 'lucide-react';
import { Button } from '@/components/common';
import { Card } from '@/components/common/Card';

interface ChatMessage {
    id: string;
    role: 'user' | 'bot';
    content: string;
    timestamp: Date;
    options?: string[];
}

interface ChatBotProps {
    onNavigateToLogin?: () => void;
    onShowTrackDialog?: (trackingId?: string) => void;
}

/**
 * ChatBot - Client Component
 * 
 * Interactive chatbot assistant for the water-tax portal.
 * Handles user queries and provides quick actions.
 */
export function ChatBot({ onNavigateToLogin, onShowTrackDialog }: ChatBotProps = {}) {
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [isChatMinimized, setIsChatMinimized] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
        {
            id: '1',
            role: 'bot',
            content:
                '👋 Hello! I\'m your Water Services Assistant. I can help you with:\n\n• Apply for new water connection\n• Pay your water bills\n• Track application status\n• Submit meter readings\n• Raise grievances\n• General queries\n\nHow can I assist you today?',
            timestamp: new Date(),
            options: [
                'Apply for New Connection',
                'Pay Bills',
                'Track Application',
                'Submit Meter Reading',
                'Raise Grievance',
                'General Query',
            ],
        },
    ]);
    const [chatInput, setChatInput] = useState('');
    const chatMessagesEndRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to latest message
    useEffect(() => {
        if (chatMessagesEndRef.current) {
            chatMessagesEndRef.current.scrollIntoView({
                behavior: 'smooth',
                block: 'end',
            });
        }
    }, [chatMessages]);

    // Auto-scroll when chat opens
    useEffect(() => {
        if (isChatOpen && !isChatMinimized && chatMessagesEndRef.current) {
            setTimeout(() => {
                chatMessagesEndRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'end',
                });
            }, 100);
        }
    }, [isChatOpen, isChatMinimized]);

    const handleChatSubmit = (message: string) => {
        if (!message.trim()) return;

        const userMessage: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            content: message,
            timestamp: new Date(),
        };

        setChatMessages((prev) => [...prev, userMessage]);
        setChatInput('');

        setIsTyping(true);
        // Bot response logic
        setTimeout(() => {
            let botResponse: ChatMessage;
            const lowerMessage = message.toLowerCase();

            if (lowerMessage.includes('new connection') || lowerMessage.includes('apply')) {
                botResponse = {
                    id: (Date.now() + 1).toString(),
                    role: 'bot',
                    content:
                        'Great! To apply for a new water connection, I\'ll need some information:\n\n1. Property details (address, property ID)\n2. Owner information\n3. Connection type (Residential/Commercial)\n4. Required documents\n\nWould you like to:\n• Start the application process (requires login)\n• Know about required documents\n• Check eligibility criteria',
                    timestamp: new Date(),
                    options: [
                        'Start Application (Login Required)',
                        'Required Documents',
                        'Eligibility Criteria',
                    ],
                };
            } else if (lowerMessage.includes('track') || lowerMessage.includes('status')) {
                botResponse = {
                    id: (Date.now() + 1).toString(),
                    role: 'bot',
                    content:
                        'You can track your application or grievance status by entering your Tracking ID.\n\nTracking ID formats:\n• APP-YYYY-XXX (Logged-in user applications)\n• WNC-YYYY-XXXXXX (First water connection)\n• GRV-YYYY-XXX (Grievances)\n\nWould you like to track now?',
                    timestamp: new Date(),
                    options: ['Track Application', 'Sample Tracking IDs'],
                };
            } else if (lowerMessage.includes('sample')) {
                botResponse = {
                    id: (Date.now() + 1).toString(),
                    role: 'bot',
                    content:
                        'Sample Tracking IDs for testing:\n\n• APP-2025-001 (Under Review)\n• APP-2025-002 (Approved)\n• WNC-2025-180652 (First Connection - Under Review)\n• GRV-2025-023 (Grievance - In Progress)\n\nTry tracking any of these!',
                    timestamp: new Date(),
                    options: [
                        'Track APP-2025-001',
                        'Track WNC-2025-180652',
                        'Track GRV-2025-023',
                    ],
                };
            } else if (lowerMessage.includes('login')) {
                botResponse = {
                    id: (Date.now() + 1).toString(),
                    role: 'bot',
                    content:
                        '🔐 To proceed, please login using:\n\n• Mobile Number + OTP\n• Consumer ID + OTP\n\nNo password required!',
                    timestamp: new Date(),
                    options: ['Go to Login Page'],
                };
            } else {
                botResponse = {
                    id: (Date.now() + 1).toString(),
                    role: 'bot',
                    content:
                        'I can help you with:\n\n• New water connections\n• Bill payments\n• Application tracking\n• Meter readings\n• Grievances\n\nWhat would you like to know more about?',
                    timestamp: new Date(),
                    options: ['New Connection', 'Pay Bills', 'Track Application'],
                };
            }

            setIsTyping(false);
            setChatMessages((prev) => [...prev, botResponse]);
        }, 1500);
    };

    const handleOptionClick = (option: string) => {
        handleChatSubmit(option);

        if (option === 'Go to Login Page' || option.includes('Login Required')) {
            setTimeout(() => {
                if (onNavigateToLogin) {
                    onNavigateToLogin();
                } else if (typeof window !== 'undefined') {
                    window.location.href = '/water-tax/citizen?view=login';
                }
            }, 1000);
        } else if (
            option === 'Track Application' ||
            option.startsWith('Track APP-') ||
            option.startsWith('Track WNC-') ||
            option.startsWith('Track GRV-')
        ) {
            setTimeout(() => {
                setIsChatOpen(false);
                if (option.startsWith('Track ')) {
                    const appId = option.replace('Track ', '');
                    onShowTrackDialog?.(appId);
                } else {
                    onShowTrackDialog?.();
                }
            }, 500);
        }
    };

    return (
        <>
            {/* Floating Chat Button */}
            {!isChatOpen && (
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{
                        type: 'spring',
                        stiffness: 200,
                        damping: 15,
                    }}
                    className="fixed bottom-6 right-6 z-50"
                >
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setIsChatOpen(true)}
                        className="w-16 h-16 bg-white border-2 border-blue-100 rounded-full shadow-2xl flex items-center justify-center p-1 transition-transform"
                    >
                        <img src="/jalmitra_logo.png" alt="Jalmitra" className="w-full h-full object-contain" />
                        <motion.div
                            className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white"
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                        />
                    </motion.button>
                </motion.div>
            )}

            {/* Chat Window */}
            {isChatOpen && (
                <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 20, scale: 0.9 }}
                    className="fixed bottom-6 right-6 w-96 max-w-[calc(100vw-3rem)] z-50"
                >
                    <Card className="shadow-2xl overflow-hidden border border-gray-100 bg-white rounded-[2rem]">
                        <div className="bg-white border-b border-gray-100 p-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center overflow-hidden border border-gray-100 p-1 shadow-sm">
                                    <img src="/jalmitra_logo.png" alt="Jalmitra" className="w-full h-full object-contain" />
                                </div>
                                <div>
                                    <h4 className="text-gray-900 font-black tracking-tight">JalMitra Assistant</h4>
                                    <p className="text-emerald-500 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                                        Online Now
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setIsChatMinimized(!isChatMinimized)}
                                    className="h-8 w-8 p-0 text-gray-400 hover:bg-gray-50 rounded-lg"
                                >
                                    {isChatMinimized ? (
                                        <Maximize2 className="h-4 w-4" />
                                    ) : (
                                        <Minimize2 className="h-4 w-4" />
                                    )}
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setIsChatOpen(false)}
                                    className="h-8 w-8 p-0 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                                >
                                    <X className="h-5 w-5" />
                                </Button>
                            </div>
                        </div>

                        {!isChatMinimized && (
                            <>
                                <div className="h-[450px] bg-slate-50/30 p-4 overflow-y-auto">
                                    <div className="space-y-4">
                                        {chatMessages.map((message) => (
                                            <motion.div
                                                key={message.id}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className={`flex items-end gap-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                            >
                                                {message.role === 'bot' && (
                                                    <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm border border-gray-100 p-0.5">
                                                        <img src="/jalmitra_logo.png" alt="Bot" className="w-full h-full object-contain" />
                                                    </div>
                                                )}
                                                <div className="max-w-[80%]">
                                                    <div
                                                        className={`rounded-2xl px-4 py-3 shadow-sm ${message.role === 'user'
                                                            ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-br-sm'
                                                            : 'bg-white text-gray-800 border border-gray-100 rounded-bl-sm'
                                                            }`}
                                                    >
                                                        <p className="text-sm leading-relaxed whitespace-pre-line">{message.content}</p>
                                                        <p
                                                            className={`text-[10px] mt-1 font-medium ${message.role === 'user' ? 'text-white/70' : 'text-gray-400'}`}
                                                        >
                                                            {message.timestamp.toLocaleTimeString([], {
                                                                hour: '2-digit',
                                                                minute: '2-digit',
                                                            })}
                                                        </p>
                                                    </div>
                                                    {message.options && message.options.length > 0 && (
                                                        <div className="flex flex-wrap gap-2 mt-2">
                                                            {message.options.map((option, idx) => (
                                                                <Button
                                                                    key={idx}
                                                                    size="sm"
                                                                    onClick={() => handleOptionClick(option)}
                                                                    className="text-xs bg-white hover:bg-blue-50 text-blue-600 border border-blue-100 font-bold rounded-xl shadow-sm"
                                                                >
                                                                    {option}
                                                                </Button>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </motion.div>
                                        ))}
                                        {isTyping && (
                                            <div className="flex items-end gap-2">
                                                <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm border border-gray-100 p-0.5">
                                                    <img src="/jalmitra_logo.png" alt="Bot" className="w-full h-full object-contain" />
                                                </div>
                                                <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
                                                    <div className="flex gap-1">
                                                        <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                                                        <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                                                        <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                        <div ref={chatMessagesEndRef} />
                                    </div>
                                </div>

                                <div className="bg-white p-4 border-t border-gray-100 flex gap-2">
                                    <input
                                        type="text"
                                        value={chatInput}
                                        onChange={(e) => setChatInput(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && handleChatSubmit(chatInput)}
                                        placeholder="Type your message..."
                                        disabled={isTyping}
                                        className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all disabled:opacity-50"
                                    />
                                    <Button
                                        onClick={() => handleChatSubmit(chatInput)}
                                        disabled={!chatInput.trim() || isTyping}
                                        className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl h-10 w-10 p-0 shadow-lg shadow-blue-200"
                                    >
                                        <Send className="h-5 w-5" />
                                    </Button>
                                </div>
                            </>
                        )}
                    </Card>
                </motion.div>
            )}
        </>
    );
}
