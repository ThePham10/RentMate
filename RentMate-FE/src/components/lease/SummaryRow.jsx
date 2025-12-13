/**
 * SummaryRow - Displays a row with label and value for lease summaries.
 * Used in CreateLease and similar pages.
 */
function SummaryRow({ label, value, highlight }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-gray-500">{label}</span>
      <span
        className={
          highlight ? 'font-semibold text-purple-600' : 'font-medium text-gray-900'
        }
      >
        {value}
      </span>
    </div>
  );
}

export default SummaryRow;
