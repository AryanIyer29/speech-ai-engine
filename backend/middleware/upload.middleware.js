import multer from "multer";

// ✅ FIXED: Use memoryStorage so file.buffer is available in controller
// diskStorage saves to disk and gives you file.path, NOT file.buffer
// interview.controller.js uses file.buffer → must use memoryStorage
const storage = multer.memoryStorage();

// File filter — only PDF allowed
const fileFilter = (req, file, cb) => {
  if (file.mimetype === "application/pdf") {
    cb(null, true);
  } else {
    cb(new Error("Only PDF files are allowed"), false);
  }
};

export const upload = multer({
  storage,       // ✅ memory, not disk
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024  // 5MB max resume size
  }
});