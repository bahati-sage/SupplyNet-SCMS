const StatsCard = ({ title, value, icon, color = 'primary' }) => {
  const colors = {
    primary: 'bg-primary-50 text-primary-600',
    green: 'bg-emerald-50 text-emerald-600',
    orange: 'bg-orange-50 text-orange-600',
    red: 'bg-red-50 text-red-600',
    purple: 'bg-purple-50 text-purple-600',
  };

  return (
    <div className="card flex items-center gap-4">
      <div className={`p-3 rounded-lg ${colors[color] || colors.primary}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-surface-500">{title}</p>
        <p className="text-2xl font-bold text-surface-900">{value}</p>
      </div>
    </div>
  );
};

export default StatsCard;
