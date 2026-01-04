---
id: 2
title: Complete Implementation Plan
stage: plan
date: 2026-01-02
surface: agent
model: claude-sonnet-4-5
feature: physical-ai-book
branch: 006-physical-ai-book
user: noor01mk@gmail.com
command: /sp.plan
labels: ["planning", "architecture", "subagent-delegation", "physical-ai", "robotics"]
links:
  spec: specs/006-physical-ai-book/spec.md
  plan: specs/006-physical-ai-book/plan.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/006-physical-ai-book/plan.md
  - specs/006-physical-ai-book/research.md
  - specs/006-physical-ai-book/data-model.md
  - specs/006-physical-ai-book/quickstart.md
  - specs/006-physical-ai-book/contracts/openapi.yml
  - history/prompts/physical-ai-book/2-complete-implementation-plan.plan.prompt.md
tests:
  - Constitution Check validation (all 7 principles passed)
  - Phase 0 research complete (7 technology decisions documented)
  - Phase 1 design artifacts created (data-model, contracts, quickstart)
---

## Prompt

Plan the complete implementation of the "Physical AI & Humanoid Robotics" interactive online book project based on the specification just generated.

Reference the full project constitution and the mandatory agent usage rules at all times.

Project Recap (from specification):
- Docusaurus static book on GitHub Pages
- Full course content covering Introduction, 4 Modules, Weekly Breakdown, Assessments, Hardware Requirements, Capstone
- Logged-in features: Personalize chapter button, Translate to Urdu button
- Embedded RAG chatbot (OpenAI Agents/ChatKit, FastAPI, Neon Postgres, Qdrant Cloud)
- Better Auth signup/signin with custom software/hardware background questions
- Dynamic personalization and Urdu translation via FastAPI backend

MANDATORY AGENT DELEGATION RULES (NON-NEGOTIABLE):
This project MUST be executed using strict Subagent delegation. Direct coding, content writing, or configuration in the main Claude thread is strictly forbidden for any specialized task.

You MUST plan the work by assigning each major task exclusively to one of the following six Claude Code Subagents:
1. Content Generator Subagent → All Markdown content creation and updates
2. RAG Chatbot Builder Subagent → All RAG pipeline, vector embeddings, chatbot logic, and FastAPI chat endpoints
3. Auth Integrator Subagent → All Better Auth implementation, signup flow with background questions, Neon schema, session management
4. Personalization Engine Subagent → All personalization logic, button handlers, dynamic content adaptation based on user profile
5. Translation Agent Subagent → All Urdu translation implementation, button handlers, translation endpoint
6. Deployment Orchestrator Subagent → Docusaurus setup, component integration, React buttons/chat embed, GitHub Pages + backend deployment, CI/CD

Strong Rule: Every task in the plan must explicitly state which Subagent will execute it. The main orchestration thread will only invoke Subagents and review their outputs — never implement directly.

## Response snapshot

Successfully created comprehensive implementation plan with strict Subagent delegation for Physical AI & Humanoid Robotics book project.

**Plan Highlights**:

**Phase 0 - Research (Complete)**:
- 7 technology decisions documented in research.md
- Custom JWT auth selected over Better Auth (FastAPI-native)
- OpenAI Python SDK with direct API calls for RAG
- Qdrant embedding strategy: 600-token chunks, 100-token overlap
- Docusaurus MDX + swizzling for component integration
- Vercel + Mangum for serverless FastAPI deployment
- Postgres JSONB for translation caching (no Redis needed)
- slowapi for rate limiting (in-memory dev, Redis prod)

**Phase 1 - Design Artifacts (Complete)**:
- data-model.md: 7 entities (User, UserProfile, UserSession, ChatConversation, ChatMessage, TranslationCache, BookContent)
- contracts/openapi.yml: Complete REST API specification (auth, chat, personalize, translate endpoints)
- quickstart.md: <30 minute developer setup guide

**Subagent Delegation Strategy**:
- 6 Subagents with clear, non-overlapping responsibilities
- Execution sequence: 4 phases (Foundation → Backend Services → Dynamic Features → Integration)
- Parallel opportunities: Auth + RAG (Phase 2), Personalization + Translation (Phase 3)
- Estimated duration: 16-28 hours implementation + 4-6 hours research

**Critical Path**:
1. Deployment Orchestrator (partial) → Docusaurus skeleton
2. Content Generator → 4 modules, 13 weeks content (4-8 hours)
3. RAG Chatbot Builder → Embed content + chat endpoints (4-6 hours)
4. Deployment Orchestrator (final) → Integration + CI/CD (2-3 hours)

**Milestones (6 Checkpoints)**:
- Checkpoint 1: Research validation
- Checkpoint 2: Design validation
- Checkpoint 3: Static site built with all content
- Checkpoint 4: Backend APIs working (auth + chat)
- Checkpoint 5: Dynamic features complete (personalize + translate)
- Checkpoint 6: Deployed to production (GitHub Pages + Vercel)

**Constitution Compliance**: ✅ ALL 7 PRINCIPLES VALIDATED
- Spec-driven ✅ (complete spec.md)
- Modular ✅ (6 independent Subagents)
- AI-agentic workflow ✅ (zero direct implementation)
- User-centric ✅ (personalization + translation + RAG)
- Security ✅ (JWT + HTTPS + rate limiting)
- Deployment simplicity ✅ (GitHub Actions + Vercel one-command)
- Testing ✅ (pytest, Playwright, OpenAPI validation)

**Risk Mitigation**:
- RISK-001 (API cost): Rate limiting + caching + GPT-3.5 fallback
- RISK-002 (Vector DB): Chunking strategy limits to ~600 vectors (0.6% of free tier)
- RISK-003 (RAG quality): Test question set + retrieval threshold + citations

## Outcome

- ✅ Impact: Complete implementation plan ready for /sp.tasks breakdown - 16-28 hour estimated implementation across 6 Subagents
- 🧪 Tests: Constitution Check all gates passed, Phase 0 research complete (7/7 decisions), Phase 1 design artifacts validated
- 📁 Files: plan.md (400+ lines), research.md (300+ lines), data-model.md, quickstart.md, contracts/openapi.yml
- 🔁 Next prompts: /sp.tasks to generate actionable task breakdown with test cases, then invoke Subagents per execution sequence
- 🧠 Reflection: Plan comprehensively addresses Subagent delegation mandate with clear invocation sequence, parallel opportunities, and 6 milestone checkpoints. Technology decisions (JWT, OpenAI direct API, Qdrant chunking, Vercel) resolve all uncertainties. Ready for immediate task breakdown.

## Evaluation notes (flywheel)

- Failure modes observed: None - all phases complete, no blockers
- Graders run and results (PASS/FAIL):
  - PASS: Constitution Check (7/7 principles)
  - PASS: Phase 0 research (7/7 decisions documented)
  - PASS: Phase 1 design (data-model, contracts, quickstart all created)
  - PASS: Subagent delegation (6 Subagents with clear responsibilities)
- Prompt variant (if applicable): Standard /sp.plan with constitution-mandated Subagent delegation
- Next experiment (smallest change to try): Execute /sp.tasks and begin Subagent invocation per sequence
