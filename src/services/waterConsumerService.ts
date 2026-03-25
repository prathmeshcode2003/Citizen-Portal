/**
 * Service to interact with the Water Consumer API.
 * This file provides all API interactions for water tax citizen portal.
 * 
 * Available Functions:
 * - searchConsumer: Find consumers by mobile, property, name, etc.
 * - fetchMeterReadings: Get meter reading history for a connection
 * - submitMeterReading: Submit new meter reading with photo
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5268';

export interface WaterConsumerSearchParams {
  query: string; // mobile, property, consumer number, or owner name
}

function isMobileLike(q: string) {
  const digits = q.replace(/\D/g, "");
  return digits.length >= 10;
}

function detectQueryType(query: string) {
  const q = query.trim();
  if (!q) return "unknown";
  if (isMobileLike(q)) return "mobile";
  if (/^cns[-\s]?\d+/i.test(q)) return "consumerNo";
  if (/^prop[-\s]?\d+/i.test(q)) return "propertyNo";
  if (/^ward[-\s]?\d+/i.test(q)) return "wardNo"; 
  if (/^part[-\s]?\d+/i.test(q)) return "partitionNo";
  if (q.length >= 3) return "name";
  return "unknown";
}

function buildApiUrl(query: string): string {
  const baseUrl = `${API_BASE_URL}/api/CitizenLogin`;
  const cleanQuery = query.trim();
  // Always use SearchTerm for backend compatibility
  return `${baseUrl}?SearchTerm=${encodeURIComponent(cleanQuery)}`;
}

export async function searchConsumer(params: WaterConsumerSearchParams) {
  // Defensive: Ensure query is provided
  if (!params.query || params.query === "undefined") {
    throw new Error("No search query provided");
  }

  // Build URL with correct parameter based on query type
  const url = buildApiUrl(params.query);
  
  const res = await fetch(url, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
    // For local dev with self-signed certs, you may need to allow insecure requests in your browser
  });

  if (!res.ok) {
    throw new Error("Failed to fetch consumer data");
  }

  return res.json();
}

/**
 * Fetch meter reading history for a specific connection
 */
export async function fetchMeterReadings(connectionId: string) {
  const url = `${API_BASE_URL}/api/MeterReadings?ConnectionId=${connectionId}`;
  
  const res = await fetch(url, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch meter readings: ${res.status}`);
  }

  return res.json();
}

/**
 * Submit a new meter reading to ConsumerMeterReading API
 */
export async function submitMeterReading(readingData: any) {
  const url = `${API_BASE_URL}/api/ConsumerMeterReading`;
  
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(readingData),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to submit meter reading: ${res.status} - ${errorText}`);
  }

  return res.json();
}

/**
 * Fetch meter reading history for a specific consumer using ConsumerMeterReading API
 */
export async function fetchConsumerMeterReadings(consumerID: number) {
  const url = `${API_BASE_URL}/api/ConsumerMeterReading?consumerID=${consumerID}`;
  
  const res = await fetch(url, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch consumer meter readings: ${res.status}`);
  }

  const data = await res.json();
  // Return the items array or empty array if not found
  return data.items || data || [];
}

/**
 * Get a specific meter reading by ID
 */
export async function getMeterReadingById(id: number) {
  const url = `${API_BASE_URL}/api/ConsumerMeterReading/${id}`;
  
  const res = await fetch(url, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch meter reading: ${res.status}`);
  }

  return res.json();
}
