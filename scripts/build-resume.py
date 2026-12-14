#!/usr/bin/env python3
"""Regenerate public/Pascal_Musabyimana_Resume_EN.pdf (ReportLab + Carlito)."""
import re
import sys
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    HRFlowable, KeepTogether, ListFlowable, ListItem, Paragraph,
    SimpleDocTemplate, Spacer, Table, TableStyle,
)

FONT_DIR = Path("/usr/share/fonts/truetype/crosextra")
for name, f in [("Carlito", "Regular"), ("Carlito-Bold", "Bold"), ("Carlito-Italic", "Italic"),
                ("Carlito-BoldItalic", "BoldItalic")]:
    pdfmetrics.registerFont(TTFont(name, str(FONT_DIR / f"Carlito-{f}.ttf")))
pdfmetrics.registerFontFamily("Carlito", normal="Carlito", bold="Carlito-Bold",
                              italic="Carlito-Italic", boldItalic="Carlito-BoldItalic")

TEAL = HexColor("#0F766E")
INK = HexColor("#222222")
HEAD = HexColor("#1A1A1A")
GREY = HexColor("#595959")
RULE = HexColor("#BFBFBF")
LINK = "#0F766E"

def S(name, **kw):
    base = dict(fontName="Carlito", textColor=INK, alignment=TA_LEFT)
    base.update(kw)
    return ParagraphStyle(name, **base)
name_s = S("name", fontName="Carlito-Bold", fontSize=20, leading=24, textColor=TEAL)
tag_s = S("tag", fontName="Carlito-Bold", fontSize=10, leading=13, textColor=TEAL)
contact_s = S("contact", fontSize=9, leading=12.5, textColor=GREY)
sec_s = S("sec", fontName="Carlito-Bold", fontSize=10.5, leading=13, textColor=TEAL)
body_s = S("body", fontSize=10, leading=13.4)
role_s = S("role", fontName="Carlito-Bold", fontSize=10.5, leading=13, textColor=HEAD)
date_s = S("date", fontName="Carlito-Italic", fontSize=9.5, leading=13, textColor=GREY, alignment=2)
org_s = S("org", fontName="Carlito-Italic", fontSize=10, leading=13, textColor=TEAL)
bullet_s = S("bullet", fontSize=10, leading=13.2)

W = A4[0] - 120  # 60pt side margins


# A plain-markdown copy of the resume (public/resume.md) is built from the same calls, for AI agents and
# language models that read text more reliably than PDF.
md = []


def to_md(text):
    text = re.sub(r'<a href="([^"]+)"[^>]*>(.*?)</a>', r"[\2](\1)", text)
    text = re.sub(r'<font name="Carlito-Bold">(.*?)</font>', r"**\1**", text)
    text = re.sub(r"</?b>", "**", text)
    text = re.sub(r"</?i>", "*", text)
    return text.replace("&nbsp;", " ").replace("&amp;", "&")


def link(url, text=None):
    return f'<a href="{url}" color="{LINK}">{text or url}</a>'


def section(title):
    md.append(f"\n## {title.title()}\n")
    return [Spacer(1, 11), Paragraph(title, sec_s), Spacer(1, 2),
            HRFlowable(width="100%", thickness=0.8, color=TEAL, spaceAfter=6)]


def bullets(items):
    md.extend(f"- {to_md(i)}" for i in items)
    return ListFlowable([ListItem(Paragraph(i, bullet_s), leftIndent=14, bulletColor=INK) for i in items],
                        bulletType="bullet", start="\u2022", bulletFontName="Helvetica", bulletFontSize=10,
                        leftIndent=14)


