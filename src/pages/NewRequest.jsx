import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { requestsApi } from '../services/api';
import { StepWizard } from '../components/shared';
import { validate, useToast } from '../utils/helpers';

const STEPS = ['Site Identification', 'Property Details', 'Landlord Info', 'Review & Submit'];

const INITIAL = {
  // Step 1 – Site Identification
  siteId: '', siteName: '', requestType: 'New Site', priority: 'Medium',
  circle: '', region: '', areaType: '', towerType: '',
  latitude: '', longitude: '',
  // Step 2 – Property Details
  state: '', district: '', taluka: '', village: '',
  surveyNo: '', plotNo: '', totalArea: '', areaUnit: 'Sq.Ft',
  builtUpArea: '', propertyType: '', ownershipType: '', zone: '',
  feasibilityStatus: '', towerHeight: '',
  // Step 3 – Landlord Info
  landOwner: '', landlordContact: '', landlordEmail: '', panNo: '',
  // Step 4
  assignedTo: '', dueDate: '', remarks: '',
};

const VALIDATION = {
  1: { siteId: { required: true, label: 'Site ID' }, siteName: { required: true, label: 'Site Name' }, circle: { required: true, label: 'Circle' }, areaType: { required: true, label: 'Area Type' } },
  2: { state: { required: true, label: 'State' }, totalArea: { required: true, label: 'Total Area' }, propertyType: { required: true, label: 'Property Type' } },
  3: { landOwner: { required: true, label: 'Land Owner Name' }, landlordContact: { required: true, label: 'Contact No', phone: true } },
  4: { assignedTo: { required: true, label: 'Assigned To' }, dueDate: { required: true, label: 'Due Date' } },
};

