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
function createNextPlayer(_right) {
    players.push(_right);
    if (_right.id >= nPlayers - 1)
        return _right;
    const player = new Player(_right.id + 1, _right, null);
    _right.left = player;
    return createNextPlayer(player);
}
function initializeMemory(_patientZero) {
    let player = playerFirst;
    do {
        player.infected = player === _patientZero;
        player.source = player === _patientZero;
        let otherPlayer = playerFirst;
        do {
            const isPatientZero = player === _patientZero;
            const isSelf = player === otherPlayer;
            player.probInfection.set(otherPlayer.id, isPatientZero ? Number(isSelf) : isSelf ? 0 : 1 / (nPlayers - 1));
            player.probSource.set(otherPlayer.id, isPatientZero ? Number(isSelf) : isSelf ? 0 : 1 / (nPlayers - 1));
            otherPlayer = otherPlayer.left;
        } while (otherPlayer !== playerFirst);
        player = player.left;
    } while (player !== playerFirst);
}
function infect(_source, _target) {
    if (!_source.source)
        throw new Error("The source player is not currently infectious.");
    _source.source = false;
    _target.infected = true;
    _target.source = true;
    // Only the source and the newly infectious player learn this information.
    _source.probInfection.set(_source.id, 1);
    _source.probInfection.set(_target.id, 1);
    _source.probSource.set(_source.id, 0);
    _source.probSource.set(_target.id, 1);
    _target.probInfection.set(_source.id, 1);
    _target.probInfection.set(_target.id, 1);
    _target.probSource.set(_target.id, 0);
    _target.probSource.set(_target.id, 1);
}
//# sourceMappingURL=AlienParasite.js.map