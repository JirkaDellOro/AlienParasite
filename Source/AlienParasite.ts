type Probability = number;

let nPlayers: number;
const players: Player[] = [];
const chain: number[] = [];
let carrier: Player;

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
console.log("Patient Zero", patientZero);

carrier = patientZero;
chain.push(patientZero.id);
for (let cycle: number = 1; cycle < 10; cycle++) {
  carrier = infect(carrier);
  chain.push(carrier.id);
}
console.log(chain);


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


function infect(_source: Player): Player {
  if (!_source.source)
    throw new Error("The source player is not currently infectious.");

  const target: Player = Math.random() < 0.5 ? _source.left : _source.right;

  _source.source = false;
  target.infected = true;
  target.source = true;

  return target;
}
