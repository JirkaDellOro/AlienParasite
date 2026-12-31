"use strict";
var DIRECTION;
(function (DIRECTION) {
    DIRECTION[DIRECTION["RIGHT"] = -1] = "RIGHT";
    DIRECTION[DIRECTION["SELF"] = 0] = "SELF";
    DIRECTION[DIRECTION["LEFT"] = 1] = "LEFT";
})(DIRECTION || (DIRECTION = {}));
// type Neighbors = Map<DIRECTION,Member>;
// type Neighbors = { [direction: DIRECTION]: Member };
class Member {
    station;
    right;
    left;
    // public neighbors: Neighbors;
    id;
    iTest = 0;
    #infected = false;
    passedTo = "left";
    lastPassedCycle = 0;
    probInfection = {};
    constructor(_station, _id, _right, _left) {
        this.station = _station;
        this.id = _id;
        this.right = _right;
        this.left = _left;
        // this.neighbors = new Map([[DIRECTION.SELF, this], [DIRECTION.LEFT, _left!]]);
        // this.neighbors.get(-1);
        // this.neighbors.get(DIRECTION.LEFT);
    }
    get(_direction) {
        switch (_direction) {
            case DIRECTION.LEFT:
                return this.left;
            case DIRECTION.RIGHT:
                return this.right;
        }
        return this;
    }
    set(_direction, _member) {
        switch (_direction) {
            case DIRECTION.LEFT:
                this.left = _member;
                break;
            case DIRECTION.RIGHT:
                this.right = _member;
        }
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
        let direction = this.probInfection[this.left.id] - this.probInfection[this.right.id];
        direction = (direction == 0 ? Math.random() - 0.5 : direction); // infect the person less likely to be infected already
        this.passedTo = direction < 0 ? "left" : "right";
        this.lastPassedCycle = _cycle; // remember to see if it comes back in the next cycle
        const target = (this.passedTo == "left" ? this.left : this.right);
        this.probInfection[target.id] = 1;
        console.log("Passing parasite", this.id, ">", target.id);
        target.catchParasite(_cycle);
        return target;
    }
    test(_sensitivity) {
        this.iTest++;
        return this.#infected && Math.random() < _sensitivity;
    }
    getVote(_member) {
        const probability = this.probInfection[_member.id] ?? 0;
        // Infected members hide their own infection and all infections they know about.
        // if (this.#infected && probability > 0.5) // later maybe probability > 0.5, to also protect guesses
        //     return 0; //lying!
        if (this.#infected)
            return 1; //.6 - probability * 0.4;
        return probability;
    }
    updateTest(_positive, _sensitivity) {
        for (const member of this.station.crew) {
            const probability = member.probInfection[this.id];
            if (_positive)
                member.probInfection[this.id] = 1;
            else if (probability < 1)
                member.probInfection[this.id] =
                    probability * (1 - _sensitivity) / (1 - probability * _sensitivity);
        }
    }
    update(_cycle) {
        const estimateCycle = _cycle - this.station.offsetEstimateCycle;
        if (!Number.isInteger(estimateCycle) || estimateCycle < 0 || estimateCycle >= expectedInfectionsByCycle.length) {
            const message = `Invalid estimated infection cycle: ${estimateCycle} (actual cycle: ${_cycle}, offset: ${this.station.offsetEstimateCycle}).`;
            alert(message);
            throw new RangeError(message);
        }
        const expectation = expectedInfectionsByCycle[estimateCycle];
        const previousExpectation = expectedInfectionsByCycle[estimateCycle - 1] ?? 0;
        const probNewInfection = (expectation - previousExpectation) /
            (this.station.crew.length - previousExpectation);
        let member = this;
        do {
            for (const othermember of this.station.crew) {
                if (othermember == member) {
                    member.probInfection[othermember.id] = member.#infected ? 1 : 0;
                    continue;
                }
                const previousProbability = member.probInfection[othermember.id] ?? 0;
                member.probInfection[othermember.id] =
                    previousProbability + (1 - previousProbability) * probNewInfection;
            }
            if (member.#infected && member.lastPassedCycle == _cycle - 1 && member != this) {
                // member passed infection in last cycle but it didn't get back to him -> next neighbor is infected too
                const nextNeighbor = (member.passedTo == "left") ? member.left.left : member.right.right;
                member.probInfection[nextNeighbor.id] = 1;
            }
            member = member.left;
        } while (member !== this);
    }
    setProbs(_self, _others) {
        for (const othermember of this.station.crew)
            this.probInfection[othermember.id] = (this == othermember) ? _self : _others;
    }
}
//# sourceMappingURL=Member.js.map