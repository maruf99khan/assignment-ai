import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import ScrollToTop from "./components/common/ScrollToTop";
import ErrorBoundary from "./components/common/ErrorBoundary";
import { RequireAuth, RequireAdmin } from "./components/common/Guards";

import PublicLayout from "./layouts/PublicLayout";
import DashboardLayout from "./layouts/DashboardLayout";

import Home from "./pages/public/Home";
import About from "./pages/public/About";
import Contact from "./pages/public/Contact";
import Events from "./pages/public/Events";
import EventDetail from "./pages/public/EventDetail";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import NotFound from "./pages/errors/NotFound";
import Forbidden from "./pages/errors/Forbidden";

import MyBookings from "./pages/dashboard/MyBookings";
import MyReviews from "./pages/dashboard/MyReviews";
import Profile from "./pages/dashboard/Profile";

import AdminOverview from "./pages/admin/Overview";
import AdminEvents from "./pages/admin/AdminEvents";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminMessages from "./pages/admin/AdminMessages";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ScrollToTop />
        <ErrorBoundary>
          <Routes>
          {/* Public */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/events" element={<Events />} />
            <Route path="/events/:id" element={<EventDetail />} />
          </Route>

          {/* Auth */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* User dashboard */}
          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <DashboardLayout />
              </RequireAuth>
            }
          >
            <Route index element={<MyBookings />} />
            <Route path="reviews" element={<MyReviews />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          {/* Admin panel */}
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <DashboardLayout />
              </RequireAdmin>
            }
          >
            <Route index element={<AdminOverview />} />
            <Route path="events" element={<AdminEvents />} />
            <Route path="bookings" element={<AdminBookings />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="messages" element={<AdminMessages />} />
          </Route>

          {/* Errors */}
          <Route path="/forbidden" element={<Forbidden />} />
          <Route path="*" element={<NotFound />} />
          </Routes>
        </ErrorBoundary>

        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3500,
            style: {
              background: "#221D18",
              color: "#FAF6F0",
              fontSize: "14px",
              borderRadius: "12px",
              padding: "10px 16px",
            },
            success: { iconTheme: { primary: "#E4572E", secondary: "#FAF6F0" } },
            error: { style: { background: "#7F1D1D" }, iconTheme: { primary: "#FCA5A5", secondary: "#7F1D1D" } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
