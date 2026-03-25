"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Send,
  Droplets,
  CreditCard,
  FileText,
  HelpCircle,
  Loader2,
  ChevronDown,
} from "lucide-react";
import { Button, Input } from "@/components/common";

// Types for chat messages
interface ChatMessage {
  id: string;
  type: "user" | "bot";
  content: string;
  timestamp: Date;
  actions?: QuickAction[];
}

interface QuickAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  action: string;
}

interface JalmitraChatbotProps {
  user?: {
    consumerName?: string;
    consumerNumber?: string;
    mobileNumber?: string;
    connections?: Array<{
      consumerNumber?: string;
      consumerNo?: string;
      propertyNumber?: string;
      billAmount?: number;
      dueDate?: string;
      lastPaymentDate?: string;
      lastPaymentAmount?: number;
      connectionTypeName?: string;
      isActive?: boolean;
    }>;
  };
  onNavigate?: (screen: string) => void;
}

// Quick action buttons for common tasks
const QUICK_ACTIONS: QuickAction[] = [
  {
    id: "check-bill",
    label: "Check My Bill",
    icon: <FileText className="w-4 h-4" />,
    action: "CHECK_BILL",
  },
  {
    id: "pay-bill",
    label: "Pay Bill",
    icon: <CreditCard className="w-4 h-4" />,
    action: "PAY_BILL",
  },
  {
    id: "usage-history",
    label: "Usage History",
    icon: <Droplets className="w-4 h-4" />,
    action: "USAGE_HISTORY",
  },
  {
    id: "help",
    label: "Need Help",
    icon: <HelpCircle className="w-4 h-4" />,
    action: "HELP",
  },
];

// Bot response generator based on intent
function generateBotResponse(
  intent: string,
  user?: JalmitraChatbotProps["user"]
): { content: string; actions?: QuickAction[] } {
  const connections = user?.connections || [];
  const primaryConnection = connections[0];

  switch (intent) {
    case "CHECK_BILL":
      if (!primaryConnection) {
        return {
          content:
            "I couldn't find any water connections linked to your account. Please make sure you're logged in with the correct credentials.",
          actions: [QUICK_ACTIONS[3]], // Help action
        };
      }
      const billAmount = primaryConnection.billAmount || 0;
      const dueDate = primaryConnection.dueDate || "Not available";
      const consumerNo = primaryConnection.consumerNumber || primaryConnection.consumerNo || "N/A";

      return {
        content: `📋  Bill Details for ${consumerNo}\n\n💰 Outstanding Amount: ₹${billAmount.toLocaleString()}\n📅 Due Date: ${dueDate}\n🏠 Property: ${primaryConnection.propertyNumber || "N/A"}\n⚡ Connection Type: ${primaryConnection.connectionTypeName || "N/A"}\n\n${billAmount > 0 ? "Would you like to pay this bill now?" : "Great news! You have no pending bills."}`,
        actions: billAmount > 0 ? [QUICK_ACTIONS[1], QUICK_ACTIONS[2]] : [QUICK_ACTIONS[2]],
      };

    case "PAY_BILL":
      if (!primaryConnection) {
        return {
          content: "Please check your bill first to see the outstanding amount.",
          actions: [QUICK_ACTIONS[0]],
        };
      }
      const amount = primaryConnection.billAmount || 0;
      if (amount <= 0) {
        return {
          content: "🎉 You don't have any pending bills to pay. Your account is up to date!",
          actions: [QUICK_ACTIONS[2]],
        };
      }
      return {
        content: `💳  Ready to Pay\n\nYour outstanding amount is ₹${amount.toLocaleString()}.\n\nI'll redirect you to the payment page where you can:\n• Pay via UPI, Net Banking, or Card\n• Download payment receipt\n• Set up auto-pay\n\nClick below to proceed with payment.`,
        actions: [
          {
            id: "proceed-payment",
            label: "Proceed to Payment",
            icon: <CreditCard className="w-4 h-4" />,
            action: "NAVIGATE_DASHBOARD",
          },
        ],
      };

    case "USAGE_HISTORY":
      return {
        content: `📊  Water Usage History\n\nI can show you your consumption patterns and billing history. This helps you:\n• Track monthly water usage\n• Compare bills over time\n• Identify unusual consumption\n\nClick below to view your detailed passbook.`,
        actions: [
          {
            id: "view-passbook",
            label: "View Passbook",
            icon: <FileText className="w-4 h-4" />,
            action: "NAVIGATE_PASSBOOK",
          },
        ],
      };

    case "HELP":
      return {
        content: `🙋 How can I help you?\n\nI'm Jalmitra, your water service assistant. I can help you with:\n\n•  Check Bill - View your current water bill\n•  Pay Bill - Make quick payments online\n•  Usage History - View consumption patterns\n•  Submit Meter Reading - Upload your meter reading\n•  Raise Grievance - Report issues or complaints\n\nJust type your question or select an option below!`,
        actions: QUICK_ACTIONS,
      };

    case "GREETING":
      const name = user?.consumerName || "there";
      return {
        content: `👋 Namaste ${name}!\n\nI'm Jalmitra, your AI-powered water service assistant. I'm here to help you manage your water connection seamlessly.\n\nHow can I assist you today?`,
        actions: QUICK_ACTIONS,
      };

    case "NAVIGATE_DASHBOARD":
      return {
        content: "Redirecting you to the dashboard for payment...",
      };

    case "NAVIGATE_PASSBOOK":
      return {
        content: "Opening your water bill passbook...",
      };

    case "NAVIGATE_GRIEVANCES":
      return {
        content: "Taking you to the grievance portal...",
      };

    case "NAVIGATE_METER_READING":
      return {
        content: "Opening meter reading submission...",
      };

    default:
      // Handle natural language queries
      const query = intent.toLowerCase();

      if (query.includes("bill") || query.includes("amount") || query.includes("dues") || query.includes("payment due")) {
        return generateBotResponse("CHECK_BILL", user);
      }

      if (query.includes("pay") || query.includes("payment")) {
        return generateBotResponse("PAY_BILL", user);
      }

      if (query.includes("history") || query.includes("passbook") || query.includes("usage") || query.includes("consumption")) {
        return generateBotResponse("USAGE_HISTORY", user);
      }

      if (query.includes("complain") || query.includes("grievance") || query.includes("issue") || query.includes("problem")) {
        return {
          content: "I understand you're facing an issue. Let me help you raise a grievance with the water department.",
          actions: [
            {
              id: "raise-grievance",
              label: "Raise Grievance",
              icon: <HelpCircle className="w-4 h-4" />,
              action: "NAVIGATE_GRIEVANCES",
            },
          ],
        };
      }

      if (query.includes("meter") || query.includes("reading")) {
        return {
          content: "Would you like to submit your current meter reading? This helps ensure accurate billing.",
          actions: [
            {
              id: "submit-reading",
              label: "Submit Reading",
              icon: <Droplets className="w-4 h-4" />,
              action: "NAVIGATE_METER_READING",
            },
          ],
        };
      }

      if (query.includes("hello") || query.includes("hi") || query.includes("namaste") || query.includes("hey")) {
        return generateBotResponse("GREETING", user);
      }

      return {
        content: `I'm not sure I understood that. Here are some things I can help you with:\n\n• Check your water bill\n• Make a payment\n• View usage history\n• Submit meter reading\n• Raise a grievance\n\nPlease select an option or try rephrasing your question.`,
        actions: QUICK_ACTIONS,
      };
  }
}

