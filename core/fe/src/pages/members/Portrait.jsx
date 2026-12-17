import { useEffect, useState } from 'react';
import { Avatar, App, Button, Upload, Flex, Modal, Typography } from 'antd';
import { CameraOutlined, PictureOutlined } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { coachPhoto, uploadCoachPhoto } from '@/services/training.service';
import { usePermission } from '@/hooks/usePermission';
import { PERMISSIONS as P } from '@scms/shared';
import { useAuth } from '@/hooks/useAuth';
import { catalogPhoto } from '../courses/catalogPhoto';
import './coach-banner.css';

export function usePhoto(kind, id, available, preview) {
  const { user } = useAuth();
  const { data } = useQuery({
    queryKey: ['coach-photo', id ?? user.id, kind, id ? 'directory' : 'own'],
    queryFn: () => coachPhoto(id, kind),
    enabled: Boolean(available),
    retry: false,
  });
  const blob = preview ?? (available && data);
  const [url, setUrl] = useState();
  useEffect(() => {
    if (!blob) return;
    const reader = new FileReader();
    reader.onload = () => setUrl(reader.result);
    reader.readAsDataURL(blob);
    return () => reader.abort();
  }, [blob]);
  return blob ? url : undefined;
}

export function CoachAvatar({ coach }) {
  const { can } = usePermission();
  const avatar = usePhoto('avatar', coach.id, coach.avatarAvailable && can(P.COACH_PROFILE_READ));
  return (
    <Avatar size={26} src={avatar}>
      {coach.fullName.trim().split(/\s+/).at(-1)[0]}
    </Avatar>
  );
}

export function CoachBanner({ id, name, profile, subjects, preview }) {
  const cover = usePhoto('cover', id, profile.coverAvailable ?? profile.hasCover, preview?.cover);
  const avatar = usePhoto(
    'avatar',
    id,
    profile.avatarAvailable ?? profile.hasAvatar,
    preview?.avatar,
  );
  const parts = name.trim().split(/\s+/);
  const initials = parts
    .filter((_, index) => index === 0 || index === parts.length - 1)
    .map((part) => part[0])
    .join('')
    .toLocaleUpperCase('vi-VN');
  return (
    <div className="scms-coach-banner">
      <img
        className="scms-coach-background"
        src={cover || catalogPhoto(subjects[0] ?? {}, false)}
        alt=""
      />
      <div className="scms-coach-specialties">
        {subjects.map(({ name }) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <div className="scms-coach-identity">
        <Avatar size={72} src={avatar} alt={name}>
          {initials}
        </Avatar>
        <h3>{name}</h3>
      </div>
    </div>
  );
}

function PhotoPicker({ kind, profile, onSelect }) {
  const { message } = App.useApp();
  const cover = kind === 'cover';
  const exists = cover ? profile.hasCover : profile.hasAvatar;
  return (
    <Upload
      accept="image/png,image/jpeg,image/webp"
      showUploadList={false}
      beforeUpload={(file) => {
        if (
          !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
          !file.size ||
          file.size > profile.avatarMaxBytes
        )
          message.error('Chọn ảnh JPG, PNG hoặc WebP tối đa 2 MB');
        else onSelect({ kind, file });
        return false;
      }}
    >
      <Button icon={cover ? <PictureOutlined /> : <CameraOutlined />}>
        {exists ? 'Đổi' : 'Thêm'} {cover ? 'ảnh bìa' : 'ảnh đại diện'}
      </Button>
    </Upload>
  );
}

export function PortraitEditor({ profile, name }) {
  const { user } = useAuth();
  const { message } = App.useApp();
  const client = useQueryClient();
  const [draft, setDraft] = useState(null);
  const upload = useMutation({
    mutationFn: uploadCoachPhoto,
    onError: (e) => message.error(e.message),
    onSuccess: async (_, { kind }) => {
      await Promise.all(
        [
          ['coach-photo', user.id, kind],
          ['training', user.id],
          ['coaches'],
          ['directory-detail', user.id],
        ].map((queryKey) => client.invalidateQueries({ queryKey })),
      );
      setDraft(null);
      message.success('Đã cập nhật ảnh');
    },
  });
  const props = { name, profile, subjects: profile.primarySubject ? [profile.primarySubject] : [] };
  return (
    <div className="scms-coach-editor">
      <CoachBanner {...props} />
      <Flex vertical gap="middle">
        <strong>Ảnh hồ sơ công khai</strong>
        <Flex wrap gap="small">
          <PhotoPicker kind="cover" profile={profile} onSelect={setDraft} />
          <PhotoPicker kind="avatar" profile={profile} onSelect={setDraft} />
        </Flex>
        <Typography.Text type="secondary">
          Chọn ảnh bìa ngang và ảnh đại diện vuông. Hỗ trợ JPG, PNG và WebP tối đa 2 MB mỗi ảnh.
        </Typography.Text>
      </Flex>
      {draft && (
        <Modal
          open
          title={draft.kind === 'cover' ? 'Xem trước ảnh bìa' : 'Xem trước ảnh đại diện'}
          okText="Lưu ảnh"
          cancelText="Hủy"
          confirmLoading={upload.isPending}
          onCancel={() => {
            if (!upload.isPending) setDraft(null);
          }}
          onOk={() => upload.mutate(draft)}
        >
          <CoachBanner {...props} preview={{ [draft.kind]: draft.file }} />
        </Modal>
      )}
    </div>
  );
}
