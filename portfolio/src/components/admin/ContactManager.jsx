import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { FaSave, FaEnvelope } from 'react-icons/fa';
import { supabase } from '../../supabaseClient';

export default function ContactManager() {
  const { portfolioData, updateSection } = useOutletContext();
  const [form, setForm] = useState({
    id: null,
    email: '',
    phone: '',
    location: '',
    availability: ''
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (portfolioData?.contact) {
      setForm(portfolioData.contact);
    }
  }, [portfolioData?.contact]);

  const handleSave = async () => {
    setSaving(true);
    let error;
    
    if (form.id) {
        const { error: updateErr } = await supabase.from('contact').update({
            email: form.email,
            phone: form.phone,
            location: form.location,
            availability: form.availability
        }).eq('id', form.id);
        error = updateErr;
    } else {
        const { data, error: insertErr } = await supabase.from('contact').insert({
            email: form.email,
            phone: form.phone,
            location: form.location,
            availability: form.availability
        }).select().single();
        error = insertErr;
        if (data) setForm(data);
    }

    setSaving(false);
    if (error) {
        alert("Error saving contact info: " + error.message);
    } else {
        updateSection('contact', form);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <h1>Contact Info</h1>
        <p>Manage your contact details shown on the portfolio</p>
      </div>

      <div className="admin-card">
        <h3><FaEnvelope style={{ marginRight: 8 }} /> Contact Details</h3>
        <div className="admin-form-grid">
          <div className="form-group">
            <label>Email Address</label>
            <input className="form-input" type="email" value={form.email || ''} onChange={e => setForm(prev => ({ ...prev, email: e.target.value }))} placeholder="your@email.com" />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input className="form-input" value={form.phone || ''} onChange={e => setForm(prev => ({ ...prev, phone: e.target.value }))} placeholder="+1 234 567 890" />
          </div>
          <div className="form-group">
            <label>Location</label>
            <input className="form-input" value={form.location || ''} onChange={e => setForm(prev => ({ ...prev, location: e.target.value }))} placeholder="City, Country" />
          </div>
          <div className="form-group">
            <label>Availability Status</label>
            <input className="form-input" value={form.availability || ''} onChange={e => setForm(prev => ({ ...prev, availability: e.target.value }))} placeholder="Open to opportunities" />
          </div>
        </div>
      </div>

      <div className="admin-form-actions">
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
          <FaSave /> {saving ? 'Saving...' : saved ? 'Saved ✓' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
