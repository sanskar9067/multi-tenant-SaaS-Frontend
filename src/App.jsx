import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import SignupPage from './pages/SignupPage'
import LoginPage from './pages/LoginPage'
import { useAuth } from './context/auth.context.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import OrganizationDetailsPage from './pages/OrganizationDetailsPage.jsx'
import KanbanBoard from './pages/KanbanBoard.jsx'
const ProtectedRoute = ({ children }) => {
  const { auth } = useAuth();
  if(!auth) {
    return <Navigate to="/login" />
  }
  return children;
}

const PublicRoute = ({ children }) => {
  const { auth } = useAuth();
  if(auth) {
    return <Navigate to="/dashboard" />
  }
  return children;
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/kanban/:boardId" element={<ProtectedRoute><KanbanBoard /></ProtectedRoute>} />
        <Route path="/company/:companyId" element={<ProtectedRoute><OrganizationDetailsPage /></ProtectedRoute>} />
      </Routes>
    </Router>
  )
}

export default App
