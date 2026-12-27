"use strict";
class Player {
    right;
    left;
    id;
    infected = false;
    passedTo = "";
    passCount = 0;
    // private source: boolean = false;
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
    passParasite() {
        this.passedTo = ["left", "right"][Math.floor(Math.random() * 2)];
        this.passCount = 2;
        const target = this[this.passedTo];
        // this.source = false;
        this.probInfection[target.id] = 1;
        target.catchParasite();
        return target;
    }
    update(_expectedInfections) {
        const probInfection = 1 / (nPlayers - _expectedInfections);
        let player = this;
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
    setProbs(_self, _others) {
        for (const otherPlayer of players)
            this.probInfection[otherPlayer.id] = (this == otherPlayer) ? _self : _others;
    }
}
//# sourceMappingURL=Player.js.map