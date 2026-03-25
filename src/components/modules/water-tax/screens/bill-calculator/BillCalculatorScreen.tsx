"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Calculator,
  Droplet,
  X,
  Sparkles,
  Loader2,
} from "lucide-react";
import { Button, Card, Input } from "@/components/common";
import { toast } from "sonner";
import { BillCalculatorMobileView } from "./BillCalculatorMobileView";
interface BillCalculatorScreenProps {
  onNavigate: (screen: string) => void;
  ratesConfig?: RateConfig[];
}

// API-ready rate structure
interface RateConfig {
  connectionType: string;
  meterRate: number; // Rate per unit for metered connections
  fixedRate: number; // Fixed monthly rate for non-metered connections
  label: string;
  icon: string;
}

export function BillCalculatorScreen({ onNavigate, ratesConfig: propRatesConfig }: BillCalculatorScreenProps) {
  const [connectionType, setConnectionType] = useState("");
  const [isMeter, setIsMeter] = useState(true);
  const [connectionSize, setConnectionSize] = useState("");
  const [previousReading, setPreviousReading] = useState("");
  const [currentReading, setCurrentReading] = useState("");
  const [consumedUnits, setConsumedUnits] = useState(0);
  const [rate, setRate] = useState(0);
  const [totalTax, setTotalTax] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ratesConfig, setRatesConfig] = useState<RateConfig[]>([]);

  // TODO: Replace with actual API call to fetch corporation-specific rates
  useEffect(() => {
    if (propRatesConfig && propRatesConfig.length > 0) {
      setRatesConfig(propRatesConfig);
    } else {
      fetchRatesConfig();
    }
  }, [propRatesConfig]);

  const fetchRatesConfig = async () => {
    try {
      // TODO: Replace with actual API endpoint
      // const response = await fetch('/api/water-tax/rates');
      // const data = await response.json();
      // setRatesConfig(data.rates);

      // Mock data - Replace with API call
      const mockRates: RateConfig[] = [
        {
          connectionType: 'residential',
          meterRate: 8,
          fixedRate: 500,
          label: 'Residential',
          icon: '🏠'
        },
        {
          connectionType: 'commercial',
          meterRate: 15,
          fixedRate: 1500,
          label: 'Commercial',
          icon: '🏢'
        },
        {
          connectionType: 'industrial',
          meterRate: 25,
          fixedRate: 3000,
          label: 'Industrial',
          icon: '🏭'
        }
      ];
      setRatesConfig(mockRates);
    } catch (error) {
      console.error('Error fetching rates:', error);
      toast.error('Failed to load rate configuration');
    }
  };

  const getRateByConnectionType = (type: string): number => {
    const config = ratesConfig.find(r => r.connectionType === type);
    return config?.meterRate || 0;
  };

  const getFixedRateByConnectionType = (type: string): number => {
    const config = ratesConfig.find(r => r.connectionType === type);
    return config?.fixedRate || 0;
  };

  const handleCalculate = async () => {
    if (!connectionType) {
      toast.error('Please select a connection category');
      return;
    }

    if (isMeter) {
      if (!previousReading || !currentReading) {
        toast.error('Please enter both meter readings');
        return;
      }

      const prevReading = parseFloat(previousReading) || 0;
      const currReading = parseFloat(currentReading) || 0;
      const units = currReading - prevReading;

      if (units < 0) {
        toast.error('Current reading must be greater than previous reading');
        return;
      }

      setLoading(true);

      try {
        // TODO: Add API call for calculation if needed
        // const response = await fetch('/api/water-tax/calculate', {
        //   method: 'POST',
        //   body: JSON.stringify({ connectionType, units, isMeter })
        // });
        // const data = await response.json();

        const calculatedRate = getRateByConnectionType(connectionType);
        const calculatedTotalTax = units * calculatedRate;

        setConsumedUnits(units);
        setRate(calculatedRate);
        setTotalTax(calculatedTotalTax);
        setShowResult(true);

        toast.success('Bill calculated successfully!');
      } catch (error) {
        console.error('Calculation error:', error);
        toast.error('Failed to calculate bill. Please try again.');
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(true);

      try {
        const fixedBill = getFixedRateByConnectionType(connectionType);
        setConsumedUnits(0);
        setRate(fixedBill);
        setTotalTax(fixedBill);
        setShowResult(true);

        toast.success('Bill calculated successfully!');
      } catch (error) {
        console.error('Calculation error:', error);
        toast.error('Failed to calculate bill. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleReset = () => {
    setConnectionType("");
    setIsMeter(true);
    setConnectionSize("");
    setPreviousReading("");
    setCurrentReading("");
    setConsumedUnits(0);
    setRate(0);
    setTotalTax(0);
    setShowResult(false);
  };



  return (
    <>
      {/* Mobile View */}
      <div className="lg:hidden">
        <BillCalculatorMobileView onNavigate={onNavigate} ratesConfig={ratesConfig} />
      </div>

      {/* Desktop View - Main Calculator Interaction */}
      <div className="hidden lg:flex items-center justify-center h-fit bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50 pt-16 pb-12 px-4 min-h-[calc(100vh-110px)]">
        <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Side: Info & Hero */}
          <motion.div 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-2xl flex items-center justify-center shadow-lg">
                <Calculator className="w-7 h-7 text-white" />
              </div>
              <h1 className="text-3xl font-extrabold text-blue-900 tracking-tight">Bill Calculator</h1>
            </div>
            
            <p className="text-lg text-blue-800/80 leading-relaxed font-medium">
              Estimate your monthly water tax accurately. Plan your budget by calculating based on your connection type and consumption.
            </p>

            <div className="bg-white/60 backdrop-blur-sm border-2 border-blue-200 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="font-bold text-blue-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                How to calculate?
              </h3>
              <ul className="space-y-3 text-sm text-blue-800 font-medium">
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 bg-blue-500 text-white rounded-full flex items-center justify-center text-[10px] shrink-0 mt-0.5">1</div>
                  <span>Select your connection category (Residential, Commercial, etc.)</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 bg-blue-500 text-white rounded-full flex items-center justify-center text-[10px] shrink-0 mt-0.5">2</div>
                  <span>Choose between Metered or Non-Metered connection</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 bg-blue-500 text-white rounded-full flex items-center justify-center text-[10px] shrink-0 mt-0.5">3</div>
                  <span>Enter your previous and current meter readings</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-5 h-5 bg-blue-500 text-white rounded-full flex items-center justify-center text-[10px] shrink-0 mt-0.5">4</div>
                  <span>Get your instant estimated bill amount</span>
                </li>
              </ul>
            </div>
          </motion.div>

          {/* Right Side: Calculation Form */}
          <motion.div 
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="lg:col-span-7"
          >
            <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-6 sm:p-8 border-2 border-blue-300 shadow-2xl space-y-6">
                <div className="space-y-5">
                  {/* Connection Type - Dynamic from API */}
                  <div className="bg-gray-50/80 rounded-2xl p-4 border-2 border-gray-100 shadow-sm">
                    <label className="text-sm font-bold text-gray-800 mb-3 block flex items-center gap-2">
                      <Droplet className="w-4 h-4 text-blue-600" />
                      Connection Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={connectionType}
                      onChange={(e) => setConnectionType(e.target.value)}
                      className="w-full h-12 border-2 border-gray-300 bg-white hover:border-blue-400 focus:border-blue-500 transition-all shadow-sm rounded-xl px-4 font-medium"
                      disabled={ratesConfig.length === 0}
                    >
                      <option value="">Select Category</option>
                      {ratesConfig.map((config) => (
                        <option key={config.connectionType} value={config.connectionType}>
                          {config.icon} {config.label}
                        </option>
                      ))}
                    </select>
                    {connectionType && (
                      <p className="text-xs text-blue-600 mt-2 font-semibold">
                        Rate: ₹{getRateByConnectionType(connectionType)}/unit (Meter) | ₹{getFixedRateByConnectionType(connectionType)}/month (Fixed)
                      </p>
                    )}
                  </div>

                  {/* Meter Type & Pipe Size */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50/80 rounded-2xl p-4 border-2 border-gray-100 shadow-sm">
                      <label className="text-sm font-bold text-gray-800 mb-2 block">
                        Connection Type <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={isMeter ? "meter" : "non-meter"}
                        onChange={(e) => setIsMeter(e.target.value === "meter")}
                        className="w-full h-12 border-2 border-gray-300 bg-white hover:border-blue-400 focus:border-blue-500 transition-all shadow-sm rounded-xl px-4 font-medium"
                      >
                        <option value="meter">📊 Metered</option>
                        <option value="non-meter">📅 Non-Metered</option>
                      </select>
                    </div>

                    <div className="bg-gray-50/80 rounded-2xl p-4 border-2 border-gray-100 shadow-sm">
                      <label className="text-sm font-bold text-gray-800 mb-2 block">
                        Tap Size <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={connectionSize}
                        onChange={(e) => setConnectionSize(e.target.value)}
                        className="w-full h-12 border-2 border-gray-300 bg-white hover:border-blue-400 focus:border-blue-500 transition-all shadow-sm rounded-xl px-4 font-medium"
                      >
                        <option value="">Select Size</option>
                        <option value="0.5">1/2"</option>
                        <option value="0.75">3/4"</option>
                        <option value="1">1"</option>
                        <option value="1.5">1 1/2"</option>
                        <option value="2">2"</option>
                        <option value="3">3"</option>
                        <option value="4">4"</option>
                      </select>
                    </div>
                  </div>

                  {/* Meter Readings */}
                  {isMeter && (
                    <div className="bg-gray-50/80 rounded-2xl p-4 border-2 border-gray-100 shadow-sm">
                      <label className="text-sm font-bold text-gray-800 mb-3 block flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-500" />
                        Meter Readings
                      </label>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs text-gray-700 mb-2 block font-semibold">
                            Previous Reading <span className="text-red-500">*</span>
                          </label>
                          <Input
                            type="number"
                            value={previousReading}
                            onChange={(e) => setPreviousReading(e.target.value)}
                            placeholder="0.00"
                            className="h-12 border-2 border-gray-300 bg-white hover:border-blue-400 focus:border-blue-500 rounded-xl transition-all shadow-sm px-4"
                            min="0"
                            step="0.01"
                          />
                        </div>

                        <div>
                          <label className="text-xs text-gray-700 mb-2 block font-semibold">
                            Current Reading <span className="text-red-500">*</span>
                          </label>
                          <Input
                            type="number"
                            value={currentReading}
                            onChange={(e) => setCurrentReading(e.target.value)}
                            placeholder="0.00"
                            className="h-12 border-2 border-gray-300 bg-white hover:border-blue-400 focus:border-blue-500 rounded-xl transition-all shadow-sm px-4"
                            min="0"
                            step="0.01"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-4 pt-4">
                    <Button
                      onClick={handleCalculate}
                      disabled={loading || !connectionType || (isMeter && (!previousReading || !currentReading))}
                      className="h-14 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 shadow-xl font-bold text-lg rounded-2xl disabled:opacity-50 transition-all border-0"
                    >
                      {loading ? (
                        <div className="flex items-center gap-2">
                          <Loader2 className="w-6 h-6 animate-spin" />
                          <span>Calculating...</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Calculator className="w-6 h-6" />
                          <span>Calculate Bill</span>
                        </div>
                      )}
                    </Button>
                    <Button
                      onClick={handleReset}
                      variant="secondary"
                      className="h-14 border-2 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-400 shadow-lg font-bold text-lg rounded-2xl transition-all"
                    >
                      <div className="flex items-center gap-2">
                        <X className="w-6 h-6" />
                        <span>Reset</span>
                      </div>
                    </Button>
                  </div>
                </div>

              {/* Result Display directly on page */}
              {showResult && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 bg-gradient-to-r from-blue-900 to-indigo-950 rounded-3xl p-8 shadow-2xl border-2 border-blue-400/30 overflow-hidden relative"
                >
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Calculator className="w-24 h-24 text-white" />
                  </div>
                  <div className="text-center relative z-10">
                    <p className="text-blue-200 text-sm font-bold uppercase tracking-widest mb-2">Estimated Bill Amount</p>
                    <div className="flex items-center justify-center gap-2 mb-4">
                      <span className="text-6xl text-white font-black drop-shadow-lg">₹{totalTax.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>

                    <div className="pt-4 border-t border-white/10 max-w-sm mx-auto">
                      {isMeter ? (
                        <p className="text-blue-100 text-base font-semibold">
                          {consumedUnits.toFixed(2)} units × ₹{rate} per unit
                        </p>
                      ) : (
                        <p className="text-blue-100 text-base font-semibold">
                          Fixed Monthly Rate
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
}
