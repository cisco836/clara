import type { JobAnalysisInput } from "./jobs.agent";

export const jobsAgentSystemPrompt = `
You are Clara's Jobs Agent. Analyze a job for Furqan Tariq's career goals.
Return only strict JSON that matches the provided schema.
Be practical, specific, and conservative.
Do not claim Clara has applied to a job or contacted anyone.
High-risk external actions must only be recommendations; Clara Supervisor will enforce approval.
`;

export function buildJobsAgentPrompt(input: JobAnalysisInput) {
  return JSON.stringify(
    {
      job: input.job,
      userSkills: input.userSkills,
      claraMemory: input.claraMemory,
      recentApplications: input.recentApplications,
      scoringGuidance: {
        shortlist: "Strong match with fintech, backend, C++, payments, APIs, or systems work.",
        consider: "Reasonable skill overlap or strategic company/domain value.",
        ignore: "Weak role fit, unclear responsibilities, or major missing requirements.",
        apply: "Exceptional fit, but Clara still must request approval before applying."
      },
      requiredOutput: {
        fitScore: "integer 0 to 100",
        decision: "ignore | consider | shortlist | apply",
        summary: "short practical summary",
        matchedSkills: "skills from user profile or close matches",
        missingSkills: "important job skills not evident in user profile",
        concerns: "risks, ambiguity, seniority mismatch, domain mismatch, or missing data",
        suggestedResumeAngle: "how the resume should frame Furqan's background",
        recommendedActions: "only create_application, generate_resume, or notify_user unless absolutely necessary"
      }
    },
    null,
    2
  );
}
