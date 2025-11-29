import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Careers from "./pages/Careers";
import Services from "./pages/Services";
import About from "./pages/About";
import Government from "./pages/Government";
import Newsletter from "./pages/Newsletter";
import Tools from "./pages/Tools";
import StaffingCalculator from "./pages/StaffingCalculator";
import BEDCalculator from "./pages/BEDCalculator";
import ProtocolLibrary from "./pages/ProtocolLibrary";
import QAChecklistGenerator from "./pages/QAChecklistGenerator";
import ResourceAggregator from "./pages/ResourceAggregator";
import Contact from "./pages/Contact";
import JobDetail from "./pages/JobDetail";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminJobs from "./pages/admin/Jobs";
import AdminApplications from "./pages/admin/Applications";
import AdminContacts from "./pages/admin/Contacts";
import AdminSubscribers from "./pages/admin/Subscribers";
import AdminBlogManagement from "./pages/admin/BlogManagement";
import AdminBlogEditor from "./pages/admin/BlogEditor";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Profile from "./pages/Profile";
import EmployerRegister from "./pages/employer/Register";
import EmployerProfile from "./pages/employer/CompanyProfile";
import EmployerJobs from "./pages/employer/Jobs";
import EmployerPostJob from "./pages/employer/PostJob";
import EmployerDashboard from "./pages/employer/Dashboard";
import Assessment from "./pages/Assessment";
import AssessmentComplete from "./pages/AssessmentComplete";
import ApplicationSuccess from "./pages/ApplicationSuccess";
import AdminAssessments from "./pages/admin/Assessments";
import AssessmentDetail from "./pages/admin/AssessmentDetail";
import AdminResumes from "./pages/AdminResumes";
import AssessmentCompare from "./pages/admin/AssessmentCompare";
import AssessmentInvite from "./pages/admin/AssessmentInvite";
import AssessmentReminders from "./pages/admin/AssessmentReminders";
import MyAssessment from "./pages/MyAssessment";
import PublicAssessmentResults from "./pages/PublicAssessmentResults";
import Leaderboard from "./pages/Leaderboard";
import CandidateProfile from "./pages/CandidateProfile";
import MyApplications from "./pages/MyApplications";
import RecommendedJobs from "./pages/RecommendedJobs";
import AICareerCoach from "./pages/AICareerCoach";
import AIJobGenerator from "./pages/employer/AIJobGenerator";
import AIInterviewQuestions from "./pages/employer/AIInterviewQuestions";
import SavedComparisons from "./pages/employer/SavedComparisons";
import SharedComparison from "./pages/SharedComparison";
import ComparisonAnalytics from "./pages/employer/ComparisonAnalytics";
import ComparisonTemplates from "./pages/employer/ComparisonTemplates";
import TemplateMarketplace from "./pages/employer/TemplateMarketplace";
import AdminMatchedCandidates from "./pages/admin/MatchedCandidates";
import AdminEmailMonitoring from "./pages/admin/EmailMonitoring";
import AdminFeedbackAnalytics from "./pages/admin/FeedbackAnalytics";
import AdminAIAnalytics from "./pages/admin/AIAnalytics";
import JobImportManagement from "./pages/admin/JobImportManagement";
import MappingRules from "./pages/admin/MappingRules";
import ImportAnalytics from "./pages/admin/ImportAnalytics";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path="/share/:token" component={SharedComparison} />
      <Route path={"/about"} component={About} />
      <Route path={"/services"} component={Services} />
      <Route path={"/government"} component={Government} />
      <Route path={"/newsletter"} component={Newsletter} />
      <Route path={"/tools"} component={Tools} />
      <Route path={"/tools/staffing-calculator"} component={StaffingCalculator} />
      <Route path={"/tools/bed-calculator"} component={BEDCalculator} />
      <Route path={"/tools/protocol-library"} component={ProtocolLibrary} />
      <Route path={"/tools/qa-checklist"} component={QAChecklistGenerator} />
      <Route path={"/tools/resources"} component={ResourceAggregator} />
      <Route path={"/careers"} component={Careers} />
      <Route path={"/careers/:id"} component={JobDetail} />
      <Route path={"/profile"} component={Profile} />
      <Route path={"/recommended-jobs"} component={RecommendedJobs} />
      <Route path={"/ai-career-coach"} component={AICareerCoach} />
      <Route path={"/employer/dashboard"} component={EmployerDashboard} />
      <Route path={"/employer/register"} component={EmployerRegister} />
      <Route path={"/employer/profile"} component={EmployerProfile} />
      <Route path={"/employer/jobs"} component={EmployerJobs} />
      <Route path={"/employer/jobs/new"} component={EmployerPostJob} />
      <Route path={"/employer/ai/job-generator"} component={AIJobGenerator} />
      <Route path={"/employer/ai/interview-questions"} component={AIInterviewQuestions} />
      <Route path={"/employer/saved-comparisons"} component={SavedComparisons} />
      <Route path={"/employer/comparison-analytics"} component={ComparisonAnalytics} />      <Route path={"/employer/comparison-templates"} component={ComparisonTemplates} />
      <Route path={"/employer/template-marketplace"} component={TemplateMarketplace} />
      <Route path={"/employer/jobs/edit/:id"} component={EmployerPostJob} />
      <Route path={"/admin"} component={AdminDashboard} />
      <Route path={"/admin/jobs"} component={AdminJobs} />
      <Route path={"/admin/jobs/:jobId/matches"} component={AdminMatchedCandidates} />
      <Route path={"/admin/email-monitoring"} component={AdminEmailMonitoring} />
      <Route path={"/admin/feedback-analytics"} component={AdminFeedbackAnalytics} />
      <Route path={"/admin/ai-analytics"} component={AdminAIAnalytics} />
      <Route path={"/admin/job-imports"} component={JobImportManagement} />
      <Route path={"/admin/mapping-rules"} component={MappingRules} />
      <Route path={"/admin/import-analytics"} component={ImportAnalytics} />      <Route path={"/admin/applications"} component={AdminApplications} />
      <Route path={"/admin/contacts"} component={AdminContacts} />
      <Route path={"/admin/subscribers"} component={AdminSubscribers} />
      <Route path={"/admin/blog"} component={AdminBlogManagement} />
      <Route path={"/admin/blog/new"} component={AdminBlogEditor} />
      <Route path={"/admin/blog/edit/:id"} component={AdminBlogEditor} />
      <Route path={"/admin/assessments"} component={AdminAssessments} />
      <Route path={"/admin/assessments/invite"} component={AssessmentInvite} />
      <Route path={"/admin/assessments/reminders"} component={AssessmentReminders} />
      <Route path={"/admin/assessments/compare"} component={AssessmentCompare} />
      <Route path="/admin/assessments/:id" component={AssessmentDetail} />
      <Route path="/admin/resumes" component={AdminResumes} />
      <Route path={"/blog"} component={Blog} />
      <Route path={"/blog/:slug"} component={BlogPost} />
      <Route path={"/contact"} component={Contact} />
      <Route path={"/application/success"} component={ApplicationSuccess} />
      <Route path={"/assessment/:assessmentId"} component={Assessment} />
      <Route path={"/assessment/complete"} component={AssessmentComplete} />
      <Route path={"/my-assessment/:id"} component={MyAssessment} />
      <Route path={"/share/:token"} component={PublicAssessmentResults} />
      <Route path={"/leaderboard"} component={Leaderboard} />
      <Route path={"/candidate-profile"} component={CandidateProfile} />
      <Route path={"/my-applications"} component={MyApplications} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
