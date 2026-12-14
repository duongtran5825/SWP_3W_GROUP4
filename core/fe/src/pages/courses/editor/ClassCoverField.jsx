import { PictureOutlined, UndoOutlined, UploadOutlined } from '@ant-design/icons';
import { App, Button, Flex, Form, Typography, Upload } from 'antd';
import { ClassCover } from '../ClassCover';
import './classCover.css';

const types = ['image/jpeg', 'image/png', 'image/webp'];

async function readCover(file) {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1280 / bitmap.width, 960 / bitmap.height);
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.89, 0.75, 0.55]) {
      const data = canvas.toDataURL('image/jpeg', quality);
      if (data.length <= 900000) return data;
    }
    throw new Error('Ảnh quá lớn');
  } finally {
    bitmap.close();
  }
}

export function ClassCoverField({ item, subjects, value, onChange, setProcessing }) {
  const { message } = App.useApp();
  const subjectId = Form.useWatch('subjectId');
  const subject = subjects.find(({ id }) => id === subjectId);
  const custom = value === undefined ? item?.image?.path : value;
  const choose = async (file) => {
    if (!types.includes(file.type) || file.size > 5 * 1024 * 1024) {
      message.error('Chọn ảnh JPG, PNG hoặc WebP tối đa 5 MB.');
      return Upload.LIST_IGNORE;
    }
    setProcessing(true);
    try {
      onChange(await readCover(file));
    } catch {
      message.error('Không thể xử lý ảnh. Vui lòng chọn ảnh khác.');
    } finally {
      setProcessing(false);
    }
    return Upload.LIST_IGNORE;
  };
  return (
    <div className="scms-cover-editor">
      {custom || subject || item?.subject ? (
        <ClassCover item={item} subject={subject} value={value} />
      ) : (
        <div className="scms-cover-placeholder">
          <PictureOutlined />
          Chọn bộ môn để xem ảnh mặc định
        </div>
      )}
      <Flex wrap gap="small">
        <Upload accept={types.join(',')} showUploadList={false} beforeUpload={choose}>
          <Button icon={<UploadOutlined />}>{custom ? 'Thay ảnh' : 'Tải ảnh lên'}</Button>
        </Upload>
        {custom && (
          <Button icon={<UndoOutlined />} onClick={() => onChange(null)}>
            Dùng ảnh bộ môn
          </Button>
        )}
      </Flex>
      <Typography.Text type="secondary">
        JPG, PNG hoặc WebP tối đa 5 MB. Nên chọn ảnh ngang.
      </Typography.Text>
    </div>
  );
}
