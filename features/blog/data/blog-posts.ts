export const blogCategoryDetails = {
  guide: {
    label: "Hướng dẫn",
    description:
      "Các bước chuẩn bị, đóng gói và bàn giao giúp việc gửi hàng rõ ràng hơn từ đầu.",
  },
  operations: {
    label: "Vận hành",
    description:
      "Giải thích cách vận đơn, kiện hàng, trạng thái và hub phối hợp trong hành trình giao nhận.",
  },
  pricing: {
    label: "Cước phí",
    description:
      "Hiểu trọng lượng tính cước, dịch vụ, COD và các yếu tố có thể làm báo giá thay đổi.",
  },
  policy: {
    label: "Quy định",
    description:
      "Các nguyên tắc về hàng hóa, hồ sơ, đối soát và trách nhiệm khi sử dụng dịch vụ.",
  },
} as const;

export type BlogCategory = keyof typeof blogCategoryDetails;

export type BlogPostSection = {
  heading: string;
  paragraphs: readonly string[];
  bullets?: readonly string[];
};

export type BlogPostFaq = {
  question: string;
  answer: string;
};

export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: BlogCategory;
  publishedAt: string;
  updatedAt: string;
  author: string;
  readingMinutes: number;
  featured: boolean;
  keywords: readonly string[];
  takeaways: readonly string[];
  sections: readonly BlogPostSection[];
  faqs?: readonly BlogPostFaq[];
};

