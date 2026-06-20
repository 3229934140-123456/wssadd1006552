import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import TopNavbar from '@/components/layout/TopNavbar';
import WorkstationLayout from '@/components/layout/WorkstationLayout';
import CaseListPage from '@/pages/CaseListPage';
import CaseCreatePage from '@/pages/CaseCreatePage';
import NotFoundPage from '@/pages/NotFoundPage';
import MarkingPage from '@/pages/MarkingPage';
import RiskPage from '@/pages/RiskPage';
import VersionsPage from '@/pages/VersionsPage';
import ReportPage from '@/pages/ReportPage';

function WithTopNavbar() {
  return (
    <div className="h-screen flex flex-col bg-medical-50 overflow-hidden">
      <TopNavbar />
      <div className="flex-1 min-h-0 overflow-hidden">
        <Outlet />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/cases" replace />} />

        <Route element={<WithTopNavbar />}>
          <Route path="/cases" element={<CaseListPage />} />
          <Route path="/cases/new" element={<CaseCreatePage />} />

          <Route path="/cases/:caseId" element={<WorkstationLayout />}>
            <Route index element={<Navigate to="marking" replace />} />
            <Route path="marking" element={<MarkingPage />} />
            <Route path="risk" element={<RiskPage />} />
            <Route path="versions" element={<VersionsPage />} />
            <Route path="report" element={<ReportPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  );
}
