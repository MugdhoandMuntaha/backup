import { useSupabaseData } from './hooks/useSupabaseData';
import Navbar from './components/ui/Navbar';
import Loader from './components/ui/Loader';
import Hero from './components/sections/Hero';
import About from './components/sections/About';
import Skills from './components/sections/Skills';
import Projects from './components/sections/Projects';
import SocialLinks from './components/sections/SocialLinks';
import Contact from './components/sections/Contact';
import Footer from './components/sections/Footer';

function App() {
  const { data, loading } = useSupabaseData();

  if (loading) return <Loader />;


  return (
    <>
      <Loader />
      <Navbar />
      <main>
        <Hero data={data} />
        <div className="section-divider" />
        <SocialLinks data={data.socialLinks} />
        <div className="section-divider" />
        <About data={data.profile} />
        <div className="section-divider" />
        <Skills data={data.skills} />
        <div className="section-divider" />
        <Projects data={data.projects} />
        <div className="section-divider" />
        <Contact data={data.contact} />
      </main>
      <Footer data={data} />
    </>
  );
}

export default App;
