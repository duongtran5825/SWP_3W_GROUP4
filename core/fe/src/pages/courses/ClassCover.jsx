import { env } from '@/config/env';
import { catalogPhoto } from './catalogPhoto';

/** Ảnh đã chọn được ưu tiên trước ảnh lưu và ảnh mặc định của bộ môn. */
export function ClassCover({ item = {}, subject, value, ...props }) {
  const fallback = catalogPhoto(subject ?? item.subject ?? item);
  const saved = item?.image?.path;
  const custom = value === undefined && saved ? env.API_URL.replace(/\/$/, '') + saved : value;
  return (
    <img
      {...props}
      src={custom || fallback}
      alt=""
      onError={
        custom
          ? (event) => {
              if (event.currentTarget.getAttribute('src') !== fallback)
                event.currentTarget.src = fallback;
            }
          : undefined
      }
    />
  );
}
