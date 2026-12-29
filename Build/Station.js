"use strict";
class Station {
    chain = [];
    carrier;
    ammo;
    testsUsed = 0;
    crew = [];
    offsetEstimateCycle = 0;
    constructor(_crewSize, _maxAmmo) {
        this.ammo = _maxAmmo;
        this.createCrew(_crewSize);
        this.carrier = this.crew[Math.floor(Math.random() * this.crew.length)];
        console.warn(`Station simulation starts with members = ${_crewSize} ammo = ${this.ammo}`);
    }
    simulate(_collapsed = false) {
        let gameOver = 0;
        let cycle = 1;
        while (!gameOver) {
            (_collapsed ? console.groupCollapsed : console.group)("Cycle", cycle);
            if (cycle == 1)
                this.initializeMemory(this.carrier);
            else {
                this.carrier = this.carrier.passParasite(cycle);
                this.carrier.update(cycle);
            }
            this.chain.push(this.carrier);
            this.log();
            const risks = this.calculateRisks();
            console.log("Risk scores", risks);
            const sensitivity = Math.min(1, cycle / 6);
            const proband = this.selectTestCandidate(risks);
            const result = this.test(proband, sensitivity);
            this.log();
            if (result)
                gameOver = +this.execute(proband, cycle);
            if (!gameOver && this.ammo == 0)
                gameOver = -1;
            console.groupEnd();
            cycle++;
        }
        let result = {
            "Result": gameOver, "Cycles": cycle - 1, "Crew size": this.crew.length,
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
        const result = _proband.test(_sensitivity);
        this.testsUsed++;
        let color = "color:" + (_proband.infected ? (result ? "orange" : "yellow") : "lightgreen");
        console.log(`%cTested member: ${_proband.id} sensitivity: ${_sensitivity} result: ${result}`, color);
        _proband.updateTest(result, _sensitivity);
        return result;
    }
    execute(_proband, _cycle) {
        const risks = this.calculateRisks();
        const victim = (risks[_proband.right.id] > risks[_proband.left.id]) ?
            _proband.right : _proband.left;
        console.log(`%cEliminating: ${_proband.id} >> ${victim.id}`, "color:red");
        this.remove(victim);
        if (victim.infected)
            this.adjustInfectionCycleOffset(_cycle);
        this.chain = this.chain.filter(_element => _element != victim);
        this.remove(_proband);
        if (_proband.infected)
            this.adjustInfectionCycleOffset(_cycle);
        this.chain = this.chain.filter(_element => _element != _proband);
        this.ammo--;
        if (this.chain.length == 0)
            return true; // Parasite eliminated
        this.carrier = this.chain[this.chain.length - 1];
        return false; // Parasite still active
    }
    adjustInfectionCycleOffset(_cycle) {
        const estimateCycle = _cycle - this.offsetEstimateCycle;
        const find = expectedInfectionsByCycle[estimateCycle] - 1;
        const closestCycle = expectedInfectionsByCycle.reduce((_iClosest, _expectation, _iCurrent, _expectations) => Math.abs(_expectation - find) < Math.abs(_expectations[_iClosest] - find) ? _iCurrent : _iClosest, 0);
        this.offsetEstimateCycle = _cycle - closestCycle;
    }
    remove(_member) {
        _member.remove();
        this.crew.splice(this.crew.indexOf(_member), 1);
        for (const member of this.crew)
            delete member.probInfection[_member.id];
    }
    calculateRisks() {
        const risks = {};
        for (const candidate of this.crew) {
            let total = 0;
            for (const voter of this.crew)
                total += voter.getVote(candidate);
            risks[candidate.id] = total / this.crew.length;
        }
        return risks;
    }
    selectTestCandidate(_riskScores) {
        const selectionScores = {};
        for (const candidate of this.crew) {
            const spatialCoverage = this.calculateSpatialCoverage(candidate);
            const testStatusFactor = 1 + candidate.iTest;
            const spatialCoverageFactor = 1 + spatialCoverage;
            selectionScores[candidate.id] =
                _riskScores[candidate.id] / (testStatusFactor * spatialCoverageFactor);
        }
        console.log("Selection scores", selectionScores);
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
        for (const member of this.crew)
            table[member.id] = { ...member.probInfection };
        console.table(table);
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
        _patientZero.update(1);
    }
}
//# sourceMappingURL=Station.js.map