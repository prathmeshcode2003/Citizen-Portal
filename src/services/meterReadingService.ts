/**
 * Meter Reading Service
 * 
 * This service handles all API interactions related to meter readings.
 * It uses the ConsumerMeterReading API endpoints to manage meter reading data.
 * 
 * Available Functions:
 * - fetchConsumerMeterReadings: Get all meter readings for a consumer
 * - fetchMeterReadingById: Get specific meter reading by ID
 * - createMeterReading: Submit new meter reading
 * - updateMeterReading: Update existing meter reading  
 * - deleteMeterReading: Delete meter reading
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5268';

export interface MeterReading {
  meterReadingID: number;
  consumerMeterID: number;
  consumerID: number;
  billingCycleID: number;
  previousReadingDate: string;
  previousReading: number;
  currentReadingDate: string;
  currentReading: number;
  totalUnit: number;
  readingStatusID: number;
  readingSourceID: number;
  markedForDeletion: boolean;
  approvedBy: number | null;
  approvedDate: string | null;
  readingImagePath: string | null;
  remark: string;
  isActive: boolean;
  createdDate: string;
  updatedDate: string | null;
}

export interface CreateMeterReadingRequest {
  isActive: boolean;
  createdBy: number;
  consumerMeterID: number;
  consumerID: number;
  billingCycleID: number;
  previousReadingDate: string;
  previousReading: number;
  currentReadingDate: string;
  currentReading: number;
  readingStatusID: number;
  readingSourceID: number;
  markedForDeletion: boolean;
  approvedBy?: string;
  approvedDate?: string;
  readingImagePath?: string;
  remark: string;
}

export interface UpdateMeterReadingRequest {
  meterReadingID: number;
  currentReadingDate?: string;
  currentReading?: number;
  readingStatusID?: number;
  remark?: string;
  readingImage?: File;
}

/**
 * Fetch all meter readings for a specific consumer
 */
