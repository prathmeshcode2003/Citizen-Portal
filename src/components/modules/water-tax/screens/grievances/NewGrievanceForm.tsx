"use client";

import { useState, useEffect } from "react";
import { Button, Drawer, Input } from "@/components/common";
import {
  UserCircle2,
  MapPin,
  Building2,
  Home,
  Hash,
  FileText,
  Phone,
  CheckCircle,
  User,
  Plug,
  Calendar,
  Upload,
  Eye,
  Trash2,
  Loader2,
  Check,
  Droplets,
} from "lucide-react";
import { toast } from "sonner";
import { 
  refreshConnectionsAction, 
  submitGrievanceAction,
  getAllApplicationMastAction,
} from "@/app/[locale]/water-tax/actions";

interface NewGrievanceFormProps {
  open: boolean;
  user: any;
  onClose: () => void;
  onSubmit: (data: any) => void;
}

export function NewGrievanceForm({
  open,
  user,
  onClose,
  onSubmit,
}: NewGrievanceFormProps) {
  const [availableConnections, setAvailableConnections] = useState<any[]>([]);
  const [isLoadingConnections, setIsLoadingConnections] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [applicationTypes, setApplicationTypes] = useState<any[]>([]);
  const [isLoadingTypes, setIsLoadingTypes] = useState(false);

  // Fetch connections from API
  useEffect(() => {
    const fetchConnections = async () => {
      if (!open || !user) return;

      try {
        setIsLoadingConnections(true);
        setConnectionError(null);

        // Try multiple possible mobile number properties
        const mobileNo = user?.mobileNo || user?.mobile || user?.phoneNumber || user?.citizenId;

        if (!mobileNo) {
          throw new Error('Mobile number not found in session.');
        }

        const result = await refreshConnectionsAction();

        if (result.success && result.data) {
          setAvailableConnections(result.data);
        } else {
          setAvailableConnections([]);
        }
      } catch (error) {
        console.error('Error fetching connections:', error);
        setConnectionError(error instanceof Error ? error.message : 'Failed to fetch connections');
      } finally {
        setIsLoadingConnections(false);
      }
    };

    fetchConnections();
  }, [open, user]);

  // Fetch application types from ApplicationMast
  useEffect(() => {
    const fetchTypes = async () => {
      try {
        setIsLoadingTypes(true);
        const result = await getAllApplicationMastAction();
        if (result.success && result.data) {
          const rawData = result.data;
          const arrayData = Array.isArray(rawData) ? rawData : [rawData];
          // Map fields to ensure consistency and unique IDs
          const mappedTypes = arrayData.map((type: any, index: number) => ({
            ...type,
            id: type.id || type.applicationCode || `type-${index}`,
            applicationName: type.applicationName || type.applicationCode || "Unknown Type"
          }));
          setApplicationTypes(mappedTypes);
        }
      } catch (error) {
        console.error("Error fetching application types:", error);
      } finally {
        setIsLoadingTypes(false);
      }
    };
    fetchTypes();
  }, [open]);

  const [selectedConnectionId, setSelectedConnectionId] = useState("");
  const [selectedConsumer, setSelectedConsumer] = useState<any>(null);
  const [editableMobileNumber, setEditableMobileNumber] = useState("");
  const [applicationType, setApplicationType] = useState("");
  const [applicationDate, setApplicationDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [reason, setReason] = useState("");
  const [documentUploads, setDocumentUploads] = useState<{
    [key: string]: { file: File | null; status: string };
  }>({});
  const [viewingDocument, setViewingDocument] = useState<{
    name: string;
    file: File;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [grievanceNumber, setGrievanceNumber] = useState("");

  const handleConnectionSelect = (connectionId: string) => {
    setSelectedConnectionId(connectionId);

    const connection = availableConnections.find(
      (conn) => (conn.id || conn.consumerID)?.toString() === connectionId
    );

    if (connection) {
      // Map API fields to form fields
      const mappedConsumer = {
        ...connection,
        consumerNo: connection.consumerNo,
        zoneNo: connection.areaName || "",
        wardNo: connection.wardName || connection.subAreaName || "",
        propertyNo: connection.propertyNo || "",
        upicId: connection.upicId || connection.oldConsumerNo || "",
        address: connection.addressEnglish || connection.address || "",
        name: connection.consumerNameEnglish || connection.consumerName || "",
        email: connection.emailId || "",
        connectionType: connection.connectionCategoryName || "",
        category: connection.connectionTypeName || "",
        status: connection.isActive ? "Active" : "Inactive",
        tapSize: connection.pipeSizeName || "",
      };

      setSelectedConsumer(mappedConsumer);
      setEditableMobileNumber(connection.mobileNo || "");
      toast.success(`Connection ${connection.consumerNo} selected`);
    }
  };

  const handleSubmit = async () => {
    if (!selectedConnectionId) {
      toast.error("Please select a connection");
      return;
    }
    if (!applicationType) {
      toast.error("Please select an application type");
      return;
    }
    if (!reason.trim()) {
      toast.error("Please enter a remark");
      return;
    }
    if (!editableMobileNumber || editableMobileNumber.length < 6) {
      toast.error("Please enter a valid mobile number");
      return;
    }

    setIsSubmitting(true);

    try {
      // Call the server action instead of client-side service
      const response = await submitGrievanceAction({
        selectedConnectionId,
        selectedConsumer,
        applicationType,
        applicationDate,
        reason,
        mobileNumber: editableMobileNumber,
        documentUploads
      });

      if (response.success && response.data?.id) {
        setGrievanceNumber(response.data.id);
        toast.success(`Grievance submitted successfully! ID: ${response.data.id}`);
        setShowSuccessDialog(true);

        if (onSubmit) {
          onSubmit({
            grievanceNumber: response.data.id,
            applicationType,
            applicationDate,
            reason,
            consumerDetails: selectedConsumer,
            mobileNumber: editableMobileNumber,
            documents: documentUploads,
          });
        }

        setTimeout(() => {
          setShowSuccessDialog(false);
          onClose();
          setApplicationType("");
          setReason("");
          setDocumentUploads({});
          setSelectedConnectionId("");
          setSelectedConsumer(null);
        }, 3000);
      } else {
        toast.error(response.error || "Failed to submit grievance");
      }
    } catch (error) {
      console.error('Submission error:', error);
      toast.error("Failed to submit grievance. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <>
      <Drawer
        open={open}
        onClose={onClose}
        title={
          <div className="flex items-center gap-2 text-lg sm:text-xl font-bold text-blue-700">
            <FileText className="w-5 h-5 sm:w-6 sm:h-6" />
            New Grievance Application
          </div>
        }
        width="xl"
      >
        {/* Header Info */}
        <div className="mb-3 sm:mb-4 px-1 sm:px-0">
          <p className="text-xs sm:text-sm text-gray-600">
            Submit a new grievance regarding your water connection
          </p>
        </div>
        {/* Connection Selector */}
        <div className="mb-3 sm:mb-4 w-full bg-gradient-to-r from-cyan-400 to-teal-500 p-3 sm:p-4 rounded-xl shadow-lg border-2 border-cyan-300">
          <label className="text-xs sm:text-sm text-white mb-2 block flex items-center gap-1 sm:gap-2 font-bold">
            <Droplets className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            Select Connection <span className="text-red-100">*</span>
          </label>
          <div className="relative">
            <select
              value={selectedConnectionId}
              onChange={(e) => handleConnectionSelect(e.target.value)}
              disabled={isLoadingConnections}
              className="w-full h-10 sm:h-12 text-xs sm:text-sm border-2 border-white/60 bg-white hover:bg-gray-50 transition-colors shadow-md rounded-md px-3 sm:px-4 appearance-none disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              <option value="">
                {isLoadingConnections ? "Loading connections..." : "Choose connection..."}
              </option>
              {!isLoadingConnections && availableConnections.map((connection) => (
                <option key={connection.consumerID} value={connection.consumerID} className="text-xs sm:text-sm">
                  {connection.consumerNo} | {connection.connectionTypeName} | {connection.connectionCategoryName}
                </option>
              ))}
            </select>
            {isLoadingConnections && (
              <div className="absolute right-3 sm:right-4 top-2.5 sm:top-3">
                <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin text-cyan-600" />
              </div>
            )}
          </div>
          {connectionError && (
            <p className="text-[10px] sm:text-xs text-red-100 mt-1 font-semibold">{connectionError}</p>
          )}
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto px-2 sm:px-6 py-2 sm:py-4">
          <div className="relative bg-white backdrop-blur-xl rounded-xl sm:rounded-2xl border-2 border-purple-200/50 p-3 sm:p-4 shadow-xl sm:shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-50/70 via-pink-50/30 to-blue-50/50 rounded-xl sm:rounded-2xl pointer-events-none" />
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-blue-400 rounded-t-xl sm:rounded-t-2xl" />
            <div className="relative z-10 space-y-3 sm:space-y-4">
              {/* Consumer Details */}
              {selectedConsumer && (
                <div className="bg-gradient-to-br from-blue-50/40 via-indigo-50/30 to-purple-50/40 rounded-lg sm:rounded-xl shadow-md border-2 border-blue-200/50 overflow-hidden">
                  <div className="px-3 sm:px-4 py-2 sm:py-2.5 bg-gradient-to-r from-blue-500 to-cyan-600 border-b-2 border-white/30">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
                        <UserCircle2 className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                      </div>
                      <span className="text-xs sm:text-sm text-white drop-shadow-md font-extrabold">
                        Consumer Details
                      </span>
                    </div>
                  </div>
                  <div className="p-2 sm:p-3 space-y-2 sm:space-y-3">
                    {/* First Row - Responsive Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2 sm:gap-3">
                      <div className="lg:col-span-1">
                        <label className="text-[10px] sm:text-xs flex items-center gap-1 mb-1 text-blue-700 font-bold">
                          <MapPin className="w-3 h-3 text-blue-600" />
                          Zone
                        </label>
                        <Input
                          type="text"
                          value={selectedConsumer.zoneNo}
                          onChange={(e) =>
                            setSelectedConsumer({
                              ...selectedConsumer,
                              zoneNo: e.target.value,
                            })
                          }
                          className="h-8 sm:h-9 text-xs border-2 border-blue-300/60 focus:border-blue-500 bg-white rounded-lg shadow-sm font-semibold"
                        />
                      </div>
                      <div className="lg:col-span-1">
                        <label className="text-[10px] sm:text-xs flex items-center gap-1 mb-1 text-indigo-700 font-bold">
                          <Building2 className="w-3 h-3 text-indigo-600" />
                          Ward
                        </label>
                        <Input
                          type="text"
                          value={selectedConsumer.wardNo}
                          onChange={(e) =>
                            setSelectedConsumer({
                              ...selectedConsumer,
                              wardNo: e.target.value,
                            })
                          }
                          className="h-8 sm:h-9 text-xs border-2 border-indigo-300/60 focus:border-indigo-500 bg-white rounded-lg shadow-sm font-semibold"
                        />
                      </div>
                      <div className="lg:col-span-2">
                        <label className="text-[10px] sm:text-xs flex items-center gap-1 mb-1 text-purple-700 font-bold">
                          <Home className="w-3 h-3 text-purple-600" />
                          Property No
                        </label>
                        <Input
                          type="text"
                          value={selectedConsumer.propertyNo}
                          onChange={(e) =>
                            setSelectedConsumer({
                              ...selectedConsumer,
                              propertyNo: e.target.value,
                            })
                          }
                          className="h-8 sm:h-9 text-xs border-2 border-purple-300/60 focus:border-purple-500 bg-white rounded-lg shadow-sm font-semibold"
                        />
                      </div>
                      <div className="lg:col-span-2">
                        <label className="text-[10px] sm:text-xs flex items-center gap-1 mb-1 text-cyan-700 font-bold">
                          <Hash className="w-3 h-3 text-cyan-600" />
                          Consumer No
                        </label>
                        <Input
                          type="text"
                          value={selectedConsumer.consumerNo}
                          disabled
                          className="h-8 sm:h-9 text-xs border-2 border-cyan-300/60 bg-cyan-50/50 text-cyan-900 cursor-not-allowed rounded-lg shadow-sm font-semibold"
                        />
                      </div>
                      <div className="lg:col-span-2">
                        <label className="text-[10px] sm:text-xs flex items-center gap-1 mb-1 text-sky-700 font-bold">
                          <FileText className="w-3 h-3 text-sky-600" />
                          UPIC ID
                        </label>
                        <Input
                          type="text"
                          value={selectedConsumer.upicId}
                          disabled
                          className="h-8 sm:h-9 text-xs border-2 border-sky-300/60 bg-sky-50/50 text-sky-900 cursor-not-allowed rounded-lg shadow-sm font-semibold"
                        />
                      </div>
                      <div className="lg:col-span-2">
                        <label className="text-[10px] sm:text-xs flex items-center gap-1 mb-1 text-emerald-700 font-bold">
                          <Phone className="w-3 h-3 text-emerald-600" />
                          Mobile Number
                        </label>
                        <Input
                          type="text"
                          value={editableMobileNumber}
                          onChange={(e) => {
                            const value = e.target.value
                              .replace(/\D/g, "")
                              .slice(0, 10);
                            setEditableMobileNumber(value);
                          }}
                          className="h-8 sm:h-9 text-xs border-2 border-emerald-300/60 focus:border-emerald-500 bg-white rounded-lg shadow-sm font-semibold"
                        />
                      </div>
                      <div className="lg:col-span-2">
                        <label className="text-[10px] sm:text-xs flex items-center gap-1 mb-1 text-green-700 font-bold">
                          <CheckCircle className="w-3 h-3 text-green-600" />
                          Status
                        </label>
                        <Input
                          type="text"
                          value={selectedConsumer.status}
                          disabled
                          className="h-8 sm:h-9 text-xs border-2 border-green-300/60 bg-green-50/50 text-green-900 cursor-not-allowed rounded-lg shadow-sm font-semibold"
                        />
                      </div>
                    </div>
                    {/* Second Row - Responsive Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2 sm:gap-3">
                      <div className="lg:col-span-2">
                        <label className="text-[10px] sm:text-xs flex items-center gap-1 mb-1 text-blue-700 font-bold">
                          <User className="w-3 h-3 text-blue-600" />
                          Applicant Name
                        </label>
                        <Input
                          type="text"
                          value={selectedConsumer.name}
                          onChange={(e) =>
                            setSelectedConsumer({
                              ...selectedConsumer,
                              name: e.target.value,
                            })
                          }
                          className="h-8 sm:h-9 text-xs border-2 border-blue-300/60 focus:border-blue-500 bg-white rounded-lg shadow-sm font-semibold"
                        />
                      </div>
                      <div className="lg:col-span-3">
                        <label className="text-[10px] sm:text-xs flex items-center gap-1 mb-1 text-teal-700 font-bold">
                          <FileText className="w-3 h-3 text-teal-600" />
                          Email
                        </label>
                        <Input
                          type="email"
                          value={selectedConsumer.email}
                          onChange={(e) =>
                            setSelectedConsumer({
                              ...selectedConsumer,
                              email: e.target.value,
                            })
                          }
                          className="h-8 sm:h-9 text-xs border-2 border-teal-300/60 focus:border-teal-500 bg-white rounded-lg shadow-sm font-semibold"
                        />
                      </div>
                      <div className="lg:col-span-2">
                        <label className="text-[10px] sm:text-xs flex items-center gap-1 mb-1 text-violet-700 font-bold">
                          <Plug className="w-3 h-3 text-violet-600" />
                          Connection Category
                        </label>
                        <select
                          value={selectedConsumer.connectionType}
                          onChange={(e) =>
                            setSelectedConsumer({
                              ...selectedConsumer,
                              connectionType: e.target.value,
                            })
                          }
                          className="h-8 sm:h-9 text-xs border-2 border-violet-300/60 focus:border-violet-500 bg-white rounded-lg shadow-sm w-full px-2 sm:px-3 font-semibold"
                        >
                          <option value="Commercial">Commercial</option>
                          <option value="Industrial">Industrial</option>
                          <option value="Domestic">Domestic</option>
                        </select>
                      </div>
                      <div className="lg:col-span-2">
                        <label className="text-[10px] sm:text-xs flex items-center gap-1 mb-1 text-pink-700 font-bold">
                          <FileText className="w-3 h-3 text-pink-600" />
                          Connection Type
                        </label>
                        <select
                          value={selectedConsumer.category}
                          onChange={(e) =>
                            setSelectedConsumer({
                              ...selectedConsumer,
                              category: e.target.value,
                            })
                          }
                          className="h-8 sm:h-9 text-xs border-2 border-pink-300/60 focus:border-pink-500 bg-white rounded-lg shadow-sm w-full px-2 sm:px-3 font-semibold"
                        >
                          <option value="Meter">Meter</option>
                          <option value="Non-Meter">Non-Meter</option>
                        </select>
                      </div>
                      <div className="lg:col-span-3">
                        <label className="text-[10px] sm:text-xs flex items-center gap-1 mb-1 text-amber-700 font-bold">
                          <Droplets className="w-3 h-3 text-amber-600" />
                          Tap Size
                        </label>
                        <select
                          value={selectedConsumer.tapSize}
                          onChange={(e) =>
                            setSelectedConsumer({
                              ...selectedConsumer,
                              tapSize: e.target.value,
                            })
                          }
                          className="h-8 sm:h-9 text-xs border-2 border-amber-300/60 focus:border-amber-500 bg-white rounded-lg shadow-sm w-full px-2 sm:px-3 font-semibold"
                        >
                          <option value="15mm (1/2 inch)">15mm (1/2 inch)</option>
                          <option value="20mm (3/4 inch)">20mm (3/4 inch)</option>
                          <option value="25mm (1 inch)">25mm (1 inch)</option>
                          <option value="50mm (2 inch)">50mm (2 inch)</option>
                        </select>
                      </div>
                    </div>
                    {/* Third Row - Address */}
                    <div className="grid grid-cols-1 gap-2">
                      <div className="col-span-1">
                        <label className="text-[10px] sm:text-xs flex items-center gap-1 mb-1 text-orange-700 font-bold">
                          <MapPin className="w-3 h-3 text-orange-600" />
                          Address
                        </label>
                        <Input
                          type="text"
                          value={selectedConsumer.address}
                          onChange={(e) =>
                            setSelectedConsumer({
                              ...selectedConsumer,
                              address: e.target.value,
                            })
                          }
                          className="h-8 sm:h-9 text-xs border-2 border-orange-300/60 focus:border-orange-500 bg-white rounded-lg shadow-sm font-semibold"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Application Details */}
              <div className="bg-gradient-to-br from-purple-50/40 via-pink-50/30 to-blue-50/40 rounded-lg sm:rounded-xl shadow-md border-2 border-purple-200/50 overflow-hidden">
                <div className="px-3 sm:px-4 py-2 sm:py-2.5 bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500 border-b-2 border-white/30">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
                      <FileText className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                    </div>
                    <span className="text-white text-xs sm:text-sm drop-shadow-md font-extrabold">
                      Application Details
                    </span>
                  </div>
                </div>
                <div className="p-2 sm:p-3 space-y-2 sm:space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2 sm:gap-3">
                    <div className="lg:col-span-3">
                      <label className="text-[10px] sm:text-xs flex items-center gap-1.5 font-bold">
                        <FileText className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-purple-600" />
                        Application Type <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={applicationType}
                        onChange={(e) => setApplicationType(e.target.value)}
                        className="h-8 sm:h-9 text-xs sm:text-sm border-2 border-purple-300/60 focus:border-purple-500 rounded-lg sm:rounded-xl w-full px-2 sm:px-3"
                      >
                        <option value="">Select type</option>
                        {isLoadingTypes ? (
                          <option disabled>Loading types...</option>
                        ) : applicationTypes && applicationTypes.length > 0 ? (
                          applicationTypes.map((type: any) => (
                            <option key={type.id.toString()} value={type.applicationCode || type.id}>
                              {type.applicationName}
                            </option>
                          ))
                        ) : (
                          <option disabled>No application types available</option>
                        )}
                      </select>
                    </div>
                    <div className="lg:col-span-2">
                      <label className="text-[10px] sm:text-xs flex items-center gap-1.5 font-bold">
                        <Calendar className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-blue-600" />
                        Date <span className="text-red-500">*</span>
                      </label>
                      <Input
                        type="date"
                        value={applicationDate}
                        onChange={(e) => setApplicationDate(e.target.value)}
                        className="h-8 sm:h-9 text-xs sm:text-sm border-2 border-blue-200/70 focus:border-blue-600 rounded-lg sm:rounded-xl px-2 sm:px-3 py-1"
                      />
                    </div>
                    <div className="lg:col-span-7">
                      <label className="text-[10px] sm:text-xs flex items-center gap-1.5 font-bold">
                        <FileText className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-orange-600" />
                        Remark <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        placeholder="Enter Remark"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        rows={1}
                        className="w-full min-h-[32px] sm:min-h-[36px] text-xs sm:text-sm border-2 border-orange-200/70 focus:border-orange-600 rounded-lg sm:rounded-xl resize-y px-2 sm:px-3 py-1 sm:py-2 font-semibold"
                      />
                    </div>
                    {/* Document Uploads - Responsive */}
                    <div className="lg:col-span-12">
                      <label className="text-[10px] sm:text-xs flex items-center gap-1.5 font-bold text-purple-700 mb-2">
                        <Upload className="w-3 h-3 sm:w-4 sm:h-4 text-purple-600" />
                        Upload Documents
                      </label>
                      <div className="bg-white rounded-lg sm:rounded-xl border-2 border-purple-200/60 overflow-hidden shadow-sm">
                        {/* Mobile View - Card Layout */}
                        <div className="block sm:hidden">
                          {[
                            { id: "aadhar", name: "Aadhar Card", type: "Required" },
                            { id: "property-tax", name: "Property Tax Receipt", type: "Required" },
                            { id: "identity", name: "Identity Proof", type: "Required" },
                            { id: "address", name: "Address Proof", type: "Optional" },
                          ].map((doc, index) => {
                            const uploaded = documentUploads[doc.id];
                            const isUploaded = uploaded && uploaded.file;
                            return (
                              <div key={index} className="border-b border-purple-100/50 p-3 last:border-b-0">
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <FileText className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                                      <span className="text-sm font-semibold text-gray-800">{doc.name}</span>
                                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                        doc.type === "Required" 
                                          ? "bg-red-100 text-red-700" 
                                          : "bg-blue-100 text-blue-700"
                                      }`}>
                                        {doc.type}
                                      </span>
                                    </div>
                                    {isUploaded && (
                                      <p className="text-xs text-gray-500 truncate">{uploaded.file?.name}</p>
                                    )}
                                  </div>
                                  <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-semibold ${
                                    isUploaded 
                                      ? "bg-green-100 text-green-700" 
                                      : "bg-gray-100 text-gray-700"
                                  }`}>
                                    {isUploaded ? "✓ Uploaded" : "Not Uploaded"}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  {isUploaded ? (
                                    <>
                                      <Button
                                        size="sm"
                                        variant="secondary"
                                        className="flex-1 h-8 border-blue-300 hover:bg-blue-50 text-blue-700 rounded-lg text-xs"
                                        onClick={() => {
                                          if (uploaded.file) {
                                            setViewingDocument({ name: doc.name, file: uploaded.file });
                                          }
                                        }}
                                      >
                                        <Eye className="w-3 h-3 mr-1" />
                                        View
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="secondary"
                                        className="h-8 px-3 border-red-300 hover:bg-red-50 text-red-700 rounded-lg text-xs"
                                        onClick={() => {
                                          setDocumentUploads((prev) => {
                                            const newUploads = { ...prev };
                                            delete newUploads[doc.id];
                                            return newUploads;
                                          });
                                          toast.success(`${doc.name} removed`);
                                        }}
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </Button>
                                    </>
                                  ) : (
                                    <Button
                                      size="sm"
                                      className="flex-1 h-8 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white rounded-lg shadow-sm text-xs"
                                      onClick={() => {
                                        const input = document.createElement("input");
                                        input.type = "file";
                                        input.accept = ".pdf,.jpg,.jpeg,.png";
                                        input.onchange = (e: any) => {
                                          if (e.target.files && e.target.files[0]) {
                                            const file = e.target.files[0];
                                            setDocumentUploads((prev) => ({
                                              ...prev,
                                              [doc.id]: { file, status: "Uploaded" },
                                            }));
                                            toast.success(`${doc.name} uploaded successfully!`);
                                          }
                                        };
                                        input.click();
                                      }}
                                    >
                                      <Upload className="w-3 h-3 mr-1" />
                                      Upload
                                    </Button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        {/* Desktop/Tablet View - Table Layout */}
                        <div className="hidden sm:block">
                          <table className="w-full">
                            <thead>
                              <tr className="bg-gradient-to-r from-purple-100 via-pink-100 to-blue-100 border-b-2 border-purple-200/50">
                                <th className="px-2 sm:px-3 py-2 sm:py-2.5 text-left text-[10px] sm:text-xs text-purple-900 font-extrabold">Sr. No</th>
                                <th className="px-2 sm:px-3 py-2 sm:py-2.5 text-left text-[10px] sm:text-xs text-purple-900 font-extrabold">Document Name</th>
                                <th className="px-2 sm:px-3 py-2 sm:py-2.5 text-center text-[10px] sm:text-xs text-purple-900 font-extrabold">Type</th>
                                <th className="px-2 sm:px-3 py-2 sm:py-2.5 text-center text-[10px] sm:text-xs text-purple-900 font-extrabold">Status</th>
                                <th className="px-2 sm:px-3 py-2 sm:py-2.5 text-center text-[10px] sm:text-xs text-purple-900 font-extrabold">Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {[
                                { id: "aadhar", name: "Aadhar Card", type: "Required" },
                                { id: "property-tax", name: "Property Tax Receipt", type: "Required" },
                                { id: "identity", name: "Identity Proof", type: "Required" },
                                { id: "address", name: "Address Proof", type: "Optional" },
                              ].map((doc, index) => {
                                const uploaded = documentUploads[doc.id];
                                const isUploaded = uploaded && uploaded.file;
                                return (
                                  <tr key={index} className="border-b border-purple-100/50 hover:bg-purple-50/30 transition-colors">
                                    <td className="px-2 sm:px-3 py-1.5 sm:py-2 text-xs text-gray-700 font-semibold">{index + 1}</td>
                                    <td className="px-2 sm:px-3 py-1.5 sm:py-2 text-xs text-gray-800 font-semibold">
                                      <div className="flex items-center gap-2">
                                        <FileText className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                                        <span className="text-xs sm:text-sm">{doc.name}</span>
                                        {isUploaded && (
                                          <span className="text-[9px] sm:text-[10px] text-gray-500 truncate max-w-[80px] sm:max-w-[120px]">({uploaded.file?.name})</span>
                                        )}
                                      </div>
                                    </td>
                                    <td className="px-2 sm:px-3 py-1.5 sm:py-2 text-center">
                                      <span className={`inline-flex items-center px-1.5 sm:px-2 py-0.5 rounded-md text-[9px] sm:text-[10px] font-bold ${
                                        doc.type === "Required" 
                                          ? "bg-red-100 text-red-700 border border-red-300/50" 
                                          : "bg-blue-100 text-blue-700 border border-blue-300/50"
                                      }`}>
                                        {doc.type}
                                      </span>
                                    </td>
                                    <td className="px-2 sm:px-3 py-1.5 sm:py-2 text-center">
                                      <span className={`inline-flex items-center px-1.5 sm:px-2 py-0.5 rounded-md text-[9px] sm:text-[10px] font-semibold ${
                                        isUploaded 
                                          ? "bg-green-100 text-green-700 border border-green-300/50" 
                                          : "bg-gray-100 text-gray-700 border border-gray-300/50"
                                      }`}>
                                        {isUploaded ? "✓ Uploaded" : "Not Uploaded"}
                                      </span>
                                    </td>
                                    <td className="px-2 sm:px-3 py-1.5 sm:py-2 text-center">
                                      <div className="flex items-center justify-center gap-1">
                                        {isUploaded ? (
                                          <>
                                            <Button
                                              size="sm"
                                              variant="secondary"
                                              className="h-6 sm:h-7 px-1.5 sm:px-2 border-blue-300 hover:bg-blue-50 text-blue-700 rounded-lg text-[10px]"
                                              onClick={() => {
                                                if (uploaded.file) {
                                                  setViewingDocument({ name: doc.name, file: uploaded.file });
                                                }
                                              }}
                                            >
                                              <Eye className="w-3 h-3" />
                                            </Button>
                                            <Button
                                              size="sm"
                                              variant="secondary"
                                              className="h-6 sm:h-7 px-1.5 sm:px-2 border-red-300 hover:bg-red-50 text-red-700 rounded-lg text-[10px]"
                                              onClick={() => {
                                                setDocumentUploads((prev) => {
                                                  const newUploads = { ...prev };
                                                  delete newUploads[doc.id];
                                                  return newUploads;
                                                });
                                                toast.success(`${doc.name} removed`);
                                              }}
                                            >
                                              <Trash2 className="w-3 h-3" />
                                            </Button>
                                          </>
                                        ) : (
                                          <Button
                                            size="sm"
                                            className="h-6 sm:h-7 px-2 sm:px-3 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white rounded-lg shadow-sm text-[10px]"
                                            onClick={() => {
                                              const input = document.createElement("input");
                                              input.type = "file";
                                              input.accept = ".pdf,.jpg,.jpeg,.png";
                                              input.onchange = (e: any) => {
                                                if (e.target.files && e.target.files[0]) {
                                                  const file = e.target.files[0];
                                                  setDocumentUploads((prev) => ({
                                                    ...prev,
                                                    [doc.id]: { file, status: "Uploaded" },
                                                  }));
                                                  toast.success(`${doc.name} uploaded successfully!`);
                                                }
                                              };
                                              input.click();
                                            }}
                                          >
                                            <Upload className="w-3 h-3 mr-1" />
                                            Upload
                                          </Button>
                                        )}
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-3 sm:pt-4 border-t border-purple-200 flex justify-center sm:justify-end">
                <Button
                  onClick={handleSubmit}
                  disabled={
                    !selectedConnectionId ||
                    !applicationType ||
                    !reason.trim() ||
                    !editableMobileNumber ||
                    isSubmitting
                  }
                  className="w-full sm:w-auto bg-gradient-to-r from-blue-600 via-cyan-600 to-teal-600 hover:opacity-90 text-white shadow-lg hover:shadow-xl transition-all px-6 sm:px-8 py-3 sm:py-2 text-sm sm:text-base rounded-lg sm:rounded-xl"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Submit Grievance
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Success Drawer */}
        <Drawer
          open={showSuccessDialog}
          onClose={() => setShowSuccessDialog(false)}
          title={
            <div className="flex items-center gap-2 text-green-700 font-bold text-base sm:text-lg">
              <Check className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
              Grievance Submitted Successfully!
            </div>
          }
          width="sm"
        >
          <div className="text-center px-2 sm:px-4">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-3 sm:mb-4">
              <Check className="w-6 h-6 sm:w-8 sm:h-8 text-green-600" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-green-600 mb-2">
              Grievance Submitted Successfully!
            </h3>
            <p className="text-sm text-gray-600 mb-3 sm:mb-4">
              Your grievance has been successfully registered in the system
            </p>
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 sm:p-4">
              <p className="text-sm text-gray-700 mb-2">
                Your grievance has been registered with ID:
              </p>
              <p className="text-lg sm:text-xl text-green-700 font-extrabold">
                {grievanceNumber}
              </p>
            </div>
            <p className="text-xs sm:text-sm text-gray-600 mt-3 sm:mt-4">
              You will receive updates on your registered mobile number and
              email address.
            </p>
            <div className="flex justify-center mt-4 sm:mt-6">
              <Button 
                onClick={() => setShowSuccessDialog(false)} 
                className="w-full sm:w-auto bg-green-600 text-white px-6 py-2 sm:py-2.5 text-sm sm:text-base rounded-lg shadow"
              >
                Close
              </Button>
            </div>
          </div>
        </Drawer>

        {/* Document Viewer Drawer */}
        <Drawer
          open={!!viewingDocument}
          onClose={() => setViewingDocument(null)}
          title={
            <div className="flex items-center gap-2 text-base sm:text-lg">
              <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
              <span className="truncate">{viewingDocument?.name}</span>
            </div>
          }
          width="md"
        >
          {viewingDocument && (
            <div className="bg-gray-100 rounded-lg p-6 sm:p-8 text-center mx-2 sm:mx-0">
              <FileText className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mx-auto mb-3 sm:mb-4" />
              <p className="text-sm text-gray-600 mb-2 break-words">
                File: {viewingDocument.file?.name}
              </p>
              <p className="text-xs text-gray-500">
                Size: {viewingDocument.file ? (viewingDocument.file.size / 1024).toFixed(2) : 0} KB
              </p>
              <p className="text-xs text-gray-500 mt-3 sm:mt-4">
                Preview not available. Document is ready for submission.
              </p>
            </div>
          )}
        </Drawer>
      </Drawer>
    </>
  );
}