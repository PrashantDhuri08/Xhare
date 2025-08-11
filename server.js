const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const { nanoid } = require("nanoid");


const app = express();
const PORT = 3000;


const FILE_LIFETIME = 1 * 60 * 1000; // 1 minute in milliseconds;


const CLEANUP_INTERVAL = 30 * 1000; // 30 seconds in milliseconds

const fileMap = {};

// --- Multer Configuration ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "./uploads/";
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir);
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  },
});

const upload = multer({ storage: storage });

app.use(express.static("public"));

// --- API Endpoints ---

// 1. UPLOAD Endpoint
app.post("/upload", upload.single("file"), async (req, res) => {
  // Use async if using latest nanoid
  if (!req.file) {
    return res.status(400).send("No file uploaded.");
  }

  // If using nanoid v4+, you would have 'await import('nanoid')' here.
  const code = nanoid(8);

  // --- CHANGE 1: Store the timestamp along with file info ---
  fileMap[code] = {
    path: req.file.path,
    originalName: req.file.originalname,
    timestamp: Date.now(), // Record the time of upload
  };

  console.log(`File uploaded: ${req.file.originalname} -> Code: ${code}`);
  res.json({ code: code });
});

// 2. DOWNLOAD Endpoint (No changes needed here)
app.get("/download/:code", (req, res) => {
  const code = req.params.code;
  const fileInfo = fileMap[code];

  if (fileInfo) {
    console.log(
      `Download request for code: ${code} -> File: ${fileInfo.originalName}`
    );
    res.download(fileInfo.path, fileInfo.originalName, (err) => {
      if (err) {
        console.error("Error sending file:", err);
        res.status(500).send("Could not download the file.");
      }
    });
  } else {
    res
      .status(404)
      .send("File not found. The code may be incorrect or expired.");
  }
});

function cleanupOldFiles() {
  console.log("Running cleanup job...");
  const currentTime = Date.now();

  Object.keys(fileMap).forEach((code) => {
    const fileInfo = fileMap[code];

    if (currentTime - fileInfo.timestamp > FILE_LIFETIME) {
      console.log(
        `Deleting expired file: ${fileInfo.originalName} (Code: ${code})`
      );

      // Delete the physical file from the 'uploads' folder
      fs.unlink(fileInfo.path, (err) => {
        if (err) {
          console.error(
            `Failed to delete file from disk: ${fileInfo.path}`,
            err
          );
        }
      });

      // Remove the file's record from our map
      delete fileMap[code];
    }
  });
}

// Start the server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  // --- CHANGE 3: Schedule the cleanup job to run periodically ---
  setInterval(cleanupOldFiles, CLEANUP_INTERVAL);
  console.log(
    `🧹 File cleanup job scheduled to run every ${
      CLEANUP_INTERVAL / 60000
    } minutes.`
  );
});
