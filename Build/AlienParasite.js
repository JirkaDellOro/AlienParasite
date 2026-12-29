"use strict";
let nPlayers;
const players = [];
let chain = [];
let carrier;
let ammoUsed = 0;
let testsUsed = 0;
// Expected number of infections after each cycle for a parasite that avoids reinfections.
const expectedInfectionsByCycle = [
    1.000, 2.000, 2.500, 3.250, 3.625, 4.063, 4.531, 4.891, 5.195, 5.535,
    5.830, 6.103, 6.379, 6.619, 6.860, 7.088, 7.307, 7.515, 7.722, 7.915
];
do
    nPlayers = Math.floor(Number(prompt("Enter the number of players between 6 and 20", "10")));
while (isNaN(nPlayers) || nPlayers < 6 || nPlayers > 20);
let playerFirst = new Player(0, null, null);
let playerLast = createNextPlayer(playerFirst);
playerFirst.right = playerLast;
playerLast.left = playerFirst;
// console.log(players);
carrier = players[Math.floor(Math.random() * nPlayers)];
console.log("Patient Zero", carrier);
// main game loop
for (let cycle = 1; cycle <= 10; cycle++) {
    console.group("Cycle", cycle);
    if (cycle == 1)
        initializeMemory(carrier);
    else {
        carrier = carrier.passParasite(cycle);
        carrier.update(cycle);
    }
    chain.push(carrier);
    log();
    // test
    const risks = calculateRisks();
    console.log("Risk scores", risks);
    const sensitivity = Math.min(1, cycle / 6);
    const proband = selectTestCandidate(risks);
    const result = proband.test(sensitivity);
    testsUsed++;
    let color = "color:" + (proband.infected ? (result ? "orange" : "yellow") : "lightgreen");
    console.log(`%cTested player: ${proband.id} sensitivity: ${sensitivity} result: ${result}`, color);
    proband.updateTest(result, sensitivity);
    log();
    if (result) {
        const riskScores = calculateRisks();
        const victim = (riskScores[proband.right.id] > riskScores[proband.left.id]) ?
            proband.right : proband.left;
        console.log(`%cEliminating: ${proband.id} >> ${victim.id}`, "color:red");
        eliminate(victim);
        eliminate(proband);
        ammoUsed++;
        if (chain.length == 0)
            break;
        carrier = chain[chain.length - 1];
    }
    console.groupEnd();
}
console.log(chain.length == 0 ? "PARASITE ELIMINATED !!" : "STATION LOST");
console.log("Tests used:", testsUsed);
console.log("Ammo used:", ammoUsed);
function eliminate(_player) {
    _player.remove();
    players.splice(players.indexOf(_player), 1);
    for (const player of players)
        delete player.probInfection[_player.id];
    chain = chain.filter(_element => _element != _player);
}
function calculateRisks() {
    const risks = {};
    for (const candidate of players) {
        let total = 0;
        for (const voter of players)
            total += voter.getVote(candidate);
        risks[candidate.id] = total / players.length;
    }
    return risks;
}
function selectTestCandidate(_riskScores) {
    const selectionScores = {};
    for (const candidate of players) {
        const spatialCoverage = calculateSpatialCoverage(candidate);
        const testStatusFactor = 1 + candidate.iTest;
        const spatialCoverageFactor = 1 + spatialCoverage;
        selectionScores[candidate.id] =
            _riskScores[candidate.id] / (testStatusFactor * spatialCoverageFactor);
    }
    console.log("Selection scores", selectionScores);
    const highestScore = Math.max(...Object.values(selectionScores));
    const candidates = players.filter(player => selectionScores[player.id] == highestScore);
    return candidates[Math.floor(Math.random() * candidates.length)];
}
function calculateSpatialCoverage(_candidate) {
    let coverage = 0;
    let neighbor = _candidate.left;
    let distance = 1;
    while (neighbor !== _candidate) {
        const shortestDistance = Math.min(distance, players.length - distance);
        coverage += Math.pow(0.5, shortestDistance) * neighbor.iTest;
        neighbor = neighbor.left;
        distance++;
    }
    return coverage;
}
function log() {
    const table = {};
    for (const player of players)
        table[player.id] = { ...player.probInfection };
    console.table(table);
}
function createNextPlayer(_right) {
    players.push(_right);
    if (_right.id >= nPlayers - 1)
        return _right;
    const player = new Player(_right.id + 1, _right, null);
    _right.left = player;
    return createNextPlayer(player);
}
function initializeMemory(_patientZero) {
    _patientZero.catchParasite(1, true);
    _patientZero.setProbs(1, 0);
    _patientZero.update(1);
}
//# sourceMappingURL=AlienParasite.js.map