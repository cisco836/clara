import { Prisma } from "@prisma/client";
import { generateStructuredJson } from "../shared/llmClient";
import { JobAnalysisResult, jobAnalysisResultSchema } from "../shared/agentTypes";
import { buildJobsAgentPrompt, jobsAgentSystemPrompt } from "./jobs.prompts";

export type JobAnalysisInput = {
  job: {
    id: string;
    title: string;
    companyName: string | null;
    location: string | null;
    workplaceType: string | null;
    employmentType: string | null;
    description: string | null;
    requirements: string | null;
    responsibilities: string | null;
  };
  userSkills: string[];
  claraMemory: Array<{
    key: string;
    value: Prisma.JsonValue;
  }>;
  recentApplications: Array<{
    status: string;
    jobTitle: string | null;
    companyName: string | null;
  }>;
};

export async function analyzeJobWithJobsAgent(input: JobAnalysisInput): Promise<JobAnalysisResult> {
  return generateStructuredJson({
    schema: jobAnalysisResultSchema,
    schemaName: "job_analysis_result",
    systemPrompt: jobsAgentSystemPrompt,
    userPrompt: buildJobsAgentPrompt(input)
  });
}
