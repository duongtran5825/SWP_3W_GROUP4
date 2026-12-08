import { PERMISSIONS, SETTING_GROUPS } from '@scms/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Button, Card, Col, Empty, Form, Row, Space, Tabs, Tag } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { PageLoading } from '@/components/common/PageLoading';
import { QUERY_KEYS } from '@/constants';
import { usePermission } from '@/hooks/usePermission';
import { listSettings, updateSettings } from '@/services/setting.service';
import { SPACING } from '@/theme/theme';
import {
  getApiAvailabilityNotice,
  getApiOperationErrorMessage,
  shouldRetryApiQuery,
} from '@/utils/apiAvailability';
import { getChangedSettingPayload, getSettingFormValues } from '@/utils/settings';
import { SettingField } from './SettingField';

const COL_SPAN = { xs: 24, lg: 12 };
const GROUP_LABELS = Object.freeze({
  [SETTING_GROUPS.CENTER]: 'Thông tin trung tâm',
  [SETTING_GROUPS.ACCOUNT]: 'Tài khoản',
  [SETTING_GROUPS.MEMBERSHIP]: 'Hội viên',
  [SETTING_GROUPS.CLASS]: 'Lớp học',
  [SETTING_GROUPS.PAYMENT]: 'Thanh toán',
});

function SettingsActions({ canUpdate, hasChanges, isPending, onReset }) {
  if (!canUpdate) return <Tag>Chỉ xem</Tag>;
  return (
    <Space>
      <Button disabled={!hasChanges} onClick={onReset}>
        Hủy thay đổi
      </Button>
      <Button type="primary" htmlType="submit" disabled={!hasChanges} loading={isPending}>
        Lưu thay đổi
      </Button>
    </Space>
  );
}

function SettingsGroupsTabs({ groups }) {
  if (groups.length === 0) return <Empty description="API chưa trả về cấu hình nào." />;
  return (
    <Tabs
      items={groups.map((group) => ({
        key: group.group,
        label: GROUP_LABELS[group.group] ?? group.group,
        forceRender: true,
        children: (
          <Row gutter={[SPACING.MD, SPACING.MD]}>
            {group.items.map((setting) => (
              <Col key={setting.key} {...COL_SPAN}>
                <Card size="small">
                  <SettingField setting={setting} />
                </Card>
              </Col>
            ))}
          </Row>
        ),
      }))}
    />
  );
}

function SettingsErrorState({ error, onRetry }) {
  const notice = getApiAvailabilityNotice(error, 'Cấu hình hệ thống');
  return (
    <>
      <PageHeader title="Cấu hình hệ thống" />
      <Alert
        showIcon
        type={notice.type}
        title={notice.message}
        description={notice.description}
        action={
          notice.retryable && (
            <Button type="link" onClick={onRetry}>
              Thử lại
            </Button>
          )
        }
      />
    </>
  );
}

function useSettingsState(form) {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const [hasChanges, setHasChanges] = useState(false);
  const settingsQuery = useQuery({
    queryKey: QUERY_KEYS.SETTINGS,
    queryFn: listSettings,
    retry: shouldRetryApiQuery,
  });
  const groups = useMemo(
    () =>
      (settingsQuery.data?.data ?? []).filter(
        (group) => GROUP_LABELS[group.group] && group.group !== SETTING_GROUPS.MEMBERSHIP,
      ),
    [settingsQuery.data],
  );
  useEffect(() => {
    if (groups.length > 0) form.setFieldsValue(getSettingFormValues(groups));
  }, [groups, form]);
  const saveMutation = useMutation({
    mutationFn: (values) => updateSettings(getChangedSettingPayload(values, groups)),
    onSuccess: ({ message: msg }) => {
      void message.success(msg || 'Đã cập nhật cấu hình');
      setHasChanges(false);
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.SETTINGS });
    },
    onError: (error) => {
      form.setFields(error.toFormFields());
      void message.error(getApiOperationErrorMessage(error, 'lưu cấu hình'));
    },
  });
  const handleReset = () => {
    form.setFieldsValue(getSettingFormValues(groups));
    setHasChanges(false);
    saveMutation.reset();
  };
  return { settingsQuery, groups, saveMutation, hasChanges, setHasChanges, handleReset };
}

/** Trang cấu hình hệ thống theo giao diện tab + lưới thẻ của SWP391_Cu. */
export default function SettingsPage() {
  const { can } = usePermission();
  const [form] = Form.useForm();
  const canUpdate = can(PERMISSIONS.SETTING_UPDATE);
  const { settingsQuery, groups, saveMutation, hasChanges, setHasChanges, handleReset } =
    useSettingsState(form);

  if (settingsQuery.isPending) return <PageLoading />;
  if (settingsQuery.isError) {
    return <SettingsErrorState error={settingsQuery.error} onRetry={settingsQuery.refetch} />;
  }

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={saveMutation.mutate}
      disabled={!canUpdate || saveMutation.isPending}
      onValuesChange={(_changed, values) =>
        setHasChanges(getChangedSettingPayload(values, groups).length > 0)
      }
    >
      <PageHeader
        title="Cấu hình hệ thống"
        subtitle="Số ngày nhắc gia hạn, giờ hủy lớp, thời gian chờ thanh toán..."
        extra={
          <SettingsActions
            canUpdate={canUpdate}
            hasChanges={hasChanges}
            isPending={saveMutation.isPending}
            onReset={handleReset}
          />
        }
      />
      {saveMutation.isError && (
        <Alert
          showIcon
          type="error"
          title={getApiOperationErrorMessage(saveMutation.error, 'lưu cấu hình')}
        />
      )}
      <SettingsGroupsTabs groups={groups} />
      {canUpdate && hasChanges && (
        <div className="scms-settings-save">
          <Button type="primary" htmlType="submit" loading={saveMutation.isPending}>
            Lưu thay đổi
          </Button>
        </div>
      )}
    </Form>
  );
}
