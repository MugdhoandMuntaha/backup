import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App.jsx';
import AdminLogin from './components/admin/AdminLogin.jsx';
import AdminLayout from './components/admin/AdminLayout.jsx';
import ProfileManager from './components/admin/ProfileManager.jsx';
import ProjectManager from './components/admin/ProjectManager.jsx';
import SkillManager from './components/admin/SkillManager.jsx';
import SocialManager from './components/admin/SocialManager.jsx';
import ContactManager from './components/admin/ContactManager.jsx';
import { useSupabaseData } from './hooks/useSupabaseData.js';

import './styles/index.css';
import './styles/sections.css';
import './styles/admin.css';

function Root() {
  const { data, loading, updateSection, refreshData } = useSupabaseData();

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Portfolio */}
        <Route path="/" element={<App />} />

        {/* Admin Panel */}
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout portfolioData={data} updateSection={updateSection} refreshData={refreshData} />}>
          <Route path="profile" element={<ProfileManager />} />
          <Route path="projects" element={<ProjectManager />} />
          <Route path="skills" element={<SkillManager />} />
          <Route path="social" element={<SocialManager />} />
          <Route path="contact" element={<ContactManager />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);
