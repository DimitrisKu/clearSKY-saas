export default function ProtectedRoute({ children, allowedRoles }) {
  // TODO: Add token + role validation with gateway here
  return children;
}
