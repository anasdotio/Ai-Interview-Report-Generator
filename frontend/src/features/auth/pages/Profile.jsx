import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import "../../interview/styles/home.scss";

const Profile = () => {
  const { user, handleLogout, loading } = useAuth();
  const [logoutError, setLogoutError] = useState(null);

  const handleLogoutClick = async () => {
    setLogoutError(null);

    try {
      await handleLogout();
    } catch (error) {
      setLogoutError(
        error.response?.data?.message || "Could not log out. Please try again.",
      );
    }
  };

  return (
    <main className="home-page profile-page">
      <header className="page-header">
        <h1>
          Your <span className="highlight">Profile</span>
        </h1>
        <p>View the account details associated with your interview reports.</p>
      </header>

      <section className="profile-card" aria-label="Profile details">
        {user ? (
          <dl>
            <div className="profile-field">
              <dt>Username</dt>
              <dd>{user.username}</dd>
            </div>
            <div className="profile-field">
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
          </dl>
        ) : (
          <p className="reports-state reports-state--error">
            Profile details are unavailable.
          </p>
        )}
      </section>

      <div className="profile-actions">
        <Link className="reports-link" to="/">
          Create a report
        </Link>
        <Link className="reports-link" to="/reports">
          View reports
        </Link>
      </div>
      {logoutError && (
        <p className="reports-state reports-state--error" role="alert">
          {logoutError}
        </p>
      )}
      <button
        className="button primary-button profile-logout"
        type="button"
        disabled={loading}
        onClick={handleLogoutClick}
      >
        {loading ? "Logging out..." : "Log out"}
      </button>
    </main>
  );
};

export default Profile;
