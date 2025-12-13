/**
 * MetaBlock - Displays a metadata block with label, value, and optional helper text.
 * Used in TenantLeaseDetail.
 */
function MetaBlock({ label, value, helper }) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-sm font-medium text-gray-900">{value}</p>
      {helper && <p className="text-xs text-gray-500">{helper}</p>}
    </div>
  );
}

export default MetaBlock;
