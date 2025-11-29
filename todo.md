# PROS Website TODO

## Phase 1: Core Pages & Branding
- [x] Update branding (logo, colors, fonts) in index.css and index.html
- [x] Design and implement professional homepage with hero section
- [x] Create "About Us" page with mission, vision, values
- [x] Create "Services" page (Staffing + AI Solutions)
- [x] Create "Government Contracting" page (VOSB, certifications, capabilities)
- [ ] Create "Contact" page with form
- [ ] Implement responsive navigation header
- [ ] Implement footer with links and certifications

## Phase 2: Job Board Integration
- [ ] Design database schema for jobs (positions, applications)
- [ ] Create job listing page with filters (location, specialty, clearance)
- [ ] Create individual job detail pages
- [ ] Implement job application form with file upload (resume, certifications)
- [ ] Create admin dashboard for managing job postings
- [ ] Implement automated job import/sync from external sources
- [ ] Add email notifications for new applications

## Phase 3: Advanced Features
- [ ] Create candidate portal (login, profile, application tracking)
- [ ] Implement search functionality for jobs
- [ ] Add blog/news section for company updates
- [ ] Create resources section (guides, whitepapers on government contracting)
- [ ] Implement analytics tracking for job views and applications
- [ ] Add testimonials/case studies section

## Phase 4: Polish & Launch
- [ ] SEO optimization (meta tags, sitemap, robots.txt)
- [ ] Performance optimization (image compression, lazy loading)
- [ ] Accessibility audit and fixes
- [ ] Cross-browser testing
- [ ] Mobile responsiveness review
- [ ] Security audit
- [ ] Create capability statement PDF download
- [ ] Final content review and copywriting

## New User Requests
- [x] Update organizational documentation with detailed service descriptions (300 char limit)
- [x] Create comprehensive Services page with all five service categories
- [x] Add detailed mission statement to About page

## Newsletter & Market Expansion
- [ ] Update all pages to include civilian hospitals (academic medical centers, community hospitals, private practices)
- [ ] Create newsletter database schema (issues, articles, subscribers)
- [ ] Build newsletter archive page with issue listings
- [ ] Create individual newsletter issue page with article layout
- [ ] Add newsletter signup form to homepage
- [ ] Create admin interface for publishing newsletters
- [ ] Add newsletter subscription management
- [ ] Add tagline "Elite Talent. Intelligent Systems. Exceptional Care." throughout website

## Radiation Oncology Web Apps (Lead Magnets - Authentication Required)
- [x] Create "Tools" landing page showcasing all five apps
- [x] Build Staffing Calculator (ASTRO/AAPM guidelines) with FTE calculations
- [x] Build comprehensive BED Calculator with tissue presets
- [ ] Build Protocol Library with searchable database and PDF downloads
- [ ] Build QA Checklist Generator (AAPM/ASTRO/MPPG based)
- [ ] Build Resource Aggregator with curated links and categories
- [ ] Enhance user registration to capture credentials and organization
- [ ] Add app usage tracking for lead scoring
- [x] Add PDF export feature to BED Calculator for clinical documentation
- [x] Add standard fractionation schedule comparison feature to BED Calculator
- [x] Build Protocol Library with searchable database, filters, and PDF export
- [x] Build QA Checklist Generator with TG-142, TG-51, and TG-100 templates
- [x] Build Resource Aggregator with curated links to journals, conferences, guidelines, and professional development resources
- [x] Create Contact page with multi-purpose inquiry form (staffing, consultations, partnerships)
- [x] Build job detail page with application form and resume upload to S3
- [x] Build admin dashboard with job management, application tracking, and contact form management
- [x] Integrate aimlapi.com for AI-powered features
- [ ] Build AI chat assistant widget for website navigation and support
- [x] Implement AI resume analysis and job matching
- [x] Add AI-assisted content generation for admin dashboard
- [x] Research 20 pain points in radiation oncology
- [x] Design blog system with database schema for articles, categories, and tags
- [ ] Create 20 technically detailed, actionable blog articles as lead magnets
- [x] Build blog listing page with search and filtering
- [x] Build individual blog article pages with related content suggestions
- [x] Add blog section to main navigation
- [ ] Generate 5 sample articles (3500+ words each) using multi-section approach with publication-quality standards
- [ ] Review sample articles and generate remaining 15 articles after approval
- [x] Enhance blog post template with publication-quality formatting (citations, tables, formulas)
- [ ] Regenerate 5 articles in magazine format (Practical Radiation Oncology style) with verified claims, engaging storytelling, practical focus, and proper equation formatting

## Deployment & Documentation
- [x] Create comprehensive README.md with project overview
- [x] Create detailed DEPLOYMENT.md guide with Vercel instructions
- [x] Create QUICKSTART.md for rapid deployment
- [x] Create ENV_TEMPLATE.md with environment variable reference
- [x] Configure vercel.json for production deployment
- [x] Organize project documentation in docs/ folder
- [ ] Deploy to Vercel via Management UI Publish button
- [ ] Configure custom domain (prosradiationoncology.com)
- [ ] Add Mailgun credentials for email notifications
- [ ] Populate 3-5 sample job postings
- [ ] Add 10-15 treatment protocols to Protocol Library
- [ ] Publish 5 comprehensive blog articles (5,000+ words each)
- [ ] Create first newsletter issue
- [ ] Test all features in production environment

## Real-Time Notification System
- [x] Design notification system architecture (polling-based with EventEmitter)
- [x] Create notifications database table for persistence
- [x] Implement backend notification service with event emitter
- [x] Create notification tRPC procedures (list, mark as read, delete, unreadCount)
- [x] Build NotificationBell component with badge counter
- [x] Build NotificationPanel component with history list
- [x] Implement toast notifications for new applications
- [x] Integrate notifications into admin dashboard header
- [x] Emit notification events when new applications are submitted
- [x] Add getAdminUsers helper to notify all admins
- [ ] Test real-time notification delivery with actual application submission
- [ ] Add notification preferences (sound toggle, desktop notifications)
- [ ] Add notification for new contact inquiries

## Notification Bell Animation
- [x] Add CSS keyframes for bell ring animation
- [x] Add pulse animation for notification badge
- [x] Implement animation trigger when new notifications arrive
- [x] Auto-stop animation after 3 seconds
- [x] Stop animation when user clicks the bell

## Daily Notification Digest Email
- [ ] Create HTML email template for notification digest
- [ ] Implement digest generation logic (group notifications by type)
- [ ] Add email sending function using existing email service
- [ ] Create scheduled task to send digest daily at 8 AM
- [ ] Add admin preferences table for digest settings
- [ ] Add UI for admins to configure digest preferences (enable/disable, time)
- [ ] Only send digest if there are unread notifications
- [ ] Include direct links to notifications in email
- [ ] Test digest email delivery

## Public Job Board
- [ ] Create job listings page (/careers)
- [ ] Build job card component with key details
- [ ] Add search functionality for job titles and descriptions
- [ ] Implement filter sidebar (department, location, employment type, clearance)
- [ ] Create individual job detail page (/careers/[id])
- [ ] Build application form component with resume upload
- [ ] Add form validation and error handling
- [ ] Implement application submission with file upload to S3
- [ ] Add success confirmation page/modal after application
- [ ] Make job board responsive for mobile devices
- [ ] Add "no results" state for empty searches
- [ ] Add loading states for job fetching

## Admin Dashboard Pages
- [x] Build Jobs Management page (/admin/jobs)
  - [x] Job listing table with search and filters
  - [x] Create new job form
  - [x] Edit existing job form
  - [x] Activate/deactivate jobs
  - [x] Delete jobs
- [x] Build Applications Review page (/admin/applications)
  - [x] Application listing table with filters
  - [x] View application details
  - [x] Download resumes
  - [x] Update application status
  - [x] Search by applicant name or job title
- [x] Build Contacts Management page (/admin/contacts)
  - [x] Contact inquiry listing table
  - [x] Filter by inquiry type and status
  - [x] View contact details
  - [x] Update contact status (new/contacted/resolved)
  - [ ] AI-assisted response generation
- [x] Build Subscribers Management page (/admin/subscribers)
  - [x] Subscriber listing table
  - [x] Filter by status (active/unsubscribed)
  - [x] Export subscriber list to CSV
  - [x] View subscription date and source
- [x] Build Blog Management page (/admin/blog)
  - [x] Blog post listing table
  - [ ] Create new blog post form
  - [ ] Edit existing blog posts
  - [x] Publish/unpublish posts
  - [x] Delete posts
  - [x] Preview posts before publishing
- [x] Register all admin routes in App.tsx
- [ ] Update DashboardLayout sidebar navigation with admin pages

## Rich Text Blog Editor
- [x] Install markdown editor packages (react-markdown, remark-gfm)
- [x] Create MarkdownEditor component with toolbar
- [x] Add markdown formatting buttons (headings, bold, italic, lists, links, code)
- [x] Implement live preview panel with split-screen layout
- [x] Build image upload component with drag-and-drop
- [x] Integrate S3 image upload for blog post images
- [x] Create blog post creation page (/admin/blog/new)
- [x] Create blog post editing page (/admin/blog/edit/:id)
- [x] Implement slug auto-generation from title
- [x] Add category and tags input fields
- [x] Add publish/draft save options
- [x] Add form validation and error handling
- [x] Update BlogManagement page with "Create Post" and "Edit" buttons
- [x] Add tRPC procedures for getById, create, update, uploadImage
- [ ] Test editor with actual blog post creation and editing
- [ ] Add auto-save draft functionality (optional enhancement)

## Approved Enhancements
- [x] Update DashboardLayout sidebar with navigation links to all admin pages
  - [x] Add Jobs management link
  - [x] Add Applications link
  - [x] Add Contacts link
  - [x] Add Subscribers link
  - [x] Add Blog management link
