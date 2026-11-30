import type { Profile, Project, Section } from "./types";

export const fallbackProfile: Profile = {
  id: 1,
  name: "Pratham Sarawad",
  tagline: "I turn messy real problems into systems.",
  bio: "Computer Science Engineering student with hands-on experience in AI, software engineering, and technical leadership. Builds AI-powered products that solve real-world problems by combining engineering with user-centric product thinking.",
  roles: ["Product Management", "AI / ML"],
  profile_pic_url: null,
  resume_url: null,
  email: "prathamspr@gmail.com",
  linkedin_url: "https://linkedin.com/in/prathu-dev",
  github_url: "https://github.com/prathudev",
  accent_color: "#c9ff3d",
  hero_visual_mode: "portrait",
  monogram_color: "#c9ff3d",
  monogram_alt_color: "#6d75ff",
  section_colors: { hero: "#ff6542", lens: "#c9ff3d", work: "#c9ff3d", experience: "#ff6542", education: "#c9ff3d", recognition: "#6d75ff", capability: "#c9ff3d", contact: "#c9ff3d" }
};

export const fallbackSections: Section[] = [
  { id: "education", title: "Education", layout: "cards", position: 0, visible: true, content: { items: [
    { title: "Atria Institute of Technology", tag: "2024–2028 · CGPA 7.59", body: "B.E. Computer Science Engineering" },
    { title: "Aurobindo PU College", tag: "2022–2024 · 83.4%", body: "Higher Secondary" },
    { title: "BEL Vidyalaya CBSE", tag: "2018–2022 · 82.6%", body: "Secondary School" }
  ]}},
  { id: "experience", title: "Experience", layout: "stack", position: 1, visible: true, content: { items: [
    { title: "Lead — OSCode Atria Chapter", tag: "Sept 2025 – Present", body: "Organises technical workshops, hackathons and community initiatives for 200+ students; mentors in Git, GitHub and open source." },
    { title: "Intern — Atria Founders Office", tag: "Nov 2025 – Jun 2026", body: "Project Lead for Project Chittoor; coordinated 20+ member multidisciplinary teams on agriculture and education." },
    { title: "Guest Speaker — Garden City University", tag: "Jun 2026", body: "Delivered an AI Agents workshop for 3rd and 4th year engineering students with practical examples." },
    { title: "Product Speaker — HP × CodeMate AI", tag: "Aug 2026", body: "Presented CodeMate AI to enterprise stakeholders in Bengaluru and Hyderabad." }
  ]}},
  { id: "achievements", title: "Achievements", layout: "cards", position: 2, visible: true, content: { items: [
    { title: "SIH Internal Hackathon Winner", tag: "Sep 2026", body: "ISRO SIH26172 — Low Latency Voice Activator for Edge Devices; led the team from problem definition to pitch." },
    { title: "1st Place — IDT Project Expo", tag: "Nov 2025", body: "Best of 15 sections with a rural-development hardware model aligned to the SDGs." },
    { title: "National Finalist — CODE RED", tag: "Dec 2024", body: "Top 50 nationwide with a gamified carbon-reduction application." }
  ]}},
  { id: "skills", title: "Skills", layout: "tags", position: 3, visible: true, content: { tags: ["HTML", "Python", "Java", "C / C++", "CSS", "JavaScript", "React.js", "Next.js", "Node.js", "PostgreSQL", "MySQL", "OpenCV", "Machine Learning", "Natural Language Processing", "Generative AI", "Git", "Vercel", "VS Code", "Product Strategy", "Product Analytics"]}}
];

export const fallbackProjects: Project[] = [
  { id: "eduvillage", title: "Eduvillage Hub", description: "Centralised digital learning platform for rural students built during Project Chittoor: digital textbooks, AI-powered learning content and assessments.", tech_stack: ["React.js", "Next.js", "Node.js", "PostgreSQL"], image_url: null, link_url: null, repo_url: null, problem: "Rural students lacked structured learning resources.", approach: "Replace scattered material with one centralised platform.", shipped: "Digital textbooks, AI-powered content and assessments.", proof: "Born inside Project Chittoor.", position: 0, visible: true },
  { id: "comment-ai", title: "AI Comment Analyzer", description: "NLP summarisation, sentiment analysis and emotion detection turning unstructured feedback into insight.", tech_stack: ["Python", "NLP", "Generative AI"], image_url: null, link_url: null, repo_url: null, problem: "Large feedback sets are slow to interpret.", approach: "Extract summaries, sentiment and emotion signals.", shipped: "An analysis workflow built at the Smart India Hackathon.", proof: "Practical decision-support output.", position: 1, visible: true },
  { id: "disease-ai", title: "AI Disease Detection", description: "Tomato disease detection model trained on 60,000+ images with 98% accuracy across 8 disease categories.", tech_stack: ["Python", "TensorFlow", "OpenCV", "Computer Vision"], image_url: null, link_url: null, repo_url: null, problem: "Plant disease identification is difficult without timely expertise.", approach: "Train a computer-vision classifier on a large labelled dataset.", shipped: "Eight-category tomato disease classifier.", proof: "60,000+ images · 98% controlled-dataset accuracy.", position: 2, visible: true },
  { id: "team-os", title: "Project Management Software", description: "Centralised platform for student teams with task tracking, progress monitoring and document management.", tech_stack: ["React.js", "Node.js", "PostgreSQL"], image_url: null, link_url: null, repo_url: null, problem: "Student project teams lacked shared accountability.", approach: "Unify tasks, progress and files in one workspace.", shipped: "Task tracking, progress monitoring and document management.", proof: "Designed from observed team coordination gaps.", position: 3, visible: true }
];
