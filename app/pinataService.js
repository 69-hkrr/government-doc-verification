// pinataService.js
const pinataSDK = require('@pinata/sdk');
const fs = require('fs');

const pinata = new pinataSDK({
  pinataJWTKey: process.env.PINATA_JWT,
  // Or use key + secret instead:
  // pinataApiKey: process.env.PINATA_API_KEY,
  // pinataSecretApiKey: process.env.PINATA_API_SECRET,
});

// Upload a file from disk (multer path) to Pinata
async function uploadFileToPinata(filePath, fileName = 'gov-doc') {
  const readableStreamForFile = fs.createReadStream(filePath);

  const res = await pinata.pinFileToIPFS(readableStreamForFile, {
    pinataMetadata: {
      name: fileName,
    },
    pinataOptions: {
      cidVersion: 1,
    },
  });

  // res.IpfsHash is your CID
  return res.IpfsHash;
}

// (Optional) Upload JSON metadata to Pinata
async function uploadJSONToPinata(json) {
  const res = await pinata.pinJSONToIPFS(json, {
    pinataOptions: {
      cidVersion: 1,
    },
  });

  return res.IpfsHash;
}

module.exports = {
  uploadFileToPinata,
  uploadJSONToPinata,
};

