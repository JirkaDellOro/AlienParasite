"use strict";
class Station {
    chain = [];
    carrier;
    ammo;
    testsUsed = 0;
    block = null;
    cycle = 1;
    crew = [];
    offsetEstimateCycle = 0;
    probInfection = {};
    expectedInfections = 1;
    constructor(_crewSize, _maxAmmo) {
        this.ammo = _maxAmmo;
        this.createCrew(_crewSize);
        this.carrier = this.crew[Math.floor(Math.random() * this.crew.length)];
        console.warn(`Station simulation starts with members = ${_crewSize} ammo = ${this.ammo}`);
    }
    simulate(_collapsed = false) {
        let gameOver = 0;
        while (!gameOver) {
            (_collapsed ? console.groupCollapsed : console.group)("Cycle", this.cycle);
            if (this.cycle == 1)
                this.initializeMemory(this.carrier);
            else
                this.carrier = this.carrier.passParasite(this.cycle);
            for (const member of this.crew)
                member.update(this.cycle);
            this.chain.push(this.carrier);
            this.adjustExpectations(0);
            this.adjustProbabilities();
            this.log();
            // The chain strategy needs a candidate and two distinct neighbors in its direction.
            if (this.block && (!this.crew.includes(this.block.candidate) || this.crew.length < 4))
                this.block = null;
            let risks = this.calculateRisks();
            const sensitivity = Math.min(1, this.cycle / 6);
            // if the infected block was already found, choose its candidate. Otherwise, vote for a new candidate
            const proband = this.block ? this.block.candidate : this.selectTestCandidate(risks);
            const result = this.test(proband, sensitivity);
            this.adjustProbabilities();
            this.log();
            // risks = this.calculateRisks();
            // const executor: Member = this.selectExecutor(risks);
            // console.log("Executor", executor);
            if (this.block)
                gameOver = +this.executeBlock(proband, result);
            else if (result)
                gameOver = +this.execute(proband);
            if (!gameOver)
                // parasite is still alive 
                if (this.ammo == 0 || this.crew.length < 3)
                    // no more ammo or only one or two members left -> station is lost
                    gameOver = -1;
            console.groupEnd();
            this.cycle++;
        }
        let result = {
            "Result": gameOver, "Cycles": this.cycle - 1, "Crew size": this.crew.length,
            "Tests used": this.testsUsed, "Ammo left": this.ammo
        };
        console.log((gameOver == 1 ? "PARASITE ELIMINATED !!" : "STATION LOST"), result);
        return result;
    }
    createCrew(_crewSize) {
        let memberFirst = new Member(this, 0, null, null);
        let memberLast = this.recruitMember(memberFirst, _crewSize);
        memberFirst.right = memberLast;
        memberLast.left = memberFirst;
    }
    test(_proband, _sensitivity) {
        const positive = _proband.test(_sensitivity);
        this.testsUsed++;
        let color = "color:" + (_proband.infected ? (positive ? "orange" : "yellow") : "lightgreen");
        console.log(`%cTested member: ${_proband.id} sensitivity: ${_sensitivity} result: ${positive}`, color);
        _proband.updateTest(positive, _sensitivity);
        const probability = this.probInfection[_proband.id];
        if (positive)
            this.probInfection[_proband.id] = 1;
        else if (probability < 1)
            this.probInfection[_proband.id] =
                probability * (1 - _sensitivity) / (1 - probability * _sensitivity);
        return positive;
    }
    execute(_proband) {
        const risks = this.calculateRisks();
        let direction = (risks[_proband.right.id] > risks[_proband.left.id]) ?
            DIRECTION.RIGHT : DIRECTION.LEFT;
        ;
        return this.burn(_proband, direction);
    }
    executeBlock(_proband, _positive) {
        let direction = this.block.direction;
        const target = _proband.get(direction);
        if (_positive) {
            // block test candidate was positive -> eliminate him too. block direction does not change, just the pick
            direction = -direction;
            this.block.candidate = _proband.get(direction); // next test candidate sits on other side of block
        }
        return this.burn(target, direction);
    }
    burn(_target, _direction) {
        const victim = _target.get(_direction);
        console.log(`%cEliminating: ${_target.id} + ${victim.id}`, "background-color:darkred");
        const neighborTarget = _target.get(-_direction);
        const neighborVictim = victim.get(_direction);
        this.remove(victim);
        this.remove(_target);
        console.log(`Infection chain after burn removal: cycle=${this.cycle}, length=${this.chain.length}, members=[${this.chain.map(member => member.id).join(", ")}]`);
        const iInfected = Number(_target.infected) + Number(victim.infected);
        if (iInfected > 0)
            this.adjustExpectations(iInfected);
        console.log("Burn diagnostics before probability adjustment", {
            cycle: this.cycle,
            target: { id: _target.id, infected: _target.infected },
            victim: { id: victim.id, infected: victim.infected },
            neighborTarget: { id: neighborTarget.id, infected: neighborTarget.infected },
            neighborVictim: { id: neighborVictim.id, infected: neighborVictim.infected },
            burnedInfections: iInfected,
            expectedInfections: this.expectedInfections,
            chainMemberIds: this.chain.map(member => member.id),
            crewProbabilities: Object.fromEntries(this.crew.map(member => [member.id, this.probInfection[member.id]]))
        });
        // Make the remaining infection source common knowledge before adjusting probabilities.
        if (iInfected == 1 && this.chain.length > 0) {
            const knownInfected = _target.infected ? neighborTarget : neighborVictim;
            knownInfected.updateTest(true, 1);
            this.probInfection[knownInfected.id] = 1;
        }
        this.adjustProbabilities(iInfected);
        this.ammo--;
        if (this.chain.length == 0)
            return true; // Parasite eliminated
        this.carrier = this.chain[this.chain.length - 1];
        // only one was infected -> we found the edge of the infection block
        if (iInfected == 1) {
            // test proband in next round, if it was the victim being infected
            this.block = { candidate: _target.get(-_direction), direction: _direction };
            if (_target.infected) { // more likely!
                this.block.direction = -_direction; // block extends to the other side of the proband
                this.block.candidate = victim.get(_direction);
            }
            console.log(`%cBlock edge found! Candidate: ${this.block.candidate.id} Direction ${this.block.direction}`, "color:cyan");
        }
        if (!this.block && iInfected == 2) {
            // if both are infected and there is no block found yet, we also found it, but don't know the direction
            let risks = this.calculateRisks();
            if (risks[neighborTarget.id] < risks[neighborVictim.id])
                this.block = { candidate: neighborTarget, direction: _direction };
            else
                this.block = { candidate: neighborVictim, direction: -_direction };
            console.log(`%cBlock found! Candidate: ${this.block.candidate.id} Direction ${this.block.direction}`, "color:cyan");
        }
        return false; // Parasite still active
    }
    adjustExpectations(_difference) {
        const estimateCycle = this.cycle - this.offsetEstimateCycle;
        const find = expectedInfectionsByCycle[estimateCycle] - _difference;
        let closestCycle = expectedInfectionsByCycle.reduce((_iClosest, _expectation, _iCurrent, _expectations) => Math.abs(_expectation - find) <= Math.abs(_expectations[_iClosest] - find) ? _iCurrent : _iClosest, 0);
        // A remaining infection chain requires at least one expected infection.
        if (this.chain.length > 0)
            closestCycle = Math.max(1, closestCycle);
        console.log(`Expectation adjustment: cycle=${this.cycle}, offset=${this.offsetEstimateCycle}, estimateCycle=${estimateCycle}, difference=${_difference}, find=${find}, closestCycle=${closestCycle}, expectation=${expectedInfectionsByCycle[closestCycle]}, chainLength=${this.chain.length}, chain=[${this.chain.map(member => member.id).join(", ")}]`);
        this.expectedInfections = expectedInfectionsByCycle[closestCycle];
        this.offsetEstimateCycle = this.cycle - closestCycle;
        // The initial public distribution is set in initializeMemory.
        if (_difference != 0 || this.cycle == 1)
            return;
        const previousExpectation = expectedInfectionsByCycle[closestCycle - 1];
        const increase = this.expectedInfections - previousExpectation;
        const probNewInfection = increase / (this.crew.length - previousExpectation);
        for (const member of this.crew) {
            const previousProbability = this.probInfection[member.id];
            this.probInfection[member.id] =
                previousProbability + (1 - previousProbability) * probNewInfection;
        }
    }
    adjustProbabilities(_burnedInfections = null) {
        let certainInfections = 0;
        let uncertainProbability = 0;
        const uncertainMembers = [];
        for (const member of this.crew) {
            const probability = this.probInfection[member.id];
            if (probability == 1)
                certainInfections++;
            else if (probability > 0) {
                uncertainMembers.push(member);
                uncertainProbability += probability;
            }
        }
        const expectedUncertainInfections = this.expectedInfections - certainInfections;
        // The remaining expectation must fit the uncertain members.
        if (expectedUncertainInfections < 0 || expectedUncertainInfections > uncertainMembers.length) {
            console.error("Public infection expectation conflict", {
                cycle: this.cycle,
                burnedInfections: _burnedInfections,
                expectedInfections: this.expectedInfections,
                certainInfections,
                expectedUncertainInfections,
                uncertainMemberIds: uncertainMembers.map(member => member.id),
                uncertainProbability,
                crewProbabilities: Object.fromEntries(this.crew.map(member => [member.id, this.probInfection[member.id]]))
            });
            throw new Error("Public infection expectation conflicts with certain infection estimates.");
        }
        if (uncertainMembers.length == 0) {
            if (expectedUncertainInfections != 0)
                throw new Error("Public infection expectation cannot be distributed.");
            return;
        }
        if (expectedUncertainInfections > uncertainProbability) {
            const increase = (expectedUncertainInfections - uncertainProbability) /
                (uncertainMembers.length - uncertainProbability);
            for (const member of uncertainMembers) {
                const probability = this.probInfection[member.id];
                this.probInfection[member.id] =
                    probability + (1 - probability) * increase;
            }
        }
        else if (expectedUncertainInfections < uncertainProbability) {
            const factor = expectedUncertainInfections / uncertainProbability;
            for (const member of uncertainMembers)
                this.probInfection[member.id] *= factor;
        }
    }
    remove(_member) {
        _member.remove();
        this.crew.splice(this.crew.indexOf(_member), 1);
        delete this.probInfection[_member.id];
        for (const member of this.crew)
            delete member.probInfection[_member.id];
        this.chain = this.chain.filter(_element => _element != _member);
    }
    calculateRisks() {
        const risks = {};
        for (const candidate of this.crew) {
            let total = 0;
            for (const voter of this.crew)
                total += voter.getVote(candidate);
            risks[candidate.id] = total / this.crew.length;
        }
        console.table({ "Risks": risks });
        return risks;
    }
    // private selectExecutor(_risks: Probabilities): Member {
    //   const lowest: Probability = Math.min(...Object.values(_risks));
    //   const candidates: Member[] = this.crew.filter(
    //     member => _risks[member.id] == lowest
    //   );
    //   return candidates[Math.floor(Math.random() * candidates.length)]
    // }
    selectTestCandidate(_risks) {
        const selectionScores = {};
        for (const candidate of this.crew) {
            const spatialCoverage = this.calculateSpatialCoverage(candidate);
            const testStatusFactor = 1 + candidate.iTest;
            const spatialCoverageFactor = 1 + spatialCoverage;
            selectionScores[candidate.id] =
                _risks[candidate.id] / (testStatusFactor * spatialCoverageFactor);
        }
        console.table({ "Test": selectionScores });
        const highestScore = Math.max(...Object.values(selectionScores));
        const candidates = this.crew.filter(member => selectionScores[member.id] == highestScore);
        return candidates[Math.floor(Math.random() * candidates.length)];
    }
    calculateSpatialCoverage(_candidate) {
        let coverage = 0;
        let neighbor = _candidate.left;
        let distance = 1;
        while (neighbor !== _candidate) {
            const shortestDistance = Math.min(distance, this.crew.length - distance);
            coverage += Math.pow(0.5, shortestDistance) * neighbor.iTest;
            neighbor = neighbor.left;
            distance++;
        }
        return coverage;
    }
    log() {
        const table = {};
        table[-1] = { ...this.probInfection };
        for (const member of this.crew)
            table[member.id] = { ...member.probInfection };
        console.group("Infection probabilities");
        console.table(table);
        console.groupEnd();
    }
    recruitMember(_right, _crewSize) {
        this.crew.push(_right);
        if (_right.id >= _crewSize - 1)
            return _right;
        const member = new Member(this, _right.id + 1, _right, null);
        _right.left = member;
        return this.recruitMember(member, _crewSize);
    }
    initializeMemory(_patientZero) {
        _patientZero.catchParasite(1, true);
        _patientZero.setProbs(1, 0);
        for (const member of this.crew)
            this.probInfection[member.id] = this.expectedInfections / this.crew.length;
    }
}
//# sourceMappingURL=Station.js.map