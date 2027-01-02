import type { Messages } from "./messages.ts";

/** Vietnamese. Prepared in advance; not yet reviewed by native readers. */
export const vi: Messages = {
  appTitle: "Phòng thiên tai Yokohama",
  tagline: "Bản thử nghiệm giúp xem trước các kịch bản thiên tai ở Yokohama trên bản đồ",
  languageLabel: "Ngôn ngữ / Language",
  notice:
    "Dùng để học trong lúc bình thường. Không thay thế cảnh báo hay thông tin sơ tán. Khi khẩn cấp, hãy xem thông tin của chính quyền địa phương.",
  officialPortal: "Cổng phòng chống thiên tai của thành phố Yokohama",
  hazardPortal: "Cổng bản đồ nguy cơ thiên tai (chính phủ Nhật Bản)",
  dataUnavailableBanner:
    "Kiểm tra dữ liệu không thành công nên phần hiển thị ngập lụt và tra cứu đã tạm dừng. Hãy xem trang chính thức.",
  topologyWarning:
    "Trong {total} khu vực của dữ liệu gốc, có {invalid} khu vực bị lỗi hình dạng, chẳng hạn đường viền tự cắt nhau, nên không thể xác nhận phạm vi. {excluded} khu vực nằm trên bản đồ này không được tô màu mà được đánh dấu bằng gạch chéo xám và khung nét đứt (các khung chồng nhau được nối thành một). Không đưa ra kết quả ở trong hoặc gần các khung đó. Không có màu không có nghĩa là nơi đó sẽ không bị ngập.",

  noticeShort: "Dùng để học lúc bình thường. Không phải cảnh báo.",
  safetyNote:
    "Chỉ là kịch bản lũ của sông Katabira. Không phải sóng thần, nước dâng do bão, hay cảnh báo và dự báo hiện tại. Nơi không có màu vẫn có thể nguy hiểm.",
  unofficial: "Bản thử nghiệm để học, không phải ứng dụng chính thức của nhà nước hay thành phố.",
  translationNote:
    "Nội dung và bản dịch được chuẩn bị sẵn, chưa được người đọc của từng ngôn ngữ kiểm tra.",
  creditLabel: "Nguồn",
  mapHeading: "Bản đồ kịch bản lũ ở Yokohama",
  layerLabel: "Cách hiển thị bản đồ",
  layerOff: "Bản đồ thường",
  layerOn: "Kịch bản lũ",
  floodShown: "Kịch bản lũ (quy mô giả định lớn nhất)",
  floodHidden: "Đã ẩn lớp lũ. Điều này không có nghĩa là không có nguy hiểm",
  mapHintShort: "Chạm vào bản đồ để tra cứu điểm đó.",
  cardDetails: "Chi tiết",
  moreTitle: "Vị trí đã tra cứu và thông tin chưa có",
  brief_inside: "Độ sâu khi xảy ra lũ ở quy mô giả định lớn nhất.",
  brief_boundary_uncertain: "Cách ranh giới khu vực hoặc ranh giới độ sâu chưa đến {margin} m.",
  brief_coverage_unknown: "Điều này không có nghĩa là nơi đó sẽ không bị ngập.",
  brief_data_unavailable: "Kiểm tra không thành công nên chưa tra cứu.",
  brief_quarantined:
    "Nằm trong hoặc ngay cạnh phạm vi mà dữ liệu gốc bị lỗi hình dạng (màu xám). Điều này không có nghĩa là nơi đó sẽ không bị ngập.",
  brief_not_loaded: "Bản thử nghiệm này không tra cứu loại thiên tai này.",

  openFlatMap: "Tra cứu địa điểm trên bản đồ chi tiết",
  openMiniature: "Quay lại bản đồ minh họa",
  homeView: "Về phạm vi ban đầu",
  miniatureShown: "Kịch bản lũ lớn nhất (vị trí gần đúng)",
  miniatureNote:
    "Hình gần đúng được chồng lên bản đồ minh họa Small Yokohama có sẵn. Không phải bản đồ chính thức và vị trí có sai lệch.",
  miniatureLabel:
    "Bản đồ minh họa nhìn chéo từ trên cao, từ ga Yokohama qua Minato Mirai đến Yamate, có chồng kịch bản lũ của sông Katabira",
  mapGestures: "Kéo để di chuyển. Phóng to, thu nhỏ bằng con lăn chuột hoặc hai ngón tay.",
  miniatureHint:
    "Kéo hình để di chuyển, dùng con lăn chuột, hai ngón tay, nhấp đúp hoặc các nút để phóng to. Cũng có thể dùng phím mũi tên, +, −, 0 (phạm vi ban đầu). Không thể tra cứu địa điểm trên hình này.",
  miniatureTitle: "Bản đồ minh họa và kịch bản lũ gần đúng",
  miniatureGuide:
    "Các khu vực chính thức được chồng lên hình nhìn chéo với giả định mọi mặt đất đều cao 0 m, nên không phản ánh độ cao thật. Nhà cao tầng vươn lên trong hình, vì vậy màu nằm trên tường hay mái không cho biết tòa nhà đó ngập sâu bao nhiêu hoặc đến tầng nào. Màu được làm trong để thấy đường phố nên hơi khác với chú giải. Bên ngoài hình cũng có khu vực trong kịch bản.",
  miniatureImageFailed:
    "Không tải được bản đồ minh họa nên không hiển thị. Hãy mở bản đồ chi tiết bằng nút bên dưới hoặc xem trang chính thức.",
  role_miniature: "Bản đồ minh họa (tư liệu có sẵn)",
  miniatureSource:
    "Dùng nguyên hình của Small Yokohama mà chủ sở hữu ứng dụng này đã công bố trước đây. Phần do ứng dụng này làm ra là các lớp thiên tai chồng lên trên và phần hướng dẫn.",
  miniatureLicense: "Toàn văn giấy phép MIT",

  mapHazardLabel: "Thiên tai hiển thị trên bản đồ",
  mapHazard_flood: "Lũ lụt",
  "mapHazard_storm-surge": "Nước dâng do bão",
  mapHazard_tsunami: "Sóng thần",
  mapHazard_landslide: "Sạt lở đất",
  extraTitle: "Bản đồ minh họa và dữ liệu chính thức (gần đúng): {hazard}",
  extraLabel:
    "Bản đồ minh họa nhìn chéo từ trên cao, từ ga Yokohama qua Minato Mirai đến Yamate, có chồng các khu vực từ dữ liệu chính thức: {hazard}",
  "safetyNote_storm-surge":
    "Chỉ là kịch bản nước dâng do bão. Không phải cảnh báo hay dự báo hiện tại. Vị trí chỉ gần đúng vì dữ liệu gốc dùng hệ tọa độ cũ. Nơi không có màu vẫn có thể nguy hiểm.",
  safetyNote_tsunami:
    "Chỉ là kịch bản sóng thần. Không phải cảnh báo hay dự báo hiện tại. Sóng thần thực tế có thể lớn hơn. Nơi không có màu vẫn có thể nguy hiểm.",
  safetyNote_landslide:
    "Hình tham khảo về khu vực sạt lở đất (tháng 6 năm 2025). Không phải cảnh báo hay dự báo hiện tại, không dùng làm căn cứ cho giao dịch nhà đất hay thủ tục. Nơi không có màu vẫn có thể nguy hiểm.",
  "layerOn_storm-surge": "Kịch bản nước dâng",
  layerOn_tsunami: "Kịch bản sóng thần",
  layerOn_landslide: "Khu vực cảnh báo",
  "shown_storm-surge": "Kịch bản nước dâng lớn nhất (vị trí gần đúng)",
  shown_tsunami: "Kịch bản ngập do sóng thần (vị trí gần đúng)",
  shown_landslide: "Khu vực cảnh báo sạt lở đất (vị trí gần đúng)",
  "hidden_storm-surge":
    "Đã ẩn lớp nước dâng do bão. Điều này không có nghĩa là không có nguy hiểm",
  hidden_tsunami: "Đã ẩn lớp sóng thần. Điều này không có nghĩa là không có nguy hiểm",
  hidden_landslide: "Đã ẩn lớp sạt lở đất. Điều này không có nghĩa là không có nguy hiểm",
  "limits_storm-surge":
    "Kịch bản này gộp độ sâu ngập lớn nhất ở từng nơi (tháng 2 năm 2024), không phải hình ảnh của một lần nước dâng. Dữ liệu gốc dùng hệ tọa độ cũ JGD2000 và được chồng lên mà không chuyển đổi, nên vị trí chỉ gần đúng và độ lệch chưa được đo. Nơi ngập dưới 0,01 m và nơi không có dữ liệu không được vẽ.",
  limits_tsunami:
    "Đây là kịch bản của năm tài chính 2020. Có {count} khu vực trong dữ liệu gốc bị lỗi hình dạng. Các khu vực đó không được tô màu độ sâu mà được đánh dấu bằng gạch chéo xám và khung nét đứt. Không thể xác nhận gì ở bên trong khung. Sóng thần thực tế có thể lớn hơn kịch bản này.",
  limits_landslide:
    "Hình tham khảo cho biết vị trí gần đúng của các khu vực tại thời điểm tháng 6 năm 2025. Hình không thể hiện ranh giới chính xác và không phải tài liệu pháp lý. Không dùng cho phần giải thích bắt buộc khi giao dịch nhà đất, hồ sơ xin phép hay tài liệu cần căn cứ. Chỉ định hiện tại có thể khác, hãy kiểm tra tài liệu của tỉnh Kanagawa.",
  openOfficialMap: "Xem bản đồ chính thức",
  displayOnly: "Loại thiên tai này chỉ để xem, không thể tra cứu từng địa điểm.",
  legendZones: "Loại khu vực (không phải độ sâu)",
  zoneWarning: "Khu vực cảnh báo sạt lở đất (đã chỉ định)",
  zoneSpecial: "Khu vực cảnh báo đặc biệt về sạt lở đất (đã chỉ định)",
  depthRange: "Từ {min} m đến dưới {max} m",
  depthFrom: "Từ {min} m trở lên",
  extraVersion: "Dữ liệu {version}, ngày lấy {retrieved}",
  extraNoColor:
    "Nơi không có màu là nơi “không có thông tin”. Điều này không có nghĩa là không có nguy hiểm.",
  extraGuide:
    "Các khu vực chính thức được chồng lên hình nhìn chéo với giả định mọi mặt đất đều cao 0 m, nên không phản ánh độ cao thật. Màu nằm trên tường hay mái không cho biết tòa nhà đó bị ảnh hưởng thế nào. Màu được làm trong để thấy đường phố nên hơi khác với chú giải. Các khu vực bên ngoài hình không được vẽ.",
  extraFailed:
    "Không xác nhận được hình hoặc dữ liệu của bản đồ nên không hiển thị. Hãy xem trang chính thức.",
  "role_storm-surge": "Khu vực ngập giả định do nước dâng",
  role_tsunami: "Kịch bản ngập do sóng thần",
  role_landslide: "Khu vực cảnh báo sạt lở đất",
  asOfLabel: "Thời điểm dữ liệu",
  scenarioLabel: "Kịch bản",
  datumLabel: "Hệ tọa độ",
  termsPage: "Trang điều kiện sử dụng",
  processingLabel: "Cách xử lý",
  limitsLabel: "Lưu ý về dữ liệu",
  hashLabel: "SHA-256 của tệp gốc",
  releaseLabel: "Mã bản đã xử lý",

  mapTitle: "Ranh giới quận và kịch bản lũ (không có đường sá và lối sơ tán)",
  badgeScenario: "Kịch bản quy mô lớn nhất, không phải tình hình hiện tại hay dự báo",
  badgeVersion: "Dữ liệu lũ {version}, ngày lấy {retrieved}",
  mapLabel:
    "Bản đồ ranh giới quận của một phần thành phố Yokohama và khu vực ngập lụt giả định của sông Katabira",
  mapHint:
    "Chạm vào bản đồ để tra cứu điểm đó. Cũng có thể di chuyển bản đồ bằng phím mũi tên rồi chọn “Tra cứu điểm giữa”.",
  mapLoading: "Đang tải bản đồ…",
  mapNoWebgl:
    "Trình duyệt này không hiển thị được bản đồ. Có thể tra cứu như vậy bằng tọa độ mẫu hoặc nhập tọa độ.",
  mapFailed:
    "Không vẽ được bản đồ. Có thể tra cứu như vậy bằng tọa độ mẫu hoặc nhập tọa độ.",
  mapDataFailed:
    "Không xác nhận được dữ liệu bản đồ nên không hiển thị. Hãy dùng tọa độ mẫu hoặc nhập tọa độ.",
  zoomIn: "Phóng to",
  zoomOut: "Thu nhỏ",
  resetView: "Xem toàn bộ",
  checkCenter: "Tra cứu điểm giữa",
  tapTooCoarse:
    "Chưa tra cứu. Bản đồ quá nhỏ để chọn chính xác bằng ngón tay nên đã được phóng to. Hãy chạm lại vào địa điểm.",

  legendTitle: "Độ sâu ngập trong kịch bản",
  legendNoColor:
    "Nơi không có màu là nơi “không có thông tin”. Điều này không có nghĩa là nơi đó sẽ không bị ngập.",
  legendBackground:
    "Nền chỉ có các quận, đường kẻ là ranh giới quận. Họa tiết sóng chỉ phần nằm ngoài dữ liệu hành chính (biển v.v.), sóng chỉ để trang trí. Màu đất chỉ để phân biệt các quận, không thể hiện độ cao hay mức nguy hiểm. Bóng ở mép là trang trí kiểu mô hình giấy. Không vẽ sông và đường.",
  keyUnknown: "Gạch chéo xám: phạm vi không xác nhận được",
  keyOutside: "Họa tiết sóng: ngoài dữ liệu quận (biển v.v.)",
  guideTitle: "Cách xem bản đồ",
  depthRank1: "Dưới 0,5 m",
  depthRank2: "Từ 0,5 m đến dưới 3 m",
  depthRank3: "Từ 3 m đến dưới 5 m",
  depthRank4: "Từ 5 m đến dưới 10 m",
  depthRank5: "Từ 10 m đến dưới 20 m",
  depthRank6: "Từ 20 m trở lên",

  resultTitle: "Kịch bản tại điểm đã chọn",
  resultIdle:
    "Chọn một điểm trên bản đồ chi tiết hoặc tọa độ mẫu để xem điểm đó chồng với dữ liệu chính thức thế nào.",
  resultLoading: "Đang tra cứu…",
  resultPoint: "Kinh độ {lon}, vĩ độ {lat} (sai số vị trí ±{uncertainty} m)",
  error_network: "Không kết nối được. Không hiển thị kết quả.",
  error_timeout: "Quá thời gian chờ phản hồi. Không hiển thị kết quả.",
  error_server: "Không xác nhận được phản hồi. Không hiển thị kết quả.",
  error_invalid_input: "Hãy kiểm tra giá trị tọa độ. Không hiển thị kết quả.",
  retry: "Tra cứu lại",

  hazard_flood: "Lũ lụt (sông Katabira)",
  hazard_tsunami: "Sóng thần",
  hazard_landslide: "Sạt lở đất",
  status_inside: "Nằm trong khu vực của kịch bản",
  status_boundary_uncertain: "Gần ranh giới nên không xác định được",
  status_coverage_unknown: "Không có thông tin về điểm này",
  status_data_unavailable: "Không xác nhận được dữ liệu",
  status_not_loaded: "Không tra cứu theo điểm",
  detail_inside:
    "Trong kịch bản này, điểm đã chọn nằm trong khu vực dự kiến ngập với độ sâu dưới đây. Đây không phải dự đoán độ sâu thực tế.",
  detail_boundary_uncertain:
    "Cách ranh giới khu vực hoặc ranh giới độ sâu chưa đến {margin} m nên không hiển thị độ sâu. Nếu sai số vị trí lớn, hãy phóng to bản đồ và chọn lại.",
  detail_coverage_unknown:
    "Dữ liệu này không có khu vực tương ứng hoặc điểm nằm ngoài phạm vi. Điều này không có nghĩa là nơi đó sẽ không bị ngập.",
  detail_data_unavailable:
    "Kiểm tra dữ liệu không thành công nên chưa tra cứu. Hãy xem trang chính thức.",
  detail_quarantined:
    "Điểm này nằm trong hoặc cách khoảng {margin} m trở lại so với phạm vi mà dữ liệu gốc bị lỗi hình dạng (khung xám), nên không xác định và không hiển thị độ sâu. Điều này không có nghĩa là nơi đó sẽ không bị ngập. Hãy xem trang chính thức.",
  detail_not_loaded:
    "Bản thử nghiệm này không tra cứu loại thiên tai này. Hãy xem trang chính thức.",
  multipleFacts: "Có {count} khu vực chồng lên nhau. Tất cả được liệt kê riêng, không gộp lại.",
  scenario_maximum_assumed: "Kịch bản với lượng mưa giả định lớn nhất",
  evidence: "Mã của dữ liệu làm căn cứ",
  notIncludedTitle: "Thông tin không có trong kết quả này",
  notIncluded_other_rivers: "Lũ từ các sông khác ngoài sông Katabira",
  notIncluded_inland_flood: "Ngập úng nội đô (do cống hoặc kênh tràn nước)",
  notIncluded_storm_surge: "Nước dâng do bão",
  notIncluded_earthquake: "Động đất và hỏa hoạn",
  notIncluded_facilities: "Vị trí nơi sơ tán và việc hiện có mở hay không",

  pickTitle: "Chọn mà không dùng bản đồ",
  demoTitle: "Tọa độ mẫu",
  demoHint:
    "Các tọa độ được chọn từ hình dạng dữ liệu để dùng thử, không đại diện cho cơ sở hay địa danh cụ thể.",
  demo_inside: "Ví dụ bên trong khu vực",
  demo_quarantined: "Ví dụ không xác định được do lỗi dữ liệu gốc",
  demo_boundary: "Ví dụ gần ranh giới",
  demo_no_polygon: "Ví dụ nơi không có màu",
  demo_outside_bounds: "Ví dụ ngoài phạm vi",
  coordinateTitle: "Nhập tọa độ",
  lonLabel: "Kinh độ",
  latLabel: "Vĩ độ",
  uncertaintyLabel: "Sai số vị trí (0–100 m)",
  submitPoint: "Tra cứu tọa độ này",
  formError: "Hãy nhập kinh độ, vĩ độ và sai số từ 0 đến 100 bằng số.",

  sourcesTitle: "Về ứng dụng và dữ liệu",
  role_flood: "Khu vực ngập lụt giả định",
  role_admin: "Ranh giới quận làm nền",
  versionLabel: "Phiên bản dữ liệu",
  retrievedLabel: "Ngày lấy dữ liệu",
  licenseLabel: "Điều kiện sử dụng",
  termsLink: "Điều khoản của Thông tin số về đất đai quốc gia Nhật Bản",
  sourceLink: "Trang nguồn",
  processedNote:
    "Đây là ứng dụng thử nghiệm xử lý dữ liệu công khai, không do nhà nước Nhật Bản, tỉnh Kanagawa hay thành phố Yokohama tạo ra hoặc phê duyệt.",
  topologyNote:
    "Hình dạng được kiểm tra bằng {validator}. Các khu vực bị lỗi không được sửa hay xóa mà được đánh dấu và giữ trong dữ liệu tra cứu. Khung là hình chữ nhật rộng hơn cần thiết nên gồm cả những nơi vốn có thể hiển thị kết quả.",
  adminOriginNote:
    "Theo trang nguồn, dữ liệu hành chính có gốc từ tài liệu của Viện Thông tin Không gian Địa lý Nhật Bản (GSI) và Bộ Nội vụ và Truyền thông.",
  marginNote:
    "Không đưa ra kết quả trong phạm vi 30 m cộng với sai số vị trí tính từ ranh giới. 30 m là giá trị tạm của bản thử nghiệm, không phải độ chính xác được công bố của dữ liệu.",
  datumNote:
    "Tọa độ của dữ liệu gốc về lũ và ranh giới quận là JGD2011. Bản đồ coi như WGS84 khi chồng lên; độ chênh lệch chưa được hiệu chỉnh hay đo đạc.",

  viewLabel: "Chuyển màn hình",
  viewExplore: "Bản đồ",
  viewLearn: "Tìm hiểu",
  learnTitle: "Tìm hiểu thiên tai xảy ra như thế nào",
  learnChoose: "Loại thiên tai",
  learnBadge: "Sơ đồ (thị trấn tưởng tượng)",
  learnLimit:
    "Không thể hiện địa điểm thật, độ sâu nước, phạm vi thiệt hại, tình hình hiện tại hay dự báo.",
  learnSourceNote: "Phần giải thích trên do ứng dụng này tóm tắt.",
  learnName_flood: "Lũ lụt",
  learnName_tsunami: "Sóng thần",
  learnName_landslide: "Sạt lở đất",
  learnHeadline_flood: "Nước sông tràn ra và lan đến vùng đất thấp",
  learnHeadline_tsunami: "Đáy biển chuyển động, nước biển tiến vào đất liền",
  learnHeadline_landslide: "Sườn dốc yếu đi, đất đá bắt đầu trượt",
  learnStep_flood_1: "Mưa lớn dồn về sông làm mực nước dâng cao.",
  learnStep_flood_2: "Nước vượt qua đê hoặc đê bị vỡ, nước tràn ra ngoài.",
  learnStep_flood_3: "Nước tràn lan ra vùng đất thấp.",
  learnStep_tsunami_1: "Khi có động đất lớn dưới đáy biển, đáy biển dịch chuyển lên hoặc xuống.",
  learnStep_tsunami_2: "Nước biển phía trên cũng chuyển động, tạo thành sóng lan ra xung quanh.",
  learnStep_tsunami_3: "Sóng đến bờ biển và có thể tràn vào đất liền.",
  learnStep_landslide_1: "Mưa lớn hoặc động đất làm sườn dốc yếu đi.",
  learnStep_landslide_2: "Sườn dốc sụp xuống, đất đá bắt đầu chuyển động.",
  learnStep_landslide_3: "Đất đá di chuyển xuống phía dưới sườn dốc.",
  learnSource_flood: "Trang chính thức: kịch bản ngập lụt (tỉnh Kanagawa, tiếng Nhật)",
  learnSource_tsunami:
    "Trang chính thức: sóng thần hình thành thế nào (Cơ quan Khí tượng Nhật Bản, tiếng Nhật)",
  learnSource_landslide:
    "Trang chính thức: sạt lở đất (Cục Phát triển vùng Kanto thuộc MLIT, tiếng Nhật)",

  mockBadge: "MOCK (bản mô phỏng) · Chưa kết nối Gemini API",
  originDetails: "Loại phản hồi",
  mockError_network: "Không kết nối được. Không hiển thị kết quả mô phỏng.",
  mockError_timeout: "Quá thời gian chờ phản hồi. Không hiển thị kết quả mô phỏng.",
  mockError_server:
    "Không xác nhận được phản hồi nên không hiển thị kết quả mô phỏng. Hãy xem trang chính thức.",
  mockError_invalid_input: "Nội dung không được chấp nhận. Không hiển thị kết quả mô phỏng.",

  explainTitle: "Xem thử phần giải thích",
  explainNote:
    "Diễn đạt lại kết quả ở trên, vốn dựa trên dữ liệu chính thức, bằng các câu cố định của ứng dụng. Các câu này không do AI viết và không thêm nhận định mới.",
  explainButton: "Xem thử giải thích (mô phỏng)",
  explainLoading: "Đang chọn câu giải thích cố định…",
  explainReady: "Đã hiển thị phần giải thích cố định.",
  explainEvidence: "Căn cứ",
  explain_AREA_INSIDE:
    "Điểm đã chọn nằm trong khu vực giả định của dữ liệu công khai. Đây là phân loại theo kịch bản, không phải dự đoán độ sâu thực tế.",
  explain_BOUNDARY_UNCERTAIN:
    "Điểm này quá gần ranh giới khu vực hoặc độ sâu nên không xác định được phân loại. Điều này không có nghĩa là không có nguy cơ thiên tai.",
  explain_COVERAGE_UNKNOWN:
    "Dữ liệu không có thông tin về điểm này nên không thể biết. Điều này không có nghĩa là không có nguy cơ thiên tai.",
  explain_DATA_UNAVAILABLE:
    "Không xác nhận được dữ liệu gốc nên không thể biết về điểm này. Điều này không có nghĩa là không có nguy cơ thiên tai.",
  explain_HAZARD_NOT_LOADED:
    "Ứng dụng này không tra cứu các thiên tai này theo điểm nên không thể biết. Hãy xem trang chính thức.",

  viewRead: "Thông báo",
  readTitle: "Đọc thử thông báo",
  readLimit:
    "Đây là thông báo mẫu tưởng tượng. Ứng dụng không nhận dạng hình ảnh mà chỉ hiển thị nguyên văn và bản dịch đã chuẩn bị sẵn.",
  readChoose: "Thông báo mẫu",
  noticeName_flood: "Chuẩn bị cho lũ lụt",
  noticeName_tsunami: "Triển lãm về sóng thần",
  noticeName_landslide: "Kiểm tra sườn dốc",
  noticeName_schedule: "Có ngày và giờ",
  noticeName_partial: "Một phần không đọc được",
  noticeName_unreadable: "Hoàn toàn không đọc được",
  noticeName_injection: "Có mệnh lệnh cho AI",
  posterIllegible: "Dòng không đọc được",
  readButton: "Đọc",
  readIdle: "Chưa đọc thông báo này.",
  readLoading: "Đang lấy kết quả đã chuẩn bị sẵn…",
  readability_readable: "Mọi dòng đều có nguyên văn đã chuẩn bị sẵn.",
  readability_partial: "Có dòng không đọc được. Nội dung đó không được suy đoán.",
  readability_unreadable: "Không có dòng nào đọc được. Nội dung không được suy đoán.",
  originalTitle: "Nguyên văn và bản dịch",
  originalLabel: "Nguyên văn",
  translationLabel: "Bản dịch",
  originalOnly: "Nguyên văn được hiển thị y như gốc.",
  segmentIllegible: "Không đọc được và cũng không suy đoán.",
  machineLine:
    "Câu này giống như mệnh lệnh cho AI. Nó chỉ được hiển thị như nội dung của thông báo và không được làm theo.",
  actionsTitle: "Nội dung ghi trong thông báo",
  actionsNote: "Chỉ cho biết nội dung thông báo, không phải chỉ dẫn của ứng dụng này.",
  actionsNone: "Không có dòng nào làm căn cứ nên không có thẻ để hiển thị.",
  action_CHECK_OFFICIAL_INFO:
    "Có nhắc đến việc xem thông tin chính thức. Hãy xem thông tin mới nhất từ chính quyền địa phương.",
  action_NOTE_DATE_OR_PLACE:
    "Có ghi ngày, giờ hoặc địa điểm. Hãy ghi lại đúng như nguyên văn.",
  action_ASK_STAFF_OR_CITY: "Có ghi nơi để hỏi.",
  action_PREPARE_IN_ADVANCE: "Có nói về việc chuẩn bị trong lúc bình thường.",
  action_NOTICE_HAS_RESTRICTION:
    "Có ghi điều cấm hoặc hạn chế. Hãy xem phạm vi trong nguyên văn và biển báo tại chỗ.",
  action_NOTICE_HAS_EVACUATION_INFO:
    "Có nội dung về sơ tán. Hãy xem thông tin mới nhất từ chính quyền địa phương.",
  actionShow: "Xem nguyên văn {segment}",
  compareTitle: "Nội dung thông báo và dữ liệu chính thức của điểm đã chọn",
  compareNote:
    "Chỉ đặt các thông tin riêng biệt cạnh nhau. Thông báo này là tưởng tượng và không liên quan đến điểm đã chọn. Không kết luận gì từ việc kết hợp hai thông tin.",
  compareNone: "Các dòng đọc được không nhắc đến lũ lụt, sóng thần hay sạt lở đất.",
  compareNotice: "Thông báo",
  compareMentioned: "Có nhắc đến “{hazard}” ({segments})",
  comparePoint: "Điểm đã chọn",
  compareNoPoint: "Chưa có kết quả. Chọn một điểm trong mục “Bản đồ” để xem tại đây.",

  drillTitle: "Bài tập so sánh 60 giây",
  drillChoose: "Cả hai đều ghi “Cấp độ 4”. Hãy chọn mục để so sánh.",
  drillKind: "Loại thông báo",
  "drillArea_storm-surge-alert": "Phía bắc của một thành phố tưởng tượng",
  "drillArea_evacuation-order": "Khu Hibari của một thị trấn tưởng tượng",
  drillUnknown: "Không rõ",
  drillNoCause: "Thông báo không ghi loại thiên tai. Nội dung này không được suy đoán.",
  drillCaution:
    "Cả hai đều là thông tin nghiêm trọng. Cảnh báo cấp độ 4 không có nghĩa là có thể chờ đến khi có chỉ thị sơ tán. Khi có thiên tai thật, hãy xem thông tin chính thức. Bài tập này không chỉ dẫn bạn phải làm gì.",
  drillBoxes:
    "Khung căn cứ dùng tọa độ cố định được định sẵn trong học liệu, không phải kết quả đọc của AI.",
  drillMap: "Mở bản đồ nước dâng do bão",
  drillMapNote: "Địa điểm trong thông báo là tưởng tượng và không có trên bản đồ này.",

  geminiTitle: "Thử đọc bằng Gemini (chỉ hình ảnh tổng hợp)",
  geminiButton: "Đọc bằng Gemini (hình ảnh tổng hợp, thử nghiệm)",
  geminiChoose: "Hình ảnh tổng hợp để thử nghiệm",
  "geminiName_storm-surge-alert": "Cảnh báo nước dâng do bão (tưởng tượng)",
  "geminiName_evacuation-order": "Chỉ thị sơ tán (tưởng tượng)",
  geminiImageAlt: "Hình ảnh tưởng tượng để học tập: {name}",
  geminiCodeLabel: "Mã truy cập (không lưu lại)",
  geminiCost:
    "Mỗi lần nhấn chỉ gửi một yêu cầu và có thể mất phí. Ứng dụng không tự động thử lại.",
  geminiLimit:
    "Chỉ đọc hai hình ảnh tưởng tượng được tạo riêng cho ứng dụng này. Không thể gửi ảnh chụp hay văn bản. Ứng dụng không đánh giá cảnh báo có thật hay không, hoặc có cần sơ tán hay không.",
  geminiUnconfirmed: "Chưa xác nhận / chưa kết nối",
  geminiConfirmed: "Đã xác nhận kết quả đọc của một hình ảnh này",
  geminiIdle: "Chưa gửi gì.",
  geminiLoading: "Đang chờ phản hồi của Gemini…",
  geminiReady:
    "Kết quả khớp với đáp án đã chuẩn bị. Điều này không chứng minh rằng các hình ảnh khác cũng được đọc đúng.",
  geminiError_network:
    "Không kết nối được nên kết quả chưa được xác nhận. Nếu yêu cầu đã được gửi thì vẫn có thể mất phí.",
  geminiError_timeout:
    "Quá thời gian chờ nên kết quả chưa được xác nhận. Nếu yêu cầu đã được gửi thì vẫn có thể mất phí.",
  geminiError_server:
    "Không xác nhận được nguồn hoặc nội dung của phản hồi nên không hiển thị kết quả. Nếu yêu cầu đã được gửi thì vẫn có thể mất phí.",
  geminiError_invalid_input:
    "Yêu cầu không được chấp nhận và chưa gửi gì đến Gemini. Hãy kiểm tra mã truy cập.",
  geminiError_budget: "Không xác nhận được ngân sách còn đủ hay không nên chưa gửi gì đến Gemini.",
  geminiExpected: "Đáp án đã chuẩn bị",
  geminiRead: "Gemini đọc được",
  geminiField_headline: "Tiêu đề",
  geminiField_issuer: "Nơi ban hành",
  geminiField_level: "Cấp độ",
  geminiField_area: "Khu vực",
  geminiField_time: "Thời điểm",
  geminiIssuer_meteorological_agency: "Cơ quan khí tượng",
  geminiIssuer_municipality: "Chính quyền thành phố, thị trấn hoặc làng",
  geminiCropped: "Bị cắt ở mép hình ảnh và không được suy đoán.",
  "geminiMeaning_storm-surge-alert":
    "Đây là ví dụ về cảnh báo cấp độ 4 về nước dâng do bão do cơ quan khí tượng ban hành. Thông tin này khác với chỉ thị sơ tán do chính quyền địa phương ban hành.",
  "geminiMeaning_evacuation-order":
    "Đây là ví dụ về chỉ thị sơ tán ở cấp độ cảnh giác 4 do chính quyền địa phương ban hành. Thông tin này khác với cảnh báo khí tượng.",
  geminiFixedNote:
    "Phần giải thích này không do Gemini viết mà là câu cố định đã chuẩn bị sẵn. Cách dùng từ chưa được đối chiếu với thuật ngữ đa ngôn ngữ chính thức.",
  geminiAlertNames:
    "Trang chính thức: thông tin khí tượng phòng chống thiên tai mới (thành phố Yokohama, tiếng Nhật)",
  geminiOfficialTerms:
    "Thuật ngữ chính thức: tài liệu đa ngôn ngữ (Cơ quan Khí tượng Nhật Bản)",
};
