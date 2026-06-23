const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4200;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// LifeOS Root Directory
const LIFEOS_ROOT = path.join(__dirname, 'LifeOS');
const MODULES = [
  'Finance',
  'Voice',
  'Voice/recordings',
  'Notes',
  'Documents',
  'Health',
  'Family',
  'Business'
];

// Helper: Auto-create required folders
function initDirectories() {
  if (!fs.existsSync(LIFEOS_ROOT)) {
    fs.mkdirSync(LIFEOS_ROOT, { recursive: true });
    console.log(`Created root: ${LIFEOS_ROOT}`);
  }
  
  MODULES.forEach(mod => {
    const modPath = path.join(LIFEOS_ROOT, mod);
    if (!fs.existsSync(modPath)) {
      fs.mkdirSync(modPath, { recursive: true });
      console.log(`Created module folder: ${modPath}`);
    }
  });
}

// Initialise folders on boot
initDirectories();

// Endpoint: Check Server Status
app.get('/api/status', (req, res) => {
  res.json({
    status: 'online',
    root: LIFEOS_ROOT,
    foldersCreated: MODULES
  });
});

// Endpoint: Sync Single Module Data to Disk (JSON)
app.post('/api/sync', (req, res) => {
  const { moduleName, data } = req.body;

  if (!moduleName || !data) {
    return res.status(400).json({ error: 'Missing moduleName or data in request body' });
  }

  // Normalize name to map correctly to folders
  let targetFolder = moduleName;
  if (moduleName.toLowerCase() === 'finance') targetFolder = 'Finance';
  else if (moduleName.toLowerCase() === 'voice') targetFolder = 'Voice';
  else if (moduleName.toLowerCase() === 'notes') targetFolder = 'Notes';
  else if (moduleName.toLowerCase() === 'documents') targetFolder = 'Documents';
  else if (moduleName.toLowerCase() === 'health') targetFolder = 'Health';
  else if (moduleName.toLowerCase() === 'family') targetFolder = 'Family';
  else if (moduleName.toLowerCase() === 'business') targetFolder = 'Business';

  const folderPath = path.join(LIFEOS_ROOT, targetFolder);
  const filePath = path.join(folderPath, `${targetFolder.toLowerCase()}_data.json`);

  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    console.log(`Synced module ${targetFolder} data to ${filePath}`);
    res.json({ success: true, message: `Module ${targetFolder} successfully synced to disk.` });
  } catch (err) {
    console.error(`Error writing sync file for ${targetFolder}:`, err);
    res.status(500).json({ error: `Failed to save ${targetFolder} data to disk`, details: err.message });
  }
});

// Endpoint: Save base64 Uploaded File (Document Vault / Encrypted)
app.post('/api/upload-vault', (req, res) => {
  const { filename, base64Data } = req.body;

  if (!filename || !base64Data) {
    return res.status(400).json({ error: 'Missing filename or base64Data' });
  }

  const filePath = path.join(LIFEOS_ROOT, 'Documents', filename);

  try {
    // Strip metadata prefix if present (e.g. data:application/pdf;base64,)
    const cleanBase64 = base64Data.replace(/^data:.*?;base64,/, '');
    const buffer = Buffer.from(cleanBase64, 'base64');
    fs.writeFileSync(filePath, buffer);
    console.log(`Saved vault file: ${filePath}`);
    res.json({ success: true, path: filePath });
  } catch (err) {
    console.error(`Error saving vault file ${filename}:`, err);
    res.status(500).json({ error: 'Failed to write file to vault folder', details: err.message });
  }
});

