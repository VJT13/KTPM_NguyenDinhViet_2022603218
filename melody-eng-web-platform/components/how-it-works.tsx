"use client";

import { motion } from "framer-motion";
import { Search, Play, Trophy, Repeat, ArrowRight } from "lucide-react";

const steps = [
  {
    icon: Search,
    step: "01",
    title: "Chọn Bài Hát",
    description:
      "Khám phá thư viện âm nhạc khổng lồ. Lọc theo thể loại, tâm trạng hoặc cấp độ ngôn ngữ.",
  },
  {
    icon: Play,
    step: "02",
    title: "Luyện Tập & Phát Triển",
    description:
      "Bắt đầu với Cấp 1 Hòa Âm. AI thích ứng sẽ điều chỉnh độ khó theo trình độ của bạn.",
  },
  {
    icon: Trophy,
    step: "03",
    title: "Chinh Phục Thành Tựu",
    description:
      "Thu thập Sao, mở khóa huy hiệu độc quyền và leo lên bảng xếp hạng toàn cầu.",
  },
  {
    icon: Repeat,
    step: "04",
    title: "Duy Trì Sự Tinh Thông",
    description:
      "Trài dụa kỹ năng với thử thách hàng ngày. Biến bài hát yêu thích thành kiến thức trọn đời.",
  },
];

export function HowItWorks() {
  return (
    <section className="py-32 px-4 bg-slate-950">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-24"
        >
          <div className="inline-block px-4 py-1.5 rounded-full border border-white/10 bg-white/5 text-[10px] font-bold tracking-[0.2em] uppercase text-emerald-400 mb-6">
            Bốn Bước Đến Thành Thạo
          </div>
          <h2 className="text-4xl md:text-6xl font-black mb-6 text-white tracking-tight">
            Cách <span className="text-gradient-emerald-blue italic">Hoạt Động</span>
          </h2>
          <p className="text-white/40 text-lg max-w-2xl mx-auto leading-relaxed">
            Từ lần nghe đầu tiên đến thành thạo hoàn hảo. Hành trình làm chủ ngôn ngữ của bạn chỉ cách một bài hát.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12">
          {steps.map((item, index) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: index * 0.15 }}
              className="relative group"
            >
              <div className="text-center">
                <div className="relative inline-flex mb-10">
                  <motion.div 
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    className="w-28 h-28 rounded-[2.5rem] glass border-white/10 flex items-center justify-center shadow-2xl relative group-hover:border-emerald-500/30 transition-all duration-500"
                  >
                    <item.icon className="w-10 h-10 text-emerald-400" />
                    
                    {/* Background glow when hover */}
                    <div className="absolute inset-0 rounded-[2.5rem] bg-emerald-500/20 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10" />
                  </motion.div>
                  
                  <span className="absolute -top-3 -right-3 w-10 h-10 rounded-full glass border-white/20 text-white text-xs font-black flex items-center justify-center shadow-lg group-hover:bg-emerald-500 group-hover:text-emerald-950 transition-all duration-500">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-2xl font-black mb-4 text-white tracking-tight group-hover:text-emerald-400 transition-colors">{item.title}</h3>
                <p className="text-white/40 text-sm leading-relaxed px-4 group-hover:text-white/60 transition-colors">
                  {item.description}
                </p>
              </div>

              {/* Decorative Arrow for desktop */}
              {index < steps.length - 1 && (
                <div className="hidden lg:flex absolute top-14 left-[calc(100%-1.5rem)] w-12 z-20 items-center justify-center pointer-events-none">
                  <ArrowRight className="w-6 h-6 text-white/10 group-hover:text-emerald-500/50 transition-colors duration-500" />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
