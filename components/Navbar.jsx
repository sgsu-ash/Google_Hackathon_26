
import { useState } from "react";
import {
  Bell,
  Search,
  ShieldCheck,
  X,
  Check,
  Trash2
} from "lucide-react";

function Navbar({
  activePage,
  onSearch,
  alerts = [],
  markAsRead,
  markAllRead,
  clearAlerts,
  onNavigate
}) {
  const [searchText, setSearchText] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);

  const unreadCount = alerts.filter(alert => !alert.read).length;

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchText(value);
    onSearch?.(value);
  };

  const clearSearch = () => {
    setSearchText("");
    onSearch?.("");
  };

  const openAlert = (id) => {
    markAsRead?.(id);
    onNavigate?.("Alerts");
    setShowNotifications(false);
  };

  return (
    <header className="navbar">

      <div>
        <h2>{activePage}</h2>
        <p>Welcome to ScamShield Security Center</p>
      </div>

      <div className="navbar-right">

        {/* Search Bar */}
        <div className="search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search pages..."
            value={searchText}
            onChange={handleSearch}
          />

          {searchText && (
            <X
              size={17}
              onClick={clearSearch}
              style={{ cursor: "pointer" }}
            />
          )}
        </div>

        {/* Notification Bell */}
        <button
          className="notification-btn"
          onClick={() => setShowNotifications(prev => !prev)}
          aria-label="Notifications"
        >
          <Bell size={21} />

          {unreadCount > 0 && (
            <span className="notification-count">
              {unreadCount}
            </span>
          )}
        </button>

        {/* Notification Dropdown */}
        {showNotifications && (
          <div className="notification-dropdown">

            <div className="notification-header">
              <h3>Notifications ({unreadCount} unread)</h3>

              <X
                size={18}
                onClick={() => setShowNotifications(false)}
                style={{ cursor: "pointer" }}
              />
            </div>

            <div className="notification-actions">

              <button onClick={markAllRead}>
                <Check size={14} />
                Mark All Read
              </button>

              <button onClick={clearAlerts}>
                <Trash2 size={14} />
                Clear All
              </button>

            </div>

            <div className="notification-list">

              {alerts.length === 0 ? (
                <div className="notification-empty">
                  <Bell size={28} />
                  <p>No notifications available.</p>
                </div>
              ) : (

                alerts.map(alert => (

                  <div
                    key={alert.id}
                    className={`notification-item ${!alert.read ? "unread" : ""}`}
                  >

                    <button
                      className="notification-details"
                      onClick={() => openAlert(alert.id)}
                    >
                      <strong>{alert.title}</strong>

                      <span>{alert.message}</span>

                      <small>{alert.time}</small>
                    </button>

                    {!alert.read && (
                      <button
                        className="notification-read"
                        onClick={() => markAsRead(alert.id)}
                        title="Mark as read"
                      >
                        <Check size={15} />
                      </button>
                    )}

                  </div>

                ))
              )}

            </div>

            <button
              className="view-all-notifications"
              onClick={() => {
                onNavigate?.("Alerts");
                setShowNotifications(false);
              }}
            >
              View All Notifications
            </button>

          </div>
        )}

        {/* Profile */}
        <div className="profile">
          <ShieldCheck size={22} />
        </div>

      </div>

    </header>
  );
}

export default Navbar;
