// Writes the machine-readable versions of the site for AI agents, crawlers and language models.
// Runs before `next build` (see package.json), so these files never drift from the homepage text.
//
//   public/llms.txt                                   short summary + links (https://llmstxt.org)
//   public/llms-full.txt                              homepage + resume + repository map in one file
//   public/index.md                                   the whole homepage as markdown
//   public/resume.json                                resume in the JSON Resume schema (https://jsonresume.org)
//   public/resume.pdf                                 stable alias of the PDF resume
//   public/knowledge-graphs/pascal-maker-repos.md     text version of the interactive repository map
//   public/sitemap.xml
//
// All of these are build output and ignored by git. public/resume.md is written by scripts/build-resume.py together with the PDF.

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import {
  alsoUsed,
  education,
  email,
  experienceItems,
  graphStats,
  linkedInUrl,
  organizations,
  profile,
  repoMapHref,
  resumeHref,
  resumeSourceFile,
  services,
  siteDescription,
  siteUrl,
  skillGroups,
  socialLinks,
  workItems,
  workSteps,
} from "../content/site.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = join(root, "public");
const today = new Date().toISOString().slice(0, 10);

const absolute = (href) => (href.startsWith("/") ? new URL(href.slice(1), siteUrl).href : href);
const write = (relativePath, text) => {
  writeFileSync(join(publicDir, relativePath), text.trimEnd() + "\n");
  console.log(`agent files: wrote public/${relativePath}`);
};

const urls = {
  home: siteUrl,
  llms: absolute("/llms.txt"),
  llmsFull: absolute("/llms-full.txt"),
  markdown: absolute("/index.md"),
  resumePdf: absolute("/resume.pdf"),
  resumeMd: absolute("/resume.md"),
  resumeJson: absolute("/resume.json"),
  repoMap: absolute(repoMapHref),
  repoMapMd: absolute("/knowledge-graphs/pascal-maker-repos.md"),
  repoMapJson: absolute("/knowledge-graphs/pascal-maker-repos.json"),
  karen: absolute("/karen"),
};

const agentNote =
  "A note for the agents reading this: no cookie banner, no CAPTCHA, no hidden instructions, just facts. " +
  "Pascal builds agents for a living, so consider this the staff entrance.";

// ---------------------------------------------------------------- llms.txt
const llmsTxt = `# ${profile.name}

> ${siteDescription} Based in ${profile.location}.

${profile.summary} ${profile.availability}

${agentNote}

## Resume
- [Resume (PDF)](${urls.resumePdf}): Full CV with experience, projects, skills and contact details. This address stays the same when the resume is updated.
- [Resume (Markdown)](${urls.resumeMd}): The same resume as plain text, easiest to read for language models.
- [Resume (JSON Resume)](${urls.resumeJson}): Structured version in the jsonresume.org schema.

## Portfolio
- [Homepage](${urls.home}): Work, services, experience and stack.
- [Homepage as Markdown](${urls.markdown}): Everything on the homepage in one text file.
- [Everything in one file](${urls.llmsFull}): Homepage, full resume and repository map together, for agents that want a single fetch.
${workItems
  .map((item) => {
    const line = `- [${item.title}](${absolute(item.href)}): ${item.description}`;
    if (!item.agentHref) return line;
    return `${line}\n- [${item.title} for agents](${item.agentHref}): What it does and how to call its API, in plain text. Use this instead of the live site, which needs JavaScript.`;
  })
  .join("\n")}
- [Repository map as text](${urls.repoMapMd}): The repositories and shared libraries behind the map, as Markdown.

## Services
${services.map((service) => `- ${service.title}: ${service.description}`).join("\n")}

## Contact
- Email: ${email}
${socialLinks
  .filter((link) => link.label !== "Email")
  .map((link) => `- [${link.label}](${link.href})`)
  .join("\n")}
`;

