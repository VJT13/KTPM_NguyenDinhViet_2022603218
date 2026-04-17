/**
 * AI Mentor Knowledge Base — Kho kiến thức nội bộ
 * 
 * ===== CÁCH THÊM DỮ LIỆU =====
 * 1. Thêm trực tiếp vào mảng bên dưới (cho developer)
 * 2. Dùng API POST /api/ai-mentor/manage (cho admin qua trình duyệt)
 * 
 * Format: { keywords: [...], answer: "..." }
 */

const knowledgeBase = [

    // ╔══════════════════════════════════════════╗
    // ║     1. CÁC THÌ TRONG TIẾNG ANH         ║
    // ╚══════════════════════════════════════════╝

    {
        keywords: ['present simple', 'thì hiện tại đơn', 'hiện tại đơn'],
        answer: `**Thì Hiện tại đơn (Present Simple)** dùng để diễn tả:
• Thói quen, hành động lặp đi lặp lại
• Sự thật hiển nhiên, chân lý

**Công thức:**
• (+) S + V(s/es) → *She **sings** every day.*
• (-) S + do/does + not + V → *He **doesn't like** coffee.*
• (?) Do/Does + S + V? → ***Do** you **play** guitar?*

**Dấu hiệu:** always, usually, often, sometimes, every day/week

🎵 *"I **walk** a lonely road"* — Green Day`
    },
    {
        keywords: ['present continuous', 'thì hiện tại tiếp diễn', 'hiện tại tiếp diễn', 'đang làm'],
        answer: `**Thì Hiện tại tiếp diễn (Present Continuous)** dùng để diễn tả:
• Hành động đang xảy ra ngay lúc nói
• Kế hoạch trong tương lai gần

**Công thức:**
• (+) S + am/is/are + V-ing → *I **am singing** now.*
• (-) S + am/is/are + not + V-ing → *She **isn't listening**.*
• (?) Am/Is/Are + S + V-ing? → ***Are** you **studying**?*

**Dấu hiệu:** now, right now, at the moment, currently

🎵 *"I'm **walking** on sunshine"* — Katrina and the Waves`
    },
    {
        keywords: ['present perfect', 'thì hiện tại hoàn thành', 'hiện tại hoàn thành', 'have been', 'has been', 'đã làm xong'],
        answer: `**Thì Hiện tại hoàn thành (Present Perfect)** dùng để diễn tả:
• Hành động đã xảy ra nhưng còn liên quan đến hiện tại
• Kinh nghiệm, trải nghiệm

**Công thức:**
• (+) S + have/has + V3 → *I **have seen** that movie.*
• (-) S + have/has + not + V3 → *She **hasn't finished** yet.*
• (?) Have/Has + S + V3? → ***Have** you **been** to Paris?*

**Dấu hiệu:** already, yet, ever, never, since, for, just, recently

🎵 *"I've **been** waiting for this moment"* — Phil Collins`
    },
    {
        keywords: ['present perfect continuous', 'hiện tại hoàn thành tiếp diễn', 'have been doing'],
        answer: `**Thì Hiện tại hoàn thành tiếp diễn (Present Perfect Continuous)**

Nhấn mạnh quá trình/thời gian kéo dài từ quá khứ đến hiện tại.

**Công thức:** S + have/has + been + V-ing

**Ví dụ:**
• "I **have been studying** English for 3 years" — Tôi học tiếng Anh 3 năm rồi (vẫn đang học)
• "She **has been singing** all morning" — Cô ấy hát cả buổi sáng

**So sánh:**
• "I **have read** 3 books" → nhấn mạnh **kết quả**
• "I **have been reading**" → nhấn mạnh **quá trình**

🎵 *"I've **been waiting** for this moment all my life"* — Phil Collins`
    },
    {
        keywords: ['past simple', 'thì quá khứ đơn', 'quá khứ đơn', 'đã làm'],
        answer: `**Thì Quá khứ đơn (Past Simple)** dùng để diễn tả:
• Hành động đã xảy ra và kết thúc trong quá khứ

**Công thức:**
• (+) S + V2 (past tense) → *I **went** to school yesterday.*
• (-) S + did + not + V → *She **didn't come** to the party.*
• (?) Did + S + V? → ***Did** you **see** him?*

**Dấu hiệu:** yesterday, last week/month/year, ago, in 2020

🎵 *"Yesterday, all my troubles **seemed** so far away"* — The Beatles`
    },
    {
        keywords: ['past continuous', 'thì quá khứ tiếp diễn', 'quá khứ tiếp diễn'],
        answer: `**Thì Quá khứ tiếp diễn (Past Continuous)** dùng để diễn tả:
• Hành động đang xảy ra tại một thời điểm trong quá khứ
• 2 hành động song song trong quá khứ

**Công thức:** S + was/were + V-ing

**Ví dụ:**
• "I **was sleeping** when you called" — Tôi đang ngủ khi bạn gọi
• "They **were dancing** while she **was singing**" — Họ nhảy trong khi cô ấy hát

**Dấu hiệu:** while, when, at that time, at 8pm yesterday

🎵 *"I **was dreaming** of the past"* — John Lennon`
    },
    {
        keywords: ['past perfect', 'thì quá khứ hoàn thành', 'quá khứ hoàn thành', 'had done'],
        answer: `**Thì Quá khứ hoàn thành (Past Perfect)** dùng để diễn tả:
• Hành động xảy ra TRƯỚC một hành động khác trong quá khứ

**Công thức:** S + had + V3

**Ví dụ:**
• "I **had left** before she arrived" — Tôi đã rời đi trước khi cô ấy đến
• "He **had never seen** snow before that day" — Anh ấy chưa từng thấy tuyết trước ngày đó

**Dấu hiệu:** before, after, by the time, already, never...before

🎵 *"I **had** the time of my life"* — Dirty Dancing`
    },
    {
        keywords: ['future simple', 'thì tương lai đơn', 'tương lai đơn', 'will'],
        answer: `**Thì Tương lai đơn (Future Simple)** dùng để diễn tả:
• Quyết định tức thời, lời hứa
• Dự đoán về tương lai

**Công thức:**
• (+) S + will + V → *I **will help** you.*
• (-) S + will + not (won't) + V → *He **won't forget**.*
• (?) Will + S + V? → ***Will** you **marry** me?*

**Dấu hiệu:** tomorrow, next week, I think, probably

🎵 *"I **will** always **love** you"* — Whitney Houston`
    },
    {
        keywords: ['future continuous', 'thì tương lai tiếp diễn', 'tương lai tiếp diễn'],
        answer: `**Thì Tương lai tiếp diễn (Future Continuous)** dùng để diễn tả:
• Hành động sẽ đang diễn ra tại một thời điểm trong tương lai

**Công thức:** S + will + be + V-ing

**Ví dụ:**
• "I **will be sleeping** at 10pm tonight" — Tôi sẽ đang ngủ lúc 10 giờ tối nay
• "This time tomorrow, I **will be flying** to Japan" — Giờ này ngày mai, tôi sẽ đang bay đến Nhật

**Dấu hiệu:** this time tomorrow, at 8pm tonight, at this time next week`
    },
    {
        keywords: ['tổng hợp các thì', 'bao nhiêu thì', 'tất cả các thì', '12 thì', 'các thì'],
        answer: `**12 Thì trong Tiếng Anh:**

📗 **HIỆN TẠI:**
1. Present Simple: S + V(s/es) — *I play*
2. Present Continuous: S + am/is/are + V-ing — *I am playing*
3. Present Perfect: S + have/has + V3 — *I have played*
4. Present Perfect Continuous: S + have/has + been + V-ing — *I have been playing*

📘 **QUÁ KHỨ:**
5. Past Simple: S + V2 — *I played*
6. Past Continuous: S + was/were + V-ing — *I was playing*
7. Past Perfect: S + had + V3 — *I had played*
8. Past Perfect Continuous: S + had + been + V-ing — *I had been playing*

📙 **TƯƠNG LAI:**
9. Future Simple: S + will + V — *I will play*
10. Future Continuous: S + will + be + V-ing — *I will be playing*
11. Future Perfect: S + will + have + V3 — *I will have played*
12. Future Perfect Continuous: S + will + have + been + V-ing — *I will have been playing*`
    },

    // ╔══════════════════════════════════════════╗
    // ║     2. NGỮ PHÁP NÂNG CAO               ║
    // ╚══════════════════════════════════════════╝

    {
        keywords: ['câu điều kiện', 'if clause', 'conditional', 'câu if', 'điều kiện loại'],
        answer: `**Câu điều kiện (Conditional Sentences):**

📗 **Loại 0 — Sự thật hiển nhiên:**
If + S + V, S + V
• "If you heat water, it boils" — Nếu đun nước, nó sôi

📘 **Loại 1 — Có thể xảy ra (tương lai):**
If + S + V, S + will + V
• "If it rains, I will stay home" — Nếu trời mưa, tôi sẽ ở nhà

📙 **Loại 2 — Không có thật ở hiện tại (giả định):**
If + S + V2, S + would + V
• "If I were rich, I would travel the world" — Nếu tôi giàu, tôi sẽ đi du lịch thế giới

📕 **Loại 3 — Không có thật ở quá khứ (hối tiếc):**
If + S + had + V3, S + would have + V3
• "If I had studied harder, I would have passed" — Nếu tôi học chăm hơn, tôi đã đỗ rồi

🎵 *"If I could turn back time"* — Cher (Loại 2)`
    },
    {
        keywords: ['câu bị động', 'passive voice', 'bị động', 'passive'],
        answer: `**Câu bị động (Passive Voice):**

**Công thức:** S + be + V3 (+ by + tác nhân)

**Chuyển đổi:**
• Chủ động: "She **writes** a letter" → Bị động: "A letter **is written** by her"
• Chủ động: "They **built** this house" → Bị động: "This house **was built** by them"

**Bị động theo từng thì:**
• Present Simple: is/am/are + V3
• Past Simple: was/were + V3
• Present Perfect: has/have been + V3
• Future: will be + V3

**Khi nào dùng bị động?**
• Không biết ai làm: "My phone **was stolen**" — Điện thoại tôi bị trộm
• Nhấn mạnh hành động: "English **is spoken** worldwide" — Tiếng Anh được nói trên toàn thế giới`
    },
    {
        keywords: ['modal verb', 'can', 'could', 'should', 'must', 'động từ khiếm khuyết', 'may', 'might'],
        answer: `**Động từ khiếm khuyết (Modal Verbs):**

📗 **Can** — có thể (khả năng):
• "I **can** swim" — Tôi biết bơi

📘 **Could** — có thể (quá khứ / lịch sự):
• "**Could** you help me?" — Bạn có thể giúp tôi được không?

📙 **Should** — nên:
• "You **should** study harder" — Bạn nên học chăm hơn

📕 **Must** — phải / chắc chắn:
• "You **must** wear a seatbelt" — Bạn phải đeo dây an toàn

📗 **May/Might** — có lẽ:
• "It **may** rain tomorrow" — Ngày mai có thể mưa

📘 **Would** — sẽ (giả định / lịch sự):
• "I **would** like a coffee" — Tôi muốn một ly cà phê

🎵 *"**Can** you feel the love tonight?"* — Elton John`
    },
    {
        keywords: ['so sánh', 'comparative', 'superlative', 'so sánh hơn', 'so sánh nhất'],
        answer: `**Cấu trúc so sánh trong Tiếng Anh:**

📗 **So sánh hơn (Comparative):**
• Tính từ ngắn: adj + **-er** + than → *taller than, faster than*
• Tính từ dài: **more** + adj + than → *more beautiful than, more interesting than*
• "She is **taller than** me" — Cô ấy cao hơn tôi

📘 **So sánh nhất (Superlative):**
• Tính từ ngắn: **the** + adj + **-est** → *the tallest, the fastest*
• Tính từ dài: **the most** + adj → *the most beautiful*
• "He is **the smartest** student" — Anh ấy là học sinh thông minh nhất

📙 **So sánh bằng:**
• S + be + **as** + adj + **as** → *as tall as, as smart as*
• "I am **as tall as** you" — Tôi cao bằng bạn

⚠️ **Bất quy tắc:** good → better → best | bad → worse → worst`
    },
    {
        keywords: ['mệnh đề quan hệ', 'relative clause', 'who', 'which', 'that', 'whose', 'where'],
        answer: `**Mệnh đề quan hệ (Relative Clauses):**

Dùng để bổ sung thông tin cho danh từ đứng trước.

**Đại từ quan hệ:**
• **who** — cho người: "The girl **who sings** is my sister" (Cô gái hát là chị tôi)  
• **which** — cho vật: "The song **which I love** is by Adele" (Bài hát tôi thích là của Adele)
• **that** — cho cả người và vật: "The boy **that plays guitar**..." 
• **whose** — sở hữu: "The singer **whose voice** is amazing" (Ca sĩ có giọng tuyệt vời)
• **where** — nơi chốn: "The place **where we met**" (Nơi chúng ta gặp nhau)
• **when** — thời gian: "The day **when I graduated**" (Ngày tôi tốt nghiệp)

🎵 *"You're the one **that** I want"* — Grease`
    },
    {
        keywords: ['reported speech', 'câu tường thuật', 'tường thuật', 'indirect speech'],
        answer: `**Câu tường thuật (Reported Speech):**

Khi thuật lại lời người khác → **lùi 1 thì:**

| Trực tiếp | Tường thuật |
|-----------|-------------|
| "I **am** happy" | She said she **was** happy |
| "I **will** go" | He said he **would** go |
| "I **can** swim" | She said she **could** swim |
| "I **went** there" | He said he **had gone** there |

**Ví dụ:**
• Trực tiếp: He said "**I love** you"
• Tường thuật: He said that he **loved** her

⚠️ **Đổi đại từ:** I → he/she, you → I/me, my → his/her`
    },

    // ╔══════════════════════════════════════════╗
    // ║     3. TIẾNG LÓNG & THÀNH NGỮ          ║
    // ╚══════════════════════════════════════════╝

    {
        keywords: ['gonna', 'going to'],
        answer: `**"Gonna"** /ˈɡʌnə/ — viết tắt của **"going to"** (sẽ, sắp).

• "I'm **gonna** be there" = "I am **going to** be there" (Tôi sẽ ở đó)
• "We're **gonna** make it" = "We are **going to** make it" (Chúng ta sẽ làm được)

⚠️ Chỉ dùng khi nói chuyện thân mật, không dùng văn viết trang trọng.

🎵 *"I'm **gonna** love you"* — Ed Sheeran`
    },
    {
        keywords: ['wanna', 'want to'],
        answer: `**"Wanna"** /ˈwɒnə/ — viết tắt của **"want to"** (muốn).

• "I **wanna** dance" = "I **want to** dance" (Tôi muốn nhảy)
• "Do you **wanna** go?" = "Do you **want to** go?" (Bạn muốn đi không?)

🎵 *"I **wanna** hold your hand"* — The Beatles`
    },
    {
        keywords: ['ain\'t', 'aint'],
        answer: `**"Ain't"** /eɪnt/ — thay thế cho **"am not", "is not", "are not", "has not", "have not"**.

• "I **ain't** happy" = "I **am not** happy" (Tôi không vui)
• "She **ain't** done" = "She **hasn't** done" (Cô ấy chưa xong)

⚠️ Rất phổ biến trong nhạc Pop, R&B, Hip-hop. Không dùng trong ngữ cảnh trang trọng.

🎵 *"**Ain't** no sunshine when she's gone"* — Bill Withers`
    },
    {
        keywords: ['gotta', 'got to', 'have to', 'phải'],
        answer: `**"Gotta"** /ˈɡɒtə/ — viết tắt của **"got to"** / **"have got to"** (phải).

• "I **gotta** go" = "I **have got to** go" (Tôi phải đi)
• "You **gotta** believe" = "You **have to** believe" (Bạn phải tin)

🎵 *"I **gotta** feeling"* — Black Eyed Peas`
    },
    {
        keywords: ['lemme', 'let me'],
        answer: `**"Lemme"** /ˈlɛmi/ — viết tắt của **"let me"** (để tôi, cho tôi).

• "**Lemme** think" = "**Let me** think" (Để tôi nghĩ)
• "**Lemme** see" = "**Let me** see" (Để tôi xem)

🎵 *"**Lemme** take a selfie"* — The Chainsmokers`
    },
    {
        keywords: ['dunno', 'don\'t know'],
        answer: `**"Dunno"** /dəˈnoʊ/ — viết tắt của **"don't know"** (không biết).

• "I **dunno** what to do" = "I **don't know** what to do" (Tôi không biết phải làm gì)

🎵 *"I **dunno** why"* — Nelly Furtado`
    },
    {
        keywords: ['vibe', 'vibes'],
        answer: `**"Vibe"** /vaɪb/ — nghĩa là **cảm giác, không khí, năng lượng**.

• "This place has good **vibes**" = Nơi này có không khí tốt
• "We're just **vibing**" = Chúng tôi đang chill, tận hưởng

**Cụm từ liên quan:**
• **Good vibes** = Năng lượng tích cực
• **Bad vibes** = Cảm giác tiêu cực
• **Vibe check** = Kiểm tra tâm trạng`
    },
    {
        keywords: ['lit'],
        answer: `**"Lit"** /lɪt/ — nghĩa gốc: "đã thắp sáng". Nghĩa lóng: **Rất tuyệt, rất sôi động!**

• "The party was **lit**!" = Bữa tiệc quá đỉnh!
• "This song is **lit**!" = Bài hát này hay quá!

Rất phổ biến trong Hip-hop và văn hóa giới trẻ.`
    },
    {
        keywords: ['slay', 'slaying'],
        answer: `**"Slay"** /sleɪ/ — nghĩa gốc: "giết". Nghĩa lóng: **Làm cực tốt, cực đẹp, cực ấn tượng!**

• "She **slayed** that performance!" = Cô ấy biểu diễn xuất sắc!
• "You **slay**, queen!" = Bạn quá đỉnh!

Rất phổ biến trên mạng xã hội và văn hóa Pop.`
    },
    {
        keywords: ['goat', 'greatest of all time'],
        answer: `**"GOAT"** — viết tắt của **Greatest Of All Time** = Vĩ đại nhất mọi thời đại.

• "Michael Jackson is the **GOAT**" = Michael Jackson là huyền thoại
• "This song is **GOAT**" = Bài hát này đỉnh nhất

Thường dùng để ca ngợi ai đó hoặc điều gì đó là tốt nhất trong lĩnh vực của họ.`
    },
    {
        keywords: ['cap', 'no cap', 'capping'],
        answer: `**"Cap"** = Nói dối, xạo. **"No cap"** = Không xạo, nói thật.

• "**No cap**, this song is amazing!" = Nói thật, bài hát này tuyệt vời!
• "He's **capping**" = Anh ta đang xạo
• "That's **cap**!" = Xạo!

Phổ biến trên TikTok và trong giới trẻ Mỹ.`
    },
    {
        keywords: ['flex', 'flexing'],
        answer: `**"Flex"** /flɛks/ — nghĩa lóng: **Khoe, thể hiện**.

• "He's always **flexing** his new car" = Anh ta lúc nào cũng khoe xe mới
• "Stop **flexing** on us" = Đừng khoe nữa
• "That's a **flex**" = Đó là điều đáng khoe

🎵 Phổ biến trong nhạc Hip-hop và Rap.`
    },
    {
        keywords: ['lowkey', 'highkey', 'low key'],
        answer: `**"Lowkey"** = Hơi, một chút, kín đáo.
**"Highkey"** = Rất, hoàn toàn, công khai.

• "I **lowkey** love this song" = Tôi hơi thích bài hát này (nhưng không muốn nói to)
• "I **highkey** love this song" = Tôi cực kỳ thích bài hát này (không ngại nói ra)

Rất phổ biến trên mạng xã hội.`
    },

    // ╔══════════════════════════════════════════╗
    // ║     4. THÀNH NGỮ PHỔ BIẾN               ║
    // ╚══════════════════════════════════════════╝

    {
        keywords: ['thành ngữ', 'idiom', 'idioms'],
        answer: `**Thành ngữ tiếng Anh phổ biến trong bài hát:**

🎵 **Break someone's heart** — Làm ai đau lòng
→ *"Don't go **breaking my heart**"* — Elton John

🎵 **On top of the world** — Cực kỳ hạnh phúc
→ *"I'm **on top of the world**"* — Imagine Dragons

🎵 **Count on someone** — Trông cậy vào ai
→ *"You can **count on me**"* — Bruno Mars

🎵 **Let it go** — Buông bỏ
→ *"**Let it go**, **let it go**"* — Frozen

🎵 **Hit the road** — Lên đường
→ *"**Hit the road** Jack"* — Ray Charles

🎵 **Turn back time** — Quay ngược thời gian
→ *"If I could **turn back time**"* — Cher`
    },
    {
        keywords: ['break a leg', 'chúc may mắn'],
        answer: `**"Break a leg"** — Nghĩa đen: Gãy chân. Nghĩa thật: **Chúc may mắn!**

Dùng để chúc ai đó trước khi họ biểu diễn hoặc làm điều quan trọng.

• "You have a concert tonight? **Break a leg!**" — Tối nay bạn có buổi diễn à? Chúc may mắn!

⚠️ Đây là mê tín: người ta tin nói "good luck" sẽ bị xui, nên nói ngược lại.`
    },
    {
        keywords: ['piece of cake', 'dễ ợt'],
        answer: `**"A piece of cake"** — Nghĩa đen: Một miếng bánh. Nghĩa thật: **Dễ ợt, dễ như ăn bánh!**

• "The test was **a piece of cake**" — Bài kiểm tra dễ ợt
• "Learning this song is **a piece of cake**" — Học bài hát này dễ lắm`
    },
    {
        keywords: ['raining cats and dogs', 'mưa to'],
        answer: `**"It's raining cats and dogs"** — Nghĩa đen: Trời mưa mèo và chó. Nghĩa thật: **Trời mưa rất to!**

• "Don't go out, it's **raining cats and dogs**!" — Đừng ra ngoài, trời mưa to lắm!

Là một trong những thành ngữ nổi tiếng nhất trong tiếng Anh.`
    },

    // ╔══════════════════════════════════════════╗
    // ║     5. LỜI BÀI HÁT PHỔ BIẾN           ║
    // ╚══════════════════════════════════════════╝

    {
        keywords: ['shape of you', 'ed sheeran'],
        answer: `🎵 **"Shape of You"** — Ed Sheeran

**Ý nghĩa:** "I'm in love with the shape of you" = "Anh yêu đường cong cơ thể em"

**Từ vựng:**
• **shape** /ʃeɪp/ — hình dáng
• **in love with** — đang yêu
• **grab** /ɡræb/ — nắm lấy
• **push and pull** — đẩy và kéo (ẩn dụ cho mối quan hệ)
• **discover** /dɪˈskʌvər/ — khám phá`
    },
    {
        keywords: ['someone like you', 'adele'],
        answer: `🎵 **"Someone Like You"** — Adele

**Ý nghĩa:** "Never mind, I'll find someone like you" = "Không sao, em sẽ tìm được ai đó như anh"

**Từ vựng:**
• **settle down** — ổn định cuộc sống
• **regret** /rɪˈɡret/ — hối tiếc
• **bittersweet** — vừa ngọt vừa đắng, ngọt ngào pha buồn
• **glory days** — những ngày huy hoàng

**Ngữ pháp:** Dùng nhiều thì quá khứ đơn (Past Simple) vì kể về kỷ niệm đã qua.`
    },
    {
        keywords: ['let it be', 'beatles'],
        answer: `🎵 **"Let It Be"** — The Beatles

**Ý nghĩa:** "Let it be" = "Hãy để nó tự nhiên, đừng lo lắng"

**Từ vựng:**
• **let it be** — để mặc nó, đừng can thiệp
• **whisper** /ˈwɪspər/ — thì thầm
• **words of wisdom** — lời khôn ngoan
• **parted** — chia ly

**Ngữ pháp:** "Let" + Object + V (bare infinitive) — cấu trúc câu mệnh lệnh nhẹ nhàng.`
    },
    {
        keywords: ['counting stars', 'onerepublic'],
        answer: `🎵 **"Counting Stars"** — OneRepublic

**Ý nghĩa:** Thay vì đếm tiền (counting dollars), hãy đếm sao (counting stars) — sống vì đam mê, không vì tiền bạc.

**Từ vựng:**
• **count** /kaʊnt/ — đếm
• **take that money, watch it burn** — lấy tiền đó, nhìn nó cháy (không quan tâm tiền bạc)
• **no more** — không còn nữa
• **swinging vine** — dây leo đung đưa (ẩn dụ cho cuộc sống phiêu lưu)`
    },
    {
        keywords: ['stay', 'kid laroi', 'justin bieber'],
        answer: `🎵 **"Stay"** — The Kid LAROI ft. Justin Bieber

**Ý nghĩa:** "I do the same thing I told you that I never would" = "Em lại làm điều em nói sẽ không bao giờ làm" — nói về sự hối hận khi mất người yêu.

**Từ vựng:**
• **stay** /steɪ/ — ở lại
• **run away** — chạy trốn
• **never would** — sẽ không bao giờ
• **I do the same thing** — em lại làm điều tương tự

**Ngữ pháp:** Dùng nhiều thì hiện tại đơn để diễn tả sự lặp lại trong tâm trạng.`
    },

    // ╔══════════════════════════════════════════╗
    // ║     6. PHÁT ÂM & MẸO HỌC               ║
    // ╚══════════════════════════════════════════╝

    {
        keywords: ['phát âm', 'pronunciation', 'đọc', 'nói'],
        answer: `**Mẹo phát âm tiếng Anh qua bài hát:**

1️⃣ **Shadowing:** Nghe ca sĩ hát → tạm dừng → bắt chước

2️⃣ **Âm khó:**
• **th** /θ/ — lưỡi giữa 2 răng: "**th**ink", "**th**ank"
• **r** /r/ — cuộn lưỡi: "**r**ight", "**r**un"
• **l** /l/ — lưỡi chạm vòm: "**l**ove", "**l**ight"

3️⃣ **Nối âm:** Ca sĩ thường nối âm:
• "turn it on" → "tur-ni-ton"
• "check it out" → "che-ki-taut"

4️⃣ **Trọng âm:**
• **MU**sic (nhấn âm 1)
• be**LIEVE** (nhấn âm 2)

💡 Dùng chế độ **Hát nhại** trên TuneTrek!`
    },
    {
        keywords: ['từ vựng', 'vocabulary', 'học từ', 'từ mới'],
        answer: `**5 Mẹo học từ vựng hiệu quả qua bài hát:**

1️⃣ **Nghe nhiều lần** — nghe 3 lần trước khi tra
2️⃣ **Đoán nghĩa từ ngữ cảnh** — dựa vào câu trước/sau
3️⃣ **Lưu vào Flashcard** — dùng tính năng lưu từ
4️⃣ **Ôn tập SRS** — hệ thống tự nhắc ôn lại
5️⃣ **Đặt câu riêng** — viết 1 câu với mỗi từ mới

**Từ hay gặp trong bài hát:**
• **heart** /hɑːrt/ — trái tim
• **dream** /driːm/ — giấc mơ
• **forever** /fərˈevər/ — mãi mãi
• **believe** /bɪˈliːv/ — tin tưởng
• **together** /təˈɡeðər/ — cùng nhau`
    },
    {
        keywords: ['ship sheep', 'âm i', 'âm khó'],
        answer: `**Phân biệt các cặp âm dễ nhầm:**

🔊 **/ɪ/ vs /iː/ — ship vs sheep:**
• **ship** /ʃɪp/ — con tàu (âm ngắn)
• **sheep** /ʃiːp/ — con cừu (âm dài)
• **sit** /sɪt/ vs **seat** /siːt/

🔊 **/e/ vs /æ/ — bed vs bad:**
• **bed** /bed/ — cái giường (miệng hẹp)
• **bad** /bæd/ — xấu (miệng rộng hơn)
• **pen** /pen/ vs **pan** /pæn/

🔊 **/l/ vs /r/:**
• **light** /laɪt/ — ánh sáng (lưỡi chạm vòm)
• **right** /raɪt/ — đúng (cuộn lưỡi ra sau)

💡 **Mẹo:** Hát theo bài hát nhiều lần sẽ giúp phân biệt tự nhiên!`
    },

    // ╔══════════════════════════════════════════╗
    // ║     7. CÂU HỎI THƯỜNG GẶP              ║
    // ╚══════════════════════════════════════════╝

    {
        keywords: ['xin chào', 'hello', 'hi', 'chào'],
        answer: `Xin chào bạn! 👋 Mình là **Melody Mentor** — Gia sư Tiếng Anh AI của bạn!

Bạn có thể hỏi mình về:
• 📗 **Ngữ pháp** — "Thì hiện tại hoàn thành là gì?"
• 📘 **Tiếng lóng** — "'Gonna' nghĩa là gì?"
• 🎵 **Lời bài hát** — "Giải thích bài Shape of You"
• 🗣️ **Phát âm** — "Cách phát âm chuẩn"
• 📙 **Thành ngữ** — "Break a leg nghĩa là gì?"

Hỏi đi, mình sẵn sàng giúp bạn! 🎵`
    },
    {
        keywords: ['cảm ơn', 'thank', 'thanks'],
        answer: `Không có chi! 😊 Rất vui được giúp bạn học Tiếng Anh!

Nếu bạn muốn hỏi thêm, cứ thoải mái nhé. Mình luôn ở đây! 🎵

💡 **Mẹo:** Hãy thử học Tiếng Anh qua các bài hát trên TuneTrek — vừa vui vừa hiệu quả!`
    },
    {
        keywords: ['tự giới thiệu', 'bạn là ai', 'who are you', 'giới thiệu'],
        answer: `Mình là **Melody Mentor** 🎵 — Gia sư Tiếng Anh AI trên nền tảng **TuneTrek**!

**Mình có thể giúp bạn:**
• Giải thích ngữ pháp tiếng Anh
• Dịch nghĩa từ vựng và tiếng lóng
• Giải nghĩa lời bài hát
• Hướng dẫn phát âm
• Chia sẻ mẹo học tiếng Anh

Mình được xây dựng bởi Google Gemini AI, kết hợp với kho kiến thức tiếng Anh chuyên sâu.

Hỏi mình bất cứ điều gì về Tiếng Anh nhé! 🎤`
    },
    {
        keywords: ['học tiếng anh', 'cách học', 'làm sao học', 'how to learn'],
        answer: `**5 Cách học Tiếng Anh hiệu quả qua âm nhạc:**

1️⃣ **Chọn bài hát yêu thích** — Học qua thứ bạn thích sẽ không chán
2️⃣ **Nghe nhiều lần** — Lần 1: nghe tổng thể. Lần 2: chú ý từ mới. Lần 3: hát theo
3️⃣ **Tra từ vựng** — Ghi lại từ mới vào Flashcard
4️⃣ **Hát theo (Shadowing)** — Bắt chước cách phát âm của ca sĩ
5️⃣ **Ôn tập đều đặn** — Dùng hệ thống SRS nhắc ôn

**Trên TuneTrek bạn có thể:**
• 🎵 Học từ vựng qua lời bài hát
• 🎮 Chơi game điền từ, nối nghĩa
• 🗣️ Luyện phát âm theo bài hát
• 📝 Lưu từ vựng vào Flashcard SRS`
    },
];

