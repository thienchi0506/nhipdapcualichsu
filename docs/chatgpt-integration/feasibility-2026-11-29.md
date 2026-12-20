# Tích hợp ChatGPT vào Nhịp Đập Của Lịch Sử

Ngày đối chiếu tài liệu: 29/11/2026. Nhánh phát triển: `codex/chatgpt-integration-review`.

## Quyết định hiện tại

**Chưa kích hoạt ChatGPT trên website.** Chủ dự án đã xác nhận chưa đăng ký hoặc chưa được OpenAI phê duyệt cho ứng dụng trực tuyến. Giữ website, tài khoản và dữ liệu hiện có; không thêm nút liên kết không hoạt động, không giả lập phản hồi GPT và không chuyển sang API tính phí.

OpenAI hiện có Sign in with ChatGPT và quyền dùng hạn mức ChatGPT cho ứng dụng đủ điều kiện. Tuy nhiên, luồng đăng nhập danh tính và quyền chạy AI là hai quyền riêng. Website cần client được cấp và quyền triển khai phù hợp. Tài liệu dành cho ứng dụng mã nguồn mở chạy cục bộ không tự cấp quyền cho một backend dùng chung trên Internet. [Quickstart](https://developers.openai.com/siwc/quickstart), [phạm vi ChatGPT Plan Usage](https://developers.openai.com/siwc/token-sharing-open-source).

Mục tiêu liên kết một lần, sau đó đăng nhập tài khoản website trên thiết bị khác là một kiến trúc có thể thiết kế, **chưa phải quyền đã được cấp cho dự án này**. Cần OpenAI xác nhận việc backend lưu và gia hạn grant cho từng người dùng. Khi grant bị thu hồi, hết hạn hoặc cần xác thực lại, người dùng vẫn phải liên kết lại.

## Kết quả kiểm tra mã hiện có

Đã đọc toàn bộ byte và lập mã băm cho 401 tệp mã/cấu hình có các đuôi trong bản kiểm kê đi kèm, tổng 275.374.494 byte. Đây là kiểm kê tự động, không phải xác nhận đã đánh giá ngữ nghĩa từng câu hỏi hoặc mọi dòng trong các gói dữ liệu lớn. Đã đọc trực tiếp các phần liên quan đến xác thực, cấu hình trợ lý, gọi dịch vụ AI, lưu cài đặt và service worker. Không sửa mã chạy khi điều kiện triển khai còn thiếu.

| Thành phần | Hiện trạng và ảnh hưởng đến tích hợp |
| --- | --- |
| `dang-nhap.html`, `site-account.js` | Firebase Auth đang quản lý đăng nhập và hồ sơ; không nên thay UID khi bổ sung AI. |
| `firestore.rules` | Có quy tắc cho diễn đàn, báo cáo, góp ý và phòng đấu. Chưa thấy không gian dữ liệu hội thoại AI riêng được bảo vệ theo chủ sở hữu. |
| `su-quan-ao.js` | Trợ lý hiện là bản Antigravity/Gemini, có danh mục model cài sẵn, gọi gateway, gọi Gemini từ trình duyệt và trả lời bằng dữ liệu nội bộ khi không dùng được dịch vụ. Đây chưa phải tích hợp OpenAI. |
| `su-quan-ao.js` | Khóa dịch vụ có thể được lưu bằng khóa localStorage `dcls_sq_antigravity_apikey_v4`. Luồng GPT mới phải dùng kho bí mật phía máy chủ, không tái sử dụng cách này. |
| `su-quan-ao.js` | Hàm `taoLuongTuDuy` có thể tạo nội dung suy luận mẫu. Không được trình bày nội dung đó như suy luận do GPT cung cấp. |
| `serverless/su-quan-proxy.js` | Proxy đang gọi Gemini; chưa có trao đổi OAuth OpenAI, kho grant theo tài khoản hoặc luồng Responses SSE. |
| `sw.js` | Có cache tĩnh và một số tuyến không cache. Tuyến OAuth, trạng thái tài khoản, lịch sử riêng, tệp riêng và stream GPT cần được loại khỏi cache rõ ràng khi triển khai. |
| Git | Có nhiều thay đổi và tệp chưa theo dõi từ công việc khác. Nhánh mới giữ nguyên chúng; không gộp hoặc commit các thay đổi đó vào công việc này. |

Không thể coi tên người dùng, UID trong localStorage hoặc trạng thái “đã kết nối” của giao diện là bằng chứng được phép gọi OpenAI. Backend phải xác minh phiên đăng nhập và grant tương ứng.

## Phân biệt các quyền và phạm vi triển khai

| Trường hợp | Kết luận |
| --- | --- |
| Đăng nhập website bằng ChatGPT | Dùng OAuth Authorization Code, PKCE và OpenID Connect với client/callback được đăng ký. Tài liệu website hiện giới hạn cho các đối tác được chọn. |
| Chỉ có quyền danh tính | Có thể xác minh người dùng; không suy ra quyền sử dụng Plus, đọc hội thoại ChatGPT hoặc gọi model. |
| ChatGPT Plan Usage | Cần quyền riêng, người dùng đồng ý và ứng dụng/người dùng/workspace đủ điều kiện. |
| Ứng dụng mã nguồn mở chạy cục bộ | Có luồng đăng ký riêng; không sao chép cách cấp client và callback loopback sang website này. |
| Ứng dụng mã nguồn mở trên VM tự quản | Có hướng dẫn riêng cho cùng người dùng/workspace và host. Không suy rộng thành quyền cung cấp website đa người dùng bằng Workers. |
| Website GitHub Pages và backend trực tuyến | Đăng ký nhu cầu và nhận xác nhận cho đúng mô hình triển khai trước khi viết luồng kết nối thật. |

Nguồn: [đăng nhập website](https://developers.openai.com/siwc/website), [đăng ký client](https://developers.openai.com/siwc/request-client-id), [VM tự quản](https://developers.openai.com/siwc/token-sharing-open-source/self-hosted-vms).

## Kiến trúc đề xuất sau khi được phê duyệt

Đề xuất giữ Firebase Auth và Firestore hiện có, thêm backend AI riêng trên Cloudflare Workers. Cách này giảm rủi ro mất tài khoản, báo cáo, bài đăng và quyền admin khi so với thay toàn bộ sang Supabase Auth.

```mermaid
flowchart LR
    A[Điện thoại hoặc máy tính] --> B[Giao diện GitHub Pages]
    B --> C[Đăng nhập website bằng Firebase Auth]
    B --> D[Backend AI xác minh phiên website]
    D --> E[Hội thoại và cài đặt theo UID]
    D --> F[Kho grant mã hóa chỉ backend truy cập]
    F --> G[OAuth OpenAI được phê duyệt]
    D --> H[Responses API theo quyền tài khoản]
    H --> D
    D -->|Stream đã lọc và kiểm tra| B
```

Giữ GitHub Pages cho tài nguyên tĩnh; OAuth callback và bí mật phải ở backend. GitHub Pages là dịch vụ hosting tĩnh. [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages).

Nếu yêu cầu mọi phiên đăng nhập website cũng phải dùng cookie HttpOnly, cần quyết định phương án cùng origin hoặc cùng site trước khi lập trình. Không giả định cookie giữa `github.io` và `workers.dev` luôn hoạt động trên mọi trình duyệt. Có thể đánh giá hosting giao diện và backend dưới cùng origin; chưa đổi hosting hay mua tên miền.

Supabase là lựa chọn bổ sung cho cơ sở dữ liệu nếu cần tìm kiếm SQL. Có thể giữ Firebase Auth thay vì chuyển tài khoản: Supabase có tích hợp Firebase Auth chính thức. Khi dùng UID Firebase, cột chủ sở hữu phải hỗ trợ UID dạng chuỗi; không ép thành UUID. Cần kiểm tra RLS với token thật trong môi trường thử. [Supabase với Firebase Auth](https://supabase.com/docs/guides/auth/third-party/firebase-auth).

Workers có gói miễn phí nhưng giới hạn tài nguyên; không cam kết chạy toàn bộ hệ thống miễn phí. Cần đo chi phí xác minh JWT, stream và xử lý tệp. Không đổi sang gói trả phí tự động. [Giới hạn Workers](https://developers.cloudflare.com/workers/platform/limits/).

### Trình tự liên kết và dùng trên nhiều thiết bị

1. Người dùng đăng nhập tài khoản website hiện có.
2. Backend xác minh phiên rồi tạo giao dịch liên kết một lần, gắn với UID và trình duyệt khởi tạo. Dùng state, nonce và PKCE mới; không nhận UID tự khai từ trình duyệt làm căn cứ cấp quyền.
3. OpenAI xác thực và xin đồng ý theo client/scopes đã được duyệt.
4. Backend nhận callback, tiêu thụ state đúng một lần, trao đổi code và xác minh chữ ký ID token, issuer, audience, hạn dùng và nonce. Người dùng xác nhận liên kết với tài khoản website đang đăng nhập.
5. Lưu ánh xạ UID website với bộ định danh OpenAI đã xác minh. Không tự gộp tài khoản chỉ vì tên hoặc email giống nhau.
6. Chỉ lưu quyền truy cập dài hạn nếu hợp đồng triển khai cho phép. Tách quyền danh tính khỏi quyền chạy AI.
7. Trên thiết bị khác, đăng nhập cùng UID website; backend tìm grant còn hợp lệ của UID đó và sử dụng ở máy chủ. Không chuyển token OpenAI sang thiết bị.
8. Nếu grant không còn dùng được, hiển thị yêu cầu liên kết lại; không tự chuyển sang cách tính phí khác.

Các bước trên là thiết kế cho client trực tuyến được duyệt; callback và cách lưu grant phải được xác nhận với OpenAI trước khi triển khai. [Luồng website](https://developers.openai.com/siwc/website).

### Token và gia hạn

Luồng OSS hiện mô tả access token có hạn một giờ; refresh token có hạn 30 ngày và được thay thế khi gia hạn. Đó là thông số của luồng được tài liệu mô tả, không phải cam kết áp dụng nguyên trạng cho client website chưa được cấp. [Token reference](https://developers.openai.com/siwc/token-sharing-open-source/token-reference).

Kho grant cần mã hóa với khóa ngoài cơ sở dữ liệu, tách theo UID và client. Mỗi grant phải có cơ chế khóa/phiên bản để hai thiết bị không đồng thời sử dụng refresh token đang xoay vòng. Không lưu token trong localStorage, mã nguồn, URL, log hoặc tệp đồng bộ hội thoại. [Quản lý tài khoản và phiên](https://developers.openai.com/siwc/token-sharing-open-source/profiles-and-sessions).

Đăng xuất website, ngắt liên kết OpenAI và xóa hội thoại là ba thao tác riêng. Ngắt liên kết phải dừng yêu cầu mới, xử lý thu hồi theo cơ chế được cấp và thông báo nếu chưa xác nhận được thu hồi từ xa. Không hứa biết ngay mọi lần người dùng thu hồi trong ChatGPT Settings. Nếu client hỗ trợ thông báo bảo mật, phải kiểm tra chữ ký và chống phát lại trước khi kết thúc các phiên liên quan. [Khôi phục lỗi](https://developers.openai.com/siwc/token-sharing-open-source/errors-and-recovery), [thông báo bảo mật](https://developers.openai.com/siwc/account-security-notification).

## Chức năng và điều kiện triển khai

| Chức năng | Cách thực hiện dự kiến |
| --- | --- |
| Giao diện trò chuyện | Thêm khu vực AI riêng, giữ chức năng học tập và các trang hiện có. Hiển thị đúng nhà cung cấp và trạng thái thật. |
| Model | Backend lấy catalog bằng quyền của tài khoản đang liên kết; giữ tên hiển thị và ID do API trả về. Không cài sẵn danh sách rồi coi mọi tài khoản đều được dùng. |
| Mức suy luận | Chỉ bật giá trị được model và contract hiện hành hỗ trợ; không quy đổi tùy ý thành ngân sách token hoặc bịa suy luận nội bộ. |
| Stream | Backend chuyển SSE; xử lý sự kiện ở bất kỳ ranh giới chunk nào. Chỉ xác nhận thành công khi có sự kiện hoàn tất, phân biệt lỗi và phản hồi dở dang. |
| Markdown và LaTeX | Render Markdown qua bộ lọc HTML và giao thức URL; tắt HTML thô, cấu hình bộ render công thức không cho nội dung nguy hiểm. |
| Ảnh, PDF, tài liệu | Kiểm tra loại/kích thước và quyền sở hữu; chỉ gửi định dạng model/route nhận. Không mặc định dùng Files upload API trong luồng Plan Usage. |
| Cuộc trò chuyện | Tạo, đổi tên, tìm kiếm có phân trang, xóa và quản lý tệp đính kèm. Lưu lịch sử do website tạo trong cơ sở dữ liệu riêng. |
| Đồng bộ | Dùng cùng UID website làm chủ sở hữu; dữ liệu cá nhân mặc định chỉ chủ sở hữu được đọc/ghi. Cài đặt chỉ đồng bộ các lựa chọn không bí mật. |
| Internet | Chỉ bật khi model và quyền account/workspace cho phép; không hứa mọi model đều có tìm kiếm. |
| Quản lý liên kết | Tách rõ chưa liên kết, chỉ có danh tính, đã cấp quyền AI, cần đăng nhập lại, hết hạn mức và không đủ điều kiện. |
| Điện thoại và máy tính | Kiểm tra bàn phím, vùng chạm, cuộn hội thoại, chuyển thiết bị và điều kiện cookie/session của hosting đã chọn. |

Theo tài liệu Plan Usage hiện tại: model picker phải lấy từ tài khoản thực; Responses qua HTTP cần `store: false`, `stream: true` và lịch sử trong `input`. Không dùng `previous_response_id` hoặc `conversation` để giả định có lưu hội thoại lâu dài. Một số tham số và công cụ của API thông thường không được hỗ trợ. Hình ảnh/tệp còn phụ thuộc model; Files upload, âm thanh/video và một số hosted tools không thuộc luồng này. Khi có quyền cho website, cần đối chiếu lại giới hạn đúng client. [Models and inference](https://developers.openai.com/siwc/token-sharing-open-source/models-and-inference), [preview limitations](https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations).

SIWC không cấp quyền đọc lịch sử chatgpt.com. “Đồng bộ lịch sử” ở đây là đồng bộ những cuộc trò chuyện mới tạo trên website. [Quickstart](https://developers.openai.com/siwc/quickstart).

### Dữ liệu cần tách riêng

- Hội thoại: ID, UID chủ sở hữu, tiêu đề, thời gian và phiên bản.
- Tin nhắn: ID, vai trò, nội dung, thứ tự, trạng thái và ID yêu cầu; ghi trạng thái gửi/đang nhận/hoàn tất/lỗi rõ ràng.
- Tệp: chủ sở hữu, loại, kích thước, thời hạn giữ, đường dẫn riêng và trạng thái xóa.
- Cài đặt: lựa chọn model/mức suy luận hợp lệ, không có token.
- Trạng thái liên kết có thể hiển thị: nhà cung cấp, thời điểm và loại quyền.
- Kho grant chỉ dành cho backend: token mã hóa, client, định danh đã xác minh, phiên bản gia hạn và trạng thái thu hồi.

Không dùng bucket ảnh công khai của diễn đàn để lưu tài liệu chat riêng. Không đưa dữ liệu chat vào gói JSON công khai trên GitHub. Khi xóa hội thoại, xử lý cả tệp riêng và các bản tham chiếu theo chính sách giữ dữ liệu, không xóa dữ liệu diễn đàn ngoài phạm vi.

## Bảo mật và kiểm thử trước khi đưa lên web

Yêu cầu bắt buộc: chặn người không đăng nhập; kiểm tra quyền trên từng tài nguyên; không cho A dùng grant hoặc lịch sử của B; xác thực tại backend; giới hạn lượt và đồng thời ở máy chủ; hủy yêu cầu khi người dùng dừng; không coi CORS là xác thực. Các route xác thực, trạng thái và hội thoại phải trả `Cache-Control: no-store` và được loại khỏi service-worker cache.

Giữ nguyên kiểm tra eligibility, tuổi và quyền workspace của OpenAI. Không cho tự khai “18+” để bỏ kiểm tra của nhà cung cấp. Nếu ứng dụng có người chưa thành niên sử dụng, áp dụng bảo vệ phù hợp và chính sách dữ liệu dành cho nhóm đó. Không gửi thêm trường Responses bị route cấm chỉ vì một hướng dẫn tổng quát có nhắc đến nó. [Hướng dẫn cho ứng dụng phục vụ người dưới 18 tuổi](https://developers.openai.com/api/docs/guides/safety-checks/under-18-api-guidance).

Kế hoạch kiểm thử sau khi có client hợp lệ:

1. OAuth: state sai, thiếu, hết hạn, phát lại; code đã dùng; PKCE/nonce sai; JWT giả; issuer/audience sai; callback không đăng ký.
2. Quyền: chỉ cấp danh tính; từ chối Plan Usage; người dùng không đủ điều kiện; scope thiếu; thu hồi quyền trong và ngoài website.
3. Nhiều thiết bị: cùng người dùng nhìn thấy cùng lịch sử, hai refresh đồng thời không làm hỏng grant; UID khác không truy cập được.
4. SSE: chunk chia giữa ký tự Unicode, sự kiện hoàn tất/lỗi/dở dang, ngắt mạng và bấm dừng; không lưu câu trả lời dở như đã hoàn tất.
5. Bảo mật nội dung: Markdown/LaTeX độc hại, URL nguy hiểm, tải tệp sai loại/quá lớn, SSRF qua URL đính kèm và truy cập tệp của người khác.
6. Chi phí: hết hạn mức thì dừng đúng; không phát sinh yêu cầu bằng API key dự phòng; không hiển thị nút mua hoặc tự bật credits.
7. Hồi quy: đăng nhập hiện tại, admin, góp ý, báo cáo, nộp bài, nhạc nền và PWA hoạt động như trước.

Kiểm thử OAuth/AI thực tế chưa chạy vì chưa có phê duyệt và client hợp lệ. Bài kiểm thử đơn vị dùng dữ liệu mẫu trong tương lai phải được ghi rõ là kiểm thử, không phải bằng chứng đã kết nối GPT thật.

## Phương án thay thế chính thức

1. **Ưu tiên:** đăng ký quyền cho ứng dụng trực tuyến và chờ OpenAI xác nhận. Giữ mục tiêu dùng hạn mức Plus, không thêm API billing.
2. **API OpenAI riêng:** có thể cung cấp tính năng website và đồng bộ, nhưng là đường thanh toán khác. Chỉ lập trình/kích hoạt đường này sau khi chủ dự án đồng ý rõ ràng về phương thức và ngân sách. Tài liệu ưu đãi API hiện mô tả Pro/Business đủ điều kiện, không phải quyền mặc định của Plus. Không nâng gói hoặc nhận ưu đãi thay người dùng. [API credits cho người đăng ký ChatGPT](https://developers.openai.com/api/docs/guides/chatgpt-api-credits).
3. **Ứng dụng cục bộ theo tài liệu OSS:** lựa chọn khác nếu chủ dự án đổi yêu cầu. Không đáp ứng nguyên vẹn mục tiêu chỉ đăng nhập website trên mọi thiết bị; không tự chuyển sang phương án này. [Cookbook ứng dụng cục bộ](https://developers.openai.com/cookbook/articles/sign-in-with-chatgpt).

## Việc chủ dự án cần làm tiếp theo

Chủ dự án đã chọn chuẩn bị hồ sơ và chờ duyệt sử dụng hạn mức Plus. Nội dung điền theo từng trường và mô tả tiếng Anh nằm trong `application-draft-2026-11-29.md`. Chưa gửi hồ sơ, chưa chấp thuận phương án API tính phí.

**Bước đầu tiên duy nhất lúc này: đăng ký nhu cầu tích hợp.** Không tạo API key hoặc mua credits để thay cho bước phê duyệt.

1. Mở [Sign in with ChatGPT interest form](https://openai.com/form/sign-in-with-chatgpt-interest/).
2. Điền đúng thông tin chủ dự án, tổ chức nếu có và URL `https://thienchi0506.github.io/nhipdapcualichsu/`.
3. Trong phần capabilities, chọn **Sign in and ChatGPT plan use for AI requests**; “Sign in only” không đủ cho mục tiêu sử dụng Plus.
4. Mô tả đây là website trực tuyến có backend và cần liên kết theo từng người dùng. Khai đúng đối tượng người dùng. Yêu cầu xác nhận lưu/gia hạn grant phía máy chủ và sử dụng qua nhiều thiết bị.
5. Tự kiểm tra rồi gửi biểu mẫu. Nhận biểu mẫu hoặc tham gia danh sách chờ chưa đồng nghĩa được phê duyệt; không có thời gian xét duyệt được bảo đảm trong tài liệu đã đối chiếu.
6. Khi có phản hồi, chỉ cần cung cấp trạng thái và các thông số công khai như client ID/callback được phép. Khóa bí mật đặt trong môi trường backend; không gửi vào chat hoặc GitHub.

Gợi ý mô tả để tự điều chỉnh trước khi gửi:

> Nhịp Đập Của Lịch Sử is an educational history website hosted on GitHub Pages. We would like to offer Sign in with ChatGPT and optional ChatGPT Plan Usage in a remotely hosted application. Existing website accounts currently use Firebase Auth. Each user would link their own eligible ChatGPT account; no subscriber allowance would be shared with other website users. A server-side backend would protect OAuth credentials and synchronize only conversations created in our application. Please confirm eligibility for a hosted deployment, permitted server-side credential storage and renewal, registered HTTPS callback requirements, and whether the same authorized connection can serve that user's authenticated sessions across multiple devices. We will preserve OpenAI eligibility and age protections and will not use undocumented endpoints or silently fall back to API billing.

Sau khi được duyệt, bước triển khai đầu tiên là một luồng tối thiểu: đăng nhập website → liên kết thật → lấy model thật → stream một câu trả lời đến hoàn tất. Chỉ sau khi luồng này được chứng minh mới mở rộng sang tài liệu, tìm kiếm, lịch sử và đồng bộ. Mọi thay đổi mã chạy cần được đọc/rà soát tiếp trong checkout đang có các thay đổi mới nhất, không áp dụng lại bản trợ lý cũ của lần thử trước.
