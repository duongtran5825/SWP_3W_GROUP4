export const recipient = { gateway: 'ACB', accountNumber: '0000000001' };
export const receivingSettings = [
  { key: 'PAYMENT_BANK_CODE', value: recipient.gateway },
  { key: 'PAYMENT_ACCOUNT_NUMBER', value: recipient.accountNumber },
];

/** Sample statement entry for the configured receiver. */
export const statementEntry = (invoice, id, second, fields = {}) => ({
  id,
  bank_brand_name: recipient.gateway,
  account_number: recipient.accountNumber,
  transaction_date: `2025-04-10 08:00:0${second}`,
  amount_in: '200000.00',
  amount_out: '0.00',
  transaction_content: `Thanh toan ${invoice.code}`,
  reference_number: `BANK-${id}`,
  ...fields,
});
/** Simulate a successful SePay list response. */
export const respondWith = (transactions) =>
  Response.json({ status: 200, error: null, transactions });
