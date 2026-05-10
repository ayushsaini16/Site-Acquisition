// ─── Status Badge helper ──────────────────────────────────────────────────────
export const getStatusBadgeClass = (status) => {
  const map = {
    'Submitted': 'badge-info',
    'Under Review': 'badge-warning',
    'Pending Approval': 'badge-warning',
    'Approved': 'badge-success',
    'Rejected': 'badge-danger',
    'Active': 'badge-success',
    'Expired': 'badge-danger',
    'Renewal Due': 'badge-warning',
    'Completed': 'badge-success',
    'In Progress': 'badge-info',
    'Pending': 'badge-gray',
    'Under Verification': 'badge-cyan',
  };
  return map[status] || 'badge-gray';
};

// ─── Priority badge class ─────────────────────────────────────────────────────
export const getPriorityClass = (priority) => {
  const map = { High: 'priority-high', Medium: 'priority-medium', Low: 'priority-low' };
  return map[priority] || '';
};

// ─── Format Indian currency ───────────────────────────────────────────────────
export const formatINR = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);

// ─── Format date ──────────────────────────────────────────────────────────────
export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

// ─── Days until date ─────────────────────────────────────────────────────────
export const daysUntil = (dateStr) => {
  if (!dateStr) return null;
  const diff = new Date(dateStr) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

// ─── Form validation ─────────────────────────────────────────────────────────
export const validate = (values, rules) => {
  const errors = {};
  Object.entries(rules).forEach(([field, rule]) => {
    const value = values[field];
    if (rule.required && (!value || value.toString().trim() === '')) {
      errors[field] = `${rule.label || field} is required`;
    } else if (rule.email && value && !/^\S+@\S+\.\S+$/.test(value)) {
      errors[field] = 'Enter a valid email address';
    } else if (rule.phone && value && !/^\d{10}$/.test(value.replace(/\s/g, ''))) {
      errors[field] = 'Enter a valid 10-digit phone number';
    } else if (rule.minLen && value && value.length < rule.minLen) {
      errors[field] = `Minimum ${rule.minLen} characters required`;
    }
  });
  return errors;
};

// ─── Toast utility ───────────────────────────────────────────────────────────
export const useToast = () => {
  const show = (message, type = 'success') => {
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<span>${type === 'success' ? '✓' : '✕'}</span> ${message}`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  };
  return { success: (m) => show(m, 'success'), error: (m) => show(m, 'error') };
};

// ─── Filter/search array ─────────────────────────────────────────────────────
export const filterData = (data, search, fields) => {
  if (!search) return data;
  const q = search.toLowerCase();
  return data.filter(item =>
    fields.some(f => item[f]?.toString().toLowerCase().includes(q))
  );
};
