type Probability = number;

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
    player.probInfection[player.id] = isPatientZero ? 1 : 0;
    player.probSource[player.id] = isPatientZero ? 1 : 0;

    for (const otherPlayer of players) {
      if (player == otherPlayer)
        continue;

      const prob: Probability = isPatientZero ? 0 : 1 / (nPlayers - 1);
      player.probInfection[otherPlayer.id] = prob;
      player.probSource[otherPlayer.id] = prob;
    }
  }
}


function infect(_source: Player, _target: Player): void {
  if (_source === _target)
    throw new Error("A player cannot infect themself.");

  if (!_source.source)
    throw new Error("The source player is not currently infectious.");

  if (_target.source)
    throw new Error("The target player is already the active source.");

  _source.source = false;
  _target.infected = true;
  _target.source = true;

  for (const player of players) {
    if (player === _source) {
      for (const otherPlayer of players) {
        player.probInfection[otherPlayer.id] =
          otherPlayer === _source || otherPlayer === _target ? 1 : 0;
        player.probSource[otherPlayer.id] = otherPlayer === _target ? 1 : 0;
      }
      continue;
    }

    if (player === _target) {
      for (const otherPlayer of players) {
        player.probInfection[otherPlayer.id] =
          otherPlayer === _target ? 1 :
          otherPlayer === _target.left || otherPlayer === _target.right ? 0.5 : 0;
        player.probSource[otherPlayer.id] = otherPlayer === _target ? 1 : 0;
      }
      continue;
    }

    for (const otherPlayer of players) {
      player.probInfection[otherPlayer.id] =
        otherPlayer === player ? 0 : 2 / (nPlayers - 1);
      player.probSource[otherPlayer.id] =
        otherPlayer === player ? 0 : 1 / (nPlayers - 1);
    }
  }
}
