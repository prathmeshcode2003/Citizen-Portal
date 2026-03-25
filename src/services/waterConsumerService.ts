/**
 * Service to interact with the Water Consumer API.
 * This file provides all API interactions for water tax citizen portal.
 * 
 * Available Functions:
 * - searchConsumer: Find consumers by mobile, property, name, etc.
 * - fetchMeterReadings: Get meter reading history for a connection
 * - submitMeterReading: Submit new meter reading with photo
 */

import { appConfig } from '@/config/app.config';

const API_BASE_URL = appConfig.api.baseUrl.replace(/\/$/, '');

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
  const cleanQuery = query.trim();
  // API_BASE_URL now includes the /api portion from appConfig
  return `${API_BASE_URL}/CitizenLogin?SearchTerm=${encodeURIComponent(cleanQuery)}`;
}

export async function searchConsumer(params: WaterConsumerSearchParams) {
  // Defensive: Ensure query is provided
  if (!params.query || params.query === "undefined") {
    console.error("❌ [searchConsumer] No search query provided");
    throw new Error("No search query provided");
  }

  // Detect type for debugging
  const type = detectQueryType(params.query);
  console.log(`📡 [searchConsumer] Type: ${type}, Query: "${params.query}"`);

  // Build URL with correct parameter based on query type
  const url = buildApiUrl(params.query);
  console.log(`🔗 [searchConsumer] Fetching: ${url}`);

  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      // For server actions, this fetch happens on the server
    });

    if (!res.ok) {
      console.error(`❌ [searchConsumer] API Error: ${res.status} ${res.statusText}`);
      const text = await res.text();
      console.error(`📄 [searchConsumer] Response Body: ${text.substring(0, 200)}`);
      throw new Error(`Failed to fetch: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    console.log(`📦 [searchConsumer] Success! Items found: ${data.items ? data.items.length : (Array.isArray(data) ? data.length : '1')}`);
    return data;
  } catch (error: any) {
    console.error(`🔥 [searchConsumer] Fetch failed:`, error.message);
    throw error;
  }
}

/**
 * Fetch meter reading history for a specific connection
 */
export async function fetchMeterReadings(connectionId: string) {
  const url = `${API_BASE_URL}/MeterReadings?ConnectionId=${connectionId}`;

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
  const url = `${API_BASE_URL}/ConsumerMeterReading`;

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
  const url = `${API_BASE_URL}/ConsumerMeterReading?consumerID=${consumerID}`;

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
  const url = `${API_BASE_URL}/ConsumerMeterReading/${id}`;

  const res = await fetch(url, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch meter reading: ${res.status}`);
  }

  return res.json();
}
