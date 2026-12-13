// Single source of truth for the site's text content.
// Used by pages/index.js (the homepage) and scripts/build-agent-files.mjs, which writes the
// machine-readable versions for AI agents (llms.txt, index.md, resume.json, sitemap.xml) on every build.
// Keep this file free of images, icons and JSX so plain Node can import it.

import repositoryGraphStats from "../public/knowledge-graphs/pascal-maker-repos-stats.json" with { type: "json" };

export const siteUrl = "https://pascal-maker.github.io/";
export const email = "pascal-musa@hotmail.com";
export const linkedInUrl = "https://be.linkedin.com/in/pascal-musabyimana-573b66178";
// The one public resume address. Every link on the site uses it; /resume and /cv redirect to it.
export const resumeHref = "/resume.pdf";
// The file scripts/build-resume.py writes. The build copies it to resumeHref; the old name keeps working for old links.
export const resumeSourceFile = "/Pascal_Musabyimana_Resume_EN.pdf";
export const repoMapHref = "/knowledge-graphs/pascal-maker-repos.html";

export const profile = {
  name: "Pascal Musabyimana",
  alternateNames: ["pascal-maker", "Pascal Musa"],
  headline: "AI Engineer · Agents, automation & computer vision",
  jobTitle: "AI Engineer",
  employer: { name: "Bicobel NV", url: "https://www.bicobel.be/" },
  location: "Ghent, Belgium",
  pitch: "I build AI agents, dashboards and automation that people actually use.",
  summary:
    "AI engineer who turns business problems into working tools, from LLM agents and workflow automation to computer vision. Currently AI Engineer at Bicobel, where I split my time between orchestrating agents and walking the production floor.",
  availability: "Available for side projects alongside my role at Bicobel.",
  audience: "For SMEs and teams that want to try AI on a real problem.",
  about: [
    "I studied Creative Technology & AI at Howest and Public Administration at Ghent University. My strongest work is turning early ideas into concrete prototypes that can be shown, tested and improved, and then explaining them clearly to the people who use them.",
    "Outside of work I follow startups, macroeconomics and calisthenics, and I helped organize Off the Radar, one of the biggest invite-only AI events in Belgium.",
  ],
  contactNote: "Have an AI or computer-vision idea you want to test, or just want to say hi? Email is the fastest route.",
};

export const socialLinks = [
  { label: "LinkedIn", href: linkedInUrl },
  { label: "GitHub", href: "https://github.com/pascal-maker" },
  { label: "Hugging Face", href: "https://huggingface.co/pascal-maker" },
  { label: "X", href: "https://x.com/pascalmusa51964?s=11" },
  { label: "Goodreads", href: "https://www.goodreads.com/user/show/130555452-pascal-musabyimana" },
  { label: "Email", href: `mailto:${email}` },
];

export const organizations = [
  { name: "Bicobel", href: "https://www.bicobel.be/" },
  { name: "Het Veer", href: "https://www.het-veer.be/" },
  { name: "Off the Radar", href: "https://off-the-radar.com/" },
  { name: "Sweetspot", href: "https://sweetspotexperts.com/" },
  { name: "EasyPost", href: "https://www.easypost.eu/nl-BE" },
];

export const graphStats = repositoryGraphStats;

export const workItems = [
  {
    id: "karen",
    title: "EnergyAgent Karen",
    label: "AI agent · Live",
    description:
      "A Dutch voice and chat assistant that checks Belgian household energy contracts: upload a bill, compare verified tariffs and see estimated savings with sources.",
    href: "https://ask-karen.framer.website/",
    // The Framer site is built with JavaScript, so agents that only fetch HTML see an empty page.
    agentHref: "https://pascal-maker-belgian-energy-voice-assistant.hf.space/llms.txt",
    tags: ["Agents", "FastAPI", "Voice"],
    cta: "Try Karen live",
  },
  {
    id: "repo-map",
    title: "Repository map",
    label: "Built with Graphify",
    description: `My GitHub as one interactive graph: ${repositoryGraphStats.repos} repositories, ${repositoryGraphStats.files} files and ${repositoryGraphStats.libraries} shared libraries. Click anything to see how it connects.`,
    href: repoMapHref,
    tags: ["Graphify", "Knowledge graphs", "Canvas"],
  },
  {
    id: "triss",
    title: "Triss Facility website",
    label: "WordPress",
    description: "Updated the company website during my time at Het Veer, working in WordPress with Codex to speed up content and layout changes.",
    href: "https://trissfacility.klant.kastro.be/",
    tags: ["WordPress", "Codex"],
  },
  {
    id: "fc-berdi",
    title: "FC Berdi player & ball detection",
    label: "Computer vision",
    description:
      "Filmed an indoor-soccer match, labeled a custom dataset in Roboflow and trained YOLOv8 to detect players and the ball on frames and full video.",
    href: "https://universe.roboflow.com/pascalmaker/fcberdi",
    tags: ["YOLOv8", "Roboflow", "ClearML"],
  },
  {
    id: "brain-tumor",
    title: "Brain tumor detection: YOLOv8 vs SAM 2",
    label: "Medical imaging",
    description: "A proof of concept comparing object detection and segmentation on MRI scans, written up on Medium.",
    href: "https://medium.com/@pascalmusa/brain-tumor-detection-yolov8-vs-sam-2-7a19ad44efb4",
    tags: ["YOLOv8", "SAM 2", "Hugging Face"],
  },
];

