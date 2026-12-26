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



