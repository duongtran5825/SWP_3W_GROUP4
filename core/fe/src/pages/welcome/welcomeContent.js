/**
 * Nội dung tĩnh của trang Welcome. Chỉ mô tả các chức năng đã có trong hệ thống
 * (lớp đang mở, đăng ký lớp, lịch học, điểm danh, thông báo, hóa đơn) — không đưa số liệu vận hành.
 */
import {
  BellOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  CreditCardOutlined,
  MailOutlined,
  ScheduleOutlined,
  SearchOutlined,
  UserAddOutlined,
} from '@ant-design/icons';

export const WELCOME_ANCHORS = Object.freeze({
  BENEFITS: 'loi-ich',
  CLASSES: 'lop-hoc',
  STEPS: 'bat-dau',
});

export const NAV_LINKS = [
  { id: WELCOME_ANCHORS.BENEFITS, label: 'Lợi ích' },
  { id: WELCOME_ANCHORS.CLASSES, label: 'Lớp học' },
  { id: WELCOME_ANCHORS.STEPS, label: 'Cách bắt đầu' },
];

export const HERO_POINTS = [
  'Xem lớp đang mở cùng huấn luyện viên phụ trách',
  'Theo dõi lịch tập cá nhân theo ngày, theo tuần',
  'Nhận thông báo khi lịch học có thay đổi',
];

export const BENEFITS = [
  {
    icon: SearchOutlined,
    title: 'Tìm lớp phù hợp',
    description:
      'Xem danh sách lớp đang mở với thời gian học, phòng tập và huấn luyện viên phụ trách.',
  },
  {
    icon: ScheduleOutlined,
    title: 'Lịch tập rõ ràng',
    description: 'Mọi buổi học bạn đã đăng ký được gom vào một lịch cá nhân dễ theo dõi.',
  },
  {
    icon: CheckCircleOutlined,
    title: 'Theo dõi điểm danh',
    description: 'Xem lại lịch sử điểm danh để biết mình đã tham gia những buổi nào.',
  },
  {
    icon: BellOutlined,
    title: 'Luôn được cập nhật',
    description: 'Nhận thông báo về lịch học và các thay đổi từ trung tâm ngay trong tài khoản.',
  },
];

export const CLASS_HIGHLIGHTS = [
  {
    icon: CalendarOutlined,
    text: 'Thông tin lớp gồm lịch học, phòng tập và huấn luyện viên phụ trách.',
  },
  {
    icon: UserAddOutlined,
    text: 'Đăng ký lớp trực tuyến; khi lớp đã đủ chỗ, bạn có thể vào danh sách chờ.',
  },
  {
    icon: CreditCardOutlined,
    text: 'Chỗ của bạn được giữ trong lúc chờ thanh toán, hóa đơn xem lại được trong tài khoản.',
  },
];

export const START_STEPS = [
  {
    icon: UserAddOutlined,
    title: 'Tạo tài khoản',
    description: 'Đăng ký bằng thông tin cá nhân của bạn chỉ trong vài bước.',
  },
  {
    icon: MailOutlined,
    title: 'Xác minh email',
    description: 'Mở liên kết trong email được gửi tới bạn để kích hoạt tài khoản.',
  },
  {
    icon: SearchOutlined,
    title: 'Chọn lớp học',
    description: 'Xem các lớp đang mở và đăng ký lớp phù hợp với lịch của bạn.',
  },
  {
    icon: CalendarOutlined,
    title: 'Bắt đầu tập luyện',
    description: 'Theo dõi lịch tập, điểm danh và thông báo trong tài khoản của bạn.',
  },
];
