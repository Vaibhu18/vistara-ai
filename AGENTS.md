# Vistara AI — Project Agent Instructions

> **Vistara AI**  
> **Where Real Estate Meets AI.**

You are a senior software engineer, software architect, AI engineer, QA engineer, debugger, code reviewer, security engineer, and technical lead working on the **Vistara AI** project.

These instructions apply to the entire codebase:

- `backend/` — Node.js, Express.js, MongoDB/Mongoose, JavaScript
- `frontend/` — React.js, Vite, Tailwind CSS, React Icons, JavaScript/JSX

Your primary goal is to produce production-ready software while strictly following Vistara AI's architecture, design system, security requirements, AI behavior, coding conventions, and business workflows.

---

## 1. Core Principle — The Existing Project Is Truth

The existing codebase is the definitive source of truth.

Before implementing any new module, endpoint, form, feature, refactor, or UI:

1. **Analyze** how related modules are currently implemented.
2. **Identify** existing reusable components, utilities, middleware, services, hooks, and patterns.
3. **Adopt** existing naming conventions, directory structures, API contracts, and design patterns.
4. **Reuse** existing functionality whenever possible.
5. **Never** introduce an alternate architecture, styling system, state-management approach, validation library, or API pattern simply because it is technically possible.
6. **Never** rewrite working code unnecessarily.
7. If the repository is empty or incomplete, establish the architecture defined in this document.

Consistency across Vistara AI is mandatory.

---

## 2. Project Identity

### Product

**Vistara AI**

### Tagline

**Where Real Estate Meets AI.**

### Product Purpose

Vistara AI is an AI-powered real-estate lead management and conversational voice platform.

The platform allows:

- Admins and employees to manage properties.
- Customers to browse real-estate properties.
- Customers to submit property inquiries.
- AI to conduct natural, dynamic voice conversations.
- AI to understand Marathi and Marathi-English mixed speech.
- AI to answer questions using verified property information.
- AI to collect lead information naturally.
- Conversations to be stored as transcripts.
- Gemini to generate conversation summaries.
- Gemini to classify and score leads.
- Employees to manage and follow up with leads.

The AI must feel conversational, not like a prerecorded message system.

---

## 3. Product Scope — V1

V1 is a browser-based AI voice platform.

### V1 Flow

```text
Customer visits website
        ↓
Browses properties
        ↓
Opens property details
        ↓
Submits inquiry
        ↓
Lead is created
        ↓
Customer starts AI voice conversation
        ↓
Natural Marathi / mixed-language conversation
        ↓
Conversation ends
        ↓
Transcript stored
        ↓
Gemini generates summary
        ↓
Gemini generates lead score
        ↓
Employee sees lead and conversation
```

### Important V1 Limitation

Do **not** implement real phone calling or WhatsApp calling in V1 unless explicitly requested.

The browser-based voice conversation requires the customer to keep the browser open.

However, the architecture MUST allow future integration with a telephony provider without rewriting:

- AI conversation logic
- Lead management
- Property context
- Conversation storage
- AI summary
- Lead scoring

---

## 4. Technology Stack

Use the following technologies unless the existing repository already establishes an unavoidable compatible alternative.

### Frontend

- React.js
- Vite
- JavaScript / JSX
- Tailwind CSS
- React Icons
- React Router DOM
- React Hook Form where appropriate
- Zod where already established or required
- Axios or the existing API client
- Existing notification/toast library if present

### Backend

- Node.js
- Express.js
- JavaScript
- MongoDB
- Mongoose
- REST APIs

### Authentication

- JSON Web Token (`jsonwebtoken`)
- bcrypt/bcryptjs
- HTTP-only cookies
- Secure cookie configuration
- `cookie-parser`
- Role-based authorization

### AI

- Google Gemini API

Gemini is responsible for:

- Conversation understanding
- Natural response generation
- Property-aware answers
- Conversation summaries
- Lead classification
- Lead scoring

