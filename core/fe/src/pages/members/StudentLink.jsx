import { useState } from 'react';
import { Button, Drawer, Descriptions, Divider, Alert } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { PERMISSIONS as P } from '@scms/shared';
import { usePermission } from '@/hooks/usePermission';
import { studentDetail } from '@/services/training.service';
import { ClassQueryState } from '@/pages/courses/ClassQueryState';
import { RESULT_LABELS } from '@/constants/courses';
function StudentRecord({ id }) {
  const query = useQuery({
    queryKey: ['student-detail', id],
    queryFn: () => studentDetail(id),
    gcTime: 0,
    retry: false,
  });
  const student = query.data?.data;
  const p = student?.trainingProfile;
  return (
    <ClassQueryState query={query}>
      {student && (
        <>
          {student.sharingEnabled && p ? (
            <Descriptions
              column={1}
              items={[
                ['Mục tiêu', p.goals],
                [
                  'Trình độ',
                  { BEGINNER: 'Mới bắt đầu', INTERMEDIATE: 'Trung cấp', ADVANCED: 'Nâng cao' }[
                    p.level
                  ],
                ],
                ['Chiều cao (cm)', p.heightCm],
                ['Cân nặng (kg)', p.weightKg],
                ['Lưu ý sức khỏe', p.healthNotes],
                [
                  'Liên hệ khẩn cấp',
                  [p.emergencyName, p.emergencyPhone].filter(Boolean).join(' · '),
                ],
              ].map(([label, value]) => ({ key: label, label, children: value || '—' }))}
            />
          ) : (
            <Alert title="Học viên chưa chia sẻ hồ sơ tập luyện." />
          )}
          <Divider>Lớp phụ trách</Divider>
          {student.classes.map((c) => (
            <p key={c.id}>
              {c.name} · Chuyên cần {c.attendance.percent}%
            </p>
          ))}
          {student.summaries.map((s) => (
            <p key={s.summary.classId}>
              {s.summary.gymClass.name} · {RESULT_LABELS[s.result]} · {s.comment}
            </p>
          ))}
        </>
      )}
    </ClassQueryState>
  );
}
export function StudentLink({ member }) {
  const [open, setOpen] = useState(false);
  const { can } = usePermission();
  if (!can(P.MEMBER_PROFILE_VIEW_ASSIGNED)) return member.fullName;
  return (
    <>
      <Button type="link" onClick={() => setOpen(true)}>
        {member.fullName}
      </Button>
      <Drawer open={open} title={member.fullName} onClose={() => setOpen(false)}>
        {open && <StudentRecord key={member.id} id={member.id} />}
      </Drawer>
    </>
  );
}
