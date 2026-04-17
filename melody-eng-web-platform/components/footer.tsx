import { Music } from "lucide-react";

const footerLinks = {
  "Sản phẩm": ["Tính năng", "Bảng giá", "Lộ trình", "Cập nhật"],
  "Tài nguyên": ["Hướng dẫn", "Trung tâm hỗ trợ", "Blog", "Cộng đồng"],
  "Công ty": ["Về chúng tôi", "Tuyển dụng", "Truyền thông", "Liên hệ"],
  "Pháp lý": ["Chính sách quyền riêng tư", "Điều khoản dịch vụ", "Cookie"],
};

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <a href="/" className="flex items-center mb-4">
              <img src="/logo.png" alt="TuneTrek" className="h-[100px] object-contain scale-125 origin-left" />
            </a>
            <p className="text-sm text-muted-foreground leading-relaxed">
              TuneTrek biến mỗi bài hát thành hành trình học ngôn ngữ tương tác — Nhịp điệu của việc học.
            </p>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="font-semibold mb-4">{title}</h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            &copy; 2026 TuneTrek. Bảo lưu mọi quyền.
          </p>
          <div className="flex items-center gap-6">
            <a
              href="#"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Twitter
            </a>
            <a
              href="#"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Instagram
            </a>
            <a
              href="#"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Discord
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
