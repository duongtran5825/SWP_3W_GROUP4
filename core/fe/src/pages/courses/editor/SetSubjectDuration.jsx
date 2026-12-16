import { useState } from 'react';
import { Button } from 'antd';
import { PERMISSIONS } from '@scms/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { usePermission } from '@/hooks/usePermission';
import { CATALOG_QUERY_KEYS, CATALOG_RESOURCES, saveCatalogItem } from '@/services/catalog.service';
import { ResourceCatalogForm } from '../ResourceCatalogForm';

/** Mở lại form bộ môn tại chỗ để giữ dữ liệu lớp đang nhập. */
export function SetSubjectDuration({ subject }) {
  const { can } = usePermission();
  const [editing, setEditing] = useState(false);
  const client = useQueryClient();
  const resource = CATALOG_RESOURCES.SUBJECTS;
  const mutation = useMutation({
    mutationFn: ({ id, values }) => saveCatalogItem(resource, id, values),
    onSuccess: () => {
      setEditing(false);
      return client.invalidateQueries({ queryKey: CATALOG_QUERY_KEYS.resource(resource) });
    },
  });
  if (!can(PERMISSIONS.SUBJECT_UPDATE)) return 'Liên hệ quản lý để đặt số buổi cho bộ môn này.';
  return (
    <>
      <Button
        type="primary"
        size="small"
        onClick={() => {
          mutation.reset();
          setEditing(true);
        }}
      >
        Cấu hình bộ môn
      </Button>
      {editing && (
        <ResourceCatalogForm
          item={subject}
          singular="bộ môn"
          isRoom={false}
          mutation={mutation}
          onClose={() => setEditing(false)}
        />
      )}
    </>
  );
}
