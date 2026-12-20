# Hồ sơ đăng ký Sign in with ChatGPT

Chuẩn bị ngày 29/11/2026 cho website Nhịp Đập Của Lịch Sử.

**Trạng thái: bản nháp để chủ dự án kiểm tra và tự gửi. Chưa gửi, chưa được duyệt và chưa có kết nối OpenAI hoạt động trên website.** Phương án đã chọn là xin quyền dùng gói ChatGPT; chưa đồng ý chuyển sang API tính phí.

## Thời hạn

OpenAI hiện nhận đăng ký vào danh sách chờ cho các đối tác được chọn. Trang đăng ký không nêu thời hạn xét duyệt. Không thể bảo đảm nhận được quyền trước khuya ngày 29/11/2026. Gửi biểu mẫu không tự cấp client ID hay quyền dùng Plus. [Yêu cầu client ID](https://developers.openai.com/siwc/request-client-id).

## Cách điền biểu mẫu

Mở [biểu mẫu chính thức](https://openai.com/form/sign-in-with-chatgpt-interest/), sau đó điền các mục dưới đây. Thông tin liên hệ cần được chủ dự án nhập trực tiếp; không có thông tin cá nhân nào được tự suy ra từ tên tài khoản Windows hoặc GitHub.

| Trường trên biểu mẫu | Nội dung cần điền |
| --- | --- |
| Work email | Email liên hệ thực tế mà bạn kiểm tra được. |
| First name | Tên thật của người liên hệ. |
| Last name | Họ của người liên hệ. |
| Company name | Tên tổ chức thực tế. Nếu đây là dự án cá nhân, ghi rõ tính chất dự án cá nhân nếu biểu mẫu chấp nhận; không khai một tổ chức không có thật. |
| Website URL | `https://thienchi0506.github.io/nhipdapcualichsu/` |
| Job title | Vai trò thực tế của người liên hệ, chẳng hạn người phát triển hoặc người quản lý dự án nếu đúng. |
| Quyền muốn triển khai | Chọn **Sign in and ChatGPT plan use for AI requests**. |
| Mô tả sản phẩm | Sao chép đoạn tiếng Anh bên dưới, rồi kiểm tra và chỉnh lại cho đúng dự án trước khi gửi. |

## Nội dung tiếng Anh để sao chép

Nhịp Đập Của Lịch Sử is a Vietnamese history education website hosted on GitHub Pages. Existing website accounts use Firebase Auth. We request approval for Sign in with ChatGPT and optional ChatGPT Plan Usage in a remotely hosted application. The goal is for each eligible user to link their own ChatGPT account once, then access our website on another device using their existing website account while the OpenAI authorization remains valid. No subscriber allowance would be shared with other users. We propose keeping OpenAI credentials in protected server-side storage and synchronizing only conversations created in our application. Please confirm eligibility for this hosted deployment, permitted server-side credential storage and renewal, HTTPS callback requirements, and multi-device use of the same authorized connection. We will preserve OpenAI age, workspace, eligibility, and revocation requirements. The OpenAI integration is pending approval; we will not use undocumented endpoints or automatically fall back to separately billed API usage.

## Các điểm cần OpenAI xác nhận

1. Website trực tuyến này có được tham gia chương trình không, bao gồm trường hợp dự án cá nhân nếu áp dụng?
2. Client được cấp có cả quyền dùng gói ChatGPT, hay chỉ xác thực danh tính?
3. Backend có được lưu và gia hạn quyền theo từng tài khoản website để dùng trên nhiều thiết bị không?
4. Callback HTTPS, kiểu client, scopes, phương thức xác thực và cơ chế thu hồi nào được cấp cho ứng dụng này?
5. Model, mức suy luận, ảnh/tài liệu và tìm kiếm nào được phép dùng với đúng client đó?
6. Điều kiện sử dụng gói/credits nào cần được hiển thị và có thể giới hạn để tránh phát sinh chi phí ngoài ý muốn?

Đây là các câu hỏi cần xác nhận, không phải những quyền website đang có. Đăng nhập danh tính không tự cấp quyền sử dụng model hoặc truy cập lịch sử trên chatgpt.com. [Quickstart](https://developers.openai.com/siwc/quickstart).

## Sau khi gửi

Lưu email xác nhận nếu có và theo dõi email liên hệ. Nếu OpenAI chỉ xác nhận đã nhận hồ sơ, trạng thái vẫn là chờ duyệt. Chỉ sau khi được cấp quyền cho đúng hình thức triển khai mới cấu hình kết nối thật.

Khi có phản hồi, có thể cung cấp trạng thái cùng các thông số không bí mật để tiếp tục lập trình. Không đưa access token, refresh token, client secret hoặc mật khẩu vào hồ sơ công khai hay GitHub.