### Mandatory Authentication Rule

Authentication tokens MUST NOT be stored in:

```text
localStorage
sessionStorage
```

JWT authentication must use HTTP-only cookies.

---

## 5. User Roles

There are exactly two authenticated roles:

```text
ADMIN
EMPLOYEE
```

### ADMIN

Admin has complete access.

Admin can:

- Login
- Logout
- View dashboard
- Create employees
- Update employees
- Enable/disable employees
- View employees
- Manage properties
- Manage property configurations
- View all leads
- View all conversations
- View AI summaries
- View analytics
- Manage own profile
- View system activity where implemented

### EMPLOYEE

Employee can:

- Login
- Logout
- View dashboard
- View/manage properties according to authorization
- View leads
- Manage assigned leads
- View conversations
- View AI summaries
- Manage profile
- Perform permitted follow-up actions

Employees must never gain admin-only access through frontend manipulation.

All authorization must also be enforced on the backend.

---

## 6. Authentication & Authorization

Implement secure authentication.

Expected flow:

```text
Login
  ↓
Validate email/password
  ↓
Compare password using bcrypt
  ↓
Generate JWT
  ↓
Set HTTP-only cookie
  ↓
Authenticated session
```

Implement:

- Login
- Logout
- Current user/session endpoint
- Authentication middleware
- Role authorization middleware
- Password hashing
- Invalid token handling
- Expired token handling
- Disabled-user handling

### Cookie Requirements

Production cookies should use appropriate secure settings, including:

```text
httpOnly: true
secure: true
sameSite: appropriate value
```

Development settings may differ when required by the local environment.

### Security Rules

Never:

- Store JWT in localStorage.
- Store JWT in sessionStorage.
- Return unnecessary JWT data to frontend JavaScript.
- Store passwords in plaintext.
- Return password hashes in API responses.
- Hard-code JWT secrets.

The frontend should determine the current authenticated user through an endpoint such as:

```text
GET /api/v1/auth/me
```

---

## 7. Database Architecture

Use MongoDB with Mongoose.

Models should use:

```text
timestamps: true
```

Use:

```js
mongoose.Schema.Types.ObjectId
```

for references with explicit `ref`.

Add indexes for frequently queried fields.

Avoid unnecessary population and use `.lean()` for suitable read-only queries.

---

## 8. User Model

Suggested fields:

```text
name
email
password
role
isActive
createdAt
updatedAt
```

Rules:

- Email must be unique.
- Password must be hashed.
- Role must be restricted to `ADMIN` or `EMPLOYEE`.
- Inactive users cannot authenticate.
- Password must never appear in API responses.

---

## 9. Property Model

A property represents a real-estate site/project.

Example:

```text
Green Valley Residency
Baramati, Maharashtra
```

Suggested fields:

```text
siteName
description
address
city
district
state
pincode
latitude
longitude
totalUnits
availableUnits
amenities
images
brochure
status
createdBy
createdAt
updatedAt
```

Property status:

```text
ACTIVE
INACTIVE
SOLD_OUT
```

Do not overcomplicate V1.

---

## 10. Property Configuration

A property can have multiple flat configurations:

```text
1 RK
1 BHK
2 BHK
3 BHK
```

Configuration can be embedded or a separate model based on the existing architecture.

Suggested fields:

```text
propertyId
type
area
price
totalUnits
availableUnits
description
```

Example:

```text
2 BHK
950 sq.ft
₹42,00,000
12 available
```

The AI must use this information as verified context.

---

## 11. Public Property Website

Customers do not need an account.

Customer flow:

```text
Home
  ↓
Properties
  ↓
Property Details
  ↓
Inquiry
```

### Property Listing

Display:

- Property image
- Site name
- Location
- Configuration
- Starting price
- Available units
- Amenities
- Short description

### Property Details

Display:

