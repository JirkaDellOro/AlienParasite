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
}
//# sourceMappingURL=Player.js.map