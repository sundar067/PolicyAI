const AuditLog = require("../models/AuditLog");
const { compareDocuments } = require("../services/comparisonService");

exports.compare = async (req, res, next) => {
  try {
    const { documentA, documentB } = req.body;

    if (!documentA || !documentB) {
      return res.status(400).json({
        success: false,
        message: "Please select both documents.",
      });
    }

    if (documentA === documentB) {
      return res.status(400).json({
        success: false,
        message: "Please select two different documents.",
      });
    }

    const result = await compareDocuments(documentA, documentB, req.accessRole);

    // Store successful comparison in audit log
    await AuditLog.create({
      action: "DOCUMENTS_COMPARED",
      documentIds: [documentA, documentB],
      role: req.accessRole,
      details: {
        documentA: result.documentA,
        documentB: result.documentB,
        status: result.status,
      },
    });

    return res.status(200).json({
      success: true,
      comparison: result,
    });
  } catch (error) {
    console.error("Policy Comparison Error:", error);

    return res.status(error.status || 500).json({
      success: false,
      message: error.message || "Failed to compare documents.",
    });
  }
};
