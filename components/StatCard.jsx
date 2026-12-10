function StatCard({ title, value, icon: Icon, color, description }) {

  return (
    <div className="stat-card">

      <div className="stat-card-top">
        <div>
          <p className="stat-title">{title}</p>
          <h2 style={{ color: color }}>{value}</h2>
        </div>

        <div
          className="stat-icon"
          style={{ color: color }}
        >
          <Icon size={28} />
        </div>
      </div>

      <p className="stat-description">
        {description}
      </p>

    </div>
  );
}

export default StatCard;
