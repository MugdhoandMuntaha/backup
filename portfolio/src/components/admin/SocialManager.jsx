import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { FaPlus, FaEdit, FaTrash, FaSave, FaTimes } from 'react-icons/fa';
import { supabase } from '../../supabaseClient';

const iconOptions = [
  'FaGithub', 'FaLinkedin', 'FaTwitter', 'FaInstagram', 'FaYoutube',
  'FaDev', 'FaFacebook', 'FaDiscord', 'FaMedium', 'FaStackOverflow',
  'FaTwitch', 'FaTiktok'
];

const emptySocial = {
  platform: '',
  url: '',
  icon: 'FaGithub',
  color: '#333333'
};

export default function SocialManager() {
  const { portfolioData, refreshData } = useOutletContext();
  const [links, setLinks] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ ...emptySocial });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (portfolioData?.socialLinks) {
      setLinks(portfolioData.socialLinks);
    }
  }, [portfolioData?.socialLinks]);

  const handleSave = async () => {
    setSaving(true);
    let error;

    if (editing === 'new') {
      const { error: err } = await supabase.from('social_links').insert({
        ...form,
        order_index: links.length
      });
      error = err;
    } else {
      const { error: err } = await supabase.from('social_links').update(form).eq('id', editing);
      error = err;
    }

    setSaving(false);
    if (error) {
      alert("Error saving link: " + error.message);
    } else {
      refreshData();
      setEditing(null);
      setForm({ ...emptySocial });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this link?")) return;
    const { error } = await supabase.from('social_links').delete().eq('id', id);
    if (error) alert("Error deleting link: " + error.message);
    else refreshData();
  };

  return (
    <div>
      <div className="admin-page-header">
        <h1>Social Links</h1>
        <p>Manage your social media and platform links</p>
      </div>

      {editing !== null && (
        <div className="admin-card">
          <h3>{editing === 'new' ? 'Add Social Link' : 'Edit Social Link'}</h3>
          <div className="admin-form-grid">
            <div className="form-group">
              <label>Platform Name</label>
              <input className="form-input" value={form.platform} onChange={e => setForm(prev => ({ ...prev, platform: e.target.value }))} placeholder="e.g. GitHub" />
            </div>
            <div className="form-group">
              <label>URL</label>
              <input className="form-input" value={form.url} onChange={e => setForm(prev => ({ ...prev, url: e.target.value }))} placeholder="https://..." />
            </div>
            <div className="form-group">
              <label>Icon</label>
              <select className="form-input" value={form.icon} onChange={e => setForm(prev => ({ ...prev, icon: e.target.value }))}>
                {iconOptions.map(icon => (
                  <option key={icon} value={icon}>{icon.replace('Fa', '')}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Brand Color</label>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <input type="color" value={form.color} onChange={e => setForm(prev => ({ ...prev, color: e.target.value }))} style={{ width: 50, height: 38, border: 'none', borderRadius: 8, cursor: 'pointer', background: 'transparent' }} />
                <input className="form-input" value={form.color} onChange={e => setForm(prev => ({ ...prev, color: e.target.value }))} placeholder="#333333" style={{ flex: 1 }} />
              </div>
            </div>
          </div>
          <div className="admin-form-actions">
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}><FaSave /> {saving ? 'Saving...' : 'Save'}</button>
            <button className="btn btn-outline" onClick={() => { setEditing(null); setForm({ ...emptySocial }); }}><FaTimes /> Cancel</button>
          </div>
        </div>
      )}

      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ margin: 0 }}>All Links ({links.length})</h3>
          <button className="btn btn-primary" onClick={() => { setForm({ ...emptySocial }); setEditing('new'); }} style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            <FaPlus /> Add Link
          </button>
        </div>

        <div className="admin-items-list">
          {links.map(link => (
            <div key={link.id} className="admin-item">
              <div style={{ width: 36, height: 36, borderRadius: 8, background: `${link.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: link.color, fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>
                {link.platform?.charAt(0)}
              </div>
              <div className="admin-item-info">
                <h4>{link.platform}</h4>
                <p>{link.url}</p>
              </div>
              <div className="admin-item-actions">
                <button className="admin-item-btn" onClick={() => { setForm({ ...link }); setEditing(link.id); }}><FaEdit /></button>
                <button className="admin-item-btn delete" onClick={() => handleDelete(link.id)}><FaTrash /></button>
              </div>
            </div>
          ))}
          {links.length === 0 && (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 32 }}>No social links. Add your first link!</p>
          )}
        </div>
      </div>
    </div>
  );
}
