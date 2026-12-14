const router = require("express").Router();
const controller = require("../controllers/chatController");
router.post("/ask", controller.askQuestion);
router.get("/history", controller.getHistory);
router.post("/feedback", controller.saveFeedback);
module.exports = router;
