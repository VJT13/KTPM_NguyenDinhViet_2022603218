async function runTests() {
    console.log("🧪 Bắt đầu chạy Quick Test cho Module Auth...");
    const baseURL = 'http://localhost:5000/api/auth';
    const testUser = {
        username: `testuser_${Date.now()}`,
        email: `test_${Date.now()}@test.com`,
        password: 'Password123!'
    };
    
    let passed = 0;
    let failed = 0;

    try {
        // Test 1: Đăng ký (Register)
        process.stdout.write("1. Kiểm tra tính năng Đăng ký (Register)... ");
        const regRes = await fetch(`${baseURL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testUser)
        });
        const regData = await regRes.json();
        if (regRes.status === 201 && regData.token) {
            console.log("✅ ĐẠT");
            passed++;
        } else {
            console.log("❌ KHÔNG ĐẠT", regData);
            failed++;
        }

        // Test 2: Đăng nhập (Login)
        process.stdout.write("2. Kiểm tra tính năng Đăng nhập (Login)... ");
        const loginRes = await fetch(`${baseURL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: testUser.email,
                password: testUser.password
            })
        });
        const loginData = await loginRes.json();
        if (loginRes.status === 200 && loginData.token) {
            console.log("✅ ĐẠT");
            passed++;
        } else {
            console.log("❌ KHÔNG ĐẠT", loginData);
            failed++;
        }
        
        // Test 3: Bắt lỗi Sai Mật Khẩu (Wrong Password)
        process.stdout.write("3. Kiểm tra bắt lỗi Nhập sai mật khẩu... ");
        const failRes = await fetch(`${baseURL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: testUser.email,
                password: 'WrongPassword'
            })
        });
        if (failRes.status === 400) {
            console.log("✅ ĐẠT (Bắt lỗi đúng)");
            passed++;
        } else {
            console.log("❌ KHÔNG ĐẠT");
            failed++;
        }

    } catch (error) {
        console.log("❌ LỖI HỆ THỐNG: ", error.message);
        failed++;
    }

    console.log("\n📊 KẾT QUẢ KIỂM TRA:");
    console.log(`✅ ${passed} tests đạt`);
    if (failed > 0) {
        console.log(`❌ ${failed} test không đạt`);
    } else {
        console.log("🎉 Tất cả các luồng Auth cơ bản đều hoạt động hoàn hảo!");
    }
}

runTests();
