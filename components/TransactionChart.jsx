import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

function TransactionChart() {

  const transactionData = [
    { day: "Mon", safe: 120, suspicious: 15, highRisk: 5 },
    { day: "Tue", safe: 150, suspicious: 20, highRisk: 8 },
    { day: "Wed", safe: 110, suspicious: 12, highRisk: 4 },
    { day: "Thu", safe: 180, suspicious: 25, highRisk: 10 },
    { day: "Fri", safe: 160, suspicious: 18, highRisk: 7 },
    { day: "Sat", safe: 200, suspicious: 30, highRisk: 12 },
    { day: "Sun", safe: 140, suspicious: 16, highRisk: 6 }
  ];

  return (

    <div className="chart-card">

      <div className="chart-heading">
        <div>
          <h2>Transaction Analytics</h2>
          <p>Weekly transaction monitoring</p>
        </div>
      </div>

      <div className="chart-container">

        <ResponsiveContainer width="100%" height="100%">

          <BarChart
            data={transactionData}
            margin={{
              top: 10,
              right: 10,
              left: 0,
              bottom: 5
            }}
          >

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#263a53"
            />

            <XAxis
              dataKey="day"
              stroke="#94a3b8"
            />

            <YAxis
              stroke="#94a3b8"
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#142238",
                border: "1px solid #263a53",
                borderRadius: "8px",
                color: "#ffffff"
              }}
            />

            <Legend />

            <Bar
              dataKey="safe"
              name="Safe"
              fill="#38BDF8"
              radius={[4, 4, 0, 0]}
            />

            <Bar
              dataKey="suspicious"
              name="Suspicious"
              fill="#FBBF24"
              radius={[4, 4, 0, 0]}
            />

            <Bar
              dataKey="highRisk"
              name="High Risk"
              fill="#F87171"
              radius={[4, 4, 0, 0]}
            />

          </BarChart>

        </ResponsiveContainer>

      </div>

    </div>
  );
}

export default TransactionChart;
