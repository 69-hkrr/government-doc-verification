// pinataClient.js
import fs from "fs";
import axios from "axios";
import FormData from "form-data";

/**
 * Upload a file (local path) to Pinata via pinFileToIPFS.
 * Returns: { cid, gatewayUrl, raw }
 */
export async function uploadFileToPinata(filePath, fileName = "document") {
  // 🔥 Read env vars *inside* the function (after dotenv.config has run)
  const PINATA_JWT = process.env.PINATA_JWT;
  const PINATA_GATEWAY_URL =
    process.env.PINATA_GATEWAY_URL || "crimson-dear-ape-921.mypinata.cloud";

  if (!PINATA_JWT) {
    throw new Error("PINATA_JWT missing. Set it in .env");
  }

  if (!PINATA_GATEWAY_URL) {
    throw new Error("PINATA_GATEWAY_URL missing. Set it in .env");
  }

  const url = "https://api.pinata.cloud/pinning/pinFileToIPFS";

  const data = new FormData();
  data.append("file", fs.createReadStream(filePath));

  // Optional metadata
  data.append(
    "pinataMetadata",
    JSON.stringify({
      name: fileName,
      keyvalues: { app: "gov-doc-verification" },
    })
  );

  // Optional options
  data.append(
    "pinataOptions",
    JSON.stringify({
      cidVersion: 1,
    })
  );

  const res = await axios.post(url, data, {
    maxBodyLength: Infinity,
    headers: {
      Authorization: `Bearer ${PINATA_JWT}`,
      ...data.getHeaders(),
    },
  });

  const { IpfsHash } = res.data;

  return {
    cid: IpfsHash,
    gatewayUrl: `https://${PINATA_GATEWAY_URL}/ipfs/${IpfsHash}`,
    raw: res.data,
  };
}

