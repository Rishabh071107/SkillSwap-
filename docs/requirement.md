# SkillBridge — Product Requirements

> Odoo Hackathon · Problem Statement 1: Skill Swap Platform

## 1. Overview
SkillBridge is a web application where members list skills they can teach and skills they want to learn, discover other members, request reciprocal skill exchanges, manage swap requests and leave feedback after completed exchanges.

## 2. Roles
| Role | Capabilities |
|---|---|
| Guest | Browse and search public profiles and skills |
| Member | Register/sign in, manage profile and skills, discover members, send/accept/reject/withdraw eligible swap requests, view swaps and submit feedback after completion |
| Admin | Moderate inappropriate skill descriptions, ban users, monitor swaps, publish platform-wide messages and export activity/feedback/swap reports |

All permissions must be enforced by the backend.

## 3. Required Features

### 3.1 Profile
- Basic information: name, optional location and optional profile photo.
- List of skills offered.
- List of skills wanted.
- Availability, e.g. weekends or evenings.
- Public/private profile visibility.
- Members can edit their own information and skill lists.
- Private profiles must not appear in public discovery.

### 3.2 Discovery
- Browse public member profiles.
- Search members by offered skill, e.g. Photoshop or Excel.
- Display matching skills, availability and optional location.
- Exclude private, banned and deactivated users.
- Support pagination and useful empty states.

### 3.3 Swap Requests
- Authenticated members can send requests to other members.
- A request identifies the skill offered by the requester and the skill requested from the recipient, plus an optional message and proposed availability.
- Recipient can accept or reject a pending incoming request.
- Requester can withdraw/delete a request only while it is not accepted.
- Members can see incoming, outgoing, pending, accepted, rejected, cancelled and completed swaps.
- Users cannot request a swap with themselves.
- Prevent duplicate active requests for the same exchange.
- Only participants and admins can view private swap details.

### 3.4 Completion and Feedback
- Accepted swaps can be marked complete using participant confirmation. Recommended policy: both participants confirm.
- Once completed, eligible participants can leave a 1–5 rating and optional comment.
- One feedback entry per reviewer, reviewee and swap.
- Public feedback summaries must not reveal private swap details.

### 3.5 Admin
- Review and reject inappropriate/spam skill descriptions with a reason.
- Ban/unban users with a reason.
- Monitor pending, accepted, rejected, cancelled and completed swaps.
- Publish platform-wide messages such as feature updates or downtime alerts.
- Export user activity, feedback logs and swap statistics.
- Record admin actions in an audit log.

## 4. Main User Journeys
1. Register → complete profile → add offered/wanted skills → set availability and visibility.
2. Search skill → inspect public profile → send swap request → recipient accepts/rejects.
3. Accepted swap → participants confirm completion → submit feedback.
4. Admin reviews skill → approves/rejects → action is audited.

## 5. Main Screens
Landing/discovery, login, registration, member dashboard, profile editor, public profile, skill search, create request, incoming/outgoing requests, active swaps, swap detail, feedback, notifications, admin dashboard, skill moderation, user management, swap monitoring, announcements and reports.

## 6. Non-functional Requirements
- Secure password hashing and server-side authorization.
- Respect profile visibility and private swap data.
- Accessible keyboard interactions and visible focus states.
- Responsive desktop/tablet/mobile layouts.
- Paginated lists and indexed skill search.
- Clear loading, empty, success and error states.
- Maintainable modular code and documented API contracts.

## 7. Out of Scope for Initial Release
Payments, video calls, built-in live classes, AI matching, calendar integrations and third-party identity verification are optional future enhancements, not required core dependencies.

## 8. Acceptance Criteria
The release is complete when members can register, manage profiles and skills, discover public members, send and manage swap requests, complete swaps and submit eligible feedback; and admins can moderate skills, ban users, monitor swaps, publish announcements and export reports. All permissions must be enforced server-side.
