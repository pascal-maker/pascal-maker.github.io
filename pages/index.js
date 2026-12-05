import Head from "next/head";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useForm, ValidationError } from "@formspree/react";
import { AiFillGithub, AiFillLinkedin } from "react-icons/ai";
import { BsFillMoonStarsFill, BsSunFill } from "react-icons/bs";
import { FaEnvelope, FaXTwitter } from "react-icons/fa6";
import {
  HiArrowUpRight,
  HiBars3,
  HiOutlineChartBar,
  HiOutlineCpuChip,
  HiOutlineEye,
  HiOutlineGlobeAlt,
  HiXMark,
} from "react-icons/hi2";
import { SiGoodreads, SiHuggingface } from "react-icons/si";

import portrait from "../public/pascal-portrait.jpg";
import easypostLogo from "../public/easypost-logo.svg";
import offTheRadarLogo from "../public/off-the-radar-logo.svg";
import portfolioVisionDemo from "../public/portfolio-vision-demo.jpeg";
import sweetspotLogo from "../public/sweetspot-logo.svg";
import hetVeerLogo from "../public/het-veer-logo.png";
import bicobelLogo from "../public/bicobel-logo.png";
import loviaIcon from "../public/lovia-icon.webp";
import brainTumorDetection from "../public/braintumordetection.jpg";
import repoMapPreview from "../public/repo-map.jpg";
import karenPreview from "../public/karen-preview.jpg";
import trissPreview from "../public/triss-preview.jpg";
import repositoryGraphStats from "../public/knowledge-graphs/pascal-maker-repos-stats.json";

const siteUrl = "https://pascal-maker.github.io/";
const email = "pascal-musa@hotmail.com";
const linkedInUrl = "https://be.linkedin.com/in/pascal-musabyimana-573b66178";
const resumeHref = "/Pascal_Musabyimana_Resume_EN.pdf";
const formspreeFormId = process.env.NEXT_PUBLIC_FORMSPREE_FORM_ID || "formspree-form-id-not-configured";

