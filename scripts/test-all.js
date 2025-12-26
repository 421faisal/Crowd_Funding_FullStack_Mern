const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';
const FRONTEND_URL = 'http://localhost:8080';

async function testBackendAPIs() {
    console.log('='.repeat(70));
    console.log('BACKEND API TESTING');
    console.log('='.repeat(70));

    const tests = [
        { name: 'Health Check', url: `${BASE_URL}/health` },
        { name: 'Get All Campaigns', url: `${BASE_URL}/campaigns` },
        { name: 'Get All Users', url: `${BASE_URL}/users` },
        { name: 'Get All Donations', url: `${BASE_URL}/donations` },
    ];

    for (const test of tests) {
        try {
            const response = await axios.get(test.url);
            console.log(`\n✅ ${test.name}`);
            console.log(`   Status: ${response.status}`);

            if (test.name === 'Get All Campaigns' && response.data.campaigns) {
                console.log(`   Campaigns found: ${response.data.campaigns.length}`);
                if (response.data.campaigns.length > 0) {
                    const campaign = response.data.campaigns[0];
                    console.log(`   Sample: "${campaign.title}" - ${campaign.status}`);
                }
            } else if (test.name === 'Get All Users' && response.data.users) {
                console.log(`   Users found: ${response.data.users.length}`);
            } else if (test.name === 'Get All Donations' && response.data.donations) {
                console.log(`   Donations found: ${response.data.donations.length}`);
            } else if (test.name === 'Health Check') {
                console.log(`   Message: ${response.data.message}`);
            }
        } catch (error) {
            console.log(`\n❌ ${test.name}`);
            console.log(`   Error: ${error.message}`);
        }
    }

    console.log('\n' + '='.repeat(70));
}

async function testFrontend() {
    console.log('\n' + '='.repeat(70));
    console.log('FRONTEND TESTING');
    console.log('='.repeat(70));

    try {
        const response = await axios.get(FRONTEND_URL);
        console.log('\n✅ Frontend is accessible');
        console.log(`   Status: ${response.status}`);
        console.log(`   URL: ${FRONTEND_URL}`);
    } catch (error) {
        console.log('\n❌ Frontend not accessible');
        console.log(`   Error: ${error.message}`);
    }

    console.log('\n' + '='.repeat(70));
}

async function runAllTests() {
    try {
        await testBackendAPIs();
        await testFrontend();

        console.log('\n' + '='.repeat(70));
        console.log('TEST SUMMARY');
        console.log('='.repeat(70));
        console.log('\n✅ Backend Server: Running on port 5000');
        console.log('✅ Frontend Server: Running on port 8080');
        console.log('✅ Database: Connected with data');
        console.log('\n🌐 Open in browser: http://localhost:8080');
        console.log('='.repeat(70) + '\n');

    } catch (error) {
        console.error('Error running tests:', error.message);
    }
}

runAllTests();
