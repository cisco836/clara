import { EmptyState } from "../../components/EmptyState";
import { AgentAction, Application, Email, fetchApi, Job, Notification } from "../../lib/api";

export default async function DashboardPage() {
  const [emails, jobs, applications, actions, notifications] = await Promise.all([
    fetchApi<Email[]>("/api/emails"),
    fetchApi<Job[]>("/api/jobs"),
    fetchApi<Application[]>("/api/applications"),
    fetchApi<AgentAction[]>("/api/agent-actions"),
    fetchApi<Notification[]>("/api/notifications")
  ]);

  const importantEmails = emails.filter((email) => email.isImportant).slice(0, 5);
  const pendingActions = actions.filter((action) => action.status === "PENDING_APPROVAL").slice(0, 5);

  return (
    <>
      <h1 className="page-title">Dashboard</h1>
      <div className="grid two">
        <section className="panel">
          <h2>Important Emails</h2>
          {importantEmails.length === 0 ? (
            <EmptyState label="No important emails yet." />
          ) : (
            importantEmails.map((email) => (
              <div className="item" key={email.id}>
                <div className="item-title">{email.subject}</div>
                <div className="muted">{email.fromEmail}</div>
                <span className="badge">{email.classification}</span>
              </div>
            ))
          )}
        </section>

        <section className="panel">
          <h2>New Jobs</h2>
          {jobs.length === 0 ? (
            <EmptyState label="No jobs added yet." />
          ) : (
            jobs.slice(0, 5).map((job) => (
              <div className="item" key={job.id}>
                <div className="item-title">{job.title}</div>
                <div className="muted">{job.company?.name ?? "Unknown company"}</div>
                <div className="score">{job.fitScore === null || job.fitScore === undefined ? "Scoring pending" : `${job.fitScore}% fit`}</div>
              </div>
            ))
          )}
        </section>

        <section className="panel">
          <h2>Application Statuses</h2>
          {applications.length === 0 ? (
            <EmptyState label="No applications tracked yet." />
          ) : (
            applications.slice(0, 5).map((application) => (
              <div className="item" key={application.id}>
                <div className="item-title">{application.job?.title ?? application.company?.name ?? "Application"}</div>
                <span className="badge">{application.status}</span>
              </div>
            ))
          )}
        </section>

        <section className="panel">
          <h2>Pending Clara Actions</h2>
          {pendingActions.length === 0 ? (
            <EmptyState label="No pending approvals." />
          ) : (
            pendingActions.map((action) => (
              <div className="item" key={action.id}>
                <div className="item-title">{action.title}</div>
                <div className="muted">{action.description}</div>
              </div>
            ))
          )}
        </section>

        <section className="panel">
          <h2>Recent Notifications</h2>
          {notifications.length === 0 ? (
            <EmptyState label="No notifications yet." />
          ) : (
            notifications.slice(0, 5).map((notification) => (
              <div className="item" key={notification.id}>
                <div className="item-title">{notification.title}</div>
                <div className="muted">{notification.body}</div>
              </div>
            ))
          )}
        </section>
      </div>
    </>
  );
}
