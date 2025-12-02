const { Client } = require('pg');

exports.handler = async (event, context) => {
    // التأكد من أن الطلب هو POST
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: 'Method Not Allowed' };
    }

    const { username, password } = JSON.parse(event.body);

    // إعداد الاتصال بقاعدة البيانات (يأخذ الرابط من إعدادات Netlify)
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false } // ضروري لـ Neon
    });

    try {
        await client.connect();
        
        // أمر إدخال البيانات في الجدول
        const query = 'INSERT INTO users (username, password) VALUES ($1, $2) RETURNING *';
        const values = [username, password];
        
        const res = await client.query(query, values);
        
        await client.end();

        return {
            statusCode: 200,
            body: JSON.stringify({ message: "تم إنشاء الحساب بنجاح!", user: res.rows[0] }),
        };

    } catch (error) {
        return {
            statusCode: 500,
            body: JSON.stringify({ error: "حدث خطأ، ربما الاسم مستخدم سابقاً", details: error.message }),
        };
    }
};