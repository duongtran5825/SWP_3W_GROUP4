export const supportStatusLabels = {
  NEW: 'Mới',
  PROCESSING: 'Đang xử lý',
  ESCALATED: 'Chuyển quản lý',
  RESOLVED: 'Đã xử lý',
};

export const supportStatusColors = {
  NEW: 'blue',
  PROCESSING: 'gold',
  ESCALATED: 'purple',
  RESOLVED: 'green',
};

export const supportStatusOptions = Object.entries(supportStatusLabels).map(([value, label]) => ({
  value,
  label,
}));
