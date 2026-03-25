"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
    Building,
    Droplets,
    CreditCard,
    Activity,
    MapPin,
    Home,
    Megaphone,
    Calculator,
    FileText,
    MessageSquare,
    Plus,
} from "lucide-react";
import { Card, Button, Drawer } from "@/components/common";
import { NewConnectionFormContent } from "@/components/modules/water-tax/screens/shared/NewConnectionForm";

interface DashboardMobileViewProps {
    user: any;
    onNavigate: (screen: string) => void;
}

export function DashboardMobileView({ user, onNavigate }: DashboardMobileViewProps) {
    const [currentProperty, setCurrentProperty] = useState<string>(
        user?.selectedProperty || user?.propertyNumber || ""
    );
    const [selectedConnections, setSelectedConnections] = useState<string[]>([]);
    const [showNewConnectionDialog, setShowNewConnectionDialog] = useState(false);

    // Auto-select property if only one exists
    useEffect(() => {
        if (user?.allProperties?.length === 1 && !currentProperty) {
            setCurrentProperty(user.allProperties[0].propertyNumber);
        }
    }, [user?.allProperties, currentProperty]);

    const selectedPropertyNumber = currentProperty || user?.propertyNumber || user?.selectedProperty;
    const allConnectionDetails = user.connections || [];
    const userConnections = allConnectionDetails.filter((conn: any) =>
        conn.propertyNumber === selectedPropertyNumber ||
        conn.propertyNo === selectedPropertyNumber
    );

    // Map all connections to their IDs for selection, regardless of due amount
    const allConnectionIds = userConnections.map((c: any) => c.id || c.consumerID || c.consumerNo);

    const totalDue = userConnections.reduce(
        (sum: number, conn: any) => sum + (conn.currentDemand || conn.billAmount || conn.dueAmount || 0),
        0
    );
    const pendingBillsCount = userConnections.filter(
        (conn: any) => (conn.currentDemand || conn.billAmount || conn.dueAmount || 0) > 0
    ).length;
    const totalConsumption = userConnections.reduce((sum: number, conn: any) => sum + (conn.consumption || 0), 0);

    useEffect(() => {
        setSelectedConnections(allConnectionIds);
    }, [selectedPropertyNumber, userConnections.length]);

    // Select All logic
    const handleSelectAllConnections = (checked: boolean) => {
        if (checked) {
            setSelectedConnections(allConnectionIds);
        } else {
            setSelectedConnections([]);
        }
    };

    // Quick Actions - Unified with desktop
    const quickActions = [
        { icon: Droplets, label: "Track Status", color: "from-blue-500 to-cyan-600", action: () => onNavigate("trackStatus") },
        { icon: FileText, label: "Passbook", color: "from-purple-500 to-pink-600", action: () => onNavigate("passbook") },
        { icon: MessageSquare, label: "Grievances", color: "from-orange-500 to-red-600", action: () => onNavigate("grievances") },
        { icon: Calculator, label: "Calculator", color: "from-green-500 to-emerald-600", action: () => onNavigate("calculator") },
    ];

    const handlePaySelected = () => {
        toast.success("Payment initiated!");
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-cyan-50 pb-20">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white p-4 shadow-lg sticky top-0 z-20">
                <div className="flex items-center gap-2 mb-3">
                    <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                        <Droplets className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                        <h1 className="text-lg font-bold">Dashboard</h1>
                        <p className="text-xs opacity-90">Water Tax Portal</p>
                    </div>
                </div>

                {/* Property Selector */}
                <select
                    value={currentProperty}
                    onChange={(e) => setCurrentProperty(e.target.value)}
                    className="w-full bg-white text-gray-900 rounded-lg px-3 py-2.5 text-sm font-semibold shadow-md"
                >
                    {user.allProperties?.map((property: any) => (
                        <option key={property.propertyNumber} value={property.propertyNumber}>
                            {property.propertyNumber} - {property.address}
                        </option>
                    ))}
                </select>
            </div>

            <div className="p-4 space-y-4">
                {/* News Marquee */}
                <Card className="bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500 border-2 border-blue-300 shadow-lg overflow-hidden p-0">
                    <div className="flex items-center gap-3 p-3">
                        <div className="w-8 h-8 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center flex-shrink-0">
                            <Megaphone className="w-4 h-4 text-white" />
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <div
                                className="whitespace-nowrap text-white text-sm font-medium"
                                style={{
                                    animation: "marquee 25s linear infinite",
                                }}
                            >
                                🎉 Free Meter Installation &nbsp;&nbsp;•&nbsp;&nbsp; 💧 Rainwater Harvesting Subsidy &nbsp;&nbsp;•&nbsp;&nbsp; 💳 Digital Payment Bonus
                            </div>
                            <style jsx>{`
                @keyframes marquee {
                  0% { transform: translateX(0); }
                  100% { transform: translateX(-50%); }
                }
              `}</style>
                        </div>
                    </div>
                </Card>

                {/* Quick Actions */}
                <div className="grid grid-cols-2 gap-3">
                    {quickActions.map((action, index) => (
                        <motion.div
                            key={index}
                            whileTap={{ scale: 0.95 }}
                        >
                            <Button
                                onClick={action.action}
                                className={`w-full h-24 bg-gradient-to-br ${action.color} text-white shadow-lg border-0 flex flex-col items-center justify-center gap-2`}
                            >
                                <action.icon className="w-8 h-8" />
                                <span className="text-xs font-semibold">{action.label}</span>
                            </Button>
                        </motion.div>
                    ))}
                </div>

                {/* Stats Cards - Grid Layout */}
                <div className="grid grid-cols-2 gap-3">
                    <Card className="bg-gradient-to-br from-blue-500 to-cyan-600 text-white p-3 shadow-lg relative overflow-hidden">
                        <div className="flex items-center gap-2 mb-1.5 overflow-hidden">
                            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                <CreditCard className="w-4 h-4" />
                            </div>
                            <span className="text-[10px] uppercase font-bold tracking-wider opacity-90 truncate">Total Due</span>
                        </div>
                        <p className="text-xl font-bold">₹{totalDue.toLocaleString()}</p>
                        <p className="text-[10px] opacity-75 mt-0.5">{pendingBillsCount} bills pending</p>
                    </Card>
 
                    <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white p-3 shadow-lg">
                        <div className="flex items-center gap-2 mb-1.5 overflow-hidden">
                            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                <Droplets className="w-4 h-4" />
                            </div>
                            <span className="text-[10px] uppercase font-bold tracking-wider opacity-90 truncate">Usage</span>
                        </div>
                        <p className="text-xl font-bold">{totalConsumption} KL</p>
                        <p className="text-[10px] opacity-75 mt-0.5">This month</p>
                    </Card>
 
                    <Card className="bg-gradient-to-br from-orange-500 to-red-600 text-white p-3 shadow-lg">
                        <div className="flex items-center gap-2 mb-1.5 overflow-hidden">
                            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                <Activity className="w-4 h-4" />
                            </div>
                            <span className="text-[10px] uppercase font-bold tracking-wider opacity-90 truncate">Connections</span>
                        </div>
                        <p className="text-xl font-bold">{userConnections.length}</p>
                        <p className="text-[10px] opacity-75 mt-0.5">{userConnections.filter((c: any)=>c.status === 'Active' || c.isActive).length} Active</p>
                    </Card>
 
                    <Card className="bg-gradient-to-br from-purple-500 to-pink-600 text-white p-3 shadow-lg">
                        <div className="flex items-center gap-2 mb-1.5 overflow-hidden">
                            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                <MessageSquare className="w-4 h-4" />
                            </div>
                            <span className="text-[10px] uppercase font-bold tracking-wider opacity-90 truncate">Grievances</span>
                        </div>
                        <p className="text-xl font-bold">0</p>
                        <p className="text-[10px] opacity-75 mt-0.5">0 Urgent</p>
                    </Card>
                </div>

                {/* Payment Summary */}
                {selectedConnections.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <Card className="bg-gradient-to-r from-green-500 to-emerald-500 text-white p-4 shadow-lg">
                            <div className="flex items-center justify-between mb-3">
                                <div>
                                    <p className="text-xs opacity-90">{selectedConnections.length} connection(s) selected</p>
                                    <p className="text-2xl font-bold">
                                        ₹{selectedConnections.reduce((sum, id) => {
                                        const conn = userConnections.find((c: any) => (c.id || c.consumerID || c.consumerNo) === id);
                                        return sum + (conn?.currentDemand || conn?.billAmount || conn?.dueAmount || 0);
                                    }, 0).toLocaleString()}
                                    </p>
                                </div>
                                <Button
                                    onClick={handlePaySelected}
                                    className="bg-white text-green-600 hover:bg-gray-100 h-10 px-4 shadow-md"
                                >
                                    <CreditCard className="w-4 h-4 mr-2" />
                                    Pay Now
                                </Button>
                            </div>
                        </Card>
                    </motion.div>
                )}

                {/* Connections List */}
                <Card className="bg-white/90 backdrop-blur-sm shadow-lg border-2 border-blue-200">
                    <div className="p-4 border-b-2 border-blue-200 bg-gradient-to-r from-blue-50 to-cyan-50 flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                                <Building className="w-5 h-5 text-blue-600" />
                                My Connections
                            </h2>
                            <p className="text-xs text-gray-600 mt-0.5">Property: {selectedPropertyNumber}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                             <input
                                type="checkbox"
                                checked={userConnections.length > 0 && selectedConnections.length === userConnections.length}
                                onChange={(e) => handleSelectAllConnections(e.target.checked)}
                                className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                            />
                            <span className="text-[10px] font-bold text-blue-700 uppercase">Select All</span>
                        </div>
                    </div>

                    <div className="p-3 space-y-3">
                        {userConnections.length === 0 ? (
                            <div className="text-center py-8">
                                <Building className="w-16 h-16 text-gray-300 mx-auto mb-3" />
                                <p className="text-gray-500 text-sm">No connections found for this property.</p>
                            </div>
                        ) : (
                                userConnections.map((conn: any) => {
                                const id = conn.id || conn.consumerID || conn.consumerNo;
                                const isSelected = selectedConnections.includes(id);
                                return (
                                    <Card key={id} className={`border-2 transition-all duration-300 ${isSelected ? 'border-blue-400 bg-blue-50/30' : 'border-gray-200 bg-white'} p-3`}>
                                        <div className="flex items-start justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="checkbox"
                                                    checked={isSelected}
                                                    onChange={(e) => {
                                                        const checked = e.target.checked;
                                                        if (checked) {
                                                            setSelectedConnections(prev => Array.from(new Set([...prev, id])));
                                                        } else {
                                                            setSelectedConnections(prev => prev.filter(item => item !== id));
                                                        }
                                                    }}
                                                    className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                                                />
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                        <span className="text-sm font-black text-gray-900 truncate">
                                                            {conn.consumerNo || conn.consumerNumber || conn.consumerID || "N/A"}
                                                        </span>
                                                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
                                                            (conn.connectionTypeName || conn.categoryName) === 'Residential' 
                                                            ? 'bg-blue-100 text-blue-700' 
                                                            : 'bg-purple-100 text-purple-700'
                                                        }`}>
                                                            {conn.connectionTypeName || conn.categoryName || 'N/A'}
                                                        </span>
                                                    </div>
                                                    <p className="text-[10px] text-gray-500 font-medium">Prop: {conn.propertyNo || conn.propertyNumber}</p>
                                                </div>
                                            </div>
                                            {conn.billAmount > 0 ? (
                                                <div className="text-right">
                                                    <span className="inline-block px-1.5 py-0.5 rounded text-[10px] bg-red-100 text-red-700 border border-red-200 font-bold whitespace-nowrap">
                                                        Due: ₹{conn.billAmount.toLocaleString()}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="inline-block px-1.5 py-0.5 rounded text-[10px] bg-green-100 text-green-700 border border-green-200 font-bold">
                                                    No Dues
                                                </span>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-2 gap-y-1.5 gap-x-2 text-[10px] pt-2 border-t border-gray-100">
                                            <div className="flex items-center gap-1.5 text-gray-600">
                                                <MapPin className="w-3 h-3 text-blue-500" />
                                                <span className="truncate">{conn.areaName || conn.zoneNo || "N/A"}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-gray-600">
                                                <Home className="w-3 h-3 text-emerald-500" />
                                                <span className="truncate">{conn.subAreaName || conn.wardNo || "N/A"}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-gray-600">
                                                <Droplets className="w-3 h-3 text-cyan-500" />
                                                <span className="font-bold">{conn.consumption || "0"} KL</span>
                                            </div>
                                            {(conn.meterNo || conn.meterNumber) && (
                                                <div className="flex items-center gap-1.5 text-gray-600">
                                                    <Activity className="w-3 h-3 text-orange-500" />
                                                    <span className="truncate">M: {conn.meterNo || conn.meterNumber}</span>
                                                </div>
                                            )}
                                        </div>
                                    </Card>
                                );
                            })
                        )}
                    </div>
                </Card>

                {/* New Connection Button */}
                <Button
                    onClick={() => setShowNewConnectionDialog(true)}
                    className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white h-12 shadow-lg"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Add New Connection
                </Button>

                {/* New Connection Drawer */}
                <Drawer
                    open={showNewConnectionDialog}
                    onClose={() => setShowNewConnectionDialog(false)}
                    title={
                        <div className="flex items-center gap-2 text-xl font-bold text-blue-700">
                            <Building className="w-6 h-6" />
                            New Water Connection
                        </div>
                    }
                    width="xl"
                >
                    <NewConnectionFormContent
                        data-testid="new-connection-form"
                        user={user}
                        selectedProperty={user.allProperties.find((p: any) => p.propertyNumber === currentProperty)}
                        onBack={() => setShowNewConnectionDialog(false)}
                        onSubmitSuccess={() => setShowNewConnectionDialog(false)}
                    />
                </Drawer>
            </div>
        </div>
    );
}
