"use client";

import { motion } from "framer-motion";
import {
  Headphones,
  BookOpen,
  Mic,
  Users,
  Bot,
  Star,
  Layers,
} from "lucide-react";

const features = [
  {
    icon: Headphones,
    title: "\u0110i\u1ec1n T\u1eeb Theo Nh\u1ea1c",
    description:
      "Nghe nh\u1ea1c v\u00e0 \u0111i\u1ec1n t\u1eeb c\u00f2n thi\u1ebfu v\u00e0o l\u1eddi b\u00e0i h\u00e1t. Ch\u1ecdn \u0111\u1ed9 kh\u00f3 t\u1eeb D\u1ec5 \u0111\u1ebfn Chuy\u00ean gia v\u1edbi combo \u0111i\u1ec3m th\u01b0\u1edfng.",
    color: "text-purple-400",
    glow: "shadow-purple-500/20",
  },
  {
    icon: BookOpen,
    title: "Tr\u1eafc Nghi\u1ec7m Nghe Hi\u1ec3u",
    description:
      "Nghe \u0111o\u1ea1n nh\u1ea1c v\u00e0 ch\u1ecdn \u0111\u00e1p \u00e1n \u0111\u00fang trong 4 l\u1ef1a ch\u1ecdn. R\u00e8n k\u1ef9 n\u0103ng nghe v\u00e0 ph\u1ea3n x\u1ea1 nhanh c\u00f9ng h\u1ec7 th\u1ed1ng ch\u1ea5m \u0111i\u1ec3m th\u00f4ng minh.",
    color: "text-blue-400",
    glow: "shadow-blue-500/20",
  },
  {
    icon: Mic,
    title: "Shadow Singing",
    description:
      "H\u00e1t theo b\u00e0i h\u00e1t v\u00e0 nh\u1eadn ch\u1ea5m \u0111i\u1ec3m ph\u00e1t \u00e2m b\u1eb1ng AI. So s\u00e1nh t\u1eebng t\u1eeb v\u1edbi l\u1eddi g\u1ed1c v\u00e0 xem IPA phi\u00ean \u00e2m ch\u00ednh x\u00e1c.",
    color: "text-emerald-400",
    glow: "shadow-emerald-500/20",
  },
  {
    icon: Star,
    title: "Ph\u00e2n T\u00edch B\u00e0i H\u00e1t",
    description:
      "Click v\u00e0o b\u1ea5t k\u1ef3 t\u1eeb n\u00e0o \u0111\u1ec3 xem ngh\u0129a, phi\u00ean \u00e2m IPA, b\u1ea3n d\u1ecbch ti\u1ebfng Vi\u1ec7t v\u00e0 c\u1ea5u tr\u00fac ng\u1eef ph\u00e1p. L\u01b0u t\u1eeb v\u00e0o b\u1ed9 s\u01b0u t\u1eadp c\u00e1 nh\u00e2n.",
    color: "text-amber-400",
    glow: "shadow-amber-500/20",
  },
  {
      icon: Layers,
      title: "\u00d4n T\u1eadp Flashcard SRS",
      description: "H\u1ec7 th\u1ed1ng l\u1eb7p l\u1ea1i ng\u1eaft qu\u00e3ng SuperMemo-2 gi\u00fap b\u1ea1n ghi nh\u1edb t\u1eeb v\u1ef1ng l\u00e2u d\u00e0i. G\u00f5 t\u1eeb, nghe ph\u00e1t \u00e2m v\u00e0 xem g\u1ee3i \u00fd th\u00f4ng minh.",
      color: "text-pink-400",
      glow: "shadow-pink-500/20",
  },
  {
      icon: Bot,
      title: "\u0110a Ng\u00f4n Ng\u1eef",
      description: "H\u1ecdc Ti\u1ebfng Anh, H\u00e0n, Nh\u1eadt, Trung qua \u00e2m nh\u1ea1c. Chuy\u1ec3n \u0111\u1ed5i ng\u00f4n ng\u1eef m\u1ee5c ti\u00eau d\u1ec5 d\u00e0ng, t\u1ea5t c\u1ea3 ch\u1ebf \u0111\u1ed9 h\u1ecdc \u0111\u1ec1u h\u1ed7 tr\u1ee3.",
      color: "text-cyan-400",
      glow: "shadow-cyan-500/20",
  }
];

export function Features() {
  return (
    <section className="py-32 px-4 relative overflow-hidden bg-slate-950/50">
      <div className="absolute inset-0 bg-grid-white/[0.02] mask-radial-faded" />

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-24"
        >
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="inline-block px-4 py-1.5 rounded-full border border-white/10 bg-white/5 text-[10px] font-bold tracking-[0.2em] uppercase text-purple-400 mb-6"
          >
            Evolution of Learning
          </motion.div>
          <h2 className="text-4xl md:text-6xl font-black mb-6 text-white tracking-tight">
            Hệ sinh thái <span className="text-gradient-emerald-blue">TuneTrek</span>
          </h2>
          <p className="text-white/40 text-lg max-w-2xl mx-auto leading-relaxed">
            Mỗi bài hát là một kiệt tác chờ được khám phá. Hệ thống của chúng tôi dẫn dắt bạn qua ba tầng làm chủ ngôn ngữ.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className={`group glass-dark p-8 rounded-[2rem] border-white/5 hover:border-white/20 transition-all duration-500 hover:-translate-y-2 shadow-2xl ${feature.glow} hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)]`}
            >
              <div
                className={`w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mb-8 border border-white/10 group-hover:scale-110 transition-transform duration-500`}
              >
                <feature.icon className={`w-7 h-7 ${feature.color}`} />
              </div>
              <h3 className="text-2xl font-black mb-4 text-white tracking-tight group-hover:text-gradient-emerald-blue transition-all">{feature.title}</h3>
              <p className="text-white/40 text-sm leading-relaxed mb-4 group-hover:text-white/60 transition-colors">
                {feature.description}
              </p>
              <div className="w-10 h-0.5 bg-gradient-to-r from-purple-500 to-transparent rounded-full opacity-30 group-hover:w-full transition-all duration-500" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
