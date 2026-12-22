import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { InterviewPage } from '../pages/Interview'
import { LandingPage } from '../pages/Landing'
import { ProgressPage } from '../pages/Progress'
import { ReportPage } from '../pages/Report'
import { SttTestPage } from '../pages/SttTest'
import { AppShell } from '../components/layout/AppShell'

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route element={<AppShell />}>
          <Route path="/interview/:sessionId" element={<InterviewPage />} />
          <Route path="/report/:sessionId" element={<ReportPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/test/stt" element={<SttTestPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
