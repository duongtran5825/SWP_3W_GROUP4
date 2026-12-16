import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Button, Card, Col, Descriptions, Flex, Form, Modal, Row } from 'antd';
import { useState } from 'react';
import { Link, generatePath, useNavigate } from 'react-router';
import { QUERY_KEYS, ROUTES } from '@/constants';
import { createClass, previewClassUpdate, updateClass } from '@/services/classEditor.service';
import { SPACING } from '@/theme/theme';
import { ClassIdentityFields } from './ClassIdentityFields';
import { ClassCoverField } from './ClassCoverField';
import { ClassScheduleFields } from './ClassScheduleFields';
import { ClassSessionPreview } from './ClassSessionPreview';
import { classEditorPayload, classEditorValues, copyClassValues } from './classEditorValues';
import './classEditor.css';

function useEditorActions(item) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { message } = App.useApp();
  const [review, setReview] = useState(null);
  const save = useMutation({
    mutationFn: (payload) => (item ? updateClass(item.id, payload) : createClass(payload)),
    onSuccess: async ({ data }) => {
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLASSES });
      message.success(item ? 'Đã lưu thay đổi lớp' : 'Đã tạo lớp học');
      navigate(generatePath(ROUTES.MANAGE_CLASS_DETAIL, { classId: String(data.id) }), {
        replace: true,
      });
    },
    onError: (error) => message.error(error.message),
  });
  const preview = useMutation({
    mutationFn: (payload) => previewClassUpdate(item.id, { ...payload, coverImage: undefined }),
    onSuccess: ({ data }, payload) => setReview({ payload, impact: data }),
    onError: (error) => message.error(error.message),
  });
  const submit = (values) => {
    const payload = classEditorPayload(values);
    if (item) preview.mutate(payload);
    else save.mutate(payload);
  };
  return { preview, review, clearReview: () => setReview(null), save, submit };
}

function UpdateReview({ review, save, close }) {
  if (!review) return null;
  const { cancelled, added, changed, enrolledCount, conflicts } = review.impact;
  const blocked = Boolean(conflicts?.length);

  return (
    <Modal
      title="Xác nhận thay đổi lớp"
      open
      onCancel={save.isPending ? undefined : close}
      cancelButtonProps={{ disabled: save.isPending }}
      confirmLoading={save.isPending}
      okButtonProps={{ disabled: blocked }}
      okText="Lưu thay đổi"
      cancelText="Xem lại"
      onOk={() => save.mutate(review.payload)}
    >
      <Descriptions
        column={1}
        items={[
          { key: 'cancelled', label: 'Buổi sẽ hủy', children: cancelled },
          { key: 'added', label: 'Buổi sẽ thêm', children: added },
          { key: 'changed', label: 'Buổi đổi giờ hoặc phòng', children: changed },
          { key: 'affected', label: 'Học viên được kiểm tra', children: enrolledCount },
        ]}
      />
      {blocked && (
        <Alert type="error" showIcon title="Lịch mới bị trùng với khóa khác của học viên" />
      )}
    </Modal>
  );
}

/** Form lưu cấu hình và yêu cầu xác nhận tác động trước khi đổi lịch. */
export function ClassEditorForm({ item, options, copyFrom }) {
  const navigate = useNavigate();
  const { preview, review, clearReview, save, submit } = useEditorActions(item);
  const [processing, setProcessing] = useState(false);
  const pending = preview.isPending || save.isPending || processing;
  const backTo = item
    ? generatePath(ROUTES.MANAGE_CLASS_DETAIL, { classId: String(item.id) })
    : ROUTES.MANAGE_CLASSES;
  const { subjects, rooms, coaches, frames } = options;

  return (
    <>
      {copyFrom && (
        <Alert
          type="info"
          showIcon
          title={'Sao chép từ ' + copyFrom.name}
          description="Chọn ngày học và thời gian đăng ký mới. Học viên và ảnh bìa riêng không được sao chép."
        />
      )}
      <Form
        className="scms-class-editor"
        layout="vertical"
        disabled={pending}
        scrollToFirstError={{ focus: true }}
        initialValues={copyFrom ? copyClassValues(copyFrom) : classEditorValues(item)}
        onFinish={(values) => !pending && submit(values)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && event.target.matches('.ant-picker-input input')) {
            event.preventDefault();
          }
        }}
      >
        <Flex className="scms-class-editor__content" vertical gap="large">
          <Row gutter={[SPACING.LG, SPACING.LG]}>
            <Col xs={24} lg={12}>
              <Card className="scms-class-editor__card" title="Thông tin lớp">
                <Form.Item name="coverImage" label="Ảnh bìa lớp học">
                  <ClassCoverField item={item} subjects={subjects} setProcessing={setProcessing} />
                </Form.Item>
                <ClassIdentityFields
                  item={item}
                  subjects={subjects}
                  rooms={rooms}
                  coaches={coaches}
                />
              </Card>
            </Col>
            <Col xs={24} lg={12}>
              <Card className="scms-class-editor__card" title="Ngày và giờ học">
                <ClassScheduleFields frames={frames} subjects={subjects} editing={Boolean(item)} />
              </Card>
            </Col>
          </Row>
          <ClassSessionPreview editing={Boolean(item)} />
          <Flex className="scms-class-editor__actions" align="center" gap="small" justify="end">
            <Button onClick={() => navigate(backTo)}>Quay lại</Button>
            <Button type="primary" htmlType="submit" loading={pending}>
              {item ? 'Xem ảnh hưởng và lưu' : 'Tạo lớp'}
            </Button>
          </Flex>
        </Flex>
      </Form>
      <UpdateReview review={review} save={save} close={clearReview} />
    </>
  );
}