const navigationItems = [
  { label: "Work", href: "#work" },
  { label: "Services", href: "#services" },
  { label: "Experience", href: "#experience" },
  { label: "Stack", href: "#skills" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

const socialLinks = [
  { label: "LinkedIn", href: linkedInUrl, icon: AiFillLinkedin },
  { label: "GitHub", href: "https://github.com/pascal-maker", icon: AiFillGithub },
  { label: "Hugging Face", href: "https://huggingface.co/pascal-maker", icon: SiHuggingface },
  { label: "X", href: "https://x.com/pascalmusa51964?s=11", icon: FaXTwitter },
  { label: "Goodreads", href: "https://www.goodreads.com/user/show/130555452-pascal-musabyimana", icon: SiGoodreads },
  { label: "Email", href: `mailto:${email}`, icon: FaEnvelope },
];

const organizations = [
  { name: "Bicobel", image: bicobelLogo, href: "https://www.bicobel.be/", size: "h-12" },
  { name: "Het Veer", image: hetVeerLogo, href: "https://www.het-veer.be/", size: "h-10" },
  { name: "Off the Radar", href: "https://off-the-radar.com/" },
  { name: "Sweetspot", image: sweetspotLogo, href: "https://sweetspotexperts.com/", size: "h-11" },
  { name: "EasyPost", image: easypostLogo, href: "https://www.easypost.eu/nl-BE", size: "h-9" },
];

function OffTheRadarMark() {
  return (
    <span className="flex items-center gap-2.5">
      <Image src={offTheRadarLogo} alt="" className="h-9 w-9 rounded-md" />
      <span className="font-mono text-sm font-bold uppercase tracking-[0.2em] text-gray-900">Off the Radar</span>
    </span>
  );
}

const workItems = [
  {
    title: "EnergyAgent Karen",
    label: "AI agent · Live",
    description:
      "A Dutch voice and chat assistant that checks Belgian household energy contracts: upload a bill, compare verified tariffs and see estimated savings with sources.",
    href: "https://ask-karen.framer.website/",
    image: karenPreview,
    alt: "Karen's start screen: a greeting, today's wholesale electricity price and suggested questions",
    tags: ["Agents", "FastAPI", "Voice"],
    cta: "Try Karen live",
  },
  {
    title: "Repository map",
    label: "Built with Graphify",
    description: `My GitHub as one interactive graph: ${repositoryGraphStats.repos} repositories, ${repositoryGraphStats.files} files and ${repositoryGraphStats.libraries} shared libraries. Click anything to see how it connects.`,
    href: "/knowledge-graphs/pascal-maker-repos.html",
    image: repoMapPreview,
    alt: "Repository map: colored clusters of files per repository around shared libraries",
    tags: ["Graphify", "Knowledge graphs", "Canvas"],
  },
  {
    title: "Triss Facility website",
    label: "WordPress",
    description: "Updated the company website during my time at Het Veer, working in WordPress with Codex to speed up content and layout changes.",
    href: "https://trissfacility.klant.kastro.be/",
    image: trissPreview,
    alt: "Triss Facility homepage: housing, facilities and knowledge network within Groep Het Veer",
    tags: ["WordPress", "Codex"],
  },
  {
    title: "FC Berdi player & ball detection",
    label: "Computer vision",
    description:
      "Filmed an indoor-soccer match, labeled a custom dataset in Roboflow and trained YOLOv8 to detect players and the ball on frames and full video.",
    href: "https://universe.roboflow.com/pascalmaker/fcberdi",
    image: portfolioVisionDemo,
    video: "/fcberdi-detection.mp4",
    alt: "Player and ball detection on FC Berdi indoor soccer match footage",
    tags: ["YOLOv8", "Roboflow", "ClearML"],
  },
  {
    title: "Brain tumor detection: YOLOv8 vs SAM 2",
    label: "Medical imaging",
    description: "A proof of concept comparing object detection and segmentation on MRI scans, written up on Medium.",
    href: "https://medium.com/@pascalmusa/brain-tumor-detection-yolov8-vs-sam-2-7a19ad44efb4",
    image: brainTumorDetection,
    alt: "Brain tumor detection model output on MRI scans",
    tags: ["YOLOv8", "SAM 2", "Hugging Face"],
  },
];

const services = [
  {
    title: "AI agents & automation",
    description: "Agents and workflow automation that take repetitive work off a team's plate, from internal tools to voice and chat assistants.",
    tools: "Claude Code · Codex · MCP · Python · FastAPI",
    icon: HiOutlineCpuChip,
  },
  {
    title: "Dashboards & data",
    description: "Dashboards, KPI reporting and data flows that turn ERP and production data into decisions people can act on.",
    tools: "Python · SQL · ERP data · KPI reporting",
    icon: HiOutlineChartBar,
  },
  {
    title: "Computer vision prototypes",
    description: "Fast proofs of concept for detection and segmentation that show whether a vision idea holds up on real footage.",
    tools: "YOLOv8 · SAM 2 · OpenCV · Roboflow",
    icon: HiOutlineEye,
  },
  {
    title: "Websites",
    description: "Focused sites and landing pages that explain what you do clearly and give people an easy way to get in touch.",
    tools: "Next.js · React · WordPress",
    icon: HiOutlineGlobeAlt,
  },
];

const skillGroups = [
  {
    title: "AI & agents",
    items: ["Claude Code", "OpenAI Agents SDK", "PydanticAI", "MCP", "Langfuse", "Ollama"],
  },
  {
    title: "Computer vision",
    items: ["PyTorch", "YOLOv8", "SAM 2", "OpenCV"],
  },
  {
    title: "Build & ship",
    items: ["Python", "TypeScript", "SQL", "FastAPI", "Next.js", "Docker"],
  },
];

const alsoUsed = ["LangChain", "AutoGen", "smolagents", "Agno", "Gemini", "llama.cpp", "MLX", "Gradio", "Streamlit", "PostgreSQL", "WordPress"];

const workSteps = [
  { title: "Intro call", description: "20 minutes. You explain the problem and I tell you honestly whether AI is the right tool for it." },
  { title: "Clear scope", description: "We agree on one concrete deliverable, so you know exactly what you get before I start." },
  { title: "Prototype first", description: "You get something you can click through early, and we improve it based on real use." },
];

const experienceItems = [
  {
    period: "Oct 2026 – Present",
    role: "AI Engineer",
    organization: "Bicobel NV",
    logo: bicobelLogo,
    description:
      "Exploring the intersection of AI, data and our DBFACT ERP system. Building dashboards, automating business processes and creating internal tools, balancing orchestrating AI agents with walking the production floor to find where things can improve. Turns out, a little too much chocolate is just about right.",
  },
  {
    period: "Sep 2026 – Oct 2026",
    role: "AI Specialist",
    organization: "Het Veer",
    logo: hetVeerLogo,
    description:
      "Used AI across ERP systems, dashboards, surveys, KPI reporting, process automation and data analysis, helped colleagues adopt AI tools, and updated the company website with WordPress and Codex.",
  },
  {
    period: "Jun 2026",
    role: "Volunteer",
    organization: "Off the Radar",
    logo: offTheRadarLogo,
    logoFill: true,
    description:
      "Helped organize an invitation-only AI gathering in Brussels end to end, with speakers from Anthropic, OpenAI, Mistral, Google DeepMind, AWS and ElevenLabs.",
  },
  {
    period: "Nov 2025 – Mar 2026",
    role: "AI Solution Engineer",
    organization: "Sweetspot Experts",
    logo: sweetspotLogo,
    description: "Built AI solutions and internal tools while experimenting with ontologies, semantic chunking and rapid prototyping.",
  },
  {
    period: "Jun 2025",
    role: "AI Intern",
    organization: "EasyPost Belgium",
    logo: easypostLogo,
    description:
      "Built Postman Detective, a computer-vision system that flags irregularities on a logistics line. It is still used every month: the team has retrained it on newer data, expanded its reporting and now runs it across all customers in a single day, and it also supplies data for a new project.",
  },
  {
    period: "2021 – 2024",
    role: "Founder",
    organization: "Lovia",
    logo: loviaIcon,
    description:
      "Founded and bootstrapped Lovia, an Android and iOS app for meeting students, covering UX, beta testing, GDPR and MVP validation. The app has since been taken off the stores, but the original Android build is still archived on APKPure.",
    href: "https://apkpure.com/lovia/com.lovialove",
    linkLabel: "See the archived Android build",
  },
];

const siteTitle = "Pascal Musabyimana | AI Engineer";
const siteDescription =
  "Pascal Musabyimana is an AI engineer building agents, dashboards, automation and computer-vision prototypes. Currently AI Engineer at Bicobel.";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${siteUrl}#pascal-musabyimana`,
  name: "Pascal Musabyimana",
  alternateName: ["pascal-maker", "Pascal Musa"],
  givenName: "Pascal",
  familyName: "Musabyimana",
  description: siteDescription,
  jobTitle: "AI Engineer",
  worksFor: { "@type": "Organization", name: "Bicobel NV", url: "https://www.bicobel.be/" },
  url: siteUrl,
  image: `${siteUrl}pascal-portrait.jpg`,
  email: `mailto:${email}`,
  mainEntityOfPage: siteUrl,
  sameAs: socialLinks.filter((link) => link.label !== "Email").map((link) => link.href),
  knowsAbout: ["Artificial Intelligence", "AI Agents", "OpenAI Agents SDK", "PydanticAI", "Model Context Protocol", "Automation", "Computer Vision", "YOLOv8", "SAM 2", "FastAPI", "Next.js", "Dashboards"],
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Howest University of Applied Sciences",
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${siteUrl}#website`,
  name: "Pascal Musabyimana",
  url: siteUrl,
  description: siteDescription,
  publisher: { "@id": `${siteUrl}#pascal-musabyimana` },
};

const profilePageJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${siteUrl}#profile-page`,
  url: siteUrl,
  name: siteTitle,
  description: siteDescription,
  mainEntity: { "@id": `${siteUrl}#pascal-musabyimana` },
};

