import { PERMISSIONS as P } from '@scms/shared';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { App, Button, Form, Input, InputNumber, Select, Switch, Row, Col } from 'antd';
import { useAuth } from '@/hooks/useAuth';
import { usePermission } from '@/hooks/usePermission';
import { readTraining, saveTraining } from '@/services/training.service';
import { ClassQueryState } from '@/pages/courses/ClassQueryState';
import { PortraitEditor } from './Portrait';

function MemberFields() {
  return (
    <>
      <Row gutter={16}>
        <Col xs={24} md={12}>
          <Form.Item label="Ngày sinh" name="birthDate">
            <Input type="date" />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item label="Giới tính" name="gender">
            <Select
              allowClear
              options={['Nam', 'Nữ', 'Khác', 'Không tiết lộ'].map((label, i) => ({
                label,
                value: ['MALE', 'FEMALE', 'OTHER', 'UNDISCLOSED'][i],
              }))}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Chiều cao (cm)" name="heightCm">
            <InputNumber min={30} max={300} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Cân nặng (kg)" name="weightKg">
            <InputNumber min={1} max={600} />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item name="level" label="Trình độ">
        <Select
          options={[
            { value: 'BEGINNER', label: 'Mới bắt đầu' },
            { value: 'INTERMEDIATE', label: 'Trung cấp' },
            { value: 'ADVANCED', label: 'Nâng cao' },
          ]}
        />
      </Form.Item>
      <Form.Item name="goals" label="Mục tiêu tập luyện">
        <Input.TextArea maxLength={2000} />
      </Form.Item>
      <Form.Item name="healthNotes" label="Lưu ý sức khỏe">
        <Input.TextArea maxLength={2000} />
      </Form.Item>
      <Form.Item name="emergencyName" label="Người liên hệ khẩn cấp">
        <Input maxLength={300} />
      </Form.Item>
      <Form.Item name="emergencyPhone" label="Số điện thoại khẩn cấp">
        <Input type="tel" />
      </Form.Item>
      <Form.Item
        name="shareWithCoach"
        valuePropName="checked"
        label="Chia sẻ hồ sơ với HLV phụ trách"
        extra="Bao gồm thông tin sức khỏe và liên hệ khẩn cấp."
      >
        <Switch />
      </Form.Item>
    </>
  );
}
function CoachFields({ data, name }) {
  return (
    <>
      <PortraitEditor profile={data} name={name} />
      <Form.Item name="bio" label="Giới thiệu">
        <Input.TextArea showCount maxLength={data.bioMaxLength} rows={4} />
      </Form.Item>
      <Row gutter={[16, 0]}>
        <Col xs={24} md={12}>
          <Form.Item
            name="experienceYears"
            label="Số năm kinh nghiệm"
            rules={[{ required: true }]}
          >
            <InputNumber min={0} max={80} precision={0} />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="certifications" label="Chứng chỉ">
            <Select mode="tags" placeholder="Nhấn Enter sau mỗi chứng chỉ" />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="publicEmail" label="Email công khai" rules={[{ type: 'email' }]}>
            <Input />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="publicPhone" label="Điện thoại công khai">
            <Input />
          </Form.Item>
        </Col>
        <Col xs={24} md={12}>
          <Form.Item name="zalo" label="Zalo">
            <Input />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item
        name="showContact"
        valuePropName="checked"
        label="Hiện thông tin liên hệ trong danh bạ"
      >
        <Switch />
      </Form.Item>
    </>
  );
}
export function TrainingProfile({ personal = false }) {
  const { user } = useAuth();
  const { can } = usePermission();
  const client = useQueryClient();
  const { message } = App.useApp();
  const writable = can(personal ? P.MEMBER_PROFILE_UPDATE_OWN : P.COACH_PROFILE_UPDATE_OWN);
  const queryKey = ['training', user.id, personal];
  const query = useQuery({ queryKey, queryFn: () => readTraining(personal) });
  const data = query.data?.data;
  const save = useMutation({
    mutationFn: (values) => saveTraining(personal, values),
    onSuccess: () => {
      for (const key of [queryKey, ['coaches'], ['directory-detail'], ['student-detail']])
        client.invalidateQueries({ queryKey: key });
      message.success('Đã lưu hồ sơ');
    },
    onError: (e) => message.error(e.message),
  });
  return (
    <ClassQueryState query={query}>
      {data && (
        <Form
          className="scms-training-profile-form"
          layout="vertical"
          initialValues={data}
          disabled={!writable || save.isPending}
          onFinish={(values) => {
            for (const key of [
              'birthDate',
              'gender',
              'emergencyName',
              'emergencyPhone',
              'publicEmail',
              'publicPhone',
              'zalo',
            ]) {
              if (key in values && !values[key]) values[key] = null;
            }
            save.mutate(values);
          }}
        >
          {personal ? <MemberFields /> : <CoachFields data={data} name={user.fullName} />}
          {writable && (
            <Button type="primary" htmlType="submit" loading={save.isPending}>
              Lưu hồ sơ
            </Button>
          )}
        </Form>
      )}
    </ClassQueryState>
  );
}
