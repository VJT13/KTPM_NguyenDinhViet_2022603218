"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Zap } from "lucide-react";
import Link from "next/link";

export function CTASection() {
  return (
    <section className="py-24 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative rounded-3xl border border-border bg-card/50 backdrop-blur-sm overflow-hidden"
        >
          {/* Background Decoration */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
          </div>

          <div className="relative z-10 p-8 md:p-12 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6">
              <Zap className="w-4 h-4" />
              <span className="text-sm font-medium">Bắt Đầu Miễn Phí Ngay</span>
            </div>

            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-balance">
              Sẵn Sàng Thay Đổi Cách
              <br />
              <span className="text-primary">Bạn Học Ngôn Ngữ?</span>
            </h2>

            <p className="text-muted-foreground text-lg max-w-xl mx-auto mb-8 text-pretty">
              Tham gia cùng hàng nghìn người học đã khám phá niềm vui học ngôn ngữ
              qua âm nhạc. Không cần thẻ tín dụng.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register">
                <Button size="lg" className="px-8 gap-2">
                  Bắt Đầu Miễn Phí
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/browse">
                <Button size="lg" variant="outline" className="px-8 bg-transparent">
                  Khám Phá Bài Hát
                </Button>
              </Link>
            </div>

            <p className="mt-6 text-sm text-muted-foreground">
              Miễn phí mãi mãi • Không cần thẻ tín dụng
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
