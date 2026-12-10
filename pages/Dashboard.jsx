import {
  Activity,
  ShieldCheck,
  AlertTriangle,
  ShieldAlert,
} from "lucide-react";

import StatCard from "../components/StatCard";
import TransactionChart from "../components/TransactionChart";
import RecentTransactions from "../components/RecentTransactions";

function Dashboard() {
  const stats = [
    {
      title: "Total Transactions",
      value: "1,250",
      icon: Activity,
      color: "#38BDF8",
      description: "All monitored transactions",
    },
    {
      title: "Safe Transactions",
      value: "1,100",
      icon: ShieldCheck,
      color: "#4ADE80",
      description: "Transactions classified as safe",
    },
    {
      title: "Suspicious Transactions",
      value: "100",
      icon: AlertTriangle,
      color: "#FBBF24",
      description: "Require further checking",
    },
    {
      title: "High Risk Alerts",
      value: "50",
      icon: ShieldAlert,
      color: "#F87171",
      description: "Flagged for attention",
    },
  ];

  return (
    <div className="dashboard">
      <div className="dashboard-heading">
        <h1>Dashboard Overview</h1>
        <p>Monitor your security activities</p>
      </div>

      <div className="stats-grid">
        {stats.map((item, index) => (
          <StatCard
            key={index}
            title={item.title}
            value={item.value}
            icon={item.icon}
            color={item.color}
            description={item.description}
          />
        ))}
      </div>

      <TransactionChart />

      <RecentTransactions />
    </div>
  );
}

export default Dashboard;
