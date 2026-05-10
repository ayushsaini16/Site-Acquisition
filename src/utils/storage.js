// Simple local storage wrapper to persist data for the mock app
const STORAGE_KEYS = {
  REQUESTS: 'saq_requests',
  LAST_ID: 'saq_last_id',
  MASTER_DATA: 'saq_master_data'
};

export const storage = {
  getRequests: () => {
    const data = localStorage.getItem(STORAGE_KEYS.REQUESTS);
    return data ? JSON.parse(data) : [];
  },
  
  saveRequest: (request) => {
    const requests = storage.getRequests();
    const index = requests.findIndex(r => r.reqId === request.reqId);
    if (index > -1) {
      requests[index] = request;
    } else {
      requests.push(request);
    }
    localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(requests));
  },

  getNextRequestId: () => {
    const lastId = parseInt(localStorage.getItem(STORAGE_KEYS.LAST_ID) || '0');
    const nextId = lastId + 1;
    localStorage.setItem(STORAGE_KEYS.LAST_ID, nextId.toString());
    return `SAQ-${nextId.toString().padStart(4, '0')}`;
  },

  getMasters: () => {
    // This could be populated from the Master Data module state
    // For now returning defaults
    return {
      regions: ['Central', 'North', 'South', 'East', 'West'],
      districts: ['Bahah', 'Riyadh', 'Jeddah', 'Dammam'],
      cities: ['Bahah', 'Riyadh City', 'Jeddah North'],
      operators: ['Tower A', 'Tower B', 'Tower C']
    };
  }
};
