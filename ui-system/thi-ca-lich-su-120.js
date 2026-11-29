/* ==========================================================================
   DẤU CHÂN LỊCH SỬ — THI VIỆN LỊCH SỬ & HÙNG VĂN ĐẠI VIỆT (134 BÀI THƠ CÓ ẢNH)
   File        : ui-system/thi-ca-lich-su-120.js
   Generated   : tools/build_thi_ca_120.py
   ========================================================================== */
(function (window, document) {
  'use strict';
  if (!window || !document) return;
  if (window.__DCLS_THI_CA_120_BOOTED__) return;
  window.__DCLS_THI_CA_120_BOOTED__ = true;

  var ERAS = [
  {
    "key": "all",
    "label": "📜 Tất Cả (134 Bài)",
    "short": "Tất cả"
  },
  {
    "key": "ngo-dinh-le-ly",
    "label": "🏛️ Ngô – Đinh – Tiền Lê – Lý",
    "short": "Ngô – Đinh – Lê – Lý"
  },
  {
    "key": "dong-a-tran",
    "label": "⚔️ Hào Khí Đông A Thời Trần – Hồ",
    "short": "Trần – Hồ"
  },
  {
    "key": "lam-son-le",
    "label": "🛡️ Bình Ngô & Lê Sơ – Mạc",
    "short": "Lam Sơn – Lê – Mạc"
  },
  {
    "key": "tay-son-nom",
    "label": "🚩 Lê Trung Hưng – Tây Sơn & Cổ Điển",
    "short": "Tây Sơn & Cổ Điển"
  },
  {
    "key": "nguyen-can-vuong",
    "label": "🔥 Triều Nguyễn, Cần Vương & Đông Du",
    "short": "Cần Vương – Đông Du"
  },
  {
    "key": "cach-mang-bac-ho",
    "label": "⭐ Cách Mạng & Nhật Ký Trong Tù",
    "short": "Nhật Ký Trong Tù"
  },
  {
    "key": "khang-chien-phap",
    "label": "🎺 Kháng Chiến Chống Pháp (1945–1954)",
    "short": "Chống Pháp"
  },
  {
    "key": "khang-chien-my-bien-dao",
    "label": "🌊 Chống Mỹ, Đổi Mới & Biển Đảo",
    "short": "Chống Mỹ & Biển Đảo"
  }
];
  var POEMS = [
  {
    "id": "tc-001",
    "title": "Nam Quốc Sơn Hà (Bài Thơ Thần)",
    "hanTitle": "南國山河",
    "author": "Tương truyền Lý Thường Kiệt",
    "year": "1077",
    "eraKey": "ngo-dinh-le-ly",
    "eraLabel": "Ngô – Đinh – Tiền Lê – Lý",
    "genre": "Thất ngôn tứ tuyệt · Tuyên ngôn độc lập",
    "image": "images/ly-thuong-kiet.jpg",
    "imageCaption": "Thái úy Lý Thường Kiệt và phòng tuyến sông Như Nguyệt mùa xuân năm 1077.",
    "chuHan": "南國山河南帝居，\n截然定分在天書。\n如何逆虜來侵犯，\n汝等行看取敗虛。",
    "phienAm": "Nam quốc sơn hà Nam đế cư,\nTiệt nhiên định phận tại thiên thư.\nNhư hà nghịch lỗ lai xâm phạm,\nNhữ đẳng hành khan thủ bại hư!",
    "verses": "Sông núi nước Nam vua Nam ở,\nRành rành định phận tại sách trời.\nCớ sao lũ giặc sang xâm phạm,\nChúng bay sẽ bị đánh tơi bời!\n(Bản dịch Trần Trọng Kim)",
    "hoanCanh": "Vang lên từ đền thờ Trương Hống – Trương Hát bên bờ nam sông Như Nguyệt (sông Cầu, Bắc Ninh) đêm xuân năm 1077 trong cuộc kháng chiến chống 10 vạn quân Tống do Quách Quỳ, Triệu Tiết chỉ huy.",
    "giaTri": "Được tôn vinh là Bản Tuyên ngôn Độc lập đầu tiên của dân tộc Việt Nam, khẳng định đanh thép hai yếu tố cốt lõi của chủ quyền quốc gia: lãnh thổ riêng ('Nam quốc sơn hà') và hoàng đế ngang hàng phương Bắc ('Nam đế cư').",
    "nguon": "Đại Việt sử ký toàn thư, Bản kỷ, Quyển III; Thơ văn Lý – Trần, Tập I, NXB KHXH."
  },
  {
    "id": "tc-002",
    "title": "Quốc Tộ (Vận Nước)",
    "hanTitle": "國祚",
    "author": "Thiền sư Đỗ Pháp Thuận (915–990)",
    "year": "980–981",
    "eraKey": "ngo-dinh-le-ly",
    "eraLabel": "Ngô – Đinh – Tiền Lê – Lý",
    "genre": "Ngũ ngôn tứ tuyệt · Quốc sách trị bình",
    "image": "images/thi-ca/31-hoaluk1.jpg",
    "imageCaption": "Cố đô Hoa Lư (Ninh Bình) — kinh đô nhà Đinh và nhà Tiền Lê thế kỷ X.",
    "chuHan": "國祚如藤絡，\n南天裏太平。\n無為居殿閣，\n處處息刀兵。",
    "phienAm": "Quốc tộ như đằng lạc,\nNam thiên lý thái bình.\nVô vi cư điện các,\nXứ xứ tức đao binh.",
    "verses": "Vận nước như dây mây quấn quýt,\nTrời Nam mở hội thái bình.\nVô vi trên cung điện,\nChốn chốn dứt đao binh.",
    "hoanCanh": "Sau chiến thắng chống Tống năm 981, vua Lê Đại Hành hỏi Thiền sư Pháp Thuận về vận nước ngắn dài; thiền sư dâng bài kệ bốn câu mở đầu dòng văn học viết thời tự chủ.",
    "giaTri": "Tác phẩm mở đầu nền thơ văn Hán học độc lập Đại Cồ Việt, kết hợp triết lý đức trị – thuận tự nhiên với khát vọng hòa bình muôn nơi sạch bóng chiến tranh.",
    "nguon": "Thiền uyển tập anh; Thơ văn Lý – Trần, Tập I, Viện Văn học."
  },
  {
    "id": "tc-003",
    "title": "Thiên Đô Chiếu (Chiếu Dời Đô)",
    "hanTitle": "遷都詔",
    "author": "Lý Thái Tổ (Lý Công Uẩn, 974–1028)",
    "year": "1010",
    "eraKey": "ngo-dinh-le-ly",
    "eraLabel": "Ngô – Đinh – Tiền Lê – Lý",
    "genre": "Chiếu văn biền ngẫu · Kiến quốc",
    "image": "images/ly-thai-to.jpg",
    "imageCaption": "Tượng đài Vua Lý Thái Tổ — vị hoàng đế ban Chiếu dời đô mở nền văn hiến Thăng Long năm 1010.",
    "chuHan": "況高王故都大羅城，宅天地區域之中，得龍蟠虎踞之勢，正南北東西之位，便江山向背之宜。\n其地廣而坦平，厥土高而爽塏。民居蔑昏墊之困，萬物極繁阜之豐。\n遍覽越邦，斯為勝地。誠四方輻輳之要會，為萬世帝王之上都。",
    "phienAm": "Huống Cao Vương cố đô Đại La thành, trạch thiên địa khu vực chi trung, đắc long bàn hổ cứ chi thế, chính nam bắc đông tây chi vị, tiện giang sơn hướng bối chi nghi.\nKỳ địa quảng nhi thản bình, quyết thổ cao nhi sảng khải. Dân cư miệt hôn điếm chi khốn, vạn vật cực phồn phụ chi phong.\nBiến lãm Việt bang, tư vi thắng địa. Thành tứ phương bức thấu chi yếu hội, vi vạn thế đế vương chi thượng đô.",
    "verses": "Huống gì thành Đại La, kinh đô cũ của Cao Vương: Ở vào nơi trung tâm trời đất; được cái thế rồng cuộn hổ ngồi. Đã đúng ngôi nam bắc đông tây; lại tiện hướng nhìn sông dựa núi. Địa thế rộng mà bằng; đất đai cao mà thoáng. Dân cư khỏi chịu cảnh khốn khổ ngập lụt; muôn vật cũng rất mực phong phú tốt tươi. Xem khắp đất Việt ta, chỉ nơi này là thắng địa. Thật là chốn tụ hội trọng yếu của bốn phương đất nước; cũng là nơi kinh đô bậc nhất của đế vương muôn đời!",
    "hoanCanh": "Mùa thu năm Thuận Thiên thứ nhất (1010), vua Lý Thái Tổ viết bài chiếu bày tỏ quyết tâm dời kinh đô từ vùng núi Hoa Lư hiểm trở ra thành Đại La và đổi tên là Thăng Long.",
    "giaTri": "Phản ánh tầm nhìn chiến lược vĩ đại chuyển từ thế phòng thủ núi rừng sang thế phát triển phồn vinh đồng bằng – sông biển, đặt nền móng cho Thủ đô Hà Nội hơn ngàn năm văn hiến.",
    "nguon": "Đại Việt sử ký toàn thư, Bản kỷ, Quyển II; SGK Ngữ văn 8 & Lịch sử 10 GDPT 2018."
  },
  {
    "id": "tc-004",
    "title": "Cáo Tật Thị Chúng (Có Bệnh Bảo Mọi Người)",
    "hanTitle": "告疾示眾",
    "author": "Mãn Giác Thiền Sư (1052–1096)",
    "year": "1096",
    "eraKey": "ngo-dinh-le-ly",
    "eraLabel": "Ngô – Đinh – Tiền Lê – Lý",
    "genre": "Kệ Thiền · Ngũ ngôn & Thất ngôn",
    "image": "images/thi-ca/29-one-pillar-pagoda-hanoi.jpg",
    "imageCaption": "Chùa Một Cột (Diên Hựu tự, Hà Nội) — biểu tượng kiến trúc Phật giáo thời Lý.",
    "chuHan": "春去百花落，春到百花開。\n事逐眼前過，老從頭上來。\n莫謂春殘花落盡，\n庭前昨夜一枝梅。",
    "phienAm": "Xuân khứ bách hoa lạc, / Xuân đáo bách hoa khai.\nSự trục nhãn tiền quá, / Lão tùng đầu thượng lai.\nMạc vị xuân tàn hoa lạc tận,\nĐình tiền tạc dạ nhất chi mai.",
    "verses": "Xuân qua, trăm hoa rụng,\nXuân tới, trăm hoa cười.\nTrước mắt, việc đi mãi,\nTrên đầu, già đến rồi.\nĐừng bảo xuân tàn hoa rụng hết,\nĐêm qua, sân trước, một nhành mai.\n(Bản dịch Ngô Tất Tố)",
    "hoanCanh": "Sáng tác ngày 29 tháng 11 năm Bính Tý (1096) đời vua Lý Nhân Tông, khi Quốc sư Mãn Giác lâm bệnh sắp viên tịch, đọc kệ dạy các đệ tử.",
    "giaTri": "Hình ảnh 'nhất chi mai' bung nở giữa đêm cuối đông trở thành biểu tượng bất tử cho sức sống quật cường, lạc quan và bản lĩnh vượt lên quy luật sinh tử của văn hóa Lý – Trần.",
    "nguon": "Thiền uyển tập anh; Thơ văn Lý – Trần, Tập I, NXB KHXH."
  },
  {
    "id": "tc-005",
    "title": "Ngôn Hoài (Tỏ Lòng)",
    "hanTitle": "言懷",
    "author": "Không Lộ Thiền Sư (? – 1119)",
    "year": "Thế kỷ XI–XII",
    "eraKey": "ngo-dinh-le-ly",
    "eraLabel": "Ngô – Đinh – Tiền Lê – Lý",
    "genre": "Thất ngôn tứ tuyệt · Thiền thi",
    "image": "images/thi-ca/47-ch-a-tr-n-qu-c-h-n-i.jpg",
    "imageCaption": "Chùa Trấn Quốc bên Hồ Tây — cổ tự gắn liền với dòng Thiền Việt Nam từ thời Lý Nam Đế đến thời Lý – Trần.",
    "chuHan": "擇得龍蛇地可居，\n野情終日樂無餘。\n有時直上孤峰頂，\n長嘯一聲寒太虛。",
    "phienAm": "Trạch đắc long xà địa khả cư,\nDã tình chung nhật lạc vô dư.\nHữu thời trực thượng cô phong đỉnh,\nTrường khiếu nhất thanh hàn thái hư.",
    "verses": "Chọn được nơi đất tốt thế rồng rắn để ở,\nTình quê suốt ngày vui không hết.\nCó lúc lên thẳng đỉnh núi trơ trọi,\nKêu dài một tiếng lạnh cả bầu trời!",
    "hoanCanh": "Sáng tác khi Quốc sư Dương Không Lộ dựng chùa Nghiêm Quang ở Hải Thanh (Nam Định), hòa mình cùng non nước thanh tịnh.",
    "giaTri": "Tiếng hú dài làm lạnh cả cõi thái hư thể hiện tầm vóc vũ trụ, khí phách tự do phóng khoáng của con người thời đại Phục hưng dân tộc thời Lý.",
    "nguon": "Thiền uyển tập anh; Thơ văn Lý – Trần, Tập I."
  },
  {
    "id": "tc-006",
    "title": "Ngư Nhàn (Cảnh Nhàn Của Ông Chài)",
    "hanTitle": "漁閑",
    "author": "Không Lộ Thiền Sư (? – 1119)",
    "year": "Thế kỷ XI–XII",
    "eraKey": "ngo-dinh-le-ly",
    "eraLabel": "Ngô – Đinh – Tiền Lê – Lý",
    "genre": "Thất ngôn tứ tuyệt · Sơn thủy",
    "image": "images/thi-ca/35-matnuocsonghong-06112008333.jpg",
    "imageCaption": "Sông nước châu thổ Bắc Bộ mờ sương — không gian nghệ thuật của thi phẩm Ngư nhàn.",
    "chuHan": "萬里清江萬里天，\n一村桑柘一村煙。\n漁翁睡著無人喚，\n過午醒來雪滿船。",
    "phienAm": "Vạn lý thanh giang vạn lý thiên,\nNhất thôn tang giá nhất thôn yên.\nNgư ông thụy trước vô nhân hoán,\nQuá ngọ tỉnh lai tuyết mãn thuyền.",
    "verses": "Muôn dặm sông trong, muôn dặm trời,\nMột xóm dâu gai, một xóm khói.\nÔng chài ngủ say không ai gọi,\nQuá trưa tỉnh dậy tuyết đầy thuyền (hoa lau trắng đầy thuyền).",
    "hoanCanh": "Không Lộ vốn xuất thân nghề chài lưới trước khi tu Thiền, bài thơ khắc họa bức tranh làng quê dâu tằm và sông nước Đại Việt thanh bình.",
    "giaTri": "Một trong những bức tranh thủy mặc đẹp nhất của thơ ca thời Lý, thấm đẫm vẻ đẹp thanh bình của xóm làng châu thổ sông Hồng.",
    "nguon": "Thơ văn Lý – Trần, Tập I, NXB KHXH."
  },
  {
    "id": "tc-007",
    "title": "Thị Đệ Tử (Bảo Học Trò)",
    "hanTitle": "示弟子",
    "author": "Vạn Hạnh Thiền Sư (? – 1018)",
    "year": "1018",
    "eraKey": "ngo-dinh-le-ly",
    "eraLabel": "Ngô – Đinh – Tiền Lê – Lý",
    "genre": "Thất ngôn tứ tuyệt · Thiền kệ",
    "image": "images/thi-ca/08-n-14061132515.jpg",
    "imageCaption": "Đền Đô (Đình Bảng, Bắc Ninh) — quê hương vương triều Lý nơi Quốc sư Vạn Hạnh phò tá Lý Công Uẩn.",
    "chuHan": "身如電影有還無，\n萬木春榮秋又枯。\n任運盛衰無怖畏，\n盛衰如露草頭鋪。",
    "phienAm": "Thân như điện ảnh hữu hoàn vô,\nVạn mộc xuân vinh thu hựu khô.\nNhậm vận thịnh suy vô bố úy,\nThịnh suy như lộ thảo đầu phô.",
    "verses": "Thân như bóng chớp, có rồi không,\nCây cối xuân tươi, thu não nùng.\nMặc cuộc thịnh suy đừng sợ hãi,\nKìa kìa ngọn cỏ giọt sương đông.\n(Bản dịch Ngô Tất Tố)",
    "hoanCanh": "Bài kệ của Thiền sư Vạn Hạnh — bậc Quốc sư có công lớn đưa Lý Công Uẩn lên ngôi lập ra triều Lý — đọc dặn dò đệ tử trước lúc viên tịch ngày 15/5 năm Mậu Ngọ (1018).",
    "giaTri": "Khắc họa bản lĩnh 'vô bố úy' (không sợ hãi trước mọi biến thiên thịnh suy), tiêu biểu cho khí phách nhập thế kiên định của trí thức Phật giáo thời Lý.",
    "nguon": "Thiền uyển tập anh; Thơ văn Lý – Trần, Tập I."
  },
  {
    "id": "tc-008",
    "title": "Hữu Không (Có Và Không)",
    "hanTitle": "有無",
    "author": "Từ Đạo Hạnh (? – 1117)",
    "year": "Đầu thế kỷ XII",
    "eraKey": "ngo-dinh-le-ly",
    "eraLabel": "Ngô – Đinh – Tiền Lê – Lý",
    "genre": "Thất ngôn tứ tuyệt · Triết lý",
    "image": "images/thi-ca/24-vn-but-thap3-tango7174.jpg",
    "imageCaption": "Kiến trúc cổ tự Bắc Bộ — không gian văn hóa Thiền học thời Lý.",
    "chuHan": "作有塵沙有，\n為空一切空。\n有空如水月，\n勿著有空空。",
    "phienAm": "Tác hữu trần sa hữu,\nVi không nhất thiết không.\nHữu không như thủy nguyệt,\nVật trước hữu không không.",
    "verses": "Có thì có tự mảy may,\nKhông thì cả thế gian này cũng không.\nKìa xem bóng nguyệt dòng sông,\nAi hay không có, có không là gì!\n(Bản dịch Phan Kế Bính)",
    "hoanCanh": "Thiền sư Từ Đạo Hạnh (trụ trì chùa Thầy – Sài Sơn, Quốc Oai) giải đáp câu hỏi của học trò về chân tâm và sự chấp trước có – không.",
    "giaTri": "Hình ảnh trăng đáy nước ('thủy nguyệt') hàm súc, khuyên con người giữ tâm tự tại, không cực đoan cố chấp trước danh lợi hữu hình.",
    "nguon": "Thiền uyển tập anh; Thơ văn Lý – Trần, Tập I; Nam Hải dị nhân liệt truyện."
  },
  {
    "id": "tc-009",
    "title": "Từ Khước Sứ Tống (Tiễn Sứ Giả Nhà Tống)",
    "hanTitle": "辭卻宋使",
    "author": "Khuông Việt Đại Sư Ngô Chân Lưu (933–1011)",
    "year": "987",
    "eraKey": "ngo-dinh-le-ly",
    "eraLabel": "Ngô – Đinh – Tiền Lê – Lý",
    "genre": "Từ khúc ngoại giao · Vương đạo bang giao",
    "image": "images/thi-ca/49-huynonnuoc2.jpg",
    "imageCaption": "Non nước Ninh Bình — nơi diễn ra hoạt động bang giao khéo léo thời Tiền Lê năm 987.",
    "chuHan": "祥光風好錦帆張，\n神仙復帝鄉。\n千重萬里涉滄浪，\n九天歸路長。\n人情慘切近離觴，\n攀戀星軺郎。\n願將深意為南疆，\n分明奏我皇。",
    "phienAm": "Tường quang phong hảo cẩm phàm trương,\nThần tiên phục đế hương.\nThiên trùng vạn lý thiệp thương lang,\nCửu thiên quy lộ trường.\nNhân tình thảm thiết cận ly thương,\nPhan luyến tinh diêu lang.\nNguyện tương thâm ý vị Nam cương,\nPhân minh tấu ngã hoàng.",
    "verses": "Trời lành gió thuận cánh buồm giương,\nThần tiên về đế hương.\nMuôn trùng vượt sóng biếc đại dương,\nVề chín tầng đường trường.\nTình người bịn rịn chén lên đường,\nQuyến luyến sứ tinh lang.\nXin đem thâm ý vì Nam cương,\nTâu rõ cùng thánh hoàng.",
    "hoanCanh": "Năm 987, vua Lê Đại Hành giao Khuông Việt Đại Sư tiếp sứ nhà Tống là Lý Giác; khi tiễn biệt, Đại sư sáng tác bài từ theo điệu 'Vương lang quy' khiến sứ Tống hết lời kính phục.",
    "giaTri": "Áng thơ ngoại giao đầu tiên trong lịch sử Việt Nam: vừa lịch lãm mềm dẻo vừa khẳng định rõ tư thế tự chủ của 'Nam cương' (cõi Nam).",
    "nguon": "Đại Việt sử ký toàn thư, Bản kỷ, Quyển I; Thơ văn Lý – Trần, Tập I."
  },
  {
    "id": "tc-010",
    "title": "Tán Giác Hải Thiền Sư, Thông Huyền Đạo Nhân",
    "hanTitle": "讚覺海禪師通玄道人",
    "author": "Vua Lý Nhân Tông (1066–1128)",
    "year": "Đầu thế kỷ XII",
    "eraKey": "ngo-dinh-le-ly",
    "eraLabel": "Ngô – Đinh – Tiền Lê – Lý",
    "genre": "Ngũ ngôn tứ tuyệt · Tam giáo đồng nguyên",
    "image": "assets/images/di-tich/image1.jpg",
    "imageCaption": "Hoàng thành Thăng Long — trung tâm văn hiến thời vua Lý Nhân Tông trị vì 56 năm.",
    "chuHan": "覺海心如海，\n通玄道又玄。\n神通兼變化，\n一佛一神仙。",
    "phienAm": "Giác Hải tâm như hải,\nThông Huyền đạo hựu huyền.\nThần thông kiêm biến hóa,\nNhất Phật nhất thần tiên.",
    "verses": "Giác Hải lòng như biển,\nThông Huyền đạo lại huyền.\nThần thông kiêm biến hóa,\nMột Phật, một thần tiên.",
    "hoanCanh": "Vua Lý Nhân Tông ngự chế ngợi khen Thiền sư Giác Hải (Phật giáo) và Đạo sĩ Thông Huyền (Đạo giáo) cùng hầu chuyện trong cung Thăng Long.",
    "giaTri": "Minh chứng tiêu biểu cho tinh thần dung hợp văn hóa cởi mở, khoan dung 'Tam giáo đồng nguyên' (Phật – Đạo – Nho) dưới triều Lý.",
    "nguon": "Thiền uyển tập anh; Thơ văn Lý – Trần, Tập I."
  },
  {
    "id": "tc-011",
    "title": "Vãn Quảng Trí Thiền Sư (Viếng Thiền Sư Quảng Trí)",
    "hanTitle": "輓廣智禪師",
    "author": "Đoàn Văn Khâm (Thượng thư Bộ Công triều Lý)",
    "year": "Cuối thế kỷ XI",
    "eraKey": "ngo-dinh-le-ly",
    "eraLabel": "Ngô – Đinh – Tiền Lê – Lý",
    "genre": "Thất ngôn bát cú Đường luật",
    "image": "images/thi-ca/21-institut-des-fils-de-letat-temple-de-la-litt-rat.jpg",
    "imageCaption": "Văn Miếu – Quốc Tử Giám được xây dựng dưới triều Lý (1070–1076) cùng thời danh thần Đoàn Văn Khâm.",
    "chuHan": "林蠻白首遁京城，\n拂袖高山遠更馨。\n幾願淨巾趨丈席，\n忽聞遺履掩禪扃。\n齋庭幽鳥空啼月，\n墓塔誰人為作銘。\n道侶不須傷永別，\n院前山水是真形。",
    "phienAm": "Lâm man bạch thủ độn kinh thành,\nPhất tụ cao sơn viễn cánh hinh.\nKỷ nguyện tịnh cân xu trượng tịch,\nHốt văn di lý yểm thiền quynh.\nTrai đình u điểu không đề nguyệt,\nMộ tháp thùy nhân vi tác minh.\nĐạo lữ bất tu thương vĩnh biệt,\nViện tiền sơn thủy thị chân hình.",
    "verses": "Lánh chợ vào rừng, tóc bạc phơ,\nNon cao rũ áo ngát hương thừa.\nTrùm khăn những muốn hầu bên chiếu,\nTreo dép đà nghe khép cửa chùa.\nTrăng dọi sân trai, chim khoắc khoải,\nTháp không bia chữ, mộ thờ ơ.\nBạn Thiền thôi cũng đừng thương xót!\nNon nước ngoài am, đó dáng xưa.\n(Bản dịch Ngô Tất Tố)",
    "hoanCanh": "Thượng thư Đoàn Văn Khâm lên núi Không Lộ tìm thăm bạn đạo là Thiền sư Quảng Trí nhưng thiền sư đã viên tịch, để lại am thông vắng lặng.",
    "giaTri": "Mở đầu dòng thơ Đường luật trữ tình cổ điển thanh nhã của các bậc danh nho – cư sĩ thời Lý.",
    "nguon": "Thiền uyển tập anh; Thơ văn Lý – Trần, Tập I."
  },
  {
    "id": "tc-012",
    "title": "Lâm Chung Kệ (Bài Kệ Lúc Sắp Mất)",
    "hanTitle": "臨終偈",
    "author": "Quảng Nghiêm Thiền Sư (1122–1190)",
    "year": "1190",
    "eraKey": "ngo-dinh-le-ly",
    "eraLabel": "Ngô – Đinh – Tiền Lê – Lý",
    "genre": "Thất ngôn tứ tuyệt · Khí phách trượng phu",
    "image": "images/doc-mo-rong/thoi_ky_3_minh_hoa.jpg",
    "imageCaption": "Văn hiến tự chủ Đại Việt thời Lý – Trần với tinh thần tự cường kiêu hãnh.",
    "chuHan": "離寂方言寂滅去，\n生無生後說無生。\n男兒自有衝天志，\n休向如來行處行。",
    "phienAm": "Ly tịch phương ngôn tịch diệt khứ,\nSinh vô sinh hậu thuyết vô sinh.\nNam nhi tự hữu xung thiên chí,\nHưu hướng Như Lai hành xứ hành!",
    "verses": "Thoát tịch diệt xong bàn tịch diệt,\nSau vô sinh mới nói vô sinh.\nLàm trai có chí xông trời thẳm,\nĐừng dẫm Như Lai dấu đã từng!",
    "hoanCanh": "Thiền sư Quảng Nghiêm (chùa Tịnh Quả, Bắc Ninh) đọc bài kệ dặn học trò năm 1190 đời vua Lý Cao Tông.",
    "giaTri": "Hai câu kết 'Nam nhi tự hữu xung thiên chí / Hưu hướng Như Lai hành xứ hành' là tuyên ngôn sáng tạo độc lập táo bạo bậc nhất thời trung đại, đặt tiền đề trực tiếp cho 'hào khí Đông A' thời Trần.",
    "nguon": "Thiền uyển tập anh; Thơ văn Lý – Trần, Tập I."
  },
  {
    "id": "tc-013",
    "title": "Truy Tán Tì-Ni-Đa-Lưu-Chi",
    "hanTitle": "追讚法雲寺毘尼多流支禪師",
    "author": "Vua Lý Thái Tông (1000–1054)",
    "year": "Thế kỷ XI",
    "eraKey": "ngo-dinh-le-ly",
    "eraLabel": "Ngô – Đinh – Tiền Lê – Lý",
    "genre": "Ngũ ngôn bát cú · Lịch sử tư tưởng",
    "image": "images/thi-ca/29-one-pillar-pagoda-hanoi.jpg",
    "imageCaption": "Di sản Phật giáo thời Lý tại Kinh thành Thăng Long.",
    "chuHan": "創自南來國，\n聞君久習禪。\n應開諸佛信，\n遠合一心源。\n皎皎楞伽月，\n芬芬般若蓮。\n何時臨面見，\n相與話重玄。",
    "phienAm": "Sáng tự Nam lai quốc,\nVăn quân cửu tập thiền.\nỨng khai chư Phật tín,\nViễn hợp nhất tâm nguyên.\nHạo hạo Lăng Già nguyệt,\nPhân phân Bát Nhã liên.\nHà thời lâm diện kiến,\nTương dữ thoại trùng huyền.",
    "verses": "Cõi Nam đầu bước tới,\nNghe đã đượm màu Thiền.\nTin Phật, mong thêm rộng,\nNguồn lòng khéo hợp duyên.\nNon Già trời bóng nguyệt,\nCõi Nhã nức mùi sen.\nHọp mặt chừng bao tá?\nCùng nhau giảng lẽ huyền.\n(Bản dịch Ngô Tất Tố)",
    "hoanCanh": "Vua Lý Thái Tông ngự chế bài kệ truy niệm Sơ tổ Tì-ni-đa-lưu-chi lập dòng Thiền đầu tiên tại chùa Pháp Vân (Dâu, Bắc Ninh) từ thế kỷ VI.",
    "giaTri": "Khẳng định ý thức truy nguyên lịch sử tư tưởng dân tộc lâu đời từ thời Vạn Xuân sang kỷ nguyên Đại Việt.",
    "nguon": "Thiền uyển tập anh; Thơ văn Lý – Trần, Tập I."
  },
  {
    "id": "tc-014",
    "title": "Phạt Tống Lộ Bố Văn (Bản Văn Lộ Bố Đánh Tống)",
    "hanTitle": "伐宋露布文",
    "author": "Lý Thường Kiệt (1019–1105)",
    "year": "1075",
    "eraKey": "ngo-dinh-le-ly",
    "eraLabel": "Ngô – Đinh – Tiền Lê – Lý",
    "genre": "Hịch – Lộ bố quân sự",
    "image": "assets/images/di-tich/image4.jpg",
    "imageCaption": "Phòng tuyến Như Nguyệt và chiến lược 'Tiên phát chế nhân' (1075–1077).",
    "chuHan": "天生蒸民，君德則睦。君民之道，務在養民。今聞宋主昏庸，不循聖範，聽安石貪邪之計，作青苗助役之科，使百姓膏脂塗地，而資其肥己之謀。\n...\n本職奉國王命，指道北行，欲清妖孽之波濤，有分土無分民之意。",
    "phienAm": "Thiên sinh chưng dân, quân đức tắc mục. Quân dân chi đạo, vụ tại dưỡng dân. Kim văn Tống chủ hôn dung, bất tuần thánh phạm, thính An Thạch tham tà chi kế, tác thanh miêu, trợ dịch chi khoa, sử bách tính cao chi đồ địa, nhi tư kỳ phì kỷ chi mưu.\n...\nBản chức phụng quốc vương mệnh, chỉ đạo bắc hành, dục thanh yêu nghiệt chi ba đào, hữu phân thổ vô phân dân chi ý.",
    "verses": "Trời sinh ra dân chúng, vua hiền ắt hòa mục. Đạo làm chủ dân, cốt ở nuôi dân. Nay nghe vua Tống ngu hèn, chẳng tuân theo khuôn phép thánh nhân, lại tin kế tham tà của Vương An Thạch, bày những phép thanh miêu, trợ dịch, khiến trăm họ mệt nhọc lầm than mà riêng thỏa cái mưu nuôi mình béo mập.\n...\nNay bản chức vâng mệnh quốc vương chỉ đường tiến quân lên Bắc, muốn dẹp yên làn sóng yêu nghiệt, chỉ có ý phân biệt quốc thổ, không phân biệt chúng dân.\n(Bản dịch Trần Văn Giáp)",
    "hoanCanh": "Cuối năm 1075, thực hiện chủ trương 'Ngồi yên đợi giặc không bằng đem quân đánh trước để chặn mũi nhọn của giặc', Lý Thường Kiệt niêm yết bài Lộ bố trên đường tiến công căn cứ hậu cần Ung – Khâm – Liêm.",
    "giaTri": "Kiệt tác tâm lý chiến và ngoại giao chính nghĩa: nêu cao ngọn cờ 'vụ tại dưỡng dân' (cốt ở nuôi dân) để phân hóa hàng ngũ đối phương.",
    "nguon": "Tống sử; Hoàng Xuân Hãn, Lý Thường Kiệt – Lịch sử ngoại giao và tông giáo triều Lý."
  },
  {
    "id": "tc-015",
    "title": "Tụng Giá Hoàn Kinh Sư (Phò Giá Về Kinh)",
    "hanTitle": "從駕還京師",
    "author": "Thượng tướng Thái sư Trần Quang Khải (1241–1294)",
    "year": "1285",
    "eraKey": "dong-a-tran",
    "eraLabel": "Hào Khí Đông A Thời Trần – Hồ",
    "genre": "Ngũ ngôn tứ tuyệt · Khải hoàn ca",
    "image": "images/thi-ca/28-battle-of-b-ch-ng-1288-map-vi.jpg",
    "imageCaption": "Chiến công Chương Dương – Hàm Tử – Bạch Đằng thời Trần chống quân Nguyên – Mông.",
    "chuHan": "奪槊章陽渡，\n擒胡鹹子關。\n太平須致力，\n萬古此江山。",
    "phienAm": "Đoạt sáo Chương Dương độ,\nCầm Hồ Hàm Tử quan.\nThái bình tu trí lực,\nVạn cổ thử giang san!",
    "verses": "Chương Dương cướp giáo giặc,\nHàm Tử bắt quân thù.\nThái bình nên gắng sức,\nNon nước ấy ngàn thu.\n(Bản dịch Trần Trọng Kim)",
    "hoanCanh": "Sáng tác tháng 6 năm Ất Dậu (1285) trong tiệc rượu đón Thái thượng hoàng Trần Thánh Tông và vua Trần Nhân Tông trở về kinh thành Thăng Long sau đại thắng kháng chiến chống Nguyên – Mông lần thứ hai.",
    "giaTri": "Bản khải hoàn ca sảng khoái hào hùng bậc nhất lịch sử, kết tinh lời căn dặn chiến lược: trong buổi thái bình càng phải dốc sức dựng xây để non sông bền vững muôn đời.",
    "nguon": "Đại Việt sử ký toàn thư, Bản kỷ, Quyển V; SGK Ngữ văn."
  },
  {
    "id": "tc-016",
    "title": "Thuật Hoài (Tỏ Lòng)",
    "hanTitle": "述懷",
    "author": "Điện súy Thượng tướng quân Phạm Ngũ Lão (1255–1320)",
    "year": "Khoảng 1285",
    "eraKey": "dong-a-tran",
    "eraLabel": "Hào Khí Đông A Thời Trần – Hồ",
    "genre": "Thất ngôn tứ tuyệt · Hào khí Đông A",
    "image": "images/thi-ca/30-n-th-c-th-nh-tr-n-qu-n-1-th-ng-12-n-m-2021-ban-t.jpg",
    "imageCaption": "Ban thờ Điện súy Thượng tướng quân Phạm Ngũ Lão — danh tướng bách chiến bách thắng nhà Trần.",
    "chuHan": "橫槊江山恰幾秋，\n三軍貔虎氣吞牛。\n男兒未了功名債，\n羞聽人間說武侯。",
    "phienAm": "Hoành sáo giang sơn kháp kỷ thu,\nTam quân tì hổ khí thôn ngưu.\nNam nhi vị liễu công danh trái,\nTu thính nhân gian thuyết Vũ Hầu.",
    "verses": "Múa giáo non sông trải mấy thu,\nBa quân khí mạnh nuốt trôi trâu.\nCông danh nam tử còn vương nợ,\nLuống thẹn tai nghe chuyện Vũ Hầu!\n(Bản dịch Bùi Văn Nguyên)",
    "hoanCanh": "Sáng tác giữa những năm tháng quân dân Đại Việt sục sôi chuẩn bị và chiến đấu chống đế quốc Nguyên – Mông thế kỷ XIII.",
    "giaTri": "Tượng đài kỳ vĩ của người anh hùng cầm ngang ngọn giáo trấn giữ non sông và sức mạnh 'khí thôn ngưu' (át sao Ngưu / nuốt trôi trâu) của ba quân thời Trần.",
    "nguon": "Thơ văn Lý – Trần, Tập II; SGK Ngữ văn 10."
  },
  {
    "id": "tc-017",
    "title": "Dụ Chư Tì Tướng Hịch Văn (Hịch Tướng Sĩ)",
    "hanTitle": "諭諸裨將檄文",
    "author": "Hưng Đạo Đại Vương Trần Quốc Tuấn (k.1230–1300)",
    "year": "1284",
    "eraKey": "dong-a-tran",
    "eraLabel": "Hào Khí Đông A Thời Trần – Hồ",
    "genre": "Hịch văn quân sự · Thiên cổ hùng văn",
    "image": "images/tran-hung-dao.jpg",
    "imageCaption": "Quốc công Tiết chế Hưng Đạo Đại Vương Trần Quốc Tuấn — tác giả Hịch tướng sĩ (1284).",
    "chuHan": "余常臨餐忘食，中夜撫枕，涕泗交頤，心腹如搗，常以未能食肉寢皮、茹肝飲血為恨也。雖余之百身膏於草野，余之千尸裹於馬革，亦願為之。",
    "phienAm": "Dư thường lâm xan vong thực, trung dạ phủ chẩm, thế tứ giao di, tâm phúc như đảo, thường dĩ vị năng thực nhục tẩm bì, nhứ can ẩm huyết vi hận dã. Tuy dư chi bách thân cao ư thảo dã, dư chi thiên thi khỏa ư mã cách, diệc nguyện vi chi.",
    "verses": "Ta thường tới bữa quên ăn, nửa đêm vỗ gối; ruột đau như cắt, nước mắt đầm đìa; chỉ căm tức chưa xả thịt lột da, nuốt gan uống máu quân thù. Dẫu cho trăm thân này phơi ngoài nội cỏ, nghìn xác này gói trong da ngựa, ta cũng vui lòng!\n...\nNay ta chọn binh pháp các nhà hợp làm một quyển gọi là 'Binh thư yếu lược'. Nếu các ngươi biết chuyên tập sách này, theo lời dạy bảo của ta, thì mới phải đạo thần chủ; nhược bằng khinh bỏ sách này, trái lời dạy bảo của ta, tức là kẻ nghịch thù!",
    "hoanCanh": "Soạn trước cuộc kháng chiến chống Nguyên – Mông lần thứ hai (cuối năm 1284) để khích lệ các tì tướng học tập Binh thư yếu lược và quyết tử giữ nước.",
    "giaTri": "Đỉnh cao văn chính luận cổ điển Việt Nam: lập luận sắc bén, cảm xúc sục sôi, kết tinh lòng yêu nước nồng nàn và ý chí quật cường toàn quân.",
    "nguon": "Đại Việt sử ký toàn thư, Bản kỷ, Quyển V; SGK Ngữ văn 8."
  },
  {
    "id": "tc-018",
    "title": "Bạch Đằng Giang Phú (Phú Sông Bạch Đằng)",
    "hanTitle": "白藤江賦",
    "author": "Trương Hán Siêu (? – 1354)",
    "year": "Khoảng đầu thế kỷ XIV",
    "eraKey": "dong-a-tran",
    "eraLabel": "Hào Khí Đông A Thời Trần – Hồ",
    "genre": "Phú cổ thể · Hoài cổ & Tự hào dân tộc",
    "image": "images/thi-ca/25-cua-song-bach-dang.jpg",
    "imageCaption": "Cửa sông Bạch Đằng lịch sử — nơi ghi dấu chiến thắng năm 938, 981 và đại thắng năm 1288.",
    "chuHan": "大江兮滾滾，\n洪濤巨浪兮朝宗無盡。\n仁人兮聞名，\n匪人兮俱泯。\n...\n二聖兮並明，\n就此江兮洗甲兵。\n胡塵不敢動兮，千古昇平。\n信知：不在關河之險兮，\n惟在懿德之莫京。",
    "phienAm": "Đại giang hề cổn cổn,\nHồng đào cự lãng hề triều tông vô tận.\nNhân nhân hề văn danh,\nPhỉ nhân hề câu mẫn.\n...\nNhị thánh hề tịnh minh,\nTựu thử giang hề tẩy giáp binh.\nHồ trần bất cảm động hề, thiên cổ thăng bình.\nTín tri: Bất tại quan hà chi hiểm hề,\nDuy tại ý đức chi mạc kinh.",
    "verses": "Sông Đằng một dải dài ghê,\nLuồng to sóng lớn dồn về biển Đông.\nNhững người bất nghĩa tiêu vong,\nNghìn thu chỉ có anh hùng lưu danh!\n...\nGiặc tan muôn thuở thăng bình,\nBởi đâu đất hiểm, cốt mình đức cao!\n(Bản dịch Đông Châu Nguyễn Hữu Tiến & Bùi Văn Nguyên)",
    "hoanCanh": "Danh nho Trương Hán Siêu dạo thuyền qua cửa sông Bạch Đằng sau đại thắng 1288, xúc cảm trước non sông hùng vĩ và công tích của Trùng Hưng Nhị Thánh cùng Trần Hưng Đạo.",
    "giaTri": "Đỉnh cao thể phú văn học trung đại, đúc kết triết lý giữ nước sâu sắc: địa thế hiểm yếu là quý, nhưng quyết định thắng lợi cuối cùng chính là đức độ và sức mạnh con người ('bởi đâu đất hiểm, cốt mình đức cao').",
    "nguon": "Hoàng Việt văn tuyển; Thơ văn Lý – Trần, Tập II; SGK Ngữ văn 10."
  },
  {
    "id": "tc-019",
    "title": "Cảm Hoài (Nỗi Lòng)",
    "hanTitle": "感懷",
    "author": "Đặng Dung (? – 1414)",
    "year": "Khoảng 1409–1413",
    "eraKey": "dong-a-tran",
    "eraLabel": "Hào Khí Đông A Thời Trần – Hồ",
    "genre": "Thất ngôn bát cú Đường luật · Bi tráng",
    "image": "images/tu-sach/hinh-4-tran-quoc-tuan-binh-thu.jpg",
    "imageCaption": "Khí phách người tráng sĩ Hậu Trần mài gươm dưới trăng thề diệt giặc Minh cứu nước.",
    "chuHan": "世事悠悠奈老何，無窮天地入酣歌。\n時來屠釣成功易，事去英雄飲恨多。\n致主有懷扶地軸，洗兵無路挽天河。\n國讎未報頭先白，幾度龍泉戴月磨。",
    "phienAm": "Thế sự du du nại lão hà, / Vô cùng thiên địa nhập hàm ca.\nThời lai đồ điếu thành công dị, / Sự khứ anh hùng ẩm hận đa.\nTrí chúa hữu hoài phù địa trục, / Tẩy binh vô lộ vãn thiên hà.\nQuốc thù vị báo đầu tiên bạc, / Kỷ độ Long Tuyền đái nguyệt ma!",
    "verses": "Việc đời bối rối tuổi già vay,\nTrời đất vô cùng một cuộc say.\nBần tiện gặp thời lên cũng dễ,\nAnh hùng lỡ bước ngẫm càng cay.\nVai khiêng trái đất mong phò chúa,\nGiáp gột sông trời khó vạch mây.\nThù trả chưa xong đầu đã bạc,\nGươm mài bóng nguyệt biết bao rầy!\n(Bản dịch Phan Kế Bính)",
    "hoanCanh": "Tướng quân Đặng Dung lãnh đạo nghĩa quân Hậu Trần kiên cường kháng chiến chống giặc Minh đầu thế kỷ XV trước khi tuẫn tiết năm 1414.",
    "giaTri": "Bức tượng đài bi tráng bất hủ: người anh hùng đầu bạc trắng vẫn đội ánh trăng mài gươm Long Tuyền vì nợ nước thù nhà chưa trả xong.",
    "nguon": "Đại Việt sử ký toàn thư, Bản kỷ, Quyển IX; Thơ văn Lý – Trần, Tập III."
  },
  {
    "id": "tc-020",
    "title": "Xuân Hiểu (Buổi Sớm Mùa Xuân)",
    "hanTitle": "春曉",
    "author": "Phật hoàng Trần Nhân Tông (1258–1308)",
    "year": "Cuối thế kỷ XIII",
    "eraKey": "dong-a-tran",
    "eraLabel": "Hào Khí Đông A Thời Trần – Hồ",
    "genre": "Ngũ ngôn tứ tuyệt · Trữ tình thiên nhiên",
    "image": "images/thi-ca/19-tr-n-nh-n-t-ng-tl-sxsc.jpg",
    "imageCaption": "Đức vua – Phật hoàng Trần Nhân Tông, vị hoàng đế lãnh đạo hai cuộc kháng chiến chống Nguyên thắng lợi (1285, 1288).",
    "chuHan": "睡起啟窗扉，\n不知春已歸。\n一雙白蝴蝶，\n拍拍趁花飛。",
    "phienAm": "Thụy khởi khải song phi,\nBất tri xuân dĩ quy.\nNhất song bạch hồ điệp,\nPhách phách sấn hoa phi.",
    "verses": "Ngủ dậy mở cánh cửa,\nChẳng hay xuân đã về.\nĐôi bướm trắng dập dờn,\nPhơi phới bay tìm hoa.",
    "hoanCanh": "Sáng tác bởi vị vua anh hùng Trần Nhân Tông trong những năm tháng đất nước thanh bình sau khói lửa chiến chinh.",
    "giaTri": "Tinh tế, trong trẻo và tràn đầy tình yêu sự sống, cho thấy tâm hồn thi sĩ thanh cao ẩn sau bản lĩnh vị tổng tư lệnh ba quân.",
    "nguon": "Trần Nhân Tông thi tập; Thơ văn Lý – Trần, Tập II."
  },
  {
    "id": "tc-021",
    "title": "Thiên Trường Vãn Vọng (Buổi Chiều Đứng Ở Phủ Thiên Trường Trông Ra)",
    "hanTitle": "天長晚望",
    "author": "Phật hoàng Trần Nhân Tông (1258–1308)",
    "year": "Khoảng 1294–1299",
    "eraKey": "dong-a-tran",
    "eraLabel": "Hào Khí Đông A Thời Trần – Hồ",
    "genre": "Thất ngôn tứ tuyệt · Quê hương bình dị",
    "image": "images/doc-mo-rong/period_p12_1.jpeg",
    "imageCaption": "Cảnh chiều quê Bắc Bộ yên ả nơi hành cung Thiên Trường (Nam Định) thời Trần.",
    "chuHan": "村後村前淡似煙，\n半無半有夕陽邊。\n牧童笛裡牛歸盡，\n白鷺雙雙飛下田。",
    "phienAm": "Thôn hậu thôn tiền đạm tự yên,\nBán vô bán hữu tịch dương biên.\nMục đồng địch lý ngưu quy tận,\nBạch lộ song song phi hạ điền.",
    "verses": "Trước xóm sau thôn tựa khói lồng,\nBóng chiều man mác có dường không.\nMục đồng sáo vẳng trâu về hết,\nCò trắng từng đôi liệng xuống đồng.\n(Bản dịch Ngô Tất Tố)",
    "hoanCanh": "Thái thượng hoàng Trần Nhân Tông về thăm quê hương Tức Mặc – Thiên Trường (Nam Định), ngắm cảnh hoàng hôn làng quê thanh bình.",
    "giaTri": "Dù là bậc chí tôn, nhà vua vẫn gắn bó máu thịt với tiếng sáo mục đồng, đàn trâu và cánh cò đồng ruộng — vẻ đẹp nhân văn gần dân đặc sắc thời Trần.",
    "nguon": "Thơ văn Lý – Trần, Tập II; SGK Ngữ văn 7."
  },
  {
    "id": "tc-022",
    "title": "Cư Trần Lạc Đạo Phú — Kệ Kết (Ở Đời Vui Đạo)",
    "hanTitle": "居塵樂道賦",
    "author": "Phật hoàng Trần Nhân Tông (1258–1308)",
    "year": "Khoảng 1300",
    "eraKey": "dong-a-tran",
    "eraLabel": "Hào Khí Đông A Thời Trần – Hồ",
    "genre": "Phú chữ Nôm & Kệ chữ Hán · Thiền phái Trúc Lâm",
    "image": "images/thi-ca/48-ki-p-b-c-temple-in-1904.jpg",
    "imageCaption": "Không gian văn hóa Trúc Lâm Yên Tử – Vĩnh Nghiêm – Kiếp Bạc thời Trần.",
    "chuHan": "居塵樂道且隨緣，\n飢則餐兮困則眠。\n家中有寶休尋覓，\n對境無心莫問禪。",
    "phienAm": "Cư trần lạc đạo thả tùy duyên,\nCơ tắc xan hề khốn tắc miên.\nGia trung hữu bảo hưu tầm mịch,\nĐối cảnh vô tâm mạc vấn thiền.",
    "verses": "Ở đời vui đạo hãy tùy duyên,\nĐói cứ ăn đi, mệt ngủ liền.\nTrong nhà có báu thôi tìm kiếm,\nĐối cảnh vô tâm chớ hỏi thiền!",
    "hoanCanh": "Tác phẩm chữ Nôm sớm nhất còn nguyên vẹn trong lịch sử văn học Việt Nam (10 hội phú Nôm kết bằng 4 câu kệ Hán), tuyên ngôn sáng lập Thiền phái Trúc Lâm Yên Tử thuần Việt.",
    "giaTri": "Đặt nền móng cho văn học chữ Nôm bác học và triết học nhập thế Việt Nam: tu hành không tách rời cuộc sống và trách nhiệm với đất nước.",
    "nguon": "Tam Tổ thực lục; Thơ văn Lý – Trần, Tập II."
  },
  {
    "id": "tc-023",
    "title": "Bạch Đằng Giang (Vịnh Sông Bạch Đằng)",
    "hanTitle": "白藤江",
    "author": "Vua Trần Minh Tông (1300–1357)",
    "year": "Đầu thế kỷ XIV",
    "eraKey": "dong-a-tran",
    "eraLabel": "Hào Khí Đông A Thời Trần – Hồ",
    "genre": "Thất ngôn bát cú Đường luật",
    "image": "assets/images/di-tich/image3.jpg",
    "imageCaption": "Quần thể di tích Bạch Đằng Giang — nơi hai triều Ngô và Trần chôn vùi mộng xâm lăng phương Bắc.",
    "chuHan": "挽雲劍戟碧巑岏，\n海唇吞潮捲雪瀾。\n綴地花鈿春雨霽，\n撼天松籟晚霜寒。\n山河今古雙開眼，\n胡越贏輸一倚欄。\n江水渟涵斜日影，\n錯疑戰血未曾乾。",
    "phienAm": "Vãn vân kiếm kích bích toàn ngoan,\nHải thẩn thôn triều quyển tuyết lan.\nXuyết địa hoa điền xuân vũ tễ,\nHám thiên tùng lại vãn sương hàn.\nSơn hà kim cổ song khai nhãn,\nHồ Việt doanh thâu nhất ỷ lan.\nGiang thủy đình hàm tà nhật ảnh,\nThác nghi chiến huyết vị tằng can.",
    "verses": "Chạm mây gươm giáo, xanh von vót,\nSóng tuyết khi đầy lại lúc vơi.\nMưa tạnh hoa phô vàng mặt đất,\nSương lừa thông réo tiếng vang trời.\nNon sông kim cổ hai lần dậy,\nHồ Việt hơn thua, một thoáng thôi.\nChan chứa dòng sông ngầu bóng xế,\nNgỡ là máu giặc hãy còn tươi.\n(Bản dịch Đào Phương Bình – Nam Trân)",
    "hoanCanh": "Vua Trần Minh Tông tuần du qua sông Bạch Đằng lúc hoàng hôn, nhìn ánh nắng đỏ rực trên sóng nước liên tưởng đến trận đại thủy chiến năm 1288 của cha ông.",
    "giaTri": "Hình ảnh mặt trời chiều nhuộm đỏ dòng sông như máu giặc năm xưa vừa tráng lệ vừa hùng hồn niềm tự hào lịch sử.",
    "nguon": "Trần Minh Tông thi tập; Thơ văn Lý – Trần, Tập II."
  },
  {
    "id": "tc-024",
    "title": "Đăng Bảo Đài Sơn (Lên Núi Bảo Đài)",
    "hanTitle": "登寶臺山",
    "author": "Phật hoàng Trần Nhân Tông (1258–1308)",
    "year": "Cuối thế kỷ XIII",
    "eraKey": "dong-a-tran",
    "eraLabel": "Hào Khí Đông A Thời Trần – Hồ",
    "genre": "Ngũ ngôn bát cú Đường luật",
    "image": "images/thi-ca/10-v-nh-h-long-nks.jpg",
    "imageCaption": "Non nước vùng Đông Bắc – Yên Tử hùng vĩ trong thơ ca các vua Trần.",
    "chuHan": "地寂臺逾古，\n時來春未深。\n雲山相遠近，\n花徑半晴陰。\n萬事水流水，\n百年心語心。\n倚欄橫玉笛，\n明月滿胸襟。",
    "phienAm": "Địa tịch đài du cổ,\nThời lai xuân vị thâm.\nVân sơn tương viễn cận,\nHoa kính bán tình âm.\nVạn sự thủy lưu thủy,\nBách niên tâm ngữ tâm.\nỶ lan hoành ngọc địch,\nMinh nguyệt mãn hung khâm.",
    "verses": "Đất vắng, đài thêm cổ,\nNgày qua, xuân chửa nồng.\nGần xa, mây núi ngất,\nNắng rợp, ngõ hoa lồng.\nMuôn việc nước trôi nước,\nTrăm năm lòng nhủ lòng.\nTựa hiên, nâng sáo ngọc,\nĐầy ngực ánh trăng trong.\n(Bản dịch Ngô Tất Tố)",
    "hoanCanh": "Sáng tác trên hành trình du ngoạn núi non vùng Đông Bắc của Đức vua Trần Nhân Tông.",
    "giaTri": "Bút pháp hàm súc kiểu Đường thi hòa quyện cảm quan thiên nhiên thanh khiết Việt Nam.",
    "nguon": "Thơ văn Lý – Trần, Tập II."
  },
  {
    "id": "tc-025",
    "title": "Hạ Cảnh (Cảnh Ngày Hè)",
    "hanTitle": "夏景",
    "author": "Vua Trần Thánh Tông (1240–1290)",
    "year": "Thế kỷ XIII",
    "eraKey": "dong-a-tran",
    "eraLabel": "Hào Khí Đông A Thời Trần – Hồ",
    "genre": "Thất ngôn tứ tuyệt · Cảnh vật mùa hạ",
    "image": "images/thi-ca/17-h-t-y-ho-ng-h-n-nks.jpg",
    "imageCaption": "Mùa hạ thanh bình nơi cung điện và đầm sen đất Thăng Long – Thiên Trường.",
    "chuHan": "窈窕華堂晝影長，\n荷花吹起北風涼。\n園林雨過綠成幄，\n三兩蟬聲鬧夕陽。",
    "phienAm": "Yểu điệu hoa đường trú ảnh trường,\nHà hoa xuy khởi bắc phong lương.\nViên lâm vũ quá lục thành ác,\nTam lưỡng thiền thanh náo tịch dương.",
    "verses": "Nhà hoa thăm thẳm, bóng ngày rủ dài,\nHoa sen thổi dậy gió bắc mát.\nVườn rừng mưa tạnh xanh thành trướng,\nĐôi ba tiếng ve rộn bóng chiều.",
    "hoanCanh": "Vua Trần Thánh Tông — vị vua chủ trì Hội nghị Diên Hồng lịch sử — ghi lại khoảnh khắc ngày hè trong sáng sau cơn mưa.",
    "giaTri": "Hương sen, bóng cây râm mát và tiếng ve rộn rã tạo nên bức tranh mùa hè Việt Nam sống động, yêu đời.",
    "nguon": "Việt âm thi tập; Thơ văn Lý – Trần, Tập II."
  },
  {
    "id": "tc-026",
    "title": "Hành Dịch Đăng Gia Sơn (Đi Tuần Lên Núi Quê Nhà)",
    "hanTitle": "行役登家山",
    "author": "Hiệp Thạch Phạm Sư Mạnh (Thế kỷ XIV)",
    "year": "Khoảng 1345–1360",
    "eraKey": "dong-a-tran",
    "eraLabel": "Hào Khí Đông A Thời Trần – Hồ",
    "genre": "Ngũ ngôn cổ phong · Biên cương & Quê hương",
    "image": "images/thi-ca/20-vietnam-1226-1400.jpg",
    "imageCaption": "Cương vực Đại Việt thời Trần vươn rộng hùng cường khắp miền biên viễn Đông Bắc – Tây Bắc.",
    "chuHan": "行役登家山，\n翹首萬里天。\n...\n洶洶白藤濤，\n想象吳王船。\n憶昔重興帝，\n刻轉坤斡乾。\n至今四海民，\n長說擒胡年。",
    "phienAm": "Hành dịch đăng gia sơn,\nKiều thủ vạn lý thiên.\n...\nHung hung Bạch Đằng đào,\nTưởng tượng Ngô Vương thuyền.\nỨc tích Trùng Hưng đế,\nKhắc chuyển khôn oát càn.\nChí kim tứ hải dân,\nTrường thuyết cầm Hồ niên.",
    "verses": "Hành quân qua núi nhà,\nNgẩng đầu nhìn muôn dặm.\n...\nCuồn cuộn sóng Bạch Đằng,\nTưởng như thuyền Ngô Vương.\nNhớ xưa vua Trùng Hưng,\nXoay chuyển cả càn khôn.\nCho đến nay dân bốn biển,\nVẫn còn nhắc mãi năm bắt giặc Hồ!",
    "hoanCanh": "Danh thần Phạm Sư Mạnh trên đường đi tuần thú biên cương Đông Bắc, dừng chân trên núi Hiệp Sơn (Kinh Môn, Hải Dương) phóng tầm mắt về cửa sông Bạch Đằng.",
    "giaTri": "Thơ biên tái hùng tráng thời Trần, tràn ngập niềm kiêu hãnh về núi sông hùng hiểm của Tổ quốc.",
    "nguon": "Hiệp Thạch tập; Thơ văn Lý – Trần, Tập III."
  },
  {
    "id": "tc-027",
    "title": "Chi Lăng Động (Động Chi Lăng)",
    "hanTitle": "支稜洞",
    "author": "Hiệp Thạch Phạm Sư Mạnh (Thế kỷ XIV)",
    "year": "Thế kỷ XIV",
    "eraKey": "dong-a-tran",
    "eraLabel": "Hào Khí Đông A Thời Trần – Hồ",
    "genre": "Thất ngôn bát cú · Ải hiểm biên thùy",
    "image": "images/doc-mo-rong/thoi_ky_3_ban_do.jpg",
    "imageCaption": "Ải Chi Lăng (Lạng Sơn) — bức tường thành đá thiên nhiên che chắn biên cương phía Bắc Đại Việt.",
    "chuHan": "千里巡邊殷鼓鼙，\n藩城蠻寨一醯雞。\n澗南澗北紅旗轉，\n軍後軍前青兕啼。\n漊瀨谷深於井底，\n支陵關險與天齊。\n臨風跋馬高回首，\n禁闕岧嶢雲氣西。",
    "phienAm": "Thiên lý tuần biên ân cổ bề,\nPhiên thành man trại nhất ê kê.\nGiản nam giản bắc hồng kỳ chuyển,\nQuân hậu quân tiền thanh hủy đề.\nLâu Lại cốc thâm ư tỉnh để,\nChi Lăng quan hiểm dữ thiên tề.\nLâm phong bạt mã cao hồi thủ,\nCấm khuyết thiều nghiêu vân khí tây.",
    "verses": "Nổi trống tuần biên bước dặm ngàn,\nXem tày trùng nhỏ khóm Phiên, Man.\nQuạt cờ đồng đội che đầu núi,\nGầm thét ba quân kéo một đoàn.\nLâu Lại hang sâu dò khó tới,\nChi Lăng cửa hiểm vượt khôn toan.\nNgựa dong trước gió nghiêng đầu ngắm,\nCung khuyết mây đài lúc rợp tan.\n(Bản dịch Đinh Văn Chấp)",
    "hoanCanh": "Sáng tác khi Phạm Sư Mạnh đi kinh lý vùng biên ải Lạng Sơn, khảo sát địa thế quân sự ải Chi Lăng.",
    "giaTri": "Khẳng định ý thức phòng thủ biên cương nghiêm mật của nhà nước Đại Việt thời Trần.",
    "nguon": "Hiệp Thạch tập; Toàn Việt thi lục."
  },
  {
    "id": "tc-028",
    "title": "Quy Hứng (Hứng Trở Về)",
    "hanTitle": "歸興",
    "author": "Giới Hiên Nguyễn Trung Ngạn (1289–1370)",
    "year": "Khoảng 1314–1324",
    "eraKey": "dong-a-tran",
    "eraLabel": "Hào Khí Đông A Thời Trần – Hồ",
    "genre": "Thất ngôn tứ tuyệt · Tình yêu hương vị quê nhà",
    "image": "images/doc-mo-rong/period_p13_1.jpeg",
    "imageCaption": "Vẻ đẹp bình dị của tằm dâu, cua béo, rượu nếp làng quê Đại Việt trong nỗi nhớ người đi sứ.",
    "chuHan": "老桑葉落蠶方盡，\n早稻花香蟹正肥。\n見說在家貧亦好，\n江南雖樂不如歸。",
    "phienAm": "Lão tang diệp lạc tàm phương tận,\nTảo đạo hoa hương giải chính phì.\nKiến thuyết tại gia bần diệc hảo,\nGiang Nam tuy lạc bất như quy.",
    "verses": "Dâu già lá rụng tằm vừa chín,\nLúa sớm bông thơm cua béo ghê.\nNghe nói ở nhà nghèo vẫn tốt,\nDầu vui đất khách chẳng bằng về.\n(Bản dịch Nhóm Lê Quý Đôn)",
    "hoanCanh": "Thần đồng Nguyễn Trung Ngạn đi sứ nhà Nguyên qua vùng Giang Nam trù phú nhưng lòng chỉ da diết nhớ mùa lúa sớm, mùa tằm chín quê hương Đại Việt.",
    "giaTri": "Tuyên ngôn tình yêu quê hương mộc mạc mà sâu nặng: cảnh phồn hoa đất khách không bao giờ sánh bằng hương lúa, con cua đồng nơi đất mẹ.",
    "nguon": "Giới Hiên thi tập; SGK Ngữ văn 10."
  },
  {
    "id": "tc-029",
    "title": "Xuân Đán (Buổi Sớm Đầu Xuân)",
    "hanTitle": "春旦",
    "author": "Tiều Ẩn Chu Văn An (1292–1370)",
    "year": "Thế kỷ XIV",
    "eraKey": "dong-a-tran",
    "eraLabel": "Hào Khí Đông A Thời Trần – Hồ",
    "genre": "Thất ngôn bát cú · Thanh cao khí tiết",
    "image": "images/thi-ca/21-institut-des-fils-de-letat-temple-de-la-litt-rat.jpg",
    "imageCaption": "Vạn thế sư biểu Chu Văn An — Tư nghiệp Quốc Tử Giám triều Trần, dâng Thất trảm sớ chấn chỉnh triều cương.",
    "chuHan": "寂寞山家鎮日閒，\n竹扉斜擁護輕寒。\n碧迷草色天如醉，\n紅濕花梢露未乾。\n身與孤雲長戀岫，\n心同古井不生瀾。\n柏薰半冷茶煙歇，\n溪鳥一聲春夢殘。",
    "phienAm": "Tịch mịch sơn gia trấn nhật nhàn,\nTrúc phi tà ủng hộ khinh hàn.\nBích mê thảo sắc thiên như túy,\nHồng thấp hoa tiêu lộ vị can.\nThân dữ cô vân trường luyến tụ,\nTâm đồng cổ tỉnh bất sinh lan.\nBách huân bán lãnh trà yên yết,\nKhê điểu nhất thanh xuân mộng tàn.",
    "verses": "Núi xa, nhà quạnh, suốt ngày nhàn,\nSe lạnh gài nghiêng cửa trúc hoang.\nXanh biếc màu mây, trời luý tuý,\nHồng hoen hoa nụ, móc chưa tan.\nLòng như giếng cổ không xao sóng,\nThân với mây đơn mãi nhớ ngàn.\nHương bách dịu dần, trà hết khói,\nChim khe một tiếng mộng xuân tàn.\n(Bản dịch Vĩnh Ba)",
    "hoanCanh": "Sau khi dâng 'Thất trảm sớ' xin chém 7 tên gian thần không được vua Trần Dụ Tông nghe, thầy Chu Văn An từ quan về núi Phượng Hoàng (Chí Linh) dạy học, viết sách.",
    "giaTri": "Biểu tượng sáng trong như trăng gió và hoa mai mùa đông của bậc 'Vạn thế sư biểu' Việt Nam.",
    "nguon": "Tiều Ẩn thi tập; Thơ văn Lý – Trần, Tập III."
  },
  {
    "id": "tc-030",
    "title": "Nhâm Dần Lục Nguyệt Tác (Tháng Sáu Năm Nhâm Dần)",
    "hanTitle": "壬寅六月作",
    "author": "Tư đồ Trần Nguyên Đán (1325–1390)",
    "year": "1362",
    "eraKey": "dong-a-tran",
    "eraLabel": "Hào Khí Đông A Thời Trần – Hồ",
    "genre": "Thất ngôn tứ tuyệt · Thương dân ưu thời",
    "image": "images/thi-ca/45-national-museum-vietnamese-history-65-cropped.jpg",
    "imageCaption": "Băng Hồ Trần Nguyên Đán (ông ngoại Nguyễn Trãi) — bậc đại thần suốt đời đau đáu nỗi lo dân chúng.",
    "chuHan": "年來夏旱又秋霖，\n禾槁苗傷害轉深。\n三萬卷書無用處，\n白頭空負愛民心！",
    "phienAm": "Niên lai hạ hạn hựu thu lâm,\nHòa cảo miêu thương hại chuyển thâm.\nTam vạn quyển thư vô dụng xứ,\nBạch đầu không phụ ái dân tâm!",
    "verses": "Năm nay hạ hạn lại thu mưa,\nĐau nỗi mùa màng những thiệt thua;\nBa vạn sách dày đành xếp xó,\nYêu dân còn nợ, mái đầu phơ.\n(Bản dịch Trần Lê Sáng)",
    "hoanCanh": "Mùa hè năm Nhâm Dần (1362) hạn hán rồi mưa lụt liên miên làm mất mùa đói kém, quan Tư đồ Trần Nguyên Đán tự trách mình đọc ba vạn quyển sách mà chưa cứu hết khổ đau của dân.",
    "giaTri": "Tấm lòng 'ái dân tâm' cao cả của Trần Nguyên Đán chính là cội nguồn hun đúc tư tưởng 'nhân nghĩa cốt ở yên dân' của người cháu ngoại Nguyễn Trãi sau này.",
    "nguon": "Băng Hồ ngọc hắc tập; Thơ văn Lý – Trần, Tập III."
  },
  {
    "id": "tc-031",
    "title": "Đáp Bắc Nhân Vấn An Nam Phong Tục (Trả Lời Người Phương Bắc Hỏi Phong Tục An Nam)",
    "hanTitle": "答北人問安南風俗",
    "author": "Hồ Quý Ly (1336–1407)",
    "year": "1407 (Hoàng Việt thi tuyển)",
    "eraKey": "dong-a-tran",
    "eraLabel": "Hào Khí Đông A Thời Trần – Hồ",
    "genre": "Thất ngôn tứ tuyệt · Bản sắc văn hiến",
    "image": "images/thi-ca/33-c-ng-nam.jpg",
    "imageCaption": "Cổng Nam Thành Nhà Hồ (Vĩnh Lộc, Thanh Hóa) — Di sản Văn hóa Thế giới UNESCO.",
    "chuHan": "欲問安南事，安南風俗淳。\n衣冠唐制度，禮樂漢君臣。\n玉甕開新酒，金刀斫細鱗。\n年年二三月，桃李一般春。",
    "phienAm": "Dục vấn An Nam sự, / An Nam phong tục thuần.\nY quan Đường chế độ, / Lễ nhạc Hán quân thần.\nNgọc ủng khai tân tửu, / Kim đao chước tế lân.\nNiên niên nhị tam nguyệt, / Đào lý nhất ban xuân.",
    "verses": "Muốn hỏi chuyện An Nam,\nAn Nam phong tục thuần.\nÁo mũ ngang chế độ Đường,\nLễ nhạc sánh vua tôi Hán.\nChum ngọc mở rượu mới,\nDao vàng thái gỏi cá tươi.\nHằng năm tháng hai tháng ba,\nĐào mận cùng chung sắc xuân!",
    "hoanCanh": "Tương truyền sau năm 1407 khi bị giải sang phương Bắc, Hồ Quý Ly ứng đối trước người nhà Minh về phong tục thuần hậu của nước Nam (chép trong Hoàng Việt thi tuyển, Toàn Việt thi lục; giới khảo cứu cũng lưu ý dị bản 'Thượng vấn An Nam sự' của sứ thần Minh Ngô Bá Tông trong Tứ khố toàn thư).",
    "giaTri": "Tiền đề trực tiếp cho lập luận 'Phong tục Bắc Nam cũng khác' và văn hiến bình đẳng trong Bình Ngô đại cáo của Nguyễn Trãi.",
    "nguon": "Hoàng Việt thi tuyển; Toàn Việt thi lục."
  },
  {
    "id": "tc-032",
    "title": "Bạch Đằng Giang (Nguyễn Sưởng)",
    "hanTitle": "白藤江",
    "author": "Nguyễn Sưởng (Thế kỷ XIV)",
    "year": "Thế kỷ XIV",
    "eraKey": "dong-a-tran",
    "eraLabel": "Hào Khí Đông A Thời Trần – Hồ",
    "genre": "Thất ngôn tứ tuyệt · Triết lý nhân hòa",
    "image": "images/thi-ca/25-cua-song-bach-dang.jpg",
    "imageCaption": "Sông Bạch Đằng — nguồn cảm hứng bất tận cho dòng thơ ca yêu nước thời Trần.",
    "chuHan": "鯨觀如山草木春，\n海潮洶洶石嶙峋。\n誰知萬古重興業，\n半在關河半在人。",
    "phienAm": "Kình quan như sơn thảo mộc xuân,\nHải triều hung hung thạch lân tuân.\nThùy tri vạn cổ Trùng Hưng nghiệp,\nBán tại quan hà bán tại nhân.",
    "verses": "Mồ thù như núi, cỏ cây tươi,\nSóng biển gầm vang, đá ngất trời.\nSự nghiệp Trùng Hưng ai để biết,\nNửa do sông núi, nửa do người.\n(Bản dịch Đào Phương Bình)",
    "hoanCanh": "Danh sĩ Nguyễn Sưởng qua sông Bạch Đằng suy ngẫm về cội nguồn chiến thắng chống quân Nguyên.",
    "giaTri": "Đồng điệu với Trương Hán Siêu và Trần Hưng Đạo: sức mạnh đoàn kết 'vua tôi đồng lòng, anh em hòa mục' mới là thành trì kiên cố nhất.",
    "nguon": "Thơ văn Lý – Trần, Tập III."
  },
  {
    "id": "tc-033",
    "title": "Bình Ngô Đại Cáo (Đại Cáo Bình Ngô)",
    "hanTitle": "平吳大誥",
    "author": "Ức Trai Nguyễn Trãi (1380–1442)",
    "year": "Mùa xuân 1428",
    "eraKey": "lam-son-le",
    "eraLabel": "Khởi Nghĩa Lam Sơn & Lê Sơ – Mạc",
    "genre": "Cáo văn biền ngẫu · Bản Tuyên ngôn Độc lập thứ hai",
    "image": "images/thi-ca/13-1.jpg",
    "imageCaption": "Mộc bản khắc chữ Hán Bình Ngô đại cáo (1428) — Thiên cổ hùng văn của dân tộc Việt Nam.",
    "chuHan": "仁義之舉，要在安民；弔伐之師，莫先去暴。\n惟我大越之國，實為文獻之邦。\n山川之封域既殊，南北之風俗亦異。\n自趙丁李陳之肇造我國，與漢唐宋元而各帝一方。\n雖強弱時有不同，而豪傑世未常乏。\n...\n卒能以大義而勝凶殘，以至仁而易強暴。",
    "phienAm": "Nhân nghĩa chi cử, yếu tại an dân; điếu phạt chi sư, mạc tiên khử bạo.\nDuy ngã Đại Việt chi quốc, thực vi văn hiến chi bang.\nSơn xuyên chi phong vực ký thù, nam bắc chi phong tục diệc dị.\nTự Triệu, Đinh, Lý, Trần chi triệu tạo ngã quốc, dữ Hán, Đường, Tống, Nguyên nhi các đế nhất phương.\nTuy cường nhược thì hữu bất đồng, nhi hào kiệt thế vị thường phạp.\n...\nTốt năng dĩ đại nghĩa nhi thắng hung tàn, dĩ chí nhân nhi dịch cường bạo.",
    "verses": "Việc nhân nghĩa cốt ở yên dân,\nQuân điếu phạt trước lo trừ bạo;\nNhư nước Đại Việt ta từ trước,\nVốn xưng nền văn hiến đã lâu,\nNúi sông bờ cõi đã chia,\nPhong tục Bắc Nam cũng khác;\nTừ Triệu, Đinh, Lý, Trần bao đời xây nền độc lập,\nCùng Hán, Đường, Tống, Nguyên mỗi bên hùng cứ một phương;\nTuy mạnh yếu có lúc khác nhau,\nSong hào kiệt thời nào cũng có.\n...\nĐem đại nghĩa để thắng hung tàn,\nLấy chí nhân mà thay cường bạo.\n(Bản dịch Ngô Tất Tố)",
    "hoanCanh": "Tháng Giêng năm Mậu Thân (1428), sau khi quét sạch 20 vạn quân Minh xâm lược, Nguyễn Trãi thừa lệnh Bình Định Vương Lê Lợi soạn Bình Ngô đại cáo bố cáo thiên hạ mở ra kỷ nguyên Đại Việt thái bình.",
    "giaTri": "Bản Tuyên ngôn Độc lập thứ hai của dân tộc, nâng khái niệm quốc gia độc lập lên tầm cao toàn diện: Văn hiến lâu đời – Lãnh thổ riêng – Phong tục riêng – Lịch sử các triều đại riêng – Nhân tài hào kiệt.",
    "nguon": "Đại Việt sử ký toàn thư, Bản kỷ thực lục, Quyển X; Bản dịch Ngô Tất Tố."
  },
  {
    "id": "tc-034",
    "title": "Chinh Điêu Cát Hãn Hoàn Quá Long Thủy Đê (Qua Đê Long Thủy)",
    "hanTitle": "征刁吉罕還過龍水堤",
    "author": "Bình Định Vương Lê Lợi (1385–1433)",
    "year": "1432",
    "eraKey": "lam-son-le",
    "eraLabel": "Khởi Nghĩa Lam Sơn & Lê Sơ – Mạc",
    "genre": "Thất ngôn bát cú Đường luật · Biên cương & Xã tắc",
    "image": "images/le-loi.jpg",
    "imageCaption": "Anh hùng dân tộc Lê Lợi (Lê Thái Tổ) — vị vua sáng tác thơ trên đường thân chinh giữ yên biên cương năm 1432.",
    "chuHan": "崎嶇險路不辭難，\n老我猶存鐵石肝。\n義氣掃空千瘴霧，\n壯心移盡萬重山。\n邊防好為籌方略，\n社稷應須計久安。\n虛道危灘三百曲，\n如今只作順流看。",
    "phienAm": "Kỳ khu hiểm lộ bất từ nan,\nLão ngã do tồn thiết thạch can.\nNghĩa khí tảo không thiên chướng vụ,\nTráng tâm di tận vạn trùng san.\nBiên phòng hảo vi trù phương lược,\nXã tắc ưng tu kế cửu an.\nHư đạo nguy than tam bách khúc,\nNhư kim chỉ tác thuận lưu khan.",
    "verses": "Hiểm nghèo bao quản đường non,\nGià này sắt đá vẫn còn bền gan.\nKhí ngay quét sạch mù ngàn,\nTấm lòng mạnh dạn trùng non thảy bừa.\nNgoài lo bờ cõi ngăn ngừa,\nTrong lo xã tắc căn cơ lâu dài.\nBa trăm ghềnh thác chẳng nài,\nMừng nay gió thuận buồm xuôi giữa dòng.\n(Bản dịch Nguyễn Văn Trình)",
    "hoanCanh": "Năm Nhâm Tý (1432), trên đường khao quân từ chiến dịch thân chinh dẹp loạn vùng Tây Bắc trở về qua đê Long Thủy (Thác Bờ, Hòa Bình), vua Lê Thái Tổ sáng tác bài thơ thất ngôn bát cú gửi gắm tâm huyết giữ yên biên cương.",
    "giaTri": "Thể hiện bản lĩnh sắt đá và tầm nhìn chiến lược lâu dài: 'Biên phòng hảo vi trù phương lược / Xã tắc ưng tu kế cửu an'.",
    "nguon": "Hoàng Việt thi tuyển; Toàn Việt thi lục; Hợp tuyển thơ văn Việt Nam, Tập II."
  },
  {
    "id": "tc-035",
    "title": "Thân Chinh Phục Lễ Châu Điêu Cát Hãn (Bia Ma Nhai Pú Huổi Chò)",
    "hanTitle": "親征復禮州刁吉罕",
    "author": "Vua Lê Thái Tổ (Lê Lợi, 1385–1433)",
    "year": "1431–1432",
    "eraKey": "lam-son-le",
    "eraLabel": "Khởi Nghĩa Lam Sơn & Lê Sơ – Mạc",
    "genre": "Ngũ ngôn bát cú · Bảo vật Quốc gia bia Ma Nhai",
    "image": "images/tu-sach/hinh-5-le-loi-nguyen-trai-lam-son.jpg",
    "imageCaption": "Vua Lê Thái Tổ tuần thú biên cương Tây Bắc và cho khắc bài thơ ngự chế lên vách đá Pú Huổi Chò (Lai Châu).",
    "chuHan": "狂賊敢逋誅，\n邊氓久傒蘇。\n叛臣從古有，\n險地自今無。\n草木驚風鶴，\n山川入版圖。\n題詩刻巖石，\n鎮我越西隅。",
    "phienAm": "Cuồng tặc cảm bô tru,\nBiên manh cửu hề tô.\nBạn thần tòng cổ hữu,\nHiểm địa tự kim vô.\nThảo mộc kinh phong hạc,\nSơn xuyên nhập bản đồ.\nĐề thi khắc nham thạch,\nTrấn ngã Việt tây ngu.",
    "verses": "Giặc cuồng dám trốn chết,\nDân biên chờ lâu rồi.\nPhản thần từ xưa có,\nĐất hiểm tự nay thôi.\nCỏ cây kinh tiếng gió,\nSông núi vào bản đồ.\nĐề thơ khắc đá núi,\nTrấn phía tây cõi bờ.\n(Bản dịch Phạm Trọng Điềm)",
    "hoanCanh": "Tháng Chạp năm Tân Hợi (đầu năm 1432), vua Lê Thái Tổ thân chinh dẹp phản loạn ở vùng Tây Bắc (Mường Lễ, Lai Châu) và sai khắc bài thơ chữ Hán lên vách đá Pú Huổi Chò bên bờ sông Đà (nay là Bảo vật Quốc gia).",
    "giaTri": "Lời khẳng định chủ quyền khắc vào đá núi Tây Bắc: 'Sơn xuyên nhập bản đồ / Đề thi khắc nham thạch, Trấn ngã Việt tây ngu' — giữ vững phên giậu phía Tây Tổ quốc.",
    "nguon": "Đại Việt sử ký toàn thư, Quyển X; Hồ sơ Bảo vật Quốc gia Bia Lê Lợi (Lai Châu)."
  },
  {
    "id": "tc-036",
    "title": "Côn Sơn Ca (Bài Ca Côn Sơn)",
    "hanTitle": "崑山歌",
    "author": "Ức Trai Nguyễn Trãi (1380–1442)",
    "year": "Khoảng 1438–1440",
    "eraKey": "lam-son-le",
    "eraLabel": "Khởi Nghĩa Lam Sơn & Lê Sơ – Mạc",
    "genre": "Lục bát Hán văn (Lục ngôn xen thất ngôn) · Thanh cao ẩn dật",
    "image": "images/thi-ca/39-nguyen-trai.jpg",
    "imageCaption": "Danh nhân văn hóa thế giới Nguyễn Trãi bên suối đá và rừng thông Côn Sơn (Chí Linh, Hải Dương).",
    "chuHan": "崑山有泉，其聲泠泠然，吾以為琴絃。\n崑山有石，雨洗苔鋪碧，吾以為簟席。\n巖中有松，萬里翠童童，吾於是乎偃息其中。\n林中有竹，千畝印寒綠，吾於是乎吟嘯其側。",
    "phienAm": "Côn Sơn hữu tuyền, kỳ thanh linh linh nhiên, ngô dĩ vi cầm huyền.\nCôn Sơn hữu thạch, vũ tẩy đài phô bích, ngô dĩ vi điệm tịch.\nNham trung hữu tùng, vạn lý thúy đồng đồng, ngô ư thị hồ yển tức kỳ trung.\nLâm trung hữu trúc, thiên mẫu ấn hàn lục, ngô ư thị hồ ngâm tiếu kỳ trắc.",
    "verses": "Côn Sơn suối chảy rì rầm,\nTa nghe như tiếng đàn cầm bên tai.\nCôn Sơn có đá rêu phơi,\nTa ngồi trên đá như ngồi đệm êm.\nTrong ghềnh thông mọc như nêm,\nTìm nơi bóng mát ta lên ta nằm.\nTrong rừng có bóng trúc râm,\nDưới màu xanh mát ta ngâm thơ nhàn.\n(Bản dịch Phan Võ – Lê Thước – Đào Phương Bình)",
    "hoanCanh": "Sáng tác khi Nguyễn Trãi lui về ở ẩn tại Côn Sơn — quê ngoại nơi ông từng sống thời niên thiếu cùng Tư đồ Trần Nguyên Đán.",
    "giaTri": "Sự giao hòa tuyệt mỹ giữa nhân cách thanh cao trong sạch của bậc đại anh hùng – thi nhân với tiếng suối, ghềnh đá, rừng thông, bóng trúc quê hương.",
    "nguon": "Ức Trai thi tập; SGK Ngữ văn 7."
  },
  {
    "id": "tc-037",
    "title": "Bảo Kính Cảnh Giới — Bài 43 (Cảnh Ngày Hè)",
    "hanTitle": "寶鏡警戒 · 四十三",
    "author": "Ức Trai Nguyễn Trãi (1380–1442)",
    "year": "Khoảng 1438–1442",
    "eraKey": "lam-son-le",
    "eraLabel": "Khởi Nghĩa Lam Sơn & Lê Sơ – Mạc",
    "genre": "Thơ Nôm Đường luật thất ngôn xen lục ngôn",
    "image": "images/nguyen-trai.jpg",
    "imageCaption": "Nguyễn Trãi — người khai sáng nền thơ Quốc âm (chữ Nôm) cổ điển Đại Việt với 254 bài Quốc âm thi tập.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Rồi hóng mát thuở ngày trường,\nHòe lục đùn đùn tán rợp giương.\nThạch lựu hiên còn phun thức đỏ,\nHồng liên trì đã tiễn mùi hương.\nLao xao chợ cá làng ngư phủ,\nDắng dỏi cầm ve lầu tịch dương.\nDẽ có Ngu cầm đàn một tiếng,\nDân giàu đủ khắp đòi phương!",
    "hoanCanh": "Trích trong chùm 'Bảo kính cảnh giới' (Gương báu răn mình) thuộc Quốc âm thi tập (254 bài thơ Nôm) của Nguyễn Trãi.",
    "giaTri": "Câu kết 6 chữ dồn nén cả trái tim Ức Trai: dù đang ngâm cảnh ngày hè thanh nhàn, ước nguyện cao nhất vẫn là mượn đàn vua Thuấn gảy khúc Nam phong cầu cho 'Dân giàu đủ khắp đòi phương'.",
    "nguon": "Quốc âm thi tập; SGK Ngữ văn 10 GDPT 2018."
  },
  {
    "id": "tc-038",
    "title": "Thuật Hứng — Bài 24 (Quốc Âm Thi Tập)",
    "hanTitle": "述興 · 二十四",
    "author": "Ức Trai Nguyễn Trãi (1380–1442)",
    "year": "Khoảng 1438–1442",
    "eraKey": "lam-son-le",
    "eraLabel": "Khởi Nghĩa Lam Sơn & Lê Sơ – Mạc",
    "genre": "Thơ Nôm Đường luật xen lục ngôn",
    "image": "images/tu-sach/hinh-1-danh-muc-tu-sach.jpg",
    "imageCaption": "Không gian điền viên ao sen – rau muống thuần Việt trong Quốc âm thi tập của Nguyễn Trãi.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Công danh đã được hợp về nhàn,\nLành dữ âu chi thế nghị khen.\nAo cạn vớt bèo cấy muống,\nĐìa thanh phát cỏ ương sen.\nKho thu phong nguyệt đầy qua nóc,\nThuyền chở yên hà nặng vạy then.\nBui có một lòng trung lẫn hiếu,\nMài chăng khuyết, nhuộm chăng đen!",
    "hoanCanh": "Sáng tác khi Nguyễn Trãi cáo quan về Côn Sơn sống cuộc đời thanh bần gần gũi nông dân.",
    "giaTri": "Câu kết 'Bui có một lòng trung lẫn hiếu / Mài chăng khuyết, nhuộm chăng đen' là tuyên ngôn bất khuất về khí tiết trung trinh suốt đời vì dân vì nước của Ức Trai.",
    "nguon": "Quốc âm thi tập; Hợp tuyển thơ văn Việt Nam."
  },
  {
    "id": "tc-039",
    "title": "Quan Hải (Đóng Cửa Biển)",
    "hanTitle": "關海",
    "author": "Ức Trai Nguyễn Trãi (1380–1442)",
    "year": "Sau 1428",
    "eraKey": "lam-son-le",
    "eraLabel": "Khởi Nghĩa Lam Sơn & Lê Sơ – Mạc",
    "genre": "Thất ngôn bát cú Đường luật · Suy ngẫm lịch sử",
    "image": "images/thi-ca/10-v-nh-h-long-nks.jpg",
    "imageCaption": "Vùng biển Đông Bắc Tổ quốc (Bạch Đằng – Vân Đồn) trong tầm nhìn biển đảo của Nguyễn Trãi.",
    "chuHan": "樁木重重海浪前，\n沉江鐵鎖亦徒然。\n覆舟始信民猶水，\n恃險難憑命在天。\n禍福有媒非一日，\n英雄遺恨幾千年。\n乾坤今古無窮意，\n卻在滄浪遠樹煙。",
    "phienAm": "Thung mộc trùng trùng hải lãng tiền,\nTrầm giang thiết tỏa diệc đồ nhiên.\nPhúc chu thủy tín dân do thủy,\nThị hiểm nan bằng mệnh tại thiên.\nHọa phúc hữu môi phi nhất nhật,\nAnh hùng di hận kỷ thiên niên.\nCàn khôn kim cổ vô cùng ý,\nKhước tại Thương Lang viễn thụ yên.",
    "verses": "Lớp lớp cọc ngăn giữa sóng nhồi,\nThêm ngầm dây sắt, uổng công thôi!\nLật thuyền, thấm thía: dân như nước,\nCậy hiểm mong manh: mệnh ở trời.\nHọa phúc có nguồn, đâu bỗng chốc?\nAnh hùng để hận, dễ gì nguôi?\nXưa, nay, trời đất vô cùng ý,\nNơi sóng xanh cây khói tuyệt trời.\n(Bản dịch Hưởng Triều)",
    "hoanCanh": "Nguyễn Trãi tuần du vùng cửa biển Bạch Đằng – Vân Đồn, ôn lại công trình phòng thủ cửa biển (bãi cọc, xích sắt) thời trước và suy ngẫm sâu sắc về bài học mất nước thời Hồ.",
    "giaTri": "Tầm nhìn sử học sâu thẳm: 'Phúc chu thủy tín dân do thủy' (Lật thuyền mới tin rằng dân như nước) — hưng vong của quốc gia đều bắt nguồn từ lòng dân.",
    "nguon": "Ức Trai thi tập; Nguyễn Trãi toàn tập (NXB Khoa học Xã hội)."
  },
  {
    "id": "tc-040",
    "title": "Vân Đồn (Thương Cảng Vân Đồn)",
    "hanTitle": "雲屯",
    "author": "Ức Trai Nguyễn Trãi (1380–1442)",
    "year": "Thế kỷ XV",
    "eraKey": "lam-son-le",
    "eraLabel": "Khởi Nghĩa Lam Sơn & Lê Sơ – Mạc",
    "genre": "Thất ngôn bát cú · Chủ quyền biển đảo",
    "image": "images/thi-ca/10-v-nh-h-long-nks.jpg",
    "imageCaption": "Thương cảng cổ Vân Đồn (Quảng Ninh) — cửa ngõ giao thương đường biển sầm uất của Đại Việt từ năm 1149.",
    "chuHan": "路入雲屯山復山，\n天恢地設付奇觀。\n一盤藍碧澄明鏡，\n萬斛鴉青鬌翠鬟。\n宇宙頓清塵海岳，\n風波不動鐵心肝。\n望中岸草萋萋綠，\n道是藩人駐舶灣。",
    "phienAm": "Lộ nhập Vân Đồn sơn phục sơn,\nThiên khôi địa thiết phó kỳ quan.\nNhất bàn lam bích trừng minh kính,\nVạn hộc nha thanh đóa thúy hoàn.\nVũ trụ đốn thanh trần hải nhạc,\nPhong ba bất động thiết tâm can.\nVọng trung ngạn thảo thê thê lục,\nĐạo thị Phiên nhân trú bạc loan.",
    "verses": "Đường đến Vân Đồn lắm núi sao,\nKỳ quan đất dựng giữa trời cao.\nMột vùng biếc sẫm gương lồng bóng,\nMuôn hộc xanh om tóc mượt màu.\nNon biển gạn trong tay vũ trụ,\nTim gan chẳng núng sức ba đào.\nTrông bờ cây cỏ rờn rờn lục,\nNghe đấy người Phiên vụng đỗ tàu.\n(Bản dịch Đào Duy Anh)",
    "hoanCanh": "Nguyễn Trãi miêu tả cảnh sắc kỳ vĩ và vị thế chiến lược của quần đảo Vân Đồn — thương cảng quốc tế đầu tiên của Đại Việt.",
    "giaTri": "Ca ngợi vẻ đẹp biển đảo Tổ quốc như mâm ngọc biếc giữa đại dương, gắn liền với tư duy kinh tế biển và quốc phòng biển thời Lê Sơ.",
    "nguon": "Ức Trai thi tập; Nguyễn Trãi toàn tập (NXB Khoa học Xã hội)."
  },
  {
    "id": "tc-041",
    "title": "Tùng (Cây Tùng)",
    "hanTitle": "松",
    "author": "Ức Trai Nguyễn Trãi (1380–1442)",
    "year": "Khoảng 1439",
    "eraKey": "lam-son-le",
    "eraLabel": "Khởi Nghĩa Lam Sơn & Lê Sơ – Mạc",
    "genre": "Thơ Nôm Đường luật · Khí tiết quân tử",
    "image": "images/thi-ca/39-nguyen-trai.jpg",
    "imageCaption": "Cây tùng vững chãi giữa sương tuyết Côn Sơn — biểu tượng cốt cách người quân tử Nguyễn Trãi.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Thu đến cây nào chẳng lạ lùng,\nMột mình lạt thuở ba đông.\nLâm tuyền ai rặng già làm khách,\nTài đống lương cao ắt cả dùng!",
    "hoanCanh": "Bài đầu trong chùm 3 bài vịnh cây Tùng bằng chữ Nôm thuộc Quốc âm thi tập.",
    "giaTri": "Khẳng định bản lĩnh kiên trung qua 'ba đông' giá rét và khát vọng đem tài năng 'đống lương' (cột trụ quốc gia) gánh vác non sông.",
    "nguon": "Quốc âm thi tập; Nguyễn Trãi toàn tập (NXB Khoa học Xã hội)."
  },
  {
    "id": "tc-042",
    "title": "Bến Đò Xuân Đầu Trại (Trại Đầu Xuân Độ)",
    "hanTitle": "寨頭春渡",
    "author": "Ức Trai Nguyễn Trãi (1380–1442)",
    "year": "Thế kỷ XV",
    "eraKey": "lam-son-le",
    "eraLabel": "Khởi Nghĩa Lam Sơn & Lê Sơ – Mạc",
    "genre": "Thất ngôn tứ tuyệt · Phong cảnh xuân",
    "image": "images/thi-ca/35-matnuocsonghong-06112008333.jpg",
    "imageCaption": "Bến đò vắng trong mưa xuân vùng châu thổ Bắc Bộ.",
    "chuHan": "渡頭春草綠如煙，\n春雨添來水拍天。\n野徑荒涼行客少，\n孤舟鎮日擱沙眠。",
    "phienAm": "Độ đầu xuân thảo lục như yên,\nXuân vũ thiêm lai thủy phách thiên.\nDã kính hoang lương hành khách thiểu,\nCô chu trấn nhật các sa miên.",
    "verses": "Cỏ xanh như khói bến xuân tươi,\nLại có mưa xuân nước vỗ trời.\nQuạnh quẽ đường đồng thưa vắng khách,\nCon đò gối bãi suốt ngày ngơi.\n(Bản dịch Khương Hữu Dụng)",
    "hoanCanh": "Nguyễn Trãi cảm tác trước cảnh bến đò quê đầu xuân mưa bụi giăng mờ cỏ biếc.",
    "giaTri": "Thi trung hữu họa — bốn câu thơ như bức tranh lụa chấm phá đầy chất thơ và sự tĩnh lặng nội tâm.",
    "nguon": "Ức Trai thi tập; Nguyễn Trãi toàn tập (NXB Khoa học Xã hội)."
  },
  {
    "id": "tc-043",
    "title": "Ngự Chế Thiên Nam Động Chủ Đề (Đề Núi Bài Thơ — Duyệt Binh Bạch Đằng)",
    "hanTitle": "御製天南洞主題",
    "author": "Hoàng đế Lê Thánh Tông (1442–1497) — Tao Đàn Nguyên Soái",
    "year": "1468",
    "eraKey": "lam-son-le",
    "eraLabel": "Khởi Nghĩa Lam Sơn & Lê Sơ – Mạc",
    "genre": "Thất ngôn bát cú Đường luật · Thịnh trị Hồng Đức",
    "image": "assets/images/di-tich/image3.jpg",
    "imageCaption": "Vua Lê Thánh Tông duyệt thủy quân trên sông Bạch Đằng rồi dừng quân khắc thơ trên vách đá Truyền Đăng (núi Bài Thơ, 1468).",
    "chuHan": "巨浸汪洋潮百川，\n亂山棊布碧連天。\n壯心初感咸三股，\n信手遙提巽二權。\n宸北樞機森虎旅，\n海東烽燧息狼煙。\n天南萬古河山在，\n正是修文偃武年。",
    "phienAm": "Cự tẩm uông dương triều bách xuyên,\nLoạn sơn kỳ bố bích liên thiên.\nTráng tâm sơ cảm Hàm tam cổ,\nTín thủ dao đề Tốn nhị quyền.\nThần Bắc khu cơ sâm hổ lữ,\nHải Đông phong toại tức lang yên.\nThiên Nam vạn cổ hà sơn tại,\nChính thị tu văn yển vũ niên.",
    "verses": "Nhận nước trăm sông, sóng cuộn đầy,\nNúi bày cờ thế, biếc liền mây.\nXưa theo người khác, luôn bền chí,\nGiờ đã tung hoành một chớp tay.\nĐế chủ điệp trùng quân hổ mạnh,\nHải Đông đã tắt khói lang bay.\nTrời Nam muôn thuở non sông vững,\nYển vũ tu văn dựng nước này.\n(Bản dịch Trần Nhuận Minh)",
    "hoanCanh": "Tháng 2 năm Quang Thuận thứ 9 (1468), vua Lê Thánh Tông thân chinh duyệt thủy quân trên sông Bạch Đằng rồi tuần du vùng biển An Bang (Quảng Ninh), dừng quân dưới chân núi Truyền Đăng (nay là núi Bài Thơ) mài đá khắc bài thơ thất ngôn bát cú.",
    "giaTri": "Hào sảng khí phách đế vương thời thịnh trị, khẳng định quyết tâm bảo vệ vững chắc biên hải Đông Bắc và mở kỷ nguyên 'tu văn yển vũ' phát triển đất nước.",
    "nguon": "Bia ma nhai núi Bài Thơ (Quảng Ninh); Toàn Việt thi lục; Thơ văn Lê Thánh Tông."
  },
  {
    "id": "tc-044",
    "title": "Thần Phù Hải Môn Lữ Thứ (Nghỉ Ở Cửa Biển Thần Phù)",
    "hanTitle": "神符海門旅次",
    "author": "Hoàng đế Lê Thánh Tông (1442–1497)",
    "year": "1470",
    "eraKey": "lam-son-le",
    "eraLabel": "Khởi Nghĩa Lam Sơn & Lê Sơ – Mạc",
    "genre": "Thất ngôn bát cú · Quân hành trên biển",
    "image": "images/thi-ca/49-huynonnuoc2.jpg",
    "imageCaption": "Vùng cửa biển cổ Thần Phù (giáp ranh Ninh Bình – Thanh Hóa) trên đường thủy quân thời Lê Sơ.",
    "chuHan": "穿雲躡徑一條紆，\n重駕征軺作遠遊。\n地濬江沱通上國，\n天將砥柱障橫流。\n胡王枉載填河石，\n羅援輕乘壓浪舟。\n此去海門三十九，\n計程何日到烏州？",
    "phienAm": "Xuyên vân nhiếp kính nhất điều hu,\nTrùng giá chinh diêu tác viễn du.\nĐịa tuấn giang đà thông thượng quốc,\nThiên tương chỉ trụ chướng hoành lưu.\nHồ vương uổng tái điền hà thạch,\nLa Viện khinh thừa áp lãng chu.\nThử khứ hải môn tam thập cửu,\nKế trình hà nhật đáo Ô Châu?",
    "verses": "Len mây lách hẻm lối quanh co,\nChinh chiến xa xôi lại phất cờ.\nĐất mở sông kia vào nước thượng,\nTrời đem cột đó chắn giòng to.\nHồ Vương công cốc khuân bao đá,\nLa Viện tênh tênh cưỡi chiếc đò.\nCửa bể còn qua Ba Chín nữa,\nNgày nào bấm đốt tới châu Ô?\n(Bản dịch Trần Tuấn Khải)",
    "hoanCanh": "Tháng 11 năm Canh Dần (1470), vua Lê Thánh Tông thân chinh dẫn đại quân đường thủy dừng chân tại cửa biển Thần Phù (ranh giới Ninh Bình – Thanh Hóa).",
    "giaTri": "Phản ánh tiềm lực hải quân hùng mạnh và khí thế hào hùng của quốc gia Đại Việt thế kỷ XV qua 39 cửa biển dọc dải đất miền Trung.",
    "nguon": "Minh Lương cẩm tú thi tập; Toàn Việt thi lục."
  },
  {
    "id": "tc-045",
    "title": "Quân Minh Thần Lương (Vua Sáng Tôi Hiền — Minh Oan Nguyễn Trãi)",
    "hanTitle": "君明臣良",
    "author": "Hoàng đế Lê Thánh Tông (1442–1497)",
    "year": "1464",
    "eraKey": "lam-son-le",
    "eraLabel": "Khởi Nghĩa Lam Sơn & Lê Sơ – Mạc",
    "genre": "Thơ ca lịch sử · Chiêu tuyết công thần",
    "image": "images/nguyen-trai.jpg",
    "imageCaption": "Năm Quang Thuận thứ 5 (1464), vua Lê Thánh Tông chính thức minh oan cho Nguyễn Trãi: 'Ức Trai tâm thượng quang khuê tảo'.",
    "chuHan": "抑齋心上光奎藻，\n武穆胸中列甲兵。",
    "phienAm": "Ức Trai tâm thượng quang khuê tảo,\nVũ Mục hung trung liệt giáp binh.",
    "verses": "Ức Trai lòng sáng ngời sao Khuê,\nVũ Mục ngực bày muôn giáp binh!",
    "hoanCanh": "Năm 1464, vua Lê Thánh Tông xuống chiếu minh oan nỗi thảm án Lệ Chi Viên (1442) cho Nguyễn Trãi, truy tặng tước Tán Trù bá và ngự chế câu thơ bất hủ.",
    "giaTri": "Lời định giá lịch sử ngàn cân: tâm hồn và văn chương Nguyễn Trãi trong sáng lấp lánh như ánh sao Khuê trên bầu trời văn hiến Việt Nam.",
    "nguon": "Đại Việt sử ký toàn thư, Bản kỷ thực lục, Quyển XII."
  },
  {
    "id": "tc-046",
    "title": "Nhàn (Một Mai, Một Cuốc, Một Cần Câu)",
    "hanTitle": "閑",
    "author": "Trạng Trình Nguyễn Bỉnh Khiêm (1491–1585)",
    "year": "Giữa thế kỷ XVI",
    "eraKey": "lam-son-le",
    "eraLabel": "Khởi Nghĩa Lam Sơn & Lê Sơ – Mạc",
    "genre": "Thơ Nôm Đường luật thất ngôn bát cú",
    "image": "images/thi-ca/22-tr-ng-tr-nh-nguy-n-b-nh-khi-m-n.jpg",
    "imageCaption": "Trạng Trình Nguyễn Bỉnh Khiêm tại am Bạch Vân (Vĩnh Bảo, Hải Phòng) — Cây đại thụ trí tuệ thế kỷ XVI.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Một mai, một cuốc, một cần câu,\nThơ thẩn dầu ai vui thú nào.\nTa dại, ta tìm nơi vắng vẻ,\nNgười khôn, người đến chốn lao xao.\nThu ăn măng trúc, đông ăn giá,\nXuân tắm hồ sen, hạ tắm ao.\nRượu, đến cội cây, ta sẽ uống,\nNhìn xem phú quý tựa chiêm bao!",
    "hoanCanh": "Sau khi dâng sớ xin chém 18 lộng thần không thành, Trạng nguyên Nguyễn Bỉnh Khiêm cáo quan về quê lập quán Trung Tân, am Bạch Vân dạy học trò.",
    "giaTri": "Triết lý 'Ta dại – Người khôn' thâm thúy: quay lưng với vòng danh lợi nhiễu nhương để giữ trọn nhân cách thanh sạch giữa thiên nhiên bốn mùa.",
    "nguon": "Bạch Vân quốc ngữ thi tập; SGK Ngữ văn 10."
  },
  {
    "id": "tc-047",
    "title": "Thói Đời (Còn Bạc, Còn Tiền, Còn Đệ Tử)",
    "hanTitle": "世態",
    "author": "Trạng Trình Nguyễn Bỉnh Khiêm (1491–1585)",
    "year": "Thế kỷ XVI",
    "eraKey": "lam-son-le",
    "eraLabel": "Khởi Nghĩa Lam Sơn & Lê Sơ – Mạc",
    "genre": "Thơ Nôm Đường luật · Châm biếm thế sự",
    "image": "images/thi-ca/22-tr-ng-tr-nh-nguy-n-b-nh-khi-m-n.jpg",
    "imageCaption": "Thơ Nôm thế sự sắc sảo của Nguyễn Bỉnh Khiêm trước biến động xã hội thế kỷ XVI.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Thế gian biến cải vũng nên đồi,\nMặn nhạt, chua cay lẫn ngọt bùi.\nCòn bạc, còn tiền, còn đệ tử,\nHết cơm, hết rượu, hết ông tôi.\nXưa nay đều trọng người chân thật,\nAi nấy nào ưa kẻ đãi bôi.\nỞ thế mới hay người bạc ác,\nGiàu thì tìm đến, khó thì lui.",
    "hoanCanh": "Phê phán sự suy đồi đạo đức và thói xu phụ đồng tiền trong buổi phong kiến phân liệt thế kỷ XVI.",
    "giaTri": "Ngôn ngữ Nôm sắc như dao tạc, gần gũi lời ăn tiếng nói dân gian, mở đường cho dòng thơ trào phú Tú Xương – Nguyễn Khuyến hậu thế.",
    "nguon": "Bạch Vân quốc ngữ thi tập."
  },
  {
    "id": "tc-048",
    "title": "Thế Tục (Thớt Có Tanh Tao Ruồi Đậu Đến)",
    "hanTitle": "世俗",
    "author": "Trạng Trình Nguyễn Bỉnh Khiêm (1491–1585)",
    "year": "Thế kỷ XVI",
    "eraKey": "lam-son-le",
    "eraLabel": "Khởi Nghĩa Lam Sơn & Lê Sơ – Mạc",
    "genre": "Thơ Nôm Đường luật · Triết lý nhân sinh",
    "image": "images/doc-mo-rong/thoi_ky_4_minh_hoa.jpg",
    "imageCaption": "Bối cảnh lịch sử và văn hóa Đại Việt thời kỳ thế kỷ XVI–XVII.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Vụng, khéo nào ai chẳng có nghề,\nKhó khăn phải lụy đến thê nhi.\nĐược thời, thân thích chen chân đến,\nThất thế, hương lân ngoảnh mặt đi.\nThớt có tanh tao, ruồi đậu đến,\nAng không mật mỡ, kiến bò chi!\nĐời này những trọng người nhiều của,\nLặng đến tay không ai kẻ vì.",
    "hoanCanh": "Trích Bạch Vân quốc ngữ thi tập (Bài 58 — Thế tục), răn dạy học trò cách giữ mình thanh liêm giữa thời loạn Nam – Bắc triều.",
    "giaTri": "Hình ảnh ẩn dụ dân dã 'thớt tanh tao – ang mật mỡ' hàm chứa bài học đạo đức liêm chính sâu sắc.",
    "nguon": "Bạch Vân quốc ngữ thi tập (Bài 58 — Thế tục); Thi Viện."
  },
  {
    "id": "tc-049",
    "title": "Hiểu Dụ Tướng Sĩ Tại Thanh Hóa (Lời Thề Thần Tốc Kỷ Dậu)",
    "hanTitle": "曉諭將士",
    "author": "Hoàng đế Quang Trung – Nguyễn Huệ (1753–1792)",
    "year": "Tháng 12/1788 – Xuân 1789",
    "eraKey": "tay-son-nom",
    "eraLabel": "Lê Trung Hưng – Tây Sơn & Thi Hào Cổ Điển",
    "genre": "Hiểu dụ xuất quân · Tuyên ngôn giữ nước",
    "image": "images/quang-trung.jpg",
    "imageCaption": "Hoàng đế Quang Trung cưỡi voi đốc chiến đại phá 29 vạn quân Thanh mùa xuân Kỷ Dậu 1789.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Đánh cho để dài tóc!\nĐánh cho để đen răng!\nĐánh cho nó chích luân bất phản!\nĐánh cho nó phiến giáp bất hoàn!\nĐánh cho sử tri Nam quốc anh hùng chi hữu chủ!",
    "hoanCanh": "Tại lễ duyệt binh ở Thọ Hạc (Thanh Hóa) cuối tháng Chạp năm Mậu Thân (đầu năm 1789), trên đường hành quân thần tốc ra Thăng Long tiêu diệt 29 vạn quân Thanh xâm lược, vua Quang Trung đọc bài hiểu dụ bất hủ trước 10 vạn đại quân.",
    "giaTri": "Năm điệp ngữ 'Đánh cho...' dồn dập như sấm sét: gắn chặt bảo vệ độc lập lãnh thổ với bảo vệ bản sắc văn hóa dân tộc ('dài tóc, đen răng') và chủ quyền tối thượng nước Nam anh hùng có chủ!",
    "nguon": "Hoàng Lê nhất thống chí; Đại Nam chính biên liệt truyện; SGK Lịch sử 11 GDPT 2018."
  },
  {
    "id": "tc-050",
    "title": "Ai Tư Vãn (Nỗi Thương Nhớ Khôn Nguôi)",
    "hanTitle": "哀思輓",
    "author": "Ngọc Hân Công Chúa (Lê Ngọc Hân, 1770–1799)",
    "year": "1792",
    "eraKey": "tay-son-nom",
    "eraLabel": "Lê Trung Hưng – Tây Sơn & Thi Hào Cổ Điển",
    "genre": "Song thất lục bát chữ Nôm · Vãn ca lịch sử",
    "image": "images/thi-ca/32-go-dong-da.jpg",
    "imageCaption": "Gò Đống Đa (Hà Nội) và hình tượng người anh hùng áo vải cờ đào Quang Trung trong ký ức Bắc Cung Hoàng hậu.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Từ nắng hạ, mưa thu trái tiết,\nXót mình rồng mỏi mệt chẳng yên!\nXiết bao kinh sợ, lo phiền,\nMiếu thần đã đảo, thuốc tiên lại cầu.\n...\nNghe trước có đấng vương Thang, Võ,\nCông nghiệp nhiều, tuổi thọ thêm cao.\nMà nay áo vải cờ đào,\nGiúp dân dựng nước xiết bao công trình!",
    "hoanCanh": "Năm 1792, Hoàng đế Quang Trung đột ngột băng hà tại Phú Xuân ở tuổi 39, Bắc Cung Hoàng hậu Lê Ngọc Hân viết khúc ngâm 164 câu song thất lục bát khóc chồng.",
    "giaTri": "Hai chữ 'Áo vải cờ đào' từ Ai tư vãn đã đi vào lịch sử dân tộc như danh xưng bất tử dành cho anh hùng Nguyễn Huệ – Quang Trung.",
    "nguon": "Hợp tuyển thơ văn Việt Nam, Tập III; Thi Viện."
  },
  {
    "id": "tc-051",
    "title": "Chinh Phụ Ngâm Khúc — Buổi Xuất Chinh",
    "hanTitle": "征婦吟曲",
    "author": "Đặng Trần Côn nguyên tác Hán – Đoàn Thị Điểm (hoặc Phan Huy Ích) diễn Nôm",
    "year": "Khoảng 1741–1742",
    "eraKey": "tay-son-nom",
    "eraLabel": "Lê Trung Hưng – Tây Sơn & Thi Hào Cổ Điển",
    "genre": "Song thất lục bát · Nhân đạo chống chiến tranh phi nghĩa",
    "image": "images/doc-mo-rong/thoi_ky_4_ban_do.jpg",
    "imageCaption": "Khúc ngâm nhân bản tiếng lòng người phụ nữ giữa thế kỷ XVIII đầy binh đao phong kiến.",
    "chuHan": "天地風塵，\n紅顏多屯。\n悠悠彼蒼兮誰造因？\n鼓鼙聲動長城月，\n烽火影照甘泉雲。",
    "phienAm": "Thiên địa phong trần,\nHồng nhan đa truân.\nDu du bỉ thương hề thùy tạo nhân?\nCổ bề thanh động Trường Thành nguyệt,\nPhong hỏa ảnh chiếu Cam Tuyền vân.",
    "verses": "Thuở trời đất nổi cơn gió bụi,\nKhách má hồng nhiều nỗi truân chuyên.\nXanh kia thăm thẳm tầng trên,\nVì ai gây dựng cho nên nỗi này?\nTrống Tràng Thành lung lay bóng nguyệt,\nKhói Cam Tuyền mờ mịt thức mây...\nÁo chàng đỏ tựa ráng pha,\nNgựa chàng sắc trắng như là tuyết in!",
    "hoanCanh": "Ra đời nửa đầu thế kỷ XVIII giữa các cuộc chiến tranh phong kiến liên miên, phản ánh khát vọng hòa bình và hạnh phúc lứa đôi.",
    "giaTri": "Đỉnh cao nghệ thuật diễn Nôm thể song thất lục bát, thức tỉnh chủ nghĩa nhân đạo sâu sắc trong văn học Việt Nam thế kỷ XVIII.",
    "nguon": "Chinh phụ ngâm khúc; SGK Ngữ văn 10."
  },
  {
    "id": "tc-052",
    "title": "Tụng Tây Hồ Phú — Khí Thế Đàn Phương Trạch Tây Sơn",
    "hanTitle": "頌西湖賦",
    "author": "Nguyễn Huy Lượng (? – 1808)",
    "year": "1801",
    "eraKey": "tay-son-nom",
    "eraLabel": "Lê Trung Hưng – Tây Sơn & Thi Hào Cổ Điển",
    "genre": "Phú chữ Nôm · Ca ngợi triều Tây Sơn",
    "image": "images/thi-ca/17-h-t-y-ho-ng-h-n-nks.jpg",
    "imageCaption": "Hồ Tây (Thăng Long) — nơi triều Tây Sơn cử hành lễ tế đàn Phương Trạch mùa hạ năm Tân Dậu 1801.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Xinh thay cảnh Tây Hồ; Lạ thay cảnh Tây Hồ!\nSắc rờn rờn nhuộm thức lam xanh, ngỡ động bích nổi lên dòng lẻo lẻo;\nHình lượn lượn uốn vòm câu bạc, tưởng vầng Ngân rơi xuống mảnh nhò nhò.\n...\nNền hoàng thành đặt vững Long Biên, ngôi Bắc Cực muôn phương đều củng hướng;\nNền bắc trạch xây kề Ngưu Chử, cảnh Tây Hồ trăm thức lại phương phu.\nLời ca ngợi tưởng ngồi trong Chu nhã;\nĐiệu ngâm nga nghe đứng giữa Nghiêu cù.",
    "hoanCanh": "Mùa hạ năm Tân Dậu (1801), Hữu thị lang Nguyễn Huy Lượng sáng tác bài phú chữ Nôm (86 liên, độc vận vần 'hồ') dâng trong lễ tế đàn Phương Trạch bên Hồ Tây dưới triều Cảnh Thịnh nhà Tây Sơn.",
    "giaTri": "Kiệt tác phú Nôm ca ngợi công lao dẹp loạn ngoại xâm, đem lại cuộc sống thanh bình tươi mới cho kinh thành Thăng Long của vương triều Tây Sơn.",
    "nguon": "Hợp tuyển thơ văn Việt Nam, Tập III; Wikisource; Thi Viện."
  },
  {
    "id": "tc-053",
    "title": "Đề Đền Sầm Nghi Đống",
    "hanTitle": "題岑宜棟祠",
    "author": "Bà Chúa Thơ Nôm Hồ Xuân Hương (Cuối TK XVIII – Đầu TK XIX)",
    "year": "Cuối thế kỷ XVIII",
    "eraKey": "tay-son-nom",
    "eraLabel": "Lê Trung Hưng – Tây Sơn & Thi Hào Cổ Điển",
    "genre": "Thất ngôn tứ tuyệt chữ Nôm · Bản lĩnh nữ sĩ Việt",
    "image": "images/thi-ca/04-ho-xuan-huong.jpg",
    "imageCaption": "Nữ sĩ Hồ Xuân Hương — 'Bà Chúa Thơ Nôm' của nền thi ca dân tộc.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Ghé mắt trông ngang thấy bảng treo,\nKìa đền Thái thú đứng cheo leo.\nVí đây đổi phận làm trai được,\nThì sự anh hùng há bấy nhiêu!",
    "hoanCanh": "Đi qua ngõ Sầm Công (Hà Nội), thấy ngôi đền thờ Sầm Nghi Đống — viên tướng bại trận nhà Thanh thắt cổ tự tử tại đồn Khương Thượng mùa xuân 1789 — Hồ Xuân Hương đề bài thơ châm biếm đầy kiêu hãnh.",
    "giaTri": "Cái nhìn 'trông ngang' khinh thị tướng giặc ngoại xâm kết hợp khát vọng bình đẳng giới và chí làm nên nghiệp lớn của người phụ nữ Việt Nam.",
    "nguon": "Thơ Hồ Xuân Hương; SGK Ngữ văn."
  },
  {
    "id": "tc-054",
    "title": "Bánh Trôi Nước",
    "hanTitle": "",
    "author": "Hồ Xuân Hương",
    "year": "Cuối TK XVIII – Đầu TK XIX",
    "eraKey": "tay-son-nom",
    "eraLabel": "Lê Trung Hưng – Tây Sơn & Thi Hào Cổ Điển",
    "genre": "Thất ngôn tứ tuyệt chữ Nôm",
    "image": "images/thi-ca/04-ho-xuan-huong.jpg",
    "imageCaption": "Biểu tượng vẻ đẹp phẩm hạnh son sắt của người phụ nữ Việt Nam trong thơ Hồ Xuân Hương.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Thân em vừa trắng lại vừa tròn,\nBảy nổi ba chìm với nước non.\nRắn nát mặc dầu tay kẻ nặn,\nMà em vẫn giữ tấm lòng son!",
    "hoanCanh": "Mượn hình ảnh chiếc bánh trôi dân dã trong tết Hàn thực của người Việt để gửi gắm thân phận và phẩm giá người phụ nữ.",
    "giaTri": "Viên ngọc quý của thơ Nôm truyền thống: dẫu 'bảy nổi ba chìm', tấm lòng thủy chung son sắt của con người Việt Nam không bao giờ phai nhạt.",
    "nguon": "Thơ Hồ Xuân Hương; SGK Ngữ văn 7."
  },
  {
    "id": "tc-055",
    "title": "Mời Trầu",
    "hanTitle": "",
    "author": "Hồ Xuân Hương",
    "year": "Cuối TK XVIII – Đầu TK XIX",
    "eraKey": "tay-son-nom",
    "eraLabel": "Lê Trung Hưng – Tây Sơn & Thi Hào Cổ Điển",
    "genre": "Thất ngôn tứ tuyệt chữ Nôm · Văn hóa trầu cau",
    "image": "images/thi-ca/04-ho-xuan-huong.jpg",
    "imageCaption": "Miếng trầu giao duyên — nét đẹp phong tục ngàn đời của văn hiến Việt.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Quả cau nho nhỏ miếng trầu hôi,\nNày của Xuân Hương mới quệt rồi.\nCó phải duyên nhau thì thắm lại,\nĐừng xanh như lá, bạc như vôi!",
    "hoanCanh": "Sáng tác từ phong tục 'miếng trầu là đầu câu chuyện' của dân tộc Việt.",
    "giaTri": "Tự xưng tên 'Xuân Hương' đầy cá tính độc lập, gửi gắm khát vọng tình người chân thành, thủy chung.",
    "nguon": "Thơ Hồ Xuân Hương; SGK Ngữ văn."
  },
  {
    "id": "tc-056",
    "title": "Tự Tình (Bài II)",
    "hanTitle": "",
    "author": "Hồ Xuân Hương",
    "year": "Cuối TK XVIII – Đầu TK XIX",
    "eraKey": "tay-son-nom",
    "eraLabel": "Lê Trung Hưng – Tây Sơn & Thi Hào Cổ Điển",
    "genre": "Thất ngôn bát cú Đường luật chữ Nôm",
    "image": "images/thi-ca/17-h-t-y-ho-ng-h-n-nks.jpg",
    "imageCaption": "Đêm khuya văng vẳng trống canh dồn — không gian tâm tưởng bên Hồ Tây của Hồ Xuân Hương.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Đêm khuya văng vẳng trống canh dồn,\nTrơ cái hồng nhan với nước non.\nChén rượu hương đưa say lại tỉnh,\nVầng trăng bóng xế khuyết chưa tròn.\nXiên ngang mặt đất, rêu từng đám,\nĐâm toạc chân mây, đá mấy hòn.\nNgán nỗi xuân đi xuân lại lại,\nMảnh tình san sẻ tí con con!",
    "hoanCanh": "Nằm trong chùm 3 bài Tự tình bằng chữ Nôm của Hồ Xuân Hương.",
    "giaTri": "Phép đảo ngữ táo bạo 'Xiên ngang mặt đất – Đâm toạc chân mây' thể hiện sức phản kháng mãnh liệt của cá tính sáng tạo Việt trước lễ giáo hà khắc.",
    "nguon": "Thơ Hồ Xuân Hương; SGK Ngữ văn 11."
  },
  {
    "id": "tc-057",
    "title": "Qua Đèo Ngang",
    "hanTitle": "",
    "author": "Bà Huyện Thanh Quan (Nguyễn Thị Hinh, 1805–1848)",
    "year": "Khoảng thập niên 1820–1830",
    "eraKey": "tay-son-nom",
    "eraLabel": "Lê Trung Hưng – Tây Sơn & Thi Hào Cổ Điển",
    "genre": "Thất ngôn bát cú Đường luật chữ Nôm",
    "image": "images/thi-ca/18-haivan2.jpg",
    "imageCaption": "Đường thiên lý vượt đèo Hoành Sơn (Đèo Ngang) vào kinh đô Phú Xuân thế kỷ XIX.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Bước tới Đèo Ngang, bóng xế tà,\nCỏ cây chen đá, lá chen hoa.\nLom khom dưới núi, tiều vài chú,\nLác đác bên sông, chợ mấy nhà.\nNhớ nước đau lòng, con quốc quốc,\nThương nhà mỏi miệng, cái gia gia.\nDừng chân đứng lại, trời, non, nước,\nMột mảnh tình riêng, ta với ta!",
    "hoanCanh": "Sáng tác khi Bà Huyện Thanh Quan từ Bắc Hà vượt đèo Ngang vào kinh đô Phú Xuân nhậm chức Cung trung giáo tập dưới triều vua Minh Mạng.",
    "giaTri": "Đỉnh cao điêu luyện của thơ Đường luật chữ Nôm: tiếng chim quốc quốc – gia gia gọi dậy nỗi nhớ nước thương nhà sâu thẳm giữa bao la trời non nước.",
    "nguon": "Hợp tuyển thơ văn Việt Nam; SGK Ngữ văn 7 & 8."
  },
  {
    "id": "tc-058",
    "title": "Thăng Long Thành Hoài Cổ (Nhớ Cảnh Thăng Long Xưa)",
    "hanTitle": "",
    "author": "Bà Huyện Thanh Quan (1805–1848)",
    "year": "Đầu thế kỷ XIX",
    "eraKey": "tay-son-nom",
    "eraLabel": "Lê Trung Hưng – Tây Sơn & Thi Hào Cổ Điển",
    "genre": "Thất ngôn bát cú Đường luật chữ Nôm · Hoài cổ",
    "image": "images/thi-ca/34-flag-tower-hanoi.jpg",
    "imageCaption": "Dấu xưa Thăng Long nghìn năm văn hiến sau biến cố đổi dời kinh đô đầu thế kỷ XIX.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Tạo hóa gây chi cuộc hí trường,\nĐến nay thấm thoắt mấy tinh sương.\nLối xưa xe ngựa hồn thu thảo,\nNền cũ lâu đài bóng tịch dương.\nĐá vẫn trơ gan cùng tuế nguyệt,\nNước còn cau mặt với tang thương.\nNghìn năm gương cũ soi kim cổ,\nCảnh đấy người đây luống đoạn trường!",
    "hoanCanh": "Khi nhà Nguyễn đóng đô ở Phú Xuân, thành Thăng Long cũ trở thành Bắc Thành trầm mặc; nữ sĩ ngắm nền cũ lâu đài mà ngậm ngùi hoài niệm ngàn năm văn hiến.",
    "giaTri": "Cảm hứng lịch sử – tang thương trầm mặc, trang trọng, lưu giữ ký ức thiêng liêng về kinh đô Thăng Long.",
    "nguon": "Hợp tuyển thơ văn Việt Nam, Tập III."
  },
  {
    "id": "tc-059",
    "title": "Chiều Hôm Nhớ Nhà",
    "hanTitle": "",
    "author": "Bà Huyện Thanh Quan (1805–1848)",
    "year": "Đầu thế kỷ XIX",
    "eraKey": "tay-son-nom",
    "eraLabel": "Lê Trung Hưng – Tây Sơn & Thi Hào Cổ Điển",
    "genre": "Thất ngôn bát cú Đường luật chữ Nôm",
    "image": "images/thi-ca/23-s-ng-h-ng-hu.jpg",
    "imageCaption": "Chiều tà nơi đất khách gửi lòng thương nhớ cố hương Bắc Hà.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Chiều trời bảng lảng bóng hoàng hôn,\nTiếng ốc xa đưa vẳng trống đồn.\nGác mái, ngư ông về viễn phố,\nGõ sừng, mục tử lại cô thôn.\nNgàn mai gió cuốn chim bay mỏi,\nDặm liễu sương sa khách bước dồn.\nKẻ chốn Chương Đài, người lữ thứ,\nLấy ai mà kể nỗi hàn ôn?",
    "hoanCanh": "Nỗi niềm lữ thứ xa quê của nữ sĩ trên đường thiên lý lúc hoàng hôn buông xuống.",
    "giaTri": "Ngôn ngữ trang nhã, đối xứng mẫu mực bậc nhất thi đàn cổ điển Việt Nam.",
    "nguon": "Hợp tuyển thơ văn Việt Nam, Tập III."
  },
  {
    "id": "tc-060",
    "title": "Độc Tiểu Thanh Ký (Đọc Tiểu Thanh Ký)",
    "hanTitle": "讀小青記",
    "author": "Đại thi hào Nguyễn Du (1765–1820)",
    "year": "Đầu thế kỷ XIX",
    "eraKey": "tay-son-nom",
    "eraLabel": "Lê Trung Hưng – Tây Sơn & Thi Hào Cổ Điển",
    "genre": "Thất ngôn bát cú chữ Hán · Chủ nghĩa nhân đạo",
    "image": "images/thi-ca/46-t-ng-i-c-nguy-n-du.jpg",
    "imageCaption": "Đại thi hào dân tộc, Danh nhân văn hóa thế giới Nguyễn Du (Tố Như).",
    "chuHan": "西湖花苑盡成墟，獨弔窗前一紙書。\n脂粉有神憐死後，文章無命累焚餘。\n古今恨事天難問，風韻奇冤我自居。\n不知三百餘年後，天下何人泣素如？",
    "phienAm": "Tây Hồ hoa uyển tận thành khư, / Độc điếu song tiền nhất chỉ thư.\nChi phấn hữu thần liên tử hậu, / Văn chương vô mệnh lụy phần dư.\nCổ kim hận sự thiên nan vấn, / Phong vận kỳ oan ngã tự cư.\nBất tri tam bách dư niên hậu, / Thiên hạ hà nhân khấp Tố Như?",
    "verses": "Tây Hồ cảnh đẹp hóa gò hoang,\nThổn thức bên song mảnh giấy tàn.\nSon phấn có thần chôn vẫn hận,\nVăn chương không mệnh đốt còn vương.\nNỗi hờn kim cổ trời khôn hỏi,\nCái án phong lưu khách tự mang.\nChẳng biết ba trăm năm lẻ nữa,\nNgười đời ai khóc Tố Như chăng?\n(Bản dịch Vũ Tam Tập)",
    "hoanCanh": "Trích Thanh Hiên thi tập: Nguyễn Du khóc thương nàng Tiểu Thanh tài sắc bạc mệnh và tự vấn về sự đồng cảm của hậu thế ba trăm năm sau.",
    "giaTri": "Tiếng nấc nhân đạo vượt thời gian của Đại thi hào Nguyễn Du dành cho mọi kiếp tài hoa bị vùi dập trong xã hội cũ.",
    "nguon": "Thanh Hiên thi tập; SGK Ngữ văn 10."
  },
  {
    "id": "tc-061",
    "title": "Truyện Kiều — Chí Khí Anh Hùng (Từ Hải)",
    "hanTitle": "斷腸新聲",
    "author": "Đại thi hào Nguyễn Du (1765–1820)",
    "year": "Đầu thế kỷ XIX",
    "eraKey": "tay-son-nom",
    "eraLabel": "Lê Trung Hưng – Tây Sơn & Thi Hào Cổ Điển",
    "genre": "Thơ Lục bát chữ Nôm · Kiệt tác dân tộc",
    "image": "images/thi-ca/37-o-n-tr-ng-t-n-thanh.jpg",
    "imageCaption": "Trang khắc bản Nôm cổ Đoạn trường tân thanh (Truyện Kiều) của Đại thi hào Nguyễn Du.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Nửa năm hương lửa đương nồng,\nTrượng phu thoắt đã động lòng bốn phương.\nTrông vời trời bể mênh mang,\nThanh gươm yên ngựa lên đường thẳng rong!\n...\nQuyết lời dứt áo ra đi,\nGió mây bằng đã đến kì dặm khơi!",
    "hoanCanh": "Trích câu 2213–2230 trong kiệt tác Truyện Kiều (3.254 câu lục bát): hình tượng người anh hùng Từ Hải đội trời đạp đất giữa thời đại bão táp nông dân khởi nghĩa thế kỷ XVIII.",
    "giaTri": "Đưa thể thơ lục bát dân tộc đạt tới đỉnh cao cổ điển hoàn mỹ, gửi gắm ước mơ tự do và công lý ngang trời dọc đất.",
    "nguon": "Truyện Kiều (Đoạn trường tân thanh); SGK Ngữ văn 10."
  },
  {
    "id": "tc-062",
    "title": "Long Thành Cầm Giả Ca — Trích Đoạn Dâu Bể Thăng Long",
    "hanTitle": "龍城琴者歌",
    "author": "Đại thi hào Nguyễn Du (1765–1820)",
    "year": "1813",
    "eraKey": "tay-son-nom",
    "eraLabel": "Lê Trung Hưng – Tây Sơn & Thi Hào Cổ Điển",
    "genre": "Thơ cổ phong chữ Hán · Lịch sử & Số phận",
    "image": "images/thi-ca/26-hoan-kiem-10082026.jpg",
    "imageCaption": "Đất Long Thành trải qua bao cuộc bể dâu cuối thế kỷ XVIII – đầu thế kỷ XIX.",
    "chuHan": "西山基業一旦盡消亡，\n歌舞空留一人在。\n瞬息百年曾幾時，\n傷心往事淚沾衣。",
    "phienAm": "Tây Sơn cơ nghiệp nhất đán tận tiêu vong,\nCa vũ không lưu nhất nhân tại.\nThuấn tức bách niên tằng kỷ thì,\nThương tâm vãng sự lệ triêm y!",
    "verses": "Cơ nghiệp Tây Sơn bỗng chốc tiêu tan hết,\nLàng ca múa chỉ còn sót lại một người!\nTrăm năm chớp mắt được mấy khi,\nĐau lòng việc cũ, nước mắt đẫm vạt áo!",
    "hoanCanh": "Trên đường đi sứ năm 1813, Nguyễn Du gặp lại người ca nữ đánh đàn đất Thăng Long sau hơn hai mươi năm vật đổi sao dời từ thời Lê – Trịnh sang Tây Sơn rồi triều Nguyễn.",
    "giaTri": "Bức tranh lịch sử chân thực về biến thiên dâu bể của các triều đại nhìn qua thân phận con người nghệ sĩ tài hoa.",
    "nguon": "Bắc hành tạp lục, Nguyễn Du."
  },
  {
    "id": "tc-063",
    "title": "Chí Làm Trai (Vòng Trời Đất Dọc Ngang)",
    "hanTitle": "",
    "author": "Uy Viễn Tướng công Nguyễn Công Trứ (1778–1858)",
    "year": "Nửa đầu thế kỷ XIX",
    "eraKey": "nguyen-can-vuong",
    "eraLabel": "Triều Nguyễn, Cần Vương & Yêu Nước Đầu TK XX",
    "genre": "Ca trù (Hát nói) · Chí nam nhi kinh bang tế thế",
    "image": "images/thi-ca/02-nguyen-cong-tru-bronze-statue.jpg",
    "imageCaption": "Tượng đồng danh thần – doanh điền sứ Nguyễn Công Trứ, người khai khẩn Tiền Hải (Thái Bình) và Kim Sơn (Ninh Bình).",
    "chuHan": "",
    "phienAm": "",
    "verses": "Vòng trời đất dọc ngang, ngang dọc,\nNợ tang bồng vay giả, giả vay.\nChí làm trai nam bắc đông tây,\nCho phỉ sức vẫy vùng trong bốn bể.\n...\nChí những toan dời núi lấp sông,\nLàm nên tiếng anh hùng đâu đấy tỏ.\nĐường mây rộng thênh thênh cử bộ,\nNợ tang bồng trang trắng, vỗ tay reo,\nThảnh thơi thơ túi, rượu bầu.",
    "hoanCanh": "Sáng tác bởi Nguyễn Công Trứ — nhà quân sự, kinh tế khẩn hoang kiệt xuất đầu triều Nguyễn.",
    "giaTri": "Khúc hát nói khẳng định bản lĩnh nam nhi tung hoành 'vẫy vùng trong bốn bể' và trách nhiệm gánh vác giang sơn của kẻ sĩ thời Nguyễn.",
    "nguon": "Thơ văn Nguyễn Công Trứ; SGK Ngữ văn 11."
  },
  {
    "id": "tc-064",
    "title": "Bài Ca Ngất Ngưởng",
    "hanTitle": "",
    "author": "Nguyễn Công Trứ (1778–1858)",
    "year": "Sau 1848",
    "eraKey": "nguyen-can-vuong",
    "eraLabel": "Triều Nguyễn, Cần Vương & Yêu Nước Đầu TK XX",
    "genre": "Hát nói chữ Nôm · Bản lĩnh cá nhân",
    "image": "images/thi-ca/02-nguyen-cong-tru-bronze-statue.jpg",
    "imageCaption": "Phong thái ngất ngưởng tự do vượt ngoài khuôn sáo của Uy Viễn Tướng công Nguyễn Công Trứ.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Vũ trụ nội mạc phi phận sự,\nÔng Hi Văn tài bộ đã vào lồng.\nKhi Thủ khoa, khi Tham tán, khi Tổng đốc Đông,\nGồm thao lược đã nên tay ngất ngưởng!\n...\nNghĩa vua tôi cho trọn đạo sơ chung,\nTrong triều ai ngất ngưởng như ông!",
    "hoanCanh": "Viết sau năm 1848 khi Nguyễn Công Trứ cáo quan về hưu, nhìn lại cuộc đời vừa làm quan lớn, lập ấp khẩn hoang, vừa giữ cốt cách tự do phóng túng.",
    "giaTri": "Đỉnh cao thể hát nói dân tộc: khẳng định cái tôi tài năng xuất chúng gắn liền ý thức trách nhiệm 'Vũ trụ nội mạc phi phận sự' (Mọi việc trong trời đất đều là phận sự của ta).",
    "nguon": "Thơ văn Nguyễn Công Trứ; SGK Ngữ văn 11."
  },
  {
    "id": "tc-065",
    "title": "Sa Hành Đoản Ca (Bài Ca Ngắn Đi Trên Bãi Cát)",
    "hanTitle": "沙行短歌",
    "author": "Chu Thần Cao Bá Quát (1809–1855)",
    "year": "Khoảng 1831–1841",
    "eraKey": "nguyen-can-vuong",
    "eraLabel": "Triều Nguyễn, Cần Vương & Yêu Nước Đầu TK XX",
    "genre": "Ca hành cổ thể chữ Hán · Thức tỉnh thời đại",
    "image": "images/thi-ca/18-haivan2.jpg",
    "imageCaption": "Những cồn cát trắng dằng dặc miền Trung trên đường vào kinh đô Huế thi Hội của 'Thánh Quát' Cao Bá Quát.",
    "chuHan": "長沙復長沙，\n一步一回卻。\n日入行未已，\n客子淚交落。\n...\n長沙長沙奈渠何，\n坦路茫茫畏路多。",
    "phienAm": "Trường sa phục trường sa,\nNhất bộ nhất hồi khước.\nNhật nhập hành vị dĩ,\nKhách tử lệ giao lạc.\n...\nTrường sa, trường sa, nại cừ hà?\nThản lộ mang mang úy lộ đa.",
    "verses": "Bãi cát, bãi cát dài!\nMỗi bước lại như lùi.\nMặt trời đã lặn đi chưa nghỉ,\nKhách bộ hành nước mắt tuôn rơi!\n...\nBãi cát, bãi cát, ngao ngán lòng,\nĐường phẳng mờ mịt, đường hiểm vô cùng!\n(Bản dịch Huệ Chi)",
    "hoanCanh": "Cao Bá Quát đi qua những trảng cát trắng Quảng Bình – Quảng Trị khi vào Huế dự thi Hội, nhận ra sự bế tắc của con đường khoa cử công danh cũ kỹ.",
    "giaTri": "Tiếng gọi thức tỉnh trí thức thoát khỏi lối mòn danh lợi vô nghĩa trước thềm khủng hoảng của chế độ phong kiến giữa thế kỷ XIX.",
    "nguon": "Cao Chu Thần thi tập; SGK Ngữ văn 11."
  },
  {
    "id": "tc-066",
    "title": "Chạy Giặc (Tan Chợ Vừa Nghe Tiếng Súng Tây)",
    "hanTitle": "",
    "author": "Cụ Đồ Chiểu — Nguyễn Đình Chiểu (1822–1888)",
    "year": "1859",
    "eraKey": "nguyen-can-vuong",
    "eraLabel": "Triều Nguyễn, Cần Vương & Yêu Nước Đầu TK XX",
    "genre": "Thất ngôn bát cú Đường luật chữ Nôm · Kháng Pháp buổi đầu",
    "image": "images/thi-ca/44-ch-n-dung-nguy-n-nh-chi-u.jpg",
    "imageCaption": "Danh nhân văn hóa thế giới Nguyễn Đình Chiểu — ngọn cờ đầu của văn học yêu nước chống thực dân Pháp.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Tan chợ vừa nghe tiếng súng Tây,\nMột bàn cờ thế phút sa tay.\nBỏ nhà lũ trẻ lơ xơ chạy,\nMất ổ đàn chim dáo dác bay.\nBến Nghé của tiền tan bọt nước,\nĐồng Nai tranh ngói nhuốm màu mây.\nHỏi trang dẹp loạn rày đâu vắng,\nNỡ để dân đen mắc nạn này?",
    "hoanCanh": "Sáng tác ngay sau ngày 17/2/1859 khi thực dân Pháp nổ súng đánh chiếm thành Gia Định, mở đầu cuộc xâm lược Nam Kỳ.",
    "giaTri": "Bức tranh lịch sử đẫm nước mắt đầu tiên ghi lại tội ác xâm lược của thực dân Pháp và nỗi thống khổ của nhân dân Bến Nghé – Đồng Nai.",
    "nguon": "Thơ văn Nguyễn Đình Chiểu; SGK Ngữ văn 11."
  },
  {
    "id": "tc-067",
    "title": "Văn Tế Nghĩa Sĩ Cần Giuộc",
    "hanTitle": "",
    "author": "Nguyễn Đình Chiểu (1822–1888)",
    "year": "Cuối năm 1861",
    "eraKey": "nguyen-can-vuong",
    "eraLabel": "Triều Nguyễn, Cần Vương & Yêu Nước Đầu TK XX",
    "genre": "Văn tế chữ Nôm · Tượng đài người nông dân nghĩa sĩ",
    "image": "images/thi-ca/44-ch-n-dung-nguy-n-nh-chi-u.jpg",
    "imageCaption": "Nguyễn Đình Chiểu dựng tượng đài bất tử về những người nông dân áo vải Nam Bộ đánh đồn Pháp đêm 16/12/1861.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Hỡi ôi! Súng giặc đất rền; lòng dân trời tỏ!\nMười năm công vỡ ruộng, chưa ắt còn danh nổi như phao;\nMột trận nghĩa đánh Tây, tuy là mất tiếng vang như mõ!\n...\nNgoài cật có một manh áo vải, nào đợi mang bao tấu, bầu ngòi;\nTrong tay cầm một ngọn tầm vông, chi nài sắm dao tu, nón gõ!\n...\nSống đánh giặc, thác cũng đánh giặc, linh hồn theo giúp cơ binh,\nMuôn kiếp nguyện được trả thù kia; thác mà trả nước non rồi nợ, danh thơm đồn sáu tỉnh chúng đều khen!",
    "hoanCanh": "Đêm rằm tháng 11 năm Tân Dậu (16/12/1861), nghĩa quân nông dân tập kích đồn Pháp ở Cần Giuộc (Long An), khoảng 20 nghĩa sĩ hy sinh anh dũng; theo lời nhờ của Tuần phủ Đỗ Quang, cụ Đồ Chiểu viết bài văn tế bất hủ.",
    "giaTri": "Lần đầu tiên trong lịch sử văn học dân tộc, người nông dân áo vải cầm gậy tầm vông bước lên vị trí trung tâm của bức tượng đài anh hùng bi tráng.",
    "nguon": "Thơ văn Nguyễn Đình Chiểu; SGK Ngữ văn 11."
  },
  {
    "id": "tc-068",
    "title": "Điếu Trương Định",
    "hanTitle": "",
    "author": "Nguyễn Đình Chiểu (1822–1888)",
    "year": "1864",
    "eraKey": "nguyen-can-vuong",
    "eraLabel": "Triều Nguyễn, Cần Vương & Yêu Nước Đầu TK XX",
    "genre": "Liên hoàn 12 bài Đường luật chữ Nôm · Khóc Bình Tây Đại Nguyên Soái",
    "image": "images/doc-mo-rong/thoi_ky_5_minh_hoa.jpg",
    "imageCaption": "Phong trào kháng chiến chống Pháp tại Gò Công – Gia Định của Bình Tây Đại Nguyên Soái Trương Định.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Trong Nam tên họ nổi như cồn,\nMấy trận Gò Công nức tiếng đồn.\nDấu đạn hỡi rêm tàu bạch quỷ,\nHơi gươm thêm rạng thể hoàng môn.\nNgọn cờ ứng nghĩa trời chưa bẻ,\nCái ấn bình tây đất vội chôn.\nNỡ khiến anh hùng rơi giọt lụy,\nLâm dâm ba chữ điếu linh hồn!",
    "hoanCanh": "Tháng 8 năm 1864, Bình Tây Đại Nguyên Soái Trương Định bị phản bội bao vây tại Đám Lá Tối Trời (Gò Công), ông rút gươm tự sát bảo toàn khí tiết; Nguyễn Đình Chiểu làm 12 bài thơ và bài văn tế khóc ông.",
    "giaTri": "Ghi khắc ý chí kháng chiến thuận lòng dân 'Bởi lòng chúng chẳng nghe thiên tử chiếu' của nhân dân lục tỉnh Nam Kỳ.",
    "nguon": "Thơ văn Nguyễn Đình Chiểu."
  },
  {
    "id": "tc-069",
    "title": "Than Đạo (Chở Bao Nhiêu Đạo Thuyền Không Khẳm)",
    "hanTitle": "",
    "author": "Nguyễn Đình Chiểu (1822–1888)",
    "year": "Khoảng thập niên 1860",
    "eraKey": "nguyen-can-vuong",
    "eraLabel": "Triều Nguyễn, Cần Vương & Yêu Nước Đầu TK XX",
    "genre": "Thất ngôn bát cú chữ Nôm · Tuyên ngôn cầm bút chiến đấu",
    "image": "images/thi-ca/44-ch-n-dung-nguy-n-nh-chi-u.jpg",
    "imageCaption": "Tuyên ngôn văn chương chiến đấu bất hủ của nhà thơ mù xứ Đồng Nai.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Chở bao nhiêu đạo thuyền không khẳm,\nĐâm mấy thằng gian bút chẳng tà!",
    "hoanCanh": "Hai câu kết bài thơ Đường luật 'Than đạo' của cụ Đồ Chiểu khi đôi mắt đã mù lòa nhưng ngòi bút vẫn sắc bén đánh giặc cướp nước và bè lũ bán nước.",
    "giaTri": "Hai câu thơ trở thành tuyên ngôn đạo đức nghệ sĩ chiến sĩ mẫu mực nhất của nền văn hóa yêu nước Việt Nam.",
    "nguon": "Thơ văn Nguyễn Đình Chiểu."
  },
  {
    "id": "tc-070",
    "title": "Hứng Giặc Pháp — Khí Phách Nguyễn Trung Trực",
    "hanTitle": "",
    "author": "Anh hùng dân tộc Nguyễn Trung Trực (1838–1868) & Huỳnh Mẫn Đạt điếu",
    "year": "1868",
    "eraKey": "nguyen-can-vuong",
    "eraLabel": "Triều Nguyễn, Cần Vương & Yêu Nước Đầu TK XX",
    "genre": "Thơ tuyệt mệnh & Điếu thi Đường luật",
    "image": "images/doc-mo-rong/thoi_ky_5_ban_do.jpg",
    "imageCaption": "Chiến công đốt tàu Espérance trên sông Nhật Tảo (1861) và đánh úp thành Rạch Giá (1868) của Nguyễn Trung Trực.",
    "chuHan": "",
    "phienAm": "",
    "verses": "«Bao giờ người Tây nhổ hết cỏ nước Nam thì mới hết người Nam đánh Tây!»\n— Nguyễn Trung Trực (1868)\n\nHỏa hồng Nhật Tảo oanh thiên địa,\nKiếm bạt Kiên Giang khấp quỷ thần!\n(Lửa bừng Nhật Tảo rêm trời đất,\nKiếm tuốt Kiên Giang rợn quỷ thần. — Bản dịch Thái Bạch)\n— Huỳnh Mẫn Đạt điếu Nguyễn Trung Trực",
    "hoanCanh": "Ngày 27/10/1868 tại chợ Rạch Giá, trước pháp trường giặc Pháp, Nguyễn Trung Trực dõng dạc tuyên bố câu nói bất hủ; danh sĩ Huỳnh Mẫn Đạt làm bài thơ điếu vang danh thiên cổ.",
    "giaTri": "Kết tinh chủ nghĩa anh hùng bất khuất của nhân dân Nam Bộ buổi đầu kháng Pháp.",
    "nguon": "SGK Lịch sử 11 GDPT 2018; Hợp tuyển thơ văn yêu nước nửa sau thế kỷ XIX."
  },
  {
    "id": "tc-071",
    "title": "Câu Cá Mùa Thu (Thu Điếu)",
    "hanTitle": "",
    "author": "Tam Nguyên Yên Đổ Nguyễn Khuyến (1835–1909)",
    "year": "Cuối thế kỷ XIX",
    "eraKey": "nguyen-can-vuong",
    "eraLabel": "Triều Nguyễn, Cần Vương & Yêu Nước Đầu TK XX",
    "genre": "Thất ngôn bát cú Đường luật chữ Nôm · Cảnh thu làng Việt",
    "image": "images/thi-ca/09-chan-dung-tam-nguyen-yen-do-nguyen-khuyen.jpg",
    "imageCaption": "Chân dung Tam Nguyên Yên Đổ Nguyễn Khuyến — 'Nhà thơ của làng cảnh Việt Nam'.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Ao thu lạnh lẽo nước trong veo,\nMột chiếc thuyền câu bé tẻo teo.\nSóng biếc theo làn hơi gợn tí,\nLá vàng trước gió khẽ đưa vèo.\nTầng mây lơ lửng trời xanh ngắt,\nNgõ trúc quanh co khách vắng teo.\nTựa gối, ôm cần lâu chẳng được,\nCá đâu đớp động dưới chân bèo!",
    "hoanCanh": "Sau khi Pháp đánh chiếm Bắc Kỳ, Nguyễn Khuyến kiên quyết cáo quan về quê Bình Lục (Hà Nam) giữ tiết sạch; chùm 3 bài thơ Thu (Thu điếu, Thu vịnh, Thu ẩm) ra đời tại đây.",
    "giaTri": "Được Xuân Diệu ca ngợi là bài thơ 'điển hình hơn cả cho mùa thu của làng cảnh Việt Nam', ẩn chứa tâm sự uẩn khúc ưu thời mẫn thế của bậc sĩ phu yêu nước ('tựa gối ôm cần' mà lòng không yên).",
    "nguon": "Thơ văn Nguyễn Khuyến; SGK Ngữ văn 11."
  },
  {
    "id": "tc-072",
    "title": "Tiến Sĩ Giấy",
    "hanTitle": "",
    "author": "Tam Nguyên Yên Đổ Nguyễn Khuyến (1835–1909)",
    "year": "Cuối thế kỷ XIX",
    "eraKey": "nguyen-can-vuong",
    "eraLabel": "Triều Nguyễn, Cần Vương & Yêu Nước Đầu TK XX",
    "genre": "Thất ngôn bát cú chữ Nôm · Tự trào & Phê phán",
    "image": "images/thi-ca/09-chan-dung-tam-nguyen-yen-do-nguyen-khuyen.jpg",
    "imageCaption": "Nỗi đau tự vấn của bậc khoa bảng chân chính khi đất nước rơi vào tay thực dân.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Cũng cờ, cũng biển, cũng cân đai,\nCũng gọi ông nghè có kém ai.\nMảnh giấy làm nên thân giáp bảng,\nNét son điểm rõ mặt văn khôi.\nTấm thân xiêm áo sao phơi phới,\nCái giá khoa danh thế mới hời!\nGhế tréo, lọng xanh ngồi bảnh chọe,\nNghĩ rằng đồ thật, hóa đồ chơi!",
    "hoanCanh": "Mượn món đồ chơi ông Tiến sĩ giấy dịp Tết Trung thu để châm biếm bọn quan lại bù nhìn tay sai thời Pháp thuộc và tự giễu nỗi bất lực của nho sĩ khoa bảng trước vận nước.",
    "giaTri": "Đỉnh cao nghệ thuật trào phúng thâm thúy mà xót xa của văn học hiện thực cuối thế kỷ XIX.",
    "nguon": "Thơ văn Nguyễn Khuyến; SGK Ngữ văn."
  },
  {
    "id": "tc-073",
    "title": "Bạn Đến Chơi Nhà",
    "hanTitle": "",
    "author": "Nguyễn Khuyến (1835–1909)",
    "year": "Cuối thế kỷ XIX",
    "eraKey": "nguyen-can-vuong",
    "eraLabel": "Triều Nguyễn, Cần Vương & Yêu Nước Đầu TK XX",
    "genre": "Thất ngôn bát cú chữ Nôm · Tình bạn tri kỷ",
    "image": "images/thi-ca/09-chan-dung-tam-nguyen-yen-do-nguyen-khuyen.jpg",
    "imageCaption": "Tình bạn mộc mạc chân thành nơi thôn dã Yên Đổ của Nguyễn Khuyến.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Đã bấy lâu nay, bác tới nhà,\nTrẻ thời đi vắng, chợ thời xa.\nAo sâu nước cả, khôn chài cá,\nVườn rộng rào thưa, khó đuổi gà.\nCải chửa ra cây, cà mới nụ,\nBầu vừa rụng rốn, mướp đương hoa.\nĐầu trò tiếp khách, trầu không có,\nBác đến chơi đây, ta với ta!",
    "hoanCanh": "Sáng tác khi Nguyễn Khuyến sống thanh bần ở quê nhà đón người bạn tri âm đến thăm.",
    "giaTri": "Cụm từ 'ta với ta' khép lại bài thơ ấm áp tình tri kỷ vượt lên trên mọi lễ nghi vật chất.",
    "nguon": "Thơ văn Nguyễn Khuyến; SGK Ngữ văn 7."
  },
  {
    "id": "tc-074",
    "title": "Vịnh Khoa Thi Hương (Năm Đinh Dậu 1897)",
    "hanTitle": "",
    "author": "Tú Xương — Trần Tế Xương (1870–1907)",
    "year": "1897",
    "eraKey": "nguyen-can-vuong",
    "eraLabel": "Triều Nguyễn, Cần Vương & Yêu Nước Đầu TK XX",
    "genre": "Thất ngôn bát cú chữ Nôm · Hiện thực trào phúng",
    "image": "images/thi-ca/21-institut-des-fils-de-letat-temple-de-la-litt-rat.jpg",
    "imageCaption": "Trường thi Nam Định năm Đinh Dậu 1897 dưới ách cai trị của Toàn quyền Pháp Paul Doumer.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Nhà nước ba năm mở một khoa,\nTrường Nam thi lẫn với trường Hà.\nLôi thôi sĩ tử vai đeo lọ,\nẬm ọe quan trường miệng thét loa.\nLọng cắm rợp trời, quan sứ đến,\nVáy lê quét đất, mụ đầm ra.\nNhân tài đất Bắc nào ai đó?\nNgoảnh cổ mà trông cảnh nước nhà!",
    "hoanCanh": "Ghi lại cảnh thực tại khoa thi Hương năm Đinh Dậu (1897) tại Nam Định khi Toàn quyền Đông Dương Paul Doumer và vợ chồng Công sứ Pháp đến dự lễ xướng danh.",
    "giaTri": "Từ tiếng cười chua chát ở 6 câu đầu chuyển sang lời kêu gọi thức tỉnh lương tri 'Ngoảnh cổ mà trông cảnh nước nhà!' đầy máu lệ ở 2 câu kết.",
    "nguon": "Thơ văn Trần Tế Xương; SGK Ngữ văn 11."
  },
  {
    "id": "tc-075",
    "title": "Thương Vợ",
    "hanTitle": "",
    "author": "Tú Xương — Trần Tế Xương (1870–1907)",
    "year": "Cuối TK XIX – Đầu TK XX",
    "eraKey": "nguyen-can-vuong",
    "eraLabel": "Triều Nguyễn, Cần Vương & Yêu Nước Đầu TK XX",
    "genre": "Thất ngôn bát cú chữ Nôm · Trữ tình – Hiện thực",
    "image": "images/thi-ca/35-matnuocsonghong-06112008333.jpg",
    "imageCaption": "Hình ảnh tần tảo đảm đang của bà Tú bên bến sông Vị Hoàng (Nam Định) buổi giao thời thực dân – nửa phong kiến.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Quanh năm buôn bán ở mom sông,\nNuôi đủ năm con với một chồng.\nLặn lội thân cò khi quãng vắng,\nEo sèo mặt nước buổi đò đông.\nMột duyên, hai nợ, âu đành phận,\nNăm nắng, mười mưa, dám quản công...",
    "hoanCanh": "Tú Xương viết tặng người vợ tảo tần (bà Phạm Thị Mẫn) giữa bối cảnh xã hội đô thị nửa thực dân nửa phong kiến đầu thế kỷ XX.",
    "giaTri": "Một trong những bài thơ viết về người vợ hay nhất văn học Việt Nam, tôn vinh đức hy sinh thầm lặng của người phụ nữ Việt.",
    "nguon": "Thơ văn Trần Tế Xương; SGK Ngữ văn 11."
  },
  {
    "id": "tc-076",
    "title": "Xuất Dương Lưu Biệt (Lưu Biệt Khi Xuất Dương)",
    "hanTitle": "出洋留別",
    "author": "Sào Nam Phan Bội Châu (1867–1940)",
    "year": "1905",
    "eraKey": "nguyen-can-vuong",
    "eraLabel": "Triều Nguyễn, Cần Vương & Yêu Nước Đầu TK XX",
    "genre": "Thất ngôn bát cú chữ Hán · Phong trào Đông Du",
    "image": "images/thi-ca/11-mr-phan-boi-chau.jpg",
    "imageCaption": "Chí sĩ Phan Bội Châu — linh hồn của Phong trào Đông Du (1905) và Việt Nam Quang phục hội (1912).",
    "chuHan": "生為男兒要希奇，肯許乾坤自轉移！\n於百年中須有我，起千載後更無誰？\n江山死矣生圖汭，賢聖遼然誦亦癡。\n願逐長風東海去，千重白浪一齊飛！",
    "phienAm": "Sinh vi nam tử yếu hy kỳ, / Khẳng hứa càn khôn tự chuyển di!\nƯ bách niên trung tu hữu ngã, / Khởi thiên tải hậu cánh vô thùy?\nGiang sơn tử hĩ sinh đồ nhuế, / Hiền thánh liêu nhiên tụng diệc si.\nNguyện trục trường phong Đông hải khứ, / Thiên trùng bạch lãng nhất tề phi!",
    "verses": "Làm trai phải lạ ở trên đời,\nHá để càn khôn tự chuyển dời!\nTrong khoảng trăm năm cần có tớ,\nSau này muôn thuở, há không ai?\nNon sông đã chết, sống thêm nhục,\nHiền thánh còn đâu, học cũng hoài.\nMuốn vượt bể Đông theo cánh gió,\nMuôn trùng sóng bạc tiễn ra khơi!\n(Bản dịch Tôn Quang Phiệt)",
    "hoanCanh": "Đầu năm 1905, Phan Bội Châu viết bài thơ từ biệt các đồng chí Duy Tân hội trước khi lên đường sang Nhật Bản mở đầu phong trào Đông Du cứu nước.",
    "giaTri": "Khúc tráng ca mở màn thế kỷ XX: tư thế chủ động xoay chuyển càn khôn, đoạn tuyệt lối học từ chương cũ để vươn ra biển lớn tìm đường cứu nước mới.",
    "nguon": "Phan Bội Châu toàn tập; SGK Ngữ văn 11."
  },
  {
    "id": "tc-077",
    "title": "Vào Nhà Ngục Quảng Đông Cảm Tác",
    "hanTitle": "",
    "author": "Sào Nam Phan Bội Châu (1867–1940)",
    "year": "1914",
    "eraKey": "nguyen-can-vuong",
    "eraLabel": "Triều Nguyễn, Cần Vương & Yêu Nước Đầu TK XX",
    "genre": "Thất ngôn bát cú Đường luật · Thơ tù cách mạng",
    "image": "images/thi-ca/11-mr-phan-boi-chau.jpg",
    "imageCaption": "Khí phách ung dung hào sảng của chí sĩ Phan Bội Châu giữa ngục tù quân phiệt năm 1914.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Vẫn là hào kiệt, vẫn phong lưu,\nChạy mỏi chân thì hãy ở tù.\nĐã khách không nhà trong bốn biển,\nLại người có tội giữa năm châu.\nBủa tay ôm chặt bồ kinh tế,\nMở miệng cười tan cuộc oán thù.\nThân ấy hãy còn, còn sự nghiệp,\nBao nhiêu nguy hiểm sợ gì đâu!",
    "hoanCanh": "Năm 1914, Phan Bội Châu bị bọn quân phiệt Long Tế Quang bắt giam tại nhà ngục Quảng Đông (Trung Quốc); bài thơ viết trong tập Ngục trung thư.",
    "giaTri": "Giọng cười ngạo nghễ 'Mở miệng cười tan cuộc oán thù' bất chấp gông cùm tù ngục, truyền lửa bất khuất cho các thế hệ chiến sĩ yêu nước.",
    "nguon": "Ngục trung thư; SGK Ngữ văn 8."
  },
  {
    "id": "tc-078",
    "title": "Đập Đá Ở Côn Lôn",
    "hanTitle": "",
    "author": "Tây Hồ Phan Châu Trinh (1872–1926)",
    "year": "1908",
    "eraKey": "nguyen-can-vuong",
    "eraLabel": "Triều Nguyễn, Cần Vương & Yêu Nước Đầu TK XX",
    "genre": "Thất ngôn bát cú chữ Nôm · Khí phách chí sĩ Duy Tân",
    "image": "images/thi-ca/12-phan-chau-trinh.jpg",
    "imageCaption": "Chí sĩ Phan Châu Trinh — người khởi xướng phong trào Duy Tân ('Khai dân trí, chấn dân khí, hậu dân sinh') bị đày ra Côn Đảo năm 1908.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Làm trai đứng giữa đất Côn Lôn,\nLừng lẫy làm cho lở núi non.\nXách búa đánh tan năm bảy đống,\nRa tay đập bể mấy trăm hòn.\nTháng ngày bao quản thân sành sỏi,\nMưa nắng càng bền dạ sắt son.\nNhững kẻ vá trời khi lỡ bước,\nGian nan chi kể việc con con!",
    "hoanCanh": "Tháng 4/1908, thực dân Pháp bắt Phan Châu Trinh đày ra đảo Côn Lôn (Côn Đảo) bắt lao dịch khổ sai đập đá làm đường; ông sáng tác bài thơ ngay trên bãi đá tù đày.",
    "giaTri": "Biến lao dịch khổ sai thành tư thế hiên ngang của 'những kẻ vá trời', kết tinh dạ sắt son không thể khuất phục của nhà yêu nước Duy Tân.",
    "nguon": "Thơ văn Phan Châu Trinh; SGK Ngữ văn 8."
  },
  {
    "id": "tc-079",
    "title": "Từ Ấy (Từ Ấy Trong Tôi Bừng Nắng Hạ)",
    "hanTitle": "",
    "author": "Tố Hữu (1920–2002)",
    "year": "Tháng 7/1938",
    "eraKey": "cach-mang-bac-ho",
    "eraLabel": "Thơ Cách Mạng & Nhật Ký Trong Tù (1930–1945)",
    "genre": "Thơ mới 7 chữ · Lý tưởng Cộng sản",
    "image": "images/thi-ca/23-s-ng-h-ng-hu.jpg",
    "imageCaption": "Mùa hè năm 1938 tại Huế — người thanh niên Nguyễn Kim Thành (Tố Hữu) được kết nạp vào Đảng Cộng sản Đông Dương.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Từ ấy trong tôi bừng nắng hạ,\nMặt trời chân lý chói qua tim.\nHồn tôi là một vườn hoa lá,\nRất đậm hương và rộn tiếng chim.\n\nTôi buộc lòng tôi với mọi người,\nĐể tình trang trải với trăm nơi,\nĐể hồn tôi với bao hồn khổ,\nGần gũi nhau thêm mạnh khối đời.\n\nTôi đã là con của vạn nhà,\nLà em của vạn kiếp phôi pha,\nLà anh của vạn đầu em nhỏ,\nKhông áo cơm, cù bất cù bơ...",
    "hoanCanh": "Sáng tác tháng 7/1938 khi Tố Hữu tròn 18 tuổi, vừa được đứng vào hàng ngũ Đảng Cộng sản trong cao trào Dân chủ 1936–1939 tại Huế.",
    "giaTri": "Tuyên ngôn nghệ thuật và lẽ sống của thế hệ thanh niên trí thức giác ngộ lý tưởng cách mạng giải phóng dân tộc.",
    "nguon": "Tập thơ Từ ấy (1946); SGK Ngữ văn 11."
  },
  {
    "id": "tc-080",
    "title": "Khi Con Tu Hú",
    "hanTitle": "",
    "author": "Tố Hữu (1920–2002)",
    "year": "Tháng 7/1939",
    "eraKey": "cach-mang-bac-ho",
    "eraLabel": "Thơ Cách Mạng & Nhật Ký Trong Tù (1930–1945)",
    "genre": "Thơ Lục bát · Khát vọng tự do trong ngục tù",
    "image": "images/thi-ca/43-nh-t-c-n-o.jpg",
    "imageCaption": "Nhà lao Thừa Phủ (Huế) mùa hè năm 1939 — tiếng chim tu hú ngoài trời tự do thôi thúc người chiến sĩ trẻ.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Khi con tu hú gọi bầy,\nLúa chiêm đang chín, trái cây ngọt dần.\nVườn râm dậy tiếng ve ngân,\nBắp rây vàng hạt đầy sân nắng đào.\nTrời xanh càng rộng càng cao,\nĐôi con diều sáo lộn nhào từng không...\n\nTa nghe hè dậy bên lòng,\nMà chân muốn đạp tan phòng, hè ôi!\nNgột làm sao, chết uất thôi,\nCon chim tu hú ngoài trời cứ kêu!",
    "hoanCanh": "Tháng 4/1939, Tố Hữu bị thực dân Pháp bắt giam tại nhà lao Thừa Phủ (Huế); nghe tiếng chim tu hú báo hè bên ngoài song sắt mà sục sôi khát vọng vượt ngục hoạt động.",
    "giaTri": "Sự kết hợp nhuần nhuyễn giữa điệu lục bát truyền thống mượt mà với ngọn lửa khát khao tự do mãnh liệt của người chiến sĩ cộng sản.",
    "nguon": "Tập thơ Từ ấy; SGK Ngữ văn 8."
  },
  {
    "id": "tc-081",
    "title": "Pác Bó Hùng Vĩ",
    "hanTitle": "",
    "author": "Chủ tịch Hồ Chí Minh (1890–1969)",
    "year": "Tháng 2/1941",
    "eraKey": "cach-mang-bac-ho",
    "eraLabel": "Thơ Cách Mạng & Nhật Ký Trong Tù (1930–1945)",
    "genre": "Thất ngôn tứ tuyệt Quốc ngữ",
    "image": "images/thi-ca/50-c-c-b.jpg",
    "imageCaption": "Hang Cốc Bó – Suối Lê-nin – Núi Các Mác (Cao Bằng), nơi lãnh tụ Nguyễn Ái Quốc trở về Tổ quốc ngày 28/1/1941.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Non xa xa, nước xa xa,\nNào phải thênh thang mới gọi là.\nĐây suối Lê-nin, kia núi Mác,\nHai tay xây dựng một sơn hà!",
    "hoanCanh": "Sau 30 năm bôn ba tìm đường cứu nước (1911–1941), ngày 28/1/1941 lãnh tụ Nguyễn Ái Quốc vượt cột mốc 108 về Pác Bó (Hà Quảng, Cao Bằng) trực tiếp lãnh đạo cách mạng Việt Nam và triệu tập Hội nghị Trung ương 8 (5/1941).",
    "giaTri": "Tầm vóc kỳ vĩ của người kiến tạo lịch sử: giữa hang đá biên cương nhỏ hẹp, Người đặt tên suối Lê-nin, núi Các Mác và khẳng định quyết tâm 'Hai tay xây dựng một sơn hà'.",
    "nguon": "Hồ Chí Minh toàn tập, Tập 3; SGK Lịch sử 12 GDPT 2018."
  },
  {
    "id": "tc-082",
    "title": "Tức Cảnh Pác Bó",
    "hanTitle": "",
    "author": "Chủ tịch Hồ Chí Minh (1890–1969)",
    "year": "Tháng 2/1941",
    "eraKey": "cach-mang-bac-ho",
    "eraLabel": "Thơ Cách Mạng & Nhật Ký Trong Tù (1930–1945)",
    "genre": "Thất ngôn tứ tuyệt Quốc ngữ · Phong thái ung dung",
    "image": "images/thi-ca/50-c-c-b.jpg",
    "imageCaption": "Bàn đá chông chênh bên suối Lê-nin (Pác Bó, Cao Bằng) nơi Bác Hồ dịch sử Đảng và chuẩn bị thành lập Mặt trận Việt Minh.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Sáng ra bờ suối, tối vào hang,\nCháo bẹ rau măng vẫn sẵn sàng.\nBàn đá chông chênh dịch sử Đảng,\nCuộc đời cách mạng thật là sang!",
    "hoanCanh": "Sáng tác tại hang Pác Bó đầu năm 1941 giữa điều kiện sinh hoạt vô cùng thiếu thốn gian khổ nơi rừng sâu biên giới.",
    "giaTri": "Chữ 'sang' kết thúc bài thơ tỏa sáng cốt cách Hồ Chí Minh: cái sang cao quý nhất không nằm ở vật chất mà ở lý tưởng cứu nước giải phóng dân tộc.",
    "nguon": "Hồ Chí Minh toàn tập, Tập 3; SGK Ngữ văn 8."
  },
  {
    "id": "tc-083",
    "title": "Lịch Sử Nước Ta (Dân Ta Phải Biết Sử Ta)",
    "hanTitle": "",
    "author": "Chủ tịch Hồ Chí Minh (1890–1969)",
    "year": "Đầu năm 1942",
    "eraKey": "cach-mang-bac-ho",
    "eraLabel": "Thơ Cách Mạng & Nhật Ký Trong Tù (1930–1945)",
    "genre": "Diễn ca Lục bát 208 câu · Tuyên truyền Việt Minh",
    "image": "images/ho-chi-minh.jpg",
    "imageCaption": "Chủ tịch Hồ Chí Minh biên soạn diễn ca 'Lịch sử nước ta' tại Cao Bằng năm 1942 để khơi dậy lòng tự hào dân tộc.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Dân ta phải biết sử ta,\nCho tường gốc tích nước nhà Việt Nam!\nKể năm hơn bốn ngàn năm,\nTổ tiên rực rỡ, anh em thuận hòa.\nHồng Bàng là tổ nước ta,\nNước ta lúc ấy gọi là Văn Lang...\n...\nDân ta xin nhớ chữ đồng:\nĐồng tình, đồng sức, đồng lòng, đồng minh!\n(Niên biểu cuối sách dự báo: «1945 – Việt Nam độc lập»!)",
    "hoanCanh": "Đầu năm 1942 tại căn cứ Cao Bằng, Bác Hồ viết tác phẩm diễn ca lục bát 208 câu do Việt Minh Tuyên truyền bộ xuất bản, kết thúc bằng dòng dự báo thiên tài: '1945 — Việt Nam độc lập'.",
    "giaTri": "Hai câu mở đầu 'Dân ta phải biết sử ta / Cho tường gốc tích nước nhà Việt Nam' trở thành kim chỉ nam giáo dục lịch sử của toàn dân tộc Việt Nam.",
    "nguon": "Hồ Chí Minh toàn tập, Tập 3; Bảo tàng Lịch sử Quốc gia."
  },
  {
    "id": "tc-084",
    "title": "Đề Từ Nhật Ký Trong Tù (Thân Thể Ở Trong Lao)",
    "hanTitle": "獄中日記題詞",
    "author": "Chủ tịch Hồ Chí Minh (1890–1969)",
    "year": "1942–1943",
    "eraKey": "cach-mang-bac-ho",
    "eraLabel": "Thơ Cách Mạng & Nhật Ký Trong Tù (1930–1945)",
    "genre": "Ngũ ngôn tứ tuyệt chữ Hán · Nhật ký trong tù",
    "image": "images/tu-sach/hinh-7-ho-chi-minh-nhat-ky-trong-tu.jpg",
    "imageCaption": "Sổ tay bìa xanh 'Ngục trung nhật ký' (Bảo vật Quốc gia đợt 1 năm 2012) của Chủ tịch Hồ Chí Minh.",
    "chuHan": "身體在獄中，\n精神在獄外。\n欲成大事業，\n精神更要大。",
    "phienAm": "Thân thể tại ngục trung,\nTinh thần tại ngục ngoại.\nDục thành đại sự nghiệp,\nTinh thần cánh yếu đại!",
    "verses": "Thân thể ở trong lao,\nTinh thần ở ngoài lao.\nMuốn nên sự nghiệp lớn,\nTinh thần càng phải cao!\n(Bản dịch Nam Trân)",
    "hoanCanh": "Bốn câu đề từ mở đầu tập thơ chữ Hán Ngục trung nhật ký (134 bài) Bác Hồ sáng tác từ 29/8/1942 đến 10/9/1943 khi bị chính quyền Tưởng Giới Thạch bắt giam qua gần 30 nhà lao của 13 huyện tỉnh Quảng Tây.",
    "giaTri": "Tuyên ngôn thép về tự do tinh thần bất khả xâm phạm của người chiến sĩ cách mạng trước xiềng xích bạo tàn.",
    "nguon": "Nhật ký trong tù, Viện Văn học dịch, NXB Văn hóa 1960; Hồ sơ Bảo vật Quốc gia."
  },
  {
    "id": "tc-085",
    "title": "Khai Quyển (Mở Đầu Tập Nhật Ký)",
    "hanTitle": "開卷",
    "author": "Chủ tịch Hồ Chí Minh (1890–1969)",
    "year": "1942",
    "eraKey": "cach-mang-bac-ho",
    "eraLabel": "Thơ Cách Mạng & Nhật Ký Trong Tù (1930–1945)",
    "genre": "Thất ngôn tứ tuyệt chữ Hán · Nhật ký trong tù",
    "image": "images/tu-sach/hinh-7-ho-chi-minh-nhat-ky-trong-tu.jpg",
    "imageCaption": "Thi nhân – Chiến sĩ Hồ Chí Minh trong những ngày đầu bị giam tại nhà lao Tĩnh Tây (Quảng Tây, 1942).",
    "chuHan": "老夫原不愛吟詩，\n因為囚中無所為。\n聊借吟詩消永日，\n且吟且待自由時。",
    "phienAm": "Lão phu nguyên bất ái ngâm thi,\nNhân vị tù trung vô sở vi.\nLiêu tá ngâm thi tiêu vĩnh nhật,\nThả ngâm thả đãi tự do thì!",
    "verses": "Ngâm thơ ta vốn không ham,\nNhưng vì trong ngục biết làm chi đây.\nNgày dài ngâm đợi cho khuây,\nVừa ngâm vừa đợi đến ngày tự do!\n(Bản dịch Nam Trân)",
    "hoanCanh": "Bài số 1 mở đầu Nhật ký trong tù, giải thích mục đích làm thơ trong ngục để giữ vững ý chí chờ ngày tự do trở về lãnh đạo cách mạng.",
    "giaTri": "Giản dị, hóm hỉnh mà kiên định niềm tin tất thắng vào ngày tự do.",
    "nguon": "Nhật ký trong tù, NXB Văn học."
  },
  {
    "id": "tc-086",
    "title": "Vọng Nguyệt (Ngắm Trăng)",
    "hanTitle": "望月",
    "author": "Chủ tịch Hồ Chí Minh (1890–1969)",
    "year": "1942",
    "eraKey": "cach-mang-bac-ho",
    "eraLabel": "Thơ Cách Mạng & Nhật Ký Trong Tù (1930–1945)",
    "genre": "Thất ngôn tứ tuyệt chữ Hán · Chất thép & Chất tình",
    "image": "images/thi-ca/05-ho-chi-minh-1946-portrait.jpg",
    "imageCaption": "Cuộc vượt ngục tinh thần kỳ diệu giữa người tù cách mạng và vầng trăng tri kỷ.",
    "chuHan": "獄中無酒亦無花，\n對此良宵奈若何？\n人向窗前看明月，\n月從窗隙看詩家。",
    "phienAm": "Ngục trung vô tửu diệc vô hoa,\nĐối thử lương tiêu nại nhược hà?\nNhân hướng song tiền khán minh nguyệt,\nNguyệt tòng song khích khán thi gia!",
    "verses": "Trong tù không rượu cũng không hoa,\nCảnh đẹp đêm nay, khó hững hờ!\nNgười ngắm trăng soi ngoài cửa sổ,\nTrăng nhòm khe cửa ngắm nhà thơ!\n(Bản dịch Nam Trân)",
    "hoanCanh": "Sáng tác trong đêm trăng sáng tại nhà lao Quảng Tây: không rượu, không hoa, song sắt nhà tù ngăn giữa nhưng người và trăng vẫn giao hòa.",
    "giaTri": "Phép đối xứng hoàn hảo ở hai câu cuối biến người tù thành 'thi gia' tự do, song sắt nhà lao hoàn toàn bất lực trước tâm hồn yêu cái đẹp.",
    "nguon": "Nhật ký trong tù; SGK Ngữ văn 8."
  },
  {
    "id": "tc-087",
    "title": "Mộ (Chiều Tối)",
    "hanTitle": "暮",
    "author": "Chủ tịch Hồ Chí Minh (1890–1969)",
    "year": "Cuối thu 1942",
    "eraKey": "cach-mang-bac-ho",
    "eraLabel": "Thơ Cách Mạng & Nhật Ký Trong Tù (1930–1945)",
    "genre": "Thất ngôn tứ tuyệt chữ Hán · Cổ điển & Hiện đại",
    "image": "images/tu-sach/hinh-7-ho-chi-minh-nhat-ky-trong-tu.jpg",
    "imageCaption": "Ánh lửa hồng xóm núi cuối chiều sưởi ấm bước chân chuyển lao gian khổ từ Tĩnh Tây đến Thiên Bảo.",
    "chuHan": "倦鳥歸林尋宿樹，\n孤雲慢慢度天空。\n山村少女磨包粟，\n包粟磨完爐已烘。",
    "phienAm": "Quyện điểu quy lâm tầm túc thụ,\nCô vân mạn mạn độ thiên không.\nSơn thôn thiếu nữ ma bao túc,\nBao túc ma hoàn lô dĩ hồng!",
    "verses": "Chim mỏi về rừng tìm chốn ngủ,\nChòm mây trôi nhẹ giữa tầng không.\nCô em xóm núi xay ngô tối,\nXay hết, lò than đã rực hồng!\n(Bản dịch Nam Trân)",
    "hoanCanh": "Bài thơ thứ 31 trong Nhật ký trong tù, viết trên đường bị giải lao từ Tĩnh Tây đến Thiên Bảo lúc chiều muộn cuối thu năm 1942.",
    "giaTri": "Nhãn tự 'hồng' cuối bài làm bừng sáng toàn bộ bức tranh chiều tối lạnh lẽo, thể hiện tình thương người lao động và vận động hướng về ánh sáng của thơ Bác.",
    "nguon": "Nhật ký trong tù; SGK Ngữ văn 11."
  },
  {
    "id": "tc-088",
    "title": "Tẩu Lộ (Đi Đường)",
    "hanTitle": "走路",
    "author": "Chủ tịch Hồ Chí Minh (1890–1969)",
    "year": "1942",
    "eraKey": "cach-mang-bac-ho",
    "eraLabel": "Thơ Cách Mạng & Nhật Ký Trong Tù (1930–1945)",
    "genre": "Thất ngôn tứ tuyệt chữ Hán · Triết lý cách mạng",
    "image": "images/thi-ca/50-c-c-b.jpg",
    "imageCaption": "Triết lý vượt muôn trùng núi cao để thu cả vạn dặm non sông vào tầm mắt.",
    "chuHan": "走路才知走路難，\n重山之外又重山。\n重山登到高峰後，\n萬里輿圖顧盼間。",
    "phienAm": "Tẩu lộ tài tri tẩu lộ nan,\nTrùng san chi ngoại hựu trùng san.\nTrùng san đăng đáo cao phong hậu,\nVạn lý dư đồ cố miện gian!",
    "verses": "Đi đường mới biết gian lao,\nNúi cao rồi lại núi cao trập trùng.\nNúi cao lên đến tận cùng,\nThu vào tầm mắt muôn trùng nước non!\n(Bản dịch Nam Trân)",
    "hoanCanh": "Sáng tác trên chặng đường giải lao vượt qua hàng chục dãy núi hiểm trở tỉnh Quảng Tây.",
    "giaTri": "Từ chuyện đi đường núi nâng lên thành chân lý đường đời và đường cách mạng: kiên trì vượt hết thử thách gian lao ắt vươn tới đỉnh cao thắng lợi huy hoàng.",
    "nguon": "Nhật ký trong tù; SGK Ngữ văn 8."
  },
  {
    "id": "tc-089",
    "title": "Tảo Giải (Giải Đi Sớm)",
    "hanTitle": "早解",
    "author": "Chủ tịch Hồ Chí Minh (1890–1969)",
    "year": "1942",
    "eraKey": "cach-mang-bac-ho",
    "eraLabel": "Thơ Cách Mạng & Nhật Ký Trong Tù (1930–1945)",
    "genre": "Thất ngôn bát cú (2 khổ tứ tuyệt) chữ Hán",
    "image": "images/thi-ca/05-ho-chi-minh-1946-portrait.jpg",
    "imageCaption": "Bình minh rực ấm xua tan đêm tối giá buốt trên đường chuyển lao.",
    "chuHan": "一次雞啼夜未闌，\n群星擁月上秋山。\n征人已在征途上，\n迎面秋風陣陣寒。\n東方白色已成紅，\n幽暗殘餘一掃空。\n暖氣包羅全宇宙，\n行人詩興忽加濃。",
    "phienAm": "Nhất thứ kê đề dạ vị lan,\nQuần tinh ủng nguyệt thướng thu san.\nChinh nhân dĩ tại chinh đồ thượng,\nNghênh diện thu phong trận trận hàn.\nĐông phương bạch sắc dĩ thành hồng,\nU ám tàn dư nhất tảo không.\nNoãn khí bao la toàn vũ trụ,\nHành nhân thi hứng hốt gia nồng!",
    "verses": "Gà gáy một lần đêm chửa tan,\nChòm sao nâng nguyệt vượt lên ngàn;\nNgười đi cất bước trên đường thẳm,\nRát mặt, đêm thu, trận gió hàn.\n\nPhương đông màu trắng chuyển sang hồng,\nBóng tối đêm tàn, quét sạch không;\nHơi ấm bao la trùm vũ trụ,\nNgười đi, thi hứng bỗng thêm nồng!\n(Bản dịch Nam Trân)",
    "hoanCanh": "Bị giải đi từ lúc gà gáy canh một giữa gió thu buốt giá cho đến khi mặt trời hồng bừng mọc ở phương Đông.",
    "giaTri": "Hình tượng vận động từ bóng tối sang bình minh rực hồng biểu trưng cho niềm tin tất thắng của cách mạng giải phóng dân tộc.",
    "nguon": "Nhật ký trong tù; SGK Ngữ văn."
  },
  {
    "id": "tc-090",
    "title": "Văn Thung Mễ Thanh (Nghe Tiếng Giã Gạo)",
    "hanTitle": "聞舂米聲",
    "author": "Chủ tịch Hồ Chí Minh (1890–1969)",
    "year": "1942–1943",
    "eraKey": "cach-mang-bac-ho",
    "eraLabel": "Thơ Cách Mạng & Nhật Ký Trong Tù (1930–1945)",
    "genre": "Thất ngôn tứ tuyệt chữ Hán · Triết lý rèn luyện",
    "image": "images/ho-chi-minh.jpg",
    "imageCaption": "Chân lý 'Gian nan rèn luyện mới thành công' đúc kết từ tiếng cối giã gạo.",
    "chuHan": "米被舂時很痛苦，\n既舂之後白如綿。\n人生在世也這樣，\n困難是你玉成天。",
    "phienAm": "Mễ bị thung thì ngận thống khổ,\nKý thung chi hậu bạch như miên.\nNhân sinh tại thế dã giá dạng,\nKhốn nan thị nhĩ ngọc thành thiên!",
    "verses": "Gạo đem vào giã bao đau đớn,\nGạo giã xong rồi, trắng tựa bông.\nSống ở trên đời người cũng vậy,\nGian nan rèn luyện mới thành công!\n(Bản dịch Văn Trực – Văn Phụng)",
    "hoanCanh": "Trong ngục lắng nghe tiếng chày giã gạo ngoài thôn xóm, Bác rút ra bài học tu dưỡng bản lĩnh con người.",
    "giaTri": "Một trong những bài thơ triết lý giáo dục nổi tiếng nhất của Chủ tịch Hồ Chí Minh, cổ vũ ý chí tự rèn luyện qua thử thách.",
    "nguon": "Hồ Chí Minh – Nhật ký trong tù (Ngục trung nhật ký, 1942–1943); SGK Ngữ văn."
  },
  {
    "id": "tc-091",
    "title": "Tân Xuất Ngục Học Đăng Sơn (Mới Ra Tù, Tập Leo Núi)",
    "hanTitle": "新出獄學登山",
    "author": "Chủ tịch Hồ Chí Minh (1890–1969)",
    "year": "Tháng 9/1943",
    "eraKey": "cach-mang-bac-ho",
    "eraLabel": "Thơ Cách Mạng & Nhật Ký Trong Tù (1930–1945)",
    "genre": "Thất ngôn tứ tuyệt chữ Hán · Khát vọng trở về Tổ quốc",
    "image": "images/thi-ca/50-c-c-b.jpg",
    "imageCaption": "Tháng 9/1943, vừa thoát lao tù, Bác Hồ kiên trì tập leo núi mỗi ngày để sớm vượt biên giới trở về Cao Bằng lãnh đạo Tổng khởi nghĩa.",
    "chuHan": "雲擁重山山擁雲，\n江心如鏡淨無塵。\n徘徊獨步西峰嶺，\n遙望南天憶故人。",
    "phienAm": "Vân ủng trùng sơn, sơn ủng vân,\nGiang tâm như kính, tịnh vô trần.\nBồi hồi độc bộ Tây Phong lĩnh,\nDao vọng Nam thiên ức cố nhân!",
    "verses": "Mây ôm núi, núi ôm mây,\nLòng sông sạch chẳng mảy may bụi hồng;\nBùi ngùi dạo đỉnh Tây Phong,\nTrông về cố quốc chạnh lòng nhớ ai!\n(Bản dịch T. Lan — Hồ Chí Minh)",
    "hoanCanh": "Sau 13 tháng giam cầm làm đôi chân tê yếu, mắt mờ, vừa ra khỏi tù ở Liễu Châu (9/1943), Bác lập tức tập leo núi Tây Phong rèn sức khỏe nhìn về trời Nam nhớ đồng bào, đồng chí.",
    "giaTri": "Ý chí nghị lực phi thường và tình yêu Tổ quốc nồng cháy: 'Dao vọng Nam thiên ức cố nhân' (Trông về trời Nam nhớ bạn xưa – đồng bào).",
    "nguon": "Hồ Chí Minh toàn tập, Tập 3."
  },
  {
    "id": "tc-092",
    "title": "Bất Miên (Không Ngủ Được)",
    "hanTitle": "不眠",
    "author": "Chủ tịch Hồ Chí Minh (1890–1969)",
    "year": "1942",
    "eraKey": "cach-mang-bac-ho",
    "eraLabel": "Thơ Cách Mạng & Nhật Ký Trong Tù (1930–1945)",
    "genre": "Thất ngôn tứ tuyệt chữ Hán · Nỗi lo nước",
    "image": "images/ho-chi-minh.jpg",
    "imageCaption": "Hình ảnh ngôi sao vàng năm cánh xuất hiện trong giấc mơ canh cánh vì nước của Bác Hồ năm 1942.",
    "chuHan": "一更二更又三更，\n輾轉徘徊睡不成。\n四五更時才合眼，\n夢魂環繞五尖星。",
    "phienAm": "Nhất canh... nhị canh... hựu tam canh,\nTriển chuyển bồi hồi thụy bất thành.\nTứ, ngũ canh thì tài hợp nhãn,\nMộng hồn hoàn nhiễu ngũ tiêm tinh!",
    "verses": "Một canh... hai canh... lại ba canh,\nTrằn trọc băn khoăn, giấc chẳng thành;\nCanh bốn, canh năm vừa chợp mắt,\nSao vàng năm cánh mộng hồn quanh!\n(Bản dịch Nam Trân)",
    "hoanCanh": "Đêm dài nơi ngục lạnh Quảng Tây, Bác trằn trọc lo cho phong trào Việt Minh trong nước; chợp mắt lại mơ thấy lá cờ đỏ sao vàng năm cánh.",
    "giaTri": "Xúc động sâu xa trước tấm lòng lãnh tụ thức trọn năm canh vì độc lập của Tổ quốc.",
    "nguon": "Hồ Chí Minh – Nhật ký trong tù (Ngục trung nhật ký, 1942–1943); Hồ Chí Minh toàn tập, Tập 3."
  },
  {
    "id": "tc-093",
    "title": "Tình Thiên (Trời Hửng)",
    "hanTitle": "晴天",
    "author": "Chủ tịch Hồ Chí Minh (1890–1969)",
    "year": "1942–1943",
    "eraKey": "cach-mang-bac-ho",
    "eraLabel": "Thơ Cách Mạng & Nhật Ký Trong Tù (1930–1945)",
    "genre": "Thất ngôn bát cú Đường luật chữ Hán · Quy luật tất thắng",
    "image": "images/thi-ca/16-l-ng-ch-t-ch-h-ch-minh-h-n-i.jpg",
    "imageCaption": "Quy luật 'Hết mưa là nắng hửng lên thôi' trong tư tưởng lạc quan cách mạng Hồ Chí Minh.",
    "chuHan": "事物循環原有定，\n雨天之後必晴天。\n片時宇宙解淋服，\n萬里山河晒錦氈。\n日暖風清花帶笑，\n樹高枝潤鳥爭言。\n人和萬物都興奮，\n苦盡甘來理自然。",
    "phienAm": "Sự vật tuần hoàn nguyên hữu định,\nVũ thiên chi hậu tất tình thiên.\nPhiến thì vũ trụ giải lâm phục,\nVạn lý sơn hà sái cẩm chiên.\nNhật noãn phong thanh hoa đới tiếu,\nThụ cao chi nhuận điểu tranh ngôn.\nNhân hòa vạn vật đô hưng phấn,\nKhổ tận cam lai, lý tự nhiên.",
    "verses": "Sự vật vần xoay đà định sẵn,\nHết mưa là nắng hửng lên thôi;\nĐất trời một thoáng thu màn ướt,\nSông núi muôn trùng trải gấm phơi;\nTrời ấm, hoa cười chào gió nhẹ,\nCây cao, chim hót rộn cành tươi;\nNgười cùng vạn vật đều phơi phới,\nHết khổ là vui vốn lẽ đời!\n(Bản dịch Nam Trân)",
    "hoanCanh": "Viết trong tập Ngục trung nhật ký (1942–1943) khi mưa dầm tan hết, nắng ấm bừng lên trên đất trời.",
    "giaTri": "Niềm lạc quan biện chứng: đêm đen nô lệ nhất định qua đi, ngày hội độc lập tự do ắt phải tới.",
    "nguon": "Hồ Chí Minh – Nhật ký trong tù (Ngục trung nhật ký, 1942–1943); Hồ Chí Minh toàn tập, Tập 3."
  },
  {
    "id": "tc-094",
    "title": "Khán 'Thiên Gia Thi' Hữu Cảm (Đọc Thiên Gia Thi Có Cảm Xúc)",
    "hanTitle": "看千家詩有感",
    "author": "Chủ tịch Hồ Chí Minh (1890–1969)",
    "year": "1943",
    "eraKey": "cach-mang-bac-ho",
    "eraLabel": "Thơ Cách Mạng & Nhật Ký Trong Tù (1930–1945)",
    "genre": "Thất ngôn tứ tuyệt chữ Hán · Tuyên ngôn thi pháp",
    "image": "images/tu-sach/hinh-7-ho-chi-minh-nhat-ky-trong-tu.jpg",
    "imageCaption": "Tuyên ngôn nghệ thuật cách mạng: 'Nay ở trong thơ nên có thép / Nhà thơ cũng phải biết xung phong!'.",
    "chuHan": "古詩偏愛天然美，\n山水煙花雪月風。\n現代詩中應有鐵，\n詩家也要會衝鋒！",
    "phienAm": "Cổ thi thiên ái thiên nhiên mỹ,\nSơn thủy yên hoa tuyết nguyệt phong,\nHiện đại thi trung ưng hữu thiết,\nThi gia dã yếu hội xung phong!",
    "verses": "Thơ xưa thường chuộng thiên nhiên đẹp,\nMây, gió, trăng, hoa, tuyết, núi, sông.\nNay ở trong thơ nên có thép,\nNhà thơ cũng phải biết xung phong!\n(Bản dịch Nam Trân)",
    "hoanCanh": "Bài áp chót khép lại Nhật ký trong tù (9/1943), tổng kết quan điểm thi ca hiện đại của Hồ Chí Minh.",
    "giaTri": "Tuyên ngôn thi pháp nền tảng của toàn bộ nền văn học cách mạng và kháng chiến Việt Nam thế kỷ XX: sự hòa quyện giữa vẻ đẹp cổ điển và 'chất thép' xung phong.",
    "nguon": "Nhật ký trong tù; SGK Ngữ văn."
  },
  {
    "id": "tc-095",
    "title": "Tâm Tư Trong Tù",
    "hanTitle": "",
    "author": "Tố Hữu (1920–2002)",
    "year": "Tháng 4/1939",
    "eraKey": "cach-mang-bac-ho",
    "eraLabel": "Thơ Cách Mạng & Nhật Ký Trong Tù (1930–1945)",
    "genre": "Thơ tự do – 8 chữ · Tình yêu cuộc sống",
    "image": "images/thi-ca/01-ho-l.jpg",
    "imageCaption": "Trái tim người chiến sĩ cách mạng trẻ lắng nghe mọi thanh âm đời sống ngoài song sắt nhà lao.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Cô đơn thay là cảnh thân tù!\nTai mở rộng và lòng sôi rạo rực,\nTôi lắng nghe tiếng đời lăn náo nức,\nỞ ngoài kia vui sướng biết bao nhiêu!",
    "hoanCanh": "Sáng tác những ngày đầu Tố Hữu bị giam tại nhà lao Thừa Phủ năm 1939.",
    "giaTri": "Khẳng định chủ nghĩa yêu nước gắn liền tình yêu tha thiết với từng tiếng chim, tiếng guốc, tiếng còi tàu của đời sống nhân dân.",
    "nguon": "Tố Hữu – Tập thơ Từ ấy (1946); SGK Ngữ văn."
  },
  {
    "id": "tc-096",
    "title": "Tuyên Ngôn Độc Lập — Áng Hùng Văn Khai Sinh Nước Việt Nam Dân Chủ Cộng Hòa",
    "hanTitle": "",
    "author": "Chủ tịch Hồ Chí Minh (1890–1969)",
    "year": "02/09/1945",
    "eraKey": "cach-mang-bac-ho",
    "eraLabel": "Thơ Cách Mạng & Nhật Ký Trong Tù (1930–1945)",
    "genre": "Chính luận lịch sử · Bản Tuyên ngôn Độc lập thứ ba",
    "image": "images/thi-ca/16-l-ng-ch-t-ch-h-ch-minh-h-n-i.jpg",
    "imageCaption": "Quảng trường Ba Đình lịch sử ngày 2/9/1945 — Chủ tịch Hồ Chí Minh đọc Bản Tuyên ngôn Độc lập khai sinh nước Việt Nam mới.",
    "chuHan": "",
    "phienAm": "",
    "verses": "«Hỡi đồng bào cả nước!\nTất cả mọi người đều sinh ra có quyền bình đẳng. Tạo hóa cho họ những quyền không ai có thể xâm phạm được; trong những quyền ấy, có quyền được sống, quyền tự do và quyền mưu cầu hạnh phúc...\nNước Việt Nam có quyền hưởng tự do và độc lập, và sự thật đã thành một nước tự do độc lập. Toàn thể dân tộc Việt Nam quyết đem tất cả tinh thần và lực lượng, tính mạng và của cải để giữ vững quyền tự do, độc lập ấy!»",
    "hoanCanh": "Chiều ngày 2/9/1945 tại Quảng trường Ba Đình (Hà Nội), trước hàng chục vạn đồng bào, Chủ tịch Hồ Chí Minh thay mặt Chính phủ lâm thời đọc Bản Tuyên ngôn Độc lập khai sinh nước Việt Nam Dân chủ Cộng hòa.",
    "giaTri": "Bản Tuyên ngôn Độc lập thứ ba của dân tộc (tiếp nối Nam quốc sơn hà 1077 và Bình Ngô đại cáo 1428), nâng quyền con người thành quyền tự quyết thiêng liêng của các dân tộc trên toàn thế giới.",
    "nguon": "Hồ Chí Minh toàn tập, Tập 4; SGK Lịch sử 12 & Ngữ văn 12 GDPT 2018."
  },
  {
    "id": "tc-097",
    "title": "Cảnh Khuya",
    "hanTitle": "",
    "author": "Chủ tịch Hồ Chí Minh (1890–1969)",
    "year": "1947",
    "eraKey": "khang-chien-phap",
    "eraLabel": "Kháng Chiến Chống Thực Dân Pháp (1945–1954)",
    "genre": "Thất ngôn tứ tuyệt Quốc ngữ · Chiến khu Việt Bắc",
    "image": "images/doc-mo-rong/thoi_ky_6_minh_hoa.jpg",
    "imageCaption": "Đêm trăng chiến khu Việt Bắc thu – đông năm 1947, Bác Hồ thức khuya lo việc quân, việc nước.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Tiếng suối trong như tiếng hát xa,\nTrăng lồng cổ thụ bóng lồng hoa.\nCảnh khuya như vẽ người chưa ngủ,\nChưa ngủ vì lo nỗi nước nhà!",
    "hoanCanh": "Sáng tác tại chiến khu Việt Bắc năm 1947 giữa Chiến dịch Việt Bắc thu – đông đập tan cuộc hành quân Léa của thực dân Pháp.",
    "giaTri": "Điệp ngữ vòng 'người chưa ngủ / Chưa ngủ vì lo nỗi nước nhà' kết nối hài hòa tâm hồn nghệ sĩ nhạy cảm với trách nhiệm lãnh tụ kháng chiến.",
    "nguon": "Hồ Chí Minh toàn tập, Tập 5; SGK Ngữ văn 7."
  },
  {
    "id": "tc-098",
    "title": "Nguyên Tiêu (Rằm Tháng Giêng)",
    "hanTitle": "元宵",
    "author": "Chủ tịch Hồ Chí Minh (1890–1969)",
    "year": "Rằm tháng Giêng Mậu Tý (1948)",
    "eraKey": "khang-chien-phap",
    "eraLabel": "Kháng Chiến Chống Thực Dân Pháp (1945–1954)",
    "genre": "Thất ngôn tứ tuyệt chữ Hán · Bút pháp Đường thi kháng chiến",
    "image": "images/thi-ca/05-ho-chi-minh-1946-portrait.jpg",
    "imageCaption": "Con thuyền bàn việc quân trên sông Đáy – sông Phó Đáy chở đầy ánh trăng xuân Mậu Tý 1948.",
    "chuHan": "今夜元宵月正圓，\n春江春水接春天。\n煙波深處談軍事，\n夜半歸來月滿船。",
    "phienAm": "Kim dạ nguyên tiêu nguyệt chính viên,\nXuân giang, xuân thủy tiếp xuân thiên.\nYên ba thâm xứ đàm quân sự,\nDạ bán quy lai nguyệt mãn thuyền!",
    "verses": "Rằm xuân lồng lộng trăng soi,\nSông xuân nước lẫn màu trời thêm xuân.\nGiữa dòng bàn bạc việc quân,\nKhuya về bát ngát trăng ngân đầy thuyền!\n(Bản dịch Xuân Thủy)",
    "hoanCanh": "Sáng tác đêm rằm tháng Giêng năm Mậu Tý (tháng 2/1948) sau cuộc họp bàn việc quân sự trên thuyền giữa khói sóng chiến khu Việt Bắc.",
    "giaTri": "Kiệt tác thi ca kháng chiến: ba chữ 'xuân' điệp liên hoàn cùng hình ảnh 'nguyệt mãn thuyền' (trăng ngân đầy thuyền) tỏa rạng niềm lạc quan chiến thắng.",
    "nguon": "Thơ Hồ Chí Minh; SGK Ngữ văn 7."
  },
  {
    "id": "tc-099",
    "title": "Báo Tiệp (Tin Thắng Trận)",
    "hanTitle": "報捷",
    "author": "Chủ tịch Hồ Chí Minh (1890–1969)",
    "year": "1948",
    "eraKey": "khang-chien-phap",
    "eraLabel": "Kháng Chiến Chống Thực Dân Pháp (1945–1954)",
    "genre": "Thất ngôn tứ tuyệt chữ Hán",
    "image": "images/vo-nguyen-giap.jpg",
    "imageCaption": "Tin chiến thắng từ khắp các mặt trận dội về lán nhỏ Việt Bắc năm 1948.",
    "chuHan": "月推窗問：詩成未？\n軍務仍忙未做詩。\n山樓鐘響驚秋夢，\n正是連區報捷時。",
    "phienAm": "Nguyệt thôi song vấn: 'Thi thành vị?'\nQuân vụ nhưng mang vị tố thi.\nSơn lâu chung hưởng kinh thu mộng,\nChính thị Liên khu báo tiệp thì!",
    "verses": "Trăng vào cửa sổ đòi thơ,\nViệc quân đang bận, xin chờ hôm sau.\nChuông lầu chợt tỉnh giấc thu,\nẤy tin thắng trận Liên khu báo về!\n(Bản dịch Huy Cận)",
    "hoanCanh": "Sáng tác tại chiến khu Việt Bắc năm 1948 khi nhận tin thắng trận từ các Liên khu gửi về Trung ương.",
    "giaTri": "Nhân hóa ánh trăng như người bạn tri âm gõ cửa đòi thơ, hòa quyện lãng mạn cách mạng với nhịp sống khẩn trương của cuộc kháng chiến toàn dân.",
    "nguon": "Hồ Chí Minh toàn tập, Tập 5 (NXB Chính trị Quốc gia)."
  },
  {
    "id": "tc-100",
    "title": "Đi Thuyền Trên Sông Đáy",
    "hanTitle": "",
    "author": "Chủ tịch Hồ Chí Minh (1890–1969)",
    "year": "Tháng 8/1949",
    "eraKey": "khang-chien-phap",
    "eraLabel": "Kháng Chiến Chống Thực Dân Pháp (1945–1954)",
    "genre": "Thơ Lục bát Quốc ngữ",
    "image": "images/thi-ca/35-matnuocsonghong-06112008333.jpg",
    "imageCaption": "Chuyến đi công tác bí mật bằng thuyền trên sông Đáy mùa thu năm 1949 của Bác Hồ.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Dòng sông lặng ngắt như tờ,\nSao đưa thuyền chạy, thuyền chờ trăng theo.\nBốn bề phong cảnh vắng teo,\nChỉ nghe cót két tiếng chèo thuyền nan.\nLòng riêng riêng những bàn hoàn,\nLo sao khôi phục giang san Tiên Rồng.\nThuyền về, trời đã rạng đông,\nBao la nhuốm một màu hồng đẹp tươi.",
    "hoanCanh": "Ngày 18/8/1949, trên đường đi công tác bằng thuyền nan từ Khấu Lấu xuôi dòng sông Phó Đáy (sông Đáy) về Sơn Dương (Tuyên Quang), Bác Hồ sáng tác bài thơ lục bát mượt mà sâu lắng.",
    "giaTri": "Từ nỗi trăn trở 'Lòng riêng riêng những bàn hoàn / Lo sao khôi phục giang san Tiên Rồng' đến bình minh rạng rỡ hai câu kết, bài thơ kết tinh tinh thần lạc quan cách mạng và nỗi lòng canh cánh vì độc lập thống nhất của Bác.",
    "nguon": "Hồ Chí Minh toàn tập, Tập 6."
  },
  {
    "id": "tc-101",
    "title": "Đồng Chí",
    "hanTitle": "",
    "author": "Chính Hữu (1926–2007)",
    "year": "Đầu xuân 1948",
    "eraKey": "khang-chien-phap",
    "eraLabel": "Kháng Chiến Chống Thực Dân Pháp (1945–1954)",
    "genre": "Thơ tự do · Biểu tượng anh Bộ đội Cụ Hồ",
    "image": "images/dien-bien-phu-1954-4k.jpg",
    "imageCaption": "Tình đồng chí keo sơn của những người lính nông dân mặc áo lính buổi đầu kháng chiến chống Pháp.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Quê hương anh nước mặn, đồng chua\nLàng tôi nghèo đất cày lên sỏi đá.\nAnh với tôi đôi người xa lạ\nTự phương trời chẳng hẹn quen nhau,\nSúng bên súng, đầu sát bên đầu,\nĐêm rét chung chăn thành đôi tri kỷ.\nĐồng chí!\n...\nĐêm nay rừng hoang sương muối\nĐứng cạnh bên nhau chờ giặc tới\nĐầu súng trăng treo!",
    "hoanCanh": "Sáng tác đầu năm 1948 sau Chiến dịch Việt Bắc thu – đông 1947 khi Chính Hữu công tác tại Đại đoàn Thủ Đô.",
    "giaTri": "Hình tượng 'Đầu súng trăng treo' trở thành biểu tượng thẩm mỹ bất hủ của thơ ca kháng chiến Việt Nam: súng và trăng, chiến sĩ và thi sĩ, chiến đấu vì hòa bình.",
    "nguon": "Tập thơ Đầu súng trăng treo (1966); SGK Ngữ văn 9."
  },
  {
    "id": "tc-102",
    "title": "Tây Tiến",
    "hanTitle": "",
    "author": "Quang Dũng (1921–1988)",
    "year": "Cuối năm 1948",
    "eraKey": "khang-chien-phap",
    "eraLabel": "Kháng Chiến Chống Thực Dân Pháp (1945–1954)",
    "genre": "Thơ 7 chữ · Hào hoa & Bi tráng",
    "image": "assets/images/di-tich/image6.jpg",
    "imageCaption": "Núi rừng Tây Bắc – Thượng Lào hùng vĩ và đoàn binh Tây Tiến hào hoa bất tử năm 1947–1948.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Sông Mã xa rồi Tây Tiến ơi!\nNhớ về rừng núi, nhớ chơi vơi.\nSài Khao sương lấp đoàn quân mỏi,\nMường Lát hoa về trong đêm hơi...\n\nTây Tiến đoàn binh không mọc tóc,\nQuân xanh màu lá dữ oai hùm.\nMắt trừng gửi mộng qua biên giới,\nĐêm mơ Hà Nội dáng kiều thơm.\nRải rác biên cương mồ viễn xứ,\nChiến trường đi chẳng tiếc đời xanh.\nÁo bào thay chiếu, anh về đất,\nSông Mã gầm lên khúc độc hành!",
    "hoanCanh": "Cuối năm 1948 tại Phù Lưu Chanh (Hà Đông), Đại đội trưởng Quang Dũng nhớ về Trung đoàn Tây Tiến (thành lập đầu năm 1947 gồm phần lớn thanh niên học sinh, sinh viên Hà Nội chiến đấu bảo vệ biên giới Việt – Lào).",
    "giaTri": "Đài tưởng niệm bằng thơ bi tráng và lãng mạn bậc nhất viết về thế hệ thanh niên 'Chiến trường đi chẳng tiếc đời xanh' buổi đầu kháng chiến chống Pháp.",
    "nguon": "Tập thơ Mây đầu ô; SGK Ngữ văn 12."
  },
  {
    "id": "tc-103",
    "title": "Đất Nước (Mùa Thu Nay Khác Rồi)",
    "hanTitle": "",
    "author": "Nguyễn Đình Thi (1924–2003)",
    "year": "1948–1955",
    "eraKey": "khang-chien-phap",
    "eraLabel": "Kháng Chiến Chống Thực Dân Pháp (1945–1954)",
    "genre": "Thơ tự do hiện đại · Sử thi Tổ quốc",
    "image": "images/thi-ca/34-flag-tower-hanoi.jpg",
    "imageCaption": "Hà Nội mùa thu giải phóng 10/10/1954 — Đất nước rũ bùn đứng dậy sáng lòa!",
    "chuHan": "",
    "phienAm": "",
    "verses": "Mùa thu nay khác rồi\nTôi đứng vui nghe giữa núi đồi\nGió thổi rừng tre phấp phới\nTrời thu thay áo mới\nTrong biếc nói cười thiết tha!\nTrời xanh đây là của chúng ta\nNúi rừng đây là của chúng ta...\n\nSúng nổ rung trời giận dữ\nNgười ra đi đầu không ngoảnh lại\nSau lưng thềm nắng lá rơi đầy...\nNước Việt Nam từ máu lửa\nRũ bùn đứng dậy sáng lòa!",
    "hoanCanh": "Được thai nghén từ những bài thơ Sáng mát trong như sáng năm xưa (1948), Đêm mít tinh (1949) ở Việt Bắc và hoàn chỉnh năm 1955 sau chiến thắng Điện Biên Phủ và tiếp quản Thủ đô.",
    "giaTri": "Hai câu kết 'Nước Việt Nam từ máu lửa / Rũ bùn đứng dậy sáng lòa!' mang tầm vóc sử thi khái quát cả chặng đường 9 năm kháng chiến vĩ đại của dân tộc.",
    "nguon": "Tuyển tập Nguyễn Đình Thi; SGK Ngữ văn 12."
  },
  {
    "id": "tc-104",
    "title": "Bên Kia Sông Đuống",
    "hanTitle": "",
    "author": "Hoàng Cầm (1922–2010)",
    "year": "Tháng 4/1948",
    "eraKey": "khang-chien-phap",
    "eraLabel": "Kháng Chiến Chống Thực Dân Pháp (1945–1954)",
    "genre": "Thơ tự do trữ tình · Văn hiến Kinh Bắc",
    "image": "images/thi-ca/07-duong-river-from-phu-dong-bridge.jpg",
    "imageCaption": "Dòng sông Đuống nghiêng nghiêng chảy qua miền quê văn hiến Kinh Bắc – tranh Đông Hồ.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Em ơi! Buồn làm chi\nAnh đưa em về sông Đuống\nNgày xưa cát trắng phẳng lì\nSông Đuống trôi đi\nMột dòng lấp lánh\nNằm nghiêng nghiêng trong kháng chiến trường kỳ...\nTranh Đông Hồ gà lợn nét tươi trong\nMàu dân tộc sáng bừng trên giấy điệp!",
    "hoanCanh": "Một đêm tháng 4/1948 tại chiến khu Việt Bắc, nghe tin quê hương Kinh Bắc bên kia sông Đuống bị giặc Pháp càn quét tàn phá, Hoàng Cầm thức trắng đêm viết nên kiệt tác này.",
    "giaTri": "Câu thơ 'Màu dân tộc sáng bừng trên giấy điệp' đã trở thành định nghĩa thi ca tuyệt đẹp cho bản sắc văn hóa dân gian Việt Nam.",
    "nguon": "Tuyển tập Hoàng Cầm; SGK Ngữ văn 12."
  },
  {
    "id": "tc-105",
    "title": "Đêm Nay Bác Không Ngủ",
    "hanTitle": "",
    "author": "Minh Huệ (1927–2003)",
    "year": "1951",
    "eraKey": "khang-chien-phap",
    "eraLabel": "Kháng Chiến Chống Thực Dân Pháp (1945–1954)",
    "genre": "Thơ Ngũ ngôn tự sự – trữ tình",
    "image": "images/ho-chi-minh.jpg",
    "imageCaption": "Bác Hồ trực tiếp ra mặt trận trong Chiến dịch Biên giới thu – đông năm 1950.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Anh đội viên thức dậy\nThấy trời khuya lắm rồi\nMà sao Bác vẫn ngồi\nĐêm nay Bác không ngủ...\n\n— Bác ơi! Bác chưa ngủ?\nBác có lạnh lắm không?\n— Chú cứ việc ngủ ngon\nNgày mai đi đánh giặc!\n...\nĐêm nay Bác ngồi đó\nĐêm nay Bác không ngủ\nVì một lẽ thường tình\nBác là Hồ Chí Minh!",
    "hoanCanh": "Sáng tác năm 1951 dựa trên câu chuyện có thật từ người chiến sĩ vệ quốc đoàn kể về đêm Bác Hồ đi dém chăn cho từng chiến sĩ và thương nhớ đoàn dân công ngủ rừng trong Chiến dịch Biên giới thu – đông 1950.",
    "giaTri": "Tình thương bao la của vị Cha già dân tộc với bộ đội và dân công tiền tuyến, mộc mạc mà lay động triệu trái tim Việt Nam.",
    "nguon": "Tuyển tập thơ Việt Nam 1945–1975; SGK Ngữ văn 6."
  },
  {
    "id": "tc-106",
    "title": "Việt Bắc — Khúc Hát Nghĩa Tình Kháng Chiến",
    "hanTitle": "",
    "author": "Tố Hữu (1920–2002)",
    "year": "Tháng 10/1954",
    "eraKey": "khang-chien-phap",
    "eraLabel": "Kháng Chiến Chống Thực Dân Pháp (1945–1954)",
    "genre": "Thơ Lục bát sử thi · Đỉnh cao thơ chống Pháp",
    "image": "images/dien-bien-phu-1954-4k.jpg",
    "imageCaption": "Tháng 10/1954, Trung ương Đảng và Chính phủ từ căn cứ địa Việt Bắc trở về Thủ đô Hà Nội sau Hiệp định Giơ-ne-vơ.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Mình về mình có nhớ ta\nMười lăm năm ấy thiết tha mặn nồng.\nMình về mình có nhớ không\nNhìn cây nhớ núi, nhìn sông nhớ nguồn?\n...\nNhững đường Việt Bắc của ta\nĐêm đêm rầm rập như là đất rung\nQuân đi điệp điệp trùng trùng\nÁnh sao đầu súng bạn cùng mũ nan.\nDân công đỏ đuốc từng đoàn\nBước chân nát đá, muôn tàn lửa bay.\nNghìn đêm thăm thẳm sương dày\nĐèn pha bật sáng như ngày mai lên!",
    "hoanCanh": "Tháng 10/1954, sau chiến thắng Điện Biên Phủ và Hiệp định Giơ-ne-vơ, các cơ quan Trung ương rời thủ đô gió ngàn Việt Bắc về Hà Nội; Tố Hữu viết bản anh hùng ca ân tình cách mạng.",
    "giaTri": "Đỉnh cao của thơ kháng chiến chống Pháp: kết hợp lối đối đáp 'mình – ta' ca dao lục bát với khí thế ra trận hào hùng của cả dân tộc.",
    "nguon": "Tập thơ Việt Bắc (1954); SGK Ngữ văn 12."
  },
  {
    "id": "tc-107",
    "title": "Hoan Hô Chiến Sĩ Điện Biên",
    "hanTitle": "",
    "author": "Tố Hữu (1920–2002)",
    "year": "Tháng 5/1954",
    "eraKey": "khang-chien-phap",
    "eraLabel": "Kháng Chiến Chống Thực Dân Pháp (1945–1954)",
    "genre": "Thơ tự do sử thi · Khải hoàn ca Điện Biên Phủ",
    "image": "images/dien-bien-phu-1954-4k.jpg",
    "imageCaption": "Lá cờ Quyết chiến Quyết thắng tung bay trên nóc hầm tướng Đờ Cát chiều ngày 7/5/1954 tại Điện Biên Phủ.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Tin về nửa đêm\nHỏa tốc hỏa tốc\nNgựa bay lên dốc\nĐuốc chạy sáng rừng\nChuông reo tin mừng\nLoa kêu từng cửa!\n...\nHoan hô chiến sĩ Điện Biên\nChiến sĩ anh hùng\nĐầu nung lửa sắt\nNăm mươi sáu ngày đêm, khoét núi, ngủ hầm, mưa dầm, cơm vắt\nMáu trộn bùn non\nGan không núng\nChí không mòn!\n...\nLừng lẫy Điện Biên, chấn động địa cầu!",
    "hoanCanh": "Viết ngay sau đêm 7/5/1954 khi tin toàn thắng Chiến dịch Điện Biên Phủ truyền về căn cứ Việt Bắc.",
    "giaTri": "Tám chữ 'Lừng lẫy Điện Biên, chấn động địa cầu' từ thi phẩm này đã đi vào lịch sử thế giới như định danh bất tử cho chiến thắng 7/5/1954.",
    "nguon": "Tập thơ Việt Bắc (1954); SGK Lịch sử 12."
  },
  {
    "id": "tc-108",
    "title": "Ta Đi Tới",
    "hanTitle": "",
    "author": "Tố Hữu (1920–2002)",
    "year": "Tháng 8/1954",
    "eraKey": "khang-chien-phap",
    "eraLabel": "Kháng Chiến Chống Thực Dân Pháp (1945–1954)",
    "genre": "Thơ tự do · Tổ quốc liền một dải",
    "image": "images/thi-ca/15-benhairiver1.jpg",
    "imageCaption": "Khát vọng thống nhất Bắc – Nam dọc dài Tổ quốc từ Mục Nam Quan đến Mũi Cà Mau năm 1954.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Ta đi giữa ban ngày\nTrên đường cái, ung dung ta bước!\nĐường ta rộng thênh thang tám thước\nĐường Bắc Sơn, Đình Cả, Thái Nguyên\nĐường qua Tây Bắc, đường lên Điện Biên...\nAi đi Nam Bộ\nTiền Giang, Hậu Giang\nAi vô thành phố\nHồ Chí Minh\nRực rỡ tên vàng!",
    "hoanCanh": "Sáng tác tháng 8/1954 ngay sau ngày hòa bình lập lại ở miền Bắc, hướng về miền Nam ruột thịt với niềm tin sắt đá vào ngày thống nhất.",
    "giaTri": "Từ năm 1954, nhà thơ đã gọi Sài Gòn là 'Thành phố Hồ Chí Minh rực rỡ tên vàng' — lời tiên tri lịch sử trở thành hiện thực 21 năm sau (30/4/1975).",
    "nguon": "Tố Hữu – Tập thơ Việt Bắc (1954); SGK Ngữ văn."
  },
  {
    "id": "tc-109",
    "title": "Đoàn Thuyền Đánh Cá",
    "hanTitle": "",
    "author": "Huy Cận (1919–2005)",
    "year": "Tháng 10/1958",
    "eraKey": "khang-chien-my-bien-dao",
    "eraLabel": "Kháng Chiến Chống Mỹ, Đổi Mới & Biển Đảo (1954–Nay)",
    "genre": "Thơ 7 chữ · Xây dựng CNXH ở miền Bắc",
    "image": "images/thi-ca/10-v-nh-h-long-nks.jpg",
    "imageCaption": "Biển Hồng Gai – Hạ Long (Quảng Ninh) năm 1958 trong nhịp lao động dựng xây miền Bắc hậu phương lớn.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Mặt trời xuống biển như hòn lửa,\nSóng đã cài then, đêm sập cửa.\nĐoàn thuyền đánh cá lại ra khơi,\nCâu hát căng buồm cùng gió khơi!\n...\nCâu hát căng buồm với gió khơi,\nĐoàn thuyền chạy đua cùng mặt trời.\nMặt trời đội biển nhô màu mới,\nMắt cá huy hoàng muôn dặm phơi!",
    "hoanCanh": "Sáng tác giữa năm 1958 trong chuyến đi thực tế dài ngày của Huy Cận tại vùng mỏ Hồng Gai (Quảng Ninh), giai đoạn miền Bắc khôi phục kinh tế và cải tạo XHCN (1954–1960).",
    "giaTri": "Khúc tráng ca lao động hào sảng mang tầm vóc vũ trụ, ca ngợi con người làm chủ biển khơi quê hương.",
    "nguon": "Tập thơ Trời mỗi ngày lại sáng (1958); SGK Ngữ văn 9."
  },
  {
    "id": "tc-110",
    "title": "Quê Hương (Thuở Còn Thơ Ngày Hai Buổi Đến Trường)",
    "hanTitle": "",
    "author": "Giang Nam (1929–2023)",
    "year": "1960",
    "eraKey": "khang-chien-my-bien-dao",
    "eraLabel": "Kháng Chiến Chống Mỹ, Đổi Mới & Biển Đảo (1954–Nay)",
    "genre": "Thơ tự do – 8 chữ · Phong trào Đồng khởi miền Nam",
    "image": "images/thi-ca/03-w-c-chi-a-o-c-chi-ng-y-trang.jpg",
    "imageCaption": "Tình yêu lứa đôi hòa quyện trong tình yêu quê hương cách mạng miền Nam thời kỳ Đồng khởi 1960.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Thuở còn thơ ngày hai buổi đến trường\nYêu quê hương qua từng trang sách nhỏ:\n«Ai bảo chăn trâu là khổ?»\nTôi mơ màng nghe chim hót trên cao...\n\nXưa yêu quê hương vì có chim có bướm\nCó những ngày trốn học bị đòn roi...\nNay yêu quê hương vì trong từng nắm đất\nCó một phần xương thịt của em tôi!",
    "hoanCanh": "Sáng tác năm 1960 tại căn cứ Khánh Hòa giữa cao trào Đồng khởi ở miền Nam Việt Nam.",
    "giaTri": "Sự chuyển hóa thiêng liêng của tình yêu quê hương: từ kỷ niệm tuổi thơ trong trẻo thành sự hy sinh máu thịt cho độc lập thống nhất.",
    "nguon": "Tuyển tập thơ chống Mỹ cứu nước."
  },
  {
    "id": "tc-111",
    "title": "Dáng Đứng Việt Nam",
    "hanTitle": "",
    "author": "Liệt sĩ – Anh hùng LLVT Lê Anh Xuân (Ca Lê Hiến, 1940–1968)",
    "year": "Tháng 3/1968",
    "eraKey": "khang-chien-my-bien-dao",
    "eraLabel": "Kháng Chiến Chống Mỹ, Đổi Mới & Biển Đảo (1954–Nay)",
    "genre": "Thơ tự do sử thi · Mậu Thân 1968",
    "image": "images/thi-ca/42-dinh-c-l-p-v-o-n-m-2024.jpg",
    "imageCaption": "Mặt trận Sài Gòn – Tân Sơn Nhất xuân Mậu Thân 1968 nơi nhà thơ – chiến sĩ Lê Anh Xuân chiến đấu và hy sinh.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Anh ngã xuống đường băng Tân Sơn Nhất\nNhưng Anh gượng đứng lên tì súng trên xác trực thăng\nVà Anh chết trong khi đang đứng bắn\nMáu Anh phun theo lửa đạn cầu vồng.\n...\nAnh tên gì hỡi Anh yêu quý\nAnh vẫn đứng lặng im như bức thành đồng...\nTừ dáng đứng của Anh giữa đường băng Tân Sơn Nhất\nTổ quốc bay lên bát ngát mùa xuân!",
    "hoanCanh": "Viết tháng 3/1968 giữa khói lửa cuộc Tổng tiến công và nổi dậy Xuân Mậu Thân tại mặt trận Sài Gòn – Gia Định; chỉ hai tháng sau (24/5/1968), nhà thơ Lê Anh Xuân anh dũng hy sinh ở ấp Phước Quảng (Long An).",
    "giaTri": "Tượng đài bất tử của người chiến sĩ Giải phóng quân vô danh đã hóa thân thành 'Dáng đứng Việt Nam' nâng Tổ quốc bay lên mùa xuân độc lập.",
    "nguon": "Thơ Lê Anh Xuân; SGK Ngữ văn."
  },
  {
    "id": "tc-112",
    "title": "Bài Thơ Về Tiểu Đội Xe Không Kính",
    "hanTitle": "",
    "author": "Phạm Tiến Duật (1941–2007)",
    "year": "1969",
    "eraKey": "khang-chien-my-bien-dao",
    "eraLabel": "Kháng Chiến Chống Mỹ, Đổi Mới & Biển Đảo (1954–Nay)",
    "genre": "Thơ tự do · Tuyến lửa Trường Sơn",
    "image": "images/thi-ca/41-hocmt.jpg",
    "imageCaption": "Đường Trường Sơn – Đường Hồ Chí Minh huyền thoại dưới mưa bom bão đạn chống Mỹ cứu nước.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Không có kính không phải vì xe không có kính\nBom giật, bom rung kính vỡ đi rồi\nUng dung buồng lái ta ngồi,\nNhìn đất, nhìn trời, nhìn thẳng!\n...\nKhông có kính, ừ thì ướt áo\nMưa tuôn, mưa xối như ngoài trời\nChưa cần thay, lái trăm cây số nữa\nMưa ngừng, gió lùa khô mau thôi.\n...\nKhông có kính, rồi xe không có đèn,\nKhông có mui xe, thùng xe có xước,\nXe vẫn chạy vì miền Nam phía trước:\nChỉ cần trong xe có một trái tim!",
    "hoanCanh": "Sáng tác năm 1969 trên tuyến đường vận tải chiến lược Trường Sơn (Đoàn 559), đoạt giải Nhất cuộc thi thơ báo Văn nghệ 1969–1970.",
    "giaTri": "Hình ảnh chiếc xe tải mất kính, mất đèn vẫn băng băng ra tiền tuyến bởi 'Chỉ cần trong xe có một trái tim!' là biểu tượng rực sáng của chủ nghĩa anh hùng cách mạng thế hệ trẻ chống Mỹ.",
    "nguon": "Tập thơ Vầng trăng quầng lửa (1970); SGK Ngữ văn 9."
  },
  {
    "id": "tc-113",
    "title": "Trường Sơn Đông, Trường Sơn Tây",
    "hanTitle": "",
    "author": "Phạm Tiến Duật (1941–2007)",
    "year": "1969",
    "eraKey": "khang-chien-my-bien-dao",
    "eraLabel": "Kháng Chiến Chống Mỹ, Đổi Mới & Biển Đảo (1954–Nay)",
    "genre": "Thơ tự do trữ tình · Tình yêu trên đỉnh Trường Sơn",
    "image": "images/thi-ca/41-hocmt.jpg",
    "imageCaption": "Đông Trường Sơn nắng đốt – Tây Trường Sơn mưa tuôn trên tuyến đường huyết mạch Bắc – Nam.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Cùng mắc võng trên rừng Trường Sơn\nHai đứa ở hai đầu xa thẳm\nĐường ra trận mùa này đẹp lắm\nTrường Sơn Đông nhớ Trường Sơn Tây.\n\nTrường Sơn Tây anh đi, thương em\nBên ấy mưa nhiều, con đường gánh gạo\nMuỗi bay rừng già cho dài tay áo\nRau hết rồi, em có lấy măng không?",
    "hoanCanh": "Ghi lại tình yêu trong sáng và sự sẻ chia gian khổ giữa người lính lái xe và cô thanh niên xung phong ở hai sườn Đông – Tây dãy Trường Sơn năm 1969.",
    "giaTri": "Đã được nhạc sĩ Hoàng Hiệp phổ nhạc thành ca khúc bất hủ đi cùng năm tháng của dân tộc.",
    "nguon": "Tập thơ Vầng trăng quầng lửa (1970)."
  },
  {
    "id": "tc-114",
    "title": "Khoảng Trời, Hố Bom",
    "hanTitle": "",
    "author": "Lâm Thị Mỹ Dạ (1949–2023)",
    "year": "Tháng 10/1972",
    "eraKey": "khang-chien-my-bien-dao",
    "eraLabel": "Kháng Chiến Chống Mỹ, Đổi Mới & Biển Đảo (1954–Nay)",
    "genre": "Thơ Ngũ ngôn · Nữ thanh niên xung phong Trường Sơn",
    "image": "images/thi-ca/06-th-nh-c-qu-ng-tr-4.jpg",
    "imageCaption": "Mùa hè đỏ lửa năm 1972 và sự hy sinh cao cả của những nữ thanh niên xung phong mở đường Trường Sơn.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Chuyện kể rằng: em, cô gái mở đường\nĐể cứu con đường đêm ấy khỏi bị thương\nCho đoàn xe kịp giờ ra trận\nEm đã lấy tình yêu Tổ quốc của mình thắp lên ngọn lửa\nĐánh lạc hướng thù, hứng lấy luồng bom!\n...\nĐêm đêm, tâm hồn em tỏa sáng\nNhững vì sao ngời chói, lung linh\nCó phải thịt da em mềm mại, trắng trong\nĐã hóa thành làn mây trắng?",
    "hoanCanh": "Sáng tác tháng 10/1972 trên tuyến đường Trường Sơn khói lửa, tưởng niệm những nữ thanh niên xung phong chạy pháo sáng dẫn bom địch ra xa để cứu đoàn xe ra tiền tuyến.",
    "giaTri": "Biến hố bom chiến tranh tàn khốc thành khoảng trời xanh gương nước soi bóng mây trắng và sao trời bất tử.",
    "nguon": "Tuyển tập thơ Việt Nam 1945–1975; SGK Ngữ văn 12."
  },
  {
    "id": "tc-115",
    "title": "Đất Nước (Trích Trường Ca Mặt Đường Khát Vọng)",
    "hanTitle": "",
    "author": "Nguyễn Khoa Điềm (sinh 1943)",
    "year": "1971",
    "eraKey": "khang-chien-my-bien-dao",
    "eraLabel": "Kháng Chiến Chống Mỹ, Đổi Mới & Biển Đảo (1954–Nay)",
    "genre": "Trường ca trữ tình – chính luận · Tư tưởng Đất Nước của Nhân dân",
    "image": "images/thi-ca/27-thienmupagoda.jpg",
    "imageCaption": "Chiến khu Trị – Thiên năm 1971 nơi Nguyễn Khoa Điềm hoàn thành trường ca Mặt đường khát vọng.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Khi ta lớn lên Đất Nước đã có rồi\nĐất Nước có trong những cái «ngày xửa ngày xưa...» mẹ thường hay kể\nĐất Nước bắt đầu với miếng trầu bây giờ bà ăn\nĐất Nước lớn lên khi dân mình biết trồng tre mà đánh giặc!\n...\nEm ơi em Đất Nước là máu xương của mình\nPhải biết gắn bó và san sẻ\nPhải biết hóa thân cho dáng hình xứ sở\nLàm nên Đất Nước muôn đời!",
    "hoanCanh": "Hoàn thành cuối năm 1971 tại chiến khu Trị – Thiên nhằm thức tỉnh tuổi trẻ các đô thị miền Nam xuống đường đấu tranh vì độc lập dân tộc.",
    "giaTri": "Đỉnh cao tư tưởng 'Đất Nước của Nhân dân, Đất Nước của ca dao thần thoại': chính nhân dân vô danh qua bốn ngàn năm đã làm ra và giữ gìn Đất Nước.",
    "nguon": "Trường ca Mặt đường khát vọng (1974); SGK Ngữ văn 12."
  },
  {
    "id": "tc-116",
    "title": "Lá Đỏ",
    "hanTitle": "",
    "author": "Nguyễn Đình Thi (1924–2003)",
    "year": "Tháng 12/1974",
    "eraKey": "khang-chien-my-bien-dao",
    "eraLabel": "Kháng Chiến Chống Mỹ, Đổi Mới & Biển Đảo (1954–Nay)",
    "genre": "Thơ tự do · Đêm trước Đại thắng Mùa Xuân 1975",
    "image": "images/thi-ca/41-hocmt.jpg",
    "imageCaption": "Đại quân trùng điệp tiến vào Nam trên đỉnh Trường Sơn cuối năm 1974 chuẩn bị Tổng tiến công mùa Xuân 1975.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Gặp em trên cao lộng gió\nRừng lạ ào ào lá đỏ.\nEm đứng bên đường như quê hương\nVai áo bạc quàng súng trường.\nĐoàn quân vẫn đi vội vã\nBụi Trường Sơn nhòa trời lửa.\nChào em, em gái tiền phương\nHẹn gặp nhé giữa Sài Gòn!",
    "hoanCanh": "Tháng 12/1974 tại Trường Sơn (Quảng Bình – Tây Nguyên), khi cả nước dồn sức cho trận quyết chiến chiến lược giải phóng hoàn toàn miền Nam.",
    "giaTri": "Lời hẹn 'Hẹn gặp nhé giữa Sài Gòn!' vang vọng niềm tin sắt đá chỉ bốn tháng trước Chiến dịch Hồ Chí Minh toàn thắng (30/4/1975).",
    "nguon": "Tuyển tập Nguyễn Đình Thi."
  },
  {
    "id": "tc-117",
    "title": "Toàn Thắng Về Ta (Việt Nam Máu Và Hoa)",
    "hanTitle": "",
    "author": "Tố Hữu (1920–2002)",
    "year": "01/05/1975",
    "eraKey": "khang-chien-my-bien-dao",
    "eraLabel": "Kháng Chiến Chống Mỹ, Đổi Mới & Biển Đảo (1954–Nay)",
    "genre": "Thơ tự do · Khải hoàn ca Đại thắng 30/4/1975",
    "image": "images/thi-ca/42-dinh-c-l-p-v-o-n-m-2024.jpg",
    "imageCaption": "Dinh Độc Lập trưa ngày 30/4/1975 — non sông Việt Nam thu về một mối.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Ôi buổi trưa nay, tuyệt trần nắng đẹp\nBác Hồ ơi! Toàn thắng về ta\nChúng con đến, xanh ngời ánh thép\nThành phố tên Người lộng lẫy cờ hoa!\n\nCho chúng con giữa vui này được khóc\nHôn mỗi đứa em, ôm mỗi mẹ già\nNhư lòng Bác, mỗi khi Bác đọc\nĐồng bào miền Nam, mắt kính bỗng nhòa.",
    "hoanCanh": "Viết ngày 1/5/1975 ngay sau thời khắc lịch sử 11 giờ 30 phút ngày 30/4/1975 lá cờ Mặt trận Dân tộc Giải phóng miền Nam Việt Nam tung bay trên nóc Dinh Độc Lập.",
    "giaTri": "Giọt nước mắt hạnh phúc vỡ òa của toàn dân tộc báo công dâng Bác Hồ kính yêu trong ngày Bắc – Nam sum họp một nhà.",
    "nguon": "Tập thơ Máu và Hoa (1977)."
  },
  {
    "id": "tc-118",
    "title": "Viếng Lăng Bác",
    "hanTitle": "",
    "author": "Viễn Phương (1928–2005)",
    "year": "Tháng 4/1976",
    "eraKey": "khang-chien-my-bien-dao",
    "eraLabel": "Kháng Chiến Chống Mỹ, Đổi Mới & Biển Đảo (1954–Nay)",
    "genre": "Thơ 8 chữ · Lòng thành kính của miền Nam với Bác Hồ",
    "image": "images/thi-ca/51-l-ng-b-c-nks.jpg",
    "imageCaption": "Lăng Chủ tịch Hồ Chí Minh bên hàng tre xanh Quảng trường Ba Đình (Hà Nội).",
    "chuHan": "",
    "phienAm": "",
    "verses": "Con ở miền Nam ra thăm lăng Bác,\nĐã thấy trong sương hàng tre bát ngát\nÔi! Hàng tre xanh xanh Việt Nam\nBão táp mưa sa đứng thẳng hàng!\n\nNgày ngày mặt trời đi qua trên lăng\nThấy một mặt trời trong lăng rất đỏ...",
    "hoanCanh": "Tháng 4/1976, sau ngày đất nước thống nhất, nhà thơ miền Nam Viễn Phương lần đầu tiên ra Hà Nội vào Lăng viếng Chủ tịch Hồ Chí Minh.",
    "giaTri": "Ẩn dụ tuyệt đẹp 'hàng tre xanh xanh Việt Nam' và 'mặt trời trong lăng rất đỏ', đã được nhạc sĩ Hoàng Hiệp phổ nhạc thành giai điệu thiêng liêng.",
    "nguon": "Tập thơ Như mây mùa xuân (1978); SGK Ngữ văn 9."
  },
  {
    "id": "tc-119",
    "title": "Ánh Trăng",
    "hanTitle": "",
    "author": "Nguyễn Duy (sinh 1948)",
    "year": "1978",
    "eraKey": "khang-chien-my-bien-dao",
    "eraLabel": "Kháng Chiến Chống Mỹ, Đổi Mới & Biển Đảo (1954–Nay)",
    "genre": "Thơ Ngũ ngôn · Đạo lý uống nước nhớ nguồn thời hậu chiến",
    "image": "images/thi-ca/38-ho-chi-minh-museum-saigon.jpg",
    "imageCaption": "Lời tự nhắc nhở ân tình thủy chung với quá khứ máu lửa giữa phố phường thời bình năm 1978.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Hồi nhỏ sống với đồng\nvới sông rồi với bể\nhồi chiến tranh ở rừng\nvầng trăng thành tri kỷ...\n\nNgửa mặt lên nhìn mặt\ncó cái gì rưng rưng\nnhư là đồng là bể\nnhư là sông là rừng\n\nTrăng cứ tròn vành vạnh\nkể chi người vô tình\nánh trăng im phăng phắc\nđủ cho ta giật mình!",
    "hoanCanh": "Viết năm 1978 tại TP. Hồ Chí Minh, ba năm sau ngày hòa bình thống nhất, nhắc nhở con người không được lãng quên đồng đội, nhân dân và quá khứ gian lao.",
    "giaTri": "Cái 'giật mình' thức tỉnh lương tri nhân văn sâu sắc trước thềm công cuộc Đổi mới đất nước.",
    "nguon": "Tập thơ Ánh trăng (1984); SGK Ngữ văn 9."
  },
  {
    "id": "tc-120",
    "title": "Mùa Xuân Nho Nhỏ",
    "hanTitle": "",
    "author": "Thanh Hải (1930–1980)",
    "year": "Tháng 11/1980",
    "eraKey": "khang-chien-my-bien-dao",
    "eraLabel": "Kháng Chiến Chống Mỹ, Đổi Mới & Biển Đảo (1954–Nay)",
    "genre": "Thơ Ngũ ngôn · Lẽ sống hiến dâng cho đất nước",
    "image": "images/thi-ca/23-s-ng-h-ng-hu.jpg",
    "imageCaption": "Dòng sông Hương xứ Huế và khúc tâm tình dâng hiến mùa xuân nho nhỏ cho Tổ quốc bốn ngàn năm.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Mọc giữa dòng sông xanh\nMột bông hoa tím biếc\nƠi con chim chiền chiện\nHót chi mà vang trời...\n\nĐất nước bốn ngàn năm\nVất vả và gian lao\nĐất nước như vì sao\nCứ đi lên phía trước!\n\nTa làm con chim hót\nTa làm một cành hoa\nTa nhập vào hòa ca\nMột nốt trầm xao xuyến...",
    "hoanCanh": "Viết tháng 11/1980 trên giường bệnh tại Huế không lâu trước khi nhà thơ Thanh Hải qua đời — món quà cuối cùng dâng tặng Tổ quốc.",
    "giaTri": "Khát vọng khiêm nhường mà cao đẹp: mỗi con người nguyện làm 'một mùa xuân nho nhỏ / Lặng lẽ dâng cho đời' để đất nước bốn ngàn năm vươn lên như vì sao.",
    "nguon": "Tuyển tập Thanh Hải; SGK Ngữ văn 9."
  },
  {
    "id": "tc-121",
    "title": "Tre Việt Nam",
    "hanTitle": "",
    "author": "Nguyễn Duy (sinh 1948)",
    "year": "1970–1973",
    "eraKey": "khang-chien-my-bien-dao",
    "eraLabel": "Kháng Chiến Chống Mỹ, Đổi Mới & Biển Đảo (1954–Nay)",
    "genre": "Thơ Lục bát · Phẩm chất con người Việt Nam",
    "image": "images/doc-mo-rong/period_p2_1.jpeg",
    "imageCaption": "Cây tre Việt Nam — biểu tượng bất khuất, đoàn kết và thủy chung của dân tộc từ gậy tre Phù Đổng đến hôm nay.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Tre xanh\nXanh tự bao giờ?\nChuyện ngày xưa... đã có bờ tre xanh!\nThân gầy guộc, lá mong manh,\nMà sao nên lũy nên thành tre ơi?\nỞ đâu tre cũng xanh tươi,\nCho dù đất sỏi đất vôi bạc màu!\n...\nMai sau,\nMai sau,\nMai sau,\nĐất xanh tre mãi xanh màu tre xanh!",
    "hoanCanh": "Sáng tác giai đoạn 1970–1973 trong cuộc kháng chiến chống Mỹ, ca ngợi phẩm cách kiên cường bất khuất của dân tộc Việt Nam qua hình tượng cây tre.",
    "giaTri": "Bản anh hùng ca lục bát về sức mạnh đoàn kết 'nên lũy nên thành', lưng thẳng không chịu khuất phục trước bất kỳ bão giông xâm lược nào.",
    "nguon": "Tập thơ Cát trắng (1973); SGK Tiếng Việt & Ngữ văn."
  },
  {
    "id": "tc-122",
    "title": "Tổ Quốc Nhìn Từ Biển",
    "hanTitle": "",
    "author": "Nguyễn Việt Chiến (sinh 1952)",
    "year": "2009",
    "eraKey": "khang-chien-my-bien-dao",
    "eraLabel": "Kháng Chiến Chống Mỹ, Đổi Mới & Biển Đảo (1954–Nay)",
    "genre": "Thơ 8 chữ hiện đại · Chủ quyền Hoàng Sa – Trường Sa",
    "image": "images/thi-ca/14-paracel-islands-vietnamese-names.jpg",
    "imageCaption": "Hai quần đảo Hoàng Sa và Trường Sa thiêng liêng giữa Biển Đông của Tổ quốc Việt Nam.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Nếu Tổ quốc đang bão giông từ biển\nCó một phần máu thịt ở Hoàng Sa\nNgàn năm trước con theo cha xuống biển\nMẹ lên rừng thương nhớ mãi Trường Sa!\n\nĐất Tổ quốc khi chập chờn bóng giặc\nCác con nằm thao thức phía Trường Sơn\nBiển Tổ quốc chưa một ngày yên ả\nBiển cần lao như áo mẹ bạc sờn!",
    "hoanCanh": "Sáng tác năm 2009, kết nối truyền thống Lạc Long Quân – Âu Cơ mở cõi, đội Hoàng Sa kiêm quản Bắc Hải các thế kỷ XVII–XIX với sứ mệnh bảo vệ chủ quyền biển đảo Việt Nam đương đại.",
    "giaTri": "Tiếng gọi thiêng liêng từ Biển Đông khẳng định Hoàng Sa – Trường Sa mãi mãi là máu thịt không thể tách rời của Tổ quốc Việt Nam.",
    "nguon": "Báo Thanh Niên & Tuyển tập thơ về Biển Đảo Việt Nam; Tài liệu bổ trợ Chủ đề Biển Đông Lịch sử 11."
  },
  {
    "id": "tc-123",
    "title": "Truy Tán Vạn Hạnh Thiền Sư",
    "hanTitle": "追贊萬行禪師",
    "author": "Vua Lý Nhân Tông (1066–1128)",
    "year": "Cuối thế kỷ XI – Đầu thế kỷ XII",
    "eraKey": "ngo-dinh-le-ly",
    "eraLabel": "Ngô – Đinh – Tiền Lê – Lý",
    "genre": "Ngũ ngôn tứ tuyệt · Lịch sử tư tưởng",
    "image": "images/thi-ca/29-one-pillar-pagoda-hanoi.jpg",
    "imageCaption": "Chùa Một Cột (Diên Hựu tự) — biểu tượng văn hóa Phật giáo và vương triều Lý thế kỷ XI–XII.",
    "chuHan": "萬行融三際，\n真符古讖詩。\n鄉關名古法，\n拄錫鎮王畿。",
    "phienAm": "Vạn Hạnh dung tam tế,\nChân phù cổ sấm thi.\nHương quan danh Cổ Pháp,\nTrụ tích trấn vương kỳ.",
    "verses": "Vạn Hạnh thông ba cõi,\nThật hợp lời sấm xưa.\nQuê hương tên Cổ Pháp,\nChống gậy trấn kinh vua.\n(Bản dịch Nguyễn Đức Vân & Đào Phương Bình)",
    "hoanCanh": "Vua Lý Nhân Tông sáng tác bài thơ truy tán công đức của Quốc sư Vạn Hạnh — bậc cao tăng làng Cổ Pháp (Từ Sơn, Bắc Ninh) có công lớn phò tá Lý Công Uẩn dựng nghiệp triều Lý.",
    "giaTri": "Khẳng định vai trò lịch sử đặc biệt của Thiền sư Vạn Hạnh như trụ cột tinh thần 'hộ quốc an dân', trấn giữ kinh kỳ Thăng Long buổi đầu độc lập tự chủ.",
    "nguon": "Thiền uyển tập anh; Thơ văn Lý – Trần, Tập I (NXB Khoa học Xã hội)."
  },
  {
    "id": "tc-124",
    "title": "Kệ Thị Tịch (Thân Như Tường Bích)",
    "hanTitle": "示寂偈",
    "author": "Thiền sư Viên Chiếu (999–1090)",
    "year": "1090",
    "eraKey": "ngo-dinh-le-ly",
    "eraLabel": "Ngô – Đinh – Tiền Lê – Lý",
    "genre": "Thất ngôn tứ tuyệt · Thiền thi",
    "image": "images/thi-ca/47-ch-a-tr-n-qu-c-h-n-i.jpg",
    "imageCaption": "Chùa Trấn Quốc bên Hồ Tây — trung tâm Phật giáo cổ kính của kinh thành Thăng Long thời Lý.",
    "chuHan": "身如牆壁已頹時，\n舉世匆匆孰不悲。\n若達心空無色相，\n色空隱顯任推移。",
    "phienAm": "Thân như tường bích dĩ đồi thì,\nCử thế thông thông thục bất bi.\nNhược đạt tâm không vô sắc tướng,\nSắc không ẩn hiển nhậm thôi di.",
    "verses": "Thân như tường vách đã lung lay,\nLật đật người đời những xót thay.\nNếu được 'lòng không' không tướng sắc,\n'Sắc' 'không' ẩn hiện mặc vần xoay.\n(Bản dịch Ngô Tất Tố)",
    "hoanCanh": "Thiền sư Viên Chiếu (tên thật Mai Trực, trụ trì chùa Cát Tường tại kinh đô Thăng Long) đọc bài kệ thị tịch dặn dò môn đệ trước khi viên tịch năm Canh Ngọ (1090).",
    "giaTri": "Tiếng nói triết lý Thiền học thời Lý sáng trong, tự tại trước quy luật sinh diệt, đặt nền tảng cho tư tưởng nhân văn Đại Việt.",
    "nguon": "Thiền uyển tập anh; Thơ văn Lý – Trần, Tập I (NXB Khoa học Xã hội)."
  },
  {
    "id": "tc-125",
    "title": "Chiếu Cầu Hiền (Cầu Hiền Chiếu)",
    "hanTitle": "求賢詔",
    "author": "Ngô Thì Nhậm (1746–1803) thừa lệnh Hoàng đế Quang Trung",
    "year": "Khoảng 1789",
    "eraKey": "tay-son-nom",
    "eraLabel": "Lê Trung Hưng – Tây Sơn & Thi Hào Cổ Điển",
    "genre": "Chiếu văn biền ngẫu · Chính luận Tây Sơn",
    "image": "images/quang-trung.jpg",
    "imageCaption": "Hoàng đế Quang Trung – Nguyễn Huệ cùng mưu sĩ Ngô Thì Nhậm chiêu hiền đãi sĩ dựng xây đất nước sau đại thắng Kỷ Dậu 1789.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Từng nghe nói rằng: Người hiền xuất hiện ở đời, thì như ngôi sao sáng trên trời cao. Sao sáng ắt chầu về ngôi Bắc Thần, người hiền ắt làm sứ giả cho thiên tử. Nếu như che mất ánh sáng, giấu đi vẻ đẹp, có tài mà không được đời dùng, thì đó không phải là ý trời sinh ra người hiền vậy.\n...\nNay trẫm đang gánh vác gánh nặng lớn, cúi nhìn trên, ngước trông xuống, buổi đầu thời đại, việc trị bình chưa nên, há chẳng là lúc những người có tài nghệ nên cùng nhau mưu lược, giúp đỡ cho trẫm hay sao?\n...\nTrẫm sẽ xét tài năng mà bổ dụng, mỗi người đều được cất nhắc đúng chỗ. Vậy bố cáo gần xa để mọi người đều biết.",
    "hoanCanh": "Khoảng năm 1788–1789 sau đại thắng dựng nền Tây Sơn ở Bắc Hà, Hoàng đế Quang Trung giao danh sĩ Ngô Thì Nhậm soạn Chiếu cầu hiền nhằm thuyết phục các sĩ phu ra cộng tác xây dựng đất nước.",
    "giaTri": "Áng văn chính luận mẫu mực thể hiện tầm nhìn trọng dụng nhân tài, thái độ cầu thị khiêm nhường và khát vọng chấn hưng quốc gia của triều Tây Sơn.",
    "nguon": "Ngô Thì Nhậm toàn tập; SGK Ngữ văn 11."
  },
  {
    "id": "tc-126",
    "title": "Cung Oán Ngâm Khúc — Nỗi Sầu Oán Của Người Cung Nữ (Trích Đoạn)",
    "hanTitle": "宮怨吟曲",
    "author": "Ôn Như Hầu Nguyễn Gia Thiều (1741–1798)",
    "year": "Thế kỷ XVIII (khoảng 1770–1780)",
    "eraKey": "tay-son-nom",
    "eraLabel": "Lê Trung Hưng – Tây Sơn & Thi Hào Cổ Điển",
    "genre": "Song thất lục bát chữ Nôm · Khúc ngâm cổ điển",
    "image": "assets/images/di-tich/image1.jpg",
    "imageCaption": "Hoàng thành Thăng Long — không gian cung cấm xưa nơi gửi gắm khát vọng hạnh phúc và tự do trong Cung oán ngâm khúc.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Ngày sáu khắc, tin mong nhạn vắng,\nĐêm năm canh tiếng lắng chuông rền.\nLạnh lùng thay giấc cô miên,\nMùi hương tịch mịch, bóng đèn thâm u.\n...\nTay nguyệt lão chẳng xe thì chớ,\nXe thế này có dở dang không?\nĐang tay muốn dứt tơ hồng,\nBực mình muốn đạp tiêu phòng mà ra!",
    "hoanCanh": "Sáng tác vào giai đoạn khủng hoảng cuối thời Lê – Trịnh thế kỷ XVIII, mượn lời người cung nữ tài sắc bị thất sủng trong chốn thâm cung để phản ánh bi kịch thân phận và khát vọng giải phóng cá nhân.",
    "giaTri": "Kiệt tác song thất lục bát chữ Nôm gồm 356 câu với ngôn ngữ điêu luyện, đầy bản lĩnh phản kháng ('muốn đạp tiêu phòng mà ra'), tiêu biểu cho trào lưu nhân đạo chủ nghĩa thế kỷ XVIII.",
    "nguon": "Nguyễn Gia Thiều – Cung oán ngâm khúc; SGK Ngữ văn 11."
  },
  {
    "id": "tc-127",
    "title": "Nhớ (Lũ Chúng Tôi, Bọn Người Tứ Xứ)",
    "hanTitle": "",
    "author": "Hồng Nguyên (1924–1951)",
    "year": "1948",
    "eraKey": "khang-chien-phap",
    "eraLabel": "Kháng Chiến Chống Thực Dân Pháp (1945–1954)",
    "genre": "Thơ tự do hiện đại · Hình tượng Vệ quốc quân",
    "image": "images/thi-ca/36-vo-nguyen-giap-2008.jpg",
    "imageCaption": "Hình ảnh người chiến sĩ Vệ quốc quân buổi đầu kháng chiến chống Pháp mộc mạc, lạc quan và kiên cường.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Lũ chúng tôi\nBọn người tứ xứ,\nGặp nhau hồi chưa biết chữ.\nQuen nhau từ buổi “một hai”\nSúng bắn chưa quen,\nQuân sự mươi bài,\nLòng vẫn cười vui kháng chiến,\nLột sắt đường tàu,\nRèn thêm đao kiếm.\nÁo vải chân không,\nĐi lùng giặc đánh...\n...\nChúng tôi đi nhớ nhất câu ni,\nDân chúng cầm tay lắc lắc:\n“Độc lập nhớ rẽ viền chơi ví chắc!”",
    "hoanCanh": "Sáng tác năm 1948 tại chiến khu Liên khu IV (Thanh – Nghệ – Tĩnh), khắc họa chân thực đời sống chiến đấu và tình quân dân thắm thiết của người lính nông dân buổi đầu kháng chiến chống Pháp.",
    "giaTri": "Bức chân dung tập thể sinh động, mộc mạc mà hào sảng của thế hệ Vệ quốc quân 'áo vải chân không' bước ra từ ruộng đồng đi bảo vệ nền độc lập non trẻ.",
    "nguon": "Tuyển tập thơ Việt Nam 1945–1975; Văn học kháng chiến Liên khu IV."
  },
  {
    "id": "tc-128",
    "title": "Lượm",
    "hanTitle": "",
    "author": "Tố Hữu (1920–2002)",
    "year": "1949",
    "eraKey": "khang-chien-phap",
    "eraLabel": "Kháng Chiến Chống Thực Dân Pháp (1945–1954)",
    "genre": "Thơ 4 chữ hiện đại · Thiếu nhi anh hùng kháng chiến",
    "image": "images/thi-ca/40-ngomon2.jpg",
    "imageCaption": "Kinh thành Huế — nơi diễn ra những ngày Huế đổ máu đầu toàn quốc kháng chiến gắn liền với hình ảnh chú bé liên lạc Lượm.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Ngày Huế đổ máu\nChú Hà Nội về\nTình cờ chú cháu\nGặp nhau Hàng Bè...\n\nChú bé loắt choắt\nCái xắc xinh xinh\nCái chân thoăn thoắt\nCái đầu nghênh nghênh\nCa-lô đội lệch\nMồm huýt sáo vang\nNhư con chim chích\nNhảy trên đường vàng...\n...\nBỗng loè chớp đỏ\nThôi rồi, Lượm ơi!\nChú đồng chí nhỏ\nMột dòng máu tươi!\nCháu nằm trên lúa\nTay nắm chặt bông\nLúa thơm mùi sữa\nHồn bay giữa đồng...\n\nLượm ơi, còn không?",
    "hoanCanh": "Sáng tác năm 1949 tại chiến khu Việt Bắc, dựa trên hình ảnh có thật về một thiếu niên liên lạc dũng cảm hy sinh trên cánh đồng quê Huế trong những năm đầu kháng chiến chống thực dân Pháp.",
    "giaTri": "Bằng thể thơ 4 chữ giàu nhạc điệu đồng dao, bài thơ bất tử hóa hình tượng người thiếu nhi anh hùng 'hồn bay giữa đồng' hòa cùng hồn thiêng sông núi.",
    "nguon": "Tố Hữu – Tập thơ Việt Bắc (1954); SGK Ngữ văn 6."
  },
  {
    "id": "tc-129",
    "title": "Bài Ca Vỡ Đất",
    "hanTitle": "",
    "author": "Hoàng Trung Thông (1925–1993)",
    "year": "1948",
    "eraKey": "khang-chien-phap",
    "eraLabel": "Kháng Chiến Chống Thực Dân Pháp (1945–1954)",
    "genre": "Thơ tự do hiện đại · Hậu phương tăng gia kháng chiến",
    "image": "images/doc-mo-rong/thoi_ky_6_ban_do.jpg",
    "imageCaption": "Hậu phương chiến khu kháng chiến chống Pháp đẩy mạnh phong trào vỡ đất tăng gia sản xuất bảo đảm lương thực cho tiền tuyến.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Chúng ta đoàn áo vải\nSống cuộc đời rừng núi bấy nay\nĐồng xanh ta thiếu đất cày\nNghe rừng lắm đất lên đây với rừng\nTháng ngày ta góp sức chung\nVun từng luống đất cuốc từng gốc cây.\n...\nBàn tay ta làm nên tất cả\nCó sức người sỏi đá cũng thành cơm.",
    "hoanCanh": "Sáng tác năm 1948 tại vùng căn cứ Nghệ An (in trong tập Quê hương chiến đấu, 1955) giữa phong trào 'vừa kháng chiến vừa kiến quốc', cổ vũ bộ đội và nông dân khai hoang vỡ đất.",
    "giaTri": "Hai câu thơ 'Bàn tay ta làm nên tất cả / Có sức người sỏi đá cũng thành cơm' trở thành châm ngôn bất hủ về sức mạnh lao động và ý chí tự lực cánh sinh của dân tộc.",
    "nguon": "Hoàng Trung Thông – Tập thơ Quê hương chiến đấu (1955); Tuyển tập thơ Việt Nam 1945–1975."
  },
  {
    "id": "tc-130",
    "title": "Bầm Ơi",
    "hanTitle": "",
    "author": "Tố Hữu (1920–2002)",
    "year": "1948",
    "eraKey": "khang-chien-phap",
    "eraLabel": "Kháng Chiến Chống Thực Dân Pháp (1945–1954)",
    "genre": "Thơ Lục bát hiện đại · Tình quân dân hậu phương",
    "image": "images/thi-ca/50-c-c-b.jpg",
    "imageCaption": "Núi rừng Việt Bắc mù sương gió rét — nơi người chiến sĩ Vệ quốc quân gửi trọn niềm nhớ thương về mẹ già hậu phương.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Ai về thăm mẹ quê ta\nChiều nay có đứa con xa nhớ thầm...\nBầm ơi có rét không bầm?\nHeo heo gió núi, lâm thâm mưa phùn.\nBầm ra ruộng cấy bầm run\nChân lội dưới bùn, tay cấy mạ non\nMạ non bầm cấy mấy đon\nRuột gan bầm lại thương con mấy lần.\n...\nBầm của con, mẹ Vệ quốc quân\nCon đi xa cũng như gần\nAnh em đồng chí quây quần là con.",
    "hoanCanh": "Sáng tác năm 1948 tại chiến khu Việt Bắc (ở nhờ nhà người mẹ nông dân Phú Thọ), thể hiện tấm lòng người chiến sĩ Vệ quốc quân ngoài tiền tuyến hướng về người mẹ tần tảo nơi hậu phương.",
    "giaTri": "Sự hòa quyện thiêng liêng giữa tình mẫu tử, tình quân dân và lòng yêu nước, tôn vinh những bà mẹ Việt Nam hậu phương kháng chiến.",
    "nguon": "Tố Hữu – Tập thơ Việt Bắc (1954); Tuyển tập thơ Việt Nam 1945–1975."
  },
  {
    "id": "tc-131",
    "title": "Tiếng Hát Con Tàu (Trích Đoạn)",
    "hanTitle": "",
    "author": "Chế Lan Viên (1920–1989)",
    "year": "1960",
    "eraKey": "khang-chien-my-bien-dao",
    "eraLabel": "Kháng Chiến Chống Mỹ, Đổi Mới & Biển Đảo (1954–Nay)",
    "genre": "Thơ tự do – 8 chữ hiện đại · Xây dựng miền Bắc & Tây Bắc",
    "image": "images/thi-ca/08-n-14061132515.jpg",
    "imageCaption": "Núi rừng miền Bắc và Tây Bắc trong công cuộc xây dựng chủ nghĩa xã hội và chi viện tiền tuyến miền Nam.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Con gặp lại nhân dân như nai về suối cũ,\nCỏ đón giêng hai, chim én gặp mùa,\nNhư đứa trẻ thơ đói lòng gặp sữa,\nChiếc nôi ngừng bỗng gặp cánh tay đưa.\n...\nNhớ bản sương giăng, nhớ đèo mây phủ,\nNơi nào qua, lòng lại chẳng yêu thương?\nKhi ta ở, chỉ là nơi đất ở,\nKhi ta đi, đất đã hóa tâm hồn!\n...\nTình yêu làm đất lạ hóa quê hương.",
    "hoanCanh": "Sáng tác năm 1960 (in trong tập Ánh sáng và phù sa), hưởng ứng cuộc vận động đồng bào miền xuôi lên xây dựng kinh tế – văn hóa miền núi Tây Bắc ở miền Bắc xã hội chủ nghĩa.",
    "giaTri": "Khúc hát triết lý sâu sắc về cội nguồn nhân dân và tình yêu Tổ quốc, nổi bật với cặp câu bất hủ 'Khi ta ở, chỉ là nơi đất ở / Khi ta đi, đất đã hóa tâm hồn!'.",
    "nguon": "Chế Lan Viên – Tập thơ Ánh sáng và phù sa (1960); SGK Ngữ văn 12."
  },
  {
    "id": "tc-132",
    "title": "Đợi Mưa Trên Đảo Sinh Tồn",
    "hanTitle": "",
    "author": "Trần Đăng Khoa (sinh 1958)",
    "year": "Mùa khô 1981",
    "eraKey": "khang-chien-my-bien-dao",
    "eraLabel": "Kháng Chiến Chống Mỹ, Đổi Mới & Biển Đảo (1954–Nay)",
    "genre": "Thơ tự do hiện đại · Chủ quyền Hoàng Sa – Trường Sa",
    "image": "images/thi-ca/14-paracel-islands-vietnamese-names.jpg",
    "imageCaption": "Quần đảo Hoàng Sa – Trường Sa thiêng liêng của Tổ quốc, nơi những người lính Hải quân ngày đêm bám đảo canh giữ biển trời.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Chúng tôi ngồi trên đảo Sinh Tồn\nBóng đen sẫm như gốc cây khô cháy\nMắt đăm đăm nhìn về nơi ấy\nNơi cơn mưa thăm thẳm xa khơi\nÁnh chớp xanh lấp loáng phía chân trời...\n...\nÔi đảo Sinh Tồn, hòn đảo thân yêu\nDẫu chẳng có mưa, chúng tôi vẫn sinh tồn trên mặt đảo\nĐảo vẫn sinh tồn trên đại dương gió bão\nChúng tôi như hòn đá ngàn năm trong đập trái tim người\nNhư đá vững bền, như đá tốt tươi...",
    "hoanCanh": "Sáng tác mùa khô năm 1981 ngay trên đảo Sinh Tồn (quần đảo Trường Sa) khi nhà thơ – chiến sĩ hải quân Trần Đăng Khoa trực tiếp cùng đồng đội canh giữ đảo xa giữa mùa khát.",
    "giaTri": "Bản hùng ca chân thực, hóm hỉnh mà bi tráng về sức sống kiên cường 'vẫn sinh tồn trên mặt đảo' của người lính Hải quân nhân dân Việt Nam bảo vệ chủ quyền Trường Sa.",
    "nguon": "Trần Đăng Khoa – Tập thơ Bên cửa sổ máy bay (1985); SGK Ngữ văn 12 (Chân trời sáng tạo)."
  },
  {
    "id": "tc-133",
    "title": "Hạt Gạo Làng Ta",
    "hanTitle": "",
    "author": "Trần Đăng Khoa (sinh 1958)",
    "year": "1969",
    "eraKey": "khang-chien-my-bien-dao",
    "eraLabel": "Kháng Chiến Chống Mỹ, Đổi Mới & Biển Đảo (1954–Nay)",
    "genre": "Thơ 4 chữ hiện đại · Hậu phương lớn miền Bắc",
    "image": "images/thi-ca/07-duong-river-from-phu-dong-bridge.jpg",
    "imageCaption": "Cánh đồng châu thổ sông Hồng hậu phương lớn miền Bắc chắt chiu từng hạt gạo nuôi quân đánh Mỹ năm 1969.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Hạt gạo làng ta\nCó vị phù sa\nCủa sông Kinh Thầy\nCó hương sen thơm\nTrong hồ nước đầy\nCó lời mẹ hát\nNgọt bùi đắng cay...\n...\nHạt gạo làng ta\nNhững năm bom Mỹ\nTrút trên mái nhà\nNhững năm cây súng\nTheo người đi xa\nNhững năm băng đạn\nVàng như lúa đồng\nBát cơm mùa gặt\nThơm hào giao thông...\n...\nHạt gạo làng ta\nGửi ra tiền tuyến\nGửi về phương xa\nEm vui em hát\nHạt vàng làng ta.",
    "hoanCanh": "Sáng tác năm 1969 tại làng Trực Trì (Nam Sách, Hải Dương), ghi lại công sức tảo tần của người mẹ và thiếu nhi hậu phương miền Bắc trong những năm bom Mỹ đánh phá ác liệt.",
    "giaTri": "Bài ca lao động và tình nghĩa hậu phương – tiền tuyến trong sáng, tôn vinh 'hạt vàng làng ta' nuôi lớn sức mạnh toàn dân tộc đánh thắng giặc Mỹ.",
    "nguon": "Trần Đăng Khoa – Tập thơ Góc sân và khoảng trời; SGK Tiếng Việt 5."
  },
  {
    "id": "tc-134",
    "title": "Sóng",
    "hanTitle": "",
    "author": "Xuân Quỳnh (1942–1988)",
    "year": "1967",
    "eraKey": "khang-chien-my-bien-dao",
    "eraLabel": "Kháng Chiến Chống Mỹ, Đổi Mới & Biển Đảo (1954–Nay)",
    "genre": "Thơ 5 chữ hiện đại · Tâm hồn phụ nữ thời chống Mỹ",
    "image": "images/thi-ca/10-v-nh-h-long-nks.jpg",
    "imageCaption": "Biển Diêm Điền (Thái Bình) cuối năm 1967 — nơi nữ thi sĩ Xuân Quỳnh gửi gắm khát vọng yêu thương và thủy chung giữa những năm tháng chiến tranh.",
    "chuHan": "",
    "phienAm": "",
    "verses": "Dữ dội và dịu êm\nỒn ào và lặng lẽ\nSông không hiểu nổi mình\nSóng tìm ra tận bể...\n\nCon sóng dưới lòng sâu\nCon sóng trên mặt nước\nÔi con sóng nhớ bờ\nNgày đêm không ngủ được\nLòng em nhớ đến anh\nCả trong mơ còn thức...\n\nLàm sao được tan ra\nThành trăm con sóng nhỏ\nGiữa biển lớn tình yêu\nĐể ngàn năm còn vỗ.",
    "hoanCanh": "Sáng tác ngày 29/12/1967 trong chuyến đi thực tế tại vùng biển Diêm Điền (Thái Bình) giữa lúc cuộc kháng chiến chống Mỹ diễn ra ác liệt.",
    "giaTri": "Kiệt tác thơ tình hiện đại Việt Nam: hòa quyện vẻ đẹp tâm hồn người phụ nữ vừa mạnh mẽ, thủy chung vừa khao khát hòa nhập tình yêu cá nhân vào 'biển lớn tình yêu' của cuộc đời và đất nước.",
    "nguon": "Xuân Quỳnh – Tập thơ Hoa dọc chiến hào (1968); SGK Ngữ văn 12."
  }
];

  window.DCLS_THI_CA_ERAS = ERAS;
  window.DCLS_THI_CA_LICH_SU = POEMS;

  var state = {
    era: 'all',
    genre: 'all',
    query: '',
    activePoemId: null,
    fontRem: 1.08,
    speaking: false
  };

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normVi(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'd')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function buildScrollFallbackSvg(poem) {
    var title = String((poem && poem.title) || 'Thi Ca Lịch Sử').slice(0, 34);
    var author = String((poem && poem.author) || 'Đại Việt').slice(0, 36);
    var year = String((poem && poem.year) || '');
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 380">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#3b120e"/><stop offset="55%" stop-color="#6b1d16"/><stop offset="100%" stop-color="#1f110b"/>' +
      '</linearGradient></defs>' +
      '<rect width="640" height="380" fill="url(#g)"/>' +
      '<rect x="18" y="18" width="604" height="344" rx="14" fill="none" stroke="#d4af37" stroke-width="2.5" stroke-opacity="0.75"/>' +
      '<circle cx="320" cy="145" r="78" fill="none" stroke="#d4af37" stroke-width="1.4" stroke-opacity="0.32"/>' +
      '<circle cx="320" cy="145" r="52" fill="#d4af37" fill-opacity="0.12" stroke="#ffd978" stroke-width="1.2" stroke-opacity="0.45"/>' +
      '<text x="320" y="156" text-anchor="middle" fill="#ffd978" font-family="Georgia,serif" font-size="34" font-weight="bold">詩</text>' +
      '<text x="320" y="246" text-anchor="middle" fill="#fff6e3" font-family="Georgia,serif" font-size="22" font-weight="bold">' + esc(title) + '</text>' +
      '<text x="320" y="280" text-anchor="middle" fill="#f0d7a7" font-family="Georgia,serif" font-size="15">' + esc(author) + '</text>' +
      '<text x="320" y="314" text-anchor="middle" fill="#ffd978" font-family="Georgia,serif" font-size="13">' + esc(year) + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  window.__dclsPoemImgFallback = function (imgEl, poemId) {
    if (!imgEl || imgEl.dataset.fallbackApplied === '1') return;
    imgEl.dataset.fallbackApplied = '1';
    var found = null;
    for (var i = 0; i < POEMS.length; i++) {
      if (POEMS[i].id === poemId) {
        found = POEMS[i];
        break;
      }
    }
    imgEl.src = buildScrollFallbackSvg(found);
  };

  function getFilteredPoems() {
    var q = normVi(state.query);
    return POEMS.filter(function (p) {
      if (state.era !== 'all' && p.eraKey !== state.era) return false;
      if (state.genre !== 'all') {
        var gNorm = normVi(p.genre);
        var isModernEra = p.eraKey === 'cach-mang-bac-ho' || p.eraKey === 'khang-chien-phap' || p.eraKey === 'khang-chien-my-bien-dao';
        if (state.genre === 'tu-tuyet' && gNorm.indexOf('tu tuyet') === -1) return false;
        if (state.genre === 'bat-cu' && gNorm.indexOf('bat cu') === -1 && gNorm.indexOf('co phong') === -1) return false;
        if (state.genre === 'luc-bat' && gNorm.indexOf('luc bat') === -1 && gNorm.indexOf('khuc ngam') === -1) return false;
        if (state.genre === 'hung-van' && gNorm.indexOf('hich') === -1 && gNorm.indexOf('cao') === -1 && gNorm.indexOf('chieu') === -1 && gNorm.indexOf('tuyen ngon') === -1 && gNorm.indexOf('phu') === -1 && gNorm.indexOf('van te') === -1 && gNorm.indexOf('hieu du') === -1) return false;
        if (state.genre === 'hien-dai') {
          var isClassicalTang = gNorm.indexOf('tu tuyet') !== -1 || gNorm.indexOf('bat cu') !== -1 || gNorm.indexOf('co phong') !== -1 || gNorm.indexOf('ke thien') !== -1;
          var hasModernMarker = gNorm.indexOf('tu do') !== -1 || gNorm.indexOf('7 chu') !== -1 || gNorm.indexOf('8 chu') !== -1 || gNorm.indexOf('5 chu') !== -1 || gNorm.indexOf('ngu ngon') !== -1 || gNorm.indexOf('truong ca') !== -1 || gNorm.indexOf('tho moi') !== -1 || gNorm.indexOf('hien dai') !== -1;
          if (!isModernEra || isClassicalTang || !hasModernMarker) return false;
        }
      }
      if (!q) return true;
      var hay = normVi(p.title + ' ' + (p.hanTitle || '') + ' ' + p.author + ' ' + p.year + ' ' + p.eraLabel + ' ' + p.genre + ' ' + p.verses + ' ' + (p.phienAm || '') + ' ' + p.hoanCanh);
      return hay.indexOf(q) !== -1;
    });
  }

  function stopPoemSpeech() {
    state.speaking = false;
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch (_) {}
    var btn = document.getElementById('dcls-thica-speak-btn');
    if (btn) btn.innerHTML = '🎙️ Ngâm / Đọc Diễn Cảm AI';
  }

  function ensureModal() {
    var existing = document.getElementById('dcls-thica-modal');
    if (existing) return existing;

    var overlay = document.createElement('div');
    overlay.id = 'dcls-thica-modal';
    overlay.className = 'dcls-thica-modal-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Thi Viện Lịch Sử & Hùng Văn Đại Việt — ' + POEMS.length + ' Bài Thơ Có Ảnh Tư Liệu');

    overlay.innerHTML =
      '<div class="dcls-thica-modal-shell">' +
        '<header class="dcls-thica-header">' +
          '<div class="dcls-thica-header-brand">' +
            '<div class="dcls-thica-header-seal" aria-hidden="true">✍️</div>' +
            '<div>' +
              '<h2 class="dcls-thica-header-title">Thi Viện Lịch Sử &amp; Hùng Văn Đại Việt (' + POEMS.length + ' Thi Phẩm Có Ảnh)</h2>' +
              '<p class="dcls-thica-header-sub">Từ Quốc Tộ (980), Nam Quốc Sơn Hà (1077), Hào Khí Đông A, Bình Ngô, Thơ Nôm đến Nhật Ký Trong Tù, Điện Biên, Trường Sơn &amp; Biển Đảo</p>' +
            '</div>' +
          '</div>' +
          '<div class="dcls-thica-header-actions">' +
            '<button type="button" class="dcls-thica-hdr-btn" id="dcls-thica-random-btn">🎲 Đọc Ngẫu Nhiên 1 Bài</button>' +
            '<button type="button" class="dcls-thica-hdr-btn dcls-thica-hdr-btn--close" id="dcls-thica-close-btn">✕ Đóng Thi Viện</button>' +
          '</div>' +
        '</header>' +
        '<div class="dcls-thica-toolbar" id="dcls-thica-toolbar">' +
          '<div class="dcls-thica-search-row">' +
            '<div class="dcls-thica-search-box">' +
              '<input type="search" id="dcls-thica-search" class="dcls-thica-search-input" placeholder="🔍 Tìm tên bài thơ, câu thơ, tác giả (Lý Thường Kiệt, Nguyễn Trãi, Hồ Chí Minh, Tố Hữu, Quang Dũng...)"/>' +
              '<button type="button" class="dcls-thica-search-clear" id="dcls-thica-clear" aria-label="Xóa tìm kiếm">×</button>' +
            '</div>' +
            '<select id="dcls-thica-genre" class="dcls-thica-genre-select" aria-label="Lọc theo thể loại thơ văn">' +
              '<option value="all">📚 Tất cả thể loại</option>' +
              '<option value="hung-van">📜 Tuyên ngôn · Hịch · Cáo · Chiếu · Phú</option>' +
              '<option value="tu-tuyet">🀄 Tứ tuyệt (Ngũ ngôn &amp; Thất ngôn)</option>' +
              '<option value="bat-cu">🏛️ Bát cú Đường luật (Hán &amp; Nôm)</option>' +
              '<option value="luc-bat">🌾 Lục bát &amp; Song thất lục bát</option>' +
              '<option value="hien-dai">🔥 Thơ Mới, Tự do &amp; Trường ca kháng chiến</option>' +
            '</select>' +
            '<span class="dcls-thica-count-label" id="dcls-thica-count">Hiển thị ' + POEMS.length + ' / ' + POEMS.length + ' thi phẩm</span>' +
          '</div>' +
          '<div class="dcls-thica-era-strip" id="dcls-thica-era-strip" role="tablist" aria-label="Lọc theo thời đại lịch sử">' +
            ERAS.map(function (e) {
              return '<button type="button" class="dcls-thica-era-chip' + (e.key === 'all' ? ' active' : '') + '" data-era-key="' + esc(e.key) + '">' + esc(e.label) + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="dcls-thica-body" id="dcls-thica-body"></div>' +
      '</div>';

    document.body.appendChild(overlay);

    overlay.addEventListener('click', function (ev) {
      if (ev.target === overlay) closeModal();
    });

    document.getElementById('dcls-thica-close-btn').addEventListener('click', closeModal);

    document.getElementById('dcls-thica-random-btn').addEventListener('click', function () {
      var pool = getFilteredPoems();
      if (!pool.length) pool = POEMS;
      var pick = pool[Math.floor(Math.random() * pool.length)];
      if (pick) openPoemDetail(pick.id);
    });

    var searchEl = document.getElementById('dcls-thica-search');
    var clearBtn = document.getElementById('dcls-thica-clear');
    searchEl.addEventListener('input', function () {
      state.query = this.value || '';
      state.activePoemId = null;
      clearBtn.style.display = state.query ? 'inline-flex' : 'none';
      renderModalBody();
    });
    clearBtn.addEventListener('click', function () {
      searchEl.value = '';
      state.query = '';
      clearBtn.style.display = 'none';
      state.activePoemId = null;
      renderModalBody();
      searchEl.focus();
    });

    document.getElementById('dcls-thica-genre').addEventListener('change', function () {
      state.genre = this.value || 'all';
      state.activePoemId = null;
      renderModalBody();
    });

    document.getElementById('dcls-thica-era-strip').addEventListener('click', function (ev) {
      var chip = ev.target.closest('[data-era-key]');
      if (!chip) return;
      state.era = chip.getAttribute('data-era-key') || 'all';
      state.activePoemId = null;
      syncEraChips();
      renderModalBody();
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && overlay.classList.contains('is-open')) {
        if (state.activePoemId) {
          stopPoemSpeech();
          state.activePoemId = null;
          renderModalBody();
        } else {
          closeModal();
        }
      }
    });

    return overlay;
  }

  function syncEraChips() {
    var strip = document.getElementById('dcls-thica-era-strip');
    if (!strip) return;
    strip.querySelectorAll('[data-era-key]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-era-key') === state.era);
    });
  }

  function renderModalBody() {
    var body = document.getElementById('dcls-thica-body');
    var toolbar = document.getElementById('dcls-thica-toolbar');
    var countEl = document.getElementById('dcls-thica-count');
    if (!body) return;

    var list = getFilteredPoems();
    if (countEl) {
      countEl.textContent = 'Hiển thị ' + list.length + ' / ' + POEMS.length + ' thi phẩm';
    }

    if (state.activePoemId) {
      if (toolbar) toolbar.style.display = 'none';
      var idx = -1;
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === state.activePoemId) { idx = i; break; }
      }
      var poem = idx >= 0 ? list[idx] : POEMS.find(function (x) { return x.id === state.activePoemId; });
      if (!poem) {
        state.activePoemId = null;
        if (toolbar) toolbar.style.display = 'flex';
      } else {
        var prevPoem = list.length > 1 && idx >= 0 ? list[(idx - 1 + list.length) % list.length] : null;
        var nextPoem = list.length > 1 && idx >= 0 ? list[(idx + 1) % list.length] : null;
        body.innerHTML = renderReaderHtml(poem, prevPoem, nextPoem);
        body.scrollTop = 0;
        bindReaderEvents(poem, prevPoem, nextPoem);
        return;
      }
    }

    if (toolbar) toolbar.style.display = 'flex';
    if (!list.length) {
      body.innerHTML =
        '<div style="text-align:center;padding:48px 20px;color:#5c3a21;">' +
          '<p style="font-size:16px;font-weight:700;margin-bottom:10px;">🔍 Không tìm thấy bài thơ nào khớp với bộ lọc hiện tại.</p>' +
          '<button type="button" class="dcls-thica-btn dcls-thica-btn--primary" id="dcls-thica-reset-filter">Đặt lại bộ lọc để xem trọn bộ ' + POEMS.length + ' bài thơ</button>' +
        '</div>';
      var resetBtn = document.getElementById('dcls-thica-reset-filter');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          state.era = 'all';
          state.genre = 'all';
          state.query = '';
          var s = document.getElementById('dcls-thica-search');
          var g = document.getElementById('dcls-thica-genre');
          if (s) s.value = '';
          if (g) g.value = 'all';
          syncEraChips();
          renderModalBody();
        });
      }
      return;
    }

    body.innerHTML =
      '<div class="dcls-thica-grid">' +
        list.map(function (p, i) {
          var num = String(i + 1).padStart(3, '0');
          return (
            '<article class="dcls-thica-card" data-poem-id="' + esc(p.id) + '" tabindex="0" role="button" aria-label="Đọc bài thơ ' + esc(p.title) + '">' +
              '<div class="dcls-thica-card-media">' +
                '<img class="dcls-thica-card-img" loading="lazy" decoding="async" src="' + esc(p.image) + '" alt="' + esc(p.title) + '" onerror="window.__dclsPoemImgFallback(this,\'' + esc(p.id) + '\')"/>' +
                '<span class="dcls-thica-card-era-badge">#' + num + ' · ' + esc(p.eraLabel) + '</span>' +
                '<span class="dcls-thica-card-year-badge">' + esc(p.year) + '</span>' +
              '</div>' +
              '<div class="dcls-thica-card-content">' +
                '<div class="dcls-thica-card-genre">' + esc(p.genre) + '</div>' +
                '<h3 class="dcls-thica-card-title">' + esc(p.title) + (p.hanTitle ? ' <span style="font-weight:600;font-size:0.9em;color:#8b5a19;">(' + esc(p.hanTitle) + ')</span>' : '') + '</h3>' +
                '<div class="dcls-thica-card-author">✒️ ' + esc(p.author) + '</div>' +
                '<div class="dcls-thica-card-excerpt">' + esc(p.verses) + '</div>' +
                '<div class="dcls-thica-card-footer">' +
                  '<span>📜 Xem nguyên tác &amp; phân tích</span>' +
                  '<span>Đọc ngay ➔</span>' +
                '</div>' +
              '</div>' +
            '</article>'
          );
        }).join('') +
      '</div>';

    body.querySelectorAll('.dcls-thica-card').forEach(function (card) {
      card.addEventListener('click', function () {
        openPoemDetail(this.getAttribute('data-poem-id'));
      });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openPoemDetail(this.getAttribute('data-poem-id'));
        }
      });
    });
  }

  function renderReaderHtml(p, prevPoem, nextPoem) {
    var hasHan = Boolean((p.chuHan && p.chuHan.trim()) || (p.phienAm && p.phienAm.trim()));
    return (
      '<div class="dcls-thica-reader" style="--dcls-poem-font-size:' + state.fontRem.toFixed(2) + 'rem;">' +
        '<div class="dcls-thica-reader-topbar">' +
          '<button type="button" class="dcls-thica-btn" id="dcls-thica-back-list">← Quay về danh sách ' + POEMS.length + ' bài thơ</button>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" class="dcls-thica-btn" id="dcls-thica-font-dec" title="Giảm cỡ chữ thơ">A−</button>' +
            '<button type="button" class="dcls-thica-btn" id="dcls-thica-font-inc" title="Tăng cỡ chữ thơ">A+</button>' +
            '<button type="button" class="dcls-thica-btn dcls-thica-btn--primary" id="dcls-thica-speak-btn">🎙️ Ngâm / Đọc Diễn Cảm AI</button>' +
            '<button type="button" class="dcls-thica-btn" id="dcls-thica-copy-btn">📋 Sao chép &amp; Dẫn chứng</button>' +
            '<button type="button" class="dcls-thica-btn" id="dcls-thica-ask-ai">📜 Hỏi Sử Quan Ảo</button>' +
          '</div>' +
        '</div>' +
        '<div class="dcls-thica-reader-hero">' +
          '<figure class="dcls-thica-reader-figure">' +
            '<img src="' + esc(p.image) + '" alt="' + esc(p.title) + '" onerror="window.__dclsPoemImgFallback(this,\'' + esc(p.id) + '\')"/>' +
            '<figcaption>🖼️ ' + esc(p.imageCaption) + '</figcaption>' +
          '</figure>' +
          '<div>' +
            '<span class="dcls-thica-kicker" style="background:rgba(123,30,30,0.1);border-color:#8b1e1e;color:#7b1e1e;">' + esc(p.eraLabel) + '</span>' +
            '<h3 class="dcls-thica-reader-title">' + esc(p.title) + (p.hanTitle ? ' (' + esc(p.hanTitle) + ')' : '') + '</h3>' +
            '<div class="dcls-thica-reader-meta-grid">' +
              '<div class="dcls-thica-meta-item"><span>Tác giả</span><strong>' + esc(p.author) + '</strong></div>' +
              '<div class="dcls-thica-meta-item"><span>Niên đại sáng tác</span><strong>' + esc(p.year) + '</strong></div>' +
              '<div class="dcls-thica-meta-item"><span>Thể loại</span><strong>' + esc(p.genre) + '</strong></div>' +
            '</div>' +
            '<div class="dcls-thica-analysis-box" style="margin-top:8px;">' +
              '<h4>🏛️ Hoàn Cảnh Lịch Sử Ra Đời</h4>' +
              '<div>' + esc(p.hoanCanh) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="dcls-thica-scroll-box">' +
          (hasHan
            ? '<div class="dcls-thica-han-grid">' +
                (p.chuHan ? '<div class="dcls-thica-han-col"><h5>🀄 Nguyên Văn Chữ Hán</h5><div class="dcls-thica-verse-block">' + esc(p.chuHan) + '</div></div>' : '') +
                (p.phienAm ? '<div class="dcls-thica-han-col"><h5>🔤 Phiên Âm Hán – Việt</h5><div class="dcls-thica-verse-block" style="font-style:italic;">' + esc(p.phienAm) + '</div></div>' : '') +
              '</div>'
            : '') +
          '<h4 class="dcls-thica-scroll-heading">📜 ' + (hasHan ? 'Bản Dịch Thơ / Dịch Văn Kinh Điển' : 'Nguyên Tác Thi Phẩm') + '</h4>' +
          '<div class="dcls-thica-verse-block" style="font-weight:600;color:#4a1210;">' + esc(p.verses) + '</div>' +
        '</div>' +
        '<div class="dcls-thica-analysis-box">' +
          '<h4>✨ Giá Trị Tư Tưởng, Lịch Sử &amp; Nghệ Thuật</h4>' +
          '<p style="margin:0 0 10px;">' + esc(p.giaTri) + '</p>' +
          '<div style="font-size:13px;color:#6e4726;border-top:1px dashed #d8c39a;padding-top:8px;"><strong>📚 Nguồn tư liệu &amp; dẫn chứng học thuật:</strong> ' + esc(p.nguon) + '</div>' +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:18px;padding-top:14px;border-top:1px solid #e4d4b4;">' +
          (prevPoem ? '<button type="button" class="dcls-thica-btn" id="dcls-thica-prev-poem">◀ ' + esc(prevPoem.title) + '</button>' : '<span></span>') +
          (nextPoem ? '<button type="button" class="dcls-thica-btn dcls-thica-btn--primary" id="dcls-thica-next-poem">' + esc(nextPoem.title) + ' ▶</button>' : '<span></span>') +
        '</div>' +
      '</div>'
    );
  }

  function bindReaderEvents(poem, prevPoem, nextPoem) {
    var backBtn = document.getElementById('dcls-thica-back-list');
    if (backBtn) {
      backBtn.addEventListener('click', function () {
        stopPoemSpeech();
        state.activePoemId = null;
        renderModalBody();
      });
    }

    var decBtn = document.getElementById('dcls-thica-font-dec');
    var incBtn = document.getElementById('dcls-thica-font-inc');
    var readerEl = document.querySelector('.dcls-thica-reader');
    if (decBtn && readerEl) {
      decBtn.addEventListener('click', function () {
        state.fontRem = Math.max(0.9, state.fontRem - 0.1);
        readerEl.style.setProperty('--dcls-poem-font-size', state.fontRem.toFixed(2) + 'rem');
      });
    }
    if (incBtn && readerEl) {
      incBtn.addEventListener('click', function () {
        state.fontRem = Math.min(1.55, state.fontRem + 0.1);
        readerEl.style.setProperty('--dcls-poem-font-size', state.fontRem.toFixed(2) + 'rem');
      });
    }

    var speakBtn = document.getElementById('dcls-thica-speak-btn');
    if (speakBtn) {
      speakBtn.addEventListener('click', function () {
        if (!window.speechSynthesis) return;
        if (state.speaking) {
          stopPoemSpeech();
          return;
        }
        window.speechSynthesis.cancel();
        var spoken = poem.title + '. Tác giả: ' + poem.author + '. ' +
          (poem.phienAm ? 'Phiên âm: ' + poem.phienAm + '. ' : '') +
          poem.verses + '. Hoàn cảnh lịch sử: ' + poem.hoanCanh;
        var u = new SpeechSynthesisUtterance(spoken);
        u.lang = 'vi-VN';
        u.rate = 0.96;
        state.speaking = true;
        speakBtn.innerHTML = '⏹️ Dừng Ngâm Thơ';
        u.onend = stopPoemSpeech;
        u.onerror = stopPoemSpeech;
        window.speechSynthesis.speak(u);
      });
    }

    var copyBtn = document.getElementById('dcls-thica-copy-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var text = poem.title + ' — ' + poem.author + ' (' + poem.year + ')\n\n' +
          (poem.phienAm ? poem.phienAm + '\n\n' : '') +
          poem.verses + '\n\nHoàn cảnh: ' + poem.hoanCanh + '\nNguồn dẫn chứng: ' + poem.nguon;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            copyBtn.innerHTML = '✅ Đã sao chép!';
            setTimeout(function () { copyBtn.innerHTML = '📋 Sao chép &amp; Dẫn chứng'; }, 2000);
          });
        }
      });
    }

    var askBtn = document.getElementById('dcls-thica-ask-ai');
    if (askBtn) {
      askBtn.addEventListener('click', function () {
        closeModal();
        if (typeof window.moModalSuQuanAo === 'function') {
          window.moModalSuQuanAo();
          setTimeout(function () {
            var inp = document.getElementById('dcls-sq-input');
            if (inp) {
              inp.value = 'Phân tích hoàn cảnh lịch sử ra đời, ý nghĩa tư tưởng và nghệ thuật của tác phẩm "' + poem.title + '" (' + poem.author + ', ' + poem.year + ').';
              inp.focus();
            }
          }, 260);
        }
      });
    }

    var prevBtn = document.getElementById('dcls-thica-prev-poem');
    if (prevBtn && prevPoem) {
      prevBtn.addEventListener('click', function () {
        stopPoemSpeech();
        openPoemDetail(prevPoem.id);
      });
    }
    var nextBtn = document.getElementById('dcls-thica-next-poem');
    if (nextBtn && nextPoem) {
      nextBtn.addEventListener('click', function () {
        stopPoemSpeech();
        openPoemDetail(nextPoem.id);
      });
    }
  }

  function openPoemDetail(poemId) {
    ensureModal();
    state.activePoemId = poemId;
    var overlay = document.getElementById('dcls-thica-modal');
    if (overlay) overlay.classList.add('is-open');
    renderModalBody();
  }

  function openModal(eraOrPoemId) {
    stopPoemSpeech();
    var overlay = ensureModal();
    if (eraOrPoemId) {
      var byId = POEMS.find(function (p) { return p.id === eraOrPoemId; });
      if (byId) {
        state.activePoemId = byId.id;
      } else {
        var byEra = ERAS.find(function (e) { return e.key === eraOrPoemId; });
        if (byEra) {
          state.era = byEra.key;
          state.activePoemId = null;
          syncEraChips();
        }
      }
    } else {
      state.activePoemId = null;
    }
    overlay.classList.add('is-open');
    renderModalBody();
  }

  function closeModal() {
    stopPoemSpeech();
    var overlay = document.getElementById('dcls-thica-modal');
    if (overlay) overlay.classList.remove('is-open');
  }

  /* ------------------------------------------------------------------------
     AUTO-MOUNT SHOWCASE & NAVIGATION ENTRIES ON TRANG-CHINH & TANG-THU-CAC
     ------------------------------------------------------------------------ */
  function mountTrangChinhIntegrations() {
    // 1. Add item to dropdown-kham-pha & dropdown-bao-tang
    var kpDropdown = document.getElementById('dropdown-kham-pha');
    if (kpDropdown && !document.getElementById('nav-kham-pha-thica')) {
      var li = document.createElement('li');
      li.id = 'nav-kham-pha-thica';
      li.innerHTML =
        '<a href="javascript:void(0)" id="link-kham-pha-thica">' +
          '<span class="dropdown-item-icon">✍️</span>' +
          '<span class="dropdown-item-text">Thi Ca Lịch Sử (' + POEMS.length + ' Bài Thơ)</span>' +
        '</a>';
      kpDropdown.appendChild(li);
      document.getElementById('link-kham-pha-thica').addEventListener('click', function () {
        if (typeof window.dongTatCaDropdown === 'function') window.dongTatCaDropdown();
        openModal();
      });
    }

    var btDropdown = document.getElementById('dropdown-bao-tang');
    if (btDropdown && !document.getElementById('nav-bao-tang-thica')) {
      var liBt = document.createElement('li');
      liBt.id = 'nav-bao-tang-thica';
      liBt.innerHTML =
        '<a href="javascript:void(0)" id="link-bao-tang-thica">✍️ Thi Viện Lịch Sử (' + POEMS.length + ' Bài Thơ Có Ảnh)</a>';
      btDropdown.insertBefore(liBt, btDropdown.lastElementChild);
      document.getElementById('link-bao-tang-thica').addEventListener('click', function () {
        if (typeof window.dongTatCaDropdown === 'function') window.dongTatCaDropdown();
        openModal();
      });
    }

    // 2. Mount rich showcase banner on trang-chinh.html below interactive-timeline
    var timelineSec = document.getElementById('interactive-timeline');
    if (timelineSec && !document.getElementById('dcls-thica-home-showcase')) {
      var featuredIds = ['tc-001', 'tc-016', 'tc-033', 'tc-086', 'tc-102', 'tc-112', 'tc-107', 'tc-122'];
      var featured = featuredIds.map(function (id) {
        return POEMS.find(function (p) { return p.id === id; });
      }).filter(Boolean);

      var sec = document.createElement('section');
      sec.id = 'dcls-thica-home-showcase';
      sec.className = 'dcls-thica-showcase-banner';
      sec.setAttribute('aria-label', 'Thi Viện Lịch Sử & Hùng Văn Đại Việt');
      sec.innerHTML =
        '<div class="dcls-thica-showcase-inner">' +
          '<div class="dcls-thica-showcase-top">' +
            '<div>' +
              '<span class="dcls-thica-kicker">✍️ THI VIỆN DI SẢN SỐ · TUYỂN TẬP ĐẶC BIỆT</span>' +
              '<h2 class="dcls-thica-showcase-title">Thi Viện Lịch Sử &amp; Hùng Văn Đại Việt — ' + POEMS.length + ' Bài Thơ Bất Hủ Có Ảnh Tư Liệu</h2>' +
              '<p class="dcls-thica-showcase-desc">Khám phá trọn vẹn dòng chảy thi ca hào hùng hơn 1.000 năm của dân tộc: từ Quốc Tộ, Nam Quốc Sơn Hà, Hịch Tướng Sĩ, Bình Ngô Đại Cáo, Thơ Nôm Nguyễn Trãi – Hồ Xuân Hương – Nguyễn Du đến Nhật Ký Trong Tù của Bác Hồ, Tây Tiến, Điện Biên, Trường Sơn và Chủ quyền Biển Đảo. Đầy đủ hình ảnh tư liệu, chữ Hán – phiên âm – dịch thơ, hoàn cảnh ra đời và giọng ngâm đọc AI.</p>' +
            '</div>' +
            '<button type="button" class="dcls-thica-cta-btn" id="btn-home-open-thica">' +
              '<span>📜</span><span>Khám Phá ' + POEMS.length + ' Bài Thơ Lịch Sử ➔</span>' +
            '</button>' +
          '</div>' +
          '<div class="dcls-thica-showcase-stats">' +
            '<span class="dcls-thica-stat-pill">✍️ <strong>' + POEMS.length + '</strong> Bài Thơ &amp; Hùng Văn</span>' +
            '<span class="dcls-thica-stat-pill">🖼️ <strong>100%</strong> Có Ảnh Tư Liệu Minh Họa</span>' +
            '<span class="dcls-thica-stat-pill">🏛️ <strong>8</strong> Thời Kỳ Lịch Sử (938 – Nay)</span>' +
            '<span class="dcls-thica-stat-pill">🎙️ <strong>AI</strong> Ngâm Đọc &amp; Phân Tích Học Thuật</span>' +
          '</div>' +
          '<div class="dcls-thica-preview-strip">' +
            featured.map(function (p) {
              return (
                '<button type="button" class="dcls-thica-mini-card" data-mini-poem="' + esc(p.id) + '">' +
                  '<img class="dcls-thica-mini-thumb" loading="lazy" decoding="async" src="' + esc(p.image) + '" alt="' + esc(p.title) + '" onerror="window.__dclsPoemImgFallback(this,\'' + esc(p.id) + '\')"/>' +
                  '<span class="dcls-thica-mini-meta">' +
                    '<span class="dcls-thica-mini-era">' + esc(p.year) + ' · ' + esc(p.eraLabel) + '</span>' +
                    '<span class="dcls-thica-mini-title">' + esc(p.title) + '</span>' +
                    '<span class="dcls-thica-mini-author">' + esc(p.author) + '</span>' +
                  '</span>' +
                '</button>'
              );
            }).join('') +
          '</div>' +
        '</div>';

      timelineSec.insertAdjacentElement('afterend', sec);

      document.getElementById('btn-home-open-thica').addEventListener('click', function () {
        openModal();
      });
      sec.querySelectorAll('[data-mini-poem]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          openPoemDetail(this.getAttribute('data-mini-poem'));
        });
      });
    }
  }

  function renderTangThuCacPoemSearchResults() {
    var searchInput = document.getElementById('search');
    var topicsEl = document.getElementById('topics');
    if (!searchInput || !topicsEl || !topicsEl.parentNode) return;

    var box = document.getElementById('dcls-ttc-poem-search-results');
    var q = normVi(searchInput.value || '');
    if (!q || q.length < 2) {
      if (box) box.style.display = 'none';
      return;
    }

    var matched = POEMS.filter(function (p) {
      var hay = normVi(p.title + ' ' + (p.hanTitle || '') + ' ' + p.author + ' ' + p.year + ' ' + p.eraLabel + ' ' + p.verses + ' ' + (p.phienAm || ''));
      return hay.indexOf(q) !== -1;
    }).slice(0, 8);

    if (!matched.length) {
      if (box) box.style.display = 'none';
      return;
    }

    if (!box) {
      box = document.createElement('section');
      box.id = 'dcls-ttc-poem-search-results';
      box.style.cssText = 'margin: 0 0 18px; padding: 14px 16px; border-radius: 12px; background: linear-gradient(135deg, rgba(59,18,14,0.94), rgba(109,27,22,0.92)); border: 1.5px solid #d4af37; color: #fff8ea;';
      topicsEl.parentNode.insertBefore(box, topicsEl);
    }

    box.style.display = 'block';
    box.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">' +
        '<strong style="color:#ffe08a;font-size:14.5px;">✍️ Tìm thấy ' + matched.length + ' thi phẩm trong Thi Viện Lịch Sử khớp từ khóa "' + esc(searchInput.value.trim()) + '"</strong>' +
        '<button type="button" class="dcls-thica-cta-btn" id="btn-ttc-search-open-all" style="padding:6px 13px;font-size:12.5px;">📜 Xem Toàn Bộ ' + POEMS.length + ' Bài Thơ ➔</button>' +
      '</div>' +
      '<div class="dcls-thica-preview-strip">' +
        matched.map(function (p) {
          return (
            '<button type="button" class="dcls-thica-mini-card" data-ttc-poem="' + esc(p.id) + '">' +
              '<img class="dcls-thica-mini-thumb" loading="lazy" decoding="async" src="' + esc(p.image) + '" alt="' + esc(p.title) + '" onerror="window.__dclsPoemImgFallback(this,\'' + esc(p.id) + '\')"/>' +
              '<span class="dcls-thica-mini-meta">' +
                '<span class="dcls-thica-mini-era">' + esc(p.year) + ' · ' + esc(p.eraLabel) + '</span>' +
                '<span class="dcls-thica-mini-title">' + esc(p.title) + '</span>' +
                '<span class="dcls-thica-mini-author">' + esc(p.author) + '</span>' +
              '</span>' +
            '</button>'
          );
        }).join('') +
      '</div>';

    var openAllBtn = document.getElementById('btn-ttc-search-open-all');
    if (openAllBtn) {
      openAllBtn.addEventListener('click', function () {
        state.query = searchInput.value || '';
        openModal();
        var modalSearch = document.getElementById('dcls-thica-search');
        if (modalSearch) modalSearch.value = state.query;
        renderModalBody();
      });
    }

    box.querySelectorAll('[data-ttc-poem]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openPoemDetail(this.getAttribute('data-ttc-poem'));
      });
    });
  }

  function mountTangThuCacIntegration() {
    var actionsRow = document.querySelector('#dcls-sgk-top-banner .dcls-sgk-actions-row');
    if (actionsRow && !document.getElementById('btn-ttc-open-thica')) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'btn-ttc-open-thica';
      btn.className = 'dcls-sgk-action-btn dcls-sgk-action-btn--primary';
      btn.style.background = 'linear-gradient(135deg, #7b1e1e, #991b1b)';
      btn.style.borderColor = '#fde68a';
      btn.innerHTML = '<span>✍️</span><span>Thi Viện Lịch Sử (' + POEMS.length + ' Bài Thơ Có Ảnh)</span>';
      btn.addEventListener('click', function () {
        openModal();
      });
      actionsRow.appendChild(btn);
    }

    var isTangThuCac = document.querySelector('html[data-dcls-page="tang-thu-cac"]') || document.getElementById('topics');
    var mainEl = document.querySelector('main');
    var tabsEl = document.getElementById('tabs');
    if (isTangThuCac && mainEl && tabsEl && !document.getElementById('dcls-ttc-thica-strip')) {
      var featuredTtc = ['tc-001', 'tc-003', 'tc-016', 'tc-033', 'tc-086', 'tc-102'].map(function (id) {
        return POEMS.find(function (p) { return p.id === id; });
      }).filter(Boolean);

      var bar = document.createElement('section');
      bar.id = 'dcls-ttc-thica-strip';
      bar.style.cssText = 'margin: 0 0 18px; padding: 14px 18px; border-radius: 12px; background: linear-gradient(135deg, #3b120e, #6d1b16); border: 1.5px solid #d4af37; color: #fff8ea;';
      bar.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px;">' +
          '<div><strong style="color:#ffe08a;">✍️ THI VIỆN LỊCH SỬ &amp; HÙNG VĂN ĐẠI VIỆT (' + POEMS.length + ' BÀI THƠ CÓ ẢNH):</strong> Đọc nguyên tác chữ Hán – phiên âm – dịch thơ, ảnh tư liệu và ngâm đọc AI qua 8 thời kỳ lịch sử.</div>' +
          '<button type="button" class="dcls-thica-cta-btn" id="btn-ttc-strip-thica" style="padding:8px 16px;font-size:13px;">📜 Mở Thi Viện ' + POEMS.length + ' Bài Thơ ➔</button>' +
        '</div>' +
        '<div class="dcls-thica-preview-strip">' +
          featuredTtc.map(function (p) {
            return (
              '<button type="button" class="dcls-thica-mini-card" data-ttc-feat-poem="' + esc(p.id) + '">' +
                '<img class="dcls-thica-mini-thumb" loading="lazy" decoding="async" src="' + esc(p.image) + '" alt="' + esc(p.title) + '" onerror="window.__dclsPoemImgFallback(this,\'' + esc(p.id) + '\')"/>' +
                '<span class="dcls-thica-mini-meta">' +
                  '<span class="dcls-thica-mini-era">' + esc(p.year) + ' · ' + esc(p.eraLabel) + '</span>' +
                  '<span class="dcls-thica-mini-title">' + esc(p.title) + '</span>' +
                  '<span class="dcls-thica-mini-author">' + esc(p.author) + '</span>' +
                '</span>' +
              '</button>'
            );
          }).join('') +
        '</div>';
      mainEl.insertBefore(bar, tabsEl);
      document.getElementById('btn-ttc-strip-thica').addEventListener('click', function () {
        openModal();
      });
      bar.querySelectorAll('[data-ttc-feat-poem]').forEach(function (b) {
        b.addEventListener('click', function () {
          openPoemDetail(this.getAttribute('data-ttc-feat-poem'));
        });
      });
    }

    var searchEl = document.getElementById('search');
    if (isTangThuCac && searchEl && !searchEl.dataset.dclsThicaSearchBound) {
      searchEl.dataset.dclsThicaSearchBound = '1';
      searchEl.addEventListener('input', renderTangThuCacPoemSearchResults);
      if (searchEl.value) renderTangThuCacPoemSearchResults();
    }
  }

  function handleDeepLinkIfPresent() {
    try {
      var params = new URLSearchParams(window.location.search || '');
      var thicaTarget = params.get('thica');
      if (thicaTarget) {
        openModal(thicaTarget);
        return;
      }
      if (window.location.hash === '#thica') {
        openModal();
      }
    } catch (_) {}
  }

  function boot() {
    mountTrangChinhIntegrations();
    mountTangThuCacIntegration();
    setTimeout(mountTangThuCacIntegration, 400);
    handleDeepLinkIfPresent();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.moModalThiCaLichSu = openModal;
  window.DclsThiCaLichSu = {
    openModal: openModal,
    openPoem: openPoemDetail,
    closeModal: closeModal,
    getPoems: function () { return POEMS.slice(); }
  };
})(typeof window !== 'undefined' ? window : this, typeof document !== 'undefined' ? document : null);
