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
}
//# sourceMappingURL=Player.js.map