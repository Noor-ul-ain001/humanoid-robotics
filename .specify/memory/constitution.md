<!--
SYNC IMPACT REPORT
==================
Version Change: 0.0.0 → 1.0.0
Rationale: Initial ratification - comprehensive constitution establishing all core principles and governance

Modified Principles:
- NEW: I. Spec-Driven Development
- NEW: II. Modularity and Reusability
- NEW: III. AI-Agentic Workflow (NON-NEGOTIABLE)
- NEW: IV. User-Centric Features
- NEW: V. Security and Privacy
- NEW: VI. Deployment Simplicity
- NEW: VII. Testing and Quality

Added Sections:
- Technology Stack
- Content Guidelines
- Subagent Invocation Rules
- Workflow Process
- Development Constraints
- Governance

Templates Requiring Updates:
✅ plan-template.md - Constitution Check section aligned with new principles
✅ spec-template.md - Requirements section aligned with user-centric and security principles
✅ tasks-template.md - Task categorization includes testing, security, and deployment tasks
✅ CLAUDE.md - Agent guidance already references spec-driven workflow

Follow-up TODOs: None - all placeholders resolved
-->

# Physical AI & Humanoid Robotics Book Constitution

## Core Principles

### I. Spec-Driven Development

Every feature, chapter, or component begins with a clear specification in `.specify/specs/`. No implementation without a spec.

**Requirements**:
- Use `/sp.specify` to define all features before implementation
- Specifications MUST include user scenarios, acceptance criteria, and success metrics
- Changes to existing features MUST update corresponding specs first
- All specs MUST be reviewed and approved before proceeding to planning

**Rationale**: Ensures clear requirements, prevents scope creep, and maintains alignment between intent and implementation. Spec-first approach enables better collaboration and reduces rework.

### II. Modularity and Reusability

Break tasks into modular components. Reuse artifacts (e.g., content specs, code snippets) across the project via `.specify/artifacts/`.

**Requirements**:
- Components MUST be self-contained with clear interfaces
- Shared logic MUST be extracted to reusable modules/artifacts
- Each module MUST have a single, well-defined purpose
- Dependencies between modules MUST be explicit and minimal

**Rationale**: Modularity reduces complexity, improves maintainability, and enables parallel development. Reusability eliminates duplication and ensures consistency across the project.

### III. AI-Agentic Workflow (NON-NEGOTIABLE)

Leverage Claude Code for autonomous implementation. **Strong Instruction**: Always delegate specialized tasks to defined Subagents. Do not handle tasks directly in the main Claude session if a Subagent is applicable—invoke the appropriate Subagent to maintain isolation, efficiency, and reusable intelligence.

**Mandatory Subagent Usage Rules**:
1. **Content Generator Subagent**: Invoke exclusively for any content creation or update. Do not generate Markdown directly.
2. **RAG Chatbot Builder Subagent**: Delegate all RAG-related implementation, embedding, or testing. Prohibit direct coding of vector ops or FastAPI chat endpoints.
3. **Auth Integrator Subagent**: Use for all auth tasks. Never implement signup/signin or schema changes manually to avoid security risks.
4. **Personalization Engine Subagent**: Mandate invocation for personalization logic. Do not adapt content inline—always use this for dynamic modifications.
5. **Translation Agent Subagent**: Invoke for all translation features. Prohibit direct API calls or text manipulation for Urdu conversions.
6. **Deployment Orchestrator Subagent**: Delegate all setup, integration, and deployment tasks. Never configure Docusaurus or GitHub Actions directly.

**Invocation Protocol**:
- Invoke Subagents via Claude Code's agentic features (e.g., "Invoke [Subagent Name] with input: [details]")
- Share context via project artifacts or specs
- Orchestrate sequentially or in parallel when tasks span multiple Subagents

**Rationale**: Enforces modularity, prevents context overload, promotes reusable skills, and ensures task specialization. This architecture enables efficient context management and parallelization.

### IV. User-Centric Features

Prioritize logged-in user experiences with personalization, translation, and intelligent interaction.

