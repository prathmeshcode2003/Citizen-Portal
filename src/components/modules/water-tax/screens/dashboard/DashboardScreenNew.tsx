"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button, Card, Select, SelectTrigger, SelectValue, SelectContent, SelectItem, Checkbox, Badge } from "@/components/common";
import {
  Droplets,
  Home,
  CheckCircle,
  CreditCard,
  IndianRupee,
  Activity,
  MessageSquare,
  TrendingDown,
  TrendingUp,
  Calendar,
  FileText,
  User,
  MapPin,
  Eye,
  XCircle,
  ChevronRight,
  Gauge,
  Wallet,
  CheckCircle2,
  Phone,
  Mail,
  Building,
} from "lucide-react";
import { clearCitizenSession } from "@/app/[locale]/water-tax/actions";
import { useRouter } from "next/navigation";
import { Drawer } from "@/components/common/Drawer";
import { NewConnectionFormContent } from "@/components/modules/water-tax/screens/shared/NewConnectionForm";
import { TrackStatus } from "@/components/modules/water-tax/screens/shared/TrackStatus";
import { NewGrievanceForm } from "@/components/modules/water-tax/screens/grievances/NewGrievanceForm";
import { BillCalculatorScreen } from "@/components/modules/water-tax/screens/bill-calculator/BillCalculatorScreen";
import {
  PropertySelector,
  NewsMarquee,
  QuickActions
} from "@/components/modules/water-tax/screens/shared/mostly";

