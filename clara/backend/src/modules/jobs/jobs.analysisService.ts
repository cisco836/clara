import { AgentActionType, Prisma } from "@prisma/client";
import { analyzeJobWithJobsAgent, JobAnalysisInput } from "../../agents/jobs/jobs.agent";
import { JobAnalysisResult } from "../../agents/shared/agentTypes";
import { superviseRecommendedActions } from "../../agents/clara/clara.agent";
import { ClaraPolicyDecision } from "../../agents/clara/clara.policy";
import { prisma } from "../../lib/prisma";

type AnalysisMode = "llm" | "fallback";

function toJsonValue(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

function mapActionType(type: ClaraPolicyDecision["type"]): AgentActionType {
  const map: Record<ClaraPolicyDecision["type"], AgentActionType> = {
    create_application: "CREATE_APPLICATION",
    generate_resume: "GENERATE_RESUME",
    notify_user: "NOTIFY_USER",
    send_email: "SEND_EMAIL",
    apply_to_job: "APPLY_TO_JOB",
    message_recruiter: "MESSAGE_RECRUITER",
    update_application_status: "UPDATE_APPLICATION_STATUS"
  };

  return map[type];
}

function buildFallbackAnalysis(input: JobAnalysisInput, reason: string): JobAnalysisResult {
  const userSkillSet = new Set(input.userSkills.map((skill) => skill.toLowerCase()));
  const text = [
    input.job.title,
    input.job.description,
    input.job.requirements,
    input.job.responsibilities
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const matchedSkills = input.userSkills.filter((skill) => text.includes(skill.toLowerCase()));
  const fitScore = input.userSkills.length === 0 ? 50 : Math.min(100, Math.round((matchedSkills.length / Math.max(6, input.userSkills.length)) * 100));
  const decision = fitScore >= 75 ? "shortlist" : fitScore >= 45 ? "consider" : "ignore";
  const missingSkills = ["cloud", "kubernetes", "react", "python", "aws"].filter((skill) => text.includes(skill) && !userSkillSet.has(skill));

  return {
    fitScore,
    decision,
    summary: `Fallback scoring used because the Jobs Agent could not complete: ${reason}`,
    matchedSkills,
    missingSkills,
    concerns: ["AI analysis was unavailable, so this score is based on simple keyword matching."],
    suggestedResumeAngle: "Emphasize backend engineering, payment systems, API integration, and systems debugging experience.",
    recommendedActions:
      decision === "ignore"
        ? []
        : [
            {
              type: "notify_user",
              title: `Review ${input.job.title}`,
              summary: "Clara found enough overlap to review this role manually.",
              riskLevel: "low",
              requiresApproval: false,
              payload: {
                jobId: input.job.id,
                decision,
                mode: "fallback"
              }
            },
            {
              type: "create_application",
              title: `Track ${input.job.title}`,
              summary: "Create an internal application tracker if you want to pursue this role.",
              riskLevel: "medium",
              requiresApproval: true,
              payload: {
                jobId: input.job.id,
                decision,
                mode: "fallback"
              }
            }
          ]
  };
}

async function buildJobAnalysisInput(jobId: string): Promise<{ input: JobAnalysisInput; userId: string }> {
  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: {
      company: true,
      skills: true
    }
  });

  if (!job) {
    throw new Error("Job not found.");
  }

  const user = await prisma.user.findFirst({
    include: {
      userSkills: true,
      claraMemories: true,
      applications: {
        include: {
          job: { include: { company: true } },
          company: true
        },
        orderBy: { updatedAt: "desc" },
        take: 10
      }
    }
  });

  if (!user) {
    throw new Error("No user found for job analysis.");
  }

  return {
    userId: user.id,
    input: {
      job: {
        id: job.id,
        title: job.title,
        companyName: job.company?.name ?? null,
        location: job.location,
        workplaceType: job.workplaceType,
        employmentType: job.employmentType,
        description: job.description,
        requirements: job.requirements,
        responsibilities: job.responsibilities
      },
      userSkills: user.userSkills.map((skill) => skill.name),
      claraMemory: user.claraMemories.map((memory) => ({
        key: memory.key,
        value: memory.value
      })),
      recentApplications: user.applications.map((application) => ({
        status: application.status,
        jobTitle: application.job?.title ?? null,
        companyName: application.company?.name ?? application.job?.company?.name ?? null
      }))
    }
  };
}

