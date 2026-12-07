import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (user) return children;
  if (loading) return <div className="loading">Loading…</div>;
  return <Navigate to="/login" replace />;
}
