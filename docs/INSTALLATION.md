# Installation Guide

Step-by-step setup for each supported IDE.

---

## Kiro (Full Feature Set)

Kiro supports steering files (rules), hooks (auto-enforcement), and conditional loading.

### Setup

1. Copy the entire `ide-configs/kiro/` folder into your Salesforce project:

```bash
cp -r ide-configs/kiro/steering/ .kiro/steering/
cp -r ide-configs/kiro/hooks/ .kiro/hooks/
```

Or on Windows:

```powershell
Copy-Item -Recurse ide-configs\kiro\steering\ .kiro\steering\
Copy-Item -Recurse ide-configs\kiro\hooks\ .kiro\hooks\
```

2. Open your project in Kiro — rules and hooks load automatically.

### What you get:

- Steering rules loaded in every session (Apex standards, testing, security, deployment)
- Hooks that auto-enforce:
  - Deduplication check before every file write
  - Managed package guard (blocks writes to protected namespaces)
  - Deployment safety (blocks `sf deploy` without `--dry-run`)
  - Apex lint on save (checks quality standards when you save `.cls`/`.trigger` files)

### Customization:

- Edit `.kiro/steering/salesforce-rules.md` to add your org-specific rules
- Add new hooks in `.kiro/hooks/` for additional enforcement
- Use `inclusion: fileMatch` in steering files for conditional loading

---

## Cursor

### Setup

1. Copy the `.cursorrules` file to your project root:

```bash
cp ide-configs/cursor/.cursorrules .cursorrules
```

2. Open your project in Cursor — rules load automatically for every chat and code generation.

### What you get:

- All Salesforce rules applied to every AI interaction
- Apex standards, testing, security, deployment safety, managed package protection

### Customization:

- Edit `.cursorrules` directly to add your org-specific rules
- Add sections at the bottom for team conventions

---

## VS Code + GitHub Copilot

### Setup

1. Create the `.github` folder in your project root (if it doesn't exist):

```bash
mkdir -p .github
cp ide-configs/vscode/.github/copilot-instructions.md .github/copilot-instructions.md
```

2. Copilot reads this file automatically for all chat and inline suggestions.

### What you get:

- Salesforce-aware code suggestions
- Rules applied to Copilot Chat and inline completions

### Customization:

- Edit `.github/copilot-instructions.md` to add your org-specific rules

---

## Windsurf

### Setup

1. Copy the `.windsurfrules` file to your project root:

```bash
cp ide-configs/windsurf/.windsurfrules .windsurfrules
```

2. Open your project in Windsurf — rules load automatically.

### What you get:

- All Salesforce rules applied to Cascade (Windsurf's AI)
- Same coverage as Cursor: Apex, testing, security, deployment

### Customization:

- Edit `.windsurfrules` directly

---

## Claude Code (Anthropic)

### Setup

1. Copy `CLAUDE.md` to your project root:

```bash
cp ide-configs/claude-code/CLAUDE.md CLAUDE.md
```

2. Claude Code reads this file automatically when working in your project.

### What you get:

- All Salesforce rules applied to Claude Code sessions
- Full Apex, testing, security, and deployment coverage

### Customization:

- Edit `CLAUDE.md` directly

---

## Codex (OpenAI)

### Setup

1. Copy `AGENTS.md` to your project root:

```bash
cp ide-configs/codex/AGENTS.md AGENTS.md
```

2. Codex reads this file as agent instructions.

### What you get:

- All Salesforce rules applied to Codex agent sessions
- Full coverage of all rule categories

### Customization:

- Edit `AGENTS.md` directly

---

## Multiple IDEs in One Project

If your team uses different IDEs, you can include ALL config files simultaneously. They don't conflict:

```
your-salesforce-project/
├── .kiro/
│   ├── steering/salesforce-rules.md
│   └── hooks/*.json
├── .github/copilot-instructions.md
├── .cursorrules
├── .windsurfrules
├── CLAUDE.md
├── AGENTS.md
└── force-app/
    └── ...
```

Each IDE reads only its own config file and ignores the others.

---

## Verifying Installation

After setup, test with a simple prompt in your IDE's AI chat:

```
Create an Apex trigger for the Account object that updates a custom field
```

The AI should:

1. Use a TriggerHandler pattern (not inline logic)
2. Include `with sharing`
3. Generate a complete `.trigger` file + `.trigger-meta.xml`
4. Generate the handler class + its meta.xml
5. Generate a test class with bulk tests

If it does all 5, your rules are working correctly.
