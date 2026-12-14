const router = require("express").Router();
const controller = require("../controllers/comparisonController");
router.post("/", controller.compare);
module.exports = router;
