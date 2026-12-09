import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowUp, faDollarSign, faGlobe } from "@fortawesome/free-solid-svg-icons";

const footerColumns = [
  {
    title: "GIỚI THIỆU",
    links: [
      "Phương thức hoạt động của Cyber",
      "Trang tin tức",
      "Nhà đầu tư",
      "Cyber Plus",
      "Cyber Luxe",
      "HotelTonight",
      "Cyber for Work",
    ],
  },
  {
    title: "CỘNG ĐỒNG",
    links: [
      "Sự đa dạng và Cảm giác thân thuộc",
      "Tiện nghi phù hợp cho người khuyết tật",
      "Đối tác liên kết Cyber",
      "Chỗ ở cho tuyến đầu",
      "CyberSoft.edu.vn",
    ],
  },
  {
    title: "ĐÓN TIẾP KHÁCH",
    links: [
      "Cho thuê nhà",
      "Tổ chức Trải nghiệm trực tuyến",
      "Tổ chức Trải nghiệm",
      "Đón tiếp khách có trách nhiệm",
      "Trung tâm tài nguyên",
    ],
  },
  {
    title: "HỖ TRỢ",
    links: [
      "Biện pháp ứng phó đại dịch COVID-19",
      "Trung tâm trợ giúp",
      "Các tùy chọn hủy",
      "Hỗ trợ khu dân cư",
      "Tin cậy và an toàn",
    ],
  },
];

export default function FooterSection() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-slate-100 border-t border-slate-200 mt-16 text-slate-600 text-xs">
      <div className="Container80 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        {footerColumns.map((col) => (
          <div key={col.title}>
            <h4 className="font-bold text-slate-800 mb-3">{col.title}</h4>
            <ul className="space-y-2.5">
              {col.links.map((label) => (
                <li key={label} className="hover:underline cursor-pointer">
                  {label}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="bg-white border-t border-slate-200 py-4">
        <div className="Container80 flex flex-wrap items-center justify-between gap-4">
          <span>© 2026 Cyberbnb, Inc. · Quyền riêng tư · Điều khoản · Sơ đồ trang web</span>
          <div className="flex items-center gap-5 font-medium text-slate-700">
            <span className="flex items-center gap-1.5 cursor-pointer">
              <FontAwesomeIcon icon={faGlobe} />
              <span>Tiếng Việt (VN)</span>
            </span>
            <span className="flex items-center gap-1 cursor-pointer">
              <FontAwesomeIcon icon={faDollarSign} />
              <span>USD</span>
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={scrollToTop}
        className="fixed right-[30px] bottom-[30px] w-10 h-10 rounded-lg bg-rose-400 hover:bg-rose-500 text-white shadow-md flex items-center justify-center transition z-40"
      >
        <FontAwesomeIcon icon={faArrowUp} />
      </button>
    </footer>
  );
}