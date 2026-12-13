import { useEffect, useState } from 'react';
import { Avatar, App, Button, Upload, Flex } from 'antd';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { avatar, uploadPortrait } from '@/services/training.service';
export function Portrait({ id, available, name }) {
  const [src, setSrc] = useState();
  const { data } = useQuery({
    queryKey: ['portrait', id],
    queryFn: () => avatar(id),
    enabled: available,
    retry: false,
  });
  useEffect(() => {
    if (!data) return;
    const reader = new FileReader();
    reader.onload = () => setSrc(reader.result);
    reader.readAsDataURL(data);
    return () => reader.abort();
  }, [data]);
  return (
    <Avatar className="scms-member-avatar" size={56} src={(available && src) || undefined}>
      {name?.trim().charAt(0)}
    </Avatar>
  );
}
export function PortraitEditor({ profile, name }) {
  const { message } = App.useApp();
  const client = useQueryClient();
  const upload = useMutation({
    mutationFn: uploadPortrait,
    onError: (e) => message.error(e.message),
    onSuccess: () => {
      for (const key of ['portrait', 'training', 'coaches', 'directory-detail'])
        client.invalidateQueries({ queryKey: [key] });
      message.success('Đã cập nhật ảnh');
    },
  });
  return (
    <Flex align="center" gap="middle">
      <Portrait available={profile.hasAvatar} name={name} />
      <Upload
        accept="image/png,image/jpeg"
        showUploadList={false}
        beforeUpload={(file) => {
          if (
            !['image/png', 'image/jpeg'].includes(file.type) ||
            file.size > profile.avatarMaxBytes
          )
            message.error(
              'Chọn ảnh PNG hoặc JPEG tối đa ' +
                Math.round(profile.avatarMaxBytes / 1048576) +
                ' MB',
            );
          else upload.mutate(file);
          return false;
        }}
      >
        <Button loading={upload.isPending}>Đổi ảnh đại diện</Button>
      </Upload>
    </Flex>
  );
}
