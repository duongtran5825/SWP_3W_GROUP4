import { ThunderboltFilled } from '@ant-design/icons';
import { useState } from 'react';

/**
 * Ảnh minh họa có phương án dự phòng: ảnh ngoài (Unsplash) có thể bị chặn hoặc mất mạng,
 * khi đó hiển thị khối nền theo màu thương hiệu, vẫn giữ mô tả cho trình đọc màn hình.
 * @param {{ image: object, className?: string, priority?: boolean }} props
 */
export function LandingImage({ image, className = '', priority = false }) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className={`scms-welcome-media ${className}`}>
      {failed ? (
        <div className="scms-welcome-media__fallback" role="img" aria-label={image.alt}>
          <ThunderboltFilled aria-hidden />
        </div>
      ) : (
        <img
          src={image.src}
          srcSet={image.srcSet}
          sizes={image.sizes}
          width={image.width}
          height={image.height}
          alt={image.alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
    </figure>
  );
}
