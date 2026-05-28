import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { FaPlus, FaEdit, FaTrash, FaSave, FaTimes } from 'react-icons/fa';
import { supabase } from '../../supabaseClient';

const emptyProject = {
  title: '',
  description: '',
  image_url: '',
  tech_stack: [],
  live_url: '',
  github_url: '',
  category: 'fullstack',
  featured: false
};

export default function ProjectManager() {
  const { portfolioData, refreshData } = useOutletContext();
  const [projects, setProjects] = useState([]);
  const [editing, setEditing] = useState(null); // null | 'new' | project id
  const [form, setForm] = useState({ ...emptyProject });
  const [techInput, setTechInput] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (portfolioData?.projects) {
      setProjects(portfolioData.projects);
    }
  }, [portfolioData?.projects]);

  const handleSave = async () => {
    setSaving(true);
    let error;

    if (editing === 'new') {
      const { error: insertErr } = await supabase.from('projects').insert(form);
      error = insertErr;
    } else {
      const { error: updateErr } = await supabase.from('projects').update(form).eq('id', form.id);
      error = updateErr;
    }

    setSaving(false);
    if (error) {
      alert("Error saving project: " + error.message);
    } else {
      refreshData();
      setEditing(null);
      setForm({ ...emptyProject });
      setTechInput('');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;
    
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) {
      alert("Error deleting project: " + error.message);
    } else {
      refreshData();
    }
  };

  const handleEdit = (project) => {
    setForm({ 
        ...project,
        image_url: project.imageUrl || project.image_url || '',
        tech_stack: project.techStack || project.tech_stack || [],
        live_url: project.liveUrl || project.live_url || '',
        github_url: project.githubUrl || project.github_url || ''
    });
    setTechInput((project.techStack || project.tech_stack || []).join(', '));
    setEditing(project.id);
  };

  const handleNew = () => {
    setForm({ ...emptyProject });
    setTechInput('');
    setEditing('new');
  };

  const handleCancel = () => {
    setEditing(null);
    setForm({ ...emptyProject });
    setTechInput('');
  };

  const handleFormChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div>
      <div className="admin-page-header">
        <h1>Projects</h1>
        <p>Manage your portfolio projects</p>
      </div>

      {editing !== null && (
        <div className="admin-card">
          <h3>{editing === 'new' ? 'Add New Project' : 'Edit Project'}</h3>
          <div className="admin-form-grid">
            <div className="form-group">
              <label>Title</label>
              <input className="form-input" value={form.title} onChange={e => handleFormChange('title', e.target.value)} placeholder="Project title" />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select className="form-input" value={form.category} onChange={e => handleFormChange('category', e.target.value)}>
                <option value="fullstack">Full Stack</option>
                <option value="frontend">Frontend</option>
                <option value="backend">Backend</option>
              </select>
            </div>
            <div className="form-group full-width">
              <label>Description</label>
              <textarea className="form-textarea" value={form.description} onChange={e => handleFormChange('description', e.target.value)} placeholder="Describe your project..." rows={3} />
            </div>
            <div className="form-group full-width">
              <label>Tech Stack (comma separated)</label>
              <input className="form-input" value={techInput} onChange={e => {
                setTechInput(e.target.value);
                handleFormChange('tech_stack', e.target.value.split(',').map(t => t.trim()).filter(Boolean));
              }} placeholder="React, Node.js, MongoDB" />
            </div>
            <div className="form-group">
              <label>Image URL</label>
              <input className="form-input" value={form.image_url} onChange={e => handleFormChange('image_url', e.target.value)} placeholder="https://..." />
            </div>
            <div className="form-group">
              <label>Live Demo URL</label>
              <input className="form-input" value={form.live_url} onChange={e => handleFormChange('live_url', e.target.value)} placeholder="https://..." />
            </div>
            <div className="form-group">
              <label>GitHub URL</label>
              <input className="form-input" value={form.github_url} onChange={e => handleFormChange('github_url', e.target.value)} placeholder="https://github.com/..." />
            </div>
            <div className="form-group">
              <label>Featured</label>
              <div className="toggle-wrapper" style={{ marginTop: 8 }}>
                <div className={`toggle ${form.featured ? 'active' : ''}`} onClick={() => handleFormChange('featured', !form.featured)}></div>
                <span className="toggle-label">{form.featured ? 'Yes' : 'No'}</span>
              </div>
            </div>
          </div>
          <div className="admin-form-actions">
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}><FaSave /> {saving ? 'Saving...' : 'Save'}</button>
            <button className="btn btn-outline" onClick={handleCancel}><FaTimes /> Cancel</button>
          </div>
        </div>
      )}

      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ margin: 0 }}>All Projects ({projects.length})</h3>
          <button className="btn btn-primary" onClick={handleNew} style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            <FaPlus /> Add Project
          </button>
        </div>

        <div className="admin-items-list">
          {projects.map(project => (
            <div key={project.id} className="admin-item">
              <div className="admin-item-info">
                <h4>{project.title}</h4>
                <p>{project.category} • {(project.techStack || project.tech_stack || []).join(', ')}</p>
              </div>
              <div className="admin-item-actions">
                <button className="admin-item-btn" onClick={() => handleEdit(project)} title="Edit"><FaEdit /></button>
                <button className="admin-item-btn delete" onClick={() => handleDelete(project.id)} title="Delete"><FaTrash /></button>
              </div>
            </div>
          ))}
          {projects.length === 0 && (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 32 }}>No projects yet. Add your first project!</p>
          )}
        </div>
      </div>
    </div>
  );
}
