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
    catchParasite() {
        if (!this.infected)
            console.log("New infection", this.id);
        this.infected = true;
        this.source = true;
        this.probInfection[this.id] = 1;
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
        const output = [];
        let player = this;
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
//# sourceMappingURL=Player.js.map