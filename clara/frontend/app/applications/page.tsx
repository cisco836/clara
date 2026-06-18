import { Application, fetchApi } from "../../lib/api";
import { EmptyState } from "../../components/EmptyState";

export default async function ApplicationsPage() {
  const applications = await fetchApi<Application[]>("/api/applications");

  return (
    <>
      <h1 className="page-title">Applications</h1>
      <section className="panel">
        {applications.length === 0 ? (
          <EmptyState label="No applications tracked yet." />
        ) : (
          applications.map((application) => (
            <div className="item" key={application.id}>
              <div className="item-title">{application.job?.title ?? application.company?.name ?? "Application"}</div>
              <span className="badge">{application.status}</span>
            </div>
          ))
        )}
      </section>
    </>
  );
}
