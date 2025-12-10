import crypto from "crypto";

export const generateDocId = () => {
  const random = crypto.randomBytes(5).toString("hex").toUpperCase();
  return `DOC-${random}`;
};

