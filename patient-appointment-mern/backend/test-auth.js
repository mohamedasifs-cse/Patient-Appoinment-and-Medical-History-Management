// Using global fetch (available in Node 18+)

// Using global fetch (available in Node 21+) or require http
// Since user has Node 24, fetch is global.

async function testAuth() {
    console.log('🧪 Testing Authentication API...');

    const registerUrl = 'http://localhost:3000/api/auth/register';
    const testUser = {
        name: 'Test User',
        email: `test${Date.now()}@example.com`, // Unique email
        password: 'password123',
        role: 'patient'
    };

    try {
        console.log(`Sending POST to ${registerUrl}...`);
        const response = await fetch(registerUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testUser)
        });

        const status = response.status;
        console.log(`Status: ${status}`);

        const data = await response.json();
        console.log('Response Body:', data);

        if (status === 201) {
            console.log('✅ Registration SUCCESS');
        } else {
            console.log('❌ Registration FAILED');
        }

    } catch (error) {
        console.error('❌ Network/Connection Error:', error.message);
    }
}

testAuth();
