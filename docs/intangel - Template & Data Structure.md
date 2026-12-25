# intangel – Interview Template & Data Structure
**Version:** 1.0 – Planning Baseline  
**Template:** Software Project Manager – Competency & Business Interview

## 1. Product Concept

Intangel cung cấp các interview preparation templates được soạn sẵn theo từng Role và Interview Focus.

User áp dụng Template để tạo Profile riêng, sau đó customize nội dung và sử dụng Profile trên View Board trong buổi phỏng vấn.

Template cần comprehensive, cung cấp đầy đủ nội dung hữu ích để user chủ động lựa chọn, thêm, xóa hoặc chỉnh sửa theo nhu cầu.

## 2. Data Structure

Cấu trúc phân cấp:

```text
Template
  └── Phases
        └── Groups
              └── Items
```

### Template
- Được Intangel xây dựng và quản lý.
- Mỗi Template phục vụ một Role và Interview Focus cụ thể.
- Template hiện tại: **Software Project Manager – Competency & Business Interview**.

### Profile
- User tạo Profile bằng cách áp dụng Template.
- Profile là bản độc lập, không phụ thuộc vào thay đổi của Template gốc.
- User có thể customize toàn bộ Phases, Groups và Items.
- User có thể tạo nhiều Profiles cho cùng một công ty hoặc vị trí, tương ứng với từng interview round.

Ví dụ:
- ABC – Software PM – Round 1: Competencies & Business
- ABC – Software PM – Round 2: Technical & Delivery
- ABC – Software PM – Round 3: Leadership & Culture
- ABC – Software PM – Round 4: Salary & Negotiation

## 3. Phases & Groups

### Phase 1 – Preparation

| # | Group | Scope |
|---|---|---|
| 1 | Company Research | Company, products, industry, business model, market |
| 2 | JD Analysis & Assessment | Responsibilities, required competencies, experience matching, skill gaps |
| 3 | Interview Strategy | Key messages, strengths, relevant experience and stories |
| 4 | Interview Appointment & Setup | Schedule, format, location/link, interviewer, equipment |
| 5 | Personal Preparation | CV, portfolio, attire, interview environment, practice |

### Phase 2 – During

| # | Group | Scope |
|---|---|---|
| 1 | Opening & Introduction | Greeting, self-introduction, first impression |
| 2 | Career & Experience | Career journey, roles, responsibilities, project experience |
| 3 | Project Management Competencies | Scope, schedule, cost, quality, risk, resources |
| 4 | Agile & Delivery Management | Scrum, Kanban, estimation, sprint, release, delivery |
| 5 | Leadership & Team Management | Leadership, delegation, motivation, conflict resolution |
| 6 | Stakeholder Management & Communication | Expectations, negotiation, reporting, difficult conversations |
| 7 | Product & Business Understanding | Business goals, requirements, prioritization, ROI |
| 8 | Technical Knowledge & Problem Solving | SDLC, architecture, API, integration, technical decisions |
| 9 | Questions & Closing | Questions to interviewer, salary expectations, availability, closing |

Behavioral and Situational Questions can belong to relevant competency Groups and be classified using Tags. They do not require a separate Group.

Actions and Gestures can also be included in relevant Groups instead of creating separate Groups.

### Phase 3 – After

| # | Group | Scope |
|---|---|---|
| 1 | Interview Recap | Interview details, participants, topics discussed |
| 2 | Questions & Answers Review | Questions asked, answers given, areas to improve |
| 3 | Self-Assessment & Lessons Learned | Performance review, strengths, weaknesses, lessons learned |
| 4 | Follow-up Actions | Thank-you email, additional documents, pending responses |
| 5 | Outcomes & Finalization | Final outcome, feedback, offer, acceptance/decline, process closure |

Each Profile represents an interview round, so After activities and outcomes are recorded independently for each Profile.

## 4. Item Structure

An Item can represent different types of content:

- **Question:** Questions to prepare for or answer.
- **Action:** Tasks or actions to perform.
- **Gesture:** Behaviors, communication techniques or things to remember.
- **Note:** Reference information or important reminders.

Every Item has only three core fields:

| Field | Purpose |
|---|---|
| Title | Short, recognizable item name |
| Quick Glance | Concise key points for quick reference |
| Full Content | Detailed explanation, guidance, examples or answer content |

Keep the data structure minimal. Avoid unnecessary mandatory fields that make Profile preparation complicated.

## 5. Tags & Pinned Items

### Tags / Labels
- User can create, rename and delete Tags.
- An Item can have multiple Tags.
- View Board always provides a Tag area for quick filtering.
- Display item counts for each Tag.
- Support selecting multiple Tags for filtering.

### Pinned Items
- User can pin/unpin any Item.
- Pinned Items appear in a dedicated section at the top of View Board.
- Collapsed by default.
- User can expand to see pinned Items and open their details.
- Pinning does not change the original Group or Item position.
- No hard limit, but encourage a focused collection of approximately 3–7 Items.

Tags, Pins and Groups serve different purposes:
- Groups organize the content structure.
- Tags classify and filter content.
- Pins provide priority access.

## 6. View Board Experience

View Board is an **Interview Companion**, not simply a list of questions.

Main content structure:

1. Tag / Label filters.
2. Pinned Items section (collapsed by default).
3. Normal Items list, organized by Phase and Group.

Item list displays:
- Title
- Quick Glance

When user selects an Item, show its Full Content.

The experience should support fast scanning, searching and accessing relevant information during an interview.

## 7. Customization Principles

User can:
- Add, delete, rename and reorder Phases.
- Add, delete, rename and reorder Groups.
- Add, delete, edit and move Items.
- Change Item types.
- Create and manage Tags.
- Pin and unpin Items.

The system must not force users to retain every part of the original Template.

## 8. Content Development Scope

Initial Template:
**Software Project Manager – Competency & Business Interview**

Development approach:
1. Build the comprehensive Items for Preparation Groups.
2. Build the comprehensive Items for During Groups.
3. Build the comprehensive Items for After Groups.
4. Review coverage, duplication and consistency.
5. Prepare the data in a reusable format for implementation.

Prioritize content quality, practical usefulness and easy navigation over quantity.

---

**Status:** Planning baseline agreed. Detailed Item content and final data schema remain to be developed.