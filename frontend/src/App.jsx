import { RouterProvider } from "react-router-dom";
import { router } from "./app.routes.jsx";
import { AuthProvider } from "./features/auth/auth.context.jsx";
import { InterviewProvider } from "./features/interview/interview.context.jsx";
import { useEffect } from "react";
import { useAuth } from "./features/auth/hooks/useAuth.js";

function AppContent() {
  const { checkAuth } = useAuth();
  useEffect(() => {
    checkAuth();
  }, []);
  return (
    <>
      <InterviewProvider>
        <RouterProvider router={router} />
      </InterviewProvider>
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
