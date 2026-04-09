import Certificate from '../models/Certificate.js';
import xlsx from 'xlsx';

// @desc    Upload bulk certificate data from Excel
// @route   POST /api/certificates/upload
// @access  Private/Admin
export const uploadCertificates = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload an Excel file' });
    }

    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

    if (data.length === 0) {
      return res.status(400).json({ message: 'Excel file is empty' });
    }

    // Map Excel data to Certificate model format
    // Expected columns: CertificateID, StudentName, InternshipDomain, StartDate, EndDate
    const certificates = data.map(item => {
      // Excel dates might be serial numbers, convert if necessary, or assume 'YYYY-MM-DD' strings
      let startDate = item.StartDate;
      let endDate = item.EndDate;
      
      if (typeof startDate === 'number') {
        startDate = new Date(Math.round((startDate - 25569) * 86400 * 1000));
      }
      if (typeof endDate === 'number') {
        endDate = new Date(Math.round((endDate - 25569) * 86400 * 1000));
      }

      return {
        certificateId: String(item.CertificateID || item['Certificate ID']),
        studentName: String(item.StudentName || item['Student Name']),
        internshipDomain: String(item.InternshipDomain || item['Internship Domain'] || item['Domain']),
        startDate: new Date(startDate),
        endDate: new Date(endDate)
      };
    });

    // Validate required fields before inserting
    const invalidEntries = certificates.filter(c => !c.certificateId || !c.studentName || !c.internshipDomain || isNaN(c.startDate) || isNaN(c.endDate));
    if (invalidEntries.length > 0) {
      return res.status(400).json({ message: 'Data contains invalid entries. Please check the Excel format.' });
    }

    // Upsert certificates (update if exists, insert if new) based on certificateId
    const bulkOps = certificates.map(cert => ({
      updateOne: {
        filter: { certificateId: cert.certificateId },
        update: { $set: cert },
        upsert: true
      }
    }));

    await Certificate.bulkWrite(bulkOps);

    res.status(200).json({ message: `${certificates.length} certificates processed successfully.` });
  } catch (error) {
    console.error('Upload Error:', error);
    res.status(500).json({ message: 'Server error processing file', error: error.message });
  }
};

// @desc    Get certificate by ID
// @route   GET /api/certificates/:id
// @access  Public
export const getCertificateById = async (req, res) => {
  try {
    const certificate = await Certificate.findOne({ certificateId: req.params.id });

    if (certificate) {
      res.json(certificate);
    } else {
      res.status(404).json({ message: 'Certificate not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get all certificates
// @route   GET /api/certificates
// @access  Private/Admin
export const getCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find({}).sort({ createdAt: -1 });
    res.json(certificates);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Update (edit) a certificate
// @route   PUT /api/certificates/:id
// @access  Private/Admin
export const updateCertificate = async (req, res) => {
  try {
    const cert = await Certificate.findOne({ certificateId: req.params.id });
    if (!cert) {
      return res.status(404).json({ message: 'Certificate not found' });
    }
    const { studentName, internshipDomain, startDate, endDate, certificateId } = req.body;
    cert.studentName = studentName || cert.studentName;
    cert.internshipDomain = internshipDomain || cert.internshipDomain;
    cert.startDate = startDate || cert.startDate;
    cert.endDate = endDate || cert.endDate;
    if (certificateId && certificateId !== req.params.id) {
      cert.certificateId = certificateId;
    }
    const updated = await cert.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Delete a certificate
// @route   DELETE /api/certificates/:id
// @access  Private/Admin
export const deleteCertificate = async (req, res) => {
  try {
    const cert = await Certificate.findOne({ certificateId: req.params.id });
    if (!cert) {
      return res.status(404).json({ message: 'Certificate not found' });
    }
    await cert.deleteOne();
    res.json({ message: 'Certificate deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};
