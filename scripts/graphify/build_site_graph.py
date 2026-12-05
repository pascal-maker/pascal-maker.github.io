#!/usr/bin/env python3
"""Turn a merged Graphify graph into the compact file-level graph used on the site.

Pipeline (see scripts/graphify/README.md):
  1. `graphify update .` inside each repo (code-only AST extraction, no LLM needed)
  2. `graphify merge-graphs <repo>/graphify-out/graph.json ... --out merged.json`
  3. `python scripts/graphify/build_site_graph.py merged.json`
  4. `yarn build` renders public/knowledge-graphs/pascal-maker-repos.html from the JSON

The site graph has three node kinds:
  - repo:    one hub per repository
  - file:    one node per source file, with its classes/functions listed
  - library: third-party packages used by at least two repositories
Edges between files are aggregated from Graphify's symbol-level calls/imports/references.
Requires networkx (installed with graphifyy) and scipy.
"""
import collections
import json
import math
import os
import sys
import zlib
from pathlib import Path

import networkx as nx

OUT = Path(__file__).resolve().parents[2] / "public/knowledge-graphs/pascal-maker-repos.json"
STATS = OUT.with_name("pascal-maker-repos-stats.json")

GITHUB_USER = "pascal-maker"
REPOS = {
    "website": {
        "label": "Portfolio website",
        "github": "pascal-maker.github.io",
        "color": "#2dd4bf",
        "description": "This portfolio site, built with Next.js and Tailwind, including the Karen energy dashboard.",
    },
    "karen-energy-agent": {
        "label": "EnergyAgent Karen",
        "color": "#f472b6",
        "description": "A Dutch voice and chat assistant for Belgian household energy questions, with a daily market-data pipeline.",
    },
    "agentscomparison": {
        "label": "Agents comparison",
        "color": "#a78bfa",
        "description": "Compares AI agent frameworks on the same energy customer-support task.",
    },
    "agents": {
        "label": "Energy multi-agent",
        "color": "#c084fc",
        "description": "A multi-agent energy customer assistant built with Agentarium and Langflow.",
    },
    "discovery-report-agents": {
        "label": "Discovery report agents",
        "color": "#818cf8",
        "private": True,
        "description": "An agent pipeline for generating discovery reports (private repository).",
    },
    "llmrelatedstuff": {
        "label": "LLM playground",
        "color": "#60a5fa",
        "description": "Experiments with local AI inference, from MLX scripts on Apple Silicon to TypeScript apps.",
    },
    "medicalvlm": {
        "label": "Medical VLM",
        "color": "#38bdf8",
        "description": "Medical imaging analysis combining a vision-language model, SAM 2 and CheXagent.",
    },
    "brain-tumor": {
        "label": "Brain tumor segmentation",
        "color": "#22d3ee",
        "description": "Brain tumor detection and segmentation with YOLOv8 and SAM 2.",
    },
    "python-opencv": {
        "label": "Football tracking (OpenCV)",
        "color": "#4ade80",
        "description": "Computer vision scripts with OpenCV, YOLOv8, SAM 2 and EasyOCR, including football player tracking.",
    },
    "datavisualization": {
        "label": "Data visualization",
        "color": "#fbbf24",
        "description": "Data visualization coursework, labs, API exercises and the final assignment.",
    },
    "sensorsandinterfacing": {
        "label": "Sensors & interfacing",
        "color": "#fb923c",
        "description": "Raspberry Pi coursework, hardware experiments and exam preparation.",
    },
}

CODE_EXTENSIONS = {".py", ".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx", ".sh"}
FILE_RELATIONS = {"calls", "imports", "imports_from", "references", "inherits", "uses", "indirect_call", "method"}
LIBRARY_NAMES = {
    "pil": "Pillow",
    "cv2": "OpenCV",
    "numpy": "NumPy",
    "torch": "PyTorch",
    "gradio": "Gradio",
    "streamlit": "Streamlit",
    "matplotlib": "Matplotlib",
    "dotenv": "python-dotenv",
    "requests": "Requests",
    "pandas": "pandas",
    "fastapi": "FastAPI",
    "openai": "OpenAI SDK",
    "anthropic": "Anthropic SDK",
    "agno": "Agno",
    "notion": "Notion API",
    "notion_client": "Notion API",
    "pptx": "python-pptx",
    "transformers": "Transformers",
    "ultralytics": "Ultralytics",
    "huggingface": "Hugging Face Hub",
    "pydantic": "Pydantic",
    "react": "React",
    "httpx": "HTTPX",
    "uvicorn": "Uvicorn",
    "sklearn": "scikit-learn",
    "seaborn": "Seaborn",
    "plotly": "Plotly",
    "mediapipe": "MediaPipe",
    "langchain": "LangChain",
    "mlx": "MLX",
    "sentence": "sentence-transformers",
    "qwen": "qwen-vl-utils",
    "spaces": "HF Spaces",
    "pypdf2": "PyPDF2",
    "skimage": "scikit-image",
    "yaml": "PyYAML",
    "easyocr": "EasyOCR",
    "roboflow": "Roboflow",
    "sam2": "SAM 2",
    "autogen": "AutoGen",
    "torchvision": "torchvision",
    "pytest": "pytest",
    "reportlab": "ReportLab",
}
# Names that resolve to local modules or are too ambiguous to label as a library.
IGNORED_PACKAGES = {"ref", "agents", "src", "utils", "app", "main", "config", "tests"}
MAX_SYMBOLS = 30


