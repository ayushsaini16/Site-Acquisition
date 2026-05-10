import axios from 'axios';

// ─── Base Axios Instance ──────────────────────────────────────────────────────
const api = axios.create({
  baseURL: '/api', // replace with real backend URL
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor – attach auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor – handle errors globally
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err.response?.data || err);
  }
);

// ─── Delay helper for mock data ──────────────────────────────────────────────
const delay = (ms = 600) => new Promise((r) => setTimeout(r, ms));

// ─── MOCK DATA STORE ─────────────────────────────────────────────────────────
export const mockDB = {
  requests: [
    { id: 'REQ-001', requestNo: 'SAR-2025-001', siteId: 'SITE-MH-001', siteName: 'Andheri East BTS', requestType: 'New Site', status: 'Submitted', priority: 'High', requestedBy: 'Rohit Sharma', requestedOn: '2025-03-01', landOwner: 'Mr. Ramesh Patel', landArea: '2000', areaUnit: 'Sq.Ft', region: 'Mumbai North', circle: 'Maharashtra', assignedTo: 'Priya Nair', dueDate: '2025-04-15', remarks: 'Urgent – Coverage gap in target zone' },
    { id: 'REQ-002', requestNo: 'SAR-2025-002', siteId: 'SITE-DL-045', siteName: 'Connaught Place Roof Top', requestType: 'Renewal', status: 'Under Review', priority: 'Medium', requestedBy: 'Anjali Mehta', requestedOn: '2025-03-05', landOwner: 'Mrs. Sunita Gupta', landArea: '1500', areaUnit: 'Sq.Ft', region: 'Delhi Central', circle: 'Delhi', assignedTo: 'Vikram Singh', dueDate: '2025-05-01', remarks: '' },
    { id: 'REQ-003', requestNo: 'SAR-2025-003', siteId: 'SITE-BLR-112', siteName: 'Koramangala Tower', requestType: 'New Site', status: 'Approved', priority: 'High', requestedBy: 'Kiran Rao', requestedOn: '2025-02-20', landOwner: 'ABC Properties Ltd.', landArea: '4000', areaUnit: 'Sq.Mt', region: 'Bangalore South', circle: 'Karnataka', assignedTo: 'Nisha Verma', dueDate: '2025-03-30', remarks: 'Approved with conditions' },
    { id: 'REQ-004', requestNo: 'SAR-2025-004', siteId: 'SITE-HYD-078', siteName: 'Banjara Hills Pole', requestType: 'Modification', status: 'Pending Approval', priority: 'Low', requestedBy: 'Sanjay Kumar', requestedOn: '2025-03-08', landOwner: 'State Govt. Land', landArea: '500', areaUnit: 'Sq.Ft', region: 'Hyderabad West', circle: 'Telangana', assignedTo: 'Arjun Das', dueDate: '2025-06-01', remarks: '' },
    { id: 'REQ-005', requestNo: 'SAR-2025-005', siteId: 'SITE-PUN-033', siteName: 'Hinjewadi SEZ Rooftop', requestType: 'New Site', status: 'Rejected', priority: 'Medium', requestedBy: 'Deepika Joshi', requestedOn: '2025-02-15', landOwner: 'Tech Park Developers', landArea: '3000', areaUnit: 'Sq.Ft', region: 'Pune East', circle: 'Maharashtra', assignedTo: 'Rahul Patil', dueDate: '2025-03-20', remarks: 'NOC not available' },
    { id: 'REQ-006', requestNo: 'SAR-2025-006', siteId: 'SITE-CHT-019', siteName: 'T Nagar Junction', requestType: 'Renewal', status: 'Submitted', priority: 'High', requestedBy: 'Meena Krishnan', requestedOn: '2025-03-10', landOwner: 'Rajan Sons Pvt. Ltd.', landArea: '2500', areaUnit: 'Sq.Ft', region: 'Chennai Central', circle: 'Tamil Nadu', assignedTo: 'Suresh Babu', dueDate: '2025-04-30', remarks: '' },
  ],

  landlords: [
    { id: 'LL-001', name: 'Mr. Ramesh Patel', contactNo: '9876543210', email: 'ramesh.patel@email.com', panNo: 'ABCDE1234F', aadharNo: '1234 5678 9012', address: '12, Shree Apartments, Andheri East, Mumbai - 400069', bankName: 'HDFC Bank', accountNo: '1234567890123', ifscCode: 'HDFC0001234', linkedSites: 3, status: 'Active' },
    { id: 'LL-002', name: 'Mrs. Sunita Gupta', contactNo: '9871234560', email: 'sunita.g@email.com', panNo: 'FGHIJ5678K', aadharNo: '2345 6789 0123', address: 'B-201, Connaught Towers, New Delhi - 110001', bankName: 'SBI', accountNo: '9876543210987', ifscCode: 'SBIN0012345', linkedSites: 1, status: 'Active' },
    { id: 'LL-003', name: 'ABC Properties Ltd.', contactNo: '9845671230', email: 'info@abcprop.com', panNo: 'LMNOP9012Q', aadharNo: 'N/A', address: '45, MG Road, Bangalore - 560001', bankName: 'Axis Bank', accountNo: '5678901234567', ifscCode: 'UTIB0003456', linkedSites: 5, status: 'Active' },
    { id: 'LL-004', name: 'Rajan Sons Pvt. Ltd.', contactNo: '9900112233', email: 'rajan@rajansons.com', panNo: 'RSTUV3456W', aadharNo: 'N/A', address: '78, Anna Salai, Chennai - 600002', bankName: 'Canara Bank', accountNo: '3456789012345', ifscCode: 'CNRB0005678', linkedSites: 2, status: 'Under Verification' },
  ],

  leases: [
    { id: 'LS-001', leaseNo: 'LSE-2025-001', siteId: 'SITE-MH-001', siteName: 'Andheri East BTS', landlordName: 'Mr. Ramesh Patel', leaseStartDate: '2020-04-01', leaseEndDate: '2025-03-31', rentAmount: 45000, rentFrequency: 'Monthly', escalation: '10% per annum', status: 'Active', nextRenewalDate: '2025-01-01' },
    { id: 'LS-002', leaseNo: 'LSE-2025-002', siteId: 'SITE-DL-045', siteName: 'Connaught Place Roof Top', landlordName: 'Mrs. Sunita Gupta', leaseStartDate: '2022-07-01', leaseEndDate: '2027-06-30', rentAmount: 75000, rentFrequency: 'Monthly', escalation: '12% per annum', status: 'Active', nextRenewalDate: '2027-01-01' },
    { id: 'LS-003', leaseNo: 'LSE-2025-003', siteId: 'SITE-BLR-112', siteName: 'Koramangala Tower', landlordName: 'ABC Properties Ltd.', leaseStartDate: '2019-01-01', leaseEndDate: '2024-12-31', rentAmount: 55000, rentFrequency: 'Monthly', escalation: '8% per annum', status: 'Expired', nextRenewalDate: '2024-07-01' },
    { id: 'LS-004', leaseNo: 'LSE-2025-004', siteId: 'SITE-CHT-019', siteName: 'T Nagar Junction', landlordName: 'Rajan Sons Pvt. Ltd.', leaseStartDate: '2021-06-01', leaseEndDate: '2026-05-31', rentAmount: 38000, rentFrequency: 'Monthly', escalation: '10% per annum', status: 'Renewal Due', nextRenewalDate: '2025-12-01' },
  ],

  properties: [
    { id: 'PROP-001', siteId: 'SITE-MH-001', siteName: 'Andheri East BTS', latitude: '19.1136', longitude: '72.8697', areaType: 'Urban', zone: 'Commercial', state: 'Maharashtra', district: 'Mumbai Suburban', taluka: 'Andheri', village: 'Andheri East', surveyNo: '123/A', plotNo: 'P-45', totalArea: '2000', builtUpArea: '600', areaUnit: 'Sq.Ft', propertyType: 'Rooftop', ownershipType: 'Private', feasibilityStatus: 'Approved', towerType: 'GBT', towerHeight: '30m' },
    { id: 'PROP-002', siteId: 'SITE-DL-045', siteName: 'Connaught Place Roof Top', latitude: '28.6315', longitude: '77.2167', areaType: 'Urban', zone: 'Commercial', state: 'Delhi', district: 'New Delhi', taluka: 'Connaught Place', village: 'CP Block K', surveyNo: '45/B', plotNo: 'C-Block', totalArea: '1500', builtUpArea: '500', areaUnit: 'Sq.Ft', propertyType: 'Rooftop', ownershipType: 'Private', feasibilityStatus: 'Approved', towerType: 'RTT', towerHeight: '6m' },
  ],

  approvals: [
    {
      id: 'APR-001', requestNo: 'SAR-2025-001', siteName: 'Andheri East BTS', requestType: 'New Site',
      steps: [
        { stepNo: 1, title: 'Site Engineer Review', assignee: 'Rohit Sharma', status: 'Completed', completedOn: '2025-03-02', remarks: 'Site visited and verified' },
        { stepNo: 2, title: 'Legal Team Review', assignee: 'Adv. Meera Iyer', status: 'Completed', completedOn: '2025-03-05', remarks: 'Documents in order' },
        { stepNo: 3, title: 'Finance Approval', assignee: 'Priya Nair', status: 'In Progress', completedOn: null, remarks: '' },
        { stepNo: 4, title: 'Regional Manager Sign-off', assignee: 'Vikram Pillai', status: 'Pending', completedOn: null, remarks: '' },
        { stepNo: 5, title: 'Final Approval', assignee: 'Director – SA', status: 'Pending', completedOn: null, remarks: '' },
      ]
    },
  ],
};

