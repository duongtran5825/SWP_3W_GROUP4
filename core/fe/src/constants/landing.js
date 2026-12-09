/**
 * Ảnh minh họa trang Welcome (Unsplash License). URL nằm ở constants vì lint cấm URL trong component.
 * Ghi nguồn tác giả theo khuyến nghị của Unsplash, kèm utm referral theo hướng dẫn của họ.
 */
const UNSPLASH_IMAGE_BASE = 'https://images.unsplash.com';
const UNSPLASH_SITE = 'https://unsplash.com';
const IMAGE_PARAMS = 'auto=format&fit=crop&q=75';
const REFERRAL = 'utm_source=sports_center&utm_medium=referral';

const image = (id, width) => `${UNSPLASH_IMAGE_BASE}/${id}?${IMAGE_PARAMS}&w=${width}`;
const srcSet = (id, widths) => widths.map((width) => `${image(id, width)} ${width}w`).join(', ');

export const LANDING_IMAGES = Object.freeze({
  HERO: {
    src: image('photo-1758875570185-eaed16371474', 1200),
    srcSet: srcSet('photo-1758875570185-eaed16371474', [640, 960, 1200, 1600]),
    sizes: '(max-width: 960px) 100vw, 50vw',
    width: 1200,
    height: 675,
    alt: 'Huấn luyện viên hướng dẫn học viên tập chống đẩy đúng kỹ thuật trong phòng tập',
    author: 'Vitaly Gariev',
    authorUrl: `${UNSPLASH_SITE}/@silverkblack?${REFERRAL}`,
  },
  GROUP_CLASS: {
    src: image('photo-1517130038641-a774d04afb3c', 1200),
    srcSet: srcSet('photo-1517130038641-a774d04afb3c', [640, 960, 1200]),
    sizes: '(max-width: 960px) 100vw, 45vw',
    width: 1200,
    height: 800,
    alt: 'Một lớp tập nhóm cùng tập với dây kháng lực trong phòng tập',
    author: 'Geert Pieters',
    authorUrl: `${UNSPLASH_SITE}/@shotsbywolf?${REFERRAL}`,
  },
});

export const UNSPLASH_URL = `${UNSPLASH_SITE}/?${REFERRAL}`;
