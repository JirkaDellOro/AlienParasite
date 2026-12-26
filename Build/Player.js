"use strict";
class Player {
    right;
    left;
    id;
    infected = false;
    source = false;
    probInfection = new Map();
    probSource = new Map();
    constructor(_id, _right, _left) {
        this.id = _id;
        this.right = _right;
        this.left = _left;
    }
}
//# sourceMappingURL=Player.js.map