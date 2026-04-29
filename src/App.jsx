import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ConfigProvider } from "antd";

import "./App.css";
import { MessageProvider } from "./context/MessageContext";
import Navbar from "./components/Navbar";
import Login from "./Login";
import Signup from "./SignUp";
import AdminDashboard from "./AdminDashboard";
import AnalystDashboard from "./AnalystDashboard";
import AdvisorDashboard from "./AdvisorDashboard";
import InvestorDashboard from "./InvestorDashboard";
import { getToken } from "./config/api";

/**
 * PrivateRoute — redirects to /login when:
 *   • No JWT token in localStorage
 *   • No userRole in app state (session expired / page refresh before role restored)
 *   • requiredRole is set and does not match current userRole
 *
 * If the user IS logged in but tries the wrong dashboard
 * (e.g. INVESTOR hits /admin) they are redirected to their
 * own dashboard instead of seeing a misleading 403.
 */
const PrivateRoute = ({ children, requiredRole, userRole }) => {
  if (!getToken() || !userRole) {
    return <Navigate to="/login" replace />;
  }
  if (requiredRole && userRole !== requiredRole) {
    return <Navigate to={`/${userRole}`} replace />;
  }
  return children;
};

import { Layout } from "antd";

const AppContent = ({ userRole, setUserRole }) => {
  const isLoggedIn = !!userRole;

  if (!isLoggedIn) {
    return (
      <Routes>
        <Route path="/" element={<Login setUserRole={setUserRole} />} />
        <Route path="/login" element={<Login setUserRole={setUserRole} />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );
  }

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Navbar userRole={userRole} setUserRole={setUserRole} />
      <Layout.Content style={{ backgroundColor: "#fafafa" }}>
        <Routes>
          <Route path="/admin" element={<PrivateRoute requiredRole="admin" userRole={userRole}><AdminDashboard userRole={userRole} /></PrivateRoute>} />
          <Route path="/analyst" element={<PrivateRoute requiredRole="analyst" userRole={userRole}><AnalystDashboard userRole={userRole} /></PrivateRoute>} />
          <Route path="/advisor" element={<PrivateRoute requiredRole="advisor" userRole={userRole}><AdvisorDashboard userRole={userRole} /></PrivateRoute>} />
          <Route path="/investor" element={<PrivateRoute requiredRole="investor" userRole={userRole}><InvestorDashboard userRole={userRole} /></PrivateRoute>} />
          <Route path="*" element={<Navigate to={`/${userRole}`} />} />
        </Routes>
      </Layout.Content>
    </Layout>
  );
};

const fintechTheme = {
  token: {
    colorPrimary: "#2563eb",
    colorPrimaryHover: "#1d4ed8",
    colorBgBase: "#ffffff",
    colorTextBase: "#0f172a",
    borderRadius: 6,
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
    boxShadow: "0 1px 2px rgba(15, 23, 42, 0.05)",
  },
  components: {
    Card: {
      borderRadiusLG: 8,
      boxShadow: "0 1px 3px rgba(15, 23, 42, 0.05), 0 1px 2px rgba(15, 23, 42, 0.03)",
      paddingLG: 24,
      colorBorderSecondary: "#f1f5f9",
    },
    Button: {
      controlHeight: 40,
      borderRadius: 6,
      primaryShadow: "none",
      fontWeight: 500,
    },
    Input: {
      controlHeight: 42,
      borderRadius: 6,
      activeShadow: "0 0 0 2px rgba(37, 99, 235, 0.1)",
      colorBorder: "#cbd5e1",
    },
    Select: {
      controlHeight: 42,
      borderRadius: 6,
    },
    Typography: {
      fontFamilyCode: "'Outfit', sans-serif",
    }
  },
};

const App = () => {
  /**
   * Initialise role from localStorage so a page-refresh restores
   * the session without forcing a re-login.
   * getToken() is also checked so a stale "user" entry without a
   * token does not count as authenticated.
   */
  const [userRole, setUserRole] = useState(() => {
    try {
      if (!getToken()) return null;          // no token → not logged in
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      return user.role || null;
    } catch {
      return null;
    }
  });

  return (
    <ConfigProvider theme={fintechTheme}>
      <div className="app-gradient-bg">
        <BrowserRouter>
          <MessageProvider>
            <AppContent userRole={userRole} setUserRole={setUserRole} />
          </MessageProvider>
        </BrowserRouter>
      </div>
    </ConfigProvider>
  );
};

export default App;