import { Flex, Typography } from 'antd';
import { SPACING } from '@/theme/theme';

/**
 * Tiêu đề trang + nút hành động bên phải. Dùng ở đầu mỗi trang theo chuẩn SWP391_Cu.
 * @param {{ title: string, subtitle?: import('react').ReactNode, extra?: import('react').ReactNode, eyebrow?: string }} props
 */
export function PageHeader({ title, subtitle, extra, eyebrow }) {
  return (
    <Flex className="scms-page-header" justify="space-between" align="center" wrap gap={SPACING.SM}>
      <div className="scms-page-header__copy">
        {eyebrow && (
          <Typography.Text className="scms-page-header__eyebrow">{eyebrow}</Typography.Text>
        )}
        <Typography.Title level={2} style={{ margin: 0 }}>
          {title}
        </Typography.Title>
        {subtitle && <Typography.Text type="secondary">{subtitle}</Typography.Text>}
      </div>
      {extra && (
        <Flex className="scms-page-header__actions" wrap gap={SPACING.SM}>
          {extra}
        </Flex>
      )}
    </Flex>
  );
}
