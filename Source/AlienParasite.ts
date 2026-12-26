const playerCountInput = prompt("Wie viele Spieleris nehmen teil? (6–20)");

if (playerCountInput !== null) {
    const playerCount = Number(playerCountInput);

    if (!Number.isInteger(playerCount) || playerCount < 6 || playerCount > 20) {
        alert("Bitte eine ganze Zahl zwischen 6 und 20 eingeben.");
    } else {
        const players: Player[] = Array.from(
            { length: playerCount },
            (_, index) => new Player(index + 1)
        );

        for (let index = 0; index < playerCount; index++) {
            const player = players[index]!;
            player.previous = players[(index - 1 + playerCount) % playerCount]!;
            player.next = players[(index + 1) % playerCount]!;
        }

        const lastPlayer = players[playerCount - 1]!;
        console.log("Letzter Spieler:", lastPlayer);
    }
}