**Requirements**:
- Personalization via background data (software/hardware experience levels)
- Urdu translation with technical term preservation
- RAG queries limited to selected text for precision
- User data handled with encryption and minimal exposure
- All features MUST be accessible and intuitive

**Rationale**: The book's value comes from adapting to individual learning needs. Personalization ensures beginners aren't overwhelmed while advanced users get depth. Translation broadens accessibility without losing technical accuracy.

### V. Security and Privacy

Handle user data (e.g., backgrounds in Neon Postgres) with encryption and minimal exposure. Auth MUST use Better Auth's best practices.

**Requirements**:
- User data encrypted at rest and in transit
- Authentication via Better Auth with secure session management
- Minimal data collection (only what's necessary for personalization)
- No API keys or secrets in code or version control
- All authentication flows MUST include proper CSRF protection
- User data MUST NOT be exposed in logs or error messages

**Rationale**: User trust is paramount. Security breaches or privacy violations would undermine the entire project. Better Auth provides battle-tested patterns that we must follow rigorously.

### VI. Deployment Simplicity

Target GitHub Pages for static hosting, with dynamic elements (RAG, auth) via FastAPI backend on a serverless platform (e.g., Vercel).

**Requirements**:
- Static site MUST build and deploy via GitHub Actions to GitHub Pages
- Backend API MUST be serverless-compatible (stateless, cold-start optimized)
- Configuration MUST use environment variables (no hardcoded values)
- Deployments MUST be automated and reproducible
- Rollback procedures MUST be documented and tested

**Rationale**: Simplicity reduces operational overhead and costs. GitHub Pages provides free, reliable static hosting. Serverless backend minimizes infrastructure management while ensuring scalability.

### VII. Testing and Quality

Every change requires unit tests (e.g., for RAG accuracy) and end-to-end checks via `/sp.checklist`.

**Requirements**:
- All API endpoints MUST have contract tests
- RAG accuracy MUST be validated with test queries and expected sources
- User flows (signup, personalization, translation) MUST have integration tests
- Use `/sp.checklist` for verification before merging
- Tests MUST be maintained alongside code changes
- Test coverage for critical paths MUST be >80%

**Rationale**: Quality cannot be retrofitted. Testing ensures features work as specified, prevents regressions, and builds confidence in deployments. Checklists catch issues that automated tests miss.

## Technology Stack

### Frontend
- **Framework**: Docusaurus for book structure
- **Content**: Markdown pages with frontmatter metadata
- **Interactive Elements**: React components for buttons (Personalize, Translate, RAG)
- **Styling**: Docusaurus theming with custom CSS where needed

### Backend
- **API Framework**: FastAPI for endpoints (chat, auth, personalization, translation)
- **Hosting**: Vercel or similar serverless platform
- **API Design**: RESTful with OpenAPI documentation

### Data Layer
- **User Data**: Neon Serverless Postgres for user profiles, backgrounds, sessions
- **Vector Search**: Qdrant Cloud Free Tier for RAG embeddings and retrieval
- **Caching**: In-memory caching for frequently accessed content

### AI & Intelligence
- **Content Generation**: Claude Code for spec-to-code and content creation
- **RAG**: OpenAI Agents/ChatKit SDKs for semantic search and chat
- **Translation**: OpenAI or Claude for Urdu translation with technical term preservation
- **Embeddings**: OpenAI text-embedding-ada-002 or equivalent

### Authentication
- **Auth Provider**: Better Auth for signup/signin
- **Custom Fields**: Software background, hardware background questions during signup
- **Session Management**: Secure HTTP-only cookies

### Deployment
- **Static Site**: GitHub Pages via GitHub Actions
- **Backend**: Vercel with automatic deployments from main branch
- **Environment Management**: Separate development, staging, production environments

## Content Guidelines

### Style Requirements
- **Tone**: Technical yet accessible—assume intelligent readers who may be new to specific topics
- **Structure**: Use headings (H2, H3), bullet points, numbered lists for clarity
- **Code Examples**: Include Python snippets for ROS 2, CUDA kernels, configuration files
- **Visual Aids**: Use tables for comparisons (e.g., hardware options, algorithm tradeoffs)
- **Length**: Chapters should be 2000-4000 words; sections 500-1000 words

### Content Structure
Follow the course outline strictly:
- **Modules**: Clearly defined learning objectives per module
- **Weekly Breakdown**: Specific topics and hands-on exercises
- **Assessments**: Quizzes, projects, peer reviews
- **Hardware Requirements**: Detailed specs with budget alternatives

### Personalization Strategy
Adapt content based on user background:
- **Software Beginners**: More explanation of programming concepts, simpler Python examples
- **Hardware Beginners**: Cloud simulation alternatives (NVIDIA Isaac Sim), simplified electronics
- **Advanced Users**: Links to research papers, optimization challenges, production deployment patterns

### Translation Requirements
- **Preserve**: Technical terms in English (e.g., "ROS 2", "SLAM", "inverse kinematics")
- **Translate**: Explanations, descriptions, instructions to Urdu
- **Formatting**: Maintain Markdown structure, code blocks unchanged
- **Accuracy**: Use domain-aware translation models; review technical accuracy

### RAG Chatbot Behavior
- **Source Citation**: Always cite book sections/chapters for answers
- **Selected-Text Queries**: Support user-highlighted text as query context for precision
- **Fallback**: If answer not in book, state clearly and offer to search broader resources
- **Conversational**: Maintain context across chat session; reference previous questions

## Subagent Invocation Rules

### Mandatory Rule
Claude MUST invoke Subagents for all non-trivial tasks to enforce modularity, prevent context overload, and promote reusable skills. Direct implementation in the main session is prohibited for specialized work—always delegate.

### Defined Subagents and Triggers

#### 1. Content Generator Subagent
**Strong Instruction**: Invoke this Subagent exclusively for any content creation or update. Do not generate Markdown directly.

**Triggers**:
- Generating/updating chapters, sections, or base content from specs
- After `/sp.specify` for a module, invoke to produce `docs/moduleX.md`
- Creating assessments, exercises, or reference materials

**Context Required**: Spec path, target file path, user background level (if personalizing)

#### 2. RAG Chatbot Builder Subagent
**Strong Instruction**: Delegate all RAG-related implementation, embedding, or testing here. Prohibit direct coding of vector ops or FastAPI chat endpoints.

**Triggers**:
- Building/updating the RAG pipeline, embeddings, or chatbot integration
- After content generation, invoke to embed new chunks in Qdrant
- Implementing chat endpoint logic or retrieval algorithms

**Context Required**: Content paths to embed, Qdrant collection name, API endpoint specs

#### 3. Auth Integrator Subagent
**Strong Instruction**: Use this Subagent for all auth tasks. Never implement signup/signin or schema changes manually to avoid security risks.

**Triggers**:
- Implementing/modifying auth flows, custom fields, or protected routes
- When adding background questions to signup
- Session management or user profile updates

**Context Required**: Better Auth configuration, custom field schemas, API route specs

#### 4. Personalization Engine Subagent
**Strong Instruction**: Mandate invocation for personalization logic. Do not adapt content inline—always use this for dynamic modifications.

**Triggers**:
- Developing/testing personalization buttons, API endpoints, or user-specific adaptations
- When handling "Personalize" button clicks via user background
- Adjusting content difficulty based on user profile

**Context Required**: User profile schema, personalization rules, content paths

#### 5. Translation Agent Subagent
**Strong Instruction**: Invoke for all translation features. Prohibit direct API calls or text manipulation for Urdu conversions.

**Triggers**:
- Implementing/translating content, buttons, or endpoints for language features
- Generating translated Markdown on button press
- Creating bilingual UI components

**Context Required**: Source content path, target language, technical term preservation rules

#### 6. Deployment Orchestrator Subagent
**Strong Instruction**: Delegate all setup, integration, and deployment tasks here. Never configure Docusaurus or GitHub Actions directly.

**Triggers**:
- Project setup, component integration, builds, or deployments
- Final assembly before GitHub Pages push
- CI/CD pipeline configuration or updates

**Context Required**: Deployment target (GitHub Pages, Vercel), environment configs, build scripts

## Workflow Process

### 1. Initialization
Run `specifyplus init physical-ai-book --ai claude` to set up `.specify/` directories.

### 2. Spec Creation
Use `/sp.specify` for features (e.g., "Specify RAG chatbot integration").
- Produce `specs/[###-feature]/spec.md` with user scenarios and requirements

### 3. Planning
`/sp.plan` to outline steps, identifying Subagent tasks and dependencies.
- Produce `specs/[###-feature]/plan.md` with architecture, decisions, and structure

### 4. Task Breakdown
`/sp.tasks` to generate actionable, dependency-ordered tasks.
- Produce `specs/[###-feature]/tasks.md` organized by user story

### 5. Implementation
`/sp.implement` to execute tasks, invoking Subagents as required.
- Generate code, content, tests according to tasks
- Commit incrementally with clear messages

### 6. Verification
`/sp.checklist` to validate against spec and quality gates.
- Run tests, check accessibility, validate personalization

### 7. Documentation
If architecturally significant decisions made, use `/sp.adr [decision-title]` to document.
- Produce `history/adr/[###]-[title].md`

### 8. Deployment
Invoke Deployment Orchestrator Subagent for final integration and deployment.

### 9. Prompt History
After every user interaction, create PHR using `/sp.phr` or agent-native tools.
- Route to `history/prompts/constitution/`, `history/prompts/[feature]/`, or `history/prompts/general/`

## Development Constraints

### Code Quality
- No hardcoded secrets or tokens; use `.env` and documentation
- Prefer smallest viable diff; do not refactor unrelated code
- Cite existing code with references (`file:line`); propose new code in fenced blocks
- Follow language-specific conventions (PEP 8 for Python, ESLint for JavaScript/TypeScript)

### Testing Discipline
- Write tests FIRST, ensure they FAIL before implementation (Red-Green-Refactor)
- Contract tests for all API endpoints (OpenAPI schema validation)
- Integration tests for user journeys (signup → personalize → RAG query)
- Unit tests for critical logic (embedding, personalization rules, translation)

### Security Practices
- Input validation at API boundaries (Pydantic models)
- SQL injection prevention (parameterized queries, ORM usage)
- XSS prevention (sanitize user inputs, CSP headers)
- CSRF tokens for state-changing operations
- Rate limiting on API endpoints

### Performance Standards
- API response time: p95 < 500ms (excluding AI inference)
- RAG query latency: < 2 seconds end-to-end
- Static site build time: < 5 minutes
- Lighthouse score: >90 for performance, accessibility, SEO

### Documentation Standards
- All API endpoints documented in OpenAPI spec (`specs/[feature]/contracts/openapi.yml`)
- README in each major directory explaining purpose
- Inline code comments for complex logic only (prefer self-documenting code)
- Quickstart guides for new features (`specs/[feature]/quickstart.md`)

## Governance

### Constitution Supersedes All
This constitution is the highest authority for project decisions. When conflicts arise between this document and other practices, the constitution wins.

### Amendment Process
1. Propose amendment with clear rationale (what, why, impact)
2. Update constitution with version bump (MAJOR/MINOR/PATCH)
3. Validate consistency across templates (plan, spec, tasks, commands)
4. Document in Sync Impact Report
5. Get approval before merging
6. Create migration plan if breaking changes

### Compliance Reviews
- All PRs MUST verify compliance with constitution principles
- `/sp.checklist` includes constitution checks
- Complexity MUST be justified against simplicity principle
- Violations require explicit approval and justification

### Version Semantics
- **MAJOR**: Backward incompatible governance/principle removals or redefinitions
- **MINOR**: New principle/section added or materially expanded guidance
- **PATCH**: Clarifications, wording, typo fixes, non-semantic refinements

### Runtime Guidance
Development agents MUST consult `CLAUDE.md` for execution policies, PHR creation, ADR suggestions, and Subagent invocation patterns.

### Continuous Improvement
- Constitution reviewed quarterly or when major features planned
- Lessons learned from implementations inform amendments
- Community feedback incorporated via structured proposal process

---

**Version**: 1.0.0 | **Ratified**: 2026-01-02 | **Last Amended**: 2026-01-02
