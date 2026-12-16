import { TrainingProfile } from './TrainingProfile';
import { CourseResults } from './CourseResults';
import { PERMISSIONS } from '@scms/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Tabs, Alert, App, Button, Card, Col, Empty, Form, Row, Space } from 'antd';
import { useEffect } from 'react';
import { Link } from 'react-router';
import { PageHeader } from '@/components/common/PageHeader';
import { QUERY_KEYS, ROUTES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { usePermission } from '@/hooks/usePermission';
import { listClasses } from '@/services/class.service';
import { getOwnProfile, updateOwnProfile } from '@/services/member.service';
import { useAuthStore } from '@/stores/authStore';
import { SPACING } from '@/theme/theme';
import {
  getApiAvailabilityNotice,
  getApiOperationErrorMessage,
  shouldRetryApiQuery,
} from '@/utils/apiAvailability';
import { ProfileEnrolledCourses, ProfileForm, ProfileSummary } from './ProfileSections';
import { resolveProfileCourseSummary } from './profileSummary';
import './profile.css';

const MEMBER_CLASSES_QUERY = Object.freeze({ page: 1, pageSize: 50, scope: 'open' });

function useProfilePageState(form) {
  const { message } = App.useApp();
  const { user, permissions } = useAuth();
  const { can } = usePermission();
  const setProfile = useAuthStore((state) => state.setProfile);
  const client = useQueryClient();
  const showCourses = can(PERMISSIONS.CLASS_READ) && !can(PERMISSIONS.CLASS_READ_ALL);
  const queryKey = [...QUERY_KEYS.MEMBERS, 'me', user?.id];
  const profileQuery = useQuery({
    queryKey,
    queryFn: getOwnProfile,
    retry: shouldRetryApiQuery,
  });
  const classesQuery = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'profile-summary', user?.id],
    queryFn: () => listClasses(MEMBER_CLASSES_QUERY),
    enabled: showCourses,
    retry: shouldRetryApiQuery,
  });
  const profile = profileQuery.data?.data;
  const mutation = useMutation({
    mutationFn: updateOwnProfile,
    onSuccess: async ({ data, message: resultMessage }) => {
      setProfile({ user: data, permissions });
      client.setQueryData(queryKey, { success: true, data });
      await client.invalidateQueries({ queryKey: QUERY_KEYS.ME });
      void message.success(resultMessage || 'Đã cập nhật hồ sơ');
    },
    onError: (error) => {
      form.setFields(error.toFormFields());
      void message.error(getApiOperationErrorMessage(error, 'cập nhật hồ sơ'));
    },
  });
  useEffect(() => {
    if (profile) form.setFieldsValue(profile);
  }, [form, profile]);
  const courseSummary = resolveProfileCourseSummary(profile, classesQuery.data?.data);
  return { profileQuery, classesQuery, profile, mutation, showCourses, courseSummary };
}

/** Hồ sơ tài khoản hiện tại, cập nhật thông tin và số khóa học đã đăng ký (S1-45, S1-46). */
function AccountPage() {
  const [form] = Form.useForm();
  const { profileQuery, classesQuery, profile, mutation, showCourses, courseSummary } =
    useProfilePageState(form);

  const errorNotice = profileQuery.isError
    ? getApiAvailabilityNotice(profileQuery.error, 'Hồ sơ cá nhân')
    : null;

  return (
    <>
      <PageHeader
        title="Hồ sơ cá nhân"
        subtitle={
          showCourses
            ? 'Thông tin tài khoản và số khóa học bạn đã đăng ký'
            : 'Thông tin tài khoản cá nhân'
        }
        extra={
          <Link to={ROUTES.CHANGE_PASSWORD}>
            <Button>Đổi mật khẩu</Button>
          </Link>
        }
      />
      {errorNotice ? (
        <Alert
          type={errorNotice.type}
          showIcon
          title={errorNotice.message}
          description={errorNotice.description}
          action={
            errorNotice.retryable && <Button onClick={() => profileQuery.refetch()}>Thử lại</Button>
          }
        />
      ) : (
        <Row className="scms-profile-layout" gutter={[SPACING.LG, SPACING.LG]}>
          <Col xs={24} lg={8}>
            {profileQuery.isPending ? (
              <Card loading />
            ) : profile ? (
              <ProfileSummary
                profile={profile}
                courseSummary={courseSummary}
                showCourses={showCourses}
              />
            ) : (
              <Empty description="Không tìm thấy hồ sơ tài khoản." />
            )}
          </Col>
          <Col xs={24} lg={16}>
            {profile && (
              <Space orientation="vertical" size={SPACING.LG} className="scms-full-width">
                <ProfileForm form={form} profile={profile} mutation={mutation} />
                {showCourses && (
                  <ProfileEnrolledCourses
                    courseSummary={courseSummary}
                    loading={classesQuery.isPending}
                  />
                )}
              </Space>
            )}
          </Col>
        </Row>
      )}
    </>
  );
}

export default function ProfilePage() {
  const { can } = usePermission();
  const items = [
    { key: 'account', label: 'Tài khoản', children: <AccountPage /> },
    can(PERMISSIONS.COACH_PROFILE_UPDATE_OWN) && {
      key: 'professional',
      label: 'Hồ sơ huấn luyện viên',
      children: (
        <Card title="Hồ sơ huấn luyện viên" className="scms-profile-professional">
          <TrainingProfile />
        </Card>
      ),
    },
    can(PERMISSIONS.MEMBER_PROFILE_READ_OWN) && {
      key: 'training',
      label: 'Hồ sơ tập luyện',
      children: (
        <Card title="Hồ sơ tập luyện" className="scms-profile-training">
          <TrainingProfile personal />
        </Card>
      ),
    },
    can(PERMISSIONS.COURSE_SUMMARY_READ_OWN) && {
      key: 'results',
      label: 'Khóa học đã hoàn thành',
      children: <CourseResults />,
    },
  ].filter(Boolean);
  return (
    <div className="scms-profile-page">
      {items.length === 1 ? (
        <AccountPage />
      ) : (
        <Tabs className="scms-profile-page__tabs" items={items} />
      )}
    </div>
  );
}
