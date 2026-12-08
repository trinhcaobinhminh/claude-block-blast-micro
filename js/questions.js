/* ============================================================================
 * Claude Blast · Micro — Microeconomics Pure-Theory Question Bank (Ch. 1–14)
 * Textbook: N. Gregory Mankiw, Principles of Economics (NEU Curriculum)
 * Strict boundary: 13 chapters (Ch. 1–11, 13–14; skips Ch. 12; zero Ch. 15+)
 * Strict mode: 100% pure theory ("thuần lý thuyết"), zero numerical calculations
 * ============================================================================ */

window.MicroBlast = window.MicroBlast || {};

window.MicroBlast.CHAPTERS = [
  {
    id: 'ch01',
    number: 1,
    shortCode: 'Ch.1',
    titleVi: 'Mười nguyên lý của kinh tế học',
    titleEn: 'Ten Principles of Economics',
    group: 'part1'
  },
  {
    id: 'ch02',
    number: 2,
    shortCode: 'Ch.2',
    titleVi: 'Tư duy như một nhà kinh tế học',
    titleEn: 'Thinking Like an Economist',
    group: 'part1'
  },
  {
    id: 'ch03',
    number: 3,
    shortCode: 'Ch.3',
    titleVi: 'Sự phụ thuộc lẫn nhau và lợi ích từ thương mại',
    titleEn: 'Interdependence and the Gains from Trade',
    group: 'part1'
  },
  {
    id: 'ch04',
    number: 4,
    shortCode: 'Ch.4',
    titleVi: 'Các lực lượng thị trường của cung và cầu',
    titleEn: 'The Market Forces of Supply and Demand',
    group: 'part1'
  },
  {
    id: 'ch05',
    number: 5,
    shortCode: 'Ch.5',
    titleVi: 'Độ co giãn và ứng dụng',
    titleEn: 'Elasticity and Its Application',
    group: 'part1'
  },
  {
    id: 'ch06',
    number: 6,
    shortCode: 'Ch.6',
    titleVi: 'Cung, cầu và chính sách của chính phủ',
    titleEn: 'Supply, Demand, and Government Policies',
    group: 'part2'
  },
  {
    id: 'ch07',
    number: 7,
    shortCode: 'Ch.7',
    titleVi: 'Người tiêu dùng, nhà sản xuất và hiệu quả của thị trường',
    titleEn: 'Consumers, Producers, and the Efficiency of Markets',
    group: 'part2'
  },
  {
    id: 'ch08',
    number: 8,
    shortCode: 'Ch.8',
    titleVi: 'Ứng dụng: Chi phí của thuế khóa',
    titleEn: 'Application: The Costs of Taxation',
    group: 'part2'
  },
  {
    id: 'ch09',
    number: 9,
    shortCode: 'Ch.9',
    titleVi: 'Ứng dụng: Thương mại quốc tế',
    titleEn: 'Application: International Trade',
    group: 'part2'
  },
  {
    id: 'ch10',
    number: 10,
    shortCode: 'Ch.10',
    titleVi: 'Ngoại tác',
    titleEn: 'Externalities',
    group: 'part2'
  },
  {
    id: 'ch11',
    number: 11,
    shortCode: 'Ch.11',
    titleVi: 'Hàng hóa công cộng và tài nguyên chung',
    titleEn: 'Public Goods and Common Resources',
    group: 'part2'
  },
  {
    id: 'ch13',
    number: 13,
    shortCode: 'Ch.13',
    titleVi: 'Chi phí sản xuất',
    titleEn: 'The Costs of Production',
    group: 'part3'
  },
  {
    id: 'ch14',
    number: 14,
    shortCode: 'Ch.14',
    titleVi: 'Doanh nghiệp trên thị trường cạnh tranh',
    titleEn: 'Firms in Competitive Markets',
    group: 'part3'
  }
];

window.MicroBlast.SCOPES = [
  {
    id: 'all',
    labelVi: 'Toàn bộ Ch. 1–14',
    labelEn: 'All Chapters (1–14)',
    chapterIds: ['ch01', 'ch02', 'ch03', 'ch04', 'ch05', 'ch06', 'ch07', 'ch08', 'ch09', 'ch10', 'ch11', 'ch13', 'ch14']
  },
  {
    id: 'ch1_5',
    labelVi: 'Nền tảng & Cung cầu (Ch. 1–5)',
    labelEn: 'Foundations & Markets (Ch. 1–5)',
    chapterIds: ['ch01', 'ch02', 'ch03', 'ch04', 'ch05']
  },
  {
    id: 'ch6_11',
    labelVi: 'Chính sách & Khu vực công (Ch. 6–11)',
    labelEn: 'Policies & Public Sector (Ch. 6–11)',
    chapterIds: ['ch06', 'ch07', 'ch08', 'ch09', 'ch10', 'ch11']
  },
  {
    id: 'ch13_14',
    labelVi: 'Chi phí & Cạnh tranh (Ch. 13–14)',
    labelEn: 'Costs & Competition (Ch. 13–14)',
    chapterIds: ['ch13', 'ch14']
  }
];