async function persistAnalysis(input: {
  jobId: string;
  userId: string;
  result: JobAnalysisResult;
  mode: AnalysisMode;
  llmError?: string;
}) {
  const supervisedActions = superviseRecommendedActions(input.result.recommendedActions);
  const aiPayload = toJsonValue({
    mode: input.mode,
    llmError: input.llmError,
    decision: input.result.decision,
    matchedSkills: input.result.matchedSkills,
    missingSkills: input.result.missingSkills,
    concerns: input.result.concerns,
    suggestedResumeAngle: input.result.suggestedResumeAngle,
    recommendedActions: supervisedActions
  });

  await prisma.job.update({
    where: { id: input.jobId },
    data: {
      fitScore: input.result.fitScore,
      fitSummary: input.result.summary,
      scoreReason: input.result.summary,
      aiPayload
    }
  });

  if (["consider", "shortlist", "apply"].includes(input.result.decision)) {
    await prisma.notification.create({
      data: {
        userId: input.userId,
        type: input.result.decision === "apply" ? "ACTION_REQUIRED" : "INFO",
        title: `Clara analyzed a ${input.result.fitScore}% fit job`,
        body: input.result.summary,
          metadata: toJsonValue({
            jobId: input.jobId,
            decision: input.result.decision,
            mode: input.mode
          })
      }
    });
  }

  for (const action of supervisedActions) {
    if (action.type === "notify_user") {
      await prisma.notification.create({
        data: {
          userId: input.userId,
          type: "INFO",
          title: action.title,
          body: action.summary,
          metadata: toJsonValue({
            ...action.payload,
            riskLevel: action.riskLevel,
            approvalStatus: action.approvalStatus
          })
        }
      });
    }

    await prisma.agentAction.create({
      data: {
        userId: input.userId,
        jobId: input.jobId,
        type: mapActionType(action.type),
        status: action.requiresApproval ? "PENDING_APPROVAL" : "APPROVED",
        title: action.title,
        description: action.summary,
        payload: toJsonValue({
          ...action.payload,
          riskLevel: action.riskLevel,
          requiresApproval: action.requiresApproval,
          approvalStatus: action.approvalStatus,
          normalizedBy: "clara_supervisor_policy"
        })
      }
    });
  }

  return prisma.job.findUniqueOrThrow({
    where: { id: input.jobId },
    include: {
      company: true,
      skills: true
    }
  });
}

export async function analyzeJob(jobId: string) {
  const startedAt = new Date();
  const { input, userId } = await buildJobAnalysisInput(jobId);

  const agentRun = await prisma.agentRun.create({
    data: {
      userId,
      agentName: "jobs_agent",
      status: "RUNNING",
      input: toJsonValue(input),
      startedAt
    }
  });

  try {
    let result: JobAnalysisResult;
    let mode: AnalysisMode = "llm";
    let llmError: string | undefined;

    try {
      result = await analyzeJobWithJobsAgent(input);
    } catch (error) {
      llmError = error instanceof Error ? error.message : "Unknown LLM error";
      mode = "fallback";
      result = buildFallbackAnalysis(input, llmError);
    }

    const updatedJob = await persistAnalysis({
      jobId,
      userId,
      result,
      mode,
      llmError
    });

    await prisma.agentRun.update({
      where: { id: agentRun.id },
      data: {
        status: "COMPLETED",
        output: toJsonValue(result),
        metrics: toJsonValue({
          mode,
          llmError,
          durationMs: Date.now() - startedAt.getTime()
        }),
        finishedAt: new Date()
      }
    });

    return updatedJob;
  } catch (error) {
    await prisma.agentRun.update({
      where: { id: agentRun.id },
      data: {
        status: "FAILED",
        errorMessage: error instanceof Error ? error.message : "Unknown Jobs Agent failure",
        metrics: toJsonValue({
          durationMs: Date.now() - startedAt.getTime()
        }),
        finishedAt: new Date()
      }
    });

    throw error;
  }
}
