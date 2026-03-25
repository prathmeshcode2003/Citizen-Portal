"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Camera,
  Upload,
  CheckCircle,
  Droplets,
  X,
  Sparkles,
  Eye,
  TrendingUp,
  Gauge,
  ChevronUp,
} from "lucide-react";

import { Button, Card, Input } from "@/components/common";
import { toast } from "sonner";

import { searchConsumer } from "@/services/waterConsumerService";
import {
  analyzeMeterReading,
  confirmMeterReading,
} from "@/services/meterReadingOcr.service";

import { 
  getMeterReadingHistoryAction, 
  submitMeterReadingAction,
  refreshConnectionsAction
} from "@/app/[locale]/water-tax/actions";
import { 
  formatMeterReadingForDisplay,
  type MeterReading,
  type CreateMeterReadingRequest 
} from "@/services/meterReadingService";

import { MeterReadingMobileView } from "./MeterReadingMobileView";

interface MeterReadingScreenProps {
  onNavigate: (screen: string) => void;
  user?: any;
  initialConnections?: any[];
  initialReadingHistory?: any[];
}

interface Connection {
  consumerID: number;
  consumerMeterID: number;
  consumerNo: string;
  oldConsumerNo: string;
  areaName: string;
  subAreaName: string;
  propertyNo: string;
  partitionNo: string | null;
  consumerTitle: string;
  consumerTitleEnglish: string;
  consumerName: string;
  consumerNameEnglish: string;
  mobileNo: string;
  emailId: string;
  address: string;
  addressEnglish: string;
  connectionCategoryName: string;
  connectionTypeName: string;
  pipeSizeName: string;
  wardName: string;
  meterNumber: string;
  meterCompany: string;
  meterSize: string;
  meterCost: number;
  isActive: boolean;
  markedForDeletion: boolean;
  createdDate: string;
  createdBy: number;
  updatedDate: string | null;
  updatedBy: number | null;
  previousReading?: string;
  previousReadingDate?: string;
}

