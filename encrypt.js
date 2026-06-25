const SECRET_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJkYXRhIjoiYTNkOWYyZWQxMDFhNDAwOTgyMjk4OTRkYWE3MzIyYzQ3MDE4NDViNDU0MDA3YjFiN2EiLCJkZWNvZGVkIjoi77-977-977-977-9XHUwMDEwXHUwMDFhQFx077-9Ke-_vU3vv71zXCLvv71wXHUwMDE4Re-_vVRcdTAwMDB7XHUwMDFieiIsImlhdCI6MTc3NTkwMjY5NywiZXhwIjoxNzc1OTA2Mjk3fQ.bw8jL1HWrje5b8sV353HXfmjEh-k_kfvBg2W3glfA0Y";
const crypto = require("node:crypto");
 
function bxor(a, b) {
  return a ^ b;
}
 
function xorWithKey(data, key) {
  let result = "";
  for (let i = 0; i < data.length; i++) {
    const db = data.charCodeAt(i);
    const kb = key.charCodeAt(i % key.length);
    result += String.fromCharCode(bxor(db, kb));
  }
  return result;
}
 
function toHex(str) {
  return Buffer.from(str, "utf8").toString("hex");
}
 
function fromHex(hex) {
  return Buffer.from(hex, "hex").toString("binary");
}
 
function encrypt(text) {
  const iv = crypto.randomBytes(16);
  const ivHex = iv.toString("hex");
  const ivBinary = iv.toString("binary");
  const mixedKey = SECRET_KEY + ivBinary;
  const encrypted = xorWithKey(text, mixedKey);
  return ivHex + "." + toHex(encrypted);
}
 
function decrypt(payload) {
  try {
    const parts = payload.split(".");
    if (parts.length !== 2) {
      throw new Error("Invalid payload format");
    }
    
    const [ivHex, encHex] = parts;
    const ivBinary = Buffer.from(ivHex, "hex").toString("binary");
    const mixedKey = SECRET_KEY + ivBinary;
    const encrypted = fromHex(encHex);
    
    return xorWithKey(encrypted, mixedKey);
  } catch (error) {
    console.error("Decrypt error:", error.message);
    throw error;
  }
}
  
module.exports = {
  encrypt,
  decrypt,
};