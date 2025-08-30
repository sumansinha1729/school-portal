import fs from "fs";
import fsp from "fs/promises";
import path from "path";
import formidable from "formidable";
import { getPool } from "../../lib/db";

export const config = {
  api: { bodyParser: false },
};

function parseForm(req) {
  const form = formidable({
    multiples: false,
    keepExtensions: true,
    maxFileSize: 5 * 1024 * 1024, // 5MB
  });
  return new Promise((resolve, reject) => {
    form.parse(req, (err, fields, files) => {
      if (err) return reject(err);
      resolve({ fields, files });
    });
  });
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    try {
      const pool = getPool();
      const [rows] = await pool.query(
        "SELECT id,name,address,city,state,contact,image,email_id FROM schools ORDER BY id DESC"
      );
      return res.status(200).json({ ok: true, data: rows });
    } catch (e) {
      console.error(e);
      return res.status(500).json({ ok: false, message: "Failed to fetch" });
    }
  }

  if (req.method === "POST") {
    try {
      const { fields, files } = await parseForm(req);

      const required = [
        "name",
        "address",
        "city",
        "state",
        "contact",
        "email_id",
      ];
      for (const key of required) {
        if (!fields[key] || String(fields[key]).trim() === "") {
          return res
            .status(400)
            .json({ ok: false, message: `Missing field: ${key}` });
        }
      }

      const email = String(fields.email_id).trim();
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailOk)
        return res.status(400).json({ ok: false, message: "Invalid email" });

      const contactNum = Number(fields.contact);
      if (!Number.isFinite(contactNum)) {
        return res
          .status(400)
          .json({ ok: false, message: "Contact must be a number" });
      }

      // Handle file (could be array depending on config)
      let file = files.image;
      if (Array.isArray(file)) file = file[0];
      if (!file)
        return res
          .status(400)
          .json({ ok: false, message: "Image is required" });

      const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);
      if (!allowed.has(file.mimetype)) {
        return res
          .status(400)
          .json({ ok: false, message: "Only JPG/PNG/WEBP allowed" });
      }

      const imagesDir = path.join(process.cwd(), "public", "schoolImages");
      if (!fs.existsSync(imagesDir)) {
        await fsp.mkdir(imagesDir, { recursive: true });
      }

      const uniqueName =
        `${Date.now()}_${Math.random().toString(36).slice(2)}` +
        path.extname(file.originalFilename);
      const destPath = path.join(imagesDir, uniqueName);

      await fsp.copyFile(file.filepath, destPath);

      const relativePath = `/schoolImages/${uniqueName}`;

      const pool = getPool();
      await pool.execute(
        `INSERT INTO schools (name,address,city,state,contact,image,email_id)
         VALUES (:name,:address,:city,:state,:contact,:image,:email_id)`,
        {
          name: String(fields.name).trim(),
          address: String(fields.address).trim(),
          city: String(fields.city).trim(),
          state: String(fields.state).trim(),
          contact: contactNum,
          image: relativePath,
          email_id: email,
        }
      );

      return res.status(201).json({ ok: true, message: "School added" });
    } catch (e) {
      console.error(e);
      return res.status(500).json({ ok: false, message: "Upload failed" });
    }
  }

  return res.status(405).json({ ok: false, message: "Method not allowed" });
}