// Endpoint: Save base64 Audio Recording
app.post('/api/upload-audio', (req, res) => {
  const { filename, base64Data } = req.body;

  if (!filename || !base64Data) {
    return res.status(400).json({ error: 'Missing filename or base64Data' });
  }

  const filePath = path.join(LIFEOS_ROOT, 'Voice', 'recordings', filename);

  try {
    const cleanBase64 = base64Data.replace(/^data:.*?;base64,/, '');
    const buffer = Buffer.from(cleanBase64, 'base64');
    fs.writeFileSync(filePath, buffer);
    console.log(`Saved audio file: ${filePath}`);
    res.json({ success: true, path: filePath });
  } catch (err) {
    console.error(`Error saving audio recording ${filename}:`, err);
    res.status(500).json({ error: 'Failed to write audio file to recordings folder', details: err.message });
  }
});

// Endpoint: Fetch all data from files on disk
app.get('/api/load-data', (req, res) => {
  const responseData = {};
  
  const targetModules = ['Finance', 'Voice', 'Notes', 'Documents', 'Health', 'Family', 'Business'];
  
  targetModules.forEach(mod => {
    const filePath = path.join(LIFEOS_ROOT, mod, `${mod.toLowerCase()}_data.json`);
    if (fs.existsSync(filePath)) {
      try {
        const fileContent = fs.readFileSync(filePath, 'utf8');
        responseData[mod.toLowerCase()] = JSON.parse(fileContent);
      } catch (err) {
        console.error(`Error parsing JSON from ${filePath}:`, err);
        responseData[mod.toLowerCase()] = null;
      }
    } else {
      responseData[mod.toLowerCase()] = null;
    }
  });

  // Also read files inside Documents to send vault manifest list
  const docPath = path.join(LIFEOS_ROOT, 'Documents');
  try {
    const files = fs.readdirSync(docPath);
    responseData['vault_files'] = files.filter(f => f !== 'documents_data.json');
  } catch (err) {
    console.error('Error reading vault directory list:', err);
    responseData['vault_files'] = [];
  }

  // Also read files inside Voice/recordings to send recordings list
  const voiceRecPath = path.join(LIFEOS_ROOT, 'Voice', 'recordings');
  try {
    const voiceFiles = fs.readdirSync(voiceRecPath);
    responseData['voice_files'] = voiceFiles;
  } catch (err) {
    console.error('Error reading voice recordings list:', err);
    responseData['voice_files'] = [];
  }

  res.json({ success: true, data: responseData });
});

// Endpoint: Create Backup Zip Simulator
app.post('/api/backup', (req, res) => {
  // Rather than needing zip-cli, we can copy the files to a backup sub-folder with timestamp
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = path.join(__dirname, 'LifeOS_Backups', `Backup_${timestamp}`);
  
  try {
    if (!fs.existsSync(path.join(__dirname, 'LifeOS_Backups'))) {
      fs.mkdirSync(path.join(__dirname, 'LifeOS_Backups'));
    }
    
    // Simple recursive folder copier
    function copyFolderSync(from, to) {
      fs.mkdirSync(to, { recursive: true });
      fs.readdirSync(from).forEach(element => {
        const fromPath = path.join(from, element);
        const toPath = path.join(to, element);
        if (fs.lstatSync(fromPath).isDirectory()) {
          copyFolderSync(fromPath, toPath);
        } else {
          fs.copyFileSync(fromPath, toPath);
        }
      });
    }

    if (fs.existsSync(LIFEOS_ROOT)) {
      copyFolderSync(LIFEOS_ROOT, backupDir);
      console.log(`Created disk backup at: ${backupDir}`);
      res.json({ success: true, backupPath: backupDir });
    } else {
      res.status(400).json({ error: 'LifeOS root directory does not exist to backup.' });
    }
  } catch (err) {
    console.error('Backup error:', err);
    res.status(500).json({ error: 'Failed to create backup', details: err.message });
  }
});

// Serving the frontend web directory as static assets
app.use(express.static(__dirname));

app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(` LIFEOS AI SERVER STARTED SUCCESSFULLY            `);
  console.log(` Local URL: http://localhost:${PORT}             `);
  console.log(` Synchronization directory: ${LIFEOS_ROOT}        `);
  console.log(`==================================================`);
});