const structuredData = [personJsonLd, websiteJsonLd, profilePageJsonLd];

const container = "mx-auto w-full max-w-5xl px-5 sm:px-8";
const sectionTitle = "text-2xl font-semibold tracking-tight text-gray-950 dark:text-white sm:text-3xl";
const externalProps = (href) =>
  href.startsWith("mailto:") || href.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" };

function SocialIcons({ className = "" }) {
  return (
    <div className={`flex flex-wrap items-center gap-4 ${className}`}>
      {socialLinks.map(({ label, href, icon: Icon }) => (
        <a
          key={label}
          href={href}
          aria-label={label}
          {...externalProps(href)}
          className="text-gray-500 transition-colors hover:text-teal-700 dark:text-gray-400 dark:hover:text-teal-300"
        >
          <Icon />
        </a>
      ))}
    </div>
  );
}

function WorkCard({ item, className = "", wide = false }) {
  const media = item.video ? (
    <video
      controls
      playsInline
      preload="none"
      poster={item.image.src}
      aria-label={item.alt}
      className="h-full w-full object-cover"
    >
      <source src={item.video} type="video/mp4" />
    </video>
  ) : item.image ? (
    <Image src={item.image} fill style={{ objectFit: "cover" }} alt={item.alt} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
  ) : (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-teal-50 to-gray-50 dark:from-teal-950/60 dark:to-gray-900">
      <item.icon className="text-5xl text-teal-700 dark:text-teal-300" aria-hidden="true" />
    </div>
  );

  return (
    <article className={`group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-colors hover:border-teal-500 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-teal-400 ${className}`}>
      <div className={`relative aspect-[2/1] overflow-hidden bg-gray-100 dark:bg-gray-800 ${wide ? "sm:aspect-[3/1] lg:aspect-[2/1]" : ""}`}>{media}</div>
      <a href={item.href} {...externalProps(item.href)} className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-700 dark:text-teal-300">{item.label}</p>
        <h3 className="mt-2 flex items-start justify-between gap-3 text-lg font-semibold text-gray-950 dark:text-white">
          {item.title}
          <HiArrowUpRight className="mt-1 shrink-0 text-base text-gray-400 transition-colors group-hover:text-teal-700 dark:group-hover:text-teal-300" aria-hidden="true" />
        </h3>
        <p className="mt-2 flex-1 text-sm leading-6 text-gray-600 dark:text-gray-300">{item.description}</p>
        {item.cta && (
          <span className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-2 text-sm font-semibold text-white transition-colors group-hover:bg-teal-700">
            {item.cta} <HiArrowUpRight aria-hidden="true" />
          </span>
        )}
        <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">{item.tags.join(" · ")}</p>
      </a>
    </article>
  );
}

