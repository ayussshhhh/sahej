# Sahej

A personal knowledge management application for capturing, organizing, and recalling saved links and related content. The first MVP receives shared links and prioritizes manual categories/tags, lists, personal notes/memories, and the application structure/UI. Metadata/detail extraction, tool integrations, automatic organization, and AI follow after the base is complete. Controlled sharing remains subject to scope decisions; AI trip generation and planning follow after the base application is complete.

The project is in product definition. Mineral Index is the adopted first-MVP visual direction. AI trip-planning decisions do not block the base MVP; manual-first organization is confirmed and enrichment/tool/AI integrations are deferred. The MVP targets Android and iOS using React Native + Expo + TypeScript (strict). Web and Desktop are deferred to post-MVP Phase 2. The product specification is a draft awaiting approval; other stack decisions and the implementation plan remain open.

## Product and design documents

- [Agent instructions](AGENTS.md) and [Claude Code instructions](CLAUDE.md): shared engineering rules, commands, and workflow conventions.
- [Product specification](docs/product-spec.md): requirements, workflows, permissions, data handling, acceptance criteria, and open decisions.
- [Decisions log](docs/decisions.md): open product and technical decisions tracked before implementation.
- [Design system](docs/design-system.md): adopted Mineral Index tokens, screen patterns, and component rules.

## Directory structure

```text
Sahej/
├── .gitattributes          # Text normalization and Markdown line endings
├── .gitignore              # Local artifacts, secrets, and generated output
├── AGENTS.md               # Shared agent instructions (Codex)
├── CLAUDE.md               # Claude Code instructions (@AGENTS.md)
├── README.md               # Project entry point
└── docs/                   # Product specs, decisions, and design guidelines
    ├── product-spec.md
    ├── decisions.md
    └── design-system.md
```

Application, test, and tooling directories will be introduced when the implementation approach is approved. Git tracks files, so placeholder directories are unnecessary.

## Repository conventions

- Use `main` as the primary branch and short-lived branches for focused changes.
- Keep commits small and describe their purpose clearly.
- Review `git status` and the staged diff before committing.
- Keep reference binaries, generated build output, credentials, and local environment files out of Git.
- Commit only sanitized environment templates, such as `.env.example`.
- Update documentation links when files move.