window.MicroBlast.QUESTIONS = [
  /* ==========================================================================
   * CHAPTER 1: TEN PRINCIPLES OF ECONOMICS (ch01-q1 .. ch01-q5)
   * ========================================================================== */
  {
    id: 'ch01-q1',
    chapterId: 'ch01',
    topicVi: 'Hiệu quả và Bình đẳng',
    topicEn: 'Efficiency vs. Equality',
    questionVi: 'Khi Chính phủ mở rộng các chương trình trợ cấp phúc lợi và tăng thuế thu nhập nhằm phân phối lại thu nhập từ người giàu sang người nghèo, sự đánh đổi kinh tế nào thường nảy sinh?',
    questionEn: 'When a government expands welfare transfers and raises income taxes to redistribute income from the wealthy to the poor, what economic trade-off typically arises?',
    options: [
      {
        vi: 'Mức độ bình đẳng tăng lên nhưng hiệu quả kinh tế giảm xuống do động cơ làm việc và sản xuất bị suy yếu.',
        en: 'Equality increases, but economic efficiency falls because incentives to work and produce are weakened.'
      },
      {
        vi: 'Cả hiệu quả lẫn bình đẳng đều tăng lên đồng thời vì quy mô “chiếc bánh kinh tế” tự động mở rộng.',
        en: 'Both efficiency and equality increase simultaneously because the size of the economic pie automatically expands.'
      },
      {
        vi: 'Hiệu quả kinh tế tăng lên nhờ tổng chi tiêu xã hội cao hơn, nhưng mức độ bình đẳng giữa các thành viên giảm đi.',
        en: 'Economic efficiency rises due to higher aggregate spending, while equality among citizens decreases.'
      },
      {
        vi: 'Tính khan hiếm của nguồn lực biến mất khi Nhà nước trực tiếp điều phối toàn bộ phúc lợi xã hội.',
        en: 'Scarcity of resources disappears once the government directly allocates all social welfare.'
      }
    ],
    answerIndex: 0,
    explanationVi: 'Theo Nguyên lý 1, hiệu quả phản ánh việc tối đa hóa lợi ích từ nguồn lực khan hiếm (kích thước chiếc bánh), còn bình đẳng phản ánh cách chia chiếc bánh đồng đều. Phân phối lại làm giảm phần thưởng cận biên cho nỗ lực làm việc nên thường làm thu hẹp quy mô chiếc bánh.',
    explanationEn: 'Under Principle 1, efficiency refers to getting the most from scarce resources (the size of the pie), while equality refers to uniform distribution (how the pie is divided). Redistributive taxes and transfers reduce work incentives, shrinking the pie.'
  },
  {
    id: 'ch01-q2',
    chapterId: 'ch01',
    topicVi: 'Chi phí cơ hội',
    topicEn: 'Opportunity Cost',
    questionVi: 'Khi xác định chi phí cơ hội của việc theo học đại học thay vì đi làm toàn thời gian, khoản nào sau đây KHÔNG nên được tính vào chi phí cơ hội của lựa chọn đi học?',
    questionEn: 'When evaluating the opportunity cost of attending university rather than working full-time, which item should NOT be counted as part of the opportunity cost of going to college?',
    options: [
      {
        vi: 'Khoản tiền lương mà sinh viên có thể kiếm được nếu chọn đi làm thay vì đi học.',
        en: 'The wages the student could have earned by taking a full-time job instead of studying.'
      },
      {
        vi: 'Chi phí ăn ở cơ bản ở mức y hệt như khi người đó không đi học đại học.',
        en: 'Basic food and shelter expenses that would be identical even if the person did not attend college.'
      },
      {
        vi: 'Tiền học phí và giáo trình bắt buộc phải chi trả để theo học chương trình đại học.',
        en: 'Tuition fees and required textbooks paid specifically to attend the university program.'
      },
      {
        vi: 'Phần chi phí sinh hoạt tăng thêm phát sinh riêng do phải chuyển lên thành phố lớn để học.',
        en: 'Any extra living expenses incurred solely because attending university requires relocating to a costlier city.'
      }
    ],
    answerIndex: 1,
    explanationVi: 'Chi phí cơ hội là thứ bạn thực sự phải từ bỏ để có được một lựa chọn. Bạn vẫn phải ăn uống và có chỗ ở dù không đi học, nên chi phí ăn ở cơ bản không thay đổi giữa hai phương án không phải là chi phí cơ hội của việc học đại học; ngược lại, học phí và tiền lương bị bỏ lỡ là thành phần cốt lõi.',
    explanationEn: 'Opportunity cost measures what you must actually give up to pursue a choice. Because you still need food and housing whether or not you attend school, unavoidable baseline living costs are excluded, whereas tuition and forgone wages are genuine opportunity costs.'
  },
  {
    id: 'ch01-q3',
    chapterId: 'ch01',
    topicVi: 'Tư duy cận biên và Chi phí chìm',
    topicEn: 'Marginal Thinking & Sunk Costs',
    questionVi: 'Theo Nguyên lý 3 (“Con người duy lý suy nghĩ tại điểm cận biên”), một doanh nghiệp hoặc cá nhân nên đưa ra quyết định điều chỉnh hành động như thế nào?',
    questionEn: 'According to Principle 3 ("Rational people think at the margin"), how should a rational firm or individual decide on an incremental adjustment to a plan?',
    options: [
      {
        vi: 'Chỉ thực hiện hành động nếu tổng lợi ích lớn hơn toàn bộ chi phí cố định đã bỏ ra trong quá khứ.',
        en: 'Take the action only if total benefit exceeds all fixed costs already spent in the past.'
      },
      {
        vi: 'Luôn tối thiểu hóa chi phí trung bình bất kể lợi ích tăng thêm thu về là bao nhiêu.',
        en: 'Always minimize average cost regardless of the additional benefit obtained.'
      },
      {
        vi: 'Chỉ thực hiện điều chỉnh khi lợi ích cận biên lớn hơn hoặc bằng chi phí cận biên, đồng thời bỏ qua chi phí chìm.',
        en: 'Take the action if and only if marginal benefit equals or exceeds marginal cost, ignoring sunk costs.'
      },
      {
        vi: 'Cân nhắc cả chi phí đã phát sinh không thể thu hồi để tránh cảm giác lãng phí nguồn lực trước đó.',
        en: 'Include unrecoverable past expenditures so that prior resource spending does not feel wasted.'
      }
    ],
    answerIndex: 2,
    explanationVi: 'Người duy lý so sánh lợi ích cận biên (MB) và chi phí cận biên (MC) của từng thay đổi nhỏ gia tăng. Những khoản chi trong quá khứ không thể thu hồi là chi phí chìm (sunk costs) và không có tác động đến lợi ích hay chi phí tăng thêm trong tương lai.',
    explanationEn: 'Rational decision makers compare the marginal benefit (MB) and marginal cost (MC) of an incremental change. Past outlays that cannot be recovered are sunk costs and are irrelevant to forward-looking marginal choices.'
  },
  {
    id: 'ch01-q4',
    chapterId: 'ch01',
    topicVi: 'Phản ứng với động cơ khuyến khích',
    topicEn: 'Responding to Incentives',
    questionVi: 'Trong phân tích của Mankiw, tại sao quy định bắt buộc thắt dây an toàn trên ô tô lại có thể dẫn đến tác động gián tiếp không mong muốn là làm tăng số vụ tai nạn hoặc gây nguy hiểm hơn cho người đi bộ?',
    questionEn: 'In Mankiw’s analysis, why can a mandatory seat-belt law produce the unintended indirect effect of increasing accidents or endangering pedestrians?',
    options: [
      {
        vi: 'Vì dây an toàn làm tăng trọng lượng xe khiến quãng đường phanh dài ra đáng kể.',
        en: 'Because seat belts add vehicle weight that substantially lengthens stopping distances.'
      },
      {
        vi: 'Vì các hãng sản xuất ô tô sẽ cắt giảm hoàn toàn hệ thống phanh để bù đắp chi phí.',
        en: 'Because automakers completely eliminate braking systems to offset belt costs.'
      },
      {
        vi: 'Vì người tiêu dùng chuyển sang sử dụng xe máy để tránh phải tuân thủ luật thắt dây an toàn.',
        en: 'Because consumers switch to motorcycles to avoid complying with seat-belt laws.'
      },
      {
        vi: 'Vì chi phí kỳ vọng của việc lái xe ẩu giảm xuống khiến tài xế có động cơ lái nhanh và ít cẩn trọng hơn.',
        en: 'Because the lower expected personal cost of reckless driving gives drivers an incentive to drive faster and less carefully.'
      }
    ],
    answerIndex: 3,
    explanationVi: 'Nguyên lý 4 nhấn mạnh con người thay đổi hành vi khi cấu trúc chi phí – lợi ích thay đổi. Dây an toàn làm giảm xác suất tử vong khi va chạm, vô tình hạ thấp chi phí của hành vi lái xe ẩu nên tài xế chạy nhanh hơn và gây rủi ro lớn hơn cho người đi bộ.',
    explanationEn: 'Principle 4 highlights that people alter behavior when incentives change. Seat belts reduce the personal risk of an accident to the driver, lowering the perceived cost of fast, less cautious driving and raising risks for pedestrians.'
  },
  {
    id: 'ch01-q5',
    chapterId: 'ch01',
    topicVi: 'Bàn tay vô hình và Thất bại thị trường',
    topicEn: 'Invisible Hand & Market Failure',
    questionVi: 'Điều kiện nào sau đây giải thích chính xác nhất cơ chế “Bàn tay vô hình” của Adam Smith cũng như giới hạn của nó trong Nguyên lý 6 và 7?',
    questionEn: 'Which statement best explains both the mechanism of Adam Smith’s "invisible hand" and its limitations under Principles 6 and 7?',
    options: [
      {
        vi: 'Giá cả thị trường phản ánh chỉ dẫn của cơ quan kế hoạch tập trung để phân bổ hàng hóa công bằng.',
        en: 'Market prices transmit directives from a central planning board to allocate goods equally.'
      },
      {
        vi: 'Giá cả linh hoạt dẫn dắt quyết định phi tập trung của hộ gia đình và doanh nghiệp tới hiệu quả, trừ khi tồn tại thất bại thị trường như ngoại tác hoặc quyền lực thị trường.',
        en: 'Flexible prices guide decentralized household and firm decisions toward efficiency, unless market failures such as externalities or market power exist.'
      },
      {
        vi: 'Thị trường tự do luôn tự khắc phục mọi ô nhiễm môi trường và độc quyền mà không cần bảo vệ quyền sở hữu tài sản.',
        en: 'Free markets automatically eliminate pollution and monopoly without needing government enforcement of property rights.'
      },
      {
        vi: 'Doanh nghiệp và hộ gia đình hành động vì lòng vị tha nên tối đa hóa phúc lợi xã hội ngay cả khi giá cả bị kiểm soát cứng.',
        en: 'Firms and households act out of altruism, maximizing social welfare even when prices are rigidly fixed.'
      }
    ],
    answerIndex: 1,
    explanationVi: 'Giá thị trường phản ánh đồng thời giá trị hàng hóa đối với người mua và chi phí sản xuất đối với xã hội, giúp người vị kỷ vô tình tối đa hóa phúc lợi chung. Tuy nhiên, bàn tay vô hình chỉ phát huy tác dụng khi quyền sở hữu tài sản được bảo vệ và không có ngoại tác hay quyền lực thị trường.',
    explanationEn: 'Market prices reflect both a good’s value to buyers and its cost to society, guiding self-interested agents to efficient outcomes. Yet this mechanism relies on enforced property rights and breaks down under externalities or market power.'
  },

  /* ==========================================================================
   * CHAPTER 2: THINKING LIKE AN ECONOMIST (ch02-q1 .. ch02-q5)
   * ========================================================================== */
  {
    id: 'ch02-q1',
    chapterId: 'ch02',
    topicVi: 'Sơ đồ dòng luân chuyển',
    topicEn: 'Circular-Flow Diagram',
    questionVi: 'Trong mô hình Sơ đồ dòng luân chuyển (Circular-Flow Diagram), hai vòng luân chuyển giữa Hộ gia đình và Doanh nghiệp vận động như thế nào qua hai loại thị trường?',
    questionEn: 'In the Circular-Flow Diagram, how do the two loops between Households and Firms operate across the two markets?',
    options: [
      {
        vi: 'Hộ gia đình bán hàng hóa trên thị trường sản phẩm và thuê yếu tố sản xuất trên thị trường yếu tố.',
        en: 'Households sell final goods in output markets and hire inputs in factor markets.'
      },
      {
        vi: 'Dòng hiện vật và dòng tiền tệ luôn di chuyển cùng một chiều qua cả thị trường hàng hóa lẫn thị trường yếu tố.',
        en: 'The flow of physical inputs/outputs and the flow of dollars move in the exact same direction in both markets.'
      },
      {
        vi: 'Hộ gia đình bán yếu tố sản xuất lấy thu nhập trên thị trường yếu tố và chi tiêu mua hàng hóa trên thị trường sản phẩm; dòng tiền luôn ngược chiều dòng hiện vật.',
        en: 'Households sell factors for income in factor markets and buy output in goods markets; dollar flows always run opposite to physical flows.'
      },
      {
        vi: 'Chính phủ giữ vai trò trung tâm thu thuế và phân phối trực tiếp mọi yếu tố đầu vào cho doanh nghiệp.',
        en: 'The government sits at the center collecting taxes and directly distributing all inputs to firms.'
      }
    ],
    answerIndex: 2,
    explanationVi: 'Trong sơ đồ đơn giản gồm 2 chủ thể (Hộ gia đình và Doanh nghiệp), hộ gia đình sở hữu và cung cấp lao động, đất đai, vốn (nhận lương, địa tô, lợi nhuận) ở thị trường yếu tố sản xuất, rồi dùng thu nhập đó mua hàng hóa, dịch vụ ở thị trường hàng hóa; dòng tiền luôn chảy ngược chiều với dòng hàng hóa và yếu tố đầu vào.',
    explanationEn: 'In the basic two-sector circular flow, households supply labor, land, and capital in factor markets in exchange for income and spend that income in goods markets; money always flows in the opposite direction of goods and inputs.'
  },
  {
    id: 'ch02-q2',
    chapterId: 'ch02',
    topicVi: 'Các điểm trên đường PPF',
    topicEn: 'Points On, Inside, and Outside the PPF',
    questionVi: 'Trên đồ thị Đường giới hạn khả năng sản xuất (PPF), một tổ hợp sản lượng nằm bên TRONG (phía dưới) đường PPF phản ánh trạng thái nào của nền kinh tế?',
    questionEn: 'On a Production Possibilities Frontier (PPF) graph, what does an output combination lying strictly INSIDE (below) the frontier represent?',
    options: [
      {
        vi: 'Khả thi nhưng không hiệu quả, vì nền kinh tế đang lãng phí nguồn lực như thất nghiệp lao động hoặc nhà xưởng nhàn rỗi.',
        en: 'Attainable but inefficient, because the economy is underutilizing resources such as unemployed workers or idle factories.'
      },
      {
        vi: 'Không khả thi với nguồn lực và công nghệ hiện tại, chỉ đạt được khi xảy ra tăng trưởng kinh tế.',
        en: 'Unattainable given current resources and technology, achievable only after economic growth.'
      },
      {
        vi: 'Hiệu quả tối đa, vì muốn sản xuất thêm một mặt hàng buộc phải hy sinh mặt hàng kia.',
        en: 'Maximally efficient, because producing more of one good requires sacrificing some of the other.'
      },
      {
        vi: 'Đạt được lợi thế so sánh tuyệt đối trong mọi ngành sản xuất.',
        en: 'Achieving absolute comparative advantage across all sectors.'
      }
    ],
    answerIndex: 0,
    explanationVi: 'Mọi điểm nằm trên đường PPF là khả thi và hiệu quả. Điểm nằm bên trong đường PPF vẫn sản xuất được nhưng kém hiệu quả vì nền kinh tế có thể tăng sản lượng một hoặc cả hai hàng hóa mà không cần hy sinh hàng hóa còn lại. Điểm nằm ngoài PPF là bất khả thi tại thời điểm hiện tại.',
    explanationEn: 'Points on the PPF are attainable and efficient. A point inside the PPF is attainable but inefficient—society could produce more of at least one good without giving up any of the other—while points outside are unattainable.'
  },
  {
    id: 'ch02-q3',
    chapterId: 'ch02',
    topicVi: 'Hình dạng đường PPF và Chi phí cơ hội',
    topicEn: 'Bowed-Out PPF & Increasing Opportunity Cost',
    questionVi: 'Tại sao Đường giới hạn khả năng sản xuất (PPF) trong thực tế thường có dạng cong lồi ra ngoài (bowed outward) thay vì là một đường thẳng?',
    questionEn: 'Why is a real-world Production Possibilities Frontier (PPF) typically bowed outward rather than a straight line?',
    options: [
      {
        vi: 'Vì công nghệ sản xuất luôn cải tiến tự động mỗi khi quy mô sản lượng tăng lên.',
        en: 'Because production technology automatically improves whenever output increases.'
      },
      {
        vi: 'Vì chi phí cơ hội của mỗi hàng hóa luôn giảm dần khi nền kinh tế chuyên môn hóa sâu hơn.',
        en: 'Because the opportunity cost of each good steadily falls as the economy specializes further.'
      },
      {
        vi: 'Vì mọi lao động và nguồn lực đều có kỹ năng giống hệt nhau nên năng suất không thay đổi giữa các ngành.',
        en: 'Because all workers and resources have identical skills, keeping productivity unchanged across industries.'
      },
      {
        vi: 'Vì các nguồn lực có kỹ năng và mức độ phù hợp khác nhau, nên khi mở rộng sản xuất một hàng hóa phải điều chuyển những nguồn lực kém phù hợp hơn, làm chi phí cơ hội tăng dần.',
        en: 'Because resources have varying skills and suitability, so expanding one good requires shifting less-suited resources into it, causing opportunity cost to rise.'
      }
    ],
    answerIndex: 3,
    explanationVi: 'Độ dốc tuyệt đối của PPF chính là chi phí cơ hội. Khi tài nguyên không đồng nhất (ví dụ kỹ sư phần mềm chuyển sang làm nông nghiệp), việc tăng sản lượng một hàng hóa khiến chi phí cơ hội tăng dần, làm đường PPF dốc hơn và cong lồi ra ngoài.',
    explanationEn: 'The absolute slope of the PPF equals opportunity cost. Because different workers and resources are suited to different tasks, shifting more resources into one good forces society to use less-suited inputs, raising opportunity cost and bowing the PPF outward.'
  },
  {
    id: 'ch02-q4',
    chapterId: 'ch02',
    topicVi: 'Kinh tế học Vi mô và Vĩ mô',
    topicEn: 'Microeconomics vs. Macroeconomics',
    questionVi: 'Chủ đề nghiên cứu nào sau đây thuộc phạm vi của Kinh tế học Vi mô (Microeconomics) thay vì Kinh tế học Vĩ mô (Macroeconomics)?',
    questionEn: 'Which of the following research topics falls under Microeconomics rather than Macroeconomics?',
    options: [
      {
        vi: 'Tác động của chính sách tăng cung tiền kéo dài đến tỷ lệ lạm phát chung của cả quốc gia.',
        en: 'The effect of prolonged money-supply expansion on the nation’s overall inflation rate.'
      },
      {
        vi: 'Ảnh hưởng của quy định kiểm soát tiền thuê nhà đối với quyết định nguồn cung căn hộ của chủ nhà và sự thiếu hụt nhà ở tại đô thị.',
        en: 'The impact of rent-control laws on landlords’ housing supply decisions and urban apartment shortages.'
      },
      {
        vi: 'Nguyên nhân làm suy giảm tỷ lệ thất nghiệp toàn nền kinh tế trong giai đoạn phục hồi chu kỳ kinh doanh.',
        en: 'The causes of a falling economy-wide unemployment rate during a business-cycle recovery.'
      },
      {
        vi: 'Mối quan hệ giữa tăng trưởng năng suất quốc gia và mức sống bình quân đầu người dài hạn.',
        en: 'The relationship between national productivity growth and long-run living standards per capita.'
      }
    ],
    answerIndex: 1,
    explanationVi: 'Kinh tế học Vi mô nghiên cứu hành vi ra quyết định của từng hộ gia đình, doanh nghiệp và sự tương tác của họ trên các thị trường cụ thể (như thị trường nhà ở cho thuê). Lạm phát, thất nghiệp quốc gia và tăng trưởng GDP là đối tượng của Kinh tế học Vĩ mô.',
    explanationEn: 'Microeconomics studies how individual households and firms make decisions and interact in specific markets (such as rental apartments), whereas national inflation, aggregate unemployment, and overall growth belong to macroeconomics.'
  },
  {
    id: 'ch02-q5',
    chapterId: 'ch02',
    topicVi: 'Phát biểu Thực chứng và Chuẩn tắc',
    topicEn: 'Positive vs. Normative Statements',
    questionVi: 'Phát biểu nào sau đây là một phát biểu THỰC CHỨNG (Positive statement) theo cách phân loại của nhà kinh tế học?',
    questionEn: 'Which of the following is a POSITIVE economic statement as classified by economists?',
    options: [
      {
        vi: 'Chính phủ nên xóa bỏ luật kiểm soát tiền thuê nhà để bảo vệ chất lượng nhà ở cho người dân.',
        en: 'The government should abolish rent-control laws to protect housing quality for residents.'
      },
      {
        vi: 'Xã hội cần ưu tiên mục tiêu bình đẳng thu nhập hơn mục tiêu hiệu quả thị trường.',
        en: 'Society ought to prioritize income equality over market efficiency.'
      },
      {
        vi: 'Luật tiền lương tối thiểu cao hơn làm giảm cơ hội việc làm của lao động trẻ ít kỹ năng.',
        en: 'Higher minimum-wage laws reduce employment among young, low-skilled workers.'
      },
      {
        vi: 'Thuế thu nhập đối với người giàu cần phải được nâng lên mức công bằng hơn nữa.',
        en: 'Income taxes on wealthy households must be raised to a fairer level.'
      }
    ],
    answerIndex: 2,
    explanationVi: 'Phát biểu thực chứng mô tả thế giới ĐANG vận hành như thế nào và về nguyên tắc có thể kiểm chứng hoặc bác bỏ bằng dữ liệu thực nghiệm (ngay cả khi người ta còn tranh luận hoặc phát biểu đó sai). Ba lựa chọn còn lại đều chứa phán xét giá trị chủ quan (“nên”, “cần”).',
    explanationEn: 'A positive statement describes how the world works and can in principle be confirmed or refuted by examining empirical evidence—even if people debate whether it is true. The other options express normative value judgments ("should", "ought to", "fairer").'
  },

  /* ==========================================================================
   * CHAPTER 3: INTERDEPENDENCE AND THE GAINS FROM TRADE (ch03-q1 .. ch03-q5)
   * ========================================================================== */
  {
    id: 'ch03-q1',
    chapterId: 'ch03',
    topicVi: 'Lợi thế tuyệt đối và Lợi thế so sánh',
    topicEn: 'Absolute vs. Comparative Advantage',
    questionVi: 'Sự khác biệt bản chất giữa Lợi thế tuyệt đối (Absolute advantage) và Lợi thế so sánh (Comparative advantage) là gì?',
    questionEn: 'What is the fundamental distinction between Absolute Advantage and Comparative Advantage?',
    options: [
      {
        vi: 'Lợi thế tuyệt đối đo bằng chi phí cơ hội, còn lợi thế so sánh đo bằng số giờ lao động trực tiếp.',
        en: 'Absolute advantage measures opportunity cost, while comparative advantage measures direct labor hours.'
      },
      {
        vi: 'Một quốc gia có thể nắm giữ lợi thế so sánh ở cả hai mặt hàng nhưng không bao giờ có lợi thế tuyệt đối ở cả hai.',
        en: 'A nation can hold a comparative advantage in both goods, but can never hold an absolute advantage in both.'
      },
      {
        vi: 'Hai khái niệm hoàn toàn đồng nhất khi chỉ có một yếu tố sản xuất là lao động.',
        en: 'The two concepts become identical whenever labor is the sole factor of production.'
      },
      {
        vi: 'Lợi thế tuyệt đối so sánh lượng đầu vào cần thiết để sản xuất hàng hóa, còn lợi thế so sánh so sánh chi phí cơ hội giữa các nhà sản xuất.',
        en: 'Absolute advantage compares the inputs required to produce a good, whereas comparative advantage compares opportunity costs across producers.'
      }
    ],
    answerIndex: 3,
    explanationVi: 'Lợi thế tuyệt đối phản ánh năng suất (tốn ít đầu vào hơn cho mỗi đơn vị sản phẩm), nên một người hoặc quốc gia có thể giỏi hơn ở mọi mặt hàng. Lợi thế so sánh phản ánh chi phí cơ hội thấp hơn — thước đo cốt lõi quyết định hướng chuyên môn hóa.',
    explanationEn: 'Absolute advantage reflects productivity (using fewer inputs per unit), so one producer can dominate in everything. Comparative advantage reflects lower opportunity cost—the true basis for specialization.'
  },
  {
    id: 'ch03-q2',
    chapterId: 'ch03',
    topicVi: 'Nguyên lý Lợi thế so sánh',
    topicEn: 'Principle of Comparative Advantage',
    questionVi: 'Nếu Quốc gia A có năng suất lao động cao hơn Quốc gia B trong việc sản xuất CẢ hai mặt hàng duy nhất của nền kinh tế, thương mại giữa hai nước sẽ diễn ra như thế nào?',
    questionEn: 'If Country A has higher labor productivity than Country B in producing BOTH of the economy’s only two goods, how can trade affect the two nations?',
    options: [
      {
        vi: 'Quốc gia A sẽ không thu được lợi ích gì từ thương mại vì tự sản xuất mọi thứ đều nhanh hơn Quốc gia B.',
        en: 'Country A cannot gain from trade because it produces every good faster on its own than Country B.'
      },
      {
        vi: 'Quốc gia B bắt buộc phải giữ hàng rào thuế quan để tránh bị Quốc gia A thâu tóm toàn bộ thị trường.',
        en: 'Country B must impose tariffs to avoid being wiped out across all industries by Country A.'
      },
      {
        vi: 'Cả hai quốc gia vẫn có thể cùng có lợi từ thương mại miễn là chi phí cơ hội tương đối của hai mặt hàng khác nhau giữa hai nước.',
        en: 'Both countries can still gain from trade as long as their opportunity costs of producing the two goods differ.'
      },
      {
        vi: 'Chỉ Quốc gia B hưởng lợi còn Quốc gia A bị thiệt hại về phúc lợi tổng thể.',
        en: 'Only Country B gains while Country A suffers a loss in overall welfare.'
      }
    ],
    answerIndex: 2,
    explanationVi: 'Lợi ích từ thương mại bắt nguồn từ Lợi thế so sánh (khác biệt về chi phí cơ hội), chứ không phải Lợi thế tuyệt đối. Miễn là tỷ lệ đánh đổi giữa hai hàng hóa khác nhau, mỗi nước đều có lợi thế so sánh ở một mặt hàng và tổng sản lượng toàn cầu sẽ tăng lên.',
    explanationEn: 'Gains from trade stem from comparative advantage (differences in opportunity cost), not absolute advantage. Unless opportunity costs are identical, each nation has a comparative advantage in one good and specialization enlarges the total economic pie.'
  },
  {
    id: 'ch03-q3',
    chapterId: 'ch03',
    topicVi: 'Điều kiện Tỷ giá thương mại',
    topicEn: 'Mutually Beneficial Terms of Trade',
    questionVi: 'Để thương mại tự nguyện giữa hai quốc gia mang lại lợi ích cho CẢ hai bên, mức giá trao đổi tương đối của một hàng hóa (tính theo hàng hóa kia) phải thỏa mãn điều kiện nào?',
    questionEn: 'For voluntary trade between two countries to make BOTH parties better off, what condition must the relative price (terms of trade) of a good satisfy?',
    options: [
      {
        vi: 'Phải nằm trong khoảng giữa chi phí cơ hội của bên xuất khẩu (thấp hơn) và chi phí cơ hội của bên nhập khẩu (cao hơn).',
        en: 'It must lie strictly between the exporter’s lower opportunity cost and the importer’s higher opportunity cost.'
      },
      {
        vi: 'Phải thấp hơn chi phí cơ hội sản xuất hàng hóa đó tại cả hai quốc gia.',
        en: 'It must be lower than the opportunity cost of producing that good in both countries.'
      },
      {
        vi: 'Phải cao hơn chi phí cơ hội sản xuất hàng hóa đó tại cả hai quốc gia.',
        en: 'It must exceed the opportunity cost of producing that good in both countries.'
      },
      {
        vi: 'Phải bằng đúng tỷ lệ năng suất tuyệt đối giữa hai quốc gia.',
        en: 'It must equal the ratio of absolute productivities between the two countries.'
      }
    ],
    answerIndex: 0,
    explanationVi: 'Bên xuất khẩu chỉ bán nếu giá thu về cao hơn chi phí cơ hội tự sản xuất của mình, còn bên nhập khẩu chỉ mua nếu giá phải trả thấp hơn chi phí cơ hội tự sản xuất trong nước. Vì vậy tỷ giá thương mại đôi bên cùng có lợi phải nằm giữa hai mức chi phí cơ hội đó.',
    explanationEn: 'The exporter gains only when receiving more than its own opportunity cost, and the importer gains only when paying less than its own opportunity cost. Hence mutually beneficial terms of trade must fall between the two opportunity costs.'
  },
  {
    id: 'ch03-q4',
    chapterId: 'ch03',
    topicVi: 'Chuyên môn hóa và Tập tiêu dùng',
    topicEn: 'Specialization & Consuming Beyond the PPF',
    questionVi: 'Với nguồn lực và công nghệ trong nước không thay đổi, chuyên môn hóa theo lợi thế so sánh và tham gia thương mại quốc tế tác động ra sao đến Đường PPF và tập tiêu dùng của một quốc gia?',
    questionEn: 'Holding domestic resources and technology fixed, how do specialization according to comparative advantage and trade affect a nation’s PPF and consumption possibilities?',
    options: [
      {
        vi: 'Đường PPF của quốc gia dịch chuyển ra ngoài, còn tập tiêu dùng vẫn nằm chặt trên đường PPF ban đầu.',
        en: 'The nation’s PPF shifts outward, while its consumption set remains locked on the original frontier.'
      },
      {
        vi: 'Đường PPF sản xuất giữ nguyên vị trí, nhưng quốc gia có thể đạt tới điểm tiêu dùng nằm ngoài đường PPF tự cung tự cấp của mình.',
        en: 'The production possibilities frontier stays fixed, yet the country can consume at a point outside its autarky PPF.'
      },
      {
        vi: 'Cả điểm sản xuất lẫn điểm tiêu dùng đều bắt buộc phải lùi vào bên trong đường PPF.',
        en: 'Both production and consumption points are forced strictly inside the PPF.'
      },
      {
        vi: 'Điểm sản xuất di chuyển ra ngoài đường PPF nhờ nhập khẩu yếu tố đầu vào miễn phí.',
        en: 'The production point moves outside the PPF thanks to free imported inputs.'
      }
    ],
    answerIndex: 1,
    explanationVi: 'Thương mại không làm tăng năng lực sản xuất vật chất tức thời nên đường PPF không dịch chuyển; quốc gia vẫn sản xuất tại một điểm trên PPF (chuyên môn hóa về mặt hàng có lợi thế so sánh), nhưng thông qua trao đổi có thể tiêu dùng nhiều hơn ở ngoài PPF.',
    explanationEn: 'Trade does not alter domestic endowments or technology, so the PPF itself does not shift; the country produces on its PPF (specializing toward its comparative advantage) and trades to reach consumption bundles strictly outside its autarky PPF.'
  },
  {
    id: 'ch03-q5',
    chapterId: 'ch03',
    topicVi: 'Tính đối xứng của Chi phí cơ hội',
    topicEn: 'Reciprocal Opportunity Costs',
    questionVi: 'Trong mô hình giản đơn hai quốc gia sản xuất hai hàng hóa X và Y (với chi phí cơ hội không bằng nhau), nếu Quốc gia A có lợi thế so sánh về hàng hóa X thì có thể rút ra kết luận chắc chắn nào về Quốc gia B?',
    questionEn: 'In a simple two-country, two-good model (X and Y) with unequal opportunity costs, if Country A has a comparative advantage in good X, what must be true about Country B?',
    options: [
      {
        vi: 'Quốc gia B chắc chắn có lợi thế tuyệt đối về hàng hóa Y.',
        en: 'Country B must hold an absolute advantage in good Y.'
      },
      {
        vi: 'Quốc gia B có thể đồng thời giữ lợi thế so sánh ở cả X lẫn Y nếu quy mô dân số nhỏ hơn.',
        en: 'Country B can still hold a comparative advantage in both X and Y if it has a smaller population.'
      },
      {
        vi: 'Quốc gia B không thể hưởng lợi từ thương mại nếu Quốc gia A cũng có lợi thế tuyệt đối về Y.',
        en: 'Country B cannot gain from trade if Country A also holds an absolute advantage in Y.'
      },
      {
        vi: 'Quốc gia B chắc chắn có lợi thế so sánh về hàng hóa Y vì chi phí cơ hội của Y là nghịch đảo của chi phí cơ hội của X.',
        en: 'Country B must have a comparative advantage in good Y because the opportunity cost of Y is the reciprocal of the opportunity cost of X.'
      }
    ],
    answerIndex: 3,
    explanationVi: 'Vì OC(Y) = 1 / OC(X), nên nếu Quốc gia A có chi phí cơ hội thấp hơn ở hàng hóa X (OC(X, A) < OC(X, B)), thì tất yếu Quốc gia B có chi phí cơ hội thấp hơn ở hàng hóa Y (OC(Y, B) < OC(Y, A)). Không một chủ thể nào có thể có lợi thế so sánh ở cả hai hàng hóa.',
    explanationEn: 'Because the opportunity cost of Y is the reciprocal of the opportunity cost of X (OC(Y) = 1 / OC(X)), a lower cost of X in Country A mathematically guarantees a lower cost of Y in Country B. No producer can have a comparative advantage in both goods.'
  },

  /* ==========================================================================
   * CHAPTER 4: THE MARKET FORCES OF SUPPLY AND DEMAND (ch04-q1 .. ch04-q5)
   * ========================================================================== */
  {
    id: 'ch04-q1',
    chapterId: 'ch04',
    topicVi: 'Dịch chuyển đường Cầu vs. Di chuyển dọc đường Cầu',
    topicEn: 'Shift vs. Movement Along the Demand Curve',
    questionVi: 'Trong phân tích cung – cầu, sự kiện nào sau đây gây ra sự DI CHUYỂN DỌC theo đường cầu (thay đổi lượng cầu) thay vì làm DỊCH CHUYỂN toàn bộ đường cầu của một hàng hóa?',
    questionEn: 'In supply-and-demand analysis, which event causes a MOVEMENT ALONG a fixed demand curve (a change in quantity demanded) rather than a SHIFT of the entire demand curve?',
    options: [
      {
        vi: 'Sự thay đổi trong thu nhập khả dụng của người tiêu dùng trên thị trường.',
        en: 'A change in the disposable income of consumers in the market.'
      },
      {
        vi: 'Sự thay đổi trong giá bán của chính hàng hóa đó khi các yếu tố khác không đổi.',
        en: 'A change in the price of the good itself, holding other determinants constant.'
      },
      {
        vi: 'Sự thay đổi giá của một hàng hóa bổ sung được tiêu dùng kèm theo hàng hóa đó.',
        en: 'A change in the price of a complementary good consumed alongside it.'
      },
      {
        vi: 'Sự gia tăng số lượng người mua tham gia thị trường.',
        en: 'An increase in the number of buyers participating in the market.'
      }
    ],
    answerIndex: 1,
    explanationVi: 'Đường cầu biểu diễn mối quan hệ giữa giá của chính hàng hóa đó và lượng cầu (các yếu tố khác giữ nguyên). Do vậy, khi giá chính hàng hóa thay đổi ta chỉ di chuyển dọc theo đường cầu cố định; các yếu tố phi giá (thu nhập, giá hàng liên quan, thị hiếu, kỳ vọng, số lượng người mua) mới làm dịch chuyển đường cầu.',
    explanationEn: 'A demand curve plots quantity demanded against the good’s own price, ceteris paribus. Therefore, an own-price change causes a movement along the curve, whereas changes in non-price determinants shift the entire curve.'
  },
  {
    id: 'ch04-q2',
    chapterId: 'ch04',
    topicVi: 'Hàng hóa thay thế, bổ sung và thứ cấp',
    topicEn: 'Substitutes, Complements & Inferior Goods',
    questionVi: 'Giả sử cà phê và trà là hai hàng hóa thay thế, trong khi cà phê và đường là hai hàng hóa bổ sung. Nếu mất mùa làm giá cà phê tăng vọt, đường cầu của trà và đường cầu của đường sẽ dịch chuyển như thế nào?',
    questionEn: 'Suppose consumers view coffee and tea as substitutes, while coffee and sugar are complements. If a poor harvest causes the price of coffee to rise sharply, how do the demand curves for tea and sugar shift?',
    options: [
      {
        vi: 'Đường cầu trà dịch chuyển sang trái và đường cầu đường dịch chuyển sang phải.',
        en: 'The demand curve for tea shifts left and the demand curve for sugar shifts right.'
      },
      {
        vi: 'Cả đường cầu trà lẫn đường cầu đường đều dịch chuyển sang phải.',
        en: 'Both the demand curve for tea and the demand curve for sugar shift right.'
      },
      {
        vi: 'Cả hai đường cầu không dịch chuyển mà chỉ có sự di chuyển dọc theo đường cầu.',
        en: 'Neither demand curve shifts; there is only a movement along each curve.'
      },
      {
        vi: 'Đường cầu trà dịch chuyển sang phải (tăng cầu) và đường cầu đường dịch chuyển sang trái (giảm cầu).',
        en: 'The demand curve for tea shifts right (demand increases) and the demand curve for sugar shifts left (demand decreases).'
      }
    ],
    answerIndex: 3,
    explanationVi: 'Khi giá cà phê tăng, người tiêu dùng giảm lượng cầu cà phê và chuyển sang uống trà thay thế nhiều hơn (cầu trà tăng, dịch phải); đồng thời do uống ít cà phê hơn nên nhu cầu mua đường đi kèm cũng giảm xuống (cầu đường giảm, dịch trái).',
    explanationEn: 'When coffee becomes costlier, buyers cut their quantity demanded of coffee and switch toward tea (shifting tea demand right), while buying less coffee also reduces their demand for its complement, sugar (shifting sugar demand left).'
  },
  {
    id: 'ch04-q3',
    chapterId: 'ch04',
    topicVi: 'Các yếu tố dịch chuyển đường Cung',
    topicEn: 'Supply Curve Shifters',
    questionVi: 'Đối với một hàng hóa có thể lưu kho lâu dài (như dầu thô hoặc ngũ cốc), nếu các nhà sản xuất kỳ vọng giá bán trong tương lai sẽ tăng mạnh, đường cung hiện tại của hàng hóa đó phản ứng ra sao?',
    questionEn: 'For a storable good (such as crude oil or grain), if producers expect its price to rise sharply in the near future, how does the current supply curve respond?',
    options: [
      {
        vi: 'Đường cung hiện tại dịch chuyển sang phải vì doanh nghiệp muốn bán hết hàng ngay lập tức.',
        en: 'Current supply shifts right because firms want to sell off all inventory immediately.'
      },
      {
        vi: 'Đường cung hiện tại không đổi vì kỳ vọng chỉ tác động đến đường cầu của người mua.',
        en: 'Current supply does not shift because expectations affect only buyers’ demand.'
      },
      {
        vi: 'Đường cung hiện tại dịch chuyển sang trái vì người bán giữ lại một phần hàng trong kho để chờ bán ở mức giá cao hơn sau này.',
        en: 'Current supply shifts left because sellers withhold part of their inventory today to sell at the higher future price.'
      },
      {
        vi: 'Đường cung trở thành thẳng đứng hoàn toàn bất kể mức giá hiện hành.',
        en: 'The supply curve becomes completely vertical regardless of the current price.'
      }
    ],
    answerIndex: 2,
    explanationVi: 'Kỳ vọng về giá tương lai là một trong bốn nhân tố làm dịch chuyển đường cung (cùng với giá yếu tố đầu vào, công nghệ và số lượng người bán). Khi kỳ vọng giá tương lai cao hơn, người bán giữ bớt hàng lại ở hiện tại nên cung hiện tại giảm (dịch trái).',
    explanationEn: 'Expectations about future prices are a non-price determinant of supply (alongside input prices, technology, and number of sellers). Expecting higher future prices induces sellers of storable goods to hold back current supply, shifting the supply curve left.'
  },
  {
    id: 'ch04-q4',
    chapterId: 'ch04',
    topicVi: 'Cơ chế điều chỉnh về Cân bằng',
    topicEn: 'Equilibrium Adjustment: Surplus & Shortage',
    questionVi: 'Trên một thị trường cạnh tranh tự do không bị kiểm soát giá, khi giá thị trường hiện hành đang CAO HƠN mức giá cân bằng (P > P*), cơ chế nào đưa thị trường trở lại điểm cân bằng?',
    questionEn: 'In a free competitive market without price controls, when the prevailing market price lies ABOVE the equilibrium price (P > P*), what mechanism restores equilibrium?',
    options: [
      {
        vi: 'Xuất hiện trạng thái dư thừa (QS > QD), tạo áp lực khiến người bán hạ giá, làm lượng cầu tăng và lượng cung giảm dần cho tới khi QD = QS.',
        en: 'A surplus (QS > QD) emerges, pressuring sellers to cut prices, which increases quantity demanded and lowers quantity supplied until QD = QS.'
      },
      {
        vi: 'Xuất hiện trạng thái thiếu hụt (QD > QS), buộc người mua cạnh tranh đẩy giá lên cao hơn nữa.',
        en: 'A shortage (QD > QS) emerges, forcing buyers to bid the price even higher.'
      },
      {
        vi: 'Đường cung tự động dịch chuyển sang trái còn đường cầu dịch chuyển sang phải tại mức giá hiện tại.',
        en: 'The supply curve automatically shifts left and the demand curve shifts right at the current price.'
      },
      {
        vi: 'Người bán giữ nguyên mức giá cao và giảm chất lượng sản phẩm để bù đắp chi phí lưu kho.',
        en: 'Sellers maintain the high price and cut product quality to offset inventory costs.'
      }
    ],
    answerIndex: 0,
    explanationVi: 'Khi P > P*, lượng cung vượt quá lượng cầu gây ra dư thừa (dư cung). Để giải phóng hàng tồn, các người bán giảm giá, kích thích sự di chuyển dọc theo hai đường (lượng cầu tăng, lượng cung giảm) cho tới khi triệt tiêu dư thừa tại cân bằng.',
    explanationEn: 'When P > P*, quantity supplied exceeds quantity demanded, creating a surplus. Sellers cut prices to clear unsold stock, moving along both curves (raising QD and lowering QS) until the surplus disappears at equilibrium.'
  },
  {
    id: 'ch04-q5',
    chapterId: 'ch04',
    topicVi: 'Dịch chuyển đồng thời Cung và Cầu',
    topicEn: 'Simultaneous Shifts in Supply and Demand',
    questionVi: 'Giả sử tiến bộ công nghệ giúp giảm chi phí sản xuất xe điện ĐỒNG THỜI giá xăng tăng cao khiến người tiêu dùng chuyển mạnh sang mua xe điện. Kết quả đối với giá cân bằng (P*) và sản lượng cân bằng (Q*) trên thị trường xe điện là gì?',
    questionEn: 'Suppose a technological breakthrough lowers the cost of producing electric vehicles AT THE SAME TIME that rising gasoline prices boost consumer demand for electric vehicles. What happens to the equilibrium price (P*) and quantity (Q*) of electric vehicles?',
    options: [
      {
        vi: 'Sản lượng cân bằng Q* chắc chắn tăng, còn tác động lên giá cân bằng P* là chưa xác định (phụ thuộc vào mức độ dịch chuyển tương đối giữa cung và cầu).',
        en: 'Equilibrium quantity Q* unambiguously increases, while the effect on equilibrium price P* is ambiguous (depending on the relative size of the two shifts).'
      },
      {
        vi: 'Giá cân bằng P* chắc chắn giảm, còn tác động lên sản lượng cân bằng Q* là chưa xác định.',
        en: 'Equilibrium price P* unambiguously falls, while the effect on equilibrium quantity Q* is ambiguous.'
      },
      {
        vi: 'Cả giá cân bằng P* và sản lượng cân bằng Q* đều chắc chắn tăng lên.',
        en: 'Both equilibrium price P* and equilibrium quantity Q* unambiguously increase.'
      },
      {
        vi: 'Sản lượng cân bằng Q* chắc chắn giảm, còn giá cân bằng P* chắc chắn tăng.',
        en: 'Equilibrium quantity Q* unambiguously falls, while equilibrium price P* unambiguously rises.'
      }
    ],
    answerIndex: 0,
    explanationVi: 'Công nghệ giảm chi phí làm đường cung dịch chuyển sang phải (tác động: P ↓, Q ↑); nhu cầu chuyển sang xe điện làm đường cầu dịch chuyển sang phải (tác động: P ↑, Q ↑). Cả hai đều đẩy Q* tăng lên, nhưng đẩy P* theo hai hướng ngược nhau nên xu hướng của P* chưa xác định nếu không biết độ lớn từng dịch chuyển.',
    explanationEn: 'Lower production costs shift supply right (P ↓, Q ↑), while stronger consumer preference shifts demand right (P ↑, Q ↑). Both shifts raise Q*, but they push P* in opposite directions, leaving the net price effect ambiguous.'
  },

  /* ==========================================================================
   * CHAPTER 5: ELASTICITY AND ITS APPLICATION (ch05-q1 .. ch05-q5)
   * ========================================================================== */
  {
    id: 'ch05-q1',
    chapterId: 'ch05',
    topicVi: 'Nhân tố quyết định Độ co giãn của cầu',
    topicEn: 'Determinants of Price Elasticity of Demand',
    questionVi: 'Trong các cặp hàng hóa sau đây, hàng hóa nào có cầu CO GIÃN THEO GIÁ NHIỀU HƠN và phù hợp với cả 4 nhân tố quyết định độ co giãn trong giáo trình Mankiw?',
    questionEn: 'According to Mankiw’s four determinants of price elasticity of demand, which characteristic makes a good’s demand MORE price-elastic?',
    options: [
      {
        vi: 'Hàng hóa có nhiều sản phẩm thay thế gần gũi, mang tính xa xỉ, được định nghĩa thị trường hẹp và xét trong dài hạn.',
        en: 'A good with close substitutes, luxury status, a narrowly defined market, and a long time horizon.'
      },
      {
        vi: 'Hàng hóa là nhu yếu phẩm thiết yếu, không có sản phẩm thay thế gần và xét trong ngắn hạn.',
        en: 'A necessity with no close substitutes considered over a short time horizon.'
      },
      {
        vi: 'Hàng hóa được định nghĩa theo nhóm thị trường rộng lớn (ví dụ “thực phẩm” nói chung thay vì một nhãn hiệu ngũ cốc cụ thể).',
        en: 'A broadly defined market category (such as "food" overall rather than a specific brand of cereal).'
      },
      {
        vi: 'Hàng hóa chiếm tỷ trọng rất nhỏ trong ngân sách chi tiêu và người mua gần như không thể điều chỉnh thói quen tiêu dùng.',
        en: 'A good that accounts for a tiny budget share and leaves buyers almost unable to adjust habits.'
      }
    ],
    answerIndex: 0,
    explanationVi: 'Cầu co giãn theo giá cao hơn khi: (1) có nhiều hàng hóa thay thế gần gũi, (2) là hàng xa xỉ thay vì thiết yếu, (3) thị trường được định nghĩa hẹp (dễ đổi nhãn hiệu hoặc chủng loại), và (4) trong dài hạn khi người mua có thời gian điều chỉnh.',
    explanationEn: 'Price elasticity of demand is higher when (1) close substitutes are available, (2) the good is a luxury rather than a necessity, (3) the market is narrowly defined, and (4) buyers have a longer time horizon to adjust.'
  },
  {
    id: 'ch05-q2',
    chapterId: 'ch05',
    topicVi: 'Độ co giãn trên Đường cầu tuyến tính',
    topicEn: 'Elasticity Along a Linear Demand Curve',
    questionVi: 'Tính chất chính xác của độ co giãn của cầu theo giá dọc theo một đường cầu tuyến tính dốc xuống là gì?',
    questionEn: 'What is true about price elasticity of demand along a downward-sloping linear (straight-line) demand curve?',
    options: [
      {
        vi: 'Độ co giãn không đổi tại mọi điểm trên đường cầu vì độ dốc của đường thẳng là hằng số.',
        en: 'Elasticity is constant at every point along the curve because the slope of a straight line is constant.'
      },
      {
        vi: 'Độ co giãn nhỏ hơn 1 ở vùng giá cao – lượng thấp và lớn hơn 1 ở vùng giá thấp – lượng cao.',
        en: 'Elasticity is less than 1 in the high-price, low-quantity region and greater than 1 in the low-price, high-quantity region.'
      },
      {
        vi: 'Dù độ dốc đường cầu tuyến tính không đổi, độ co giãn lại giảm dần từ trên xuống dưới: co giãn nhiều (ED > 1) ở vùng giá cao – lượng thấp, bằng 1 tại trung điểm và ít co giãn (ED < 1) ở vùng giá thấp – lượng cao.',
        en: 'Although the slope is constant, elasticity falls moving down the curve: elastic (ED > 1) at high prices and low quantities, unit elastic at the midpoint, and inelastic (ED < 1) at low prices and high quantities.'
      },
      {
        vi: 'Độ co giãn luôn bằng 1 tại mọi điểm để đảm bảo tổng doanh thu không đổi.',
        en: 'Elasticity equals 1 everywhere along the line so that total revenue stays constant.'
      }
    ],
    answerIndex: 2,
    explanationVi: 'Độ dốc là tỷ lệ thay đổi tuyệt đối (ΔP / ΔQ), còn độ co giãn là tỷ lệ phần trăm thay đổi (%ΔQ / %ΔP). Ở vùng giá cao – lượng thấp, cùng một mức thay đổi tuyệt đối tương ứng phần trăm Q lớn và phần trăm P nhỏ nên cầu co giãn nhiều; ngược lại ở vùng giá thấp – lượng cao cầu ít co giãn.',
    explanationEn: 'Slope measures the ratio of absolute changes (ΔP / ΔQ), whereas elasticity measures the ratio of percentage changes. At high prices and low quantities, percentage changes in Q are large relative to P, making demand elastic; the opposite holds at low prices and high quantities.'
  },
  {
    id: 'ch05-q3',
    chapterId: 'ch05',
    topicVi: 'Độ co giãn và Tổng doanh thu',
    topicEn: 'Elasticity and Total Revenue',
    questionVi: 'Khi cầu đối với một hàng hóa là ÍT CO GIÃN theo giá (ED < 1), việc doanh nghiệp giảm giá bán sẽ tác động thế nào đến Tổng doanh thu (TR = P × Q)?',
    questionEn: 'When demand for a good is price-INELASTIC (ED < 1), how does cutting the selling price affect Total Revenue (TR = P × Q)?',
    options: [
      {
        vi: 'Tổng doanh thu tăng lên vì lượng bán tăng với tỷ lệ phần trăm lớn hơn tỷ lệ giảm giá.',
        en: 'Total revenue rises because quantity sold increases by a larger percentage than price falls.'
      },
      {
        vi: 'Tổng doanh thu giảm xuống vì phần trăm tăng của lượng bán nhỏ hơn phần trăm giảm của giá.',
        en: 'Total revenue falls because the percentage increase in quantity sold is smaller than the percentage drop in price.'
      },
      {
        vi: 'Tổng doanh thu không thay đổi vì hai hiệu ứng giá và lượng luôn triệt tiêu hoàn toàn nhau.',
        en: 'Total revenue stays unchanged because price and quantity effects always cancel each other out.'
      },
      {
        vi: 'Tổng doanh thu bằng không vì đường cầu ít co giãn không cho phép tăng lượng bán.',
        en: 'Total revenue drops to zero because inelastic demand prevents any rise in quantity sold.'
      }
    ],
    answerIndex: 1,
    explanationVi: 'Khi cầu ít co giãn (ED < 1), người mua phản ứng yếu với giá nên giá (P) và tổng doanh thu (TR) biến động CÙNG chiều: giảm giá làm lượng bán tăng ít hơn tỷ lệ giảm giá, khiến tổng doanh thu sụt giảm. (Chỉ khi cầu co giãn nhiều ED > 1, giảm giá mới làm tăng TR).',
    explanationEn: 'When demand is inelastic (ED < 1), quantity responds proportionately less than price, so price and total revenue move in the SAME direction. Cutting price brings too small a percentage increase in sales to offset the lower price per unit, reducing TR.'
  },
  {
    id: 'ch05-q4',
    chapterId: 'ch05',
    topicVi: 'Độ co giãn thu nhập và giá chéo',
    topicEn: 'Income and Cross-Price Elasticities',
    questionVi: 'Dấu toán học của Độ co giãn cầu theo thu nhập (EI) và Độ co giãn cầu theo giá chéo (EXY) cho phép phân loại hàng hóa như thế nào?',
    questionEn: 'How do the algebraic signs of Income Elasticity of Demand (EI) and Cross-Price Elasticity of Demand (EXY) classify goods?',
    options: [
      {
        vi: 'EI < 0 là hàng hóa thông thường; EXY > 0 là hai hàng hóa bổ sung.',
        en: 'EI < 0 indicates a normal good; EXY > 0 indicates complements.'
      },
      {
        vi: 'EI > 0 là hàng hóa thứ cấp; EXY < 0 là hai hàng hóa thay thế.',
        en: 'EI > 0 indicates an inferior good; EXY < 0 indicates substitutes.'
      },
      {
        vi: 'Cả EI và EXY đều luôn được lấy giá trị tuyệt đối và bỏ dấu âm như độ co giãn cầu theo giá.',
        en: 'Both EI and EXY always drop the minus sign just like own-price elasticity of demand.'
      },
      {
        vi: 'EI > 0 là hàng thông thường và EI < 0 là hàng thứ cấp; trong khi EXY > 0 là hàng thay thế và EXY < 0 là hàng bổ sung.',
        en: 'EI > 0 identifies a normal good and EI < 0 an inferior good; whereas EXY > 0 identifies substitutes and EXY < 0 identifies complements.'
      }
    ],
    answerIndex: 3,
    explanationVi: 'Khác với độ co giãn theo giá của chính hàng hóa đó, dấu âm hay dương của EI và EXY mang ý nghĩa phân loại kinh tế quan trọng: thu nhập tăng làm tăng cầu hàng thông thường (EI > 0) và giảm cầu hàng thứ cấp (EI < 0); giá Y tăng làm tăng cầu hàng thay thế X (EXY > 0) và giảm cầu hàng bổ sung X (EXY < 0).',
    explanationEn: 'Unlike own-price elasticity, signs matter critically for EI and EXY: higher income raises demand for normal goods (EI > 0) and lowers it for inferior goods (EI < 0); higher price of good Y boosts demand for substitutes (EXY > 0) and reduces it for complements (EXY < 0).'
  },
  {
    id: 'ch05-q5',
    chapterId: 'ch05',
    topicVi: 'Nghịch lý Nông nghiệp và Độ co giãn',
    topicEn: 'Farm Paradox & Elasticity Application',
    questionVi: 'Vì sao một đột phá công nghệ nông nghiệp giúp tăng mạnh năng suất lúa mì lại thường trở thành “tin xấu” đối với tổng doanh thu của toàn bộ nông dân trồng lúa mì?',
    questionEn: 'Why can a major agricultural breakthrough that boosts wheat yields turn out to be "bad news" for the total revenue of wheat farmers as a group?',
    options: [
      {
        vi: 'Vì công nghệ mới làm đường cầu lúa mì dịch chuyển mạnh sang trái.',
        en: 'Because the new technology shifts the demand curve for wheat sharply to the left.'
      },
      {
        vi: 'Vì cung lúa mì quá co giãn nên không thể giảm giá bán khi sản lượng tăng.',
        en: 'Because wheat supply is so elastic that prices cannot fall when output expands.'
      },
      {
        vi: 'Vì cung dịch chuyển sang phải trong khi cầu lúa mì ít co giãn theo giá (ED < 1), làm giá giảm mạnh hơn nhiều so với mức tăng sản lượng, khiến tổng doanh thu sụt giảm.',
        en: 'Because supply shifts right against a price-inelastic demand for wheat (ED < 1), causing price to plunge proportionately more than quantity rises and reducing total revenue.'
      },
      {
        vi: 'Vì người tiêu dùng coi lúa mì là hàng hóa hoàn toàn co giãn theo giá nên ngừng mua ngay khi giá giảm.',
        en: 'Because wheat has perfectly elastic demand, causing buyers to stop buying as soon as price falls.'
      }
    ],
    answerIndex: 2,
    explanationVi: 'Đây là ứng dụng kinh điển của Mankiw kết hợp cung – cầu và độ co giãn: tiến bộ kỹ thuật đẩy đường cung lúa mì sang phải. Do lương thực thiết yếu có cầu ít co giãn theo giá (ED < 1), giá cân bằng giảm sâu hơn tỷ lệ tăng sản lượng bán ra, kéo tổng doanh thu TR = P × Q của ngành nông nghiệp đi xuống.',
    explanationEn: 'In this classic Mankiw application, higher productivity shifts wheat supply to the right. Because demand for basic staples like wheat is price-inelastic (ED < 1), the percentage drop in price exceeds the percentage rise in quantity sold, reducing farmers’ total revenue.'
  },

  /* ==========================================================================
   * CHAPTER 6: SUPPLY, DEMAND, AND GOVERNMENT POLICIES (ch06-q1 .. ch06-q5)
   * ========================================================================== */
  {
    id: 'ch06-q1',
    chapterId: 'ch06',
    topicVi: 'Giá trần ràng buộc và Thiếu hụt',
    topicEn: 'Binding Price Ceilings & Rationing',
    questionVi: 'Khi Chính phủ áp đặt một mức GIÁ TRẦN (Price ceiling) có hiệu lực ràng buộc đối với một hàng hóa thiết yếu, điều gì sẽ xảy ra trên thị trường?',
    questionEn: 'When the government imposes a BINDING price ceiling on an essential good, what outcome occurs in the market?',
    options: [
      {
        vi: 'Mức giá trần nằm trên giá cân bằng nên tạo ra dư cung hàng hóa kéo dài.',
        en: 'The price ceiling lies above equilibrium price and creates a persistent surplus of the good.'
      },
      {
        vi: 'Thị trường vẫn tự cân bằng tại giao điểm cung – cầu cũ mà không bị bóp méo.',
        en: 'The market stays at the original supply-and-demand equilibrium without distortion.'
      },
      {
        vi: 'Lượng cung vượt lượng cầu nên người bán phải giảm giá để giải phóng hàng tồn.',
        en: 'Quantity supplied exceeds quantity demanded, forcing sellers to lower prices to clear inventory.'
      },
      {
        vi: 'Mức giá trần nằm dưới giá cân bằng, gây ra tình trạng thiếu hụt (QD > QS) và phát sinh các cơ chế phân bổ phi giá như xếp hàng dài hoặc phân biệt đối xử.',
        en: 'The ceiling lies below equilibrium price, causing a shortage (QD > QS) and leading to inefficient non-price rationing such as long lines or seller bias.'
      }
    ],
    answerIndex: 3,
    explanationVi: 'Giá trần (mức giá tối đa hợp pháp) chỉ có tính ràng buộc khi đặt THẤP HƠN giá cân bằng thị trường (giá trần < P*). Khi đó lượng cầu vượt quá lượng cung gây thiếu hụt, buộc người bán phân bổ hàng hóa bằng cách xếp hàng, ưu ái người quen hoặc giảm chất lượng.',
    explanationEn: 'A price ceiling (legal maximum price) is binding only when set BELOW the equilibrium price. At the capped price, QD > QS, creating a shortage and forcing non-price rationing mechanisms that are often unfair and inefficient.'
  },
  {
    id: 'ch06-q2',
    chapterId: 'ch06',
    topicVi: 'Kiểm soát tiền thuê nhà ngắn hạn vs. dài hạn',
    topicEn: 'Rent Control: Short Run vs. Long Run',
    questionVi: 'Tại sao chính sách kiểm soát tiền thuê nhà (Rent control) lại gây ra tình trạng thiếu hụt nhà ở nghiêm trọng hơn nhiều trong DÀI HẠN so với trong NGẮN HẠN?',
    questionEn: 'Why does rent control create a much larger housing shortage in the LONG RUN than in the SHORT RUN?',
    options: [
      {
        vi: 'Vì trong dài hạn cả cung nhà cho thuê (xây mới, bảo trì) và cầu thuê nhà đều co giãn theo giá mạnh hơn nhiều so với ngắn hạn.',
        en: 'Because in the long run both housing supply (new construction, maintenance) and housing demand are far more price-elastic than in the short run.'
      },
      {
        vi: 'Vì trong dài hạn đường cung nhà ở trở nên hoàn toàn không co giãn và thẳng đứng.',
        en: 'Because in the long run the supply of housing becomes perfectly inelastic and vertical.'
      },
      {
        vi: 'Vì chi phí xây dựng nhà ở luôn giảm xuống bằng không theo thời gian.',
        en: 'Because the cost of constructing apartments falls to zero over time.'
      },
      {
        vi: 'Vì trong dài hạn mức trần tiền thuê nhà tự động bị đẩy lên cao hơn giá cân bằng.',
        en: 'Because in the long run the rent ceiling automatically rises above the equilibrium rent.'
      }
    ],
    answerIndex: 0,
    explanationVi: 'Trong ngắn hạn, số lượng căn hộ gần như cố định nên cung ít co giãn và thiếu hụt còn nhỏ. Về dài hạn, chủ nhà ngừng xây mới, bỏ mặc bảo trì hoặc chuyển mục đích sử dụng (cung co giãn mạnh), còn nhiều người tìm chuyển đến thuê nhà giá rẻ (cầu co giãn mạnh), làm khoảng cách QD − QS nới rộng rất lớn.',
    explanationEn: 'In the short run, landlords have a fixed number of apartments and renters adjust slowly, keeping the shortage modest. Over the long run, builders stop constructing rentals and landlords stop maintaining units while more renters seek cheap housing, making both curves much flatter and the shortage far larger.'
  },
  {
    id: 'ch06-q3',
    chapterId: 'ch06',
    topicVi: 'Giá sàn và Tiền lương tối thiểu',
    topicEn: 'Binding Price Floors & Minimum Wage',
    questionVi: 'Khi luật tiền lương tối thiểu được đặt CAO HƠN mức lương cân bằng đối với lao động phổ thông ít kỹ năng, hệ quả kinh tế trực tiếp trên thị trường lao động này là gì?',
    questionEn: 'When a minimum-wage law is set ABOVE the equilibrium wage in the market for low-skilled labor, what is the direct economic consequence?',
    options: [
      {
        vi: 'Giá sàn không ràng buộc nên tiền lương và việc làm hoàn toàn không bị ảnh hưởng.',
        en: 'The price floor is non-binding, leaving wages and employment completely unaffected.'
      },
      {
        vi: 'Giá sàn trở nên ràng buộc, làm lượng cung lao động vượt quá lượng cầu lao động và tạo ra dư cung lao động (thất nghiệp).',
        en: 'The price floor is binding, causing quantity of labor supplied to exceed quantity demanded and creating a labor surplus (unemployment).'
      },
      {
        vi: 'Doanh nghiệp sẽ tuyển dụng nhiều lao động phổ thông hơn để bù đắp chi phí tiền lương.',
        en: 'Firms hire even more low-skilled workers to offset the higher wage rate.'
      },
      {
        vi: 'Thị trường lao động rơi vào tình trạng thiếu hụt nhân công nghiêm trọng ở mức lương tối thiểu.',
        en: 'The labor market experiences a severe shortage of workers at the minimum wage.'
      }
    ],
    answerIndex: 1,
    explanationVi: 'Tiền lương tối thiểu là một dạng giá sàn (mức giá tối thiểu hợp pháp). Khi đặt cao hơn điểm cân bằng (mức lương sàn > W*), mức lương tối thiểu có tính ràng buộc: nhiều người muốn đi làm hơn nhưng doanh nghiệp lại cắt giảm tuyển dụng, dẫn đến dư thừa lao động tức thất nghiệp ở nhóm lao động ít kỹ năng.',
    explanationEn: 'A minimum wage acts as a price floor. When set above the market equilibrium wage, it is binding: more workers want jobs at the higher wage while firms demand fewer labor hours, resulting in a labor surplus—that is, unemployment.'
  },
  {
    id: 'ch06-q4',
    chapterId: 'ch06',
    topicVi: 'Định lý Tương đương Thuế',
    topicEn: 'Tax Incidence Equivalence',
    questionVi: 'Nếu Chính phủ chuyển cùng một mức thuế trên mỗi đơn vị sản phẩm từ việc thu trực tiếp ở NGƯỜI MUA sang thu trực tiếp ở NGƯỜI BÁN, kết quả cân bằng mới sẽ thay đổi như thế nào?',
    questionEn: 'If the government replaces a per-unit tax collected from BUYERS with an identical per-unit tax collected from SELLERS, how does the new market equilibrium compare?',
    options: [
      {
        vi: 'Người bán sẽ phải gánh toàn bộ thuế thay vì người mua gánh toàn bộ như trước.',
        en: 'Sellers will bear the entire tax burden instead of buyers bearing the entire burden.'
      },
      {
        vi: 'Sản lượng giao dịch giảm mạnh hơn khi đánh thuế vào người bán so với khi đánh thuế vào người mua.',
        en: 'Equilibrium quantity falls much more when the tax is levied on sellers than on buyers.'
      },
      {
        vi: 'Giá người mua thực trả (PB), giá người bán thực nhận (PS), sản lượng cân bằng (QT) và tỷ lệ gánh nặng thuế hoàn toàn GIỐNG NHAU trong cả hai trường hợp.',
        en: 'The price buyers pay (PB), the net price sellers receive (PS), the equilibrium quantity (QT), and the tax incidence are completely IDENTICAL in both cases.'
      },
      {
        vi: 'Thuế đánh vào người mua làm tăng giá cân bằng, còn thuế đánh vào người bán làm giảm giá cân bằng.',
        en: 'A tax on buyers raises the equilibrium price paid by buyers, while a tax on sellers lowers it.'
      }
    ],
    answerIndex: 2,
    explanationVi: 'Đây là Định lý Tương đương Thuế trong Chương 6: dù luật quy định ai là người nộp thuế (kéo đường cầu xuống hoặc đẩy đường cung lên đúng bằng mức thuế), thuế vẫn tạo ra một chiếc nêm giống hệt nhau giữa PB và PS. Do đó kết quả kinh tế thực chất không phụ thuộc vào chủ thể nộp thuế trên danh nghĩa.',
    explanationEn: 'Tax equivalence shows that whether a tax is imposed statutorily on buyers (shifting D down) or sellers (shifting S up), it places the exact same wedge between PB and PS. Consequently, PB, PS, QT, and the economic division of the burden are identical.'
  },
  {
    id: 'ch06-q5',
    chapterId: 'ch06',
    topicVi: 'Độ co giãn và Phân chia Gánh nặng thuế',
    topicEn: 'Elasticity and Tax Incidence',
    questionVi: 'Khi Chính phủ đánh thuế đơn vị lên một mặt hàng có cầu RẤT CO GIÃN nhưng cung lại ÍT CO GIÃN (như du thuyền hạng sang trong ngắn hạn), bên nào gánh phần lớn gánh nặng thuế?',
    questionEn: 'When a per-unit tax is placed on a market where demand is highly price-ELASTIC while supply is price-INELASTIC (such as luxury yachts in the short run), who bears most of the tax burden?',
    options: [
      {
        vi: 'Người mua gánh phần lớn vì họ có khả năng chi trả tài chính cao hơn.',
        en: 'Buyers bear most of the burden because they have greater financial ability to pay.'
      },
      {
        vi: 'Người bán gánh phần lớn gánh nặng thuế vì họ khó rút khỏi thị trường, trong khi người mua dễ dàng cắt giảm mua hoặc chuyển sang lựa chọn khác.',
        en: 'Sellers bear most of the tax burden because it is harder for them to exit the market, whereas buyers can easily cut back purchases or walk away.'
      },
      {
        vi: 'Gánh nặng thuế luôn được chia đều đúng một nửa cho mỗi bên bất kể độ co giãn.',
        en: 'The tax burden is always split strictly equally between buyers and sellers regardless of elasticities.'
      },
      {
        vi: 'Chính phủ gánh phần lớn gánh nặng thuế vì doanh thu thuế bị triệt tiêu ngay lập tức.',
        en: 'The government bears most of the burden because tax revenue immediately drops to zero.'
      }
    ],
    answerIndex: 1,
    explanationVi: 'Quy luật chung về phân chia gánh nặng thuế: gánh nặng thuế rơi nhiều hơn vào phía thị trường ÍT co giãn hơn. Phía ít co giãn có ít lựa chọn thay thế hơn và khó rời bỏ thị trường khi giá bất lợi, nên buộc phải gánh phần lớn chiếc nêm thuế.',
    explanationEn: 'The core principle of tax incidence is that a tax burden falls more heavily on the side of the market that is LESS price-elastic. Because sellers in an inelastic-supply market cannot easily leave, they accept a much lower net price while elastic buyers walk away.'
  },

  /* ==========================================================================
   * CHAPTER 7: CONSUMERS, PRODUCERS, AND THE EFFICIENCY OF MARKETS (ch07-q1 .. ch07-q5)
   * ========================================================================== */
  {
    id: 'ch07-q1',
    chapterId: 'ch07',
    topicVi: 'Giá sẵn lòng trả và Thặng dư tiêu dùng',
    topicEn: 'Willingness to Pay & Consumer Surplus',
    questionVi: 'Trên đồ thị thị trường, độ cao của đường Cầu tại mỗi mức sản lượng Q biểu thị đại lượng nào, và việc giá thị trường giảm xuống làm tăng Thặng dư tiêu dùng (CS) vì những lý do gì?',
    questionEn: 'On a market graph, what does the height of the Demand curve at any quantity Q measure, and why does a lower market price increase Consumer Surplus (CS)?',
    options: [
      {
        vi: 'Độ cao đường cầu là chi phí cận biên của người bán; giá giảm chỉ làm tăng thặng dư cho người mua mới.',
        en: 'Demand height measures the marginal seller’s cost; lower prices raise CS only for new buyers.'
      },
      {
        vi: 'Độ cao đường cầu là giá thấp nhất người mua chấp nhận; giá giảm làm giảm CS do lượng cầu tăng.',
        en: 'Demand height measures the lowest acceptable price; lower prices reduce CS as quantity demanded rises.'
      },
      {
        vi: 'Độ cao đường cầu là giá sẵn lòng trả (WTP) của người mua cận biên; giá giảm làm tăng CS nhờ người mua hiện hữu trả ít hơn và thu hút thêm người mua mới gia nhập thị trường.',
        en: 'Demand height measures the marginal buyer’s willingness to pay (WTP); a lower price raises CS both because existing buyers pay less and because additional buyers enter the market.'
      },
      {
        vi: 'Độ cao đường cầu bằng đúng thặng dư sản xuất tại mức sản lượng đó.',
        en: 'Demand height equals producer surplus at that level of output.'
      }
    ],
    answerIndex: 2,
    explanationVi: 'Tại bất kỳ sản lượng Q nào, chiều cao đường cầu phản ánh WTP của người mua cận biên (người sẽ rời thị trường nếu giá cao hơn). Thặng dư tiêu dùng là diện tích nằm dưới đường cầu và trên mức giá; khi giá giảm, cả nhóm khách cũ được lợi thêm và nhóm khách mới tham gia đều tạo thêm CS.',
    explanationEn: 'At any Q, the height of the demand curve equals the WTP of the marginal buyer. Total consumer surplus is the area below the demand curve and above the price; a lower price increases CS for existing buyers and adds surplus from new buyers entering the market.'
  },
  {
    id: 'ch07-q2',
    chapterId: 'ch07',
    topicVi: 'Chi phí người bán và Thặng dư sản xuất',
    topicEn: 'Seller Cost & Producer Surplus',
    questionVi: 'Trong kinh tế học phúc lợi, khái niệm “Chi phí” của người bán khi đo lường Thặng dư sản xuất (PS = P − Cost) bao hàm nội dung nào sau đây?',
    questionEn: 'In welfare economics, what does a seller’s "Cost" include when defining Producer Surplus (PS = P − Cost)?',
    options: [
      {
        vi: 'Chỉ bao gồm các hóa đơn tiền mặt trực tiếp chi trả cho nguyên vật liệu thô.',
        en: 'Only direct cash invoices paid for raw materials.'
      },
      {
        vi: 'Giá trị của mọi thứ mà người bán phải từ bỏ để sản xuất hàng hóa (bao gồm cả chi phí cơ hội về thời gian), đo bằng độ cao đường cung tại mỗi mức sản lượng.',
        en: 'The value of everything a seller must give up to produce the good (including opportunity cost of time), represented by the height of the supply curve.'
      },
      {
        vi: 'Toàn bộ doanh thu bán hàng trừ đi tiền thuế nộp cho Chính phủ.',
        en: 'Total sales revenue minus taxes paid to the government.'
      },
      {
        vi: 'Khoản lợi nhuận tối đa mà đối thủ cạnh tranh thu được trên thị trường khác.',
        en: 'The maximum profit earned by competitors in an unrelated industry.'
      }
    ],
    answerIndex: 1,
    explanationVi: 'Chi phí của người bán phản ánh mức giá tối thiểu họ sẵn lòng bán (willingness to sell) — tức toàn bộ chi phí cơ hội của nguồn lực bỏ ra. Tại mỗi mức Q, độ cao đường cung chính là chi phí của người bán cận biên, và PS là phần diện tích nằm dưới mức giá và trên đường cung.',
    explanationEn: 'Seller cost measures the value of everything a seller must give up to supply a good (including opportunity cost), determining willingness to sell. The supply curve’s height reflects the marginal seller’s cost, and PS equals the area above S and below P.'
  },
  {
    id: 'ch07-q3',
    chapterId: 'ch07',
    topicVi: 'Ba tính chất hiệu quả của Cân bằng thị trường',
    topicEn: 'Three Efficiency Properties of Competitive Equilibrium',
    questionVi: 'Phát biểu nào sau đây mô tả ĐẦY ĐỦ và chính xác lý do trạng thái cân bằng cung – cầu cạnh tranh tự do tối đa hóa Tổng thặng dư xã hội?',
    questionEn: 'Which statement accurately explains why a free competitive market equilibrium maximizes Total Surplus?',
    options: [
      {
        vi: 'Hàng hóa được tiêu dùng bởi những người mua định giá cao nhất (WTP ≥ P*), được sản xuất bởi những người bán có chi phí thấp nhất (Cost ≤ P*), và sản lượng Q* khiến giá trị cận biên bằng chi phí cận biên.',
        en: 'Goods go to the buyers who value them most (WTP ≥ P*), are produced by the lowest-cost sellers (Cost ≤ P*), and Q* equates marginal buyer value to marginal seller cost.'
      },
      {
        vi: 'Vì thị trường cân bằng luôn phân phối hàng hóa đồng đều cho mọi người dân bất kể mức thu nhập.',
        en: 'Because market equilibrium distributes goods equally to every citizen regardless of income.'
      },
      {
        vi: 'Vì tại mọi mức sản lượng lớn hơn Q*, giá trị đối với người mua vẫn luôn cao hơn chi phí sản xuất.',
        en: 'Because at all quantities beyond Q*, buyer value still exceeds production cost.'
      },
      {
        vi: 'Vì cân bằng cạnh tranh bảo đảm thặng dư tiêu dùng luôn lớn hơn tuyệt đối thặng dư sản xuất.',
        en: 'Because competitive equilibrium guarantees consumer surplus strictly exceeds producer surplus.'
      }
    ],
    answerIndex: 0,
    explanationVi: 'Cân bằng cạnh tranh đạt hiệu quả phân bổ nhờ 3 tính chất: phân bổ cho người mua có WTP cao nhất, giao sản xuất cho người bán có chi phí thấp nhất, và tại Q* thì không thể tăng thêm hay giảm bớt sản lượng mà không làm giảm tổng thặng dư (vì với Q < Q*: WTP > Cost, còn với Q > Q*: WTP < Cost).',
    explanationEn: 'Competitive equilibrium achieves efficiency through three properties: highest-WTP buyers consume, lowest-cost sellers produce, and no deviation from Q* can raise total surplus (since WTP > Cost below Q* and WTP < Cost above Q*).'
  },
  {
    id: 'ch07-q4',
    chapterId: 'ch07',
    topicVi: 'Tổng thặng dư và Công bằng xã hội',
    topicEn: 'Total Surplus: Efficiency vs. Equity',
    questionVi: 'Trong khuôn khổ Kinh tế học Phúc lợi (Chương 7), nhận định nào về Tổng thặng dư (TS = CS + PS) là chính xác nhất?',
    questionEn: 'Within the framework of Welfare Economics (Chapter 7), which statement about Total Surplus (TS = CS + PS) is most accurate?',
    options: [
      {
        vi: 'Tổng thặng dư đo lường chênh lệch giữa số tiền người mua trả và doanh thu người bán nhận.',
        en: 'Total surplus measures the difference between what buyers pay and what sellers receive.'
      },
      {
        vi: 'Tối đa hóa tổng thặng dư đồng nghĩa với việc bảo đảm mọi cá nhân trong xã hội đều đạt mức bình đẳng thu nhập.',
        en: 'Maximizing total surplus automatically guarantees income equality across all individuals in society.'
      },
      {
        vi: 'Số tiền người mua trả không bao giờ triệt tiêu với số tiền người bán nhận khi cộng gộp CS + PS.',
        en: 'The amount paid by buyers never cancels out with the amount received by sellers when summing CS + PS.'
      },
      {
        vi: 'Tổng thặng dư bằng Giá trị đối với người mua trừ Chi phí của người bán; việc tối đa hóa TS phản ánh tính hiệu quả chứ không tự động hàm ý sự công bằng hay bình đẳng.',
        en: 'Total surplus equals Value to buyers minus Cost to sellers; maximizing TS achieves economic efficiency rather than automatically ensuring fairness or equality.'
      }
    ],
    answerIndex: 3,
    explanationVi: 'Khi cộng CS = (Value to buyers − P × Q) và PS = (P × Q − Cost to sellers), khoản tiền giao dịch P × Q triệt tiêu lẫn nhau nên TS = Value to buyers − Cost to sellers. Một kết cục tối đa hóa TS là hiệu quả (efficiency), nhưng nhà hoạch định chính sách vẫn có thể quan tâm thêm đến công bằng (equality).',
    explanationEn: 'Summing CS and PS cancels the transfer price paid by buyers to sellers, leaving TS = Value to buyers − Cost to sellers. Maximizing TS defines efficiency, whereas policymakers also weigh equity and fairness.'
  },
  {
    id: 'ch07-q5',
    chapterId: 'ch07',
    topicVi: 'Giả định Hiệu quả và Thất bại thị trường',
    topicEn: 'Assumptions Behind Market Efficiency',
    questionVi: 'Kết luận “thị trường tự do phân bổ nguồn lực đạt hiệu quả tối đa” KHÔNG còn chắc chắn đúng khi một trong hai giả định nền tảng nào sau đây bị vi phạm?',
    questionEn: 'The conclusion that "free markets allocate resources efficiently" may fail to hold when either of which two key assumptions is violated?',
    options: [
      {
        vi: 'Khi thị trường tồn tại quyền lực thị trường (cạnh tranh không hoàn hảo) hoặc xuất hiện ngoại tác tác động tới bên thứ ba ngoài thị trường.',
        en: 'When market power (imperfect competition) exists or externalities affect bystanders outside the market.'
      },
      {
        vi: 'Khi người mua và người bán đều theo đuổi lợi ích cá nhân riêng của mình.',
        en: 'When buyers and sellers act strictly in their own self-interest.'
      },
      {
        vi: 'Khi đường cầu dốc xuống và đường cung dốc lên cắt nhau tại một mức giá dương.',
        en: 'When a downward-sloping demand curve and upward-sloping supply curve intersect at a positive price.'
      },
      {
        vi: 'Khi số lượng người mua và người bán quá đông khiến không ai tự quyết định được giá thị trường.',
        en: 'When buyers and sellers are so numerous that no individual participant can influence the market price.'
      }
    ],
    answerIndex: 0,
    explanationVi: 'Phân tích hiệu quả ở Chương 7 giả định: (1) các thị trường cạnh tranh hoàn hảo (không có quyền lực thị trường chi phối giá) và (2) kết quả thị trường chỉ ảnh hưởng đến chính người mua và người bán trong thị trường đó (không có ngoại tác). Khi quyền lực thị trường hoặc ngoại tác xuất hiện, thị trường tự do có thể thất bại.',
    explanationEn: 'Chapter 7 efficiency rests on two assumptions: (1) markets are perfectly competitive (no market power) and (2) market outcomes affect only buyers and sellers in that market (no externalities). Violating either creates market failure.'
  },

  /* ==========================================================================
   * CHAPTER 8: APPLICATION: THE COSTS OF TAXATION (ch08-q1 .. ch08-q5)
   * ========================================================================== */
  {
    id: 'ch08-q1',
    chapterId: 'ch08',
    topicVi: 'Bản chất của Tổn thất vô ích (DWL)',
    topicEn: 'Nature of Deadweight Loss',
    questionVi: 'Tại sao việc Chính phủ đánh thuế đơn vị lên một hàng hóa lại gây ra Tổn thất vô ích (Deadweight loss — DWL) cho xã hội?',
    questionEn: 'Why does imposing a per-unit tax on a good create a Deadweight Loss (DWL) for society?',
    options: [
      {
        vi: 'Vì toàn bộ số tiền thuế thu được của Chính phủ bị tiêu hủy khỏi nền kinh tế.',
        en: 'Because all tax revenue collected by the government disappears from total surplus.'
      },
      {
        vi: 'Vì thuế làm biến dạng động cơ khiến người mua mua ít hơn và người bán bán ít hơn, triệt tiêu những giao dịch đôi bên cùng có lợi mà tại đó giá sẵn lòng trả vượt quá chi phí sản xuất.',
        en: 'Because the tax distorts incentives, causing buyers to buy less and sellers to sell less and preventing mutually beneficial trades where buyers’ WTP exceeds sellers’ cost.'
      },
      {
        vi: 'Vì thuế luôn làm giá người bán thực nhận tăng cao hơn mức giá cân bằng trước thuế.',
        en: 'Because the tax always pushes the net price sellers receive above the pre-tax equilibrium price.'
      },
      {
        vi: 'Vì thuế khiến thặng dư tiêu dùng giảm đúng bằng phần doanh thu thuế thu được mà không làm thay đổi sản lượng.',
        en: 'Because the tax reduces consumer surplus by the exact amount of tax revenue without changing equilibrium quantity.'
      }
    ],
    answerIndex: 1,
    explanationVi: 'Doanh thu thuế vẫn nằm trong tổng thặng dư xã hội (được chuyển sang khu vực công để tài trợ dịch vụ công). Tổn thất vô ích (DWL) phát sinh vì quy mô thị trường bị thu hẹp từ QE xuống QT, làm mất đi các đơn vị hàng hóa có giá trị đối với người mua lớn hơn chi phí của người bán.',
    explanationEn: 'Tax revenue itself is a transfer rather than a net social loss. Deadweight loss arises because the tax shrinks output from QE to QT, eliminating mutually advantageous trades for which buyers’ willingness to pay exceeds sellers’ cost.'
  },
  {
    id: 'ch08-q2',
    chapterId: 'ch08',
    topicVi: 'Độ co giãn và Quy mô Tổn thất vô ích',
    topicEn: 'Elasticities & the Size of Deadweight Loss',
    questionVi: 'Nhân tố nào quyết định độ lớn của Tổn thất vô ích (DWL) khi Chính phủ áp dụng cùng một mức thuế đơn vị lên các thị trường khác nhau?',
    questionEn: 'What primarily determines the size of the Deadweight Loss (DWL) when the government imposes a given per-unit tax across different markets?',
    options: [
      {
        vi: 'Mức độ co giãn của cung và cầu càng nhỏ (dốc đứng) thì tổn thất vô ích càng lớn.',
        en: 'The less elastic (steeper) supply and demand are, the larger the deadweight loss.'
      },
      {
        vi: 'Việc đánh thuế lên người mua hay lên người bán sẽ quyết định thị trường nào có DWL lớn hơn.',
        en: 'Whether the tax is statutorily levied on buyers or on sellers determines which market suffers a larger DWL.'
      },
      {
        vi: 'Tổn thất vô ích luôn bằng nhau giữa các thị trường miễn là thuế suất giống nhau.',
        en: 'Deadweight loss is always identical across markets as long as the tax per unit is the same.'
      },
      {
        vi: 'Độ co giãn theo giá của cung và/hoặc cầu càng lớn thì sản lượng giao dịch bị thu hẹp càng nhiều, làm DWL càng lớn.',
        en: 'The greater the price elasticities of supply and/or demand, the more equilibrium quantity shrinks and the larger the DWL becomes.'
      }
    ],
    answerIndex: 3,
    explanationVi: 'Độ co giãn đo lường mức độ phản ứng của người mua và người bán trước biến động giá do thuế gây ra. Cung và cầu càng co giãn thì cùng một chiếc nêm thuế sẽ đẩy lượng giao dịch giảm càng mạnh dưới mức tối ưu xã hội, tạo ra tam giác DWL càng rộng. (Nếu một phía hoàn toàn không co giãn, DWL bằng 0).',
    explanationEn: 'Price elasticities measure how strongly buyers and sellers respond to the tax wedge. The more elastic supply or demand is, the more quantity falls below the surplus-maximizing level and the larger the resulting deadweight loss.'
  },
  {
    id: 'ch08-q3',
    chapterId: 'ch08',
    topicVi: 'Thay đổi mức thuế và Quy luật DWL',
    topicEn: 'Tax Size & Accelerating Deadweight Loss',
    questionVi: 'Trên một thị trường có đường cầu dốc xuống và đường cung dốc lên thông thường, khi Chính phủ tăng gấp đôi mức thuế trên mỗi đơn vị hàng hóa, Tổn thất vô ích (DWL) sẽ thay đổi như thế nào về mặt hình học?',
    questionEn: 'In a standard market with downward-sloping demand and upward-sloping supply, when the government doubles the per-unit tax on a good, how does the Deadweight Loss (DWL) change geometrically?',
    options: [
      {
        vi: 'DWL tăng nhanh hơn nhiều so với mức tăng thuế (tăng gấp bốn lần), vì cả chiều cao (mức thuế) lẫn đáy (mức giảm sản lượng) của tam giác DWL đều tăng gấp đôi.',
        en: 'DWL rises much more than proportionally (quadrupling), because both the height (tax size) and the base (output reduction) of the DWL triangle double.'
      },
      {
        vi: 'DWL tăng đúng bằng hai lần vì tổn thất phúc lợi tỷ lệ thuận tuyến tính với mức thuế.',
        en: 'DWL exactly doubles because welfare loss scales linearly with the size of the tax.'
      },
      {
        vi: 'DWL tăng ít hơn hai lần do phần lớn gánh nặng đã chuyển vào doanh thu thuế.',
        en: 'DWL less than doubles because most of the extra wedge turns into tax revenue.'
      },
      {
        vi: 'DWL giảm dần về không khi mức thuế ngày càng cao.',
        en: 'DWL shrinks toward zero as the tax grows larger.'
      }
    ],
    answerIndex: 0,
    explanationVi: 'Tam giác DWL có hai kích thước tỷ lệ thuận với mức thuế T: độ rộng chiếc nêm thuế và mức sụt giảm sản lượng (QE − QT). Do đó diện tích tam giác DWL tỷ lệ với bình phương mức thuế (T²): khi thuế tăng nhẹ, DWL nhỏ; nhưng khi thuế đã cao, tăng thuế gây tổn thất hiệu quả cực kỳ nặng nề.',
    explanationEn: 'Both dimensions of the deadweight-loss triangle—the tax wedge and the drop in quantity traded—scale proportionally with the tax T. Consequently, DWL grows with the square of the tax size: low taxes cause modest DWL, while high taxes cause disproportionately large losses.'
  },
  {
    id: 'ch08-q4',
    chapterId: 'ch08',
    topicVi: 'Đường cong Laffer và Doanh thu thuế',
    topicEn: 'The Laffer Curve & Tax Revenue',
    questionVi: 'Đường cong Laffer mô tả mối quan hệ lý thuyết nào giữa mức thuế suất (hoặc quy mô thuế) và tổng doanh thu thuế của Chính phủ?',
    questionEn: 'What theoretical relationship does the Laffer Curve illustrate between the size of a tax (or tax rate) and total government tax revenue?',
    options: [
      {
        vi: 'Mức thuế càng tăng cao thì doanh thu thuế luôn tăng liên tục không có giới hạn.',
        en: 'Higher tax rates always cause tax revenue to rise continuously without limit.'
      },
      {
        vi: 'Doanh thu thuế luôn giảm đều ngay từ khi mức thuế bắt đầu tăng từ số không.',
        en: 'Tax revenue decreases steadily from the moment a tax rises above zero.'
      },
      {
        vi: 'Khi thuế tăng từ mức thấp, doanh thu thuế ban đầu tăng lên; nhưng vượt qua một ngưỡng cao nhất định, thuế làm thu hẹp quy mô thị trường quá mạnh khiến doanh thu thuế giảm trở lại (dạng chữ U ngược).',
        en: 'As a tax rises from low levels, tax revenue initially increases; beyond a high threshold, further tax hikes shrink the market so sharply that tax revenue falls (an inverted-U curve).'
      },
      {
        vi: 'Doanh thu thuế đạt cực đại đúng tại điểm mà sản lượng giao dịch trên thị trường bị triệt tiêu về không.',
        en: 'Tax revenue reaches its maximum precisely when market quantity falls to zero.'
      }
    ],
    answerIndex: 2,
    explanationVi: 'Tổng doanh thu thuế bằng tích giữa mức thuế và sản lượng giao dịch (T × QT). Khi T nhỏ, tác động tăng thuế suất thắng thế làm doanh thu tăng; khi T quá lớn, quy mô thị trường (QT) teo tóp mạnh hơn tỷ lệ tăng của T, kéo doanh thu thuế sụt giảm (và tiến về 0 nếu thị trường biến mất).',
    explanationEn: 'Tax revenue equals the tax per unit multiplied by the quantity traded (T × QT). At low taxes, raising T boosts revenue; at very high taxes, the severe contraction in market size (QT) outweighs the higher tax rate, driving revenue downward.'
  },
  {
    id: 'ch08-q5',
    chapterId: 'ch08',
    topicVi: 'Tranh luận về Tổn thất vô ích của Thuế lao động',
    topicEn: 'Debate Over Labor Tax Deadweight Loss',
    questionVi: 'Trong tranh luận về quy mô Chính phủ, các nhà kinh tế thường bất đồng về mức độ lớn của tổn thất vô ích từ thuế thu nhập lao động chủ yếu vì họ có đánh giá khác nhau về yếu tố nào?',
    questionEn: 'In debates over the size of government, economists disagree on how large the deadweight loss from labor income taxation is primarily because they hold different views on which factor?',
    options: [
      {
        vi: 'Mức độ co giãn của cung tiền tệ quốc gia trong ngắn hạn.',
        en: 'The short-run elasticity of the national money supply.'
      },
      {
        vi: 'Việc người lao động hay người sử dụng lao động là bên ký séc nộp thuế trực tiếp.',
        en: 'Whether workers or employers sign the check remitting the tax.'
      },
      {
        vi: 'Giá trị của các hàng hóa công cộng không thể đo đếm bằng tiền.',
        en: 'The unmeasurable value of public goods.'
      },
      {
        vi: 'Độ co giãn của cung lao động — tức mức độ người lao động điều chỉnh số giờ làm, độ tuổi nghỉ hưu, lao động thứ cấp trong gia đình hoặc dịch chuyển sang kinh tế ngầm khi thuế thay đổi.',
        en: 'The elasticity of labor supply—how sensitively workers adjust hours, retirement timing, second-earner participation, or shifts into the underground economy when taxes change.'
      }
    ],
    answerIndex: 3,
    explanationVi: 'Nếu tin rằng cung lao động khá ít co giãn (hầu hết mọi người vẫn làm việc toàn thời gian bất chấp tiền lương sau thuế), thuế lao động chỉ gây DWL nhỏ. Ngược lại, nếu nhiều nhóm lao động phản ứng co giãn với động cơ khuyến khích sau thuế, DWL của thuế thu nhập sẽ rất lớn.',
    explanationEn: 'Those who view labor supply as relatively inelastic conclude that labor taxes create small deadweight losses; those who emphasize elastic adjustments in hours, secondary earners, retirement, and tax evasion conclude that labor taxes cause large distortions.'
  },

  /* ==========================================================================
   * CHAPTER 9: APPLICATION: INTERNATIONAL TRADE (ch09-q1 .. ch09-q5)
   * ========================================================================== */
  {
    id: 'ch09-q1',
    chapterId: 'ch09',
    topicVi: 'Giá thế giới và Chiều hướng thương mại',
    topicEn: 'World Price & Direction of Trade',
    questionVi: 'Đối với một nền kinh tế nhỏ chấp nhận giá thế giới (PW), làm thế nào để xác định quốc gia đó có lợi thế so sánh và sẽ trở thành nước xuất khẩu hay nhập khẩu một mặt hàng khi mở cửa thương mại tự do?',
    questionEn: 'For a small economy that takes the world price (PW) as given, how can we determine whether it has a comparative advantage and will export or import a good under free trade?',
    options: [
      {
        vi: 'So sánh giá cân bằng nội địa khi chưa có thương mại (PD) với giá thế giới (PW): nếu PD < PW quốc gia có lợi thế so sánh và xuất khẩu; nếu PD > PW quốc gia không có lợi thế so sánh và nhập khẩu.',
        en: 'Compare the autarky domestic price (PD) with the world price (PW): if PD < PW, the country has a comparative advantage and exports; if PD > PW, it lacks comparative advantage and imports.'
      },
      {
        vi: 'Chỉ cần nhìn vào diện tích lãnh thổ và dân số: nước lớn luôn xuất khẩu, nước nhỏ luôn nhập khẩu.',
        en: 'Look only at geographic size and population: large countries always export and small ones import.'
      },
      {
        vi: 'Nếu giá nội địa trước thương mại cao hơn giá thế giới (PD > PW), quốc gia có lợi thế so sánh và xuất khẩu hàng hóa đó.',
        en: 'If the pre-trade domestic price exceeds the world price (PD > PW), the country has a comparative advantage and exports the good.'
      },
      {
        vi: 'Quốc gia chỉ tham gia thương mại khi giá nội địa trước thương mại bằng đúng giá thế giới (PD = PW).',
        en: 'Trade occurs only when the domestic autarky price equals the world price (PD = PW).'
      }
    ],
    answerIndex: 0,
    explanationVi: 'Giá cân bằng nội địa khi chưa giao thương (PD) phản ánh chi phí cơ hội sản xuất trong nước. Nếu PD < PW, chi phí cơ hội trong nước thấp hơn thế giới nên quốc gia có lợi thế so sánh và xuất khẩu hàng khi giá tăng lên PW; ngược lại nếu PD > PW quốc gia sẽ nhập khẩu.',
    explanationEn: 'The pre-trade domestic price reflects domestic opportunity cost relative to the world. When PD < PW, the country produces at lower opportunity cost and becomes an exporter at PW; when PD > PW, it becomes an importer.'
  },
  {
    id: 'ch09-q2',
    chapterId: 'ch09',
    topicVi: 'Người được lợi và Người bị thiệt từ Thương mại',
    topicEn: 'Winners and Losers from Free Trade',
    questionVi: 'Khi một quốc gia có giá nội địa thấp hơn giá thế giới (PD < PW) mở cửa cho phép xuất khẩu tự do, các thành phần phúc lợi trong nước biến động như thế nào?',
    questionEn: 'When a country whose domestic autarky price lies below the world price (PD < PW) opens to free trade and exports the good, how do domestic welfare components change?',
    options: [
      {
        vi: 'Người tiêu dùng trong nước được lợi, nhà sản xuất trong nước bị thiệt, và tổng thặng dư tăng lên.',
        en: 'Domestic consumers gain, domestic producers lose, and total surplus rises.'
      },
      {
        vi: 'Cả người tiêu dùng lẫn nhà sản xuất trong nước đều tăng thặng dư nhưng tổng thặng dư xã hội giảm.',
        en: 'Both domestic consumers and domestic producers gain surplus, yet total surplus falls.'
      },
      {
        vi: 'Nhà sản xuất trong nước được lợi (PS tăng), người tiêu dùng trong nước bị thiệt (CS giảm), nhưng lợi ích của nhà sản xuất vượt trội phần thiệt hại nên tổng thặng dư xã hội (TS) tăng.',
        en: 'Domestic producers gain (PS rises) and domestic consumers lose (CS falls), but producers’ gains exceed consumers’ losses so total surplus (TS) increases.'
      },
      {
        vi: 'Người tiêu dùng và nhà sản xuất chỉ đổi vị trí phúc lợi cho nhau còn tổng thặng dư giữ nguyên không đổi.',
        en: 'Consumers and producers simply swap surplus while total surplus remains completely unchanged.'
      }
    ],
    answerIndex: 2,
    explanationVi: 'Khi xuất khẩu, giá trong nước tăng từ PD lên PW: người bán vui mừng bán được giá cao hơn (PS tăng), còn người mua nội địa phải trả giá cao hơn (CS giảm). Tuy nhiên phần PS tăng thêm lớn hơn phần CS mất đi, nên tổng thặng dư tăng lên. (Trường hợp nhập khẩu có chiều ngược lại giữa CS và PS, nhưng TS vẫn tăng).',
    explanationEn: 'Opening to exports raises domestic price from PD to PW: domestic sellers gain higher prices (PS rises) while domestic buyers pay more (CS falls). Crucially, the gains to exporters outweigh the losses to domestic consumers, boosting total surplus.'
  },
  {
    id: 'ch09-q3',
    chapterId: 'ch09',
    topicVi: 'Tác động phúc lợi của Thuế quan nhập khẩu',
    topicEn: 'Welfare Effects & DWL of an Import Tariff',
    questionVi: 'Khi một quốc gia nhập khẩu áp đặt thuế quan nhập khẩu (Tariff), hai tam giác Tổn thất vô ích (DWL) phát sinh phản ánh bản chất kinh tế nào?',
    questionEn: 'When an importing country imposes an import tariff, what two economic distortions do the resulting Deadweight Loss (DWL) triangles represent?',
    options: [
      {
        vi: 'Sản xuất dưới mức của doanh nghiệp nội địa và tiêu dùng quá mức của hộ gia đình.',
        en: 'Underproduction by domestic firms and overconsumption by domestic households.'
      },
      {
        vi: 'Khoản thu ngân sách của Chính phủ và phần lợi ích mất đi của các nước xuất khẩu.',
        en: 'Government tariff revenue and lost profits of foreign exporters.'
      },
      {
        vi: 'Sự dịch chuyển toàn bộ thặng dư sản xuất sang cho người tiêu dùng trong nước.',
        en: 'A complete transfer of producer surplus to domestic consumers.'
      },
      {
        vi: 'Sự sản xuất quá mức của các nhà sản xuất nội địa có chi phí cao hơn giá thế giới và sự tiêu dùng dưới mức của người mua có giá sẵn lòng trả cao hơn giá thế giới.',
        en: 'Overproduction by high-cost domestic producers above world price and underconsumption by domestic buyers whose WTP exceeds world price.'
      }
    ],
    answerIndex: 3,
    explanationVi: 'Thuế quan đẩy giá nội địa từ PW lên PW + T, khiến nhà sản xuất nội địa mở rộng sản xuất những đơn vị có chi phí đắt hơn giá thế giới (gây DWL sản xuất quá mức) và người tiêu dùng phải từ bỏ những đơn vị mà họ định giá cao hơn giá thế giới (gây DWL tiêu dùng dưới mức).',
    explanationEn: 'A tariff pushes the domestic price from PW up to PW + T. This induces inefficient domestic production at costs above PW (overproduction DWL) and forces domestic buyers to forgo units they value above PW (underconsumption DWL).'
  },
  {
    id: 'ch09-q4',
    chapterId: 'ch09',
    topicVi: 'Thuế quan vs. Hạn ngạch nhập khẩu',
    topicEn: 'Tariff vs. Import Quota',
    questionVi: 'So sánh tác động kinh tế giữa Thuế quan nhập khẩu (Tariff) và Hạn ngạch nhập khẩu (Import quota) khi cả hai làm giảm lượng nhập khẩu xuống cùng một mức, điểm khác biệt cốt lõi nhất là gì?',
    questionEn: 'Comparing an Import Tariff and an Import Quota that restrict imports by the exact same amount, what is the key economic difference between them?',
    options: [
      {
        vi: 'Thuế quan gây ra tổn thất vô ích lớn hơn nhiều so với hạn ngạch nhập khẩu.',
        en: 'A tariff creates a much larger deadweight loss than an import quota.'
      },
      {
        vi: 'Thuế quan tạo ra nguồn thu ngân sách cho Chính phủ, còn hạn ngạch chuyển phần chênh lệch giá đó thành lợi nhuận cho các chủ sở hữu giấy phép nhập khẩu.',
        en: 'A tariff raises revenue for the domestic government, whereas an import quota transfers that price wedge as surplus to import license holders.'
      },
      {
        vi: 'Hạn ngạch nhập khẩu không làm tăng giá hàng hóa trên thị trường nội địa như thuế quan.',
        en: 'An import quota does not raise the domestic market price the way a tariff does.'
      },
      {
        vi: 'Hạn ngạch nhập khẩu làm tăng thặng dư tiêu dùng còn thuế quan làm giảm thặng dư tiêu dùng.',
        en: 'An import quota increases consumer surplus whereas a tariff reduces it.'
      }
    ],
    answerIndex: 1,
    explanationVi: 'Cả thuế quan và hạn ngạch đều đẩy giá nội địa tăng, giảm lượng nhập khẩu, làm lợi cho nhà sản xuất nội địa, gây thiệt cho người tiêu dùng và tạo ra các tam giác DWL tương đương nhau. Điểm khác biệt nằm ở phần chênh lệch giá trên lượng hàng nhập khẩu: thuế quan chảy vào ngân sách nhà nước, còn hạn ngạch tạo tô kinh tế cho người nắm giấy phép nhập khẩu.',
    explanationEn: 'Both policies raise domestic prices, shrink imports, help domestic producers, hurt domestic consumers, and generate the same deadweight loss. They differ in who collects the wedge on imported units: the domestic government under a tariff, versus license holders under a quota.'
  },
  {
    id: 'ch09-q5',
    chapterId: 'ch09',
    topicVi: 'Lập luận hạn chế thương mại',
    topicEn: 'Arguments for Restricting Trade',
    questionVi: 'Xét lập luận “cạnh tranh không lành mạnh” cho rằng nên áp thuế quan trả đũa khi chính phủ nước ngoài trợ cấp mạnh cho hàng xuất khẩu sang nước mình. Phân tích phúc lợi kinh tế chuẩn tắc của Mankiw rút ra kết luận gì?',
    questionEn: 'Consider the "unfair-competition" argument for imposing tariffs when a foreign government subsidizes exports sold to our country. What does Mankiw’s standard welfare analysis conclude?',
    options: [
      {
        vi: 'Nước nhập khẩu chắc chắn bị giảm tổng thặng dư xã hội nếu chấp nhận mua hàng giá rẻ được nước ngoài trợ cấp.',
        en: 'The importing country must suffer a drop in total surplus if it buys foreign-subsidized low-cost goods.'
      },
      {
        vi: 'Lợi ích của nhà sản xuất nội địa khi áp thuế trả đũa luôn lớn hơn thiệt hại của người tiêu dùng.',
        en: 'The gains to domestic producers from a retaliatory tariff always exceed the losses to domestic consumers.'
      },
      {
        vi: 'Lợi ích mà người tiêu dùng nước nhập khẩu thu được từ hàng giá rẻ vượt quá tổn thất của nhà sản xuất nội địa, nên về tổng thể nước nhập khẩu vẫn được lợi và chính người đóng thuế nước ngoài đang tài trợ cho tiêu dùng trong nước.',
        en: 'Gains to domestic consumers from cheaper imports exceed losses to domestic producers, so the importing country still gains overall—essentially receiving a gift paid for by foreign taxpayers.'
      },
      {
        vi: 'Các hiệp định thương mại đa phương như WTO luôn khuyến khích các quốc gia áp thuế trả đũa đơn phương ngay lập tức.',
        en: 'Multilateral agreements like the WTO encourage countries to enact immediate unilateral retaliatory tariffs.'
      }
    ],
    answerIndex: 2,
    explanationVi: 'Dù doanh nghiệp cạnh tranh nhập khẩu trong nước bị thiệt hại, giá thế giới thấp nhờ trợ cấp nước ngoài làm thặng dư tiêu dùng tăng mạnh hơn tổn thất của nhà sản xuất nội địa. Do đó trên bình diện toàn quốc gia nhập khẩu, tổng thặng dư vẫn tăng lên.',
    explanationEn: 'Although domestic import-competing producers are harmed, cheaper imports generate consumer gains that outweigh domestic producer losses, leaving total surplus in the importing country higher at the expense of foreign taxpayers.'
  },

  /* ==========================================================================
   * CHAPTER 10: EXTERNALITIES (ch10-q1 .. ch10-q5)
   * ========================================================================== */
  {
    id: 'ch10-q1',
    chapterId: 'ch10',
    topicVi: 'Ngoại tác và Sản lượng tối ưu xã hội',
    topicEn: 'Externalities & Social Optimum',
    questionVi: 'So sánh sản lượng cân bằng của thị trường tự do (Q(market)) với sản lượng tối ưu xã hội (Q(optimum)) khi xuất hiện ngoại tác trong sản xuất hoặc tiêu dùng:',
    questionEn: 'How does the unregulated market equilibrium quantity (Q(market)) compare with the socially optimal quantity (Q(optimum)) in the presence of externalities?',
    options: [
      {
        vi: 'Với ngoại tác tiêu cực, thị trường tự do sản xuất ít hơn mức tối ưu xã hội (Q(market) < Q(optimum)).',
        en: 'With a negative externality, the free market produces less than the social optimum (Q(market) < Q(optimum)).'
      },
      {
        vi: 'Với ngoại tác tích cực, thị trường tự do sản xuất nhiều hơn mức tối ưu xã hội (Q(market) > Q(optimum)).',
        en: 'With a positive externality, the free market produces more than the social optimum (Q(market) > Q(optimum)).'
      },
      {
        vi: 'Cả ngoại tác tiêu cực lẫn ngoại tác tích cực đều làm thị trường tự do sản xuất ít hơn mức tối ưu xã hội.',
        en: 'Both negative and positive externalities cause the free market to underproduce relative to the social optimum.'
      },
      {
        vi: 'Với ngoại tác tiêu cực, thị trường tự do sản xuất nhiều hơn mức tối ưu xã hội (Q(market) > Q(optimum)); còn với ngoại tác tích cực, thị trường sản xuất ít hơn mức tối ưu xã hội (Q(market) < Q(optimum)).',
        en: 'With a negative externality, the market produces more than is socially optimal (Q(market) > Q(optimum)); with a positive externality, it produces less (Q(market) < Q(optimum)).'
      }
    ],
    answerIndex: 3,
    explanationVi: 'Người mua và người bán tự do chỉ tính đến chi phí tư nhân và giá trị tư nhân. Khi có ngoại tác tiêu cực (như ô nhiễm), chi phí xã hội lớn hơn chi phí tư nhân nên thị trường sản xuất quá mức; khi có ngoại tác tích cực (như tiêm chủng, R&D), giá trị xã hội lớn hơn giá trị tư nhân nên thị trường cung ứng thiếu.',
    explanationEn: 'Private participants consider only private costs and benefits. Under a negative externality, social cost exceeds private cost, causing overproduction (Q(market) > Q(optimum)); under a positive externality, social value exceeds private value, causing underproduction.'
  },
  {
    id: 'ch10-q2',
    chapterId: 'ch10',
    topicVi: 'Nội hóa ngoại tác bằng Thuế và Trợ cấp',
    topicEn: 'Internalizing Externalities: Taxes & Subsidies',
    questionVi: 'Khái niệm “Nội hóa ngoại tác” (Internalizing the externality) bằng chính sách tài khóa của Chính phủ được thực hiện như thế nào?',
    questionEn: 'How does government fiscal policy achieve "internalizing the externality"?',
    options: [
      {
        vi: 'Áp đặt lệnh cấm sản xuất tuyệt đối đối với mọi ngành phát sinh ngoại tác.',
        en: 'Imposing a total ban on production across every industry that generates any externality.'
      },
      {
        vi: 'Thay đổi động cơ khuyến khích để chủ thể thị trường tính đến tác động ngoại lai: đánh thuế điều chỉnh (thuế Pigou) bằng chi phí ngoại tác đối với ngoại tác tiêu cực, hoặc trợ cấp bằng lợi ích ngoại tác đối với ngoại tác tích cực.',
        en: 'Altering incentives so market participants account for external effects: imposing a corrective (Pigouvian) tax equal to external cost for negative externalities, or a subsidy equal to external benefit for positive externalities.'
      },
      {
        vi: 'Đánh thuế lên hoạt động tạo ngoại tác tích cực để bù đắp ngân sách cho hoạt động gây ô nhiễm.',
        en: 'Taxing activities with positive externalities in order to finance subsidies for polluting industries.'
      },
      {
        vi: 'Kiểm soát giá trần nhằm giữ giá bán thấp hơn chi phí tư nhân của doanh nghiệp.',
        en: 'Setting price ceilings to hold market prices below firms’ private production costs.'
      }
    ],
    answerIndex: 1,
    explanationVi: 'Nội hóa ngoại tác nghĩa là điều chỉnh cấu trúc chi phí – lợi ích cá nhân sao cho trùng khớp với chi phí – lợi ích xã hội: đánh thuế Pigou kéo đường cung lên bằng đường chi phí xã hội đối với ngoại tác tiêu cực, và trợ cấp đẩy đường cầu lên bằng giá trị xã hội đối với ngoại tác tích cực.',
    explanationEn: 'Internalizing an externality aligns private incentives with social welfare: a Pigouvian tax equal to external cost shifts private supply to match social cost, while a corrective subsidy equal to external benefit shifts private demand to match social value.'
  },
  {
    id: 'ch10-q3',
    chapterId: 'ch10',
    topicVi: 'Thuế điều chỉnh vs. Quy định mệnh lệnh',
    topicEn: 'Corrective Taxes vs. Command-and-Control Regulation',
    questionVi: 'Vì sao các nhà kinh tế thường ưa chuộng Thuế điều chỉnh (Pigouvian tax) hơn Quy định mệnh lệnh – kiểm soát bắt buộc mọi doanh nghiệp cắt giảm cùng một tỷ lệ khí thải?',
    questionEn: 'Why do economists generally prefer Corrective (Pigouvian) Taxes over command-and-control regulations requiring all firms to cut emissions by the same percentage?',
    options: [
      {
        vi: 'Vì thuế điều chỉnh tập trung việc cắt giảm ô nhiễm ở những doanh nghiệp có chi phí xử lý thấp nhất (đạt mục tiêu với tổng chi phí xã hội thấp hơn) và luôn tạo động cơ cải tiến công nghệ sạch hơn.',
        en: 'Because corrective taxes concentrate pollution abatement among firms with the lowest abatement costs (achieving the goal at lower social cost) and give ongoing incentives to adopt cleaner technologies.'
      },
      {
        vi: 'Vì thuế điều chỉnh buộc mọi doanh nghiệp phải cắt giảm chính xác một lượng khí thải giống hệt nhau bất kể chi phí.',
        en: 'Because corrective taxes force every firm to cut emissions by the exact same absolute amount regardless of cost.'
      },
      {
        vi: 'Vì quy định mệnh lệnh không thể đặt ra bất kỳ giới hạn định lượng nào lên khí thải.',
        en: 'Because command-and-control regulations cannot impose any quantitative limit on emissions.'
      },
      {
        vi: 'Vì thuế điều chỉnh luôn triệt tiêu ô nhiễm về mức bằng không ngay lập tức.',
        en: 'Because corrective taxes always eliminate all pollution down to zero immediately.'
      }
    ],
    answerIndex: 0,
    explanationVi: 'Khi các doanh nghiệp có chi phí giảm thải khác nhau, thuế ô nhiễm cho phép doanh nghiệp xử lý rẻ cắt giảm nhiều để tránh thuế, còn doanh nghiệp xử lý đắt chọn trả thuế — đạt cùng mức giảm thải với chi phí xã hội tối thiểu. Hơn nữa, thuế luôn thưởng cho việc phát minh công nghệ sạch hơn để giảm thuế phải nộp.',
    explanationEn: 'When firms face different abatement costs, a pollution tax induces low-cost abaters to cut emissions heavily while high-cost abaters pay the tax, minimizing total abatement cost. Unlike a fixed regulatory cap, a tax also provides continuous incentives to innovate cleaner technology.'
  },
  {
    id: 'ch10-q4',
    chapterId: 'ch10',
    topicVi: 'Thuế điều chỉnh vs. Giấy phép xả thải chuyển nhượng',
    topicEn: 'Corrective Taxes vs. Tradable Pollution Permits',
    questionVi: 'Giữa hai công cụ dựa trên thị trường để kiểm soát ô nhiễm là Thuế điều chỉnh và Giấy phép xả thải có thể chuyển nhượng (Tradable pollution permits), điểm khác biệt cơ bản trong cơ chế xác định giá và lượng là gì?',
    questionEn: 'Between the two market-based environmental policies—Corrective Taxes and Tradable Pollution Permits—what is the fundamental difference in how price and quantity are determined?',
    options: [
      {
        vi: 'Chỉ thuế điều chỉnh mới nội hóa được ngoại tác, còn giấy phép xả thải thì không.',
        en: 'Only corrective taxes internalize the externality, whereas tradable permits do not.'
      },
      {
        vi: 'Giấy phép xả thải không cho phép doanh nghiệp mua bán hạn mức ô nhiễm với nhau.',
        en: 'Tradable permits prohibit firms from buying or selling emission allowances with one another.'
      },
      {
        vi: 'Thuế điều chỉnh ấn định GIÁ của quyền gây ô nhiễm và để thị trường quyết định tổng lượng thải; ngược lại, giấy phép xả thải ấn định TỔNG LƯỢNG thải và để thị trường giấy phép quyết định giá.',
        en: 'A corrective tax sets the PRICE of polluting and lets the market determine total emissions, whereas tradable permits fix total QUANTITY of emissions and let the permit market set the price.'
      },
      {
        vi: 'Thuế điều chỉnh luôn mang lại tổng chi phí giảm thải thấp hơn đáng kể so với hệ thống giấy phép xả thải có thể chuyển nhượng.',
        en: 'A corrective tax always achieves pollution reduction at much lower total cost than tradable permits.'
      }
    ],
    answerIndex: 2,
    explanationVi: 'Cả hai công cụ đều buộc doanh nghiệp trả giá cho ngoại tác và phân bổ giảm thải hiệu quả về chi phí. Tuy nhiên, thuế tạo ra đường cung quyền xả thải nằm ngang (cố định giá = mức thuế), trong khi cấp phát một lượng giấy phép nhất định tạo ra đường cung thẳng đứng (cố định sản lượng thải tối đa).',
    explanationEn: 'Both policies internalize the externality and concentrate abatement in low-cost firms. They differ in which variable the regulator fixes: a corrective tax creates an elastic horizontal supply of pollution rights at a fixed price, whereas permits fix the total quantity via a vertical supply curve.'
  },
  {
    id: 'ch10-q5',
    chapterId: 'ch10',
    topicVi: 'Định lý Coase và Chi phí giao dịch',
    topicEn: 'The Coase Theorem & Transaction Costs',
    questionVi: 'Theo Định lý Coase (Coase Theorem), điều kiện nào giúp các bên tư nhân tự giải quyết ngoại tác một cách hiệu quả mà không cần Chính phủ can thiệp, và vì sao giải pháp tư nhân vẫn thường thất bại trong thực tế?',
    questionEn: 'According to the Coase Theorem, when can private parties solve an externality efficiently without government intervention, and why do private solutions often fail in practice?',
    options: [
      {
        vi: 'Định lý Coase chỉ đúng khi nạn nhân nắm quyền sở hữu pháp lý ban đầu; nó thất bại nếu người gây ô nhiễm có quyền.',
        en: 'The Coase theorem holds only when the victim holds the initial legal right; it fails if the polluter holds the right.'
      },
      {
        vi: 'Nếu các bên có thể thương lượng KHÔNG TỐN CHI PHÍ, họ sẽ tự đạt thỏa thuận hiệu quả bất kể phân bổ quyền sở hữu ban đầu ra sao; thực tế hay thất bại do chi phí giao dịch cao, bế tắc thương lượng hoặc khó phối hợp khi có quá nhiều bên liên quan.',
        en: 'If parties can bargain without cost, they reach an efficient outcome regardless of initial property-right distribution; in reality, high transaction costs, stubborn bargaining breakdowns, or large-group coordination problems often prevent agreement.'
      },
      {
        vi: 'Các bên chỉ cần ký hợp đồng miễn phí nếu có sự giám sát giá trực tiếp của Tòa án kinh tế.',
        en: 'Parties reach costless agreements only when an economic court directly sets the compensation price.'
      },
      {
        vi: 'Giải pháp tư nhân luôn thành công tuyệt đối miễn là số người chịu ảnh hưởng của ô nhiễm thật đông đảo.',
        en: 'Private bargaining works best whenever the number of affected bystanders is extremely large.'
      }
    ],
    answerIndex: 1,
    explanationVi: 'Ý nghĩa sâu sắc của Định lý Coase là hiệu quả phân bổ nguồn lực đạt được bất kể ai nắm quyền ban đầu, miễn chi phí thương lượng bằng không (quyền ban đầu chỉ ảnh hưởng đến việc ai trả tiền cho ai). Trong đời thực, chi phí giao dịch, sự ngoan cố và nan đề phối hợp nhiều bên thường cản trở thỏa thuận.',
    explanationEn: 'The Coase theorem states that initial property rights affect who pays whom, NOT economic efficiency, provided bargaining is costless. In practice, high transaction costs, strategic stubbornness, and coordinating numerous affected parties frequently derail private deals.'
  },

  /* ==========================================================================
   * CHAPTER 11: PUBLIC GOODS AND COMMON RESOURCES (ch11-q1 .. ch11-q5)
   * ========================================================================== */
  {
    id: 'ch11-q1',
    chapterId: 'ch11',
    topicVi: 'Phân loại 4 nhóm hàng hóa',
    topicEn: 'Four Types of Goods: Excludability & Rivalry',
    questionVi: 'Xét hai thuộc tính “Tính loại trừ” (Excludability) và “Tính cạnh tranh trong tiêu dùng” (Rivalry in consumption), một con đường bộ đang bị TẮC NGHẼN và KHÔNG THU PHÍ thuộc loại hàng hóa nào?',
    questionEn: 'Based on Excludability and Rivalry in consumption, how is a CONGESTED, NON-TOLL road classified among the four types of goods?',
    options: [
      {
        vi: 'Hàng hóa công cộng (Public good), vì vừa không có tính loại trừ vừa không có tính cạnh tranh.',
        en: 'A public good, because it is neither excludable nor rival in consumption.'
      },
      {
        vi: 'Hàng hóa câu lạc bộ (Club good), vì có tính loại trừ nhưng không có tính cạnh tranh.',
        en: 'A club good, because it is excludable but not rival in consumption.'
      },
      {
        vi: 'Tài nguyên chung (Common resource), vì không có tính loại trừ (không thu phí) nhưng có tính cạnh tranh (xe đi vào làm tắc thêm cho người khác).',
        en: 'A common resource, because it is non-excludable (free to enter) yet rival in consumption (each extra driver worsens congestion for others).'
      },
      {
        vi: 'Hàng hóa tư nhân (Private good), vì vừa có tính loại trừ vừa có tính cạnh tranh.',
        en: 'A private good, because it is both excludable and rival in consumption.'
      }
    ],
    answerIndex: 2,
    explanationVi: 'Đây là ma trận phân loại kinh điển trong Chương 11 Mankiw: đường không thu phí thì không thể loại trừ người tham gia giao thông; khi đường tắc nghẽn, việc một người lái xe vào làm giảm tốc độ và tiện ích của người khác (có tính cạnh tranh) — nên là Tài nguyên chung. (Nếu đường vắng không thu phí mới là hàng hóa công cộng).',
    explanationEn: 'In Mankiw’s classic four-case road example, a non-toll road is non-excludable, and once congested, one driver’s use reduces others’ ability to travel smoothly (rival in consumption)—making it a common resource. (An uncongested non-toll road is a public good.)'
  },
  {
    id: 'ch11-q2',
    chapterId: 'ch11',
    topicVi: 'Hàng hóa công cộng và Vấn đề Kẻ ăn không',
    topicEn: 'Public Goods & the Free-Rider Problem',
    questionVi: 'Tại sao thị trường tư nhân thường THẤT BẠI trong việc tự cung ứng đủ lượng Hàng hóa công cộng (như quốc phòng, kiến thức khoa học cơ bản hay bắn pháo hoa công cộng)?',
    questionEn: 'Why does the private market typically FAIL to supply an efficient quantity of Public Goods (such as national defense, basic research, or public fireworks)?',
    options: [
      {
        vi: 'Vì hàng hóa công cộng không có tính loại trừ, tạo động cơ cho “vấn đề kẻ ăn không” (free-rider problem) — mọi người muốn hưởng lợi mà né tránh trả tiền, khiến doanh nghiệp tư nhân không thu được lợi nhuận.',
        en: 'Because public goods are non-excludable, creating the free-rider problem—people benefit without paying, making private provision unprofitable even when total social benefits exceed costs.'
      },
      {
        vi: 'Vì hàng hóa công cộng có tính cạnh tranh cao trong tiêu dùng nên chi phí sản xuất cận biên tăng vô hạn.',
        en: 'Because public goods are highly rival in consumption, driving marginal production cost to infinity.'
      },
      {
        vi: 'Vì pháp luật luôn cấm doanh nghiệp tư nhân sản xuất bất kỳ hàng hóa không có tính loại trừ nào.',
        en: 'Because laws strictly forbid private firms from producing any non-excludable good.'
      },
      {
        vi: 'Vì tổng lợi ích xã hội của hàng hóa công cộng luôn nhỏ hơn chi phí sản xuất chúng.',
        en: 'Because total social benefits of public goods always fall short of their production costs.'
      }
    ],
    answerIndex: 0,
    explanationVi: 'Hàng hóa công cộng vừa không loại trừ vừa không cạnh tranh. Do không thể ngăn người không trả tiền thụ hưởng lợi ích, ai cũng có xu hướng trở thành “kẻ ăn không” (free rider), làm doanh nghiệp tư nhân không thể bán thu tiền dù tổng lợi ích xã hội vượt xa chi phí.',
    explanationEn: 'Public goods are neither excludable nor rival. Because sellers cannot exclude non-payers from enjoying the benefits, individuals have an incentive to free ride, preventing private firms from recovering costs even when total social benefit exceeds cost.'
  },
  {
    id: 'ch11-q3',
    chapterId: 'ch11',
    topicVi: 'Phân tích Chi phí – Lợi ích hàng hóa công',
    topicEn: 'Cost–Benefit Analysis of Public Goods',
    questionVi: 'Khi Chính phủ quyết định nên cung ứng bao nhiêu đơn vị một hàng hóa công cộng bằng nguồn thu thuế, tại sao việc Phân tích Chi phí – Lợi ích (Cost–benefit analysis) lại khó khăn và kém chính xác hơn so với việc doanh nghiệp quyết định sản lượng hàng hóa tư nhân?',
    questionEn: 'When deciding how much of a public good to provide using tax revenue, why is Cost–Benefit Analysis harder and less accurate for governments than output decisions by private firms?',
    options: [
      {
        vi: 'Vì Chính phủ không thể biết được chi phí vật chất của nguyên vật liệu và tiền lương xây dựng.',
        en: 'Because governments cannot observe the physical costs of construction materials and labor.'
      },
      {
        vi: 'Vì hàng hóa công cộng luôn mang lại lợi ích bằng không cho người dân có thu nhập cao.',
        en: 'Because public goods provide zero benefit to high-income citizens.'
      },
      {
        vi: 'Vì mọi hàng hóa công cộng đều tự động tạo ra thặng dư tiêu dùng vô hạn.',
        en: 'Because every public good automatically generates infinite consumer surplus.'
      },
      {
        vi: 'Vì không có tín hiệu giá cả thị trường để quan sát mức độ sẵn lòng trả thực sự, đồng thời người dân được khảo sát thường có động cơ phóng đại hoặc giấu bớt giá trị thực.',
        en: 'Because there are no market price signals revealing true willingness to pay, and respondents in surveys have incentives to exaggerate or understate their valuations.'
      }
    ],
    answerIndex: 3,
    explanationVi: 'Với hàng tư nhân, giá thị trường tiết lộ trực tiếp giá trị người mua và chi phí người bán. Với hàng công cộng không có giá bán, Chính phủ phải ước lượng lợi ích xã hội qua khảo sát — vốn dễ sai lệch vì người được lợi có động cơ thổi phồng lợi ích còn người phải đóng thuế lại muốn nói giảm xuống.',
    explanationEn: 'For private goods, market prices transparently signal buyer valuations and seller costs. Because public goods lack price signals, governments rely on approximate surveys where beneficiaries tend to overstate benefits and taxpayers tend to understate them.'
  },
  {
    id: 'ch11-q4',
    chapterId: 'ch11',
    topicVi: 'Bi kịch của tài sản chung',
    topicEn: 'Tragedy of the Commons',
    questionVi: 'Bản chất kinh tế của “Bi kịch của tài sản chung” (Tragedy of the Commons) giải thích vì sao tài nguyên chung (như cá ngoài đại dương hay bãi cỏ chung) thường bị khai thác quá mức là gì?',
    questionEn: 'What is the underlying economic cause of the "Tragedy of the Commons," explaining why common resources (such as ocean fish or shared grazing land) tend to be overused?',
    options: [
      {
        vi: 'Các tài nguyên chung có tính loại trừ cao nên chỉ một vài cá nhân được phép khai thác.',
        en: 'Common resources are highly excludable, allowing only a few individuals to harvest them.'
      },
      {
        vi: 'Người sử dụng không bị ngăn cản khai thác (không loại trừ) nhưng việc họ dùng lại làm cạn kiệt phần của người khác (có tính cạnh tranh); mỗi người bỏ qua ngoại tác tiêu cực này nên động cơ tư nhân dẫn tới khai thác quá mức xã hội.',
        en: 'Users cannot be excluded yet their use diminishes what remains for others (rival); each user ignores this negative externality, causing private incentives to exceed the socially desirable rate of use.'
      },
      {
        vi: 'Các tài nguyên chung không có tính cạnh tranh nên việc nhiều người sử dụng không làm giảm trữ lượng.',
        en: 'Common resources are non-rival, so heavy use does not diminish remaining stocks.'
      },
      {
        vi: 'Do Chính phủ luôn trợ cấp miễn phí cho các hoạt động đánh bắt và chăn thả tự nhiên.',
        en: 'Because governments always pay direct cash subsidies to overfish and overgraze.'
      }
    ],
    answerIndex: 1,
    explanationVi: 'Tài nguyên chung kết hợp hai đặc điểm nguy hiểm cho thị trường: không loại trừ (ai cũng dùng miễn phí được) và có tính cạnh tranh (một người lấy đi làm giảm cơ hội của người khác). Do bỏ qua chi phí ngoại tác áp đặt lên người khác, cộng đồng khai thác vượt xa mức tối ưu xã hội.',
    explanationEn: 'Common resources combine non-excludability with rivalry in consumption. Because each user enjoys the private benefit without paying for the reduced stock left for others—a negative externality—collective use exceeds the social optimum.'
  },
  {
    id: 'ch11-q5',
    chapterId: 'ch11',
    topicVi: 'Giải pháp cho Tài nguyên chung',
    topicEn: 'Remedies for Common Resources & Property Rights',
    questionVi: 'Một trong những giải pháp gốc rễ mà Chính phủ có thể dùng để khắc phục Bi kịch của tài sản chung (như đất chăn thả hoặc tắc nghẽn giao thông) là gì?',
    questionEn: 'What is a foundational policy approach governments can use to prevent the Tragedy of the Commons (such as overgrazed land or congested roads)?',
    options: [
      {
        vi: 'Xác lập quyền sở hữu tư nhân (chuyển thành hàng hóa tư nhân), áp thuế điều chỉnh / phí sử dụng (như phí tắc nghẽn), hoặc đấu giá giấy phép / quy định hạn mức khai thác.',
        en: 'Define private property rights (converting it into a private good), impose corrective taxes or user/congestion fees, or regulate and auction usage permits.'
      },
      {
        vi: 'Giữ nguyên tình trạng vô chủ không ai sở hữu và bãi bỏ mọi lệ phí sử dụng để bảo đảm công bằng.',
        en: 'Keep the resource completely unowned and abolish all usage fees to preserve fairness.'
      },
      {
        vi: 'Trợ cấp thêm cho mỗi đơn vị khai thác nhằm giảm bớt chi phí tư nhân của người sử dụng.',
        en: 'Subsidize each unit extracted to reduce users’ private harvesting costs.'
      },
      {
        vi: 'Biến tài nguyên chung thành hàng hóa công cộng bằng cách tăng số lượng người sử dụng lên tối đa.',
        en: 'Convert the common resource into a public good by maximizing the number of users.'
      }
    ],
    answerIndex: 0,
    explanationVi: 'Thất bại của tài nguyên chung bắt nguồn từ việc thiếu quyền sở hữu tài sản và thiếu mức giá phản ánh ngoại tác. Chính phủ có thể giải quyết bằng cách: (1) quy định hạn ngạch/mùa vụ đánh bắt, (2) thu thuế điều chỉnh hay phí tắc nghẽn/giấy phép, hoặc (3) chia lô cấp quyền sở hữu tư nhân để chủ sở hữu tự bảo tồn tài nguyên của mình.',
    explanationEn: 'Overuse stems from missing property rights and zero user prices. Remedies include command-and-control limits, Pigouvian corrective taxes or congestion tolls, auctioned permits, or establishing private property rights so owners internalize conservation incentives.'
  },

  /* ==========================================================================
   * CHAPTER 13: THE COSTS OF PRODUCTION (ch13-q1 .. ch13-q5)
   * ========================================================================== */
  {
    id: 'ch13-q1',
    chapterId: 'ch13',
    topicVi: 'Chi phí kinh tế và Chi phí kế toán',
    topicEn: 'Explicit/Implicit Costs & Economic vs. Accounting Profit',
    questionVi: 'Giả sử một công ty đang hoạt động tại tòa nhà văn phòng thuộc sở hữu riêng của mình (không đi thuê ngoài). Nếu giá thuê văn phòng trên thị trường bất ngờ tăng mạnh trong khi doanh thu và các chi phí khác không đổi, điều gì xảy ra với Lợi nhuận kế toán và Lợi nhuận kinh tế của công ty?',
    questionEn: 'Suppose a firm operates in an office building that it owns outright rather than rents. If the market rental value of similar office space rises sharply while revenue and all other costs stay constant, how are the firm’s Accounting Profit and Economic Profit affected?',
    options: [
      {
        vi: 'Cả lợi nhuận kế toán lẫn lợi nhuận kinh tế đều giảm cùng một mức như nhau.',
        en: 'Both accounting profit and economic profit decrease by the exact same amount.'
      },
      {
        vi: 'Lợi nhuận kế toán KHÔNG ĐỔI vì không phát sinh dòng tiền chi trả thực tế, nhưng Lợi nhuận kinh tế GIẢM xuống do chi phí ẩn (chi phí cơ hội của mặt bằng tự sở hữu) tăng lên.',
        en: 'Accounting profit is UNCHANGED because no explicit cash outlay occurs, whereas Economic profit FALLS because the implicit opportunity cost of using the owned building rises.'
      },
      {
        vi: 'Lợi nhuận kế toán giảm xuống, còn lợi nhuận kinh tế giữ nguyên không đổi.',
        en: 'Accounting profit falls, while economic profit remains unchanged.'
      },
      {
        vi: 'Cả lợi nhuận kế toán lẫn lợi nhuận kinh tế đều tăng lên vì giá trị tài sản của công ty tăng.',
        en: 'Both accounting profit and economic profit increase because the firm’s real estate appreciated.'
      }
    ],
    answerIndex: 1,
    explanationVi: 'Lợi nhuận kế toán chỉ trừ đi chi phí hiện (chi phí đòi hỏi xuất tiền mặt), còn Lợi nhuận kinh tế trừ cả chi phí hiện lẫn chi phí ẩn (chi phí cơ hội không chi tiền mặt). Khi giá thuê thị trường tăng, chi phí cơ hội của việc tự dùng mặt bằng thay vì cho thuê tăng lên nên lợi nhuận kinh tế giảm, dù sổ sách kế toán không ghi nhận khoản chi tiền nào.',
    explanationEn: 'Accounting profit subtracts only explicit cash outlays, while economic profit subtracts both explicit and implicit opportunity costs. Higher market rent raises the forgone rental income (implicit cost) of using an owned building, reducing economic profit without altering accounting profit.'
  },
  {
    id: 'ch13-q2',
    chapterId: 'ch13',
    topicVi: 'Sản phẩm cận biên giảm dần và Tổng chi phí',
    topicEn: 'Diminishing Marginal Product & Total Cost Curve',
    questionVi: 'Quy luật Sản phẩm cận biên giảm dần (Diminishing marginal product) trong ngắn hạn giải thích mối liên hệ hình học nào giữa Hàm sản xuất và Đường Tổng chi phí (TC)?',
    questionEn: 'How does Diminishing Marginal Product in the short run explain the geometric shapes of the Production Function and the Total Cost (TC) curve?',
    options: [
      {
        vi: 'Khi thuê thêm đầu vào biến đổi, hàm sản xuất dốc đứng hơn và đường tổng chi phí thoải dần.',
        en: 'As variable input increases, the production function gets steeper while the total cost curve gets flatter.'
      },
      {
        vi: 'Sản phẩm cận biên giảm dần làm chi phí cố định tăng vọt theo sản lượng.',
        en: 'Diminishing marginal product causes fixed costs to rise rapidly with output.'
      },
      {
        vi: 'Khi sản lượng tăng lên, hàm sản xuất thoải dần đi thì đường tổng chi phí cũng thoải dần theo cùng tốc độ.',
        en: 'As output rises, both the production function and the total cost curve become flatter together.'
      },
      {
        vi: 'Khi dùng thêm đầu vào biến đổi với đầu vào cố định không đổi, sản phẩm cận biên giảm khiến hàm sản xuất THOẢI DẦN, đồng thời mỗi đơn vị sản phẩm tăng thêm đòi hỏi nhiều đầu vào hơn nên đường tổng chi phí DỐC DẦN LÊN.',
        en: 'Adding variable input against a fixed input lowers marginal product, making the production function FLATTER; because extra output requires progressively more input, the total cost curve gets STEEPER as output rises.'
      }
    ],
    answerIndex: 3,
    explanationVi: 'Độ dốc hàm sản xuất chính là sản phẩm cận biên (MPL), còn độ dốc đường tổng chi phí là chi phí cận biên (MC). Khi MPL giảm dần (hàm sản xuất thoải dần), cần nhiều lao động hơn để tạo thêm 1 đơn vị sản lượng nên MC tăng lên và đường TC ngày càng dốc lên.',
    explanationEn: 'The slope of the production function equals marginal product, while the slope of the total cost curve equals marginal cost. As diminishing marginal product flattens the production function, extra units of output require more labor, raising MC and steepening the TC curve.'
  },
  {
    id: 'ch13-q3',
    chapterId: 'ch13',
    topicVi: 'Hình dạng chữ U của đường ATC',
    topicEn: 'U-Shaped ATC: AFC vs. AVC',
    questionVi: 'Tại sao đường Tổng chi phí bình quân ngắn hạn (ATC = AFC + AVC) thường có hình dạng chữ U (giảm xuống ở mức sản lượng thấp rồi tăng lên ở mức sản lượng cao)?',
    questionEn: 'Why is the short-run Average Total Cost curve (ATC = AFC + AVC) typically U-shaped—falling at low output levels and rising at higher output levels?',
    options: [
      {
        vi: 'Vì chi phí cố định bình quân (AFC) tăng liên tục theo sản lượng khi doanh nghiệp mở rộng quy mô.',
        en: 'Because average fixed cost (AFC) rises steadily with output as the firm expands.'
      },
      {
        vi: 'Vì chi phí biến đổi bình quân (AVC) luôn giảm về không ở mức sản lượng rất lớn.',
        en: 'Because average variable cost (AVC) always falls toward zero at very large output.'
      },
      {
        vi: 'Ở sản lượng thấp, sự sụt giảm mạnh của AFC khi chia đều chi phí cố định kéo ATC đi xuống; khi sản lượng lớn, sự gia tăng của AVC do sản phẩm cận biên giảm dần thắng thế kéo ATC đi lên.',
        en: 'At low output, sharply falling AFC (spreading fixed costs over more units) pulls ATC down; at higher output, rising AVC from diminishing marginal product dominates and pulls ATC up.'
      },
      {
        vi: 'Vì tổng chi phí cố định bằng không trong ngắn hạn tại điểm quy mô hiệu quả.',
        en: 'Because total fixed cost drops to zero in the short run at the efficient scale.'
      }
    ],
    answerIndex: 2,
    explanationVi: 'Do ATC = AFC + AVC, ban đầu việc trải đều chi phí cố định giúp AFC = FC / Q giảm rất nhanh nên kéo ATC giảm xuống. Sau điểm đáy (gọi là quy mô hiệu quả — efficient scale), đà tăng mạnh của AVC vượt qua phần giảm nhỏ dần của AFC, làm đường ATC đi lên thành hình chữ U.',
    explanationEn: 'Because ATC = AFC + AVC, spreading fixed cost over early units causes AFC to drop steeply, pulling ATC down. Beyond the efficient scale (minimum ATC), rising AVC driven by diminishing marginal product outweighs declining AFC, bending ATC upward.'
  },
  {
    id: 'ch13-q4',
    chapterId: 'ch13',
    topicVi: 'Quan hệ giữa MC, ATC và AVC',
    topicEn: 'Geometry of MC, ATC, and AVC',
    questionVi: 'Quy luật toán học và hình học chính xác liên hệ giữa Đường Chi phí cận biên (MC) với Đường Tổng chi phí bình quân (ATC) và Đường Chi phí biến đổi bình quân (AVC) là gì?',
    questionEn: 'What is the exact mathematical and geometric relationship between the Marginal Cost (MC) curve and the Average Total Cost (ATC) and Average Variable Cost (AVC) curves?',
    options: [
      {
        vi: 'Bất cứ khi nào MC < ATC, đường ATC đang giảm; khi MC > ATC, đường ATC đang tăng; do đó đường MC luôn cắt cả đường ATC và đường AVC tại đúng điểm CỰC TIỂU của từng đường.',
        en: 'Whenever MC < ATC, ATC is falling; whenever MC > ATC, ATC is rising; therefore, the MC curve always intersects both ATC and AVC at their respective MINIMUM points.'
      },
      {
        vi: 'Đường MC luôn cắt đường ATC tại điểm cực đại của ATC và không bao giờ cắt đường AVC.',
        en: 'The MC curve intersects ATC at the maximum of ATC and never crosses AVC.'
      },
      {
        vi: 'Đường MC luôn nằm phía trên đường ATC ở mọi mức sản lượng dương.',
        en: 'The MC curve lies strictly above ATC at every positive output level.'
      },
      {
        vi: 'Đường MC cắt đường AFC, AVC và ATC tại cùng một điểm duy nhất.',
        en: 'The MC curve intersects AFC, AVC, and ATC at a single common point.'
      }
    ],
    answerIndex: 0,
    explanationVi: 'Giống như điểm kiểm tra cận biên kéo điểm trung bình tích lũy: nếu chi phí của đơn vị tăng thêm (MC) nhỏ hơn bình quân hiện tại (ATC hoặc AVC) thì bình quân giảm xuống; nếu MC lớn hơn bình quân thì bình quân tăng lên. Vì vậy đường MC đi lên buộc phải cắt AVC và ATC ngay tại đáy cực tiểu của mỗi đường (còn AFC giảm đơn điệu nên không bị MC cắt tại đáy).',
    explanationEn: 'Just as a marginal grade pulls a GPA down or up, whenever MC lies below ATC (or AVC) the average falls, and whenever MC lies above it the average rises. Hence an upward-sloping MC curve crosses both AVC and ATC at their minimums.'
  },
  {
    id: 'ch13-q5',
    chapterId: 'ch13',
    topicVi: 'Chi phí Dài hạn và Tính kinh tế theo quy mô',
    topicEn: 'Long-Run ATC & Economies/Diseconomies of Scale',
    questionVi: 'Trên đường Tổng chi phí bình quân dài hạn (LRATC), nguyên nhân kinh tế dẫn đến “Tính kinh tế theo quy mô” (Economies of scale) ở quy mô nhỏ và “Tính phi kinh tế theo quy mô” (Diseconomies of scale) ở quy mô rất lớn là gì?',
    questionEn: 'Along the Long-Run Average Total Cost (LRATC) curve, what economic forces explain "Economies of Scale" at lower output levels and "Diseconomies of Scale" at very high output levels?',
    options: [
      {
        vi: 'Tính kinh tế theo quy mô do chi phí cố định bằng không, còn phi kinh tế theo quy mô do thiếu đất đai.',
        en: 'Economies of scale stem from zero fixed costs, while diseconomies stem from scarce land.'
      },
      {
        vi: 'Cả hai đều bắt nguồn từ việc doanh nghiệp không thể thay đổi quy mô nhà xưởng trong dài hạn.',
        en: 'Both arise because firms cannot adjust factory size in the long run.'
      },
      {
        vi: 'Tính kinh tế theo quy mô xảy ra khi LRATC tăng dần nhờ chuyên môn hóa, còn phi kinh tế xảy ra khi LRATC giảm dần.',
        en: 'Economies of scale occur when LRATC rises due to specialization, while diseconomies occur when LRATC falls.'
      },
      {
        vi: 'Tính kinh tế theo quy mô (LRATC giảm khi Q tăng) chủ yếu nhờ tăng mức độ chuyên môn hóa lao động; tính phi kinh tế theo quy mô (LRATC tăng khi Q tăng) phát sinh do khó khăn phối hợp và quản lý trong tổ chức quá cồng kềnh.',
        en: 'Economies of scale (falling LRATC as Q rises) arise primarily from greater worker specialization; diseconomies of scale (rising LRATC as Q rises) arise from coordination and management problems in overly large organizations.'
      }
    ],
    answerIndex: 3,
    explanationVi: 'Trong dài hạn mọi đầu vào đều biến đổi, doanh nghiệp chọn quy mô nhà máy tối ưu cho từng sản lượng nên LRATC phẳng hơn các đường SRATC. Khi sản lượng còn thấp, mở rộng quy mô giúp chuyên môn hóa sâu nên LRATC giảm; nhưng khi quá lớn, bộ máy quản lý bị quá tải và kém kiểm soát chi phí khiến LRATC tăng lên.',
    explanationEn: 'In the long run all inputs are variable, allowing firms to pick the lowest-cost factory size at each output. Economies of scale stem from specialization among workers at lower volumes, whereas diseconomies of scale reflect growing coordination and oversight problems in giant organizations.'
  },

  /* ==========================================================================
   * CHAPTER 14: FIRMS IN COMPETITIVE MARKETS (ch14-q1 .. ch14-q5)
   * ========================================================================== */
  {
    id: 'ch14-q1',
    chapterId: 'ch14',
    topicVi: 'Người chấp nhận giá và Doanh thu cận biên',
    topicEn: 'Price Taker & P = AR = MR',
    questionVi: 'Trong thị trường cạnh tranh hoàn hảo, tại sao Doanh thu cận biên (MR) và Doanh thu bình quân (AR) của một doanh nghiệp đơn lẻ luôn bằng đúng giá thị trường (P), và nguyên tắc tối đa hóa lợi nhuận là gì?',
    questionEn: 'In a perfectly competitive market, why do Marginal Revenue (MR) and Average Revenue (AR) for an individual firm always equal the market price (P), and what is the profit-maximizing rule?',
    options: [
      {
        vi: 'Vì doanh nghiệp là người chấp nhận giá nên có thể bán thêm sản phẩm mà không làm giảm giá thị trường (P = AR = MR); doanh nghiệp tối đa hóa lợi nhuận tại mức sản lượng nơi P = MR = MC (trên đoạn MC đang dốc lên).',
        en: 'Because the firm is a price taker that can sell additional units without lowering market price (P = AR = MR); it maximizes profit at the output where P = MR = MC (along the rising portion of MC).'
      },
      {
        vi: 'Vì doanh nghiệp cạnh tranh hoàn toàn có quyền định giá riêng nên doanh thu cận biên luôn nhỏ hơn giá bán (MR < P).',
        en: 'Because a competitive firm sets its own price, making marginal revenue strictly less than price (MR < P).'
      },
      {
        vi: 'Doanh nghiệp tối đa hóa lợi nhuận tại điểm nơi tổng chi phí bình quân (ATC) đạt giá trị lớn nhất.',
        en: 'The firm maximizes profit at the output where average total cost (ATC) is at its maximum.'
      },
      {
        vi: 'Doanh nghiệp luôn sản xuất tại mức sản lượng nơi doanh thu bình quân lớn hơn chi phí cận biên (P > MC).',
        en: 'The firm always produces where average revenue strictly exceeds marginal cost (P > MC).'
      }
    ],
    answerIndex: 0,
    explanationVi: 'Thị trường cạnh tranh hoàn hảo gồm rất nhiều người mua – người bán giao dịch sản phẩm đồng nhất nên mỗi hãng nhỏ bé là “người chấp nhận giá”. Mỗi đơn vị bán thêm luôn mang về đúng bằng mức giá P nên MR = AR = P. Để tối đa hóa lợi nhuận, hãng tăng Q khi MR > MC và dừng tại MR = MC.',
    explanationEn: 'With many buyers and sellers trading identical products, each competitive firm is a price taker: selling one more unit adds P to revenue, so P = AR = MR. Thinking at the margin, profit is maximized where MR = MC (and MC is rising).'
  },
  {
    id: 'ch14-q2',
    chapterId: 'ch14',
    topicVi: 'Quyết định Đóng cửa ngắn hạn và Chi phí chìm',
    topicEn: 'Short-Run Shutdown Decision & Sunk Costs',
    questionVi: 'Trong NGẮN HẠN, nếu giá thị trường rơi xuống thấp hơn Tổng chi phí bình quân nhưng vẫn cao hơn Chi phí biến đổi bình quân (AVC < P < ATC), một doanh nghiệp cạnh tranh duy lý nên quyết định như thế nào và tại sao?',
    questionEn: 'In the SHORT RUN, if the market price falls below Average Total Cost yet remains above Average Variable Cost (AVC < P < ATC), what should a rational competitive firm do and why?',
    options: [
      {
        vi: 'Đóng cửa sản xuất ngay lập tức (Q = 0) để loại bỏ hoàn toàn khoản lỗ kinh tế.',
        en: 'Shut down immediately (Q = 0) to eliminate all economic losses.'
      },
      {
        vi: 'Rời bỏ ngành vĩnh viễn ngay trong ngắn hạn để không phải trả chi phí cố định.',
        en: 'Exit the industry permanently in the short run to avoid paying fixed costs.'
      },
      {
        vi: 'Tiếp tục sản xuất tại P = MC dù đang chịu lỗ kinh tế, vì doanh thu bù đắp đủ chi phí biến đổi và trang trải được một phần chi phí cố định vốn là chi phí chìm không thể tránh khỏi trong ngắn hạn.',
        en: 'Continue producing where P = MC despite incurring an economic loss, because revenue covers variable costs and contributes toward unavoidable fixed costs (which are sunk in the short run).'
      },
      {
        vi: 'Tăng sản lượng lên mức tối đa nhằm hạ chi phí biến đổi bình quân xuống dưới chi phí cận biên.',
        en: 'Expand output to maximum capacity to push average variable cost below marginal cost.'
      }
    ],
    answerIndex: 2,
    explanationVi: 'Trong ngắn hạn, chi phí cố định (FC) vẫn phải trả dù hãng ngừng sản xuất (Q = 0) nên FC là chi phí chìm. Nếu đóng cửa, hãng lỗ toàn bộ FC. Khi P > AVC (tức TR > VC), tiếp tục sản xuất tạo ra phần thặng dư bù đắp bớt FC, nên mức lỗ sẽ NHỎ HƠN so với đóng cửa. Hãng chỉ đóng cửa khi P < AVC.',
    explanationEn: 'Fixed costs (FC) are sunk in the short run—they must be paid even if output is zero. When AVC < P < ATC, operating loses less than shutting down because revenue covers all variable costs and offsets part of FC. The firm shuts down only if P < AVC.'
  },
  {
    id: 'ch14-q3',
    chapterId: 'ch14',
    topicVi: 'Đường cung Ngắn hạn vs. Dài hạn của Doanh nghiệp',
    topicEn: 'Competitive Firm’s SR vs. LR Supply Curve',
    questionVi: 'Đường cung NGẮN HẠN và đường cung DÀI HẠN của một doanh nghiệp cạnh tranh hoàn hảo được xác định tương ứng là phần nào của đường Chi phí cận biên (MC)?',
    questionEn: 'Which portions of a perfectly competitive firm’s Marginal Cost (MC) curve correspond to its SHORT-RUN supply curve and its LONG-RUN supply curve?',
    options: [
      {
        vi: 'Đường cung ngắn hạn là phần MC nằm trên ATC; đường cung dài hạn là phần MC nằm trên AVC.',
        en: 'Short-run supply is the portion of MC above ATC; long-run supply is the portion of MC above AVC.'
      },
      {
        vi: 'Đường cung ngắn hạn là phần MC nằm trên AVC; đường cung dài hạn là phần MC nằm trên ATC (hoặc LRATC).',
        en: 'Short-run supply is the portion of MC above AVC; long-run supply is the portion of MC above ATC (or LRATC).'
      },
      {
        vi: 'Cả đường cung ngắn hạn lẫn đường cung dài hạn đều là toàn bộ đường MC kể cả khi nằm dưới AVC.',
        en: 'Both short-run and long-run supply consist of the entire MC curve, even below AVC.'
      },
      {
        vi: 'Đường cung ngắn hạn là đường AFC dốc xuống, còn đường cung dài hạn là đường AVC.',
        en: 'Short-run supply is the downward-sloping AFC curve, while long-run supply is the AVC curve.'
      }
    ],
    answerIndex: 1,
    explanationVi: 'Trong ngắn hạn, hãng chỉ sản xuất theo P = MC miễn là P ≥ AVC (dưới AVC sẽ đóng cửa). Trong dài hạn, mọi chi phí đều biến đổi và hãng có thể rời bỏ thị trường để không phải trả FC, nên hãng rời ngành nếu P < ATC; do đó đường cung dài hạn là phần MC nằm trên LRATC.',
    explanationEn: 'In the short run, fixed costs cannot be avoided, so the firm supplies along MC wherever P ≥ AVC. In the long run, the firm can exit and avoid all costs, so it produces only where P ≥ ATC; thus long-run supply is the portion of MC above LRATC.'
  },
  {
    id: 'ch14-q4',
    chapterId: 'ch14',
    topicVi: 'Cân bằng Dài hạn Lợi nhuận kinh tế bằng 0',
    topicEn: 'Long-Run Zero-Profit Equilibrium',
    questionVi: 'Trong thị trường cạnh tranh hoàn hảo có tự do gia nhập và rời bỏ ngành với các doanh nghiệp giống hệt nhau, tại sao các doanh nghiệp vẫn tiếp tục kinh doanh ở trạng thái cân bằng dài hạn dù Lợi nhuận kinh tế bằng không?',
    questionEn: 'In a perfectly competitive market with free entry and exit and identical firms, why do firms stay in business at the long-run equilibrium even though Economic Profit equals zero?',
    options: [
      {
        vi: 'Vì các doanh nghiệp bị pháp luật ép buộc ở lại ngành dù lợi nhuận kế toán cũng bằng không.',
        en: 'Because laws force firms to remain in the industry even though accounting profit is also zero.'
      },
      {
        vi: 'Vì ở điểm cân bằng dài hạn, giá bán thấp hơn cực tiểu chi phí trung bình (P < min ATC) nhưng được trợ cấp bù lỗ.',
        en: 'Because at long-run equilibrium, price lies below minimum ATC and governments subsidize the loss.'
      },
      {
        vi: 'Vì các doanh nghiệp đang sản xuất ở vùng có quy mô không hiệu quả nên không muốn chuyển ngành.',
        en: 'Because firms produce away from efficient scale and cannot switch industries.'
      },
      {
        vi: 'Vì tổng chi phí kinh tế đã bao gồm toàn bộ chi phí cơ hội của chủ doanh nghiệp (như thời gian và vốn đầu tư), nên lợi nhuận kinh tế bằng 0 (P = MC = min ATC) đồng nghĩa Lợi nhuận kế toán vẫn DƯƠNG và bù đắp xứng đáng chi phí cơ hội.',
        en: 'Because economic cost already includes all implicit opportunity costs of the owner’s time and capital, so zero economic profit (P = MC = min ATC) means Accounting Profit remains POSITIVE and fully compensates opportunity costs.'
      }
    ],
    answerIndex: 3,
    explanationVi: 'Quá trình gia nhập (khi có lợi nhuận dương) và rời ngành (khi bị lỗ) chỉ dừng lại khi P = min ATC — nơi các hãng hoạt động tại quy mô hiệu quả và đạt P = MC (tối ưu xã hội). Lúc này lợi nhuận kinh tế bằng 0, nhưng chủ doanh nghiệp vẫn thu về mức thu nhập kế toán dương bằng đúng cơ hội tốt nhất khác của họ.',
    explanationEn: 'Entry when profits are positive and exit when losses occur drive price to minimum ATC (P = MC = min ATC), where firms operate at efficient scale. Zero economic profit simply means revenue covers both explicit outlays and the owner’s implicit opportunity costs, leaving positive accounting profit.'
  },
  {
    id: 'ch14-q5',
    chapterId: 'ch14',
    topicVi: 'Đường cung Thị trường Dài hạn Dốc lên',
    topicEn: 'Upward-Sloping Long-Run Market Supply',
    questionVi: 'Dù đường cung thị trường dài hạn của ngành cạnh tranh hoàn hảo thường nằm ngang tại P = min ATC, trong hai trường hợp nào đường cung thị trường dài hạn lại DỐC LÊN?',
    questionEn: 'Although the long-run market supply curve in perfect competition is horizontal at P = min ATC when firms are identical with constant input prices, under which two conditions can long-run market supply slope UPWARD?',
    options: [
      {
        vi: 'Khi các doanh nghiệp có cấu trúc chi phí khác nhau (giá phải tăng để thu hút hãng chi phí cao gia nhập) hoặc khi việc nhiều hãng gia nhập đẩy giá của một yếu tố đầu vào có nguồn cung hạn chế tăng lên.',
        en: 'When firms have different cost structures (higher price is needed to induce higher-cost firms to enter) or when industry expansion bids up the price of a scarce input, raising all firms’ costs.'
      },
      {
        vi: 'Khi tất cả doanh nghiệp đều có chi phí giống hệt nhau và giá mọi yếu tố đầu vào không đổi khi ngành mở rộng.',
        en: 'When all firms share identical cost curves and all input prices stay constant as firms enter.'
      },
      {
        vi: 'Khi đường cầu thị trường hoàn toàn co giãn và người tiêu dùng ngừng mua hàng hóa.',
        en: 'When market demand is perfectly elastic and consumers stop buying the good.'
      },
      {
        vi: 'Khi số lượng doanh nghiệp trong ngành bị đóng băng hoàn toàn không cho phép gia nhập hoặc rời bỏ trong dài hạn.',
        en: 'When the number of firms is permanently fixed with zero entry or exit even in the long run.'
      }
    ],
    answerIndex: 0,
    explanationVi: 'Đường cung thị trường dài hạn chỉ nằm ngang nếu mọi doanh nghiệp (cả hiện tại lẫn tiềm năng) có chi phí y hệt nhau và chi phí không đổi khi ngành mở rộng. Nếu chi phí giữa các hãng khác nhau hoặc nguồn cung đầu vào đặc thù bị giới hạn (ví dụ đất nông nghiệp màu mỡ), mở rộng sản lượng đòi hỏi mức giá dài hạn cao hơn.',
    explanationEn: 'Long-run market supply is horizontal only when all existing and potential firms have identical costs that do not change with industry size. If firms differ in cost efficiency or if an essential input is limited in supply (raising input prices upon entry), long-run supply slopes upward.'
  }
];
