import { useState, useEffect, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import { FaSave, FaUser, FaUpload } from 'react-icons/fa';
import { supabase } from '../../supabaseClient';

export default function ProfileManager() {
  const { portfolioData, updateSection } = useOutletContext();
  const [form, setForm] = useState({
    id: null,
    name: '',
    title: '',
    tagline: '',
    bio: '',
    avatar_url: '',
    cv_url: '',
    years_experience: 0,
    projects_completed: 0,
    happy_clients: 0,
    roles: []
  });
  const [rolesInput, setRolesInput] = useState('');
  
  // File upload state
  const [avatarFile, setAvatarFile] = useState(null);
  const [cvFile, setCvFile] = useState(null);
  const avatarInputRef = useRef(null);
  const cvInputRef = useRef(null);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (portfolioData?.profile) {
      setForm({
        ...portfolioData.profile,
        avatar_url: portfolioData.profile.avatarUrl || portfolioData.profile.avatar_url || '',
        cv_url: portfolioData.profile.cvUrl || portfolioData.profile.cv_url || '',
        years_experience: portfolioData.profile.yearsExperience || portfolioData.profile.years_experience || 0,
        projects_completed: portfolioData.profile.projectsCompleted || portfolioData.profile.projects_completed || 0,
        happy_clients: portfolioData.profile.happyClients || portfolioData.profile.happy_clients || 0,
      });
      setRolesInput((portfolioData.profile.roles || []).join(', '));
    }
  }, [portfolioData?.profile]);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const uploadFile = async (file, pathPrefix) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2, 15)}.${fileExt}`;
    const filePath = `${pathPrefix}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('portfolio-images')
      .upload(filePath, file);

    if (uploadError) {
      throw uploadError;
    }

    const { data } = supabase.storage
      .from('portfolio-images')
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const handleSave = async () => {
    setSaving(true);
    const roles = rolesInput.split(',').map(r => r.trim()).filter(Boolean);
    let currentAvatarUrl = form.avatar_url;
    let currentCvUrl = form.cv_url;

    try {
      // Handle Image Uploads
      if (avatarFile) {
        currentAvatarUrl = await uploadFile(avatarFile, 'avatars');
      }
      if (cvFile) {
        currentCvUrl = await uploadFile(cvFile, 'cvs');
      }

      const dataToSave = { 
        ...form, 
        roles,
        avatar_url: currentAvatarUrl,
        cv_url: currentCvUrl
      };
      
      const localData = {
          ...dataToSave,
          avatarUrl: dataToSave.avatar_url,
          cvUrl: dataToSave.cv_url,
          yearsExperience: dataToSave.years_experience,
          projectsCompleted: dataToSave.projects_completed,
          happyClients: dataToSave.happy_clients,
      };

      let error;
      if (form.id) {
          const { error: updateErr } = await supabase.from('profile').update(dataToSave).eq('id', form.id);
          error = updateErr;
      } else {
          const { data, error: insertErr } = await supabase.from('profile').insert(dataToSave).select().single();
          error = insertErr;
          if (data) setForm(prev => ({...prev, id: data.id}));
      }

      if (error) throw error;

      // Reset file inputs on success
      setAvatarFile(null);
      setCvFile(null);
      if (avatarInputRef.current) avatarInputRef.current.value = '';
      if (cvInputRef.current) cvInputRef.current.value = '';

      updateSection('profile', localData);
      setForm(prev => ({ ...prev, avatar_url: currentAvatarUrl, cv_url: currentCvUrl }));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      
    } catch (err) {
      console.error("Error saving profile:", err);
      alert("Failed to save profile: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <h1>Profile Settings</h1>
        <p>Manage your personal information and bio</p>
      </div>

      <div className="admin-card">
        <h3><FaUser style={{ marginRight: 8 }} /> Basic Information</h3>
        <div className="admin-form-grid">
          <div className="form-group">
            <label>Full Name</label>
            <input className="form-input" value={form.name} onChange={e => handleChange('name', e.target.value)} placeholder="Your name" />
          </div>
          <div className="form-group">
            <label>Job Title</label>
            <input className="form-input" value={form.title} onChange={e => handleChange('title', e.target.value)} placeholder="e.g. Full Stack Developer" />
          </div>
          <div className="form-group full-width">
            <label>Tagline</label>
            <input className="form-input" value={form.tagline} onChange={e => handleChange('tagline', e.target.value)} placeholder="A short catchy tagline" />
          </div>
          <div className="form-group full-width">
            <label>Bio</label>
            <textarea className="form-textarea" value={form.bio} onChange={e => handleChange('bio', e.target.value)} placeholder="Tell the world about yourself..." rows={5} />
          </div>
          <div className="form-group full-width">
            <label>Roles (comma separated — used in typing animation)</label>
            <input className="form-input" value={rolesInput} onChange={e => setRolesInput(e.target.value)} placeholder="Full Stack Developer, UI Designer, Problem Solver" />
          </div>
        </div>
      </div>

      <div className="admin-card">
        <h3>Media & Links</h3>
        <div className="admin-form-grid">
          {/* Avatar Upload */}
          <div className="form-group">
            <label>Profile Picture (DP)</label>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              {(avatarFile || form.avatar_url) && (
                <div style={{ width: 40, height: 40, borderRadius: '50%', overflow: 'hidden', flexShrink: 0 }}>
                  <img 
                    src={avatarFile ? URL.createObjectURL(avatarFile) : form.avatar_url} 
                    alt="Preview" 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  />
                </div>
              )}
              <div style={{ flex: 1 }}>
                <input 
                  type="file" 
                  accept="image/*" 
                  ref={avatarInputRef}
                  style={{ display: 'none' }} 
                  onChange={(e) => setAvatarFile(e.target.files[0])} 
                />
                <button 
                  className="btn btn-outline" 
                  style={{ width: '100%', padding: '8px', fontSize: '0.9rem' }}
                  onClick={() => avatarInputRef.current?.click()}
                >
                  <FaUpload /> {avatarFile ? avatarFile.name : 'Upload New Image'}
                </button>
              </div>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '6px' }}>Or provide an external URL below:</p>
            <input className="form-input" value={form.avatar_url} onChange={e => handleChange('avatar_url', e.target.value)} placeholder="https://..." style={{ marginTop: '4px' }} />
          </div>

          {/* CV Upload */}
          <div className="form-group">
            <label>CV / Resume Document</label>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <div style={{ flex: 1 }}>
                <input 
                  type="file" 
                  accept=".pdf,.doc,.docx" 
                  ref={cvInputRef}
                  style={{ display: 'none' }} 
                  onChange={(e) => setCvFile(e.target.files[0])} 
                />
                <button 
                  className="btn btn-outline" 
                  style={{ width: '100%', padding: '8px', fontSize: '0.9rem' }}
                  onClick={() => cvInputRef.current?.click()}
                >
                  <FaUpload /> {cvFile ? cvFile.name : 'Upload New CV'}
                </button>
              </div>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '6px' }}>Or provide an external URL below:</p>
            <input className="form-input" value={form.cv_url} onChange={e => handleChange('cv_url', e.target.value)} placeholder="https://..." style={{ marginTop: '4px' }} />
          </div>
        </div>
      </div>

      <div className="admin-card">
        <h3>Stats</h3>
        <div className="admin-form-grid">
          <div className="form-group">
            <label>Years of Experience</label>
            <input className="form-input" type="number" value={form.years_experience} onChange={e => handleChange('years_experience', parseInt(e.target.value) || 0)} />
          </div>
          <div className="form-group">
            <label>Projects Completed</label>
            <input className="form-input" type="number" value={form.projects_completed} onChange={e => handleChange('projects_completed', parseInt(e.target.value) || 0)} />
          </div>
          <div className="form-group">
            <label>Happy Clients</label>
            <input className="form-input" type="number" value={form.happy_clients} onChange={e => handleChange('happy_clients', parseInt(e.target.value) || 0)} />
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