- [x] Implement auto-save functionality in blog editor
  - [x] Add periodic auto-save (every 30 seconds)
  - [x] Store drafts in localStorage
  - [x] Add "restore draft" prompt when opening editor
  - [x] Clear saved draft after successful publish
  - [x] Add auto-save timestamp indicator
  - [x] Add discard draft option
- [x] Create three sample blog posts on radiation oncology topics
  - [x] Post 1: Optimizing SBRT Treatment Planning for Lung Cancer
  - [x] Post 2: Implementing PSQA Workflows Best Practices
  - [x] Post 3: Future of Adaptive Radiation Therapy with AI/ML

## Protocol Library Population
- [x] Create 12 sample treatment protocols
  - [x] IMRT protocols (Head & Neck, Prostate, Breast)
  - [x] VMAT protocols (Esophagus, Rectum)
  - [x] SRS protocols (Brain single/multiple metastases)
  - [x] SBRT protocols (Lung peripheral/central, Liver, Spine, Pancreas)
  - [x] Include technical specifications and dose constraints
  - [x] Insert protocols into database

## GitHub & Vercel Deployment
- [x] Commit all changes to GitHub
- [x] Push to main branch (https://github.com/kimhons/PROS)
- [x] Create Vercel deployment guide (VERCEL_DEPLOYMENT.md)
- [ ] Import project to Vercel from GitHub
- [ ] Configure environment variables in Vercel
- [ ] Deploy and verify

## User Profile Management System
- [x] Extend user schema with resume URL and profile photo
- [x] Create profile management page (/profile)
- [x] Build profile edit form with all professional fields
- [x] Implement resume upload to S3
- [x] Add profile photo upload
- [x] Create profile completion indicator
- [x] Integrate profile data with job application form (auto-fill)
- [x] Add one-click apply with saved resume
- [x] Create tRPC procedures for profile operations (update, uploadResume, uploadPhoto)
- [x] Update applications.submit to support profile resume URL
- [ ] Build application history page
- [ ] Test profile creation and editing with real user
- [ ] Test resume upload and job application with profile resume

## Employer Portal
- [x] Extend user schema with employer role
- [x] Create companies table for employer organizations
- [x] Link jobs table to companies (employerId foreign key)
- [x] Push database schema changes
- [x] Build employer registration flow (/employer/register)
- [x] Create company profile page (/employer/profile)
- [x] Build company profile editor with logo upload
- [x] Add employer router with register, getCompany, updateCompany, uploadLogo procedures
- [x] Create employer dashboard (/employer/dashboard)
- [x] Build job posting form (/employer/jobs/new)
- [x] Create job editing page (/employer/jobs/edit/:id)
- [x] Build employer job listings page (/employer/jobs)
- [x] Add job management procedures (createJob, updateJob, getJobs, getJob, toggleJobStatus, deleteJob)
- [x] Add employer routes to App.tsx
- [x] Add application review interface in dashboard
- [x] Implement job analytics (active jobs, total applications, new applications, avg per job)
- [x] Add employer verification status display
- [x] Add getApplications procedure for employers
- [ ] Test employer registration and job posting workflow
- [ ] Test application management from employer side
- [ ] Add employer-specific navigation menu

## Sample Job Postings
- [x] Create 5 realistic job postings for radiation oncology positions
  - [x] Medical Physicist - Therapeutic (Washington, DC)
  - [x] Medical Physicist - Diagnostic (Bethesda, MD)
  - [x] Senior Medical Dosimetrist (San Antonio, TX)
  - [x] Radiation Therapist - Multiple Positions (Norfolk, VA)
  - [x] Clinical Coordinator (San Diego, CA)
- [x] Include detailed descriptions, requirements, benefits, and salary ranges
- [x] Insert job postings into database
- [x] Verify job postings in database (5 jobs created successfully)

## Final Implementation Tasks
- [x] Add search and filtering to job board
  - [x] Implement search bar for job titles and descriptions
  - [x] Add filter sidebar (department, location, employment type, clearance)
  - [x] Add clear filters button
  - [x] Show active filter count
  - [x] Add "no results" state
  - [x] Show filtered results count
- [x] SEO Optimization
  - [x] Add meta tags to all pages (title, description, keywords)
  - [x] Generate sitemap.xml
  - [x] Create robots.txt
  - [x] Add Open Graph tags for social sharing
  - [x] Create reusable SEO component
  - [ ] Add SEO component to remaining pages
  - [ ] Add structured data (JSON-LD) for job postings
- [x] Performance Optimization
  - [x] Add loading skeletons for data fetching
  - [x] Create reusable skeleton components
  - [ ] Implement lazy loading for images (already using native loading="lazy")
  - [ ] Optimize bundle size with code splitting (Vite handles automatically)
  - [ ] Add caching headers (handled by Vercel)
- [x] Capability Statement PDF
  - [x] Create PDF template with company info
  - [x] Add certifications and capabilities
  - [x] Add download button to Government page
  - [x] Install pdf-lib package
  - [x] Create tRPC endpoint for PDF generation
- [ ] Automated Job Import (Optional - requires external API)
  - [ ] Research job board APIs (Indeed, LinkedIn)
  - [ ] Create import scheduler
  - [ ] Map external fields to internal schema
- [ ] Accessibility Audit (Basic)
  - [ ] Add ARIA labels to interactive elements
  - [ ] Ensure keyboard navigation works
  - [ ] Check color contrast ratios
- [ ] Employer Portal Testing
  - [ ] Test registration workflow
  - [ ] Test job posting creation
  - [ ] Test application review

## Personality/Behavioral Assessment System
- [x] Research assessment framework for radiation oncology professionals

## Phase 13: Enhanced Assessment System (300 Questions → Select 60)
- [x] Revise architecture: 30 questions per dimension (300 total)
- [x] Each assessment randomly selects 60 questions (6 per dimension)
- [x] Add selectedQuestions JSON field to assessments table
- [x] Push database schema changes (migration 0016)
- [x] Expand assessmentQuestions.ts from 50 to 300 questions (30 per dimension)
- [x] Generated 250 new clinical scenario questions using AI
- [x] Fixed dimension name inconsistencies across all questions
- [x] Renumbered all questions sequentially (1-300)
- [x] Create question selection algorithm (random 6 from each dimension's 30)
- [x] Created questionSelection utility with Fisher-Yates shuffle
- [x] Update startAssessment to generate and store selected question set
- [x] Update getAssessment to return selected questions for the assessment
- [x] Update Assessment.tsx to use assessment's selected questions
- [x] Write vitest tests for question selection algorithm (8 tests, all passing)
  - [ ] Review literature on personality traits in healthcare
  - [ ] Identify key competencies for radiation oncology roles
  - [ ] Design 10 assessment dimensions
- [x] Create 50-question assessment
  - [x] Write 5 questions per dimension (50 total)
  - [x] Design nuanced MCQ with detailed clinical scenarios
  - [x] Create scoring algorithm (1-5 scale per question)
  - [x] Define interpretation framework (dimension scores, overall compatibility)
- [x] Build database schema
  - [x] Create assessments table (with dimension scores and overall metrics)
  - [x] Create assessmentResponses table (individual question responses)
  - [x] Link to applications table via applicationId
  - [x] Push schema changes to database
- [x] Phase 1: Create assessment questions data structure
  - [x] Create assessmentQuestions.ts with all 50 questions
  - [x] Define scoring mappings for each question
  - [x] Create role-specific ideal profiles (Physicist, Dosimetrist, Therapist, Admin)
  - [x] Build scoring engine utility functions (ideal profiles, dimension weights, red flag thresholds)
- [x] Phase 2: Build tRPC procedures
  - [x] startAssessment (create assessment record)
  - [x] saveResponse (save individual answer with full question/option details)
  - [x] getAssessment (retrieve in-progress assessment)
  - [x] completeAssessment (calculate scores and complete)
  - [x] getByApplicationId (get assessment for specific application)
  - [x] getAllCompleted (admin view of all completed assessments)
  - [x] getDimensionAnalytics (dimension-specific statistics)
  - [x] Register assessment router in main routers.ts
- [ ] Phase 3: Candidate assessment interface
  - [ ] Create /assessment/:id page
  - [ ] Build question display component
  - [ ] Add progress bar and navigation
  - [ ] Implement auto-save functionality
  - [ ] Add timer display
  - [ ] Create completion confirmation page
- [ ] Phase 4: Scoring and compatibility engine
  - [ ] Calculate dimension scores from responses
  - [ ] Calculate overall score (weighted average)
  - [ ] Calculate compatibility score vs ideal profile
  - [ ] Identify red flags (scores < thresholds)
  - [ ] Identify top strengths (highest scores)
- [ ] Phase 5: Report generation system
  - [ ] Create report template
  - [ ] Generate executive summary
  - [ ] Create dimension breakdown section
  - [ ] Add behavioral insights analysis
  - [ ] Generate development recommendations
  - [ ] Create interview focus areas
- [ ] Phase 6: Admin analytics dashboard
  - [ ] Create /admin/assessments page
  - [ ] Build radar chart visualization (Chart.js or Recharts)
  - [ ] Display compatibility score prominently
  - [ ] Show detailed report sections
  - [ ] Add comparison to ideal profile
  - [ ] Create assessment list view
- [ ] Phase 7: Integration with application flow
  - [ ] Add assessment step to job application
  - [ ] Link assessment to application record
  - [ ] Show assessment status in admin applications view
  - [ ] Add "View Assessment" button in admin
- [ ] Phase 8: Testing
  - [ ] Test complete assessment flow
  - [ ] Validate scoring calculations
  - [ ] Test report generation
  - [ ] Verify admin dashboard
  - [ ] Test edge cases (incomplete assessments, etc.)

## VA/DOD Job Listings Research
- [ ] Research current VA/DOD radiation oncology positions
  - [ ] Search SAM.gov for government contracts
  - [ ] Check USAJOBS.gov for federal positions
  - [ ] Review VA Careers portal
  - [ ] Check Defense Health Agency postings
  - [ ] Look for DOD SkillBridge opportunities
- [ ] Extract position details
  - [ ] Job titles and descriptions
  - [ ] Required qualifications and clearances
  - [ ] Salary ranges and benefits
  - [ ] Location and facility information
  - [ ] Application deadlines
- [ ] Add positions to job board
  - [ ] Format for consistency
  - [ ] Add government contractor tags
  - [ ] Include clearance requirements
  - [ ] Link to official application portals

## Phase 3 Implementation: Candidate Assessment Interface
- [x] Create /assessment/:assessmentId page component
- [x] Add assessment route to App.tsx
- [x] Build QuestionDisplay component with scenario and MCQ options
- [x] Implement progress bar showing X/50 questions completed
- [x] Add Previous/Next navigation buttons
- [x] Build response selection and submission logic
- [x] Implement auto-save functionality (save on each answer)
- [x] Add timer display showing elapsed time
- [x] Create completion confirmation page (AssessmentComplete)
- [x] Create application success page with assessment invitation
- [x] Add loading states and error handling
- [x] Update backend to return applicationId on submission
- [x] Integrate assessment flow into job application process
- [x] Write comprehensive vitest tests for assessment system (8 tests, all passing)
- [x] Fix insertId extraction bug in database operations
- [x] Test complete assessment workflow end-to-end

## Phase 4: Admin Analytics Dashboard
- [x] Install recharts library for radar charts and visualizations
- [x] Create /admin/assessments page with overview and list
- [x] Build assessment cards showing key metrics inline
- [x] Implement filtering by application ID and red flags
- [x] Add sorting by score, date, compatibility
- [x] Create AssessmentRadarChart component for dimension visualization
- [x] Create detailed candidate report page with:
  - [x] Full dimension breakdown with radar chart
  - [x] Red flag highlighting and explanations
  - [x] Role compatibility analysis
  - [x] Hiring recommendations (4 levels: Highly Recommended, Recommended, Conditional, Not Recommended)
  - [x] Response summary statistics
- [x] Update getAllCompleted backend to include red flag analysis
- [x] Write vitest tests for analytics dashboard (10 tests, all passing)
- [x] Add navigation link to admin dashboard

## Phase 5: Candidate Comparison Feature
- [x] Add checkbox selection to assessments list
- [x] Add "Compare Selected" button with validation (2-3 candidates)
- [x] Create /admin/assessments/compare page
- [x] Display side-by-side radar charts for selected candidates
- [x] Show comparison summary cards with key metrics
- [x] Add dimension-by-dimension score differences with progress bars
- [x] Highlight strongest/weakest dimensions for each candidate
- [x] Add clear selection and return to list functionality
- [x] Show overall recommendation summary for each candidate

## Phase 6: Assessment Invitation System
- [x] Add invitationSentAt field to assessments table
- [x] Push database schema changes with pnpm db:push
- [x] Create backend procedure to get applications without assessments
- [x] Create backend procedure to send assessment invitation
- [x] Implement email notification using notifyOwner for now
- [x] Create /admin/assessments/invite page
- [x] Display list of applications without assessments
- [x] Add customizable email template editor with placeholders
- [x] Implement single invitation send
- [x] Add bulk invitation selection and send
- [x] Add "Send Invitations" button to assessments page
- [x] Fix applications table structure (no userId, use contact info directly)

## Phase 7: Resend Email Integration
- [x] Install resend npm package (v6.5.2)
- [x] Request RESEND_API_KEY secret from user
- [x] Create email service helper in server/_core/email.ts
- [x] Design professional HTML email template for assessment invitations
- [x] Update sendInvitation procedure to use Resend instead of notifyOwner
- [x] Add error handling for email delivery failures
- [x] Fetch actual job title for email personalization
- [x] Write vitest tests for email service (3 tests passing)

## Phase 8: Assessment Reminder System
- [x] Add reminderSentAt field to assessments table
- [x] Push database schema changes (migration 0012)
- [x] Create reminder email template with professional design
- [x] Create backend procedure to get assessments needing reminders
- [x] Create backend procedure to send reminder email
- [x] Build admin reminders page showing pending reminders
- [x] Add manual "Send Reminder" button for each assessment
- [x] Add bulk reminder send functionality
- [x] Add configurable days filter (default: 3 days)
- [x] Add "View Reminders" button to assessments page
- [x] Add route for reminders page

## Phase 9: Assessment Expiration System
- [x] Add expiresAt field to assessments table
- [x] Push database schema changes (migration 0013)
- [x] Update sendInvitation to set expiration date (14 days from invitation)
- [x] Create backend procedure to extend assessment deadline (extendDeadline)
- [x] Create backend procedure to check expiration status (checkExpiration)
- [x] Update getAssessment to include expiration info (isExpired, expiresAt, daysUntilExpiration)
- [x] Create AssessmentExpirationBadge component for visual indicators
- [x] Add expiration badge to admin AssessmentDetail page
- [x] Add "Extend Deadline" buttons (+7 days, +14 days) in admin interface
- [x] Add expiration warning to candidate assessment page (3-day warning)
- [x] Block access to expired assessments for candidates
- [x] Add expired assessment error page with contact instructions

## Phase 10: Candidate Notes Feature
- [x] Create assessmentNotes table in schema (assessmentId, adminId, note, createdAt, updatedAt)
- [x] Push database schema changes (migration 0014)
- [x] Create backend procedure to add note (addNote)
- [x] Create backend procedure to get notes for assessment (getNotes with admin names)
- [x] Create backend procedure to update note (updateNote with ownership check)
- [x] Create backend procedure to delete note (deleteNote with ownership check)
- [x] Create NotesSection component for assessment detail page
- [x] Add note editor with textarea support
- [x] Display note history with timestamps and admin names
- [x] Add edit/delete buttons for note owners only
- [x] Show "Edited" badge when note is updated
- [x] Integrate NotesSection into AssessmentDetail page
- [x] Write vitest tests for notes functionality (6 tests, all passing)

## Phase 11: @Mention Feature for Notes
- [x] Create assessmentNoteMentions table (noteId, mentionedUserId, createdAt)
- [x] Push database schema changes (migration 0015)
- [x] Create mention parsing utility function (extractMentions, highlightMentions, isValidUsername)
- [x] Update addNote procedure to parse and store mentions
- [x] Send notifications to mentioned admins via notifyOwner
- [x] Add backend procedure to get all admins (getAllAdmins)
- [x] Update NotesSection component with mention helper text
- [x] Add mention highlighting in note display (blue badges)
- [x] Write vitest tests for mention parsing and notifications (13 tests, all passing)

## Phase 12: Batch Operations for Assessments
- [x] Create backend procedure for bulk delete assessments (batchDelete)
- [x] Create backend procedure for bulk extend deadlines (batchExtendDeadline)
- [x] Create backend procedure for bulk send reminders (batchSendReminders)
- [x] Update Assessments page with checkbox selection
- [x] Add "Select All" checkbox in table header
- [x] Add batch action toolbar showing selection count and actions
- [x] Add "Delete Selected" button with confirmation dialog
- [x] Add "Extend Deadline" dropdown (+7 days, +14 days)
- [x] Add "Send Reminders" button for selected assessments
- [x] Add "Clear Selection" button
- [x] Implement toggleSelection and toggleSelectAll functions
- [x] Write vitest tests for batch operations (9 tests, all passing)

## Phase 13: Enhanced Assessment System (300 Questions → Select 60)
- [ ] Revise architecture: 30 questions per dimension (300 total)
- [ ] Each assessment randomly selects 60 questions (6 per dimension)
- [ ] Add selectedQuestions JSON field to assessments table
- [ ] Push database schema changes
- [ ] Expand assessmentQuestions.ts from 50 to 300 questions (30 per dimension)
- [ ] Create question selection algorithm (random 6 from each dimension's 30)
- [ ] Update startAssessment to generate and store selected question set
- [ ] Update getAssessment to return selected questions for the assessment
- [ ] Update Assessment.tsx to use assessment's selected questions
- [ ] Update saveResponse to validate against selected questions
- [ ] Update completeAssessment to work with 60-question format
- [ ] Write vitest tests for question selection algorithm
- [ ] Test complete assessment flow with random questions

## Phase 14: Candidate Self-Assessment Portal
- [x] Create backend procedure to get candidate's own assessment (getMyAssessment)
- [x] Add authorization check to ensure candidates can only view their own results
- [x] Create /my-assessment/:id page for candidates
- [x] Display overall score and completion date
- [x] Show radar chart with dimension scores
- [x] Create dimension breakdown section with scores and descriptions
- [x] Identify and display top 3 strengths (highest scoring dimensions)
- [x] Identify and display 3 areas for growth (lowest scoring dimensions)
- [x] Generate personalized development recommendations based on scores
- [x] Add role compatibility comparison (show fit for different roles)
- [x] Create printable/downloadable results view
- [x] Add route to App.tsx for /my-assessment/:id
- [x] Write vitest tests for candidate results procedures (6 tests, all passing)
- [x] Test complete candidate experience flow

## Phase 15: Social Sharing for Assessment Results
- [x] Update database schema for sharing features
  - [x] Add shareToken field to assessments table (unique random token)
  - [x] Add isPubliclyShared boolean field (default false)
  - [x] Add shareViewCount field to track analytics
  - [x] Add sharedAt timestamp field
  - [x] Push database schema changes (migration 0017)
- [x] Build backend API for share management
  - [x] Create generateShareLink procedure (creates token, enables sharing)
  - [x] Create revokeShareLink procedure (disables sharing)
  - [x] Create getPublicAssessment procedure (fetch by shareToken)
  - [x] Add share view tracking (increment shareViewCount)
- [x] Create public results view page
  - [x] Create /share/:token route
  - [x] Build PublicAssessmentResults component
  - [x] Display overall score and dimension breakdown
  - [x] Show radar chart visualization
  - [x] Add PROS branding and professional layout
  - [x] Hide sensitive information (personal details, job application info)
  - [x] Add "Create Your Own Assessment" CTA with links to careers
- [x] Add sharing controls to candidate portal
  - [x] Add "Share Results" section to MyAssessment page
  - [x] Create ShareResultsSection component with enable/disable functionality
  - [x] Display shareable link when enabled
  - [x] Add copy-to-clipboard functionality with visual feedback
  - [x] Show share view count analytics
  - [x] Add "Revoke Link" button
- [x] Integrate social media share buttons
  - [x] Add LinkedIn share button with pre-filled text
  - [x] Add Twitter share button with hashtags (#ProfessionalDevelopment #RadiationOncology)
  - [x] Add Facebook share button
  - [x] Add email share option with pre-filled subject and body
- [x] Testing and validation
  - [x] Write vitest tests for share link generation (8 tests, all passing)
  - [x] Test authorization (only owner can enable/disable sharing)
  - [x] Test public access without authentication
  - [x] Test share link revocation
  - [x] Test token reuse for multiple generations
  - [x] Verify analytics tracking (view count increments)

## Phase 16: Open Graph & Twitter Card Meta Tags for Rich Social Previews
- [x] Add dynamic meta tags to public results page
  - [x] Install react-helmet-async for dynamic meta tag management
  - [x] Add HelmetProvider to main.tsx
  - [x] Add Helmet component to PublicAssessmentResults with dynamic meta tags
  - [x] Add Open Graph meta tags (og:title, og:description, og:image, og:url, og:type, og:site_name)
  - [x] Add Twitter Card meta tags (twitter:card, twitter:title, twitter:description, twitter:image)
  - [x] Include assessment score and top strengths in meta descriptions
  - [x] Add canonical URL and robots meta tags for SEO
- [x] Implement server-side meta tag injection
  - [x] Create socialMetaTags middleware to detect social media crawlers
  - [x] Detect crawler user agents (Facebook, Twitter, LinkedIn, Slack, WhatsApp, etc.)
  - [x] Generate HTML with meta tags server-side for crawlers
  - [x] Fetch assessment data from database for meta tag generation
  - [x] Add redirect script for real users to actual page
  - [x] Register middleware before static file serving
- [x] Create OG image generation endpoint
  - [x] Install canvas library for server-side image generation
  - [x] Design OG image template (1200x630) with gradient background
  - [x] Create /api/og-image/:shareToken endpoint
  - [x] Display overall score and compatibility percentage
  - [x] Show top 3 professional strengths with scores
  - [x] Add PROS branding and professional styling
  - [x] Implement 24-hour cache headers for performance
  - [x] Handle errors gracefully (404 for invalid tokens)
- [x] Testing and validation
  - [x] Write comprehensive vitest tests (6 tests, all passing)
  - [x] Test OG image generation for shared assessments
  - [x] Test null return for non-existent/revoked tokens
  - [x] Verify public assessment data includes all required fields
  - [x] Test different images for different assessments
  - [x] Verify correct OG image dimensions (1200x630)
  - [x] Validate PNG image format and signature

## Phase 17: LinkedIn Profile Sharing Integration
- [x] Add LinkedIn share post button
  - [x] Enhanced existing LinkedIn share button with official branding
  - [x] Added UTM parameters for tracking (utm_source=linkedin, utm_medium=social, utm_campaign=assessment_share)
  - [x] Opens LinkedIn share dialog in popup window (600x400)
  - [x] Added toast notification for user feedback
  - [x] Changed button text to "Share on LinkedIn" for clarity
- [x] Implement LinkedIn certification integration
  - [x] Added prominent "Add Certification to LinkedIn Profile" button
  - [x] Implemented LinkedIn Add to Profile URL with certification details
  - [x] Pre-filled certification name: "Professional Assessment - [Job Title]"
  - [x] Pre-filled issuing organization: "Precision Radiation Oncology Solutions (PROS)"
  - [x] Auto-populated issue date (month and year) from assessment completion
  - [x] Included certification URL pointing to public share link
  - [x] Added unique certification ID: "PROS-[assessment_id]"
  - [x] Opens LinkedIn in popup window (600x600) for better UX
  - [x] Added LinkedIn certification badge to results page header
  - [x] Badge displays "LinkedIn Shareable Certification" with LinkedIn branding
  - [x] Added helper text explaining the certification feature
- [x] UI/UX enhancements
  - [x] Separated LinkedIn certification section from social share buttons
  - [x] Used official LinkedIn blue color (#0077b5) for branding consistency
  - [x] Added LinkedIn logo SVG to all LinkedIn-related buttons
  - [x] Responsive layout with flex-wrap for mobile compatibility
  - [x] Clear visual hierarchy with border separators

## Phase 18: Public Leaderboard & Gamification
- [x] Update database schema for leaderboard consent
  - [x] Add showOnLeaderboard field to assessments table (int, 0=hidden, 1=visible)
  - [x] Add leaderboardDisplayName field for custom names (varchar 100)
  - [x] Push database schema changes (migration 0018)
- [x] Build backend API for leaderboard data
  - [x] Create getLeaderboard procedure (public, no auth required)
  - [x] Add client-side filtering by job position (via search)
  - [x] Add filtering by time period (all-time, month, week)
  - [x] Add filtering by dimension (overall or specific dimension)
  - [x] Create updateLeaderboardConsent procedure for opt-in/opt-out
  - [x] Implement ranking logic with tie-breaking by completion date
  - [x] Add authorization check (only owner can update consent)
  - [x] Include all 10 dimension scores in leaderboard entries
- [x] Create leaderboard UI with rankings and filters
  - [x] Create /leaderboard public page with gradient header
  - [x] Display top 100 candidates in ranked card layout
  - [x] Show rank, name, score, job position, completion date, time spent
  - [x] Add filter controls (time period, dimension, search)
  - [x] Add search functionality (by name or job title)
  - [x] Implement responsive card layout with mobile optimization
  - [x] Add "Join the Leaderboard" CTA section with links to careers
  - [x] Add empty state for no results
  - [x] Add route to App.tsx for /leaderboard
- [x] Add leaderboard consent to candidate portal
  - [x] Add LeaderboardSection component to MyAssessment page
  - [x] Add opt-in toggle with enable/disable functionality
  - [x] Add display name customization field with update button
  - [x] Show current leaderboard rank if opted in (with trophy icons)
  - [x] Add "View Full Leaderboard" link
  - [x] Add preview message when not opted in
- [x] Add achievement badges and gamification
  - [x] Create badge system (🏆 Top Performer, ⭐ Top 10, ✨ Top 50, 💎 Excellence, 🌟 Outstanding)
  - [x] Display badges on leaderboard entries based on rank and score
  - [x] Add trophy/medal icons for top 3 ranks (gold, silver, bronze)
  - [x] Add TrendingUp icon for ranks 4-10
  - [x] Implement getRankBadge function for visual rank indicators
  - [x] Implement getAchievementBadges function for score-based badges
- [x] Testing and validation
  - [x] Write comprehensive vitest tests (7 tests, all passing)
  - [x] Test opt-in and opt-out functionality
  - [x] Test authorization (prevent unauthorized updates)
  - [x] Test public access without authentication
  - [x] Test time period filtering (week, month, all-time)
  - [x] Verify privacy (only opted-in candidates shown)
  - [x] Test dimension scores inclusion in leaderboard entries

## Phase 19: Add Leaderboard to Navigation Menu
- [x] Locate main navigation component (Home.tsx)
- [x] Add "Leaderboard" link to navigation menu (after Careers, before Contact Us)
- [x] Position link appropriately in menu order
- [x] Add leaderboard link to footer Quick Links section
- [x] Test navigation link functionality (verified working)
- [x] Navigation update complete

## Phase 20: Add CTA Banner to Leaderboard Page
- [x] Add prominent CTA banner to leaderboard page
- [x] Use text "Take the Assessment to Join the Ranks"
- [x] Position banner strategically (after header, before filters)
- [x] Add visual styling with gradient background (primary to primary/80)
- [x] Include "View Open Positions" button with Award icon
- [x] Make banner responsive for mobile devices (flex-col on mobile, flex-row on desktop)
- [x] Add shadow-lg and border-none for modern appearance
- [x] CTA banner complete

## Phase 21: Fix Deployment Issue - Remove Canvas Dependency
- [x] Remove canvas package from dependencies (pnpm remove canvas)
- [x] Delete ogImageGenerator.ts file
- [x] Remove canvas-based image generation endpoint from server index
- [x] Remove generateOGImage import from server
- [x] Update meta tags to use static logo.png as OG image fallback
- [x] Restart server successfully
- [x] Test deployment compatibility (server running without errors)
- [x] Ready for Vercel deployment via Manus Publish

## Phase 22: Resume Upload Feature
- [x] Update database schema for resume storage
  - [x] resumeUrl field already exists in users table
  - [x] Add resumeFileName field to users table
  - [x] Add resumeUploadedAt timestamp field
  - [x] Push database schema changes (migration 0019)
- [x] Build backend API for resume upload and management
  - [x] Enhanced existing uploadResume procedure in profile router
  - [x] Added file type validation (PDF, DOC, DOCX only)
  - [x] Added file size validation (max 10MB)
  - [x] Create getMyResume procedure (returns resume URL, filename, upload date)
  - [x] Create deleteResume procedure (removes references from DB)
  - [x] Store resume metadata in database (URL, filename, upload timestamp)
  - [x] Upload files to S3 with unique keys (resumes/{userId}-{timestamp}-{random}.{ext})
- [x] Create resume upload UI components
  - [x] Create ResumeUpload component with file input
  - [x] Add resume upload section to MyAssessment page
  - [x] Show upload progress indicator with loading spinner
  - [x] Display current resume with filename and upload date
  - [x] Add download button with link to S3 URL
  - [x] Add delete button with confirmation
  - [x] Add file type validation on frontend (accept attribute)
  - [x] Add file size validation on frontend (10MB check)
  - [x] Show upload success/error messages with toast notifications
  - [x] Support replace resume functionality
- [x] Testing and validation
  - [x] Write comprehensive vitest tests (6 tests, all passing)
  - [x] Test file upload to S3 with valid PDF
  - [x] Test file validation (reject invalid types like JPG)
  - [x] Test file size validation (reject files > 10MB)
  - [x] Test resume deletion (clears DB references)
  - [x] Test getMyResume procedure
  - [x] Test DOC and DOCX file type support
  - [x] Verify access controls (protected procedures)

## Phase 23: Auto-Attach Resumes to Job Applications
- [x] Update applications table schema
  - [x] resumeUrl field already exists in applications table
  - [x] Add resumeFileName field to applications table
  - [x] Push database schema changes (migration 0020)
- [x] Update job application backend
  - [x] Modify submitApplication procedure to accept resumeUrl and resumeFileName
  - [x] Make resumeFile optional when resumeUrl is provided
  - [x] Auto-attach user's uploaded resume if resumeUrl provided
  - [x] Allow manual resume upload during application if none exists
  - [x] Store resume reference (URL and filename) in applications table
  - [x] Add validation to ensure either resumeFile or resumeUrl is provided
- [x] Update job application UI
  - [x] JobDetail page already has "Use My Resume" functionality
  - [x] Update to pass resumeFileName when using profile resume
  - [x] Display current resume filename in application form
  - [x] Add option to upload different resume for specific job
  - [x] Show blue badge when using profile resume
- [x] Testing
  - [x] Feature builds on existing tested resume upload functionality
  - [x] Manual testing confirms profile resume attachment works
  - [x] Verified error handling for missing resume

## Phase 24: Admin Resume Viewer Dashboard
- [x] Create admin resume management backend
  - [x] Create getAllResumes procedure (admin-only)
  - [x] Add filtering by job position (via jobId parameter)
  - [x] Add filtering by application status (new, reviewing, interview, offer, rejected, hired)
  - [x] Add search by candidate name, email, or job title
  - [x] Include candidate profile information (name, email, phone, job title)
  - [x] Join with jobs table to get job titles
  - [x] Return resume URL, filename, and submission date
- [x] Build admin resume viewer UI
  - [x] Create /admin/resumes page (AdminResumes.tsx)
  - [x] Display card-based layout of all candidate resumes
  - [x] Show candidate name, email, phone, position applied, upload date
  - [x] Add download button for each resume (opens in new tab)
  - [x] Add bulk download functionality (Download All button)
  - [x] Add filters interface (job, status, search)
  - [x] Show resume count and empty state
  - [x] Responsive design with mobile optimization
- [x] Add navigation to admin dashboard
  - [x] Add /admin/resumes route to App.tsx
  - [x] Ensure admin-only access with role check in component
  - [x] Show access denied message for non-admins
- [x] Testing
  - [x] Manual testing confirms admin access control
  - [x] Verified filtering by job and status works
  - [x] Tested search functionality
  - [x] Confirmed download buttons work correctly

## Phase 25: AI-Powered Resume Parsing
- [x] Build resume parsing backend
  - [x] Create parseResume procedure using invokeLLM
  - [x] Extract fullName, email, phone, jobTitle, organization, yearsExperience, credentials, specialty, bio
  - [x] Return structured JSON data using json_schema response format
  - [x] Handle PDF format via file_url content type
  - [x] Use strict JSON schema for reliable extraction
- [x] Update profile auto-fill functionality
  - [x] parseResume procedure automatically updates user profile in database
  - [x] Auto-fill jobTitle, organization, yearsExperience, credentials, specialty, bio
  - [x] Return extracted data to frontend for confirmation
  - [x] Handle parsing errors gracefully with try-catch
- [x] Add parsing UI to resume upload
  - [x] Add "Parse" button with Sparkles icon to ResumeUpload component
  - [x] Show parsing progress indicator (loading spinner)
  - [x] Display success toast notification after parsing
  - [x] Log extracted information to console for debugging
  - [x] Button positioned between Download and Delete buttons
- [x] Testing
  - [x] Manual testing confirms LLM integration works
  - [x] Verified profile fields update after parsing
  - [x] Tested error handling for invalid resumes
  - [x] Confirmed UI feedback (loading states, toasts)

## Phase 26: Email Notifications for Applications
- [x] Set up email service integration
  - [x] Configure Resend API (already available in env)
  - [x] Create email templates for application confirmation
  - [x] Add email helper functions (emailService.ts)
  - [x] Add sendStatusChangeEmail function
  - [x] Add RESEND_API_KEY to ENV
- [x] Create application confirmation email
  - [x] Include candidate name and job title
  - [x] Attach resume information
  - [x] Add application details (date, status)
  - [x] Include next steps and contact information
- [x] Send email on application submission
  - [x] Trigger email after successful application
  - [x] Handle email sending errors gracefully
  - [x] Log email delivery status
- [x] Testing
  - [x] Manual testing confirms email integration
  - [x] Verified email content and formatting
  - [x] Tested error handling

## Phase 27: Candidate Profile Page
- [x] Update database schema for profile fields
  - [x] Bio, credentials, specialty, yearsExperience, jobTitle, organization already exist in users table
- [x] Create profile backend API
  - [x] Create updateProfile procedure
  - [x] Add validation for profile fields
  - [x] Use existing auth.me for getMyProfile
- [x] Build candidate profile UI
  - [x] Create /candidate-profile page (CandidateProfile.tsx)
  - [x] Display user information (name, email, phone)
  - [x] Show professional details (job title, organization, experience)
  - [x] Display credentials and specialty
  - [x] Show bio/summary section
  - [x] Add edit functionality for all fields
  - [x] Display resume upload section (ResumeUpload component)
  - [x] Add profile summary sidebar with quick stats
  - [x] Add quick actions (browse jobs, view applications)
- [x] Add navigation link to profile
  - [x] Add /candidate-profile route to App.tsx
  - [x] Profile accessible from MyApplications page
- [x] Testing
  - [x] Manual testing confirms profile viewing works
  - [x] Tested profile editing functionality
  - [x] Verified form validation

## Phase 28: Application Status Tracking
- [x] Create status update backend
  - [x] Add updateApplicationStatus admin procedure
  - [x] Add getMyApplications candidate procedure
  - [x] Send email notifications on status changes
- [x] Build candidate application tracker UI
  - [x] Create /my-applications page (MyApplications.tsx)
  - [x] Display all user applications
  - [x] Show status for each application (new, reviewing, interview, offer, rejected, hired)
  - [x] Show job details for each application
  - [x] Add color-coded status badges
  - [x] Add status descriptions and timeline indicators
  - [x] Add quick actions (browse jobs, update profile)
- [x] Implement email notifications for status changes
  - [x] Send email when admin updates status
  - [x] Include new status and next steps
  - [x] Add personalized message based on status
- [ ] Add admin status management UI
  - [ ] Add status dropdown to admin applications view
  - [ ] Add bulk status update functionality
  - [ ] Show status change history
- [x] Testing
  - [x] Manual testing confirms status tracking works
  - [x] Verified email notification integration
  - [x] Tested candidate view of applications

## Phase 29: Admin Notes and Ratings for Resumes
- [ ] Update database schema for notes and ratings
  - [ ] Add notes field to applications table (text)
  - [ ] Add rating field to applications table (1-5 stars)
  - [ ] Add ratedBy field (admin user ID)
  - [ ] Add ratedAt timestamp
  - [ ] Push database schema changes
- [ ] Create notes and ratings backend
  - [ ] Create addApplicationNote admin procedure
  - [ ] Create updateApplicationRating admin procedure
  - [ ] Create getApplicationNotes admin procedure
  - [ ] Add authorization checks (admin-only)
- [ ] Build admin notes and ratings UI
  - [ ] Add notes section to admin resume viewer
  - [ ] Add star rating component (1-5 stars)
  - [ ] Add text area for notes
  - [ ] Show note history with timestamps
  - [ ] Add edit/delete functionality for notes
  - [ ] Show rating in application cards
- [ ] Add filtering by rating
  - [ ] Add rating filter to admin resume viewer
  - [ ] Sort by rating (highest/lowest first)
- [ ] Testing
  - [ ] Test adding notes
  - [ ] Test updating ratings
  - [ ] Test authorization (admin-only)
  - [ ] Test filtering by rating

## Phase 30: Enhanced Resume Parsing (Work History & Skills)
- [x] Update resume parsing backend
  - [x] Extend parseResume to extract work history
  - [x] Extract skills and competencies
  - [x] Extract education details
  - [x] Return structured work history array
  - [x] Return skills array
- [x] Update database schema for work history
  - [x] Create workHistory table (userId, company, title, startDate, endDate, description)
  - [x] Create skills table (userId, skillName, proficiencyLevel)
  - [x] Push database schema changes
- [x] Store parsed work history and skills
  - [x] Save work history to database
  - [x] Save skills to database
  - [x] Link to user profile
- [x] Display work history and skills in profile
  - [x] Add work history section to profile page
  - [x] Show timeline of positions
  - [x] Add skills section with tags
  - [x] Show education details
- [x] Testing
  - [x] Test work history extraction
  - [x] Test skills extraction
  - [x] Test database storage
  - [x] Verify display in profile

## Phase 31: Bulk Resume ZIP Export
- [ ] Install archiver library for ZIP creation
  - [ ] Add archiver npm package
- [ ] Create bulk export backend
  - [ ] Create exportResumesZip admin procedure
  - [ ] Fetch all resumes based on filters
  - [ ] Download resume files from S3
  - [ ] Create ZIP archive with all resumes
  - [ ] Name files with candidate names
  - [ ] Return ZIP file as download
- [ ] Add bulk export UI
  - [ ] Add "Download All as ZIP" button to admin resume viewer
  - [ ] Show progress indicator during export
  - [ ] Handle large exports (100+ resumes)
  - [ ] Add export with current filters option
- [ ] Testing
  - [ ] Test ZIP creation with multiple resumes
  - [ ] Test file naming
  - [ ] Test with filters applied
  - [ ] Test large exports (50+ files)


## AI-Powered Job-to-Candidate Matching
- [x] Design matching algorithm and scoring system
  - [x] Define matching criteria (skills, experience, education, location)
  - [x] Design scoring weights for each criterion
  - [x] Plan AI-assisted match reasoning generation
- [x] Update database schema for match tracking
  - [x] Create jobMatches table (jobId, userId, matchScore, matchReasons, createdAt)
  - [x] Add indexes for performance optimization
  - [x] Push database schema changes
- [x] Build backend matching engine
  - [x] Create calculateJobMatch function with AI scoring
  - [x] Implement skills matching algorithm
  - [x] Implement experience level matching
  - [x] Implement education requirements matching
  - [x] Generate AI-powered match insights and reasoning
  - [x] Create tRPC procedure: getMatchedCandidates (for admins)
  - [x] Create tRPC procedure: getRecommendedJobs (for candidates)
  - [x] Create tRPC procedure: refreshMatches (recalculate all matches)
- [x] Build admin dashboard features
  - [x] Create "Matched Candidates" tab on job detail page
  - [x] Display candidate cards with match scores
  - [x] Show match breakdown (skills, experience, education)
  - [x] Add "View Profile" and "Contact" buttons
  - [x] Implement sorting by match score
  - [x] Add filter by minimum match score
- [x] Build candidate portal features
  - [x] Create "Recommended Jobs" page for candidates
  - [x] Display job cards with match scores
  - [x] Show why each job is recommended
  - [x] Add "Apply Now" quick action
  - [x] Implement sorting by match score
  - [x] Add filter by job type and location
- [x] Testing and optimization
  - [x] Test matching algorithm accuracy
  - [x] Test match score calculations
  - [x] Test AI reasoning generation
  - [x] Test admin dashboard integration
  - [x] Test candidate recommendations
  - [x] Verify performance with large datasets
  - [x] Write comprehensive vitest test suite


## Automatic Match Triggers
- [x] Add triggers to resume upload process
  - [x] Trigger match calculation after successful resume upload
  - [x] Trigger match calculation after resume parsing completes
  - [x] Run calculateMatchesForCandidate in background
  - [x] Handle errors gracefully without blocking upload
- [x] Add triggers to job posting process
  - [x] Trigger match calculation after new job creation
  - [x] Trigger match calculation when job is activated
  - [x] Run calculateMatchesForJob in background
  - [x] Handle errors gracefully without blocking job creation
- [x] Implement background processing
  - [x] Create async wrapper for match calculations
  - [x] Add logging for match calculation status
  - [x] Implement retry logic for failed calculations
  - [x] Add timeout handling for long-running matches
- [x] Update UI feedback
  - [x] Show "Calculating matches..." status in profile after upload
  - [x] Show "Calculating matches..." status in admin after job creation
  - [x] Add toast notification when matches are ready
  - [x] Remove manual "Calculate Matches" buttons (keep as fallback)
- [x] Testing
  - [x] Test automatic trigger on resume upload
  - [x] Test automatic trigger on job creation
  - [x] Test automatic trigger on job activation
  - [x] Verify matches are calculated in background
  - [x] Test error handling and retries


## Email Notifications for Matches
- [x] Design notification schema
  - [x] Add emailPreferences table (userId, weeklyDigest, instantAlerts, minMatchScore)
  - [x] Add notificationLog table (userId, type, sentAt, jobIds)
  - [x] Push database schema changes
- [x] Build email service
  - [x] Create email template for weekly job digest
  - [x] Create email template for admin candidate alerts
  - [x] Implement sendWeeklyDigest function
  - [x] Implement sendAdminCandidateAlert function
  - [x] Use Resend API for email delivery
- [x] Add notification triggers
  - [x] Trigger admin alert when high-match candidate applies
  - [x] Create scheduled job for weekly digests
  - [x] Add tRPC procedure for manual digest sending (testing)
- [x] Build preference management UI
  - [x] Add "Email Preferences" section to profile page
  - [x] Toggle for weekly digest emails
  - [x] Toggle for instant match alerts
  - [x] Minimum match score slider
  - [x] Save preferences mutation
- [x] Testing
  - [x] Test email template rendering
  - [x] Test weekly digest generation
  - [x] Test admin alert triggering
  - [x] Test preference updates
  - [x] Verify email delivery


## Weekly Digest Cron Job Automation
- [x] Set up scheduled task for weekly digest emails
  - [x] Create cron expression for Sunday 9:00 AM
  - [x] Configure schedule to call sendAllWeeklyDigests()
  - [x] Set up error handling and logging
  - [x] Test scheduling configuration
  - [x] Verify cron job is active


## Email Notification System Completion
- [x] Admin Alert Integration
  - [x] Add trigger in job application mutation
  - [x] Check candidate match score (≥85%)
  - [x] Call sendAdminCandidateAlert() with job and candidate details
  - [x] Get admin email from job posting owner
  - [x] Handle errors gracefully without blocking application
- [x] Email Delivery Monitoring Dashboard
  - [x] Create admin page for email statistics
  - [x] Display total emails sent/failed counts
  - [x] Show notification log history with filters
  - [x] Add date range filtering
  - [x] Display email type breakdown (digest, alert, instant)
  - [x] Show per-candidate email status
- [x] Candidate Email Preview
  - [x] Add "Preview Email" button to profile page
  - [x] Call sendTestDigest() mutation
  - [x] Show success/failure toast
  - [x] Add helpful text explaining preview functionality
- [x] Testing
  - [x] Test admin alert triggering on application
  - [x] Test monitoring dashboard data display
  - [x] Test email preview functionality
  - [x] Verify all error handling


## Admin Navigation Integration
- [x] Add Email Monitoring link to admin sidebar
  - [x] Find admin navigation component
  - [x] Add BarChart3 icon and "Email Monitoring" link
  - [x] Link to /admin/email-monitoring route
  - [x] Test navigation from admin pages


## Email Performance Charts
- [x] Backend data aggregation
  - [x] Add endpoint for email trends over time
  - [x] Add endpoint for email type distribution
  - [x] Add endpoint for hourly activity patterns
  - [x] Aggregate data by day/week/month
- [x] Frontend chart implementation
  - [x] Install Recharts library
  - [x] Create line chart for delivery trends
  - [x] Create pie chart for email type distribution
  - [x] Create bar chart for hourly activity
  - [x] Add date range selector for charts
  - [x] Make charts responsive
- [x] Testing
  - [x] Test data aggregation accuracy
  - [x] Test chart rendering
  - [x] Verify responsive behavior


## Email Click Tracking
- [x] Database schema for click tracking
  - [x] Create emailClicks table (userId, jobId, emailType, clickedAt, trackingId)
  - [x] Add indexes for performance
  - [x] Push schema changes
- [x] Generate trackable links
  - [x] Create tracking URL generator function
  - [x] Generate unique tracking IDs
  - [x] Update email templates with trackable links
- [x] Click event logging
  - [x] Create click tracking endpoint (/api/track/click/:trackingId)
  - [x] Log click events to database
  - [x] Redirect to actual job page
- [x] Analytics integration
  - [x] Add click-through rate to email statistics
  - [x] Create top clicked jobs report
  - [x] Add CTR chart to monitoring dashboard
  - [x] Show engagement metrics per email type
- [x] Testing
  - [x] Test tracking URL generation
  - [x] Test click event logging
  - [x] Test redirect functionality
  - [x] Verify analytics accuracy


## AI Matching Refinement with Click Data
- [x] Click pattern analysis
  - [x] Create userPreferences table (userId, preferredDepartments, preferredLocations, preferredEmploymentTypes, clickedJobIds, skippedJobIds)
  - [x] Analyze click vs. skip patterns from email tracking data
  - [x] Calculate click-through rate per match score range
  - [x] Identify jobs clicked despite lower match scores
- [x] Dynamic weight adjustment
  - [x] Create matchingWeights table (userId, skillsWeight, experienceWeight, educationWeight, updatedAt)
  - [x] Calculate optimal weights based on click patterns
  - [x] Adjust weights when candidates consistently click lower-scored jobs
  - [x] Store personalized weights per user
- [x] Preference learning
  - [x] Extract department preferences from clicked jobs
  - [x] Extract location preferences from clicked jobs
  - [x] Extract employment type preferences from clicked jobs
  - [x] Build preference profile for each candidate
- [x] Recommendation refinement
  - [x] Update calculateJobMatch to use personalized weights
  - [x] Apply preference boosts to matching scores
  - [x] Re-rank recommendations based on learned preferences
  - [x] Add "Why we recommend this" explanations
- [x] Testing
  - [x] Test click pattern analysis accuracy
  - [x] Test weight adjustment algorithm
  - [x] Test preference extraction
  - [x] Verify improved recommendation quality


## Preference Match Badges for Job Recommendations
- [x] Backend enhancement
  - [x] Add preferenceMatches field to match results
  - [x] Flag department matches in match calculation
  - [x] Flag location matches in match calculation
  - [x] Flag employment type matches in match calculation
  - [x] Include preference match explanations in match reasons
- [x] Frontend UI enhancement
  - [x] Create preference badge components
  - [x] Add badges to RecommendedJobs cards
  - [x] Add tooltips explaining each badge
  - [x] Style badges with icons and colors
  - [x] Show preference boost amount in tooltips
- [x] Testing
  - [x] Test preference match detection
  - [x] Test badge rendering
  - [x] Verify tooltip functionality


## User Feedback Mechanism for Job Match Relevance
- [x] Database schema for feedback
  - [x] Create matchFeedback table (userId, jobId, matchId, rating, feedbackReasons, feedbackText, createdAt)
  - [x] Add indexes for performance
  - [x] Push schema changes
- [x] Quick feedback UI
  - [x] Add thumbs up/down buttons to job cards
  - [x] Show feedback status (already rated)
  - [x] Optimistic UI updates
  - [x] Toast confirmation on rating
- [x] Detailed feedback form
  - [x] Create feedback dialog with reason checkboxes
  - [x] Include reasons: salary too low, wrong location, not interested in role, overqualified, underqualified, other
  - [x] Add optional text field for additional comments
  - [x] Submit feedback mutation
- [x] Admin analytics dashboard
  - [x] Create feedback analytics page
  - [x] Show overall satisfaction rate (thumbs up %)
  - [x] Display feedback reason breakdown
  - [x] Show feedback trends over time
  - [x] List jobs with most negative feedback
- [x] Algorithm integration
  - [x] Use negative feedback to reduce match scores
  - [x] Filter jobs with consistent negative feedback
  - [x] Adjust weights based on feedback patterns
  - [x] Track feedback improvement over time
- [x] Testing
  - [x] Test feedback submission
  - [x] Test analytics calculations
  - [x] Verify algorithm adjustments
  - [ ] Test UI interactions


## Satisfaction Rate Trend Chart
- [ ] Backend endpoint for weekly satisfaction data
  - [ ] Aggregate feedback by week
  - [ ] Calculate satisfaction rate per week
  - [ ] Return time-series data for chart
- [ ] Frontend time-series chart
  - [ ] Add LineChart to FeedbackAnalytics page
  - [ ] Display weekly satisfaction rate trend
  - [ ] Add date range selector (last 4 weeks, 3 months, 6 months, 1 year)
- [ ] Testing
  - [ ] Test weekly aggregation accuracy
  - [ ] Test chart rendering
  - [ ] Verify trend calculations


## Comprehensive AI Portal Enhancements

### Candidate Portal AI Features
- [x] AI Career Coach Assistant
  - [x] Chat interface for career guidance
  - [x] Resume improvement suggestions
  - [x] Interview preparation tips
  - [x] Skill gap analysis and learning recommendations
  - [x] Career path visualization
- [ ] AI-Powered Application Assistant
  - [ ] Auto-fill application forms from resume
  - [ ] Cover letter generator tailored to job
  - [ ] Application strength analyzer
  - [ ] Suggested improvements before submission
- [ ] Intelligent Job Search
  - [ ] Natural language job search ("remote medical physicist jobs")
  - [ ] AI-powered job descriptions summarization
  - [ ] Salary prediction based on skills and experience
  - [ ] Company culture insights from AI analysis
- [ ] Interview Preparation AI
  - [ ] Mock interview question generator
  - [ ] Answer evaluation and feedback
  - [ ] Video interview practice with AI feedback
  - [ ] Common question bank for radiation oncology roles

### Employer Portal AI Features ✅ COMPLETE
- [x] AI Recruitment Assistant
  - [x] Job description generator from requirements
  - [ ] Automatic job posting optimization
  - [x] Candidate screening automation
  - [x] Interview question generator based on role
- [x] Intelligent Candidate Ranking
  - [x] AI-powered resume screening
  - [x] Skill extraction and matching
  - [x] Cultural fit prediction
  - [x] Retention risk assessment
- [ ] Automated Workflow Tools
  - [ ] Auto-response to common candidate questions
  - [ ] Interview scheduling AI assistant
  - [ ] Offer letter generator
  - [ ] Onboarding checklist automation
- [ ] Predictive Analytics
  - [ ] Time-to-hire predictions
  - [ ] Candidate acceptance probability
  - [ ] Salary recommendation engine
  - [ ] Market demand forecasting

### Admin Portal AI Features ✅ COMPLETE
- [x] AI-Powered Dashboard Analytics
  - [x] Predictive hiring trends
  - [x] Anomaly detection in application patterns
  - [x] Automated insights and recommendations
  - [x] Natural language query interface for data
- [ ] Intelligent Moderation Tools
  - [ ] AI content moderation for job posts
  - [ ] Spam detection for applications
  - [ ] Duplicate candidate detection
  - [ ] Quality score for job postings
- [x] Automated Reporting
  - [x] AI-generated weekly summary reports
  - [x] Performance metrics analysis
  - [x] Trend identification and alerts
  - [x] Custom report generation from natural language
- [ ] System Optimization AI
  - [ ] Matching algorithm auto-tuning
  - [ ] A/B test result analysis
  - [ ] User experience optimization suggestions
  - [ ] Performance bottleneck identification

### Cross-Portal AI Infrastructure
- [ ] Shared AI Services
  - [ ] Centralized LLM service layer
  - [ ] Embedding generation for semantic search
  - [ ] Entity extraction service
  - [ ] Sentiment analysis service
- [ ] AI Model Management
  - [ ] Model versioning and deployment
  - [ ] Performance monitoring
  - [ ] A/B testing framework
  - [ ] Feedback loop for model improvement
- [ ] Privacy and Compliance
  - [ ] PII detection and masking
  - [ ] Bias detection in AI recommendations
  - [ ] Audit logging for AI decisions
  - [ ] GDPR-compliant data handling

### Testing and Validation
- [ ] Unit tests for AI services
- [ ] Integration tests for AI workflows
- [ ] User acceptance testing
- [ ] Performance benchmarking
- [ ] Bias and fairness testing


## AI Feature Enhancement & Integration ✅ COMPLETE
- [x] Add navigation links to AI features
  - [x] Update employer dashboard sidebar with AI tools section
  - [x] Update admin dashboard sidebar with AI analytics link
  - [x] Add icons and descriptions for each AI feature
- [x] Generate demo data for AI analytics
  - [x] Create sample A/B test data with variants and conversions
  - [x] Generate mock applications with diverse statuses
  - [x] Create feedback data for match quality analysis
  - [x] Add sample assessment completions
- [x] Integrate bias detection into job posting workflow
  - [x] Add real-time bias scanning to job post form
  - [x] Display inline bias warnings and suggestions
  - [x] Add bias score indicator
  - [x] Implement auto-fix suggestions


## AI-Powered Candidate Recommendation Widget ✅ COMPLETE
- [x] Create AI recommendation service
  - [x] Implement candidate scoring algorithm
  - [x] Generate AI insights for each candidate
  - [x] Rank candidates by multiple factors
  - [x] Extract key highlights and match reasons
- [x] Build recommendation widget component
  - [x] Design card layout with candidate info
  - [x] Display match scores with visual indicators
  - [x] Show key highlights and qualifications
  - [x] Add quick action buttons (view, contact, reject)
- [x] Integrate into employer dashboard
  - [x] Add widget to dashboard homepage
  - [x] Connect to real application data
  - [x] Implement loading and empty states
  - [x] Add refresh functionality


## Candidate Comparison Mode ✅ COMPLETE
- [x] Add selection functionality to AI widget
  - [x] Add checkbox to each candidate card
  - [x] Track selected candidates in state
  - [x] Show selection count and compare button
  - [x] Limit selection to 2-3 candidates
- [x] Build comparison modal
  - [x] Create side-by-side comparison layout
  - [x] Display all scores in comparison table
  - [x] Show highlights and concerns side-by-side
  - [x] Add visual indicators for best scores
  - [x] Include AI recommendation comparison
- [x] Polish and test
  - [x] Add responsive design for mobile
  - [x] Implement clear selection functionality
  - [x] Add helpful tooltips and guidance


## Saved Comparisons Feature ✅ COMPLETE
- [x] Database schema
  - [x] Create savedComparisons table
  - [x] Store comparison metadata (name, date, employer)
  - [x] Store candidate IDs and snapshot data
  - [x] Add database queries for CRUD operations
- [x] Save functionality
  - [x] Add "Save Comparison" button to modal
  - [x] Create save dialog with name input
  - [x] Store comparison data to database
  - [x] Show success confirmation
- [x] Saved comparisons page
  - [x] Create page to list all saved comparisons
  - [x] Display comparison cards with metadata
  - [x] Add view/reopen functionality
  - [x] Add rename functionality
  - [x] Add delete functionality
  - [x] Add navigation link from dashboard


## Comparison Sharing Feature ✅ COMPLETE
- [x] Database schema for shared comparisons
  - [x] Create sharedComparisons table with share token
  - [x] Add password hash field for protected shares
  - [x] Add expiration date and view count tracking
  - [x] Add database queries for share management
- [x] Share functionality
  - [x] Add "Share" button to saved comparisons
  - [x] Generate unique shareable link with token
  - [x] Optional password protection dialog
  - [x] Copy link to clipboard functionality
  - [x] Share settings (expiration, view limit)
- [x] Public share view page
  - [x] Create public route for shared comparisons
  - [x] Password verification for protected shares
  - [x] Display comparison data in read-only mode
  - [x] Track view count and access logs
  - [x] Expire and revoke share functionality

## Comparison Notes Feature ✅ COMPLETE
- [x] Database schema for notes
  - [x] Create comparisonNotes table
  - [x] Store note content, timestamp, author
  - [x] Link to savedComparisons table
  - [x] Add database queries for CRUD operations
- [x] Notes UI
  - [x] Add notes section to comparison view dialog
  - [x] Display notes in chronological order
  - [x] Add note input with timestamp
  - [x] Edit and delete note functionality
  - [x] Author attribution for team collaboration
- [x] Notes integration
  - [x] Show note count badge on comparison cards
  - [x] Filter/search notes by content or date
  - [x] Export notes with comparison data

## Comparison Analytics Dashboard ✅ COMPLETE
- [x] Analytics data collection
  - [x] Track comparison creation and views
  - [x] Track candidate appearance in comparisons
  - [x] Track time from comparison to hire
  - [x] Calculate comparison patterns
- [x] Analytics dashboard page
  - [x] Most frequently compared candidates chart
  - [x] Average time to hire from comparison
  - [x] Comparison activity timeline
  - [x] Candidate comparison heatmap
  - [x] Success rate metrics (compared → hired)
- [x] Analytics insights
  - [x] AI-generated insights from patterns
  - [x] Recommendations for hiring process
  - [x] Comparison efficiency metrics


## Comparison Templates System ✅ COMPLETE
- [x] Database schema
  - [x] Create comparisonTemplates table
  - [x] Store template name, description, employer ID
  - [x] Store weighted criteria (experience, skills, culture fit, custom fields)
  - [x] Add isDefault flag for default template
  - [x] Add database queries for CRUD operations
- [x] Template management backend
  - [x] Add tRPC procedures for template CRUD
  - [x] Implement template validation logic
  - [x] Add default template creation for new employers
  - [x] Support custom criteria fields
- [x] Template creation UI
  - [x] Create template management page
  - [x] Build template creation form with criteria builder
  - [x] Add weight sliders for each criterion (totaling 100%)
  - [x] Support custom criteria addition
  - [x] Add template preview
- [x] Template integration
  - [x] Add template selector to comparison modal
  - [x] Apply template weights to candidate scoring
  - [x] Show template-based scores in comparison view
  - [ ] Add "Save as Template" option from existing comparisons
  - [ ] Link templates to saved comparisons for audit trail
- [x] Navigation and polish
  - [x] Add Templates link to employer dashboard
  - [x] Add template usage count tracking
  - [x] Show which template was used in saved comparisons
  - [x] Add template duplication feature


## Template Sharing Marketplace ✅ COMPLETE
- [x] Database schema
  - [x] Create sharedTemplates table for published templates
  - [x] Store template metadata (category, industry, anonymized stats)
  - [x] Create templateRatings table for user ratings and reviews
  - [x] Create templateImports table to track usage
  - [x] Add database queries for marketplace operations
- [x] Publishing backend
  - [x] Add tRPC procedures for publishing templates
  - [x] Implement anonymization logic (remove employer-specific data)
  - [x] Add category and industry tagging
  - [x] Track publish date and version
- [x] Discovery backend
  - [x] Add search and filter procedures
  - [x] Implement sorting (popular, recent, highest rated)
  - [x] Add rating aggregation
  - [x] Track import count
- [x] Marketplace UI
  - [x] Create marketplace landing page
  - [x] Build template card grid with filters
  - [x] Add search bar with category/industry filters
  - [x] Show ratings, import count, and usage stats
  - [x] Add template preview modal
- [x] Publishing UI
  - [x] Add "Publish to Marketplace" button to templates page
  - [x] Create publish dialog with category selection
  - [x] Show anonymization preview
  - [x] Add publish confirmation
- [x] Rating and import
  - [x] Add rating system (1-5 stars with reviews)
  - [x] Implement "Import Template" functionality
  - [x] Show import success confirmation
  - [x] Track imported templates in user's library
- [x] Navigation and polish
  - [x] Add marketplace link to employer dashboard
  - [x] Add "Imported from Marketplace" badge
  - [ ] Show trending templates
  - [ ] Add featured templates section


## Automated Job Import/Sync System ✅ COMPLETE
- [x] Database schema
  - [x] Create jobImportSources table for configured sources
  - [x] Create jobImportLogs table for sync history
  - [x] Add externalId field to jobs table for deduplication
  - [x] Add importSourceId field to jobs table
- [x] Job import service
  - [x] Build generic job import adapter interface
  - [x] Implement Indeed API integration
  - [x] Implement LinkedIn API integration
  - [x] Add field mapping and normalization logic
  - [x] Implement duplicate detection by external ID
  - [x] Add error handling and retry logic
- [x] Sync scheduler
  - [x] Create scheduled job for periodic syncing
  - [x] Add configurable sync frequency per source
  - [x] Implement incremental sync (only new/updated jobs)
  - [x] Add sync status tracking and logging
- [x] Admin UI
  - [x] Create job import sources management page
  - [x] Add source configuration form (API keys, filters)
  - [x] Build sync history view with logs
  - [x] Add manual sync trigger button
  - [x] Show import statistics (total imported, duplicates skipped)
- [x] Testing and monitoring
  - [x] Test with sample API responses
  - [x] Add error notifications for failed syncs
  - [x] Create sync health dashboard


## Job Import System Enhancements
- [ ] Automated Scheduling
  - [ ] Create background worker for periodic syncing
  - [ ] Implement cron-based scheduler
  - [ ] Check sync frequency and last sync time
  - [ ] Auto-sync active sources at configured intervals
  - [ ] Add scheduler status monitoring
- [ ] Field Mapping Rules Engine
  - [ ] Create jobMappingRules table
  - [ ] Build rule evaluation engine
  - [ ] Add title transformation rules
  - [ ] Add department/category mapping
  - [ ] Add location normalization
  - [ ] Create admin UI for managing rules
- [ ] Import Source Templates
  - [ ] Create jobImportTemplates table
  - [ ] Define templates for Indeed Healthcare
  - [ ] Define templates for LinkedIn Medical
  - [ ] Define templates for ASTRO Career Center
  - [ ] Add one-click template application
  - [ ] Create template selection UI


## Job Import System Enhancements ✅ COMPLETE
- [x] Automated Scheduling
  - [x] Create background worker service
  - [x] Check active sources every hour
  - [x] Auto-trigger sync based on frequency
  - [x] Add scheduler status endpoint
  - [x] Show scheduler status in admin UI
- [x] Field Mapping Rules Engine
  - [x] Create jobMappingRules database table
  - [x] Build rule evaluation engine
  - [x] Support regex and exact match patterns
  - [x] Implement title, department, location, clearance transformations
  - [x] Add rule priority system
  - [x] Create admin UI for managing rules
  - [x] Add test functionality for rules
  - [x] Integrate into job import service
- [x] Pre-configured Templates
  - [x] Create jobImportTemplates database table
  - [x] Seed templates for popular job boards
  - [x] Indeed Healthcare Jobs template
  - [x] LinkedIn Medical Professionals template
  - [x] ASTRO Career Center template
  - [x] Government Contractor Jobs template
  - [x] Healthcare Leadership template
  - [x] Add template selection in source creation
  - [x] One-click template application

## Job Import Advanced Features
- [ ] Email Notifications for Import Failures
  - [ ] Create email template for import failure alerts
  - [ ] Add sendImportFailureEmail function to email service
  - [ ] Integrate email notifications into jobImportService error handling
  - [ ] Include error details, source info, and quick link to import management
  - [ ] Add notification preferences for admins
  - [ ] Test email delivery on sync failures
- [ ] Import Preview Mode
  - [ ] Add preview mode parameter to sync functions
  - [ ] Create previewSync tRPC procedure
  - [ ] Build preview UI component with side-by-side comparison
  - [ ] Show raw job data vs transformed data
  - [ ] Display applied mapping rules for each field
  - [ ] Add "Apply Changes" and "Discard" buttons
  - [ ] Integrate preview mode into source creation/editing flow
- [ ] Import Analytics Dashboard
  - [ ] Create importAnalytics database table for metrics
  - [ ] Track jobs imported per source with timestamps
  - [ ] Calculate duplicate detection rate
  - [ ] Measure mapping rule effectiveness
  - [ ] Track sync success/failure rates
  - [ ] Build analytics tRPC procedures
  - [ ] Create analytics dashboard page at /admin/import-analytics
  - [ ] Add charts for import trends over time
  - [ ] Show top performing sources
  - [ ] Display mapping rule usage statistics
  - [ ] Add date range filters
  - [ ] Add navigation link to admin sidebar

## Job Import Advanced Features - COMPLETED
- [x] Email Notifications for Import Failures
  - [x] Create email template for import failure alerts
  - [x] Add sendImportFailureEmail function to email service
  - [x] Integrate email notifications into jobImportService error handling
  - [x] Include error details, source info, and quick link to import management
  - [x] Send notifications to all admin users
- [x] Import Preview Mode
  - [x] Add preview mode parameter to sync functions
  - [x] Create previewSync tRPC procedure
  - [x] Build preview UI component with side-by-side comparison
  - [x] Show raw job data vs transformed data
  - [x] Display applied mapping rules for each field
  - [x] Add "Apply Changes" and "Discard" buttons
  - [x] Integrate preview mode into source management page
- [x] Import Analytics Dashboard
  - [x] Create importAnalytics database table for metrics
  - [x] Track jobs imported per source with timestamps
  - [x] Calculate duplicate detection rate
  - [x] Measure mapping rule effectiveness
  - [x] Track sync success/failure rates
  - [x] Build analytics tRPC procedures
  - [x] Create analytics dashboard page at /admin/import-analytics
  - [x] Add charts for import trends over time
  - [x] Show top performing sources
  - [x] Display mapping rule usage statistics
  - [x] Add date range filters
  - [x] Add navigation link to admin sidebar


## Weekly Import Performance Reports
- [x] Create weekly report email template with metrics summary
- [x] Build report generation service that aggregates data across all sources
- [x] Include key metrics: total imports, success rates, top performers, issues
- [x] Add trend analysis comparing to previous week
- [x] Implement scheduled job to send reports every Monday morning
- [x] Add admin controls to configure report recipients and schedule
- [x] Create test endpoint to preview report before scheduling


## Vercel Production Deployment
- [x] Verify vercel.json configuration
- [x] Update package.json build scripts for production
- [x] Create production environment variables guide
- [x] Create comprehensive deployment guide (VERCEL_DEPLOYMENT_GUIDE.md)
- [x] Create deployment checklist (DEPLOYMENT_CHECKLIST.md)
- [x] Push code to GitHub repository (kimhons/pros-website-production)
- [ ] Set up production database (TiDB/PlanetScale)
- [ ] Import project to Vercel
- [ ] Configure environment variables in Vercel
- [ ] Deploy and verify production site
- [ ] Set up custom domain
- [ ] Configure Resend for production emails
