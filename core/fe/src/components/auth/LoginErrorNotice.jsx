import { useEffect, useState } from 'react';
import { Alert } from 'antd';
import { ERROR_CODES } from '@scms/shared';
const TICK_MS = 1000;
const SECONDS_PER_MINUTE = 60;
/** Thời gian còn lại lấy từ lockedUntil của server, không hardcode số phút khóa. */
export function LoginErrorNotice({ error }) {
  return error ? <LoginNotice key={error.details?.lockedUntil} error={error} /> : null;
}
function LoginNotice({ error }) {
  const [now, setNow] = useState(Date.now);
  const until = error?.details?.lockedUntil;
  useEffect(() => {
    if (!until) return;
    const timer = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= Date.parse(until)) clearInterval(timer);
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [until]);

  const locked = error.code === ERROR_CODES.LOGIN_TEMPORARILY_LOCKED;
  const remaining = Math.max(0, Math.ceil((Date.parse(until) - now) / TICK_MS));
  const expired = locked && remaining === 0;
  return (
    <Alert
      showIcon
      type={expired ? 'info' : 'error'}
      title={expired ? 'Bạn có thể đăng nhập lại' : error.message}
      description={
        locked &&
        Number.isFinite(remaining) &&
        (remaining
          ? `Thử lại sau ${Math.floor(remaining / SECONDS_PER_MINUTE)} phút ${remaining % SECONDS_PER_MINUTE} giây hoặc dùng Quên mật khẩu.`
          : 'Đã hết thời gian chờ, bạn có thể thử lại.')
      }
    />
  );
}
