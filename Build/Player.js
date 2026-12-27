"use strict";
class Player {
    right;
    left;
    id;
    infected = false;
    source = false;
    probInfection = {};
    // public probSource: { [id: number]: Probability } = {};
    constructor(_id, _right, _left) {
        this.id = _id;
        this.right = _right;
        this.left = _left;
    }
    catchParasite(_patientZero = false) {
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
    passParasite() {
        if (!this.source)
            throw new Error("This player is not a source and thus cannot infect!");
        const target = Math.random() < 0.5 ? this.left : this.right;
        this.source = false;
        this.probInfection[target.id] = 1;
        // this.probSource[target.id] = 1;
        // this.probSource[this.id] = 0;
        target.catchParasite();
        return target;
    }
    update(_expectedInfections) {
        const probInfection = 1 / (nPlayers - _expectedInfections);
        let player = this;
        do {
            if (!player.infected) {
                player.setProbs(0, probInfection);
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