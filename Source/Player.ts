class Player {
    public right: Player;
    public left: Player;

    public id: number;
    public infected: boolean = false;
    public source: boolean = false;

    public probInfection: { [id: number]: Probability } = {};
    // public probSource: { [id: number]: Probability } = {};

    public constructor(_id: number, _right: Player | null, _left: Player | null) {
        this.id = _id;
        this.right = _right!;
        this.left = _left!;
    }

    public catchParasite(_patientZero: boolean = false): void {
        console.log(this.infected ? "Back to" : "New infection", this.id);
        this.infected = true;
        this.source = true;
        this.probInfection[this.id] = 1; // I know I'm infected

        if (_patientZero)
            return;

        if (this.probInfection[this.left.id] != 1 && this.probInfection[this.right.id] != 1) {
            // I don't know where it came from, so probably from right or left with p=0.5
            this.probInfection[this.left.id] = 0.5;
            this.probInfection[this.right.id] = 0.5;
        }
    }

    public passParasite(): Player {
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

    public update(_expectedInfections: number): void {
        const probInfection: number = 1 / (nPlayers - _expectedInfections);
        let player: Player = this;

        do {
            if (!player.infected) {
                player.setProbs(0, probInfection);
            }
            player = player.left;
        } while (player !== this);
    }

    public setProbs(_self: number, _others: number): void {
        for (const otherPlayer of players)
            this.probInfection[otherPlayer.id] = (this == otherPlayer) ? _self : _others;
    }
}
