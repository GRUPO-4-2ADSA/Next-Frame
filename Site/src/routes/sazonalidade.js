
var express = require("express");
var router = express.Router();

var sazonalidadeController = require("../controllers/sazonalidadeController");

router.get("/maior/:genero",function (req, res) {sazonalidadeController.buscarMaiorSazonalidade(req, res);});

module.exports = router;
