const { GoogleGenAI, Type } = require("@google/genai");
const { z } = require("zod");
const { zodToJsonSchema } = require("zod-to-json-schema");
const puppeteer = require("puppeteer");
const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_API_KEY,
});

/**
 * @description This function generates an interview report based on the candidate's resume, self-description, and job description. The report includes technical questions, behavioral questions, skills gaps, preparation plan, overall feedback, and a score.
 * @param {Object} params - The parameters for generating the interview report.
 * @param {string} params.resume - The candidate's resume text.
 */
const interviewReportSchema = z.object({
  matchScore: z
    .number()
    .describe(
      "The match score between candidate and job description, number between 1 and 100",
    ),
  technicalQuestions: z
    .array(
      z.object({
        question: z
          .string()
          .describe("The technical question can be asked during the interview"),
        intention: z
          .string()
          .describe(
            "The intention of interviewer behind asking this technical question",
          ),
        answer: z
          .string()
          .describe(
            "How to answer this question, what points to cover,what approach to take etc.",
          ),
      }),
    )
    .describe(
      "Technical questions that can be asked in interview along with intention and answer",
    ),
  behavioralQuestions: z
    .array(
      z.object({
        question: z
          .string()
          .describe(
            "The behavioral question can be asked during the interview",
          ),
        intention: z
          .string()
          .describe(
            "The intention of interviewer behind asking this behavioral question",
          ),
        answer: z
          .string()
          .describe(
            "How to answer this question, what points to cover, what approach to take etc.",
          ),
      }),
    )
    .describe(
      "Behavioral questions that can be asked during the interview along with their intention",
    ),

  skillGaps: z
    .array(
      z.object({
        skill: z.string().describe("The skill that candidate is lacking"),
        severity: z
          .enum(["low", "medium", "high"])
          .describe("The severity of this skill gap"),
      }),
    )
    .describe(
      "List of skill gaps that candidate's profile along with their severity",
    ),

  preparationPlan: z
    .array(
      z.object({
        day: z
          .number()
          .describe("The day number of preparation plan, staring from 1"),
        focus: z
          .string()
          .describe(
            "The main focus of this day of preparation plan, e.g. data structure algorithms",
          ),
        tasks: z
          .array(z.string())
          .describe(
            "The list of tasks to be done on this day to follow the preparation",
          ),
      }),
    )
    .describe(
      "A day-wise preparation plan for the candidate to follow in order to  prepare for the interview",
    ),
  title: z.string().describe("A title summarizing the interview report"),
});

const interviewResponseSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    matchScore: { type: Type.NUMBER },
    technicalQuestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          intention: { type: Type.STRING },
          answer: { type: Type.STRING },
        },
        required: ["question", "intention", "answer"],
      },
    },
    behavioralQuestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          intention: { type: Type.STRING },
          answer: { type: Type.STRING },
        },
        required: ["question", "intention", "answer"],
      },
    },
    skillGaps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          skill: { type: Type.STRING },
          severity: {
            type: Type.STRING,
            enum: ["low", "medium", "high"],
          },
        },
        required: ["skill", "severity"],
      },
    },
    preparationPlan: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          day: { type: Type.INTEGER },
          focus: { type: Type.STRING },
          tasks: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ["day", "focus", "tasks"],
      },
    },
  },
  required: [
    "title",
    "matchScore",
    "technicalQuestions",
    "behavioralQuestions",
    "skillGaps",
    "preparationPlan",
  ],
};

/**
 * @description This function generates an interview report based on the candidate's resume, self-description, and job description. The report includes technical questions, behavioral questions, skills gaps, preparation plan, overall feedback, and a score.
 * @param {Object} params - The parameters for generating the interview report.
 * @param {string} params.resume - The candidate's resume text.
 * @param {string} params.selfDescription - The candidate's self-description.
 */
async function generateInterviewReport({
  resume,
  selfDescription,
  jobDescription,
}) {
  const prompt = `
Generate a personalized interview report using the candidate information and job description below.
Tailor the title, match score, technical questions, behavioral questions, skill gaps, and preparation plan to these inputs.
Do not reuse a generic report; make the technical questions and preparation plan specific to the job description.

Candidate resume:
${resume || "Not provided"}

Candidate self-description:
${selfDescription || "Not provided"}

Job description:
${jobDescription}

Return ONLY valid JSON matching this structure:

{
  "title": string,
  "matchScore": number,
  "technicalQuestions": [
    {
      "question": string,
      "intention": string,
      "answer": string
    }
  ],
  "behavioralQuestions": [
    {
      "question": string,
      "intention": string,
      "answer": string
    }
  ],
  "skillGaps": [
    {
      "skill": string,
      "severity": "low" | "medium" | "high"
    }
  ],
  "preparationPlan": [
    {
      "day": number,
      "focus": string,
      "tasks": string[]
    }
  ]
}

Do not return anything outside JSON.
`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: interviewResponseSchema,
    },
  });

  let report = response.text;

  // remove ```json and ```
  report = report
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  return interviewReportSchema.parse(JSON.parse(report));
}

async function generatePdfFromHtml(htmlContent) {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setContent(htmlContent, {
    waitUntil: "networkidle0",
  });

  const pdfBuffer = await page.pdf({ format: "A4" });
  await browser.close();

  return pdfBuffer;
}

async function generateResumePdf({ resume, selfDescription, jobDescription }) {
  const resumePdfSchema = z.object({
    html: z.describe(
      "The HTML content of the resume which can be converted to PDF using any library like puppeteer",
    ),
  });

  const prompt = `Generate a resume  for a candidate with the following details
        Resume : ${resume}
        Self Description: ${selfDescription}
        Job Description: ${jobDescription}

        the response should be a JSON object with a single field "html" which contains the HTML content of the resume which can be converted to PDF using any library like puppeteer.

        the resume should be tailored for the given job description and should highlighted the candidate's strengths and relevant experience. The HTML content should be well-formatted and structured, making it easy to read.

        the content of resume should be not sound like it's generated by AI and should be as close as possible to a real human-written resume.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseJsonSchema: zodToJsonSchema(resumePdfSchema),
    },
  });

  const jsonContext = JSON.parse(response.text);

  const pdfBuffer = await generatePdfFromHtml(jsonContext.html);
  return pdfBuffer;
}

module.exports = { generateInterviewReport, generateResumePdf };
