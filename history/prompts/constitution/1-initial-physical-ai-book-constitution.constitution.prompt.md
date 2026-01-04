---
id: 1
title: Initial Physical AI Book Constitution
stage: constitution
date: 2026-01-02
surface: agent
model: claude-sonnet-4-5
feature: none
branch: 006-physical-ai-book
user: noor01mk@gmail.com
command: /sp.constitution
labels: ["constitution", "governance", "physical-ai", "robotics", "spec-driven"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - .specify/memory/constitution.md
  - history/prompts/constitution/1-initial-physical-ai-book-constitution.constitution.prompt.md
tests:
  - Template consistency validated across plan, spec, tasks templates
  - All placeholders resolved and verified
---

## Prompt

```text
Project Constitution for Physical AI & Humanoid Robotics Book
Overview
This constitution defines the core principles, guidelines, and processes for developing the "Physical AI & Humanoid Robotics" book project using Spec-Kit Plus. The project is an AI/spec-driven book built with Docusaurus, deployed to GitHub Pages, incorporating an integrated RAG chatbot, authentication via Better Auth, user personalization based on background, and on-demand translation to Urdu. Content is generated from the provided course outline, focusing on embodied intelligence, ROS 2, Gazebo, NVIDIA Isaac, and related topics.
All development must adhere to spec-driven workflows: Start with /sp.specify to define specs, /sp.plan for planning, /sp.implement for code/content generation, and /sp.checklist for verification. Reusable intelligence is achieved through Claude Code Subagents and Agent Skills, which must be invoked as per the rules below.
Core Principles

Spec-Driven Development: Every feature, chapter, or component begins with a clear specification in .specify/specs/. No implementation without a spec.
Modularity and Reusability: Break tasks into modular components. Reuse artifacts (e.g., content specs, code snippets) across the project via .specify/artifacts/.
AI-Agentic Workflow: Leverage Claude Code for autonomous implementation. Strong Instruction: Always delegate specialized tasks to defined Subagents. Do not handle tasks directly in the main Claude session if a Subagent is applicable—invoke the appropriate Subagent to maintain isolation, efficiency, and reusable intelligence. This ensures context management, parallelization, and task specialization.
User-Centric Features: Prioritize logged-in user experiences: Personalization via background data, Urdu translation, and RAG queries limited to selected text.
Security and Privacy: Handle user data (e.g., backgrounds in Neon Postgres) with encryption and minimal exposure. Auth must use Better Auth's best practices.
Deployment Simplicity: Target GitHub Pages for static hosting, with dynamic elements (RAG, auth) via FastAPI backend on a serverless platform (e.g., Vercel).
Testing and Quality: Every change requires unit tests (e.g., for RAG accuracy) and end-to-end checks via /sp.checklist.

Technology Stack

Frontend: Docusaurus for book structure (Markdown pages, React components for buttons/embeds).
Backend: FastAPI for API endpoints (chat, auth, personalization, translation).
Database: Neon Serverless Postgres for user data and sessions.
Vector DB: Qdrant Cloud Free Tier for RAG embeddings.
AI Tools: OpenAI Agents/ChatKit SDKs for RAG and translation; Claude Code for spec-to-code.
Auth: Better Auth for signup/signin, with custom questions for software/hardware background.
Deployment: GitHub Pages for static site; separate hosting for backend.

Content Guidelines

Style: Technical yet accessible. Use headings, bullet points, code snippets (e.g., Python for ROS 2). Include tables for comparisons (e.g., hardware options).
Structure: Follow the course outline: Modules, Weekly Breakdown, Assessments, Hardware Requirements.
Personalization: Adapt based on user background (e.g., simplify for beginners, add cloud alternatives for low hardware).
Translation: Preserve technical terms in English; translate explanations to Urdu accurately.
RAG Chatbot: Answers must cite book sources; support selected-text queries for precision.

Strong Instructions for Using Agents
Mandatory Rule: Claude must invoke Subagents for all non-trivial tasks to enforce modularity, prevent context overload, and promote reusable skills. Direct implementation in the main session is prohibited for specialized work—always delegate. Subagents are defined with specific triggers (see below). Invoke them via Claude Code's agentic features (e.g., "Invoke [Subagent Name] with input: [details]"). Share context via project artifacts or specs. If a task spans multiple Subagents, orchestrate sequentially or in parallel.
Defined Subagents and Invocation Rules

Content Generator SubagentStrong Instruction: Invoke this Subagent exclusively for any content creation or update. Do not generate Markdown directly.
Trigger: Generating/updating chapters, sections, or base content from specs.
Example: After /sp.specify for a module, invoke to produce docs/moduleX.md.

RAG Chatbot Builder SubagentStrong Instruction: Delegate all RAG-related implementation, embedding, or testing here. Prohibit direct coding of vector ops or FastAPI chat endpoints.
Trigger: Building/updating the RAG pipeline, embeddings, or chatbot integration.
Example: After content generation, invoke to embed new chunks in Qdrant.

Auth Integrator SubagentStrong Instruction: Use this Subagent for all auth tasks. Never implement signup/signin or schema changes manually to avoid security risks.
Trigger: Implementing/modifying auth flows, custom fields, or protected routes.
Example: When adding background questions to signup.

Personalization Engine SubagentStrong Instruction: Mandate invocation for personalization logic. Do not adapt content inline—always use this for dynamic modifications.
Trigger: Developing/testing personalization buttons, API endpoints, or user-specific adaptations.
Example: When handling "Personalize" button clicks via user background.

Translation Agent SubagentStrong Instruction: Invoke for all translation features. Prohibit direct API calls or text manipulation for Urdu conversions.
Trigger: Implementing/translating content, buttons, or endpoints for language features.
Example: Generating translated Markdown on button press.

Deployment Orchestrator SubagentStrong Instruction: Delegate all setup, integration, and deployment tasks here. Never configure Docusaurus or GitHub Actions directly.
Trigger: Project setup, component integration, builds, or deployments.
Example: Final assembly before GitHub Pages push.


Workflow Process

Initialization: Run specifyplus init physical-ai-book --ai claude to set up .specify/ directories.
Spec Creation: Use /sp.specify for features (e.g., "Specify RAG chatbot integration").
Planning: /sp.plan to outline steps, identifying Subagent tasks [truncated]
```

## Response snapshot

Successfully created the Physical AI & Humanoid Robotics Book Constitution v1.0.0. The constitution establishes seven core principles (Spec-Driven Development, Modularity and Reusability, AI-Agentic Workflow, User-Centric Features, Security and Privacy, Deployment Simplicity, Testing and Quality) and defines comprehensive governance for the project. All placeholders have been resolved and filled with concrete values based on the provided input.

Key sections include:
- 7 Core Principles with requirements and rationale
- Complete Technology Stack specification (Docusaurus, FastAPI, Neon Postgres, Qdrant, Better Auth, etc.)
- Content Guidelines for style, structure, personalization, translation, and RAG chatbot behavior
- 6 Subagent Invocation Rules with triggers and context requirements
- Workflow Process with 9-step development cycle
- Development Constraints covering code quality, testing, security, performance, and documentation
- Governance framework with amendment process, compliance reviews, and version semantics

## Outcome

- ✅ Impact: Initial constitution ratified v1.0.0 establishing complete governance framework for Physical AI & Humanoid Robotics Book project
- 🧪 Tests: Template consistency validated - plan-template.md, spec-template.md, tasks-template.md all aligned with new principles
- 📁 Files: Created .specify/memory/constitution.md (374 lines) with Sync Impact Report embedded
- 🔁 Next prompts: /sp.specify for first feature (likely RAG chatbot or content module), /sp.plan to begin architecture
- 🧠 Reflection: Constitution comprehensively addresses all user requirements including mandatory Subagent delegation, technology choices, and governance processes. All seven principles are testable and actionable.

## Evaluation notes (flywheel)

- Failure modes observed: None - all placeholders successfully resolved without ambiguity
- Graders run and results (PASS/FAIL): PASS - Constitution Check template alignment, PASS - No unresolved placeholders, PASS - Version semantics correct
- Prompt variant (if applicable): Standard /sp.constitution command with comprehensive user input
- Next experiment (smallest change to try): None needed - constitution complete and ready for use
