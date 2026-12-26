"use strict";
let nPlayers;
const players = [];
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
        player.probSource[player.id] = isPatientZero ? 1 : 0;
        for (const otherPlayer of players) {
            if (player == otherPlayer)
                continue;
            const prob = isPatientZero ? 0 : 1 / (nPlayers - 1);
            player.probInfection[otherPlayer.id] = prob;
            player.probSource[otherPlayer.id] = prob;
        }
    }
}
function infect(_source, _target) {
    if (!_source.source)
        throw new Error("The source player is not currently infectious.");
    _source.source = false;
    _target.infected = true;
    _target.source = true;
    // Only the source and the newly infectious player learn this information.
    _source.probInfection[_source.id] = 1;
    _source.probInfection[_target.id] = 1;
    _source.probSource[_source.id] = 0;
    _source.probSource[_target.id] = 1;
    _target.probInfection[_source.id] = 1;
    _target.probInfection[_target.id] = 1;
    _target.probSource[_source.id] = 0;
    _target.probSource[_target.id] = 1;
}
//# sourceMappingURL=AlienParasite.js.map