/**
 * Tìm câu trả lời phù hợp nhất từ knowledge base
 */
function findAnswer(userMessage) {
    const lowerMsg = userMessage.toLowerCase();

    let bestMatch = null;
    let bestScore = 0;

    for (const entry of knowledgeBase) {
        let score = 0;
        for (const keyword of entry.keywords) {
            if (lowerMsg.includes(keyword.toLowerCase())) {
                score += keyword.length;
            }
        }
        if (score > bestScore) {
            bestScore = score;
            bestMatch = entry;
        }
    }

    return bestMatch ? bestMatch.answer : null;
}

/**
 * Trả lời mặc định khi không tìm được câu hỏi phù hợp
 */
function getDefaultAnswer(userMessage) {
    return `Cảm ơn bạn đã hỏi! 😊

Mình chưa có sẵn câu trả lời cho câu hỏi này. Hãy thử hỏi về:

📗 **Ngữ pháp:** "Thì hiện tại đơn là gì?", "Câu điều kiện loại 2"
📘 **Tiếng lóng:** "'Gonna' nghĩa là gì?", "Cap là gì?"
🎵 **Bài hát:** "Shape of you nghĩa là gì?", "Giải thích bài Stay"
🗣️ **Phát âm:** "Mẹo phát âm tiếng Anh", "Phân biệt ship và sheep"
📙 **Thành ngữ:** "Break a leg nghĩa là gì?"
💡 **Mẹo học:** "Cách học tiếng Anh hiệu quả"

Hỏi lại nhé! 🎵`;
}

module.exports = { findAnswer, getDefaultAnswer, knowledgeBase };
