'use strict';

const { Gateway, Wallets } = require('fabric-network');
const path = require('path');
const fs = require('fs');

async function main() {
  try {
    // ✅ 1. Load connection profile
    const ccpPath = path.resolve(__dirname, 'config', 'org1Connection.json');
    if (!fs.existsSync(ccpPath)) {
      console.error(`❌ Connection profile not found at: ${ccpPath}`);
      process.exit(1);
    }
    const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

    // ✅ 2. Set up wallet
    const walletPath = path.resolve(__dirname, 'wallet');
    const wallet = await Wallets.newFileSystemWallet(walletPath);

    // ✅ 3. Check admin identity
    const identity = await wallet.get('org1admin');
    if (!identity) {
      console.error('❌ Identity "org1admin" not found in wallet. Run importOrg1Admin.js first.');
      process.exit(1);
    }

    // ✅ 4. Connect gateway
    const gateway = new Gateway();
    await gateway.connect(ccp, {
      wallet,
      identity: 'org1admin',
      discovery: { enabled: true, asLocalhost: true }, // using local Fabric
    });

    // ✅ 5. Get network & contract
    const network = await gateway.getNetwork('govchannel');
    const contract = network.getContract('government');

    // ✅ 6. Get docID (from CLI argument or default)
    const docID = process.argv[2] || 'DOC2';
    console.log(`🔍 Reading document with ID: ${docID} ...\n`);

    // ✅ 7. Evaluate transaction
    const resultBytes = await contract.evaluateTransaction('readDocument', docID);
    const resultJson = resultBytes.toString();
    const result = JSON.parse(resultJson);

    console.log('✅ Document found:\n');
    console.log(JSON.stringify(result, null, 2));

    // ✅ 8. Disconnect
    await gateway.disconnect();
  } catch (error) {
    console.error('\n❌ Error reading document:', error);
    process.exit(1);
  }
}

main();

