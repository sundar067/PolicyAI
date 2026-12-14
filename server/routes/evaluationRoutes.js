const router = require("express").Router();
const controller = require("../controllers/evaluationController");
router.post("/run", controller.run);
router.get("/audit", controller.audit);
module.exports = router;
