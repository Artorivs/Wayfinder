# 问津 · Wayfinder 0.1.0
下载后直接打开 Wayfinder.html。选择争议类型，核对事实，展开情景对照。仅供教学，不处理真实个人资料。
Open Wayfinder.html directly. The single-file build runs offline. External source links require internet access. No server, API keys, telemetry, persistence or inference service.

## Development
Node 24. Run npm ci, npm test, npm run build. For offline UI smoke tests use Python Playwright with its Chromium installed and run python check.py from this folder. Screenshots go to the parent folder. Serve Wayfinder.html as index.html on a static host for a demonstration after review.

rules.ts separates the three prompts and legal summaries from the React view. assess returns 0 for unresolved facts, 1 for a triggered prerequisite and 2 for a negative finding limited to this provision. Inputs use 0 or undefined for unknown, 1 for affirmative and 2 for the specified alternative. The test enumerates 27 combinations. This verifies branching only. Source links are embedded in app.tsx. No inference about general admissibility, limitation periods, special laws or historical cases is supported.

AI assistance covered source discovery, code generation, examples, testing and manual drafting. No independent professional sign-off. Before public release review legal content, rights, accessibility, privacy and deployment obligations. No online hosting or remote model is configured.
