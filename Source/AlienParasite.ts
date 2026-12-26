let nPlayers: number;

do
  nPlayers = Math.floor(Number(prompt("Enter the number of players between 6 and 20", "10")));
while (isNaN(nPlayers) || nPlayers < 6 || nPlayers > 20);

let playerFirst: Player = new Player(1, null, null);
let playerLast: Player = createNextPlayer(playerFirst);
playerFirst.right = playerLast;
playerLast.left = playerFirst;
console.log(playerFirst);


function createNextPlayer(_right: Player): Player {
  if (_right.id >= nPlayers)
    return _right;

  const player = new Player(_right.id + 1, _right, null);
  _right.left = player;
  return createNextPlayer(player);
}


function initializeMemory(_patientZero: Player): void {
  let player = playerFirst;

  do {
    player.infected = player === _patientZero;
    player.infectious = player === _patientZero;

    let otherPlayer = playerFirst;
    do {
      const isPatientZero = player === _patientZero;
      const isSelf = player === otherPlayer;

      player.infectionProbability.set(
        otherPlayer.id,
        isPatientZero ? Number(isSelf) : isSelf ? 0 : 1 / (nPlayers - 1)
      );

      player.sourceProbability.set(
        otherPlayer.id,
        isPatientZero ? Number(isSelf) : isSelf ? 0 : 1 / (nPlayers - 1)
      );

      otherPlayer = otherPlayer.left;
    } while (otherPlayer !== playerFirst);

    player = player.left;
  } while (player !== playerFirst);
}


function infect(_source: Player, _target: Player): void {
  if (!_source.infectious)
    throw new Error("The source player is not currently infectious.");

  _source.infectious = false;
  _target.infected = true;
  _target.infectious = true;

  // Only the source and the newly infectious player learn this information.
  _source.infectionProbability.set(_source.id, 1);
  _source.infectionProbability.set(_target.id, 1);
  _source.sourceProbability.set(_source.id, 0);
  _source.sourceProbability.set(_target.id, 1);

  _target.infectionProbability.set(_source.id, 1);
  _target.infectionProbability.set(_target.id, 1);
  _target.sourceProbability.set(_target.id, 0);
  _target.sourceProbability.set(_target.id, 1);
}