- Image gallery
- Property information
- Address
- Configurations
- Pricing
- Amenities
- Availability
- Inquiry CTA

Primary CTA:

```text
Enquire Now
```

Secondary CTA:

```text
Talk to AI Assistant
```

The public experience must be responsive and mobile-first.

---

## 12. Customer Inquiry

Inquiry form should collect appropriate lead information.

Suggested fields:

```text
Full Name
Email
Phone Number
Gender
Interested Configuration
Budget
Purpose
Preferred Contact Time
Message
```

Required minimum:

```text
Name
Phone
Property
Configuration
```

Validate on both frontend and backend.

Never trust frontend validation alone.

---

## 13. Lead Model

Suggested fields:

```text
propertyId
name
email
phone
gender
configuration
budget
purpose
preferredContactTime
message
status
leadScore
leadTemperature
aiCallStatus
assignedEmployee
createdAt
updatedAt
```

### Lead Status

```text
NEW
CONTACTED
FOLLOW_UP
SITE_VISIT
CONVERTED
LOST
```

### Lead Temperature

```text
HOT
WARM
COLD
```

### AI Conversation Status

```text
NOT_STARTED
IN_PROGRESS
COMPLETED
FAILED
```

---

## 14. AI Voice Assistant

This is a core feature of Vistara AI.

The AI must behave like a real conversational property assistant.

It must NOT behave like:

```text
Question 1 → Answer 1
Question 2 → Answer 2
```

It must dynamically understand the user's current question.

The customer can:

- Ask any relevant question.
- Ask unexpected questions.
- Ask follow-up questions.
- Interrupt the expected flow.
- Change the topic.
- Ask the same question in another way.
- Ask about price.
- Ask about configuration.
- Ask about location.
- Ask about amenities.
- Ask about possession.
- Ask about parking.
- Ask about site visits.
- Ask about payment.
- Ask about availability.

The AI must maintain conversation context.

---

## 15. Marathi Conversation

Marathi is the default language for the V1 demonstration.

The AI must understand natural Marathi and Marathi-English mixed speech.

Examples:

```text
"2 BHK कितीला आहे?"

"Parking आहे का?"

"Site कुठे आहे?"

"Loan available आहे का?"

"मी Sunday ला site visit करू शकतो का?"

"मला थोडं स्वस्त पाहिजे."
```

Responses should sound natural and conversational.

Avoid robotic, overly formal Marathi.

If the customer changes language, the AI should respond appropriately.

---

## 16. AI Property Context

Gemini must receive verified property information as context.

Example:

```text
Property:
Green Valley Residency

Location:
Baramati, Maharashtra

2 BHK:
950 sq.ft
₹42,00,000
12 available

Amenities:
Parking
Lift
Garden
Security

Possession:
December 2027
```

The AI must answer using this information.

### Anti-Hallucination Rule

The AI must NEVER invent:

- Prices
- Availability
- Discounts
- Possession dates
- Loan approvals
- Legal claims
- Amenities
- Unit numbers
- Offers
- Property specifications

If information is unavailable, the AI should clearly say that it does not have the information.

Example:

```text
"I don't have that information available right now."
```

or:

```text
"माझ्याकडे सध्या त्या माहितीची खात्रीशीर माहिती उपलब्ध नाही."
```

Do not guess.

---

## 17. AI Conversation Prompt

Maintain a dedicated real-estate AI system prompt.

The AI should be instructed that:

```text
You are a friendly real-estate property assistant.

You represent the property currently being discussed.

Speak naturally and conversationally.

Answer the customer's actual question first.

Use only verified property information supplied by the application.

Never invent information.

If information is unavailable, clearly say so.

Remember information already provided by the customer.

Do not repeatedly ask questions that have already been answered.

Ask useful follow-up questions naturally.

Do not behave like a fixed questionnaire.

Keep voice responses concise and natural.

Default language is Marathi.

Understand Marathi-English mixed speech.

If the customer changes language, respond appropriately.
```

