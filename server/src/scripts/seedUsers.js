/**
 * 🌱 Seed Script — Tạo 30 tài khoản demo cho cộng đồng TuneTrek
 * 
 * Chạy: cd d:\11. DATN\server && node src/scripts/seedUsers.js
 * 
 * Mỗi tài khoản có:
 * - Tên Việt Nam thật
 * - Email giả (không dùng thật)
 * - XP, Stars, Level ngẫu nhiên
 * - Password mặc định: "tunetrek123" (đã mã hóa bcrypt)
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');

// Danh sách tên Việt Nam thật
const vietnameseNames = [
    'Minh Anh', 'Thanh Hà', 'Quốc Bảo', 'Thu Hương', 'Đức Minh',
    'Hải Yến', 'Tuấn Kiệt', 'Phương Linh', 'Hoàng Nam', 'Ngọc Trân',
    'Văn Hùng', 'Thảo Nguyên', 'Trung Hiếu', 'Bảo Ngọc', 'Đình Phúc',
    'Khánh Linh', 'Công Danh', 'Mai Hương', 'Tiến Dũng', 'Thùy Linh',
    'Quang Huy', 'Thanh Thảo', 'Nhật Minh', 'Hồng Nhung', 'Anh Tú',
    'Lan Anh', 'Việt Hoàng', 'Diệu Linh', 'Trọng Đại', 'Yến Nhi',
];

// Tạo username từ tên (viết liền, thêm số)
function makeUsername(name, index) {
    const base = name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // Bỏ dấu
        .replace(/đ/g, 'd').replace(/Đ/g, 'D')
        .replace(/\s+/g, '')
        .toLowerCase();
    return `${base}${Math.floor(Math.random() * 99) + 1}`;
}

// Random số trong khoảng
function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Tính level từ XP (mỗi 500 XP = 1 level)
function calcLevel(xp) {
    return Math.max(1, Math.floor(xp / 500) + 1);
}

async function seedUsers() {
    try {
        // Kết nối MongoDB
        const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/melodyeng';
        await mongoose.connect(MONGO_URI);
        console.log('✅ Kết nối MongoDB thành công');

        // Mã hóa password mặc định
        const hashedPassword = await bcrypt.hash('tunetrek123', 10);

        let created = 0;
        let skipped = 0;

        for (let i = 0; i < vietnameseNames.length; i++) {
            const name = vietnameseNames[i];
            const username = makeUsername(name, i);
            const email = `${username}@tunetrek.demo`;

            // Kiểm tra đã tồn tại chưa
            const exists = await User.findOne({ $or: [{ username }, { email }] });
            if (exists) {
                console.log(`⏭️  Bỏ qua: ${username} (đã tồn tại)`);
                skipped++;
                continue;
            }

            // Random stats
            const experience = rand(200, 25000);
            const starPoints = rand(100, 20000);
            const level = calcLevel(experience);

            await User.create({
                username,
                email,
                password: hashedPassword,
                roles: ['user'],
                starPoints,
                experience,
                level,
            });

            console.log(`✅ Tạo: ${username} | XP: ${experience} | Stars: ${starPoints} | Lv.${level}`);
            created++;
        }

        console.log('\n' + '='.repeat(50));
        console.log(`🎉 HOÀN TẤT!`);
        console.log(`   ✅ Đã tạo: ${created} tài khoản mới`);
        console.log(`   ⏭️  Bỏ qua: ${skipped} (đã tồn tại)`);
        console.log(`   📊 Tổng user trong DB: ${await User.countDocuments()}`);
        console.log('='.repeat(50));

        // Hiển thị Top 5 leaderboard
        const top5 = await User.find()
            .select('username experience starPoints level')
            .sort({ experience: -1 })
            .limit(5);

        console.log('\n🏆 TOP 5 BẢNG XẾP HẠNG:');
        top5.forEach((u, i) => {
            console.log(`   ${i + 1}. ${u.username} — XP: ${u.experience} | Stars: ${u.starPoints} | Lv.${u.level}`);
        });

    } catch (error) {
        console.error('❌ Lỗi:', error.message);
    } finally {
        await mongoose.disconnect();
        console.log('\n👋 Đã ngắt kết nối MongoDB');
        process.exit(0);
    }
}

seedUsers();