export const blogPosts: readonly BlogPost[] = [
  {
    slug: "cach-chon-standard-hay-express",
    title: "Nên chọn Standard hay Express khi gửi hàng?",
    excerpt:
      "So sánh mục tiêu thời gian, chi phí và mức độ chủ động để chọn dịch vụ phù hợp với từng vận đơn thay vì mặc định chọn phương án nhanh nhất.",
    category: "pricing",
    publishedAt: "2026-08-23",
    updatedAt: "2026-08-23",
    author: "Đội ngũ sản phẩm Pavex",
    readingMinutes: 8,
    featured: true,
    keywords: [
      "Standard hay Express",
      "dịch vụ giao hàng",
      "giao hàng nhanh",
      "cước vận chuyển",
    ],
    takeaways: [
      "Chọn dịch vụ theo deadline thực tế của người nhận, không chỉ theo cảm giác nhanh hay chậm.",
      "So sánh trên cùng một bộ dữ liệu kiện hàng để tránh quyết định từ hai báo giá không tương đương.",
      "Báo giá là dữ liệu tại thời điểm yêu cầu; cân đo và điều kiện khai thác thực tế vẫn có thể làm kết quả thay đổi.",
    ],
    sections: [
      {
        heading: "Standard và Express khác nhau ở quyết định nào?",
        paragraphs: [
          "Hai lựa chọn nên được hiểu như hai mức ưu tiên cho cùng một nhu cầu vận chuyển. Standard phù hợp khi người gửi ưu tiên cân bằng giữa chi phí và thời gian dự kiến. Express phù hợp hơn khi thời gian giao là một ràng buộc quan trọng của đơn hàng.",
          "Tên dịch vụ không thay thế cho báo giá cụ thể. Cùng một kiện hàng nhưng địa chỉ gửi, địa chỉ nhận, thời điểm tạo yêu cầu hoặc điều kiện mạng lưới khác nhau có thể dẫn đến lựa chọn phù hợp khác nhau.",
        ],
      },
      {
        heading: "Bắt đầu từ deadline của người nhận",
        paragraphs: [
          "Trước khi so sánh giá, hãy xác định thời điểm người nhận thực sự cần hàng. Nếu đơn hàng không có deadline gấp, phần chi phí chênh lệch giữa các dịch vụ có thể quan trọng hơn tốc độ. Nếu hàng phục vụ một sự kiện, lịch lắp đặt hoặc cam kết với khách mua, độ trễ dự kiến cần được ưu tiên hơn.",
        ],
        bullets: [
          "Ghi rõ ngày hoặc khoảng thời gian người nhận có thể nhận hàng.",
          "Tính thêm thời gian chuẩn bị, đóng gói và bàn giao trước khi vận chuyển bắt đầu.",
          "Không xem thời gian dự kiến là cam kết tuyệt đối khi có yếu tố địa chỉ, thời tiết hoặc năng lực khai thác thay đổi.",
        ],
      },
      {
        heading: "So sánh chi phí trên cùng dữ liệu kiện hàng",
        paragraphs: [
          "Khi dùng công cụ báo giá, hãy giữ nguyên địa chỉ, số kiện, trọng lượng, kích thước, COD và giá trị khai báo rồi mới đổi loại dịch vụ. Đây là cách đơn giản nhất để biết phần chênh lệch đến từ lựa chọn Standard hay Express thay vì từ dữ liệu đầu vào.",
          "Nếu một vận đơn gồm nhiều kiện, khai báo từng kiện riêng. Một kiện cồng kềnh có thể ảnh hưởng trọng lượng tính cước khác với các kiện còn lại và làm tổng chi phí thay đổi đáng kể.",
        ],
      },
      {
        heading: "Khi nào nên ưu tiên Standard?",
        paragraphs: [
          "Standard phù hợp với các đơn hàng có khoảng thời gian nhận linh hoạt, hàng dự trữ, đơn bổ sung không khẩn cấp hoặc trường hợp người gửi cần tối ưu chi phí trên nhiều vận đơn.",
          "Với merchant, việc phân loại đơn theo deadline trước khi tạo vận đơn giúp tránh dùng dịch vụ nhanh cho mọi đơn một cách không cần thiết.",
        ],
      },
      {
        heading: "Khi nào Express đáng cân nhắc?",
        paragraphs: [
          "Express đáng cân nhắc khi người nhận có deadline rõ, đơn hàng cần rút ngắn thời gian di chuyển dự kiến hoặc trải nghiệm giao nhanh là một phần quan trọng của cam kết bán hàng.",
          "Trước khi chọn, vẫn cần kiểm tra địa chỉ và điều kiện phục vụ. Tốc độ cao hơn không có nghĩa là mọi tuyến đều có cùng thời gian dự kiến.",
        ],
      },
      {
        heading: "Checklist trước khi xác nhận dịch vụ",
        paragraphs: [
          "Một quyết định tốt là quyết định mà người gửi có thể giải thích bằng dữ liệu: deadline, báo giá, đặc tính kiện và mức độ linh hoạt của người nhận.",
        ],
        bullets: [
          "Địa chỉ gửi và nhận đã đủ chi tiết chưa?",
          "Trọng lượng và kích thước đã đo sau khi đóng gói chưa?",
          "COD và giá trị hàng hóa đã khai báo đúng chưa?",
          "Người nhận cần hàng khi nào và có thể nhận trong khung thời gian nào?",
          "Mức chênh lệch cước có hợp lý so với giá trị của việc giao sớm hơn không?",
        ],
      },
    ],
    faqs: [
      {
        question: "Express có luôn giao nhanh hơn trên mọi tuyến không?",
        answer:
          "Không nên giả định như vậy. Thời gian dự kiến còn phụ thuộc địa chỉ, vùng phục vụ và điều kiện khai thác tại thời điểm báo giá.",
      },
      {
        question: "Có thể đổi dịch vụ sau khi đã tạo vận đơn không?",
        answer:
          "Khả năng thay đổi phụ thuộc trạng thái vận đơn và quy trình đang áp dụng. Nếu đơn đã được tiếp nhận, nên liên hệ hỗ trợ thay vì tự tạo một vận đơn mới cho cùng kiện hàng.",
      },
      {
        question: "Nên chọn dịch vụ nào cho hàng giá trị cao?",
        answer:
          "Giá trị hàng hóa không tự quyết định loại dịch vụ. Hãy kiểm tra điều kiện tiếp nhận, đóng gói, khai báo giá trị và deadline của người nhận trước khi chọn tốc độ giao.",
      },
    ],
  },
  {
    slug: "cach-doc-hanh-trinh-ma-van-don-pavex",
    title: "Cách đọc hành trình của mã vận đơn PAVEX",
    excerpt:
      "Hiểu các mốc tiếp nhận, trung chuyển và phân phối để biết kiện hàng đang ở đâu, dữ liệu nào đáng chú ý và khi nào nên gửi yêu cầu hỗ trợ.",
    category: "operations",
    publishedAt: "2026-08-18",
    updatedAt: "2026-08-22",
    author: "Đội ngũ vận hành Pavex",
    readingMinutes: 9,
    featured: true,
    keywords: ["mã vận đơn PAVEX", "trạng thái vận đơn", "theo dõi giao hàng"],
    takeaways: [
      "Mã PAVEX là khóa để theo dõi các mốc đã được hệ thống ghi nhận cho vận đơn.",
      "Khoảng trống giữa hai mốc quét không tự động đồng nghĩa với thất lạc.",
      "Khi cần hỗ trợ, mã vận đơn và mốc cập nhật gần nhất giúp yêu cầu được đối chiếu nhanh hơn.",
    ],
    sections: [
      {
        heading: "Mã PAVEX đại diện cho điều gì?",
        paragraphs: [
          "Mã bắt đầu bằng PAVEX là mã nhận diện vận đơn được dùng xuyên suốt quá trình giao nhận. Khi hệ thống tiếp nhận một hoạt động liên quan đến vận đơn hoặc kiện hàng, lịch sử tra cứu có thể xuất hiện thêm một mốc tương ứng.",
          "Với vận đơn nhiều kiện, trạng thái tổng thể và trạng thái từng kiện có thể khác nhau trong một khoảng thời gian. Vì vậy cần kiểm tra đúng phạm vi mà màn hình tra cứu đang hiển thị trước khi kết luận toàn bộ vận đơn đã hoàn thành một chặng.",
        ],
      },
      {
        heading: "Ba nhóm mốc hành trình quan trọng",
        paragraphs: [
          "Tên trạng thái cụ thể có thể thay đổi theo quy trình, nhưng người gửi có thể đọc hành trình theo ba nhóm lớn để hiểu kiện đang ở giai đoạn nào.",
        ],
        bullets: [
          "Tiếp nhận: yêu cầu đã được tạo, chuẩn bị bàn giao hoặc kiện đã được Pavex ghi nhận tại điểm đầu.",
          "Trung chuyển: kiện đang được phân loại, gom tuyến hoặc di chuyển giữa các hub trong mạng lưới.",
          "Phân phối: kiện đã đến khu vực nhận và đang được sắp xếp giao, giao lại, hoàn hoặc cập nhật kết quả cuối.",
        ],
      },
      {
        heading: "Vì sao có thời gian chưa thấy mốc mới?",
        paragraphs: [
          "Không phải mọi phút trong hành trình đều phát sinh một trạng thái mới. Khi kiện đang di chuyển giữa hai điểm khai thác, mốc tiếp theo thường chỉ xuất hiện khi có hoạt động được hệ thống ghi nhận tại chặng kế tiếp.",
          "Khoảng thời gian không cập nhật cần được đọc cùng thời gian dự kiến và mốc gần nhất. Một vận đơn vừa rời hub gửi khác với một vận đơn đã ở trạng thái chờ xử lý quá lâu so với dự kiến.",
        ],
      },
      {
        heading: "Cách đọc một mốc trạng thái hữu ích hơn",
        paragraphs: [
          "Đừng chỉ nhìn tên trạng thái. Hãy xem thời gian, vị trí hoặc hub liên quan nếu giao diện có hiển thị, sau đó so sánh với mốc ngay trước đó. Chuỗi sự kiện cho biết nhiều hơn một dòng trạng thái đứng riêng lẻ.",
        ],
        bullets: [
          "Mốc mới nhất xảy ra lúc nào?",
          "Mốc trước đó thuộc giai đoạn tiếp nhận, trung chuyển hay phân phối?",
          "Có dấu hiệu cần bổ sung địa chỉ hoặc phối hợp với người nhận không?",
          "Thời gian dự kiến hiện tại còn phù hợp với hành trình không?",
        ],
      },
      {
        heading: "Khi nào nên gửi yêu cầu hỗ trợ?",
        paragraphs: [
          "Nên liên hệ khi hành trình vượt đáng kể thời gian dự kiến, trạng thái không phù hợp với việc bàn giao thực tế, thông tin người nhận cần được xác minh hoặc bạn có bằng chứng cho thấy kiện hàng đã xảy ra vấn đề.",
          "Khi gửi yêu cầu, luôn cung cấp mã PAVEX, mốc gần nhất và mô tả ngắn điều bạn mong đợi. Nếu vấn đề liên quan tình trạng hàng hóa, giữ lại bao bì và hình ảnh để tránh mất dữ liệu đối soát.",
        ],
      },
    ],
    faqs: [
      {
        question: "Mã vận đơn có giống mã của từng kiện không?",
        answer:
          "Một vận đơn có thể gồm nhiều kiện nên phạm vi mã và cách hiển thị có thể khác nhau. Hãy kiểm tra nhãn và màn hình tra cứu để biết bạn đang xem toàn vận đơn hay một kiện cụ thể.",
      },
      {
        question: "Không có trạng thái mới trong vài giờ có phải là thất lạc không?",
        answer:
          "Không. Kiện có thể đang ở giữa hai chặng chưa phát sinh mốc ghi nhận mới. Cần đọc cùng thời gian dự kiến và mốc gần nhất.",
      },
      {
        question: "Tra cứu không ra mã PAVEX thì làm gì?",
        answer:
          "Kiểm tra lại ký tự, tránh khoảng trắng thừa và xác nhận mã từ nguồn tạo vận đơn. Nếu vẫn không có dữ liệu, liên hệ hỗ trợ kèm thông tin bàn giao liên quan.",
      },
    ],
  },
  {
    slug: "vi-sao-trang-thai-van-don-chua-cap-nhat",
    title: "Vì sao trạng thái vận đơn chưa cập nhật và nên kiểm tra gì trước?",
    excerpt:
      "Một checklist thực tế khi hành trình chưa có mốc mới: kiểm tra mã, thời điểm bàn giao, chặng đang di chuyển và dấu hiệu cần hỗ trợ.",
    category: "operations",
    publishedAt: "2026-08-21",
    updatedAt: "2026-08-21",
    author: "Đội ngũ hỗ trợ Pavex",
    readingMinutes: 7,
    featured: false,
    keywords: [
      "vận đơn chưa cập nhật",
      "đơn hàng không cập nhật trạng thái",
      "tra cứu vận đơn",
    ],
    takeaways: [
      "Hành trình chỉ thay đổi khi có mốc mới được hệ thống ghi nhận, không phải theo từng phút di chuyển.",
      "Trước khi liên hệ, kiểm tra đúng mã, thời điểm bàn giao và mốc gần nhất.",
      "Nếu có dấu hiệu bất thường, gửi một yêu cầu duy nhất với đủ dữ liệu sẽ dễ đối soát hơn nhiều yêu cầu thiếu thông tin.",
    ],
    sections: [
      {
        heading: "Trạng thái vận đơn không phải định vị thời gian thực",
        paragraphs: [
          "Trang tra cứu thể hiện các sự kiện đã được hệ thống ghi nhận trong hành trình. Giữa hai sự kiện, kiện hàng có thể đang di chuyển hoặc chờ xử lý mà chưa có dữ liệu mới để hiển thị.",
          "Vì vậy việc vài giờ chưa có mốc mới cần được đánh giá theo bối cảnh, thay vì chỉ dựa vào tần suất làm mới trang tra cứu.",
        ],
      },
      {
        heading: "Bước 1: kiểm tra lại mã và phạm vi tra cứu",
        paragraphs: [
          "Sao chép lại mã từ nhãn hoặc thông tin vận đơn, loại bỏ khoảng trắng thừa và xác định bạn đang tra toàn vận đơn hay một kiện trong vận đơn nhiều kiện.",
          "Nếu người gửi vừa mới tạo yêu cầu nhưng chưa bàn giao kiện, hệ thống có thể chưa có mốc khai thác vật lý nào ngoài dữ liệu tạo vận đơn.",
        ],
      },
      {
        heading: "Bước 2: đọc mốc gần nhất thay vì chỉ nhìn thời gian",
        paragraphs: [
          "Mốc gần nhất cho biết kiện đang ở giai đoạn nào. Nếu vừa rời một hub để trung chuyển, khoảng chờ trước mốc tiếp theo có ý nghĩa khác với trường hợp kiện đã đến khu vực nhận nhưng chưa có kết quả phân phối.",
        ],
        bullets: [
          "Ghi lại thời gian của mốc gần nhất.",
          "Ghi lại hub hoặc khu vực nếu có hiển thị.",
          "So sánh với thời gian dự kiến trên cùng vận đơn.",
          "Kiểm tra xem có thông báo cần bổ sung thông tin hay không.",
        ],
      },
      {
        heading: "Bước 3: xác minh với người gửi hoặc người nhận khi cần",
        paragraphs: [
          "Một số tình huống thực tế có thể đã thay đổi nhưng chưa được bạn biết, chẳng hạn thời điểm bàn giao thực tế khác kế hoạch hoặc người nhận đã được liên hệ để xác minh địa chỉ. Trao đổi ngắn với bên còn lại có thể loại bỏ nhiều giả định trước khi mở yêu cầu hỗ trợ.",
        ],
      },
      {
        heading: "Khi nào nên liên hệ Pavex?",
        paragraphs: [
          "Hãy liên hệ khi thời gian dự kiến đã vượt đáng kể, mốc gần nhất không phù hợp với bàn giao thực tế, có thông báo bất thường hoặc bạn cần điều chỉnh thông tin mà giao diện tự phục vụ không hỗ trợ.",
          "Nội dung nên gồm mã PAVEX, mốc gần nhất, thời điểm bạn kiểm tra và mô tả ngắn vấn đề. Tránh gửi nhiều yêu cầu giống nhau vì có thể làm việc đối chiếu bị phân tán.",
        ],
      },
    ],
    faqs: [
      {
        question: "Làm mới trang liên tục có giúp trạng thái cập nhật nhanh hơn không?",
        answer:
          "Không. Trạng thái chỉ thay đổi khi hệ thống ghi nhận sự kiện mới của kiện hàng; tải lại trang không tạo thêm mốc hành trình.",
      },
      {
        question: "Có nên tạo lại vận đơn nếu mã cũ chưa cập nhật không?",
        answer:
          "Không nên tạo vận đơn mới chỉ vì chậm cập nhật. Trước hết hãy xác minh vận đơn cũ và liên hệ hỗ trợ nếu dữ liệu không khớp với việc bàn giao thực tế.",
      },
    ],
  },
  {
    slug: "trong-luong-quy-doi-va-cach-tinh-cuoc",
    title: "Trọng lượng quy đổi ảnh hưởng cước vận chuyển thế nào?",
    excerpt:
      "Phân biệt trọng lượng thực và trọng lượng thể tích, hiểu vì sao bao bì ảnh hưởng báo giá và cách chuẩn bị số đo đáng tin cậy hơn.",
    category: "pricing",
    publishedAt: "2026-08-12",
    updatedAt: "2026-08-20",
    author: "Đội ngũ sản phẩm Pavex",
    readingMinutes: 9,
    featured: true,
    keywords: ["trọng lượng quy đổi", "trọng lượng thể tích", "tính cước vận chuyển"],
    takeaways: [
      "Cân kiện sau khi đóng gói và đo ba chiều ở điểm lớn nhất của bao bì ngoài.",
      "Kiện nhẹ nhưng cồng kềnh vẫn tiêu tốn không gian khai thác, vì vậy kích thước có thể ảnh hưởng trọng lượng tính cước.",
      "Bao bì vừa vặn giúp dữ liệu báo giá sát hơn nhưng không nên đánh đổi lớp bảo vệ cần thiết.",
    ],
    sections: [
      {
        heading: "Vì sao kiện nhẹ vẫn có thể chiếm nhiều năng lực vận chuyển?",
        paragraphs: [
          "Xe vận chuyển và khu vực phân loại bị giới hạn cả về khối lượng lẫn không gian. Một thùng hàng lớn nhưng nhẹ vẫn chiếm thể tích có thể dùng cho nhiều kiện nhỏ hơn.",
          "Vì vậy hệ thống có thể cần so sánh trọng lượng thực với trọng lượng được suy ra từ kích thước theo quy tắc của dịch vụ. Giá trị được dùng để tính cước phải dựa trên công thức và điều kiện hiển thị tại thời điểm báo giá.",
        ],
      },
      {
        heading: "Trọng lượng thực nên được cân lúc nào?",
        paragraphs: [
          "Cân sau khi đã đóng gói hoàn chỉnh, bao gồm hộp, vật liệu chèn, túi bảo vệ và phụ kiện đi cùng. Cân sản phẩm trần rồi dùng số đó để báo giá thường làm dữ liệu thấp hơn thực tế bàn giao.",
        ],
      },
      {
        heading: "Cách đo kích thước đáng tin cậy",
        paragraphs: [
          "Chiều dài, rộng và cao cần đo ở điểm lớn nhất của bao bì ngoài. Nếu thùng bị phồng, méo hoặc có phần nhô ra, số đo cần phản ánh kích thước thực tế mà kiện chiếm trong quá trình xếp dỡ.",
        ],
        bullets: [
          "Dùng cùng một đơn vị cho cả ba chiều.",
          "Đo sau khi đã đóng và niêm phong kiện.",
          "Khai báo từng kiện riêng thay vì cộng kích thước nhiều kiện thành một kiện giả định.",
          "Kiểm tra lại số liệu trước khi xác nhận báo giá.",
        ],
      },
      {
        heading: "Vì sao báo giá và cước đối soát có thể khác nhau?",
        paragraphs: [
          "Báo giá ban đầu dựa trên thông tin người gửi khai báo. Khi kiện được cân đo hoặc điều kiện thực tế khác dữ liệu ban đầu, hệ thống có thể cần điều chỉnh trọng lượng tính cước, vùng phục vụ, dịch vụ hoặc phụ phí liên quan.",
          "Điểm quan trọng là có thể giải thích phần chênh lệch bằng dữ liệu, thay vì chỉ so sánh hai con số tổng cuối cùng.",
        ],
      },
      {
        heading: "Tối ưu bao bì mà không làm giảm an toàn",
        paragraphs: [
          "Tối ưu bao bì không có nghĩa là dùng thùng mỏng hơn hoặc bỏ vật liệu chống sốc. Mục tiêu là chọn hộp vừa với sản phẩm sau khi bọc, hạn chế khoảng rỗng không cần thiết và phân bổ trọng lượng hợp lý.",
          "Nếu phải chọn giữa một bao bì nhỏ nhưng không đủ bảo vệ và một bao bì lớn hơn nhưng giữ hàng ổn định, an toàn kiện hàng vẫn là ưu tiên trước.",
        ],
      },
    ],
    faqs: [
      {
        question: "Nên cân sản phẩm trước hay sau khi đóng gói?",
        answer:
          "Nên cân sau khi đóng gói hoàn chỉnh vì bao bì và vật liệu chèn cũng là một phần trọng lượng thực tế của kiện.",
      },
      {
        question: "Tại sao thùng lớn có thể làm báo giá tăng dù hàng rất nhẹ?",
        answer:
          "Vì kiện cồng kềnh vẫn sử dụng không gian khai thác. Kích thước có thể được dùng để xác định một trọng lượng quy đổi theo quy tắc dịch vụ.",
      },
    ],
  },
  {
    slug: "cod-la-gi-va-can-khai-bao-gi",
    title: "COD là gì và người gửi cần khai báo gì trước khi tạo vận đơn?",
    excerpt:
      "Hiểu vai trò của khoản thu hộ, cách kiểm tra số tiền cần thu và vì sao COD không nên bị nhầm với giá trị hàng hóa hay mức bồi thường.",
    category: "pricing",
    publishedAt: "2026-08-19",
    updatedAt: "2026-08-19",
    author: "Đội ngũ sản phẩm Pavex",
    readingMinutes: 7,
    featured: false,
    keywords: ["COD là gì", "phí COD", "thu hộ khi giao hàng", "khai báo COD"],
    takeaways: [
      "COD là khoản tiền cần thu từ người nhận theo yêu cầu của người gửi.",
      "Số tiền COD, giá trị hàng hóa và phạm vi bồi thường là các khái niệm khác nhau.",
      "Kiểm tra lại số tiền cần thu trước khi xác nhận vận đơn để giảm tranh chấp khi giao.",
    ],
    sections: [
      {
        heading: "COD trong một vận đơn là gì?",
        paragraphs: [
          "COD là khoản thu hộ được gắn với yêu cầu giao hàng khi người gửi cần Pavex thu một số tiền từ người nhận. Khoản này cần được khai báo rõ trong quá trình tạo vận đơn để hệ thống và người giao biết yêu cầu thanh toán liên quan.",
          "COD là dữ liệu tài chính của giao dịch giao nhận, không phải mô tả giá trị nội tại của kiện hàng.",
        ],
      },
      {
        heading: "Ba con số không nên nhầm với nhau",
        paragraphs: [
          "Trong một đơn hàng có thể đồng thời xuất hiện số tiền COD, giá trị hàng hóa và cước vận chuyển. Chúng phục vụ ba mục đích khác nhau nên không nên dùng một con số thay cho con số còn lại.",
        ],
        bullets: [
          "COD: số tiền yêu cầu thu từ người nhận.",
          "Giá trị hàng hóa: dữ liệu mô tả giá trị của nội dung gửi khi cần khai báo.",
          "Cước vận chuyển: chi phí dịch vụ được tính từ tuyến, kiện hàng và các yếu tố liên quan.",
        ],
      },
      {
        heading: "Checklist trước khi nhập số tiền COD",
        paragraphs: [
          "Đối chiếu đơn hàng gốc và xác nhận người nhận đã biết hình thức thanh toán. Sai một chữ số ở bước tạo vận đơn có thể dẫn đến việc người nhận từ chối thanh toán hoặc người gửi phải yêu cầu điều chỉnh sau đó.",
        ],
        bullets: [
          "Kiểm tra số tiền trên đơn bán hàng hoặc thỏa thuận với người nhận.",
          "Không cộng thêm khoản chưa được người nhận biết vào COD.",
          "Phân biệt tiền hàng với phí giao mà merchant tự thỏa thuận với khách.",
          "Xem lại toàn bộ thông tin trước khi xác nhận tạo vận đơn.",
        ],
      },
      {
        heading: "COD có làm thay đổi cước không?",
        paragraphs: [
          "Nếu dịch vụ có phí hoặc điều kiện liên quan đến thu hộ, công cụ báo giá cần phản ánh phần này trong chi tiết giá tại thời điểm yêu cầu. Vì vậy hãy nhập COD trước khi so sánh tổng cước thay vì thêm sau khi đã quyết định dịch vụ.",
        ],
      },
      {
        heading: "Khi số tiền cần thu thay đổi",
        paragraphs: [
          "Khả năng chỉnh sửa phụ thuộc trạng thái của vận đơn. Nếu kiện đã bước vào khai thác, không nên tự tạo một vận đơn khác chỉ để đổi COD. Hãy kiểm tra chức năng hiện có hoặc liên hệ hỗ trợ để biết hướng xử lý phù hợp.",
        ],
      },
    ],
    faqs: [
      {
        question: "COD có phải là giá trị bảo hiểm của kiện hàng không?",
        answer:
          "Không. COD là khoản thu hộ. Giá trị hàng hóa và căn cứ bồi thường cần được xem theo thông tin khai báo cùng điều khoản dịch vụ áp dụng.",
      },
      {
        question: "Có nên nhập COD bằng tổng giá trị hàng hóa không?",
        answer:
          "Chỉ khi đó đúng là số tiền người nhận phải thanh toán. Hai con số có thể giống nhau trong một số giao dịch nhưng không phải cùng một khái niệm.",
      },
    ],
  },
  {
    slug: "gui-nhieu-kien-trong-mot-van-don",
    title: "Gửi nhiều kiện trong một vận đơn: cách khai báo để dễ theo dõi",
    excerpt:
      "Khi một đơn hàng cần nhiều thùng, hãy tách đúng dữ liệu từng kiện để báo giá, cân đo và theo dõi hành trình rõ ràng hơn.",
    category: "guide",
    publishedAt: "2026-08-17",
    updatedAt: "2026-08-17",
    author: "Đội ngũ sản phẩm Pavex",
    readingMinutes: 8,
    featured: false,
    keywords: ["vận đơn nhiều kiện", "gửi nhiều thùng", "khai báo kiện hàng"],
    takeaways: [
      "Mỗi thùng vật lý nên có dữ liệu cân đo riêng thay vì gộp thành một kiện ảo.",
      "Đánh dấu kiện rõ ràng giúp đối chiếu khi các kiện không cùng xuất hiện ở một mốc trong thời gian ngắn.",
      "Nội dung khai báo nên đủ để phân biệt các kiện mà không ghi thông tin nhạy cảm lên mặt ngoài bao bì.",
    ],
    sections: [
      {
        heading: "Khi nào một vận đơn cần nhiều kiện?",
        paragraphs: [
          "Một đơn hàng có thể được chia thành nhiều thùng vì giới hạn kích thước, trọng lượng, yêu cầu bảo vệ hoặc vì các nhóm sản phẩm cần cách đóng gói khác nhau. Việc chia kiện hợp lý giúp mỗi thùng ổn định hơn trong quá trình xếp dỡ.",
        ],
      },
      {
        heading: "Không gộp trọng lượng và kích thước theo cách thủ công",
        paragraphs: [
          "Nếu có ba thùng, hãy khai báo ba kiện với số đo của từng thùng. Việc cộng tổng chiều dài, rộng hoặc cao rồi tạo một kiện giả định không phản ánh không gian thực tế và có thể làm báo giá sai lệch.",
        ],
      },
      {
        heading: "Cách đặt nội dung để dễ đối chiếu",
        paragraphs: [
          "Mô tả nội dung mỗi kiện đủ rõ để người gửi nhận ra khi cần kiểm tra, ví dụ theo nhóm sản phẩm hoặc số thứ tự kiện. Tránh ghi dữ liệu nhạy cảm không cần thiết lên mặt ngoài bao bì.",
        ],
        bullets: [
          "Đánh số kiện theo thứ tự 1/3, 2/3, 3/3 nếu quy trình cho phép.",
          "Giữ ảnh từng kiện sau khi đóng gói và trước khi bàn giao.",
          "Đảm bảo mỗi nhãn tương ứng đúng với kiện đã khai báo.",
        ],
      },
      {
        heading: "Vì sao trạng thái các kiện có thể lệch nhau trong thời gian ngắn?",
        paragraphs: [
          "Các kiện trong cùng vận đơn vẫn là những đơn vị vật lý riêng. Ở một số thời điểm, mốc quét có thể được ghi nhận cho từng kiện không hoàn toàn đồng thời. Điều này không tự động có nghĩa là các kiện đã bị tách khỏi vận đơn.",
          "Khi tra cứu, hãy xem cả trạng thái tổng thể và phạm vi từng kiện nếu giao diện cung cấp thông tin đó.",
        ],
      },
      {
        heading: "Checklist trước khi bàn giao vận đơn nhiều kiện",
        paragraphs: [
          "Dành một phút kiểm tra chéo giữa dữ liệu trên hệ thống và các thùng thực tế có thể tránh nhiều lỗi khó sửa khi kiện đã rời điểm gửi.",
        ],
        bullets: [
          "Số kiện trên hệ thống khớp số thùng thực tế.",
          "Mỗi kiện có trọng lượng và kích thước riêng.",
          "Nhãn đúng kiện, phẳng và dễ quét.",
          "Không còn nhãn cũ gây nhầm lẫn.",
          "Ảnh bàn giao thể hiện đủ số kiện.",
        ],
      },
    ],
    faqs: [
      {
        question: "Có nên dán cùng một nhãn lên nhiều thùng không?",
        answer:
          "Không nên tự nhân bản nhãn nếu hệ thống không hướng dẫn như vậy. Mỗi kiện cần được nhận diện đúng theo dữ liệu được tạo cho vận đơn.",
      },
      {
        question: "Một kiện cập nhật chậm hơn các kiện còn lại có bất thường không?",
        answer:
          "Không nhất thiết. Hãy xem mốc cụ thể của từng kiện và thời gian dự kiến trước khi kết luận có vấn đề.",
      },
    ],
  },
  {
    slug: "dong-goi-thiet-bi-dien-tu-an-toan",
    title: "Hướng dẫn đóng gói thiết bị điện tử an toàn",
    excerpt:
      "Chuẩn bị thiết bị, tách phụ kiện, tạo lớp đệm và cố định trong thùng để giảm rủi ro va đập trong quá trình khai thác.",
    category: "guide",
    publishedAt: "2026-08-05",
    updatedAt: "2026-08-20",
    author: "Đội ngũ vận hành Pavex",
    readingMinutes: 10,
    featured: false,
    keywords: ["đóng gói điện tử", "gửi laptop", "gửi điện thoại"],
    takeaways: [
      "Tắt thiết bị, tách phụ kiện rời và kiểm tra tình trạng trước khi đóng gói.",
      "Mục tiêu là ngăn thiết bị dịch chuyển, va trực tiếp vào thành thùng hoặc va với phụ kiện cứng.",
      "Ảnh trước và sau khi đóng gói là dữ liệu hữu ích nếu cần đối soát tình trạng bàn giao.",
    ],
    sections: [
      {
        heading: "Chuẩn bị thiết bị trước khi bọc",
        paragraphs: [
          "Tắt nguồn hoàn toàn, tháo phụ kiện rời nếu thiết kế cho phép và sao lưu dữ liệu quan trọng. Với thiết bị có pin, kiểm tra tình trạng bên ngoài và điều kiện tiếp nhận của dịch vụ trước khi tạo vận đơn.",
          "Nếu thiết bị có dấu hiệu hư hỏng bất thường, không nên tự gửi như một kiện thông thường. Hãy liên hệ hỗ trợ để xác minh điều kiện tiếp nhận phù hợp.",
        ],
      },
      {
        heading: "Tách phụ kiện khỏi bề mặt thiết bị",
        paragraphs: [
          "Cáp sạc, adapter, bút cảm ứng hoặc linh kiện cứng có thể gây trầy và tạo điểm va đập nếu đặt trực tiếp cạnh màn hình hoặc thân máy. Từng phần nên được bọc và cố định riêng trong cùng thùng nếu gửi chung.",
        ],
      },
      {
        heading: "Tạo ba lớp bảo vệ",
        paragraphs: [
          "Lớp tiếp xúc giúp hạn chế trầy xước, lớp đệm hấp thụ va đập và thùng ngoài tạo cấu trúc chịu lực. Ưu tiên hộp carton cứng có kích thước phù hợp với sản phẩm sau khi bọc.",
        ],
        bullets: [
          "Bọc bề mặt bằng vật liệu mềm không gây trầy.",
          "Dùng vật liệu đệm bao quanh tất cả các phía.",
          "Không để góc thiết bị chạm trực tiếp thành thùng.",
          "Lắc nhẹ thùng để kiểm tra thiết bị không còn di chuyển tự do bên trong.",
        ],
      },
      {
        heading: "Niêm phong và đặt nhãn",
        paragraphs: [
          "Dán kín các đường ghép của thùng bằng băng keo phù hợp. Nhãn vận đơn cần ở bề mặt phẳng, không gấp qua cạnh và không bị che phần mã cần quét.",
          "Gỡ hoặc che hoàn toàn nhãn vận chuyển cũ để tránh hệ thống và người xử lý nhìn thấy hai mã khác nhau trên cùng một kiện.",
        ],
      },
      {
        heading: "Ghi nhận tình trạng trước khi bàn giao",
        paragraphs: [
          "Chụp ảnh thiết bị, phụ kiện, các lớp đóng gói và thùng sau khi niêm phong. Không cần công khai dữ liệu cá nhân trên ảnh; mục đích là chứng minh tình trạng vật lý và cách đóng gói tại thời điểm bàn giao.",
        ],
      },
    ],
    faqs: [
      {
        question: "Có nên để sạc và thiết bị trong cùng một ngăn không?",
        answer:
          "Nếu gửi chung, nên bọc và cố định phụ kiện riêng để vật cứng không va trực tiếp vào thiết bị trong quá trình rung lắc.",
      },
      {
        question: "Hộp gốc của thiết bị có đủ để gửi không?",
        answer:
          "Hộp gốc có thể là một lớp bảo vệ nhưng vẫn cần đánh giá tình trạng hộp và yêu cầu bao bì ngoài. Không nên mặc định hộp bán lẻ luôn đủ cho quá trình vận chuyển.",
      },
    ],
  },
  {
    slug: "checklist-dia-chi-nguoi-nhan",
    title: "Checklist địa chỉ người nhận trước khi tạo vận đơn",
    excerpt:
      "Chuẩn hóa tên, số điện thoại và địa chỉ giao giúp định tuyến chính xác hơn và giảm các lần xác minh không cần thiết trong chặng cuối.",
    category: "guide",
    publishedAt: "2026-08-10",
    updatedAt: "2026-08-18",
    author: "Đội ngũ sản phẩm Pavex",
    readingMinutes: 7,
    featured: false,
    keywords: ["địa chỉ người nhận", "ghi địa chỉ giao hàng", "tạo vận đơn"],
    takeaways: [
      "Địa chỉ nên đủ chi tiết để xác định đúng khu vực và điểm giao, không chỉ có tên tỉnh/thành.",
      "Số điện thoại cần là số mà người nhận thực sự có thể dùng để phối hợp giao hàng.",
      "Lưu địa chỉ thường dùng giúp giảm lỗi nhập lại, nhưng vẫn cần kiểm tra trước mỗi vận đơn.",
    ],
    sections: [
      {
        heading: "Vì sao địa chỉ là dữ liệu vận hành quan trọng?",
        paragraphs: [
          "Địa chỉ không chỉ để người giao tìm điểm đến. Dữ liệu khu vực còn có thể ảnh hưởng việc xác định vùng phục vụ, hub liên quan, báo giá và chặng phân phối cuối.",
          "Một địa chỉ thiếu phường/xã, số nhà hoặc thông tin tòa nhà có thể vẫn đọc được bằng mắt nhưng khó xử lý nhất quán trong hệ thống.",
        ],
      },
      {
        heading: "Thông tin tối thiểu nên kiểm tra",
        paragraphs: [
          "Trước khi tạo vận đơn, đối chiếu lại thông tin với người nhận thay vì dựa trên địa chỉ từ đơn hàng cũ nếu đã lâu không sử dụng.",
        ],
        bullets: [
          "Họ tên hoặc tên người liên hệ phù hợp với điểm nhận.",
          "Số điện thoại có thể liên lạc trong thời gian giao dự kiến.",
          "Số nhà, tên đường hoặc thông tin khu vực đủ để nhận diện địa điểm.",
          "Phường/xã, quận/huyện và tỉnh/thành đúng với địa chỉ thực tế.",
          "Ghi chú tòa nhà, cổng, tầng hoặc giờ nhận nếu thực sự cần cho việc giao.",
        ],
      },
      {
        heading: "Đừng đưa thông tin nhạy cảm vào phần ghi chú",
        paragraphs: [
          "Ghi chú giao hàng chỉ nên chứa dữ liệu cần thiết để tìm và bàn giao đúng điểm. Không nên ghi mật khẩu tài khoản, mã xác thực, thông tin thanh toán bí mật hoặc dữ liệu cá nhân không liên quan.",
        ],
      },
      {
        heading: "Địa chỉ thường dùng vẫn cần được kiểm tra lại",
        paragraphs: [
          "Sổ địa chỉ giúp giảm thao tác nhập lại nhưng địa chỉ thực tế có thể thay đổi theo thời gian. Với merchant, việc kiểm tra dữ liệu trước khi tạo mỗi vận đơn đặc biệt quan trọng khi đơn đến từ nhiều kênh bán hàng.",
        ],
      },
      {
        heading: "Nếu địa chỉ thay đổi sau khi tạo vận đơn",
        paragraphs: [
          "Khả năng chỉnh sửa phụ thuộc trạng thái hiện tại. Khi kiện đã được tiếp nhận, thay đổi địa chỉ có thể ảnh hưởng định tuyến và cước. Hãy dùng chức năng được cung cấp hoặc liên hệ hỗ trợ thay vì tự giả định thay đổi đã có hiệu lực.",
        ],
      },
    ],
    faqs: [
      {
        question: "Có cần ghi landmark trong địa chỉ không?",
        answer:
          "Chỉ nên thêm khi thông tin đó thực sự giúp nhận diện điểm giao và không thay thế phần địa chỉ hành chính cần thiết.",
      },
      {
        question: "Có thể dùng một số điện thoại cho nhiều người nhận không?",
        answer:
          "Về dữ liệu, điều quan trọng là số đó phải liên lạc được với người có thể phối hợp giao cho đúng vận đơn. Với đơn bán hàng, nên ưu tiên thông tin người nhận thực tế.",
      },
    ],
  },
  {
    slug: "hub-trong-hanh-trinh-giao-van",
    title: "Hub tham gia vào hành trình giao vận như thế nào?",
    excerpt:
      "Tìm hiểu vai trò của hub gửi, hub nhận và điểm trung chuyển, cùng lý do tuyến thực tế không chỉ phụ thuộc khoảng cách trên bản đồ.",
    category: "operations",
    publishedAt: "2026-07-29",
    updatedAt: "2026-08-18",
    author: "Đội ngũ mạng lưới Pavex",
    readingMinutes: 8,
    featured: false,
    keywords: ["hub giao vận", "trung tâm khai thác", "tuyến trung chuyển"],
    takeaways: [
      "Hub là điểm khai thác trong mạng lưới, không chỉ là một địa chỉ trên bản đồ.",
      "Hub gần nhất chưa chắc là hub được gán cho một vận đơn cụ thể.",
      "Danh bạ hub giúp hiểu mạng lưới nhưng không đồng nghĩa mọi hub đều là điểm giao dịch trực tiếp.",
    ],
    sections: [
      {
        heading: "Hub không chỉ là một địa chỉ",
        paragraphs: [
          "Trong vận hành giao vận, hub là điểm tiếp nhận, phân loại, quét kiện và bàn giao trách nhiệm giữa các chặng. Mỗi hoạt động được ghi nhận tại hub giúp hệ thống xác định kiện đã đến đâu và đang thuộc phần nào của hành trình.",
        ],
      },
      {
        heading: "Hub gửi, hub nhận và hub trung chuyển",
        paragraphs: [
          "Hub gửi được chọn từ khu vực lấy hàng; hub nhận phục vụ khu vực giao. Nếu hai khu vực không có tuyến trực tiếp phù hợp, kiện có thể đi qua một hoặc nhiều điểm trung chuyển.",
          "Số chặng thực tế không phải một giá trị cố định cho mọi vận đơn cùng tỉnh/thành. Tuyến còn phụ thuộc dịch vụ, vùng phục vụ và năng lực mạng lưới tại thời điểm xử lý.",
        ],
      },
      {
        heading: "Vì sao hub gần nhất chưa chắc được chọn?",
        paragraphs: [
          "Khoảng cách địa lý chỉ là một phần của bài toán. Một hub có thể gần địa chỉ nhưng không phục vụ đúng luồng, không phải điểm tiếp nhận công khai hoặc không nằm trên tuyến phù hợp với vận đơn đó.",
        ],
      },
      {
        heading: "Mốc hub giúp đọc lịch sử vận đơn như thế nào?",
        paragraphs: [
          "Khi lịch sử có thông tin hub, bạn có thể dùng nó để hiểu kiện vừa được tiếp nhận ở đâu, đang trung chuyển hay đã đến khu vực nhận. Tuy nhiên không nên tự suy ra thời gian giao chính xác chỉ từ tên hub.",
        ],
      },
      {
        heading: "Dùng danh bạ hub đúng mục đích",
        paragraphs: [
          "Danh bạ công khai giúp tìm tên, mã và địa chỉ cơ bản của hub đang hoạt động. Thông tin này hữu ích để hiểu mốc hành trình hoặc xác định khu vực khai thác.",
          "Không nên tự mang hàng đến mọi hub tìm thấy trên danh bạ. Một số điểm có thể chỉ thực hiện khai thác nội bộ và không có chức năng giao dịch trực tiếp với khách hàng.",
        ],
      },
    ],
    faqs: [
      {
        question: "Kiện đi qua nhiều hub có phải là đi sai tuyến không?",
        answer:
          "Không nhất thiết. Tuyến có thể cần trung chuyển qua nhiều điểm để kết nối vùng gửi và vùng nhận theo mạng lưới đang hoạt động.",
      },
      {
        question: "Có thể tự chọn hub trung chuyển không?",
        answer:
          "Tuyến khai thác thường được hệ thống xác định từ địa chỉ, dịch vụ và điều kiện mạng lưới; người gửi không nên tự giả định một hub trung chuyển cụ thể.",
      },
    ],
  },
  {
    slug: "ho-so-khieu-nai-van-don-day-du",
    title: "Một hồ sơ khiếu nại vận đơn đầy đủ cần những gì?",
    excerpt:
      "Danh sách thông tin, hình ảnh và chứng từ nên chuẩn bị trước khi yêu cầu đối soát để giảm việc bổ sung hồ sơ nhiều lần.",
    category: "policy",
    publishedAt: "2026-07-22",
    updatedAt: "2026-08-18",
    author: "Đội ngũ hỗ trợ Pavex",
    readingMinutes: 9,
    featured: false,
    keywords: ["khiếu nại vận đơn", "bồi thường giao hàng", "hồ sơ đối soát"],
    takeaways: [
      "Mã vận đơn, mô tả sự việc và mốc phát hiện là phần nền của mọi yêu cầu đối soát.",
      "Ảnh bao bì, nhãn và hàng hóa nên được giữ trong cùng một bộ hồ sơ để thể hiện mối liên hệ.",
      "Giá trị khai báo hoặc COD không tự động quyết định mức bồi thường; kết quả còn phụ thuộc căn cứ và điều khoản áp dụng.",
    ],
    sections: [
      {
        heading: "Bắt đầu bằng một mô tả có thể đối chiếu",
        paragraphs: [
          "Nội dung khiếu nại nên nêu mã PAVEX, thời điểm phát hiện, trạng thái mong đợi và trạng thái thực tế. Tránh chỉ ghi mô tả chung như “hàng bị lỗi” vì không đủ để xác định mốc cần đối soát.",
          "Nếu vận đơn có nhiều kiện, ghi rõ kiện nào liên quan để không phải kiểm tra toàn bộ hành trình khi sự việc chỉ xảy ra với một phần.",
        ],
      },
      {
        heading: "Bằng chứng nên giữ lại ngay khi phát hiện",
        paragraphs: [
          "Hình ảnh cần thể hiện được mối liên hệ giữa hàng hóa, bao bì và nhãn vận đơn. Chụp ở nhiều góc và giữ nguyên bao bì cho đến khi được hướng dẫn tiếp theo.",
        ],
        bullets: [
          "Toàn bộ các mặt của thùng và vị trí nhãn PAVEX.",
          "Lớp chèn lót, cách cố định và vị trí hư hỏng của sản phẩm.",
          "Ảnh cận cảnh vấn đề và ảnh toàn cảnh để xác định vị trí.",
          "Biên nhận bàn giao, trao đổi liên quan và các mốc tra cứu cần đối chiếu.",
        ],
      },
      {
        heading: "Chứng từ giá trị nên thể hiện điều gì?",
        paragraphs: [
          "Hóa đơn, phiếu mua hàng hoặc tài liệu hợp lệ nên giúp nhận diện mặt hàng và giá trị có căn cứ. Nếu chứng từ có nhiều sản phẩm, nên chỉ rõ dòng nào liên quan đến kiện đang khiếu nại.",
          "Không chỉnh sửa chứng từ chỉ để khớp một con số mong muốn. Hồ sơ nhất quán giúp quá trình đối chiếu minh bạch hơn.",
        ],
      },
      {
        heading: "Đối soát hành trình dựa trên nhiều nguồn dữ liệu",
        paragraphs: [
          "Kết quả không nên dựa duy nhất vào một ảnh hoặc một trạng thái. Dữ liệu cân đo, mốc quét, thông tin bàn giao và bằng chứng của các bên cần được xem cùng nhau để xác định sự việc xảy ra ở giai đoạn nào.",
        ],
      },
      {
        heading: "Giá trị khai báo, COD và bồi thường là ba khái niệm khác nhau",
        paragraphs: [
          "Giá trị hàng hóa và COD có thể hỗ trợ việc mô tả giao dịch nhưng không tự động bảo đảm một mức bồi thường tương ứng. Căn cứ xử lý phải dựa trên điều khoản dịch vụ chính thức, hồ sơ hợp lệ và phạm vi trách nhiệm thực tế.",
        ],
      },
    ],
    faqs: [
      {
        question: "Có nên bỏ bao bì sau khi đã chụp ảnh không?",
        answer:
          "Không nên nếu yêu cầu chưa được hướng dẫn xong. Bao bì có thể là một phần quan trọng để đối chiếu cách đóng gói và tình trạng bên ngoài.",
      },
      {
        question: "Ảnh chụp sau khi đã mở kiện có dùng được không?",
        answer:
          "Vẫn có thể hữu ích, nhưng bộ ảnh càng thể hiện được tình trạng lúc nhận, bao bì, nhãn và các lớp bên trong thì càng dễ đối chiếu.",
      },
    ],
  },
  {
    slug: "chuan-bi-kien-hang-truoc-khi-ban-giao",
    title: "Checklist 10 phút trước khi bàn giao kiện hàng",
    excerpt:
      "Một lần kiểm tra cuối về bao bì, nhãn, số kiện, cân đo, địa chỉ và bằng chứng giúp giảm lỗi khó sửa sau khi hàng đã rời điểm gửi.",
    category: "guide",
    publishedAt: "2026-07-20",
    updatedAt: "2026-08-16",
    author: "Đội ngũ vận hành Pavex",
    readingMinutes: 7,
    featured: false,
    keywords: ["checklist gửi hàng", "bàn giao kiện hàng", "chuẩn bị vận đơn"],
    takeaways: [
      "Kiểm tra dữ liệu hệ thống và kiện vật lý trong cùng một lượt trước khi bàn giao.",
      "Nhãn dễ quét, bao bì ổn định và số kiện khớp là ba lỗi đơn giản nhưng đáng kiểm tra nhất.",
      "Ảnh bàn giao nên phục vụ đối chiếu, không cần chứa dữ liệu nhạy cảm ngoài phạm vi vận đơn.",
    ],
    sections: [
      {
        heading: "1. Đối chiếu số kiện thực tế",
        paragraphs: [
          "Đếm lại số thùng, túi hoặc kiện vật lý và so với vận đơn trên hệ thống. Với vận đơn nhiều kiện, kiểm tra từng kiện đã có thông tin riêng và không có thùng nào bị bỏ sót.",
        ],
      },
      {
        heading: "2. Cân đo sau khi đóng gói",
        paragraphs: [
          "Nếu bạn cân trước khi thêm bao bì hoặc thay đổi hộp sau khi báo giá, hãy cập nhật lại số liệu nếu quy trình cho phép. Kích thước nên phản ánh điểm lớn nhất của kiện đã niêm phong.",
        ],
      },
      {
        heading: "3. Kiểm tra nhãn và bề mặt quét",
        paragraphs: [
          "Nhãn cần đúng kiện, bám chắc và nằm trên một mặt phẳng. Gỡ nhãn cũ hoặc mã không còn sử dụng để tránh hai thông tin nhận diện cùng xuất hiện trên một thùng.",
        ],
      },
      {
        heading: "4. Đọc lại địa chỉ và số điện thoại",
        paragraphs: [
          "Xác nhận tên người nhận, số điện thoại và các phần địa chỉ quan trọng. Sai dữ liệu địa chỉ thường khó sửa hơn khi kiện đã bước vào quá trình khai thác.",
        ],
      },
      {
        heading: "5. Chụp bộ ảnh tối thiểu",
        paragraphs: [
          "Ảnh nên thể hiện tình trạng kiện sau khi đóng gói, nhãn và số lượng kiện tại thời điểm bàn giao. Với hàng dễ hư hỏng, có thể chụp thêm các lớp bảo vệ trước khi đóng thùng.",
        ],
      },
      {
        heading: "6. Giữ thông tin bàn giao ở một nơi",
        paragraphs: [
          "Sau khi bàn giao, lưu mã PAVEX và các ảnh liên quan cùng đơn hàng gốc. Khi cần tra cứu hoặc hỗ trợ, bạn sẽ không phải tìm lại dữ liệu từ nhiều cuộc trò chuyện khác nhau.",
        ],
      },
    ],
    faqs: [
      {
        question: "Có cần chụp mọi kiện hàng không?",
        answer:
          "Không phải lúc nào cũng là yêu cầu bắt buộc, nhưng ảnh tình trạng và nhãn là dữ liệu hữu ích để người gửi tự đối chiếu khi phát sinh vấn đề.",
      },
      {
        question: "Nếu cân đo khác báo giá thì nên làm gì?",
        answer:
          "Nếu chưa xác nhận hoặc chưa bàn giao, hãy cập nhật dữ liệu đúng khi giao diện cho phép. Nếu vận đơn đã sang trạng thái khác, kiểm tra hướng dẫn hoặc liên hệ hỗ trợ.",
      },
    ],
  },
  {
    slug: "hang-cam-va-hang-co-dieu-kien",
    title: "Phân biệt hàng cấm và hàng cần điều kiện vận chuyển",
    excerpt:
      "Kiểm tra nhóm hàng không được tiếp nhận và nhóm hàng chỉ có thể gửi khi đáp ứng yêu cầu riêng về khai báo, bao bì hoặc tuyến.",
    category: "policy",
    publishedAt: "2026-07-15",
    updatedAt: "2026-08-16",
    author: "Đội ngũ vận hành Pavex",
    readingMinutes: 8,
    featured: false,
    keywords: ["hàng cấm vận chuyển", "hàng có điều kiện", "điều kiện gửi hàng"],
    takeaways: [
      "Hàng được phép mua bán không đồng nghĩa mọi dịch vụ vận chuyển đều có thể tiếp nhận.",
      "Mô tả hàng hóa cần đủ cụ thể để nhận diện yếu tố rủi ro hoặc yêu cầu đặc biệt.",
      "Khi chưa chắc chắn, xác minh điều kiện trước khi đóng gói và bàn giao thay vì tự suy đoán.",
    ],
    sections: [
      {
        heading: "Hai khái niệm không nên đánh đồng",
        paragraphs: [
          "Hàng cấm là nhóm không được phép vận chuyển theo quy định pháp luật hoặc chính sách dịch vụ. Hàng có điều kiện có thể được tiếp nhận trong một số trường hợp nhưng cần đáp ứng yêu cầu phù hợp về hồ sơ, bao bì, nhãn, tuyến hoặc phương thức xử lý.",
          "Website chỉ có thể cung cấp hướng dẫn tổng quát. Quyết định tiếp nhận cuối cùng cần dựa trên loại hàng cụ thể và quy định đang áp dụng.",
        ],
      },
      {
        heading: "Tên hàng quá chung chung làm tăng rủi ro khai báo sai",
        paragraphs: [
          "Các mô tả như “phụ kiện”, “đồ gia dụng” hoặc “mẫu thử” có thể không đủ để xác định điều kiện tiếp nhận. Người gửi nên mô tả đúng bản chất sản phẩm và các đặc tính liên quan đến an toàn vận chuyển nếu có.",
        ],
      },
      {
        heading: "Những thông tin cần xác minh trước khi tạo vận đơn",
        paragraphs: [
          "Tập trung vào thông tin giúp bộ phận hỗ trợ hoặc quy trình tiếp nhận đánh giá điều kiện, thay vì cố gắng tự phân loại theo một danh sách không đầy đủ.",
        ],
        bullets: [
          "Tên và mục đích sử dụng của sản phẩm.",
          "Tình trạng vật lý và dạng bao bì dự kiến.",
          "Có yêu cầu bảo quản, giấy tờ hoặc xử lý chuyên biệt hay không.",
          "Tuyến gửi và loại dịch vụ dự kiến sử dụng.",
        ],
      },
      {
        heading: "Hàng có điều kiện cần được xác nhận trước",
        paragraphs: [
          "Một sản phẩm có thể được tiếp nhận ở tuyến này nhưng không phù hợp với tuyến khác hoặc cần quy trình riêng. Việc xác minh trước giúp tránh tình trạng đã đóng gói, thanh toán hoặc bàn giao mới phát hiện không đáp ứng điều kiện.",
        ],
      },
      {
        heading: "Khi chưa chắc chắn, không nên tự suy đoán",
        paragraphs: [
          "Danh sách trên website không thể bao phủ mọi sản phẩm và không thay thế quy định pháp luật. Hãy gửi tên hàng, mô tả và thông tin liên quan cho bộ phận hỗ trợ trước khi tạo vận đơn nếu có điểm chưa rõ.",
          "Khai báo trung thực giúp hạn chế từ chối tiếp nhận, hoàn hàng, gián đoạn hành trình và rủi ro an toàn cho các kiện khác.",
        ],
      },
    ],
    faqs: [
      {
        question: "Một mặt hàng hợp pháp có chắc chắn được nhận vận chuyển không?",
        answer:
          "Không. Khả năng tiếp nhận còn phụ thuộc chính sách dịch vụ, tuyến, phương thức vận chuyển và yêu cầu xử lý phù hợp.",
      },
      {
        question: "Danh sách trên website có thay thế tư vấn cho từng mặt hàng không?",
        answer:
          "Không. Đây là hướng dẫn ban đầu. Với hàng có đặc tính đặc biệt hoặc bạn chưa chắc chắn, hãy xác minh trước khi gửi.",
      },
    ],
  },
];

export function getBlogPost(slug: string) {
  return blogPosts.find((post) => post.slug === slug) ?? null;
}

export function getRelatedBlogPosts(post: BlogPost, limit = 3) {
  return [
    ...blogPosts.filter(
      (candidate) =>
        candidate.slug !== post.slug && candidate.category === post.category,
    ),
    ...blogPosts.filter(
      (candidate) =>
        candidate.slug !== post.slug && candidate.category !== post.category,
    ),
  ].slice(0, limit);
}
