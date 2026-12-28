"use strict";
class Player {
    right;
    left;
    id;
    infected = false;
    passedTo = "left";
    lastPassedCycle = 0;
    probInfection = {};
    // public probSource: { [id: number]: Probability } = {};
    constructor(_id, _right, _left) {
        this.id = _id;
        this.right = _right;
        this.left = _left;
    }
    catchParasite(_cycle, _patientZero = false) {
        console.log(this.infected ? "Back to" : "New infection", this.id);
        this.infected = true;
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
        target.catchParasite(_cycle);
        return target;
    }
    test(_sensitivity) {
        return this.infected && Math.random() < _sensitivity;
    }
    update(_cycle) {
        const expectedInfections = expectedInfectionsByCycle[_cycle - 1];
        const probInfection = 1 / (players.length - expectedInfections);
        let player = this;
        do {
            if (player.infected) {
                if (player.lastPassedCycle == _cycle - 1 && player != this) {
                    //player passed infection in last cycle but it didn't get back to him -> next neighbor is infected too
                    const nextNeighbor = (player.passedTo == "left") ? player.left.left : player.right.right;
                    player.probInfection[nextNeighbor.id] = 1;
                }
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