// ─── REQUEST APIs ─────────────────────────────────────────────────────────────
export const requestsApi = {
  getAll: async (params = {}) => { await delay(); return mockDB.requests; },
  getById: async (id) => { await delay(); return mockDB.requests.find(r => r.id === id); },
  create: async (data) => {
    await delay();
    const newReq = { ...data, id: `REQ-00${mockDB.requests.length + 1}`, requestNo: `SAR-2025-00${mockDB.requests.length + 1}`, requestedOn: new Date().toISOString().split('T')[0], status: 'Submitted' };
    mockDB.requests.push(newReq);
    return newReq;
  },
  update: async (id, data) => {
    await delay();
    const idx = mockDB.requests.findIndex(r => r.id === id);
    if (idx > -1) { mockDB.requests[idx] = { ...mockDB.requests[idx], ...data }; return mockDB.requests[idx]; }
    throw new Error('Not found');
  },
  delete: async (id) => { await delay(); mockDB.requests = mockDB.requests.filter(r => r.id !== id); return true; },
};

// ─── LANDLORD APIs ───────────────────────────────────────────────────────────
export const landlordsApi = {
  getAll: async () => { await delay(); return mockDB.landlords; },
  getById: async (id) => { await delay(); return mockDB.landlords.find(l => l.id === id); },
  create: async (data) => {
    await delay();
    const newLL = { ...data, id: `LL-00${mockDB.landlords.length + 1}`, linkedSites: 0, status: 'Under Verification' };
    mockDB.landlords.push(newLL);
    return newLL;
  },
  update: async (id, data) => {
    await delay();
    const idx = mockDB.landlords.findIndex(l => l.id === id);
    if (idx > -1) { mockDB.landlords[idx] = { ...mockDB.landlords[idx], ...data }; return mockDB.landlords[idx]; }
    throw new Error('Not found');
  },
};

