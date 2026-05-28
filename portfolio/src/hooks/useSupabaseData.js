import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { defaultData } from '../data/defaultData'; // fallback data

export function useSupabaseData() {
  const [data, setData] = useState({
    profile: null,
    projects: [],
    skills: [],
    socialLinks: [],
    contact: null
  });
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    
    try {
      const [profileRes, projectsRes, skillsRes, socialRes, contactRes] = await Promise.all([
        supabase.from('profile').select('*').limit(1).maybeSingle(),
        supabase.from('projects').select('*').order('created_at', { ascending: false }),
        supabase.from('skills').select('*').order('order_index', { ascending: true }),
        supabase.from('social_links').select('*').order('order_index', { ascending: true }),
        supabase.from('contact').select('*').limit(1).maybeSingle()
      ]);

      // If database is completely empty (tables not created or no rows), use default data
      // We check if all requests failed or returned null
      if (!profileRes.data && !projectsRes.data?.length && !skillsRes.data?.length) {
          console.warn("No data found in Supabase. Falling back to default data. Make sure you ran the SQL setup script.");
          setData(defaultData);
      } else {
          setData({
            profile: profileRes.data || defaultData.profile,
            projects: projectsRes.data || [],
            skills: skillsRes.data || [],
            socialLinks: socialRes.data || [],
            contact: contactRes.data || defaultData.contact
          });
      }
    } catch (error) {
      console.error("Error fetching data from Supabase:", error);
      setData(defaultData); // fallback on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateSection = (section, value) => {
    setData(prev => ({ ...prev, [section]: value }));
  };

  return { data, loading, updateSection, refreshData: fetchData };
}
