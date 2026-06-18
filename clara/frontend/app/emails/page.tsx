import { EmptyState } from "../../components/EmptyState";
import { Email, fetchApi } from "../../lib/api";

export default async function EmailsPage() {
  const emails = await fetchApi<Email[]>("/api/emails");

  return (
    <>
      <h1 className="page-title">Emails</h1>
      <section className="panel">
        {emails.length === 0 ? (
          <EmptyState label="No emails synced yet. Gmail integration is a TODO." />
        ) : (
          emails.map((email) => (
            <div className="item" key={email.id}>
              <div className="item-title">{email.subject}</div>
              <div className="muted">{email.fromEmail}</div>
              <span className="badge">{email.classification}</span>
            </div>
          ))
        )}
      </section>
    </>
  );
}
