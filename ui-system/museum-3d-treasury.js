/**
 * ============================================================================
 * VIỆN BẢO TÀNG DI SẢN SỐ 3D TOÀN CẦU — 56 BẢO VẬT VIỆT NAM & THẾ GIỚI
 * File: ui-system/museum-3d-treasury.js
 * ============================================================================
 * - 30 Bảo Vật Quốc Gia & Di Sản Lịch Sử Việt Nam (Văn Lang - Âu Lạc - Chămpa - Đại Việt - Hồ Chí Minh)
 * - 26 Bảo Vật Văn Minh Thế Giới (Ai Cập - Lưỡng Hà - Ấn Độ - Trung Hoa - Hy Lạp - La Mã - Phục Hưng - Cách Mạng CN)
 * - Dual 3D Engine: Three.js PBR 3D Interactive Sculpture + Tia X-Ray Khảo Cổ & Bản Quét 3D Bảo Tàng Thực Tế (Sketchfab/GLB)
 * - Thuyết minh giọng đọc AI + Auto-Tour Tham Quan Tự Động + So Sánh Giao Thoa Đông-Tây + Quiz Giám Định + Xuất Word/PDF
 * ============================================================================
 */
(function (global) {
  'use strict';

  if (!global || !global.document) return;
  if (global.DclsMuseum3DTreasury) return;

  var doc = global.document;
  var PASSPORT_STORAGE_KEY = 'dcls_museum_passport_v1';

  /* ------------------------------------------------------------------------
     1. CƠ SỞ DỮ LIỆU 56 BẢO VẬT 3D VIỆT NAM (30) & THẾ GIỚI (26)
     ------------------------------------------------------------------------ */
  var TREASURES_56 = [
    // ================= I. 30 BẢO VẬT QUỐC GIA & DI SẢN VIỆT NAM =================
    {
      id: 'vn-01', num: 1, origin: 'vietnam', eraGroup: 'dong-son',
      title: 'Trống Đồng Ngọc Lũ I',
      period: 'Thế kỷ III – II TCN (~2.500 năm)',
      civilization: 'Văn minh Văn Lang – Đông Sơn',
      material: 'Đồng thau đúc khuôn ba mang',
      dimensions: 'Đường kính mặt 79cm · Cao 63cm · Nặng 86kg',
      location: 'Bảo tàng Lịch sử Quốc gia (Hà Nội)',
      archetype: 'drum', glbSrc: 'trong_ong_ong_son_-_viet_nam.glb', sketchfabUid: '21e418a517a74b49a17ebbad94ba26c0',
      hotspots: [
        { title: '01 · Mặt Trời 14 Tia Trung Tâm', desc: 'Tượng trưng cho thần Mặt Trời tối cao và lịch pháp nông nghiệp lúa nước của cư dân Lạc Việt.' },
        { title: '02 · Vành Chim Lạc & Hươu Sao', desc: '18 chim Lạc sải cánh bay ngược chiều kim đồng hồ cùng đàn hươu sao biểu trưng cho vật tổ và khát vọng tự do.' },
        { title: '03 · Tang Trống Thuyền Chiến', desc: 'Chạm khắc đoàn thuyền rồng chiến binh cầm giáo, rìu xéo và trống đồng chỉ huy thủy chiến.' }
      ],
      narration: 'Trống đồng Ngọc Lũ I được phát hiện năm 1893 tại Hà Nam, là đỉnh cao hoàn mỹ nhất của kỹ thuật luyện kim đồng thau Văn hóa Đông Sơn và là Bảo vật Quốc gia số 01 của Việt Nam. Toàn bộ mặt và tang trống là một cuốn bách khoa toàn thư bằng hình ảnh về đời sống cư dân Văn Lang thời các Vua Hùng: từ lễ hội giã gạo chày đôi, múa lông công, đánh trống chiêng bên nhà sàn mái cong đến đoàn thuyền chiến vượt sóng bảo vệ bờ cõi.',
      quiz: {
        q: 'Hoa văn chim Lạc trên mặt Trống đồng Ngọc Lũ I bay theo chiều nào quanh ngôi sao 14 cánh?',
        opts: ['Ngược chiều kim đồng hồ (chiều quay Trái Đất quanh Mặt Trời)', 'Cùng chiều kim đồng hồ', 'Bay hướng thẳng từ dưới lên trên', 'Bay tỏa tròn từ tâm ra mép trống'],
        ans: 0
      }
    },
    {
      id: 'vn-02', num: 2, origin: 'vietnam', eraGroup: 'dong-son',
      title: 'Trống Đồng Hoàng Hạ',
      period: 'Thế kỷ III – II TCN',
      civilization: 'Văn hóa Đông Sơn (Hòa Bình)',
      material: 'Hợp kim đồng thau cổ',
      dimensions: 'Đường kính mặt 78,5cm · Cao 61,5cm',
      location: 'Bảo tàng Lịch sử Quốc gia',
      archetype: 'drum', sketchfabUid: '21e418a517a74b49a17ebbad94ba26c0',
      hotspots: [
        { title: '01 · Ngôi Sao 16 Cánh', desc: 'Khác với Ngọc Lũ (14 cánh), trống Hoàng Hạ đúc ngôi sao 16 cánh xen kẽ họa tiết lông công tinh xảo.' },
        { title: '02 · 16 Chim Lạc Sải Cánh', desc: 'Đàn chim Lạc mỏ dài, mào cao nối đuôi nhau bay quanh mặt trống.' },
        { title: '03 · Đôi Quai Kép Tết Dây Thừng', desc: 'Hai đôi quai kép đúc nổi vân dây thừng bện chắc chắn để treo trống khi tế lễ.' }
      ],
      narration: 'Phát hiện năm 1937 tại làng Hoàng Hạ (Phú Xuyên, Hà Đông cũ), Trống đồng Hoàng Hạ là chiếc trống Đông Sơn lớn thứ hai sau Ngọc Lũ. Hiện vật minh chứng cho sự thống nhất văn hóa rực rỡ của cư dân Việt cổ trên toàn lưu vực sông Hồng và sông Đà.',
      quiz: {
        q: 'Ngôi sao trung tâm trên mặt Trống đồng Hoàng Hạ có bao nhiêu cánh?',
        opts: ['16 cánh', '8 cánh', '10 cánh', '24 cánh'],
        ans: 0
      }
    },
    {
      id: 'vn-03', num: 3, origin: 'vietnam', eraGroup: 'dong-son',
      title: 'Thạp Đồng Đào Thịnh',
      period: 'Khoảng 2.500 – 2.000 năm trước',
      civilization: 'Văn hóa Đông Sơn (Yên Bái)',
      material: 'Đồng thau đúc nổi tượng tròn',
      dimensions: 'Cao 98cm · Đường kính miệng 61cm · Nặng 74kg',
      location: 'Bảo tàng Lịch sử Quốc gia',
      archetype: 'jar', sketchfabUid: 'ca77ae1351ca4b1c9a7d403e09e1c4af',
      hotspots: [
        { title: '01 · 4 Khối Tượng Giao Hợp Trên Nắp', desc: 'Biểu tượng tín ngưỡng phồn thực cầu mong mùa màng sinh sôi và giống nòi trường tồn.' },
        { title: '02 · Vành Thuyền Chiến Thân Thạp', desc: '6 chiếc thuyền nối đuôi nhau chở các chiến binh đội mũ lông chim cầm cung tên, rìu chiến.' },
        { title: '03 · Quai Thạp Đúc Hoa Văn Xoắn', desc: 'Kỹ thuật đúc đồng ghép khuôn phức tạp bậc nhất thời kỳ sơ kỳ đồ sắt.' }
      ],
      narration: 'Phát hiện năm 1960 bên bờ sông Hồng tại xã Đào Thịnh (Trấn Yên, Yên Bái), Thạp đồng Đào Thịnh là chiếc thạp đồng Đông Sơn lớn và đẹp nhất từng tìm thấy ở Đông Nam Á. Bốn cặp tượng nam nữ đúc tròn trên nắp thạp là đỉnh cao của tư duy triết học phồn thực Lạc Việt.',
      quiz: {
        q: 'Trên nắp Thạp đồng Đào Thịnh đúc nổi biểu tượng độc đáo nào thể hiện tín ngưỡng của cư dân nông nghiệp?',
        opts: ['4 cặp tượng nam nữ giao hợp (Tín ngưỡng phồn thực)', '4 con rồng chầu mặt nguyệt', '4 chiến binh cưỡi voi', '4 tháp chùa Phật giáo'],
        ans: 0
      }
    },
    {
      id: 'vn-04', num: 4, origin: 'vietnam', eraGroup: 'dong-son',
      title: 'Rìu Xéo Gót Vuông & Lưỡi Cày Đồng Đông Sơn',
      period: 'Thế kỷ V – I TCN',
      civilization: 'Văn minh Nông nghiệp Văn Lang',
      material: 'Đồng thau đúc hoa văn chèo thuyền',
      dimensions: 'Dài 14cm – 22cm',
      location: 'Bảo tàng Lịch sử Quốc gia',
      archetype: 'sword', sketchfabUid: 'e459649a04e5443b955fbd93fe1a9fc6',
      hotspots: [
        { title: '01 · Lưỡi Rìu Hình Hia Cân Xứng', desc: 'Thiết kế khí động học độc quyền của thợ đúc đồng Đông Sơn, vừa làm nông cụ vừa là vũ khí cận chiến.' },
        { title: '02 · Họng Tra Cán Khắc Hươu & Thuyền', desc: 'Chạm nổi hình chiến binh chèo thuyền và chó săn hươu.' },
        { title: '03 · Vai Cày Rộng Cày Ruộng Nước', desc: 'Bước nhảy vọt từ nông nghiệp dùng cuốc đá sang nông nghiệp dùng cày đồng có sức kéo trâu bò.' }
      ],
      narration: 'Sự ra đời của hàng vạn lưỡi cày đồng và rìu xéo Đông Sơn đã tạo nên cuộc cách mạng năng suất nông nghiệp trên châu thổ sông Hồng, sông Mã, sông Cả, làm tiền đề kinh tế vững chắc cho sự hình thành Nhà nước Văn Lang đầu tiên.',
      quiz: {
        q: 'Công cụ lao động nào đánh dấu bước tiến vượt bậc của nền nông nghiệp lúa nước thời Văn Lang – Âu Lạc?',
        opts: ['Lưỡi cày đồng và rìu đồng Đông Sơn', 'Cày sắt chạy hơi nước', 'Cuốc đá ghè đẽo thô sơ', 'Bánh xe nước bằng thép'],
        ans: 0
      }
    },
    {
      id: 'vn-05', num: 5, origin: 'vietnam', eraGroup: 'dong-son',
      title: 'Nỏ Thần Liên Châu & Kho Mũi Tên Đồng Cổ Loa',
      period: 'Thế kỷ III TCN (Khoảng 208 – 179 TCN)',
      civilization: 'Nhà nước Âu Lạc – An Dương Vương',
      material: 'Đồng thau ba cạnh & lẫy nỏ đồng',
      dimensions: 'Kho gần 10.000 mũi tên đồng Cầu Vực',
      location: 'Khu di tích Cổ Loa & Bảo tàng Lịch sử Hà Nội',
      archetype: 'crossbow', sketchfabUid: 'f33c3d2ad9bc4dffb39fc5791e3cd76b',
      hotspots: [
        { title: '01 · Lẫy Nỏ Đồng Cơ Khí Chính Xác', desc: 'Gồm vỏ lẫy, cò, ngàm giữ dây và thước ngắm bằng đồng chịu lực căng cực lớn.' },
        { title: '02 · Mũi Tên Đồng 3 Cạnh Rãnh Máu', desc: 'Đúc bằng khuôn đá 3 mang tạo 3 cánh sắc bén giúp tên bay thẳng, xuyên thủng giáp trụ quân Tần.' },
        { title: '03 · Giá Bắn Liên Hoàn Nhiều Mũi', desc: 'Cho phép phóng đồng loạt nhiều mũi tên trong một lần bóp lẫy từ mặt thành ốc Cổ Loa.' }
      ],
      narration: 'Năm 1959, các nhà khảo cổ học phát hiện tại Cầu Vực (sát thành Ngoại Cổ Loa) hố chôn gần 10.000 mũi tên đồng 3 cạnh cùng khuôn đúc đá và lẫy nỏ đồng. Phát hiện này chứng minh truyền thuyết Nỏ thần Linh Quang Kim Quy của Thục Phán An Dương Vương và tướng Cao Lỗ có cốt lõi lịch sử xác thực về trình độ quân giới siêu việt của nước Âu Lạc.',
      quiz: {
        q: 'Phát hiện khảo cổ nào năm 1959 tại Cổ Loa đã minh chứng cho cốt lõi lịch sử của truyền thuyết Nỏ thần An Dương Vương?',
        opts: ['Hố chôn gần 10.000 mũi tên đồng 3 cạnh tại Cầu Vực cùng khuôn đúc và lẫy nỏ', 'Tấm bia đá khắc chữ của Cao Lỗ', 'Chiếc xe chiến mã bằng vàng', 'Bản vẽ giấy của Triệu Đà'],
        ans: 0
      }
    },
    {
      id: 'vn-06', num: 6, origin: 'vietnam', eraGroup: 'dong-son',
      title: 'Tượng Đồng Hai Người Cõng Nhau Thổi Khèn',
      period: 'Thế kỷ III – I TCN',
      civilization: 'Văn hóa Đông Sơn',
      material: 'Đồng thau đúc liền khối',
      dimensions: 'Cao 8,5cm · Dài 8,7cm',
      location: 'Bảo tàng Lịch sử Quốc gia',
      archetype: 'statue', sketchfabUid: '028503146fb044949f73d6005b053ece',
      hotspots: [
        { title: '01 · Người Dưới Khom Lưng Nhảy Múa', desc: 'Đôi chân khuỵu theo nhịp điệu vũ hội, hai tay đỡ chân người ngồi trên.' },
        { title: '02 · Người Trên Thổi Khèn Bầu', desc: 'Đang say sưa thổi chiếc khèn nhiều ống truyền thống của cư dân Lạc Việt.' },
        { title: '03 · Trang Phục Khố & Vòng Cổ Đông Sơn', desc: 'Phản ánh đời sống âm nhạc, lễ hội cộng đồng gắn kết và lạc quan.' }
      ],
      narration: 'Kiệt tác điêu khắc tượng tròn nhỏ nhắn nhưng đầy sức sống của nghệ nhân Đông Sơn, tái hiện sinh động nghệ thuật diễn xướng khèn bầu và tinh thần đoàn kết cộng đồng từ thời dựng nước.',
      quiz: {
        q: 'Nhạc cụ xuất hiện trong bức tượng đồng hai người cõng nhau thời Đông Sơn là gì?',
        opts: ['Khèn bầu nhiều ống', 'Đàn tranh 16 dây', 'Đàn bầu độc huyền', 'Đàn tỳ bà'],
        ans: 0
      }
    },
    {
      id: 'vn-07', num: 7, origin: 'vietnam', eraGroup: 'dong-son',
      title: 'Đèn Đồng Hình Người Quỳ Lạch Trường',
      period: 'Thế kỷ I – III SCN',
      civilization: 'Hậu kỳ Văn hóa Đông Sơn (Thanh Hóa)',
      material: 'Đồng thau đúc tinh xảo',
      dimensions: 'Cao 40cm · Rộng 27cm',
      location: 'Bảo tàng Lịch sử Quốc gia',
      archetype: 'lamp', sketchfabUid: 'b571e9bc44bc4511b9bc7f8319b62b78',
      hotspots: [
        { title: '01 · Tượng Người Quỳ Nâng Cây Đèn', desc: 'Người đàn ông Việt cổ cởi trần, đóng khố, lưng thẳng, hai tay nâng giá đèn uy nghiêm.' },
        { title: '02 · 3 Nhánh Đèn Hình Rồng Sừng', desc: 'Ba cành đèn uốn cong hình chữ S nâng ba đĩa dầu, điểm xuyết các nhạc công nhỏ.' },
        { title: '03 · Chim Công & Linh Thú Đỡ Đĩa', desc: 'Sự kết hợp hài hòa giữa truyền thống đúc đồng Đông Sơn và giao lưu văn hóa khu vực.' }
      ],
      narration: 'Khai quật năm 1935 tại Lạch Trường (Hoằng Hóa, Thanh Hóa), cây đèn đồng hình người quỳ là Bảo vật Quốc gia tiêu biểu cho sức sống mãnh liệt của văn hóa Đông Sơn bản địa không hề bị đồng hóa trong giai đoạn đầu Bắc thuộc.',
      quiz: {
        q: 'Cây đèn đồng hình người quỳ Lạch Trường (Thanh Hóa) minh chứng cho điều gì trong lịch sử Việt Nam?',
        opts: ['Sức sống bền bỉ của nghệ thuật đúc đồng Đông Sơn bản địa trong thời kỳ đầu Bắc thuộc', 'Sự du nhập của đèn điện phương Tây', 'Kỹ thuật làm thủy tinh của người La Mã', 'Nghệ thuật điêu khắc đá Chămpa'],
        ans: 0
      }
    },
    {
      id: 'vn-08', num: 8, origin: 'vietnam', eraGroup: 'dong-son',
      title: 'Mộ Thuyền Việt Khê & Bộ Đồ Đồng Tùy Táng',
      period: 'Thế kỷ V – IV TCN (~2.400 năm)',
      civilization: 'Văn hóa Đông Sơn (Thủy Nguyên, Hải Phòng)',
      material: 'Thân gỗ độc mộc dài 4,76m & 107 hiện vật đồng',
      dimensions: 'Dài 4,76m · Rộng 0,77m',
      location: 'Bảo tàng Lịch sử Quốc gia',
      archetype: 'boat', sketchfabUid: '01098ad7973647a9b558f41d2ebc5193',
      hotspots: [
        { title: '01 · Quan Tài Độc Mộc Hình Thuyền', desc: 'Khoét nguyên từ một thân cây gỗ lim cổ thụ theo tục thủy táng của cư dân sông nước.' },
        { title: '02 · 107 Hiện Vật Đồng Tùy Táng', desc: 'Bao gồm trống đồng, thạp đồng, bình, đỉnh, kiếm, giáo, rìu xéo của một thủ lĩnh Lạc Việt.' },
        { title: '03 · Dấu Tích Sơn Then Cổ', desc: 'Một số đồ gỗ và da trong mộ thuyền còn giữ lớp sơn ta cổ nhất Việt Nam.' }
      ],
      narration: 'Phát hiện năm 1961 tại Thủy Nguyên (Hải Phòng), Mộ thuyền Việt Khê chứa tới 107 hiện vật đồng Đông Sơn nguyên vẹn là một trong những khám phá khảo cổ học quan trọng nhất thế kỷ XX tại Đông Nam Á.',
      quiz: {
        q: 'Hình thức mai táng độc đáo nào trong Mộ cổ Việt Khê phản ánh môi trường sống gắn liền với sông nước của người Việt cổ?',
        opts: ['Quan tài thân cây độc mộc khoét hình chiếc thuyền (Mộ thuyền)', 'Xây kim tự tháp bằng đá tảng', 'Hỏa táng rải tro trên sa mạc', 'Ướp xác trong quan tài vàng'],
        ans: 0
      }
    },
    {
      id: 'vn-09', num: 9, origin: 'vietnam', eraGroup: 'champa-oc-eo',
      title: 'Tượng Phật Gỗ Bình Hòa & Linh Vật Vàng Óc Eo',
      period: 'Thế kỷ IV – VI SCN',
      civilization: 'Văn hóa Óc Eo – Vương quốc Phù Nam',
      material: 'Gỗ mù u cổ thụ & Vàng lá chạm nổi',
      dimensions: 'Cao 134cm · Nặng 19kg',
      location: 'Bảo tàng Lịch sử TP. Hồ Chí Minh',
      archetype: 'buddha', sketchfabUid: '33c2cd030e4a41cc9d6f275707ce05ec',
      hotspots: [
        { title: '01 · Tượng Phật Đứng Trên Đài Sen', desc: 'Tạc từ gỗ mù u ngập bùn Đồng Tháp Mười tồn tại nguyên vẹn hơn 1.500 năm.' },
        { title: '02 · Lá Vàng Chạm Hình Hoa Sen & Bò Nandin', desc: 'Minh chứng nghề kim hoàn và thương cảng quốc tế Óc Eo sầm uất bậc nhất Đông Nam Á.' },
        { title: '03 · Phong Cách Điêu Khắc Giao Thoa Ấn Độ', desc: 'Áo cà sa bó sát thân, gương mặt thanh thoát đậm dấu ấn Phật giáo Nam truyền sớm.' }
      ],
      narration: 'Văn hóa Óc Eo (từ thế kỷ I đến thế kỷ VII ở vùng Tây Nam Bộ) là nền tảng của Vương quốc Phù Nam cổ đại – một đế chế hàng hải hùng mạnh kết nối thương mại giữa La Mã, Ba Tư, Ấn Độ và Trung Hoa.',
      quiz: {
        q: 'Văn hóa Óc Eo ở vùng Tây Nam Bộ Việt Nam gắn liền với sự hình thành và phát triển của vương quốc cổ nào?',
        opts: ['Vương quốc Phù Nam', 'Vương quốc Âu Lạc', 'Vương quốc Đại Cồ Việt', 'Vương quốc Lạn Xạng'],
        ans: 0
      }
    },
    {
      id: 'vn-10', num: 10, origin: 'vietnam', eraGroup: 'champa-oc-eo',
      title: 'Tượng Phật Đồng Dương Bằng Đồng',
      period: 'Thế kỷ VIII – IX SCN',
      civilization: 'Văn minh Chămpa (Phật viện Đồng Dương, Quảng Nam)',
      material: 'Đồng thau đúc nguyên khối',
      dimensions: 'Cao 119cm · Nặng 120kg',
      location: 'Bảo tàng Lịch sử TP. Hồ Chí Minh',
      archetype: 'buddha', sketchfabUid: '13bccb9ba9b6471891f01c78145906f5',
      hotspots: [
        { title: '01 · Nếp Áo Cà Sa Chảy Dọc Đôi Vai', desc: 'Phong cách Amaravati kết hợp thần thái bản địa Chămpa uy nghiêm.' },
        { title: '02 · Thủ Ấn Thuyết Pháp (Vitarka Mudra)', desc: 'Bàn tay phải nâng ngang ngực bắt ấn thuyết pháp, tay trái cầm vạt áo.' },
        { title: '03 · Nhục Kế & Tóc Xoắn Ốc Đỉnh Đầu', desc: 'Pho tượng Phật bằng đồng cổ nhất và nguyên vẹn nhất khu vực Đông Nam Á.' }
      ],
      narration: 'Phát hiện năm 1911 tại di tích Phật viện Đồng Dương (Thăng Bình, Quảng Nam – kinh đô Indrapura của Chămpa), pho tượng được giới khảo cổ quốc tế đánh giá là bảo vật điêu khắc đồng Phật giáo đẹp nhất Đông Nam Á cổ đại.',
      quiz: {
        q: 'Tượng Phật Đồng Dương bằng đồng (Quảng Nam) là kiệt tác điêu khắc của nền văn minh nào trên đất nước Việt Nam?',
        opts: ['Văn minh Chămpa', 'Văn minh sông Hồng', 'Văn minh Ai Cập', 'Văn minh Lưỡng Hà'],
        ans: 0
      }
    },
    {
      id: 'vn-11', num: 11, origin: 'vietnam', eraGroup: 'champa-oc-eo',
      title: 'Đài Thờ Mỹ Sơn E1 & Phù Điêu Vũ Nữ Apsara',
      period: 'Thế kỷ VII – VIII SCN',
      civilization: 'Văn minh Chămpa (Thánh địa Mỹ Sơn)',
      material: 'Đá sa thạch xám chạm khắc sâu',
      dimensions: 'Cao 65cm · Dài 353cm · Rộng 271cm (Ghép từ 16 khối đá)',
      location: 'Bảo tàng Điêu khắc Chăm Đà Nẵng',
      archetype: 'stele', sketchfabUid: '13bccb9ba9b6471891f01c78145906f5',
      hotspots: [
        { title: '01 · Các Tu Sĩ Ấn Độ Giáo Tụng Kinh', desc: 'Chạm nổi cảnh các đạo sĩ Bà-la-môn chơi nhạc cụ, đọc kinh Vệ-đà trong hang núi.' },
        { title: '02 · Vũ Điệu Tiên Nữ Apsara', desc: 'Đường nét cơ thể mềm mại, uyển chuyển trên chất liệu đá sa thạch cứng.' },
        { title: '03 · Bậc Thang Lá Đề Chạm Rồng Makara', desc: 'Biểu trưng cho núi vũ trụ Meru – nơi ngự trị của thần Shiva.' }
      ],
      narration: 'Đài thờ Mỹ Sơn E1 được công nhận là Bảo vật Quốc gia đợt 1 năm 2012, kết tinh đỉnh cao nghệ thuật điêu khắc đá sa thạch của cư dân Chămpa tại Thánh địa Mỹ Sơn (Di sản Văn hóa Thế giới UNESCO).',
      quiz: {
        q: 'Thánh địa Mỹ Sơn (Quảng Nam) là trung tâm tôn giáo – kiến trúc quan trọng bậc nhất của vương quốc cổ nào?',
        opts: ['Vương quốc Chămpa', 'Vương quốc Phù Nam', 'Nhà nước Văn Lang', 'Triều đại nhà Hồ'],
        ans: 0
      }
    },
    {
      id: 'vn-12', num: 12, origin: 'vietnam', eraGroup: 'champa-oc-eo',
      title: 'Tượng Bồ Tát Tara (Laksmindra Lokesvara) Đồng Dương',
      period: 'Cuối thế kỷ IX (Khoảng năm 875)',
      civilization: 'Văn minh Chămpa (Triều đại Indrapura)',
      material: 'Đồng đỏ nguyên khối đúc rỗng',
      dimensions: 'Cao 114,8cm · Nặng 95kg',
      location: 'Bảo tàng Điêu khắc Chăm Đà Nẵng',
      archetype: 'buddha', sketchfabUid: '33c2cd030e4a41cc9d6f275707ce05ec',
      hotspots: [
        { title: '01 · Hóa Phật A Di Đà Trên Búi Tóc', desc: 'Đỉnh búi tóc Jata chạm hình đức Phật A Di Đà ngồi thiền định.' },
        { title: '02 · Bông Hoa Sen & Ốc Pháp Loa', desc: 'Hai tay nâng đóa sen nở và tù và ốc biểu trưng cho từ bi và trí tuệ.' },
        { title: '03 · Sarong Chămpa Xếp Nếp Cân Đối', desc: 'Thể hiện vẻ đẹp nữ thần bản địa Chămpa hòa quyện cùng Phật giáo Đại thừa.' }
      ],
      narration: 'Được người dân phát hiện năm 1978 tại làng Đồng Dương (Quảng Nam), Tượng Bồ Tát Tara là pho tượng đồng lớn và quý giá bậc nhất của nghệ thuật Chămpa thời kỳ Phật giáo hưng thịnh.',
      quiz: {
        q: 'Tượng Bồ Tát Tara phát hiện tại Đồng Dương (Quảng Nam) được chế tác bằng chất liệu gì?',
        opts: ['Đồng nguyên khối đúc tinh xảo', 'Gỗ thông ghép mảnh', 'Đất sét phơi khô', 'Sứ trắng tráng men'],
        ans: 0
      }
    },
    {
      id: 'vn-13', num: 13, origin: 'vietnam', eraGroup: 'dai-viet',
      title: 'Cọc Gỗ Lim Bạch Đằng Giang (938 & 1288)',
      period: 'Năm 938 (Ngô Quyền) & Năm 1288 (Trần Hưng Đạo)',
      civilization: 'Nghệ thuật Quân sự Thủy chiến Đại Việt',
      material: 'Gỗ Lim, Táu nguyên thân vát nhọn 45° bọc sắt',
      dimensions: 'Dài 2,6m – 3,2m · Đường kính 22cm – 30cm',
      location: 'Bảo tàng Lịch sử Quốc gia & Bãi cọc Yên Giang, Cao Quỳ',
      archetype: 'stakes', glbSrc: 'coc_bach_ang_nam_1288.glb', sketchfabUid: '01098ad7973647a9b558f41d2ebc5193',
      hotspots: [
        { title: '01 · Mũi Cọc Vát Nhọn Bọc Sắt Tôi', desc: 'Đầu cọc đẽo vát góc 45 độ, bịt mũi sắt nhọn hướng ngược chiều dòng nước rút.' },
        { title: '02 · Thân Gỗ Lim Táu Nghìn Năm Hóa Thạch', desc: 'Ngâm dưới bùn sông Bạch Đằng hơn 700–1.000 năm càng đanh cứng như sắt đá.' },
        { title: '03 · Gờ Khấc Buộc Dây Kéo Hạ Cọc', desc: 'Dấu vết kỹ thuật công binh Đại Việt dùng tời và sức nước đóng sâu cọc xuống lòng sông.' }
      ],
      narration: 'Những chiếc cọc gỗ lim khai quật tại các bãi cọc Yên Giang, Đồng Vạn Muối (Quảng Ninh) và Cao Quỳ (Hải Phòng) là chứng tích khảo cổ sống động cho 3 trận thủy chiến lừng lẫy trên sông Bạch Đằng: Ngô Quyền phá quân Nam Hán (938), Lê Hoàn phá quân Tống (981) và Trần Hưng Đạo tiêu diệt toàn bộ binh thuyền Ô Mã Nhi (1288).',
      quiz: {
        q: 'Ai là vị anh hùng dân tộc đầu tiên sử dụng trận địa cọc gỗ bịt sắt ngầm trên sông Bạch Đằng vào năm 938 để chấm dứt hơn 1.000 năm Bắc thuộc?',
        opts: ['Ngô Quyền', 'Lý Thường Kiệt', 'Quang Trung', 'Lê Lợi'],
        ans: 0
      }
    },
    {
      id: 'vn-14', num: 14, origin: 'vietnam', eraGroup: 'dai-viet',
      title: 'Gạch Đại Tự "Đại Việt Quốc Quân Thành Chuyên"',
      period: 'Thế kỷ X (968 – 980)',
      civilization: 'Kinh đô Hoa Lư – Nhà Đinh & Tiền Lê',
      material: 'Đất nung đỏ in khuôn chữ Hán nổi',
      dimensions: 'Dài 39cm · Rộng 18,5cm · Dày 13cm',
      location: 'Bảo tàng Ninh Bình & Bảo tàng Lịch sử Quốc gia',
      archetype: 'stele', sketchfabUid: 'b5d78ecd5e62483192d7ccd193bc063b',
      hotspots: [
        { title: '01 · 6 Chữ Nổi "Đại Việt Quốc Quân Thành Chuyên"', desc: 'Nghĩa là "Gạch xây quân thành nước Đại Việt" – tuyên ngôn chủ quyền đúc ngay trên từng viên gạch.' },
        { title: '02 · Xương Gạch Đất Sét Nung Già Lửa', desc: 'Chịu lực xây tường thành nối các dãy núi đá vôi Hoa Lư.' },
        { title: '03 · Dấu Ấn Nhà Nước Độc Lập Trung Ương Tập Quyền', desc: 'Khẳng định ý thức quốc gia độc lập của Đinh Tiên Hoàng Đế và Lê Đại Hành.' }
      ],
      narration: 'Khai quật tại Cố đô Hoa Lư (Ninh Bình), những viên gạch khắc dòng chữ "Đại Việt quốc quân thành chuyên" là bằng chứng vật chất đanh thép khẳng định ngay từ thế kỷ X sau khi dẹp loạn 12 sứ quân, nhà Đinh – Tiền Lê đã xây dựng một quốc gia độc lập tự chủ ngang hàng phương Bắc.',
      quiz: {
        q: 'Viên gạch khắc chữ "Đại Việt quốc quân thành chuyên" được khai quật tại kinh đô cổ nào của nước ta ở thế kỷ X?',
        opts: ['Cố đô Hoa Lư (Ninh Bình)', 'Thành Tây Đô (Thanh Hóa)', 'Kinh thành Phú Xuân (Huế)', 'Thành Gia Định'],
        ans: 0
      }
    },
    {
      id: 'vn-15', num: 15, origin: 'vietnam', eraGroup: 'dai-viet',
      title: 'Đầu Rồng Đất Nung Hoàng Thành Thăng Long',
      period: 'Thế kỷ XI – XIII (Thời Lý – Trần)',
      civilization: 'Văn minh Đại Việt – Kinh đô Thăng Long',
      material: 'Đất nung đỏ chạm trổ thủ công',
      dimensions: 'Cao 59cm · Dài 45cm',
      location: 'Khu di tích Hoàng thành Thăng Long (Hà Nội)',
      archetype: 'dragon', sketchfabUid: '4232bfc2e6544123852ef65b2b16f978',
      hotspots: [
        { title: '01 · Mào Lửa Hình Lá Đề Uốn Lượn', desc: 'Biểu tượng rồng thời Lý – Trần mềm mại gắn liền với nguồn nước và tinh thần Phật giáo từ bi.' },
        { title: '02 · Miệng Rồng Ngậm Ngọc Minh Châu', desc: 'Đôi răng nanh vươn cao, bờm bay ngược ra sau như sóng cuộn.' },
        { title: '03 · Khớp Lắp Bờ Nóc Cung Điện Thăng Long', desc: 'Trang trí trên bờ nóc các chính điện Càn Nguyên, Thiên An của Hoàng thành.' }
      ],
      narration: 'Khai quật tại khu khảo cổ 18 Hoàng Diệu (Hoàng thành Thăng Long – Di sản Văn hóa Thế giới UNESCO), Đầu rồng đất nung thời Lý – Trần là Bảo vật Quốc gia thể hiện trình độ kiến trúc cung đình và mỹ thuật điêu khắc độc bản của kỷ nguyên Thăng Long văn hiến.',
      quiz: {
        q: 'Năm 1010, vị vua nào đã ban "Chiếu dời đô" chuyển kinh đô từ Hoa Lư về Đại La và đổi tên thành Thăng Long?',
        opts: ['Lý Thái Tổ (Lý Công Uẩn)', 'Trần Thái Tông', 'Lê Thánh Tông', 'Đinh Bộ Lĩnh'],
        ans: 0
      }
    },
    {
      id: 'vn-16', num: 16, origin: 'vietnam', eraGroup: 'dai-viet',
      title: 'Tượng Phật A Di Đà Chùa Phật Tích',
      period: 'Năm 1057 (Triều vua Lý Thánh Tông)',
      civilization: 'Văn minh Đại Việt thời Lý',
      material: 'Đá xanh nguyên khối chạm khắc',
      dimensions: 'Cao 186cm (cả bệ cao 277cm)',
      location: 'Chùa Phật Tích (Tiên Du, Bắc Ninh)',
      archetype: 'buddha', sketchfabUid: '33c2cd030e4a41cc9d6f275707ce05ec',
      hotspots: [
        { title: '01 · Dáng Thiền Định Thanh Thoát Thời Lý', desc: 'Khuôn mặt phúc hậu, đôi mắt khép hờ nhìn xuống chúng sinh, nếp áo chảy mềm như nước.' },
        { title: '02 · Tòa Sen Cánh Ngửa Chạm Hoa Dây', desc: 'Từng cánh sen đá chạm đôi rồng chầu và hoa cúc dây tinh mỹ.' },
        { title: '03 · Bệ Đá Bát Giác Chạm Nhạc Công & Kim Cương', desc: 'Bậc thềm đá khắc hình rồng năm móng và dàn nhạc cung đình thời Lý.' }
      ],
      narration: 'Được tạc vào năm Long Thụy Thái Bình thứ 4 (1057) đời vua Lý Thánh Tông, Tượng Phật A Di Đà chùa Phật Tích là pho tượng đá thời Lý nguyên vẹn và mẫu mực nhất của lịch sử mỹ thuật cổ Việt Nam.',
      quiz: {
        q: 'Tượng Phật A Di Đà bằng đá xanh tại chùa Phật Tích (Bắc Ninh) là kiệt tác điêu khắc tiêu biểu của triều đại nào?',
        opts: ['Triều Lý (Thế kỷ XI)', 'Triều Hồ (Thế kỷ XV)', 'Triều Tây Sơn (Thế kỷ XVIII)', 'Triều Nguyễn (Thế kỷ XIX)'],
        ans: 0
      }
    },
    {
      id: 'vn-17', num: 17, origin: 'vietnam', eraGroup: 'dai-viet',
      title: 'Chùa Một Cột – Liên Hoa Đài (Chùa Diên Hựu)',
      period: 'Khởi dựng năm 1049 (Vua Lý Thái Tông)',
      civilization: 'Kiến trúc Phật giáo Đại Việt thời Lý',
      material: 'Gỗ lim dựng trên trụ đá độc nhất giữa hồ Linh Chiểu',
      dimensions: 'Đài Liên Hoa vuông 3m × 3m · Trụ đá đường kính 1,2m',
      location: 'Ba Đình, Thủ đô Hà Nội',
      archetype: 'pagoda', sketchfabUid: '8475a13cd0ce41ffacd977eea63ac245',
      hotspots: [
        { title: '01 · Trụ Đá Độc Trụ Giữa Hồ Sen', desc: 'Cột đá nâng đỡ toàn bộ tòa đài gỗ như cuống hoa sen vươn lên từ mặt nước hồ Linh Chiểu.' },
        { title: '02 · Hệ Cột Chống Tay Giải Đỡ Liên Hoa Đài', desc: 'Kết cấu mộng gỗ truyền thống phân tán lực đối xứng 4 hướng cực kỳ vững chắc.' },
        { title: '03 · Bờ Nóc Lưỡng Long Chầu Nguyệt', desc: 'Biểu tượng kiến trúc độc đáo nhất châu Á gắn với giấc mộng Phật Bà Quan Âm của vua Lý Thái Tông.' }
      ],
      narration: 'Dựng năm 1049 dưới triều Lý Thái Tông, Chùa Một Cột (Diên Hựu Tự) với tạo hình đóa sen nở trên mặt nước là kiệt tác kiến trúc biểu tượng của văn minh Đại Việt và Thủ đô Hà Nội ngàn năm văn hiến.',
      quiz: {
        q: 'Kiến trúc Chùa Một Cột (Liên Hoa Đài, xây dựng năm 1049 thời Lý) mô phỏng hình dáng của loài hoa nào vươn lên từ mặt nước?',
        opts: ['Đóa hoa sen', 'Hoa hướng dương', 'Hoa mẫu đơn', 'Hoa anh đào'],
        ans: 0
      }
    },
    {
      id: 'vn-18', num: 18, origin: 'vietnam', eraGroup: 'dai-viet',
      title: 'Chuông Đồng Vân Bản (Tháp Tường Long – Đồ Sơn)',
      period: 'Thế kỷ XI – XIII (Thời Lý – Trần)',
      civilization: 'Văn minh Đại Việt',
      material: 'Đồng thau đúc quai rồng đôi',
      dimensions: 'Cao 127cm · Đường kính miệng 80cm · Nặng 250kg',
      location: 'Bảo tàng Lịch sử Quốc gia',
      archetype: 'bell', sketchfabUid: 'a3558f0460a0490182c3c248ec77d117',
      hotspots: [
        { title: '01 · Quai Chuông Hình Đôi Rồng Đấu Lưng', desc: 'Đôi rồng mình tròn trơn uốn khúc mềm mại nâng móc treo chuông.' },
        { title: '02 · 6 Núm Gõ Chạm Cánh Sen Nổi', desc: 'Định vị điểm gõ chuẩn âm học giúp tiếng chuông ngân vang xa trên cửa biển Đồ Sơn.' },
        { title: '03 · Vành Miệng Chuông Loen Cánh Sen', desc: 'Vớt lên từ vùng biển Đồ Sơn (Hải Phòng) năm 1958, minh chứng kỹ thuật đúc chuông đồng Đại Việt.' }
      ],
      narration: 'Được ngư dân Đồ Sơn phát hiện dưới đáy biển năm 1958, Chuông Vân Bản là quả chuông đồng cổ thời Lý – Trần quý hiếm bậc nhất còn lưu giữ được ở Việt Nam, đã được công nhận Bảo vật Quốc gia.',
      quiz: {
        q: 'Chuông đồng Vân Bản (Bảo vật Quốc gia thời Lý – Trần) được phát hiện tại vùng biển thuộc địa phương nào?',
        opts: ['Đồ Sơn, Hải Phòng', 'Cửa Lò, Nghệ An', 'Nha Trang, Khánh Hòa', 'Hà Tiên, Kiên Giang'],
        ans: 0
      }
    },
    {
      id: 'vn-19', num: 19, origin: 'vietnam', eraGroup: 'dai-viet',
      title: 'Thạp Gốm Hoa Nâu Thời Trần (Hào Khí Đông A)',
      period: 'Thế kỷ XIII – XIV (Triều Trần)',
      civilization: 'Văn minh Đại Việt – Nghệ thuật Gốm Lò Thiên Trường',
      material: 'Gốm sành trắng vẽ men nâu sắt',
      dimensions: 'Cao 64,5cm · Đường kính miệng 39cm',
      location: 'Bảo tàng Lịch sử Quốc gia',
      archetype: 'vase', sketchfabUid: '6573e98bb47e428cb8ca9cfbb02ce445',
      hotspots: [
        { title: '01 · Họa Tiết Chiến Binh & Hoa Sen Men Nâu', desc: 'Kỹ thuật cạo men tô màu nâu oxit sắt trên nền men ngà phóng khoáng, khỏe khoắn.' },
        { title: '02 · Băng Cánh Sen Nổi Quanh Vai Thạp', desc: 'Dáng thạp bệ vệ, vững chãi mang đậm tinh thần thượng võ Hào khí Đông A.' },
        { title: '03 · Dòng Gốm Độc Bản Đại Việt', desc: 'Gốm hoa nâu là dòng gốm thuần Việt sáng tạo riêng của thời Lý – Trần, không sao chép bất kỳ nơi nào.' }
      ],
      narration: 'Thạp gốm hoa nâu thời Trần với những nét vẽ phóng khoáng, mạnh mẽ là biểu tượng mỹ thuật của kỷ nguyên Đông A 3 lần chiến thắng quân Nguyên – Mông xâm lược.',
      quiz: {
        q: 'Dòng gốm đặc trưng mang đậm bản sắc thuần Việt và tinh thần thượng võ của thời đại nhà Trần (thế kỷ XIII – XIV) là dòng gốm nào?',
        opts: ['Gốm hoa nâu', 'Gốm sứ Bát Tràng tráng nhựa', 'Gốm thủy tinh Murano', 'Gốm đen Hy Lạp'],
        ans: 0
      }
    },
    {
      id: 'vn-20', num: 20, origin: 'vietnam', eraGroup: 'dai-viet',
      title: 'Vạc Đồng Phổ Minh & Ấn Gỗ Chùa Phổ Minh',
      period: 'Năm 1262 – 1305 (Hành cung Tức Mặc, Nam Định)',
      civilization: 'Văn minh Đại Việt thời Trần',
      material: 'Đồng thau đúc nguyên khối',
      dimensions: 'Đường kính miệng 145cm · Sâu 90cm · Nặng hơn 500kg',
      location: 'Chùa Phổ Minh (Tức Mặc, Nam Định)',
      archetype: 'cauldron', sketchfabUid: 'ca77ae1351ca4b1c9a7d403e09e1c4af',
      hotspots: [
        { title: '01 · Thành Vạc Dày Khắc Minh Văn Thời Trần', desc: 'Một trong "An Nam Tứ Đại Khí" nổi tiếng của nền văn minh Đại Việt.' },
        { title: '02 · Tai Vạc Đúc Quai Cân Xứng', desc: 'Kỹ thuật đúc đồng khối lượng lớn của thợ thủ công kinh đô Thăng Long và phủ Thiên Trường.' },
        { title: '03 · Gắn Liền Với Phật Hoàng Trần Nhân Tông', desc: 'Nơi Thượng hoàng Trần Nhân Tông tu hành và sáng lập Thiền phái Trúc Lâm Yên Tử.' }
      ],
      narration: 'Chùa Phổ Minh tại quê hương nhà Trần (Tức Mặc, Nam Định) là nơi lưu giữ Vạc đồng Phổ Minh và đôi rồng đá bậc thềm Bảo vật Quốc gia, gắn với cuộc đời Phật hoàng Trần Nhân Tông – vị vua hai lần lãnh đạo kháng chiến chống Nguyên Mông toàn thắng rồi xuất gia lập nên Thiền phái Trúc Lâm thuần Việt.',
      quiz: {
        q: 'Vị vua nào của vương triều Trần sau khi lãnh đạo nhân dân 2 lần đánh thắng quân Nguyên – Mông (1285, 1288) đã nhường ngôi và sáng lập Thiền phái Trúc Lâm Yên Tử?',
        opts: ['Phật hoàng Trần Nhân Tông', 'Lý Thánh Tông', 'Lê Thái Tổ', 'Hồ Quý Ly'],
        ans: 0
      }
    },
    {
      id: 'vn-21', num: 21, origin: 'vietnam', eraGroup: 'dai-viet',
      title: 'Súng Thần Công & Đạn Đá Thành Nhà Hồ (Tây Đô)',
      period: 'Cuối thế kỷ XIV – đầu thế kỷ XV (1397 – 1407)',
      civilization: 'Cải cách Quốc phòng Triều Hồ – Hồ Nguyên Trừng',
      material: 'Đồng/Gang đúc & Đạn đá vôi đẽo tròn',
      dimensions: 'Dài nòng 120cm – 180cm · Đạn đá đường kính 8cm – 22cm',
      location: 'Trung tâm Bảo tồn Di sản Thành nhà Hồ (Vĩnh Lộc, Thanh Hóa)',
      archetype: 'cannon', sketchfabUid: 'b28d5a0a56754f3a94af77fc581726a7',
      hotspots: [
        { title: '01 · Nòng Súng Thần Cơ Sang Phao', desc: 'Phát minh hỏa khí đại bác cải tiến của Tả tướng quốc Hồ Nguyên Trừng – anh cả của Hồ Hán Thương.' },
        { title: '02 · Bầu Thuốc Nổ Gia Cường Đai Sắt', desc: 'Chịu áp suất thuốc súng cực cao để bắn đạn đá công phá chiến thuyền và công sự.' },
        { title: '03 · Kho Đạn Đá Khai Quật Tại Thành Tây Đô', desc: 'Hàng trăm viên đạn đá đẽo tròn chuẩn kích cỡ được tìm thấy quanh Di sản UNESCO Thành nhà Hồ.' }
      ],
      narration: 'Dưới triều Hồ (1400–1407), Hồ Nguyên Trừng đã chế tạo súng "Thần Cơ Sang Phao" có uy lực vượt trội đến mức nhà Minh sau đó phải lập riêng "Thần Cơ Doanh" học theo kỹ thuật hỏa khí của người Việt.',
      quiz: {
        q: 'Ai là nhà khoa học quân sự kiệt xuất thời nhà Hồ đã chế tạo thành công súng thần công "Thần Cơ Sang Phao"?',
        opts: ['Hồ Nguyên Trừng (con trai cả của Hồ Quý Ly)', 'Trần Khánh Dư', 'Phạm Ngũ Lão', 'Đặng Dung'],
        ans: 0
      }
    },
    {
      id: 'vn-22', num: 22, origin: 'vietnam', eraGroup: 'dai-viet',
      title: 'Thuận Thiên Kiếm & Ấn Báu Khởi Nghĩa Lam Sơn',
      period: 'Năm 1418 – 1428',
      civilization: 'Khởi nghĩa Lam Sơn – Vương triều Hậu Lê',
      material: 'Thép bách luyện & Chuôi đồng khảm vàng',
      dimensions: 'Dài 96cm · Khắc chữ "Thuận Thiên" & "Lợi"',
      location: 'Khu di tích Quốc gia Đặc biệt Lam Kinh (Thanh Hóa)',
      archetype: 'sword', sketchfabUid: 'f33c3d2ad9bc4dffb39fc5791e3cd76b',
      hotspots: [
        { title: '01 · Lưỡi Kiếm Khắc Hai Chữ "Thuận Thiên"', desc: 'Biểu trưng cho cuộc khởi nghĩa Lam Sơn thuận theo ý trời và lòng dân đánh đuổi quân Minh.' },
        { title: '02 · Chắn Kiếm Đầu Rồng Thời Lê Sơ', desc: 'Gắn với sự tích Lê Lợi trả gươm thần cho Rùa Vàng tại hồ Lục Thủy (Hồ Hoàn Kiếm, Hà Nội).' },
        { title: '03 · Tư Tưởng Hòa Hiếu Sau Chiến Thắng', desc: 'Khép lại chiến tranh bằng Hội thề Đông Quan, cấp thuyền ngựa cho 10 vạn quân Minh về nước.' }
      ],
      narration: 'Sau 10 năm "nếm mật nằm gai" từ núi rừng Lam Sơn đến đại thắng Chi Lăng – Xương Giang (1427), Lê Thái Tổ lên ngôi tại Đông Kinh (Thăng Long) và trả gươm báu tại Hồ Gươm, biểu trưng cho khát vọng khép lại chiến tranh, mở nền thái bình muôn thuở.',
      quiz: {
        q: 'Sự tích vua Lê Thái Tổ (Lê Lợi) trả gươm báu Thuận Thiên cho Rùa Vàng sau khi đánh đuổi quân Minh gắn liền với địa danh nào của Thủ đô Hà Nội?',
        opts: ['Hồ Hoàn Kiếm (Hồ Gươm / Hồ Lục Thủy)', 'Hồ Tây', 'Hồ Trúc Bạch', 'Sông Tô Lịch'],
        ans: 0
      }
    },
    {
      id: 'vn-23', num: 23, origin: 'vietnam', eraGroup: 'dai-viet',
      title: 'Bia Vĩnh Lăng Lam Kinh (Nguyễn Trãi Soạn Văn Bia)',
      period: 'Năm Thuận Thiên thứ 6 (1433)',
      civilization: 'Triều Lê Sơ – Khu di tích Lam Kinh (Thanh Hóa)',
      material: 'Đá trầm tích nguyên khối đặt trên lưng Rùa đá khổng lồ',
      dimensions: 'Bia cao 2,79m · Rộng 1,94m · Rùa đá dài 3,46m · Nặng 18 tấn',
      location: 'Khu di tích Quốc gia Đặc biệt Lam Kinh (Thọ Xuân, Thanh Hóa)',
      archetype: 'stele', sketchfabUid: 'b5d78ecd5e62483192d7ccd193bc063b',
      hotspots: [
        { title: '01 · Văn Bia Do Danh Nhân Nguyễn Trãi Soạn Thảo', desc: '750 chữ Hán ghi chép chân thực thân thế, sự nghiệp của Anh hùng dân tộc Lê Lợi và cuộc khởi nghĩa Lam Sơn.' },
        { title: '02 · Trán Bia Chạm Rồng Chầu Mặt Nguyệt Thời Lê Sơ', desc: 'Bố cục rồng 5 móng uy nghiêm, đường nét chạm lộng sâu sắc.' },
        { title: '03 · Rùa Đá Nguyên Khối Nặng Hơn 10 Tấn', desc: 'Biểu tượng của sự trường tồn vĩnh cửu đội tấm bia lịch sử suốt gần 600 năm.' }
      ],
      narration: 'Bia Vĩnh Lăng dựng năm 1433 tại Lam Kinh (Thanh Hóa), do chính danh nhân văn hóa thế giới Nguyễn Trãi phụng soạn văn bia, là Bảo vật Quốc gia có giá trị sử liệu gốc vô giá về cuộc khởi nghĩa Lam Sơn.',
      quiz: {
        q: 'Ai là người phụng soạn bài văn bia khắc trên Bia Vĩnh Lăng (1433) ghi lại sự nghiệp của vua Lê Thái Tổ?',
        opts: ['Nguyễn Trãi', 'Lương Thế Vinh', 'Ngô Sĩ Liên', 'Lê Quý Đôn'],
        ans: 0
      }
    },
    {
      id: 'vn-24', num: 24, origin: 'vietnam', eraGroup: 'dai-viet',
      title: '82 Bia Tiến Sĩ Văn Miếu – Quốc Tử Giám',
      period: 'Năm 1484 (Vua Lê Thánh Tông) – 1780',
      civilization: 'Nền Giáo dục Khoa cử Đại Việt (Thời Lê Sơ – Mạc – Lê Trung Hưng)',
      material: 'Đá xanh chạm chữ Hán đặt trên lưng Rùa đá',
      dimensions: '82 tấm bia vinh danh 1.304 vị Tiến sĩ Đại Việt',
      location: 'Di tích Quốc gia Đặc biệt Văn Miếu – Quốc Tử Giám (Hà Nội)',
      archetype: 'stele', sketchfabUid: 'b5d78ecd5e62483192d7ccd193bc063b',
      hotspots: [
        { title: '01 · Mệnh Đề Bất Hủ Năm 1484 Của Thân Nhân Trung', desc: '“Hiền tài là nguyên khí của quốc gia, nguyên khí thịnh thì thế nước mạnh rồi lên cao...”' },
        { title: '02 · Danh Sách 1.304 Bậc Đại Khoa Của Dân Tộc', desc: 'Khắc rõ họ tên, quê quán của các Trạng nguyên, Bảng nhãn, Thám hoa, Tiến sĩ qua 82 khoa thi.' },
        { title: '03 · Di Sản Tư Liệu Thế Giới UNESCO', desc: 'Bộ sử biên niên bằng đá duy nhất trên thế giới tôn vinh trí thức và sự học.' }
      ],
      narration: 'Được khởi dựng năm Hồng Đức thứ 15 (1484) dưới triều vua anh minh Lê Thánh Tông, 82 tấm Bia Tiến sĩ tại Văn Miếu – Quốc Tử Giám đã được UNESCO công nhận là Di sản Tư liệu Thế giới và là Bảo vật Quốc gia của Việt Nam.',
      quiz: {
        q: 'Câu nói bất hủ "Hiền tài là nguyên khí của quốc gia" được khắc trên tấm Bia Tiến sĩ khoa Nhâm Tuất (1442, dựng năm 1484) tại Văn Miếu – Quốc Tử Giám do ai soạn?',
        opts: ['Thân Nhân Trung (dưới triều vua Lê Thánh Tông)', 'Chu Văn An', 'Mạc Đĩnh Chi', 'Nguyễn Bỉnh Khiêm'],
        ans: 0
      }
    },
    {
      id: 'vn-25', num: 25, origin: 'vietnam', eraGroup: 'dai-viet',
      title: 'Bình Gốm Hoa Lam Chu Đậu Vẽ Thiên Nga',
      period: 'Thế kỷ XV (Triều Lê Sơ)',
      civilization: 'Trung tâm Gốm mỹ nghệ Chu Đậu (Nam Sách, Hải Dương)',
      material: 'Sứ trắng ngà vẽ men lam Cobalt dưới men',
      dimensions: 'Cao 56cm · Đường kính bụng 35cm',
      location: 'Bảo tàng Lịch sử Quốc gia & Bảo tàng Topkapi Saray (Thổ Nhĩ Kỳ)',
      archetype: 'vase', sketchfabUid: '6573e98bb47e428cb8ca9cfbb02ce445',
      hotspots: [
        { title: '01 · Họa Tiết Đôi Chim Thiên Nga Giữa Đầm Sen', desc: 'Nét bút lông vẽ màu lam cobalt tinh tế dưới lớp men vỏ trấu trong vắt.' },
        { title: '02 · Xuất Khẩu Trên Con Đường Tơ Lụa Trên Biển', desc: 'Gốm Chu Đậu thế kỷ XV đã vươn tới Nhật Bản, Đông Nam Á, Trung Đông và châu Âu.' },
        { title: '03 · Minh Văn Của Nữ Nghệ Nhân Bùi Thị Hý (1450)', desc: 'Chiếc bình tại Bảo tàng Topkapi Istanbul ghi rõ tên nghệ nhân Việt Nam từ năm Thái Hòa thứ 8 (1450).' }
      ],
      narration: 'Gốm hoa lam Chu Đậu (Hải Dương) thế kỷ XV là đỉnh cao của gốm sứ xuất khẩu Đại Việt trên Con đường Tơ lụa trên biển, hiện được trưng bày trang trọng tại hơn 45 bảo tàng danh tiếng trên toàn thế giới.',
      quiz: {
        q: 'Trung tâm sản xuất gốm hoa lam nổi tiếng thế kỷ XV của Đại Việt có sản phẩm xuất khẩu đi khắp Á – Âu là làng gốm nào ở Hải Dương?',
        opts: ['Gốm Chu Đậu (Nam Sách, Hải Dương)', 'Gốm Bàu Trúc (Ninh Thuận)', 'Gốm Biên Hòa (Đồng Nai)', 'Gốm Vĩnh Long'],
        ans: 0
      }
    },
    {
      id: 'vn-26', num: 26, origin: 'vietnam', eraGroup: 'dai-viet',
      title: 'Tượng Phật Bà Quan Âm Nghìn Mắt Nghìn Tay Chùa Bút Tháp',
      period: 'Năm Thịnh Đức thứ 4 (1656 – Thế kỷ XVII)',
      civilization: 'Điêu khắc Phật giáo Đại Việt thời Lê Trung Hưng',
      material: 'Gỗ mít sơn son thếp vàng',
      dimensions: 'Cao 370cm · Rộng 210cm · 42 tay lớn & 958 tay nhỏ',
      location: 'Chùa Bút Tháp (Thuận Thành, Bắc Ninh)',
      archetype: 'buddha', sketchfabUid: '33c2cd030e4a41cc9d6f275707ce05ec',
      hotspots: [
        { title: '01 · Vầng Hào Quang 958 Cánh Tay Nhỏ Có Mắt Trong Lòng Bàn Tay', desc: 'Tạo thành bánh xe ánh sáng từ bi soi thấu và cứu độ muôn loài khắp thế gian.' },
        { title: '02 · 11 Khuôn Mặt Phật Tầng Tháp Đỉnh Đầu', desc: 'Biểu trưng cho trí tuệ giác ngộ viên mãn, trên cùng là tượng Phật A Di Đà.' },
        { title: '03 · Quỷ Ô Độc Đội Tòa Sen Từ Dưới Biển Khơi', desc: 'Tác phẩm có ghi rõ danh tính tác giả: Trương tiên sinh tạo tác năm Bính Thân (1656).' }
      ],
      narration: 'Được nghệ nhân họ Trương chạm khắc hoàn thành năm 1656 tại chùa Bút Tháp (Bắc Ninh), pho tượng Quan Âm Thiên Thủ Thiên Nhãn là đỉnh cao tuyệt đối của nghệ thuật điêu khắc gỗ truyền thống Việt Nam.',
      quiz: {
        q: 'Kiệt tác Tượng Phật Bà Quan Âm Nghìn Mắt Nghìn Tay bằng gỗ sơn son thếp vàng (1656) được lưu giữ tại ngôi chùa nổi tiếng nào ở Bắc Ninh?',
        opts: ['Chùa Bút Tháp (Thuận Thành, Bắc Ninh)', 'Chùa Hương (Hà Nội)', 'Chùa Cầu (Hội An)', 'Chùa Thiên Mụ (Huế)'],
        ans: 0
      }
    },
    {
      id: 'vn-27', num: 27, origin: 'vietnam', eraGroup: 'dai-viet',
      title: 'Cửu Đỉnh Hoàng Cung Huế (Khắc Hình Ba Vùng Biển Quốc Gia)',
      period: 'Năm Minh Mạng thứ 16 – 18 (1835 – 1837)',
      civilization: 'Quần thể Di tích Cố đô Huế – Triều Nguyễn',
      material: 'Đồng thau đúc nổi 162 bức phù điêu non sông Đại Nam',
      dimensions: '9 đỉnh đồng nặng từ 1.935kg đến 2.601kg · Cao ~2,3m – 2,5m',
      location: 'Sân Thế Tổ Miếu – Đại Nội Huế (Thừa Thiên Huế)',
      archetype: 'cauldron', sketchfabUid: '4232bfc2e6544123852ef65b2b16f978',
      hotspots: [
        { title: '01 · Cao Đỉnh Khắc Hình "Đông Hải" (Biển Đông)', desc: 'Chạm nổi sóng nước Biển Đông trên đỉnh đồng trung tâm thờ vua Gia Long.' },
        { title: '02 · Nhân Đỉnh & Chương Đỉnh Khắc "Nam Hải" & "Tây Hải"', desc: 'Khẳng định chủ quyền lãnh hải liền một dải từ vịnh Bắc Bộ đến vịnh Thái Lan.' },
        { title: '03 · Di Sản Tư Liệu Thế Giới UNESCO (2024)', desc: '162 bức chạm nổi על 9 đỉnh đồng là bộ bách khoa toàn thư địa lý – sinh vật – chủ quyền Việt Nam.' }
      ],
      narration: 'Đúc dưới triều vua Minh Mạng (1835–1837), Cửu Đỉnh đặt trước Thế Tổ Miếu (Đại Nội Huế) khắc 162 hình ảnh núi sông, biển đảo, sản vật đất nước (đặc biệt là 3 vùng biển Đông Hải, Nam Hải, Tây Hải), vừa được UNESCO vinh danh là Di sản Tư liệu khu vực châu Á – Thái Bình Dương năm 2024.',
      quiz: {
        q: 'Trên Cửu Đỉnh ở Đại Nội Huế (đúc thời vua Minh Mạng, 1835–1837), hình ảnh nào được chạm khắc để khẳng định chủ quyền biển đảo của quốc gia?',
        opts: ['Ba vùng biển lớn: Đông Hải (Biển Đông), Nam Hải và Tây Hải', 'Sa mạc Sahara', 'Đỉnh núi Alps châu Âu', 'Sông Thames nước Anh'],
        ans: 0
      }
    },
    {
      id: 'vn-28', num: 28, origin: 'vietnam', eraGroup: 'dai-viet',
      title: 'Ấn Vàng "Hoàng Đế Chi Bảo" (Quốc Bảo Hồi Hương)',
      period: 'Ngày 4/2 năm Minh Mạng thứ 4 (1823)',
      civilization: 'Triều Nguyễn – Quốc gia Đại Nam',
      material: 'Vàng ròng mười tuổi đúc nguyên khối',
      dimensions: 'Cao 10,4cm · Mặt ấn vuông 13,8cm × 13,7cm · Nặng 10,78 kg vàng',
      location: 'Bảo tàng Hoàng gia Nam Hồng (Bắc Ninh, Việt Nam)',
      archetype: 'seal', sketchfabUid: '4232bfc2e6544123852ef65b2b16f978',
      hotspots: [
        { title: '01 · Quai Ấn Rồng Năm Móng Uốn Khúc', desc: 'Đầu rồng ngẩng cao, trán khắc chữ Vương (王), đuôi dựng đứng uy nghiêm.' },
        { title: '02 · Mặt Ấn Khắc 4 Chữ Triện "Hoàng Đế Chi Bảo"', desc: 'Dùng đóng trên các chiếu, dụ trọng đại nhất của hoàng triều.' },
        { title: '03 · Bảo Vật Hồi Hương Lịch Sử (11/2023)', desc: 'Chiếc ấn vàng trao trong lễ thoái vị ngày 30/8/1945 đã chính thức hồi hương về Việt Nam năm 2023.' }
      ],
      narration: 'Đúc năm 1823 dưới triều vua Minh Mạng với trọng lượng 10,78 kg vàng ròng, ấn "Hoàng Đế Chi Bảo" là chiếc kim bảo lớn và quan trọng nhất của vương triều Nguyễn. Ngày 30/8/1945 tại Ngọ Môn (Huế), vua Bảo Đại đã trao chiếc ấn này cùng kiếm báu cho đại diện Chính phủ Cách mạng lâm thời nước Việt Nam Dân chủ Cộng hòa, đánh dấu sự chấm dứt chế độ quân chủ hàng ngàn năm. Tháng 11/2023, bảo vật đã chính thức hồi hương về Tổ quốc.',
      quiz: {
        q: 'Chiếc ấn vàng "Hoàng Đế Chi Bảo" (đúc năm 1823 thời vua Minh Mạng, nặng 10,78 kg) gắn với sự kiện lịch sử trọng đại nào trong Cách mạng Tháng Tám năm 1945?',
        opts: ['Lễ thoái vị của vua Bảo Đại tại Ngọ Môn (Huế) ngày 30/8/1945, chấm dứt chế độ phong kiến Việt Nam', 'Hội nghị Diên Hồng năm 1285', 'Chiến thắng Rạch Gầm – Xoài Mút năm 1785', 'Hiệp định Genève năm 1954'],
        ans: 0
      }
    },
    {
      id: 'vn-29', num: 29, origin: 'vietnam', eraGroup: 'dai-viet',
      title: 'Mộc Bản Triều Nguyễn Khắc Chủ Quyền Hoàng Sa – Trường Sa',
      period: 'Thế kỷ XIX – đầu thế kỷ XX (1802 – 1945)',
      civilization: 'Quốc Sử Quán Triều Nguyễn',
      material: 'Gỗ thị, gỗ nha đồng khắc chữ Hán – Nôm ngược',
      dimensions: 'Kho 34.618 tấm mộc bản khắc hai mặt',
      location: 'Trung tâm Lưu trữ Quốc gia IV (Đà Lạt, Lâm Đồng)',
      archetype: 'stele', sketchfabUid: 'b5d78ecd5e62483192d7ccd193bc063b',
      hotspots: [
        { title: '01 · Khắc Chữ Ngược Tinh Xảo Trên Gỗ Thị', desc: 'Khi quét mực in lên giấy dó sẽ cho ra bản in chữ xuôi sắc nét tuyệt đối.' },
        { title: '02 · Đại Nam Thực Lục Ghi Chép Thủy Quân Hoàng Sa', desc: 'Ghi rõ việc vua Gia Long, Minh Mạng cử Đội Hoàng Sa và Đội Bắc Hải ra đo đạc, cắm mốc, dựng bia chủ quyền.' },
        { title: '03 · Di Sản Tư Liệu Thế Giới Đầu Tiên Của Việt Nam (2009)', desc: 'Bằng chứng pháp lý quốc tế đanh thép bảo vệ chủ quyền biển đảo Việt Nam.' }
      ],
      narration: '34.618 tấm Mộc bản Triều Nguyễn là Di sản Tư liệu Thế giới đầu tiên của Việt Nam được UNESCO ghi danh năm 2009, lưu giữ nguyên bản các bộ chính sử Đại Nam Thực Lục, Đại Nam Nhất Thống Chí ghi chép việc nhà nước Việt Nam thực thi chủ quyền liên tục tại quần đảo Hoàng Sa và Trường Sa.',
      quiz: {
        q: 'Bộ tư liệu khắc gỗ nào của Việt Nam đã được UNESCO công nhận là Di sản Tư liệu Thế giới đầu tiên vào năm 2009 và chứa nhiều bằng chứng chủ quyền Hoàng Sa – Trường Sa?',
        opts: ['Mộc bản Triều Nguyễn (34.618 tấm)', 'Bia đá Lăng Khải Định', 'Tranh Đông Hồ Bắc Ninh', 'Gốm sứ Bát Tràng'],
        ans: 0
      }
    },
    {
      id: 'vn-30', num: 30, origin: 'vietnam', eraGroup: 'can-hien-dai',
      title: 'Xe Tăng T-54B Số Hiệu 843 & Xe Đạp Thồ Điện Biên Phủ',
      period: 'Năm 1954 (Điện Biên Phủ) & Ngày 30/4/1975 (Chiến dịch Hồ Chí Minh)',
      civilization: 'Thời đại Hồ Chí Minh – Kháng chiến Giải phóng Dân tộc',
      material: 'Thép hợp kim quân sự',
      dimensions: 'Xe tăng T-54B nặng 36 tấn · Pháo chính 100mm',
      location: 'Bảo tàng Lịch sử Quân sự Việt Nam (Hà Nội)',
      archetype: 'tank', sketchfabUid: '1cc06836b5c64268b329a609241cfd0a',
      hotspots: [
        { title: '01 · Tháp Pháo Mang Số Hiệu 843 Lịch Sử', desc: 'Do Đại đội trưởng Bùi Quang Thận chỉ huy, húc vào cổng phụ Dinh Độc Lập trưa 30/4/1975.' },
        { title: '02 · Lá Cờ Giải Phóng Tung Bay Lúc 11h30 Ngày 30/4/1975', desc: 'Đánh dấu thắng lợi hoàn toàn của Chiến dịch Hồ Chí Minh, thống nhất Tổ quốc.' },
        { title: '03 · Bảo Vật Quốc Gia Đợt 1 (2012)', desc: 'Biểu tượng sức mạnh chiến tranh nhân dân và ý chí thống nhất non sông Việt Nam.' }
      ],
      narration: 'Trưa ngày 30/4/1975, xe tăng T-54B số hiệu 843 do đồng chí Bùi Quang Thận chỉ huy cùng xe tăng 390 đã tiến vào Dinh Độc Lập, cắm lá cờ Giải phóng trên nóc Dinh, kết thúc thắng lợi cuộc kháng chiến chống Mỹ cứu nước, thu non sông về một mối.',
      quiz: {
        q: 'Trưa ngày 30/4/1975, hai chiếc xe tăng nào của Quân Giải phóng đã húc cổng tiến vào Dinh Độc Lập, đánh dấu thắng lợi hoàn toàn của Chiến dịch Hồ Chí Minh?',
        opts: ['Xe tăng số hiệu 843 và 390', 'Xe tăng số hiệu 101 và 102', 'Xe tăng số hiệu 500 và 600', 'Xe tăng số hiệu 938 và 1077'],
        ans: 0
      }
    },

    // ================= II. 26 BẢO VẬT VĂN MINH THẾ GIỚI (LỊCH SỬ 10 · 11 · 12) =================
    {
      id: 'w-31', num: 31, origin: 'world', eraGroup: 'co-dai-the-gioi',
      title: 'Phiến Đá Rosetta (The Rosetta Stone)',
      period: 'Năm 196 TCN (Triều đại Ptolemy V)',
      civilization: 'Văn minh Ai Cập Cổ đại',
      material: 'Đá Granodiorite đen khắc 3 hệ chữ viết',
      dimensions: 'Cao 112,3cm · Rộng 75,7cm · Dày 28,4cm · Nặng 760kg',
      location: 'Bảo tàng Anh (The British Museum, London)',
      archetype: 'stele', sketchfabUid: '1e03509704a3490e99a173e53b93e282',
      hotspots: [
        { title: '01 · Phần Trên: 14 Dòng Chữ Tượng Hình Ai Cập (Hieroglyphs)', desc: 'Hệ chữ thiêng khắc trong đền đài các Pharaoh suốt hơn 3.000 năm.' },
        { title: '02 · Phần Giữa: 32 Dòng Chữ Bình Dân Ai Cập (Demotic)', desc: 'Chữ viết hành chính thông dụng của người Ai Cập thời hậu kỳ.' },
        { title: '03 · Phần Dưới: 54 Dòng Chữ Hy Lạp Cổ Đại', desc: 'Nhờ đối chiếu với chữ Hy Lạp, học giả Champollion năm 1822 đã giải mã thành công chữ tượng hình Ai Cập.' }
      ],
      narration: 'Khắc năm 196 TCN và được phát hiện năm 1799 tại thị trấn Rashid (Rosetta, Ai Cập), Phiến đá Rosetta ghi cùng một sắc lệnh của Pharaoh Ptolemy V bằng 3 loại chữ viết. Đây là chiếc chìa khóa vĩ đại nhất giúp nhân loại giải mã được chữ tượng hình và mở ra toàn bộ lịch sử Văn minh Ai Cập cổ đại (Chủ đề 3 – Lịch sử 10).',
      quiz: {
        q: 'Nhờ đặc điểm nào trên Phiến đá Rosetta (196 TCN) mà các nhà khoa học đã giải mã thành công hệ chữ tượng hình của Ai Cập cổ đại?',
        opts: ['Khắc cùng một nội dung sắc lệnh bằng 3 hệ chữ: Tượng hình Ai Cập, chữ Demotic và chữ Hy Lạp cổ', 'Có kèm băng ghi âm giọng nói cổ đại', 'Được viết bằng tiếng Anh hiện đại', 'Chỉ khắc các con số thập phân'],
        ans: 0
      }
    },
    {
      id: 'w-32', num: 32, origin: 'world', eraGroup: 'co-dai-the-gioi',
      title: 'Mặt Nạ Vàng Pharaoh Tutankhamun',
      period: 'Khoảng năm 1323 TCN (Vương triều thứ 18)',
      civilization: 'Văn minh Ai Cập Cổ đại',
      material: 'Vàng ròng nguyên chất khảm đá Lapis Lazuli, Thạch anh & Hắc diện thạch',
      dimensions: 'Cao 54cm · Rộng 39,3cm · Nặng 10,23 kg vàng',
      location: 'Bảo tàng Ai Cập (Cairo, Ai Cập)',
      archetype: 'mask', sketchfabUid: '4d5723e76ef446daabc293ce8fc332b8',
      hotspots: [
        { title: '01 · Rắn Hổ Mang Wadjet & Kền Kền Nekhbet Trên Trán', desc: 'Biểu tượng quyền lực tối cao thống nhất Thượng Ai Cập và Hạ Ai Cập.' },
        { title: '02 · Khăn Trùm Đầu Nemes Sọc Vàng – Xanh Lapis', desc: 'Chế tác từ hai tấm vàng ròng ghép liền và đá lưu ly xanh thẫm.' },
        { title: '03 · Chòm Râu Tết Thần Thánh Osiris', desc: 'Thể hiện Pharaoh đã hóa thân thành thần Osiris bất tử nơi cõi vĩnh hằng.' }
      ],
      narration: 'Được nhà khảo cổ Howard Carter tìm thấy năm 1922 trong lăng mộ KV62 tại Thung lũng các vị Vua, Mặt nạ vàng của Pharaoh trẻ tuổi Tutankhamun là biểu tượng lộng lẫy nhất của kỹ thuật kim hoàn và tục ướp xác Ai Cập cổ đại.',
      quiz: {
        q: 'Hai linh vật gắn trên trán Mặt nạ vàng Pharaoh Tutankhamun (Rắn hổ mang và Chim kền kền) biểu trưng cho điều gì?',
        opts: ['Quyền lực tối cao của Pharaoh cai trị cả Hạ Ai Cập và Thượng Ai Cập', 'Biểu tượng của mùa đông và mùa hè', 'Biểu tượng của thương mại đường biển', 'Biểu tượng của nền cộng hòa La Mã'],
        ans: 0
      }
    },
    {
      id: 'w-33', num: 33, origin: 'world', eraGroup: 'co-dai-the-gioi',
      title: 'Tượng Bán Thân Hoàng Hậu Nefertiti',
      period: 'Năm 1345 TCN (Nghệ nhân điêu khắc Thutmose)',
      civilization: 'Văn minh Ai Cập Cổ đại (Thời kỳ Amarna)',
      material: 'Đá vôi phủ thạch cao tô màu tự nhiên',
      dimensions: 'Cao 48cm · Nặng 20kg',
      location: 'Bảo tàng Neues (Berlin, Đức)',
      archetype: 'statue', sketchfabUid: 'ce5b14926e494558ab584375a8d63ca7',
      hotspots: [
        { title: '01 · Vương Miện Xanh Cao Độc Bản', desc: 'Vương miện phẳng đỉnh quấn dải băng vàng và hồng ngọc Hoàng gia.' },
        { title: '02 · Tỷ Lệ Giải Phẫu Khuôn Mặt Hoàn Mỹ', desc: 'Cần cổ cao thanh thoát, xương gò má cân đối với màu sắc nguyên bản suốt 3.300 năm.' },
        { title: '03 · Con Mắt Khảm Tinh Thể Thạch Anh', desc: 'Con mắt phải khảm thạch anh trong suốt gắn sáp ong đen sống động như người thật.' }
      ],
      narration: 'Được nhà điêu khắc hoàng gia Thutmose chế tác năm 1345 TCN, tượng bán thân Hoàng hậu Nefertiti (chính cung của Pharaoh Akhenaten) là kiệt tác mỹ thuật tả thực xuất sắc nhất của thế giới cổ đại phương Đông.',
      quiz: {
        q: 'Tượng bán thân Hoàng hậu Nefertiti (1345 TCN) thuộc nền văn minh cổ đại nào?',
        opts: ['Văn minh Ai Cập cổ đại', 'Văn minh Hy Lạp cổ đại', 'Văn minh Maya', 'Văn minh Phục Hưng Ý'],
        ans: 0
      }
    },
    {
      id: 'w-34', num: 34, origin: 'world', eraGroup: 'co-dai-the-gioi',
      title: 'Quần Thể Đại Kim Tự Tháp Giza & Tượng Nhân Sư Sphinx',
      period: 'Khoảng năm 2580 – 2560 TCN (Pharaoh Khufu)',
      civilization: 'Văn minh Ai Cập Cổ đại',
      material: '2,3 triệu khối đá vôi & đá granite (mỗi khối nặng 2,5 – 15 tấn)',
      dimensions: 'Cao nguyên bản 146,6m · Cạnh đáy 230,3m',
      location: 'Cao nguyên Giza (Ngoại ô Cairo, Ai Cập)',
      archetype: 'pyramid', sketchfabUid: '710ce0d3291f4e0ca054482de637028c',
      hotspots: [
        { title: '01 · Đỉnh Chóp Hướng Chính Xác 4 Phương Đông – Tây – Nam – Bắc', desc: 'Sai số góc phương vị chỉ chưa tới 0,05 độ – thành tựu toán học và thiên văn siêu việt.' },
        { title: '02 · Buồng Lăng Mộ Đá Granite Đỏ Của Pharaoh Khufu', desc: 'Các dầm đá trần nặng tới 80 tấn được nâng lên độ cao hơn 40m.' },
        { title: '03 · Tượng Nhân Sư (Great Sphinx) Canh Giữ Phía Đông', desc: 'Đầu người mang trí tuệ Pharaoh, mình sư tử dài 73m tạc từ một khối đá tự nhiên.' }
      ],
      narration: 'Đại Kim tự tháp Khufu tại Giza là công trình duy nhất trong 7 Kỳ quan Thế giới Cổ đại còn tồn tại nguyên vẹn đến ngày nay, minh chứng cho trình độ hình học, cơ học và tổ chức xã hội phi thường của cư dân Ai Cập cổ đại bên dòng sông Nile.',
      quiz: {
        q: 'Việc xây dựng thành công các Kim tự tháp vĩ đại ở Ai Cập cổ đại phản ánh sự phát triển rực rỡ nhất của những lĩnh vực khoa học tự nhiên nào?',
        opts: ['Toán học (Hình học), Thiên văn học và Cơ học kiến trúc', 'Điện tử viễn thông và Hàng không', 'Công nghệ sinh học phân tử', 'Động cơ đốt trong'],
        ans: 0
      }
    },
    {
      id: 'w-35', num: 35, origin: 'world', eraGroup: 'co-dai-the-gioi',
      title: 'Bia Đá Bộ Luật Hammurabi (Code of Hammurabi)',
      period: 'Khoảng năm 1750 TCN',
      civilization: 'Văn minh Lưỡng Hà Cổ đại (Đế chế Cổ Babylon)',
      material: 'Đá Bazan đen nguyên khối khắc chữ hình nêm (Cuneiform)',
      dimensions: 'Cao 225cm · Chu vi đáy 190cm · 282 điều luật',
      location: 'Bảo tàng Louvre (Paris, Pháp)',
      archetype: 'obelisk', sketchfabUid: '3d89a3b1ffc24f75b4ce08415a289bce',
      hotspots: [
        { title: '01 · Phù Điêu Đỉnh Bia: Thần Mặt Trời Shamash Trao Quyền Trượng', desc: 'Vua Hammurabi đứng trang nghiêm nhận biểu tượng công lý từ Thần Mặt Trời và Công Lý Shamash.' },
        { title: '02 · 282 Điều Luật Khắc Bằng Chữ Hình Nêm (Tiết Hình)', desc: 'Quy định chi tiết về hình sự, dân sự, hôn nhân, thương mại, đất đai và trách nhiệm y khoa – xây dựng.' },
        { title: '03 · Bộ Luật Thành Văn Hoàn Chỉnh Sớm Nhất Nhân Loại', desc: 'Đặt nền móng cho tư tưởng nhà nước cai trị bằng pháp luật công khai.' }
      ],
      narration: 'Bia đá Bộ luật Hammurabi (khoảng 1750 TCN) của vương quốc Babylon cổ đại ở lưu vực hai sông Tigris và Euphrates là bộ luật thành văn hoàn chỉnh cổ nhất của lịch sử nhân loại còn lưu giữ được, được khắc bằng hệ chữ hình nêm (Cuneiform).',
      quiz: {
        q: 'Bộ luật Hammurabi (gồm 282 điều luật khắc trên bia đá bazan đen) là thành tựu pháp luật tiêu biểu của nền văn minh nào?',
        opts: ['Văn minh Lưỡng Hà cổ đại (Babylon)', 'Văn minh Hy Lạp cổ đại', 'Văn minh Ấn Độ cổ đại', 'Văn minh Inca'],
        ans: 0
      }
    },
    {
      id: 'w-36', num: 36, origin: 'world', eraGroup: 'co-dai-the-gioi',
      title: 'Trụ Đất Nung Cyrus Đại Đế (The Cyrus Cylinder)',
      period: 'Năm 539 TCN',
      civilization: 'Đế chế Ba Tư Cổ đại (Achaemenid)',
      material: 'Đất sét nung khắc chữ hình nêm Akkad',
      dimensions: 'Dài 22,5cm · Đường kính 10cm',
      location: 'Bảo tàng Anh (The British Museum, London)',
      archetype: 'jar', sketchfabUid: '09ec072aaa974c31a0d486e60dc18196',
      hotspots: [
        { title: '01 · Sắc Lệnh Tự Do Tín Ngưỡng & Hồi Hương Của Cyrus Đại Đế', desc: 'Cho phép các dân tộc bị bắt làm nô lệ ở Babylon được trở về quê hương và tự do thờ phụng.' },
        { title: '02 · Chữ Hình Nêm Khắc Xoay Tròn Quanh Thân Trụ', desc: 'Ghi chép chính sách cai trị khoan dung, tôn trọng đa văn hóa.' },
        { title: '03 · Bản Tuyên Ngôn Nhân Quyền Đầu Tiên Của Nhân Loại', desc: 'Liên Hợp Quốc năm 1971 đã dịch văn bản trên trụ này ra 6 ngôn ngữ chính thức của LHQ.' }
      ],
      narration: 'Được ban hành năm 539 TCN bởi Hoàng đế Ba Tư Cyrus Đại Đế sau khi tiến vào Babylon, Trụ đất nung Cyrus được Liên Hợp Quốc tôn vinh là "Bản tuyên ngôn Nhân quyền cổ đại đầu tiên trong lịch sử thế giới".',
      quiz: {
        q: 'Trụ đất nung Cyrus (539 TCN) của Ba Tư cổ đại được Liên Hợp Quốc đánh giá là văn kiện mở đầu cho truyền thống nào của nhân loại?',
        opts: ['Tuyên ngôn cổ đại đầu tiên về quyền con người và tự do tín ngưỡng', 'Bản vẽ kỹ thuật chế tạo tàu thủy', 'Quy tắc thi đấu bóng đá', 'Bảng tuần hoàn hóa học'],
        ans: 0
      }
    },
    {
      id: 'w-37', num: 37, origin: 'world', eraGroup: 'co-dai-the-gioi',
      title: 'Đỉnh Đồng Hậu Mẫu Mậu & Tôn Đồng Thương – Chu',
      period: 'Thế kỷ XII TCN (Cuối thời nhà Thương)',
      civilization: 'Văn minh Trung Hoa Cổ đại (Lưu vực Hoàng Hà)',
      material: 'Đồng thanh đúc nổi hoa văn Thao Thiết',
      dimensions: 'Cao 133cm · Dài 110cm · Rộng 79cm · Nặng 832,84 kg',
      location: 'Bảo tàng Quốc gia Trung Quốc (Bắc Kinh)',
      archetype: 'cauldron', sketchfabUid: 'ca77ae1351ca4b1c9a7d403e09e1c4af',
      hotspots: [
        { title: '01 · Hiện Vật Đồng Đúc Nặng Nhất Thế Giới Cổ Đại (832,84 kg)', desc: 'Cần tới hơn 1.000 thợ đúc đồng và hàng chục lò nấu đồng hoạt động đồng thời.' },
        { title: '02 · Chữ Giáp Cốt & Kim Văn Đúc Trong Lòng Đỉnh', desc: 'Khắc 3 chữ "Hậu Mẫu Mậu" để vua nhà Thương tưởng niệm mẫu hậu.' },
        { title: '03 · Hoa Văn Linh Thú Thao Thiết & Quỳ Long', desc: 'Biểu tượng quyền lực thần quyền và vương quyền tối thượng thời Thương – Chu.' }
      ],
      narration: 'Nghệ thuật đúc đồ đồng thanh (Đỉnh đồng, Tôn đồng) cùng hệ chữ Giáp Cốt thời Thương – Chu là thành tựu rực rỡ mở đầu cho nền Văn minh Trung Hoa cổ – trung đại (Chủ đề 3 – Lịch sử 10).',
      quiz: {
        q: 'Hệ chữ viết cổ khắc trên mai rùa, xương thú và đúc trên các đỉnh đồng thời nhà Thương ở Trung Quốc cổ đại được gọi là gì?',
        opts: ['Chữ Giáp cốt và Kim văn', 'Chữ Phạn (Sanskrit)', 'Chữ La-tinh', 'Chữ Quốc ngữ'],
        ans: 0
      }
    },
    {
      id: 'w-38', num: 38, origin: 'world', eraGroup: 'co-dai-the-gioi',
      title: 'Chiến Binh Đất Nung Tần Thủy Hoàng (Terracotta Warrior)',
      period: 'Khoảng năm 210 TCN (Triều đại nhà Tần)',
      civilization: 'Văn minh Trung Hoa Cổ – Trung đại',
      material: 'Đất sét nung kích thước người thật (8.000 tượng không khuôn mặt nào giống nhau)',
      dimensions: 'Cao 175cm – 195cm · Nặng 135kg – 300kg/tượng',
      location: 'Bảo tàng Lăng mộ Tần Thủy Hoàng (Tây An, Thiểm Tây, Trung Quốc)',
      archetype: 'warrior', sketchfabUid: '8fd9421a512745ddbe6abb31c1425017',
      hotspots: [
        { title: '01 · Gương Mặt Độc Bản Trong 8.000 Chiến Binh', desc: 'Mỗi bức tượng có nét mặt, râu tóc, thần thái hoàn toàn khác biệt như chân dung người thật.' },
        { title: '02 · Áo Giáp Phiến Đá & Búi Tóc Phân Cấp Quân Hàm', desc: 'Kiểu mũ, búi tóc và vảy giáp cho biết chính xác cấp bậc Tướng quân, Bộ binh, Cung thủ hay Kỵ binh.' },
        { title: '03 · Binh Khí Đồng Mạ Crom Chống Gỉ Suốt 2.200 Năm', desc: 'Kiếm và mũi tên đồng trong hầm mộ được xử lý bề mặt crom không hề han gỉ.' }
      ],
      narration: 'Phát hiện năm 1974 tại Tây An, Đội quân đất nung hơn 8.000 chiến binh, chiến mã và xe ngựa đồng canh giữ lăng mộ Hoàng đế đầu tiên thống nhất Trung Hoa Tần Thủy Hoàng là kỳ quan khảo cổ học vĩ đại của thế giới.',
      quiz: {
        q: 'Đội quân hơn 8.000 chiến binh đất nung kích thước người thật tại Tây An (Trung Quốc) được chế tác dưới triều đại của vị hoàng đế nào?',
        opts: ['Tần Thủy Hoàng (Năm 221 – 210 TCN)', 'Đường Thái Tông', 'Khang Hy', 'Càn Long'],
        ans: 0
      }
    },
    {
      id: 'w-39', num: 39, origin: 'world', eraGroup: 'co-dai-the-gioi',
      title: 'Trụ Đá Hoàng Đế Ashoka & Đài Sư Tử Sarnath',
      period: 'Khoảng năm 250 TCN (Vương triều Maurya)',
      civilization: 'Văn minh Ấn Độ Cổ đại',
      material: 'Đá sa thạch Chunar đánh bóng như gương',
      dimensions: 'Đài sư tử cao 215cm · 4 sư tử quay về 4 hướng',
      location: 'Bảo tàng Khảo cổ Sarnath (Ấn Độ)',
      archetype: 'obelisk', sketchfabUid: '0901be85f10845dcb9764cdce9086c7d',
      hotspots: [
        { title: '01 · Bốn Con Sư Tử Đấu Lưng Gầm Vang Chánh Pháp', desc: 'Tượng trưng cho lời dạy từ bi và hòa bình của Đức Phật lan tỏa ra bốn phương.' },
        { title: '02 · Bánh Xe Pháp Luân (Ashoka Chakra) 24 Nan Hoa', desc: 'Biểu tượng hiện được đặt ở chính giữa Quốc kỳ và trên Quốc huy của Cộng hòa Ấn Độ.' },
        { title: '03 · Chữ Khắc Brahmi Kêu Gọi Bất Bạo Động (Ahimsa)', desc: 'Hoàng đế Ashoka từ bỏ chiến tranh chinh phạt, lấy Phật giáo và lòng nhân ái trị quốc.' }
      ],
      narration: 'Được Hoàng đế Ashoka (vương triều Maurya) dựng tại vườn Lộc Uyển (Sarnath – nơi Đức Phật thuyết pháp lần đầu tiên), Đài sư tử trụ đá Ashoka là kiệt tác điêu khắc tiêu biểu của Văn minh Ấn Độ cổ đại và nay là Quốc huy của Ấn Độ.',
      quiz: {
        q: 'Trụ đá Ashoka với hình tượng 4 con sư tử và bánh xe Pháp luân tại Sarnath gắn liền với sự phát triển và lan tỏa của tôn giáo lớn nào ra đời tại Ấn Độ cổ đại?',
        opts: ['Phật giáo', 'Cơ Đốc giáo', 'Thần đạo Nhật Bản', 'Nho giáo'],
        ans: 0
      }
    },
    {
      id: 'w-40', num: 40, origin: 'world', eraGroup: 'co-dai-the-gioi',
      title: 'Phù Điêu Đền Parthenon & Thức Cột Doric Athens',
      period: 'Năm 447 – 432 TCN (Thời kỳ Pericles – Điêu khắc gia Phidias)',
      civilization: 'Văn minh Hy Lạp Cổ đại (Thành bang dân chủ Athens)',
      material: 'Đá cẩm thạch trắng Pentelic',
      dimensions: 'Đền dài 69,5m · Rộng 30,9m · 46 cột đá cẩm thạch Doric',
      location: 'Đồi Acropolis (Athens, Hy Lạp) & Bảo tàng Anh',
      archetype: 'stele', sketchfabUid: 'e6775d43c71a4c41a07c813d8efdfdb1',
      hotspots: [
        { title: '01 · Tỷ Lệ Vàng Toán Học (Golden Ratio 1:1.618)', desc: 'Các cột đá được gọt hơi phình nhẹ ở giữa để tạo cảm giác thẳng tắp hoàn hảo trước mắt người nhìn.' },
        { title: '02 · Dải Phù Điêu Lễ Rước Panathenaic Dài 160m', desc: 'Chạm khắc 378 nhân vật và hơn 200 chiến mã sống động tôn vinh nữ thần trí tuệ Athena.' },
        { title: '03 · Biểu Tượng Nền Dân Chủ Chủ Nô Athens', desc: 'Kết tinh đỉnh cao kiến trúc, triết học và nghệ thuật công dân Hy Lạp cổ đại.' }
      ],
      narration: 'Đền Parthenon trên đồi Acropolis (Athens) do kiến trúc sư Ictinus, Callicrates và nhà điêu khắc Phidias kiến tạo thế kỷ V TCN là biểu tượng vĩnh cửu của nền Văn minh Hy Lạp cổ đại – cái nôi của văn minh phương Tây (Chủ đề 3 – Lịch sử 10).',
      quiz: {
        q: 'Đền Parthenon trên đồi Acropolis là kiệt tác kiến trúc cẩm thạch tiêu biểu của thành bang nào trong nền văn minh Hy Lạp cổ đại?',
        opts: ['Thành bang Athens', 'Thành bang Babylon', 'Thành phố Tokyo', 'Thành Trường An'],
        ans: 0
      }
    },
    {
      id: 'w-41', num: 41, origin: 'world', eraGroup: 'co-dai-the-gioi',
      title: 'Tượng Lực Sĩ Ném Đĩa (Discobolus – Myron)',
      period: 'Khoảng năm 460 – 450 TCN',
      civilization: 'Văn minh Hy Lạp Cổ đại (Tinh thần Thế vận hội Olympic)',
      material: 'Đá cẩm thạch (bản sao La Mã từ nguyên bản đồng của Myron)',
      dimensions: 'Cao 155cm',
      location: 'Bảo tàng Quốc gia La Mã (Rome) & Bảo tàng Anh',
      archetype: 'statue', sketchfabUid: 'a898227dba0f44299ee2b8f2acaab469',
      hotspots: [
        { title: '01 · Khoảnh Khắc Nén Lực Đỉnh Điểm ("Rhythmos")', desc: 'Cơ thể vận động viên xoắn lại như một cánh cung căng hết cỡ ngay trước giây phút vung đĩa.' },
        { title: '02 · Chuẩn Mực Giải Phẫu Học Con Người', desc: 'Tôn vinh vẻ đẹp thể chất kết hợp trí tuệ hài hòa của con người tự do.' },
        { title: '03 · Tinh Thần Thế Vận Hội Olympic Cổ Đại (776 TCN)', desc: 'Trong thời gian diễn ra Olympic, mọi cuộc chiến tranh giữa các thành bang Hy Lạp đều phải tạm ngừng.' }
      ],
      narration: 'Tác phẩm "Lực sĩ ném đĩa" (Discobolus) của danh họa – nhà điêu khắc Myron là biểu tượng bất hủ của nghệ thuật điêu khắc cổ điển Hy Lạp và tinh thần Thế vận hội Olympic ra đời từ năm 776 TCN.',
      quiz: {
        q: 'Bức tượng "Lực sĩ ném đĩa" (Discobolus) của nhà điêu khắc Myron thể hiện đặc trưng nổi bật nào của nghệ thuật điêu khắc Hy Lạp cổ đại?',
        opts: ['Đạt tới chuẩn mực hoàn hảo về giải phẫu cơ thể người và tôn vinh vẻ đẹp con người trong vận động', 'Chỉ chạm khắc các hình khối trừu tượng không có hình người', 'Chế tác hoàn toàn bằng nhựa tổng hợp', 'Mô tả các cỗ máy công nghiệp'],
        ans: 0
      }
    },
    {
      id: 'w-42', num: 42, origin: 'world', eraGroup: 'co-dai-the-gioi',
      title: 'Tượng Thần Vệ Nữ (Venus de Milo / Aphrodite)',
      period: 'Khoảng năm 130 – 100 TCN (Alexandros xứ Antioch)',
      civilization: 'Văn minh Hy Lạp thời kỳ Hellenistic',
      material: 'Đá cẩm thạch trắng đảo Paros',
      dimensions: 'Cao 204cm',
      location: 'Bảo tàng Louvre (Paris, Pháp)',
      archetype: 'statue', sketchfabUid: 'c78940a56b7f4dd798bb57d629a450ee',
      hotspots: [
        { title: '01 · Thế Đứng Contrapposto Uyển Chuyển Hình Chữ S', desc: 'Trọng lượng dồn lên một chân tạo đường cong tự nhiên, thanh thoát tuyệt mỹ.' },
        { title: '02 · Sự Tương Phản Giữa Làn Da Nhẵn Mịn & Nếp Vải Đổ', desc: 'Bề mặt đá cẩm thạch được mài bóng như làn da sống động đối lập với nếp khăn quấn sâu.' },
        { title: '03 · Vẻ Đẹp Vượt Thời Gian Dù Khuyết Đôi Tay', desc: 'Phát hiện năm 1820 trên đảo Milos, trở thành một trong 3 báu vật lớn nhất Bảo tàng Louvre.' }
      ],
      narration: 'Tượng Thần Vệ Nữ (Aphrodite của đảo Milos) cao hơn 2 mét bằng đá cẩm thạch trắng là đỉnh cao của nghệ thuật điêu khắc Hy Lạp cổ đại tôn vinh vẻ đẹp hài hòa, nhân bản của con người.',
      quiz: {
        q: 'Tượng Thần Vệ Nữ (Venus de Milo) và Tượng Lực sĩ ném đĩa hiện là những kiệt tác điêu khắc tiêu biểu của nền văn minh nào?',
        opts: ['Văn minh Hy Lạp cổ đại', 'Văn minh Lưỡng Hà', 'Văn minh sông Ấn', 'Văn minh Bắc Âu'],
        ans: 0
      }
    },
    {
      id: 'w-43', num: 43, origin: 'world', eraGroup: 'co-dai-the-gioi',
      title: 'Tượng Nữ Thần Chiến Thắng Samothrace (Nike of Samothrace)',
      period: 'Khoảng năm 190 TCN',
      civilization: 'Văn minh Hy Lạp Cổ đại',
      material: 'Đá cẩm thạch trắng Paros & Đá xám đảo Rhodes',
      dimensions: 'Cao 244cm (cả bệ mũi chiến thuyền cao 557cm)',
      location: 'Bảo tàng Louvre (Paris, Pháp)',
      archetype: 'statue', sketchfabUid: '5db0011950e942f3ba4c2ef0b7b535a9',
      hotspots: [
        { title: '01 · Đôi Cánh Đại Bàng Sải Rộng Đón Gió Biển', desc: 'Nữ thần Nike vừa đáp xuống mũi chiến thuyền giữa cơn gió biển Aegean lồng lộng.' },
        { title: '02 · Kỹ Thuật Chạm "Vải Ướt" (Wet Drapery) Đỉnh Cao', desc: 'Lớp áo đá cẩm thạch mỏng như lụa ướt bó sát cơ thể đang lao về phía trước.' },
        { title: '03 · Kỷ Niệm Chiến Thắng Thủy Chiến Cổ Đại', desc: 'Đặt trên bệ đá tạc hình mũi chiến hạm Hy Lạp vượt sóng.' }
      ],
      narration: 'Tượng Nữ thần Chiến thắng Samothrace (190 TCN) đứng kiêu hãnh trên mũi chiến thuyền đá cẩm thạch là kiệt tác giàu kịch tính và chuyển động bậc nhất của điêu khắc Hy Lạp cổ đại.',
      quiz: {
        q: 'Bệ đỡ của bức tượng "Nữ thần Chiến thắng Samothrace" (Bảo tàng Louvre) được tạc theo hình dáng của vật thể nào để kỷ niệm một trận thắng trên biển?',
        opts: ['Mũi một chiếc chiến thuyền cổ đại', 'Một chiếc xe tăng', 'Một ngọn tháp chuông', 'Một cỗ máy dệt'],
        ans: 0
      }
    },
    {
      id: 'w-44', num: 44, origin: 'world', eraGroup: 'co-dai-the-gioi',
      title: 'Đấu Trường La Mã Colosseum & Mũ Giáp Bách Phu Trưởng',
      period: 'Năm 70 – 80 SCN (Hoàng đế Vespasian & Titus)',
      civilization: 'Văn minh La Mã Cổ đại (Đế chế La Mã)',
      material: 'Đá Travertine, gạch nung và Bê tông La Mã (Opus Caementicium)',
      dimensions: 'Chu vi 527m · Cao 48m · Sức chứa 50.000 – 80.000 khán giả',
      location: 'Thủ đô Rome (Italia)',
      archetype: 'colosseum', sketchfabUid: '544c64b6445e4899a17350c949b7766a',
      hotspots: [
        { title: '01 · Hệ Thống 80 Cổng Vòm Cuốn & Bê Tông La Mã', desc: 'Phát minh bê tông núi lửa và kết cấu mái vòm giúp 50.000 người thoát hiểm chỉ trong 15 phút.' },
        { title: '02 · Kết Hợp 3 Thức Cột Cổ Điển (Doric – Ionic – Corinthian)', desc: 'Ba tầng vòm mặt đứng xếp theo thứ tự thức cột từ khỏe khoắn đến hoa mỹ.' },
        { title: '03 · Hệ Thống Hầm Ngầm Hypogeum 2 Tầng Dưới Sàn Đấu', desc: 'Gồm 80 thang máy ròng rọc cơ khí đưa võ sĩ và thú dữ lên sàn đấu.' }
      ],
      narration: 'Đấu trường Colosseum tại Rome (hoàn thành năm 80 SCN) là biểu tượng kỹ thuật xây dựng vĩ đại của Văn minh La Mã cổ đại nhờ hai phát minh đột phá: kỹ thuật xây Vòm cuốn chịu lực và Bê tông La Mã (Chủ đề 3 – Lịch sử 10).',
      quiz: {
        q: 'Hai phát minh kỹ thuật xây dựng đột phá nào của người La Mã cổ đại đã giúp họ kiến tạo nên những công trình khổng lồ như Đấu trường Colosseum và hệ thống cầu dẫn nước?',
        opts: ['Kỹ thuật kết cấu Vòm cuốn và Bê tông La Mã', 'Khung thép hàn điện và kính cường lực', 'Gỗ ép công nghiệp và nhựa PVC', 'In 3D polymer'],
        ans: 0
      }
    },
    {
      id: 'w-45', num: 45, origin: 'world', eraGroup: 'trung-can-dai-the-gioi',
      title: 'Quần Thể Đền Angkor Wat & Phù Điêu Khuấy Biển Sữa',
      period: 'Nửa đầu thế kỷ XII (Vua Suryavarman II, 1113 – 1150)',
      civilization: 'Văn minh Đông Nam Á Cổ – Trung đại (Đế chế Khmer)',
      material: 'Hơn 5 triệu tấn đá sa thạch và đá ong ghép mộng không chất kết dính',
      dimensions: 'Diện tích 162,6 ha · Tháp trung tâm cao 65m',
      location: 'Siem Reap (Campuchia)',
      archetype: 'pagoda', sketchfabUid: '2f37c0c718e94a3197fe1be75f927d7e',
      hotspots: [
        { title: '01 · 5 Ngọn Tháp Búp Sen Mô Phỏng Núi Vũ Trụ Meru', desc: 'Kiến trúc đền-núi đối xứng hoàn hảo phản ánh vũ trụ quan Ấn Độ giáo và Phật giáo.' },
        { title: '02 · Hành Lang Phù Điêu Đá Sa Thạch Dài Hơn 800m', desc: 'Chạm khắc sử thi Ramayana, Mahabharata và đại cảnh Khuấy Biển Sữa.' },
        { title: '03 · Hệ Thống Hào Nước Khổng Lồ Điều Tiết Thủy Lợi', desc: 'Vừa là hào lũy bảo vệ, vừa là hồ chứa nước tưới tiêu cho nền nông nghiệp lúa nước Angkor.' }
      ],
      narration: 'Đền Angkor Wat (Campuchia, thế kỷ XII) là công trình tôn giáo lớn nhất thế giới và là đỉnh cao kiến trúc đá của Văn minh Đông Nam Á thời kỳ cổ – trung đại (Chủ đề 5 – Lịch sử 10).',
      quiz: {
        q: 'Quần thể đền Angkor Wat (thế kỷ XII, Campuchia) là thành tựu kiến trúc – điêu khắc tiêu biểu của khu vực văn minh nào trong Chương trình Lịch sử 10?',
        opts: ['Văn minh Đông Nam Á thời kỳ cổ – trung đại', 'Văn minh Bắc Âu', 'Văn minh Tây Âu thời Phục Hưng', 'Văn minh Bắc Mỹ'],
        ans: 0
      }
    },
    {
      id: 'w-46', num: 46, origin: 'world', eraGroup: 'trung-can-dai-the-gioi',
      title: 'Đại Bảo Tháp Phật Giáo Borobudur',
      period: 'Thế kỷ VIII – IX (Vương triều Sailendra)',
      civilization: 'Văn minh Đông Nam Á Hải đảo (Java, Indonesia)',
      material: '2 triệu khối đá núi lửa Andesite xám ghép khít',
      dimensions: 'Cạnh đáy 123m × 123m · Cao 35m · 504 tượng Phật & 72 tháp chuông',
      location: 'Magelang, Trung Java (Indonesia)',
      archetype: 'pagoda', sketchfabUid: '0901be85f10845dcb9764cdce9086c7d',
      hotspots: [
        { title: '01 · Cấu Trúc Mandala 3 Tầng Vũ Trụ Phật Giáo', desc: 'Từ Dục giới (Kamadhatu), Sắc giới (Rupadhatu) lên Vô sắc giới (Arupadhatu – Niết bàn).' },
        { title: '02 · 2.672 Tấm Phù Điêu Đá Kể Chuyện Tiền Thân Đức Phật', desc: 'Trong đó có chạm khắc hình những con tàu buồm lớn vượt biển của cư dân Đông Nam Á cổ.' },
        { title: '03 · 72 Tháp Chuông Đá Chứa Tượng Phật Ngồi Thiền', desc: 'Xoay quanh đại bảo tháp trung tâm trên đỉnh đồi Kedu.' }
      ],
      narration: 'Được xây dựng vào thế kỷ VIII–IX dưới vương triều Sailendra trên đảo Java (Indonesia), Borobudur là ngôi đền Phật giáo lớn nhất thế giới, minh chứng cho sự tiếp biến sáng tạo văn hóa Ấn Độ của cư dân Đông Nam Á.',
      quiz: {
        q: 'Ngôi đền – tháp Phật giáo lớn nhất thế giới được xây dựng vào thế kỷ VIII – IX trên đảo Java (Indonesia) là công trình nào?',
        opts: ['Đại bảo tháp Borobudur', 'Chùa Vàng Kyoto', 'Tháp nghiêng Pisa', 'Đền Taj Mahal'],
        ans: 0
      }
    },
    {
      id: 'w-47', num: 47, origin: 'world', eraGroup: 'trung-can-dai-the-gioi',
      title: 'Đá Mặt Trời Lịch Maya – Aztec (Piedra del Sol)',
      period: 'Thế kỷ XV (Khoảng năm 1479)',
      civilization: 'Văn minh Trung Mỹ Tiền Colombus (Maya – Aztec)',
      material: 'Đá Bazan nguyên khối chạm khắc đồng tâm',
      dimensions: 'Đường kính 358cm · Dày 98cm · Nặng 24,5 tấn',
      location: 'Bảo tàng Nhân chủng học Quốc gia (Mexico City)',
      archetype: 'drum', sketchfabUid: 'e85205e2613044efbb71e195c09040a7',
      hotspots: [
        { title: '01 · Thần Mặt Trời Tonatiuh Ở Tâm Đĩa Đá', desc: 'Xung quanh là 4 ô vuông biểu thị 4 kỷ nguyên vũ trụ đã qua.' },
        { title: '02 · Vòng 20 Biểu Tượng Ngày Của Lịch Thiêng 260 Ngày', desc: 'Kết hợp với lịch Mặt Trời 365 ngày có độ chính xác thiên văn đáng kinh ngạc.' },
        { title: '03 · Đôi Rắn Lửa Xiuhcoatl Bao Quanh Vành Ngoài', desc: 'Thể hiện trình độ toán học (sử dụng số 0 từ rất sớm) và thiên văn học của cư dân bản địa châu Mỹ.' }
      ],
      narration: 'Phiến Đá Mặt Trời nặng 24,5 tấn là kiệt tác điêu khắc thiên văn và lịch pháp của các nền văn minh bản địa Trung Mỹ trước thời kỳ các cuộc phát kiến địa lý châu Âu.',
      quiz: {
        q: 'Phiến Đá Mặt Trời (Piedra del Sol) nặng 24,5 tấn phản ánh trình độ phát triển rất cao về lĩnh vực nào của các nền văn minh cổ bản địa châu Mỹ?',
        opts: ['Thiên văn học và Lịch pháp', 'Đóng tàu sắt chạy hơi nước', 'Sản xuất tơ lụa xuất khẩu', 'Luyện thép bằng lò cao'],
        ans: 0
      }
    },
    {
      id: 'w-48', num: 48, origin: 'world', eraGroup: 'trung-can-dai-the-gioi',
      title: 'Tượng Đá Khổng Lồ Moai Đảo Phục Sinh (Rapa Nui)',
      period: 'Thế kỷ XIII – XV SCN',
      civilization: 'Văn minh Polynesia Thái Bình Dương',
      material: 'Đá Tuff núi lửa Rano Raraku chạm nguyên khối',
      dimensions: 'Cao trung bình 4m – 10m · Nặng 14 – 80 tấn ( gần 900 bức tượng)',
      location: 'Đảo Phục Sinh (Rapa Nui) & Bảo tàng Anh',
      archetype: 'statue', sketchfabUid: 'ed46ca07ded04a61af7be9fcd6ed889c',
      hotspots: [
        { title: '01 · Đầu Tượng Lớn Chiếm 3/8 Chiều Cao Toàn Thân', desc: 'Thể hiện sự tôn kính trí tuệ và linh hồn thiêng của các vị tổ tiên bộ lạc (Aringa Ora).' },
        { title: '02 · Mũ Đá Đỏ Pukao Đặt Trên Đỉnh Đầu', desc: 'Tạc từ đá núi lửa màu đỏ nặng hàng tấn được nâng lên đỉnh tượng.' },
        { title: '03 · Quay Lưng Ra Biển Nhìn Vào Làng Mạc', desc: 'Các tượng Moai đứng trên bệ đá Ahu nhìn vào trong đảo để che chở cho con cháu.' }
      ],
      narration: 'Gần 900 bức tượng đá nguyên khối Moai trên Đảo Phục Sinh giữa Thái Bình Dương là kỳ tích điêu khắc và vận chuyển đá khổng lồ của cư dân hải đảo Polynesia thời trung đại.',
      quiz: {
        q: 'Gần 900 bức tượng đá nguyên khối Moai trên đảo Phục Sinh (Rapa Nui) được cư dân bản địa tạc nên nhằm mục đích gì?',
        opts: ['Tôn vinh các vị thủ lĩnh, tổ tiên thiêng liêng che chở cho cộng đồng bộ lạc', 'Làm cột thu lôi chống sét', 'Làm hải đăng chiếu đèn điện', 'Làm bia tập bắn pháo'],
        ans: 0
      }
    },
    {
      id: 'w-49', num: 49, origin: 'world', eraGroup: 'trung-can-dai-the-gioi',
      title: 'Chiến Thuyền Đầu Rồng Viking (Viking Longship)',
      period: 'Thế kỷ IX – XII SCN',
      civilization: 'Văn hóa Hàng hải Bắc Âu Thời Trung Cổ',
      material: 'Gỗ sồi ghép chồng ván (Clinker-built) & Đinh tán sắt',
      dimensions: 'Dài 21,5m · Rộng 5,1m · 30 mái chèo & Buồm vuông',
      location: 'Bảo tàng Tàu Viking (Oslo, Na Uy & Roskilde, Đan Mạch)',
      archetype: 'boat', sketchfabUid: '01098ad7973647a9b558f41d2ebc5193',
      hotspots: [
        { title: '01 · Thân Ván Gỗ Sồi Ghép Chồng Mềm Dẻo (Clinker)', desc: 'Vừa chịu được sóng dữ Đại Tây Dương, vừa có mớn nước cực nông (chỉ 1m) để đi sâu vào sông ngòi.' },
        { title: '02 · Mũi Tàu Chạm Đầu Rồng / Rắn Biển Bắc Âu', desc: 'Đối sánh thú vị với Đầu Rồng Mông Đồng trên chiến thuyền Bạch Đằng của Đại Việt cùng thế kỷ X.' },
        { title: '03 · Hàng Khiên Gỗ Tròn Treo Dọc Hai Mạn Tàu', desc: 'Bảo vệ tay chèo trước cung tên và sóng biển lạnh giá.' }
      ],
      narration: 'Chiến thuyền Longship của người Viking Bắc Âu thế kỷ IX–XI là kiệt tác đóng tàu gỗ thời Trung cổ. Đặt cạnh chiến thuyền Mông Đồng Đại Việt thế kỷ X của Ngô Quyền trên sông Bạch Đằng giúp học sinh thấy rõ sự tương đồng kỳ thú giữa hai nền văn hóa thủy chiến Đông – Tây.',
      quiz: {
        q: 'Thiết kế kỹ thuật nào giúp chiến thuyền Longship của người Viking Bắc Âu vừa vượt được đại dương vừa dễ dàng tiến sâu vào các con sông cạn?',
        opts: ['Thân gỗ sồi ghép ván chồng (Clinker) nhẹ, mềm dẻo với mớn nước rất nông kết hợp cả buồm và mái chèo', 'Thân đúc bằng bê tông cốt thép nặng hàng nghìn tấn', 'Chạy bằng động cơ hạt nhân', 'Không có đáy tàu'],
        ans: 0
      }
    },
    {
      id: 'w-50', num: 50, origin: 'world', eraGroup: 'trung-can-dai-the-gioi',
      title: 'Giáp Trụ Đại Tướng Quân Samurai Thời Edo (Gusoku & Kabuto)',
      period: 'Thế kỷ XVII – XVIII (Thời kỳ Edo, 1603 – 1868)',
      civilization: 'Văn minh Nhật Bản Thời Phong Kiến (Mạc phủ Tokugawa)',
      material: 'Thép rèn sơn mài, dây lụa tết, đồng mạ vàng',
      dimensions: 'Cao 165cm · Nặng 18kg – 25kg',
      location: 'Bảo tàng Quốc gia Tokyo & Bảo tàng Nghệ thuật Metropolitan',
      archetype: 'helmet', sketchfabUid: '0480d3d8b5fe4d9dbfdee854ce9f4bcf',
      hotspots: [
        { title: '01 · Mũ Giáp Kabuto Gắn Sừng Bán Nguyệt Maedate', desc: 'Biểu trưng cho gia huy (Mon) và uy quyền của tầng lớp võ sĩ đạo Samurai.' },
        { title: '02 · Mặt Nạ Sắt Menpo Bảo Vệ Khuôn Mặt', desc: 'Rèn từ thép phủ sơn mài đỏ/đen nhằm áp chế tâm lý đối phương trên chiến trường.' },
        { title: '03 · Giáp Ngực Ghép Từ Hàng Trăm Lá Thép Sơn Mài Bện Dây Lụa', desc: 'Kết hợp độ cứng của thép Nhật Bản với độ linh hoạt khi cưỡi ngựa bắn cung và dùng kiếm Katana.' }
      ],
      narration: 'Bộ đại giáp Samurai thời Edo kết tinh kỹ thuật luyện thép, nghệ thuật sơn mài (Urushi) và tinh thần Võ sĩ đạo (Bushido) của xã hội phong kiến Nhật Bản trước cuộc Duy tân Minh Trị (1868).',
      quiz: {
        q: 'Tầng lớp võ sĩ giữ vai trò trụ cột quân sự trong xã hội phong kiến Nhật Bản dưới thời các Mạc phủ được gọi là gì?',
        opts: ['Samurai (Võ sĩ đạo)', 'Kỵ sĩ Bàn tròn', 'Lực sĩ giác đấu Gladiator', 'Pharaoh'],
        ans: 0
      }
    },
    {
      id: 'w-51', num: 51, origin: 'world', eraGroup: 'trung-can-dai-the-gioi',
      title: 'Thiên Văn Bàn Astrolabe Bằng Đồng Thau',
      period: 'Thế kỷ XII – XVI (Trung đại & Thời kỳ Phát kiến Địa lý)',
      civilization: 'Khoa học Thiên văn Thế giới Ả Rập & Châu Âu Phục Hưng',
      material: 'Đồng thau chạm khắc bản đồ sao lập thể',
      dimensions: 'Đường kính 16cm – 24cm',
      location: 'Bảo tàng Lịch sử Khoa học Oxford & Bảo tàng Anh',
      archetype: 'drum', sketchfabUid: '4bd08701e0b941c6876614f93e377450',
      hotspots: [
        { title: '01 · Đĩa Lưới Sao (Rete) Xoay Tròn', desc: 'Đánh dấu vị trí các ngôi sao sáng nhất trên bầu trời và đường hoàng đạo.' },
        { title: '02 · Thước Ngắm Góc Độ Cao Thiên Thể (Alidade)', desc: 'Dùng đo góc cao của Mặt Trời hoặc Sao Bắc Đẩu trên đường chân trời để tính vĩ độ tàu biển.' },
        { title: '03 · Công Cụ Mở Đường Cho Các Cuộc Phát Kiến Địa Lý', desc: 'Giúp Vasco da Gama, Columbus và Magellan định vị giữa đại dương bao la.' }
      ],
      narration: 'Thiên văn bàn Astrolabe (được các học giả Hy Lạp và Ả Rập hoàn thiện, truyền sang châu Âu thời Phục Hưng) cùng với La bàn từ tính là hai công cụ khoa học quyết định giúp các nhà hàng hải thực hiện các cuộc Phát kiến địa lý thế kỷ XV–XVI.',
      quiz: {
        q: 'Dụng cụ khoa học Astrolabe (Thiên văn bàn) đóng vai trò đặc biệt quan trọng đối với sự kiện lịch sử lớn nào của thế giới vào thế kỷ XV – XVI?',
        opts: ['Các cuộc Phát kiến địa lý vượt đại dương (đo góc thiên thể để xác định vĩ độ tàu biển)', 'Phát minh ra máy bay phản lực', 'Xây dựng Vạn Lý Trường Thành', 'Chế tạo đầu máy hơi nước'],
        ans: 0
      }
    },
    {
      id: 'w-52', num: 52, origin: 'world', eraGroup: 'trung-can-dai-the-gioi',
      title: 'La Bàn Từ Tính Cổ & Kim Chỉ Nam Hàng Hải',
      period: 'Thế kỷ XI – XV (Thời Tống – Minh & Phát kiến Địa lý)',
      civilization: 'Tứ Đại Phát Minh Trung Hoa & Giao lưu Hàng hải Thế giới',
      material: 'Đá từ tính thiên nhiên / Kim sắt nhiễm từ & Đĩa đồng 24 hướng',
      dimensions: 'Đường kính 14cm – 20cm',
      location: 'Bảo tàng Quốc gia Trung Quốc & Bảo tàng Hàng hải Greenwich',
      archetype: 'drum', sketchfabUid: 'f78d3d6bbce14d07bd1231041f5232ea',
      hotspots: [
        { title: '01 · Muỗng Đá Từ Tính Tư Nam / Kim Nam Châm Thủy Tinh', desc: 'Luôn xoay dọc theo từ trường Trái Đất chỉ hướng Nam – Bắc bất kể ngày đêm hay sương mù.' },
        { title: '02 · Đĩa Đồng Khắc 24 Hướng Thiên Can – Địa Chi – Bát Quái', desc: 'Chia vòng tròn chân trời thành 24 cung độ chính xác cho tàu thuyền đi biển.' },
        { title: '03 · Một Trong "Tứ Đại Phát Minh" Thay Đổi Thế Giới', desc: 'Cùng với Nghề làm giấy, Kỹ thuật in và Thuốc súng thúc đẩy thương mại toàn cầu.' }
      ],
      narration: 'La bàn từ tính là một trong "Tứ đại phát minh" kỹ thuật của Văn minh Trung Hoa thời cổ – trung đại, sau khi truyền qua thế giới Ả Rập sang châu Âu đã tạo ra bước ngoặt cho ngành hàng hải viễn dương thế giới.',
      quiz: {
        q: 'La bàn từ tính thuộc nhóm "Tứ đại phát minh" kỹ thuật nổi tiếng của nền văn minh nào thời cổ – trung đại?',
        opts: ['Văn minh Trung Hoa (cùng với Nghề làm giấy, Kỹ thuật in và Thuốc súng)', 'Văn minh Ai Cập', 'Văn minh Maya', 'Văn minh La Mã'],
        ans: 0
      }
    },
    {
      id: 'w-53', num: 53, origin: 'world', eraGroup: 'trung-can-dai-the-gioi',
      title: 'Máy In Chữ Rời Kim Loại Gutenberg',
      period: 'Khoảng năm 1440 – 1450',
      civilization: 'Văn minh Tây Âu Thời Phục Hưng (Johannes Gutenberg – Đức)',
      material: 'Khung gỗ sồi trục vít & Con chữ đúc hợp kim Chì – Thiếc – Antimon',
      dimensions: 'Cao 195cm · Rộng 140cm',
      location: 'Bảo tàng Gutenberg (Mainz, Đức)',
      archetype: 'press', sketchfabUid: '92bfd8b4a863400995134761fba73f38',
      hotspots: [
        { title: '01 · Khuôn Chữ Rời Đúc Hợp Kim Chì – Thiếc – Antimon', desc: 'Có thể sắp xếp linh hoạt để in hàng nghìn trang sách rồi tháo ra tái sử dụng.' },
        { title: '02 · Trục Vít Ép Gỗ Truyền Lực Đều Lên Trang Giấy', desc: 'Tăng tốc độ in sách gấp hàng trăm lần so với chép tay thời Trung cổ.' },
        { title: '03 · Đòn Bẩy Lan Tỏa Phong Trào Văn Hóa Phục Hưng', desc: 'Giúp sách khoa học, triết học, văn học nhân văn phổ biến rộng rãi khắp châu Âu.' }
      ],
      narration: 'Năm 1450 tại Mainz (Đức), Johannes Gutenberg chế tạo thành công máy in chữ rời kim loại cơ khí đầu tiên ở châu Âu, tạo nên cuộc cách mạng thông tin giúp tri thức Văn hóa Phục Hưng và Khoa học Cận đại bùng nổ.',
      quiz: {
        q: 'Phát minh Máy in chữ rời kim loại của Johannes Gutenberg (khoảng năm 1450 tại Đức) có tác động to lớn như thế nào đối với lịch sử châu Âu?',
        opts: ['Giúp in ấn sách báo nhanh chóng, giá rẻ, thúc đẩy mạnh mẽ phong trào Văn hóa Phục Hưng và phổ biến tri thức khoa học', 'Dùng để dệt vải bông tự động', 'Dùng để nấu chảy quặng sắt', 'Dùng để phóng tàu vũ trụ'],
        ans: 0
      }
    },
    {
      id: 'w-54', num: 54, origin: 'world', eraGroup: 'can-hien-dai',
      title: 'Động Cơ Hơi Nước James Watt (Watt Steam Engine)',
      period: 'Năm 1769 – 1784',
      civilization: 'Cách mạng Công nghiệp Lần thứ Nhất (Anh Quốc – Lịch sử 10)',
      material: 'Gang đúc, đồng thau & Thép cơ khí',
      dimensions: 'Cao 4,5m · Công suất 10 – 40 Mã lực (Horsepower)',
      location: 'Bảo tàng Khoa học London (Science Museum, UK)',
      archetype: 'steam', sketchfabUid: '36e57c231b6546b7bdd19bf4dba8063d',
      hotspots: [
        { title: '01 · Bình Ngưng Hơi Nước Tách Rời (Separate Condenser, 1769)', desc: 'Phát minh đột phá của James Watt giúp giảm 75% lượng than tiêu thụ so với máy Newcomen cũ.' },
        { title: '02 · Cơ Cấu Bánh Răng Hành Tinh & Bánh Đà Quay Tròn', desc: 'Biến chuyển động lên xuống của piston thành chuyển động quay liên tục để kéo máy dệt, đầu máy xe lửa, tàu thủy.' },
        { title: '03 · Bộ Điều Tốc Ly Tâm Tự Động (Centrifugal Governor)', desc: 'Giữ tốc độ máy ổn định tự động – trái tim của Cuộc Cách mạng Công nghiệp lần thứ nhất.' }
      ],
      narration: 'Động cơ hơi nước hoàn thiện năm 1784 của kỹ sư người Scotland James Watt là thành tựu vĩ đại nhất của Cuộc Cách mạng Công nghiệp lần thứ nhất (nửa cuối thế kỷ XVIII tại Anh – Chủ đề 4 Lịch sử 10), giải phóng nhà máy khỏi sự phụ thuộc vào sức nước sông suối và mở ra kỷ nguyên cơ khí hóa, tàu hỏa, tàu thủy hơi nước.',
      quiz: {
        q: 'Phát minh nào của James Watt (1769–1784) được xem là thành tựu tiêu biểu nhất mở đầu cho quá trình cơ khí hóa trong Cách mạng công nghiệp lần thứ nhất?',
        opts: ['Máy hơi nước (Động cơ hơi nước)', 'Máy tính điện tử ENIAC', 'Mạng Internet toàn cầu', 'Động cơ phản lực siêu âm'],
        ans: 0
      }
    },
    {
      id: 'w-55', num: 55, origin: 'world', eraGroup: 'can-hien-dai',
      title: 'Máy Mật Mã Cơ Điện Tử Enigma (Thế Chiến II)',
      period: 'Năm 1920 – 1945 (Chiến tranh thế giới thứ hai)',
      civilization: 'Lịch sử Khoa học Mật mã & Máy tính Thế kỷ XX',
      material: 'Thép, đồng thau, gỗ sồi & Hệ thống Rotor điện từ',
      dimensions: 'Dài 34cm · Rộng 28cm · Cao 15cm · Nặng 12kg',
      location: 'Bảo tàng Bletchley Park (Anh) & Bảo tàng Lịch sử Đức',
      archetype: 'press', sketchfabUid: 'c54b931f89044d6681a670a80f3275ac',
      hotspots: [
        { title: '01 · Hệ Thống 3 – 4 Bánh Răng Mã Hóa (Rotors)', desc: 'Xoay nhảy sau mỗi lần gõ phím, tạo ra hơn 158 tỷ tỷ tổ hợp mã hóa thay đổi mỗi ngày.' },
        { title: '02 · Bảng Đèn Chữ Cái & Bảng Cắm Dây Đảo Mạch (Plugboard)', desc: 'Từng được quân đội phát xít Đức coi là "tuyệt đối không thể giải mã".' },
        { title: '03 · Khởi Nguồn Của Máy Tính Hiện Đại (Alan Turing)', desc: 'Nỗ lực chế tạo máy Bombe và máy tính Colossus để phá mã Enigma của Alan Turing đã đặt nền móng cho Khoa học Máy tính.' }
      ],
      narration: 'Máy mã hóa Enigma và cuộc đấu trí giải mã tại Bletchley Park do nhà toán học Alan Turing dẫn đầu không chỉ giúp phe Đồng minh rút ngắn Chiến tranh thế giới thứ hai khoảng 2 năm mà còn khai sinh ra ngành Khoa học Máy tính và Trí tuệ nhân tạo hiện đại.',
      quiz: {
        q: 'Nỗ lực giải mã cỗ máy Enigma trong Chiến tranh thế giới thứ hai của nhà toán học Alan Turing đã đặt nền móng trực tiếp cho sự ra đời của ngành khoa học nào trong Cách mạng công nghiệp lần thứ ba?',
        opts: ['Khoa học Máy tính điện tử và Trí tuệ nhân tạo', 'Nghề đúc đồng thủ công', 'Kỹ thuật ướp xác cổ đại', 'Nghệ thuật tạc tượng đá cẩm thạch'],
        ans: 0
      }
    },
    {
      id: 'w-56', num: 56, origin: 'world', eraGroup: 'can-hien-dai',
      title: 'Vệ Tinh Nhân Tạo Sputnik-1 (1957) & Tàu Chỉ Huy Apollo 11 (1969)',
      period: 'Ngày 4/10/1957 (Liên Xô) & Ngày 20/7/1969 (Mỹ)',
      civilization: 'Cách mạng Khoa học – Công nghệ & Chinh phục Vũ trụ (Lịch sử 10 & 12)',
      material: 'Hợp kim Nhôm – Magie – Titan chịu nhiệt vũ trụ',
      dimensions: 'Sputnik-1 đường kính 58cm (83,6kg) · Apollo 11 Command Module cao 3,2m',
      location: 'Bảo tàng Hàng không Vũ trụ Quốc gia Smithsonian (Washington D.C.) & Moscow',
      archetype: 'satellite', sketchfabUid: '372bb6781922471cada4e0a9bd5c61fb',
      hotspots: [
        { title: '01 · Sputnik-1 (4/10/1957): Vệ Tinh Nhân Tạo Đầu Tiên Của Nhân Loại', desc: 'Do Liên Xô phóng lên quỹ đạo Trái Đất, mở đầu Kỷ nguyên Chinh phục Vũ trụ của loài người.' },
        { title: '02 · Tàu Apollo 11 (20/7/1969): Bước Chân Đầu Tiên Lên Mặt Trăng', desc: 'Đưa phi hành gia Neil Armstrong và Buzz Aldrin đặt chân lên Mặt Trăng (“Một bước đi nhỏ của một con người, một bước tiến khổng lồ của nhân loại”).' },
        { title: '03 · Đỉnh Cao Cách Mạng Công Nghiệp Lần Thứ Ba', desc: 'Kết tinh công nghệ vật liệu mới, năng lượng mới, máy tính điện tử và viễn thông vệ tinh.' }
      ],
      narration: 'Sự kiện Liên Xô phóng thành công vệ tinh nhân tạo Sputnik-1 (1957), đưa nhà du hành Yuri Gagarin bay vào vũ trụ (1961) và tàu Apollo 11 của Mỹ đưa con người đặt chân lên Mặt Trăng (1969) là những mốc son chói lọi của Cuộc Cách mạng Công nghiệp lần thứ ba (Chủ đề 4 – Lịch sử 10).',
      quiz: {
        q: 'Năm 1957, quốc gia nào đã phóng thành công vệ tinh nhân tạo đầu tiên của nhân loại (Sputnik-1) lên quỹ đạo Trái Đất, mở đầu kỷ nguyên chinh phục vũ trụ?',
        opts: ['Liên Xô', 'Tây Ban Nha', 'Bồ Đào Nha', 'Ai Cập'],
        ans: 0
      }
    }
  ];

  /* ------------------------------------------------------------------------
     2. TRẠNG THÁI BẢO TÀNG 3D & HỘ CHIẾU DI SẢN
     ------------------------------------------------------------------------ */
  var state = {
    selectedId: 'vn-01',
    compareLeftId: 'vn-01',
    compareRightId: 'w-37',
    compareOpen: false,
    filterCategory: 'all',
    searchQuery: '',
    engineMode: 'pbr',       // 'pbr' (Three.js PBR + X-Ray) | 'scan' (Sketchfab / GLB)
    lightingMode: 'natural', // 'natural' | 'royal' | 'arch' | 'xray'
    autoRotate: true,
    activeHotspotIdx: 0,
    autoTourActive: false,
    autoTourTimer: 0,
    passportStamps: {},
    three: {
      renderer: null,
      scene: null,
      camera: null,
      artifactGroup: null,
      keyLight: null,
      rimLight: null,
      hemiLight: null,
      gridHelper: null,
      rafId: 0,
      isDragging: false,
      lastX: 0,
      lastY: 0,
      rotY: 0.4,
      rotX: 0.18,
      targetZoom: 5.2,
      currentZoom: 5.2
    }
  };

  function loadPassportStamps() {
    try {
      var raw = localStorage.getItem(PASSPORT_STORAGE_KEY);
      if (raw) state.passportStamps = JSON.parse(raw) || {};
    } catch (_) {
      state.passportStamps = {};
    }
  }

  function savePassportStamps() {
    try {
      localStorage.setItem(PASSPORT_STORAGE_KEY, JSON.stringify(state.passportStamps));
    } catch (_) {}
  }

  function getTreasureById(id) {
    for (var i = 0; i < TREASURES_56.length; i++) {
      if (TREASURES_56[i].id === id) return TREASURES_56[i];
    }
    return TREASURES_56[0];
  }

  /* ------------------------------------------------------------------------
     3. BỘ DỰNG HÌNH 3D PBR ĐA HÌNH THÁI (THREE.JS PROCEDURAL ARTIFACTS)
     ------------------------------------------------------------------------ */
  function buildProceduralArtifact3D(THREE, item, isXray) {
    var group = new THREE.Group();
    var arch = item.archetype || 'drum';

    var bronzeMat = new THREE.MeshStandardMaterial({
      color: 0xd97706, roughness: 0.32, metalness: 0.88, wireframe: isXray
    });
    var goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15, roughness: 0.22, metalness: 0.95, emissive: 0x451a03, emissiveIntensity: 0.2, wireframe: isXray
    });
    var stoneMat = new THREE.MeshStandardMaterial({
      color: 0x64748b, roughness: 0.82, metalness: 0.12, wireframe: isXray
    });
    var woodMat = new THREE.MeshStandardMaterial({
      color: 0x5c2d16, roughness: 0.78, metalness: 0.1, wireframe: isXray
    });
    var ceramicMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0, roughness: 0.18, metalness: 0.08, wireframe: isXray
    });
    var blueInlayMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8, roughness: 0.35, metalness: 0.4, wireframe: isXray
    });
    var terracottaMat = new THREE.MeshStandardMaterial({
      color: 0xb45309, roughness: 0.75, metalness: 0.15, wireframe: isXray
    });

    // Bệ trưng bày bảo tàng (Pedestal)
    var ped = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.85, 0.28, 32), stoneMat);
    ped.position.y = -1.55;
    var pedRing = new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.04, 12, 40), goldMat);
    pedRing.rotation.x = Math.PI / 2;
    pedRing.position.y = -1.4;
    group.add(ped, pedRing);

    if (arch === 'drum') {
      var top = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.48, 0.55, 36), bronzeMat);
      top.position.y = 0.72;
      var mid = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.85, 36), bronzeMat);
      mid.position.y = 0.02;
      var foot = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.45, 0.65, 36), bronzeMat);
      foot.position.y = -0.72;
      var sunStar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.58, 14), goldMat);
      sunStar.position.y = 0.73;
      group.add(top, mid, foot, sunStar);
      for (var r = 0; r < 3; r++) {
        var ring = new THREE.Mesh(new THREE.TorusGeometry(0.65 + r * 0.24, 0.025, 10, 36), goldMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 1.01;
        group.add(ring);
      }
    } else if (arch === 'stakes') {
      [-0.75, 0, 0.75].forEach(function (sx, idx) {
        var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 2.3, 14), woodMat);
        pole.position.set(sx, -0.25 + idx * 0.12, (idx - 1) * 0.35);
        pole.rotation.z = (idx - 1) * 0.14;
        var tip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.85, 14), stoneMat);
        tip.position.set(sx - Math.sin((idx - 1) * 0.14) * 1.4, 1.15 + idx * 0.12, (idx - 1) * 0.35);
        tip.rotation.z = (idx - 1) * 0.14;
        group.add(pole, tip);
      });
    } else if (arch === 'seal') {
      var base = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.75, 1.85), goldMat);
      base.position.y = -0.75;
      var archHandle = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.22, 14, 24, Math.PI), goldMat);
      archHandle.position.y = -0.35;
      var dragonHead = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.75), goldMat);
      dragonHead.position.set(0, 0.42, 0.55);
      group.add(base, archHandle, dragonHead);
    } else if (arch === 'buddha' || arch === 'statue' || arch === 'warrior') {
      var matUse = arch === 'buddha' ? goldMat : (arch === 'warrior' ? terracottaMat : ceramicMat);
      var lotus = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 0.42, 18), bronzeMat);
      lotus.position.y = -1.15;
      var torso = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.72, 1.45, 18), matUse);
      torso.position.y = -0.2;
      var head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 20), matUse);
      head.position.y = 0.88;
      var halo = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 12, 36), goldMat);
      halo.position.set(0, 0.55, -0.35);
      group.add(lotus, torso, head, halo);
    } else if (arch === 'stele' || arch === 'obelisk') {
      var turtle = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 0.45, 12), stoneMat);
      turtle.scale.set(1, 1, 1.35);
      turtle.position.y = -1.15;
      var slab = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.25, 0.34), stoneMat);
      slab.position.y = 0.15;
      var forehead = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.36, 20), goldMat);
      forehead.rotation.x = Math.PI / 2;
      forehead.position.y = 1.25;
      group.add(turtle, slab, forehead);
    } else if (arch === 'vase' || arch === 'jar') {
      var vMat = arch === 'vase' ? ceramicMat : bronzeMat;
      var body = new THREE.Mesh(new THREE.SphereGeometry(0.98, 28, 24), vMat);
      body.scale.set(1, 1.28, 1);
      body.position.y = -0.25;
      var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.52, 0.75, 24), vMat);
      neck.position.y = 0.92;
      var band = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.045, 12, 32), arch === 'vase' ? blueInlayMat : goldMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = -0.25;
      group.add(body, neck, band);
    } else if (arch === 'cauldron' || arch === 'bell') {
      var cBody = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.85, 1.45, 24), bronzeMat);
      cBody.position.y = 0.05;
      group.add(cBody);
      [-0.75, 0.75].forEach(function (lx) {
        var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.85, 12), bronzeMat);
        leg.position.set(lx, -0.95, 0);
        var ear = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 10, 20), goldMat);
        ear.position.set(lx * 1.2, 0.85, 0);
        group.add(leg, ear);
      });
    } else if (arch === 'pagoda' || arch === 'colosseum' || arch === 'pyramid') {
      if (arch === 'pyramid') {
        var pyr = new THREE.Mesh(new THREE.ConeGeometry(1.65, 2.2, 4), goldMat);
        pyr.rotation.y = Math.PI / 4;
        pyr.position.y = -0.25;
        group.add(pyr);
      } else {
        var pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 1.35, 16), stoneMat);
        pillar.position.y = -0.7;
        var shrine = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 1.5), woodMat);
        shrine.position.y = 0.35;
        var roof = new THREE.Mesh(new THREE.ConeGeometry(1.45, 0.85, 4), terracottaMat);
        roof.rotation.y = Math.PI / 4;
        roof.position.y = 1.15;
        group.add(pillar, shrine, roof);
      }
    } else if (arch === 'mask' || arch === 'helmet' || arch === 'dragon') {
      var mCore = new THREE.Mesh(new THREE.SphereGeometry(0.88, 24, 24), goldMat);
      mCore.scale.set(0.95, 1.2, 0.85);
      mCore.position.y = 0.05;
      var crest = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.18, 12, 24, Math.PI * 1.2), blueInlayMat);
      crest.rotation.z = -0.35;
      crest.position.y = 0.15;
      group.add(mCore, crest);
    } else {
      // sword / crossbow / cannon / tank / boat / press / steam / satellite
      var baseHull = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.65, 1.2), bronzeMat);
      baseHull.position.y = -0.55;
      var barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 2.2, 18), goldMat);
      barrel.rotation.z = Math.PI / 3;
      barrel.position.set(0.15, 0.25, 0);
      var wheel1 = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.08, 12, 24), woodMat);
      wheel1.position.set(-0.4, -0.65, 0.68);
      var wheel2 = wheel1.clone();
      wheel2.position.z = -0.68;
      group.add(baseHull, barrel, wheel1, wheel2);
    }

    return group;
  }

  /* ------------------------------------------------------------------------
     4. KHỞI TẠO & CẬP NHẬT BUỒNG TRƯNG BÀY 3D TRUNG TÂM
     ------------------------------------------------------------------------ */
  function initPbrViewerCanvas() {
    var canvas = doc.getElementById('dcls-m3d-pbr-canvas');
    var THREE = global.THREE;
    if (!canvas || !THREE) return;

    try {
      var rect = canvas.parentElement.getBoundingClientRect();
      var w = Math.max(320, rect.width || 560);
      var h = Math.max(320, rect.height || 430);

      var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));

      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
      camera.position.set(0, 0.8, 5.2);

      var hemi = new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.05);
      var key = new THREE.DirectionalLight(0xfffbeb, 1.45);
      key.position.set(4, 6, 5);
      var rim = new THREE.PointLight(0x38bdf8, 1.1, 18);
      rim.position.set(-4, 2, -4);
      scene.add(hemi, key, rim);

      var grid = new THREE.GridHelper(6, 12, 0x38bdf8, 0x1e3a5f);
      grid.position.y = -1.68;
      grid.visible = false;
      scene.add(grid);

      var artGroup = new THREE.Group();
      scene.add(artGroup);

      state.three.renderer = renderer;
      state.three.scene = scene;
      state.three.camera = camera;
      state.three.artifactGroup = artGroup;
      state.three.hemiLight = hemi;
      state.three.keyLight = key;
      state.three.rimLight = rim;
      state.three.gridHelper = grid;

      // Tương tác xoay 360 & thu phóng
      canvas.addEventListener('pointerdown', function (e) {
        state.three.isDragging = true;
        state.three.lastX = e.clientX;
        state.three.lastY = e.clientY;
      });
      global.addEventListener('pointermove', function (e) {
        if (!state.three.isDragging) return;
        var dx = e.clientX - state.three.lastX;
        var dy = e.clientY - state.three.lastY;
        state.three.lastX = e.clientX;
        state.three.lastY = e.clientY;
        state.three.rotY += dx * 0.01;
        state.three.rotX = Math.max(-0.65, Math.min(0.85, state.three.rotX + dy * 0.008));
      });
      global.addEventListener('pointerup', function () {
        state.three.isDragging = false;
      });
      canvas.addEventListener('wheel', function (e) {
        e.preventDefault();
        state.three.targetZoom = Math.max(2.8, Math.min(8.2, state.three.targetZoom + (e.deltaY > 0 ? 0.45 : -0.45)));
      }, { passive: false });

      refreshActive3DModelMesh();
      startPbrLoop();
    } catch (err) {
      console.warn('[Museum3DTreasury] WebGL fallback:', err);
    }
  }

  function refreshActive3DModelMesh() {
    var THREE = global.THREE;
    var artGroup = state.three.artifactGroup;
    if (!THREE || !artGroup) return;

    while (artGroup.children.length > 0) {
      artGroup.remove(artGroup.children[0]);
    }
    var item = getTreasureById(state.selectedId);
    var isXray = state.lightingMode === 'xray';
    var built = buildProceduralArtifact3D(THREE, item, isXray);
    artGroup.add(built);

    if (state.three.gridHelper) {
      state.three.gridHelper.visible = isXray;
    }
  }

  function startPbrLoop() {
    global.cancelAnimationFrame(state.three.rafId);
    function tick() {
      state.three.rafId = global.requestAnimationFrame(tick);
      if (!state.three.renderer || !state.three.scene || !state.three.camera) return;

      if (state.autoRotate && !state.three.isDragging) {
        state.three.rotY += 0.0065;
      }
      state.three.currentZoom += (state.three.targetZoom - state.three.currentZoom) * 0.12;
      state.three.camera.position.set(
        0,
        Math.sin(state.three.rotX) * state.three.currentZoom * 0.55 + 0.45,
        Math.cos(state.three.rotX) * state.three.currentZoom
      );
      state.three.camera.lookAt(0, -0.1, 0);

      if (state.three.artifactGroup) {
        state.three.artifactGroup.rotation.y = state.three.rotY;
      }
      state.three.renderer.render(state.three.scene, state.three.camera);
    }
    state.three.rafId = global.requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------------
     5. DỰNG GIAO DIỆN PHÒNG TRƯNG BÀY 56 BẢO VẬT 3D TRONG BẢO TÀNG
     ------------------------------------------------------------------------ */
  function buildTreasuryHtml() {
    loadPassportStamps();
    var vnOpts = TREASURES_56.filter(function (t) { return t.origin === 'vietnam'; })
      .map(function (t) { return '<option value="' + t.id + '">#' + t.num + ' · ' + t.title + '</option>'; }).join('');
    var worldOpts = TREASURES_56.filter(function (t) { return t.origin === 'world'; })
      .map(function (t) { return '<option value="' + t.id + '"' + (t.id === 'w-37' ? ' selected' : '') + '>#' + t.num + ' · ' + t.title + '</option>'; }).join('');

    return (
      '<div class="dcls-m3d-container" id="dcls-m3d-root">' +
        '<!-- 1. HERO BANNER & HỘ CHIẾU DI SẢN -->' +
        '<div class="dcls-m3d-hero">' +
          '<div class="dcls-m3d-hero-top">' +
            '<div>' +
              '<span class="dcls-m3d-eyebrow">🌐 Viện Bảo Tàng Di Sản Số 3D Toàn Cầu · 56 Bảo Vật Việt Nam &amp; Thế Giới</span>' +
              '<h3>🏺 PHÒNG TRƯNG BÀY 56 BẢO VẬT 3D TƯƠNG TÁC 360°</h3>' +
              '<p>Khám phá 30 Bảo vật Quốc gia &amp; Di sản Việt Nam cùng 26 Bảo vật Văn minh Thế giới: Xoay 360°, Soi tia X-Ray khảo cổ, Bóc tách điểm nóng 3D, Nghe thuyết minh tự động, So sánh giao thoa Đông – Tây và Xuất hồ sơ khảo cứu Word/PDF.</p>' +
            '</div>' +
            '<div class="dcls-m3d-passport-box">' +
              '<div class="dcls-m3d-passport-title"><span>🛂 HỘ CHIẾU GIÁM ĐỊNH DI SẢN</span><strong id="dcls-m3d-passport-count">0 / 56</strong></div>' +
              '<div class="dcls-m3d-passport-bar"><div class="dcls-m3d-passport-fill" id="dcls-m3d-passport-fill"></div></div>' +
              '<div style="font-size: 11.2px; color: #94a3b8;">Trả lời đúng câu hỏi giám định ở mỗi bảo vật để đóng dấu ấn triện &amp; nhận +25 Điểm Thái Bình!</div>' +
            '</div>' +
          '</div>' +
          '<div class="dcls-m3d-hero-actions">' +
            '<button type="button" class="dcls-m3d-action-btn" id="btn-m3d-autotour" onclick="DclsMuseum3DTreasury.toggleAutoTour()">🎙️ Bật Tour Thuyết Minh Tự Động (56 Bảo Vật)</button>' +
            '<button type="button" class="dcls-m3d-action-btn" id="btn-m3d-compare-toggle" onclick="DclsMuseum3DTreasury.toggleCompareDrawer()">⚖️ Bàn So Sánh Giao Thoa Văn Minh Đông – Tây</button>' +
            '<button type="button" class="dcls-m3d-action-btn" onclick="DclsMuseum3DTreasury.exportCurrentDossier(\'word\')">📘 Tải Hồ Sơ Bảo Vật Này (.doc)</button>' +
            '<button type="button" class="dcls-m3d-action-btn" onclick="DclsMuseum3DTreasury.exportFullCompendium(\'word\')">📚 Tải Kỷ Yếu Trọn Bộ 56 Bảo Vật (.doc)</button>' +
          '</div>' +
        '</div>' +

        '<!-- 2. BÀN SO SÁNH GIAO THOA VĂN MINH ĐÔNG - TÂY (ẨN/HIỆN) -->' +
        '<div class="dcls-m3d-compare-drawer" id="dcls-m3d-compare-drawer">' +
          '<div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">' +
            '<div>' +
              '<strong style="font-size:15px; color:#fcd34d;">⚖️ BÀN ĐỐI CHIẾU GIAO THOA VĂN MINH VIỆT NAM &amp; THẾ GIỚI</strong>' +
              '<div style="font-size:12.2px; color:#94a3b8;">Chọn 1 Bảo vật Việt Nam và 1 Bảo vật Thế giới để đối chiếu niên đại, chất liệu, kỹ thuật chế tác và giá trị lịch sử</div>' +
            '</div>' +
            '<button type="button" class="dcls-m3d-tool-btn" onclick="DclsMuseum3DTreasury.toggleCompareDrawer()">✕ Đóng bàn so sánh</button>' +
          '</div>' +
          '<div class="dcls-m3d-compare-grid">' +
            '<div class="dcls-m3d-compare-card">' +
              '<label style="font-size:11.5px; color:#fca5a5; font-weight:800; display:block; margin-bottom:6px;">🇻🇳 BẢO VẬT VIỆT NAM:</label>' +
              '<select id="dcls-m3d-cmp-left" class="dcls-m3d-search-input" style="width:100%; margin-bottom:10px;" onchange="DclsMuseum3DTreasury.renderComparison()">' + vnOpts + '</select>' +
              '<div id="dcls-m3d-cmp-left-body"></div>' +
            '</div>' +
            '<div class="dcls-m3d-compare-card">' +
              '<label style="font-size:11.5px; color:#7dd3fc; font-weight:800; display:block; margin-bottom:6px;">🌍 BẢO VẬT THẾ GIỚI:</label>' +
              '<select id="dcls-m3d-cmp-right" class="dcls-m3d-search-input" style="width:100%; margin-bottom:10px;" onchange="DclsMuseum3DTreasury.renderComparison()">' + worldOpts + '</select>' +
              '<div id="dcls-m3d-cmp-right-body"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<!-- 3. BUỒNG TRƯNG BÀY 3D TRUNG TÂM & HỒ SƠ GIÁM ĐỊNH -->' +
        '<div class="dcls-m3d-main-stage">' +
          '<div class="dcls-m3d-viewport-col">' +
            '<div class="dcls-m3d-viewport-header">' +
              '<div class="dcls-m3d-badge-row">' +
                '<span class="dcls-m3d-pill dcls-m3d-pill--vn" id="dcls-m3d-origin-pill">🇻🇳 Bảo Vật Quốc Gia Việt Nam</span>' +
                '<span class="dcls-m3d-pill" style="background:rgba(245,158,11,0.15); color:#d97706;" id="dcls-m3d-num-pill">Bảo vật #01 / 56</span>' +
              '</div>' +
              '<div class="dcls-m3d-engine-switch" role="group" aria-label="Chế độ hiển thị 3D">' +
                '<button type="button" class="dcls-m3d-eng-btn active" id="btn-m3d-eng-pbr" onclick="DclsMuseum3DTreasury.setEngineMode(\'pbr\')">🧊 Mô Hình 3D PBR &amp; X-Ray</button>' +
                '<button type="button" class="dcls-m3d-eng-btn" id="btn-m3d-eng-scan" onclick="DclsMuseum3DTreasury.setEngineMode(\'scan\')">🌐 Bản Quét 3D Bảo Tàng</button>' +
              '</div>' +
            '</div>' +

            '<div class="dcls-m3d-stage-box">' +
              '<canvas id="dcls-m3d-pbr-canvas" aria-label="Buồng tương tác 3D bảo vật"></canvas>' +
              '<div id="dcls-m3d-scan-wrap"></div>' +
              '<div class="dcls-m3d-hotspots-bar" id="dcls-m3d-hotspots-bar"></div>' +
              '<div class="dcls-m3d-hotspot-callout" id="dcls-m3d-hotspot-callout"></div>' +
              '<div class="dcls-m3d-stage-toolbar">' +
                '<button type="button" class="dcls-m3d-tool-btn active" data-light="natural" onclick="DclsMuseum3DTreasury.setLighting(\'natural\')">☀️ Tự Nhiên</button>' +
                '<button type="button" class="dcls-m3d-tool-btn" data-light="royal" onclick="DclsMuseum3DTreasury.setLighting(\'royal\')">👑 Hoàng Cung</button>' +
                '<button type="button" class="dcls-m3d-tool-btn" data-light="xray" onclick="DclsMuseum3DTreasury.setLighting(\'xray\')">🔬 Tia X-Ray Khảo Cổ</button>' +
                '<button type="button" class="dcls-m3d-tool-btn" onclick="DclsMuseum3DTreasury.stepArtifact(-1)" title="Bảo vật trước">◀ Trước</button>' +
                '<button type="button" class="dcls-m3d-tool-btn" onclick="DclsMuseum3DTreasury.stepArtifact(1)" title="Bảo vật tiếp theo">Tiếp ▶</button>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="dcls-m3d-info-col">' +
            '<h4 class="dcls-m3d-title" id="dcls-m3d-active-title">Trống Đồng Ngọc Lũ I</h4>' +
            '<div class="dcls-m3d-placard-grid">' +
              '<div class="dcls-m3d-placard-item"><span>Niên đại</span><strong id="dcls-m3d-p-period"></strong></div>' +
              '<div class="dcls-m3d-placard-item"><span>Nền văn minh</span><strong id="dcls-m3d-p-civ"></strong></div>' +
              '<div class="dcls-m3d-placard-item"><span>Chất liệu</span><strong id="dcls-m3d-p-mat"></strong></div>' +
              '<div class="dcls-m3d-placard-item"><span>Kích thước</span><strong id="dcls-m3d-p-dim"></strong></div>' +
              '<div class="dcls-m3d-placard-item" style="grid-column:1/-1;"><span>Nơi lưu giữ hiện tại</span><strong id="dcls-m3d-p-loc"></strong></div>' +
            '</div>' +

            '<div class="dcls-m3d-narration-box">' +
              '<h5>📖 Thuyết Minh Khảo Cổ &amp; Giá Trị Lịch Sử:</h5>' +
              '<div id="dcls-m3d-narration-text"></div>' +
            '</div>' +

            '<div class="dcls-m3d-audio-bar">' +
              '<button type="button" class="btn-museum-audio" id="btn-m3d-speak" onclick="DclsMuseum3DTreasury.speakActiveNarration()">🎧 Nghe Thuyết Minh Giọng Đọc AI</button>' +
              '<button type="button" class="btn-museum-ask-ai" onclick="DclsMuseum3DTreasury.askSuQuanActive()">🤖 Hỏi Sử Quan Ảo Về Bảo Vật Này</button>' +
            '</div>' +

            '<div class="dcls-m3d-quiz-box">' +
              '<div class="dcls-m3d-quiz-header"><span>🎯 THỬ THÁCH GIÁM ĐỊNH VIÊN CỔ VẬT (+25 Điểm Thái Bình)</span><span id="dcls-m3d-quiz-status">Chưa giám định</span></div>' +
              '<div class="dcls-m3d-quiz-q" id="dcls-m3d-quiz-q"></div>' +
              '<div class="dcls-m3d-quiz-opts" id="dcls-m3d-quiz-opts"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<!-- 4. THANH LỌC & DANH MỤC 56 BẢO VẬT 3D -->' +
        '<div class="dcls-m3d-catalog-toolbar">' +
          '<div class="dcls-m3d-filter-chips" role="tablist" aria-label="Lọc danh mục 56 bảo vật 3D">' +
            '<button type="button" class="dcls-m3d-chip active" data-filter="all" onclick="DclsMuseum3DTreasury.setFilter(\'all\')">🏛️ Tất cả (56 Bảo vật)</button>' +
            '<button type="button" class="dcls-m3d-chip" data-filter="vietnam" onclick="DclsMuseum3DTreasury.setFilter(\'vietnam\')">🇻🇳 Bảo vật Việt Nam (30)</button>' +
            '<button type="button" class="dcls-m3d-chip" data-filter="world" onclick="DclsMuseum3DTreasury.setFilter(\'world\')">🌍 Bảo vật Thế giới (26)</button>' +
            '<button type="button" class="dcls-m3d-chip" data-filter="dong-son" onclick="DclsMuseum3DTreasury.setFilter(\'dong-son\')">🪘 Văn Lang – Âu Lạc</button>' +
            '<button type="button" class="dcls-m3d-chip" data-filter="champa-oc-eo" onclick="DclsMuseum3DTreasury.setFilter(\'champa-oc-eo\')">🕉️ Chămpa – Óc Eo</button>' +
            '<button type="button" class="dcls-m3d-chip" data-filter="dai-viet" onclick="DclsMuseum3DTreasury.setFilter(\'dai-viet\')">🐉 Đại Việt – Đại Nam</button>' +
            '<button type="button" class="dcls-m3d-chip" data-filter="co-dai-the-gioi" onclick="DclsMuseum3DTreasury.setFilter(\'co-dai-the-gioi\')">🏺 Cổ đại Thế giới</button>' +
          '</div>' +
          '<input type="search" id="dcls-m3d-search" class="dcls-m3d-search-input" placeholder="🔍 Tìm tên bảo vật, triều đại, văn minh..." oninput="DclsMuseum3DTreasury.onSearch(this.value)">' +
        '</div>' +

        '<div class="dcls-m3d-grid" id="dcls-m3d-catalog-grid"></div>' +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
     6. CẬP NHẬT BẢO VẬT ĐANG XEM, ĐIỂM NÓNG 3D, QUIZ & LƯỚI 56 THẺ
     ------------------------------------------------------------------------ */
  function updateActiveTreasureUI() {
    var item = getTreasureById(state.selectedId);
    if (!item) return;

    var originPill = doc.getElementById('dcls-m3d-origin-pill');
    var numPill = doc.getElementById('dcls-m3d-num-pill');
    var titleEl = doc.getElementById('dcls-m3d-active-title');
    if (originPill) {
      originPill.className = 'dcls-m3d-pill ' + (item.origin === 'vietnam' ? 'dcls-m3d-pill--vn' : 'dcls-m3d-pill--world');
      originPill.textContent = item.origin === 'vietnam' ? '🇻🇳 Bảo Vật Quốc Gia & Di Sản Việt Nam' : '🌍 Bảo Vật Văn Minh Thế Giới';
    }
    if (numPill) numPill.textContent = 'Bảo vật #' + (item.num < 10 ? '0' + item.num : item.num) + ' / 56';
    if (titleEl) titleEl.textContent = item.title;

    var setTxt = function (id, val) { var el = doc.getElementById(id); if (el) el.textContent = val || ''; };
    setTxt('dcls-m3d-p-period', item.period);
    setTxt('dcls-m3d-p-civ', item.civilization);
    setTxt('dcls-m3d-p-mat', item.material);
    setTxt('dcls-m3d-p-dim', item.dimensions);
    setTxt('dcls-m3d-p-loc', item.location);
    setTxt('dcls-m3d-narration-text', item.narration);

    // Hotspots 01-03
    var hsBar = doc.getElementById('dcls-m3d-hotspots-bar');
    if (hsBar && Array.isArray(item.hotspots)) {
      hsBar.innerHTML = item.hotspots.map(function (h, idx) {
        return '<button type="button" class="dcls-m3d-hs-btn ' + (idx === state.activeHotspotIdx ? 'active' : '') + '" onclick="DclsMuseum3DTreasury.selectHotspot(' + idx + ')">🔍 Điểm ' + (idx + 1) + '</button>';
      }).join('');
    }
    updateHotspotCallout();

    // Curator Quiz
    renderActiveQuiz(item);

    // Cập nhật mô hình 3D hoặc khung quét Sketchfab/GLB
    if (state.engineMode === 'pbr') {
      refreshActive3DModelMesh();
    } else {
      mountRealScanEmbed(item);
    }

    updatePassportProgressUI();
  }

  function updateHotspotCallout() {
    var item = getTreasureById(state.selectedId);
    var callout = doc.getElementById('dcls-m3d-hotspot-callout');
    if (!callout || !item || !Array.isArray(item.hotspots)) return;
    var hs = item.hotspots[state.activeHotspotIdx] || item.hotspots[0];
    if (!hs) return;
    callout.innerHTML = '<strong>🔍 ' + hs.title + '</strong><span>' + hs.desc + '</span>';
  }

  function mountRealScanEmbed(item) {
    var wrap = doc.getElementById('dcls-m3d-scan-wrap');
    if (!wrap) return;
    if (item.glbSrc && global.location.protocol !== 'file:') {
      wrap.innerHTML =
        '<model-viewer src="' + item.glbSrc + '" alt="' + item.title.replace(/"/g, '&quot;') + '" ' +
        'auto-rotate camera-controls shadow-intensity="1.4" exposure="1.15" ' +
        'style="width:100%; height:100%; display:block; background:transparent;"></model-viewer>';
    } else if (item.sketchfabUid) {
      var embedUrl = 'https://sketchfab.com/models/' + encodeURIComponent(item.sketchfabUid) + '/embed?autostart=1&ui_theme=dark&dnt=1';
      wrap.innerHTML =
        '<iframe title="3D Scan: ' + item.title.replace(/"/g, '&quot;') + '" ' +
        'src="' + embedUrl + '" style="width:100%; height:100%; border:none;" ' +
        'allow="autoplay; fullscreen; xr-spatial-tracking" allowfullscreen></iframe>';
    }
  }

  function renderActiveQuiz(item) {
    var qEl = doc.getElementById('dcls-m3d-quiz-q');
    var optsEl = doc.getElementById('dcls-m3d-quiz-opts');
    var statusEl = doc.getElementById('dcls-m3d-quiz-status');
    if (!qEl || !optsEl || !item.quiz) return;

    var isStamped = !!state.passportStamps[item.id];
    if (statusEl) {
      statusEl.innerHTML = isStamped
        ? '<span style="color:#16a34a;">✅ ĐÃ ĐÓNG ẤN GIÁM ĐỊNH</span>'
        : 'Chưa giám định';
    }
    qEl.textContent = item.quiz.q;
    optsEl.innerHTML = item.quiz.opts.map(function (optText, idx) {
      var letter = String.fromCharCode(65 + idx);
      var cls = 'dcls-m3d-quiz-opt';
      if (isStamped && idx === item.quiz.ans) cls += ' is-correct';
      return '<button type="button" class="' + cls + '" onclick="DclsMuseum3DTreasury.answerQuiz(\'' + item.id + '\', ' + idx + ', this)">' + letter + '. ' + optText + '</button>';
    }).join('');
  }

  function updatePassportProgressUI() {
    var count = Object.keys(state.passportStamps).length;
    var countEl = doc.getElementById('dcls-m3d-passport-count');
    var fillEl = doc.getElementById('dcls-m3d-passport-fill');
    if (countEl) countEl.textContent = count + ' / ' + TREASURES_56.length + ' Bảo vật';
    if (fillEl) fillEl.style.width = Math.round((count / TREASURES_56.length) * 100) + '%';
  }

  function renderCatalogGrid() {
    var grid = doc.getElementById('dcls-m3d-catalog-grid');
    if (!grid) return;

    var q = (state.searchQuery || '').trim().toLowerCase();
    var filtered = TREASURES_56.filter(function (item) {
      if (state.filterCategory === 'vietnam' && item.origin !== 'vietnam') return false;
      if (state.filterCategory === 'world' && item.origin !== 'world') return false;
      if (state.filterCategory !== 'all' && state.filterCategory !== 'vietnam' && state.filterCategory !== 'world') {
        if (item.eraGroup !== state.filterCategory) return false;
      }
      if (q) {
        var blob = (item.title + ' ' + item.civilization + ' ' + item.period + ' ' + item.location).toLowerCase();
        if (blob.indexOf(q) === -1) return false;
      }
      return true;
    });

    grid.innerHTML = filtered.map(function (item) {
      var isSel = item.id === state.selectedId;
      var isStamped = !!state.passportStamps[item.id];
      var flag = item.origin === 'vietnam' ? '🇻🇳' : '🌍';
      return (
        '<div class="dcls-m3d-card ' + (isSel ? 'is-selected' : '') + '" data-treasure-id="' + item.id + '" onclick="DclsMuseum3DTreasury.selectTreasure(\'' + item.id + '\')">' +
          '<div class="dcls-m3d-card-top">' +
            '<span class="dcls-m3d-card-num">' + flag + ' #' + (item.num < 10 ? '0' + item.num : item.num) + '</span>' +
            (isStamped ? '<span class="dcls-m3d-card-stamp">✓ Đã giám định</span>' : '<span style="font-size:11px; color:#94a3b8;">3D 360°</span>') +
          '</div>' +
          '<h5 class="dcls-m3d-card-title">' + item.title + '</h5>' +
          '<div class="dcls-m3d-card-meta">' + item.civilization + '<br><em>' + item.period + '</em></div>' +
        '</div>'
      );
    }).join('');
  }

  /* ------------------------------------------------------------------------
     7. CÁC TÍNH NĂNG ĐỘT PHÁ: THUYẾT MINH AI, AUTO-TOUR, SO SÁNH & XUẤT WORD
     ------------------------------------------------------------------------ */
  function speakActiveNarration(onEndedCallback) {
    var item = getTreasureById(state.selectedId);
    if (!item || !global.speechSynthesis) {
      if (onEndedCallback) setTimeout(onEndedCallback, 4000);
      return;
    }
    try {
      global.speechSynthesis.cancel();
      var text = 'Bảo vật số ' + item.num + ': ' + item.title + '. Niên đại: ' + item.period + ', thuộc ' + item.civilization + '. ' + item.narration;
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'vi-VN';
      u.rate = 1.04;
      if (onEndedCallback) {
        u.onend = onEndedCallback;
      }
      global.speechSynthesis.speak(u);
    } catch (_) {
      if (onEndedCallback) setTimeout(onEndedCallback, 5000);
    }
  }

  function toggleAutoTour() {
    state.autoTourActive = !state.autoTourActive;
    var btn = doc.getElementById('btn-m3d-autotour');
    if (btn) {
      btn.classList.toggle('is-active', state.autoTourActive);
      btn.innerHTML = state.autoTourActive
        ? '⏹️ Dừng Tour Thuyết Minh Tự Động'
        : '🎙️ Bật Tour Thuyết Minh Tự Động (56 Bảo Vật)';
    }
    clearTimeout(state.autoTourTimer);
    if (!state.autoTourActive) {
      if (global.speechSynthesis) {
        try { global.speechSynthesis.cancel(); } catch (_) {}
      }
      return;
    }
    runNextAutoTourStep();
  }

  function runNextAutoTourStep() {
    if (!state.autoTourActive) return;
    speakActiveNarration(function () {
      if (!state.autoTourActive) return;
      state.autoTourTimer = setTimeout(function () {
        if (!state.autoTourActive) return;
        stepArtifact(1);
        runNextAutoTourStep();
      }, 1500);
    });
  }

  function stepArtifact(delta) {
    var curIdx = TREASURES_56.findIndex(function (t) { return t.id === state.selectedId; });
    var nextIdx = (curIdx + delta + TREASURES_56.length) % TREASURES_56.length;
    selectTreasure(TREASURES_56[nextIdx].id);
  }

  function selectTreasure(id) {
    state.selectedId = id;
    state.activeHotspotIdx = 0;
    state.three.rotY = 0.4;
    state.three.targetZoom = 5.2;
    updateActiveTreasureUI();
    renderCatalogGrid();
  }

  function renderComparison() {
    var leftSel = doc.getElementById('dcls-m3d-cmp-left');
    var rightSel = doc.getElementById('dcls-m3d-cmp-right');
    var leftBody = doc.getElementById('dcls-m3d-cmp-left-body');
    var rightBody = doc.getElementById('dcls-m3d-cmp-right-body');
    if (!leftSel || !rightSel || !leftBody || !rightBody) return;

    var leftItem = getTreasureById(leftSel.value);
    var rightItem = getTreasureById(rightSel.value);

    var renderCard = function (it) {
      return (
        '<div style="font-size:12.5px; line-height:1.55; color:#e2e8f0;">' +
          '<div><strong>• Niên đại:</strong> ' + it.period + '</div>' +
          '<div><strong>• Văn minh:</strong> ' + it.civilization + '</div>' +
          '<div><strong>• Chất liệu &amp; Kỹ thuật:</strong> ' + it.material + '</div>' +
          '<div><strong>• Kích thước:</strong> ' + it.dimensions + '</div>' +
          '<div><strong>• Nơi lưu giữ:</strong> ' + it.location + '</div>' +
          '<div style="margin-top:8px; padding-top:8px; border-top:1px dashed rgba(148,163,184,0.3); color:#cbd5e1;">' + it.narration + '</div>' +
        '</div>'
      );
    };
    leftBody.innerHTML = renderCard(leftItem);
    rightBody.innerHTML = renderCard(rightItem);
  }

  function exportWordHtml(title, bodyHtml, filename) {
    var docContent =
      '\ufeff<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">' +
      '<head><meta charset="utf-8"><title>' + title + '</title>' +
      '<style>body{font-family:"Times New Roman",serif;font-size:12pt;line-height:1.5;}</style></head>' +
      '<body>' + bodyHtml + '</body></html>';
    var blob = new Blob([docContent], { type: 'application/msword;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = doc.createElement('a');
    a.href = url;
    a.download = filename;
    doc.body.appendChild(a);
    a.click();
    setTimeout(function () {
      doc.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 500);
  }

  function formatSingleTreasureReportHtml(it) {
    return (
      '<div style="margin-bottom:18pt; padding-bottom:12pt; border-bottom:1pt solid #94a3b8; page-break-inside:avoid;">' +
        '<h3 style="color:#0f172a; margin-bottom:4pt;">Bảo vật #' + it.num + ': ' + it.title + ' (' + (it.origin === 'vietnam' ? 'Việt Nam' : 'Thế giới') + ')</h3>' +
        '<p style="margin:2pt 0;"><strong>• Niên đại:</strong> ' + it.period + ' &nbsp;|&nbsp; <strong>• Nền văn minh:</strong> ' + it.civilization + '</p>' +
        '<p style="margin:2pt 0;"><strong>• Chất liệu:</strong> ' + it.material + ' &nbsp;|&nbsp; <strong>• Kích thước:</strong> ' + it.dimensions + '</p>' +
        '<p style="margin:2pt 0;"><strong>• Nơi lưu giữ:</strong> ' + it.location + '</p>' +
        '<p style="margin:6pt 0;"><strong>• Thuyết minh khảo cổ &amp; lịch sử:</strong> ' + it.narration + '</p>' +
        '<p style="margin:4pt 0;"><strong>• Điểm nóng phân tích 3D:</strong><br>' +
          it.hotspots.map(function (h) { return '&nbsp;&nbsp;- <em>' + h.title + ':</em> ' + h.desc; }).join('<br>') +
        '</p>' +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
     8. TỰ ĐỘNG NÂNG CẤP PHÒNG TRƯNG BÀY BẢO VẬT 3D TRONG TRANG-CHINH.HTML
     ------------------------------------------------------------------------ */
  function mountIntoMuseumPaneIfNeeded() {
    var pane = doc.getElementById('pane-bt-3d-models');
    if (!pane || pane.dataset.m3dTreasuryMounted === '1') return false;
    pane.dataset.m3dTreasuryMounted = '1';

    var legacyHtml = pane.innerHTML;
    pane.innerHTML =
      buildTreasuryHtml() +
      '<details style="margin-top:16px; padding:10px 14px; border-radius:10px; border:1px dashed rgba(148,163,184,0.4);">' +
        '<summary style="cursor:pointer; font-weight:800; font-size:13px; color:#0284c7;">📦 Khung Model-Viewer GLB Cục Bộ Nguyên Bản (Trống Đồng Đông Sơn &amp; Cọc Bạch Đằng 1288)</summary>' +
        '<div style="margin-top:12px;">' + legacyHtml + '</div>' +
      '</details>';

    var ensureThree = function (cb) {
      if (global.THREE) { cb(); return; }
      var s = doc.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
      s.onload = cb;
      s.onerror = cb;
      doc.head.appendChild(s);
    };

    ensureThree(function () {
      initPbrViewerCanvas();
      updateActiveTreasureUI();
      renderCatalogGrid();
      renderComparison();
    });
    return true;
  }

  function observeMuseumModal() {
    mountIntoMuseumPaneIfNeeded();
    var obs = new MutationObserver(function () {
      if (doc.getElementById('pane-bt-3d-models')) {
        mountIntoMuseumPaneIfNeeded();
      }
    });
    if (doc.body) {
      obs.observe(doc.body, { childList: true, subtree: true });
    }
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', observeMuseumModal);
  } else {
    observeMuseumModal();
  }

  global.DclsMuseum3DTreasury = {
    version: '1.0.0',
    getTreasures: function () {
      return TREASURES_56.map(function (item) { return Object.assign({}, item); });
    },
    mount: mountIntoMuseumPaneIfNeeded,
    selectTreasure: selectTreasure,
    stepArtifact: stepArtifact,
    selectHotspot: function (idx) {
      state.activeHotspotIdx = idx;
      state.three.rotY = idx === 0 ? 0.4 : (idx === 1 ? 2.2 : -1.4);
      state.three.targetZoom = 4.0;
      updateActiveTreasureUI();
    },
    setEngineMode: function (mode) {
      state.engineMode = mode === 'scan' ? 'scan' : 'pbr';
      var btnPbr = doc.getElementById('btn-m3d-eng-pbr');
      var btnScan = doc.getElementById('btn-m3d-eng-scan');
      var scanWrap = doc.getElementById('dcls-m3d-scan-wrap');
      if (btnPbr) btnPbr.classList.toggle('active', state.engineMode === 'pbr');
      if (btnScan) btnScan.classList.toggle('active', state.engineMode === 'scan');
      if (scanWrap) {
        scanWrap.style.display = state.engineMode === 'scan' ? 'block' : 'none';
        if (state.engineMode === 'scan') {
          mountRealScanEmbed(getTreasureById(state.selectedId));
        } else {
          scanWrap.innerHTML = '';
          refreshActive3DModelMesh();
        }
      }
    },
    setLighting: function (mode) {
      state.lightingMode = mode;
      doc.querySelectorAll('.dcls-m3d-stage-toolbar .dcls-m3d-tool-btn[data-light]').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-light') === mode);
      });
      if (state.three.keyLight && state.three.rimLight) {
        if (mode === 'royal') {
          state.three.keyLight.color.setHex(0xfacc15);
          state.three.rimLight.color.setHex(0xf97316);
        } else if (mode === 'xray') {
          state.three.keyLight.color.setHex(0x38bdf8);
          state.three.rimLight.color.setHex(0x10b981);
        } else {
          state.three.keyLight.color.setHex(0xfffbeb);
          state.three.rimLight.color.setHex(0x38bdf8);
        }
      }
      refreshActive3DModelMesh();
    },
    setFilter: function (cat) {
      state.filterCategory = cat;
      doc.querySelectorAll('.dcls-m3d-filter-chips .dcls-m3d-chip').forEach(function (c) {
        c.classList.toggle('active', c.getAttribute('data-filter') === cat);
      });
      renderCatalogGrid();
    },
    onSearch: function (val) {
      state.searchQuery = val || '';
      renderCatalogGrid();
    },
    answerQuiz: function (treasureId, optIdx, btnEl) {
      var item = getTreasureById(treasureId);
      if (!item || !item.quiz) return;
      if (optIdx === item.quiz.ans) {
        if (btnEl) btnEl.classList.add('is-correct');
        if (!state.passportStamps[treasureId]) {
          state.passportStamps[treasureId] = Date.now();
          savePassportStamps();
          try {
            var curPeace = parseInt(localStorage.getItem('dcls_peaceScore') || '1000', 10) || 1000;
            localStorage.setItem('dcls_peaceScore', String(curPeace + 25));
          } catch (_) {}
        }
        renderActiveQuiz(item);
        updatePassportProgressUI();
        renderCatalogGrid();
      } else {
        if (btnEl) btnEl.classList.add('is-wrong');
      }
    },
    speakActiveNarration: function () { speakActiveNarration(); },
    toggleAutoTour: toggleAutoTour,
    toggleCompareDrawer: function () {
      state.compareOpen = !state.compareOpen;
      var dr = doc.getElementById('dcls-m3d-compare-drawer');
      var btn = doc.getElementById('btn-m3d-compare-toggle');
      if (dr) dr.classList.toggle('is-open', state.compareOpen);
      if (btn) btn.classList.toggle('is-active', state.compareOpen);
      if (state.compareOpen) renderComparison();
    },
    renderComparison: renderComparison,
    askSuQuanActive: function () {
      var item = getTreasureById(state.selectedId);
      if (typeof global.thinhSuQuanBaoTang === 'function') {
        global.thinhSuQuanBaoTang(item.title);
      } else if (typeof global.moModalSuQuanAo === 'function') {
        global.moModalSuQuanAo();
      }
    },
    exportCurrentDossier: function () {
      var item = getTreasureById(state.selectedId);
      var html = '<h2 style="text-align:center;">HỒ SƠ GIÁM ĐỊNH BẢO VẬT 3D — DẤU CHÂN LỊCH SỬ</h2>' + formatSingleTreasureReportHtml(item);
      exportWordHtml(item.title, html, 'ho-so-bao-vat-3d_' + item.id + '.doc');
    },
    exportFullCompendium: function () {
      var html =
        '<h1 style="text-align:center;">KỶ YẾU 56 BẢO VẬT 3D VIỆT NAM &amp; THẾ GIỚI — VIỆN BẢO TÀNG DI SẢN SỐ</h1>' +
        '<p style="text-align:center; font-style:italic;">Tài liệu khảo cứu chuyên sâu bám sát Chương trình Lịch sử THPT (30 Bảo vật Việt Nam &amp; 26 Bảo vật Thế giới)</p><hr>' +
        TREASURES_56.map(formatSingleTreasureReportHtml).join('');
      exportWordHtml('Kỷ Yếu 56 Bảo Vật 3D', html, 'ky-yeu-56-bao-vat-3d-viet-nam-va-the-gioi.doc');
    }
  };
})(typeof window !== 'undefined' ? window : this);
