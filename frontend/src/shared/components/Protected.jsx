import { useAuth } from "../../features/auth/hooks/useAuth";

const Protected = ({ children }) => {
  const { user } = useAuth();

  if (!user) {
    return <div>You are not authorized to view this page.</div>;
  }

  return children;
};

export default Protected;
