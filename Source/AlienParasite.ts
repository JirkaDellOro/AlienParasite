let nPlayers: number;
const players: Player[] = [];

do
  nPlayers = Math.floor(Number(prompt("Enter the number of players between 6 and 20", "10")));
while (isNaN(nPlayers) || nPlayers < 6 || nPlayers > 20);

let playerFirst: Player = new Player(0, null, null);
let playerLast: Player = createNextPlayer(playerFirst);
playerFirst.right = playerLast;
playerLast.left = playerFirst;
console.log(players);

let patientZero: Player = players[Math.floor(Math.random() * nPlayers)]!;
initializeMemory(patientZero);
console.log("Patient Zero", patientZero)


function createNextPlayer(_right: Player): Player {
  players.push(_right);
  if (_right.id >= nPlayers - 1)
    return _right;

  const player = new Player(_right.id + 1, _right, null);
  _right.left = player;
  return createNextPlayer(player);
}


function initializeMemory(_patientZero: Player): void {
  for (const player of players) {
    let isPatientZero: boolean = player == _patientZero;
    player.infected = isPatientZero;
    player.source = isPatientZero;
    player.probInfection.set(player.id, isPatientZero ? 1 : 0);
    player.probSource.set(player.id, isPatientZero ? 1 : 0);

    for (const otherPlayer of players) {
      if (player == otherPlayer)
        continue;

      const prob: number = isPatientZero ? 0 : 1 / (nPlayers - 1);
      player.probInfection.set(otherPlayer.id, prob);
      player.probSource.set(otherPlayer.id, prob);
    }
  }
}


function infect(_source: Player, _target: Player): void {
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