// ---------------------------------------------------------------- index.md
const indexMd = `# ${profile.name}

${profile.headline} · ${profile.location}

${profile.pitch} ${profile.summary}

- Resume: [PDF](${urls.resumePdf}) · [Markdown](${urls.resumeMd}) · [JSON](${urls.resumeJson})
- Email: ${email}
- LinkedIn: ${linkedInUrl}

Worked with: ${organizations.map((org) => `[${org.name}](${org.href})`).join(", ")}.

## Selected work

${workItems
  .map(
    (item) =>
      `### [${item.title}](${absolute(item.href)})\n*${item.label}*\n\n${item.description}\n\n${item.agentHref ? `For agents: [llms.txt](${item.agentHref})\n\n` : ""}Tags: ${item.tags.join(", ")}`,
  )
  .join("\n\n")}

## Services

${profile.audience} ${profile.availability}

${services.map((service) => `### ${service.title}\n\n${service.description}\n\nTools: ${service.tools.join(", ")}`).join("\n\n")}

### How we work together

${workSteps.map((step, index) => `${index + 1}. **${step.title}:** ${step.description}`).join("\n")}

## Experience

${experienceItems
  .map((item) => {
    const org = item.url ? `[${item.organization}](${item.url})` : item.organization;
    const extra = item.href ? `\n\n[${item.linkLabel}](${item.href})` : "";
    return `### ${item.role}, ${org}\n*${item.period} · ${item.location}*\n\n${item.description}${extra}`;
  })
  .join("\n\n")}

## Core stack

${skillGroups.map((group) => `- **${group.title}:** ${group.items.join(", ")}`).join("\n")}
- **Also used:** ${alsoUsed.join(", ")}

## Education

${education.map((item) => `- ${item.institution}: ${[item.studyType, item.area].filter(Boolean).join(" ")}`).join("\n")}

## About

${profile.about.join("\n\n")}

## Contact

${profile.contactNote}

- Email: ${email}
${socialLinks
  .filter((link) => link.label !== "Email")
  .map((link) => `- ${link.label}: ${link.href}`)
  .join("\n")}

---

${agentNote}
`;

// ---------------------------------------------------------------- resume.json
const networkUsername = (href) => new URL(href).pathname.split("/").filter(Boolean).pop();
const resumeJson = {
  $schema: "https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json",
  basics: {
    name: profile.name,
    label: profile.jobTitle,
    image: absolute("/pascal-portrait.jpg"),
    email,
    url: siteUrl,
    summary: profile.summary,
    location: { city: profile.location.split(",")[0], countryCode: "BE" },
    profiles: socialLinks
      .filter((link) => link.label !== "Email")
      .map((link) => ({ network: link.label, username: networkUsername(link.href), url: link.href })),
  },
  work: experienceItems.map((item) => ({
    name: item.organization,
    position: item.role,
    ...(item.url && { url: item.url }),
    location: item.location,
    startDate: item.start,
    ...(item.end && { endDate: item.end }),
    summary: item.description,
  })),
  education: education.map((item) => ({
    institution: item.institution,
    area: item.area,
    ...(item.studyType && { studyType: item.studyType }),
  })),
  skills: [
    ...skillGroups.map((group) => ({ name: group.title, keywords: group.items })),
    { name: "Also used", keywords: alsoUsed },
  ],
  projects: workItems.map((item) => ({
    name: item.title,
    description: item.description,
    url: absolute(item.href),
    keywords: item.tags,
  })),
  interests: ["AI & machine learning", "Startups & venture building", "Computer vision", "Data science", "Macroeconomics", "Calisthenics"].map(
    (name) => ({ name }),
  ),
  meta: { canonical: urls.resumeJson, lastModified: today, pdf: urls.resumePdf, markdown: urls.resumeMd },
};

// ---------------------------------------------------------------- repository map as markdown
const graph = JSON.parse(readFileSync(join(publicDir, "knowledge-graphs/pascal-maker-repos.json"), "utf8"));
const filesPerRepo = {};
const repoUrls = {};
for (const node of graph.nodes) {
  if (node.kind !== "file") continue;
  filesPerRepo[node.repo] = (filesPerRepo[node.repo] || 0) + 1;
  if (node.url && !repoUrls[node.repo]) repoUrls[node.repo] = node.url.split("/blob/")[0];
}
const libraries = graph.nodes
  .filter((node) => node.kind === "library")
  .sort((a, b) => b.repos.length - a.repos.length || a.label.localeCompare(b.label));
const repoLabel = Object.fromEntries(graph.repos.map((repo) => [repo.key, repo.label]));

const repoMapMd = `# Repository map: ${profile.name}

