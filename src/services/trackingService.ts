/**
 * Tracking Service
 * Manages tracking of water connection applications and grievances.
 * Ready for API integration.
 */



export interface TrackingTimelineItem {
  step: string;
  status: 'completed' | 'in-progress' | 'pending';
  date?: string;
  time?: string;
  officer: string;
  note: string;
}

export interface TrackingData {
  type: 'application' | 'grievance';
  id: string;
  category: string;
  subject?: string;
  applicantName: string;
  consumerNumber?: string;
  propertyNumber: string;
  status: string;
  priority?: 'High' | 'Medium' | 'Low';
  submittedDate: string;
  currentStep: number;
  totalSteps: number;
  timeline: TrackingTimelineItem[];
  estimatedCompletion?: string;
  estimatedResolution?: string;
  contactOfficer?: {
    name: string;
    designation: string;
    phone: string;
    email: string;
  };
}

// Session-based storage to simulate "Real IDs" during the current session
// In production, this would be handled by the database.
const sessionTrackingStore: Record<string, TrackingData> = {};

/**
 * Register a new tracking entry (application or grievance)
 * Called after successful submission.
 */
export const registerTrackingEntry = (data: TrackingData) => {
  sessionTrackingStore[data.id.toUpperCase()] = data;
  console.log(`[TrackingService] Registered new ID: ${data.id}`);
};

/**
 * Get all tracking entries in the current session
 */
export const getAllTrackingEntries = (): TrackingData[] => {
  return Object.values(sessionTrackingStore);
};

/**
 * Fetch tracking data for a specific ID
 */
export const trackStatus = async (trackingId: string): Promise<TrackingData | null> => {
  const id = trackingId.toUpperCase().trim();
  
  // 1. Check session store (for newly created applications/grievances)
  if (sessionTrackingStore[id]) {
    return sessionTrackingStore[id];
  }

  // 2. Fallback to API call (when back-end is ready)
  /*
  const response = await apiClient.get<TrackingData>(`/api/Tracking/${id}`);
  if (response.success && response.data) {
    return response.data;
  }
  */

  // 3. Simple Mock Fallback for demonstrated IDs if they aren't in session store
  // This helps maintain the "wow" factor for demo purposes
  const mockEntries: Record<string, Partial<TrackingData>> = {
    'APP-2025-001': { type: 'application', applicantName: 'Rajesh Kumar', status: 'Under Review' },
    'GRV-2025-023': { type: 'grievance', subject: 'Incorrect meter reading', status: 'In Progress' },
  };

  if (mockEntries[id]) {
    // Return a fully formed mock object (similar to what was in TrackStatus.tsx)
    // for historical demo IDs.
    return null; // For now return null, TrackStatus.tsx will handle the default mock data until we replace it fully.
  }

  return null;
};

/**
 * Create a New Connection Application
 */
export const submitNewConnection = async (formData: any): Promise<{ success: boolean; id?: string; error?: string }> => {
  try {
    // API Call
    /*
    const response = await apiClient.post<{applicationNumber: string}>('/api/Applications/NewConnection', formData);
    if (response.success && response.data) {
      return { success: true, id: response.data.applicationNumber };
    }
    return { success: false, error: response.error };
    */

    // Simulation
    await new Promise(resolve => setTimeout(resolve, 1500));
    const appId = `WNC-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    
    // Auto-register for tracking
    registerTrackingEntry({
      type: 'application',
      id: appId,
      category: formData.category || 'New Water Connection',
      applicantName: formData.applicantName || 'Logged In User',
      propertyNumber: formData.propertyNumber || 'Unknown',
      status: 'Under Review',
      submittedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      currentStep: 1,
      totalSteps: 5,
      timeline: [
        {
          step: 'Application Submitted',
          status: 'completed',
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
          time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          officer: 'System',
          note: 'Application received and registered successfully.'
        },
        {
          step: 'Document Verification',
          status: 'in-progress',
          officer: 'To be assigned',
          note: 'Documents are pending verification.'
        },
        {
          step: 'Site Inspection',
          status: 'pending',
          officer: 'To be assigned',
          note: 'Field officer visit will be scheduled.'
        },
        {
          step: 'Fee Assessment',
          status: 'pending',
          officer: 'To be assigned',
          note: 'Connection charges will be calculated.'
        },
        {
          step: 'Final Approval',
          status: 'pending',
          officer: 'To be assigned',
          note: 'Generation of Consumer ID.'
        }
      ],
      estimatedCompletion: 'within 15 days',
      contactOfficer: {
        name: 'Technical Officer',
        designation: 'Sub-Division Head',
        phone: '1800-XXX-XXXX',
        email: 'support@municipal.gov.in'
      }
    });

    return { success: true, id: appId };
  } catch (error) {
    return { success: false, error: 'Submission failed' };
  }
};

/**
 * Create a New Grievance
 */
export const submitGrievance = async (formData: any): Promise<{ success: boolean; id?: string; error?: string }> => {
  try {
    // API Call
    /*
    const response = await apiClient.post<{grievanceNumber: string}>('/api/Grievances', formData);
    if (response.success && response.data) {
      return { success: true, id: response.data.grievanceNumber };
    }
    */

    // Simulation
    await new Promise(resolve => setTimeout(resolve, 1200));
    const grvId = `GRV-${new Date().getFullYear()}-${Math.floor(Math.random() * 899 + 100)}`;
    
    // Auto-register for tracking
    registerTrackingEntry({
      type: 'grievance',
      id: grvId,
      category: formData.applicationType || 'General Grievance',
      subject: formData.reason || 'Water related issue',
      applicantName: formData.consumerDetails?.name || 'Logged In User',
      propertyNumber: formData.consumerDetails?.propertyNo || 'A1-1',
      consumerNumber: formData.consumerDetails?.consumerNo || 'N/A',
      status: 'In Progress',
      priority: 'Medium',
      submittedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      currentStep: 1,
      totalSteps: 3,
      timeline: [
        {
          step: 'Grievance Registered',
          status: 'completed',
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
          time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          officer: 'Auto-Assign System',
          note: 'Your grievance has been successfully logged and assigned to the respective ward officer.'
        },
        {
          step: 'Investigation',
          status: 'in-progress',
          officer: 'Ward Officer',
          note: 'Field verification or desk investigation is currently underway.'
        },
        {
          step: 'Resolution',
          status: 'pending',
          officer: 'To be completed',
          note: 'The issue will be resolved and closed shortly.'
        }
      ],
      estimatedResolution: 'within 3-5 working days',
      contactOfficer: {
        name: 'Grievance Officer',
        designation: 'Public Relations Officer',
        phone: '022-XXX-XXXX',
        email: 'helpdesk@municipal.gov.in'
      }
    });

    return { success: true, id: grvId };
  } catch (error) {
    return { success: false, error: 'Submission failed' };
  }
};