export function MeterReadingScreen({
  onNavigate,
  user,
  initialConnections,
  initialReadingHistory,
}: MeterReadingScreenProps) {
  // API Integration - Fetch user's connections from backend
  const [availableConnections, setAvailableConnections] = useState<Connection[]>([]);
  const [isLoadingConnections, setIsLoadingConnections] = useState(true);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  // OCR states
  const [ocrLogId, setOcrLogId] = useState<number | null>(null);
  const [ocrWarnings, setOcrWarnings] = useState<string[]>([]);
  const [ocrMode, setOcrMode] = useState(false);

  const [selectedConnectionId, setSelectedConnectionId] = useState<string>("");
  const [selectedConnection, setSelectedConnection] = useState<Connection | null>(null);

  const getTodayDate = () => new Date().toISOString().split("T")[0];

  const [readingDate, setReadingDate] = useState(getTodayDate());
  const [currentReading, setCurrentReading] = useState("");
  const [meterPhoto, setMeterPhoto] = useState<string | null>(null);
  const [uploadedDocument, setUploadedDocument] = useState<File | null>(null);
  const [tapSize, setTapSize] = useState("");
  const [showMeterImageDialog, setShowMeterImageDialog] = useState(false);
  const [showAddReadingDrawer, setShowAddReadingDrawer] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [submittedReadingId, setSubmittedReadingId] = useState("");
  const [isOcrProcessing, setIsOcrProcessing] = useState(false);
  const [submittedConsumption, setSubmittedConsumption] = useState<number>(0);
  const [submittedReadingValue, setSubmittedReadingValue] = useState<string>("");

  // OCR Validation States (dialogs are present; you can wire them as needed)
  const [showImageQualityDialog, setShowImageQualityDialog] = useState(false);
  const [imageQualityChecks, setImageQualityChecks] = useState({
    brightness: 0,
    blur: 0,
    meterDetected: false,
    digitsDetected: false,
    confidence: 0,
  });

  const [showOcrResultDialog, setShowOcrResultDialog] = useState(false);
  const [ocrDetectedReading, setOcrDetectedReading] = useState("");
  const [ocrConfidence, setOcrConfidence] = useState(0);
  const [showLowConfidenceDialog, setShowLowConfidenceDialog] = useState(false);
  const [showInvalidImageDialog, setShowInvalidImageDialog] = useState(false);
  const [invalidImageReason, setInvalidImageReason] = useState("");


  // Reading history state
  const [submittedReadings, setSubmittedReadings] = useState<any[]>([]);
  const [meterReadings, setMeterReadings] = useState<MeterReading[]>([]);
  const [actualPreviousReading, setActualPreviousReading] = useState<number>(0);
  const [actualPreviousReadingDate, setActualPreviousReadingDate] = useState<string>("");
  const [connectionRate, setConnectionRate] = useState<number>(8);
  const [isLoadingReadings, setIsLoadingReadings] = useState(false);
  const [readingError, setReadingError] = useState<string | null>(null);
  const [isRefreshingReadings, setIsRefreshingReadings] = useState(false);

  // IMPORTANT: keep this mapping or replace with your actual tariff logic
  const getRateByConnectionType = (type: string): number => {
    // You can map by type/category if needed.
    // For now: use the dynamic state value (already being set elsewhere).
    return connectionRate;
  };

  // Fetch connections from API or use initial ones
  useEffect(() => {
    const loadConnections = async () => {
      try {
        setIsLoadingConnections(true);
        setConnectionError(null);

        let connections: Connection[] = [];

        // If initialConnections are provided, use them first
        if (initialConnections && initialConnections.length > 0) {
          console.log("🔍 Using initial connections from props:", initialConnections.length);
          connections = initialConnections.map((item: any) => ({
            consumerID: item.consumerID || item.id,
            consumerMeterID: item.consumerMeterID || 0,
            consumerNo: item.consumerNo || item.consumerNumber,
            oldConsumerNo: item.oldConsumerNo || "",
            areaName: item.areaName || "",
            subAreaName: item.subAreaName || "",
            propertyNo: item.propertyNo || item.propertyNumber,
            partitionNo: item.partitionNo || null,
            consumerTitle: item.consumerTitle || "",
            consumerTitleEnglish: item.consumerTitleEnglish || "",
            consumerName: item.consumerName || "",
            consumerNameEnglish: item.consumerNameEnglish || "",
            mobileNo: item.mobileNo || "",
            emailId: item.emailId || "",
            address: item.address || "",
            addressEnglish: item.addressEnglish || "",
            connectionCategoryName: item.connectionCategoryName || item.categoryName || "",
            connectionTypeName: item.connectionTypeName || "",
            pipeSizeName: item.pipeSizeName || item.sizeName || "",
            wardName: item.wardName || "",
            meterNumber: item.meterNumber || "",
            meterCompany: item.meterCompany || "",
            meterSize: item.meterSize || item.size || "",
            meterCost: item.meterCost || 0,
            isActive: item.isActive ?? true,
            markedForDeletion: item.markedForDeletion || false,
            createdDate: item.createdDate || new Date().toISOString(),
            createdBy: item.createdBy || 0,
            updatedDate: item.updatedDate || null,
            updatedBy: item.updatedBy || null,
            previousReading: "0",
            previousReadingDate: new Date().toLocaleDateString("en-GB"),
          }));
        } else {
          // Fallback to fetch if not provided
          const mobileNo = user?.mobileNo || user?.mobile || user?.phoneNumber || user?.citizenId;
          if (mobileNo) {
            console.log("📞 Fetching connections via API for:", mobileNo);
            const data = await searchConsumer({ query: mobileNo });
            if (data.items && Array.isArray(data.items)) {
              connections = data.items.map((item: any) => ({
                consumerID: item.consumerID,
                consumerMeterID: item.consumerMeterID || 0,
                consumerNo: item.consumerNo,
                oldConsumerNo: item.oldConsumerNo,
                areaName: item.areaName,
                subAreaName: item.subAreaName,
                propertyNo: item.propertyNo,
                partitionNo: item.partitionNo,
                consumerTitle: item.consumerTitle,
                consumerTitleEnglish: item.consumerTitleEnglish,
                consumerName: item.consumerName,
                consumerNameEnglish: item.consumerNameEnglish,
                mobileNo: item.mobileNo,
                emailId: item.emailId,
                address: item.address,
                addressEnglish: item.addressEnglish,
                connectionCategoryName: item.connectionCategoryName,
                connectionTypeName: item.connectionTypeName,
                pipeSizeName: item.pipeSizeName,
                wardName: item.wardName,
                meterNumber: item.meterNumber,
                meterCompany: item.meterCompany,
                meterSize: item.meterSize,
                meterCost: item.meterCost,
                isActive: item.isActive,
                markedForDeletion: item.markedForDeletion,
                createdDate: item.createdDate,
                createdBy: item.createdBy,
                updatedDate: item.updatedDate,
                updatedBy: item.updatedBy,
                previousReading: "0",
                previousReadingDate: new Date().toLocaleDateString("en-GB"),
              }));
            }
          }
        }

        if (connections.length > 0) {
          setAvailableConnections(connections);
          setSelectedConnectionId(connections[0].consumerID.toString());
          setSelectedConnection(connections[0]);
        }
      } catch (error) {
        console.error("Error loading connections:", error);
        setConnectionError(error instanceof Error ? error.message : "Failed to load connections");
      } finally {
        setIsLoadingConnections(false);
      }
    };

    loadConnections();
  }, [user, initialConnections]);

  // Extract reading history fetch logic into reusable function
  const fetchReadingHistory = async (showLoading = true) => {
    if (!selectedConnection) {
      setSubmittedReadings([]);
      setMeterReadings([]);
      return;
    }

    try {
      if (showLoading) setIsLoadingReadings(true);
      setReadingError(null);

      // Fetch meter readings using Server Action
      console.log('📡 [Server Action] Fetching readings for ConsumerID:', selectedConnection.consumerID);
      const result = await getMeterReadingHistoryAction(selectedConnection.consumerID);
      
      if (result.success && result.data) {
        const readings = result.data;
        setMeterReadings(readings);
        console.log('📊 All readings found:', readings.length);

        // Get the latest reading for previous reading display
        if (readings.length > 0) {
          const sortedReadings = [...readings].sort((a, b) =>
            new Date(b.currentReadingDate).getTime() - new Date(a.currentReadingDate).getTime()
          );
          const latestReading = sortedReadings[0];

        // The latest current reading becomes the previous reading for the next submission
        const nextPreviousReading = latestReading.currentReading;
        setActualPreviousReading(nextPreviousReading);

        // Store the date of that latest reading as the previousReadingDate for the next POST
        const prevDate = latestReading.currentReadingDate
          ? new Date(latestReading.currentReadingDate).toISOString().split('T')[0]
          : '';
        setActualPreviousReadingDate(prevDate);

        console.log('🔄 Setting actualPreviousReading to:', nextPreviousReading, 'date:', prevDate);
      } else {
        setActualPreviousReading(0);
        setActualPreviousReadingDate('');
        console.log('🆕 No previous readings found, setting to 0');
      }

      // Set connection-specific rate
      const rate = getRateByConnectionType(selectedConnection.connectionCategoryName);
      setConnectionRate(rate);

      // Format readings for display
      const formattedReadings = readings.map((reading) => {
        try {
          const formatted = formatMeterReadingForDisplay(reading);
          return {
            ...formatted,
            connectionId: selectedConnection.consumerNo
          };
        } catch (e) {
          console.error('❌ Formatting failed for reading:', reading, e);
          return null;
        }
      }).filter(r => r !== null);

        setSubmittedReadings(formattedReadings);
        console.log('✨ Updated table with readings:', formattedReadings.length);
      } else {
        throw new Error(result.error || "Failed to fetch reading history");
      }

      setIsLoadingReadings(false);

    } catch (error) {
      console.error('❌ Error fetching reading history:', error);
      toast.error("Failed to load reading history");
      setIsLoadingReadings(false);
    }
  };

  // Fetch reading history when connection is selected
  useEffect(() => {
    fetchReadingHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedConnection]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleConnectionSelect = async (connectionId: string) => {
    setSelectedConnectionId(connectionId);

    const connection = availableConnections.find(
      (conn) => conn.consumerID.toString() === connectionId
    );

    console.log("🔗 Connection selection:", {
      connectionId,
      foundConnection: connection,
      consumerNo: connection?.consumerNo,
    });

    if (connection) {
      setSelectedConnection(connection);
      toast.success(`Connection ${connection.consumerNo} selected`);

      // Reset form fields
      setReadingDate(getTodayDate());
      setCurrentReading("");
      setMeterPhoto(null);
      setUploadedDocument(null);
      setTapSize(connection.meterSize || "15mm");

      // Set connection rate
      const rate = getRateByConnectionType(connection.connectionCategoryName);
      setConnectionRate(rate);
      console.log("💰 Connection rate set to:", rate);

      // Reset previous reading - will be updated by fetchReadingHistory
      setActualPreviousReading(0);
    }
  };

  // ✅ FIXED: removed duplicate file declaration + duplicated validation block
  const handleMeterPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      const imageUrl = event.target?.result as string;
      // Extract only the base64 part (after the comma)
      const base64String = imageUrl.split(",")[1] || "";
      console.log("BASE64 LENGTH:", base64String.length);

      setMeterPhoto(imageUrl);
      setUploadedDocument(file);
      setIsOcrProcessing(true);

      try {
        if (!selectedConnection) {
          toast.error("Select connection first");
          return;
        }

        const response: any = await analyzeMeterReading({
          consumerID: selectedConnection.consumerID,
          consumerMeterID: selectedConnection.consumerID,
          previousReading: actualPreviousReading,
          readingDate,
          base64Image: base64String,
        });

        if (!response?.success) {
          toast.error(response?.message || "OCR failed");
          return;
        }

        // Use response.data for all OCR fields
        const ocrData = response.data || {};

        // Update states to trigger dialogs
        setOcrDetectedReading(String(ocrData.detectedReading || ""));
        setOcrConfidence(ocrData.confidence || 0);
        setOcrWarnings(ocrData.warnings || []);

        if (ocrData.requiresManualReview || (ocrData.confidence || 0) < 80) {
          setShowLowConfidenceDialog(true);
        } else {
          setShowOcrResultDialog(true);
        }
      } catch (error) {
        console.error("❌ OCR internal error:", error);
        toast.error("OCR system failure – please input manually");
      } finally {
        setIsOcrProcessing(false);
      }
    };

    reader.readAsDataURL(file);
  };

  const handleAcceptOcrReading = () => {
    // Always set the current reading to the OCR-detected value and immediately submit
    setCurrentReading(ocrDetectedReading);
    setShowOcrResultDialog(false);
    setShowLowConfidenceDialog(false);
    toast.success("OCR reading accepted");
    // Auto-submit the reading after accepting OCR
    setTimeout(() => {
      handleSubmit();
    }, 300); // Small delay to ensure state updates
  };

  const handleRejectOcrReading = () => {
    setShowOcrResultDialog(false);
    setShowLowConfidenceDialog(false);
    setMeterPhoto(null);
    setUploadedDocument(null);
    setOcrDetectedReading("");
    setOcrConfidence(0);
    setOcrLogId(null);
    setOcrWarnings([]);
    setOcrMode(false);
    toast.warning("Capture again");
  };

  const handleRetryCapture = () => {

    setMeterPhoto(null);
    setUploadedDocument(null);
    fileInputRef.current?.click();
  };

  const calculateConsumption = () => {
    if (!currentReading) return 0;
    const current = parseInt(currentReading) || 0;
    const previous = actualPreviousReading;
    return current - previous;
  };

  const calculateEstimatedBill = () => {
    if (!currentReading) return 0;
    const consumption = calculateConsumption();
    if (consumption < 0) return 0;
    const rate = selectedConnection
      ? getRateByConnectionType(selectedConnection.connectionCategoryName)
      : connectionRate;
    return consumption * rate;
  };

  // Check if reading already exists for this date
  const checkExistingReading = async (date: string, consumerID: number) => {
    try {
      console.log("📡 [Server Action] Checking existing readings for:", { date, consumerID });
      const result = await getMeterReadingHistoryAction(consumerID);
      
      if (!result.success || !result.data) {
        console.warn("⚠️ Reading check failed:", result.error);
        return null;
      }
      
      const existingReadings = result.data;
      console.log("📋 Existing readings found:", existingReadings.length);

      const conflictingReading = existingReadings.find((reading: any) => {
        // Normalize API date (which might be ISO or DD/MM/YYYY) to YYYY-MM-DD
        let apiDateStr = "";
        try {
          const dateObj = new Date(reading.currentReadingDate);
          if (!isNaN(dateObj.getTime())) {
            apiDateStr = dateObj.toISOString().split("T")[0];
          } else {
            // Fallback for non-standard formats like DD/MM/YYYY
            const parts = reading.currentReadingDate.split(/[/-]/);
            if (parts.length === 3) {
              // Assume DD/MM/YYYY if first part is <= 31
              if (parseInt(parts[0]) <= 31) {
                apiDateStr = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
              } else {
                // Assume YYYY/MM/DD
                apiDateStr = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
              }
            }
          }
        } catch (e) {
          apiDateStr = reading.currentReadingDate.split("T")[0];
        }

        console.log("📅 Comparing dates (normalized):", { apiDateStr, inputDate: date });
        return apiDateStr === date;
      });

      if (conflictingReading) {
        console.log("⚠️ Conflict detected with existing reading:", conflictingReading);
        return true;
      }

      console.log("✅ No conflicts found for date:", date);
      return false;
    } catch (error) {
      console.error("❌ Error checking existing readings:", error);
      return false; // Allow submission if we can't check
    }
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    console.log('🚀 Starting meter reading submission...');
    toast.info('🚀 Validating submission...', { id: 'submission' });

    if (!selectedConnection || !selectedConnectionId) {
      toast.error("Please select a connection", { id: 'submission' });
      setIsSubmitting(false);
      return;
    }
    if (!readingDate) {
      toast.error("Please select reading date", { id: 'submission' });
      setIsSubmitting(false);
      return;
    }
    if (!currentReading) {
      toast.error("Please enter current reading", { id: 'submission' });
      setIsSubmitting(false);
      return;
    }

    const consumption = calculateConsumption();
    if (consumption < 0) {
      toast.error("Current reading cannot be less than previous reading", { id: 'submission' });
      setIsSubmitting(false);
      return;
    }

    // Force refresh history to check for duplicates accurately
    toast.loading("🔍 Synchronizing with server...", { id: 'submission' });
    try {
      await fetchReadingHistory(false);
      const hasExistingReading = await checkExistingReading(readingDate, selectedConnection.consumerID);

      if (hasExistingReading) {
        toast.error(`❌ Reading already exists for ${readingDate}`, { id: 'submission' });
        setIsSubmitting(false);
        return;
      }
    } catch (e) {
      console.warn("⚠️ Sync check failed, proceeding:", e);
    }

    toast.loading("📄 Preparing submission...", { id: 'submission' });

    try {
      // Create current reading datetime  
      const now = new Date();
      const readingDateTime = `${readingDate}T${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}.${now.getMilliseconds().toString().padStart(3, '0')}Z`;

      // Prepare data according to API schema
      // ✅ FIX: previousReadingDate must be the date of the last recorded reading (not today).
      // ✅ FIX: consumerMeterID must be exactly what the API expects for this connection.
      const prevDateForApi = actualPreviousReadingDate || new Date(Date.now() - 86400000).toISOString().split('T')[0];
      const targetConsumerMeterID = selectedConnection.consumerMeterID !== 0
        ? selectedConnection.consumerMeterID
        : selectedConnection.consumerID;

      console.log('📅 previousReadingDate for payload:', prevDateForApi);
      console.log('🆔 consumerMeterID for payload:', targetConsumerMeterID);

      const readingData: CreateMeterReadingRequest = {
        isActive: true,
        createdBy: 0,
        consumerMeterID: targetConsumerMeterID,
        consumerID: selectedConnection.consumerID,
        billingCycleID: 4,
        previousReadingDate: prevDateForApi,   // ✅ actual last reading date, NOT today
        previousReading: actualPreviousReading,
        currentReadingDate: readingDate,
        currentReading: parseInt(currentReading),
        readingStatusID: 1,
        readingSourceID: uploadedDocument ? 2 : 1,
        markedForDeletion: false,
        approvedBy: "system",
        approvedDate: readingDateTime,
        readingImagePath: uploadedDocument ? "uploaded_image.jpg" : "",
        remark: `Reading: ${currentReading} | Prev: ${actualPreviousReading} | Connection: ${selectedConnection.consumerNo}`
      };

      console.log('📤 Submitting using Server Action:', readingData);
      const result = await submitMeterReadingAction(readingData);

      if (result.success && result.data) {
        const submittedReadingResult = result.data;
        console.log('✅ Submission successful:', submittedReadingResult);
        const readingId = submittedReadingResult.meterReadingID ? `RDG-${submittedReadingResult.meterReadingID}` : `RDG-${Date.now()}`;
        setSubmittedReadingId(readingId);

        // UI Updates
        setSubmittedConsumption(calculateConsumption());
        setSubmittedReadingValue(currentReading);
        setShowAddReadingDrawer(false);
        setShowSuccessDialog(true);

        // Auto-close success dialog after 15 seconds
        setTimeout(() => {
          setShowSuccessDialog(false);
        }, 15000);

        // Reset form
        setCurrentReading("");
        setMeterPhoto(null);
        setUploadedDocument(null);
        setReadingDate(getTodayDate());

        // Refresh table with polling for reliability
        const currentConnectionId = selectedConnection.consumerID;
        const initialCount = meterReadings.length;

        setTimeout(async () => {
          try {
            console.log(`🔄 Refreshing history for connection ${currentConnectionId}...`);
            let found = false;
            for (let i = 0; i < 5 && !found; i++) {
              await fetchReadingHistory(false);
              if (meterReadings.length > initialCount) found = true;
              if (!found) await new Promise(r => setTimeout(r, 1500));
            }
            if (found) toast.success("✨ Table updated with new reading!");
          } catch (e) {
            console.error("❌ Refesh failed:", e);
          }
        }, 1000);
      } else {
        throw new Error(result.error || "Failed to submit reading");
      }

    } catch (error) {
      console.error('❌ Submission failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';

      if (errorMessage.includes('409') || errorMessage.includes('Conflict')) {
        toast.error(`❌ Duplicate Detected: A record for ${readingDate} already exists.`, { id: 'submission', duration: 10000 });
      } else {
        toast.error(`❌ Submission Error: ${errorMessage}`, { id: 'submission' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Refresh readings and open drawer
  const handleOpenAddReadingDrawer = async () => {
    if (!selectedConnection) {
      toast.error("Please select a connection first");
      return;
    }

    try {
      setIsRefreshingReadings(true);
      toast.info("🔄 Refreshing latest readings...", { duration: 2000 });

      console.log("🔄 Auto-refreshing readings before opening drawer...");
      await fetchReadingHistory(false);

      console.log("✅ Reading data refreshed, opening drawer with latest data");
      toast.success("✅ Latest readings loaded!");
      setShowAddReadingDrawer(true);
    } catch (error) {
      console.error("❌ Error refreshing readings:", error);
      toast.error("Failed to refresh readings. Opening drawer with cached data.");
      setShowAddReadingDrawer(true);
    } finally {
      setIsRefreshingReadings(false);
    }
  };

  const consumption = calculateConsumption();

  const filteredReadings = submittedReadings.filter(
    (reading) => reading.connectionId === selectedConnection?.consumerNo
  );

  // DEBUG: Real-time state tracking
  console.log("🎯 REALTIME STATE UPDATE:", {
    timestamp: new Date().toLocaleTimeString(),
    selectedConnection: selectedConnection?.consumerNo,
    rawReadingsCount: meterReadings.length,
    formattedReadingsCount: submittedReadings.length,
    filteredReadingsCount: filteredReadings.length,
    rawReadingIDs: meterReadings.map(r => r.meterReadingID),
    formattedReadingIDs: submittedReadings.map(r => r.id),
    filteredReadingIDs: filteredReadings.map(r => r.id),
  });

  console.log("🎯 Filtering readings:", {
    totalReadings: submittedReadings.length,
    selectedConsumerNo: selectedConnection?.consumerNo,
    filteredCount: filteredReadings.length,
    allReadings: submittedReadings.map((r: any) => ({ id: r.id, connectionId: r.connectionId })),
  });

  // Create a stable key that forces React re-render when data changes
  const tableKey = `readings-${selectedConnection?.consumerNo || 'none'}-${filteredReadings.length}-${Date.now()}`;
  console.log("🔑 Table key:", tableKey);

  return (
    <>
      {/* Mobile View - Show on screens <1024px */}
      <div className="lg:hidden">
        <MeterReadingMobileView
          connections={availableConnections}
          selectedConnection={selectedConnection}
          onConnectionSelect={handleConnectionSelect}
          readingHistory={filteredReadings}
          isLoading={isLoadingConnections}
          error={connectionError}
          actualPreviousReading={actualPreviousReading}
          actualPreviousReadingDate={actualPreviousReadingDate}
          onReadingSubmitted={() => fetchReadingHistory(false)}
        />
      </div>

      {/* Desktop View - Show on screens >= 1024px */}
      <div className="hidden lg:flex items-center justify-center h-fit overflow-hidden bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50 pt-4 sm:mt-[50px] pb-16 sm:pb-0">
        {/* Animated Background */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <motion.div
            className="absolute -top-40 -left-40 w-[600px] h-[600px] bg-gradient-to-br from-blue-400/20 to-cyan-400/20 rounded-full blur-3xl"
            animate={{ x: [0, 50, 0], y: [0, 30, 0] }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute -bottom-40 -right-40 w-[700px] h-[700px] bg-gradient-to-br from-cyan-400/20 to-teal-400/20 rounded-full blur-3xl"
            animate={{ x: [0, -30, 0], y: [0, -50, 0] }}
            transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>

        <div className="w-full h-full flex flex-col px-3 sm:px-6 py-2 sm:py-4">
          {/* Header */}
          <div className="mb-3 sm:mb-4 bg-white/80 backdrop-blur-sm rounded-lg sm:rounded-xl border-2 border-gray-200 shadow-lg">
            <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr_auto] gap-3 sm:gap-6 items-start sm:items-center px-3 sm:px-6 py-3 sm:py-4">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-9 h-9 sm:w-11 sm:h-11 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg sm:rounded-xl flex items-center justify-center shadow-lg">
                  <Gauge className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-base sm:text-lg text-gray-900 font-bold">
                    Submit Meter Reading
                  </h1>
                  <p className="text-[10px] sm:text-xs text-gray-600">
                    Select connection and track all meter readings
                  </p>
                </div>
              </div>

              <div className="flex justify-start sm:justify-right">
                <div className="bg-white rounded-lg border border-gray-300 shadow-sm px-6 sm:px-3 py-1.5 sm:py-2 sm:min-w-[320px]">
                  <label className="text-[10px] text-gray-500 mb-1 block uppercase tracking-wide font-semibold">
                    Filter by Connection
                  </label>

                  {isLoadingConnections ? (
                    <div className="flex items-center gap-2 h-8">
                      <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-sm text-gray-500">Loading connections...</span>
                    </div>
                  ) : connectionError ? (
                    <div className="text-sm text-red-600 h-8 flex items-center">
                      Error: {connectionError}
                    </div>
                  ) : availableConnections.length === 0 ? (
                    <div className="text-sm text-gray-500 h-8 flex items-center">
                      No connections found
                    </div>
                  ) : (
                    <select
                      value={selectedConnectionId}
                      onChange={(e) => handleConnectionSelect(e.target.value)}
                      className="w-full h-8 border-0 bg-transparent p-0 focus:ring-0 text-sm text-gray-900 font-semibold"
                    >
                      {availableConnections.map((conn) => (
                        <option key={conn.consumerID} value={conn.consumerID.toString()}>
                          {conn.propertyNo} | {conn.consumerNo} | {conn.connectionCategoryName}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div>
                <Button
                  onClick={handleOpenAddReadingDrawer}
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 shadow-lg h-11 px-6"
                  disabled={!selectedConnection || isLoadingConnections || isRefreshingReadings}
                >
                  {isRefreshingReadings ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      <span className="text-sm font-bold">Refreshing...</span>
                    </>
                  ) : (
                    <>
                      <Camera className="w-5 h-5 mr-2" />
                      <span className="text-sm font-bold">Add New Reading</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Readings Table */}
          <div className="flex-1 overflow-hidden">
            {isLoadingConnections ? (
              <Card className="h-full p-8 bg-white/90 backdrop-blur-sm shadow-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Loading Connections
                  </h3>
                  <p className="text-sm text-gray-600">
                    Please wait while we fetch your connection data...
                  </p>
                </div>
              </Card>
            ) : connectionError ? (
              <Card className="h-full p-8 bg-white/90 backdrop-blur-sm shadow-lg flex items-center justify-center">
                <div className="text-center max-w-md">
                  <div className="w-16 h-16 bg-red-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <X className="w-8 h-8 text-red-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-red-900 mb-2">Connection Error</h3>
                  <p className="text-sm text-red-600 mb-4">{connectionError}</p>
                  <Button
                    onClick={() => window.location.reload()}
                    className="bg-red-500 hover:bg-red-600"
                  >
                    Retry
                  </Button>
                </div>
              </Card>
            ) : availableConnections.length === 0 ? (
              <Card className="h-full p-8 bg-white/90 backdrop-blur-sm shadow-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <Droplets className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    No Connections Found
                  </h3>
                  <p className="text-sm text-gray-600">
                    You don't have any water connections associated with your account.
                  </p>
                </div>
              </Card>
            ) : !selectedConnection ? (
              <Card className="h-full p-8 bg-white/90 backdrop-blur-sm shadow-lg flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <Gauge className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Select a Connection
                  </h3>
                  <p className="text-sm text-gray-600">
                    Please select a water connection from the dropdown above to view meter
                    readings.
                  </p>
                </div>
              </Card>
            ) : (
              <Card key={tableKey} className="h-full p-4 bg-white/90 backdrop-blur-sm shadow-lg overflow-hidden flex flex-col">
                <div className="flex items-center gap-2 mb-4 pb-3 border-b-2 border-green-200">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                    <CheckCircle className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-base text-gray-900 font-bold">
                      Previous Readings History
                    </h2>
                    <p className="text-xs text-gray-600">
                      Connection: {selectedConnection?.consumerNo} • Total Records:{" "}
                      {filteredReadings.length}
                      {/* • Raw Data: {meterReadings.length} */}
                    </p>
                    <div className="text-xs text-gray-500 mt-1">
                      Last Updated: {new Date().toLocaleTimeString()}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => {
                        console.log("🔄 Manual refresh button clicked");
                        toast.info("🔄 Manually refreshing readings...");
                        fetchReadingHistory(true);
                      }}
                      disabled={isLoadingReadings || !selectedConnection}
                      className="px-3 py-2 text-xs bg-blue-500 hover:bg-blue-600 text-white"
                    >
                      {isLoadingReadings ? (
                        <>
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            className="w-3 h-3 border border-white border-t-transparent rounded-full mr-1"
                          />
                          Loading...
                        </>
                      ) : (
                        <>📊 Refresh</>
                      )}
                    </Button>
                    <Button
                      onClick={async () => {
                        if (!selectedConnection) return;
                        console.log("🔥 FORCE REFRESH clicked - aggressive refresh");
                        setIsLoadingReadings(true);
                        toast.info("🔥 Force refreshing ALL DATA...", { duration: 5000 });

                        try {
                          // Clear ALL existing readings and force React to re-render
                          console.log("🧹 Clearing all state...");
                          setSubmittedReadings([]);
                          setMeterReadings([]);

                          // Wait 1 second for state to clear
                          await new Promise(resolve => setTimeout(resolve, 1000));
                          console.log("⏱️ State cleared, fetching fresh data...");

                          // Force fetch new data with aggressive cache busting
                          const timestamp = Date.now();
                          const url = `http://localhost:5268/api/ConsumerMeterReading?consumerID=${selectedConnection.consumerID}&_force=${timestamp}`;
                          console.log("🌐 Force fetching from:", url);

                          const response = await fetch(url, {
                            method: 'GET',
                            headers: {
                              'Content-Type': 'application/json',
                              'Cache-Control': 'no-cache, no-store, must-revalidate',
                              'Pragma': 'no-cache',
                              'Expires': '0'
                            },
                          });

                          if (!response.ok) {
                            throw new Error(`Force fetch failed: ${response.status}`);
                          }

                          const data = await response.json();
                          console.log("🔥 Force fetch raw data:", data);

                          // Parse the response
                          const freshReadings = (data.items || data.data || (Array.isArray(data) ? data : [])) as any[];

                          console.log("🔥 Force refresh parsed readings:", freshReadings.length, freshReadings);

                          // Set raw readings
                          setMeterReadings([...freshReadings]); // Force new array

                          // Format for display with error handling
                          const formattedReadings = freshReadings
                            .map((reading: any, index: number) => {
                              try {
                                const formatted = formatMeterReadingForDisplay(reading);
                                return {
                                  ...formatted,
                                  connectionId: selectedConnection.consumerNo,
                                };
                              } catch (error) {
                                console.error(`❌ Force format error for reading ${index}:`, error);
                                return null;
                              }
                            })
                            .filter(reading => reading !== null)
                            .sort((a: any, b: any) => {
                              try {
                                const dateA = new Date(a.date.split('/').reverse().join('-'));
                                const dateB = new Date(b.date.split('/').reverse().join('-'));
                                return dateB.getTime() - dateA.getTime();
                              } catch {
                                return 0;
                              }
                            });

                          console.log("🔥 Force formatted readings:", formattedReadings);

                          // Set formatted readings with new array to force re-render
                          setSubmittedReadings([...formattedReadings]);

                          console.log("🔥 Force refresh complete - State updated");
                          toast.success(`🔥 Force refresh complete! Found ${formattedReadings.length} readings`, {
                            duration: 3000
                          });

                        } catch (error) {
                          console.error("❌ Force refresh failed:", error);
                          toast.error(`❌ Force refresh failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
                        } finally {
                          setIsLoadingReadings(false);
                        }
                      }}
                      disabled={isLoadingReadings || !selectedConnection}
                      className="px-3 py-2 text-xs bg-red-500 hover:bg-red-600 text-white"
                    >
                      {isLoadingReadings ? (
                        <>
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            className="w-3 h-3 border border-white border-t-transparent rounded-full mr-1"
                          />
                          Forcing...
                        </>
                      ) : (
                        <>🔥 Force</>
                      )}
                    </Button>
                  </div>
                </div>

                <div className="flex-1 overflow-auto">
                  {filteredReadings.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-400">
                      <Gauge className="w-16 h-16 mb-3 opacity-30" />
                      <p className="text-sm">No reading history available for this connection</p>
                      <p className="text-xs">
                        Click "Add New Reading" to submit your first reading
                      </p>
                    </div>
                  ) : (
                    <div key={`readings-table-${filteredReadings.length}-${Date.now()}`}>
                      <table className="w-full border-collapse">
                        <thead className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white sticky top-0 z-10">
                          <tr>
                            <th className="px-3 py-3 text-left text-xs border-r border-blue-400 font-semibold">
                              Reading Month
                            </th>
                            <th className="px-3 py-3 text-left text-xs border-r border-blue-400 font-semibold">
                              Reading Date
                            </th>
                            <th className="px-4 py-3 text-left text-xs border-r border-blue-400 font-semibold">
                              Previous Reading
                            </th>
                            <th className="px-4 py-3 text-left text-xs border-r border-blue-400 font-semibold">
                              <div className="flex items-center gap-1">
                                <span>Current Reading</span>
                                <ChevronUp className="w-3 h-3" />
                              </div>
                            </th>
                            <th className="px-4 py-3 text-left text-xs border-r border-blue-400 font-semibold">
                              <div className="flex items-center gap-1">
                                <span>Unit</span>
                                <ChevronUp className="w-3 h-3" />
                              </div>
                            </th>
                            <th className="px-4 py-3 text-left text-xs border-r border-blue-400 font-semibold">
                              Rate (₹/Unit)
                            </th>
                            <th className="px-4 py-3 text-left text-xs border-r border-blue-400 font-semibold">
                              <div className="flex items-center gap-1">
                                <span>Water Charges</span>
                                <ChevronUp className="w-3 h-3" />
                              </div>
                            </th>
                            <th className="px-4 py-3 text-left text-xs border-r border-blue-400 font-semibold">
                              <div className="flex items-center gap-1">
                                <span>Total Amount</span>
                                <ChevronUp className="w-3 h-3" />
                              </div>
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-semibold">Status</th>
                          </tr>
                        </thead>

                        <tbody>
                          {filteredReadings.map((reading: any, index: number) => {
                            console.log(`📋 Rendering row ${index + 1}:`, {
                              id: reading.id,
                              readingId: reading.readingId,
                              date: reading.date,
                              currentReading: reading.currentReading,
                              consumption: reading.unit
                            });

                            return (
                              <tr
                                key={`${reading.id}-${reading.date}-${index}`} // More unique key
                                className={`${index % 2 === 0 ? "bg-white" : "bg-cyan-50/30"
                                  } hover:bg-cyan-100/40 transition-colors border-b border-gray-200`}
                              >
                                <td className="px-4 py-3 text-sm border-r border-gray-200">
                                  <span className="inline-flex items-center px-3 py-1 rounded-md bg-blue-500 text-white text-xs font-semibold">
                                    {reading.readingMonth}
                                  </span>
                                  <div className="text-xs text-gray-500 mt-1">
                                    ID: {reading.readingId || reading.id}
                                  </div>
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-900 border-r border-gray-200">
                                  {reading.date}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-900 border-r border-gray-200">
                                  {reading.previousReading}
                                </td>
                                <td className="px-4 py-3 text-sm text-cyan-600 border-r border-gray-200 font-semibold">
                                  {reading.currentReading}
                                </td>
                                <td className="px-4 py-3 text-sm text-green-600 border-r border-gray-200 font-semibold">
                                  <div className="flex items-center gap-1">
                                    <ChevronUp className="w-3 h-3" />
                                    {reading.unit}
                                  </div>
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-900 border-r border-gray-200">
                                  ₹{reading.rate}
                                </td>
                                <td className="px-4 py-3 text-sm text-gray-900 border-r border-gray-200">
                                  ₹{Number(reading.waterCharges || 0).toFixed(2)}
                                </td>
                                <td className="px-4 py-3 text-sm text-cyan-600 border-r border-gray-200 font-semibold">
                                  <div className="flex items-center gap-1">
                                    <span>₹</span>
                                    <ChevronUp className="w-3 h-3" />
                                    <span>{Number(reading.totalAmount || 0).toFixed(2)}</span>
                                  </div>
                                </td>
                                <td className="px-4 py-3 text-center">
                                  <span className="inline-flex items-center justify-center px-4 py-1 rounded-full text-xs bg-green-500 text-white font-semibold">
                                    {reading.status}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </Card>
            )}
          </div>
        </div>

        {/* Meter Image Preview Dialog */}
        {showMeterImageDialog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full max-w-3xl mx-4"
            >
              <Card className="bg-white shadow-2xl border-0">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold">Meter Photo</h3>
                      <p className="text-sm text-gray-600">Preview of uploaded meter photo</p>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setShowMeterImageDialog(false)}
                      className="h-8 w-8 p-0"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                {meterPhoto && (
                  <div className="p-4">
                    <img
                      src={meterPhoto}
                      alt="Meter reading"
                      className="w-full h-auto rounded-lg border-2 border-gray-200"
                    />
                  </div>
                )}
              </Card>
            </motion.div>
          </div>
        )}

        {/* Success Dialog */}
        {showSuccessDialog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full max-w-md mx-4"
            >
              <Card className="bg-white shadow-2xl border-0 p-6">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="text-xl font-bold text-green-600 mb-2">
                    Reading Submitted Successfully!
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">Your meter reading has been recorded</p>
                  <div className="bg-green-50 border-2 border-green-300 rounded-lg p-4 text-center mb-4">
                    <p className="text-sm text-gray-600 mb-1">Reading ID</p>
                    <p className="text-xl text-green-700 font-bold">{submittedReadingId}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-gray-500">Connection</p>
                      <p className="text-sm text-gray-900 font-semibold">
                        {selectedConnection?.consumerNo}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Reading</p>
                      <p className="text-sm text-gray-900 font-semibold">{submittedReadingValue || currentReading}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Date</p>
                      <p className="text-sm text-gray-900 font-semibold">{readingDate}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Consumption</p>
                      <p className="text-sm text-blue-700 font-semibold">{submittedConsumption} Units</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-600 text-center mt-3">
                    Your reading will be processed and reflected in your next bill
                  </p>
                  <div className="mt-6">
                    <Button
                      onClick={() => {
                        setShowSuccessDialog(false);
                        fetchReadingHistory(true);
                      }}
                      className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold h-11"
                    >
                      <CheckCircle className="w-5 h-5 mr-2" />
                      Done & Refresh
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>
        )}

        {/* Image Quality Check Dialog */}
        {showImageQualityDialog && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full max-w-md mx-4"
            >
              <Card className="bg-white shadow-2xl border-0 p-6">
                <div className="text-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4"
                  >
                    <Sparkles className="w-8 h-8 text-blue-600" />
                  </motion.div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Analyzing Image Quality</h3>
                  <p className="text-sm text-gray-600 mb-6">
                    Checking image for optimal meter reading detection
                  </p>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-700">Brightness</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${imageQualityChecks.brightness}%` }}
                            className={`h-full ${imageQualityChecks.brightness > 50
                              ? "bg-green-500"
                              : imageQualityChecks.brightness > 30
                                ? "bg-yellow-500"
                                : "bg-red-500"
                              }`}
                          />
                        </div>
                        <span className="text-sm font-semibold text-gray-900 w-8">
                          {imageQualityChecks.brightness}%
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-700">Image Clarity</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${100 - imageQualityChecks.blur}%` }}
                            className={`h-full ${imageQualityChecks.blur < 30
                              ? "bg-green-500"
                              : imageQualityChecks.blur < 50
                                ? "bg-yellow-500"
                                : "bg-red-500"
                              }`}
                          />
                        </div>
                        <span className="text-sm font-semibold text-gray-900 w-8">
                          {100 - imageQualityChecks.blur}%
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-700">Meter Detected</span>
                      <span
                        className={`text-sm font-semibold ${imageQualityChecks.meterDetected ? "text-green-600" : "text-red-600"
                          }`}
                      >
                        {imageQualityChecks.meterDetected ? "✓ Yes" : "✗ No"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-700">Digits Visible</span>
                      <span
                        className={`text-sm font-semibold ${imageQualityChecks.digitsDetected ? "text-green-600" : "text-red-600"
                          }`}
                      >
                        {imageQualityChecks.digitsDetected ? "✓ Clear" : "✗ Unclear"}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>
        )}

        {/* Invalid Image Dialog */}
        {showInvalidImageDialog && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full max-w-md mx-4"
            >
              <Card className="bg-white shadow-2xl border-0 p-6">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
                    <X className="w-8 h-8 text-red-600" />
                  </div>
                  <h3 className="text-xl font-bold text-red-600 mb-2">Image Quality Issue</h3>
                  <p className="text-sm text-gray-600 mb-6">{invalidImageReason}</p>

                  <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4 mb-6">
                    <h4 className="text-sm font-bold text-gray-900 mb-2">📸 Tips for Better Detection:</h4>
                    <ul className="text-xs text-gray-700 space-y-1 text-left">
                      <li>• Ensure good lighting on the meter</li>
                      <li>• Hold camera steady to avoid blur</li>
                      <li>• Capture meter display clearly</li>
                      <li>• Avoid shadows and reflections</li>
                      <li>• Keep camera parallel to meter face</li>
                      <li>• Ensure all digits are visible</li>
                    </ul>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      onClick={handleRetryCapture}
                      className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white h-11"
                    >
                      <Camera className="w-5 h-5 mr-2" />
                      Retry Capture
                    </Button>
                    <Button
                      onClick={() => setShowInvalidImageDialog(false)}
                      variant="secondary"
                      className="border-2 border-gray-300 text-gray-700 hover:bg-gray-100 h-11"
                    >
                      Enter Manually
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>
        )}

        {/* OCR Result Dialog - High Confidence */}
        {showOcrResultDialog && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full max-w-md mx-4"
            >
              <Card className="bg-white shadow-2xl border-0 p-6">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="text-xl font-bold text-green-600 mb-2">Meter Reading Detected!</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    AI has successfully detected the meter reading
                  </p>

                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 rounded-lg p-6 mb-4">
                    <p className="text-sm text-gray-600 mb-2">Detected Reading</p>
                    <p className="text-5xl font-bold text-green-700 mb-3 tracking-wider">
                      {ocrDetectedReading}
                    </p>
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-green-500" style={{ width: `${ocrConfidence}%` }} />
                      </div>
                      <span className="text-sm font-semibold text-green-700">
                        {ocrConfidence}% Confident
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Previous</p>
                      <p className="text-lg font-bold text-gray-900">{actualPreviousReading}</p>
                    </div>
                    <div className="bg-cyan-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Consumption</p>
                      <p className="text-lg font-bold text-cyan-700">
                        {(parseInt(ocrDetectedReading || "0") || 0) - actualPreviousReading} Units
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-gray-600 mb-6">✓ Reading verified and validated successfully</p>

                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      onClick={handleAcceptOcrReading}
                      className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white h-11"
                    >
                      <CheckCircle className="w-5 h-5 mr-2" />
                      Accept Reading
                    </Button>
                    <Button
                      onClick={handleRejectOcrReading}
                      variant="secondary"
                      className="border-2 border-gray-300 text-gray-700 hover:bg-gray-100 h-11"
                    >
                      <Camera className="w-5 h-5 mr-2" />
                      Recapture
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>
        )}

        {/* Low Confidence Dialog */}
        {showLowConfidenceDialog && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full max-w-md mx-4"
            >
              <Card className="bg-white shadow-2xl border-0 p-6">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="w-8 h-8 text-yellow-600" />
                  </div>
                  <h3 className="text-xl font-bold text-yellow-600 mb-2">Low Confidence Detection</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Reading detected but confidence is below optimal level
                  </p>

                  <div className="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-300 rounded-lg p-6 mb-4">
                    <p className="text-sm text-gray-600 mb-2">Detected Reading</p>
                    <p className="text-5xl font-bold text-yellow-700 mb-3 tracking-wider">
                      {ocrDetectedReading}
                    </p>
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-yellow-500" style={{ width: `${ocrConfidence}%` }} />
                      </div>
                      <span className="text-sm font-semibold text-yellow-700">
                        {ocrConfidence}% Confident
                      </span>
                    </div>
                  </div>

                  <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-4 mb-4">
                    <p className="text-xs font-bold text-gray-900 mb-2">⚠️ Recommendation:</p>
                    <p className="text-xs text-gray-700">
                      For better accuracy, recapture with better lighting and focus. Or accept if it looks correct.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Previous</p>
                      <p className="text-lg font-bold text-gray-900">{actualPreviousReading}</p>
                    </div>
                    <div className="bg-cyan-50 rounded-lg p-3">
                      <p className="text-xs text-gray-500">Consumption</p>
                      <p className="text-lg font-bold text-cyan-700">
                        {(parseInt(ocrDetectedReading || "0") || 0) - actualPreviousReading} Units
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      onClick={handleRejectOcrReading}
                      className="bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white h-11"
                    >
                      <Camera className="w-5 h-5 mr-2" />
                      Recapture
                    </Button>
                    <Button
                      onClick={handleAcceptOcrReading}
                      variant="secondary"
                      className="border-2 border-yellow-400 text-yellow-700 hover:bg-yellow-50 h-11"
                    >
                      <CheckCircle className="w-5 h-5 mr-2" />
                      Accept Anyway
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>
        )}

        {/* Add Reading Drawer */}
        {showAddReadingDrawer && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm">
            {/* Overlay - Click to close */}
            <div className="absolute inset-0" onClick={() => setShowAddReadingDrawer(false)} />

            {/* Drawer Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute right-0 top-0 h-full w-full max-w-4xl bg-white shadow-2xl overflow-hidden flex flex-col"
            >
              {/* Drawer Header */}
              <div className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white p-4 flex items-center justify-between shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <Camera className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">Add New Meter Reading</h2>
                    <p className="text-sm text-blue-100">
                      Connection: {selectedConnection?.consumerNo} •{" "}
                      {selectedConnection?.connectionCategoryName}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAddReadingDrawer(false)}
                  className="h-8 w-8 p-0 text-white hover:bg-white/20"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto p-6 bg-gradient-to-br from-blue-50/30 to-cyan-50/30">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Left Column */}
                  <div className="space-y-6">
                    {/* Connection Info Card */}
                    <Card className="bg-white/80 backdrop-blur-sm border border-blue-200">
                      <div className="p-4">
                        <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                          <Droplets className="w-4 h-4 text-blue-600" />
                          Connection Details
                        </h3>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <p className="text-gray-600">Consumer No.</p>
                            <p className="font-semibold text-gray-900">
                              {selectedConnection?.consumerNo}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-600">Property No.</p>
                            <p className="font-semibold text-gray-900">
                              {selectedConnection?.propertyNo}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-600">Area</p>
                            <p className="font-semibold text-gray-900">
                              {selectedConnection?.areaName}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-600">Ward</p>
                            <p className="font-semibold text-gray-900">
                              {selectedConnection?.wardName || selectedConnection?.subAreaName || "N/A"}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-600">Connection Type</p>
                            <p className="font-semibold text-gray-900">
                              {selectedConnection?.connectionCategoryName}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-600">Previous Reading</p>
                            <p className="font-bold text-blue-700">
                              {actualPreviousReading} Units
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-600">Rate per Unit</p>
                            <p className="font-bold text-green-700">₹{connectionRate}</p>
                          </div>
                        </div>
                      </div>
                    </Card>

                    {/* Photo Upload Card */}
                    <Card className="bg-white/80 backdrop-blur-sm border border-blue-200">
                      <div className="p-4">
                        <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                          <Camera className="w-4 h-4 text-purple-600" />
                          Meter Photo (AI OCR)
                        </h3>

                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          onChange={handleMeterPhotoUpload}
                          className="hidden"
                        />

                        {!meterPhoto ? (
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isOcrProcessing}
                            className="w-full h-40 border-2 border-dashed border-blue-400 rounded-lg bg-white hover:bg-blue-50 transition-all flex flex-col items-center justify-center gap-3"
                          >
                            {isOcrProcessing ? (
                              <>
                                <Sparkles className="w-12 h-12 text-blue-600 animate-pulse" />
                                <span className="text-sm text-blue-600 font-semibold">
                                  AI Processing...
                                </span>
                                <span className="text-xs text-gray-500">
                                  Detecting meter reading
                                </span>
                              </>
                            ) : (
                              <>
                                <Upload className="w-12 h-12 text-blue-600" />
                                <span className="text-sm text-gray-900 font-semibold">
                                  Upload Meter Photo
                                </span>
                                <span className="text-xs text-gray-500">
                                  Auto-detect reading with AI
                                </span>
                              </>
                            )}
                          </button>
                        ) : (
                          <div className="space-y-3">
                            <div className="relative h-40 border-2 border-blue-400 rounded-lg overflow-hidden">
                              <img
                                src={meterPhoto}
                                alt="Meter reading"
                                className="w-full h-full object-cover"
                                onClick={() => setShowMeterImageDialog(true)}
                              />
                              <div className="absolute top-2 right-2 flex gap-1">
                                <button
                                  type="button"
                                  onClick={() => setShowMeterImageDialog(true)}
                                  className="bg-blue-500 text-white rounded-full p-1.5 hover:bg-blue-600 transition-colors shadow-lg"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setMeterPhoto(null);
                                    setUploadedDocument(null);
                                  }}
                                  className="bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition-colors shadow-lg"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-blue-900/90 to-transparent p-2">
                                <p className="text-white text-xs flex items-center gap-1 font-semibold">
                                  <Sparkles className="w-3 h-3" />
                                  OCR Auto-filled
                                </p>
                              </div>
                            </div>
                            <Button
                              onClick={() => fileInputRef.current?.click()}
                              variant="secondary"
                              size="sm"
                              className="w-full"
                            >
                              <Camera className="w-4 h-4 mr-2" />
                              Replace Photo
                            </Button>
                          </div>
                        )}
                      </div>
                    </Card>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-6">
                    {/* Reading Input Card */}
                    <Card className="bg-white/80 backdrop-blur-sm border border-blue-200">
                      <div className="p-4">
                        <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                          <Gauge className="w-4 h-4 text-cyan-600" />
                          Reading Details
                        </h3>
                        <div className="space-y-4">
                          {/* Reading Date */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Reading Date <span className="text-red-500">*</span>
                            </label>
                            <Input
                              type="date"
                              value={readingDate}
                              onChange={(e) => {
                                setReadingDate(e.target.value);
                                if (e.target.value !== readingDate) toast.dismiss();
                              }}
                              max={getTodayDate()}
                              className="w-full"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              💡 If date conflicts occur, try adjacent dates
                            </p>
                          </div>

                          {/* Previous Reading */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Previous Reading
                              <span className="text-xs text-blue-600 ml-2">
                                (Latest: {actualPreviousReading})
                              </span>
                            </label>
                            <Input
                              type="number"
                              value={actualPreviousReading.toString()}
                              disabled
                              readOnly
                              className="w-full bg-gray-100 cursor-not-allowed"
                            />
                          </div>

                          {/* Current Reading */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Current Reading <span className="text-red-500">*</span>
                            </label>
                            <Input
                              type="number"
                              placeholder="Enter current reading"
                              value={currentReading}
                              onChange={(e) => setCurrentReading(e.target.value)}
                              className="w-full text-lg font-bold text-center"
                            />
                          </div>
                        </div>
                      </div>
                    </Card>

                    {/* Consumption & Bill Card */}
                    {currentReading && (
                      <Card className="bg-white/80 backdrop-blur-sm border border-green-200">
                        <div className="p-4">
                          <h3 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-green-600" />
                            Consumption & Bill
                          </h3>
                          <div className="space-y-4">
                            <div className="bg-gradient-to-r from-cyan-50 to-blue-50 border border-cyan-200 rounded-lg p-4 text-center">
                              <div className="flex items-center justify-center gap-2 mb-2">
                                <Droplets className="w-6 h-6 text-cyan-600" />
                                <span className="text-3xl font-bold text-cyan-700">
                                  {consumption >= 0 ? consumption : 0}
                                </span>
                              </div>
                              <p className="text-xs text-gray-600">Units Consumed</p>
                              {consumption < 0 && (
                                <p className="text-xs text-red-600 mt-1">⚠️ Invalid reading</p>
                              )}
                            </div>

                            {consumption >= 0 && (
                              <div className="bg-gradient-to-r from-green-50 to-teal-50 border border-green-200 rounded-lg p-4">
                                <div className="flex justify-between items-center text-sm text-gray-600 mb-2">
                                  <span>Calculation:</span>
                                  <span className="font-semibold">
                                    {consumption} units × ₹{connectionRate}
                                  </span>
                                </div>
                                <div className="flex justify-between items-center pt-2 border-t border-green-200">
                                  <span className="text-sm font-semibold text-gray-700">
                                    Estimated Bill:
                                  </span>
                                  <span className="text-2xl font-bold text-green-600">
                                    ₹{calculateEstimatedBill().toFixed(2)}
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </Card>
                    )}
                  </div>
                </div>
              </div>

              {/* Drawer Footer */}
              <div className="p-6 bg-white border-t border-gray-200">
                <div className="grid grid-cols-2 gap-4">
                  <Button
                    onClick={() => setShowAddReadingDrawer(false)}
                    variant="secondary"
                    className="h-12 border-2 border-gray-300 text-gray-700 hover:bg-gray-100"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={isSubmitting || !currentReading || !readingDate || consumption < 0}
                    className="h-12 bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white shadow-lg"
                  >
                    {isSubmitting ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"
                        />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-5 h-5 mr-2" />
                        Submit Reading
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </>
  );
}