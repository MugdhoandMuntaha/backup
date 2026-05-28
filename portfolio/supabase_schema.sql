-- RUN THIS ENTIRE SCRIPT IN THE SUPABASE SQL EDITOR

-- 1. Create Profile Table (Single row table)
CREATE TABLE IF NOT EXISTS public.profile (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    title TEXT,
    tagline TEXT,
    bio TEXT,
    avatar_url TEXT,
    cv_url TEXT,
    years_experience INTEGER DEFAULT 0,
    projects_completed INTEGER DEFAULT 0,
    happy_clients INTEGER DEFAULT 0,
    roles JSONB DEFAULT '[]'::jsonb
);

-- Insert a default row if empty
INSERT INTO public.profile (name, title, tagline)
SELECT 'Junaid', 'Full Stack Developer', 'Building digital experiences'
WHERE NOT EXISTS (SELECT 1 FROM public.profile);

-- 2. Create Projects Table
CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    tech_stack JSONB DEFAULT '[]'::jsonb,
    live_url TEXT,
    github_url TEXT,
    category TEXT DEFAULT 'fullstack',
    featured BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create Skills Table
CREATE TABLE IF NOT EXISTS public.skills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category TEXT NOT NULL,
    items JSONB DEFAULT '[]'::jsonb,
    order_index INTEGER DEFAULT 0
);

-- 4. Create Social Links Table
CREATE TABLE IF NOT EXISTS public.social_links (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    platform TEXT NOT NULL,
    url TEXT NOT NULL,
    icon TEXT DEFAULT 'FaGlobe',
    color TEXT DEFAULT '#ffffff',
    order_index INTEGER DEFAULT 0
);

-- 5. Create Contact Table (Single row table)
CREATE TABLE IF NOT EXISTS public.contact (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT,
    phone TEXT,
    location TEXT,
    availability TEXT
);

-- Insert a default row if empty
INSERT INTO public.contact (email, location, availability)
SELECT 'hello@example.com', 'Planet Earth', 'Available'
WHERE NOT EXISTS (SELECT 1 FROM public.contact);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS)
-- This allows anyone to read the data, but only logged-in users to modify it.
-- =========================================================================

-- Enable RLS on all tables
ALTER TABLE public.profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact ENABLE ROW LEVEL SECURITY;

-- Create READ policies (allow everyone)
CREATE POLICY "Allow public read access on profile" ON public.profile FOR SELECT USING (true);
CREATE POLICY "Allow public read access on projects" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Allow public read access on skills" ON public.skills FOR SELECT USING (true);
CREATE POLICY "Allow public read access on social_links" ON public.social_links FOR SELECT USING (true);
CREATE POLICY "Allow public read access on contact" ON public.contact FOR SELECT USING (true);

-- Create WRITE policies (allow only authenticated users)
CREATE POLICY "Allow auth full access on profile" ON public.profile FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow auth full access on projects" ON public.projects FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow auth full access on skills" ON public.skills FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow auth full access on social_links" ON public.social_links FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Allow auth full access on contact" ON public.contact FOR ALL USING (auth.role() = 'authenticated');
