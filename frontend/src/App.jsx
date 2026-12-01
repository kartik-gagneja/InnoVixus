import { Route, Routes } from "react-router-dom";
import { SiteLayout } from "./components/SiteLayout.jsx";
import {
  AboutPage,
  ArticleDetailPage,
  CareersPage,
  ContactPage,
  FAQPage,
  HomePage,
  IndustriesPage,
  InsightsPage,
  LegalPage,
  NotFoundPage,
  PortfolioPage,
  ProjectDetailPage,
  QuotePage,
  ServiceDetailPage,
  ServicesPage,
  TechnologiesPage,
} from "./pages/PublicPages.jsx";
import {
  AdminDashboard,
  AdminLoginPage,
  AdminNotFound,
  AdminRoute,
  AdminsManager,
  ContentManager,
  ProfilePage,
  RecordsManager,
  SubscribersManager,
} from "./pages/AdminPages.jsx";

export default function App() {
  return (
    <Routes>
      {/* Admin login public hai, lekin baaki admin pages AdminRoute ke session check ke andar hain. */}
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin" element={<AdminRoute />}>
        <Route index element={<AdminDashboard />} />
        {/* :resource ke through ek hi manager pages, services, projects jaise alag content sambhalta hai. */}
        <Route path="content/:resource" element={<ContentManager />} />
        {/* Admin ke alag workflows: inquiries, hiring, subscribers aur account access. */}
        <Route
          path="inquiries"
          element={<RecordsManager resource="inquiries" />}
        />
        <Route
          path="applications"
          element={<RecordsManager resource="applications" />}
        />
        <Route path="subscribers" element={<SubscribersManager />} />
        <Route path="admins" element={<AdminsManager />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="*" element={<AdminNotFound />} />
      </Route>
      {/* Public website ke sab pages SiteLayout ka shared header, footer aur navigation use karte hain. */}
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="services" element={<ServicesPage />} />
        {/* :slug routes detail page ko URL se requested service/project/article dete hain. */}
        <Route path="services/:slug" element={<ServiceDetailPage />} />
        <Route path="technologies" element={<TechnologiesPage />} />
        <Route path="portfolio" element={<PortfolioPage />} />
        <Route path="portfolio/:slug" element={<ProjectDetailPage />} />
        <Route path="industries" element={<IndustriesPage />} />
        <Route path="insights" element={<InsightsPage />} />
        <Route path="insights/:slug" element={<ArticleDetailPage />} />
        <Route path="careers" element={<CareersPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="quote" element={<QuotePage />} />
        <Route path="faq" element={<FAQPage />} />
        <Route path="privacy" element={<LegalPage type="privacy" />} />
        <Route path="terms" element={<LegalPage type="terms" />} />
        <Route path="cookies" element={<LegalPage type="cookies" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
