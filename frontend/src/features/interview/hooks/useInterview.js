import { useCallback, useContext } from "react";
import {
  getInterviewReportById,
  getInterviewReports,
  deleteInterviewReport,
  generateInterviewReport,
} from "../services/interview.api";
import { InterviewContext } from "../interview.context";
export const useInterview = () => {
  const context = useContext(InterviewContext);

  if (!context) {
    throw new Error("useInterview must be within an InterviewProvider");
  }

  const { loading, setLoading, report, setReport, reports, setReports } =
    context;

  const generateReport = async ({
    jobDescription,
    selfDescription,
    resumeFile,
  }) => {
    setLoading(true);

    try {
      const response = await generateInterviewReport({
        jobDescription,
        selfDescription,
        resumeFile,
      });

      setReport(response.interviewReport);
      return response.interviewReport;
    } catch (err) {
      console.error("Failed to generate interview report:", err);
    } finally {
      setLoading(false);
    }
  };

  const getReportById = async (interviewId) => {
    try {
      setLoading(true);
      const response = await getInterviewReportById(interviewId);

      setReport(response);
      return response;
    } catch (err) {
      console.error("Failed to fetch interview report:", err);
    } finally {
      setLoading(false);
    }
  };

  const getReports = useCallback(async () => {
    setLoading(true);

    try {
      const response = await getInterviewReports();
      setReports(response);
      return response;
    } finally {
      setLoading(false);
    }
  }, [setLoading, setReports]);

  const deleteReport = async (interviewId) => {
    await deleteInterviewReport(interviewId);
    setReports((currentReports) =>
      currentReports.filter((item) => item._id !== interviewId),
    );
  };

  return {
    loading,
    report,
    reports,
    generateReport,
    getReportById,
    getReports,
    deleteReport,
  };
};