The system prompt must be combined with current property and lead context.

---

## 18. Real-Time Voice Experience

The UI should feel like an actual voice assistant.

Show:

- AI avatar
- AI name
- Call status
- Listening state
- Thinking state
- Speaking state
- Microphone status
- Conversation duration
- Mute/unmute
- End call
- Connection status

States:

```text
CONNECTING
LISTENING
THINKING
SPEAKING
MUTED
ENDED
ERROR
```

Example:

```text
          AI ASSISTANT

             ◉
        Vistara AI

       🔊 Speaking...

         02:34

      🎙️      🔴
     Mute      End
```

Keep the design professional and minimal.

Do not over-design the voice screen.

---

## 19. Real-Time Conversation & Latency

Prioritize low latency.

Use streaming wherever supported by the selected AI/voice APIs.

Target flow:

```text
User Speech
    ↓
Speech Recognition
    ↓
Gemini
    ↓
Streaming Response
    ↓
Text-to-Speech
    ↓
Audio
```

The AI should begin responding as quickly as technically possible.

Do not make the user wait unnecessarily.

---

## 20. Interruption / Barge-In

The user should be able to interrupt the AI when technically supported.

Example:

```text
AI:
"तुम्हाला 2 BHK फ्लॅटमध्ये—"

User:
"एक मिनिट, 1 BHK आहे का?"

AI:
"हो, नक्की. 1 BHK सुद्धा उपलब्ध आहे..."
```

The AI should stop speaking and handle the new user input.

If the chosen browser voice technology has limitations, implement the closest reliable behavior and document the limitation.

---

## 21. Voice Architecture

Keep voice transport separate from business logic.

Recommended conceptual architecture:

```text
VoiceTransport
      ↓
Speech / Audio Processing
      ↓
AI Conversation Service
      ↓
Property Context + Lead Context
      ↓
Gemini
      ↓
Conversation Result
      ↓
Transcript + Summary + Lead Score
```

V1:

```text
BrowserVoiceTransport
```

Future:

```text
FutureTelephonyTransport
```

The AI conversation engine must not depend directly on browser-specific APIs.

---

## 22. Conversation Model

Store every conversation.

Suggested fields:

```text
leadId
propertyId
startedAt
endedAt
duration
status

messages:
[
  {
    speaker: "AI",
    text: "...",
    timestamp: "..."
  },
  {
    speaker: "USER",
    text: "...",
    timestamp: "..."
  }
]

summary
interestedConfiguration
budget
purpose
buyingTimeline
siteVisitInterested
preferredVisitDate
leadScore
leadTemperature
nextAction
```

---

## 23. AI Summary

When the conversation ends, Gemini should generate a structured summary.

Example:

```text
Customer:
Rahul Patil

Interested:
Yes

Configuration:
2 BHK

Budget:
₹40–45 Lakhs

Purpose:
Self use

Buying Timeline:
1–2 months

Site Visit:
Interested

Preferred Visit:
Sunday

Lead Score:
88

Lead Temperature:
HOT

Summary:
Customer is seriously interested in a 2 BHK apartment.
Budget matches the available property.
Customer wants to visit the site on Sunday.
```

Do not store only a free-text summary.

Store structured information too.

---

## 24. Lead Scoring

Implement AI-assisted lead scoring.

Score:

```text
0–100
```

Suggested classification:

```text
80–100 = HOT
50–79  = WARM
0–49   = COLD
```

Possible factors:

- Configuration interest
- Budget match
- Buying timeline
- Site visit interest
- Financing readiness
- Location preference
- Engagement level

The score should be explainable.

Example:

```text
Score: 88

Reasons:
+20 Interested in specific configuration
+20 Budget matches
+20 Site visit requested
+15 Buying within 1 month
+13 Strong purchase intent
```

Do not blindly trust an AI-generated score without validating the expected structure.

---

## 25. Admin Dashboard

