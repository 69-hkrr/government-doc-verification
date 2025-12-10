import fs from "fs";
import axios from "axios";
import FormData from "form-data";
import dotenv from "dotenv";

dotenv.config();

const PINATA_JWT = process.env.PINATA_JWT;
const PINATA_GATEWAY_BASE =
  process.env.PINATA_GATEWAY_BASE ||
  "https://crimson-dear-ape-921.mypinata.cloud/ipfs";

export const pinToPinata = async (file) => {
  if (!PINATA_JWT) {
    throw new Error("PINATA_JWT is not set in .env");
  }

  const formData = new FormData();

  if (file.buffer) {
    formData.append("file", file.buffer, {
      filename: file.originalname || "upload",
      contentType: file.mimetype || "application/octet-stream",
    });
  } else if (file.path) {
    formData.append("file", fs.createReadStream(file.path));
  } else {
    throw new Error("File object has neither buffer nor path");
  }

  const metadata = {
    name: file.originalname || "gov-doc",
    keyvalues: {
      app: "gov-doc-verification",
    },
  };

  const options = { cidVersion: 1 };

  formData.append("pinataMetadata", JSON.stringify(metadata));
  formData.append("pinataOptions", JSON.stringify(options));

  const res = await axios.post(
    "https://api.pinata.cloud/pinning/pinFileToIPFS",
    formData,
    {
      maxBodyLength: Infinity,
      headers: {
        Authorization: `Bearer ${PINATA_JWT}`,
        ...formData.getHeaders(),
      },
    }
  );

  const raw = res.data;
  const cid = raw.IpfsHash;
  const gatewayUrl = `${PINATA_GATEWAY_BASE}/${cid}`;

  console.log("✅ File pinned to Pinata:", { cid, gatewayUrl, raw });

  return { cid, gatewayUrl, raw };
};

