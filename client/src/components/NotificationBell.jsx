import { useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import api from "../api";

export default function NotificationBell() {
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const load = async () => {
    try {
      const r = await api.get("/notifications");
      setItems(r.data || []);
      setUnread(r.unread || 0);
    } catch {
      /* Keep the rest of the workspace usable if notifications are unavailable. */
    }
  };
  useEffect(() => {
    load();
  }, []);
  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setItems((old) =>
        old.map((x) => (x._id === id ? { ...x, read: true } : x)),
      );
      setUnread((n) => Math.max(0, n - 1));
    } catch {
      /* no-op */
    }
  };
  const markAll = async () => {
    try {
      await api.patch("/notifications/read-all");
      setItems((old) => old.map((x) => ({ ...x, read: true })));
      setUnread(0);
    } catch {
      /* no-op */
    }
  };
  return (
    <div className="notification-wrap" style={{ position: "relative" }}>
      <button
        className="icon-btn"
        aria-label="Notifications"
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          if (!open) load();
        }}
      >
        <Bell size={19} />
        {unread > 0 && (
          <span className="notification-count">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div
          className="notification-popover"
          style={{
            position: "absolute",
            right: 0,
            top: "calc(100% + 10px)",
            width: "min( min(360px, 88vw), 360px)",
            maxHeight: 420,
            overflowY: "auto",
            zIndex: 50,
            background: "white",
            color: "#20202a",
            border: "1px solid #e8e8ef",
            borderRadius: 14,
            boxShadow: "0 12px 36px #15152a20",
            padding: 14,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 8,
            }}
          >
            <b>Notifications</b>
            <button
              className="icon-btn"
              title="Mark all as read"
              onClick={markAll}
            >
              <CheckCheck size={17} />
            </button>
          </div>
          {!items.length ? (
            <p className="muted">You're all caught up.</p>
          ) : (
            items.map((item) => (
              <button
                key={item._id}
                onClick={() => !item.read && markRead(item._id)}
                style={{
                  display: "block",
                  textAlign: "left",
                  width: "100%",
                  padding: "11px 6px",
                  border: 0,
                  borderBottom: "1px solid #eeeef3",
                  background: item.read ? "white" : "#f5f3ff",
                  cursor: "pointer",
                  color: "inherit",
                  borderRadius: 7,
                }}
              >
                <b style={{ display: "block", fontSize: 14 }}>{item.title}</b>
                <span style={{ display: "block", fontSize: 13, marginTop: 3 }}>
                  {item.message}
                </span>
                <small
                  style={{ color: "#777", display: "block", marginTop: 4 }}
                >
                  {new Date(item.createdAt).toLocaleString()}
                </small>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
