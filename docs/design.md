# SkillBridge — Enterprise Design System

> **Design direction:** Odoo-inspired enterprise UI adapted for a professional, community-driven Skill Swap Platform.
>
> **Visual reference:** Odoo Enterprise application shell — plum brand accents, restrained neutral surfaces, crisp borders, compact data layouts, consistent typography and purposeful status colors.
>
> This document is the visual source of truth. All pages use centralized CSS tokens and shared UI components. Do not introduce unrelated themes, one-off styling or emoji-based interface icons.

---

## 1. Visual Character

SkillBridge must feel professional, approachable, organized, accountable and calm. It is a peer-learning community presented with the clarity of an enterprise application.

### Principles
1. Use an Odoo-inspired light application shell.
2. Use plum `#714B67` for brand identity and primary actions.
3. Prefer white and soft neutral surfaces.
4. Use borders and spacing before shadows.
5. Pair status colors with explicit text labels.
6. Use consistent list, form, card and detail patterns.
7. Avoid excessive gradients, glassmorphism, oversized rounded cards and decorative animation.
8. Do not use emojis as UI icons; use Lucide React outline icons.
9. Show human warmth through member avatars, skill tags and clear copy, not playful visual clutter.

## 2. Color Tokens

| Token | CSS variable | Value | Usage |
|---|---|---|---|
| Primary | `--color-primary` | `#714B67` | Brand, primary actions |
| Primary hover | `--color-primary-hover` | `#5F3D56` | Hover |
| Primary light | `--color-primary-light` | `#F3E9F1` | Selected states |
| Primary dark | `--color-primary-dark` | `#4D3448` | Emphasis |
| Page | `--color-bg-page` | `#F8F9FA` | App background |
| Surface | `--color-surface` | `#FFFFFF` | Panels/forms |
| Muted | `--color-bg-muted` | `#F1F3F5` | Secondary surfaces |
| Border | `--border-default` | `#DEE2E6` | Dividers |
| Text | `--color-text-primary` | `#212529` | Main text |
| Secondary text | `--color-text-secondary` | `#6C757D` | Supporting text |
| Muted text | `--color-text-muted` | `#ADB5BD` | Placeholders |

Status:
- Success: `#166534` on `#DCFCE7` — Accepted, Completed, Approved.
- Warning: `#92400E` on `#FEF3C7` — Pending, Under Review.
- Danger: `#991B1B` on `#FEE2E2` — Rejected, Banned.
- Info: `#075985` on `#E0F2FE` — New, In Progress.
- Neutral: `#475569` on `#F1F5F9` — Cancelled, Archived.

## 3. Typography
Use Inter throughout.
| Role | Size | Weight |
|---|---:|---:|
| Page title | 24–28px | 600 |
| Section title | 18–20px | 600 |
| Card title | 15–16px | 600 |
| Body | 14px | 400 |
| Label | 13–14px | 500 |
| Helper text | 12px | 400 |

Use tabular numerals for counts and ratings. Avoid multiple decorative font families.

## 4. Spacing, Radius and Elevation
4px base spacing: 4, 8, 12, 16, 24, 32, 48px.
- Tags: 4px radius.
- Inputs/buttons: 6px.
- Cards/menus: 8px.
- Dialogs: 10px.
Use subtle shadows only for popovers/dialogs; separate primary content with borders and surface contrast.

## 5. Iconography
Use Lucide React outline icons, consistent stroke weight and accessible labels for icon-only actions. Suggested icons: `search`, `graduation-cap`, `book-open`, `target`, `repeat`, `star`, `bell`, `user-round`, `shield-check`, `chart-no-axes-combined`. No emoji icons.

## 6. Application Shell
### Public
Compact top navigation with SkillBridge wordmark, Discover, Sign In and Create Account. Make skill search the primary discovery action.

### Member
Light sidebar or responsive navigation; topbar with global skill search, notifications and profile menu. Navigation: Overview, Discover Skills, My Profile, My Skills, Swap Requests, Active Swaps, Feedback.

### Admin
Separate role-protected navigation: Overview, Skill Moderation, User Management, Swap Monitoring, Announcements, Reports, Audit Log.

## 7. Shared Components
- Buttons: primary plum, secondary bordered, outline, ghost and danger variants.
- Forms: visible labels, required markers, inline validation, 44–48px controls and clear focus.
- Skill tags: compact chips with Offered/Wanted labels; no oversized colorful pills.
- Status badges: Pending, Accepted, Rejected, Withdrawn, Completed, Awaiting Confirmation, Under Review, Approved, Banned.
- Tables: search/filter toolbar, sorting, pagination, row actions, skeleton, empty and error states.
- Dialogs: focused confirmation for accept/reject/withdraw/ban.
- Drawers: quick profile or swap inspection while preserving context.

## 8. Page Specifications

### Landing and Discovery
Clear skill-exchange explanation, prominent search, skill categories, public member results and clear join/browse actions. Keep discovery central; avoid excessive marketing sections.

### Authentication
Professional split-screen or focused card; plum brand panel with restrained abstract learning/network visual; white form surface; consistent sign-in, registration and recovery.

### Member Dashboard
Show profile completion, offered/wanted skill summary, incoming/outgoing pending requests, active swaps, recent notifications and relevant member suggestions. Prioritize actions over decorative KPI cards.

### Member Profile
Header with avatar/initials, name, optional location, availability and feedback summary. Sections: About, Skills Offered, Skills Wanted, Availability and Feedback. Private fields must never leak through public routes.

### Skill Discovery
Search and filters for skill, availability and optional location. Results show avatar, name, matching offered skill, wanted skills and availability. Include pagination and useful empty states.

### Swap Requests
Offer List and Kanban views where useful. Kanban stages: Pending, Accepted, Completed, with Rejected/Withdrawn available as filters or collapsed group. Cards show participant, skills exchanged, request date, message preview, status and permitted actions. Drag/drop must not bypass API workflow rules.

### Swap Detail
Show participants, skills, message, proposed availability, status bar and activity history. Recipient can accept/reject pending requests; requester can withdraw pending requests; participants can confirm completion according to policy; feedback appears only after completion.

### Feedback
1–5 rating, optional comment, eligibility state, confirmation and profile feedback summary.

### Notifications
Bell with unread count, recent dropdown, full list, mark read and links to relevant records.

### Admin Dashboard
User/activity summary, swap counts by status, moderation queue, recent admin activity, announcements and report shortcuts.

### Admin Moderation
Review queue with member/skill context, approve/reject, rejection reason and audit trail.

### Admin Users and Swaps
Search/filter users, roles and account status; ban/unban with reason and confirmation. Monitor swaps by status, participant and date. Administrative interventions must be explicit and audited.

### Announcements and Reports
Create/publish platform messages; export user activity, feedback logs and swap statistics with clear filters and date ranges.

## 9. Responsive Behavior
Desktop: full shell and multi-column discovery. Tablet: collapsible navigation and fewer columns. Mobile: compact header, drawer navigation, stacked forms and single-column profile cards. Tables may scroll horizontally. Never hide essential actions behind hover.

## 10. Accessibility
Use semantic headings, visible focus, keyboard-operable menus, accessible dialogs, descriptive labels, adequate contrast, reduced-motion support and text labels alongside status colors.

## 11. Anti-Patterns
No emoji icons, random icon libraries, excessive gradients, glassmorphism, inconsistent buttons, decorative charts, fake controls, client-only permissions, private-profile leakage, modal stacking or unpaginated large lists.

## 12. Source of Truth
All pages use centralized CSS variables and shared components. Inspect for an existing component before creating a new one. Keep public, member and admin experiences visually consistent.
