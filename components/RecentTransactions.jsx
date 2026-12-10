function RecentTransactions() {

  const transactions = [
    {
      id: "TXN001",
      amount: "₹5,000",
      date: "09 Dec 2026",
      status: "Safe",
      risk: "Low"
    },
    {
      id: "TXN002",
      amount: "₹25,000",
      date: "09 Dec 2026",
      status: "Suspicious",
      risk: "Medium"
    },
    {
      id: "TXN003",
      amount: "₹75,000",
      date: "08 Dec 2026",
      status: "Flagged",
      risk: "High"
    },
    {
      id: "TXN004",
      amount: "₹2,500",
      date: "08 Dec 2026",
      status: "Safe",
      risk: "Low"
    },
    {
      id: "TXN005",
      amount: "₹50,000",
      date: "07 Dec 2026",
      status: "Flagged",
      risk: "High"
    }
  ];

  return (

    <div className="transactions-card">

      <div className="transactions-heading">
        <div>
          <h2>Recent Transactions</h2>
          <p>Latest monitored transactions</p>
        </div>
      </div>

      <div className="table-container">

        <table>

          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Status</th>
              <th>Risk Level</th>
            </tr>
          </thead>

          <tbody>

            {transactions.map((item) => (

              <tr key={item.id}>

                <td>{item.id}</td>

                <td>{item.amount}</td>

                <td>{item.date}</td>

                <td>
                  <span className={`status ${item.status.toLowerCase()}`}>
                    {item.status}
                  </span>
                </td>

                <td>
                  <span className={`risk ${item.risk.toLowerCase()}`}>
                    {item.risk}
                  </span>
                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default RecentTransactions;
