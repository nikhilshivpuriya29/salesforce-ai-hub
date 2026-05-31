# Salesforce AI Hub

> Open-source AI-assisted development framework for Salesforce teams. Works with **any AI-powered IDE** — Kiro, Cursor, VS Code + Copilot, Windsurf, Claude Code, Codex, and more.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

---

## The Problem

Salesforce developers using AI coding assistants face these issues daily:

- **AI generates code that doesn't compile** — wrong API names, deprecated methods, invalid metadata
- **No enforcement of org-specific patterns** — AI ignores your TriggerHandler framework, naming conventions, and security rules
- **Duplicate components** — AI creates new classes/fields without checking what already exists
- **Dangerous deployments** — AI runs `sf deploy` without `--dry-run`, pushing untested code to production
- **Managed package violations** — AI tries to modify `vlocity_cmt__`, `FSL__`, `SBQQ__` components directly
- **Inconsistent quality** — every developer gets different AI behavior, no shared standards

## The Solution

A **plug-and-play rules framework** that makes your AI assistant Salesforce-aware. Drop it into your project and every AI tool instantly knows:

- Your coding standards (Apex, LWC, OmniStudio, Flows)
- Your deployment safety rules (never auto-deploy, always dry-run first)
- Your org's patterns (check before creating, follow existing conventions)
- Your security requirements (FLS/CRUD checks, no SOQL injection, bulkification)

---

## Quick Start

### 1. Clone this repo

```bash
git clone https://github.com/nikhilshivpuriya29/salesforce-ai-hub.git
```

### 2. Copy the config for your IDE

Each IDE has its own folder under `ide-configs/`. Copy the relevant file(s) into your Salesforce project root:

| IDE                   | File to Copy                                         | Destination                           |
| --------------------- | ---------------------------------------------------- | ------------------------------------- |
| **Kiro**              | `ide-configs/kiro/` (entire folder)                  | `.kiro/` in your project              |
| **Cursor**            | `ide-configs/cursor/.cursorrules`                    | `.cursorrules` in your project root   |
| **VS Code + Copilot** | `ide-configs/vscode/.github/copilot-instructions.md` | `.github/copilot-instructions.md`     |
| **Windsurf**          | `ide-configs/windsurf/.windsurfrules`                | `.windsurfrules` in your project root |
| **Claude Code**       | `ide-configs/claude-code/CLAUDE.md`                  | `CLAUDE.md` in your project root      |
| **Codex (OpenAI)**    | `ide-configs/codex/AGENTS.md`                        | `AGENTS.md` in your project root      |

### 3. Start coding

Your AI assistant now follows Salesforce best practices automatically. Try:

- "Create an Apex trigger for Account"
- "Generate a test class for MyService.cls"
- "Build an LWC component for case management"

---

## What's Included

### Core Rules (all IDEs get these)

| Rule Category         | What It Enforces                                                             |
| --------------------- | ---------------------------------------------------------------------------- |
| **Apex Standards**    | TriggerHandler pattern, bulkification, FLS/CRUD, no SOQL in loops            |
| **Testing Standards** | 85%+ coverage, negative tests, `Test.startTest()`/`stopTest()`, `@TestSetup` |
| **Security**          | No SOQL injection, no hardcoded IDs, `with sharing` by default               |
| **Deployment Safety** | Never auto-deploy, always `--dry-run` first, complete `package.xml`          |
| **Managed Packages**  | Block modifications to `vlocity_cmt__`, `FSL__`, `SBQQ__` namespaces         |
| **Deduplication**     | Check existing components before creating new ones                           |
| **Code Quality**      | No `System.debug()` in production, methods <=50 lines, complexity <=10       |
| **LWC/Aura**          | Wire service patterns, navigation, accessibility, event handling             |
| **OmniStudio**        | OmniScript, Integration Procedures, DataRaptors, FlexCards                   |
| **Metadata**          | Correct `*-meta.xml` generation, API version consistency                     |

### IDE-Specific Features

| Feature                | Kiro | Cursor | Copilot | Windsurf | Claude Code | Codex |
| ---------------------- | ---- | ------ | ------- | -------- | ----------- | ----- |
| Steering rules         | Yes  | Yes    | Yes     | Yes      | Yes         | Yes   |
| Auto-enforcement hooks | Yes  | No     | No      | No       | No          | No    |
| Conditional loading    | Yes  | No     | No      | No       | No          | No    |
| Phase-gate workflow    | Yes  | Yes    | Yes     | Yes      | Yes         | Yes   |

> **Note**: Kiro has the richest feature set (hooks, conditional steering, MCP). Other IDEs get the same rules as a single instruction file.

---

## Repository Structure

```
salesforce-ai-hub/
├── ide-configs/
│   ├── kiro/                    <- Full Kiro config (steering + hooks)
│   │   ├── steering/
│   │   │   ├── salesforce-rules.md
│   │   │   ├── apex-standards.md
│   │   │   ├── deployment-safety.md
│   │   │   └── response-quality.md
│   │   └── hooks/
│   │       ├── deduplication-check.json
│   │       ├── managed-package-guard.json
│   │       ├── block-auto-deploy.json
│   │       └── lint-apex-on-save.json
│   ├── cursor/
│   │   └── .cursorrules
│   ├── vscode/
│   │   └── .github/
│   │       └── copilot-instructions.md
│   ├── windsurf/
│   │   └── .windsurfrules
│   ├── claude-code/
│   │   └── CLAUDE.md
│   └── codex/
│       └── AGENTS.md
├── docs/
│   ├── INSTALLATION.md          <- Detailed setup per IDE
│   ├── CUSTOMIZATION.md         <- How to add your own rules
│   └── EXAMPLES.md              <- Before/after examples
├── CONTRIBUTING.md
├── LICENSE
├── CHANGELOG.md
└── README.md
```

---

## Customization

### Adding your own rules

1. Fork this repo
2. Edit the rules file for your IDE (e.g., `.cursorrules`)
3. Add your org-specific patterns:
   - Custom naming conventions
   - Specific managed packages to protect
   - Your trigger framework class name
   - Your API version
4. Commit and share with your team

### Extending for your team

```
# In your .cursorrules or equivalent, add:

## Our Org-Specific Rules
- API Version: 62.0
- Trigger Framework: TriggerHandler.cls (in force-app/main/default/classes/)
- Naming: {Object}TriggerHandler, {Object}Service, {Object}Selector
- Protected namespaces: vlocity_cmt__, nCino__, SBQQ__
```

---

## Contributing

We welcome contributions from the Salesforce community! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

**Ways to contribute:**

- Add rules for new Salesforce features (Einstein, Data Cloud, Agentforce)
- Improve existing rules based on your experience
- Add support for additional IDEs
- Share examples of AI-generated code improvements
- Report issues where AI still generates bad Salesforce code

---

## Why This Exists

AI coding assistants are powerful but generic. They don't know:

- That `Database.query('SELECT ... ' + userInput)` is a SOQL injection vulnerability
- That triggers need a handler pattern to be testable and maintainable
- That `without sharing` is a security risk unless explicitly justified
- That managed package components can't be modified directly
- That deploying without `--dry-run` can break a production org

This framework bridges that gap. It's the collective knowledge of Salesforce developers, encoded as AI instructions.

---

## License

MIT — use it, modify it, share it. See [LICENSE](LICENSE) for details.

---

## Star History

If this helps your team, give it a star — it helps others find it too.

---

**Created by:** [Nikhil Shivpuriya](https://github.com/nikhilshivpuriya29) | [LinkedIn](https://www.linkedin.com/in/nikhilshivpuriya/)
