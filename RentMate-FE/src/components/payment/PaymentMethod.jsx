import { CardIcon, BankIcon, AchIcon, WalletIcon } from './PaymentIcons';

/**
 * PaymentMethod - Displays payment method with icon and label.
 */
function PaymentMethod({ type, label }) {
  const Icon =
    type === 'bank'
      ? BankIcon
      : type === 'ach'
      ? AchIcon
      : type === 'wallet'
      ? WalletIcon
      : CardIcon;

  return (
    <div className="flex items-center gap-2 text-sm text-slate-700">
      <Icon className="h-4 w-4" />
      <span className="font-medium">{label}</span>
    </div>
  );
}

export default PaymentMethod;
