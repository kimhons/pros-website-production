# Vercel Production Deployment Guide

This guide walks you through deploying the PROS website to Vercel with Drizzle ORM and MySQL/TiDB database.

## Prerequisites

Before deploying, ensure you have:

- [ ] GitHub account
- [ ] Vercel account (sign up at https://vercel.com)
- [ ] Production database ready (TiDB Cloud, PlanetScale, or MySQL hosting)
- [ ] Resend account with verified domain for email sending
- [ ] All required API keys and credentials

---

## Step 1: Set Up Production Database

### Option A: TiDB Cloud (Recommended - Free Tier Available)

1. Sign up at https://tidbcloud.com
2. Create a new cluster (Serverless tier is free)
3. Wait for cluster to be ready (~5 minutes)
4. Click "Connect" and copy the connection string
5. Format: `mysql://username:password@host:4000/database?ssl={"rejectUnauthorized":true}`

### Option B: PlanetScale

1. Sign up at https://planetscale.com
2. Create a new database
3. Create a production branch
4. Get connection string from "Connect" tab
5. Format: `mysql://username:password@host/database?ssl={"rejectUnauthorized":true}`

### Option C: Other MySQL Hosting

Any MySQL 5.7+ or MariaDB 10.2+ hosting will work. Ensure:
- SSL/TLS connection is enabled
- Remote connections are allowed
- Database is created and accessible

---

## Step 2: Push Code to GitHub

If you haven't already pushed your code to GitHub:

```bash
# Initialize git repository (if not already done)
cd /path/to/pros-website
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - PROS website ready for production"

# Create repository on GitHub (via web interface)
# Then add remote and push
git remote add origin https://github.com/YOUR_USERNAME/pros-website.git
git branch -M main
git push -u origin main
```

---

## Step 3: Import Project to Vercel

1. Go to https://vercel.com/new
2. Click "Import Git Repository"
3. Select your GitHub repository (`pros-website`)
4. Configure project settings:
   - **Framework Preset:** Other
   - **Build Command:** `pnpm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `pnpm install`
   - **Development Command:** `pnpm run dev`

5. **DO NOT deploy yet** - click "Environment Variables" first

---

## Step 4: Configure Environment Variables

Add the following environment variables in Vercel dashboard:

### Database Configuration

```
DATABASE_URL=mysql://username:password@host:4000/database?ssl={"rejectUnauthorized":true}
```

### Authentication & Security

```
JWT_SECRET=your-super-secret-jwt-key-min-32-characters
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://auth.manus.im
VITE_APP_ID=your-manus-app-id
OWNER_OPEN_ID=your-manus-open-id
OWNER_NAME=Your Name
```

### Email Configuration (Resend)

```
RESEND_API_KEY=re_your_resend_api_key
```

**Important:** You must verify a domain in Resend to send emails in production:
1. Go to https://resend.com/domains
2. Add your domain (e.g., prosradiationoncology.com)
3. Add DNS records as instructed
4. Wait for verification (usually 5-10 minutes)
5. Update `server/_core/email.ts` to use your verified domain:
   ```typescript
   from: options.from || 'PROS <noreply@prosradiationoncology.com>'
   ```

### S3 Storage Configuration

```
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-bucket-name
```

### Analytics (Optional - Manus Built-in)

```
VITE_ANALYTICS_ENDPOINT=https://analytics.manus.im
VITE_ANALYTICS_WEBSITE_ID=your-website-id
```

### Forge API (Optional - Manus Built-in)

```
BUILT_IN_FORGE_API_URL=https://forge.manus.im
BUILT_IN_FORGE_API_KEY=your-forge-api-key
VITE_FRONTEND_FORGE_API_URL=https://forge.manus.im
VITE_FRONTEND_FORGE_API_KEY=your-frontend-forge-key
```

### Application Branding

```
VITE_APP_TITLE=PROS - Precision Radiation Oncology Solutions
VITE_APP_LOGO=https://your-logo-url.com/logo.png
VITE_APP_URL=https://prosradiationoncology.com
```

### AI/ML API (if using AI features)

```
AIMLAPI_KEY=your-aimlapi-key
```

---

## Step 5: Deploy to Vercel

1. After adding all environment variables, click "Deploy"
2. Wait for build to complete (~3-5 minutes)
3. Vercel will provide a deployment URL (e.g., `pros-website.vercel.app`)

---

## Step 6: Run Database Migrations

After first deployment, you need to run migrations:

### Option A: Using Vercel CLI (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Link to your project
vercel link

# Run migrations in production
vercel env pull .env.production
pnpm db:push
```

### Option B: Manual SQL Execution

1. Generate migration SQL:
   ```bash
   pnpm drizzle-kit generate
   ```

2. Find generated SQL in `drizzle/` folder

3. Execute SQL manually in your database:
   - TiDB Cloud: Use SQL Editor in dashboard
   - PlanetScale: Use console or CLI
   - Other: Use phpMyAdmin, MySQL Workbench, or CLI

---

## Step 7: Set Up Custom Domain

1. In Vercel dashboard, go to your project
2. Click "Settings" → "Domains"
3. Add your custom domain (e.g., `prosradiationoncology.com`)
4. Follow DNS configuration instructions:
   - **A Record:** Point to Vercel's IP
   - **CNAME:** Point `www` to `cname.vercel-dns.com`
5. Wait for DNS propagation (5 minutes - 48 hours)
6. Vercel automatically provisions SSL certificate

---

## Step 8: Verify Deployment

### Check Core Functionality

- [ ] Homepage loads correctly
- [ ] Navigation works
- [ ] User authentication (login/logout)
- [ ] Job listings display
- [ ] Job application submission works
- [ ] File uploads to S3 work
- [ ] Email notifications are sent
- [ ] Admin dashboard accessible
- [ ] Job import system works
- [ ] Weekly reports scheduled

### Check Scheduled Jobs

The following schedulers should start automatically:
- **Job Import Scheduler:** Checks every 5 minutes for scheduled syncs
- **Weekly Report Scheduler:** Checks hourly, sends reports Monday 8 AM

Verify in Vercel logs:
1. Go to your project → "Deployments"
2. Click latest deployment → "Functions"
3. Check logs for:
   ```
   [Server] Job import scheduler started
   [Server] Weekly report scheduler started
   ```

### Test Email Delivery

1. Go to `/admin/import-analytics`
2. Click "Send Report Now" in Weekly Report Settings
3. Check admin email inbox
4. Verify email formatting and links work

---

## Step 9: Post-Deployment Configuration

### Update Application URLs

Update any hardcoded URLs in the codebase:

1. **Email Templates:** Update links in:
   - `server/_core/email.ts`
   - `server/services/weeklyImportReport.ts`

2. **OAuth Callbacks:** Update in Manus dashboard:
   - Callback URL: `https://yourdomain.com/api/oauth/callback`

### Set Up Monitoring

1. **Vercel Analytics:** Enable in project settings
2. **Error Tracking:** Consider Sentry integration
3. **Uptime Monitoring:** Use UptimeRobot or similar

### Configure CORS (if needed)

If you have external API consumers, update CORS in `server/_core/index.ts`

---

## Troubleshooting

### Build Fails

**Error:** `Cannot find module 'xyz'`
- Solution: Ensure all dependencies are in `package.json` dependencies (not devDependencies)

**Error:** `TypeScript errors`
- Solution: Run `pnpm check` locally and fix all errors before deploying

### Database Connection Issues

**Error:** `ECONNREFUSED` or `Connection timeout`
- Check DATABASE_URL format
- Ensure database allows connections from Vercel IPs (usually 0.0.0.0/0)
- Verify SSL settings match your provider

**Error:** `Table doesn't exist`
- Run database migrations (see Step 6)

### Email Not Sending

**Error:** `validation_error` from Resend
- Verify domain in Resend dashboard
- Update `from` address to use verified domain
- Check RESEND_API_KEY is correct

### Schedulers Not Running

- Check Vercel function logs for errors
- Ensure environment variables are set
- Verify server starts without errors

### File Upload Fails

**Error:** `S3 access denied`
- Check AWS credentials
- Verify bucket permissions
- Ensure CORS is configured on S3 bucket

---

## Environment Variables Checklist

Copy this checklist when configuring Vercel:

```
✅ DATABASE_URL
✅ JWT_SECRET
✅ OAUTH_SERVER_URL
✅ VITE_OAUTH_PORTAL_URL
✅ VITE_APP_ID
✅ OWNER_OPEN_ID
✅ OWNER_NAME
✅ RESEND_API_KEY
✅ AWS_ACCESS_KEY_ID
✅ AWS_SECRET_ACCESS_KEY
✅ AWS_REGION
✅ AWS_S3_BUCKET
✅ VITE_APP_TITLE
✅ VITE_APP_LOGO
✅ VITE_APP_URL
✅ AIMLAPI_KEY (optional)
✅ VITE_ANALYTICS_ENDPOINT (optional)
✅ VITE_ANALYTICS_WEBSITE_ID (optional)
✅ BUILT_IN_FORGE_API_URL (optional)
✅ BUILT_IN_FORGE_API_KEY (optional)
✅ VITE_FRONTEND_FORGE_API_URL (optional)
✅ VITE_FRONTEND_FORGE_API_KEY (optional)
```

---

## Production Best Practices

### Security

- [ ] Use strong JWT_SECRET (min 32 characters, random)
- [ ] Enable HTTPS only (Vercel does this automatically)
- [ ] Set up rate limiting for API endpoints
- [ ] Review and minimize exposed environment variables
- [ ] Enable Vercel's DDoS protection

### Performance

- [ ] Enable Vercel Edge Network
- [ ] Configure proper cache headers (already in vercel.json)
- [ ] Optimize images before uploading
- [ ] Monitor function execution times

### Monitoring

- [ ] Set up error alerts
- [ ] Monitor database performance
- [ ] Track API response times
- [ ] Review Vercel analytics weekly

### Backups

- [ ] Enable database backups (daily recommended)
- [ ] Export environment variables regularly
- [ ] Keep code in version control (GitHub)
- [ ] Document any manual configuration changes

---

## Rollback Procedure

If deployment fails or has critical issues:

1. **Instant Rollback in Vercel:**
   - Go to "Deployments"
   - Find last working deployment
   - Click "..." → "Promote to Production"

2. **Database Rollback:**
   - If migrations were applied, restore from backup
   - Or manually revert schema changes

3. **Environment Variables:**
   - Vercel keeps history of env var changes
   - Revert if needed via dashboard

---

## Support Resources

- **Vercel Documentation:** https://vercel.com/docs
- **Drizzle ORM Docs:** https://orm.drizzle.team
- **TiDB Cloud Docs:** https://docs.pingcap.com/tidbcloud
- **Resend Docs:** https://resend.com/docs

---

## Next Steps After Deployment

1. **Content Population:**
   - Add real job postings
   - Populate protocol library
   - Publish blog articles
   - Create first newsletter

2. **SEO Optimization:**
   - Submit sitemap to Google Search Console
   - Verify domain ownership
   - Set up Google Analytics

3. **Marketing:**
   - Announce launch
   - Share on social media
   - Email existing contacts

4. **Continuous Improvement:**
   - Monitor user feedback
   - Track analytics
   - Iterate on features

---

**Deployment Date:** _______________

**Deployed By:** _______________

**Production URL:** _______________

**Notes:** _______________
