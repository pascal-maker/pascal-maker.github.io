import Head from "next/head";

import { resumeHref, siteUrl } from "../content/site.mjs";

const resumeUrl = `${siteUrl}${resumeHref.slice(1)}`;

// Static redirect for people and agents who guess /resume or /cv. GitHub Pages has no server-side
// redirects, so this uses a meta refresh (read by browsers and most crawlers) plus a plain link.
export default function ResumeRedirect() {
  return (
    <>
      <Head>
        <title>Resume | Pascal Musabyimana</title>
        <meta httpEquiv="refresh" content={`0; url=${resumeHref}`} />
        <meta name="robots" content="noindex, follow" />
        <link rel="canonical" href={resumeUrl} />
      </Head>
      <main style={{ fontFamily: "system-ui, sans-serif", padding: "2rem" }}>
        <p>
          Opening the resume… If nothing happens, go to <a href={resumeHref}>{resumeUrl}</a>. A plain-text version is at{" "}
          <a href="/resume.md">/resume.md</a>.
        </p>
      </main>
    </>
  );
}
