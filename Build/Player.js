"use strict";
class Player {
    right;
    left;
    id;
    iTest = 0;
    #infected = false;
    passedTo = "left";
    lastPassedCycle = 0;
    probInfection = {};
    // public probSource: ProbPlayerInfected = {};
    constructor(_id, _right, _left) {
        this.id = _id;
        this.right = _right;
        this.left = _left;
    }
    get infected() {
        return this.#infected;
    }
    remove() {
        this.right.left = this.left;
        this.left.right = this.right;
    }
    catchParasite(_cycle, _patientZero = false) {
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
    passParasite(_cycle) {
        this.passedTo = Math.random() < 0.5 ? "left" : "right";
        this.lastPassedCycle = _cycle; // remember to see if it comes back in the next cycle
        const target = this.passedTo == "left" ? this.left : this.right;
        this.probInfection[target.id] = 1;
        console.log("Passing parasite", this.id, ">", target.id);
        target.catchParasite(_cycle);
        return target;
    }
    test(_sensitivity) {
        this.iTest++;
        return this.#infected && Math.random() < _sensitivity;
    }
    getVote(_player) {
        const probability = this.probInfection[_player.id] ?? 0;
        // Infected players hide their own infection and all infections they know about.
        if (this.#infected && probability > 0.5) // later maybe probability > 0.5, to also protect guesses
            return 0; //lying!
        return probability;
    }
    updateTest(_positive, _sensitivity) {
        for (const player of players) {
            const probability = player.probInfection[this.id];
            if (_positive)
                player.probInfection[this.id] = 1;
            else if (probability < 1)
                player.probInfection[this.id] =
                    probability * (1 - _sensitivity) / (1 - probability * _sensitivity);
        }
    }
    update(_cycle) {
        const expectedInfections = expectedInfectionsByCycle[_cycle - 1];
        const previousExpectedInfections = expectedInfectionsByCycle[_cycle - 2] ?? 0;
        const probNewInfection = (expectedInfections - previousExpectedInfections) /
            (players.length - previousExpectedInfections);
        let player = this;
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
                const nextNeighbor = (player.passedTo == "left") ? player.left.left : player.right.right;
                player.probInfection[nextNeighbor.id] = 1;
            }
            player = player.left;
        } while (player !== this);
    }
    setProbs(_self, _others) {
        for (const otherPlayer of players)
            this.probInfection[otherPlayer.id] = (this == otherPlayer) ? _self : _others;
    }
}
//# sourceMappingURL=Player.js.map