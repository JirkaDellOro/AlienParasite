class Player {
    [key: string]: any;
    public right: Player;
    public left: Player;

    public id: number;
    private infected: boolean = false;
    private passedTo: string = "";
    private passCount: number = 0;
    // private source: boolean = false;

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
        // this.source = true;
        this.probInfection[this.id] = 1; // I know I'm infected
        this.passCount = 0; // reset counter, infection may have just come back from my victim...

        if (_patientZero)
            return;

        if (this.probInfection[this.left.id] != 1 && this.probInfection[this.right.id] != 1) {
            // I don't know where it came from, so probably from right or left with p=0.5
            this.probInfection[this.left.id] = 0.5;
            this.probInfection[this.right.id] = 0.5;
        }
    }

    public passParasite(): Player {
        this.passedTo = ["left", "right"][Math.floor(Math.random() * 2)];
        this.passCount = 2;
        
        const target: Player = this[this.passedTo];

        // this.source = false;
        this.probInfection[target.id] = 1;
        target.catchParasite();

        return target;
    }

    public update(_expectedInfections: number): void {
        const probInfection: number = 1 / (nPlayers - _expectedInfections);
        let player: Player = this;

        do {
            if (player.infected) {
                player.passCount--;
                if (player.passCount == 0) // two cycles passed since player infected its neighbor 
                // -> next neighbor mus be infected too
                    player.probInfection[player[player.passedTo][player.passedTo].id] = 1;
            }
            else
                player.setProbs(0, probInfection);

            player = player.left;
        } while (player !== this);
    }

    public setProbs(_self: number, _others: number): void {
        for (const otherPlayer of players)
            this.probInfection[otherPlayer.id] = (this == otherPlayer) ? _self : _others;
    }
}
