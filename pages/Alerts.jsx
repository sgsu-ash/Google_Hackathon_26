
import {
  Bell,
  ShieldAlert,
  AlertTriangle,
  CheckCircle,
  Trash2,
  Check
} from "lucide-react";

function Alerts({
  alerts = [],
  markAsRead,
  markAllRead,
  clearAlerts
}) {
  const unreadCount = alerts.filter(
    alert => !alert.read
  ).length;

  const getIcon = (type) => {
    if (type === "High Risk") {
      return <ShieldAlert size={22} />;
    }

    if (type === "Suspicious") {
      return <AlertTriangle size={22} />;
    }

    return <CheckCircle size={22} />;
  };

  return (
    <div className="alerts-page">

      <div className="page-header">
        <h2>Security Alerts</h2>
        <p>Monitor suspicious activities and security notifications.</p>
      </div>

      {/* Alert Summary */}
      <div className="alert-summary">

        <div className="alert-stat">
          <Bell size={25} />
          <div>
            <h3>{alerts.length}</h3>
            <p>Total Alerts</p>
          </div>
        </div>

        <div className="alert-stat">
          <AlertTriangle size={25} />
          <div>
            <h3>{unreadCount}</h3>
            <p>Unread Alerts</p>
          </div>
        </div>

      </div>

      {/* Alerts Heading */}
      <div className="alerts-heading">

        <h3>Recent Notifications</h3>

        <div className="alert-actions">

          <button onClick={markAllRead}>
            <Check size={16} />
            Mark All Read
          </button>

          <button onClick={clearAlerts}>
            <Trash2 size={16} />
            Clear All
          </button>

        </div>

      </div>

      {/* Alerts List */}
      <div className="alerts-list">

        {alerts.length === 0 ? (

          <div className="no-alerts">
            <Bell size={40} />
            <h3>No Alerts Available</h3>
            <p>All security notifications have been cleared.</p>
          </div>

        ) : (

          alerts.map(alert => (

            <div
              className={`alert-item ${!alert.read ? "unread" : ""}`}
              key={alert.id}
            >

              <div className={`alert-icon ${alert.type.replace(" ", "-").toLowerCase()}`}>
                {getIcon(alert.type)}
              </div>

              <div className="alert-content">

                <div className="alert-title-row">
                  <h4>{alert.title}</h4>

                  <span className={`alert-badge ${alert.type.replace(" ", "-").toLowerCase()}`}>
                    {alert.type}
                  </span>
                </div>

                <p>{alert.message}</p>

                <small>{alert.time}</small>

              </div>

              {!alert.read ? (

                <button
                  className="read-button"
                  onClick={() => markAsRead(alert.id)}
                >
                  Mark Read
                </button>

              ) : (

                <span className="read-label">Read</span>

              )}

            </div>

          ))
        )}

      </div>

    </div>
  );
}

export default Alerts;
