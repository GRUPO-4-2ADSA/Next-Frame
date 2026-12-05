var express = require("express");
var router = express.Router();

var logServicoController = require("../controllers/logServicoController");

router.post("/registrar", function (req, res) {
    logServicoController.registrar(req, res);
});

module.exports = router;