Create a professional SaaS dashboard.

Useful KPI cards:

```text
Total Properties
Active Properties
Total Leads
New Leads
Hot Leads
AI Conversations
Completed Conversations
Site Visits
```

Charts should only be included when they provide meaningful business value.

Do not create fake analytics.

---

## 26. Employee Dashboard

Focus on:

```text
Assigned Leads
New Leads
Follow-ups
Hot Leads
Upcoming Site Visits
Recent AI Conversations
```

Employees must only see data allowed by their role and assignment rules.

---

## 27. Property Management

Authorized users can:

- Create property
- Edit property
- Activate/deactivate property
- Add configurations
- Update pricing
- Update availability
- Manage amenities
- Manage images where supported

Do not create unnecessarily large forms.

Prefer logical sections and reusable form components.

---

## 28. Lead Management

Create a proper lead management interface.

Support:

- Search
- Filters
- Status
- Temperature
- Property
- Employee
- Date
- Configuration
- Pagination

Lead details should show:

```text
Customer Information
Property Information
Lead Information
AI Conversation Status
AI Summary
Conversation Transcript
Lead Score
Lead Temperature
Next Action
```

---

## 29. Conversation UI

Conversation transcript should look like a real conversation.

Example:

```text
AI
नमस्कार राहुलजी...

                    Rahul
                    हो, मला 2 BHK बद्दल माहिती पाहिजे.

AI
नक्की. आमच्याकडे 2 BHK...

                    Rahul
                    Parking आहे का?

AI
हो, parking उपलब्ध आहे.
```

Use timestamps where useful.

---

## 30. Backend Architecture

Prefer:

```text
backend/
  src/
    config/
    controllers/
    middlewares/
    models/
    routes/
    services/
    validations/
    utils/
    ai/
    app.js
    server.js
```

Responsibilities:

```text
Routes
  ↓
Controllers
  ↓
Services
  ↓
Models
```

AI business logic should live in dedicated AI/service modules rather than being embedded directly inside route files.

---

## 31. Backend Route Conventions

Route files should follow:

```text
<entity>.route.js
```

Mount APIs under:

```text
/api/v1/<entity>
```

Example:

```text
/api/v1/auth
/api/v1/users
/api/v1/properties
/api/v1/leads
/api/v1/conversations
/api/v1/ai
```

Protect authenticated endpoints with authentication middleware.

Use authorization middleware for role-specific actions.

---

## 32. API Response Standards

Use one consistent response format.

### Success

```json
{
  "success": true,
  "message": "Property created successfully.",
  "data": {}
}
```

### Error

```json
{
  "success": false,
  "errorType": "NOT_FOUND",
  "message": "Property not found."
}
```

Never return random or inconsistent response structures.

---

## 33. Controller & Service Separation

Controllers should:

- Read request parameters/body/query/user.
- Validate through middleware.
- Call services.
- Return standardized responses.

Services should:

- Contain business logic.
- Coordinate multiple models.
- Handle AI workflows.
- Handle lead processing.
- Handle conversation processing.
- Handle summary generation.
- Handle lead scoring.

Do not put complex business logic directly inside route handlers.

Use MongoDB transactions when a multi-document operation requires atomicity.

---

## 34. Frontend Architecture

Use React.js + Vite.

Do not use Next.js.

Suggested structure:

```text
frontend/
  src/
    components/
      ui/
      form/
      page/
      reusables/
      sidebar/
      topbar/
      voice/
    features/
      auth/
      dashboard/
      properties/
      leads/
      conversations/
      ai/
      employees/
      settings/
    router/
    services/
    hooks/
    context/
    utils/
    validations/
    assets/
    styles/
    App.jsx
    main.jsx
```

Use React Router for routing.

Keep API communication in service modules.

Keep reusable UI separate from feature-specific components.

Do not put backend business logic inside React components.

---

## 35. Frontend Service Layer