export async function fetchConsumerMeterReadings(consumerID: number): Promise<MeterReading[]> {
  // Add cache-busting timestamp to prevent stale data
  const timestamp = new Date().getTime();
  const url = `${API_BASE_URL}/api/ConsumerMeterReading?consumerID=${consumerID}&_t=${timestamp}`;
  
  console.log('🔍 Fetching readings from URL:', url);
  
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    },
  });

  console.log('📊 Fetch Response Status:', response.status);
  
  if (!response.ok) {
    console.error('❌ Fetch failed:', response.status, response.statusText);
    throw new Error(`Failed to fetch meter readings: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  console.log('📥 Raw API response data:', JSON.stringify(data, null, 2));
  console.log('📥 Data type:', typeof data);
  console.log('📥 Data keys:', Object.keys(data || {}));
  
  // Handle different possible response structures
  let readings = [];
  
  if (Array.isArray(data)) {
    readings = data;
    console.log('📋 Data is direct array');
  } else if (data?.items && Array.isArray(data.items)) {
    readings = data.items;
    console.log('📋 Data has items array');
  } else if (data?.data && Array.isArray(data.data)) {
    readings = data.data;
    console.log('📋 Data has data array');
  } else if (data && typeof data === 'object') {
    // Check if the object itself is a reading
    if (data.meterReadingID) {
      readings = [data];
      console.log('📋 Data is single reading object');
    } else {
      console.log('📋 Unhandled data structure');
    }
  }
  
  console.log('📋 Final processed readings count:', readings.length);
  console.log('📋 Processed readings:', readings);
  
  return Array.isArray(readings) ? readings : [];
}

/**
 * Fetch all meter readings (without filtering)
 */
export async function fetchAllMeterReadings(): Promise<MeterReading[]> {
  const url = `${API_BASE_URL}/api/ConsumerMeterReading`;
  
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch meter readings: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data.items || data || [];
}

/**
 * Fetch specific meter reading by ID
 */
export async function fetchMeterReadingById(meterReadingID: number): Promise<MeterReading> {
  const url = `${API_BASE_URL}/api/ConsumerMeterReading/${meterReadingID}`;
  
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch meter reading: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

/**
 * Create a new meter reading
 */
export async function createMeterReading(data: CreateMeterReadingRequest): Promise<MeterReading> {
  const url = `${API_BASE_URL}/api/ConsumerMeterReading`;
  
  // Exact payload structure as per Swagger API
  const payload = {
    "isActive": true,
    "createdBy": data.createdBy || 0,
    "consumerMeterID": data.consumerMeterID,
    "consumerID": data.consumerID,
    "billingCycleID": data.billingCycleID || 0,
    "previousReadingDate": data.previousReadingDate,
    "previousReading": data.previousReading,
    "currentReadingDate": data.currentReadingDate,
    "currentReading": data.currentReading,
    "readingStatusID": data.readingStatusID || 0,
    "readingSourceID": data.readingSourceID || 0,
    "markedForDeletion": false,
    "approvedBy": "string",
    "approvedDate": data.approvedDate || new Date().toISOString(),
    "readingImagePath": "string",
    "remark": data.remark || "string"
  };

  console.log('🚀 API URL:', url);
  console.log('📤 API Payload:', payload);
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  console.log('📊 API Response Status:', response.status);
  const responseText = await response.text();
  console.log('📥 API Response Text:', responseText);

  if (!response.ok) {
    throw new Error(`Failed to create meter reading: ${response.status} ${response.statusText} - ${responseText}`);
  }

  try {
    return JSON.parse(responseText);
  } catch (e) {
    console.error('Failed to parse response as JSON:', responseText);
    throw new Error('Invalid JSON response from API');
  }
}

/**
 * Update an existing meter reading
 */
export async function updateMeterReading(data: UpdateMeterReadingRequest): Promise<MeterReading> {
  const url = `${API_BASE_URL}/api/ConsumerMeterReading/${data.meterReadingID}`;
  
  // Create FormData if image is included
  let body: FormData | string;
  let headers: Record<string, string>;

  if (data.readingImage) {
    const formData = new FormData();
    formData.append('meterReadingID', data.meterReadingID.toString());
    if (data.currentReadingDate) {
      formData.append('currentReadingDate', data.currentReadingDate);
    }
    if (data.currentReading !== undefined) {
      formData.append('currentReading', data.currentReading.toString());
    }
    if (data.readingStatusID !== undefined) {
      formData.append('readingStatusID', data.readingStatusID.toString());
    }
    if (data.remark) {
      formData.append('remark', data.remark);
    }
    formData.append('readingImage', data.readingImage);
    
    body = formData;
    headers = {}; // Let browser set content-type for FormData
  } else {
    const updatePayload: any = { meterReadingID: data.meterReadingID };
    if (data.currentReadingDate) updatePayload.currentReadingDate = data.currentReadingDate;
    if (data.currentReading !== undefined) updatePayload.currentReading = data.currentReading;
    if (data.readingStatusID !== undefined) updatePayload.readingStatusID = data.readingStatusID;
    if (data.remark) updatePayload.remark = data.remark;

    body = JSON.stringify(updatePayload);
    headers = {
      'Content-Type': 'application/json',
    };
  }

  const response = await fetch(url, {
    method: 'PUT',
    headers,
    body,
  });

  if (!response.ok) {
    throw new Error(`Failed to update meter reading: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

/**
 * Delete a meter reading
 */
export async function deleteMeterReading(meterReadingID: number): Promise<void> {
  const url = `${API_BASE_URL}/api/ConsumerMeterReading/${meterReadingID}`;
  
  const response = await fetch(url, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to delete meter reading: ${response.status} ${response.statusText}`);
  }
}

/**
 * Helper function to format meter reading for display
 */
export function formatMeterReadingForDisplay(reading: MeterReading) {
  console.log('🔧 Formatting reading:', reading);
  
  // Calculate consumption if totalUnit is not available
  const consumption = reading.totalUnit || (reading.currentReading - reading.previousReading);
  const rate = 8.58; // Default rate per unit - should be configurable
  const waterCharges = consumption * rate;
  const totalAmount = waterCharges + (waterCharges * 0.18); // Adding 18% tax
  
  const formatted = {
    id: reading.meterReadingID,
    readingId: `RDG-${reading.meterReadingID}`,
    consumerID: reading.consumerID,
    previousReading: reading.previousReading.toString(),
    currentReading: reading.currentReading.toString(),
    consumption: consumption,
    unit: consumption, // Same as consumption for backward compatibility
    rate: rate,
    waterCharges: waterCharges,
    totalAmount: totalAmount,
    readingDate: new Date(reading.currentReadingDate).toLocaleDateString('en-GB'),
    date: new Date(reading.currentReadingDate).toLocaleDateString('en-GB'), // Alias for readingDate
    previousReadingDate: new Date(reading.previousReadingDate).toLocaleDateString('en-GB'),
    readingMonth: new Date(reading.currentReadingDate).toLocaleDateString('en-GB', { 
      month: 'short', 
      year: 'numeric' 
    }),
    status: reading.readingStatusID === 1 ? 'Approved' : reading.readingStatusID === 2 ? 'Pending' : 'Rejected',
    source: reading.readingSourceID === 1 ? 'Manual' : reading.readingSourceID === 2 ? 'Photo' : 'Auto',
    remark: reading.remark,
    isActive: reading.isActive,
    hasImage: !!reading.readingImagePath,
    imagePath: reading.readingImagePath,
    approvedBy: reading.approvedBy,
    approvedDate: reading.approvedDate ? new Date(reading.approvedDate).toLocaleDateString('en-GB') : null,
  };
  
  console.log('🔧 Formatted reading result:', formatted);
  return formatted;
}