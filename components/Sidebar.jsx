import {
  LayoutDashboard,
  MessageSquare,
  Globe,
  ArrowLeftRight,
  Bell,
  History,
  ShieldCheck
} from "lucide-react";

function Sidebar({ activePage, setActivePage }) {

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Message Scanner", icon: MessageSquare },
    { name: "URL Scanner", icon: Globe },
    { name: "Transaction Analyzer", icon: ArrowLeftRight },
    { name: "Alerts", icon: Bell },
    { name: "History", icon: History }
  ];

  return (
    <aside className="sidebar">

      <div className="logo">
        <ShieldCheck size={30} />
        <h2>ScamShield</h2>
      </div>

      <p className="menu-heading">MAIN MENU</p>

      <nav>
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={
                activePage === item.name
                  ? "menu-item active"
                  : "menu-item"
              }
              onClick={() => setActivePage(item.name)}
            >
              <Icon size={20} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <ShieldCheck size={18} />
        <span>Your Security Matters</span>
      </div>

    </aside>
  );
}

export default Sidebar;