// ─── LEASE APIs ──────────────────────────────────────────────────────────────
export const leasesApi = {
  getAll: async () => { await delay(); return mockDB.leases; },
  getById: async (id) => { await delay(); return mockDB.leases.find(l => l.id === id); },
  create: async (data) => {
    await delay();
    const newLS = { ...data, id: `LS-00${mockDB.leases.length + 1}`, leaseNo: `LSE-2025-00${mockDB.leases.length + 1}`, status: 'Active' };
    mockDB.leases.push(newLS);
    return newLS;
  },
};

// ─── PROPERTY APIs ───────────────────────────────────────────────────────────
export const propertiesApi = {
  getAll: async () => { await delay(); return mockDB.properties; },
  getById: async (id) => { await delay(); return mockDB.properties.find(p => p.id === id); },
  create: async (data) => {
    await delay();
    const newP = { ...data, id: `PROP-00${mockDB.properties.length + 1}` };
    mockDB.properties.push(newP);
    return newP;
  },
};

// ─── APPROVALS APIs ──────────────────────────────────────────────────────────
export const approvalsApi = {
  getAll: async () => { await delay(); return mockDB.approvals; },
  getById: async (id) => { await delay(); return mockDB.approvals.find(a => a.id === id); },
  approve: async (approvalId, stepNo, remarks) => {
    await delay();
    const apr = mockDB.approvals.find(a => a.id === approvalId);
    if (apr) {
      const step = apr.steps.find(s => s.stepNo === stepNo);
      if (step) { step.status = 'Completed'; step.completedOn = new Date().toISOString().split('T')[0]; step.remarks = remarks; }
      const next = apr.steps.find(s => s.stepNo === stepNo + 1);
      if (next) next.status = 'In Progress';
    }
    return apr;
  },
};

// ─── DASHBOARD APIs ──────────────────────────────────────────────────────────
export const dashboardApi = {
  getStats: async () => {
    await delay(400);
    return {
      totalRequests: mockDB.requests.length,
      pendingRequests: mockDB.requests.filter(r => ['Submitted', 'Under Review', 'Pending Approval'].includes(r.status)).length,
      approvedRequests: mockDB.requests.filter(r => r.status === 'Approved').length,
      rejectedRequests: mockDB.requests.filter(r => r.status === 'Rejected').length,
      activeLeases: mockDB.leases.filter(l => l.status === 'Active').length,
      expiringLeases: mockDB.leases.filter(l => l.status === 'Renewal Due').length,
      totalLandlords: mockDB.landlords.length,
      properties: mockDB.properties.length,
    };
  },
};

export default api;
