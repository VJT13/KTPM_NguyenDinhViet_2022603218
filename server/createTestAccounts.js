require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');

const createTestAccounts = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB connected...');

        // Delete existing test accounts if they exist
        await User.deleteMany({
            email: { $in: ['vietnguyenn2004@gmail.com', 'vjt@gmail.com'] }
        });

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('1234', salt);

        // Create admin account
        const adminUser = await User.create({
            username: 'Admin User',
            email: 'vietnguyenn2004@gmail.com',
            password: hashedPassword,
            roles: ['admin', 'user'],
            starPoints: 0,
            experience: 0
        });

        console.log('✅ Admin account created:');
        console.log('   Email: vietnguyenn2004@gmail.com');
        console.log('   Password: 1234');
        console.log('   Roles:', adminUser.roles);

        // Create regular user account
        const regularUser = await User.create({
            username: 'VJT User',
            email: 'vjt@gmail.com',
            password: hashedPassword,
            roles: ['user'],
            starPoints: 0,
            experience: 0
        });

        console.log('✅ Regular user account created:');
        console.log('   Email: vjt@gmail.com');
        console.log('   Password: 1234');
        console.log('   Roles:', regularUser.roles);

        console.log('\n🎉 Test accounts created successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error creating test accounts:', error);
        process.exit(1);
    }
};

createTestAccounts();
