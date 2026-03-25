'use client';

import React, { useState, useRef, useEffect } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  animate,
  AnimatePresence,
} from "framer-motion";
import { Button, Card } from '@/components/common';
import { TrackStatus } from "@/components/modules/water-tax/screens/shared/TrackStatus";
import {
  Droplets,
  CreditCard,
  FileText,
  MessageSquare,
  CheckCircle,
  Smartphone,
  TrendingDown,
  Users,
  ArrowRight,
  Zap,
  Bot,
  Send,
  X,
  Minimize2,
  Maximize2,
  Activity,
  ExternalLink,
  Info,
  Globe,
  Building2,
} from "lucide-react";
import { Input } from '@/components/common/Input';

// Generated imagery from local filesystem
const heroImageUrl = "file:///C:/Users/Prathmesh.Dhote/.gemini/antigravity/brain/e32b01ec-a361-4f27-80a0-c134fcb8e26d/panvel_municipal_portal_hero_1774018219897.png";

interface CitizenLandingProps {
  onNavigateToLogin: () => void;
  onNavigateToFirstConnection?: () => void;
}

interface ChatMessage {
  id: string;
  role: "user" | "bot";
  content: string;
  timestamp: Date;
  options?: string[];
}

// Sub-component for impact stats
function ImpactCard({ label, value, suffix, icon: Icon, colorClass }: any) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, Math.round);
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const animation = animate(count, value, {
      duration: 3,
      ease: "easeOut",
    });
    const unsubscribe = rounded.on("change", (latest) => setDisplayValue(latest));
    return () => {
      animation.stop();
      unsubscribe();
    };
  }, [value, count, rounded]);

  return (
    <div className="flex flex-col items-center p-6 bg-white rounded-2xl border border-gray-100 shadow-sm transition-all hover:shadow-md hover:border-blue-100 group">
      <div className={`w-14 h-14 rounded-2xl ${colorClass} bg-opacity-10 flex items-center justify-center mb-4 transition-transform group-hover:scale-110`}>
        <Icon className={`w-7 h-7 ${colorClass.replace('bg-', 'text-')}`} />
      </div>
      <div className="text-center">
        <h4 className="text-3xl font-black text-slate-900 leading-none mb-1">
          {displayValue}{suffix}
        </h4>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
      </div>
    </div>
  );
}