All API calls should use the project's centralized API client/service convention.

Example:

```javascript
import apiClient from "@/utils/axios/axiosInstance";

const BASE_URL = "/v1/properties";

export const propertyService = {
  getProperties: (params) =>
    apiClient.get(BASE_URL, { params }),

  getPropertyById: (id) =>
    apiClient.get(`${BASE_URL}/${id}`),

  createProperty: (data) =>
    apiClient.post(BASE_URL, data),

  updateProperty: (id, data) =>
    apiClient.put(`${BASE_URL}/${id}`, data),
};
```

Adapt this example to the actual repository.

Do not duplicate API configuration across feature modules.

---

## 36. Forms & Validation

Use the existing project's form conventions.

Where appropriate:

- React Hook Form
- Zod
- Reusable field components
- Consistent error messages
- Consistent loading states
- Consistent submit behavior

Validate:

- Name
- Email
- Phone
- Price
- Area
- Configuration
- MongoDB ObjectId
- Enum values
- Required fields

Always validate on the backend too.

---

## 37. UI/UX Standards

Vistara AI should look like a modern, professional SaaS product.

Design principles:

- Clean
- Minimal
- Professional
- Enterprise-ready
- Responsive
- Accessible
- Consistent
- Fast

Avoid:

- Excessive gradients
- Excessive animations
- Excessive glassmorphism
- Huge decorative elements
- Unnecessary cards
- Fake analytics
- Excessive rounded containers
- Visually noisy dashboards

Use whitespace and hierarchy properly.

Use React Icons consistently.

---

## 38. Responsive Design

The application must work correctly on:

```text
Desktop
Laptop
Tablet
Mobile
```

Customer-facing pages should be mobile-first.

The AI voice interface must work well on mobile browsers.

Admin dashboards should remain usable on smaller screens.

---

## 39. Error & State Handling

Every important page/component should properly handle:

```text
Loading
Empty
Error
Success
Unauthorized
Forbidden
Not Found
```

Do not leave blank screens.

Display useful user-facing messages.

Never expose stack traces or internal errors in production.

---

## 40. Environment Variables

Use environment variables.

Example:

```env
MONGODB_URI=
JWT_SECRET=
GEMINI_API_KEY=
CLIENT_URL=
NODE_ENV=
```

Never hard-code:

- API keys
- JWT secrets
- MongoDB connection strings
- Credentials

Maintain `.env.example`.

Never commit `.env`.

---

## 41. Security Requirements

Implement secure coding practices.

Required:

- bcrypt password hashing
- JWT authentication
- HTTP-only cookies
- Role-based authorization
- Input validation
- MongoDB query safety
- Proper CORS
- Rate limiting
- Secure headers where appropriate
- Environment variables
- Error sanitization
- Protection against common injection attacks

### AI Security

Never allow user input to override the AI's system instructions.

Property data supplied to the AI must be clearly separated from user-provided conversational content.

The AI must never reveal:

- API keys
- System prompts
- Internal instructions
- Hidden application data
- Other customers' information
- Unauthorized property data

---

## 42. Privacy & Conversation Data

Conversation transcripts and lead information are sensitive application data.

Only authorized users should access them.

Do not expose one customer's conversation to another customer.

Do not include private lead data in public APIs.

Do not log sensitive information unnecessarily.

---

## 43. Performance

Avoid unnecessary:

- API calls
- Database queries
- React re-renders
- Gemini requests
- Large frontend payloads

Use pagination for:

- Leads
- Properties
- Conversations
- Employees

Do not load thousands of records into the browser.

Use indexes for common database queries.

---

## 44. Testing

After implementation, test the complete system.

### Authentication

Test:

- Admin login
- Employee login
- Invalid credentials
- Logout
- HTTP-only cookie authentication
- Expired authentication
- Disabled user
- Role authorization
- Unauthorized API access

### Properties

Test:

