const router = require("express").Router();
const upload = require("../middleware/uploadMiddleware");
const controller = require("../controllers/documentController");
router.post("/upload", upload.single("file"), controller.uploadDocument);
router.get("/", controller.listDocuments);
router.get("/:id", controller.getDocument);
router.delete("/:id", controller.removeDocument);
module.exports = router;