export function JalmitraChatbot({ user, onNavigate }: JalmitraChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Send welcome message when chat opens for the first time
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeResponse = generateBotResponse("GREETING", user);
      setMessages([
        {
          id: "welcome",
          type: "bot",
          content: welcomeResponse.content,
          timestamp: new Date(),
          actions: welcomeResponse.actions,
        },
      ]);
    }
  }, [isOpen, messages.length, user]);

  const handleSendMessage = async (content: string, isAction = false) => {
    if (!content.trim() && !isAction) return;

    // Add user message
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      type: "user",
      content: content,
      timestamp: new Date(),
    };

    if (!isAction) {
      setMessages((prev) => [...prev, userMessage]);
    }

    setInputValue("");
    setIsTyping(true);

    // Simulate AI thinking delay
    await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 500));

    // Generate bot response
    const response = generateBotResponse(content, user);

    // Handle navigation actions
    if (content === "NAVIGATE_DASHBOARD" && onNavigate) {
      onNavigate("dashboard");
    } else if (content === "NAVIGATE_PASSBOOK" && onNavigate) {
      onNavigate("passbook");
    } else if (content === "NAVIGATE_GRIEVANCES" && onNavigate) {
      onNavigate("grievances");
    } else if (content === "NAVIGATE_METER_READING" && onNavigate) {
      onNavigate("submitReading");
    }

    const botMessage: ChatMessage = {
      id: `bot-${Date.now()}`,
      type: "bot",
      content: response.content,
      timestamp: new Date(),
      actions: response.actions,
    };

    setIsTyping(false);
    setMessages((prev) => [...prev, botMessage]);
  };

  const handleQuickAction = (action: string) => {
    handleSendMessage(action, true);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(inputValue);
    }
  };

  return (
    <>
      {/* Floating Chat Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed bottom-6 right-6 z-50"
          >
            <motion.button
              whileHover={{ scale: 1.05, y: -5 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsOpen(true)}
              className="h-16 w-16 sm:h-auto sm:w-auto sm:px-5 sm:py-2.5 rounded-full bg-white border-2 border-blue-100 shadow-[0_10px_40px_-10px_rgba(37,99,235,0.3)] hover:shadow-[0_15px_50px_-10px_rgba(37,99,235,0.4)] transition-all duration-300 flex items-center gap-3 p-1"
            >
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center overflow-hidden shadow-inner border border-blue-50">
                <img src="/jalmitra_logo.png" alt="Jalmitra" className="w-full h-full object-contain" />
              </div>
              <div className="hidden sm:flex flex-col items-start pr-2">
                <span className="text-blue-600 font-black text-[10px] uppercase tracking-widest leading-none mb-0.5">Assistant</span>
                <span className="text-gray-900 font-bold text-base leading-none tracking-tight">JalMitra</span>
              </div>
              <motion.div 
                className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white shadow-sm"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.9, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 30, scale: 0.9, filter: "blur(10px)" }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="fixed bottom-6 right-6 z-50 w-full max-w-[400px] h-[600px] bg-white rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.2)] border border-gray-100 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-white px-5 py-4 flex items-center justify-between border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center overflow-hidden shadow-md border border-gray-50 p-1">
                    <img src="/jalmitra_logo.png" alt="Jalmitra" className="w-full h-full object-contain" />
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white"></div>
                </div>
                <div>
                  <h3 className="text-slate-900 font-black text-lg tracking-tight leading-tight">JalMitra</h3>
                  <p className="text-slate-500 text-xs font-semibold flex items-center gap-1.5 uppercase tracking-wider">
                    <span className="text-emerald-500">•</span>
                    Live AI Assistant
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  onClick={() => setIsOpen(false)}
                  variant="ghost"
                  className="w-9 h-9 p-0 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                >
                  <ChevronDown className="w-5 h-5" />
                </Button>
                <Button
                  onClick={() => {
                    setIsOpen(false);
                    setMessages([]);
                  }}
                  variant="ghost"
                  className="w-9 h-9 p-0 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-50/30">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 15, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex items-end gap-2.5 ${message.type === "user" ? "justify-end" : "justify-start"}`}
                >
                  {message.type === "bot" && (
                     <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center overflow-hidden shadow-sm border border-gray-100 p-0.5 mb-1">
                        <img src="/jalmitra_logo.png" alt="Bot" className="w-full h-full object-contain" />
                     </div>
                  )}
                  <div
                    className={`max-w-[85%] relative ${message.type === "user"
                        ? "bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-2xl rounded-br-sm shadow-[0_5px_15px_-5px_rgba(37,99,235,0.4)]"
                        : "bg-white border border-gray-100 text-gray-800 rounded-2xl rounded-bl-sm shadow-sm"
                      } px-4 py-3`}
                  >
                    {message.type === "bot" && (
                      <div className="flex items-center gap-2 mb-1.5 border-b border-gray-50 pb-1">
                        <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">JalMitra Support</span>
                      </div>
                    )}
                    <div className="text-sm font-medium leading-relaxed whitespace-pre-line">{message.content}</div>

                    {/* Quick Action Buttons */}
                    {message.actions && message.actions.length > 0 && (
                      <div className="mt-3.5 flex flex-wrap gap-2">
                        {message.actions.map((action) => (
                          <Button
                            key={action.id}
                            onClick={() => handleQuickAction(action.action)}
                            variant="secondary"
                            className="h-9 text-xs bg-white hover:bg-blue-50 border-blue-100 text-blue-600 hover:text-blue-700 rounded-xl px-4 font-bold shadow-sm transition-all"
                          >
                            <span className="opacity-70">{action.icon}</span>
                            <span className="ml-2">{action.label}</span>
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}

              {/* Typing Indicator */}
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-end gap-2.5"
                >
                  <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center overflow-hidden shadow-sm border border-gray-100 p-0.5">
                    <img src="/jalmitra_logo.png" alt="Bot" className="w-full h-full object-contain" />
                  </div>
                  <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-sm px-5 py-4 shadow-sm">
                    <div className="flex gap-1.5">
                      <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                      <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                      <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                    </div>
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-gray-200 bg-white">
              <div className="flex items-center gap-2">
                <Input
                  ref={inputRef}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Type your message..."
                  className="flex-1 h-10 rounded-full border-gray-300 focus:border-blue-500 focus:ring-blue-500 px-4 text-sm"
                />
                <Button
                  onClick={() => handleSendMessage(inputValue)}
                  disabled={!inputValue.trim() || isTyping}
                  className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 p-0 flex items-center justify-center disabled:opacity-50"
                >
                  {isTyping ? (
                    <Loader2 className="w-4 h-4 text-white animate-spin" />
                  ) : (
                    <Send className="w-4 h-4 text-white" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-gray-400 text-center mt-2">
                Powered by Jalmitra AI • Water Tax Management
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default JalmitraChatbot;
