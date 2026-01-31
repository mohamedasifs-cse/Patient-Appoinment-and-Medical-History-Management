const dns = require('dns');
const net = require('net');
require('dotenv').config();

const uri = process.env.MONGO_URI;

console.log('🔍 Starting Network Diagnostic...');

if (!uri) {
    console.error('❌ MONGO_URI missing');
    process.exit(1);
}

// Extract hostname
const match = uri.match(/@([^/?]+)/);
if (!match) {
    console.error('❌ Could not parse hostname from URI');
    process.exit(1);
}

const srvHostname = match[1];
console.log(`🎯 Target Hostname (SRV): ${srvHostname}`);

// Resolve SRV
console.log('Querying DNS SRV records...');
dns.resolveSrv('_mongodb._tcp.' + srvHostname, (err, addresses) => {
    if (err) {
        if (err.code === 'ENOTFOUND') {
            console.error('❌ DNS Error: Hostname not found. Check your internet connection or hostname spelling.');
        } else {
            console.error(`❌ DNS Error resolving SRV: ${err.code} - ${err.message}`);
        }
        // Fallback: try resolving A record directly just in case it's not SRV (unlikely for Atlas)
        checkDirectConnection(srvHostname);
        return;
    }

    console.log(`✅ Found ${addresses.length} SRV records:`);
    addresses.forEach(addr => console.log(`   - ${addr.name}:${addr.port}`));

    if (addresses.length > 0) {
        const target = addresses[0];
        checkDirectConnection(target.name, target.port);
    }
});

function checkDirectConnection(host, port = 27017) {
    console.log(`\nTesting TCP connection to ${host}:${port}...`);
    const socket = new net.Socket();
    socket.setTimeout(5000); // 5s timeout

    socket.on('connect', () => {
        console.log(`✅ TCP Connection Successful! Port ${port} is reachable.`);
        socket.destroy();
    });

    socket.on('timeout', () => {
        console.error('❌ TCP Connection Timed Out. Firewall or ISP is likely blocking port ' + port);
        socket.destroy();
    });

    socket.on('error', (err) => {
        console.error(`❌ TCP Connection Error: ${err.message}`);
    });

    socket.connect(port, host);
}
