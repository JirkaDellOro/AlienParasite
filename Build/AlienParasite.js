"use strict";
let nPlayers;
const players = [];
const chain = [];
let carrier;
let cycle = 1;
// expected number of infections after each cycle when parasite is smart and tries to avoid reinfections
const expextedInfections = [
    1.000, 2.000, 2.500, 3.250, 3.625, 4.063, 4.531, 4.891, 5.195, 5.535, 5.830, 6.103, 6.379, 6.619, 6.860, 7.088, 7.307, 7.515, 7.722, 7.915
];
do
    nPlayers = Math.floor(Number(prompt("Enter the number of players between 6 and 20", "10")));
while (isNaN(nPlayers) || nPlayers < 6 || nPlayers > 20);
let playerFirst = new Player(0, null, null);
let playerLast = createNextPlayer(playerFirst);
playerFirst.right = playerLast;
playerLast.left = playerFirst;
console.log(players);
let patientZero = players[Math.floor(Math.random() * nPlayers)];
initializeMemory(patientZero);
console.log("Patient Zero", patientZero);
carrier = patientZero;
chain.push(patientZero.id);
for (let cycle = 1; cycle < 10; cycle++) {
    carrier = carrier.passParasite();
    chain.push(carrier.id);
}
console.log(chain);
function createNextPlayer(_right) {
    players.push(_right);
    if (_right.id >= nPlayers - 1)
        return _right;
    const player = new Player(_right.id + 1, _right, null);
    _right.left = player;
    return createNextPlayer(player);
}
function initializeMemory(_patientZero) {
    for (const player of players) {
        let isPatientZero = player == _patientZero;
        player.infected = isPatientZero;
        player.source = isPatientZero;
        player.probInfection[player.id] = isPatientZero ? 1 : 0;
        // player.probSource[player.id] = isPatientZero ? 1 : 0;
        for (const otherPlayer of players) {
            if (player == otherPlayer)
                continue;
            const prob = isPatientZero ? 0 : 1 / (nPlayers - 1);
            player.probInfection[otherPlayer.id] = prob;
            // player.probSource[otherPlayer.id] = prob;
        }
    }
}
//# sourceMappingURL=AlienParasite.js.map