export default function Home() {
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === "undefined") {
      return false;
    }

    const savedTheme = window.localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    return savedTheme ? savedTheme === "dark" : prefersDark;
  });
  const [formState, handleFormSubmit] = useForm(formspreeFormId);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isContactFormConfigured = formspreeFormId !== "formspree-form-id-not-configured";

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  useEffect(() => {
    window.localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const closeMenu = () => setIsMenuOpen(false);
  const toggleDarkMode = () => setDarkMode((enabled) => !enabled);
  const ThemeIcon = darkMode ? BsSunFill : BsFillMoonStarsFill;

  return (
    <div className={darkMode ? "dark" : ""}>
      <Head>
        <title>{siteTitle}</title>
        <meta name="description" content={siteDescription} />
        <meta name="author" content="Pascal Musabyimana" />
        <meta
          name="keywords"
          content="Pascal Musabyimana, pascal-maker, AI engineer, AI agents, automation, dashboards, computer vision, YOLOv8, Bicobel"
        />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <meta name="googlebot" content="index, follow, max-image-preview:large" />
        <meta name="theme-color" content="#0f766e" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="canonical" href={siteUrl} />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="me" href="https://github.com/pascal-maker" />
        <link rel="me" href={linkedInUrl} />
        <link rel="me" href="https://huggingface.co/pascal-maker" />
        <link rel="me" href="https://x.com/pascalmusa51964?s=11" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={siteUrl} />
        <meta property="og:site_name" content="Pascal Musabyimana" />
        <meta property="og:title" content={siteTitle} />
        <meta property="og:description" content={siteDescription} />
        <meta property="og:image" content={`${siteUrl}og-image.jpg`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@pascalmusa51964" />
        <meta name="twitter:creator" content="@pascalmusa51964" />
        <meta name="twitter:title" content={siteTitle} />
        <meta name="twitter:description" content={siteDescription} />
        <meta name="twitter:image" content={`${siteUrl}og-image.jpg`} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      </Head>

      <div className="min-h-screen bg-white text-gray-950 transition-colors dark:bg-gray-950 dark:text-white">
        <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/80 backdrop-blur dark:border-gray-900 dark:bg-gray-950/80">
          <nav className={`${container} flex h-16 items-center justify-between`}>
            <a href="#top" className="font-semibold tracking-tight">
              Pascal Musabyimana
            </a>

            <div className="hidden items-center gap-7 text-sm font-medium text-gray-600 dark:text-gray-300 md:flex">
              {navigationItems.map((item) => (
                <a key={item.href} href={item.href} className="transition-colors hover:text-teal-700 dark:hover:text-teal-300">
                  {item.label}
                </a>
              ))}
              <a href={resumeHref} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-teal-700 dark:hover:text-teal-300">
                Resume
              </a>
              <button
                type="button"
                onClick={toggleDarkMode}
                aria-label="Toggle dark mode"
                className="text-lg transition-colors hover:text-teal-700 dark:hover:text-teal-300"
              >
                <ThemeIcon />
              </button>
            </div>

            <div className="flex items-center gap-2 md:hidden">
              <button
                type="button"
                onClick={toggleDarkMode}
                aria-label="Toggle dark mode"
                className="rounded-full p-2 text-lg text-gray-700 dark:text-gray-200"
              >
                <ThemeIcon />
              </button>
              <button
                type="button"
                onClick={() => setIsMenuOpen(true)}
                aria-label="Open menu"
                aria-expanded={isMenuOpen}
                className="rounded-full p-2 text-2xl text-gray-900 dark:text-white"
              >
                <HiBars3 />
              </button>
            </div>
          </nav>
        </header>

        {isMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <button type="button" aria-label="Close menu overlay" onClick={closeMenu} className="absolute inset-0 bg-gray-950/40 backdrop-blur-sm" />
            <div className="absolute right-4 top-4 w-[min(18rem,calc(100vw-2rem))] rounded-2xl bg-white p-4 shadow-2xl dark:bg-gray-900">
              <div className="mb-2 flex justify-end">
                <button type="button" onClick={closeMenu} aria-label="Close menu" className="p-1 text-2xl text-gray-900 dark:text-white">
                  <HiXMark />
                </button>
              </div>
              <div className="flex flex-col">
                {navigationItems.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={closeMenu}
                    className="rounded-lg px-3 py-3 text-base font-medium text-gray-900 hover:bg-gray-50 dark:text-white dark:hover:bg-gray-800"
                  >
                    {item.label}
                  </a>
                ))}
                <a
                  href={resumeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeMenu}
                  className="rounded-lg px-3 py-3 text-base font-medium text-gray-900 hover:bg-gray-50 dark:text-white dark:hover:bg-gray-800"
                >
                  Resume
                </a>
              </div>
            </div>
          </div>
        )}

        <main>
          <section id="top" className={`${container} grid items-center gap-10 py-16 sm:py-20 md:grid-cols-[minmax(0,1fr)_15rem] md:gap-16`}>
            <div>
              <p className="text-sm font-medium text-teal-700 dark:text-teal-300">AI Engineer · Agents, automation & computer vision</p>
              <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Pascal Musabyimana</h1>
              <p className="mt-5 max-w-xl text-lg leading-8 text-gray-600 dark:text-gray-300">
                I build AI agents, dashboards and automation that people actually use. Currently AI Engineer at{" "}
                <a href="https://www.bicobel.be/" target="_blank" rel="noopener noreferrer" className="font-medium text-gray-950 underline decoration-teal-500/50 underline-offset-4 hover:decoration-teal-500 dark:text-white">
                  Bicobel
                </a>
                , where I split my time between orchestrating agents and walking the production floor.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="#work" className="rounded-lg bg-gray-950 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 dark:bg-white dark:text-gray-950 dark:hover:bg-teal-200">
                  See my work
                </a>
                <a
                  href={resumeHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold transition-colors hover:border-teal-600 hover:text-teal-700 dark:border-gray-700 dark:hover:border-teal-400 dark:hover:text-teal-300"
                >
                  Resume
                </a>
                <SocialIcons className="ml-1 text-xl" />
              </div>
            </div>
            <div className="relative mx-auto aspect-[4/5] w-48 overflow-hidden rounded-2xl bg-gray-100 sm:w-56 md:w-full dark:bg-gray-800">
              <Image
                src={portrait}
                fill
                priority
                style={{ objectFit: "cover", objectPosition: "center top" }}
                alt="Portrait of Pascal Musabyimana"
                sizes="(max-width: 768px) 14rem, 15rem"
              />
            </div>
          </section>

          <section aria-label="Companies I worked with" className="border-y border-gray-100 py-8 dark:border-gray-900">
            <div className={container}>
              <p className="text-center text-xs font-medium uppercase tracking-[0.18em] text-gray-500 dark:text-gray-400">Worked with</p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-5 sm:gap-x-14">
                {organizations.map((organization) => (
                  <a
                    key={organization.name}
                    href={organization.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={organization.name}
                    title={organization.name}
                    className="flex h-14 items-center opacity-80 transition hover:opacity-100 dark:rounded-lg dark:bg-white dark:px-4 dark:opacity-100"
                  >
                    {organization.image ? (
                      <Image src={organization.image} alt={`${organization.name} logo`} className={`${organization.size} w-auto`} />
                    ) : (
                      <OffTheRadarMark />
                    )}
                  </a>
                ))}
              </div>
            </div>
          </section>

          <section id="work" className={`${container} scroll-mt-20 py-20`}>
            <h2 className={sectionTitle}>Selected work</h2>
            <p className="mt-3 max-w-2xl text-gray-600 dark:text-gray-300">Agents, tooling, websites and computer-vision prototypes, from live products to writeups.</p>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-6">
              {workItems.map((item, index) => {
                const spansTabletRow = index === workItems.length - 1 && workItems.length % 2 === 1;
                return (
                  <WorkCard
                    key={item.title}
                    item={item}
                    wide={spansTabletRow}
                    className={index < 3 ? "lg:col-span-2" : `lg:col-span-3 ${spansTabletRow ? "sm:col-span-2" : ""}`}
                  />
                );
              })}
            </div>
          </section>

          <section id="services" className="scroll-mt-20 bg-gray-50 py-20 dark:bg-gray-900/50">
            <div className={container}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <h2 className={sectionTitle}>Services</h2>
                <p className="max-w-md text-sm text-gray-500 dark:text-gray-400 sm:text-right">
                  For SMEs and teams that want to try AI on a real problem. Available for side projects alongside my role at Bicobel.
                </p>
              </div>
              <div className="mt-10 grid gap-px overflow-hidden rounded-xl border border-gray-200 bg-gray-200 dark:border-gray-800 dark:bg-gray-800 sm:grid-cols-2">
                {services.map((service) => (
                  <div key={service.title} className="bg-white p-6 dark:bg-gray-950">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-lg text-teal-700 dark:bg-teal-950 dark:text-teal-300">
                        <service.icon aria-hidden="true" />
                      </span>
                      <h3 className="font-semibold text-gray-950 dark:text-white">{service.title}</h3>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">{service.description}</p>
                    <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">{service.tools}</p>
                  </div>
                ))}
              </div>
              <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-12">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-700 dark:text-teal-300">How we&apos;d work together</h3>
                  <ol className="mt-5 grid gap-6 sm:grid-cols-3">
                    {workSteps.map((step, index) => (
                      <li key={step.title}>
                        <p className="flex items-center gap-2 font-semibold text-gray-950 dark:text-white">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-600 text-xs text-white">{index + 1}</span>
                          {step.title}
                        </p>
                        <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-300">{step.description}</p>
                      </li>
                    ))}
                  </ol>
                </div>
                <a
                  href={`mailto:${email}?subject=${encodeURIComponent("Intro call")}`}
                  className="inline-flex w-fit items-center gap-2 whitespace-nowrap rounded-lg bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
                >
                  Book a 20-min intro call <HiArrowUpRight aria-hidden="true" />
                </a>
              </div>
            </div>
          </section>

          <section id="experience" className="scroll-mt-20 py-20">
            <div className={container}>
              <h2 className={sectionTitle}>Experience</h2>
              <ol className="mt-10 divide-y divide-gray-200 dark:divide-gray-800">
                {experienceItems.map((item) => (
                  <li key={`${item.organization}-${item.period}`} className="grid gap-3 py-7 first:pt-0 last:pb-0 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-8">
                    <p className="text-sm text-gray-500 dark:text-gray-400 sm:pt-1">{item.period}</p>
                    <div className="flex gap-4">
                      <div className={`relative mt-0.5 h-11 w-16 shrink-0 overflow-hidden rounded-lg border ${item.logoFill ? "border-black bg-black" : "border-gray-200 bg-white dark:border-gray-800"}`}>
                        <Image src={item.logo} fill style={{ objectFit: "contain" }} className={item.logoFill ? "" : "p-1.5"} alt={`${item.organization} logo`} sizes="4rem" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-950 dark:text-white">
                          {item.role} <span className="font-normal text-gray-500 dark:text-gray-400">· {item.organization}</span>
                        </h3>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600 dark:text-gray-300">{item.description}</p>
                        {item.href && (
                          <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-teal-700 hover:text-teal-900 dark:text-teal-300 dark:hover:text-teal-100"
                          >
                            {item.linkLabel} <HiArrowUpRight aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section id="skills" className="scroll-mt-20 bg-gray-50 py-20 dark:bg-gray-900/50">
            <div className={container}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <h2 className={sectionTitle}>Core stack</h2>
                <a href="/knowledge-graphs/pascal-maker-repos.html" className="text-sm font-medium text-teal-700 hover:text-teal-900 dark:text-teal-300 dark:hover:text-teal-100">
                  See everything I&apos;ve built with in the repository map →
                </a>
              </div>
              <div className="mt-10 grid gap-8 sm:grid-cols-3">
                {skillGroups.map((group) => (
                  <div key={group.title}>
                    <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-700 dark:text-teal-300">{group.title}</h3>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {group.items.map((item) => (
                        <li
                          key={item}
                          className="rounded-md border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-800 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-200"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <p className="mt-8 text-sm leading-6 text-gray-500 dark:text-gray-400">
                Also used: {alsoUsed.join(", ")} and more.
              </p>
            </div>
          </section>

          <section id="about" className="scroll-mt-20 border-t border-gray-100 py-20 dark:border-gray-900">
            <div className={container}>
              <div className="grid gap-8 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-16">
                <h2 className={sectionTitle}>About</h2>
                <div className="max-w-2xl space-y-5 leading-7 text-gray-600 dark:text-gray-300">
                  <p>
                    I studied Creative Technology &amp; AI at Howest and Public Administration at Ghent University. My strongest work is turning early
                    ideas into concrete prototypes that can be shown, tested and improved, and then explaining them clearly to the people who use them.
                  </p>
                  <p>
                    Outside of work I follow startups, macroeconomics and calisthenics, and I helped organize Off the Radar, one of the biggest
                    invite-only AI events in Belgium.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section id="contact" className="scroll-mt-20 border-t border-gray-100 py-20 dark:border-gray-900">
            <div className={`${container} text-center`}>
              <h2 className={sectionTitle}>Let&apos;s talk</h2>
              <p className="mx-auto mt-3 max-w-lg text-gray-600 dark:text-gray-300">
                Have an AI or computer-vision idea you want to test, or just want to say hi? Email is the fastest route.
              </p>

              {!isContactFormConfigured ? (
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <a href={`mailto:${email}`} className="rounded-lg bg-teal-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-700">
                    {email}
                  </a>
                  <a
                    href={linkedInUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold transition-colors hover:border-teal-600 hover:text-teal-700 dark:border-gray-700 dark:hover:border-teal-400 dark:hover:text-teal-300"
                  >
                    LinkedIn
                  </a>
                </div>
              ) : formState.succeeded ? (
                <p className="mx-auto mt-8 max-w-md rounded-lg bg-teal-50 p-6 font-medium text-teal-800 dark:bg-teal-950 dark:text-teal-200">
                  Thanks for your message! I&apos;ll get back to you by email as soon as possible.
                </p>
              ) : (
                <form onSubmit={handleFormSubmit} className="mx-auto mt-8 grid max-w-md gap-4 text-left">
                  <input type="hidden" name="_subject" value="New message from pascal-maker.github.io" />
                  {[
                    { name: "name", label: "Name", type: "text", autoComplete: "name" },
                    { name: "email", label: "Email", type: "email", autoComplete: "email" },
                  ].map((field) => (
                    <label key={field.name} className="grid gap-1.5 text-sm font-medium text-gray-800 dark:text-gray-200">
                      {field.label}
                      <input
                        required
                        name={field.name}
                        type={field.type}
                        autoComplete={field.autoComplete}
                        className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-base text-gray-950 outline-none focus:border-teal-600 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                      />
                      <ValidationError prefix={field.label} field={field.name} errors={formState.errors} className="text-sm text-red-600 dark:text-red-400" />
                    </label>
                  ))}
                  <label className="grid gap-1.5 text-sm font-medium text-gray-800 dark:text-gray-200">
                    Message
                    <textarea
                      required
                      name="message"
                      rows={5}
                      className="resize-y rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-base text-gray-950 outline-none focus:border-teal-600 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                    />
                    <ValidationError prefix="Message" field="message" errors={formState.errors} className="text-sm text-red-600 dark:text-red-400" />
                  </label>
                  <button
                    type="submit"
                    disabled={formState.submitting}
                    className="rounded-lg bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {formState.submitting ? "Sending..." : "Send message"}
                  </button>
                  <ValidationError errors={formState.errors} className="text-sm text-red-600 dark:text-red-400" />
                </form>
              )}
            </div>
          </section>
        </main>

        <footer className="border-t border-gray-100 py-8 text-sm text-gray-500 dark:border-gray-900 dark:text-gray-400">
          <div className={`${container} flex flex-col items-center justify-between gap-4 sm:flex-row`}>
            <p>&copy; {new Date().getFullYear()} Pascal Musabyimana</p>
            <SocialIcons className="text-lg" />
          </div>
        </footer>
      </div>
    </div>
  );
}
