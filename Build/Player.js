"use strict";
class Player {
    right;
    left;
    id;
    infected = false;
    source = false;
    probInfection = {};
    probSource = {};
    constructor(_id, _right, _left) {
        this.id = _id;
        this.right = _right;
        this.left = _left;
    }
    catchParasite() {
        this.infected = true;
        this.source = true;
    }
    passParasite() {
        if (!this.source)
            throw new Error("This player is not a source and thus cannot infect!");
        const target = Math.random() < 0.5 ? this.left : this.right;
        this.source = false;
        target.catchParasite();
        return target;
    }
}
//# sourceMappingURL=Player.js.map