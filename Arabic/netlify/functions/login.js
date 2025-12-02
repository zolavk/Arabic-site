const { Client } = require('pg');

exports.handler = async (event, context) => {
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: 'Method Not Allowed' };
    }

    const { username, password } = JSON.parse(event.body);

    const client = new Client({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();

        // البحث عن المستخدم
        const query = 'SELECT * FROM users WHERE username = $1 AND password = $2';
        const values = [username, password];
        const res = await client.query(query, values);
        
        await client.end();

        if (res.rows.length > 0) {
            return {
                statusCode: 200,
                body: JSON.stringify({ message: "تم تسجيل الدخول بنجاح!", user: res.rows[0] }),
            };
        } else {
            return {
                statusCode: 401,
                body: JSON.stringify({ message: "اسم المستخدم أو كلمة المرور خطأ" }),
            };
        }

    } catch (error) {
        return {
            statusCode: 500,
            body: JSON.stringify({ error: error.message }),
        };
    }
};