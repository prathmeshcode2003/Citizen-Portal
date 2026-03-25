"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Camera,
    Upload,
    CheckCircle,
    Droplets,
    Calendar,
    X,
    Sparkles,
    Gauge,
    Image as ImageIcon,
    AlertTriangle,
} from "lucide-react";
import { Button, Card, Input } from "@/components/common";
import { toast } from "sonner";
import {
    analyzeMeterReading,
} from "@/services/meterReadingOcr.service";
import {
    createMeterReading,
    type CreateMeterReadingRequest,
} from "@/services/meterReadingService";

interface MeterReadingMobileViewProps {
    connections: any[];
    selectedConnection: any;
    onConnectionSelect: (id: string) => void;
    readingHistory: any[];
    isLoading?: boolean;
    error?: string | null;

    actualPreviousReading?: number;

    actualPreviousReadingDate?: string;

    onReadingSubmitted?: () => void;
}

const getTodayDate = () => new Date().toISOString().split("T")[0];

export function MeterReadingMobileView({
    connections,
    selectedConnection,
    onConnectionSelect,
    readingHistory,
    isLoading = false,
    error = null,
    actualPreviousReading = 0,
    actualPreviousReadingDate = "",
    onReadingSubmitted,
}: MeterReadingMobileViewProps) {
    // ── form state ──────────────────────────────────────────────────────────
    const [showAddReadingDialog, setShowAddReadingDialog] = useState(false);
    const [currentReading, setCurrentReading] = useState("");
    const [readingDate, setReadingDate] = useState(getTodayDate());
    const [meterPhoto, setMeterPhoto] = useState<string | null>(null);
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);

    // ── OCR state ────────────────────────────────────────────────────────────
    const [isOcrProcessing, setIsOcrProcessing] = useState(false);
    const [ocrDetectedReading, setOcrDetectedReading] = useState("");
    const [ocrConfidence, setOcrConfidence] = useState(0);
    const [ocrWarnings, setOcrWarnings] = useState<string[]>([]);

    // ── dialog state ─────────────────────────────────────────────────────────
    const [showOcrResultDialog, setShowOcrResultDialog] = useState(false);
    const [showLowConfidenceDialog, setShowLowConfidenceDialog] = useState(false);
    const [showCameraOptions, setShowCameraOptions] = useState(false);
    const [showSuccessDialog, setShowSuccessDialog] = useState(false);

    // ── submission state ──────────────────────────────────────────────────────
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submittedReadingId, setSubmittedReadingId] = useState("");

    const fileInputRef = useRef<HTMLInputElement>(null);
    const cameraInputRef = useRef<HTMLInputElement>(null);

    // Derived values
    const previousReadingValue = actualPreviousReading ?? parseInt(selectedConnection?.previousReading || "0") ?? 0;
    const consumption = currentReading ? parseInt(currentReading) - previousReadingValue : 0;

    // ── Image upload & real OCR ───────────────────────────────────────────────
    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
        if (!selectedConnection) {
            toast.error("Please select a connection first");
            return;
        }

        const reader = new FileReader();
        reader.onload = async (event) => {
            const imageUrl = event.target?.result as string;
            const base64String = imageUrl.split(",")[1] || "";

            setMeterPhoto(imageUrl);
            setUploadedFile(file);
            setIsOcrProcessing(true);
            toast.info("🔍 AI is analysing your meter image…");

            try {
                const response: any = await analyzeMeterReading({
                    consumerID: selectedConnection.consumerID,
                    consumerMeterID: selectedConnection.consumerID,
                    previousReading: previousReadingValue,
                    readingDate,
                    base64Image: base64String,
                });

                if (!response?.success) {
                    toast.error(response?.message || "OCR failed – please enter reading manually");
                    setIsOcrProcessing(false);
                    return;
                }

                const ocrData = response.data || {};
                setOcrWarnings(ocrData.warnings || []);
                setOcrDetectedReading(String(ocrData.detectedReading ?? ""));
                setOcrConfidence(ocrData.confidence || 0);

                if (ocrData.requiresManualReview || (ocrData.confidence || 0) < 80) {
                    setShowLowConfidenceDialog(true);
                } else {
                    setShowOcrResultDialog(true);
                }
            } catch (err) {
                console.error("OCR error:", err);
                toast.error("OCR failed – please enter the reading manually");
            } finally {
                setIsOcrProcessing(false);
            }
        };

        reader.readAsDataURL(file);
    };

    const handleAcceptOcr = () => {
        setCurrentReading(ocrDetectedReading);
        setShowOcrResultDialog(false);
        setShowLowConfidenceDialog(false);
        toast.success(`✅ Reading accepted: ${ocrDetectedReading}`);
    };

    const handleRejectOcr = () => {
        setShowOcrResultDialog(false);
        setShowLowConfidenceDialog(false);
        setMeterPhoto(null);
        setUploadedFile(null);
        setOcrDetectedReading("");
        setOcrConfidence(0);
        toast.warning("Capture another image or enter reading manually");
    };

    // ── Submission ────────────────────────────────────────────────────────────
    const handleSubmit = async () => {
        if (isSubmitting) return;

        if (!selectedConnection) {
            toast.error("Please select a connection");
            return;
        }
        if (!currentReading) {
            toast.error("Please enter the current reading");
            return;
        }
        if (consumption < 0) {
            toast.error("Current reading cannot be less than the previous reading");
            return;
        }

        setIsSubmitting(true);
        toast.loading("📤 Submitting reading…", { id: "mob-submit" });

        try {
            const now = new Date();
            const readingDateTime = `${readingDate}T${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}:${now.getSeconds().toString().padStart(2, "0")}.${now.getMilliseconds().toString().padStart(3, "0")}Z`;

            // Use the actual previous reading date (from last fetch) so the backend
            // doesn't reject it as a duplicate (previousReadingDate ≠ currentReadingDate)
            const prevDateForApi =
                actualPreviousReadingDate ||
                new Date(Date.now() - 86400000).toISOString().split("T")[0];

            const targetConsumerMeterID = selectedConnection.consumerMeterID !== 0 
                ? selectedConnection.consumerMeterID 
                : selectedConnection.consumerID;

            const readingData: CreateMeterReadingRequest = {
                isActive: true,
                createdBy: 0,
                consumerMeterID: targetConsumerMeterID,
                consumerID: selectedConnection.consumerID,
                billingCycleID: 4,
                previousReadingDate: prevDateForApi,
                previousReading: previousReadingValue,
                currentReadingDate: readingDate,
                currentReading: parseInt(currentReading),
                readingStatusID: 1,
                readingSourceID: uploadedFile ? 2 : 1,
                markedForDeletion: false,
                approvedBy: "system",
                approvedDate: readingDateTime,
                readingImagePath: uploadedFile ? "uploaded_image.jpg" : "",
                remark: `Reading: ${currentReading} | Prev: ${previousReadingValue} | Conn: ${selectedConnection.consumerNo}`,
            };

            const result = await createMeterReading(readingData);
            const readingId = result.meterReadingID
                ? `RDG-${result.meterReadingID}`
                : `RDG-${Date.now()}`;

            setSubmittedReadingId(readingId);
            toast.success("✅ Reading submitted successfully!", { id: "mob-submit" });

            // Reset form
            setCurrentReading("");
            setMeterPhoto(null);
            setUploadedFile(null);
            setReadingDate(getTodayDate());
            setOcrDetectedReading("");
            setShowAddReadingDialog(false);
            setShowSuccessDialog(true);

            // Tell parent to refresh the table
            onReadingSubmitted?.();
        } catch (err) {
            console.error("Submission error:", err);
            const msg = err instanceof Error ? err.message : "Unknown error";
            if (msg.includes("409") || msg.includes("Conflict")) {
                toast.error(`❌ A reading for ${readingDate} already exists`, { id: "mob-submit" });
            } else {
                toast.error(`❌ Submission failed: ${msg}`, { id: "mob-submit" });
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleOpenCamera = () => {
        setShowCameraOptions(false);
        cameraInputRef.current?.click();
    };
    const handleOpenGallery = () => {
        setShowCameraOptions(false);
        fileInputRef.current?.click();
    };

    // ── UI ───────────────────────────────────────────────────────────────────
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50 pb-20">
            {/* Header - Sticky */}
            <div className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white p-4 shadow-lg sticky top-0 z-20">
                <div className="flex items-center gap-2 mb-3">
                    <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                        <Gauge className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                        <h1 className="text-lg font-bold">Meter Reading</h1>
                        <p className="text-xs opacity-90">Submit and track readings</p>
                    </div>
                </div>

                {/* Connection Selector */}
                <select
                    value={selectedConnection?.consumerID || ""}
                    onChange={(e) => onConnectionSelect(e.target.value)}
                    className="w-full bg-white text-gray-900 rounded-lg px-3 py-2.5 text-sm font-semibold shadow-md"
                    disabled={isLoading}
                >
                    {connections.map((conn) => (
                        <option key={conn.consumerID} value={conn.consumerID}>
                            {conn.propertyNo} - {conn.consumerNo} - {conn.connectionCategoryName}
                        </option>
                    ))}
                </select>

                {/* Add Reading Button */}
                <Button
                    onClick={() => setShowAddReadingDialog(true)}
                    variant="secondary"
                    className="w-full mt-3 border-0 bg-white text-blue-600 hover:bg-gray-100 h-12 shadow-md"
                    disabled={!selectedConnection}
                >
                    <Camera className="w-5 h-5 mr-2" />
                    Add New Reading
                </Button>
            </div>

            <div className="p-4 space-y-4">
                {/* Connection Summary */}
                {selectedConnection && (
                    <Card className="bg-white border-2 border-blue-200 p-4">
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <p className="text-xs text-gray-600">Consumer No.</p>
                                <p className="text-sm font-bold text-gray-900">{selectedConnection.consumerNo}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-600">Type</p>
                                <p className="text-sm font-bold text-gray-900">{selectedConnection.connectionCategoryName}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-600">Area</p>
                                <p className="text-sm font-bold text-gray-900">{selectedConnection.areaName}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-600">Ward</p>
                                <p className="text-sm font-bold text-gray-900">{selectedConnection.wardName || selectedConnection.subAreaName || "N/A"}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-600">Meter No.</p>
                                <p className="text-sm font-bold text-gray-900">{selectedConnection.meterNumber}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-600">Previous Reading</p>
                                <p className="text-sm font-bold text-blue-600">{previousReadingValue}</p>
                            </div>
                        </div>
                    </Card>
                )}

                {/* Reading History */}
                <Card className="bg-white/90 backdrop-blur-sm shadow-lg border-2 border-blue-200">
                    <div className="p-4 border-b-2 border-blue-200 bg-gradient-to-r from-blue-50 to-cyan-50">
                        <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                            <CheckCircle className="w-5 h-5 text-blue-600" />
                            Reading History
                        </h2>
                        <p className="text-xs text-gray-600 mt-1">{readingHistory.length} record(s)</p>
                    </div>

                    <div className="p-3 space-y-3 max-h-[500px] overflow-y-auto">
                        {readingHistory.length === 0 ? (
                            <div className="text-center py-8">
                                <Gauge className="w-16 h-16 text-gray-300 mx-auto mb-3" />
                                <p className="text-sm text-gray-500">No reading history</p>
                            </div>
                        ) : (
                            readingHistory.map((reading) => (
                                <Card key={reading.id} className="border-2 border-gray-200 p-3">
                                    <div className="flex items-start justify-between mb-2">
                                        <div>
                                            <span className="inline-flex items-center px-2 py-1 rounded-md bg-blue-500 text-white text-xs font-semibold">
                                                {reading.readingMonth}
                                            </span>
                                            <p className="text-xs text-gray-600 mt-1">{reading.date}</p>
                                        </div>
                                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-green-500 text-white font-semibold">
                                            {reading.status}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                        <div className="bg-gray-50 rounded p-2">
                                            <p className="text-gray-600">Previous</p>
                                            <p className="font-bold text-gray-900">{reading.previousReading}</p>
                                        </div>
                                        <div className="bg-cyan-50 rounded p-2">
                                            <p className="text-gray-600">Current</p>
                                            <p className="font-bold text-cyan-600">{reading.currentReading}</p>
                                        </div>
                                        <div className="bg-green-50 rounded p-2">
                                            <p className="text-gray-600">Consumption</p>
                                            <p className="font-bold text-green-600">{reading.unit} Units</p>
                                        </div>
                                        <div className="bg-blue-50 rounded p-2">
                                            <p className="text-gray-600">Amount</p>
                                            <p className="font-bold text-blue-600">₹{reading.totalAmount}</p>
                                        </div>
                                    </div>
                                </Card>
                            ))
                        )}
                    </div>
                </Card>
            </div>

            {/* ═══ Add Reading Bottom Sheet ═══ */}
            <AnimatePresence>
                {showAddReadingDialog && (
                    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm">
                        <motion.div
                            initial={{ y: "100%" }}
                            animate={{ y: 0 }}
                            exit={{ y: "100%" }}
                            transition={{ type: "spring", damping: 25 }}
                            className="w-full max-h-[92vh] overflow-y-auto bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50 rounded-t-2xl"
                        >
                            <Card className="bg-gradient-to-br from-blue-50 via-cyan-50 to-teal-50 border-2 border-blue-200 shadow-none rounded-t-2xl">
                                {/* Sheet header */}
                                <div className="border-b-2 border-blue-200 p-4 bg-white/90 sticky top-0 z-10 rounded-t-2xl">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center">
                                                <Camera className="w-4 h-4 text-white" />
                                            </div>
                                            <div>
                                                <span className="text-sm text-gray-900 font-bold">Add New Meter Reading</span>
                                                <p className="text-xs text-gray-600">{selectedConnection?.consumerNo}</p>
                                            </div>
                                        </div>
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            onClick={() => setShowAddReadingDialog(false)}
                                            className="h-8 w-8 p-0"
                                        >
                                            <X className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>

                                <div className="p-4 space-y-4">
                                    {/* ── Meter Photo + OCR ── */}
                                    <div>
                                        <label className="text-sm text-gray-700 mb-2 flex items-center gap-1 font-semibold">
                                            <Camera className="w-4 h-4" />
                                            Meter Photo (AI Auto-detect)
                                        </label>

                                        {/* Hidden inputs */}
                                        <input
                                            ref={cameraInputRef}
                                            type="file"
                                            accept="image/*"
                                            capture="environment"
                                            onChange={handleImageUpload}
                                            className="hidden"
                                        />
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                            className="hidden"
                                        />

                                        {!meterPhoto ? (
                                            <button
                                                type="button"
                                                onClick={() => setShowCameraOptions(true)}
                                                disabled={isOcrProcessing}
                                                className="w-full h-40 border-2 border-dashed border-blue-400 rounded-lg bg-white hover:bg-blue-50 transition-all flex flex-col items-center justify-center gap-2"
                                            >
                                                {isOcrProcessing ? (
                                                    <>
                                                        <Sparkles className="w-8 h-8 text-blue-600 animate-pulse" />
                                                        <span className="text-sm text-blue-600 font-semibold">AI Processing…</span>
                                                        <span className="text-xs text-gray-400">Reading your meter digit…</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <ImageIcon className="w-8 h-8 text-blue-600" />
                                                        <span className="text-base font-semibold text-gray-900">Upload Meter Photo</span>
                                                        <span className="text-xs text-gray-500">Tap to capture or upload</span>
                                                    </>
                                                )}
                                            </button>
                                        ) : (
                                            <div className="relative h-40 border-2 border-blue-400 rounded-lg overflow-hidden">
                                                <img src={meterPhoto} alt="Meter" className="w-full h-full object-cover" />
                                                <button
                                                    onClick={() => {
                                                        setMeterPhoto(null);
                                                        setCurrentReading("");
                                                        setUploadedFile(null);
                                                        setOcrDetectedReading("");
                                                    }}
                                                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 shadow-lg"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-blue-900/90 to-transparent p-2">
                                                    <p className="text-white text-xs flex items-center gap-1 font-semibold">
                                                        <Sparkles className="w-3 h-3" />
                                                        AI Scanned
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* ── Reading fields ── */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="text-sm text-gray-700 mb-1.5 flex items-center gap-1 font-semibold">
                                                <Gauge className="w-4 h-4" />
                                                Previous
                                            </label>
                                            <Input
                                                type="number"
                                                value={previousReadingValue}
                                                disabled
                                                className="h-11 bg-gray-100"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm text-gray-700 mb-1.5 flex items-center gap-1 font-semibold">
                                                <Gauge className="w-4 h-4 text-blue-600" />
                                                Current *
                                            </label>
                                            <Input
                                                type="number"
                                                value={currentReading}
                                                onChange={(e) => setCurrentReading(e.target.value)}
                                                placeholder="Enter"
                                                className="h-11 border-2 border-blue-300"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-sm text-gray-700 mb-1.5 flex items-center gap-1 font-semibold">
                                            <Calendar className="w-4 h-4" />
                                            Reading Date *
                                        </label>
                                        <Input
                                            type="date"
                                            value={readingDate}
                                            onChange={(e) => setReadingDate(e.target.value)}
                                            className="h-11 border-2 border-gray-300"
                                        />
                                    </div>

                                    {/* Consumption preview */}
                                    {currentReading && consumption >= 0 && (
                                        <div className="bg-gradient-to-br from-cyan-50 to-blue-50 border-2 border-cyan-300 rounded-lg p-4">
                                            <div className="flex items-center justify-center gap-2 mb-1">
                                                <Droplets className="w-6 h-6 text-cyan-600" />
                                                <p className="text-3xl text-cyan-700 font-bold">{consumption}</p>
                                            </div>
                                            <p className="text-xs text-gray-600 text-center">Units Consumed</p>
                                        </div>
                                    )}

                                    {/* Buttons */}
                                    <div className="space-y-2 pt-2">
                                        <Button
                                            onClick={handleSubmit}
                                            disabled={isSubmitting || !currentReading || consumption < 0}
                                            className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white h-12 shadow-lg"
                                        >
                                            {isSubmitting ? (
                                                <>
                                                    <motion.div
                                                        animate={{ rotate: 360 }}
                                                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                                        className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"
                                                    />
                                                    Submitting…
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle className="w-5 h-5 mr-2" />
                                                    Submit Reading
                                                </>
                                            )}
                                        </Button>
                                        <Button
                                            onClick={() => setShowAddReadingDialog(false)}
                                            variant="secondary"
                                            className="w-full border-2 border-gray-300 h-12"
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ═══ Camera Options Sheet ═══ */}
            <AnimatePresence>
                {showCameraOptions && (
                    <div
                        className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 backdrop-blur-sm"
                        onClick={() => setShowCameraOptions(false)}
                    >
                        <motion.div
                            initial={{ y: "100%" }}
                            animate={{ y: 0 }}
                            exit={{ y: "100%" }}
                            transition={{ type: "spring", damping: 25 }}
                            className="w-full bg-white rounded-t-2xl p-4"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-4" />
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Upload Meter Photo</h3>
                            <div className="space-y-3">
                                <Button
                                    onClick={handleOpenCamera}
                                    className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 text-white h-14 text-base"
                                >
                                    <Camera className="w-5 h-5 mr-2" />
                                    Take Photo
                                </Button>
                                <Button
                                    onClick={handleOpenGallery}
                                    variant="secondary"
                                    className="w-full border-2 border-blue-300 h-14 text-base"
                                >
                                    <Upload className="w-5 h-5 mr-2" />
                                    Choose from Gallery
                                </Button>
                                <Button
                                    onClick={() => setShowCameraOptions(false)}
                                    variant="secondary"
                                    className="w-full border-2 border-gray-300 h-14 text-base"
                                >
                                    Cancel
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ═══ OCR Result Dialog (high confidence) ═══ */}
            <AnimatePresence>
                {showOcrResultDialog && (
                    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden"
                        >
                            <div className="bg-gradient-to-r from-blue-500 to-cyan-600 p-4 text-white">
                                <div className="flex items-center gap-2 mb-1">
                                    <Sparkles className="w-5 h-5" />
                                    <h3 className="font-bold text-lg">AI Detected Reading</h3>
                                </div>
                                <p className="text-xs opacity-80">Confidence: {Math.round(ocrConfidence)}%</p>
                            </div>
                            <div className="p-6 text-center">
                                <p className="text-5xl font-bold text-blue-600 mb-2">{ocrDetectedReading}</p>
                                <p className="text-sm text-gray-500 mb-4">Meter Units</p>
                                {ocrWarnings.length > 0 && (
                                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-xs text-yellow-700 mb-4 text-left">
                                        {ocrWarnings.map((w, i) => <p key={i}>⚠ {w}</p>)}
                                    </div>
                                )}
                                <div className="grid grid-cols-2 gap-3">
                                    <Button
                                        onClick={handleRejectOcr}
                                        variant="secondary"
                                        className="border-2 border-gray-300 h-12"
                                    >
                                        <X className="w-4 h-4 mr-1" /> Retry
                                    </Button>
                                    <Button
                                        onClick={handleAcceptOcr}
                                        className="bg-gradient-to-r from-blue-500 to-cyan-600 text-white h-12"
                                    >
                                        <CheckCircle className="w-4 h-4 mr-1" /> Accept
                                    </Button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ═══ Low Confidence Dialog ═══ */}
            <AnimatePresence>
                {showLowConfidenceDialog && (
                    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden"
                        >
                            <div className="bg-gradient-to-r from-orange-500 to-red-500 p-4 text-white">
                                <div className="flex items-center gap-2">
                                    <AlertTriangle className="w-5 h-5" />
                                    <h3 className="font-bold text-lg">Low Confidence Detection</h3>
                                </div>
                                <p className="text-xs opacity-80 mt-1">Confidence: {Math.round(ocrConfidence)}% — manual review recommended</p>
                            </div>
                            <div className="p-6">
                                <p className="text-sm text-gray-700 mb-4">
                                    AI detected <strong className="text-orange-600 text-lg">{ocrDetectedReading}</strong> but is not confident.
                                    You can accept this value or edit it manually.
                                </p>
                                {ocrWarnings.length > 0 && (
                                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 text-xs text-orange-700 mb-4">
                                        {ocrWarnings.map((w, i) => <p key={i}>⚠ {w}</p>)}
                                    </div>
                                )}
                                <div className="space-y-2">
                                    <Button
                                        onClick={handleAcceptOcr}
                                        className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white h-12"
                                    >
                                        <CheckCircle className="w-4 h-4 mr-2" /> Accept & Edit Manually
                                    </Button>
                                    <Button
                                        onClick={handleRejectOcr}
                                        variant="secondary"
                                        className="w-full border-2 border-gray-300 h-12"
                                    >
                                        <X className="w-4 h-4 mr-2" /> Retry Photo
                                    </Button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* ═══ Success Dialog ═══ */}
            <AnimatePresence>
                {showSuccessDialog && (
                    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.8, opacity: 0 }}
                            className="w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden"
                        >
                            <div className="bg-gradient-to-br from-green-400 to-emerald-600 p-6 text-white text-center">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ delay: 0.2, type: "spring" }}
                                    className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3"
                                >
                                    <CheckCircle className="w-9 h-9" />
                                </motion.div>
                                <h3 className="text-xl font-bold">Reading Submitted!</h3>
                                <p className="text-sm opacity-80 mt-1">{submittedReadingId}</p>
                            </div>
                            <div className="p-5">
                                <Button
                                    onClick={() => setShowSuccessDialog(false)}
                                    className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white h-12"
                                >
                                    Done
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