def top_package(node):
    name = str(node.get("label") or node["id"]).strip().lower()
    for sep in (".", "_", "/"):
        name = name.split(sep)[0]
    return name


def main(merged_path):
    graph = json.loads(Path(merged_path).read_text())
    nodes = {n["id"]: n for n in graph["nodes"]}
    stdlib = set(sys.stdlib_module_names)

    # ---- files -------------------------------------------------------------
    file_of = {}  # graphify node id -> site file id
    files = {}
    for n in graph["nodes"]:
        repo, src = n.get("repo"), n.get("source_file")
        if repo not in REPOS or not src or os.path.splitext(src)[1] not in CODE_EXTENSIONS:
            continue
        fid = f"{repo}::{src}"
        file_of[n["id"]] = fid
        f = files.setdefault(fid, {"id": fid, "kind": "file", "repo": repo, "path": src, "label": os.path.basename(src), "symbols": []})
        label = str(n.get("label") or "")
        if label and label != f["label"] and not label.startswith(".") and n.get("file_type") == "code":
            f["symbols"].append(label)

    for f in files.values():
        seen = []
        for s in sorted(set(f["symbols"]), key=lambda s: (s.endswith("()"), s.lower())):
            seen.append(s)
        f["symbolCount"] = len(seen)
        f["symbols"] = seen[:MAX_SYMBOLS]

    # ---- edges -------------------------------------------------------------
    file_edges = collections.Counter()
    lib_files = collections.defaultdict(set)
    for link in graph["links"]:
        a, b = link["source"], link["target"]
        rel = link.get("relation")
        fa, fb = file_of.get(a), file_of.get(b)
        if fa and fb and fa != fb and rel in FILE_RELATIONS:
            file_edges[tuple(sorted((fa, fb)))] += 1
            continue
        for src, dst in ((a, b), (b, a)):
            fsrc, ext = file_of.get(src), nodes.get(dst)
            if fsrc and ext and not ext.get("repo") and rel in {"imports", "imports_from", "uses", "calls"}:
                pkg = top_package(ext)
                if pkg and pkg not in stdlib and pkg not in IGNORED_PACKAGES and "ambiguous" not in str(ext["id"]) and not pkg.startswith("__"):
                    lib_files[pkg].add(fsrc)

    libraries = {}
    for pkg, fids in lib_files.items():
        repos = {fid.split("::")[0] for fid in fids}
        if len(repos) < 2:
            continue
        libraries[f"lib::{pkg}"] = {
            "id": f"lib::{pkg}",
            "kind": "library",
            "label": LIBRARY_NAMES.get(pkg, pkg),
            "repos": sorted(repos, key=list(REPOS).index),
            "files": len(fids),
        }

    # Keep files that connect to something, plus every file in small repos.
    connected = {x for e in file_edges for x in e} | {fid for lib in libraries for fid in lib_files[lib[5:]]}
    repo_counts = collections.Counter(f["repo"] for f in files.values())
    files = {fid: f for fid, f in files.items() if fid in connected or repo_counts[f["repo"]] <= 40}

    # ---- assemble ----------------------------------------------------------
    site_nodes = []
    site_links = []
    for key, meta in REPOS.items():
        repo_files = [f for f in files.values() if f["repo"] == key]
        if not repo_files:
            continue
        site_nodes.append({
            "id": f"repo::{key}",
            "kind": "repo",
            "repo": key,
            "label": meta["label"],
            "description": meta["description"],
            "url": None if meta.get("private") else f"https://github.com/{GITHUB_USER}/{meta.get('github', key)}",
            "files": len(repo_files),
        })
        for f in repo_files:
            site_links.append({"source": f"repo::{key}", "target": f["id"], "kind": "contains", "weight": 1})

    for f in files.values():
        meta = REPOS[f["repo"]]
        f["url"] = None if meta.get("private") else f"https://github.com/{GITHUB_USER}/{meta.get('github', f['repo'])}/blob/HEAD/{f['path']}"
        site_nodes.append(f)
    for (a, b), w in file_edges.items():
        if a in files and b in files:
            site_links.append({"source": a, "target": b, "kind": "code", "weight": w})
    for lid, lib in libraries.items():
        site_nodes.append(lib)
        for fid in lib_files[lid[5:]]:
            if fid in files:
                site_links.append({"source": fid, "target": lid, "kind": "library", "weight": 1})

    # ---- layout ------------------------------------------------------------
    # Repos sit on a ring (related repos next to each other), each repo's files are
    # laid out inside their own cluster, and shared libraries float in the middle
    # between the repos that import them.
    G = nx.Graph()
    for n in site_nodes:
        G.add_node(n["id"])
    for l in site_links:
        G.add_edge(l["source"], l["target"])

    repo_keys = [n["repo"] for n in site_nodes if n["kind"] == "repo"]
    file_count = collections.Counter(f["repo"] for f in files.values())
    shared = collections.Counter()
    for lib in libraries.values():
        for i, r1 in enumerate(lib["repos"]):
            for r2 in lib["repos"][i + 1:]:
                shared[frozenset((r1, r2))] += 1
    order = [max(repo_keys, key=lambda r: file_count[r])]
    while len(order) < len(repo_keys):
        rest = [r for r in repo_keys if r not in order]
        order.append(max(rest, key=lambda r: (shared[frozenset((order[-1], r))], file_count[r])))

    radius = {r: 70 + 16 * math.sqrt(file_count[r]) for r in order}
    gap = 70
    ring = (sum(2 * radius[r] for r in order) + gap * len(order)) / (2 * math.pi)
    ring = max(ring, 520)
    pos = {}
    angle = -math.pi / 2
    for r in order:
        span = (2 * radius[r] + gap) / ring
        angle += span / 2
        cx, cy = ring * math.cos(angle), ring * math.sin(angle)
        angle += span / 2
        hub = f"repo::{r}"
        members = [hub] + [fid for fid, f in files.items() if f["repo"] == r]
        sub = G.subgraph(members)
        local = nx.spring_layout(sub, seed=zlib.crc32(r.encode()), k=1.2 / math.sqrt(max(len(members), 2)), iterations=200)
        ox, oy = local[hub]
        spread = max((math.hypot(x - ox, y - oy) for x, y in local.values()), default=1) or 1
        for nid, (x, y) in local.items():
            pos[nid] = (cx + (x - ox) / spread * radius[r], cy + (y - oy) / spread * radius[r])
        pos[hub] = (cx, cy)

    lib_ids = list(libraries)
    for lid in lib_ids:
        pts = [pos[e] for e in G.neighbors(lid) if e in pos]
        mx = sum(p[0] for p in pts) / len(pts)
        my = sum(p[1] for p in pts) / len(pts)
        pos[lid] = (mx * 0.5, my * 0.5)
    for _ in range(200):  # spread libraries so they don't overlap
        for i, a in enumerate(lib_ids):
            for b in lib_ids[i + 1:]:
                (ax, ay), (bx, by) = pos[a], pos[b]
                dx, dy = bx - ax, by - ay
                d = math.hypot(dx, dy) or 0.01
                if d < 70:
                    push = (70 - d) / 2
                    ux, uy = dx / d, dy / d
                    pos[a] = (ax - ux * push, ay - uy * push)
                    pos[b] = (bx + ux * push, by + uy * push)

    degree = dict(G.degree())
    for n in site_nodes:
        x, y = pos[n["id"]]
        n["x"], n["y"] = round(float(x), 1), round(float(y), 1)
        n["degree"] = degree[n["id"]]

    payload = {
        "generatedWith": "Graphify (code-only AST extraction) + scripts/graphify/build_site_graph.py",
        "repos": [{"key": k, "label": v["label"], "color": v["color"]} for k, v in REPOS.items() if f"repo::{k}" in G],
        "nodes": site_nodes,
        "links": site_links,
        "stats": {
            "repos": len(repo_keys),
            "files": sum(1 for n in site_nodes if n["kind"] == "file"),
            "symbols": sum(f["symbolCount"] for f in files.values()),
            "libraries": len(libraries),
            "links": len(site_links),
        },
    }
    OUT.write_text(json.dumps(payload, separators=(",", ":")))
    STATS.write_text(json.dumps(payload["stats"], indent=2) + "\n")
    print(f"Wrote {OUT} ({OUT.stat().st_size // 1024} KB):", payload["stats"])
    print("Libraries:", sorted(l["label"] for l in libraries.values()))


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("usage: build_site_graph.py <merged graph.json>")
    main(sys.argv[1])
