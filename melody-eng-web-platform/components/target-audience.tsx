"use client";

import { motion } from "framer-motion";
import { GraduationCap, Music2, Clock } from "lucide-react";

const audiences = [
  {
    icon: GraduationCap,
    title: "Sinh viên & Học sinh",
    description:
      "Nâng cao kỹ năng nghe và nói một cách thú vị, hấp dẫn mà lớp học truyền thống không thể sánh được.",
    features: ["Bài tập tương tác", "Theo dõi tiến độ", "Luyện thi hiệu quả"],
  },
  {
    icon: Music2,
    title: "Người yêu nhạc",
    description:
      "Cuối cùng cũng hiểu được từng từ trong bài hát yêu thích. Khám phá ý nghĩa ẩn và tham chiếu văn hóa.",
    features: ["Phân tích lời bài hát chuyên sâu", "Ngữ cảnh văn hóa", "Hiểu nghệ sĩ hơn"],
  },
  {
    icon: Clock,
    title: "Người bận rộn",
    description:
      "Học hiệu quả trong các phiên ngắn. Phù hợp khi đi lại, giờ nghỉ, hay bất cứ khi nào bạn có vài phút rảnh.",
    features: ["Phiên học 5 phút", "Thân thiện di động", "Học mọi lúc mọi nơi"],
  },
];

export function TargetAudience() {
  return (
    <section className="py-24 px-4 bg-card/30">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-balance">
            Phù Hợp Với Mọi Người
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto text-pretty">
            Dù bạn là sinh viên, người mê nhạc hay chuyên gia bận rộn,
            TuneTrek thích ứng với phong cách học của bạn
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {audiences.map((audience, index) => (
            <motion.div
              key={audience.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="relative group"
            >
              <div className="absolute inset-0 bg-primary/5 rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative p-8 rounded-2xl border border-border bg-background h-full">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                  <audience.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-2xl font-semibold mb-3">{audience.title}</h3>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  {audience.description}
                </p>
                <ul className="space-y-3">
                  {audience.features.map((feature, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-2 text-sm text-muted-foreground"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