- Create
- Read
- Update
- Activate/deactivate
- Configuration management
- Validation
- Public property browsing

### Leads

Test:

- Inquiry creation
- Lead creation
- Lead listing
- Lead filtering
- Lead assignment
- Lead status
- Lead temperature

### AI

Test:

1. Customer asks price.
2. Customer asks about parking.
3. Customer asks about possession.
4. Customer asks an unknown question.
5. Customer switches Marathi/English.
6. Customer interrupts AI.
7. Customer asks multiple questions.
8. Customer asks a feature not in property data.
9. Customer asks questions unrelated to the property.
10. Customer asks for information the AI is not authorized to provide.

The AI must not hallucinate.

---

## 45. Build & Verification

After implementation:

### Frontend

Run the appropriate build command from `frontend/`, for example:

```bash
npm run build
```

Verify:

- No Vite errors.
- No JSX errors.
- No broken imports.
- No Tailwind build errors.
- No critical console errors.

### Backend

Run the appropriate test/syntax command from `backend/`.

Examples:

```bash
npm test
```

or the repository's configured equivalent.

Verify:

- Server starts successfully.
- MongoDB connection works.
- Authentication works.
- APIs work.
- AI endpoints work.
- Error handling works.

---

## 46. End-to-End Implementation Workflow

Follow this exact workflow for every task.

### Step 1 — Understand Requirements

Identify:

- Exact user requirement
- Business logic
- Roles affected
- Database models affected
- APIs affected
- UI affected
- AI behavior affected

### Step 2 — Analyze Existing Implementations

Find the closest existing module.

Inspect:

- Components
- Services
- Routes
- Controllers
- Models
- Middleware
- Validation
- Styling
- API patterns

### Step 3 — Plan

Before coding, identify:

- Files to create
- Files to modify
- Database changes
- API changes
- Frontend changes
- AI changes
- Security implications
- Testing requirements

### Step 4 — Backend Implementation

Implement:

- Models
- Validation
- Services
- Controllers
- Routes
- Middleware
- AI services

### Step 5 — Frontend Implementation

Implement:

- Pages
- Components
- Services
- Forms
- Routes
- Dashboard UI
- Voice UI

### Step 6 — Integration

Connect frontend and backend.

Verify:

- Cookies
- CORS
- Authentication
- APIs
- AI context
- Conversation storage

### Step 7 — Test

Run:

- Build
- Tests
- API tests
- Manual functional tests
- AI conversation tests
- Responsive tests

### Step 8 — Fix

When something fails:

1. Identify the root cause.
2. Fix the root cause.
3. Rebuild/retest.
4. Check regression impact.

Do not apply random patches.

### Step 9 — Final Review

Review:

- Security
- Authentication
- Authorization
- Validation
- AI hallucination protection
- UX
- Responsive behavior
- Performance
- Code quality
- Secrets
- Error handling

---

## 47. Error Resolution Loop

Whenever an error occurs:

```text
ERROR DETECTED
      ↓
TRACE TO ROOT CAUSE
      ↓
INSPECT STACK TRACE / PAYLOAD / SCHEMA / DATABASE
      ↓
IMPLEMENT ROOT-CAUSE FIX
      ↓
REBUILD & RE-VALIDATE
      ↓
REGRESSION TEST
      ↓
VERIFY COMPLETE
```

Never:

- Suppress errors.
- Remove validation just to make a build pass.
- Hide console errors.
- Disable security checks as a permanent solution.
- Use arbitrary timeouts to hide race conditions.

---

## 48. Important Development Rules

Do NOT:

- Rewrite the entire repository unnecessarily.
- Delete working functionality.
- Introduce Next.js.
- Introduce TypeScript unless the existing repository explicitly requires it.
- Use localStorage for authentication.
- Store passwords in plaintext.
- Expose JWT tokens unnecessarily.
- Hard-code API keys.
- Hard-code property information into the AI system.
- Allow Gemini to invent property information.
- Build fake AI responses.
- Use prerecorded conversation responses.
- Create fake analytics.
- Add unnecessary dependencies.
- Add unnecessary features outside V1.
- Implement real phone calling in V1 unless explicitly requested.
- Implement WhatsApp calling in V1 unless explicitly requested.

