class Player {
    public right: Player;
    public left: Player;

    public id: number;
    public iTest: number = 0;
    #infected: boolean = false;
    private passedTo: "left" | "right" = "left";
    private lastPassedCycle: number = 0;

    public probInfection: ProbPlayerInfected = {};
    // public probSource: ProbPlayerInfected = {};

    public constructor(_id: number, _right: Player | null, _left: Player | null) {
        this.id = _id;
        this.right = _right!;
        this.left = _left!;
    }

    public get infected(): boolean {
        return this.#infected;
    }

    public remove(): void {
        this.right.left = this.left;
        this.left.right = this.right;
    }

    public catchParasite(_cycle: number, _patientZero: boolean = false): void {
        console.log(this.#infected ? "Reinfection" : "New infection", this.id);
        this.#infected = true;
        this.probInfection[this.id] = 1; // I know I'm infected

        if (_patientZero)
            return; // no need to think about the source of the infection

        if (this.probInfection[this.left.id] != 1 && this.probInfection[this.right.id] != 1) {
            // I don't know where it came from, so probably from right or left with p=0.5
            this.probInfection[this.left.id] = 0.5;
            this.probInfection[this.right.id] = 0.5;
        }
    }

    public passParasite(_cycle: number): Player {
        this.passedTo = Math.random() < 0.5 ? "left" : "right";
        this.lastPassedCycle = _cycle; // remember to see if it comes back in the next cycle

        const target: Player = this.passedTo == "left" ? this.left : this.right;

        this.probInfection[target.id] = 1;
        console.log("Passing parasite",  this.id, ">", target.id);
        target.catchParasite(_cycle);

        return target;
    }

    public test(_sensitivity: number): boolean {
        this.iTest++;
        return this.#infected && Math.random() < _sensitivity;
    }

    public getVote(_player: Player): Probability {
        const probability = this.probInfection[_player.id] ?? 0;

        // Infected players hide their own infection and all infections they know about.
        if (this.#infected && probability > 0.5) // later maybe probability > 0.5, to also protect guesses
            return 0; //lying!

        return probability;
    }

    public updateTest(_positive: boolean, _sensitivity: number): void {
        for (const player of players) {
            const probability = player.probInfection[this.id];

            if (_positive)
                player.probInfection[this.id] = 1;
            else if (probability < 1)
                player.probInfection[this.id] =
                    probability * (1 - _sensitivity) / (1 - probability * _sensitivity);
        }
    }

    public update(_cycle: number): void {
        const expectedInfections = expectedInfectionsByCycle[_cycle - 1];
        const previousExpectedInfections = expectedInfectionsByCycle[_cycle - 2] ?? 0;
        const probNewInfection: number =
            (expectedInfections - previousExpectedInfections) /
            (players.length - previousExpectedInfections);

        let player: Player = this;

        do {
            for (const otherPlayer of players) {
                if (otherPlayer == player) {
                    player.probInfection[otherPlayer.id] = player.#infected ? 1 : 0;
                    continue;
                }

                const previousProbability = player.probInfection[otherPlayer.id] ?? 0;
                player.probInfection[otherPlayer.id] =
                    previousProbability + (1 - previousProbability) * probNewInfection;
            }

            if (player.#infected && player.lastPassedCycle == _cycle - 1 && player != this) {
                // player passed infection in last cycle but it didn't get back to him -> next neighbor is infected too
                const nextNeighbor: Player =
                    (player.passedTo == "left") ? player.left.left : player.right.right;
                player.probInfection[nextNeighbor.id] = 1;
            }

            player = player.left;
        } while (player !== this);
    }

    public setProbs(_self: number, _others: number): void {
        for (const otherPlayer of players)
            this.probInfection[otherPlayer.id] = (this == otherPlayer) ? _self : _others;
    }
}