def job(role, date, org, text, bullet_items=None):
    md.append(f"\n### {to_md(role)} — {to_md(org)}\n*{date}*\n\n{to_md(text)}\n")
    head = Table([[Paragraph(role, role_s), Paragraph(date, date_s)]], colWidths=[W - 130, 130])
    head.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                              ("TOPPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 0)]))
    parts = [head, Paragraph(org, org_s), Spacer(1, 2), Paragraph(text, body_s)]
    if bullet_items:
        parts += [Spacer(1, 2), bullets(bullet_items)]
    parts.append(Spacer(1, 7))
    return KeepTogether(parts)


def project(title, sub, items):
    md.append(f"\n### {to_md(title)} — {to_md(sub)}\n")
    return KeepTogether([
        Paragraph(f'<font name="Carlito-Bold">{title}</font> | {sub}', body_s),
        Spacer(1, 1), bullets(items), Spacer(1, 6)])


def para(text):
    md.append(f"\n{to_md(text)}")
    return Paragraph(text, body_s)


story = []
contact = ("Ghent, Belgium &nbsp;|&nbsp; +32 456 18 01 34 &nbsp;|&nbsp; pascal-musa@hotmail.com &nbsp;|&nbsp; "
           + link("https://pascal-maker.github.io", "pascal-maker.github.io") + " &nbsp;|&nbsp; "
           + link("https://www.linkedin.com/in/pascal-musabyimana-573b66178",
                  "linkedin.com/in/pascal-musabyimana-573b66178") + " &nbsp;|&nbsp; "
           + link("https://github.com/pascal-maker", "github.com/pascal-maker"))
md += ["# Pascal Musabyimana", "", "AI engineering · Agents & automation · Computer vision", "", to_md(contact), "",
       "PDF version: https://pascal-maker.github.io/resume.pdf"]
story += [Paragraph("PASCAL MUSABYIMANA", name_s),
          Paragraph("AI ENGINEERING · AGENTS &amp; AUTOMATION · COMPUTER VISION", tag_s), Spacer(1, 3),
          Paragraph(contact, contact_s),
          Spacer(1, 4), HRFlowable(width="100%", thickness=0.6, color=RULE)]

story += section("PROFILE")
story.append(para(
    "AI engineer who turns business problems into working tools that stay in use. <b>Postman Detective</b>, the "
    "computer-vision system I built at EasyPost in 2025, still runs every month across all of their customers, "
    "retrained on new data and feeding a new project. Currently at Bicobel, building dashboards and automating "
    "processes where the work actually happens: on the production floor."))

story += section("EXPERIENCE")
story.append(job(
    "AI Engineer", "Oct 2026 – Present", "Bicobel NV · Lokeren · Part-time, on-site",
    "I work at the intersection of AI, data and DBFACT at Bicobel, a Belgian confectionery producer. I build "
    "dashboards, automate business processes and create internal tools and artifacts. I split my time between "
    "orchestrating AI agents and walking the production floor, because the best improvements start with seeing "
    "where things actually slow down. Tools: Claude Code (subagents) and OpenAI Codex."))
story.append(job(
    "AI Specialist", "Sep 2026 – Oct 2026", "Het Veer · Landegem · Part-time, on-site",
    "I used AI to improve how the organization runs day to day: ERP systems, dashboards, surveys, KPI "
    "reporting, process automation and data analysis. I helped colleagues start using AI tools in their daily "
    "work and updated the company website (trissfacility.klant.kastro.be) with WordPress and Codex."))
story.append(job(
    "Volunteer", "Jun 2026", "Off the Radar · Brussels",
    "I helped organize Off the Radar end to end. It is an invitation-only gathering for AI builders, CTOs and "
    "engineers that started as a WhatsApp group of a few tech enthusiasts and grew into one of the largest "
    "invite-only AI events in Belgium, with speakers from Anthropic, OpenAI, Mistral, Google DeepMind, AWS and "
    "ElevenLabs."))
story.append(job(
    "AI Solution Engineer", "Nov 2025 – Mar 2026", "Sweetspot Experts · Deerlijk · Part-time, remote",
    "I built AI solutions and internal tools to automate consulting workflows. Along the way I compared wide "
    "and narrow ontologies and tested advanced semantic chunking. Both sound academic, but they measurably "
    "improved how well the tools performed."))
story.append(job(
    "AI Intern", "Jun 2025", "EasyPost Belgium · Ghent",
    "I built Postman Detective, a camera-based system that catches irregularities on a logistics line early "
    "instead of by hand, and handed it over so the team could keep running and improving it on their own."))
story.append(job(
    "Founder", "Sep 2021 – Jun 2024", "Lovia App · Ghent",
    "I built Lovia, a social discovery app for university students. It started as “could I actually build "
    "this?” (partly inspired by <i>The Social Network</i>) and became a real Android and iOS app with "
    "location-based swipe matching, real-time photo sharing and access limited to verified students. The app "
    "is no longer maintained, but the APK is still on " + link("https://apkpure.com/lovia/com.lovialove",
                                                                "APKPure") + ", a funny but satisfying "
    "reminder that it was real.",
    [
        "<b>Product and MVP:</b> Scoped the first version, set the roadmap and tested product-market fit "
        "through regular releases.",
        "<b>Design:</b> Designed the user flows, app screens, visual assets and marketing website.",
        "<b>Trust and privacy:</b> Set up student email verification and GDPR-conscious privacy flows so the "
        "community stayed safe and verified.",
        "<b>Beta testing:</b> Ran closed beta groups, gathered feedback and shipped regular updates to improve "
        "the app and keep users coming back.",
    ]))

story += section("SELECTED PROJECTS")
story.append(project("EnergyAgent Karen", "Voice &amp; chat assistant", [
    "A Dutch voice and chat assistant for Belgian household energy questions (Luminus, Eneco, Elegant and "
    "others). Karen answers from an energy FAQ, official supplier and regulator pages, and PDFs that visitors "
    "upload.",
    "Compares regional energy offers through the official comparison tools (V-test, BruSim, CompaCWaPE) and "
    "uses a daily-updated market data pipeline for price and contract answers.",
    "Built my own agent harness in Python (FastAPI, Gradio, Gemma) with a Framer/React chat front end; the "
    "backend runs on Hugging Face Spaces. Live demo: " + link("https://ask-karen.framer.website/",
                                                                "ask-karen.framer.website"),
]))
story.append(project("AI-Powered Finger Counting Learning System", "Howest · 2026", [
    "Built a real-time educational computer-vision application using a custom dataset and gesture-"
    "classification model.",
    "Integrated Raspberry Pi hardware, camera, OLED, rotary encoder, buttons and buzzer; packaged with "
    "Python, Gradio and Docker.",
    "Designed and laser-cut a custom enclosure, delivering a complete end-to-end prototype.",
    "<b>Technologies:</b> Python, MediaPipe, Scikit-learn, Raspberry Pi, Docker, Gradio, Git, Linux",
]))
story.append(project("Computer Vision Sports Analytics", "Personal project · 2024", [
    "Built an indoor-football detection and tracking pipeline; collected and annotated a custom dataset and "
    "trained a YOLOv8 model.",
    "Used Python, OpenCV, Roboflow and ClearML for inference and experiment management.",
    "<b>Technologies:</b> Python, YOLOv8, Ultralytics, Roboflow, ClearML, OpenCV",
]))

story += section("TECHNICAL SKILLS")
for label, text in [
    ("Languages", "Python, TypeScript/JavaScript, SQL, Bash, C#, Swift"),
    ("Agent frameworks", "OpenAI Agents SDK, PydanticAI, Agno, smolagents, Microsoft AutoGen, LangChain, "
                         "Langflow, Vercel AI SDK, Mem0, Chainlit, Mastra"),
    ("LLMs / Inference", "OpenAI, Claude, Gemini, Qwen, Gemma, DeepSeek, Mistral, Ollama, llama.cpp, MLX, "
                         "Hugging Face Transformers"),
    ("Agent tooling", "Claude Code (subagents), Codex, MCP, A2A, Langfuse, Browserbase, Perplexity API, pytest"),
    ("Computer vision / ML", "PyTorch, YOLOv8/Ultralytics, SAM 2, OpenCV, MediaPipe, EasyOCR, Roboflow, "
                             "Label Studio, ClearML, scikit-learn, spaCy"),
    ("Apps / APIs", "FastAPI, Flask, Pydantic, Gradio, Streamlit, Next.js, React, Vite, Tailwind, WordPress, "
                    "Framer"),
    ("Data / Infra", "pandas, Plotly, PostgreSQL/pgvector, Redis, SQLite, RDF/SPARQL, knowledge graphs, "
                     "KPI dashboards, Docker, GitHub Actions, GCP, Firebase, Hugging Face Spaces"),
]:
    story.append(Paragraph(f'<font name="Carlito-Bold">{label}:</font> {text}', body_s))
    md.append(f"- **{label}:** {to_md(text)}")
    story.append(Spacer(1, 1.5))

story += section("EDUCATION")
story.append(bullets(["Ghent University — BSc Public Administration", "Howest — Creative Technology &amp; AI"]))

story += section("INTERESTS")
story.append(para("AI &amp; machine learning, startups &amp; venture building, computer vision, data "
                  "science, macroeconomics, calisthenics."))

out = Path(sys.argv[1] if len(sys.argv) > 1 else "public/Pascal_Musabyimana_Resume_EN.pdf")
SimpleDocTemplate(str(out), pagesize=A4, leftMargin=60, rightMargin=60, topMargin=38, bottomMargin=38,
                  title="Pascal Musabyimana — Resume", author="Pascal Musabyimana").build(story)
print("wrote", out)
md_out = out.with_name("resume.md")
md_out.write_text(re.sub(r"\n{3,}", "\n\n", "\n".join(md)).strip() + "\n", encoding="utf-8")
print("wrote", md_out)
