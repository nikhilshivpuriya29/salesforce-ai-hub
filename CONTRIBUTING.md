# Contributing to Salesforce AI Hub

Thank you for your interest in contributing! This project thrives on community input from Salesforce developers who use AI tools daily.

---

## How to Contribute

### 1. Report Issues

Found a case where AI still generates bad Salesforce code despite the rules? Open an issue with:

- Which IDE you're using (Kiro, Cursor, Copilot, etc.)
- What you asked the AI to do
- What it generated (the bad output)
- What it should have generated (the correct output)

### 2. Suggest New Rules

If you've discovered a pattern where AI consistently makes mistakes in Salesforce development:

1. Open an issue describing the problem
2. Propose the rule that would prevent it
3. Include a before/after example

### 3. Submit Pull Requests

#### For rule improvements:

1. Fork the repo
2. Edit the relevant IDE config file(s)
3. Update ALL IDE configs if the rule is universal (keep them in sync)
4. Submit a PR with a clear description of what the rule prevents

#### For new IDE support:

1. Fork the repo
2. Create a new folder under `ide-configs/{ide-name}/`
3. Port the core rules into that IDE's instruction format
4. Add setup instructions to `docs/INSTALLATION.md`
5. Submit a PR

### 4. Share Examples

Real-world before/after examples are incredibly valuable:

1. Add your example to `docs/EXAMPLES.md`
2. Show the AI output WITHOUT rules vs WITH rules
3. Explain why the "with rules" version is better

---

## Rule Sync Policy

All IDEs must have equivalent rules. When you add or modify a rule:

| File                      | Must also update                         |
| ------------------------- | ---------------------------------------- |
| `.cursorrules`            | All other IDE configs with the same rule |
| `CLAUDE.md`               | All other IDE configs with the same rule |
| `AGENTS.md`               | All other IDE configs with the same rule |
| `.windsurfrules`          | All other IDE configs with the same rule |
| `copilot-instructions.md` | All other IDE configs with the same rule |
| Kiro steering files       | Summarize in other IDE configs           |

The Kiro config is the most detailed (supports hooks + conditional loading). Other IDEs get a consolidated version of the same rules.

---

## Code of Conduct

- Be respectful and constructive
- Focus on improving AI-assisted Salesforce development for everyone
- No proprietary code or org-specific secrets in examples
- Credit original authors when building on their work

---

## Questions?

Open a Discussion on GitHub or reach out to [@nikhilshivpuriya29](https://github.com/nikhilshivpuriya29).
