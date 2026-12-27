class Player {
    public right: Player;
    public left: Player;

    public id: number;
    public infected: boolean = false;
    public source: boolean = false;

    public probInfection: { [id: number]: Probability } = {};
    // public probSource: { [id: number]: Probability } = {};

    constructor(_id: number, _right: Player | null, _left: Player | null) {
        this.id = _id;
        this.right = _right!;
        this.left = _left!;
    }

    catchParasite(): void {
        if (!this.infected)
            console.log("New infection", this.id);
        this.infected = true;
        this.source = true;
        this.probInfection[this.id] = 1;
    }

    passParasite(): Player {
        if (!this.source)
            throw new Error("This player is not a source and thus cannot infect!");

        const target: Player = Math.random() < 0.5 ? this.left : this.right;

        this.source = false;
        this.probInfection[target.id] = 1;
        // this.probSource[target.id] = 1;
        // this.probSource[this.id] = 0;
        target.catchParasite();

        return target;
    }

    update(_expectedInfections: number): void {
        const probInfection: number = 1 / (nPlayers - _expectedInfections);
        const output: number[] = [];
        let player: Player = this;

        do {
            if (!player.infected) {
                output.push(player.id);
                for (const otherPlayer of players) {
                    if (player == otherPlayer)
                        continue;

                    player.probInfection[otherPlayer.id] = probInfection;
                }
            }
            player = player.left;
        } while (player !== this);

        console.log(output);
    }
}
