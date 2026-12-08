const express = require("express");
const teacherController = require("../controllers/teacherController");

const router = express.Router();
router.param("id", teacherController.validateId);
router.get("/", teacherController.list);
router.get("/:id", teacherController.read);
router.post("/", teacherController.validateInput, teacherController.create);
router.put("/:id", teacherController.validateInput, teacherController.update);
router.delete("/:id", teacherController.remove);

module.exports = router;
