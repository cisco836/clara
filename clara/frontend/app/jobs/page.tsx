import { EmptyState } from "../../components/EmptyState";
import { fetchApi, Job } from "../../lib/api";

export default async function JobsPage() {
  const jobs = await fetchApi<Job[]>("/api/jobs");

  return (
    <>
      <h1 className="page-title">Jobs</h1>
      <section className="panel">
        {jobs.length === 0 ? (
          <EmptyState label="No jobs added yet." />
        ) : (
          jobs.map((job) => (
            <div className="item" key={job.id}>
              <div className="item-title">{job.title}</div>
              <div className="muted">{job.company?.name ?? "Unknown company"} {job.location ? `• ${job.location}` : ""}</div>
              <div className="score">{job.fitScore === null || job.fitScore === undefined ? "Scoring pending" : `${job.fitScore}% fit`}</div>
              <div className="muted">{job.scoreReason}</div>
              <div>
                {job.skills.map((skill) => (
                  <span className="badge" key={skill.id}>
                    {skill.name}
                  </span>
                ))}
              </div>
            </div>
          ))
        )}
      </section>
    </>
  );
}
