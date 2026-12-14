export const recipient = { gateway: 'ACB', accountNumber: '0000000001' };
export const receivingSettings = [
  { key: 'PAYMENT_BANK_CODE', value: recipient.gateway },
  { key: 'PAYMENT_ACCOUNT_NUMBER', value: recipient.accountNumber },
];