export function LandingScreen({
  onNavigateToLogin,
  onNavigateToFirstConnection,
}: CitizenLandingProps) {
  const [showTrackDialog, setShowTrackDialog] = useState(false);
  const [trackingId] = useState("");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isChatMinimized, setIsChatMinimized] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const chatMessagesEndRef = useRef<HTMLDivElement>(null);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "1",
      role: "bot",
      content: "👋 Namaste! I am JalMitra, your digital assistant for Panvel Municipal Corporation. How can I assist you with your water services today?",
      timestamp: new Date(),
      options: ["New Connection", "Pay Bills", "Track Application", "Raise Grievance"],
    },
  ]);

  const handleChatSubmit = (message: string) => {
    if (!message.trim()) return;
    const userMsg = { id: Date.now().toString(), role: "user" as const, content: message, timestamp: new Date() };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput("");
    // Simulate bot response
    setTimeout(() => {
      const botMsg = {
        id: (Date.now() + 1).toString(),
        role: "bot" as const,
        content: `I've noted that you want to ${message.toLowerCase()}. You can proceed by logging in or selecting the specific service from our portal menu.`,
        timestamp: new Date(),
        options: ["Proceed to Login", "Other Services"]
      };
      setChatMessages(prev => [...prev, botMsg]);
    }, 1000);
  };

  const handleLoginRedirect = () => {
    if (typeof window !== "undefined") {
      window.location.href = "/water-tax/citizen?view=login";
    }
  };

  return (
    <div className="min-h-full bg-slate-50 font-sans selection:bg-blue-100">
      {/* Accessibility & Official Gov Strip */}
      <div className="bg-[#0f172a] text-white border-b border-white/5 py-1.5 px-6 flex justify-between items-center text-[10px] sm:text-[11px] font-medium">
        <div className="flex gap-6 items-center">
          <div className="flex items-center gap-2 pr-4 border-r border-white/20">
            <Globe className="w-3.5 h-3.5 text-blue-400" />
            <span className="font-black uppercase tracking-widest text-slate-300">GOVERNMENT OF MAHARASHTRA</span>
          </div>
          <div className="hidden md:flex items-center gap-4 text-slate-400 uppercase tracking-tighter">
            <span className="hover:text-white transition-colors cursor-pointer">Official Portal</span>
            <span className="w-1 h-1 bg-slate-600 rounded-full" />
            <span className="hover:text-white transition-colors cursor-pointer">PMC Governance</span>
          </div>
        </div>
        <div className="flex gap-6 items-center">
          <div className="hidden lg:flex items-center gap-3 border-r border-white/20 pr-6 mr-2 font-bold uppercase tracking-widest text-[9px]">
            <span className="hover:text-blue-400 cursor-pointer">A-</span>
            <span className="hover:text-blue-400 cursor-pointer">A</span>
            <span className="hover:text-blue-400 cursor-pointer">A+</span>
            <div className="w-4 h-4 bg-white rounded-full flex items-center justify-center cursor-pointer">
              <div className="w-3 h-3 bg-black rounded-full" />
            </div>
          </div>
          <div className="flex gap-4 font-black uppercase tracking-[0.2em]">
            <button className="text-blue-400 border-b border-blue-400 pb-0.5">EN</button>
            <button className="text-white opacity-40 hover:opacity-100 transition-opacity">मराठी</button>
          </div>
        </div>
      </div>

      {/* Primary Navigation / Brand Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 sm:h-24 flex justify-between items-center">
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-blue-700 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-700/20">
              <Building2 className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
            </div>
            <div>
              <h1 className="text-lg sm:text-2xl font-black text-slate-900 leading-[1.1] tracking-tight hover:text-blue-800 transition-colors cursor-pointer uppercase">
                Panvel Municipal<br />
                <span className="text-blue-700">Corporation</span>
              </h1>
              <p className="text-[9px] sm:text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mt-1">Water Supply & Tax Division</p>
            </div>
          </div>

          <nav className="hidden xl:flex items-center gap-10">
            <div className="flex items-center gap-8 text-[11px] font-black text-slate-500 uppercase tracking-widest mr-4">
              <a href="#" className="text-blue-700 border-b-2 border-blue-700 pb-1">Citizen Services</a>
              <a href="#" className="hover:text-blue-700 transition-all">Bill Payment</a>
              <a href="#" className="hover:text-blue-700 transition-all">Ward Updates</a>
              <a href="#" className="hover:text-blue-700 transition-all">Support</a>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={handleLoginRedirect} className="h-10 px-6 text-[11px] font-black uppercase tracking-widest border-2 border-slate-200 rounded-xl hover:bg-slate-50">Officer Login</Button>
              <Button onClick={handleLoginRedirect} className="bg-blue-700 text-white h-10 px-8 text-[11px] font-black uppercase tracking-widest rounded-xl shadow-xl shadow-blue-700/30 hover:bg-blue-800 transition-all">Portal Access</Button>
            </div>
          </nav>

          <button className="xl:hidden p-2 text-slate-900">
            {/* Menu Icon Placeholder */}
            <div className="w-6 h-0.5 bg-current mb-1.5" />
            <div className="w-6 h-0.5 bg-current mb-1.5" />
            <div className="w-6 h-0.5 bg-current" />
          </button>
        </div>
      </header>

      {/* News Ticker Bar */}
      <div className="bg-blue-50 border-b border-blue-100 py-2 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 flex items-center gap-6">
          <div className="flex items-center gap-2 bg-blue-600 text-white px-3 py-1 rounded-md text-[9px] font-black uppercase tracking-widest whitespace-nowrap">
            <Zap className="w-3 h-3 animate-pulse" /> Latest News
          </div>
          <div className="relative flex-1 overflow-hidden h-5">
            <motion.div
              animate={{ x: [0, -1000] }}
              transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
              className="absolute whitespace-nowrap text-[11px] font-bold text-blue-800 flex items-center gap-12"
            >
              <span>📢 Scheduled water maintenance in Ward 12 on March 25th (10 AM - 4 PM).</span>
              <span>🔔 Last date for bill payment with 5% rebate extended to March 31st.</span>
              <span>💧 Save Water: New rainwater harvesting incentive scheme launched for housing societies.</span>
              <span>📦 Track your connection application status live on the tracking portal.</span>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Hero Section Container */}
      <div className="max-w-7xl mx-auto px-6 py-12 lg:py-20">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex items-center gap-3 mb-8">
                <span className="w-12 h-[2px] bg-blue-600 rounded-full" />
                <span className="text-[11px] font-black text-blue-600 uppercase tracking-[0.4em]">Integrated E-Services</span>
              </div>
              <h2 className="text-5xl lg:text-7xl font-black text-slate-900 leading-[1.05] tracking-tight mb-8">
                Smart Water <br />
                <span className="text-blue-700">Governance</span> <br />
                for Everyone.
              </h2>
              <p className="text-lg sm:text-xl text-slate-600 font-medium leading-relaxed mb-10 max-w-lg">
                Access Panvel's official digital hub for hassle-free water management. Secure, efficient, and direct citizen services powered by PMC.
              </p>

              <div className="flex flex-wrap gap-5">
                <Button onClick={handleLoginRedirect} size="lg" className="h-16 px-10 bg-blue-700 text-white rounded-2xl font-black text-lg shadow-2xl shadow-blue-700/30 hover:bg-blue-800 hover:-translate-y-1 transition-all group">
                  Access Portal
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-all" />
                </Button>
                <Button variant="ghost" onClick={() => setShowTrackDialog(true)} size="lg" className="h-16 px-10 border-2 border-slate-200 rounded-2xl font-black text-lg text-slate-700 hover:bg-slate-50 transition-all">
                  Track Request
                </Button>
              </div>

              <div className="mt-12 pt-12 border-t border-slate-100 flex items-center gap-6">
                <div className="flex -space-x-4">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="w-12 h-12 rounded-full border-4 border-white bg-slate-200 shadow-sm overflow-hidden">
                      <img src={`https://i.pravatar.cc/100?img=${i + 10}`} alt="Citizen" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-sm font-black text-slate-900">50,000+ Registered Citizens</p>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-0.5">Under Digital India Initiative</p>
                </div>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            className="relative"
          >
            <div className="absolute inset-0 bg-blue-600/5 rounded-[40px] blur-3xl" />
            <div className="relative bg-white rounded-[48px] border-2 border-slate-100 shadow-2xl overflow-hidden p-2 group">
              <div className="relative rounded-[40px] overflow-hidden aspect-[4/3]">
                <img src={heroImageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[5s]" alt="PMC Official Image" />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-900/40 to-transparent" />

                <div className="absolute bottom-10 left-10 right-10 flex justify-between items-end">
                  <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-3xl text-white max-w-[200px]">
                    <p className="text-[10px] font-black uppercase opacity-60 mb-2">Service Accuracy</p>
                    <p className="text-2xl font-black italic">99.8%</p>
                    <div className="w-full h-1 bg-white/20 rounded-full mt-4">
                      <div className="w-[99%] h-full bg-blue-400 rounded-full shadow-[0_0_10px_rgba(96,165,250,0.5)]" />
                    </div>
                  </div>

                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-2xl">
                    <TrendingDown className="w-8 h-8 text-blue-600" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Global Statistics Strip */}
      <div className="max-w-7xl mx-auto px-6 mb-20">
        <div className="bg-white rounded-[32px] border-2 border-slate-100 shadow-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-100 py-8 px-4">
          <ImpactCard label="Verified Consumers" value={5840} suffix="+" icon={Users} colorClass="bg-blue-600" />
          <ImpactCard label="Public Connections" value={1240} suffix="+" icon={Droplets} colorClass="bg-cyan-600" />
          <ImpactCard label="Resolved Disputes" value={98} suffix="%" icon={CheckCircle} colorClass="bg-emerald-600" />
          <ImpactCard label="E-Service Nodes" value={12} suffix="" icon={Smartphone} colorClass="bg-purple-600" />
        </div>
      </div>

      {/* Citizen Services Hub */}
      <div className="max-w-7xl mx-auto px-6 mb-24">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12">
          <div className="max-w-2xl">
            <h3 className="text-4xl font-black text-slate-900 tracking-tight">E-Governance Services Dashboard</h3>
            <p className="text-slate-500 font-medium text-lg mt-3 leading-relaxed">Direct digital access to Panvel's water municipal services. Select an official task to initiate secure processing.</p>
          </div>
          <div className="p-5 bg-blue-50 rounded-2xl border border-blue-100 flex items-center gap-4">
            <div className="w-3 h-3 bg-blue-600 rounded-full animate-ping" />
            <span className="text-[11px] font-black text-blue-700 uppercase tracking-widest">Portal Version 2.4.1 (Stable)</span>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { title: "New Connection", marathi: "नवीन कनेक्शन", desc: "Digital verification & processing of fresh water connection permits.", icon: FileText, color: "text-blue-600", bg: "bg-blue-50/50" },
            { title: "Bill & Payments", marathi: "बिलाचा भरणा", desc: "Instant billing history & unified tax payment gateway.", icon: CreditCard, color: "text-cyan-600", bg: "bg-cyan-50/50" },
            { title: "Meter Reading", marathi: "मीटर रीडिंग", desc: "Official self-reporting module for consumption accuracy.", icon: Activity, color: "text-blue-700", bg: "bg-blue-50/50" },
            { title: "Grievance Cell", marathi: "तक्रार निवारण", desc: "Structured redressal for service interruptions & billing disputes.", icon: MessageSquare, color: "text-slate-800", bg: "bg-slate-100/50" },
          ].map((service, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -8, scale: 1.02 }}
              className="bg-white p-10 rounded-[40px] border-2 border-slate-100 shadow-sm hover:shadow-2xl hover:border-blue-100 transition-all cursor-pointer group"
              onClick={handleLoginRedirect}
            >
              <div className={`w-14 h-14 ${service.bg} rounded-2xl flex items-center justify-center mb-8 group-hover:bg-blue-600 transition-all duration-300`}>
                <service.icon className={`w-7 h-7 ${service.color} group-hover:text-white transition-colors`} />
              </div>
              <div className="mb-6">
                <h4 className="text-2xl font-black text-slate-900 leading-none">{service.title}</h4>
                <p className="text-xs font-black text-blue-600 uppercase tracking-widest mt-2 opacity-60">{service.marathi}</p>
              </div>
              <p className="text-sm text-slate-500 font-medium leading-relaxed mb-8">{service.desc}</p>
              <div className="pt-2">
                <div className="flex items-center gap-2 text-[10px] font-black text-blue-700 uppercase tracking-widest group-hover:gap-4 transition-all">
                  OPEN SERVICE <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Informational Footer Strip */}
      <footer className="bg-white rounded-[40px] p-10 border border-slate-100 shadow-sm">
        <div className="grid lg:grid-cols-3 gap-12">
          <div className="space-y-4">
            <h5 className="text-xs font-black text-slate-400 uppercase tracking-widest">About Panvel Municipal Portal</h5>
            <p className="text-sm font-medium text-slate-600 leading-relaxed">The Panvel Water Portal is an initiative under the Digital India mission to provide streamlined, corruption-free, and efficient water management services to every citizen under Panvel's jurisdiction.</p>
          </div>
          <div className="space-y-4">
            <h5 className="text-xs font-black text-slate-400 uppercase tracking-widest">Important Resources</h5>
            <div className="grid grid-cols-2 gap-y-2 text-xs font-bold text-blue-700">
              <a href="#" className="flex items-center gap-1 hover:underline"><ExternalLink className="w-3 h-3" /> Citizen Charter</a>
              <a href="#" className="flex items-center gap-1 hover:underline"><ExternalLink className="w-3 h-3" /> Privacy Policy</a>
              <a href="#" className="flex items-center gap-1 hover:underline"><ExternalLink className="w-3 h-3" /> Grievance Forms</a>
              <a href="#" className="flex items-center gap-1 hover:underline"><ExternalLink className="w-3 h-3" /> Ward Map</a>
            </div>
          </div>
          <div className="flex flex-col items-center lg:items-end justify-center">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Official E-Governance Application</p>
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100">
                <Info className="w-6 h-6 text-slate-400" />
              </div>
              <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100">
                <Smartphone className="w-6 h-6 text-slate-400" />
              </div>
            </div>
          </div>
        </div>
        <div className="mt-10 pt-10 border-t border-slate-50 text-center">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em]">© 2024 Panvel Municipal Corporation • All Rights Reserved</p>
        </div>
      </footer>


      {/* Track Application Dialog Wrapper */}
      <TrackStatus
        open={showTrackDialog}
        onOpenChange={(open) => {
          setShowTrackDialog(open);
        }}
        initialId={trackingId}
      />

      {/* Floating Chat Support - JalMitra */}
      <AnimatePresence>
        {!isChatOpen ? (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="fixed bottom-8 right-8 z-[60]"
          >
            <button
              onClick={() => setIsChatOpen(true)}
              className="bg-blue-700 hover:bg-blue-800 text-white w-16 h-16 rounded-3xl shadow-2xl flex items-center justify-center group transition-transform hover:scale-110 active:scale-95"
            >
              <Bot className="w-8 h-8" />
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-4 border-slate-50" />
            </button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-8 right-8 w-96 max-w-[calc(100vw-3rem)] z-[60]"
          >
            <Card className="overflow-hidden border-none shadow-2xl rounded-[32px] bg-white">
              <div className="bg-slate-900 p-6 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                    <Bot className="text-white w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-white font-black leading-tight">JalMitra Support</h4>
                    <p className="text-[10px] text-blue-400 font-black uppercase tracking-widest">Online Citizens&apos; Bureau</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setIsChatMinimized(!isChatMinimized)} className="p-2 hover:bg-white/10 rounded-lg text-white">
                    {isChatMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
                  </button>
                  <button onClick={() => setIsChatOpen(false)} className="p-2 hover:bg-white/10 rounded-lg text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {!isChatMinimized && (
                <div className="flex flex-col h-[500px]">
                  <div className="flex-1 p-6 overflow-y-auto bg-slate-50 space-y-4">
                    {chatMessages.map((msg, i) => (
                      <motion.div
                        initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        key={i}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-[80%] p-4 rounded-2xl shadow-sm text-sm font-medium ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-white text-slate-800 border border-slate-100'}`}>
                          {msg.content}
                          {msg.options && (
                            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-slate-100">
                              {msg.options.map((opt, idx) => (
                                <button key={idx} onClick={() => handleChatSubmit(opt)} className="bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg text-xs font-black hover:bg-blue-100 transition-colors uppercase tracking-tight">
                                  {opt}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                    <div ref={chatMessagesEndRef} />
                  </div>
                  <div className="p-4 bg-white border-t border-slate-100 flex gap-2">
                    <Input
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleChatSubmit(chatInput)}
                      placeholder="Ask anything..."
                      className="rounded-xl bg-slate-50 border-none shadow-inner h-12"
                    />
                    <button onClick={() => handleChatSubmit(chatInput)} className="w-12 h-12 bg-blue-700 text-white rounded-xl shadow-lg flex items-center justify-center hover:bg-blue-800">
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default LandingScreen;