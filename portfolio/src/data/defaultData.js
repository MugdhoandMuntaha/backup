export const defaultData = {
  profile: {
    name: "Junaid",
    title: "Full Stack Developer",
    tagline: "Building digital experiences that inspire",
    bio: "I'm a passionate full-stack developer with expertise in modern web technologies. I love creating beautiful, performant, and user-friendly applications that solve real-world problems. With a keen eye for design and a deep understanding of code, I bridge the gap between aesthetics and functionality.",
    avatarUrl: "",
    cvUrl: "",
    yearsExperience: 3,
    projectsCompleted: 15,
    happyClients: 10,
    roles: ["Full Stack Developer", "UI/UX Enthusiast", "Problem Solver", "Tech Explorer"]
  },
  projects: [
    {
      id: 1,
      title: "E-Commerce Platform",
      description: "A modern e-commerce platform with real-time inventory, payment processing, and an admin dashboard. Built with React, Node.js, and MongoDB.",
      imageUrl: "",
      techStack: ["React", "Node.js", "MongoDB", "Stripe", "Redux"],
      liveUrl: "https://example.com",
      githubUrl: "https://github.com",
      category: "fullstack",
      featured: true
    },
    {
      id: 2,
      title: "AI Chat Application",
      description: "An intelligent chat application powered by AI with real-time messaging, file sharing, and smart response suggestions.",
      imageUrl: "",
      techStack: ["Next.js", "OpenAI", "Socket.io", "PostgreSQL"],
      liveUrl: "https://example.com",
      githubUrl: "https://github.com",
      category: "fullstack",
      featured: true
    },
    {
      id: 3,
      title: "Portfolio Dashboard",
      description: "A dynamic portfolio dashboard with 3D visualizations, analytics tracking, and content management system.",
      imageUrl: "",
      techStack: ["React", "Three.js", "Firebase", "Chart.js"],
      liveUrl: "https://example.com",
      githubUrl: "https://github.com",
      category: "frontend",
      featured: true
    },
    {
      id: 4,
      title: "Task Management API",
      description: "RESTful API for task management with authentication, role-based access control, and real-time notifications.",
      imageUrl: "",
      techStack: ["Express.js", "JWT", "PostgreSQL", "Redis"],
      liveUrl: "",
      githubUrl: "https://github.com",
      category: "backend",
      featured: false
    },
    {
      id: 5,
      title: "Weather Analytics App",
      description: "Beautiful weather application with predictive analytics, interactive maps, and historical data visualization.",
      imageUrl: "",
      techStack: ["React", "D3.js", "OpenWeather API", "Mapbox"],
      liveUrl: "https://example.com",
      githubUrl: "https://github.com",
      category: "frontend",
      featured: false
    },
    {
      id: 6,
      title: "Social Media Platform",
      description: "Feature-rich social media platform with real-time feeds, stories, messaging, and content moderation.",
      imageUrl: "",
      techStack: ["Next.js", "GraphQL", "AWS", "MongoDB"],
      liveUrl: "https://example.com",
      githubUrl: "https://github.com",
      category: "fullstack",
      featured: true
    }
  ],
  skills: [
    {
      id: 1,
      category: "Frontend",
      items: [
        { name: "React / Next.js", level: 90 },
        { name: "JavaScript / TypeScript", level: 85 },
        { name: "HTML5 / CSS3", level: 95 },
        { name: "Three.js / WebGL", level: 70 },
        { name: "Framer Motion", level: 75 }
      ]
    },
    {
      id: 2,
      category: "Backend",
      items: [
        { name: "Node.js / Express", level: 85 },
        { name: "Python / Django", level: 75 },
        { name: "PostgreSQL / MongoDB", level: 80 },
        { name: "GraphQL / REST APIs", level: 80 },
        { name: "Redis / Caching", level: 65 }
      ]
    },
    {
      id: 3,
      category: "DevOps & Tools",
      items: [
        { name: "Git / GitHub", level: 90 },
        { name: "Docker / Kubernetes", level: 70 },
        { name: "AWS / Vercel", level: 75 },
        { name: "CI/CD Pipelines", level: 70 },
        { name: "Linux / Shell", level: 80 }
      ]
    },
    {
      id: 4,
      category: "Design & Other",
      items: [
        { name: "Figma / Adobe XD", level: 70 },
        { name: "UI/UX Design", level: 75 },
        { name: "Responsive Design", level: 90 },
        { name: "Performance Optimization", level: 80 },
        { name: "Agile / Scrum", level: 85 }
      ]
    }
  ],
  socialLinks: [
    { id: 1, platform: "GitHub", url: "https://github.com", icon: "FaGithub", color: "#333" },
    { id: 2, platform: "LinkedIn", url: "https://linkedin.com", icon: "FaLinkedin", color: "#0077B5" },
    { id: 3, platform: "Twitter", url: "https://twitter.com", icon: "FaTwitter", color: "#1DA1F2" },
    { id: 4, platform: "Instagram", url: "https://instagram.com", icon: "FaInstagram", color: "#E4405F" },
    { id: 5, platform: "YouTube", url: "https://youtube.com", icon: "FaYoutube", color: "#FF0000" },
    { id: 6, platform: "Dev.to", url: "https://dev.to", icon: "FaDev", color: "#0A0A0A" }
  ],
  contact: {
    email: "junaid@example.com",
    phone: "+1 234 567 890",
    location: "Your City, Country",
    availability: "Open to opportunities"
  }
};
