// test-pinata.mjs or test-pinata.js with "type": "module" in package.json
import 'dotenv/config';                 // <-- loads .env
import pinataSDK from '@pinata/sdk';
import fs from 'fs';

// Debug
console.log('Has PINATA_JWT?', !!process.env.PINATA_JWT);
console.log('Has API key?', !!process.env.PINATA_API_KEY);
console.log('Has API secret?', !!process.env.PINATA_API_SECRET);

// Using JWT
const pinata = new pinataSDK({
  pinataJWTKey: process.env.PINATA_JWT,
});

// // Or using key + secret
// const pinata = new pinataSDK(process.env.PINATA_API_KEY, process.env.PINATA_API_SECRET);

async function testUpload() {
  try {
    const readableStreamForFile = fs.createReadStream('./test.txt');
    const res = await pinata.pinFileToIPFS(readableStreamForFile, {
      pinataMetadata: { name: 'test-upload' },
    });

    console.log('Uploaded to Pinata:', res);
    console.log('CID:', res.IpfsHash);
    console.log('Gateway URL:', `https://gateway.pinata.cloud/ipfs/${res.IpfsHash}`);
  } catch (err) {
    console.error('Error uploading to Pinata:', err);
  }
}

testUpload();

