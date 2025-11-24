import pinataSDK from '@pinata/sdk';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const { PINATA_API_KEY, PINATA_API_SECRET } = process.env;

if (!PINATA_API_KEY || !PINATA_API_SECRET) {
  throw new Error('Missing PINATA_API_KEY or PINATA_API_SECRET in .env');
}

// Create Pinata client
const pinata = new pinataSDK(PINATA_API_KEY, PINATA_API_SECRET);

/**
 * Upload a local file (req.file.path) to Pinata/IPFS.
 * Returns the CID (IpfsHash).
 */
export async function uploadToIPFS(filePath) {
  try {
    const readableStreamForFile = fs.createReadStream(filePath);

    const options = {
      pinataMetadata: {
        name: path.basename(filePath),
      },
      pinataOptions: {
        cidVersion: 1,
      },
    };

    const result = await pinata.pinFileToIPFS(readableStreamForFile, options);

    // result.IpfsHash is the CID
    return result.IpfsHash;
  } catch (error) {
    console.error('Pinata upload failed:', error);
    throw error;
  }
}

