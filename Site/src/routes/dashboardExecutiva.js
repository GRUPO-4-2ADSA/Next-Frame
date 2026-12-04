let express = require("express");
let router = express.Router();

let dashboardExecutivaController = require("../controllers/dashboardExecutivaController");

router.get("/kpi-risco", function (req, res) {
    dashboardExecutivaController.kpiRisco(req, res);
});

router.get("/kpi-roi-mediano", function (req, res) {
    dashboardExecutivaController.kpiRoiMediano(req, res);
});

router.get("/grafico-dispersao", function (req, res) {
    dashboardExecutivaController.graficoDispersao(req, res);
});

module.exports = router;
var express = require("express");
var router = express.Router();
var dashboardExecutivaController = require("../controllers/dashboardExecutivaController");

router.get("/roi-mediano-por-periodo", dashboardExecutivaController.roiMedianoPorPeriodo);

module.exports = router;
