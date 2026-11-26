export const DEFAULT_COLORS = {
  'Toán': '#ff8fa3',
  'Công nghệ': '#8ed1fc',
  'Lịch sử': '#c9a7f0',
  'Văn học': '#ffb86b'
};

export const SEED_QUESTIONS = [
  ['Toán', 0, '1 + 1 = ?', ['2', '3', '4', '10'], 0],
  ['Toán', 0, 'Định luật Pytago dùng cho tam giác nào?', ['Tam giác cân', 'Tam giác nhọn', 'Tam giác vuông', 'Tam giác bất kì'], 2],
  ['Toán', 1, 'Một hộp có 5 bi đỏ và 7 bi xanh có kích thước như nhau. Lấy ngẫu nhiên đồng thời 2 viên bi từ hộp. Xác suất để lấy được 2 viên bi khác màu là bao nhiêu?', ['10/66', '35/66', '31/66', '12/66'], 1],
  ['Toán', 1, 'Một hình chữ nhật có chiều dài gấp 3 lần chiều rộng. Nếu tăng chiều rộng thêm 4 cm và giữ nguyên chiều dài thì diện tích tăng thêm 60 cm². Hỏi chiều dài của hình chữ nhật ban đầu là bao nhiêu cm?', ['15', '45', '20', '30'], 0],
  ['Toán', 2, 'Tìm số nguyên dương nhỏ nhất n sao cho khi chia n cho 3 dư 1, chia cho 4 dư 2, và chia cho 5 dư 3.', ['58', '59', '118', '28'], 0],
  ['Công nghệ', 0, 'Cho đoạn code JS sau, đoạn code này in ra kết quả gì?\nconst x = "5";\nconst y = 3;\nconsole.log(x + y);', ['8', '53', 'Error', '15'], 1],
  ['Công nghệ', 0, 'Cho đoạn code Python sau, đoạn code này in ra kết quả gì?\nnums = [10, 20, 30, 40, 50]\nprint(nums[1:4:2])', ['[10, 30]', '[20, 30]', '[20, 40]', '[20, 40, 50]'], 2],
  ['Công nghệ', 1, 'Cho bảng users(id, name, age). Câu lệnh sau trả về bao nhiêu dòng tối đa?\nSELECT name FROM users WHERE age >= 18 ORDER BY id DESC LIMIT 3;', ['18', '3', '1', 'Không giới hạn'], 1],
  ['Công nghệ', 1, 'Cho đoạn code Java sau:\nString a = new String("PTIT");\nString b = "PTIT";\nSystem.out.println((a == b) + " - " + a.equals(b));', ['true - true', 'false - true', 'true - false', 'false - false'], 1],
  ['Công nghệ', 2, 'Cho đoạn code JS sau, kết quả in ra là gì?\nconsole.log("1");\nsetTimeout(() => console.log("2"), 0);\nPromise.resolve().then(() => console.log("3"));\nconsole.log("4");', ['1, 2, 3, 4', '1, 4, 3, 2', '1, 3, 4, 2', '1, 4, 2, 3'], 1],
  ['Lịch sử', 0, 'Ai là người lãnh đạo cuộc khởi nghĩa Lam Sơn chống quân Minh vào đầu thế kỷ XV?', ['Trần Hưng Đạo', 'Lê Lợi', 'Quang Trung', 'Ngô Quyền'], 1],
  ['Lịch sử', 0, 'Bản Tuyên ngôn Độc lập khai sinh ra nước Việt Nam Dân chủ Cộng hòa được đọc tại quảng trường nào?', ['Quảng trường Lam Sơn', 'Quảng trường Đông Kinh Nghĩa Thục', 'Quảng trường Ba Đình', 'Quảng trường 19/8'], 2],
  ['Lịch sử', 1, 'Chiến thắng Bạch Đằng năm 938 do Ngô Quyền lãnh đạo đã chấm dứt thời kỳ nào của lịch sử dân tộc?', ['Thời kỳ Bắc thuộc', 'Thời kỳ quân chủ chuyên chế', 'Thời kỳ Nam - Bắc triều', 'Thời kỳ Tây Sơn'], 0],
  ['Lịch sử', 1, 'Cuộc Chiến tranh Lạnh sau Thế chiến thứ hai chủ yếu diễn ra giữa hai cường quốc nào?', ['Anh và Pháp', 'Mỹ và Liên Xô', 'Đức và Nhật Bản', 'Mỹ và Trung Quốc'], 1],
  ['Lịch sử', 2, 'Dưới triều nhà Hồ (1400–1407), quốc hiệu của nước ta được đổi thành gì?', ['Đại Cồ Việt', 'Đại Việt', 'Đại Ngu', 'Vạn Xuân'], 2],
  ['Văn học', 0, 'Ai là tác giả của tác phẩm Truyện Kiều?', ['Hồ Xuân Hương', 'Nguyễn Du', 'Nguyễn Khuyến', 'Đoàn Thị Điểm'], 1],
  ['Văn học', 0, 'Nhân vật Lão Hạc xuất hiện trong tác phẩm nào của nhà văn Nam Cao?', ['Chí Phèo', 'Lão Hạc', 'Tắt đèn', 'Vợ nhặt'], 1],
  ['Văn học', 1, 'Câu thơ "Mặt trời của bắp thì nằm trên đồi / Mặt trời của mẹ, em nằm trên lưng" (Nguyễn Khoa Điềm) sử dụng biện pháp tu từ nào nổi bật?', ['Hoán dụ', 'So sánh', 'Nói quá', 'Ẩn dụ'], 3],
  ['Văn học', 1, 'Tác phẩm Chiếc thuyền ngoài xa là sáng tác tiêu biểu của nhà văn nào?', ['Nguyễn Minh Châu', 'Kim Lân', 'Tô Hoài', 'Thạch Lam'], 0],
  ['Văn học', 2, 'Tác phẩm Chinh phụ ngâm nguyên tác chữ Hán do Đặng Trần Côn sáng tác được viết theo thể thơ nào?', ['Thất ngôn bát cú Đường luật', 'Song thất lục bát', 'Trường đoản cú (câu dài ngắn xen kẽ)', 'Lục bát'], 2]
];