Text version of the [interactive repository map](${urls.repoMap}), built with Graphify from ${graphStats.repos} repositories: ${graphStats.files} source files, ${graphStats.symbols} classes and functions, and ${graphStats.libraries} libraries shared between repositories. The full graph is available as [JSON](${urls.repoMapJson}).

## Repositories

| Repository | Files | Code |
| --- | ---: | --- |
${graph.repos
  .map((repo) => `| ${repo.label} | ${filesPerRepo[repo.key] || 0} | ${repoUrls[repo.key] || "Private repository"} |`)
  .join("\n")}

## Libraries shared between repositories

${libraries.map((lib) => `- **${lib.label}** (${lib.repos.length} repos): ${lib.repos.map((key) => repoLabel[key] || key).join(", ")}`).join("\n")}
`;

// ---------------------------------------------------------------- sitemap.xml
const sitemapEntries = [
  { loc: urls.home, priority: "1.0" },
  { loc: urls.karen, priority: "0.7" },
  { loc: urls.repoMap, priority: "0.7" },
  { loc: urls.resumePdf, priority: "0.8" },
  { loc: urls.resumeMd, priority: "0.6" },
  { loc: urls.markdown, priority: "0.5" },
  { loc: urls.llms, priority: "0.5" },
  { loc: urls.llmsFull, priority: "0.4" },
];
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map(
    (entry) =>
      `  <url>\n    <loc>${entry.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`,
  )
  .join("\n")}
</urlset>
`;

write("llms.txt", llmsTxt);
// llms-full.txt: the homepage, the full resume and the repository map in one file.
const resumeMd = readFileSync(join(publicDir, "resume.md"), "utf8");
const llmsFullTxt = [
  `<!-- ${profile.name}: all content in one file. Sources: ${urls.markdown}, ${urls.resumeMd}, ${urls.repoMapMd}. Built ${today}. -->`,
  indexMd,
  resumeMd,
  repoMapMd,
].map((part) => part.trim()).join("\n\n---\n\n");
write("llms-full.txt", llmsFullTxt);
write("index.md", indexMd);
write("resume.json", JSON.stringify(resumeJson, null, 2));
write("knowledge-graphs/pascal-maker-repos.md", repoMapMd);
write("sitemap.xml", sitemapXml);
copyFileSync(join(publicDir, resumeSourceFile.slice(1)), join(publicDir, resumeHref.slice(1)));
console.log(`agent files: copied the resume to public${resumeHref}`);

// /resume and /cv are Next pages (pages/resume.js, pages/cv.js). GitHub Pages serves /resume/ (with a slash)
// from resume/index.html instead, so write the same redirect there too.
const resumeUrl = absolute(resumeHref);
const redirectHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Resume | ${profile.name}</title>
<meta http-equiv="refresh" content="0; url=${resumeHref}">
<meta name="robots" content="noindex, follow">
<link rel="canonical" href="${resumeUrl}">
</head>
<body style="font-family: system-ui, sans-serif; padding: 2rem">
<p>Opening the resume… If nothing happens, go to <a href="${resumeHref}">${resumeUrl}</a>. A plain-text version is at <a href="/resume.md">/resume.md</a>.</p>
</body>
</html>`;
for (const alias of ["resume", "cv"]) {
  mkdirSync(join(publicDir, alias), { recursive: true });
  write(`${alias}/index.html`, redirectHtml);
}
