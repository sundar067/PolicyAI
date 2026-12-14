const AuditLog = require("../models/AuditLog");
const { runEvaluation } = require("../services/evaluationService");

exports.run = async (req, res, next) => {
  try {
    const result = await runEvaluation(req.accessRole);
    await AuditLog.create({ action: "EVALUATION_RUN", role: req.accessRole, details: result.summary });
    res.json({ success: true, evaluation: result });
  } catch (err) { next(err); }
};

exports.audit = async (req, res, next) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100);
    res.json({ success: true, logs });
  } catch (err) { next(err); }
};
