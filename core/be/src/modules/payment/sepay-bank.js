import { ERROR_CODES } from '@scms/shared';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '../../common/errors/api-error.js';
import { env } from '../../config/env.js';
import { getSepayReceivingAccount } from '../setting/setting.service.js';

/** Cấu hình còn thiếu là lỗi tạm thời, để SePay thử lại sau khi cấu hình xong. */
export const requireSepayAccount = async () => {
  const account = await getSepayReceivingAccount();
  if (!account.bankCode || !account.accountNumber) {
    throw new ApiError(
      StatusCodes.SERVICE_UNAVAILABLE,
      ERROR_CODES.INTERNAL_ERROR,
      'Chưa cấu hình tài khoản nhận SePay',
    );
  }
  return account;
};

// BIN, code, short_name và alias từ https://vietqr.app/banks.json.
// Đối chiếu tại chỗ để webhook không phụ thuộc mạng tới dịch vụ tạo QR.
const banks = [
  '970415 ICB VIETINBANK',
  '970436 VCB VIETCOMBANK',
  '970422 MB MBBANK',
  '970416 ACB',
  '970432 VPB VPBANK',
  '970423 TPB TPBANK',
  '970426 MSB',
  '970428 NAB NAMABANK',
  '970449 LPB LIENVIETPOSTBANK LPBANK',
  '970454 VCCB VIETCAPITALBANK BVBANK',
  '970418 BIDV',
  '970403 STB SACOMBANK',
  '970441 VIB',
  '970437 HDB HDBANK',
  '970440 SEAB SEABANK',
  '970408 GPB GPBANK',
  '970412 PVCB PVCOMBANK',
  '971133 PVCBP PVCOMBANKPAY',
  '970419 NCB',
  '970424 SHBVN SHINHANBANK',
  '970429 SCB',
  '970430 PGB PGBANK',
  '970405 VBA AGRIBANK',
  '970407 TCB TECHCOMBANK',
  '970400 SGICB SAIGONBANK',
  '970406 DOB DONGABANK VIKKI',
  '970409 BAB BACABANK',
  '970410 SCVN STANDARDCHARTERED',
  '970414 OCEANBANK MBV',
  '970421 VRB',
  '970425 ABB ABBANK',
  '970427 VAB VIETABANK',
  '970431 EIB EXIMBANK',
  '970433 VIETBANK',
  '970434 IVB INDOVINABANK',
  '970438 BVB BAOVIETBANK',
  '970439 PBVN PUBLICBANK',
  '970443 SHB',
  '970444 CBB CBBANK',
  '970448 OCB',
  '970452 KLB KIENLONGBANK',
  '422589 CIMB',
  '458761 HSBC',
  '796500 DBS DBSBANK',
  '801011 NHBHN NONGHYUP',
  '970442 HLBVN HONGLEONG',
  '970455 IBKHN IBKBANK',
  '970456 IBKHCM IBKBANK',
  '970457 WVN WOORI',
  '970458 UOB UNITEDOVERSEAS',
  '970462 KBHN KOOKMINHN',
  '970463 KBHCM KOOKMINHCM',
  '970446 COOPBANK',
  '971025 MOMO',
].map((row) => row.split(' '));

/** QR cho phép mã hoặc BIN, trong khi gateway của webhook thường là tên ngắn. */
const sameBank = (bankCode, gateway) => {
  const configured = bankCode.toUpperCase();
  const received = gateway.toUpperCase().replace(/\s/g, '');
  return (
    configured === received ||
    banks.some((aliases) => aliases.includes(configured) && aliases.includes(received))
  );
};

const isBidvVA = ({ bankCode, accountNumber }) =>
  sameBank('BIDV', bankCode) && /^96247[A-Z0-9]{1,14}$/.test(accountNumber);

/** API v1 lọc theo tài khoản chính. VA nằm ở sub_account trong từng giao dịch. */
export const sepayStatementAccount = (account) => {
  if (!isBidvVA(account)) return account.accountNumber;
  if (!env.SEPAY_BIDV_PARENT_ACCOUNT)
    throw ApiError.businessRule('Cần cấu hình tài khoản chính BIDV để đồng bộ giao dịch VA');
  return env.SEPAY_BIDV_PARENT_ACCOUNT;
};

/** Chỉ nhận đúng ngân hàng và VA đã tạo QR, không nhận nhầm VA khác cùng tài khoản chính. */
export const matchesRecipient = (account, payload) => {
  if (!sameBank(account.bankCode, payload.gateway)) return false;
  if (!isBidvVA(account)) return payload.accountNumber === account.accountNumber;
  if (payload.subAccount && payload.subAccount !== account.accountNumber) return false;
  if (payload.accountNumber === account.accountNumber) return true;
  return (
    payload.subAccount === account.accountNumber &&
    (!env.SEPAY_BIDV_PARENT_ACCOUNT || payload.accountNumber === env.SEPAY_BIDV_PARENT_ACCOUNT)
  );
};

/** Kiểm tra lại cấu hình nhận tiền hiện hành cho từng webhook. */
export const matchesSepayAccount = async (payload) =>
  matchesRecipient(await requireSepayAccount(), payload);