// Dummy components for tabs (replace with actual implementations)
const MyConnections = () => <div>MyConnections Component</div>;
const NewConnectionForm = () => <div>NewConnectionForm Component</div>;
const PayBills = () => <div>PayBills Component</div>;
const SubmitReading = () => <div>SubmitReading Component</div>;
const WaterBillPassbook = ({ connections }: { connections: any[] }) => (
  <div>
    <h3 className="text-lg font-bold mb-2">Water Bill Passbook</h3>
    {connections.length === 0 ? (
      <div className="text-gray-400">No records found.</div>
    ) : (
      <table className="min-w-full bg-white border">
        <thead>
          <tr>
            <th className="px-2 py-1 border">Consumer No</th>
            <th className="px-2 py-1 border">Property No</th>
            <th className="px-2 py-1 border">Bill Amount</th>
            <th className="px-2 py-1 border">Due Date</th>
            <th className="px-2 py-1 border">Status</th>
          </tr>
        </thead>
        <tbody>
          {connections.map((conn: any) => (
            <tr key={conn.id || conn.consumerID || conn.consumerNo}>
              <td className="px-2 py-1 border">{conn.consumerNo || conn.consumerNumber || conn.consumerID || "N/A"}</td>
              <td className="px-2 py-1 border">{conn.propertyNo || conn.propertyNumber || "N/A"}</td>
              <td className="px-2 py-1 border">₹{(conn.billAmount || 0).toLocaleString()}</td>
              <td className="px-2 py-1 border">{conn.dueDate || "N/A"}</td>
              <td className="px-2 py-1 border">
                {(conn.status || (conn.isActive ? "Active" : "Inactive"))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </div>
);
const Grievances = () => <div>Grievances Component</div>;


// Connection Details Drawer Component
function ConnectionDetailsDrawer({ open, onClose, connection, property }: {
  open: boolean;
  onClose: () => void;
  connection: any;
}) {
  if (!connection) return null;

  const connectionId = connection.id || connection.consumerID || connection.consumerNo;
  const hasOutstandingBill = (connection.billAmount || 0) > 0;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width="xl"
      title={
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center border-2 border-blue-200 shadow-sm">
            <Droplets className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-gray-900 font-bold text-lg leading-tight">Connection Details</h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-blue-600 font-bold text-sm tracking-wide">{connectionId}</span>
              <span className="text-gray-400 text-xs">•</span>
              <span className="text-gray-500 text-xs">Prop: {connection.propertyNo || connection.propertyNumber || 'N/A'}</span>
            </div>
          </div>
        </div>
      }
    >
      <div className="bg-gray-50/50 min-h-full">
        {/* Status Bar - Dynamic Badges */}
        <div className="px-6 py-3 bg-white border-b border-gray-100 flex items-center gap-3">
          <Badge className={connection.connectionTypeName === "Residential" || connection.categoryName === "Residential" ? "bg-blue-100 text-blue-700 border-blue-200" : connection.connectionTypeName === "Commercial" || connection.categoryName === "Commercial" ? "bg-purple-100 text-purple-700 border-purple-200" : "bg-orange-100 text-orange-700 border-orange-200"}>
            <Building className="w-3 h-3 mr-1" />
            {connection.connectionTypeName || connection.categoryName || 'N/A'}
          </Badge>
          <Badge className={(connection.isActive || connection.status === 'Active') ? "bg-green-100 text-green-700 border-green-200" : "bg-red-100 text-red-700 border-red-200"}>
            <CheckCircle className="w-3 h-3 mr-1" />
            {connection.status || (connection.isActive ? 'Active' : 'Inactive')}
          </Badge>
        </div>

        <div className="p-6">
          {/* Main 3-Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* COLUMN 1: Consumer Details */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
            >
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-4 py-3 flex items-center gap-2">
                <User className="w-4 h-4 text-white" />
                <h3 className="text-white font-semibold text-sm uppercase tracking-wide">Consumer Information</h3>
              </div>

              <div className="p-4 space-y-4">
                {/* Photo Wall */}
                <div className="relative group rounded-xl overflow-hidden border-2 border-gray-100 shadow-inner bg-gray-50 aspect-video flex items-center justify-center">
                  {connection.connectionPhoto ? (
                    <img src={connection.connectionPhoto} alt="Property" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    <div className="text-center">
                      <Home className="w-10 h-10 text-blue-200 mx-auto mb-2" />
                      <p className="text-[10px] text-gray-400 font-medium">No Property Photo</p>
                    </div>
                  )}
                  <div className="absolute bottom-0 inset-x-0 bg-black/40 backdrop-blur-[2px] py-1 text-center">
                    <span className="text-[10px] text-white font-medium uppercase tracking-widest">Property View</span>
                  </div>
                </div>

                {/* Detail Grid */}
                <div className="grid grid-cols-1 gap-2.5">
                  <DetailItem label="Full Name" value={connection.consumerNameEnglish || connection.consumerName || connection.ownerName || 'N/A'} icon={User} color="blue" />
                  <DetailItem label="Mobile No" value={connection.mobileNo || connection.mobileNumber || connection.mobile || 'N/A'} icon={Phone} color="emerald" />
                  <DetailItem label="Email Address" value={connection.emailId || connection.email || 'N/A'} icon={Mail} color="violet" />
                  <DetailItem label="Zone / Ward" value={`${connection.areaName || connection.zoneName || 'N/A'} / ${connection.subAreaName || connection.wardName || 'N/A'}`} icon={MapPin} color="orange" />
                  <DetailItem label="Full Address" value={connection.addressEnglish || connection.address || 'N/A'} icon={MapPin} color="slate" fullWidth />
                </div>
              </div>
            </motion.div>

            {/* COLUMN 2: Connection & Meter Details */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
            >
              <div className="bg-gradient-to-r from-cyan-500 to-blue-500 px-4 py-3 flex items-center gap-2">
                <Gauge className="w-4 h-4 text-white" />
                <h3 className="text-white font-semibold text-sm uppercase tracking-wide">Technical Details</h3>
              </div>

              <div className="p-4 space-y-4">
                {/* Meter Photo */}
                <div className="relative group rounded-xl overflow-hidden border-2 border-gray-100 shadow-inner bg-gray-50 aspect-video flex items-center justify-center">
                  {connection.meterPhoto ? (
                    <img src={connection.meterPhoto} alt="Meter" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    <div className="text-center">
                      <Droplets className="w-10 h-10 text-cyan-200 mx-auto mb-2" />
                      <p className="text-[10px] text-gray-400 font-medium">{connection.meterNumber ? 'No Meter Photo' : 'Non-Metered Connection'}</p>
                    </div>
                  )}
                  <div className="absolute bottom-0 inset-x-0 bg-black/40 backdrop-blur-[2px] py-1 text-center">
                    <span className="text-[10px] text-white font-medium uppercase tracking-widest">Meter reading view</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="col-span-1 bg-blue-50/50 p-3 rounded-xl border border-blue-100">
                    <p className="text-[10px] text-blue-600 font-bold uppercase tracking-wider mb-1">Type</p>
                    <p className="text-sm font-bold text-gray-900">{connection.connectionTypeName || connection.categoryName || 'Residential'}</p>
                  </div>
                  <div className="col-span-1 bg-purple-50/50 p-3 rounded-xl border border-purple-100">
                    <p className="text-[10px] text-purple-600 font-bold uppercase tracking-wider mb-1">Tap Size</p>
                    <p className="text-sm font-bold text-gray-900">{connection.sizeName || '1/2 Inch'}</p>
                  </div>

                  {(connection.meterNo || connection.meterNumber) ? (
                    <>
                      <div className="col-span-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Meter Number</p>
                        <p className="text-sm font-mono font-bold text-slate-900 tracking-widest">{connection.meterNo || connection.meterNumber}</p>
                      </div>
                      <div className="col-span-1 bg-emerald-50/50 p-3 rounded-xl border border-emerald-100">
                        <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider mb-1">Current</p>
                        <p className="text-sm font-bold text-emerald-700">{connection.consumption || '0'} KL</p>
                      </div>
                      <div className="col-span-1 bg-cyan-50/50 p-3 rounded-xl border border-cyan-100">
                        <p className="text-[10px] text-cyan-600 font-bold uppercase tracking-wider mb-1">Previous</p>
                        <p className="text-sm font-bold text-cyan-700">{connection.lastReading || '0'} KL</p>
                      </div>
                    </>
                  ) : (
                    <div className="col-span-2 bg-orange-50/50 p-3 rounded-xl border border-orange-100">
                      <p className="text-xs text-orange-700 font-medium">Flat-rate connection (Non-Metered)</p>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    variant="secondary"
                    className="flex-1 bg-white hover:bg-blue-50 text-blue-600 border-blue-200 text-xs py-2 h-auto font-bold"
                  >
                    <FileText className="w-3.5 h-3.5 mr-1.5" />
                    Bill History
                  </Button>
                  <Button
                    variant="secondary"
                    className="flex-1 bg-white hover:bg-emerald-50 text-emerald-600 border-emerald-200 text-xs py-2 h-auto font-bold"
                  >
                    <Wallet className="w-3.5 h-3.5 mr-1.5" />
                    Receipts
                  </Button>
                </div>
              </div>
            </motion.div>

            {/* COLUMN 3: Billing & Payments */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
            >
              <div className="bg-gradient-to-r from-teal-500 to-emerald-500 px-4 py-3 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-white" />
                <h3 className="text-white font-semibold text-sm uppercase tracking-wide">Financial Summary</h3>
              </div>

              <div className="p-4">
                {hasOutstandingBill ? (
                  <div className="space-y-3">
                    <div className="bg-red-50 rounded-xl p-4 border border-red-100 text-center mb-4">
                      <p className="text-red-600 text-[11px] font-bold uppercase tracking-widest mb-1">Total Outstanding Amount</p>
                      <p className="text-2xl font-black text-red-700">₹{connection.billAmount.toLocaleString()}</p>
                    </div>

                    <div className="space-y-2 border border-blue-50 rounded-xl p-3 bg-blue-50/10">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500">Bill Period</span>
                        <span className="text-slate-900 font-semibold">Jan 2025</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500">Current Charges</span>
                        <span className="text-slate-900 font-semibold">₹{((connection.consumption || 0) * 12).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500">Arrears/Dues</span>
                        <span className="text-red-500 font-bold">₹{(connection.billAmount - (connection.consumption || 0) * 12).toFixed(2)}</span>
                      </div>
                      <div className="pt-2 border-t border-blue-50 flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-700">Due Date</span>
                        <Badge className="bg-orange-100 text-orange-700 border-orange-200 text-[10px]">
                          {connection.dueDate || '15 Feb 2025'}
                        </Badge>
                      </div>
                    </div>

                    <Button className="w-full mt-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold shadow-md h-11">
                      Pay Outstanding Bill
                      <IndianRupee className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                ) : (
                  <div className="py-12 text-center">
                    <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-emerald-100">
                      <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                    </div>
                    <h3 className="text-emerald-700 font-bold text-lg mb-1">Account Clear!</h3>
                    <p className="text-slate-500 text-xs max-w-[200px] mx-auto leading-relaxed">There are currently no outstanding bills for this connection.</p>

                    <div className="mt-8 p-3 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                      <p className="text-[10px] text-slate-400 font-medium uppercase mb-2">Last Payment Details</p>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-600">Jan 10, 2025</span>
                        <span className="text-emerald-600 font-bold">₹1,240.00</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </Drawer>
  );
}

// Helper component for detail items
function DetailItem({ label, value, icon: Icon, color, fullWidth }: any) {
  return (
    <div className={`${fullWidth ? 'col-span-1' : ''} group p-2.5 rounded-xl border border-transparent hover:border-gray-100 hover:bg-gray-50/50 transition-all flex items-start gap-3`}>
      <div className={`w-8 h-8 rounded-lg bg-${color}-50 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
        <Icon className={`w-4 h-4 text-${color}-600`} />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider leading-none mb-1">{label}</p>
        <p className="text-sm text-gray-900 font-semibold truncate leading-tight">{value}</p>
      </div>
    </div>
  );
}

// Remove mock data and use only real data from user.connections (API payload)
function DetailedConnectionCard({
  conn,
  selectedConnections,
  handleConnectionCheck,
  onViewDetails,
}: {
  conn: any;
  selectedConnections: string[];
  handleConnectionCheck: (id: string, checked: boolean) => void;
  onViewDetails: (connection: any) => void;
}) {
  const id = conn.id || conn.consumerID || conn.consumerNo;
  const isSelected = selectedConnections.includes(id);

  return (
    <div className="bg-white border-2 border-gray-200 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300">
      {/* Summary View - Always Visible */}
      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 px-4 py-3 flex items-center justify-between border-b-2 border-blue-100">
        <div className="flex items-center gap-3 flex-1">
          {/* Always show checkbox for payment selection */}
          <Checkbox
            checked={isSelected}
            onCheckedChange={(checked: boolean) => handleConnectionCheck(id, checked)}
            className="data-[state=checked]:bg-green-500 bg-white border-2 border-gray-300"
          />
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              {/* Render consumer number instead of index/number */}
              <h3 className="text-gray-900 font-bold text-sm sm:text-base">
                {conn.consumerNo || conn.consumerNumber || conn.consumerID || "N/A"}
              </h3>
              <Badge
                className={
                  (conn.connectionTypeName || conn.categoryName) === "Residential"
                    ? "bg-blue-100 text-blue-700 border-blue-200"
                    : (conn.connectionTypeName || conn.categoryName) === "Commercial"
                      ? "bg-purple-100 text-purple-700 border-purple-200"
                      : "bg-orange-100 text-orange-700 border-orange-200"
                }
              >
                {conn.connectionTypeName || conn.categoryName || "N/A"}
              </Badge>
              {conn.meterType === "meter" && (
                <Badge className="bg-orange-100 text-orange-700 border-orange-200">
                  Meter
                </Badge>
              )}
              <Badge
                className={
                  (conn.status === "Active" || conn.isActive)
                    ? "bg-green-100 text-green-700 border-green-200"
                    : "bg-red-100 text-red-700 border-red-200"
                }
              >
                {conn.status || (conn.isActive ? "Active" : "Inactive")}
              </Badge>
            </div>
            <p className="text-gray-600 text-xs mt-0.5">
              Property: {conn.propertyNo || conn.propertyNumber || conn.propertyId || "N/A"} • Size: {conn.sizeName || conn.size || "N/A"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {conn.billAmount > 0 ? (
            <>
              <div className="flex flex-row gap-2">
                {/* Partial Payment (Current Month Bill) */}
                <div className="bg-blue-100 rounded-lg px-3 py-1.5 border-2 border-blue-200">
                  <p className="text-blue-700 text-[10px] font-medium">Pending Demand</p>
                  <p className="text-blue-900 font-bold text-sm">
                    ₹{((conn.consumption || 0) * 12).toLocaleString()}
                  </p>
                </div>
                {/* Total Demand (Including Previous Dues) */}
                <div className="bg-orange-100 rounded-lg px-3 py-1.5 border-2 border-orange-200">
                  <p className="text-orange-700 text-[10px] font-medium">Current Demand</p>
                  <p className="text-orange-900 font-bold text-sm">
                    ₹{conn.billAmount.toLocaleString()}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-green-100 px-3 py-1 rounded-full border-2 border-green-200">
              <p className="text-green-700 text-xs font-semibold">No Dues</p>
            </div>
          )}
          <Button
            variant="primary"
            size="sm"
            icon={Eye}
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(conn);
            }}
            className="flex-col gap-0.5 h-auto py-1.5 min-w-[80px] bg-blue-500 hover:bg-blue-600 text-white font-semibold shadow-sm"
          >
            <span className="text-[10px] leading-none">View</span>
            <span className="text-[10px] leading-none">Details</span>
          </Button>
        </div>
      </div>
      {/* Quick Info Bar */}
      <div className="bg-gray-50 px-4 py-2">
        <div className="flex items-center gap-4 flex-wrap text-xs">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-blue-600" />
            <span className="text-gray-700 line-clamp-1">{conn.addressEnglish || conn.address || "N/A"}</span>
          </div>
          {/* Zone Name */}
          <div className="flex items-center gap-1.5">
            <span className="text-gray-700 line-clamp-1">
              {conn.areaName || conn.zoneName || conn.zoneNo || "N/A"}
            </span>
          </div>
          {/* Ward Name */}
          <div className="flex items-center gap-1.5">
            <span className="text-gray-700 line-clamp-1">
              {conn.subAreaName || conn.wardName || conn.wardNo || "N/A"}
            </span>
          </div>
          {(conn.meterNo || conn.meterNumber) && (
            <>
              <div className="flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-cyan-600" />
                <span className="text-gray-700">{conn.consumption || "0"} KL</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-orange-600" />
                <span className="text-gray-700">Meter: {conn.meterNo || conn.meterNumber || "N/A"}</span>
              </div>
            </>
          )}
          {conn.billAmount > 0 && (
            <div className="ml-auto">
              <span className="text-orange-600 font-medium">Due: {conn.dueDate || "N/A"}</span>
            </div>
          )}
        </div>
      </div>
      {/* Dialog for details (optional, not implemented here) */}
      {/* ...existing code for dialog if needed... */}
    </div>
  );
}

interface DashboardProps {
  user: any;
  onLogout: () => void;
  onNavigate: (screen: string) => void;
}

export function DashboardScreen({ user, onLogout, onNavigate }: DashboardProps) {
  // State definitions
  const [activeTab, setActiveTab] = useState("dashboard");
  const [currentProperty, setCurrentProperty] = useState<string>(() => {
    const initial = user?.selectedProperty || user?.propertyNumber;
    // If we have an initial value and it exists in our properties list, use it
    if (initial && user?.allProperties?.some((p: any) => p.propertyNumber === initial)) {
      return initial;
    }
    // If we only have one property, auto-select it
    if (user?.allProperties?.length === 1) {
      return user.allProperties[0].propertyNumber;
    }
    return initial || "";
  });
  const [selectedConnections, setSelectedConnections] = useState<string[]>([]);
  const [selectedUsageConnection, setSelectedUsageConnection] = useState<string>("all");
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [showCalculatorDialog, setShowCalculatorDialog] = useState(false);
  const [showNewConnectionDialog, setShowNewConnectionDialog] = useState(false);
  const [showTrackStatusDrawer, setShowTrackStatusDrawer] = useState(false);
  const [showNewGrievanceForm, setShowNewGrievanceForm] = useState(false);
  const [showConnectionDetailsDrawer, setShowConnectionDetailsDrawer] = useState(false);
  const [selectedConnectionForDetails, setSelectedConnectionForDetails] = useState<any>(null);
  const [isBillHistoryOpen, setIsBillHistoryOpen] = useState(false);
  const [isReceiptHistoryOpen, setIsReceiptHistoryOpen] = useState(false);

  const router = useRouter();

  // Auto-select property if only one property exists
  useEffect(() => {
    if (user?.allProperties?.length === 1) {
      const singlePropNum = user.allProperties[0].propertyNumber;
      if (currentProperty !== singlePropNum) {
        setCurrentProperty(singlePropNum);
      }
    }
  }, [user?.allProperties, currentProperty]);

  // Use only real API data
  const selectedPropertyNumber = currentProperty || user?.propertyNumber || user?.selectedProperty;
  const allConnectionDetails = user.connections || [];
  const userConnections = allConnectionDetails.filter((conn: any) =>
    conn.propertyNumber === selectedPropertyNumber ||
    conn.propertyNo === selectedPropertyNumber
  );

  // Map all connections to their IDs for selection, regardless of due amount
  const allConnectionIds = userConnections.map((c: any) => c.id || c.consumerID || c.consumerNo);

  // Calculate totalDue and pendingBillsCount from userConnections
  const totalDue = userConnections.reduce(
    (sum: number, conn: any) => sum + (conn.currentDemand || conn.billAmount || conn.dueAmount || 0),
    0
  );
  const pendingBillsCount = userConnections.filter(
    (conn: any) => (conn.currentDemand || conn.billAmount || conn.dueAmount || 0) > 0
  ).length;
  const totalConsumption = userConnections.reduce((sum: number, conn: any) => sum + (conn.consumption || 0), 0);

  // Generate Recent Activity from Real Data
  const generateRecentActivity = () => {
    const activities: any[] = [];
    const currentDate = new Date();

    // Add payment-related activities
    userConnections.forEach((conn: any, index: number) => {
      if (conn.billAmount && conn.billAmount > 0) {
        activities.push({
          id: `payment-${conn.id || index}`,
          type: 'payment_due',
          title: 'Payment Due',
          description: `₹${conn.billAmount.toLocaleString()} due for ${conn.consumerNo || conn.consumerNumber || `Connection ${index + 1}`}`,
          icon: IndianRupee,
          color: 'from-red-100 to-orange-100',
          iconColor: 'text-red-600',
          timestamp: conn.dueDate || 'Due soon',
          priority: 'high'
        });
      } else {
        activities.push({
          id: `paid-${conn.id || index}`,
          type: 'payment_success',
          title: 'Payment Completed',
          description: `Connection ${conn.consumerNo || conn.consumerNumber || `#${index + 1}`} - No outstanding dues`,
          icon: CheckCircle,
          color: 'from-green-100 to-emerald-100',
          iconColor: 'text-green-600',
          timestamp: 'Recently paid',
          priority: 'normal'
        });
      }

      // Add consumption-related activities
      if (conn.consumption && conn.consumption > 0) {
        activities.push({
          id: `usage-${conn.id || index}`,
          type: 'water_usage',
          title: 'Water Consumption',
          description: `${conn.consumption} KL consumed this month - ${conn.consumerNo || `Connection ${index + 1}`}`,
          icon: Droplets,
          color: 'from-blue-100 to-cyan-100',
          iconColor: 'text-blue-600',
          timestamp: 'This month',
          priority: conn.consumption > 50 ? 'high' : 'normal'
        });
      }

      // Add connection status activities
      activities.push({
        id: `status-${conn.id || index}`,
        type: 'connection_status',
        title: conn.isActive || conn.status === 'Active' ? 'Connection Active' : 'Connection Inactive',
        description: `${conn.consumerNo || conn.consumerNumber || `Connection ${index + 1}`} - ${conn.categoryName || 'Water Connection'}`,
        icon: conn.isActive || conn.status === 'Active' ? CheckCircle : XCircle,
        color: conn.isActive || conn.status === 'Active' ? 'from-green-100 to-emerald-100' : 'from-gray-100 to-slate-100',
        iconColor: conn.isActive || conn.status === 'Active' ? 'text-green-600' : 'text-gray-600',
        timestamp: 'Active',
        priority: 'normal'
      });

      // Add meter reading activities for meter connections
      if (conn.meterNumber) {
        activities.push({
          id: `meter-${conn.id || index}`,
          type: 'meter_reading',
          title: 'Meter Reading',
          description: `Meter ${conn.meterNumber} - Last reading: ${conn.consumption || 0} KL`,
          icon: Activity,
          color: 'from-purple-100 to-pink-100',
          iconColor: 'text-purple-600',
          timestamp: 'Last month',
          priority: 'normal'
        });
      }
    });

    // Add session-based tracked applications and grievances
    try {
      // Using a require/import inside the function to avoid top-level issues with singleton access if it's updated
      const { getAllTrackingEntries } = require('@/services/trackingService');
      const trackedItems = getAllTrackingEntries();

      trackedItems.forEach((item: any) => {
        activities.push({
          id: `tracked-${item.id}`,
          type: 'tracking_update',
          title: item.type === 'application' ? 'Application Registered' : 'Grievance Registered',
          description: `${item.id} - Status: ${item.status}`,
          icon: item.type === 'application' ? FileText : MessageSquare,
          color: item.type === 'application' ? 'from-blue-100 to-cyan-100' : 'from-orange-100 to-red-100',
          iconColor: item.type === 'application' ? 'text-blue-600' : 'text-orange-600',
          timestamp: item.submittedDate || 'Just now',
          priority: 'high'
        });
      });
    } catch (e) {
      console.warn('Tracking entries not available:', e);
    }

    // Add account summary activity
    activities.push({
      id: 'account-summary',
      type: 'account_summary',
      title: 'Account Summary',
      description: `${userConnections.length} active connections • ₹${totalDue.toLocaleString()} total due • ${totalConsumption} KL consumed`,
      icon: User,
      color: 'from-indigo-100 to-purple-100',
      iconColor: 'text-indigo-600',
      timestamp: 'Updated now',
      priority: 'normal'
    });

    // Sort by priority and limit to top 6 activities
    return activities
      .sort((a, b) => {
        const priorityOrder = { high: 0, normal: 1, low: 2 };
        return priorityOrder[a.priority as keyof typeof priorityOrder] - priorityOrder[b.priority as keyof typeof priorityOrder];
      })
      .slice(0, 6);
  };

  const recentActivities = generateRecentActivity();

  // Enhanced Usage Statistics
  const getUsageStatistics = () => {
    const selectedConn = selectedUsageConnection === "all"
      ? null
      : userConnections.find((conn: any) => conn.id === selectedUsageConnection);

    const connections = selectedConn ? [selectedConn] : userConnections;

    const currentMonthConsumption = connections.reduce((sum: number, conn: any) => sum + (conn.consumption || 0), 0);
    const currentMonthBill = connections.reduce((sum: number, conn: any) => sum + (conn.billAmount || 0), 0);
    const activeConnections = connections.filter((conn: any) => conn.isActive || conn.status === 'Active').length;

    // Calculate average monthly consumption (mock historical data for now)
    const historicalMonths = [
      { month: 'Aug', usage: Math.max(currentMonthConsumption * 0.9 + (Math.random() - 0.5) * 10, 0) },
      { month: 'Sep', usage: Math.max(currentMonthConsumption * 1.1 + (Math.random() - 0.5) * 10, 0) },
      { month: 'Oct', usage: Math.max(currentMonthConsumption * 0.95 + (Math.random() - 0.5) * 10, 0) },
      { month: 'Nov', usage: Math.max(currentMonthConsumption * 0.85 + (Math.random() - 0.5) * 10, 0) },
      { month: 'Dec', usage: Math.max(currentMonthConsumption * 0.8 + (Math.random() - 0.5) * 10, 0) },
      { month: 'Jan', usage: currentMonthConsumption },
    ];

    const averageConsumption = historicalMonths.reduce((sum, month) => sum + month.usage, 0) / historicalMonths.length;
    const consumptionTrend = currentMonthConsumption > averageConsumption ? 'up' : 'down';
    const trendPercentage = Math.abs(((currentMonthConsumption - averageConsumption) / averageConsumption) * 100).toFixed(0);

    return {
      currentMonthConsumption,
      currentMonthBill,
      activeConnections,
      historicalMonths,
      consumptionTrend,
      trendPercentage,
      averageConsumption: averageConsumption.toFixed(1)
    };
  };

  const usageStats = getUsageStatistics();

  // Select all logic: by default, select all connections on mount
  useEffect(() => {
    setSelectedConnections(allConnectionIds);
  }, [selectedPropertyNumber, userConnections.length]);

  // Select All checkbox logic
  const handleSelectAllConnections = (checked: boolean) => {
    if (checked) {
      setSelectedConnections(allConnectionIds);
    } else {
      setSelectedConnections([]);
    }
  };

  // Individual checkbox logic
  const handleConnectionCheck = (connectionId: string, checked: boolean) => {
    if (checked) {
      setSelectedConnections(prev => Array.from(new Set([...prev, connectionId])));
    } else {
      setSelectedConnections(prev => prev.filter(id => id !== connectionId));
    }
  };


  // Property switch logic
  const handlePropertySwitch = (propertyNumber: string) => {
    setCurrentProperty(propertyNumber);
  };

  // Select all logic: by default, select all payable connections on mount
  const handlePaySelected = () => {
    setShowPaymentDialog(true);
  };

  // Handler for viewing connection details
  const handleViewConnectionDetails = (connection: any) => {
    setSelectedConnectionForDetails(connection);
    setShowConnectionDetailsDrawer(true);
  };

  // Main UI
  return (
    <main className="px-4 sm:px-6 lg:px-8 py-2 sm:py-3">
      <motion.div
        key="dashboard"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="w-full mx-auto space-y-3 pt-20 md:pt-24"
      ></motion.div>

      {/* Dashboard Main Layout Header */}
      <div className="flex flex-col lg:flex-row gap-4 items-stretch relative">
        {/* Property Selector */}
        <PropertySelector
          properties={user.allProperties}
          currentProperty={currentProperty}
          onPropertyChange={handlePropertySwitch}
        />

        {/* News Marquee Section */}
        <NewsMarquee />

        {/* Quick Action Buttons */}
        <QuickActions
          onNewConnection={() => setShowNewConnectionDialog(true)}
          onTrackStatus={() => setShowTrackStatusDrawer(true)}
          onRaiseComplaint={() => setShowNewGrievanceForm(true)}
        />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-6">
        <StatsCard
          title="Active Connections"
          value={userConnections.length.toString()
          }
          change={userConnections.length > 1 ? "Multiple properties" : "Single property"}
          icon={Droplets}
          color="from-blue-500 to-cyan-500"
          trend="up"
        />
        <StatsCard
          title="Total Due"
          value={`₹${totalDue.toLocaleString()}`}
          change={`${pendingBillsCount} pending ${pendingBillsCount === 1 ? "bill" : "bills"}`}
          icon={IndianRupee}
          color="from-orange-500 to-red-500"
          trend="neutral"
        />
        <StatsCard
          title="Water Consumed"
          value={`${totalConsumption} KL`}
          change="Current month total"
          icon={Activity}
          color="from-teal-500 to-emerald-500"
          trend="neutral"
          onClick={() => setShowCalculatorDialog(true)}
        />
        <StatsCard
          title="Open Grievances"
          value="0"
          change="Response pending"
          icon={MessageSquare}
          color="from-purple-500 to-pink-500"
          trend="neutral"
          onClick={() => setActiveTab("grievances")}
        />
      </div>

      {/* My Connections and Usage/Activity */}
      <div className="grid lg:grid-cols-2 gap-4 sm:gap-6 mt-6">
        {/* My Connections Card */}
        <Card className="p-4 sm:p-5 shadow-lg border-2 border-blue-100 bg-gradient-to-br from-blue-50 to-cyan-50">
          {/* Header with Checkbox */}
          <div className="flex items-center gap-3 mb-[4px] mt-[0px] mr-[0px] ml-[0px]">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-md">
              <Droplets className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-base sm:text-lg text-gray-900 font-bold">My Connections</h3>
              <p className="text-xs text-gray-600">Property {selectedPropertyNumber}</p>
            </div>
            {/* Add Select All checkbox to the right */}
            <div className="flex items-center gap-2">
              <Checkbox
                checked={userConnections.length > 0 && selectedConnections.length === userConnections.length}
                onCheckedChange={(checked: boolean) => handleSelectAllConnections(checked)}
              />
              <label
                htmlFor="select-all"
                className="text-sm text-gray-700 cursor-pointer font-medium"
                style={{ userSelect: "none" }}
              >
                Select All
              </label>
            </div>
          </div>
          {/* Selected Amount Card */}
          {selectedConnections.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-2"
            >
              <Card className="p-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg p-[12px]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs opacity-90">{selectedConnections.length} connection(s) selected</p>
                    <p className="text-xl font-bold">
                      ₹{selectedConnections.reduce((sum, id) => {
                        const conn = userConnections.find((c: any) => (c.id || c.consumerID || c.consumerNo) === id);
                        return sum + (conn?.currentDemand || conn?.billAmount || conn?.dueAmount || 0);
                      }, 0).toLocaleString()}
                    </p>
                  </div>
                  <Button
                    onClick={handlePaySelected}
                    disabled={paymentProcessing}
                    className=" text-green-600 hover:gray-100 h-8 text-xs px-3"
                  >
                    <CreditCard className="w-3 h-3 mr-1" />
                    Pay Now
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}
          {/* Connections List */}
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
            {userConnections.length === 0 ? (
              <div className="text-center text-gray-400 py-10">
                No connections found for this property.
              </div>
            ) : (
              userConnections.map((conn: any) => (
                <DetailedConnectionCard
                  key={conn.id}
                  conn={conn}
                  selectedConnections={selectedConnections}
                  handleConnectionCheck={handleConnectionCheck}
                  onViewDetails={handleViewConnectionDetails}
                />
              ))
            )}
          </div>
        </Card>

        {/* Right Side - Usage Stats and Recent Activity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Water Usage Stats */}
          <Card className="p-3 sm:p-4 shadow-lg border-2 border-blue-100 bg-gradient-to-br from-blue-50 to-cyan-50">
            {/* Header row: logo/heading left, select right */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              {/* Left: Logo and Heading */}
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                  <Activity className="w-5 h-5 text-white" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg text-gray-900 font-bold truncate">Usage</h3>
                  <p className="text-xs text-gray-600 truncate">Overview</p>
                </div>
              </div>
              <div className="w-full sm:w-[180px] lg:w-[210px] flex-shrink-0">
                <Select
                  value={selectedUsageConnection}
                  onValueChange={setSelectedUsageConnection}
                >
                  <SelectTrigger className="w-full h-10">
                    <SelectValue placeholder="Select Connection" />
                  </SelectTrigger>
                  <SelectContent className="bg-white z-[100]">
                    <SelectItem value="all">All Connections</SelectItem>
                    {userConnections.map((c: any) => (
                      <SelectItem key={c.id || c.consumerNo} value={c.id || c.consumerNo}>
                        {c.consumerNo || c.consumerNumber || c.id}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-white rounded-xl p-3 border-2 border-blue-100 shadow-sm">
                <div className="flex items-center gap-2 mb-1">
                  <Droplets className="w-4 h-4 text-blue-600" />
                  <p className="text-xs text-gray-600">This Month</p>
                </div>
                <p className="text-xl font-bold text-blue-600">
                  {usageStats.currentMonthConsumption} KL
                </p>
                <div className="flex items-center gap-1 mt-1">
                  {usageStats.consumptionTrend === 'down' ? (
                    <>
                      <TrendingDown className="w-3 h-3 text-green-600" />
                      <span className="text-xs text-green-600 font-medium">{usageStats.trendPercentage}% less</span>
                    </>
                  ) : (
                    <>
                      <TrendingUp className="w-3 h-3 text-red-600" />
                      <span className="text-xs text-red-600 font-medium">{usageStats.trendPercentage}% more</span>
                    </>
                  )}
                </div>
              </div>
              <div className="bg-white rounded-xl p-3 border-2 border-blue-100 shadow-sm">
                <div className="flex items-center gap-2 mb-1">
                  <IndianRupee className="w-4 h-4 text-orange-600" />
                  <p className="text-xs text-gray-600">Total Bill</p>
                </div>
                <p className="text-xl font-bold text-orange-600">
                  ₹{usageStats.currentMonthBill.toLocaleString()}
                </p>
                <div className="flex items-center gap-1 mt-0.5">
                  <Calendar className="w-3 h-3 text-gray-500" />
                  <span className="text-xs text-gray-600">
                    {pendingBillsCount > 0 ? `${pendingBillsCount} bill(s) due` : 'All paid'}
                  </span>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-gray-700">Last 6 Months Consumption</p>
              <div className="space-y-2">
                {usageStats.historicalMonths.map((data, index) => {
                  const maxUsage = Math.max(...usageStats.historicalMonths.map(m => m.usage));
                  const widthPercentage = maxUsage > 0 ? Math.max((data.usage / maxUsage) * 100, 5) : 5;

                  return (
                    <motion.div
                      key={data.month}
                      initial={{ width: 0 }}
                      animate={{ width: '100%' }}
                      transition={{ delay: index * 0.1, duration: 0.5 }}
                      className="flex items-center gap-2"
                    >
                      <span className="text-xs text-gray-600 w-8 font-medium">{data.month}</span>
                      <div className="flex-1 bg-gray-200 rounded-full h-6 overflow-hidden relative">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${widthPercentage}%` }}
                          transition={{ delay: index * 0.1 + 0.2, duration: 0.6, ease: "easeOut" }}
                          className={`h-full rounded-full flex items-center justify-end pr-2 ${data.month === 'Jan'
                              ? 'bg-gradient-to-r from-emerald-400 to-emerald-500'
                              : index % 3 === 0
                                ? 'bg-gradient-to-r from-blue-400 to-blue-500'
                                : index % 3 === 1
                                  ? 'bg-gradient-to-r from-cyan-400 to-cyan-500'
                                  : 'bg-gradient-to-r from-teal-400 to-teal-500'
                            }`}
                        >
                          <span className="text-xs text-white font-semibold">{Math.round(data.usage)} KL</span>
                        </motion.div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
              {/* Usage Insights */}
              <div className="mt-3 pt-3 border-t border-gray-200">
                <p className="text-xs font-medium text-gray-700 mb-2">Usage Insights</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-blue-50 rounded-lg p-2">
                    <p className="text-blue-600 font-medium">Avg. Monthly</p>
                    <p className="text-blue-800 font-bold">{usageStats.averageConsumption} KL</p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-2">
                    <p className="text-green-600 font-medium">Active Connections</p>
                    <p className="text-green-800 font-bold">{usageStats.activeConnections}</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Recent Activity */}
          <Card className="p-3 sm:p-4 shadow-lg border-2 border-purple-100 bg-gradient-to-br from-purple-50 to-pink-50">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                  <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg text-gray-900 font-bold">Recent Activity</h3>
                  <p className="text-xs text-gray-600">Latest Updates</p>
                </div>
              </div>
              {/* <Button
                variant="ghost"
                size="sm"
                className="text-xs text-purple-600 hover:text-purple-700 hover:bg-purple-100"
              >
                View All
              </Button> */}
            </div>
            <div className="space-y-3">
              {recentActivities.map((activity, index) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-xl p-3 border-2 border-gray-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 bg-gradient-to-br ${activity.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
                      <activity.icon className={`w-5 h-5 ${activity.iconColor}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-900">{activity.title}</p>
                      <p className="text-xs text-gray-600 truncate">{activity.description}</p>
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-xs text-gray-500">{activity.timestamp}</p>
                        {activity.priority === 'high' && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            Priority
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}

              {/* View All Activities Button */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-center pt-2"
              >
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs text-purple-600 hover:text-purple-700 hover:bg-purple-50 w-full"
                  onClick={() => console.log('Navigate to full activity log')}
                >
                  View All Activities
                  <ChevronRight className="w-3 h-3 ml-1" />
                </Button>
              </motion.div>
            </div>
          </Card>
        </div>
      </div>

      {/* Passbook Section - Uncomment to use
      <div className="mt-8">
        <WaterBillPassbook connections={user.connections || []} />
      </div>
      */}

      {/* New Grievance Form */}
      <NewGrievanceForm
        open={showNewGrievanceForm}
        user={user}
        onClose={() => setShowNewGrievanceForm(false)}
        onSubmit={(data) => {
          console.log("New grievance registered:", data);
          setShowNewGrievanceForm(false);
        }}
      />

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
      {/* Track Status Drawer */}
      <TrackStatus
        open={showTrackStatusDrawer}
        onOpenChange={setShowTrackStatusDrawer}
      />

      {/* Connection Details Drawer */}
      <ConnectionDetailsDrawer
        open={showConnectionDetailsDrawer}
        onClose={() => {
          setShowConnectionDetailsDrawer(false);
          setSelectedConnectionForDetails(null);
        }}
        connection={selectedConnectionForDetails}
        property={user.allProperties?.find((p: any) =>
          p.propertyNumber === selectedConnectionForDetails?.propertyNumber ||
          p.propertyNumber === selectedConnectionForDetails?.propertyNo
        )}
      />
    </main>
  );
}

// Stats Card Component
function StatsCard({ title, value, change, icon: Icon, color, trend, onClick }: any) {
  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      transition={{ type: "spring", stiffness: 300 }}
      onClick={onClick}
      className="cursor-pointer h-full"
    >
      <Card className="h-full p-4 shadow-lg border-2 border-transparent hover:border-blue-100 bg-white relative overflow-hidden transition-all duration-300">
        {/* Background Decorative Element */}
        <div
          className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${color} opacity-5 rounded-full -translate-y-1/2 translate-x-1/2`}
        ></div>

        <div className="relative h-full flex flex-col">
          <div className="flex items-start justify-between mb-3">
            <div
              className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-md flex-shrink-0`}
            >
              <Icon className="w-5 h-5 text-white" />
            </div>
            {trend && (
              <div className={`p-1 rounded-full ${trend === 'up' ? 'bg-green-50' : 'bg-red-50'}`}>
                {trend === "up" ? (
                  <TrendingUp className="w-4 h-4 text-green-600" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-600" />
                )}
              </div>
            )}
          </div>

          <div className="mt-auto space-y-1">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider truncate">
              {title}
            </h3>
            <div className="flex items-baseline gap-2">
              <p className="text-xl sm:text-2xl text-gray-900 font-black tracking-tight truncate flex-1">
                {value}
              </p>
            </div>
            {change && (
              <p className="text-[10px] sm:text-xs font-medium text-gray-500 line-clamp-1">
                {change}
              </p>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}