export const services = [
  {
    id: "agents",
    title: "AI agents & automation",
    description: "Agents and workflow automation that take repetitive work off a team's plate, from internal tools to voice and chat assistants.",
    tools: ["Claude Code", "Codex", "MCP", "Python", "FastAPI"],
  },
  {
    id: "data",
    title: "Dashboards & data",
    description: "Dashboards, KPI reporting and data flows that turn ERP and production data into decisions people can act on.",
    tools: ["Python", "SQL", "ERP data", "KPI reporting"],
  },
  {
    id: "vision",
    title: "Computer vision prototypes",
    description: "Fast proofs of concept for detection and segmentation that show whether a vision idea holds up on real footage.",
    tools: ["YOLOv8", "SAM 2", "OpenCV", "Roboflow"],
  },
  {
    id: "websites",
    title: "Websites",
    description: "Focused sites and landing pages that explain what you do clearly and give people an easy way to get in touch.",
    tools: ["Next.js", "React", "WordPress"],
  },
];

export const workSteps = [
  { title: "Intro call", description: "20 minutes. You explain the problem and I tell you honestly whether AI is the right tool for it." },
  { title: "Clear scope", description: "We agree on one concrete deliverable, so you know exactly what you get before I start." },
  { title: "Prototype first", description: "You get something you can click through early, and we improve it based on real use." },
];

export const skillGroups = [
  { title: "AI & agents", items: ["Claude Code", "OpenAI Agents SDK", "PydanticAI", "MCP", "Langfuse", "Ollama"] },
  { title: "Computer vision", items: ["PyTorch", "YOLOv8", "SAM 2", "OpenCV"] },
  { title: "Build & ship", items: ["Python", "TypeScript", "SQL", "FastAPI", "Next.js", "Docker"] },
];

export const alsoUsed = ["LangChain", "AutoGen", "smolagents", "Agno", "Gemini", "llama.cpp", "MLX", "Gradio", "Streamlit", "PostgreSQL", "WordPress"];

export const experienceItems = [
  {
    id: "bicobel",
    period: "Oct 2026 – Present",
    start: "2026-10",
    role: "AI Engineer",
    organization: "Bicobel NV",
    url: "https://www.bicobel.be/",
    location: "Lokeren · Part-time, on-site",
    description:
      "Exploring the intersection of AI, data and our DBFACT ERP system. Building dashboards, automating business processes and creating internal tools, balancing orchestrating AI agents with walking the production floor to find where things can improve. Turns out, a little too much chocolate is just about right.",
  },
  {
    id: "het-veer",
    period: "Sep 2026 – Oct 2026",
    start: "2026-09",
    end: "2026-10",
    role: "AI Specialist",
    organization: "Het Veer",
    url: "https://www.het-veer.be/",
    location: "Landegem · Part-time, on-site",
    description:
      "Used AI across ERP systems, dashboards, surveys, KPI reporting, process automation and data analysis, helped colleagues adopt AI tools, and updated the company website with WordPress and Codex.",
  },
  {
    id: "off-the-radar",
    period: "Jun 2026",
    start: "2026-06",
    end: "2026-06",
    role: "Volunteer",
    organization: "Off the Radar",
    url: "https://off-the-radar.com/",
    location: "Brussels",
    description:
      "Helped organize an invitation-only AI gathering in Brussels end to end, with speakers from Anthropic, OpenAI, Mistral, Google DeepMind, AWS and ElevenLabs.",
  },
  {
    id: "sweetspot",
    period: "Nov 2025 – Mar 2026",
    start: "2025-11",
    end: "2026-03",
    role: "AI Solution Engineer",
    organization: "Sweetspot Experts",
    url: "https://sweetspotexperts.com/",
    location: "Deerlijk · Part-time, remote",
    description: "Built AI solutions and internal tools while experimenting with ontologies, semantic chunking and rapid prototyping.",
  },
  {
    id: "easypost",
    period: "Jun 2025",
    start: "2025-06",
    end: "2025-06",
    role: "AI Intern",
    organization: "EasyPost Belgium",
    url: "https://www.easypost.eu/nl-BE",
    location: "Ghent",
    description:
      "Built Postman Detective, a computer-vision system that flags irregularities on a logistics line. It is still used every month: the team has retrained it on newer data, expanded its reporting and now runs it across all customers in a single day, and it also supplies data for a new project.",
  },
  {
    id: "lovia",
    period: "2021 – 2024",
    start: "2021-09",
    end: "2024-06",
    role: "Founder",
    organization: "Lovia",
    location: "Ghent",
    description:
      "Founded and bootstrapped Lovia, an Android and iOS app for meeting students, covering UX, beta testing, GDPR and MVP validation. The app has since been taken off the stores, but the original Android build is still archived on APKPure.",
    href: "https://apkpure.com/lovia/com.lovialove",
    linkLabel: "See the archived Android build",
  },
];

export const education = [
  { institution: "Howest University of Applied Sciences", area: "Creative Technology & AI" },
  { institution: "Ghent University", area: "Public Administration", studyType: "BSc" },
];

export const siteTitle = "Pascal Musabyimana | AI Engineer";
export const siteDescription =
  "Pascal Musabyimana is an AI engineer building agents, dashboards, automation and computer-vision prototypes. Currently AI Engineer at Bicobel.";
