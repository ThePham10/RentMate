/**
 * SummaryCard - Displays a summary statistic with label and value.
 * Used in PropertyLeases and similar pages.
 */
function SummaryCard({ label, value }) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-4">
      <p className="text-xs text-gray-500 uppercase tracking-wide">{label}</p>
      <p className="mt-1 text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

export default SummaryCard;
