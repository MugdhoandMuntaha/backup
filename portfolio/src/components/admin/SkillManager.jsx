import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { FaPlus, FaEdit, FaTrash, FaSave, FaTimes } from 'react-icons/fa';
import { supabase } from '../../supabaseClient';

export default function SkillManager() {
  const { portfolioData, refreshData } = useOutletContext();
  const [skills, setSkills] = useState([]);
  const [editingCat, setEditingCat] = useState(null);
  const [catForm, setCatForm] = useState({ category: '', items: [] });
  const [newSkill, setNewSkill] = useState({ name: '', level: 50 });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (portfolioData?.skills) {
      setSkills(portfolioData.skills);
    }
  }, [portfolioData?.skills]);

  const handleEditCategory = (cat) => {
    setCatForm({ ...cat, items: [...cat.items] });
    setEditingCat(cat.id);
  };

  const handleNewCategory = () => {
    setCatForm({ category: '', items: [] });
    setEditingCat('new');
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm("Delete this entire skill category?")) return;
    
    const { error } = await supabase.from('skills').delete().eq('id', id);
    if (error) alert("Error deleting: " + error.message);
    else refreshData();
  };

  const handleSaveCategory = async () => {
    setSaving(true);
    let error;

    if (editingCat === 'new') {
      const { error: err } = await supabase.from('skills').insert({
        category: catForm.category,
        items: catForm.items,
        order_index: skills.length
      });
      error = err;
    } else {
      const { error: err } = await supabase.from('skills').update({
        category: catForm.category,
        items: catForm.items
      }).eq('id', editingCat);
      error = err;
    }

    setSaving(false);
    if (error) {
      alert("Error saving: " + error.message);
    } else {
      refreshData();
      setEditingCat(null);
      setCatForm({ category: '', items: [] });
    }
  };

  const addSkillToCategory = () => {
    if (!newSkill.name) return;
    setCatForm(prev => ({
      ...prev,
      items: [...prev.items, { ...newSkill }]
    }));
    setNewSkill({ name: '', level: 50 });
  };

  const removeSkillFromCategory = (index) => {
    setCatForm(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const updateSkillInCategory = (index, field, value) => {
    setCatForm(prev => ({
      ...prev,
      items: prev.items.map((item, i) => i === index ? { ...item, [field]: value } : item)
    }));
  };

  return (
    <div>
      <div className="admin-page-header">
        <h1>Skills</h1>
        <p>Manage your skill categories and proficiency levels</p>
      </div>

      {editingCat !== null && (
        <div className="admin-card">
          <h3>{editingCat === 'new' ? 'New Skill Category' : 'Edit Category'}</h3>
          <div className="form-group">
            <label>Category Name</label>
            <input className="form-input" value={catForm.category} onChange={e => setCatForm(prev => ({ ...prev, category: e.target.value }))} placeholder="e.g. Frontend, Backend" />
          </div>

          <h4 style={{ marginTop: 20, marginBottom: 12, fontSize: '0.95rem' }}>Skills in this category:</h4>

          <div className="admin-items-list" style={{ marginBottom: 16 }}>
            {catForm.items.map((skill, index) => (
              <div key={index} className="admin-item">
                <div className="admin-item-info" style={{ flex: 1 }}>
                  <input className="form-input" value={skill.name} onChange={e => updateSkillInCategory(index, 'name', e.target.value)} style={{ marginBottom: 8, background: 'transparent' }} />
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <input type="range" min="0" max="100" value={skill.level} onChange={e => updateSkillInCategory(index, 'level', parseInt(e.target.value))} style={{ flex: 1, accentColor: 'var(--color-primary)' }} />
                    <span style={{ color: 'var(--color-primary)', fontWeight: 600, minWidth: 40, textAlign: 'right' }}>{skill.level}%</span>
                  </div>
                </div>
                <button className="admin-item-btn delete" onClick={() => removeSkillFromCategory(index)}><FaTrash /></button>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
            <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
              <label>Skill Name</label>
              <input className="form-input" value={newSkill.name} onChange={e => setNewSkill(prev => ({ ...prev, name: e.target.value }))} placeholder="e.g. React" onKeyDown={e => e.key === 'Enter' && addSkillToCategory()} />
            </div>
            <div className="form-group" style={{ width: 100, marginBottom: 0 }}>
              <label>Level %</label>
              <input className="form-input" type="number" min="0" max="100" value={newSkill.level} onChange={e => setNewSkill(prev => ({ ...prev, level: parseInt(e.target.value) || 0 }))} />
            </div>
            <button className="btn btn-outline" onClick={addSkillToCategory} style={{ padding: '12px 16px', marginBottom: 0 }}><FaPlus /></button>
          </div>

          <div className="admin-form-actions">
            <button className="btn btn-primary" onClick={handleSaveCategory} disabled={saving}>
                <FaSave /> {saving ? 'Saving...' : 'Save Category'}
            </button>
            <button className="btn btn-outline" onClick={() => { setEditingCat(null); setCatForm({ category: '', items: [] }); }}><FaTimes /> Cancel</button>
          </div>
        </div>
      )}

      <div className="admin-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ margin: 0 }}>Skill Categories ({skills.length})</h3>
          <button className="btn btn-primary" onClick={handleNewCategory} style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            <FaPlus /> Add Category
          </button>
        </div>

        <div className="admin-items-list">
          {skills.map(cat => (
            <div key={cat.id} className="admin-item">
              <div className="admin-item-info">
                <h4>{cat.category}</h4>
                <p>{cat.items.length} skills</p>
              </div>
              <div className="admin-item-actions">
                <button className="admin-item-btn" onClick={() => handleEditCategory(cat)}><FaEdit /></button>
                <button className="admin-item-btn delete" onClick={() => handleDeleteCategory(cat.id)}><FaTrash /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
