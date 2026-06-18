import { ActionButtons } from "../../components/ActionButtons";
import { AgentAction, fetchApi } from "../../lib/api";
import { EmptyState } from "../../components/EmptyState";

export default async function ActionsPage() {
  const actions = await fetchApi<AgentAction[]>("/api/agent-actions");

  return (
    <>
      <h1 className="page-title">Actions</h1>
      <section className="panel">
        {actions.length === 0 ? (
          <EmptyState label="No Clara actions yet." />
        ) : (
          actions.map((action) => (
            <div className="item" key={action.id}>
              <div className="item-title">{action.title}</div>
              <div className="muted">{action.description}</div>
              <span className="badge">{action.status}</span>
              {action.status === "PENDING_APPROVAL" ? <ActionButtons actionId={action.id} /> : null}
            </div>
          ))
        )}
      </section>
    </>
  );
}