export default function NewRequest() {
  const [step, setStep] = useState(1);
  const [values, setValues] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const set = (field, val) => {
    setValues(v => ({ ...v, [field]: val }));
    setErrors(e => { const ne = { ...e }; delete ne[field]; return ne; });
  };

  const next = () => {
    const errs = validate(values, VALIDATION[step]);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setStep(s => Math.min(s + 1, 4));
  };
  const prev = () => setStep(s => Math.max(s - 1, 1));

  const submit = async () => {
    const errs = validate(values, VALIDATION[4]);
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setSubmitting(true);
    try {
      const req = await requestsApi.create({ ...values });
      toast.success(`Request ${req.requestNo} submitted successfully!`);
      navigate('/requests');
    } catch {
      toast.error('Failed to submit request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const F = ({ label, name, required, type = 'text', options, span, hint }) => (
    <div className={`form-group${span === 'full' ? ' full-width' : ''}`}>
      <label>{label}{required && <span className="required">*</span>}</label>
      {options ? (
        <select value={values[name]} onChange={e => set(name, e.target.value)} className={errors[name] ? 'error' : ''}>
          <option value="">Select {label}</option>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input type={type} value={values[name]} onChange={e => set(name, e.target.value)} className={errors[name] ? 'error' : ''} placeholder={`Enter ${label}`} />
      )}
      {errors[name] && <span className="field-error">⚠ {errors[name]}</span>}
      {hint && <span className="field-hint">{hint}</span>}
    </div>
  );

  return (
    <div>
      <div className="page-title-area">
        <div>
          <div className="page-title">New SA Request</div>
          <div className="page-subtitle">Site Acquisition · Create new request</div>
        </div>
        <button className="btn btn-gray" onClick={() => navigate('/requests')}>← Back to Requests</button>
      </div>

      {/* Step wizard */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-body" style={{ paddingBottom: 8 }}>
          <StepWizard steps={STEPS} currentStep={step} />
        </div>
      </div>

      {/* Step forms */}
      <div className="card">
        {/* Step 1 – Site Identification */}
        {step === 1 && (
          <>
            <div className="card-header">
              <div className="card-title">📍 Step 1 – Site Identification</div>
            </div>
            <div className="card-body">
              <div className="section-heading">Basic Site Information</div>
              <div className="form-grid">
                <F name="siteId" label="Site ID" required hint="e.g. SITE-MH-001" />
                <F name="siteName" label="Site Name" required />
                <F name="requestType" label="Request Type" required options={['New Site', 'Renewal', 'Modification', 'Surrender']} />
                <F name="priority" label="Priority" required options={['High', 'Medium', 'Low']} />
                <F name="circle" label="Circle / State Circle" required options={['Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'Telangana', 'Gujarat', 'Punjab', 'Rajasthan', 'Uttar Pradesh']} />
                <F name="region" label="Region" />
                <F name="areaType" label="Area Type" required options={['Urban', 'Semi Urban', 'Rural', 'Highway']} />
                <F name="towerType" label="Tower Type" options={['GBT', 'RTT', 'Pole', 'IBS', 'Street Furniture']} />
                <F name="latitude" label="Latitude" hint="decimal degrees" />
                <F name="longitude" label="Longitude" hint="decimal degrees" />
              </div>
            </div>
          </>
        )}

        {/* Step 2 – Property Details */}
        {step === 2 && (
          <>
            <div className="card-header">
              <div className="card-title">🏗️ Step 2 – Property Details</div>
            </div>
            <div className="card-body">
              <div className="section-heading">Location & Address</div>
              <div className="form-grid" style={{ marginBottom: 20 }}>
                <F name="state" label="State" required options={['Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'Telangana', 'Gujarat']} />
                <F name="district" label="District" />
                <F name="taluka" label="Taluka" />
                <F name="village" label="Village / Area" />
                <F name="surveyNo" label="Survey / Khasra No." />
                <F name="plotNo" label="Plot No." />
                <F name="zone" label="Zone" options={['Residential', 'Commercial', 'Industrial', 'Agricultural', 'Mixed']} />
              </div>

              <div className="section-heading">Area & Property Type</div>
              <div className="form-grid">
                <F name="totalArea" label="Total Area" required type="number" />
                <F name="areaUnit" label="Area Unit" options={['Sq.Ft', 'Sq.Mt', 'Acres', 'Guntha']} />
                <F name="builtUpArea" label="Built-up Area" type="number" />
                <F name="propertyType" label="Property Type" required options={['Rooftop', 'Ground', 'Terrace', 'Pole Base', 'IBS Room', 'Water Tank Top']} />
                <F name="ownershipType" label="Ownership Type" options={['Private', 'Government', 'Trust', 'Co-operative Society']} />
                <F name="towerHeight" label="Tower Height" hint="e.g. 30m" />
                <F name="feasibilityStatus" label="Feasibility Status" options={['Feasible', 'Conditionally Feasible', 'Not Feasible', 'Under Study']} />
              </div>
            </div>
          </>
        )}

        {/* Step 3 – Landlord Info */}
        {step === 3 && (
          <>
            <div className="card-header">
              <div className="card-title">👤 Step 3 – Landlord / Land Owner Information</div>
            </div>
            <div className="card-body">
              <div className="section-heading">Owner / Contact Details</div>
              <div className="form-grid">
                <F name="landOwner" label="Land Owner / Landlord Name" required />
                <F name="landlordContact" label="Contact No." required type="tel" />
                <F name="landlordEmail" label="Email Address" type="email" />
                <F name="panNo" label="PAN No." />
              </div>

              <div className="section-heading" style={{ marginTop: 20 }}>Lease rent Expectation (Optional)</div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Expected Rent (₹)</label>
                  <input type="number" value={values.expectedRent || ''} onChange={e => set('expectedRent', e.target.value)} placeholder="e.g. 50000" />
                </div>
                <div className="form-group">
                  <label>Payment Frequency</label>
                  <select value={values.rentFrequency || ''} onChange={e => set('rentFrequency', e.target.value)}>
                    <option value="">Select Frequency</option>
                    {['Monthly', 'Quarterly', 'Half Yearly', 'Annually'].map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <div className="form-group full-width">
                  <label>Additional Remarks</label>
                  <textarea value={values.landlordRemarks || ''} onChange={e => set('landlordRemarks', e.target.value)} placeholder="Any additional notes about landlord negotiations..." />
                </div>
              </div>
            </div>
          </>
        )}

        {/* Step 4 – Review & Submit */}
        {step === 4 && (
          <>
            <div className="card-header">
              <div className="card-title">✅ Step 4 – Review & Submit</div>
            </div>
            <div className="card-body">
              <div className="section-heading">Assignment & Final Details</div>
              <div className="form-grid" style={{ marginBottom: 24 }}>
                <F name="assignedTo" label="Assign To" required />
                <F name="dueDate" label="Due Date" required type="date" />
                <div className="form-group full-width">
                  <label>Remarks</label>
                  <textarea value={values.remarks} onChange={e => set('remarks', e.target.value)} placeholder="Any instructions or notes..." />
                </div>
              </div>

              {/* Review Summary */}
              <div style={{ background: '#f8fafc', borderRadius: 10, padding: 20, border: '1px solid #e2e8f0' }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 14, color: '#1e293b' }}>📋 Review Summary</div>
                <div className="detail-grid">
                  {[
                    { label: 'Site ID', value: values.siteId },
                    { label: 'Site Name', value: values.siteName },
                    { label: 'Request Type', value: values.requestType },
                    { label: 'Priority', value: values.priority },
                    { label: 'Circle', value: values.circle },
                    { label: 'Area Type', value: values.areaType },
                    { label: 'State', value: values.state },
                    { label: 'Property Type', value: values.propertyType },
                    { label: 'Land Owner', value: values.landOwner },
                    { label: 'Contact', value: values.landlordContact },
                    { label: 'Assigned To', value: values.assignedTo },
                    { label: 'Due Date', value: values.dueDate },
                  ].map(item => (
                    <div key={item.label} className="detail-item">
                      <span className="detail-label">{item.label}</span>
                      <span className="detail-value">{item.value || <em style={{ color: '#94a3b8' }}>Not provided</em>}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Navigation buttons */}
        <div style={{ padding: '16px 22px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            {step > 1 && <button className="btn btn-gray" onClick={prev}>← Previous</button>}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-gray" onClick={() => navigate('/requests')}>Cancel</button>
            {step < 4
              ? <button className="btn btn-primary" onClick={next}>Next Step →</button>
              : <button className="btn btn-success" onClick={submit} disabled={submitting}>
                {submitting ? '⏳ Submitting...' : '✅ Submit Request'}
              </button>
            }
          </div>
        </div>
      </div>
    </div>
  );
}
