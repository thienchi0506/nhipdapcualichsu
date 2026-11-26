/**
 * ============================================================================
 * DẤU CHÂN LỊCH SỬ — NASA & SMITHSONIAN 3D INTERACTIVE OBSERVATORY ENGINE
 * File        : ui-system/nasa-3d-engine.js
 * Division    : Mục Chính 2 — Quản lý bởi Tổng Công Trình Sư LEAD-02
 * Agents      : A11–A20 (Gói công việc T0211–T0420)
 * Skills Used : 3d-orbit-inspect-demo, hover-particle-dissolve,
 *               3d-metal-material, interactive-topography
 * Scope       : 7 Trang Phi Sa Bàn (index, dang-nhap, trang-chinh,
 *               tang-thu-cac, thao-truong, quan-anh-hoi, video-phat).
 *               TUYỆT ĐỐI KHÔNG CHẠY TRÊN 6 TRANG SA BÀN!
 * ============================================================================
 */
(function (window, document) {
  'use strict';

  if (!window || !document) return;
  if (window.__DCLS_NASA_3D_ENGINE_BOOTED__) return;

  // Chốt chặn tuyệt đối: KHÔNG bao giờ chạy trên 6 trang Sa Bàn
  var rawPath = String((window.location && window.location.pathname) || '').toLowerCase();
  var pageAttr = String((document.documentElement && document.documentElement.getAttribute('data-dcls-page')) || '').toLowerCase();
  if (
    /sa-ban|sanh-game|tran-do-nhap-vai|game-bach-dang-938/.test(rawPath) ||
    /^(?:sa-ban|sa-ban-3d|sa-ban-nhu-nguyet|tran-do-nhap-vai|sanh-game|bd938)$/.test(pageAttr)
  ) {
    return;
  }

  window.__DCLS_NASA_3D_ENGINE_BOOTED__ = true;

  var reducedMotionQuery = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

  /* ==========================================================================
     1. CƠ SỞ DỮ LIỆU 6 MÔ HÌNH 3D TƯƠNG TÁC & ĐIỂM NÓNG GIẢI PHẪU (HOTSPOTS)
     ========================================================================== */
  var MODELS_CATALOG = {
    'drum': {
      id: 'drum',
      code: '3D-01',
      shortName: 'Trống Đồng Ngọc Lũ 3D',
      era: '700 TCN – 100 SCN · Văn Hóa Đông Sơn',
      title: 'Trống Đồng Ngọc Lũ & Bản Đồ Vũ Trụ Quan Đông Sơn',
      desc: 'Chạm hoặc rê chuột lên mặt trống 3D để phân rã lớp hợp kim đồng thau thành các hạt lượng tử ánh sáng, hoặc kéo xoay 360° để khảo sát mặt trời 14 tia và vành chim Lạc.',
      metrics: [
        { label: 'Đường kính mặt', val: '79.0 cm' },
        { label: 'Chiều cao tang', val: '63.0 cm' },
        { label: 'Hạt lượng tử 3D', val: '2,400 pts' }
      ],
      hotspots: [
        {
          id: 'hs-sun',
          label: '01 · Mặt Trời 14 Tia',
          yaw: 0.0,
          pitch: 0.88,
          pos: [0, 0.42, 0],
          title: 'Tinh Vân Mặt Trời 14 Tia Chính Tâm',
          desc: 'Ngôi sao nổi 14 cánh ở tâm mặt trống tượng trưng cho nguồn năng lượng mặt trời và lịch pháp nông nghiệp lúa nước Văn Lang – Âu Lạc.'
        },
        {
          id: 'hs-lac',
          label: '02 · Vành Chim Lạc',
          yaw: 0.72,
          pitch: 0.52,
          pos: [0.58, 0.42, 0.25],
          title: '16 Vành Đồng Tâm & Chim Lạc Bay Ngược Chiều Kim Đồng Hồ',
          desc: 'Bố cục chuyển động tuần hoàn ngược chiều kim đồng hồ mô phỏng quỹ đạo vận hành của mặt trời và bốn mùa.'
        },
        {
          id: 'hs-hull',
          label: '03 · Tang Trống Thuyền Chiến',
          yaw: -0.65,
          pitch: 0.12,
          pos: [-0.72, 0.12, 0.32],
          title: 'Tang Trống Phình & Đồ Hình Thuyền Chiến Đông Sơn',
          desc: 'Khắc họa đoàn thuyền chiến có lầu cung tiễn, chiến binh đội mũ lông chim và trống đồng đặt trên sàn thuyền.'
        },
        {
          id: 'hs-alloy',
          label: '04 · Hợp Kim Đồng PBR',
          yaw: 2.1,
          pitch: -0.25,
          pos: [0.45, -0.35, -0.55],
          title: 'Kỹ Thuật Đúc Khuôn Hai Mang & Hợp Kim Đồng – Thiếc – Chì',
          desc: 'Phản xạ kim loại PBR chuẩn xác tái hiện lớp patin đồng cổ hàng thiên niên kỷ kết hợp ánh kim vàng đồng.'
        }
      ]
    },
    'stakes': {
      id: 'stakes',
      code: '3D-02',
      shortName: 'Trận Địa Cọc Bạch Đằng 3D',
      era: 'Năm 938 · 981 · 1288 · Ngô Quyền – Trần Hưng Đạo',
      title: 'Mô Hình Thủy Động Lực Học & Bãi Cọc Ngầm Bạch Đằng Giang',
      desc: 'Khảo sát 3D hệ thống cọc gỗ lim/táu bịt sắt cắm xiên góc 65° kết hợp mặt sóng thủy triều thời gian thực. Chạm vào mũi cọc để xem phân tích cơ học phá hủy chiến thuyền.',
      metrics: [
        { label: 'Góc cắm nghiêng', val: '65.0° Bắc' },
        { label: 'Biên độ triều', val: '3.80 m' },
        { label: 'Đường kính cọc', val: '26–30 cm' }
      ],
      hotspots: [
        {
          id: 'hs-tip',
          label: '01 · Mũi Cọc Bịt Sắt',
          yaw: -0.35,
          pitch: 0.35,
          pos: [-0.45, 0.38, 0.35],
          title: 'Đầu Cọc Bịt Sắt Rèn Nhọn Hướng Ngược Dòng Nước',
          desc: 'Cọc gỗ lim được vát nhọn và bọc mũi sắt rèn cứng, cắm nghiêng đón hướng tàu địch lao xuôi theo con nước rút.'
        },
        {
          id: 'hs-tide',
          label: '02 · Mặt Sóng Triều Cường',
          yaw: 0.45,
          pitch: 0.62,
          pos: [0.35, 0.25, 0.48],
          title: 'Đỉnh Triều Cường Che Khuất Toàn Bộ Bãi Cọc Ngầm',
          desc: 'Khi triều dâng cao, mực nước vượt đỉnh cọc 1.2m giúp thuyền nhẹ quân ta lướt qua dễ dàng để nhử chiến thuyền lớn.'
        },
        {
          id: 'hs-grid',
          label: '03 · Ma Trận Cọc Zíc-Zắc',
          yaw: 1.15,
          pitch: 0.28,
          pos: [0.62, -0.1, -0.35],
          title: 'Mật Độ Phân Bố Zíc-Zắc Khóa Luồng Lạch Chính',
          desc: 'Các hàng cọc bố trí so le tạo thành bức tường cản thủy lực liên hoàn khiến tàu lớn mắc kẹt không thể xoay trở.'
        },
        {
          id: 'hs-bed',
          label: '04 · Nền Địa Chất Đáy Sông',
          yaw: -1.2,
          pitch: -0.22,
          pos: [-0.55, -0.45, -0.4],
          title: 'Tầng Trầm Tích Bùn Cát Cố Định Chân Cọc Sâu 2.0m',
          desc: 'Chân cọc đóng sâu qua lớp bùn mềm xuống tầng đất sét cứng, chịu được lực va đập hàng chục tấn của thuyền chiến.'
        }
      ]
    },
    'seal': {
      id: 'seal',
      code: '3D-03',
      shortName: 'Ấn Vàng Quốc Bảo 3D',
      era: '1823 · Quốc Bảo Chủ Quyền & Văn Hiến Đại Việt',
      title: 'Ấn Vàng Hoàng Đế Chi Bảo & Quỹ Đạo Thiên Văn Hoàng Kim',
      desc: 'Mô phỏng phản xạ kim loại dẫn điện thực (True Conductor Gold F0) của Quốc bảo Ấn vàng 10.7 kg. Chạm để kích hoạt hiệu ứng phân rã hạt vàng 24K quanh điểm tiếp xúc.',
      metrics: [
        { label: 'Trọng lượng vàng', val: '10.70 kg' },
        { label: 'Kích thước mặt ấn', val: '13.8×13.7 cm' },
        { label: 'Độ phản xạ F0', val: '1.00 / 0.71 / 0.29' }
      ],
      hotspots: [
        {
          id: 'hs-dragon',
          label: '01 · Quai Rồng Ngũ Trảo',
          yaw: 0.25,
          pitch: 0.45,
          pos: [0.0, 0.58, 0.15],
          title: 'Quai Ấn Hình Rồng Uốn Khúc Ngẩng Đầu Uy Nghiêm',
          desc: 'Đỉnh ấn đúc hình rồng 5 móng lưng uốn vòm, đuôi dựng đứng, hai chân trước chống vững chắc trên lưng đế ấn.'
        },
        {
          id: 'hs-base',
          label: '02 · Đế Ấn Hai Tầng',
          yaw: -0.55,
          pitch: 0.18,
          pos: [-0.52, -0.1, 0.52],
          title: 'Đế Ấn Vuông Hai Tầng Khắc Minh Văn Lịch Sử',
          desc: 'Lưng ấn khắc hai dòng chữ ghi rõ niên đại đúc ấn, trọng lượng vàng ròng và chức năng ban chiếu sắc trọng đại.'
        },
        {
          id: 'hs-face',
          label: '03 · Mặt Triện Hoàng Đế',
          yaw: 0.85,
          pitch: -0.55,
          pos: [0.35, -0.42, 0.35],
          title: 'Mặt Ấn Khắc Chữ Triện "Hoàng Đế Chi Bảo"',
          desc: 'Bốn chữ triện khắc nổi sắc sảo nằm trong khung viền vuông chuẩn mực, biểu trưng tối cao cho quyền lực quốc gia.'
        },
        {
          id: 'hs-orbit',
          label: '04 · Vành Hào Quang Di Sản',
          yaw: -1.4,
          pitch: 0.3,
          pos: [0.78, 0.2, -0.25],
          title: 'Quỹ Đạo Bảo Toàn & Hồi Hương Bảo Vật Quốc Gia',
          desc: 'Tái hiện hành trình trường tồn của bảo vật văn hiến dân tộc qua các thời kỳ lịch sử.'
        }
      ]
    },
    'topo': {
      id: 'topo',
      code: '3D-04',
      shortName: 'Địa Hình Nổi 3D & Sóng Địa Chấn',
      era: 'Atlas Địa Chiến Lược · Đường Đồng Mức 3D',
      title: 'Bản Đồ Địa Hình Nổi 3D & Sóng Chấn Động Lịch Sử (Interactive Topography)',
      desc: 'Bấm hoặc chạm vào bất kỳ điểm nào trên địa hình nổi 3D để phát sóng chấn động hạt lan tỏa qua các đường đồng mức núi sông Bạch Đằng – Như Nguyệt – Chi Lăng – Điện Biên.',
      metrics: [
        { label: 'Lưới địa hình 3D', val: '48×32 Cells' },
        { label: 'Đường đồng mức', val: '18 Isolines' },
        { label: 'Sóng địa chấn', val: 'Interactive' }
      ],
      hotspots: [
        {
          id: 'hs-bachdang',
          label: '01 · Cửa Sông Bạch Đằng',
          yaw: -0.35,
          pitch: 0.48,
          pos: [0.48, 0.18, 0.32],
          title: 'Tọa Độ Địa Hình Cửa Biển & Lòng Chảo Bạch Đằng (938 · 1288)',
          desc: 'Địa thế núi đá vôi Tràng Kênh kẹp hai bờ cùng hệ thống sông nhánh tạo phễu thủy triều tự nhiên độc nhất vô nhị.'
        },
        {
          id: 'hs-nhunguyet',
          label: '02 · Phòng Tuyến Như Nguyệt',
          yaw: 0.22,
          pitch: 0.52,
          pos: [-0.15, 0.28, 0.15],
          title: 'Phòng Tuyến Sông Cầu – Tam Điệp Tự Nhiên Bảo Vệ Thăng Long (1077)',
          desc: 'Lý Thường Kiệt đắp lũy đất dài hàng chục dặm dọc bờ nam sông Như Nguyệt, chặn đứng đại quân Tống.'
        },
        {
          id: 'hs-chilang',
          label: '03 · Ải Chi Lăng Hiểm Yếu',
          yaw: 0.65,
          pitch: 0.38,
          pos: [0.18, 0.52, -0.35],
          title: 'Thung Lũng Ải Chi Lăng – Quỷ Môn Quan Phía Bắc (1427)',
          desc: 'Hai dãy núi đá dựng đứng tạo hành lang hẹp dài 5km, nơi nghĩa quân Lam Sơn tiêu diệt viện binh Liễu Thăng.'
        },
        {
          id: 'hs-dienbien',
          label: '04 · Lòng Chảo Điện Biên',
          yaw: -0.75,
          pitch: 0.44,
          pos: [-0.62, 0.45, -0.28],
          title: 'Địa Hình Lòng Chảo Mường Thanh & Vòng Vây Cao Điểm (1954)',
          desc: 'Các dãy đồi Him Lam, Độc Lập, A1 bao quanh cánh đồng Mường Thanh làm nên chiến thắng Điện Biên Phủ lừng lẫy năm châu.'
        }
      ]
    },
    'archive': {
      id: 'archive',
      code: '3D-05',
      shortName: 'Tinh Cầu Tri Thức 3D',
      era: 'Khối 10 · 11 · 12 · Hệ Sinh Thái Sử Học Số',
      title: 'Tinh Cầu Tri Thức Sử Học & Quỹ Đạo Chương Trình GDPT 2018',
      desc: 'Mô hình 3D kết nối mạng lưới 3 vòng quỹ đạo tri thức Lịch sử Khối 10 (Văn minh thế giới & cổ trung đại), Khối 11 (Bảo vệ Tổ quốc) và Khối 12 (Thế giới hiện đại & Ngoại giao).',
      metrics: [
        { label: 'Vòng quỹ đạo', val: '3 Khối 10-11-12' },
        { label: 'Nút chuyên đề', val: '36 Nodes 3D' },
        { label: 'Tương tác chạm', val: 'Particle + Orbit' }
      ],
      hotspots: [
        {
          id: 'hs-g10',
          label: '01 · Vành Khối 10 (Văn Minh)',
          yaw: 0.0,
          pitch: 0.35,
          pos: [0.75, 0.0, 0.0],
          title: 'Quỹ Đạo Khối 10: Văn Minh Văn Lang – Âu Lạc, Đại Việt, Champa & Phù Nam',
          desc: 'Nền tảng văn minh bản địa, cách mạng công nghiệp và tiến trình hội nhập văn hóa Đông Nam Á.'
        },
        {
          id: 'hs-g11',
          label: '02 · Vành Khối 11 (Giữ Nước)',
          yaw: 0.85,
          pitch: 0.48,
          pos: [0.0, 0.65, 0.45],
          title: 'Quỹ Đạo Khối 11: Nghệ Thuật Quân Sự Chiến Tranh Bảo Vệ Tổ Quốc & Biển Đảo',
          desc: 'Hệ thống các cuộc kháng chiến chống ngoại xâm từ thế kỷ X đến thế kỷ XIX và chủ quyền Biển Đông.'
        },
        {
          id: 'hs-g12',
          label: '03 · Vành Khối 12 (Hiện Đại)',
          yaw: -0.85,
          pitch: 0.25,
          pos: [-0.55, 0.35, -0.55],
          title: 'Quỹ Đạo Khối 12: Trật Tự Thế Giới, ASEAN, Cách Mạng Tháng Tám & Đổi Mới',
          desc: 'Lịch sử Việt Nam từ 1945 đến nay, công cuộc Đổi mới 1986 và hoạt động đối ngoại đa phương hiện đại.'
        },
        {
          id: 'hs-core',
          label: '04 · Lõi Sử Quan AI',
          yaw: 0.2,
          pitch: 0.0,
          pos: [0.0, 0.0, 0.0],
          title: 'Lõi Kết Nối Dữ Liệu Sử Học Chính Thống & Tư Liệu Gốc',
          desc: 'Trung tâm đối chiếu chéo niên biểu, nhân vật, di tích và đề khảo thí chuẩn Bộ GD&ĐT.'
        }
      ]
    },
    'gyro': {
      id: 'gyro',
      code: '3D-06',
      shortName: 'Con Quay Chiến Lược 3D',
      era: 'NASA Telemetry · 5 Trụ Cột Năng Lực & Học Thuật',
      title: 'Con Quay Hồi Chuyển Chiến Lược & Quả Cầu Mạng Lưới Nghiên Cứu 3D',
      desc: 'Cấu trúc 3D đa trục phản hồi trực tiếp theo thao tác chạm và chuyển chế độ. Các vòng gimbal đại diện cho Nhận biết, Thông hiểu, Vận dụng, Tư duy Sử liệu và Đối kháng Chiến thuật.',
      metrics: [
        { label: 'Trục Gimbal 3D', val: '5 Axes' },
        { label: 'Tần số quét', val: '60 Hz WebGL' },
        { label: 'Độ nhạy chạm', val: 'Ray-Sphere 3D' }
      ],
      hotspots: [
        {
          id: 'hs-axis1',
          label: '01 · Vành Khảo Thí Chuẩn 2025',
          yaw: 0.3,
          pitch: 0.3,
          pos: [0.68, 0.22, 0.18],
          title: 'Trục Định Lượng Trắc Nghiệm ABCD & Chùm Đúng/Sai 4 Mệnh Đề',
          desc: 'Mô phỏng chính xác thang điểm lũy tiến 0.1 – 0.25 – 0.5 – 1.0 điểm của cấu trúc đề thi THPT từ năm 2025.'
        },
        {
          id: 'hs-axis2',
          label: '02 · Vành Phân Tích Radar',
          yaw: -0.6,
          pitch: 0.5,
          pos: [-0.48, 0.52, 0.28],
          title: 'Trục Đo Lường Năng Lực Cá Nhân Hóa & Sổ Tay Câu Sai',
          desc: 'Theo dõi độ chính xác theo từng chủ đề lịch sử để tự động đề xuất lộ trình ôn tập tối ưu.'
        },
        {
          id: 'hs-axis3',
          label: '03 · Mạng Lưới Học Thuật',
          yaw: 1.1,
          pitch: -0.2,
          pos: [0.32, -0.58, -0.32],
          title: 'Quả Cầu Kết Nối Thảo Luận Học Thuật Quần Anh Hội',
          desc: 'Mỗi nút sáng trên bề mặt tinh cầu biểu thị một chủ đề nghiên cứu, tranh biện và chia sẻ tư liệu lịch sử.'
        },
        {
          id: 'hs-axis4',
          label: '04 · Tâm Định Danh Bảo Mật',
          yaw: 0.0,
          pitch: 0.0,
          pos: [0.0, 0.0, 0.35],
          title: 'Lõi Xác Thực Danh Hiệu & Bảng Vàng Danh Tướng',
          desc: 'Đồng bộ hồ sơ học tập, huy hiệu thành tựu và chứng nhận xuất sắc trên toàn hệ thống.'
        }
      ]
    }
  };

  /* Cấu hình mặc định theo từng trang trong 7 trang mục tiêu */
  var PAGE_CONFIGS = {
    'index': {
      defaultModel: 'drum',
      tabs: ['drum', 'stakes', 'seal', 'topo'],
      kicker: 'NASA EYES × ĐẠI VIỆT HERITAGE OBSERVATORY · 3D INTERACTIVE PORTAL',
      heading: 'Đài Quan Sát <span>Di Sản Vũ Trụ 3D</span> — Chạm Để Khám Phá 4.000 Năm',
      subtitle: 'Chạm hoặc rê chuột trực tiếp lên mô hình 3D bên phải để phân rã hạt ánh sáng lượng tử, kéo xoay 360° hoặc bấm vào các điểm nóng để giải phẫu bảo vật quốc gia.'
    },
    'trang-chinh': {
      defaultModel: 'drum',
      tabs: ['drum', 'stakes', 'seal', 'topo'],
      kicker: 'SMITHSONIAN 3D & NASA MISSION CONTROL · NATIONAL HERITAGE DECK',
      heading: 'Buồng Quan Sát <span>Mô Hình 3D Tương Tác</span> & Địa Chiến Lược Đại Việt',
      subtitle: 'Khảo sát trực quan 4 mô hình 3D thời gian thực: Trống Đồng Ngọc Lũ, Bãi Cọc Bạch Đằng 938, Ấn Vàng Quốc Bảo và Bản Đồ Địa Hình Nổi phát sóng địa chấn khi chạm.'
    },
    'tang-thu-cac': {
      defaultModel: 'archive',
      tabs: ['archive', 'drum', 'topo', 'seal'],
      kicker: 'SMITHSONIAN DIGITAL ARCHIVE · 3D CURRICULUM SPECIMEN LAB',
      heading: 'Phòng Thí Nghiệm <span>Mô Hình Sử Học 3D</span> — Tàng Thư Các',
      subtitle: 'Tương tác trực tiếp với Tinh Cầu Tri Thức 3 Khối 10–11–12 và các cổ vật 3D gắn liền với từng chuyên đề sách giáo khoa Lịch sử.'
    },
    'thao-truong': {
      defaultModel: 'gyro',
      tabs: ['gyro', 'stakes', 'topo', 'drum'],
      kicker: 'NASA FLIGHT ASSESSMENT CENTER · 3D TACTICAL TELEMETRY HUB',
      heading: 'Trung Tâm Chỉ Huy <span>Sát Hạch Chiến Lược 3D</span> — Chuẩn Bộ GD&ĐT 2025',
      subtitle: 'Con quay hồi chuyển chiến lược 3D đồng bộ trực tiếp với 5 trụ cột khảo thí. Chạm để xoay mô hình 3D hoặc chuyển sang sa bàn địa hình nổi Bạch Đằng – Điện Biên.'
    },
    'quan-anh-hoi': {
      defaultModel: 'gyro',
      tabs: ['gyro', 'archive', 'drum', 'topo'],
      kicker: 'OPEN RESEARCH SYMPOSIUM · 3D SCHOLARLY CONSTELLATION NETWORK',
      heading: 'Mạng Lưới Học Thuật <span>Quần Anh Hội 3D</span> & Diễn Đàn Sử Học Mở',
      subtitle: 'Khám phá tinh cầu kết nối cộng đồng nghiên cứu lịch sử 3D. Chạm vào quả cầu để kích hoạt sóng hạt lượng tử và theo dõi các chuyên đề thảo luận sôi nổi.'
    },
    'dang-nhap': {
      defaultModel: 'seal',
      tabs: ['seal', 'gyro', 'drum'],
      kicker: 'AEROSPACE SECURITY CLEARANCE · 3D IDENTITY SEAL VERIFICATION',
      heading: 'Cổng Định Danh <span>Ấn Tín Quốc Bảo 3D</span> & Cấp Quyền Truy Cập',
      subtitle: 'Mô hình Ấn Vàng Hoàng Đế Chi Bảo 3D tương tác thời gian thực xác thực hồ sơ học tập, tiến độ khảo thí và danh hiệu cá nhân trên toàn hệ thống.'
    },
    'video-phat': {
      defaultModel: 'archive',
      tabs: ['archive', 'drum', 'stakes', 'topo'],
      kicker: 'NASA+ DOCUMENTARY THEATER · 3D CHRONICLE HOLOGRAM STAGE',
      heading: 'Đài Truyền Hình <span>Tư Liệu Lịch Sử 3D</span> & Phân Tích Phổ Thời Gian',
      subtitle: 'Kết hợp trình chiếu phim tư liệu lịch sử với mô hình 3D tương tác trực quan để đối chiếu địa hình, cổ vật và niên biểu ngay khi đang theo dõi.'
    }
  };

  function detectPageKey() {
    if (pageAttr && PAGE_CONFIGS[pageAttr]) return pageAttr;
    if (rawPath.indexOf('dang-nhap') !== -1) return 'dang-nhap';
    if (rawPath.indexOf('tang-thu-cac') !== -1) return 'tang-thu-cac';
    if (rawPath.indexOf('thao-truong') !== -1) return 'thao-truong';
    if (rawPath.indexOf('quan-anh-hoi') !== -1) return 'quan-anh-hoi';
    if (rawPath.indexOf('video-phat') !== -1) return 'video-phat';
    if (rawPath.indexOf('trang-chinh') !== -1) return 'trang-chinh';
    return 'index';
  }

  /* ==========================================================================
     2. SINH DỮ LIỆU HÌNH HỌC 3D & HẠT LƯỢNG TỬ (PROCEDURAL 3D GEOMETRY & PARTICLES)
     ========================================================================== */
  function createSeededRandom(seedInit) {
    var seed = seedInit >>> 0;
    return function () {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function generateModelGeometry(modelId) {
    var rand = createSeededRandom(modelId === 'drum' ? 1938 : modelId === 'stakes' ? 938 : modelId === 'seal' ? 1823 : 2025);
    var particles = [];
    var wireSegments = [];
    var i, j, a, b, r, y, x, z, theta, phi;

    if (modelId === 'drum') {
      // Mặt trống đồng + 14 tia mặt trời + 6 vòng đồng tâm + tang trống + chân trống
      var rings = [0.16, 0.30, 0.44, 0.58, 0.72, 0.84];
      for (r = 0; r < rings.length; r++) {
        var rad = rings[r];
        var segs = 36 + r * 8;
        for (i = 0; i < segs; i++) {
          var t1 = (i / segs) * Math.PI * 2;
          var t2 = ((i + 1) / segs) * Math.PI * 2;
          wireSegments.push({
            a: [Math.cos(t1) * rad, 0.38, Math.sin(t1) * rad],
            b: [Math.cos(t2) * rad, 0.38, Math.sin(t2) * rad],
            color: r % 2 === 0 ? '#FBBF24' : '#38BDF8',
            alpha: r === rings.length - 1 ? 0.92 : 0.62
          });
        }
      }
      // 14 tia mặt trời chính tâm
      for (i = 0; i < 14; i++) {
        theta = (i / 14) * Math.PI * 2;
        wireSegments.push({
          a: [0, 0.41, 0],
          b: [Math.cos(theta) * 0.28, 0.38, Math.sin(theta) * 0.28],
          color: '#FDE68A',
          alpha: 0.95
        });
      }
      // Tang trống phình, lưng trống trụ và chân trống loe
      var levelsY = [0.38, 0.20, -0.05, -0.32, -0.52];
      var levelsR = [0.84, 0.91, 0.76, 0.72, 0.86];
      for (j = 0; j < levelsY.length; j++) {
        var ly = levelsY[j], lr = levelsR[j];
        for (i = 0; i < 36; i++) {
          var a1 = (i / 36) * Math.PI * 2;
          var a2 = ((i + 1) / 36) * Math.PI * 2;
          wireSegments.push({
            a: [Math.cos(a1) * lr, ly, Math.sin(a1) * lr],
            b: [Math.cos(a2) * lr, ly, Math.sin(a2) * lr],
            color: j === 0 || j === levelsY.length - 1 ? '#F59E0B' : '#0EA5E9',
            alpha: 0.55
          });
          if (j < levelsY.length - 1 && i % 2 === 0) {
            wireSegments.push({
              a: [Math.cos(a1) * lr, ly, Math.sin(a1) * lr],
              b: [Math.cos(a1) * levelsR[j + 1], levelsY[j + 1], Math.sin(a1) * levelsR[j + 1]],
              color: '#38BDF8',
              alpha: 0.38
            });
          }
        }
      }
      // 1,650 hạt lượng tử phân bố trên mặt trống và thân trống
      for (i = 0; i < 1650; i++) {
        if (i < 750) {
          var pr = Math.sqrt(rand()) * 0.84;
          var pt = rand() * Math.PI * 2;
          x = Math.cos(pt) * pr;
          z = Math.sin(pt) * pr;
          y = 0.38 + (pr < 0.22 ? 0.03 * (1 - pr / 0.22) : 0);
          particles.push({
            home: [x, y, z],
            normal: [x * 0.3, 1.0, z * 0.3],
            seed: rand(),
            isGold: pr < 0.32 || Math.abs((pr * 14) % 1) < 0.35
          });
        } else {
          var band = rand();
          y = 0.38 - band * 0.90;
          var radiusAtY = y > 0.15 ? 0.88 : y > -0.25 ? 0.74 : 0.82;
          var ang = rand() * Math.PI * 2;
          x = Math.cos(ang) * radiusAtY;
          z = Math.sin(ang) * radiusAtY;
          particles.push({
            home: [x, y, z],
            normal: [Math.cos(ang), 0.15, Math.sin(ang)],
            seed: rand(),
            isGold: rand() > 0.38
          });
        }
      }
    } else if (modelId === 'stakes') {
      // Trận địa 14 cọc gỗ lim bịt sắt nghiêng 65° + lưới mặt nước sông Bạch Đằng
      var stakeCoords = [
        [-0.58, -0.35], [-0.22, -0.42], [0.18, -0.32], [0.55, -0.38],
        [-0.42, 0.02], [-0.05, -0.04], [0.35, 0.06], [0.68, -0.02],
        [-0.52, 0.38], [-0.14, 0.34], [0.24, 0.42], [0.58, 0.32]
      ];
      for (i = 0; i < stakeCoords.length; i++) {
        var sx = stakeCoords[i][0], sz = stakeCoords[i][1];
        var tiltX = 0.16, tiltZ = 0.14;
        var basePt = [sx - tiltX, -0.55, sz - tiltZ];
        var tipPt = [sx + tiltX, 0.46, sz + tiltZ];
        wireSegments.push({ a: basePt, b: tipPt, color: '#F59E0B', alpha: 0.88 });
        // Khối hộp thân cọc & chóp sắt
        var radS = 0.055;
        for (j = 0; j < 6; j++) {
          var sa1 = (j / 6) * Math.PI * 2;
          var sa2 = ((j + 1) / 6) * Math.PI * 2;
          var midPt1 = [sx + tiltX * 0.55 + Math.cos(sa1) * radS, 0.25, sz + tiltZ * 0.55 + Math.sin(sa1) * radS];
          var midPt2 = [sx + tiltX * 0.55 + Math.cos(sa2) * radS, 0.25, sz + tiltZ * 0.55 + Math.sin(sa2) * radS];
          wireSegments.push({ a: midPt1, b: tipPt, color: '#FDE68A', alpha: 0.92 });
          wireSegments.push({ a: midPt1, b: midPt2, color: '#E11D48', alpha: 0.78 });
        }
        // Hạt trên từng thân cọc
        for (j = 0; j < 85; j++) {
          var t = rand();
          var angS = rand() * Math.PI * 2;
          var rS = (1 - t * 0.65) * 0.06;
          var px = basePt[0] + (tipPt[0] - basePt[0]) * t + Math.cos(angS) * rS;
          var py = basePt[1] + (tipPt[1] - basePt[1]) * t;
          var pz = basePt[2] + (tipPt[2] - basePt[2]) * t + Math.sin(angS) * rS;
          particles.push({
            home: [px, py, pz],
            normal: [Math.cos(angS), 0.4, Math.sin(angS)],
            seed: rand(),
            isGold: t > 0.72
          });
        }
      }
      // Mặt sóng thủy triều (hạt nước xanh cyan)
      for (i = 0; i < 650; i++) {
        var wx = (rand() - 0.5) * 1.75;
        var wz = (rand() - 0.5) * 1.45;
        var wy = 0.08 + 0.07 * Math.sin(wx * 5.0) * Math.cos(wz * 4.5);
        particles.push({
          home: [wx, wy, wz],
          normal: [0, 1, 0],
          seed: rand(),
          isGold: false,
          isWave: true
        });
      }
    } else if (modelId === 'seal') {
      // Ấn vàng Hoàng Đế Chi Bảo: Đế ấn vuông 2 tầng + Quai rồng uốn vòm + Vòng hào quang
      var tiers = [
        { y0: -0.45, y1: -0.18, s: 0.62, color: '#F59E0B' },
        { y0: -0.18, y1: 0.04, s: 0.46, color: '#FBBF24' }
      ];
      for (j = 0; j < tiers.length; j++) {
        var tr = tiers[j], s = tr.s;
        var corners = [[-s, s], [s, s], [s, -s], [-s, -s]];
        for (i = 0; i < 4; i++) {
          var c1 = corners[i], c2 = corners[(i + 1) % 4];
          wireSegments.push({ a: [c1[0], tr.y0, c1[1]], b: [c2[0], tr.y0, c2[1]], color: tr.color, alpha: 0.85 });
          wireSegments.push({ a: [c1[0], tr.y1, c1[1]], b: [c2[0], tr.y1, c2[1]], color: '#FDE68A', alpha: 0.92 });
          wireSegments.push({ a: [c1[0], tr.y0, c1[1]], b: [c1[0], tr.y1, c1[1]], color: tr.color, alpha: 0.78 });
        }
      }
      // Quai rồng uốn vòm
      for (i = 0; i < 28; i++) {
        var u1 = i / 28, u2 = (i + 1) / 28;
        var arch1 = [0, 0.04 + Math.sin(u1 * Math.PI) * 0.56, (u1 - 0.5) * 0.76];
        var arch2 = [0, 0.04 + Math.sin(u2 * Math.PI) * 0.56, (u2 - 0.5) * 0.76];
        wireSegments.push({ a: arch1, b: arch2, color: '#FDE68A', alpha: 0.95 });
      }
      // Vòng quỹ đạo thiên văn quanh ấn
      for (i = 0; i < 48; i++) {
        var oa1 = (i / 48) * Math.PI * 2, oa2 = ((i + 1) / 48) * Math.PI * 2;
        wireSegments.push({
          a: [Math.cos(oa1) * 0.96, Math.sin(oa1) * 0.28, Math.sin(oa1) * 0.96],
          b: [Math.cos(oa2) * 0.96, Math.sin(oa2) * 0.28, Math.sin(oa2) * 0.96],
          color: '#38BDF8',
          alpha: 0.55
        });
      }
      for (i = 0; i < 1600; i++) {
        if (i < 1100) {
          var isTopTier = rand() > 0.62;
          var hs = isTopTier ? 0.46 : 0.62;
          var hy0 = isTopTier ? -0.18 : -0.45;
          var hy1 = isTopTier ? 0.04 : -0.18;
          x = (rand() * 2 - 1) * hs;
          z = (rand() * 2 - 1) * hs;
          y = hy0 + rand() * (hy1 - hy0);
          particles.push({
            home: [x, y, z],
            normal: [x, y + 0.3, z],
            seed: rand(),
            isGold: true
          });
        } else {
          var u = rand();
          var spreadX = (rand() - 0.5) * 0.16;
          z = (u - 0.5) * 0.78;
          y = 0.04 + Math.sin(u * Math.PI) * 0.56 + (rand() - 0.5) * 0.09;
          particles.push({
            home: [spreadX, y, z],
            normal: [spreadX * 3, 1, z],
            seed: rand(),
            isGold: true
          });
        }
      }
    } else if (modelId === 'topo') {
      // Bản đồ địa hình nổi 3D (Interactive Raised Topographic Relief & Isolines)
      var cols = 34, rows = 24;
      function terrainH(nx, nz) {
        var r1 = 0.52 * Math.exp(-((nx - 0.28) * (nx - 0.28) / 0.12 + (nz + 0.15) * (nz + 0.15) / 0.14));
        var r2 = 0.46 * Math.exp(-((nx + 0.38) * (nx + 0.38) / 0.14 + (nz - 0.22) * (nz - 0.22) / 0.12));
        var valley = -0.24 * Math.exp(-((nx - 0.05) * (nx - 0.05) / 0.08 + (nz - 0.02) * (nz - 0.02) / 0.25));
        var waves = 0.08 * Math.sin(nx * 7 + nz * 5) + 0.05 * Math.cos(nz * 9 - nx * 4);
        return r1 + r2 + valley + waves - 0.12;
      }
      for (var rIdx = 0; rIdx <= rows; rIdx++) {
        for (var cIdx = 0; cIdx <= cols; cIdx++) {
          var tx = (cIdx / cols) * 1.76 - 0.88;
          var tz = (rIdx / rows) * 1.32 - 0.66;
          var ty = terrainH(tx, tz);
          if (cIdx < cols && rIdx % 2 === 0) {
            var nx2 = ((cIdx + 1) / cols) * 1.76 - 0.88;
            var ny2 = terrainH(nx2, tz);
            wireSegments.push({
              a: [tx, ty, tz],
              b: [nx2, ny2, tz],
              color: ty > 0.18 ? '#FBBF24' : '#38BDF8',
              alpha: rIdx % 4 === 0 ? 0.82 : 0.42
            });
          }
          if (rIdx < rows && cIdx % 3 === 0) {
            var nz2 = ((rIdx + 1) / rows) * 1.32 - 0.66;
            var ny3 = terrainH(tx, nz2);
            wireSegments.push({
              a: [tx, ty, tz],
              b: [tx, ny3, nz2],
              color: '#0EA5E9',
              alpha: 0.32
            });
          }
          particles.push({
            home: [tx, ty, tz],
            normal: [0, 1, 0],
            seed: rand(),
            isGold: ty > 0.16,
            isTopo: true
          });
        }
      }
    } else {
      // Tinh cầu tri thức 3D ('archive') & Con quay chiến lược 5 trục ('gyro')
      var ringConfigs = modelId === 'archive'
        ? [
            { rad: 0.88, tiltX: 0.35, tiltZ: 0.15, color: '#38BDF8' },
            { rad: 0.72, tiltX: -0.55, tiltZ: 0.42, color: '#FBBF24' },
            { rad: 0.56, tiltX: 0.18, tiltZ: -0.75, color: '#E11D48' }
          ]
        : [
            { rad: 0.92, tiltX: 0.0, tiltZ: 0.25, color: '#38BDF8' },
            { rad: 0.78, tiltX: 0.62, tiltZ: -0.35, color: '#FBBF24' },
            { rad: 0.64, tiltX: -0.68, tiltZ: 0.48, color: '#10B981' },
            { rad: 0.48, tiltX: 1.15, tiltZ: 0.12, color: '#FDE68A' }
          ];

      for (r = 0; r < ringConfigs.length; r++) {
        var rc = ringConfigs[r];
        var cx = Math.cos(rc.tiltX), sx2 = Math.sin(rc.tiltX);
        var cz = Math.cos(rc.tiltZ), sz2 = Math.sin(rc.tiltZ);
        for (i = 0; i < 48; i++) {
          var g1 = (i / 48) * Math.PI * 2, g2 = ((i + 1) / 48) * Math.PI * 2;
          var p1 = rotateRingPt(Math.cos(g1) * rc.rad, 0, Math.sin(g1) * rc.rad, cx, sx2, cz, sz2);
          var p2 = rotateRingPt(Math.cos(g2) * rc.rad, 0, Math.sin(g2) * rc.rad, cx, sx2, cz, sz2);
          wireSegments.push({ a: p1, b: p2, color: rc.color, alpha: 0.78 });
        }
      }
      // Hạt bề mặt tinh cầu + lõi năng lượng
      for (i = 0; i < 1550; i++) {
        var uSphere = rand(), vSphere = rand();
        theta = uSphere * 2.0 * Math.PI;
        phi = Math.acos(2.0 * vSphere - 1.0);
        var radSph = i < 420 ? 0.34 : 0.78 + (i % 3) * 0.07;
        x = radSph * Math.sin(phi) * Math.cos(theta);
        y = radSph * Math.cos(phi);
        z = radSph * Math.sin(phi) * Math.sin(theta);
        particles.push({
          home: [x, y, z],
          normal: [x / radSph, y / radSph, z / radSph],
          seed: rand(),
          isGold: i < 420 || rand() > 0.52
        });
      }
    }

    return { particles: particles, wireSegments: wireSegments };
  }

  function rotateRingPt(x, y, z, cx, sx, cz, sz) {
    var y1 = y * cx - z * sx;
    var z1 = y * sx + z * cx;
    var x2 = x * cz - y1 * sz;
    var y2 = x * sz + y1 * cz;
    return [x2, y2, z1];
  }

  /* ==========================================================================
     3. KHỞI TẠO GIAO DIỆN THANH TELEMETRY & BUỒNG MÔ HÌNH 3D TƯƠNG TÁC
     ========================================================================== */
  function mountTelemetryRibbon() {
    if (document.querySelector('.dcls-nasa-telemetry-ribbon')) return;
    var ribbon = document.createElement('div');
    ribbon.className = 'dcls-nasa-telemetry-ribbon';
    ribbon.setAttribute('role', 'region');
    ribbon.setAttribute('aria-label', 'Thanh thông số Đài Quan Sát Lịch Sử 3D');

    var currentTheme = (window.getDclsTheme && window.getDclsTheme()) ||
      document.documentElement.getAttribute('data-theme') || 'truc-thu';
    var isLight = currentTheme !== 'dark';

    ribbon.innerHTML =
      '<div class="dcls-nasa-telemetry-ribbon__left">' +
        '<span class="dcls-nasa-telemetry-pill"><span class="dcls-nasa-telemetry-pill__dot"></span>NASA · SMITHSONIAN 3D ENGINE</span>' +
        '<span class="dcls-nasa-telemetry-stat">MISSION: <strong>ĐẠI VIỆT 4000 NĂM</strong></span>' +
        '<span class="dcls-nasa-telemetry-stat hide-mobile">RAYCASTER 3D: <strong>ACTIVE (60 FPS)</strong></span>' +
      '</div>' +
      '<div class="dcls-nasa-telemetry-ribbon__right">' +
        '<button type="button" class="dcls-nasa-telemetry-btn" id="dcls-nasa-focus-3d-btn" title="Cuộn tới Buồng Mô Hình 3D Tương Tác">' +
          '<span>🧊</span><span>Tương Tác Mô Hình 3D</span>' +
        '</button>' +
        '<button type="button" class="dcls-nasa-telemetry-btn" id="dcls-nasa-quick-theme-btn" title="Đổi giao diện Đài Quan Sát Sáng / Không Gian Vũ Trụ">' +
          '<span id="dcls-nasa-theme-icon">' + (isLight ? '☀️' : '🌌') + '</span>' +
          '<span id="dcls-nasa-theme-label">' + (isLight ? 'Chế độ: Đài Quan Sát Sáng' : 'Chế độ: Không Gian Vũ Trụ') + '</span>' +
        '</button>' +
      '</div>';

    if (document.body.firstChild) {
      document.body.insertBefore(ribbon, document.body.firstChild);
    } else {
      document.body.appendChild(ribbon);
    }

    var focus3dBtn = document.getElementById('dcls-nasa-focus-3d-btn');
    if (focus3dBtn) {
      focus3dBtn.addEventListener('click', function () {
        var deck = document.getElementById('dcls-nasa-3d-observatory');
        if (deck) {
          deck.scrollIntoView({ behavior: reducedMotionQuery.matches ? 'auto' : 'smooth', block: 'center' });
        }
      });
    }

    var quickThemeBtn = document.getElementById('dcls-nasa-quick-theme-btn');
    if (quickThemeBtn) {
      quickThemeBtn.addEventListener('click', function () {
        if (typeof window.toggleDclsTheme === 'function') {
          window.toggleDclsTheme();
        } else if (typeof window.setDclsTheme === 'function') {
          var cur = document.documentElement.getAttribute('data-theme');
          window.setDclsTheme(cur === 'dark' ? 'truc-thu' : 'dark');
        }
      });
    }

    window.addEventListener('dcls-theme-change', function (ev) {
      var th = (ev && ev.detail && ev.detail.theme) || document.documentElement.getAttribute('data-theme');
      var iconEl = document.getElementById('dcls-nasa-theme-icon');
      var lblEl = document.getElementById('dcls-nasa-theme-label');
      var lightNow = th !== 'dark';
      if (iconEl) iconEl.textContent = lightNow ? '☀️' : '🌌';
      if (lblEl) lblEl.textContent = lightNow ? 'Chế độ: Đài Quan Sát Sáng' : 'Chế độ: Không Gian Vũ Trụ';
    });
  }

  function findBestMountAnchor(pageKey) {
    if (pageKey === 'index') {
      var splashContent = document.querySelector('.splash__content');
      if (splashContent && splashContent.parentNode) {
        return { parent: splashContent.parentNode, before: splashContent.nextSibling };
      }
    }
    if (pageKey === 'trang-chinh') {
      var banner = document.getElementById('welcome-banner-3d') || document.querySelector('.welcome-banner');
      if (banner && banner.parentNode) {
        return { parent: banner.parentNode, before: banner.nextSibling };
      }
    }
    if (pageKey === 'thao-truong') {
      var catalogScreen = document.getElementById('screen-catalog');
      var switcher = catalogScreen && catalogScreen.querySelector('.lobby-mode-switcher');
      if (switcher && switcher.parentNode) {
        return { parent: switcher.parentNode, before: switcher };
      }
    }
    if (pageKey === 'quan-anh-hoi') {
      var qahHeader = document.getElementById('qah-header') || document.querySelector('header.site-header');
      if (qahHeader && qahHeader.parentNode) {
        return { parent: qahHeader.parentNode, before: qahHeader.nextSibling };
      }
    }
    if (pageKey === 'dang-nhap') {
      var authContainer = document.querySelector('.dcls-auth-shell, .container');
      if (authContainer && authContainer.parentNode) {
        return { parent: authContainer.parentNode, before: authContainer };
      }
    }
    var header = document.querySelector('header.header, header.site-header, nav.navbar');
    if (header && header.parentNode) {
      return { parent: header.parentNode, before: header.nextSibling };
    }
    var main = document.querySelector('main');
    if (main) {
      return { parent: main, before: main.firstChild };
    }
    return { parent: document.body, before: document.body.firstChild };
  }

  function mountInteractive3dStage() {
    if (document.getElementById('dcls-nasa-3d-observatory')) return;

    var pageKey = detectPageKey();
    var cfg = PAGE_CONFIGS[pageKey] || PAGE_CONFIGS['index'];
    var activeModelId = cfg.defaultModel;
    var activeModel = MODELS_CATALOG[activeModelId] || MODELS_CATALOG['drum'];

    var deck = document.createElement('section');
    deck.id = 'dcls-nasa-3d-observatory';
    deck.className = 'dcls-nasa-3d-deck';
    deck.setAttribute('aria-label', 'Buồng Quan Sát Mô Hình 3D Tương Tác Chuẩn NASA & Smithsonian');

    var tabsHtml = cfg.tabs.map(function (mId) {
      var m = MODELS_CATALOG[mId];
      if (!m) return '';
      var isSel = mId === activeModelId;
      return (
        '<button type="button" class="dcls-nasa-3d-tab' + (isSel ? ' is-active' : '') + '" ' +
        'role="tab" aria-selected="' + String(isSel) + '" data-nasa-model="' + m.id + '">' +
          '<span class="dcls-nasa-3d-tab__code">' + m.code + '</span>' +
          '<span>' + m.shortName + '</span>' +
        '</button>'
      );
    }).join('');

    deck.innerHTML =
      '<div class="dcls-nasa-3d-deck__grid">' +
        '<div class="dcls-nasa-3d-brief">' +
          '<div>' +
            '<div class="dcls-nasa-3d-kicker"><span>🛰️</span><span>' + cfg.kicker + '</span></div>' +
            '<h2 class="dcls-nasa-3d-title">' + cfg.heading + '</h2>' +
          '</div>' +
          '<p class="dcls-nasa-3d-subtitle" id="dcls-nasa-3d-desc">' + activeModel.desc + '</p>' +
          '<div class="dcls-nasa-3d-tabs" role="tablist" aria-label="Chọn mô hình 3D tương tác">' +
            tabsHtml +
          '</div>' +
          '<div class="dcls-nasa-3d-inspector" id="dcls-nasa-3d-inspector" aria-live="polite">' +
            '<div class="dcls-nasa-3d-inspector__head">' +
              '<span class="dcls-nasa-3d-inspector__tag" id="dcls-nasa-inspector-tag">TELEMETRY SPECIMEN · ' + activeModel.code + '</span>' +
              '<span class="dcls-nasa-3d-inspector__era" id="dcls-nasa-inspector-era">' + activeModel.era + '</span>' +
            '</div>' +
            '<h3 class="dcls-nasa-3d-inspector__title" id="dcls-nasa-inspector-title">' + activeModel.hotspots[0].title + '</h3>' +
            '<p class="dcls-nasa-3d-inspector__desc" id="dcls-nasa-inspector-body">' + activeModel.hotspots[0].desc + '</p>' +
            '<div class="dcls-nasa-3d-metrics" id="dcls-nasa-3d-metrics"></div>' +
          '</div>' +
        '</div>' +
        '<div class="dcls-nasa-3d-viewport" id="dcls-nasa-3d-viewport">' +
          '<canvas class="dcls-nasa-3d-canvas" id="dcls-nasa-3d-canvas" role="img" ' +
            'aria-label="Mô hình 3D tương tác: Chạm để phân rã hạt ánh sáng, kéo để xoay 360 độ"></canvas>' +
          '<div class="dcls-nasa-3d-hud-top">' +
            '<div class="dcls-nasa-3d-readout" id="dcls-nasa-3d-readout">' +
              '<span>AZ: +0.0°</span><span>EL: +20.0°</span><span>ZOOM: 1.00×</span><span>HẠT: READY</span>' +
            '</div>' +
            '<div class="dcls-nasa-3d-controls">' +
              '<button type="button" class="dcls-nasa-3d-mode-btn" id="dcls-nasa-btn-dissolve" aria-pressed="true" title="Bật/Tắt hiệu ứng chạm phân rã hạt ánh sáng lượng tử">' +
                '<span>✨</span><span>Phân Rã Hạt Khi Chạm</span>' +
              '</button>' +
              '<button type="button" class="dcls-nasa-3d-mode-btn" id="dcls-nasa-btn-pulse" title="Kích hoạt sóng chấn động 3D lan tỏa trên mô hình">' +
                '<span>🌊</span><span>Phát Sóng 3D</span>' +
              '</button>' +
              '<button type="button" class="dcls-nasa-3d-mode-btn" id="dcls-nasa-btn-reset" title="Đưa góc nhìn 3D về vị trí chuẩn">' +
                '<span>⟲</span><span>Đặt Lại Góc</span>' +
              '</button>' +
            '</div>' +
          '</div>' +
          '<div class="dcls-nasa-3d-hotspots">' +
            '<div class="dcls-nasa-3d-hotspot-list" id="dcls-nasa-3d-hotspot-list" role="group" aria-label="Điểm nóng giải phẫu 3D"></div>' +
            '<span class="dcls-nasa-3d-cue">CHẠM / RÊ CHUỘT: PHÂN RÃ HẠT · KÉO: XOAY 360°</span>' +
          '</div>' +
        '</div>' +
      '</div>';

    var anchor = findBestMountAnchor(pageKey);
    if (anchor.parent) {
      anchor.parent.insertBefore(deck, anchor.before || null);
    }

    init3dRendererLoop(deck, activeModelId);
  }

  /* ==========================================================================
     4. BỘ KẾT XUẤT 3D TƯƠNG TÁC (3D ORBIT + HOVER PARTICLE DISSOLVE + SEISMIC WAVE)
     ========================================================================== */
  function init3dRendererLoop(deck, initialModelId) {
    var canvas = deck.querySelector('#dcls-nasa-3d-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var geometryCache = {};
    function getGeometry(mId) {
      if (!geometryCache[mId]) {
        geometryCache[mId] = generateModelGeometry(mId);
      }
      return geometryCache[mId];
    }

    var state = {
      modelId: initialModelId,
      yaw: -0.38,
      pitch: 0.36,
      targetYaw: null,
      targetPitch: null,
      velYaw: 0,
      velPitch: 0,
      leanYaw: 0,
      leanPitch: 0,
      zoom: 1.0,
      targetZoom: 1.0,
      dragging: false,
      pointerDownX: 0,
      pointerDownY: 0,
      lastPointerX: 0,
      lastPointerY: 0,
      pointerNormX: 0,
      pointerNormY: 0,
      pointerActive: false,
      dissolveEnabled: true,
      dissolveAmount: 0,
      brush3D: [0, 0, 0],
      seismicWave: null,
      activeHotspotIdx: 0,
      width: 600,
      height: 380,
      dpr: Math.min(2, window.devicePixelRatio || 1),
      lastTime: performance.now(),
      isVisible: true
    };

    function renderModelMetadata(mId, hotspotIdx) {
      var model = MODELS_CATALOG[mId] || MODELS_CATALOG['drum'];
      var hs = model.hotspots[hotspotIdx] || model.hotspots[0];

      var descEl = deck.querySelector('#dcls-nasa-3d-desc');
      var tagEl = deck.querySelector('#dcls-nasa-inspector-tag');
      var eraEl = deck.querySelector('#dcls-nasa-inspector-era');
      var titleEl = deck.querySelector('#dcls-nasa-inspector-title');
      var bodyEl = deck.querySelector('#dcls-nasa-inspector-body');
      var metricsEl = deck.querySelector('#dcls-nasa-3d-metrics');
      var hsListEl = deck.querySelector('#dcls-nasa-3d-hotspot-list');

      if (descEl) descEl.textContent = model.desc;
      if (tagEl) tagEl.textContent = 'TELEMETRY SPECIMEN · ' + model.code + ' · ' + hs.label;
      if (eraEl) eraEl.textContent = model.era;
      if (titleEl) titleEl.textContent = hs.title;
      if (bodyEl) bodyEl.textContent = hs.desc;

      if (metricsEl) {
        metricsEl.innerHTML = model.metrics.map(function (mt) {
          return (
            '<div class="dcls-nasa-3d-metric">' +
              '<span class="dcls-nasa-3d-metric__label">' + mt.label + '</span>' +
              '<span class="dcls-nasa-3d-metric__val">' + mt.val + '</span>' +
            '</div>'
          );
        }).join('');
      }

      if (hsListEl) {
        hsListEl.innerHTML = model.hotspots.map(function (h, idx) {
          return (
            '<button type="button" class="dcls-nasa-3d-hotspot' + (idx === hotspotIdx ? ' is-active' : '') + '" ' +
            'data-hotspot-idx="' + idx + '">' +
              '<span>🎯</span><span>' + h.label + '</span>' +
            '</button>'
          );
        }).join('');

        var hsBtns = hsListEl.querySelectorAll('.dcls-nasa-3d-hotspot');
        for (var i = 0; i < hsBtns.length; i++) {
          hsBtns[i].addEventListener('click', function (ev) {
            var idx = parseInt(ev.currentTarget.getAttribute('data-hotspot-idx') || '0', 10);
            focusHotspot(idx);
          });
        }
      }
    }

    function focusHotspot(idx) {
      var model = MODELS_CATALOG[state.modelId] || MODELS_CATALOG['drum'];
      var hs = model.hotspots[idx];
      if (!hs) return;
      state.activeHotspotIdx = idx;
      state.targetYaw = hs.yaw;
      state.targetPitch = hs.pitch;
      state.brush3D = hs.pos.slice();
      state.seismicWave = {
        origin: hs.pos.slice(),
        start: performance.now()
      };
      renderModelMetadata(state.modelId, idx);
    }

    // Gắn sự kiện chuyển Tab Mô hình 3D
    var tabBtns = deck.querySelectorAll('.dcls-nasa-3d-tab');
    for (var t = 0; t < tabBtns.length; t++) {
      tabBtns[t].addEventListener('click', function (ev) {
        var btn = ev.currentTarget;
        var nextId = btn.getAttribute('data-nasa-model');
        if (!nextId || !MODELS_CATALOG[nextId]) return;
        state.modelId = nextId;
        state.activeHotspotIdx = 0;
        for (var k = 0; k < tabBtns.length; k++) {
          var isCur = tabBtns[k] === btn;
          tabBtns[k].classList.toggle('is-active', isCur);
          tabBtns[k].setAttribute('aria-selected', String(isCur));
        }
        state.seismicWave = { origin: [0, 0, 0], start: performance.now() };
        renderModelMetadata(nextId, 0);
      });
    }

    // Nút điều khiển chế độ Phân rã hạt / Phát sóng 3D / Đặt lại góc
    var btnDissolve = deck.querySelector('#dcls-nasa-btn-dissolve');
    if (btnDissolve) {
      btnDissolve.addEventListener('click', function () {
        state.dissolveEnabled = !state.dissolveEnabled;
        btnDissolve.setAttribute('aria-pressed', String(state.dissolveEnabled));
      });
    }

    var btnPulse = deck.querySelector('#dcls-nasa-btn-pulse');
    if (btnPulse) {
      btnPulse.addEventListener('click', function () {
        state.seismicWave = { origin: [0, 0, 0], start: performance.now() };
        state.dissolveAmount = Math.max(state.dissolveAmount, 0.85);
      });
    }

    var btnReset = deck.querySelector('#dcls-nasa-btn-reset');
    if (btnReset) {
      btnReset.addEventListener('click', function () {
        state.targetYaw = -0.38;
        state.targetPitch = 0.36;
        state.targetZoom = 1.0;
        state.velYaw = 0;
        state.velPitch = 0;
      });
    }

    // Đo kích thước khung nhìn Canvas
    function resizeCanvas() {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      state.width = rect.width;
      state.height = rect.height;
      state.dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(state.width * state.dpr);
      canvas.height = Math.round(state.height * state.dpr);
    }

    resizeCanvas();
    if (typeof window.ResizeObserver === 'function') {
      var ro = new window.ResizeObserver(resizeCanvas);
      ro.observe(canvas);
    } else {
      window.addEventListener('resize', resizeCanvas, { passive: true });
    }

    // Tương tác Chạm / Rê chuột / Kéo xoay 360° (3d-orbit-inspect-demo + hover-particle-dissolve)
    canvas.addEventListener('pointerdown', function (ev) {
      state.dragging = true;
      state.targetYaw = null;
      state.targetPitch = null;
      state.pointerDownX = ev.clientX;
      state.pointerDownY = ev.clientY;
      state.lastPointerX = ev.clientX;
      state.lastPointerY = ev.clientY;
      updatePointerRay(ev);
      try { canvas.setPointerCapture(ev.pointerId); } catch (_) {}
    });

    canvas.addEventListener('pointermove', function (ev) {
      updatePointerRay(ev);
      if (state.dragging) {
        var dx = ev.clientX - state.lastPointerX;
        var dy = ev.clientY - state.lastPointerY;
        state.lastPointerX = ev.clientX;
        state.lastPointerY = ev.clientY;
        state.yaw += dx * 0.0085;
        state.pitch = Math.max(-0.65, Math.min(1.25, state.pitch + dy * 0.0065));
        state.velYaw = dx * 0.18;
        state.velPitch = dy * 0.12;
      }
    });

    function releasePointer(ev) {
      if (state.dragging) {
        var moved = Math.hypot(ev.clientX - state.pointerDownX, ev.clientY - state.pointerDownY);
        if (moved < 6) {
          // Chạm nhẹ / Click vào mô hình -> Phát sóng địa chấn 3D ngay tại tọa độ chạm!
          state.seismicWave = {
            origin: state.brush3D.slice(),
            start: performance.now()
          };
        }
      }
      state.dragging = false;
      if (ev.type === 'pointerleave' || ev.type === 'pointercancel') {
        state.pointerActive = false;
      }
    }

    canvas.addEventListener('pointerup', releasePointer);
    canvas.addEventListener('pointerleave', releasePointer);
    canvas.addEventListener('pointercancel', releasePointer);

    canvas.addEventListener('wheel', function (ev) {
      ev.preventDefault();
      state.targetZoom = Math.max(0.70, Math.min(1.45, state.targetZoom * Math.exp(-ev.deltaY * 0.0012)));
    }, { passive: false });

    function updatePointerRay(ev) {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var nx = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      var ny = 1 - ((ev.clientY - rect.top) / rect.height) * 2;
      state.pointerNormX = Math.max(-1, Math.min(1, nx));
      state.pointerNormY = Math.max(-1, Math.min(1, ny));
      state.pointerActive = Math.hypot(nx, ny) < 0.92;

      // Ngược chiếu tọa độ chạm 2D sang không gian vật thể 3D (Ray-Sphere Intersection)
      var totalYaw = state.yaw + state.leanYaw;
      var totalPitch = state.pitch + state.leanPitch;
      var cy = Math.cos(-totalYaw), sy = Math.sin(-totalYaw);
      var cp = Math.cos(-totalPitch), sp = Math.sin(-totalPitch);
      var vx = nx * 0.95;
      var vy = ny * 0.75;
      var vz = Math.sqrt(Math.max(0.05, 1.0 - Math.min(0.95, vx * vx + vy * vy)));

      var y1 = vy * cp - vz * sp;
      var z1 = vy * sp + vz * cp;
      var x2 = vx * cy + z1 * sy;
      var z2 = -vx * sy + z1 * cy;
      state.brush3D[0] += (x2 - state.brush3D[0]) * 0.35;
      state.brush3D[1] += (y1 - state.brush3D[1]) * 0.35;
      state.brush3D[2] += (z2 - state.brush3D[2]) * 0.35;
    }

    renderModelMetadata(initialModelId, 0);

    var readoutEl = deck.querySelector('#dcls-nasa-3d-readout');
    var frameCounter = 0;

    function project3D(pt, cy, sy, cp, sp, scale, cx, cyCenter) {
      var x = pt[0], y = pt[1], z = pt[2];
      var x1 = x * cy - z * sy;
      var z1 = x * sy + z * cy;
      var y2 = y * cp - z1 * sp;
      var z2 = y * sp + z1 * cp;
      var fov = 2.65 / Math.max(0.8, 2.65 - z2 * 0.72);
      return [
        cx + x1 * scale * fov,
        cyCenter - y2 * scale * fov,
        z2,
        fov
      ];
    }

    function animateFrame(now) {
      var dt = Math.min(0.05, Math.max(0.001, (now - state.lastTime) / 1000));
      state.lastTime = now;

      if (!document.hidden && state.isVisible) {
        var isReduced = reducedMotionQuery.matches;

        // 1. Damped Camera Lean & Inertia Orbit (3d-orbit-inspect-demo)
        var targetLeanY = (!state.dragging && state.pointerActive && !isReduced) ? state.pointerNormX * 0.28 : 0;
        var targetLeanP = (!state.dragging && state.pointerActive && !isReduced) ? -state.pointerNormY * 0.09 : 0;
        var dampLean = 1 - Math.exp(-4.5 * dt);
        state.leanYaw += (targetLeanY - state.leanYaw) * dampLean;
        state.leanPitch += (targetLeanP - state.leanPitch) * dampLean;

        if (!state.dragging) {
          if (state.targetYaw !== null && state.targetPitch !== null) {
            var dSmooth = 1 - Math.exp(-6.0 * dt);
            state.yaw += (state.targetYaw - state.yaw) * dSmooth;
            state.pitch += (state.targetPitch - state.pitch) * dSmooth;
            if (Math.abs(state.targetYaw - state.yaw) < 0.005 && Math.abs(state.targetPitch - state.pitch) < 0.005) {
              state.targetYaw = null;
              state.targetPitch = null;
            }
          } else {
            var decay = Math.exp(-2.4 * dt);
            state.velYaw *= decay;
            state.velPitch *= decay;
            state.yaw += state.velYaw * dt + (isReduced ? 0 : 0.24 * dt);
            state.pitch = Math.max(-0.55, Math.min(1.15, state.pitch + state.velPitch * dt));
          }
        }

        state.zoom += (state.targetZoom - state.zoom) * (1 - Math.exp(-8.0 * dt));

        // 2. Hover / Touch Particle Dissolve Envelope (hover-particle-dissolve)
        var wantDissolve = (state.pointerActive && state.dissolveEnabled && !isReduced) ? 1.0 : 0.0;
        var dissolveRate = wantDissolve > state.dissolveAmount ? 7.5 : 3.5;
        state.dissolveAmount += (wantDissolve - state.dissolveAmount) * (1 - Math.exp(-dissolveRate * dt));
        if (state.dissolveAmount < 0.002) state.dissolveAmount = 0;

        // 3. Vẽ khung hình 3D lên Canvas
        ctx.save();
        ctx.scale(state.dpr, state.dpr);
        ctx.clearRect(0, 0, state.width, state.height);

        var cx = state.width * 0.5;
        var cyCenter = state.height * 0.5;
        var baseScale = Math.min(state.width, state.height) * 0.36 * state.zoom;

        var totalYaw = state.yaw + state.leanYaw;
        var totalPitch = state.pitch + state.leanPitch;
        var cy = Math.cos(totalYaw), sy = Math.sin(totalYaw);
        var cp = Math.cos(totalPitch), sp = Math.sin(totalPitch);

        var geom = getGeometry(state.modelId);
        var clockSec = now * 0.001;

        // Vẽ hệ khung dây 3D (Wireframe Mesh Segments)
        var wires = geom.wireSegments;
        ctx.lineCap = 'round';
        for (var w = 0; w < wires.length; w++) {
          var seg = wires[w];
          var pa = project3D(seg.a, cy, sy, cp, sp, baseScale, cx, cyCenter);
          var pb = project3D(seg.b, cy, sy, cp, sp, baseScale, cx, cyCenter);
          ctx.strokeStyle = seg.color;
          ctx.globalAlpha = seg.alpha * (0.45 + 0.55 * ((pa[2] + 1.2) * 0.42));
          ctx.lineWidth = pa[2] > 0.15 ? 1.35 : 0.85;
          ctx.beginPath();
          ctx.moveTo(pa[0], pa[1]);
          ctx.lineTo(pb[0], pb[1]);
          ctx.stroke();
        }

        // Tính toán sóng địa chấn 3D (Seismic Wavefront)
        var waveRadius = -1;
        var waveOrigin = null;
        if (state.seismicWave) {
          var waveElapsed = (now - state.seismicWave.start) / 1450;
          if (waveElapsed >= 1.0) {
            state.seismicWave = null;
          } else {
            waveRadius = waveElapsed * 1.85;
            waveOrigin = state.seismicWave.origin;
          }
        }

        // Vẽ đám mây hạt lượng tử 3D (Touch Particle Dissolve & Topographic Pulse)
        var pts = geom.particles;
        var freedCount = 0;
        var bx = state.brush3D[0], by = state.brush3D[1], bz = state.brush3D[2];

        for (var i = 0; i < pts.length; i++) {
          var p = pts[i];
          var hx = p.home[0], hy = p.home[1], hz = p.home[2];

          if (p.isWave && !isReduced) {
            hy = 0.08 + 0.075 * Math.sin(hx * 5.2 + clockSec * 2.4) * Math.cos(hz * 4.6 - clockSec * 1.8);
          }

          // Khoảng cách 3D tới điểm chạm con trỏ (Brush Erosion Field)
          var dx = hx - bx, dy = hy - by, dz = hz - bz;
          var distBrush = Math.sqrt(dx * dx + dy * dy + dz * dz);
          var localExposure = 0;

          if (state.dissolveAmount > 0.01 && distBrush < 0.62) {
            localExposure = (1.0 - distBrush / 0.62) * state.dissolveAmount;
            if (localExposure > 0.08) freedCount++;
          }

          // Cộng hưởng sóng địa chấn 3D khi người dùng chạm / click
          var waveImpulse = 0;
          if (waveOrigin && waveRadius >= 0) {
            var wdx = hx - waveOrigin[0], wdy = hy - waveOrigin[1], wdz = hz - waveOrigin[2];
            var wDist = Math.sqrt(wdx * wdx + wdy * wdy + wdz * wdz);
            var lag = waveRadius - wDist;
            if (Math.abs(lag) < 0.28) {
              waveImpulse = Math.exp(-(lag * lag) / 0.014) * 0.24;
              freedCount++;
            }
          }

          var totalDisplace = localExposure * (0.14 + p.seed * 0.34) + waveImpulse;
          var px = hx, py = hy, pz = hz;
          if (totalDisplace > 0.001) {
            var flowX = Math.sin(hy * 4.0 + clockSec * 2.2 + p.seed * 6.2) * 0.35;
            var flowY = Math.cos(hz * 4.0 + clockSec * 1.9 + p.seed * 5.1) * 0.35 + 0.22;
            var flowZ = Math.sin(hx * 4.0 - clockSec * 2.0 + p.seed * 4.4) * 0.35;
            px += (p.normal[0] * 0.65 + flowX) * totalDisplace;
            py += (p.normal[1] * 0.65 + flowY) * totalDisplace;
            pz += (p.normal[2] * 0.65 + flowZ) * totalDisplace;
          }

          var proj = project3D([px, py, pz], cy, sy, cp, sp, baseScale, cx, cyCenter);
          var depthAlpha = Math.max(0.18, Math.min(1.0, 0.56 + proj[2] * 0.45));
          var ptRadius = (1.15 + p.seed * 1.45 + (localExposure + waveImpulse) * 2.1) * proj[3];

          ctx.globalAlpha = depthAlpha;
          if (localExposure > 0.15 || waveImpulse > 0.04) {
            ctx.fillStyle = p.seed > 0.45 ? '#FDE68A' : '#7DD3FC';
          } else {
            ctx.fillStyle = p.isGold ? '#FBBF24' : '#38BDF8';
          }

          ctx.beginPath();
          ctx.arc(proj[0], proj[1], ptRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Vẽ tâm ngắm Reticle 3D tại điểm chạm và điểm nóng đang chọn
        var activeModel = MODELS_CATALOG[state.modelId] || MODELS_CATALOG['drum'];
        var activeHs = activeModel.hotspots[state.activeHotspotIdx] || activeModel.hotspots[0];
        if (activeHs) {
          var hsProj = project3D(activeHs.pos, cy, sy, cp, sp, baseScale, cx, cyCenter);
          var pulseR = 7 + Math.sin(clockSec * 4.5) * 2.5;
          ctx.globalAlpha = 0.95;
          ctx.strokeStyle = '#FDE68A';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(hsProj[0], hsProj[1], pulseR, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.arc(hsProj[0], hsProj[1], 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();

        // Cập nhật HUD Telemetry mỗi 6 frame
        frameCounter++;
        if (readoutEl && frameCounter % 6 === 0) {
          var azDeg = ((totalYaw * 180 / Math.PI) % 360).toFixed(1);
          var elDeg = (totalPitch * 180 / Math.PI).toFixed(1);
          readoutEl.innerHTML =
            '<span>AZ: ' + (azDeg >= 0 ? '+' : '') + azDeg + '°</span>' +
            '<span>EL: ' + (elDeg >= 0 ? '+' : '') + elDeg + '°</span>' +
            '<span>ZOOM: ' + state.zoom.toFixed(2) + '×</span>' +
            '<span>HẠT LƯỢNG TỬ: ' + (freedCount > 0 ? freedCount + ' ACTIVE' : pts.length + ' LOCKED') + '</span>';
        }
      }

      window.requestAnimationFrame(animateFrame);
    }

    if (typeof window.IntersectionObserver === 'function') {
      var io = new window.IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          state.isVisible = entries[i].isIntersecting;
        }
      }, { threshold: 0.05 });
      io.observe(deck);
    }

    window.requestAnimationFrame(animateFrame);
  }

  /* ==========================================================================
     5. KHỞI CHẠY ĐỒNG BỘ TRÊN 7 TRANG MỤC TIÊU
     ========================================================================== */
  function bootNasa3dObservatory() {
    try {
      mountTelemetryRibbon();
      mountInteractive3dStage();
    } catch (err) {
      if (typeof console !== 'undefined' && console.warn) {
        console.warn('[DCLS NASA 3D Engine]', err);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootNasa3dObservatory, { once: true });
  } else {
    bootNasa3dObservatory();
  }

  window.DclsNasa3DEngine = Object.freeze({
    version: '2.0.0',
    leadId: 'LEAD-02',
    agents: 'A11-A20',
    models: Object.keys(MODELS_CATALOG),
    mount: bootNasa3dObservatory
  });
})(typeof window !== 'undefined' ? window : null, typeof document !== 'undefined' ? document : null);
