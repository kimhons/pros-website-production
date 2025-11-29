# PROS Website - Production Deployment Checklist

Use this checklist to ensure a smooth deployment to Vercel.

## Pre-Deployment (Do These First)

### 1. Database Setup
- [ ] Create production database (TiDB Cloud / PlanetScale / MySQL)
- [ ] Copy connection string
- [ ] Test connection from local machine
- [ ] Create database user with appropriate permissions

### 2. Email Setup (Resend)
- [ ] Create Resend account
- [ ] Add and verify your domain
- [ ] Get API key
- [ ] Update `server/_core/email.ts` with verified domain email

### 3. S3 Storage Setup
- [ ] Create S3 bucket
- [ ] Configure bucket for public read access
- [ ] Create IAM user with S3 permissions
- [ ] Get access key and secret key
- [ ] Configure CORS on bucket

### 4. Code Preparation
- [ ] All features tested locally
- [ ] No TypeScript errors (`pnpm check`)
- [ ] All tests passing (`pnpm test`)
- [ ] Environment variables documented

---

## GitHub Setup

- [ ] Create GitHub repository
- [ ] Push code to main branch
- [ ] Verify all files are committed
- [ ] Check .gitignore excludes node_modules, .env, dist

```bash
git init
git add .
git commit -m "Production ready deployment"
git remote add origin https://github.com/YOUR_USERNAME/pros-website.git
git push -u origin main
```

---

## Vercel Configuration

### 1. Import Project
- [ ] Go to https://vercel.com/new
- [ ] Import from GitHub
- [ ] Select pros-website repository

### 2. Build Settings
- [ ] Framework: **Other**
- [ ] Build Command: `pnpm run build`
- [ ] Output Directory: `dist`
- [ ] Install Command: `pnpm install`

### 3. Environment Variables

**Required Variables:**
```
DATABASE_URL=mysql://...
JWT_SECRET=min-32-character-random-string
RESEND_API_KEY=re_...
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-bucket-name
VITE_APP_URL=https://yourdomain.com
```

**Manus OAuth (if using):**
```
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://auth.manus.im
VITE_APP_ID=your-app-id
OWNER_OPEN_ID=your-open-id
OWNER_NAME=Your Name
```

**Branding:**
```
VITE_APP_TITLE=PROS - Precision Radiation Oncology Solutions
VITE_APP_LOGO=https://your-logo-url.com/logo.png
```

**Optional (AI features):**
```
AIMLAPI_KEY=your-key
```

- [ ] All required env vars added
- [ ] Values double-checked
- [ ] No trailing spaces in values

---

## Deploy

- [ ] Click "Deploy" button
- [ ] Wait for build to complete (3-5 minutes)
- [ ] Check build logs for errors
- [ ] Note deployment URL

---

## Post-Deployment

### 1. Database Migrations
```bash
# Install Vercel CLI
npm i -g vercel

# Login and link
vercel login
vercel link

# Pull production env vars
vercel env pull .env.production

# Run migrations
pnpm db:push
```

- [ ] Migrations completed successfully
- [ ] Verify tables created in database

### 2. Verification Tests

**Basic Functionality:**
- [ ] Homepage loads
- [ ] Navigation works
- [ ] Images load
- [ ] Styles applied correctly

**Authentication:**
- [ ] Login page accessible
- [ ] Can log in successfully
- [ ] Can log out
- [ ] Protected routes work

**Job Board:**
- [ ] Job listings display
- [ ] Job detail pages work
- [ ] Application form submits
- [ ] Resume upload to S3 works

**Admin Dashboard:**
- [ ] Can access admin dashboard
- [ ] Job management works
- [ ] Application review works
- [ ] Import analytics loads

**Email Notifications:**
- [ ] Test email sending (use "Send Report Now")
- [ ] Verify email received
- [ ] Check email formatting
- [ ] Links in email work

**Scheduled Jobs:**
- [ ] Check Vercel function logs
- [ ] Verify schedulers started
- [ ] No error messages in logs

### 3. Custom Domain Setup
- [ ] Add domain in Vercel settings
- [ ] Configure DNS records
- [ ] Wait for DNS propagation
- [ ] Verify SSL certificate issued
- [ ] Test domain access

### 4. Final Configuration
- [ ] Update OAuth callback URL in Manus dashboard
- [ ] Update any hardcoded URLs in code
- [ ] Set up monitoring/alerts
- [ ] Configure backups

---

## Production Checklist

### Security
- [ ] HTTPS enabled (automatic with Vercel)
- [ ] Strong JWT secret used
- [ ] Database credentials secure
- [ ] API keys not exposed in client code
- [ ] CORS configured properly

### Performance
- [ ] Images optimized
- [ ] Cache headers configured
- [ ] CDN enabled (automatic with Vercel)
- [ ] Database indexed properly

### Monitoring
- [ ] Vercel Analytics enabled
- [ ] Error tracking set up
- [ ] Uptime monitoring configured
- [ ] Database monitoring enabled

### Content
- [ ] Sample job postings added
- [ ] Protocol library populated
- [ ] Blog articles published
- [ ] About page complete
- [ ] Contact form tested

---

## Rollback Plan

If issues occur:

1. **Immediate Rollback:**
   - Go to Vercel Deployments
   - Find last working deployment
   - Click "Promote to Production"

2. **Database Rollback:**
   - Restore from backup
   - Or manually revert migrations

3. **Notify Users:**
   - Post status update
   - Email affected users
   - Update social media

---

## Post-Launch Tasks

### Week 1
- [ ] Monitor error logs daily
- [ ] Check analytics for issues
- [ ] Gather user feedback
- [ ] Fix critical bugs

### Week 2-4
- [ ] Optimize performance based on metrics
- [ ] Add missing content
- [ ] Improve SEO
- [ ] Marketing push

### Ongoing
- [ ] Weekly analytics review
- [ ] Monthly security updates
- [ ] Quarterly feature additions
- [ ] Database backups verified

---

## Emergency Contacts

**Vercel Support:** support@vercel.com

**Database Provider:** _______________

**Domain Registrar:** _______________

**Team Lead:** _______________

---

## Deployment Log

**Date:** _______________

**Deployed By:** _______________

**Deployment URL:** _______________

**Production URL:** _______________

**Database:** _______________

**Issues Encountered:** 

_______________________________________________

_______________________________________________

**Resolution:** 

_______________________________________________

_______________________________________________

**Notes:** 

_______________________________________________

_______________________________________________
