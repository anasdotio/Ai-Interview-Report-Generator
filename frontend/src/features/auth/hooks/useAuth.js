import { useContext, useEffect } from "react";
import { AuthContext } from "../auth.context";
import { login, register, logout, getMe } from "../services/auth.api";

export const useAuth = () => {
  const context = useContext(AuthContext);

  const {
    user,
    setUser,
    loading,
    setLoading,
    error,
    setError,
    isInitialized,
    setIsInitialized,
  } = context;

  const handleLogin = async ({ email, password }) => {
    setLoading(true);

    try {
      const data = await login({ email, password });
      setUser(data.user);
      setLoading(false);
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };
  const handleRegister = async ({ username, email, password }) => {
    setLoading(true);

    try {
      const data = await register({ username, email, password });
      setUser(data.user);
      setLoading(false);
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);

    try {
      await logout();
      setUser(null);
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const checkAuth = async () => {
    try {
      const data = await getMe();
      setUser(data.user);
      setIsInitialized(false);
    } catch (err) {
      setUser(null);
      setError(err);
    } finally {
      setIsInitialized(false);
    }
  };

  //  useEffect(() => {
  //    const fetchUser = async () => {
  //      try {
  //        const data = await getMe();
  //
  //        if (!data && !loading) {
  //          setUser(null);
  //          setLoading(false);
  //          return;
  //        }
  //        setUser(data.user);
  //        setLoading(false);
  //      } catch (err) {
  //      } finally {
  //        setLoading(false);
  //      }
  //    };
  //
  //    fetchUser();
  //  }, []);

  return {
    user,
    loading,
    handleLogin,
    handleRegister,
    handleLogout,
    checkAuth,
    isInitialized,
  };
};
