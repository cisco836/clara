import { EmptyState } from "../../components/EmptyState";
import { fetchApi, Notification } from "../../lib/api";

export default async function NotificationsPage() {
  const notifications = await fetchApi<Notification[]>("/api/notifications");

  return (
    <>
      <h1 className="page-title">Notifications</h1>
      <section className="panel">
        {notifications.length === 0 ? (
          <EmptyState label="No notifications yet." />
        ) : (
          notifications.map((notification) => (
            <div className="item" key={notification.id}>
              <div className="item-title">{notification.title}</div>
              <div className="muted">{notification.body}</div>
              <span className="badge">{notification.type}</span>
            </div>
          ))
        )}
      </section>
    </>
  );
}
