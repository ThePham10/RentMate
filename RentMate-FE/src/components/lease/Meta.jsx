/**
 * Meta - Displays a small metadata block with label and value.
 * Used in LandlordLeaseDetail.
 */
function Meta({ label, value }) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-sm font-medium text-gray-900">{value}</p>
    </div>
  );
}

export default Meta;
