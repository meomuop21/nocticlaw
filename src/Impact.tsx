import type { Translate } from "./model";
export function Impact({ l }: { l: Translate }) {
  const plans = [
    [
      l("Trong 30 ngày", "Within 30 days"),
      l("Rà soát bài học", "Review the lessons"),
      l(
        "Mời giáo viên đối chiếu từng mục tiêu với chương trình Việt Nam, bắt đầu từ ném xiên ở mức đề xuất lớp 10. Kiểm tra cách đọc công thức với trình đọc màn hình và thử trên Android cấu hình thấp.",
        "Invite teachers to map objectives to the Vietnamese curriculum, starting with projectile motion at a proposed Grade 10 level. Test formula reading with screen readers and try entry-level Android devices.",
      ),
    ],
    [
      l("Trong 90 ngày", "Within 90 days"),
      l("Thử nghiệm có đồng thuận", "Pilot with consent"),
      l(
        "Mời một nhóm nhỏ học sinh tình nguyện, có sự đồng ý của người giám hộ khi cần. Quan sát các em tự học trên thiết bị dùng chung, ghi lại chỗ cần trợ giúp và thử tài liệu ngoại tuyến cho mạng yếu.",
        "Invite a small volunteer group, with guardian consent where needed. Observe independent study on shared devices, note where learners need help and test offline materials for slow connections.",
      ),
    ],
  ];
  return (
    <div className="impact">
      <p>
        {l(
          "Học sinh THCS và THPT ở nông thôn có thể chỉ được nhìn hình vẽ khi thiếu dụng cụ thí nghiệm. Nếu mạng chậm hoặc phải dùng chung điện thoại, các em còn ít cơ hội tự thử lại.",
          "When equipment is scarce, rural secondary school students may see only a diagram. Slow connections and shared phones can leave little time to test an idea twice.",
        )}
      </p>
      <h2>{l("Hiện có trong MVP", "Available in the MVP")}</h2>
      <p>
        {l(
          "Ba bài học miễn phí bằng tiếng Việt và tiếng Anh. Học sinh có thể dự đoán, quan sát, đối chiếu với đồ thị và tự làm bài có phản hồi. Chế độ 2D chạy ngay trên trình duyệt, không cần tài khoản. Có thể bật 3D trên thiết bị hỗ trợ.",
          "Three free lessons in Vietnamese and English let students predict, observe, compare graphs and solve problems with feedback. The 2D lessons run in a browser without an account. Compatible devices can switch to 3D.",
        )}
      </p>
      <h2>{l("Kế hoạch kiểm chứng", "Proposed evaluation")}</h2>
      <p>
        {l(
          "Chưa có kết quả đo hiệu quả học tập hoặc xác nhận đáp ứng chương trình chính thức.",
          "Learning outcomes have yet to be measured. Curriculum alignment has not been certified.",
        )}
      </p>
      {plans.map(([when, action, why]) => (
        <div className="milestone" key={when}>
          <small>{when}</small>
          <h3>{action}</h3>
          <p>{why}</p>
        </div>
      ))}
      <h3>{l("Đo mức độ hiểu bài", "Measuring understanding")}</h3>
      <p>
        {l(
          "Dự kiến dùng các bài tương đương trước, ngay sau và một tuần sau buổi học. Chấm riêng khả năng giải thích bằng lời, đọc đồ thị và tính đúng đơn vị. Ví dụ, học sinh có giải thích được vì sao bóng vẫn đi ngang ở đỉnh? Báo cáo kết quả tổng hợp, tách riêng số lần cần trợ giúp và sự cố tải bài. Không suy rộng từ một nhóm nhỏ.",
          "Use comparable tasks before, immediately after and one week after the lesson. Score verbal explanations, graph reading and calculations with units separately. For example, can the learner explain why the ball still moves horizontally at the peak? Report aggregate results, requests for help and loading problems separately. A small pilot cannot establish broader impact.",
        )}
      </p>
      <details>
        <summary>
          {l(
            "Hạ tầng và hai kịch bản ngân sách",
            "Infrastructure and two budget scenarios",
          )}
        </summary>
        <p>
          {l(
            "Bản hiện tại dùng hosting tĩnh miễn phí. Nếu nhu cầu tăng, dưới đây là ví dụ phân bổ tín dụng đám mây bằng USD. Chưa có tài trợ hay phê duyệt.",
            "Free static hosting serves the current site. These illustrative cloud credit allocations in USD assume future demand. No funding has been secured or approved.",
          )}
        </p>
        <table>
          <caption>
            {l("Hạn mức đề xuất (USD)", "Proposed limits (USD)")}
          </caption>
          <thead>
            <tr>
              <th scope="col">{l("Hạng mục", "Use")}</th>
              <th scope="col">$1,000</th>
              <th scope="col">$5,000</th>
            </tr>
          </thead>
          <tbody>
            {[
              [l("Phân phối bài học", "Lesson delivery"), 350, "1,900"],
              [l("Máy chạy kiểm thử", "Test compute"), 400, "2,000"],
              [l("Kho học liệu", "Material storage"), 150, 700],
              [l("Theo dõi sự cố", "Uptime checks"), 100, 400],
            ].map(([name, a, b]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{a}</td>
                <td>{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