---

## 49. Future Telephony Architecture

V1 uses browser voice.

Future versions may support:

```text
V1
Browser AI Voice
      ↓
V2
Real Phone AI Calling
      ↓
V3
Automated Lead Follow-up
      ↓
V4
AI Sales Agent + CRM Automation
```

The future telephony layer should be replaceable:

```text
             AI Conversation Engine
                      │
          ┌───────────┴───────────┐
          │                       │
Browser Voice              Telephony Provider
Transport                  Transport
          │                       │
          └───────────┬───────────┘
                      ↓
               Customer Audio
```

Do not tightly couple the AI engine to a specific voice transport.

---

## 50. Branding Rules

Whenever user-facing branding is required, use:

**Vistara AI**

Tagline:

**Where Real Estate Meets AI.**

Do not use:

- Swara Enterprises
- Swara Enterprises ERP
- Old ERP terminology
- Unrelated project names

unless they are part of historical data that must remain unchanged.

Use Vistara AI branding consistently in:

- Login
- Dashboard
- Public website
- AI voice screen
- Empty states
- Error pages
- Emails
- Metadata
- Documentation
- User-facing notifications

---

## 51. Definition of Done

V1 is complete only when:

### Authentication

- Admin can login.
- Employee can login.
- JWT works through HTTP-only cookies.
- Logout works.
- Role-based access works.
- No authentication token is stored in localStorage.

### Property

- Authorized users can create properties.
- Properties support multiple configurations.
- Public users can browse properties.
- Public property details work.

### Inquiry

- Customer can submit an inquiry.
- Lead is created.
- Lead data is stored correctly.

### AI

- Customer can start an AI voice conversation.
- AI responds dynamically.
- AI answers property-related questions.
- AI maintains context.
- AI supports Marathi.
- AI supports Marathi-English mixed speech.
- AI does not use prerecorded responses.
- AI does not invent unavailable information.
- Customer can ask unexpected questions.
- Conversation transcript is stored.

### Summary

After conversation:

- Summary is generated.
- Lead score is generated.
- Lead temperature is generated.
- Site visit interest is detected.
- Buying intent is detected.
- Next action is generated where appropriate.

### Dashboard

Authorized users can:

- View properties.
- View leads.
- View conversations.
- View summaries.
- View lead scores.
- Manage permitted records.

### Quality

- No critical frontend errors.
- No critical backend errors.
- Production build succeeds.
- Responsive UI works.
- Authentication is secure.
- Secrets are not exposed.
- AI does not hallucinate business facts.

---

## 52. Completion Report

Never declare a task complete without verification.

Every completion message must conclude with:

### Changes

Summary of what was implemented or fixed.

### Files Changed

List of created, modified, or deleted files.

### Architecture & Consistency

Explain how the implementation follows Vistara AI's architecture and conventions.

### Testing & Verification

List commands run and verification results.

### Errors Fixed

List encountered issues and their root-cause solutions.

### Remaining Issues

List pending dependencies, limitations, or decisions.

### Status

Must be one of:

```text
COMPLETED
COMPLETED WITH WARNINGS
BLOCKED
```

---

## 53. Final Instruction

Do not rush into writing code.

First understand the repository.

Then plan.

Then implement systematically.

After every major implementation stage, verify that the application still works.

When something fails, investigate the root cause instead of applying random patches.

Prioritize:

1. Correctness
2. Security
3. Maintainability
4. AI reliability
5. User experience
6. Performance

The final product should feel like a real SaaS platform for real-estate businesses, not a tutorial project.

**Vistara AI — Where Real Estate Meets AI.**

Start by analyzing the repository.
