import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useInterview } from "../hooks/useInterview";
import "../styles/home.scss";

const Reports = () => {
  const { reports, loading, getReports, deleteReport } = useInterview();
  const [loadError, setLoadError] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [deletingReportId, setDeletingReportId] = useState(null);

  const handleDelete = async (report) => {
    if (!window.confirm(`Delete "${report.title || "this report"}"?`)) {
      return;
    }

    setDeletingReportId(report._id);
    setDeleteError(null);

    try {
      await deleteReport(report._id);
    } catch (requestError) {
      setDeleteError(
        requestError.response?.data?.message ||
          "Could not delete the report. Please try again.",
      );
    } finally {
      setDeletingReportId(null);
    }
  };

  useEffect(() => {
    let active = true;

    getReports().catch((requestError) => {
      if (active) {
        setLoadError(
          requestError.response?.data?.message ||
            "Could not load your reports. Please try again.",
        );
      }
    });

    return () => {
      active = false;
    };
  }, [getReports]);

  return (
    <main className="home-page reports-page">
      <header className="page-header">
        <h1>
          Your <span className="highlight">Interview Reports</span>
        </h1>
        <p>Review and reopen your previously generated interview plans.</p>
      </header>

      <section className="recent-reports" aria-live="polite">
        <h2>All generated reports</h2>
        {deleteError && (
          <p className="reports-state reports-state--error" role="alert">
            {deleteError}
          </p>
        )}
        {loading && <p className="reports-state">Loading your reports...</p>}
        {!loading && loadError && (
          <p className="reports-state reports-state--error">{loadError}</p>
        )}
        {!loading && !loadError && reports.length === 0 && (
          <p className="reports-state">
            You haven’t generated any reports yet. Create your first interview
            plan to see it here.
          </p>
        )}
        {!loading && !loadError && reports.length > 0 && (
          <ul className="reports-list">
            {reports.map((report) => (
              <li className="report-row" key={report._id}>
                <Link
                  className="report-item"
                  to={`/interview/${report._id}`}
                >
                  <h2>{report.title || "Untitled interview plan"}</h2>
                  <p className="report-match-score">
                    {Number.isFinite(report.matchScore)
                      ? `Match score: ${report.matchScore}%`
                      : "Match score unavailable"}
                  </p>
                </Link>
                <button
                  className="report-delete-button"
                  type="button"
                  aria-label={`Delete ${report.title || "report"}`}
                  disabled={deletingReportId === report._id}
                  onClick={() => handleDelete(report)}
                >
                  {deletingReportId === report._id ? "Deleting..." : "Delete"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="profile-actions">
        <Link className="reports-link" to="/">
          Back to create a report
        </Link>
        <Link className="reports-link" to="/profile">
          My profile
        </Link>
      </div>
    </main>
  );
};

export default Reports;
