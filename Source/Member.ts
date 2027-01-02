enum DIRECTION {
    RIGHT = -1, SELF = 0, LEFT = 1
}

class Member {
    public station: Station;
    public right: Member;
    public left: Member;

    public id: number;
    public iTest: number = 0;
    #infected: boolean = false;
    private passedTo: DIRECTION = DIRECTION.SELF;
    private lastPassedCycle: number = -1;

    public suspicion: PrivateProbabilities = {};

    public constructor(_station: Station, _id: number, _right: Member | null, _left: Member | null) {
        this.station = _station;
        this.id = _id;
        this.right = _right!;
        this.left = _left!;
        this.suspicion[this.id] = 0;
    }

    public get(_direction: DIRECTION): Member {
        switch (_direction) {
            case DIRECTION.LEFT:
                return this.left;
            case DIRECTION.RIGHT:
                return this.right;
        }

        return this;
    }
    public set(_direction: DIRECTION, _member: Member): void {
        switch (_direction) {
            case DIRECTION.LEFT:
                this.left = _member;
                break;
            case DIRECTION.RIGHT:
                this.right = _member;
        }
    }

    public get infected(): boolean {
        return this.#infected;
    }

    public remove(): void {
        this.right.left = this.left;
        this.left.right = this.right;
    }

    public catchParasite(_cycle: number, _patientZero: boolean = false): void {
        console.log(this.#infected ? "Reinfection" : "New infection", this.id);
        this.#infected = true;

        for (const member of this.station.crew) {
            if (member == this)
                this.suspicion[member.id] = 1;
            else
                this.suspicion[member.id] ??= 0;
        }

        if (_patientZero)
            return; // no need to think about the source of the infection

        if (this.suspicion[this.left.id] != 1 && this.suspicion[this.right.id] != 1) {
            // I don't know where it came from, so probably from right or left with p=0.5
            this.suspicion[this.left.id] = 0.5;
            this.suspicion[this.right.id] = 0.5;
        }
    }

    public passParasite(_cycle: number): Member {
        let direction: number = this.suspicion[this.left.id]! - this.suspicion[this.right.id]!;

        direction = (direction == 0 ? Math.random() - 0.5 : direction); // infect the person less likely to be infected already
        this.passedTo = -Math.sign(direction);

        this.lastPassedCycle = _cycle; // remember to see if it comes back in the next cycle
        const target: Member = this.get(this.passedTo);

        this.suspicion[target.id] = 1;
        console.log("Passing parasite", this.id, ">", target.id);
        target.catchParasite(_cycle);

        return target;
    }

    public test(_sensitivity: number): boolean {
        this.iTest++;
        return this.#infected && Math.random() < _sensitivity;
    }

    public getVote(_member: Member): Probability {
        if (this.#infected)
            return 0;

        const probability = this.station.suspicion[_member.id]
        return probability;
    }

    public updateTest(_positive: boolean, _sensitivity: number): void {
        return;
        // for (const member of this.station.crew) {
        //     const probability = member.probInfection[this.id];

        //     if (_positive)
        //         member.probInfection[this.id] = 1;
        //     else if (probability !== undefined && probability < 1)
        //         member.probInfection[this.id] =
        //             probability * (1 - _sensitivity) / (1 - probability * _sensitivity);
        // }
    }

    public update(_cycle: number, _carrier: Member): void {
        if (!this.#infected || this.lastPassedCycle != _cycle - 1 || _carrier == this)
            return;

        // I passed infection in the last cycle and it did not return to me -> next neighbor is infected too
        const nextNeighbor: Member = this.get(this.passedTo).get(this.passedTo);
        this.suspicion[nextNeighbor.id] = 1;
    }

    public setSuspicions(_self: number, _others: number): void {
        for (const othermember of this.station.crew)
            this.suspicion[othermember.id] = (this == othermember) ? _self : _others;
    }
}