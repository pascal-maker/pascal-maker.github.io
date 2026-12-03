# Repository map (Graphify)

`public/knowledge-graphs/pascal-maker-repos.html` is an interactive map of my GitHub repositories.
The data comes from [Graphify](https://pypi.org/project/graphifyy/), reduced to a file-level graph by
`build_site_graph.py`.

## What's in the graph

- **Repos**: one hub per repository, arranged on a ring (repos that share libraries sit next to each other)
- **Files**: one node per source file, listing the classes and functions Graphify found in it
- **Shared libraries**: third-party packages imported by at least two repositories (white rings)
- **Links**: file-to-file links aggregated from Graphify's symbol-level calls, imports and references

Vendored code is excluded with a `.graphifyignore` per repo (for example `sam2/` in `medicalvlm` and
`tinyagi/` in `agentscomparison`).

## Regenerating

```bash
python3 -m venv .venv-graphify && .venv-graphify/bin/pip install graphifyy scipy
```

Clone the repos listed in `REPOS` in `build_site_graph.py`, then run Graphify's code-only extraction
(AST, no LLM or API key needed) inside each one:

```bash
cd <repo> && ../.venv-graphify/bin/graphify update .
```

Merge them and rebuild the site data:

```bash
.venv-graphify/bin/graphify merge-graphs */graphify-out/graph.json --out merged.json
```

```bash
.venv-graphify/bin/python scripts/graphify/build_site_graph.py merged.json
```

This writes `pascal-maker-repos.json` (graph + precomputed layout) and `pascal-maker-repos-stats.json`
(the numbers shown on the homepage). The viewer (`graph-viewer.js`) loads the JSON at runtime, so no
build step is needed beyond `yarn build`.

To add a repository, add an entry to `REPOS` (label, colour, description) and include its
`graphify-out/graph.json` in the merge.
