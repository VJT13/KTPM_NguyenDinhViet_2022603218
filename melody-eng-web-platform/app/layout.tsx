import React from "react"
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { LanguageProvider } from '@/contexts/LanguageContext'
import { TargetLanguageProvider } from '@/contexts/TargetLanguageContext'
import { UserProvider } from '@/contexts/UserContext'
import { NotificationProvider } from '@/contexts/NotificationContext'
import { Toaster } from "@/components/ui/sonner"
import { AIChatBubble } from "@/components/AIChatBubble"
import './globals.css'

const inter = Inter({ subsets: ["latin", "vietnamese"], display: "swap" });

export const metadata: Metadata = {
  title: 'TuneTrek - Nhịp Điệu Của Việc Học',
  description: 'TuneTrek biến mỗi bài hát thành hành trình học ngôn ngữ tương tác — Làm chủ từ vựng, phát âm và ngữ pháp qua âm nhạc.',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`} suppressHydrationWarning>
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `try{document.querySelectorAll('[bis_skin_checked]').forEach(el=>el.removeAttribute('bis_skin_checked'));new MutationObserver(m=>{m.forEach(mr=>{if(mr.type==='attributes'&&mr.attributeName==='bis_skin_checked')mr.target.removeAttribute('bis_skin_checked')})}).observe(document.documentElement,{attributes:true,subtree:true,attributeFilter:['bis_skin_checked']})}catch(e){}`
          }}
        />
        <LanguageProvider>
          <TargetLanguageProvider>
            <UserProvider>
              <NotificationProvider>
                {children}
                <Toaster />
                <AIChatBubble />
              </NotificationProvider>
            </UserProvider>
          </TargetLanguageProvider>
        </LanguageProvider>
        <Analytics />
      </body>
    </html>
  )
}
