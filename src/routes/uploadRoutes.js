import { Router } from "express";
import multer from "multer";
import cloudinary from "../config/cloudinary.js";
import path from "path";

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post("/", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded." });
    }

    const ext = path.extname(req.file.originalname).substring(1);
    const b64 = Buffer.from(req.file.buffer).toString("base64");

    // Create Data URI for Cloudinary
    const dataURI = `data:${req.file.mimetype};base64,${b64}`;

    const result = await cloudinary.uploader.upload(dataURI, {
      folder: "flowday",
      resource_type: "auto",
    });

    res.json({
      url: result.secure_url,
      public_id: result.public_id,
      original_filename: req.file.originalname,
      format: result.format || ext,
    });
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    res.status(500).json({ message: "Image upload failed." });
  }
});

export default router;
