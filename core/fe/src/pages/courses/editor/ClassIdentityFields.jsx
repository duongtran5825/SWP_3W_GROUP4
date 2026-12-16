import { Col, Form, Input, InputNumber, Row, Select } from 'antd';
import { CLASS_STATUS_META } from '@/constants/classes';
import { EDITABLE_CLASS_STATUSES } from './classEditorValues';

const REQUIRED = [{ required: true, message: 'Vui lòng nhập thông tin' }];
const NAME_RULES = [{ required: true, whitespace: true, message: 'Vui lòng nhập tên lớp' }];
const CAPACITY_RULES = [
  { required: true, type: 'integer', min: 1, message: 'Nhập sức chứa hợp lệ' },
];
const PRICE_RULES = [{ required: true, type: 'integer', min: 0, message: 'Nhập học phí hợp lệ' }];
const STATUS_OPTIONS = EDITABLE_CLASS_STATUSES.map((value) => ({
  value,
  label: CLASS_STATUS_META[value].label,
}));
const FULL_WIDTH = { width: '100%' };

const option = ({ id, name, fullName }) => ({ value: id, label: name ?? fullName });
const roomAllowsSubject = (room, subjectId) =>
  room.roomType?.subjects?.some((subject) => subject.subjectId === subjectId);

function includeSavedOption(options, saved) {
  if (!saved || options.some(({ value }) => value === saved.id)) return options;
  return [...options, { ...option(saved), disabled: true }];
}

function ClassResourceFields({ item, subjects, rooms, coaches }) {
  const form = Form.useFormInstance();
  const subjectId = Form.useWatch('subjectId', form);
  const instructor = coaches.find((coach) => coach.id === item?.coachId);
  const subjectsForCoach = item
    ? subjects.filter((subject) => instructor?.subjectIds?.includes(subject.id))
    : subjects;
  const subjectOptions = includeSavedOption(
    subjectsForCoach.map((subject) => ({
      value: subject.id,
      label:
        item || !subject.sessionCount
          ? subject.name
          : `${subject.name} · ${subject.sessionCount} buổi`,
    })),
    item?.subject,
  );
  const roomsForSubject = rooms.filter((room) => roomAllowsSubject(room, subjectId));
  const roomOptions = includeSavedOption(roomsForSubject.map(option), item?.room);
  const coachOptions = item
    ? [option(item.coach ?? { id: item.coachId, fullName: String(item.coachId) })]
    : coaches.filter((coach) => coach.subjectIds?.includes(subjectId)).map(option);

  const onSubjectChange = (next) => {
    const { roomId, coachId } = form.getFieldsValue(['roomId', 'coachId']);
    if (!rooms.some((room) => room.id === roomId && roomAllowsSubject(room, next))) {
      form.setFieldValue('roomId', undefined);
    }
    if (
      !item &&
      !coaches.some((coach) => coach.id === coachId && coach.subjectIds?.includes(next))
    ) {
      form.setFieldValue('coachId', undefined);
    }
  };

  return (
    <>
      <Form.Item name="subjectId" label="Bộ môn" rules={REQUIRED}>
        <Select options={subjectOptions} onChange={onSubjectChange} placeholder="Chọn bộ môn" />
      </Form.Item>
      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item name="roomId" label="Phòng tập" rules={REQUIRED}>
            <Select options={roomOptions} disabled={!subjectId} placeholder="Chọn phòng tập" />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item name="coachId" label="Huấn luyện viên" rules={REQUIRED}>
            <Select
              options={coachOptions}
              disabled={Boolean(item) || !subjectId}
              placeholder="Chọn huấn luyện viên"
            />
          </Form.Item>
        </Col>
      </Row>
    </>
  );
}

/** Cấu hình lớp và các lựa chọn phù hợp với bộ môn. */
export function ClassIdentityFields({ item, subjects, rooms, coaches }) {
  return (
    <>
      <Form.Item name="name" label="Tên lớp" rules={NAME_RULES}>
        <Input />
      </Form.Item>
      <ClassResourceFields item={item} subjects={subjects} rooms={rooms} coaches={coaches} />
      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item name="capacity" label="Sức chứa" rules={CAPACITY_RULES}>
            <InputNumber min={1} precision={0} style={FULL_WIDTH} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item name="price" label="Học phí trọn khóa (VNĐ)" rules={PRICE_RULES}>
            <InputNumber min={0} precision={0} style={FULL_WIDTH} />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item name="status" label="Trạng thái đăng ký">
        <Select options={STATUS_OPTIONS} />
      </Form.Item>
      <Form.Item name="description" label="Mô tả">
        <Input.TextArea rows={3} />
      </Form.Item>
    </>
  );
}
